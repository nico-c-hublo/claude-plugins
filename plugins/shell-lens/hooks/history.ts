import { atom, read, update } from 'claude-code'
import type { CoreEngineInterface, StateDollar } from 'claude-code'

import type { BashCall } from '../types'

// The calls the session keeps, newest last, and each output's last characters.
export const KEEP_CALLS = 100
const KEEP_OUTPUT = 64_000
// The calls the pane shows, and the most the conversation keeps.
export const SHOWN_CALLS = 40
// What is kept with the conversation: the calls the pane shows, each output's last characters, and
// the whole under the engine's 100,000 characters a value.
const SAVED_OUTPUT = 2_000
const SAVED_SIZE = 90_000
// A command longer than SAVED_COMMAND (a long heredoc, say) is kept as its start, with a last line
// saying the rest was not kept. The cut one is exactly SAVED_COMMAND long, so it is never cut twice.
const SAVED_COMMAND = 16_000
const COMMAND_CUT = '\n# … the rest of this command was not kept with the conversation'
// The most one kept call may take: one still larger (a long description or note) is left out on its
// own, rather than with every call before it.
const SAVED_CALL = SAVED_SIZE / 2

// Change the tag when BashCall's fields change: a reload then starts from an empty list. A value
// added to a field's type needs no new tag: what older code wrote still reads the same. The other way
// round, older code reading a newer status draws it with no icon or tone: the tag does not guard that.
// This module is the only writer of `calls`, `saved` and `agents`: a call changes through `change`,
// a label through `nameAgent`. The functions that take $ are declarations: the engine follows $
// past an import into those alone.
const calls = atom({ plugin: 'shell-lens', key: 'calls' } as const, [], { shape: 'calls-2' })
const saved = atom({ plugin: 'shell-lens', key: 'saved' } as const, { calls: [], agents: {} }, { shape: 'saved-1' })
// agentId -> "type: description", the subagents' labels, kept with the calls they ran.
const agents = atom({ plugin: 'shell-lens', key: 'agents' } as const, {})

export const tail = (text: string, max = KEEP_OUTPUT) => (text.length > max ? text.slice(text.length - max) : text)

const CUT_OFF = 'Its result was not kept: the conversation closed while it ran.'

// The saved calls this session has not run, with the session's own: a resume or a fork brings the
// saved ones back. One that was running when the conversation closed has no result to show, and
// may have succeeded as well as failed: it is neither. Up to 0.10.0 such a call was kept as failed,
// with the same note: it comes back without a result too. One in the background keeps the output it
// had printed.
const merge = (kept: BashCall[], live: BashCall[]): BashCall[] => {
  const ids = new Set(live.map(c => c.id))
  const restored = kept
    .filter(c => !ids.has(c.id))
    .map(c =>
      c.status === 'running' || (c.status === 'error' && c.note === CUT_OFF)
        ? { ...c, status: 'unknown' as const, endedAt: null, note: CUT_OFF }
        : c,
    )
  return [...restored, ...live].sort((a, b) => a.startedAt - b.startedAt)
}

// The start of a command, cut to SAVED_COMMAND with a last line saying so.
const head = (command: string) =>
  command.length > SAVED_COMMAND ? command.slice(0, SAVED_COMMAND - COMMAND_CUT.length) + COMMAND_CUT : command

// One call as saved with the conversation: its command's start and each output's tail. Haiku's lines
// follow the lines of the whole command, so a cut command keeps none: its card may ask again.
const forSaving = (c: BashCall): BashCall => {
  const command = head(c.command)
  return {
    ...c,
    command,
    ai: command === c.command ? c.ai : null,
    stdout: tail(c.stdout, SAVED_OUTPUT),
    stderr: tail(c.stderr, SAVED_OUTPUT),
  }
}

// The history as it is kept: the last calls shown, each one cut short, a call too large even then
// left out, and the oldest dropped past the size.
const compact = (list: BashCall[], labels: Record<string, string>) => {
  let kept = list
    .slice(-SHOWN_CALLS)
    .map(forSaving)
    .filter(c => JSON.stringify(c).length <= SAVED_CALL)
  const value = () => ({
    calls: kept,
    agents: Object.fromEntries(Object.entries(labels).filter(([id]) => kept.some(c => c.agentId === id))),
  })
  while (kept.length > 0 && JSON.stringify(value()).length > SAVED_SIZE) kept = kept.slice(1)
  return value()
}

// A list mapper that changes one call.
const patching =
  (id: string, change: (call: BashCall) => Partial<BashCall>) =>
  (list: BashCall[]): BashCall[] =>
    list.map(call => (call.id === id ? { ...call, ...change(call) } : call))

// Every change to the calls is kept with the conversation as well, merged with what came back.
// Changes go one at a time: `update` retries each value on its own, not the calls and their kept
// copy together, so two at once (a result, a background poll, Haiku's lines) could otherwise write
// the older list last.
let changing: Promise<unknown> = Promise.resolve()
function change($: StateDollar, fn: (list: BashCall[]) => BashCall[], keptMapper = (list: BashCall[]) => list): Promise<void> {
  const run = changing.then(async () => {
    const list = await update($, calls, fn)
    const labels = await read($, agents)
    await update($, saved, kept => compact(merge(keptMapper(kept.calls), list), { ...kept.agents, ...labels }), { lasts: 'transcript' })
  })
  changing = run.catch(() => undefined)
  return run
}

// A call that starts, after the session's others; the oldest go past KEEP_CALLS.
export function add($: StateDollar, call: BashCall) {
  return change($, list => [...list, call].slice(-KEEP_CALLS))
}

// A subagent's label, found the first time it runs a command.
export async function nameAgent($: StateDollar & Pick<CoreEngineInterface, 'agent'>, agentId: string) {
  if (agentId in (await read($, agents))) return
  const found = (await $.agent.list()).find(a => a.id === agentId)
  const label = found ? `${found.type}: ${found.description}` : `agent ${agentId.slice(0, 6)}`
  await update($, agents, map => ({ ...map, [agentId]: label }))
}

// One call changed wherever it is kept: in the session's list, or among those a resume or a fork
// brought back, which only the kept copy holds.
export function patch($: StateDollar, id: string, fn: (call: BashCall) => Partial<BashCall>) {
  return change($, patching(id, fn), patching(id, fn))
}

// The calls this session ran, without those a resume or a fork brought back: what still runs.
export function live($: StateDollar) {
  return read($, calls)
}

// The calls and the subagents' labels: the session's own, with those a resume or a fork brought back.
export async function known($: StateDollar) {
  const kept = await read($, saved)
  return { calls: merge(kept.calls, await read($, calls)), labels: { ...kept.agents, ...(await read($, agents)) } }
}

// The call a transcript row stands for, as the pane keeps it; null once it is gone from the list.
export async function callFor($: StateDollar, id: string) {
  return (await known($)).calls.find(c => c.id === id) ?? null
}
