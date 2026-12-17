import { Box, useWindowSize } from 'ink'
import { createElement as el, useEffect, useState } from 'react'

import { screen, type Person, type ViewerState } from './view'

const person: Person = { flippedIds: [], fullIds: [] }

export const App = ({ state }: { state: ViewerState }) => {
  const { columns, rows } = useWindowSize()
  const [receivedAt] = useState(Date.now)
  const [now, setNow] = useState(state.now)
  const isRunning = state.calls.some(c => c.status === 'running')
  useEffect(() => {
    if (!isRunning) return
    const timer = setInterval(() => setNow(state.now + Date.now() - receivedAt), 1_000)
    return () => clearInterval(timer)
  }, [isRunning, state.now, receivedAt])
  // The newest card is at the top: what does not fit is cut at the bottom.
  return el(Box, { height: rows, flexDirection: 'column', overflow: 'hidden' }, screen(state, { columns, now, person }))
}

export const drawOnce = (state: ViewerState, columns: number) => screen(state, { columns, now: state.now, person })
