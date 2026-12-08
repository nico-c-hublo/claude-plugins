// What shell-lens keeps for the session in $.state.

// unknown: it was running when the conversation closed, and a resume or a fork has no result for it.
export type CallStatus = 'running' | 'ok' | 'error' | 'denied' | 'background' | 'unknown'

// One Bash call, from the moment it is asked for to its result.
export type BashCall = {
  id: string
  // The subagent or teammate loop that ran it; null on the main conversation.
  agentId: string | null
  description: string
  command: string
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

declare module 'claude-code' {
  interface PluginState {
    'shell-lens': {
      calls: Shaped<BashCall[]>
      // Calls whose open/closed state the person flipped from the default.
      toggled: string[]
      // Calls showing their whole output rather than the tail.
      full: string[]
      // agentId -> "type: description", for the label on each call.
      agents: Record<string, string>
      // Bumped every second while a call runs, so elapsed times move.
      tick: number
      // Haiku's one-line summary of a call, by tool_use_id, shown under its row in the
      // transcript. One member per call, so a summary arriving redraws that row alone.
      summaries: StateFamily<string>
      // The history kept with the conversation (lasts: 'transcript'), so a resume or a fork shows
      // it again: the last calls, their output cut short, and the labels of their agents.
      saved: Shaped<{ calls: BashCall[]; agents: Record<string, string> }>
      // Whether the pane is drawn and in front; the status line counts running commands otherwise.
      paneShown: boolean
      // In the inline transcript mode, the calls whose card the person opened there: a card is
      // folded to its header until then.
      inlineOpened: string[]
      // The calls whose Haiku explanation is on its way, so their open card says so.
      asking: string[]
      // The calls Haiku was asked about, so each is asked once, a reload included.
      asked: string[]
    }
  }
}
