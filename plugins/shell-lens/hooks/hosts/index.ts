import { herdr } from './herdr'
import { herdrApp } from './herdr-app'
import type { $, Host } from './host'
import { rex } from './rex'
import { tmux } from './tmux'

export type { Host } from './host'

// A multiplexer run in another's pane inherits its variables, so those tmux and Herdr run in, the
// desktop apps, come last. Only TERM_PROGRAM tells which of tmux and Herdr is in the other.
export async function detectHost($: $): Promise<Host | null> {
  const isInTmux = (await $.env.get('TERM_PROGRAM')) === 'tmux'
  return (isInTmux ? await tmux($) : null) ?? (await herdr($)) ?? (await tmux($)) ?? (await herdrApp($)) ?? (await rex($))
}
