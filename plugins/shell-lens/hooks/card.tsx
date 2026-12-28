import type { Elements, RenderChildren } from 'claude-code'

import type { AgentLabels, BashCall, CallStatus } from '../types'
import { elapsed } from './format'
import type { Danger } from './glossary'
import { linkPaths } from './paths'
import { plain, render, type Line } from './screen'
import {
  annotate, breakLine, countSteps, details, explainScript, firstDanger, foldHeredocs, foldLines, places, pretty, separatorsOf,
  type Joiner, type Row, type Separator, type Step,
} from './shell'
import { joinTitle, leadingCds, PROMPT, ranIn, titleParts } from './title'

export type CardElements = Pick<Elements['terminal'], 'Box' | 'Text' | 'Button' | 'Code' | 'Link' | 'Progress'>

export type Breakdown = { steps: Step[]; rows: Row[] | null; danger: Uppercase<Danger> | null }

const breakdownOf = (command: string): Breakdown => {
  const steps = explainScript(command)
  return { steps, rows: annotate(command), danger: firstDanger(steps) }
}

// Each call's breakdown, read once rather than on every redraw (a tick a second while one runs),
// and again only if its command changed. Holds the `max` read last.
export const breakdowns = (max: number) => {
  const parsed = new Map<string, Breakdown & { command: string }>()
  return (id: string, command: string): Breakdown => {
    let entry = parsed.get(id)
    parsed.delete(id)
    if (!entry || entry.command !== command) entry = { command, ...breakdownOf(command) }
    // Set again, so the map's order is the order last read: its first key is the least recent.
    parsed.set(id, entry)
    if (parsed.size > max) parsed.delete(parsed.keys().next().value!)
    return entry
  }
}

// What a card needs from where it is drawn: the pane, or a Bash row of the transcript (inline mode).
export type CardContext = {
  els: CardElements
  layout: {
    width: number
    // Over the whole window: code and its explanation side by side, output lines wrapped.
    isFullWindow: boolean
    outputLines: number
    // In a terminal's cells, where a column drawn with characters lines up.
    isTerminal: boolean
  }
  facts: {
    // The call's breakdown, read once by the caller and kept.
    analysis: (id: string, command: string) => Breakdown
    cwd: string
    now: number
    labels: AgentLabels
    // The subagent whose view the pane follows: its tag stays text there.
    viewAgent: string | null | undefined
    askingIds: string[]
    // Haiku's one line for the whole command, under the header; the pane leaves it out.
    summaryOf?: (call: BashCall) => string
  }
  person: {
    isOpen: (call: BashCall) => boolean
    fullIds: string[]
    keys: (call: BashCall, hotkey: string) => { plain?: true; hotkey?: string }
    // Where the keyboard is on one row at a time, as in the viewer: every row then says its keys, and
    // the viewer shows and answers those of the selected one.
    isSelected?: (call: BashCall) => boolean
  }
  actions: {
    toggle: (call: BashCall) => unknown
    toggleFull: (id: string) => unknown
    copy: (call: BashCall) => unknown
    openAgent: (agentId: string) => unknown
    // Shows the command large; absent where nothing can.
    expand?: (call: BashCall) => unknown
  }
}

// A call's card in the pane and its row in the transcript light together under the pointer.
export const scope = (id: string) => `shell-lens:${id}`.slice(0, 64)

export const ICON: Record<CallStatus, string> = { running: '◐', ok: '✓', error: '✗', denied: '⊘', background: '↻', unknown: '?' }
export const TONE: Record<CallStatus, string> = {
  running: 'warning',
  ok: 'success',
  error: 'error',
  denied: 'inactive',
  background: 'suggestion',
  unknown: 'inactive',
}

const NOTE_TONE: Record<CallStatus, string | undefined> = {
  running: 'warning',
  ok: 'warning',
  error: 'warning',
  denied: 'error',
  background: 'warning',
  unknown: undefined,
}

const exitOf = (call: BashCall) => {
  if (call.exitCode === 'unknown') return 'exit ?'
  if (call.exitCode === null || call.exitCode === 0) return null
  return `exit ${call.exitCode}`
}

export const timeOf = (call: BashCall, now: number) => (call.status === 'unknown' ? '—' : elapsed((call.endedAt ?? now) - call.startedAt))

