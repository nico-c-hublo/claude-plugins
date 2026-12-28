import type { $, Host } from './host'
import { answer, isDone, tryRun } from './run'

const RATIO = '35'
const NOT_FOUND = 3
// Ctrl+X Tab and /shell-lens wait for a lookup: one is given up soon.
const LOOKUP_MS = 2_000
// x, y, width and height as shares of the window: the lower rows stay clear, where Claude Code asks
// for permissions.
const LARGE_VIEW = [0.02, 0.02, 0.96, 0.82]

// REX_BLOCK names the Rex pane Claude Code runs in; anything nested in a Rex pane inherits it, so
// Rex is the last multiplexer asked.
export async function rex($: $): Promise<Host | null> {
  const block = await $.env.get('REX_BLOCK')
  if (!block) return null

  // Where Claude Code's pane is now: it may have been moved since the session started.
  const whereabouts = async () => {
    const found = await answer<{ session_id?: string; block?: { window_id?: string } }>($, ['rex', 'block', 'inspect', block, '--json'], { timeoutMs: LOOKUP_MS })
    const session = found?.session_id
    const window = found?.block?.window_id
    return session && window ? { session, window } : null
  }

  return {
    name: 'Rex',

    // Returns at once with the new block's id; --shell=none runs the viewer itself, so the block
    // closes when it exits.
    open: async (argv, cwd) => {
      const made = await answer<{ block_ids?: string[] }>($, [
        'rex', 'split', '-b', block, '--split=right', '--ratio', RATIO, '--focus=false',
        '--cwd', cwd, '--label', 'shell-lens', '--shell=none', '--json', '--', ...argv,
      ])
      return made?.block_ids?.[0] || null
    },

    close: async paneId => {
      await $.process.run(['rex', 'block', 'close', paneId])
    },

    // A pane closed in the Rex app runs on while the close can be undone, and Rex has no such pane
    // until it is.
    has: async paneId => {
      const ran = await tryRun($, ['rex', 'block', 'inspect', paneId], { timeoutMs: LOOKUP_MS })
      if (ran?.exitCode === 0) return true
      return ran?.exitCode === NOT_FOUND ? false : null
    },

    // Rex focuses the block it zooms, and unzooms when another one of the window is focused.
    focus: paneId => isDone($, ['rex', 'focus', paneId]),
    zoom: paneId => isDone($, ['rex', 'zoom', paneId, '--on']),
    focusClaude: () => isDone($, ['rex', 'focus', block]),

    // A floating pane over the window's tiled ones, gone with its program as --shell=none runs it.
    expand: async (argv, cwd) => {
      const at = await whereabouts()
      if (at === null) return false
      const layer = {
        window_id: at.window,
        bounds: LARGE_VIEW,
        focus: true,
        layout: { block: { flavor: 'com.superlogical.terminal.shell', label: 'shell-lens-large', options: { shell: 'none', cwd, command: argv } } },
      }
      return isDone($, ['rex', 'api', 'call', '-s', at.session, 'session.new_layer', JSON.stringify(layer)])
    },
  }
}
