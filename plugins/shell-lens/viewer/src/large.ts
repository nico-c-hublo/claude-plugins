// One command shown large: what it does on the left, in words then in code, what it printed on the
// right. Drawn with Ink alone, so it can pin a column and lay out what the card cannot.
import { measureElement, useApp, useInput, useStdin, useWindowSize, type DOMElement } from 'ink'
import { createElement as el, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'

import { breakdowns, haikuLinesApart, ICON, nestedRows, output, separatorTitle, timeOf, TONE } from '../../hooks/card'
import { details, foldLines } from '../../hooks/shell'
import { joinTitle, leadingCds, ranIn, titleParts } from '../../hooks/title'
import type { BashCall } from '../../types'
import { useNotice, type Act } from './app'
import { Box, elements, Text } from './elements'
import { highlight } from './highlight'
import { useMouse } from './mouse'
import { blocksOf, headlinesOf, verdictOf, type Block, type Part } from './reading'
import type { ViewerState } from './view'

const SIDE_BY_SIDE = 120
const LEFT_SHARE = 0.55
const LEFT_MOST = 96
const NUMBER_WIDTH = 4
const WHEEL_ROWS = 3

const analysis = breakdowns(1)

const Code = ({ code }: { code: string }) =>
  el(
    Text,
    { wrap: 'wrap' },
    ...highlight(code).map((token, i) => el(Text, { key: i, color: token.color, dimColor: token.dim === true }, token.text)),
  )

// A line that wraps goes on beside its mark, not under it.
const Marked = ({ mark, isDim, children }: { mark: string; isDim?: boolean; children?: ReactNode }) =>
  el(Box, null, el(Box, { width: 2, flexShrink: 0 }, el(Text, { dimColor: isDim === true }, mark)), el(Box, { flexGrow: 1, flexShrink: 1 }, children))

const Fed = ({ lines, isUnfolded }: { lines: string[]; isUnfolded: boolean }) => {
  const { shown, hidden } = isUnfolded ? { shown: lines, hidden: 0 } : foldLines(lines)
  return el(
    Box,
    { flexDirection: 'column' },
    ...shown.map((line, i) => el(Marked, { key: i, mark: '┆', isDim: true }, el(Text, { dimColor: true, wrap: 'wrap' }, line))),
    hidden > 0 ? el(Text, { dimColor: true }, `┆ … ${hidden} more lines`) : null,
  )
}

const Pipeline = ({ block, isUnfolded }: { block: Extract<Block, { kind: 'pipeline' }>; isUnfolded: boolean }) => {
  const lead = block.lead === '' ? null : `↓ ${block.lead.startsWith('if') ? 'only ' : ''}${block.lead}`
  const notes = (part: Part) => [
    details(part.step) === '' ? null : el(Text, { dimColor: true }, details(part.step)),
    ...(nestedRows(elements, part.step.nested, 0) as unknown as ReactNode[]),
    part.input.length === 0 ? null : el(Fed, { lines: part.input, isUnfolded }),
  ]
  return el(
    Box,
    { flexDirection: 'column', marginBottom: 1 },
    lead === null ? null : el(Box, { paddingLeft: NUMBER_WIDTH }, el(Text, { color: 'warning' }, lead)),
    el(
      Box,
      null,
      el(Box, { width: NUMBER_WIDTH, flexShrink: 0 }, el(Text, { bold: true, color: 'claude' }, String(block.number ?? '•'))),
      el(
        Box,
        { flexDirection: 'column', flexGrow: 1, flexShrink: 1 },
        ...headlinesOf(block.parts).map((line, i) =>
          el(Text, { key: `said${i}`, bold: true, wrap: 'wrap' }, line.text, line.isHaiku ? el(Text, { dimColor: true }, ' ✦') : null),
        ),
        ...block.parts.map((part, i) =>
          el(
            Box,
            { key: i, flexDirection: 'column' },
            el(Marked, { mark: '│', isDim: true }, el(Code, { code: part.code.trimEnd() })),
            el(Box, { flexDirection: 'column', paddingLeft: 2 }, ...notes(part)),
          ),
        ),
      ),
    ),
  )
}

// The output's own header starts with a blank line: no gap of the heading's there.
const Heading = ({ text, gap = 1 }: { text: string; gap?: number }) => el(Box, { marginBottom: gap }, el(Text, { dimColor: true, bold: true }, text))

// One of two columns: it scrolls with the other until its own end shows, then stays put.
const Column = ({ isBeside, offset, viewHeight, width, children }: { isBeside: boolean; offset: number; viewHeight: number; width?: number; children?: ReactNode }) => {
  const ref = useRef<DOMElement>(null)
  const [height, setHeight] = useState(0)
  useEffect(() => {
    if (ref.current) setHeight(measureElement(ref.current).height)
  })
  const pinned = isBeside && height > 0 ? Math.max(0, offset - Math.max(0, height - viewHeight)) : 0
  // Stacked, a column shrunk to the view's height would draw its lines over each other.
  const share = !isBeside ? { flexShrink: 0 } : width === undefined ? { flexGrow: 1, flexShrink: 1 } : { width, flexShrink: 0 }
  return el(Box, { flexDirection: 'column', ...share }, el(Box, { ref, flexDirection: 'column', position: 'relative', top: pinned }, children))
}

type PageProps = {
  state: ViewerState
  call: BashCall
  columns: number
  now: number
  height?: number
  offset: number
  viewHeight: number
  isUnfolded: boolean
  footer: ReactNode
  viewRef?: RefObject<DOMElement | null>
  contentRef?: RefObject<DOMElement | null>
}

const Page = ({ state, call, columns, now, height, offset, viewHeight, isUnfolded, footer, viewRef, contentRef }: PageProps) => {
  const inner = columns - 2
  const isBeside = inner >= SIDE_BY_SIDE
  const found = analysis(call.id, call.command)
  const cds = leadingCds(call.command, ranIn(call, state.cwd))
  const skipped = found.steps.length > cds.count ? cds.count : 0
  const blocks = blocksOf(found, call.ai, skipped)
  const verdict = verdictOf(call)
  const about = [
    skipped > 0 && cds.dir !== null && call.description !== '' ? `in ${cds.dir}` : '',
    call.agentId === null ? '' : `⑂ ${state.agents[call.agentId] ?? 'subagent'}`,
  ].filter(line => line !== '')
  const printed = output(call, {
    els: elements,
    layout: { width: inner, isFullWindow: true, outputLines: Number.MAX_SAFE_INTEGER },
    facts: { analysis, cwd: state.cwd },
    person: { fullIds: [call.id] },
  }).rows as unknown as ReactNode[]

  return el(
    Box,
    { flexDirection: 'column', paddingX: 1, width: columns, ...(height === undefined ? {} : { height }) },
    el(
      Box,
      { gap: 1, flexShrink: 0 },
      el(Text, { color: TONE[call.status], bold: true }, ICON[call.status]),
      el(Text, { dimColor: true }, timeOf(call, now)),
      el(Box, { flexGrow: 1, flexShrink: 1 }, el(Text, { bold: true, wrap: 'truncate-end' }, joinTitle(titleParts(call, state.cwd)))),
      found.danger === null ? null : el(Box, { flexShrink: 0 }, el(Text, { color: 'error', bold: true }, `▲ ${found.danger}`)),
    ),
    el(Box, { flexShrink: 0 }, el(Text, { color: verdict.color, bold: true, wrap: 'truncate-end' }, verdict.text)),
    el(Box, { flexShrink: 0, flexDirection: 'column', marginBottom: 1 }, ...about.map(line => el(Text, { key: line, dimColor: true, wrap: 'truncate-end' }, line))),
    el(
      Box,
      {
        ref: viewRef,
        flexDirection: 'column',
        overflow: 'hidden',
        contentOffsetY: offset,
        ...(height === undefined ? {} : { flexGrow: 1, flexShrink: 1, flexBasis: 0 }),
      },
      el(
        Box,
        { ref: contentRef, flexDirection: isBeside ? 'row' : 'column', flexShrink: 0, gap: isBeside ? 3 : 1 },
        el(
          Column,
          { isBeside, offset, viewHeight, width: isBeside ? Math.min(LEFT_MOST, Math.floor(inner * LEFT_SHARE)) : inner },
          el(Heading, { text: 'WHAT IT DOES' }),
          ...blocks.map((block, i) => {
            if (block.kind === 'title') return el(Box, { key: i, marginBottom: 1, paddingLeft: NUMBER_WIDTH }, separatorTitle(elements.Text, { title: block.title, printed: '' }) as unknown as ReactNode)
            if (block.kind === 'code') return el(Box, { key: i, paddingLeft: NUMBER_WIDTH, marginBottom: 1 }, el(Text, { dimColor: true }, block.lines.join('\n')))
            return el(Pipeline, { key: i, block, isUnfolded })
          }),
          // Haiku's lines follow the command's own: without rows they cannot go beside their steps.
          found.rows === null && call.ai !== null
            ? el(Box, { flexDirection: 'column' }, el(Text, { dimColor: true }, 'Explained by Haiku'), ...(haikuLinesApart(elements.Text, call.command, call.ai) as unknown as ReactNode[]))
            : null,
        ),
        el(
          Column,
          { isBeside, offset, viewHeight },
          el(Heading, { text: 'WHAT IT PRINTED', gap: 0 }),
          ...printed,
          call.note === '' ? null : el(Box, { marginTop: 1 }, el(Text, { color: 'warning', wrap: 'wrap' }, call.note)),
        ),
      ),
    ),
    footer,
  )
}

const Gone = () => el(Text, { dimColor: true }, ' This command is no longer kept. q closes the view.')

const isFolding = (call: BashCall) => blocksOf(analysis(call.id, call.command), null, 0).some(b => b.kind === 'pipeline' && b.parts.some(p => foldLines(p.input).hidden > 0))

export const LargeView = ({ state, id, act }: { state: ViewerState; id: string; act: Act }) => {
  const { columns, rows } = useWindowSize()
  const { exit } = useApp()
  const { isRawModeSupported: hasKeyboard } = useStdin()
  const call = state.calls.find(c => c.id === id)
  const [receivedAt, setReceivedAt] = useState(() => Date.now())
  useEffect(() => setReceivedAt(Date.now()), [state])
  const [, setTick] = useState(0)
  const isRunning = call?.status === 'running'
  useEffect(() => {
    if (!isRunning) return
    const timer = setInterval(() => setTick(n => n + 1), 1_000)
    return () => clearInterval(timer)
  }, [isRunning])

  const viewRef = useRef<DOMElement>(null)
  const contentRef = useRef<DOMElement>(null)
  const [offset, setOffset] = useState(0)
  const [viewHeight, setViewHeight] = useState(0)
  const [below, setBelow] = useState(0)
  const [isUnfolded, setUnfolded] = useState(false)
  const hidden = () =>
    viewRef.current && contentRef.current ? Math.max(0, measureElement(contentRef.current).height - measureElement(viewRef.current).height) : 0
  useEffect(() => {
    if (viewRef.current) setViewHeight(measureElement(viewRef.current).height)
    // A terminal made larger leaves less to scroll.
    if (offset > hidden()) setOffset(hidden())
    setBelow(Math.max(0, hidden() - offset))
  })
  const scroll = (by: number) => setOffset(o => Math.max(0, Math.min(o + by, hidden())))
  const page = () => Math.max(1, viewHeight - 1)

  useInput(
    (input, key) => {
      if (key.eventType === 'release') return
      const letter = key.ctrl || key.meta ? '' : input.toLowerCase()
      if (key.escape || letter === 'q') exit()
      else if (key.upArrow) scroll(-1)
      else if (key.downArrow) scroll(1)
      else if (key.pageUp) scroll(-page())
      else if (key.pageDown) scroll(page())
      else if (letter === 'c') act({ kind: 'copy', id })
      else if (letter === 'o') setUnfolded(u => !u)
    },
    { isActive: hasKeyboard },
  )
  useMouse(
    event => {
      if (event.kind === 'wheel') scroll(event.direction * WHEEL_ROWS)
    },
    { isActive: hasKeyboard },
  )

  const notice = useNotice(state.notice)
  if (call === undefined) return el(Gone)
  const keys = `↑ ↓ PgUp PgDn: scroll · c: copy command${isFolding(call) ? ` · o: ${isUnfolded ? 'fold' : 'full'} input` : ''} · q or Esc: close`
  const footer = el(
    Box,
    { flexShrink: 0, height: 1, gap: 2 },
    el(Box, { flexShrink: 1 }, el(Text, { dimColor: notice === null, wrap: 'truncate-end' }, notice ?? keys)),
    below > 0 ? el(Box, { flexShrink: 0 }, el(Text, { color: 'warning' }, `↓ ${below} more`)) : null,
  )
  const now = state.now + Math.max(0, Date.now() - receivedAt)
  return el(Page, { state, call, columns, now, height: rows, offset, viewHeight, isUnfolded, footer, viewRef, contentRef })
}

// The whole view, unscrolled: for a pipe, which has no keys and no height.
export const drawLargeOnce = (state: ViewerState, id: string, columns: number) => {
  const call = state.calls.find(c => c.id === id)
  if (call === undefined) return el(Gone)
  return el(Page, { state, call, columns, now: state.now, offset: 0, viewHeight: 0, isUnfolded: false, footer: null })
}
