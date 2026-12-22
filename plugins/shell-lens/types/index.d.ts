// unknown: it was running when the conversation closed, and a resume or a fork has no result for it.
export type CallStatus = 'running' | 'ok' | 'error' | 'denied' | 'background' | 'unknown'

export type BashCall = {
  id: string
  // The subagent or teammate loop that ran it; null on the main conversation.
  agentId: string | null
  description: string
  command: string
  // The folder its command started in: a subagent's own, else the session's, where an earlier cd
  // may have left it. Absent in a history kept before 0.13.1.
  cwd?: string
  startedAt: number
  endedAt: number | null
  status: CallStatus
  // null while it runs and when no code applies (it succeeded, was denied or went to the
  // background); 'unknown' when it failed and its error text did not give the code.
  exitCode: number | 'unknown' | null
  // The tail of what it printed, escape sequences kept (the pane replays them).
  stdout: string
  stderr: string
  // A line the engine or the tool added: the deny reason, an interruption, a timeout.
  note: string
  // The output file of a command run in the background, polled while it grows.
  backgroundPath: string | null
  // Haiku's explanation by line of the laid-out command (0-based, as pretty() splits it);
  // null when not asked, not back yet, or not numbered.
  ai: Record<number, string> | null
}

export type AgentLabels = Record<string, string>

// What the mod sends the viewer: the calls the in-app pane would show, newest first, as filtered
// for the view, and what draws them.
export type ViewerState = {
  cwd: string
  calls: BashCall[]
  agents: AgentLabels
  view: { agentId?: string }
  outputLines: number
  // The mod's clock when it sent the state: elapsed times count on from it, whatever the viewer's
  // machine's clock says.
  now: number
  // The cards the person flipped from the default, and those showing their full output. The mod keeps
  // them, as for the in-app pane, so a reload's new viewer opens on the same cards.
  flippedIds: string[]
  fullIds: string[]
  // Whether the multiplexer can show one command large.
  canExpand?: boolean
  // What the last action came to, each with a number of its own: the same text twice is said twice.
  notice: { id: number; text: string } | null
}

// What the person did in the viewer, sent back to the mod, which answers with a new state.
export type ViewerAction =
  | { kind: 'toggle' | 'full' | 'copy' | 'expand'; id: string }
  | { kind: 'agent'; agentId: string }
  | { kind: 'back' | 'leave' }

// A switch of Claude Code's view asked for in the viewer, offered above the prompt; no agentId is
// the main conversation.
export type ViewOffer = { id: number; agentId?: string; label: string }

// Where the pane stands: in front, behind another pane's tab, or closed, as one waiting for a wider
// terminal is. The terminal pane is in front until it is closed, by hand included.
export type PaneSeat = 'front' | 'behind' | 'closed'

declare module 'claude-code' {
  interface PluginState {
    'shell-lens': {
      calls: Shaped<BashCall[]>
      // Flipped from the default: the newest card open, the others folded.
      toggled: string[]
      full: string[]
      agents: AgentLabels
      // Bumped every second while a call runs, so elapsed times move.
      tick: number
      // One member per call, so a summary arriving redraws that row alone.
      summaries: StateFamily<string>
      // The history kept with the conversation (lasts: 'transcript'), so a resume or a fork shows
      // it again: the last calls, their output cut short, and the labels of their agents.
      saved: Shaped<{ calls: BashCall[]; agents: AgentLabels }>
      paneSeat: PaneSeat
      // Whether the terminal pane is open: a reload ends it, and opens it again.
      terminalOpen: boolean
      // Whether the person was told why the terminal pane did not open: once a session, reloads included.
      fallbackTold: boolean
      viewOffer: ViewOffer | null
      // In the inline transcript mode, the calls whose card the person opened there: a card is
      // folded to its header until then.
      inlineOpened: string[]
      asking: string[]
      // The calls Haiku was asked about, so each is asked once, a reload included.
      asked: string[]
    }
  }
}
