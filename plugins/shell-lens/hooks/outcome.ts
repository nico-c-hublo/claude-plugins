import type { BuiltinToolResults, ToolCallResult } from 'claude-code'

import type { BashCall } from '../types'
import { elapsed } from './format'

// What a Bash call's result makes of it: the fields the tool.call hook writes once `next` answers.
// Pure, so each shape of the result is tested on its own (tests/outcome.test.ts).

export type BashRan = ToolCallResult<'Bash'>

export type Outcome = Pick<BashCall, 'status' | 'exitCode' | 'stdout' | 'stderr' | 'note' | 'backgroundPath'>

// A failed command comes back without the tool's record, only the text the model reads, which
// says `Exit code N`, on its first line so far. That is Claude Code's wording, not a typed field:
// if it changes, the code is 'unknown' and the card shows `exit ?` rather than no code at all.
const EXIT_CODE = /Exit code (\d+)/
// That line is dropped from the output only when it is the first line and holds nothing else, so a
// command's own words stay.
const EXIT_LINE = /^Exit code \d+(?:\n|$)/

// The record of a command that ran, typed by the platform. A hook ahead of this one may answer a
// record of its own that leaves fields out: each is read as possibly missing.
//
// Two of its fields are @internal in the platform's types, and may go away:
// - backgroundOutputPath: without it, a command in the background shows the output it had printed
//   when it went there, and the pane stops reading what it prints after.
// - stdoutHoldsOutputEnd, not read: when the output was too large and persisted, stdout holds its
//   first part, a line saying the middle was left out, and its last lines. The pane shows the
//   persisted file instead (persistedPath), and stdout as it is when that file cannot be read, so
//   it loses nothing if the field goes away.
type BashRecord = Partial<BuiltinToolResults['Bash']>

const NONE = { exitCode: null, stdout: '', stderr: '', note: '', backgroundPath: null } as const

// The file holding the whole output, when it was too large to come back inline. The caller reads it
// and hands its text to outcome().
export const persistedPath = (ran: BashRan): string | null => (ran.isError ? null : ran.result?.persistedOutputPath || null)

// The call's new fields from its result. `persisted` is the text of the file persistedPath() named,
// null when there was none or it could not be read. Output is whole: the caller keeps its tail.
export const outcome = (ran: BashRan, persisted: string | null): Outcome => {
  if (ran.deny !== undefined) return { ...NONE, status: 'denied', note: ran.deny }
  if (ran.isError) {
    const text = ran.text ?? ''
    const code = EXIT_CODE.exec(text)
    return { ...NONE, status: 'error', exitCode: code ? Number(code[1]) : 'unknown', stdout: text.replace(EXIT_LINE, '') }
  }
  // Typed as always there; read as possibly missing all the same, so that a hook answering none
  // leaves the call finished rather than running.
  const r: BashRecord = ran.result ?? {}
  const notes = [
    r.interrupted ? 'Interrupted.' : '',
    r.returnCodeInterpretation ?? '',
    r.timedOutAfterMs ? `Timed out after ${elapsed(r.timedOutAfterMs)}, moved to the background.` : '',
    r.backgroundTaskId ? `Running in the background (task ${r.backgroundTaskId}).` : '',
  ].filter(Boolean)
  return {
    ...NONE,
    status: r.backgroundTaskId ? 'background' : 'ok',
    stdout: persisted ?? r.stdout ?? ran.text ?? '',
    stderr: r.stderr ?? '',
    note: notes.join(' '),
    backgroundPath: r.backgroundOutputPath ?? null,
  }
}
