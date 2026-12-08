import { atom, memberOf, read, update } from 'claude-code'
import type { CoreEngineInterface, Elements, Register, RenderChildren, StateDollar, UiCopyArgs } from 'claude-code'

import type { BashCall, CallStatus } from '../types'
import { EXPLAIN_SYSTEM, lines, parse, prompt } from './explain'
import type { Danger } from './glossary'
import { linkPaths } from './paths'
import { render, type Line } from './screen'
import { annotate, breakLine, countSteps, danger, details, explainScript, pretty, type Joiner, type Row, type Step } from './shell'

const PANE = 'shell-lens'
const TITLE = 'Bash'
const KEEP_CALLS = 100
const KEEP_OUTPUT = 64_000
const SHOWN_CALLS = 40
// The command breakdowns kept read: the calls kept, and as many Bash rows of the transcript.
const PARSED_MAX = 2 * KEEP_CALLS
// The calls Haiku was asked about, remembered: more than the calls kept, the oldest dropped first.
const ASKED_MAX = 2 * KEEP_CALLS
const POLL_MS = 2_000
const POLL_FOR_MS = 30 * 60_000
// What is kept with the conversation: the calls the pane shows, each output's last characters, and
// the whole under the engine's 100,000 characters a value.
const SAVED_OUTPUT = 2_000
const SAVED_SIZE = 90_000

// Change the tag when BashCall's fields change: a reload then starts from an empty list. A value
// added to a field's type needs no new tag: what older code wrote still reads the same. The other way
// round, older code reading a newer status draws it with no icon or tone: the tag does not guard that.
const calls = atom({ plugin: 'shell-lens', key: 'calls' } as const, [], { shape: 'calls-2' })
const toggled = atom({ plugin: 'shell-lens', key: 'toggled' } as const, [])
const full = atom({ plugin: 'shell-lens', key: 'full' } as const, [])
const agents = atom({ plugin: 'shell-lens', key: 'agents' } as const, {})
const tick = atom({ plugin: 'shell-lens', key: 'tick' } as const, 0)
const summaries = atom({ plugin: 'shell-lens', key: 'summaries' } as const, '')
const saved = atom({ plugin: 'shell-lens', key: 'saved' } as const, { calls: [], agents: {} }, { shape: 'saved-1' })
const paneShown = atom({ plugin: 'shell-lens', key: 'paneShown' } as const, true)
const inlineOpened = atom({ plugin: 'shell-lens', key: 'inlineOpened' } as const, [])
const asking = atom({ plugin: 'shell-lens', key: 'asking' } as const, [])
const asked = atom({ plugin: 'shell-lens', key: 'asked' } as const, [])

// What a card needs from where it is drawn: the pane, or a Bash row of the transcript (inline mode).
type CardContext = {
  els: Pick<Elements['terminal'], 'Box' | 'Text' | 'Button' | 'Code' | 'Link' | 'Progress'>
  width: number
  isFullWindow: boolean
  viewAgent: string | null | undefined
  labels: Record<string, string>
  now: number
  fullIds: string[]
  isOpen: (call: BashCall) => boolean
  // The calls whose Haiku answer is on its way: their open card says so under its header.
  askingIds: string[]
  keys: (call: BashCall, hotkey: string) => { plain?: true; hotkey?: string }
  toggle: (call: BashCall) => unknown
  toggleFull: (id: string) => unknown
  copy: (call: BashCall) => unknown
  openAgent: (agentId: string) => unknown
  // Haiku's one line for the whole command, under the header; the pane leaves it out.
  summaryOf?: (call: BashCall) => string
}

// A call's card in the pane and its row in the transcript light together under the pointer.
const scope = (id: string) => `shell-lens:${id}`.slice(0, 64)

const tail = (text: string, max = KEEP_OUTPUT) => (text.length > max ? text.slice(text.length - max) : text)

// A list mapper that adds the id when it is missing and takes it out when it is there.
const flip = (id: string) => (ids: string[]) => (ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id])

// What a folded row and the desktop's minimized pane call a command: its description, else its first line.
const titleOf = (call: BashCall) => call.description || call.command.split('\n')[0]!

// What the transcript adds under a Bash row or a folded run: the ▲ warnings, then Haiku's summary,
// dim; nothing when there is neither. A row's summary lights up under the pointer (`group`).
const marks = (
  { Box, Text }: Pick<Elements['terminal'], 'Box' | 'Text'>,
  flags: Uppercase<Danger>[],
  summary: string,
  group?: string,
) =>
  flags.length === 0 && summary === '' ? null : (
    <Box paddingLeft={2} flexDirection="row" gap={1}>
      {flags.length > 0 && (
        <Text color="error" bold>
          {flags.map(f => `▲ ${f}`).join(' ')}
        </Text>
      )}
      {summary !== '' && (
        <Text dimColor wrap="truncate-end" {...(group === undefined ? {} : { hover: { scope: group, dimColor: false } })}>
          {`✦ ${summary}`}
        </Text>
      )}
    </Box>
  )

