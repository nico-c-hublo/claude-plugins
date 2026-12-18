import { Box, Text, useWindowSize } from 'ink'
import { createElement as el, useEffect, useMemo, useState } from 'react'

import { screen, type Person, type ViewerState } from './view'

const person: Person = { flippedIds: [], fullIds: [] }

export const App = ({ state }: { state: ViewerState }) => {
  const { columns, rows } = useWindowSize()
  const receivedAt = useMemo(() => Date.now(), [state])
  const [, setTick] = useState(0)
  const isRunning = state.calls.some(c => c.status === 'running')
  useEffect(() => {
    if (!isRunning) return
    const timer = setInterval(() => setTick(n => n + 1), 1_000)
    return () => clearInterval(timer)
  }, [isRunning])
  const now = state.now + Date.now() - receivedAt
  // The newest card is at the top: what does not fit is cut at the bottom.
  return el(Box, { height: rows, flexDirection: 'column', overflow: 'hidden' }, screen(state, { columns, now, person }))
}

// Subscribes to the states as they come; draws the latest.
export type Feed = (onState: (state: ViewerState) => void) => void

export const Live = ({ feed }: { feed: Feed }) => {
  const [state, setState] = useState<ViewerState | null>(null)
  useEffect(() => feed(setState), [feed])
  return state === null ? el(Text, { dimColor: true }, 'Waiting for Claude Code…') : el(App, { state })
}

export const drawOnce = (state: ViewerState, columns: number) => screen(state, { columns, now: state.now, person })
