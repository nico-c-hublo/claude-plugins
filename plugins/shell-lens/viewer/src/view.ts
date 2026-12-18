import type { ReactElement } from 'react'

import type { ViewerState } from '../../types'
import { breakdowns, EMPTY_HINT, isOpenIn, pane } from '../../hooks/card'
import { elements } from './elements'

export type { ViewerState } from '../../types'

// A state missing a field draws with its default; one without calls is none.
export const withDefaults = (state: Partial<ViewerState>): ViewerState => {
  if (!Array.isArray(state.calls)) throw new Error('no calls list')
  return { cwd: '/', agents: {}, view: {}, outputLines: 15, now: Date.now(), ...state, calls: state.calls }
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
