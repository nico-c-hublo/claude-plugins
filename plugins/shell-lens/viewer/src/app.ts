import { Box, measureElement, Text, useApp, useInput, useStdin, useWindowSize, type DOMElement } from 'ink'
import { createElement as el, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react'

import type { ViewerAction } from '../../types'
import { useMouse } from './mouse'
import { isInViewport, pressableAt, pressableFor, PressablesContext, type Pressable } from './press'
import { clamp, indexAt, page, reveal, scrollBy, ScrollerContext, stepDown, stepUp, type Place, type Span } from './scroll'
import { isOpenInState, screen, type ViewerState } from './view'

export type Act = (action: ViewerAction) => void

const KEY_HINT = '↑ ↓ PgUp PgDn: move · Enter: open or fold · Esc: back to Claude Code · q: close'
const NOTICE_MS = 2_000
const WHEEL_ROWS = 3

const measure = (viewport: DOMElement | null, items: (DOMElement | null)[]) => {
  const spans: Span[] = []
  let top = 0
  for (const item of items) {
    const height = item === null ? 0 : measureElement(item).height
    spans.push({ top, height })
    top += height
  }
  return { spans, viewHeight: viewport === null ? 0 : measureElement(viewport).height }
}

export const useNotice = (notice: ViewerState['notice']) => {
  const [goneId, setGoneId] = useState<number | null>(null)
  const id = notice?.id ?? null
  useEffect(() => {
    if (id === null) return
    const timer = setTimeout(() => setGoneId(id), NOTICE_MS)
    return () => clearTimeout(timer)
  }, [id])
  return notice === null || id === goneId ? null : notice.text
}

export const App = ({ state, act }: { state: ViewerState; act: Act }) => {
  const { columns, rows } = useWindowSize()
  const { exit } = useApp()
  // False where the input is no terminal: Ink throws on reading keys there.
  const { isRawModeSupported: hasKeyboard } = useStdin()
  const receivedAt = useMemo(() => Date.now(), [state])
  const [, setTick] = useState(0)
  const isRunning = state.calls.some(c => c.status === 'running')
  useEffect(() => {
    if (!isRunning) return
    const timer = setInterval(() => setTick(n => n + 1), 1_000)
    return () => clearInterval(timer)
  }, [isRunning])
  const now = state.now + Date.now() - receivedAt

  // A ref, not a state: keys read at once each go on from the one before, ahead of the drawing.
  // Without a pinnedId, the keyboard follows the newest command.
  const keyboard = useRef<{ pinnedId: string | null; offset: number }>({ pinnedId: null, offset: 0 })
  const [, redraw] = useReducer((n: number) => n + 1, 0)
  const viewport = useRef<DOMElement | null>(null)
  const items = useRef<(DOMElement | null)[]>([])
  const { calls } = state
  const isOpen = isOpenInState(state)
  const placeNow = (): Place => ({
    index: Math.max(0, calls.findIndex(c => c.id === keyboard.current.pinnedId)),
    offset: keyboard.current.offset,
  })
  const goTo = ({ index, offset }: Place) => {
    keyboard.current = { pinnedId: index === 0 && offset === 0 ? null : (calls[index]?.id ?? null), offset }
    redraw()
  }
  const measured = () => measure(viewport.current, items.current.slice(0, calls.length))

  const pressables = useRef(new Set<Pressable>()).current

  const lastDrawn = useRef(new Map<string, { top: number; isOpen: boolean }>())
  useLayoutEffect(() => {
    const { spans, viewHeight } = measured()
    const { index, offset } = placeNow()
    const { pinnedId } = keyboard.current
    const selected = calls[index]
    const span = spans[index]
    const before = selected && lastDrawn.current.get(selected.id)
    lastDrawn.current = new Map(calls.map((call, i) => [call.id, { top: spans[i]?.top ?? 0, isOpen: isOpen(call) }]))
    if (pinnedId !== null && selected?.id !== pinnedId) return goTo({ index: 0, offset: 0 })
    if (selected === undefined || span === undefined) return
    let next = offset
    if (before !== undefined) {
      // A command started above pushes the rows down: the one the person is on stays where it was.
      if (pinnedId !== null) next += span.top - before.top
      if (before.isOpen !== isOpen(selected)) next = reveal(next, span, viewHeight)
    }
    next = clamp(next, spans, viewHeight)
    if (next !== offset) goTo({ index, offset: next })
  })

  // From the row the keyboard is on now, which the drawing may not show yet.
  const pressLetter = (letter: string, index: number) => {
    const button = pressableFor(pressables, viewport.current, items.current[index] ?? null, letter)
    const call = calls[index]
    if (button !== undefined) button.onPress()
    // A folded row has no button for these.
    else if (letter === 'c' && call !== undefined) act({ kind: 'copy', id: call.id })
    else if (letter === 'e' && call !== undefined && state.canExpand) act({ kind: 'expand', id: call.id })
  }

  useInput(
    (input, key) => {
      if (key.eventType === 'release') return
      const { spans, viewHeight } = measured()
      const place = placeNow()
      const selected = calls[place.index]
      const letter = key.ctrl || key.meta ? '' : input.toLowerCase()
      if (key.escape) act({ kind: 'leave' })
      else if (key.upArrow) goTo(stepUp(place, spans, viewHeight))
      else if (key.downArrow) goTo(stepDown(place, spans, viewHeight))
      else if (key.pageUp) goTo(page(place, spans, viewHeight, -1))
      else if (key.pageDown) goTo(page(place, spans, viewHeight, 1))
      else if (letter === 'q') exit()
      else if (key.return && selected !== undefined) act({ kind: 'toggle', id: selected.id })
      else if (letter !== '') pressLetter(letter, place.index)
    },
    { isActive: hasKeyboard },
  )

  useMouse(
    event => {
      const { spans, viewHeight } = measured()
      const place = placeNow()
      if (event.kind === 'wheel') return goTo(scrollBy(place, spans, viewHeight, event.direction * WHEEL_ROWS))
      const { offset } = place
      const pressed = pressableAt(pressables, viewport.current, offset, event)
      if (isInViewport(viewport.current, event)) {
        const index = indexAt(event.y - measureElement(viewport.current!).y + offset, spans)
        if (index >= 0) goTo({ index, offset })
      }
      pressed?.onPress()
    },
    { isActive: hasKeyboard },
  )

  const { index, offset } = placeNow()
  const notice = useNotice(state.notice)
  return el(
    Box,
    { height: rows, flexDirection: 'column', overflow: 'hidden' },
    // A row stretches the pane to its own height, which the box that scrolls needs: it fills what the header leaves.
    el(
      Box,
      { flexGrow: 1, flexShrink: 1, flexBasis: 0, overflow: 'hidden' },
      el(
        PressablesContext.Provider,
        { value: pressables },
        el(ScrollerContext.Provider, { value: { offset, viewport, items, selected: index } }, screen(state, { columns, now, selectedId: calls[index]?.id, act })),
      ),
    ),
    el(Box, { flexShrink: 0, height: 1 }, el(Text, { dimColor: notice === null, wrap: 'truncate-end' }, notice ?? KEY_HINT)),
  )
}

// Subscribes to the states as they come; draws the latest.
export type Feed = (onState: (state: ViewerState) => void) => void

export const Live = ({ feed, act, view = App }: { feed: Feed; act: Act; view?: (props: { state: ViewerState; act: Act }) => ReactNode }) => {
  const [state, setState] = useState<ViewerState | null>(null)
  useEffect(() => feed(setState), [feed])
  return state === null ? el(Text, { dimColor: true }, 'Waiting for Claude Code…') : el(view, { state, act })
}

export const drawOnce = (state: ViewerState, columns: number) => screen(state, { columns, now: state.now })
