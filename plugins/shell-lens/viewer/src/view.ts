import type { ReactElement } from 'react'

import type { AgentLabels, BashCall } from '../../types'
import { breakdownOf, EMPTY_HINT, isOpenIn, pane, type Breakdown } from '../../hooks/card'
import { elements } from './elements'

// What the mod sends the viewer: the calls the in-app pane would show, newest first, as filtered
// for the view, and what draws them.
export type ViewerState = {
  cwd: string
  calls: BashCall[]
  agents: AgentLabels
  view: { agentId?: string }
  outputLines: number
}

// What the person changed from the default, in the viewer itself.
export type Person = { flippedIds: string[]; fullIds: string[] }

const parsed = new Map<string, Breakdown & { command: string }>()
const analysis = (id: string, command: string): Breakdown => {
  const kept = parsed.get(id)
  if (kept?.command === command) return kept
  const entry = { command, ...breakdownOf(command) }
  parsed.set(id, entry)
  return entry
}

const none = () => undefined

export const screen = (state: ViewerState, { columns, now, person }: { columns: number; now: number; person: Person }) => {
  for (const id of parsed.keys()) if (!state.calls.some(c => c.id === id)) parsed.delete(id)
  return pane({
    els: elements,
    layout: { width: columns, isFullWindow: false, outputLines: state.outputLines },
    facts: { analysis, cwd: state.cwd, now, labels: state.agents, viewAgent: state.view.agentId, askingIds: [] },
    person: { isOpen: isOpenIn(state.calls, person.flippedIds), fullIds: person.fullIds },
    actions: { toggle: none, toggleFull: none, copy: none, openAgent: none, back: none },
    calls: state.calls,
    hint: EMPTY_HINT,
  }) as unknown as ReactElement
}
