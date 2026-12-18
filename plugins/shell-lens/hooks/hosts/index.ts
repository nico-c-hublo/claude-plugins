import type { $, Host } from './host'
import { rex } from './rex'

export type { Host } from './host'

// Rex last, once Herdr and tmux come: REX_BLOCK reaches a multiplexer nested in a Rex pane too.
export async function detectHost($: $): Promise<Host | null> {
  return await rex($)
}