// Beside the code, a joiner is said only where its operator does not speak for itself.
const LEAD: Partial<Record<Joiner, string>> = { or: 'if that failed: ', background: 'in the background, at once: ' }
// A nested step has no code line of its own: its operator goes before its text.
const OP: Record<Joiner, string> = { first: '', and: '&& ', or: '|| ', then: '', pipe: '| ', background: '& ' }
// The explanation sits beside the code when it keeps at least this many columns there, the code
// having taken its longest line, up to CODE_SHARE of the card; under the code otherwise.
const MIN_TEXT = 30
const CODE_SHARE = 0.55
const CODE_TEXT_GAP = 2
// A space, the rule, a space.
const RULED_GAP = 3
// Folded, an output line is cut past this many rows: one line of minified JSON would fill the pane.
const FOLDED_ROWS = 3
const HAIKU_MARK = ' ✦'

const JOIN_TEXT: Record<Joiner, string> = {
  first: '',
  and: '↓ only if that succeeded (&&)',
  or: '↓ only if that failed (||)',
  then: '↓ then (;)',
  pipe: '│ its output is piped into (|)',
  background: '↓ in the background (&), and at once',
}

const cut = (line: Line, most: number): Line => {
  if (plain(line).length <= most) return line
  let room = most - 1
  const kept = line.flatMap(span => {
    const text = span.text.slice(0, Math.max(0, room))
    room -= span.text.length
    return text === '' ? [] : [{ ...span, text }]
  })
  return [...kept, { text: '…', dim: true }]
}

const spans = ({ Text, Link }: CardElements, cwd: string) => (line: Line) =>
  line.length === 0 ? (
    <Text> </Text>
  ) : (
    <Text wrap="wrap">
      {line.flatMap(s =>
        linkPaths(s.text, cwd).map(piece =>
          piece.href !== null ? (
            <Link href={piece.href}>{piece.text}</Link>
          ) : (
            <Text color={s.fg} backgroundColor={s.bg} bold={s.bold} dimColor={s.dim} italic={s.italic} underline={s.underline} inverse={s.inverse} strikethrough={s.strike}>
              {piece.text}
            </Text>
          ),
        ),
      )}
    </Text>
  )

export const separatorTitle = (Text: CardElements['Text'], { title }: Separator) => (
  <Text bold color="suggestion">
    {title === '' ? '───' : `── ${title} ──`}
  </Text>
)

const steps = (Text: CardElements['Text'], items: Step[], depth: number, isFull: boolean): RenderChildren[] => {
  const separators = separatorsOf(items)
  return items.flatMap((s, i) => {
    const pad = '  '.repeat(depth)
    const separator = separators[i]
    if (separator) return [separatorTitle(Text, separator)]
    const rows: RenderChildren[] = []
    if (i > 0 && s.joiner !== 'first') rows.push(<Text dimColor>{`${pad}  ${JOIN_TEXT[s.joiner]}`}</Text>)
    rows.push(
      <Text wrap="truncate-end">
        <Text>{`${pad}${depth > 0 && i === 0 ? '↳ ' : '▸ '}`}</Text>
        <Text color="suggestion" bold>
          {isFull ? s.text : foldHeredocs(s.text).code}
        </Text>
      </Text>,
    )
    rows.push(<Text>{`${pad}  ${s.explain}`}</Text>)
    for (const note of s.notes) rows.push(<Text dimColor>{`${pad}  ⤷ ${note}`}</Text>)
    if (s.nested.length > 0) rows.push(...steps(Text, s.nested, depth + 1, isFull))
    return rows
  })
}

const rowsIn = (text: string) => text.split('\n').length

// Flags and redirections stay the glossary's facts, even on a line Haiku explains. Its lines are
// broken here when `width` is given: the rule beside them is as tall as they are.
const explanation = (Text: CardElements['Text'], s: Step, lead = '', ai?: string, width = Infinity) => {
  const said = ai !== undefined ? breakLine(lead + ai, width - HAIKU_MARK.length) : breakLine(lead + s.what, width)
  const more = breakLine(details(s), width)
  const what =
    ai !== undefined ? (
      <Text>
        {said}
        <Text dimColor>{HAIKU_MARK}</Text>
      </Text>
    ) : (
      <Text>{said}</Text>
    )
  return {
    lines: [what, ...(more ? [<Text dimColor>{more}</Text>] : [])],
    height: rowsIn(said) + (more ? rowsIn(more) : 0),
  }
}

