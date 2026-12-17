import type { ReactElement } from 'react'

import type { AgentLabels, BashCall } from '../../types'
import { breakdowns, EMPTY_HINT, isOpenIn, pane } from '../../hooks/card'
import { elements } from './elements'

// What the mod sends the viewer: the calls the in-app pane would show, newest first, as filtered
// for the view, and what draws them.
export type ViewerState = {
  cwd: string
  calls: BashCall[]
  agents: AgentLabels
  view: { agentId?: string }
  outputLines: number
  // The mod's clock when it sent the state: elapsed times count on from it, whatever this
  // machine's clock says.
  now: number
}

// What the person changed from the default, in the viewer itself.
export type Person = { flippedIds: string[]; fullIds: string[] }

// Twice the 40 calls a state holds at most: the view shown, and the one before it.
const analysis = breakdowns(80)

const none = () => undefined

export const screen = (state: ViewerState, { columns, now, person }: { columns: number; now: number; person: Person }) =>
  pane({
    els: elements,
    layout: { width: columns, isFullWindow: false, outputLines: state.outputLines },
    facts: { analysis, cwd: state.cwd, now, labels: state.agents, viewAgent: state.view.agentId, askingIds: [] },
    person: { isOpen: isOpenIn(state.calls, person.flippedIds), fullIds: person.fullIds },
    actions: { toggle: none, toggleFull: none, copy: none, openAgent: none, back: none },
    calls: state.calls,
    hint: EMPTY_HINT,
  }) as unknown as ReactElement
