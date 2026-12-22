import type { ReactElement } from 'react'

import type { ViewerAction, ViewerState } from '../../types'
import { breakdowns, EMPTY_HINT, isOpenIn, pane } from '../../hooks/card'
import { elements } from './elements'

export type { ViewerState } from '../../types'

// A state missing a field draws with its default; one without calls is none.
export const withDefaults = (state: Partial<ViewerState>): ViewerState => {
  if (!Array.isArray(state.calls)) throw new Error('no calls list')
  return { cwd: '/', agents: {}, view: {}, outputLines: 15, now: Date.now(), flippedIds: [], fullIds: [], canExpand: false, notice: null, ...state, calls: state.calls }
}

// Twice the 40 calls a state holds at most: the view shown, and the one before it.
const analysis = breakdowns(80)

const ignore = () => undefined

export const isOpenInState = ({ calls, flippedIds }: ViewerState) => isOpenIn(calls, flippedIds)

// Without selectedId, as piped, no row holds the keyboard.
type Drawn = { columns: number; now: number; selectedId?: string; act?: (action: ViewerAction) => void }

export const screen = (state: ViewerState, { columns, now, selectedId, act = ignore }: Drawn) =>
  pane({
    els: elements,
    layout: { width: columns, isFullWindow: false, outputLines: state.outputLines, isTerminal: true },
    facts: { analysis, cwd: state.cwd, now, labels: state.agents, viewAgent: state.view.agentId, askingIds: [] },
    person: { isOpen: isOpenInState(state), fullIds: state.fullIds, ...(selectedId === undefined ? {} : { selectedId }) },
    actions: {
      toggle: ({ id }) => act({ kind: 'toggle', id }),
      toggleFull: id => act({ kind: 'full', id }),
      copy: ({ id }) => act({ kind: 'copy', id }),
      openAgent: agentId => act({ kind: 'agent', agentId }),
      ...(state.canExpand ? { expand: ({ id }) => act({ kind: 'expand', id }) } : {}),
      back: () => act({ kind: 'back' }),
    },
    calls: state.calls,
    hint: EMPTY_HINT,
  }) as unknown as ReactElement