// The column between code and explanation, so one is not read as the other.
const rule = ({ Box, Text }: CardElements, height: number) => (
  <Box flexShrink={0}>
    <Text color="subtle">{Array(height).fill('│').join('\n')}</Text>
  </Box>
)

export const nestedRows = (els: CardElements, items: Step[], pad: number): RenderChildren[] => {
  const { Box, Text } = els
  return items.flatMap(s => [
    <Box flexDirection="column" paddingLeft={pad}>
      <Text color="suggestion">{`↳ ${OP[s.joiner]}${s.text}`}</Text>
      <Box flexDirection="column" paddingLeft={2}>
        {explanation(Text, s, LEAD[s.joiner]).lines}
      </Box>
    </Box>,
    ...nestedRows(els, s.nested, pad + 2),
  ])
}

// A heredoc's lines: what the command is fed, not commands.
const inputBlock = ({ Box, Text }: CardElements, body: string[], isFull: boolean, pad: number) => {
  const { shown, hidden } = isFull ? { shown: body, hidden: 0 } : foldLines(body)
  return (
    <Box flexDirection="column" paddingLeft={pad}>
      {shown.map(line => (
        <Text dimColor wrap="wrap">{`┆ ${line}`}</Text>
      ))}
      {hidden > 0 && <Text dimColor>{`┆ … ${hidden} more lines`}</Text>}
    </Box>
  )
}

const LEADING_OPERATOR = /^(\s*)(?:&&|\|\|)\s+/

// Code is never cut: a line wider than its column goes on under itself, in the column.
const annotated = (
  els: CardElements,
  { width, isFullWindow, isTerminal }: CardContext['layout'],
  rows: Row[],
  ai: BashCall['ai'],
  { skipped, isFull }: { skipped: number; isFull: boolean },
) => {
  const { Box, Text, Code } = els
  const stepped = rows.flatMap(r => (r.step ? [r.step] : []))
  const separators = separatorsOf(stepped)
  const order = places(stepped, (_, i) => i >= skipped && !separators[i])
  const digits = Math.max(0, ...order.map(p => String(p.number ?? '').length))
  // The number's column and the gap after it.
  const gutter = digits > 0 ? digits + CODE_TEXT_GAP : 0

  const at = new Map(stepped.map((step, k) => [step, k]))
  const isCommand = (r: Row) => r.step !== null && at.get(r.step)! >= skipped && !separators[at.get(r.step)!]

  // The first command shown after a hidden cd has nothing left for its && to join.
  const codes = rows.map(r => r.code)
  const opening = skipped > 0 ? rows.findIndex(isCommand) : -1
  if (opening >= 0) codes[opening] = codes[opening]!.replace(LEADING_OPERATOR, '$1')

  // The card's border and padding take four columns.
  const fullWidth = width - 4 - gutter
  const between = isTerminal ? RULED_GAP : CODE_TEXT_GAP
  // Code alone sets the column: not a heredoc's lines, nor a step shown as a title or not at all.
  const longest = Math.max(0, ...rows.map((r, i) => (r.input || (r.step !== null && !isCommand(r)) ? 0 : codes[i]!.length)))
  const codeWidth = Math.min(longest, Math.floor((fullWidth - between) * CODE_SHARE))
  const isWide = isFullWindow || fullWidth - between - codeWidth >= MIN_TEXT
  const textWidth = fullWidth - between - codeWidth
  // Under the code, clear of the column where a line starts with a pipe of its own.
  const inset = gutter > 0 ? gutter + CODE_TEXT_GAP : 5

  const out: RenderChildren[] = []
  let bare: string[] = []
  let input: string[] = []
  let isFolded = false
  const flush = () => {
    if (bare.length > 0) {
      const source = bare.map(l => breakLine(l, fullWidth)).join('\n')
      const lines = source.split('\n')
      // A `do` or a `done` leaves the rule unbroken where it fits the code's column.
      const isBesideRule = isTerminal && isWide && lines.every(line => line.length <= codeWidth)
      out.push(
        isBesideRule ? (
          <Box flexDirection="row" paddingLeft={gutter}>
            <Box width={codeWidth + 1} flexShrink={0}>
              <Code source={source} language="bash" />
            </Box>
            {rule(els, lines.length)}
          </Box>
        ) : (
          <Box flexDirection="column" paddingLeft={gutter}>
            <Code source={source} language="bash" />
          </Box>
        ),
      )
    }
    if (input.length > 0) out.push(inputBlock(els, input, isFull, gutter))
    isFolded ||= foldLines(input).hidden > 0
    bare = []
    input = []
  }
  for (const [i, row] of rows.entries()) {
    if (row.input === 'body') {
      input.push(row.code)
      continue
    }
    if (row.input === 'end') flush()
    if (row.step === null) {
      bare.push(codes[i]!)
      continue
    }
    const k = at.get(row.step)!
    if (k < skipped) continue
    flush()
    const separator = separators[k]
    if (separator) {
      out.push(
        <Box paddingLeft={gutter} marginTop={out.length > 0 ? 1 : 0}>
          {separatorTitle(Text, separator)}
        </Box>,
      )
      continue
    }
    const { number, lead } = order[k]!
    const said = ai?.[i]
    const marker = (width: number) =>
      gutter > 0 && (
        <Box width={width} flexShrink={0}>
          <Text dimColor>{number === null ? ' ' : String(number)}</Text>
        </Box>
      )
    const source = breakLine(codes[i]!, isWide ? codeWidth : fullWidth)
    const room = !isTerminal ? Infinity : isWide ? textWidth : width - 4 - inset - 2
    const { lines, height } = explanation(Text, row.step, lead, said, room)
    if (isWide) {
      out.push(
        // With the rule, a gap of one on each side of it: the number's column takes the other.
        <Box flexDirection="row" gap={isTerminal ? 1 : CODE_TEXT_GAP}>
          {marker(isTerminal ? digits + 1 : digits)}
          <Box width={codeWidth} flexShrink={0}>
            <Code source={source} language="bash" />
          </Box>
          {isTerminal && rule(els, Math.max(rowsIn(source), height))}
          <Box flexDirection="column" flexGrow={1} flexShrink={1}>
            {lines}
          </Box>
        </Box>,
      )
    } else {
      out.push(
        <Box flexDirection="row">
          {marker(gutter)}
          <Code source={source} language="bash" />
        </Box>,
        isTerminal ? (
          <Box flexDirection="row" gap={1} paddingLeft={inset}>
            {rule(els, height)}
            <Box flexDirection="column" flexGrow={1} flexShrink={1}>
              {lines}
            </Box>
          </Box>
        ) : (
          <Box flexDirection="column" paddingLeft={inset}>
            {lines}
          </Box>
        ),
      )
    }
    out.push(...nestedRows(els, row.step.nested, gutter + row.code.length - row.code.trimStart().length + 2))
  }
  flush()
  return { out, isFolded }
}

