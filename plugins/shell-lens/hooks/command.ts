import type { ConfigRow, ConfigValue, UiOpenResult } from 'claude-code'

export const COMMAND = 'shell-lens'
export const DESCRIPTION = 'Show the shell commands of this session in a pane · full, close, settings, help'
export const ARGUMENT_HINT = '[full|close|settings|help]'

const SUBCOMMANDS = ['', 'full', 'close', 'settings', 'help'] as const
export type Subcommand = (typeof SUBCOMMANDS)[number]

export const subcommand = (args: string): Subcommand | null => {
  const word = args.trim().toLowerCase()
  return SUBCOMMANDS.find(s => s === word) ?? null
}

const KEYS =
  'the arrows scroll it, c copies the open command, o shows its full output, x collapses it, b goes back to the main conversation from a subagent view.'

export const USAGE = [
  '/shell-lens            open the Bash pane beside the transcript',
  '/shell-lens full       open it over the whole window; Esc puts it back',
  '/shell-lens close      close it',
  '/shell-lens settings   its options, and the line that changes each',
  `Ctrl+X Tab moves the keyboard to the pane: ${KEYS} Esc gives the keyboard back.`,
].join('\n')

export const unknownText = (args: string) => `Unknown argument: ${args.trim()}\n${USAGE}`

export const openedText = (isFull: boolean, opened: UiOpenResult) => {
  if (!opened.isPlaced) return `Bash pane opened, not shown yet: ${opened.reason}`
  return isFull
    ? `Bash pane opened over the whole window: ${KEYS} Esc puts it back beside the transcript.`
    : `Bash pane opened. Ctrl+X Tab moves the keyboard to it: ${KEYS} /shell-lens help lists the other commands, /shell-lens settings the options.`
}

export const CLOSED = 'Bash pane closed. /shell-lens opens it again.'

export const TERMINAL_OPENED = 'Bash pane opened in a terminal pane beside this one. /shell-lens close closes it.'
export const TERMINAL_OPEN = 'The Bash pane is open in the terminal pane beside this one. /shell-lens close closes it.'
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
