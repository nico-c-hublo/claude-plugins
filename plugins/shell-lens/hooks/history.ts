import { atom, read, update } from 'claude-code'
import type { CoreEngineInterface, StateDollar } from 'claude-code'

import type { AgentLabels, BashCall } from '../types'

export const KEEP_CALLS = 100
const KEEP_OUTPUT = 64_000
// Also how many calls the conversation keeps, so a resume shows what the pane showed.
export const SHOWN_CALLS = 40
const SAVED_OUTPUT = 2_000
// The engine keeps at most 100,000 characters a value.
const SAVED_SIZE = 90_000
// A command longer than SAVED_COMMAND (a long heredoc, say) is kept as its start, with a last line
// saying the rest was not kept. The cut one is exactly SAVED_COMMAND long, so it is never cut twice.
const SAVED_COMMAND = 16_000
const COMMAND_CUT = '\n# … the rest of this command was not kept with the conversation'
// The most one kept call may take: one still larger (a long description or note) is left out on its
// own, rather than with every call before it.
const SAVED_CALL = SAVED_SIZE / 2
const CHANGE_MS = 1_000

type HistoryDollar = StateDollar & Pick<CoreEngineInterface, 'clock'>
type Change = (list: BashCall[]) => BashCall[]

// This module alone writes `calls`, `saved` and `agents`. Its functions that take $ are declarations:
// the engine follows $ past an import into those alone.

// Change the tag when BashCall's fields change: a reload then starts from an empty list. A value added
// to a field's type needs no new tag, but older code draws a newer status with no icon. Nor does an
// optional field the code reads with a fallback.
const calls = atom({ plugin: 'shell-lens', key: 'calls' } as const, [], { shape: 'calls-2' })
const saved = atom({ plugin: 'shell-lens', key: 'saved' } as const, { calls: [], agents: {} }, { shape: 'saved-1' })
const agents = atom({ plugin: 'shell-lens', key: 'agents' } as const, {})

export const tail = (text: string, max = KEEP_OUTPUT) => (text.length > max ? text.slice(text.length - max) : text)

const CUT_OFF = 'Its result was not kept: the conversation closed while it ran.'

// A call running when the conversation closed may have succeeded or failed: it comes back as
// neither, as does one kept as failed with the same note up to 0.10.0.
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

const head = (command: string) =>
  command.length > SAVED_COMMAND ? command.slice(0, SAVED_COMMAND - COMMAND_CUT.length) + COMMAND_CUT : command

// Haiku's lines follow the lines of the whole command, so a cut command keeps none: its card may
// ask again.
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

const compact = (list: BashCall[], labels: AgentLabels) => {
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

const patching =
  (id: string, change: (call: BashCall) => Partial<BashCall>): Change =>
  list =>
    list.map(call => (call.id === id ? { ...call, ...change(call) } : call))

// The calls as the last change left them: a kept copy written late, or again, holds these rather
// than those its own change saw.
let latest: BashCall[] = []

// Every change to the calls is kept with the conversation as well, merged with what came back.
async function write($: StateDollar, fn: Change, keptMapper: Change) {
  await update($, calls, list => (latest = fn(list)))
  const labels = await read($, agents)
  await update($, saved, kept => compact(merge(keptMapper(kept.calls), latest), { ...kept.agents, ...labels }), { lasts: 'transcript' })
}

// Changes go one at a time: `update` retries each value on its own, not the calls and their kept
// copy together, so two at once (a result, a background poll, Haiku's lines) could otherwise write
// the older list last.
// A write may not settle: it waits for other mods' hooks on state.set, whose time does not count
// while they wait on `$` (25 s measured, and the command with it). Past CHANGE_MS the next change goes
// on, and so does the caller; the write lands when it is let go.
// Resolves whether it was written in time.
let changing: Promise<unknown> = Promise.resolve()
function change($: HistoryDollar, fn: Change, keptMapper: Change = list => list): Promise<boolean> {
  const run = changing.then(() => Promise.race([write($, fn, keptMapper).then(() => true), $.clock.sleep(CHANGE_MS).then(() => false)]))
  changing = run.catch(() => undefined)
  return run
}

const adding =
  (call: BashCall): Change =>
  list =>
    list.some(c => c.id === call.id) ? list : [...list, call].slice(-KEEP_CALLS)

// The calls whose own write was held: it may land after their result, which then adds them. Any other
// call missing from the list was cleared from it.
const held = new Set<string>()

export async function add($: HistoryDollar, call: BashCall) {
  if (!(await change($, adding(call)))) held.add(call.id)
}

export function finish($: HistoryDollar, call: BashCall, result: Partial<BashCall>) {
  const finishing = patching(call.id, () => result)
  const wasHeld = held.delete(call.id)
  return change($, list => finishing(wasHeld ? adding(call)(list) : list), finishing)
}

export async function nameAgent($: StateDollar & Pick<CoreEngineInterface, 'agent'>, agentId: string) {
  if (agentId in (await read($, agents))) return
  const found = (await $.agent.list()).find(a => a.id === agentId)
  const label = found ? `${found.type}: ${found.description}` : `agent ${agentId.slice(0, 6)}`
  await update($, agents, map => ({ ...map, [agentId]: label }))
}

// One call changed wherever it is kept: in the session's list, or among those a resume or a fork
// brought back, which only the kept copy holds.
export function patch($: HistoryDollar, id: string, fn: (call: BashCall) => Partial<BashCall>) {
  return change($, patching(id, fn), patching(id, fn))
}

export function sessionCalls($: StateDollar) {
  return read($, calls)
}

export async function allCalls($: StateDollar) {
  const kept = await read($, saved)
  return { calls: merge(kept.calls, await read($, calls)), labels: { ...kept.agents, ...(await read($, agents)) } }
}

export async function callFor($: StateDollar, id: string) {
  return (await allCalls($)).calls.find(c => c.id === id) ?? null
}