export const haikuLinesApart = (Text: CardElements['Text'], command: string, ai: Record<number, string>) => {
  const code = pretty(command).split('\n')
  return Object.keys(ai)
    .map(Number)
    .sort((a, b) => a - b)
    .map(i => (
      <Text>
        <Text color="suggestion">{code[i]?.trim() ?? ''}</Text>
        {` — ${ai[i]}`}
      </Text>
    ))
}

const AGENT_KEY = 'a'

export const agentTypeOf = (labels: Record<string, string>, agentId: string) => (labels[agentId] ?? 'subagent').split(': ')[0]!

export const openAgentLabel = (agentType: string) => `Open ${agentType}'s conversation`

const header = (call: BashCall, { els, facts, person, actions }: CardContext, isWhole = false) => {
  const { Box, Text, Button } = els
  const { toggle, openAgent } = actions
  const time = timeOf(call, facts.now)
  const parts = titleParts(call, facts.cwd)
  const title = joinTitle(parts)
  // Only a subagent's command is tagged: Claude's own are the default. The type alone here,
  // its task in the open card.
  const agentType = call.agentId ? agentTypeOf(facts.labels, call.agentId) : null
  const flag = facts.analysis(call.id, call.command).danger
  const exit = exitOf(call)
  const isSelected = person.isSelected?.(call) === true
  const focus = isSelected ? { autoFocus: true as const } : {}
  const status = [
    <Text color={TONE[call.status]} bold>
      {ICON[call.status]}
    </Text>,
    <Box width={6} flexShrink={0} justifyContent="flex-end">
      <Text dimColor>{time}</Text>
    </Box>,
  ]
  const tag = <Text color="suggestion">{`⑂ ${agentType}`}</Text>
  const what = [
    <Box flexGrow={1} flexShrink={1}>
      <Text bold wrap={isWhole ? 'wrap' : 'truncate-end'}>
        {parts.dir !== null && <Text dimColor>{`${parts.dir}${PROMPT}`}</Text>}
        {parts.text}
      </Text>
    </Box>,
    ...(exit !== null
      ? [
          <Box flexShrink={0}>
            <Text color="error">{exit}</Text>
          </Box>,
        ]
      : []),
    ...(flag !== null
      ? [
          <Box flexShrink={0}>
            <Text color="error" bold>{`▲ ${flag}`}</Text>
          </Box>,
        ]
      : []),
  ]
  const label = `${title} · ${time}`
  // The tag opens the agent's conversation. A card holds no button, so on such a row the
  // status and the title are buttons of their own on each side of it, both folding the card.
  // Each is labelled with its own part only: VS Code and the mobile apps draw the labels alone.
  // The title's column stretches its card, so exit and ▲ stay at the right edge as on other
  // rows. In that agent's own view the tag would open what is already open: it stays text there.
  if (agentType !== null && call.agentId !== facts.viewAgent) {
    const agentId = call.agentId!
    return (
      <Box flexDirection="row" gap={1}>
        <Box flexShrink={0}>
          <Button key={`head-${call.id}`} plain label={`${ICON[call.status]} ${time}`} {...focus} onPress={() => toggle(call)}>
            <Box flexDirection="row" gap={1}>
              {status}
            </Box>
          </Button>
        </Box>
        <Box flexShrink={0}>
          <Button key={`agent-${call.id}`} plain label={openAgentLabel(agentType)} {...(person.isSelected === undefined ? {} : { hotkey: AGENT_KEY })} onPress={() => openAgent(agentId)}>
            {tag}
          </Button>
        </Box>
        <Box flexDirection="column" flexGrow={1} flexShrink={1}>
          <Button key={`title-${call.id}`} plain label={title} onPress={() => toggle(call)}>
            <Box flexDirection="row" gap={1}>
              {what}
            </Box>
          </Button>
        </Box>
      </Box>
    )
  }
  return (
    <Button key={`head-${call.id}`} plain label={label} {...focus} onPress={() => toggle(call)}>
      <Box flexDirection="row" gap={1}>
        {status}
        {agentType !== null && <Box flexShrink={0}>{tag}</Box>}
        {what}
      </Box>
    </Button>
  )
}

