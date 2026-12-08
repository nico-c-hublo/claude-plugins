import type { Elements, RenderChildren } from 'claude-code'

import type { BashCall, CallStatus } from '../types'
import { elapsed } from './format'
import type { Danger } from './glossary'
import { linkPaths } from './paths'
import { render, type Line } from './screen'
import { breakLine, countSteps, details, pretty, type Joiner, type Row, type Step } from './shell'

// The elements a card draws with, the same in the pane and in the transcript.
export type CardElements = Pick<Elements['terminal'], 'Box' | 'Text' | 'Button' | 'Code' | 'Link' | 'Progress'>

// A command read: its steps, its lines each with the step it runs (null when it cannot be laid out
// line by line), and the worst of what it deletes or rewrites.
export type Breakdown = { steps: Step[]; rows: Row[] | null; danger: Uppercase<Danger> | null }

// What a card needs from where it is drawn: the pane, or a Bash row of the transcript (inline mode).
export type CardContext = {
  els: CardElements
  layout: {
    width: number
    // Over the whole window: code and its explanation side by side, output lines wrapped.
    isFullWindow: boolean
    // The output lines shown before Full output.
    outputLines: number
  }
  // What the card reads beside the call.
  facts: {
    // The call's breakdown, read once by the caller and kept.
    analysis: (id: string, command: string) => Breakdown
    // Where relative paths in the output are read from.
    cwd: string
    now: number
    // agentId -> "type: description".
    labels: Record<string, string>
    // The subagent whose view the pane follows: its tag stays text there.
    viewAgent: string | null | undefined
    // The calls whose Haiku answer is on its way: their open card says so under its header.
    askingIds: string[]
    // Haiku's one line for the whole command, under the header; the pane leaves it out.
    summaryOf?: (call: BashCall) => string
  }
  // What the person opened, and the keys the card's buttons answer.
  person: {
    isOpen: (call: BashCall) => boolean
    // The calls showing their whole output rather than the tail.
    fullIds: string[]
    keys: (call: BashCall, hotkey: string) => { plain?: true; hotkey?: string }
  }
  // What the card's buttons do: fold or open it, show its whole output, copy the command, open
  // the subagent's conversation.
  actions: {
    toggle: (call: BashCall) => unknown
    toggleFull: (id: string) => unknown
    copy: (call: BashCall) => unknown
    openAgent: (agentId: string) => unknown
  }
}

// A call's card in the pane and its row in the transcript light together under the pointer.
export const scope = (id: string) => `shell-lens:${id}`.slice(0, 64)

// What a folded row and the desktop's minimized pane call a command: its description, else its first line.
export const titleOf = (call: BashCall) => call.description || call.command.split('\n')[0]!

export const ICON: Record<CallStatus, string> = { running: '◐', ok: '✓', error: '✗', denied: '⊘', background: '↻', unknown: '?' }
export const TONE: Record<CallStatus, string> = {
  running: 'warning',
  ok: 'success',
  error: 'error',
  denied: 'inactive',
  background: 'suggestion',
  unknown: 'inactive',
}

// A card's note: the deny reason in red, a missing result dim (no tone), an interruption or a
// timeout in yellow.
const NOTE_TONE: Record<CallStatus, string | undefined> = {
  running: 'warning',
  ok: 'warning',
  error: 'warning',
  denied: 'error',
  background: 'warning',
  unknown: undefined,
}

// A failure's exit code on its header; `exit ?` when its text did not say.
const exitOf = (call: BashCall) => {
  if (call.exitCode === 'unknown') return 'exit ?'
  if (call.exitCode === null || call.exitCode === 0) return null
  return `exit ${call.exitCode}`
}

// How long a call took, or has run so far; a call whose end is unknown has no time to show.
export const timeOf = (call: BashCall, now: number) => (call.status === 'unknown' ? '—' : elapsed((call.endedAt ?? now) - call.startedAt))

