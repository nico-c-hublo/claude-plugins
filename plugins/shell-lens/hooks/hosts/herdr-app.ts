import type { $, Host } from './host'
import { answer, isDone, tryRun } from './run'

const LOOKUP_MS = 2_000
// A split halves Claude Code's pane; the viewer's part goes down to 35%.
const GIVEN_BACK = 0.15
// A monospace character's width, as a share of its font's size.
const CHARACTER = 0.6
const RETRY_MS = 100
// The app learns of a terminal the core started half a second later or so.
const LEARN_TRIES = 30
const DRAW_TRIES = 10

type Terminal = { terminal: string; pane: string }
type Tab = { id: string; active: boolean; terminals: Terminal[] }
type Spaces = { spaces: { id: string; active: boolean; tabs: Tab[] }[] }
type Look = { focused_pane: string | null; font_size: number; zoom: number }

const placeIn = ({ spaces }: Spaces, terminal: string) => {
  for (const space of spaces)
    for (const tab of space.tabs) {
      const at = tab.terminals.findIndex(t => t.terminal === terminal)
      if (at < 0) continue
      return { space: space.id, tab: tab.id, pane: tab.terminals[at]!.pane, isShown: space.active && tab.active, isLast: at === tab.terminals.length - 1 }
    }
  return null
}

type Place = NonNullable<ReturnType<typeof placeIn>>

// Herdr's desktop app: `hc`, its core, runs the terminals, and `herdr-app` arranges the window. A
// pane is known here by its terminal.
export async function herdrApp($: $): Promise<Host | null> {
  const claude = await $.env.get('HC_TERMINAL_ID')
  if (!claude) return null
  const home = (await $.env.get('HERDR_APP_HOME')) || `${await $.env.get('HOME')}/.config/herdr-app`
  let large: string | null = null

  const spaces = () => answer<Spaces>($, ['herdr-app', 'ls'], { timeoutMs: LOOKUP_MS })
  const placeOf = async (terminal: string) => {
    const listed = await spaces()
    return listed && placeIn(listed, terminal)
  }
  const ask = (command: string, args: Record<string, unknown>) => ['herdr-app', 'do', command, JSON.stringify(args)]
  const kill = (terminal: string) => tryRun($, ['hc', 'kill', terminal])

  // Without a parent or notes: Claude, should it use hc itself, would wait for the viewer as for a
  // helper of its own, and hc would type into its prompt that the viewer ended.
  const start = async (argv: string[], cwd: string, labels: string[] = []) => {
    const run = ['hc', 'run', '--bg', '--json', '--rm', '--no-notify', '--no-parent', '--cwd', cwd]
    const made = await answer<{ address?: string }>($, [...run, ...labels.flatMap(label => ['--label', label]), '--', ...argv])
    return made?.address ?? null
  }

  const retried = async (tries: number, attempt: () => Promise<boolean>) => {
    for (let n = 0; n < tries; n++) {
      if (await attempt()) return true
      await $.clock.sleep(RETRY_MS)
    }
    return false
  }

  const claudeColumns = async () => (await answer<{ cols: number }>($, ['hc', 'get', claude]))?.cols ?? 0

  const narrow = async (pane: string, columnsBefore: number, { font_size, zoom }: Look) => {
    // The border moves from where it was last drawn: with nothing drawn since the split, as when the
    // window is out of sight, the app says it moved and it did not. The panes then stay halves.
    await retried(DRAW_TRIES, async () => (await claudeColumns()) < columnsBefore)
    // In pixels before the app's zoom, which font_size holds already.
    const px = Math.round((columnsBefore * GIVEN_BACK * font_size * CHARACTER) / zoom)
    await isDone($, ask('pane.resize', { direction: 'right', pane, px }))
  }

  // Labelled with a tab, a terminal gets a pane there, right of the last one, and the keyboard stays
  // where it is.
  const openLast = async ({ space, tab }: Place, argv: string[], cwd: string) => {
    const terminal = await start(argv, cwd, [`herdr.space=${space}`, `herdr.tab=${tab}`])
    if (terminal === null) return null
    if (await retried(LEARN_TRIES, async () => (await placeOf(terminal)) !== null)) return terminal
    await kill(terminal)
    return null
  }

  // A split lands beside any pane, but takes the keyboard, and starts in the folder of the pane it
  // splits.
  const openBeside = async ({ pane }: Place, focused: string | null, argv: string[], cwd: string) => {
    const inFolder = ['sh', '-c', 'cd "$1" && shift && exec "$@"', 'sh', cwd, ...argv]
    const made = await answer<{ terminal?: string }>($, ask('pane.split', { direction: 'right', pane, argv: inFolder }))
    if (focused !== null) await isDone($, ask('pane.focus', { pane: focused }))
    return made?.terminal ?? null
  }

  // Herdr keeps there what its commands do not say.
  const zoomedIn = async (tab: string): Promise<string | null> => {
    try {
      const view = JSON.parse(await $.fs.read(`${home}/view.json`)) as { tabs?: Record<string, { zoomed?: string | null }> }
      return view.tabs?.[tab]?.zoomed ?? null
    } catch {
      return null
    }
  }

  // The zoom follows the keyboard: it is taken off where the keyboard goes.
  const focus = async (terminal: string) => {
    if (!(await isDone($, ask('pane.focus', { terminal })))) return false
    const at = await placeOf(terminal)
    if (at !== null && (await zoomedIn(at.tab)) === at.pane) await isDone($, ask('pane.zoom', { pane: at.pane }))
    return true
  }

  // A terminal of the core can be shown elsewhere, or in no window at all.
  if ((await placeOf(claude)) === null) return null

  return {
    name: 'the Herdr app',

    open: async (argv, cwd) => {
      const [at, look, columnsBefore] = await Promise.all([placeOf(claude), answer<Look>($, ['herdr-app', 'status']), claudeColumns()])
      if (at === null) return null
      // In a tab out of sight, the keyboard could not be given back without showing it.
      const isLabelled = at.isLast || !at.isShown
      const viewer = await (isLabelled ? openLast(at, argv, cwd) : openBeside(at, look?.focused_pane ?? null, argv, cwd))
      if (viewer !== null && look !== null && at.isShown) await narrow(at.pane, columnsBefore, look)
      return viewer
    },

    close: async terminal => {
      await kill(terminal)
    },

    has: async terminal => {
      const listed = await spaces()
      return listed && placeIn(listed, terminal) !== null
    },

    focus,
    focusClaude: () => focus(claude),
    zoom: async terminal => {
      const at = await placeOf(terminal)
      if (at === null) return false
      // `pane.zoom` takes the zoom off a pane that has it.
      return (await zoomedIn(at.tab)) === at.pane || isDone($, ask('pane.zoom', { pane: at.pane }))
    },

    // A peek ends with its program. One the person closes with its × leaves the program running, out
    // of sight: the next one ends it, or the bridge.
    expand: async (argv, cwd) => {
      if (large !== null) await kill(large)
      const terminal = await start(argv, cwd)
      large = terminal
      return terminal !== null && retried(LEARN_TRIES, () => isDone($, ask('terminal.peek', { terminal })))
    },
  }
}