const rowsOf = (line: Line, width: number, most: number) => Math.max(1, Math.ceil(Math.min(plain(line).length, most) / width))

// One at least: a line longer than its share is still shown.
const fitting = (lines: Line[], rows: number, cost: (line: Line) => number) => {
  let used = 0
  const over = lines.findIndex(line => (used += cost(line)) > rows)
  return over === -1 ? lines.length : Math.max(1, over)
}

const separatorsIn = (items: Step[]): Separator[] => [...separatorsOf(items).filter(s => s !== null), ...items.flatMap(s => separatorsIn(s.nested))]

// What drawing a command's output takes of a card's context, so the large view can draw it too.
export type OutputContext = {
  els: CardElements
  layout: Pick<CardContext['layout'], 'width' | 'isFullWindow' | 'outputLines'>
  facts: Pick<CardContext['facts'], 'analysis' | 'cwd'>
  person: Pick<CardContext['person'], 'fullIds'>
}

export const output = (call: BashCall, { els, layout, facts, person }: OutputContext): { rows: RenderChildren[]; isLong: boolean } => {
  const { Box, Text, Progress } = els
  const { outputLines } = layout
  if (call.status === 'running')
    return {
      rows: [
        <Box marginTop={1}>
          <Progress label="Running: its output shows here when it ends." color={TONE.running} />
        </Box>,
      ],
      isLong: false,
    }
  if (call.status === 'denied') return { rows: [], isLong: false }
  const out = render(call.stdout)
  const err = render(call.stderr)
  const isFull = person.fullIds.includes(call.id)
  const toSpans = spans(els, ranIn(call, facts.cwd))
  const separators = separatorsIn(facts.analysis(call.id, call.command).steps)
  const width = layout.width - 4
  const most = layout.isFullWindow ? Infinity : FOLDED_ROWS * width
  const cost = (line: Line) => rowsOf(line, width, most)
  const titled = (line: Line) => {
    const separator = separators.find(s => s.printed === plain(line).trim() && s.title !== '')
    return separator ? separatorTitle(Text, separator) : toSpans(isFull ? line : cut(line, most))
  }
  const rows: RenderChildren[] = []
  let isLong = false
  const section = (title: string, lines: Line[], tone?: string) => {
    if (lines.length === 0) return
    rows.push(
      <Box marginTop={1}>
        <Text color={tone} dimColor={!tone}>
          {`${title} · ${lines.length} line${lines.length === 1 ? '' : 's'}`}
        </Text>
      </Box>,
    )
    // The start says what the output is, the end how it came out: the end gets the most rows.
    const headRows = Math.floor(outputLines / 3)
    const head = fitting(lines, headRows, cost)
    const tail = fitting([...lines].reverse(), outputLines - headRows, cost)
    const leftOut = lines.length - head - tail
    // One line hidden would take a line to say so.
    const isFolded = leftOut > 1
    isLong ||= isFolded || lines.some(line => plain(line).length > most)
    if (isFull || !isFolded) {
      rows.push(...lines.map(titled))
      return
    }
    rows.push(...lines.slice(0, head).map(titled))
    rows.push(<Text dimColor>{`… ${leftOut} more lines …`}</Text>)
    rows.push(...lines.slice(-tail).map(titled))
  }
  if (out.fullScreen && out.fullScreen.length > 0) section('Last full-screen frame', out.fullScreen)
  section('Output', out.lines)
  section('Errors', err.lines, 'error')
  if (rows.length === 0)
    rows.push(
      <Box marginTop={1}>
        <Text dimColor>No output.</Text>
      </Box>,
    )
  return { rows, isLong }
}

