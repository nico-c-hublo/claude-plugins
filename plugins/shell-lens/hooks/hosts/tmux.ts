import type { $, Host } from './host'
import { isDone, tryRun } from './run'

const WIDTH = '35%'
const LOOKUP_MS = 2_000
// Shares of the client: the lower rows stay clear, where Claude Code asks for permissions. -y is
// the popup's bottom.
const LARGE_VIEW = ['-w', '96%', '-h', '82%', '-y', '#{e|/:#{e|*:#{client_height},84},100}']
// A popup tmux refuses is refused at once.
const REFUSED_WITHIN_MS = 300

export async function tmux($: $): Promise<Host | null> {
  const env = await $.env.get('TMUX')
  const claude = await $.env.get('TMUX_PANE')
  if (!env || !claude) return null
  // TMUX is `<socket>,<server pid>,<session index>`: the socket names the server.
  const server = env.split(',')[0]!
  const tmuxTo = (...args: string[]) => ['tmux', '-S', server, ...args]
  const selecting = (pane: string) => ['select-window', '-t', pane, ';', 'select-pane', '-t', pane]

  return {
    name: 'tmux',

    open: async (argv, cwd) => {
      const ran = await tryRun($, tmuxTo('split-window', '-h', '-d', '-l', WIDTH, '-t', claude, '-c', cwd, '-P', '-F', '#{pane_id}', '--', ...argv))
      const pane = ran?.exitCode === 0 ? ran.stdout.trim() : ''
      if (pane === '') return null
      // Where the person's tmux keeps the pane of a program that ended, this one goes all the same.
      await tryRun($, tmuxTo('set-option', '-p', '-t', pane, 'remain-on-exit', 'off'))
      return pane
    },

    close: async pane => {
      await tryRun($, tmuxTo('kill-pane', '-t', pane))
    },

    // tmux answers for a pane that is gone too, with an empty line.
    has: async pane => {
      const ran = await tryRun($, tmuxTo('display-message', '-p', '-t', pane, '#{pane_id}'), { timeoutMs: LOOKUP_MS })
      return ran?.exitCode === 0 ? ran.stdout.trim() === pane : null
    },

    // Selecting another pane of a zoomed window ends its zoom.
    focus: pane => isDone($, tmuxTo(...selecting(pane))),
    focusClaude: () => isDone($, tmuxTo(...selecting(claude))),
    // resize-pane -Z takes the zoom off a window that has it.
    zoom: pane => isDone($, tmuxTo(...selecting(pane), ';', 'if-shell', '-F', '-t', pane, '#{window_zoomed_flag}', '', `resize-pane -Z -t ${pane}`)),

    // tmux answers once the popup is closed. It outlives the command that opened it, should that
    // one be stopped for taking too long.
    expand: async (argv, cwd) => {
      const closed = isDone($, tmuxTo('display-popup', '-E', '-t', claude, ...LARGE_VIEW, '-d', cwd, '--', ...argv))
      return Promise.race([closed, $.clock.sleep(REFUSED_WITHIN_MS).then(() => true)])
    },
  }
}
