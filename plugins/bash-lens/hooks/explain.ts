import { pretty } from './shell'

// Haiku's explanation of a command, one answer per line of the laid-out code, so each can sit
// beside its line in place of the glossary's.

// The most lines sent: past this, the glossary alone explains the rest.
export const MAX_LINES = 40
const MAX_LINE_CHARS = 400

export const EXPLAIN_SYSTEM =
  'You explain shell commands to a developer who watches an AI coding agent run them and wants to follow along. ' +
  'The command comes laid out with its lines numbered. ' +
  'Answer one line per numbered line that does something, as "N: <what it does and why it matters here>", at most 14 words. ' +
  'Do not repeat the command. Skip lines that are only keywords. Cover a nested script in its line\'s answer. ' +
  'Name anything destructive or that writes outside the project; ' +
  'say nothing of safety otherwise (no "read-only", "harmless" or "nothing is modified"). Plain text.'

// The lines numbered from 1, as the rows of the pane count them from 0.
export const lines = (command: string): string[] => pretty(command).split('\n').slice(0, MAX_LINES)

export const prompt = (description: string, command: string): string => {
  const all = pretty(command).split('\n')
  const numbered = all.slice(0, MAX_LINES).map((l, i) => `${i + 1}: ${l.length > MAX_LINE_CHARS ? `${l.slice(0, MAX_LINE_CHARS)}…` : l}`)
  const more = all.length > MAX_LINES ? `\n(${all.length - MAX_LINES} more lines not shown)` : ''
  return `The agent's own description: ${description || '(none)'}\n\nCommand:\n${numbered.join('\n')}${more}`
}

// "3: text" (or "3." / "3)") -> { 2: 'text' }; lines without a number, or a number past the
// command's lines, are dropped.
export const parse = (text: string, lineCount: number): Record<number, string> => {
  const out: Record<number, string> = {}
  for (const line of text.split('\n')) {
    const m = /^\s*(\d+)\s*[:.)]\s*(.+)$/.exec(line)
    if (!m) continue
    const n = Number(m[1])
    if (n < 1 || n > lineCount) continue
    out[n - 1] = m[2]!.trim()
  }
  return out
}
