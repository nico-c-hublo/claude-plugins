import type { $, Host } from './host'

const RATIO = '35'

// REX_BLOCK names the Rex pane Claude Code runs in; anything nested in a Rex pane inherits it, so
// Rex is the last multiplexer asked.
export async function rex($: $): Promise<Host | null> {
  const block = await $.env.get('REX_BLOCK')
  if (!block) return null
  const isDone = async (argv: string[]) => {
    const ran = await $.process.run(['rex', ...argv]).catch(() => null)
    return ran !== null && ran.exitCode === 0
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

    // Rex focuses the block it zooms, and unzooms when another one of the window is focused.
    focus: paneId => isDone(['focus', paneId]),
    zoom: paneId => isDone(['zoom', paneId, '--on']),
    focusClaude: () => isDone(['focus', block]),
  }
}