// The card's buttons that leave the card, the same in the pane and in the transcript.
type Ui = Pick<CoreEngineInterface, 'ui'>
const copier = ($: Ui, surface: UiCopyArgs['surface']) => async (call: BashCall) => {
  const copied = await $.ui.copy({ text: call.command, surface })
  $.ui.toast(copied.isCopied ? 'Command copied' : `Not copied: ${copied.reason}`)
}
// Puts the agent's transcript in the main view, as /tasks does; the pane then follows it.
const agentOpener = ($: Ui) => async (agentId: string) => {
  const shown = await $.ui.view({ agentId })
  if (shown.deny) $.ui.toast(`Not opened: ${shown.deny}`)
}
// A card's open/fold press, the same in the pane and in the transcript: `press` flips the call in the
// list of presses that place keeps, and a card it opens asks Haiku, once.
const toggler =
  (
    $: StateDollar & Pick<CoreEngineInterface, 'clock' | 'model'>,
    press: (id: string) => Promise<unknown>,
    isOpen: (call: BashCall) => boolean,
    isWorth: (call: BashCall) => boolean,
  ) =>
  async (call: BashCall) => {
    const isOpening = !isOpen(call)
    await press(call.id)
    if (isOpening) explainCall($, call, isWorth(call))
  }

const elapsed = (ms: number) => {
  const s = ms / 1000
  if (s < 10) return `${s.toFixed(1)}s`
  if (s < 60) return `${Math.round(s)}s`
  return `${Math.floor(s / 60)}m${String(Math.round(s % 60)).padStart(2, '0')}s`
}