// Shows everything a card folded: a long output, a long heredoc, or both.
const moreButton = (call: BashCall, { els: { Button }, person, actions }: CardContext, isLong: boolean) => {
  const isFull = person.fullIds.includes(call.id)
  const folded = isLong ? 'Fold output' : 'Fold input'
  const unfolded = isLong ? 'Full output' : 'Full input'
  return <Button key={`full-${call.id}`} label={isFull ? folded : unfolded} dimColor {...person.keys(call, 'o')} onPress={() => actions.toggleFull(call.id)} />
}

export const card = (call: BashCall, ctx: CardContext) => {
  const { els, layout, facts, person, actions } = ctx
  const { Box, Text, Button, Code } = els
  // paddingLeft lines the icon up with the open card's, inside its border.
  if (!person.isOpen(call)) {
    return (
      <Box flexDirection="column" paddingLeft={1} hover={{ scope: scope(call.id), backgroundColor: 'subtle' }}>
        {header(call, ctx)}
      </Box>
    )
  }
  const { steps: breakdown, rows } = facts.analysis(call.id, call.command)
  const isFull = person.fullIds.includes(call.id)
  const cds = leadingCds(call.command, ranIn(call, facts.cwd))
  // A command of cds alone keeps them.
  const skipped = breakdown.length > cds.count ? cds.count : 0
  const written = foldHeredocs(pretty(call.command))
  const isSimple = countSteps(breakdown) === 1 && breakdown[0]!.notes.length === 0
  const fallback = (
    <Box flexDirection="column">
      <Code source={isFull ? pretty(call.command) : written.code} language="bash" />
      {isSimple ? (
        <Text dimColor>{breakdown[0]!.explain}</Text>
      ) : (
        <Box flexDirection="column" marginTop={1}>
          <Text dimColor>Steps</Text>
          {steps(Text, breakdown.slice(skipped), 0, isFull)}
        </Box>
      )}
    </Box>
  )
  const summary = facts.summaryOf?.(call) ?? ''
  const said = output(call, ctx)
  // The rows say it for themselves: a heredoc cut short by the saved history has no end tag.
  const laid = rows === null ? null : annotated(els, layout, rows, call.ai, { skipped, isFull })
  return (
    <Box flexDirection="column" borderStyle="round" borderColor={TONE[call.status]} paddingX={1} hover={{ scope: scope(call.id), borderColor: 'claude' }}>
      {header(call, ctx, true)}
      {facts.askingIds.includes(call.id) && <Text dimColor>✦ asking Haiku…</Text>}
      {call.agentId !== null && <Text color="suggestion" wrap="truncate-end">{`⑂ ${facts.labels[call.agentId] ?? 'subagent'}`}</Text>}
      {summary !== '' && <Text dimColor wrap="truncate-end">{`✦ ${summary}`}</Text>}
      {/* Without a description, the title names the folder already. */}
      {skipped > 0 && cds.dir !== null && call.description !== '' && <Text dimColor wrap="truncate-end">{`in ${cds.dir}`}</Text>}
      {laid !== null ? <Box flexDirection="column">{laid.out}</Box> : fallback}
      {rows === null && call.ai !== null && (
        <Box flexDirection="column" marginTop={1}>
          <Text dimColor>Explained by Haiku</Text>
          {haikuLinesApart(Text, call.command, call.ai)}
        </Box>
      )}
      {call.note !== '' && (
        <Text color={NOTE_TONE[call.status]} dimColor={NOTE_TONE[call.status] === undefined}>
          {call.note}
        </Text>
      )}
      {said.rows}
      {(said.isLong || (laid ?? written).isFolded) && moreButton(call, ctx, said.isLong)}
      <Box gap={2} marginTop={1}>
        <Button key={`copy-${call.id}`} label="Copy command" variant="primary" {...person.keys(call, 'c')} onPress={() => actions.copy(call)} />
        {actions.expand !== undefined && <Button key={`expand-${call.id}`} label="Expand" dimColor {...person.keys(call, 'e')} onPress={() => actions.expand?.(call)} />}
        <Button key={`fold-${call.id}`} label="Collapse" dimColor {...person.keys(call, 'x')} onPress={() => actions.toggle(call)} />
      </Box>
    </Box>
  )
}

