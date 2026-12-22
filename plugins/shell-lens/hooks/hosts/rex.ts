import type { $, Host } from './host'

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
  const isDone = async (argv: string[]) => {
    const ran = await $.process.run(['rex', ...argv]).catch(() => null)
    return ran !== null && ran.exitCode === 0
  }

  // Where Claude Code's pane is now: it may have been moved since the session started.
  const whereabouts = async () => {
    const ran = await $.process.run(['rex', 'block', 'inspect', block, '--json'], { timeoutMs: LOOKUP_MS }).catch(() => null)
    if (ran === null || ran.exitCode !== 0) return null
    try {
      const found = JSON.parse(ran.stdout) as { session_id?: unknown; block?: { window_id?: unknown } }
      const session = found.session_id
      const window = found.block?.window_id
      return typeof session === 'string' && typeof window === 'string' ? { session, window } : null
    } catch {
      return null
    }
  }

  return {
    name: 'Rex',

    // Returns at once with the new block's id; --shell=none runs the viewer itself, so the block
    // closes when it exits.
    open: async (argv, cwd) => {
      const ran = await $.process
        .run([
          'rex', 'split', '-b', block, '--split=right', '--ratio', RATIO, '--focus=false',
          '--cwd', cwd, '--label', 'shell-lens', '--shell=none', '--json', '--', ...argv,
        ])
        .catch(() => null)
      if (ran === null || ran.exitCode !== 0) return null
      try {
        const id = (JSON.parse(ran.stdout) as { block_ids?: unknown[] }).block_ids?.[0]
        return typeof id === 'string' && id !== '' ? id : null
      } catch {
        return null
      }
    },

    close: async paneId => {
      await $.process.run(['rex', 'block', 'close', paneId])
    },

    // A pane closed in the Rex app runs on while the close can be undone, and Rex has no such pane
    // until it is.
    has: async paneId => {
      const ran = await $.process.run(['rex', 'block', 'inspect', paneId], { timeoutMs: LOOKUP_MS }).catch(() => null)
      if (ran?.exitCode === 0) return true
      return ran?.exitCode === NOT_FOUND ? false : null
    },

    // Rex focuses the block it zooms, and unzooms when another one of the window is focused.
    focus: paneId => isDone(['focus', paneId]),
    zoom: paneId => isDone(['zoom', paneId, '--on']),
    focusClaude: () => isDone(['focus', block]),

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
      return isDone(['api', 'call', '-s', at.session, 'session.new_layer', JSON.stringify(layer)])
    },
  }
}
