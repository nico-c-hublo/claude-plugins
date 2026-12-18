import { expect, test } from 'bun:test'

import { clamp, indexAt, page, reveal, scrollBy, stepDown, stepUp } from '../src/scroll'

// A card taller than the view of 10, then three short ones.
const VIEW = 10
const SPANS = [
  { top: 0, height: 25 },
  { top: 25, height: 1 },
  { top: 26, height: 4 },
  { top: 30, height: 1 },
]

test('down scrolls to the end of a tall card before it goes to the next', () => {
  expect(stepDown({ index: 0, offset: 14 }, SPANS, VIEW)).toEqual({ index: 0, offset: 15 })
  expect(stepDown({ index: 0, offset: 15 }, SPANS, VIEW)).toEqual({ index: 1, offset: 16 })
  expect(stepDown({ index: 1, offset: 16 }, SPANS, VIEW)).toEqual({ index: 2, offset: 20 })
  expect(stepDown({ index: 3, offset: 21 }, SPANS, VIEW)).toEqual({ index: 3, offset: 21 })
})

test('up reaches a tall card by its end, then scrolls to its start', () => {
  expect(stepUp({ index: 1, offset: 21 }, SPANS, VIEW)).toEqual({ index: 0, offset: 15 })
  expect(stepUp({ index: 0, offset: 15 }, SPANS, VIEW)).toEqual({ index: 0, offset: 14 })
  expect(stepUp({ index: 0, offset: 0 }, SPANS, VIEW)).toEqual({ index: 0, offset: 0 })
})

test('a page keeps the selection while it shows, else takes the first header in view', () => {
  expect(page({ index: 0, offset: 0 }, SPANS, VIEW, 1)).toEqual({ index: 0, offset: 9 })
  expect(page({ index: 0, offset: 18 }, SPANS, VIEW, 1)).toEqual({ index: 0, offset: 21 })
  expect(page({ index: 3, offset: 21 }, SPANS, VIEW, -1)).toEqual({ index: 0, offset: 12 })
})

test('a few rows scroll like a page, within the content', () => {
  expect(scrollBy({ index: 0, offset: 0 }, SPANS, VIEW, 3)).toEqual({ index: 0, offset: 3 })
  expect(scrollBy({ index: 0, offset: 1 }, SPANS, VIEW, -3)).toEqual({ index: 0, offset: 0 })
  expect(scrollBy({ index: 3, offset: 21 }, SPANS, VIEW, -3)).toEqual({ index: 1, offset: 18 })
})

test('a row of the content is that of one card, or of none past the last', () => {
  expect([0, 24, 25, 29, 30, 31].map(row => indexAt(row, SPANS))).toEqual([0, 0, 1, 2, 3, -1])
})

test('reveal moves the least, and shows the start of what is taller than the view', () => {
  expect(reveal(0, { top: 4, height: 3 }, VIEW)).toBe(0)
  expect(reveal(0, { top: 9, height: 3 }, VIEW)).toBe(2)
  expect(reveal(8, { top: 4, height: 3 }, VIEW)).toBe(4)
  expect(reveal(0, SPANS[0]!, VIEW)).toBe(0)
})

test('the offset stays within the content', () => {
  expect(clamp(50, SPANS, VIEW)).toBe(21)
  expect(clamp(-3, SPANS, VIEW)).toBe(0)
  expect(clamp(5, SPANS.slice(1, 2), 40)).toBe(0)
  expect(clamp(5, [], VIEW)).toBe(0)
})