export const EMPTY_HINT = '/shell-lens full: the whole window · /shell-lens settings: its options'

// What the pane draws, wherever it is drawn: in Claude Code, or in the viewer.
export type PaneContext = Omit<CardContext, 'person' | 'actions'> & {
  // Newest first.
  calls: BashCall[]
  // Without selectedId, the keys act on the open card nearest the top.
  person: Omit<CardContext['person'], 'keys' | 'isSelected'> & { selectedId?: string }
  actions: CardContext['actions'] & { back: () => unknown }
  // Under the header while no command has run.
  hint: string
}

// The newest card is open and the others folded, until the person flips one.
export const isOpenIn = (calls: BashCall[], flippedIds: string[]) => (call: BashCall) =>
  (call.id === calls[0]?.id) !== flippedIds.includes(call.id)

export const pane = (ctx: PaneContext) => {
  const { els, layout, facts, person, actions, calls } = ctx
  const { Box, Text, Button } = els
  const { viewAgent, labels } = facts
  const running = calls.filter(c => c.status === 'running').length
  // In Claude Code one card only answers c, o and x: of two buttons of a plugin on one hotkey, the later wins.
  const { selectedId } = person
  const keyed = calls.find(person.isOpen)?.id
  const keys = (call: BashCall, hotkey: string) => (selectedId !== undefined || call.id === keyed ? { plain: true as const, hotkey } : {})
  const selection = selectedId === undefined ? {} : { isSelected: (call: BashCall) => call.id === selectedId }
  const cardCtx: CardContext = { ...ctx, person: { ...person, keys, ...selection } }
  const who = viewAgent ? (labels[viewAgent] ?? 'this agent') : 'all agents'
  const summary = (
    <Text dimColor wrap="truncate-end">
      {calls.length === 0
        ? viewAgent
          ? `No shell commands from ${who} yet.`
          : 'No shell commands yet. They show here as Claude and its subagents run them.'
        : `${calls.length} command${calls.length === 1 ? '' : 's'} · ${who}${running > 0 ? ` · ${running} running` : ''} · newest first`}
    </Text>
  )
  // In a subagent's view the prompt's next Enter goes to that agent: the way back stays in sight.
  return (
    <Box flexDirection="column" width={layout.width}>
      {viewAgent ? (
        <Box flexDirection="row" gap={2}>
          <Box flexGrow={1} flexShrink={1}>
            {summary}
          </Box>
          <Box flexShrink={0}>
            <Button key="back" label="Back to main" plain hotkey="b" onPress={actions.back} />
          </Box>
        </Box>
      ) : (
        summary
      )}
      {calls.length === 0 && !viewAgent && <Text dimColor>{ctx.hint}</Text>}
      {calls.length > 0 && (
        <Box flexDirection="column" overflowY="scroll">
          {calls.map(call => card(call, cardCtx))}
        </Box>
      )}
    </Box>
  )
}
