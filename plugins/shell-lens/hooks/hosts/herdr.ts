import type { $, Host } from './host'
import { answer, isDone, tryRun } from './run'

// The share Claude Code's pane keeps.
const KEPT_RATIO = '0.65'
const LOOKUP_MS = 2_000

type Answer<T> = { result?: T }

const quoted = (word: string) => `'${word.replaceAll("'", `'\\''`)}'`

// Herdr in a terminal. Its desktop app is another program: herdr-app.ts.
export async function herdr($: $): Promise<Host | null> {
  const claude = await $.env.get('HERDR_PANE_ID')
  if ((await $.env.get('HERDR_ENV')) !== '1' || !claude) return null
  const pane = (...args: string[]) => ['herdr', 'pane', ...args]
  let viewer: string | null = null

  // A new pane holds a shell, and Herdr types the command in it. `exec` puts the program in the
  // shell's place, so the pane closes when it exits, even once Claude Code is gone. The leading space
  // keeps the line out of the history of a shell set to skip those.
  const start = async (split: string[], argv: string[], cwd: string) => {
    const made = await answer<Answer<{ pane?: { pane_id?: string } }>>($, pane('split', ...split, '--cwd', cwd))
    const id = made?.result?.pane?.pane_id
    if (id === undefined) return null
    if (await isDone($, pane('run', id, ` exec ${argv.map(quoted).join(' ')}`))) return id
    await tryRun($, pane('close', id))
    return null
  }

  const zoomOn = (id: string) => isDone($, pane('zoom', id, '--on'))
  const zoomOff = (id: string) => isDone($, pane('zoom', id, '--off'))

  // Herdr focuses a neighbour by its direction, not a pane by its id. Where the person moved them
  // apart, a zoom put on and taken off gets there, at the cost of a flash.
  const focusFrom = async (from: string, direction: 'left' | 'right', to: string) => {
    // The zoom would follow the focus.
    await zoomOff(from)
    const moved = await answer<Answer<{ focus?: { focused_pane_id?: string } }>>($, pane('focus', '--pane', from, '--direction', direction))
    if (moved?.result?.focus?.focused_pane_id === to) return true
    return (await zoomOn(to)) && zoomOff(to)
  }

  return {
    name: 'Herdr',

    open: async (argv, cwd) => {
      viewer = await start(['--pane', claude, '--direction', 'right', '--ratio', KEPT_RATIO, '--no-focus'], argv, cwd)
      return viewer
    },

    close: async id => {
      await tryRun($, pane('close', id))
    },

    has: async id => {
      const ran = await tryRun($, pane('get', id), { timeoutMs: LOOKUP_MS })
      if (ran?.exitCode === 0) return true
      return ran?.stderr.includes('pane_not_found') ? false : null
    },

    focus: id => focusFrom(claude, 'right', id),
    focusClaude: async () => viewer !== null && focusFrom(viewer, 'left', claude),
    zoom: zoomOn,

    // Herdr opens its popups for its own plugins alone. A pane split off the viewer's, so Claude
    // Code's keeps its size, and zoomed does as one: closing it gives the zoom and the keyboard back.
    expand: async (argv, cwd) => {
      if (viewer === null) return false
      const large = await start(['--pane', viewer, '--direction', 'down', '--focus'], argv, cwd)
      return large !== null && zoomOn(large)
    },
  }
}
