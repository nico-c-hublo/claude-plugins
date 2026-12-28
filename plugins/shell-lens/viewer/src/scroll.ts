import type { DOMElement } from 'ink'
import { createContext, type RefObject } from 'react'

// Rows are counted from the top of the scrolled content.
export type Span = { top: number; height: number }
export type Place = { index: number; offset: number }

const bottomOf = ({ top, height }: Span) => top + height

// The least move that shows the whole span; one taller than the view shows its start.
export const reveal = (offset: number, span: Span, viewHeight: number) => {
  if (span.height >= viewHeight || span.top < offset) return span.top
  return Math.max(offset, bottomOf(span) - viewHeight)
}

export const clamp = (offset: number, spans: Span[], viewHeight: number) => {
  const last = spans.at(-1)
  return Math.max(0, Math.min(offset, last === undefined ? 0 : bottomOf(last) - viewHeight))
}

// A line at a time through a card that goes on past the view, then to the next card.
export const stepDown = ({ index, offset }: Place, spans: Span[], viewHeight: number): Place => {
  const span = spans[index]
  if (span === undefined) return { index, offset }
  if (bottomOf(span) > offset + viewHeight) return { index, offset: offset + 1 }
  const next = spans[index + 1]
  return next === undefined ? { index, offset } : { index: index + 1, offset: reveal(offset, next, viewHeight) }
}

export const stepUp = ({ index, offset }: Place, spans: Span[], viewHeight: number): Place => {
  const span = spans[index]
  if (span === undefined) return { index, offset }
  if (span.top < offset) return { index, offset: offset - 1 }
  const previous = spans[index - 1]
  if (previous === undefined) return { index, offset }
  // Reached from below, a card taller than the view shows its end.
  const isTall = previous.height >= viewHeight
  return { index: index - 1, offset: isTall ? bottomOf(previous) - viewHeight : reveal(offset, previous, viewHeight) }
}

// The selection stays in view: a card scrolled past hands it to the first one whose header shows.
export const scrollBy = ({ index, offset }: Place, spans: Span[], viewHeight: number, rows: number): Place => {
  const moved = clamp(offset + rows, spans, viewHeight)
  const isInView = (span: Span) => span.top < moved + viewHeight && bottomOf(span) > moved
  const selected = spans[index]
  if (selected !== undefined && isInView(selected)) return { index, offset: moved }
  const withHeader = spans.findIndex(span => span.top >= moved && isInView(span))
  return { index: withHeader >= 0 ? withHeader : Math.max(0, spans.findIndex(isInView)), offset: moved }
}

export const page = (place: Place, spans: Span[], viewHeight: number, direction: 1 | -1) =>
  scrollBy(place, spans, viewHeight, direction * Math.max(1, viewHeight - 1))

export const indexAt = (row: number, spans: Span[]) => spans.findIndex(span => span.top <= row && row < bottomOf(span))

// What the app gives the box that scrolls: how far, the row the keyboard is on, and where to leave
// what it measures.
export type Scroller = {
  offset: number
  selected: number
  viewport: RefObject<DOMElement | null>
  items: RefObject<(DOMElement | null)[]>
}

export const ScrollerContext = createContext<Scroller | null>(null)
