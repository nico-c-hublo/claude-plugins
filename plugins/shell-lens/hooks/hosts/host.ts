import type { EngineInterface } from 'claude-code'

// What the mod needs from the multiplexer Claude Code runs in: a pane beside Claude Code's own,
// running the viewer. Copied from session-shepherd's Host, not shared: plugins install apart.

export type $ = EngineInterface

export type Host = {
  name: string
  // Opens a pane right of Claude Code's, without taking focus, running `argv` in `cwd`; resolves its
  // id, or null when the multiplexer refused. The pane closes when its program exits.
  open: (argv: string[], cwd: string) => Promise<string | null>
  close: (paneId: string) => Promise<void>
  // False only when the multiplexer answers that it has no such pane: a failed lookup says nothing.
  has: (paneId: string) => Promise<boolean>
  // Each resolves whether the multiplexer did it.
  focus: (paneId: string) => Promise<boolean>
  // Over the multiplexer's whole window, with the keyboard, until Claude Code's pane is focused.
  zoom: (paneId: string) => Promise<boolean>
  focusClaude: () => Promise<boolean>
}
