import type { ConfigRow, ConfigValue, UiOpenResult } from 'claude-code'

export const COMMAND = 'shell-lens'
export const DESCRIPTION = 'Show the shell commands of this session in a pane · full, close, settings, help'
export const PANE_BUTTON = '▸ Bash pane'
export const ARGUMENT_HINT = '[full|close|settings|help]'

const SUBCOMMANDS = ['', 'full', 'close', 'settings', 'help'] as const
export type Subcommand = (typeof SUBCOMMANDS)[number]

export const subcommand = (args: string): Subcommand | null => {
  const word = args.trim().toLowerCase()
  return SUBCOMMANDS.find(s => s === word) ?? null
}

const KEYS =
  'the arrows scroll it, c copies the open command, o shows its full output and heredocs, x collapses it, b goes back to the main conversation from a subagent view.'

const VIEWER_KEYS = [
  'Its keys:',
  '  ↑ ↓         go from row to row, through an open card taller than the pane',
  '  PgUp PgDn   scroll by a page',
  '  Enter       open or fold the row',
  '  c           copy the command',
  '  e           show the command large, over the window (Rex); q or Esc closes it',
  '  o           show the full output and heredocs of the open card, or fold them again',
  '  x           collapse the open card',
  "  a           on a subagent's row: offer its conversation in Claude Code, where 1 opens it",
  '  b           from a subagent view: offer the main conversation the same way',
  '  Esc         give the keyboard back to Claude Code',
  '  q           close the pane',
  'A click on a row or a button presses it, the wheel scrolls; Shift+drag (Option in some terminals) selects text.',
]

export const TERMINAL_USAGE = [
  '/shell-lens            open the Bash pane in a terminal pane beside this one, or move the keyboard to it',
  "/shell-lens full       zoom it to the multiplexer's whole window; Esc puts it back",
  '/shell-lens close      close it',
  '/shell-lens settings   its options, and the line that changes each',
  `Ctrl+X Tab moves the keyboard to the pane too, or opens it once closed, as a click on ${PANE_BUTTON} in the footer does.`,
  ...VIEWER_KEYS,
].join('\n')

export const USAGE = [
  '/shell-lens            open the Bash pane beside the transcript',
  '/shell-lens full       open it over the whole window; Esc puts it back',
  '/shell-lens close      close it',
  '/shell-lens settings   its options, and the line that changes each',
  `Ctrl+X Tab moves the keyboard to the pane: ${KEYS} Esc gives the keyboard back.`,
  `Once the pane is closed, Ctrl+X Tab or a click on ${PANE_BUTTON} in the footer opens it.`,
].join('\n')

export const unknownText = (args: string, usage: string) => `Unknown argument: ${args.trim()}\n${usage}`

export const openedText = (isFull: boolean, opened: UiOpenResult) => {
  if (!opened.isPlaced) return `Bash pane opened, not shown yet: ${opened.reason}`
  return isFull
    ? `Bash pane opened over the whole window: ${KEYS} Esc puts it back beside the transcript.`
    : `Bash pane opened. Ctrl+X Tab moves the keyboard to it: ${KEYS} /shell-lens help lists the other commands, /shell-lens settings the options.`
}

export const CLOSED = `Bash pane closed. Ctrl+X Tab, ${PANE_BUTTON} in the footer or /shell-lens opens it again.`

// A toast is cut short: what to do comes before why.
export const notPlacedText = (reason: string) => `Click ${PANE_BUTTON} in the footer, or type /shell-lens, to show the Bash pane: ${reason}`

const TERMINAL_HINT = 'Ctrl+X Tab moves the keyboard to it, /shell-lens help lists its keys.'
export const TERMINAL_OPENED = `Bash pane opened in a terminal pane beside this one. ${TERMINAL_HINT}`
export const TERMINAL_FOCUSED = 'Keyboard moved to the Bash pane, in the terminal pane beside this one. Esc gives it back.'
export const TERMINAL_ZOOMED = 'Bash pane over the whole window. Esc puts it back beside this one.'
export const notReachedText = (asked: 'focus' | 'zoom') =>
  `The Bash pane is open in the terminal pane beside this one, but the multiplexer did not ${asked} it.`
export const fallbackText = (reason: string) => `No terminal pane: ${reason}. The Bash pane opens in Claude Code instead.`

const shown = (value: ConfigValue) =>
  typeof value === 'boolean' ? (value ? 'on' : 'off') : Array.isArray(value) ? value.join(', ') : String(value)

const setLine = (row: ConfigRow) => {
  const value = row.kind === 'boolean' ? String(!row.value) : (row.options?.join('|') ?? '<value>')
  return `  /config ${row.key}=${value}`
}

export const settingsText = (rows: readonly ConfigRow[]) => {
  // settings.json keys a --plugin-dir plugin as `<name>@inline`: match the name either way.
  const own = rows.filter(row => row.provider.plugin.split('@')[0] === COMMAND)
  if (own.length === 0) return "No shell-lens options in /config: set them with /plugin, on shell-lens's page."
  const lines = own.flatMap(row =>
    row.isLocked ? [`${row.label}: ${shown(row.value)} (set by your organization)`] : [`${row.label}: ${shown(row.value)}`, setLine(row)],
  )
  return ['shell-lens options. Change one in /config, or type the line under it:', ...lines].join('\n')
}