// Beside the code, a joiner is said only where its operator does not speak for itself.
const LEAD: Partial<Record<Joiner, string>> = { or: 'if that failed: ', background: 'in the background, at once: ' }
// A nested step has no code line of its own: its operator goes before its text.
const OP: Record<Joiner, string> = { first: '', and: '&& ', or: '|| ', then: '', pipe: '| ', background: '& ' }
// The explanation sits beside the code when it keeps at least this many columns there, the code
// having taken its longest line, up to CODE_SHARE of the card; under the code otherwise.
const MIN_TEXT = 30
const CODE_SHARE = 0.55
// Between the code and what it does, when they sit side by side.
const GAP = 2

// The fallback's links between steps, when the code cannot be annotated line by line.
const JOIN_TEXT: Record<Joiner, string> = {
  first: '',
  and: '↓ only if that succeeded (&&)',
  or: '↓ only if that failed (||)',
  then: '↓ then (;)',
  pipe: '│ its output is piped into (|)',
  background: '↓ in the background (&), and at once',
}

// A line of output in its colours; the file paths in it are links that open the file.
const spans = ({ Text, Link }: CardElements, isFullWindow: boolean, cwd: string) => (line: Line) =>
  line.length === 0 ? (
    <Text> </Text>
  ) : (
    <Text wrap={isFullWindow ? 'wrap' : 'truncate-end'}>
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

const steps = (Text: CardElements['Text'], items: Step[], depth: number): RenderChildren[] =>
  items.flatMap((s, i) => {
    const pad = '  '.repeat(depth)
    const rows: RenderChildren[] = []
    if (i > 0 && s.joiner !== 'first') rows.push(<Text dimColor>{`${pad}  ${JOIN_TEXT[s.joiner]}`}</Text>)
    rows.push(
      <Text wrap="truncate-end">
        <Text>{`${pad}${depth > 0 && i === 0 ? '↳ ' : '▸ '}`}</Text>
        <Text color="suggestion" bold>
          {s.text}
        </Text>
      </Text>,
    )
    rows.push(<Text>{`${pad}  ${s.explain}`}</Text>)
    for (const note of s.notes) rows.push(<Text dimColor>{`${pad}  ⤷ ${note}`}</Text>)
    if (s.nested.length > 0) rows.push(...steps(Text, s.nested, depth + 1))
    return rows
  })

// What a step does, in Haiku's words when it answered for the line (marked ✦), else the
// glossary's; then its flags and redirections, dim, which stay the glossary's facts.
const explanation = (Text: CardElements['Text'], s: Step, lead = '', ai?: string) => {
  const more = details(s)
  const what =
    ai !== undefined ? (
      <Text>
        {lead + ai}
        <Text dimColor> ✦</Text>
      </Text>
    ) : (
      <Text>{lead + s.what}</Text>
    )
  return [what, ...(more ? [<Text dimColor>{more}</Text>] : [])]
}

// Steps nested in a line ($(…), bash -c, xargs, find -exec, wrappers), under it and one notch in.
const nestedRows = (els: CardElements, items: Step[], pad: number): RenderChildren[] => {
  const { Box, Text } = els
  return items.flatMap(s => [
    <Box flexDirection="column" paddingLeft={pad}>
      <Text color="suggestion">{`↳ ${OP[s.joiner]}${s.text}`}</Text>
      <Box flexDirection="column" paddingLeft={2}>
        {explanation(Text, s, LEAD[s.joiner])}
      </Box>
    </Box>,
    ...nestedRows(els, s.nested, pad + 2),
  ])
}

// The laid-out command, each line with what it does: beside it where the text keeps MIN_TEXT
// columns, under it otherwise. Lines that run nothing (do, done, a heredoc body) stay together as one block. Code
// is never cut: a line wider than its column goes on under itself, in the column, broken at a
// space or after a slash.
const annotated = (els: CardElements, { width, isFullWindow }: CardContext['layout'], rows: Row[], ai: BashCall['ai']) => {
  const { Box, Text, Code } = els
  // The card's border and padding take four columns, the gap between code and text two.
  const fullWidth = width - 4
  const codeWidth = Math.min(Math.max(...rows.map(r => r.code.length)), Math.floor((fullWidth - GAP) * CODE_SHARE))
  const isWide = isFullWindow || fullWidth - GAP - codeWidth >= MIN_TEXT
  const out: RenderChildren[] = []
  let bare: string[] = []
  const flush = () => {
    if (bare.length > 0) out.push(<Code source={bare.map(l => breakLine(l, fullWidth)).join('\n')} language="bash" />)
    bare = []
  }
  for (const [i, row] of rows.entries()) {
    if (row.step === null) {
      bare.push(row.code)
      continue
    }
    flush()
    const lead = LEAD[row.step.joiner]
    const said = ai?.[i]
    if (isWide) {
      out.push(
        <Box flexDirection="row" gap={GAP}>
          <Box width={codeWidth} flexShrink={0}>
            <Code source={breakLine(row.code, codeWidth)} language="bash" />
          </Box>
          <Box flexDirection="column" flexGrow={1} flexShrink={1}>
            {explanation(Text, row.step, lead, said)}
          </Box>
        </Box>,
      )
    } else {
      out.push(
        <Code source={breakLine(row.code, fullWidth)} language="bash" />,
        <Box flexDirection="column" paddingLeft={5}>
          {explanation(Text, row.step, lead, said)}
        </Box>,
      )
    }
    out.push(...nestedRows(els, row.step.nested, row.code.length - row.code.trimStart().length + 2))
  }
  flush()
  return out
}

// Where the lines cannot be annotated: Haiku's answers apart, each after its line of code.
const haiku = (Text: CardElements['Text'], command: string, ai: Record<number, string>) => {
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

// One row, shared by the open and the folded card: status, time, who, what, and what went wrong.
const header = (call: BashCall, { els, facts, actions }: CardContext) => {
  const { Box, Text, Button } = els
  const { toggle, openAgent } = actions
  const time = timeOf(call, facts.now)
  const title = titleOf(call)
  // Only a subagent's command is tagged: Claude's own are the default. The type alone here,
  // its task in the open card.
  const agentType = call.agentId ? (facts.labels[call.agentId] ?? 'subagent').split(': ')[0]! : null
  const flag = facts.analysis(call.id, call.command).danger
  const exit = exitOf(call)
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
      <Text bold wrap="truncate-end">
        {title}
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
          <Button key={`head-${call.id}`} plain label={`${ICON[call.status]} ${time}`} onPress={() => toggle(call)}>
            <Box flexDirection="row" gap={1}>
              {status}
            </Box>
          </Button>
        </Box>
        <Box flexShrink={0}>
          <Button key={`agent-${call.id}`} plain label={`Open ${agentType}'s conversation`} onPress={() => openAgent(agentId)}>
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
    <Button key={`head-${call.id}`} plain label={label} onPress={() => toggle(call)}>
      <Box flexDirection="row" gap={1}>
        {status}
        {agentType !== null && <Box flexShrink={0}>{tag}</Box>}
        {what}
      </Box>
    </Button>
  )
}

const output = (call: BashCall, { els, layout, facts, person, actions }: CardContext) => {
  const { Box, Text, Button, Progress } = els
  const { outputLines } = layout
  if (call.status === 'running')
    return [
      <Box marginTop={1}>
        <Progress label="Running: its output shows here when it ends." color={TONE.running} />
      </Box>,
    ]
  if (call.status === 'denied') return []
  const out = render(call.stdout)
  const err = render(call.stderr)
  const isFull = person.fullIds.includes(call.id)
  const toSpans = spans(els, layout.isFullWindow, facts.cwd)
  const rows: RenderChildren[] = []
  const section = (title: string, lines: Line[], tone?: string) => {
    if (lines.length === 0) return
    const shown = isFull ? lines : lines.slice(-outputLines)
    const hidden = lines.length - shown.length
    rows.push(
      <Box marginTop={1}>
        <Text color={tone} dimColor={!tone}>
          {`${title} · ${lines.length} line${lines.length === 1 ? '' : 's'}${hidden > 0 ? `, last ${shown.length}` : ''}`}
        </Text>
      </Box>,
    )
    rows.push(...shown.map(toSpans))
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
  const longest = Math.max(out.lines.length, err.lines.length, out.fullScreen?.length ?? 0)
  if (longest > outputLines)
    rows.push(
      <Button
        key={`full-${call.id}`}
        label={isFull ? `Last ${outputLines} lines` : 'Full output'}
        dimColor
        {...person.keys(call, 'o')}
        onPress={() => actions.toggleFull(call.id)}
      />,
    )
  return rows
}

// A call's card, as the pane draws it and, in the inline transcript mode, in place of its row: its
// header alone when folded; open, the command laid out with what each line does, and its output.
export const card = (call: BashCall, ctx: CardContext) => {
  const { els, layout, facts, person, actions } = ctx
  const { Box, Text, Button, Code } = els
  // Folded: the header alone, its icon under the open card's (border and padding).
  if (!person.isOpen(call)) {
    return (
      <Box flexDirection="column" paddingLeft={1} hover={{ scope: scope(call.id), backgroundColor: 'subtle' }}>
        {header(call, ctx)}
      </Box>
    )
  }
  const { steps: breakdown, rows } = facts.analysis(call.id, call.command)
  const isSimple = countSteps(breakdown) === 1 && breakdown[0]!.notes.length === 0
  // The fallback: the code, then its steps apart, joined in words.
  const apart = (
    <Box flexDirection="column">
      <Code source={pretty(call.command)} language="bash" />
      {isSimple ? (
        <Text dimColor>{breakdown[0]!.explain}</Text>
      ) : (
        <Box flexDirection="column" marginTop={1}>
          <Text dimColor>Steps</Text>
          {steps(Text, breakdown, 0)}
        </Box>
      )}
    </Box>
  )
  const summary = facts.summaryOf?.(call) ?? ''
  return (
    <Box flexDirection="column" borderStyle="round" borderColor={TONE[call.status]} paddingX={1} hover={{ scope: scope(call.id), borderColor: 'claude' }}>
      {header(call, ctx)}
      {facts.askingIds.includes(call.id) && <Text dimColor>✦ asking Haiku…</Text>}
      {call.agentId !== null && <Text color="suggestion" wrap="truncate-end">{`⑂ ${facts.labels[call.agentId] ?? 'subagent'}`}</Text>}
      {summary !== '' && <Text dimColor wrap="truncate-end">{`✦ ${summary}`}</Text>}
      {rows !== null ? <Box flexDirection="column">{annotated(els, layout, rows, call.ai)}</Box> : apart}
      {rows === null && call.ai !== null && (
        <Box flexDirection="column" marginTop={1}>
          <Text dimColor>Explained by Haiku</Text>
          {haiku(Text, call.command, call.ai)}
        </Box>
      )}
      {call.note !== '' && (
        <Text color={NOTE_TONE[call.status]} dimColor={NOTE_TONE[call.status] === undefined}>
          {call.note}
        </Text>
      )}
      {output(call, ctx)}
      <Box gap={2} marginTop={1}>
        <Button key={`copy-${call.id}`} label="Copy command" variant="primary" {...person.keys(call, 'c')} onPress={() => actions.copy(call)} />
        <Button key={`fold-${call.id}`} label="Collapse" dimColor {...person.keys(call, 'x')} onPress={() => actions.toggle(call)} />
      </Box>
    </Box>
  )
}