const ICON: Record<CallStatus, string> = { running: '◐', ok: '✓', error: '✗', denied: '⊘', background: '↻', unknown: '?' }
const TONE: Record<CallStatus, string> = {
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

// How long a call took, or has run so far; a call whose end is unknown has no time to show.
const timeOf = (call: BashCall, now: number) => (call.status === 'unknown' ? '—' : elapsed((call.endedAt ?? now) - call.startedAt))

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
// The fences a reply's Copy button goes under: shell, or no language named.
const SHELL_FENCES = new Set(['', 'bash', 'sh', 'zsh', 'shell', 'console', 'fish'])

// The fallback's links between steps, when the code cannot be annotated line by line.
const JOIN_TEXT: Record<Joiner, string> = {
  first: '',
  and: '↓ only if that succeeded (&&)',
  or: '↓ only if that failed (||)',
  then: '↓ then (;)',
  pipe: '│ its output is piped into (|)',
  background: '↓ in the background (&), and at once',
}

const CUT_OFF = 'Its result was not kept: the conversation closed while it ran.'

// The saved calls this session has not run, with the session's own: a resume or a fork brings the
// saved ones back. One that was running when the conversation closed has no result to show, and
// may have succeeded as well as failed: it is neither. Up to 0.10.0 such a call was kept as failed,
// with the same note: it comes back without a result too. One in the background keeps the output it
// had printed.
const merge = (kept: BashCall[], live: BashCall[]): BashCall[] => {
  const ids = new Set(live.map(c => c.id))
  const restored = kept
    .filter(c => !ids.has(c.id))
    .map(c =>
      c.status === 'running' || (c.status === 'error' && c.note === CUT_OFF)
        ? { ...c, status: 'unknown' as const, endedAt: null, note: CUT_OFF }
        : c,
    )
  return [...restored, ...live].sort((a, b) => a.startedAt - b.startedAt)
}

// The history as it is kept: the last calls shown, each output's tail, oldest dropped past the size.
const compact = (list: BashCall[], labels: Record<string, string>) => {
  let kept = list.slice(-SHOWN_CALLS).map(c => ({ ...c, stdout: tail(c.stdout, SAVED_OUTPUT), stderr: tail(c.stderr, SAVED_OUTPUT) }))
  const value = () => ({
    calls: kept,
    agents: Object.fromEntries(Object.entries(labels).filter(([id]) => kept.some(c => c.agentId === id))),
  })
  while (kept.length > 0 && JSON.stringify(value()).length > SAVED_SIZE) kept = kept.slice(1)
  return value()
}

// A list mapper that changes one call.
const patching =
  (id: string, change: (call: BashCall) => Partial<BashCall>) =>
  (list: BashCall[]): BashCall[] =>
    list.map(call => (call.id === id ? { ...call, ...change(call) } : call))

// Every change to the calls is kept with the conversation as well, merged with what came back.
// Changes go one at a time: `update` retries each value on its own, not the calls and their kept
// copy together, so two at once (a result, a background poll, Haiku's lines) could otherwise write
// the older list last.
let changing: Promise<unknown> = Promise.resolve()
const change = ($: StateDollar, fn: (list: BashCall[]) => BashCall[], keptMapper = (list: BashCall[]) => list): Promise<void> => {
  const run = changing.then(async () => {
    const list = await update($, calls, fn)
    const labels = await read($, agents)
    await update($, saved, kept => compact(merge(keptMapper(kept.calls), list), { ...kept.agents, ...labels }), { lasts: 'transcript' })
  })
  changing = run.catch(() => undefined)
  return run
}

// One call changed wherever it is kept: in the session's list, or among those a resume or a fork
// brought back, which only the kept copy holds.
const patch = ($: StateDollar, id: string, fn: (call: BashCall) => Partial<BashCall>) => change($, patching(id, fn), patching(id, fn))

// The calls and the subagents' labels: the session's own, with those a resume or a fork brought back.
const known = async ($: StateDollar) => {
  const kept = await read($, saved)
  return { calls: merge(kept.calls, await read($, calls)), labels: { ...kept.agents, ...(await read($, agents)) } }
}

// The call a transcript row stands for, as the pane keeps it; null once it is gone from the list.
const callFor = async ($: StateDollar, id: string) => (await known($)).calls.find(c => c.id === id) ?? null

// Whether the pane is drawn and in front: read again when a command starts and while one runs.
const checkPane = async ($: StateDollar & Pick<CoreEngineInterface, 'ui'>) => {
  const pane = (await $.ui.panes()).find(p => p.id === PANE)
  const isShown = pane !== undefined && pane.isPlaced && pane.isShown
  if ((await read($, paneShown)) !== isShown) await update($, paneShown, () => isShown)
}

// Haiku's explanation of a call: its summary, for the transcript and the inline card, and its lines,
// for the open card. Asked from the tool.call hook in the compact and unfold modes or while the pane
// shows, from the open buttons of the pane and of the inline card, and, in the inline mode, from the
// pane's drawing for the cards it draws open. The caller says whether the `explain` option finds the
// call worth asking. Once per call: the call is claimed in `asked`, kept with the session's state so
// a reload does not ask again, before the request goes, so two callers at once (a press and a redraw)
// send one. A call that already holds Haiku's lines, as one a resume brought back may, is not asked.
// The claim and the request come after the hook, the press or the drawing: none of them waits on the
// model, and a drawing writes nothing.
const explainCall = ($: StateDollar & Pick<CoreEngineInterface, 'clock' | 'model'>, call: BashCall, isWorth: boolean) => {
  if (!isWorth || call.ai !== null) return
  $.clock.after(0, () => {
    void (async () => {
      let isClaimed = false
      await update($, asked, ids => {
        isClaimed = !ids.includes(call.id)
        return isClaimed ? [...ids, call.id].slice(-ASKED_MAX) : ids
      })
      if (!isClaimed) return
      await update($, asking, ids => [...ids, call.id])
      try {
        const reply = await $.model.complete({
          model: 'haiku',
          system: EXPLAIN_SYSTEM,
          prompt: prompt(call.description, call.command),
          maxTokens: 800,
        })
        if (!reply.isAnswered) return
        // Unnumbered or off the lines: the glossary stays.
        const { summary, lines: ai } = parse(reply.text, lines(call.command).length)
        if (summary !== null) await update($, memberOf(summaries, { requestId: call.id }), () => summary)
        if (Object.keys(ai).length > 0) await patch($, call.id, () => ({ ai }))
      } finally {
        await update($, asking, ids => ids.filter(x => x !== call.id))
      }
    })().catch(() => undefined)
  })
}

export const register: Register = (on, options) => {
  const explainMode = options.explain === 'off' || options.explain === 'always' ? options.explain : 'complex'
  const outputLines = Number(options.outputLines) > 0 ? Number(options.outputLines) : 15
  const transcriptMode = options.transcript === 'unfold' || options.transcript === 'inline' ? options.transcript : 'compact'
  // What each background output file held at the last poll, for the calls still polled.
  const seen = new Map<string, string>()
  // Each call's breakdown, read once rather than on every redraw of the pane (a tick a second
  // while something runs) or of the transcript's Bash rows. The least recently read go past
  // PARSED_MAX. It starts over on a reload, as the module's variables do.
  const parsed = new Map<string, { command: string; steps: Step[]; rows: Row[] | null; danger: Uppercase<Danger> | null }>()
  const analysis = (id: string, command: string) => {
    let entry = parsed.get(id)
    parsed.delete(id)
    if (!entry || entry.command !== command) {
      const steps = explainScript(command)
      entry = { command, steps, rows: annotate(command), danger: danger(steps) }
    }
    // Set again, so the map's order is the order last read: its first key is the least recent.
    parsed.set(id, entry)
    if (parsed.size > PARSED_MAX) parsed.delete(parsed.keys().next().value!)
    return entry
  }
  // Whether the `explain` option finds the call worth asking Haiku about, from its breakdown.
  const isWorthAsking = (call: BashCall) => {
    if (explainMode !== 'complex') return explainMode === 'always'
    const { steps } = analysis(call.id, call.command)
    return countSteps(steps) >= 3 || steps.some(s => s.nested.length > 0) || call.command.length > 160
  }

  // Where relative paths in the output are read from.
  let cwd = '/'

  on('session.start', async ($, e, next) => {
    cwd = e.cwd
    await $.command.register({
      name: 'shell-lens',
      description: 'Show the shell commands of this session in a pane; full: over the whole window',
      argumentHint: '[full]',
    })
    if (options.openAtStart !== false) void $.ui.open({ id: PANE, title: TITLE })
    // A reload runs this again and drops the requests in flight: no card goes on waiting for them.
    await update($, asking, () => [])

    // Elapsed times move while something runs, and the status line hears whether the pane shows.
    $.clock.every(1_000, () => {
      void (async () => {
        const list = await read($, calls)
        if (!list.some(c => c.status === 'running')) return
        await update($, tick, n => n + 1)
        await checkPane($).catch(() => undefined)
      })().catch(() => undefined)
    })

    // A background command's output file, read again while it may still grow.
    $.clock.every(POLL_MS, () => {
      void (async () => {
        const now = await $.clock.now()
        const polled = (await read($, calls)).filter(
          c => c.status === 'background' && c.backgroundPath && now - c.startedAt <= POLL_FOR_MS,
        )
        for (const id of seen.keys()) if (!polled.some(c => c.id === id)) seen.delete(id)
        for (const call of polled) {
          const text = await $.fs.read(call.backgroundPath!).catch(() => null)
          if (text === null || text === seen.get(call.id)) continue
          seen.set(call.id, text)
          await patch($, call.id, () => ({ stdout: tail(text), endedAt: now }))
        }
      })().catch(() => undefined)
    })

    return next(e)
  })

  on('command.run', { command: 'shell-lens' }, async ($, e) => {
    const isFull = e.args.trim() === 'full'
    await $.ui.open({ id: PANE, title: TITLE, ...(isFull ? { placement: 'full' as const } : {}) })
    const keys = 'c copies the open command, o shows its full output, x collapses it, b goes back to the main conversation from a subagent view.'
    return {
      text: isFull
        ? `Bash pane opened over the whole window: the arrows scroll it, ${keys} Esc puts it back beside the transcript.`
        : `Bash pane opened. Ctrl+X Tab moves the focus to it: the arrows scroll it, ${keys} /shell-lens full opens it over the whole window.`,
    }
  })

  // While commands run and the pane is closed or behind another, the status line counts them.
  on('ui.render', { component: 'StatusLine' }, async ($, e, next) => {
    const list = await read($, calls)
    const isShown = await read($, paneShown)
    const running = list.filter(c => c.status === 'running').length
    if (running === 0 || isShown || e.props.maxRows === 0) return next(e)
    const note = `◐ ${running} running`
    const rows = e.props.text === null || e.props.text === '' ? [] : e.props.text.split('\n')
    if (rows.length < e.props.maxRows) rows.push(note)
    else rows[rows.length - 1] = `${rows[rows.length - 1]} · ${note}`
    return next({ ...e, props: { ...e.props, text: rows.join('\n') } })
  }).catch(($, e, next) => next(e))

  // Under each Bash row of the transcript, the engine's row kept: what it deletes or rewrites, and
  // Haiku's line for the whole command once it is back. Under the pointer, the row and the call's
  // card in the pane light together.
  on('ui.render', { component: 'ToolUse' }, async ($, e, next) => {
    if (e.props.tool !== 'Bash') return next(e)
    // Inline: the call's card in place of the row and its output, as the pane draws it, folded to
    // its header by default, so the transcript does not scroll past whole cards while Claude works.
    // Pressing the header opens it, and asks Haiku the first time; Collapse folds it again. A call
    // gone from the list keeps the row.
    if (transcriptMode === 'inline') {
      const { calls: all, labels } = await known($)
      const call = all.find(c => c.id === e.props.tool_use_id)
      if (call !== undefined) {
        if (call.status === 'running') await read($, tick)
        const opened = await read($, inlineOpened)
        const summary = await read($, memberOf(summaries, e))
        const { card } = cards({
          els: $.ui.resolve(e),
          width: Math.max(40, (e.viewport?.columns ?? 100) - 2),
          isFullWindow: false,
          viewAgent: null,
          labels,
          now: await $.clock.now(),
          fullIds: await read($, full),
          isOpen: c => opened.includes(c.id),
          askingIds: await read($, asking),
          keys: () => ({}),
          toggle: toggler($, id => update($, inlineOpened, flip(id)), c => opened.includes(c.id), isWorthAsking),
          toggleFull: id => update($, full, flip(id)),
          copy: copier($, e.surface),
          openAgent: agentOpener($),
          summaryOf: () => summary,
        })
        return card(call)
      }
    }
    const els = $.ui.resolve(e)
    const { Box } = els
    const row = await next(e)
    const command = (e.props.input as { command?: unknown } | undefined)?.command
    const flag = typeof command === 'string' ? analysis(e.props.tool_use_id, command).danger : null
    const summary = await read($, memberOf(summaries, e))
    const group = scope(e.props.tool_use_id)
    return (
      <Box flexDirection="column" hover={{ scope: group }}>
        {row}
        {marks(els, flag === null ? [] : [flag], summary, group)}
      </Box>
    )
  }).catch(($, e, next) => next(e))

  // A shell block in Claude's reply keeps its drawing, with a Copy button under it that copies its
  // source as written. A docked pane narrows the transcript, and a long line wrapped there comes
  // out of a mouse selection with a line break in it; the button copies it whole.
  on('ui.render', { component: 'CodeBlock' }, async ($, e, next) => {
    if (!e.props.isClosed || !SHELL_FENCES.has(e.props.language) || e.props.source.trim() === '') return next(e)
    const { Box, Button } = $.ui.resolve(e)
    const block = await next(e)
    const text = e.props.source.replace(/\n+$/, '')
    return (
      <Box flexDirection="column">
        {block}
        <Box>
          <Button
            key={`copy-block-${e.requestId}`.slice(0, 64)}
            label="Copy"
            dimColor
            onPress={async () => {
              const copied = await $.ui.copy({ text, surface: e.surface })
              $.ui.toast(copied.isCopied ? 'Copied' : `Not copied: ${copied.reason}`)
            }}
          />
        </Box>
      </Box>
    )
  }).catch(($, e, next) => next(e))

  // Inline: a standalone Bash row's result block is drawn by the card above it.
  on('ui.render', { component: 'ToolResult' }, async ($, e, next) => {
    if (transcriptMode !== 'inline' || e.props.tool !== 'Bash') return next(e)
    if ((await callFor($, e.props.tool_use_id)) === null) return next(e)
    const { Box } = $.ui.resolve(e)
    return <Box />
  }).catch(($, e, next) => next(e))

  // The transcript folds a run of calls into one count line, which hides the Bash rows and the line
  // above. What the run's Bash calls have to say (a ▲ flag, Haiku's summary once it is back, read
  // for every call so its arrival redraws the group) is shown one of two ways, as the person chose:
  // compact keeps the run folded and puts it on one dim line under the count line (each flag once,
  // the newest summary); unfold opens the whole run, its other calls and their output too. Either
  // way a run of safe, plain commands stays as the transcript draws it.
  on('ui.render', { component: 'ToolGroup' }, async ($, e, next) => {
    if (e.props.isExpanded) return next(e)
    // Inline: a run holding a Bash call the pane knows is opened, so the call's card shows.
    if (transcriptMode === 'inline') {
      for (const c of e.props.calls)
        if (c.tool === 'Bash' && c.tool_use_id && (await callFor($, c.tool_use_id)) !== null)
          return next({ ...e, props: { ...e.props, isExpanded: true } })
      return next(e)
    }
    const flags: Uppercase<Danger>[] = []
    let summary = ''
    let lastId: string | null = null
    for (const c of e.props.calls) {
      if (c.tool !== 'Bash') continue
      const command = (c.input as { command?: unknown } | undefined)?.command
      if (typeof command !== 'string') continue
      const flag = analysis(c.tool_use_id ?? `command:${command}`, command).danger
      if (flag !== null && !flags.includes(flag)) flags.push(flag)
      const said = c.tool_use_id ? await read($, memberOf(summaries, { requestId: c.tool_use_id })) : ''
      if (said !== '') summary = said
      if (c.tool_use_id && (flag !== null || said !== '')) lastId = c.tool_use_id
    }
    if (flags.length === 0 && summary === '') return next(e)
    if (transcriptMode === 'unfold') return next({ ...e, props: { ...e.props, isExpanded: true } })
    const els = $.ui.resolve(e)
    const { Box } = els
    const line = await next(e)
    const hover = lastId === null ? {} : { hover: { scope: scope(lastId) } }
    return (
      <Box flexDirection="column" {...hover}>
        {line}
        {marks(els, flags, summary)}
      </Box>
    )
  }).catch(($, e, next) => next(e))

  on('tool.call', { tool: 'Bash' }, async ($, e, next) => {
    const id = e.tool_use_id
    const agentId = e.agentId ?? null
    const startedAt = await $.clock.now()
    const call: BashCall = {
      id,
      agentId,
      description: e.description ?? '',
      command: e.command,
      startedAt,
      endedAt: null,
      status: 'running',
      exitCode: null,
      stdout: '',
      stderr: '',
      note: '',
      backgroundPath: null,
      ai: null,
    }
    try {
      if (agentId && !(agentId in (await read($, agents)))) {
        const found = (await $.agent.list()).find(a => a.id === agentId)
        const label = found ? `${found.type}: ${found.description}` : `agent ${agentId.slice(0, 6)}`
        await update($, agents, map => ({ ...map, [agentId]: label }))
      }
      await change($, list => [...list, call].slice(-KEEP_CALLS))
      await checkPane($).catch(() => undefined)
      // compact and unfold show Haiku's summary under the row, read without opening anything, and
      // the pane's newest card is open: both ask now. Inline with the pane hidden, the summary and
      // the lines are read in an open card only, and the card asks when it is first opened.
      if (transcriptMode !== 'inline' || (await read($, paneShown))) explainCall($, call, isWorthAsking(call))
    } catch {
      // The pane is a view: whatever fails here, the command still runs.
    }

    const ran = await next(e)

    try {
      const endedAt = await $.clock.now()
      if (ran.deny !== undefined) {
        await patch($, id, () => ({ status: 'denied', endedAt, note: ran.deny }))
      } else if (ran.isError) {
        const text = ran.text ?? ''
        const code = /Exit code (\d+)/.exec(text)
        await patch($, id, () => ({
          status: 'error',
          endedAt,
          exitCode: code ? Number(code[1]) : null,
          stdout: tail(text.replace(/^Exit code \d+\n?/, '')),
        }))
      } else {
        const r = (ran.result ?? {}) as Partial<{
          stdout: string
          stderr: string
          interrupted: boolean
          backgroundTaskId: string
          backgroundOutputPath: string
          persistedOutputPath: string
          returnCodeInterpretation: string
          timedOutAfterMs: number
        }>
        let stdout = r.stdout ?? ran.text ?? ''
        if (r.persistedOutputPath) stdout = (await $.fs.read(r.persistedOutputPath).catch(() => null)) ?? stdout
        const notes = [
          r.interrupted ? 'Interrupted.' : '',
          r.returnCodeInterpretation ?? '',
          r.timedOutAfterMs ? `Timed out after ${elapsed(r.timedOutAfterMs)}, moved to the background.` : '',
          r.backgroundTaskId ? `Running in the background (task ${r.backgroundTaskId}).` : '',
        ].filter(Boolean)
        const isBackground = Boolean(r.backgroundTaskId)
        await patch($, id, () => ({
          status: isBackground ? 'background' : 'ok',
          endedAt,
          stdout: tail(stdout),
          stderr: tail(r.stderr ?? ''),
          note: notes.join(' '),
          backgroundPath: r.backgroundOutputPath ?? null,
        }))
      }
    } catch {
      // Same: never let the view change what the model gets.
    }
    return ran
  }).catch(($, e, next) => next(e))

  // A call's card, as the pane draws it and, in the inline transcript mode, under its row.
  const cards = (ctx: CardContext) => {
    const { Box, Text, Button, Code, Link, Progress } = ctx.els
    const { width, isFullWindow, viewAgent, labels, now, fullIds, isOpen, askingIds, keys, toggle, toggleFull, copy, openAgent, summaryOf } = ctx
    // A line of output in its colours; the file paths in it are links that open the file.
    const spans = (line: Line) =>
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

    const steps = (items: Step[], depth: number): RenderChildren[] =>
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
        if (s.nested.length > 0) rows.push(...steps(s.nested, depth + 1))
        return rows
      })

    // What a step does, in Haiku's words when it answered for the line (marked ✦), else the
    // glossary's; then its flags and redirections, dim, which stay the glossary's facts.
    const explanation = (s: Step, lead = '', ai?: string) => {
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
    const nestedRows = (items: Step[], pad: number): RenderChildren[] =>
      items.flatMap(s => [
        <Box flexDirection="column" paddingLeft={pad}>
          <Text color="suggestion">{`↳ ${OP[s.joiner]}${s.text}`}</Text>
          <Box flexDirection="column" paddingLeft={2}>
            {explanation(s, LEAD[s.joiner])}
          </Box>
        </Box>,
        ...nestedRows(s.nested, pad + 2),
      ])

    // The laid-out command, each line with what it does: beside it where the text keeps MIN_TEXT
    // columns, under it otherwise. Lines that run nothing (do, done, a heredoc body) stay together as one block. Code
    // is never cut: a line wider than its column goes on under itself, in the column, broken at a
    // space or after a slash.
    const annotated = (rows: Row[], ai: BashCall['ai']) => {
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
                {explanation(row.step, lead, said)}
              </Box>
            </Box>,
          )
        } else {
          out.push(
            <Code source={breakLine(row.code, fullWidth)} language="bash" />,
            <Box flexDirection="column" paddingLeft={5}>
              {explanation(row.step, lead, said)}
            </Box>,
          )
        }
        out.push(...nestedRows(row.step.nested, row.code.length - row.code.trimStart().length + 2))
      }
      flush()
      return out
    }

    // Where the lines cannot be annotated: Haiku's answers apart, each after its line of code.
    const haiku = (command: string, ai: Record<number, string>) => {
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
    const header = (call: BashCall) => {
      const time = timeOf(call, now)
      const title = titleOf(call)
      // Only a subagent's command is tagged: Claude's own are the default. The type alone here,
      // its task in the open card.
      const agentType = call.agentId ? (labels[call.agentId] ?? 'subagent').split(': ')[0]! : null
      const flag = analysis(call.id, call.command).danger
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
        ...(call.exitCode !== null && call.exitCode !== 0
          ? [
              <Box flexShrink={0}>
                <Text color="error">{`exit ${call.exitCode}`}</Text>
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
      if (agentType !== null && call.agentId !== viewAgent) {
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

    const output = (call: BashCall) => {
      if (call.status === 'running')
        return [
          <Box marginTop={1}>
            <Progress label="Running: its output shows here when it ends." color={TONE.running} />
          </Box>,
        ]
      if (call.status === 'denied') return []
      const out = render(call.stdout)
      const err = render(call.stderr)
      const isFull = fullIds.includes(call.id)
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
        rows.push(...shown.map(spans))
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
            {...keys(call, 'o')}
            onPress={() => toggleFull(call.id)}
          />,
        )
      return rows
    }

    const card = (call: BashCall) => {
      // Folded: the header alone, its icon under the open card's (border and padding).
      if (!isOpen(call)) {
        return (
          <Box flexDirection="column" paddingLeft={1} hover={{ scope: scope(call.id), backgroundColor: 'subtle' }}>
            {header(call)}
          </Box>
        )
      }
      const { steps: breakdown, rows } = analysis(call.id, call.command)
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
              {steps(breakdown, 0)}
            </Box>
          )}
        </Box>
      )
      return (
        <Box
          flexDirection="column"
          borderStyle="round"
          borderColor={TONE[call.status]}
          paddingX={1}
          hover={{ scope: scope(call.id), borderColor: 'claude' }}
        >
          {header(call)}
          {askingIds.includes(call.id) && <Text dimColor>✦ asking Haiku…</Text>}
          {call.agentId !== null && (
            <Text color="suggestion" wrap="truncate-end">{`⑂ ${labels[call.agentId] ?? 'subagent'}`}</Text>
          )}
          {summaryOf !== undefined && summaryOf(call) !== '' && (
            <Text dimColor wrap="truncate-end">{`✦ ${summaryOf(call)}`}</Text>
          )}
          {rows !== null ? <Box flexDirection="column">{annotated(rows, call.ai)}</Box> : apart}
          {rows === null && call.ai !== null && (
            <Box flexDirection="column" marginTop={1}>
              <Text dimColor>Explained by Haiku</Text>
              {haiku(call.command, call.ai)}
            </Box>
          )}
          {call.note !== '' && (
            <Text color={NOTE_TONE[call.status]} dimColor={NOTE_TONE[call.status] === undefined}>
              {call.note}
            </Text>
          )}
          {output(call)}
          <Box gap={2} marginTop={1}>
            <Button key={`copy-${call.id}`} label="Copy command" variant="primary" {...keys(call, 'c')} onPress={() => copy(call)} />
            <Button key={`fold-${call.id}`} label="Collapse" dimColor {...keys(call, 'x')} onPress={() => toggle(call)} />
          </Box>
        </Box>
      )
    }


    return { card }
  }

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text, Button, Code, Link, Progress } = $.ui.resolve(e)
    const { calls: all, labels } = await known($)
    const flipped = await read($, toggled)
    const fullIds = await read($, full)
    const askingIds = await read($, asking)
    await read($, tick)
    const now = await $.clock.now()
    const width = Math.max(20, e.props.bodyColumns)
    // Over the whole window, code and its explanation always sit side by side, and output lines
    // wrap rather than being cut at the edge.
    const isFullWindow = e.props.placement === 'full'
    const viewAgent = e.props.view.agentId
    const list = (viewAgent ? all.filter(c => c.agentId === viewAgent) : all).slice(-SHOWN_CALLS).reverse()
    const running = list.filter(c => c.status === 'running').length
    const newest = list[0]?.id
    const isOpen = (call: BashCall) => (call.id === newest) !== flipped.includes(call.id)
    // The open card nearest the top answers c, o and x while the pane holds the keyboard. One
    // card only: two buttons of a plugin on one hotkey, the later wins. It draws them as
    // "c: Copy command", so the keys show; the other open cards keep plain buttons.
    const keyed = list.find(isOpen)?.id
    const keys = (call: BashCall, hotkey: string) => (call.id === keyed ? { plain: true as const, hotkey } : {})
    const { card } = cards({
      els: { Box, Text, Button, Code, Link, Progress },
      width,
      isFullWindow,
      viewAgent,
      labels,
      now,
      fullIds,
      isOpen,
      askingIds,
      keys,
      // A card opened here asks Haiku, the first time, when the tool.call hook did not (the pane
      // hidden in the inline mode).
      toggle: toggler($, id => update($, toggled, flip(id)), isOpen, isWorthAsking),
      toggleFull: id => update($, full, flip(id)),
      copy: copier($, e.surface),
      openAgent: agentOpener($),
    })

    // Inline: a card can be open here without a press: the newest, by default, and one folded by
    // hand once a newer command takes the top. With the pane hidden when its command started, nothing
    // asked: the cards drawn open ask now, once each, while the pane is the one in front (a tab
    // behind another is not read). Not the desktop's minimized pane, which draws no card; compact and
    // unfold asked at the start.
    if (transcriptMode === 'inline' && e.props.placement !== 'widget') {
      const askedIds = await read($, asked)
      const unasked = list.filter(c => isOpen(c) && c.ai === null && !askedIds.includes(c.id) && isWorthAsking(c))
      const isInFront = unasked.length > 0 && (await $.ui.panes().catch(() => [])).some(p => p.id === PANE && p.isShown)
      if (isInFront) for (const call of unasked) explainCall($, call, true)
    }

    const who = viewAgent ? (labels[viewAgent] ?? 'this agent') : 'all agents'

    // The desktop app's minimized pane: what reads at a glance, where clicks may not reach. How many
    // run, then the newest command with its status and time.
    if (e.props.placement === 'widget') {
      const last = list[0]
      return (
        <Box flexDirection="column" width={width}>
          <Text dimColor wrap="truncate-end">
            {list.length === 0
              ? 'No shell commands yet'
              : running > 0
                ? `◐ ${running} running · ${list.length} command${list.length === 1 ? '' : 's'}`
                : `${list.length} command${list.length === 1 ? '' : 's'}`}
          </Text>
          {last !== undefined && (
            <Box flexDirection="row" gap={1}>
              <Text color={TONE[last.status]} bold>
                {ICON[last.status]}
              </Text>
              <Box flexShrink={0}>
                <Text dimColor>{timeOf(last, now)}</Text>
              </Box>
              <Box flexGrow={1} flexShrink={1}>
                <Text wrap="truncate-end">{titleOf(last)}</Text>
              </Box>
            </Box>
          )}
        </Box>
      )
    }
    const summary = (
      <Text dimColor wrap="truncate-end">
        {list.length === 0
          ? viewAgent
            ? `No shell commands from ${who} yet.`
            : 'No shell commands yet. They show here as Claude and its subagents run them.'
          : `${list.length} command${list.length === 1 ? '' : 's'} · ${who}${running > 0 ? ` · ${running} running` : ''} · newest first`}
      </Text>
    )
    // The summary stays on top; the cards scroll under it. In a subagent's view, the way back
    // beside it: the prompt's next Enter goes to that agent until the view moves back.
    return (
      <Box flexDirection="column" width={width}>
        {viewAgent ? (
          <Box flexDirection="row" gap={2}>
            <Box flexGrow={1} flexShrink={1}>
              {summary}
            </Box>
            <Box flexShrink={0}>
              <Button
                key="back"
                label="Back to main"
                plain
                hotkey="b"
                onPress={async () => {
                  const shown = await $.ui.view({})
                  if (shown.deny) $.ui.toast(`Not back: ${shown.deny}`)
                }}
              />
            </Box>
          </Box>
        ) : (
          summary
        )}
        {list.length > 0 && (
          <Box flexDirection="column" overflowY="scroll">
            {list.map(card)}
          </Box>
        )}
      </Box>
    )
  })
}
