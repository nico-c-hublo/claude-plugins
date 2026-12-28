import { atom, memberOf, read, update } from 'claude-code'
import type { CoreEngineInterface, Elements, EngineInterface, Register, StateDollar, UiCopyArgs, UiOpenResult, UiPane } from 'claude-code'

import type { BashCall, PaneSeat, ViewerAction, ViewerState, ViewOffer } from '../types'
import {
  ARGUMENT_HINT,
  CLOSED,
  COMMAND,
  DESCRIPTION,
  fallbackText,
  notPlacedText,
  notReachedText,
  openedText,
  PANE_BUTTON,
  settingsText,
  subcommand,
  TERMINAL_FOCUSED,
  TERMINAL_OPENED,
  TERMINAL_USAGE,
  TERMINAL_ZOOMED,
  unknownText,
  USAGE,
  type Subcommand,
} from './command'
import { agentTypeOf, breakdowns, card, EMPTY_HINT, ICON, isOpenIn, openAgentLabel, pane, scope, timeOf, TONE, type CardContext } from './card'
import { EXPLAIN_SYSTEM, lines, parse, prompt } from './explain'
import type { Danger } from './glossary'
import { add, allCalls, callFor, finish, KEEP_CALLS, nameAgent, patch, sessionCalls, SHOWN_CALLS, tail } from './history'
import { outcome, persistedPath } from './outcome'
import { countSteps } from './shell'
import { openTerminalPane, type TerminalPane } from './terminal'
import { titleOf } from './title'

const PANE = 'shell-lens'
const TITLE = 'Bash'
// The command breakdowns kept read: the calls kept, and as many Bash rows of the transcript.
const PARSED_MAX = 2 * KEEP_CALLS
// The calls Haiku was asked about, remembered: more than the calls kept, the oldest dropped first.
const ASKED_MAX = 2 * KEEP_CALLS
const POLL_MS = 2_000
const POLL_FOR_MS = 30 * 60_000
// A bare 1 typed in the empty prompt takes the offer: it does not stay there for a later 1.
const OFFER_MS = 30_000
const REACH_PANE = 'reach-pane'
const OPEN_PANE = 'open-pane'
const SHELL_FENCES =new Set(['', 'bash', 'sh', 'zsh', 'shell', 'console', 'fish'])

// The state the hooks read and write here. The calls, the subagents' labels and the history kept
// with the conversation are history.ts's: it declares those atoms and alone writes them.
const toggled = atom({ plugin: 'shell-lens', key: 'toggled' } as const, [])
const full = atom({ plugin: 'shell-lens', key: 'full' } as const, [])
const tick = atom({ plugin: 'shell-lens', key: 'tick' } as const, 0)
const summaries = atom({ plugin: 'shell-lens', key: 'summaries' } as const, '')
const paneSeat = atom({ plugin: 'shell-lens', key: 'paneSeat' } as const, 'front')
const terminalOpen = atom({ plugin: 'shell-lens', key: 'terminalOpen' } as const, false)
const fallbackTold = atom({ plugin: 'shell-lens', key: 'fallbackTold' } as const, false)
const viewOffer = atom({ plugin: 'shell-lens', key: 'viewOffer' } as const, null)
const inlineOpened = atom({ plugin: 'shell-lens', key: 'inlineOpened' } as const, [])
const asking = atom({ plugin: 'shell-lens', key: 'asking' } as const, [])
const asked = atom({ plugin: 'shell-lens', key: 'asked' } as const, [])

// The terminal pane of this load: a reload ends its bridge, and with it the pane.
let terminal: TerminalPane | null = null
// Closed by hand, but not ended: an undo would bring it back.
let isTerminalGone = false

const openedTerminal = () => (isTerminalGone ? null : terminal)

const shownCalls = (all: BashCall[], viewAgent: string | undefined) =>
  (viewAgent ? all.filter(c => c.agentId === viewAgent) : all).slice(-SHOWN_CALLS).reverse()

const flip = (id: string) => (ids: string[]) => (ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id])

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

const copyCommand = async ($: Pick<CoreEngineInterface, 'ui'>, call: BashCall, surface: UiCopyArgs['surface']) => {
  const copied = await $.ui.copy({ text: call.command, surface })
  return copied.isCopied ? 'Command copied' : `Not copied: ${copied.reason}`
}

const switchView = async ($: Pick<CoreEngineInterface, 'ui'>, agentId: string | undefined) => {
  const shown = await $.ui.view(agentId === undefined ? {} : { agentId })
  if (shown.deny) $.ui.toast(`${agentId === undefined ? 'Not back' : 'Not opened'}: ${shown.deny}`)
}

const actionsFor = (
  $: StateDollar & Pick<CoreEngineInterface, 'clock' | 'model' | 'ui'>,
  surface: UiCopyArgs['surface'],
  press: (id: string) => Promise<unknown>,
  isOpen: (call: BashCall) => boolean,
  isWorth: (call: BashCall) => boolean,
): CardContext['actions'] => ({
  toggle: async call => {
    const isOpening = !isOpen(call)
    await press(call.id)
    if (isOpening) explainCall($, call, isWorth(call))
  },
  toggleFull: id => update($, full, flip(id)),
  copy: async call => $.ui.toast(await copyCommand($, call, surface)),
  // Puts the agent's transcript in the main view, as /tasks does; the pane then follows it.
  openAgent: agentId => switchView($, agentId),
})

const seatOf = (pane: UiPane | undefined): PaneSeat => {
  if (openedTerminal() !== null) return 'front'
  if (pane === undefined || !pane.isPlaced) return 'closed'
  return pane.isShown ? 'front' : 'behind'
}

const refreshPaneSeat = async ($: StateDollar & Pick<CoreEngineInterface, 'ui'>) => {
  const seat = seatOf((await $.ui.panes()).find(p => p.id === PANE))
  if ((await read($, paneSeat)) !== seat) await update($, paneSeat, () => seat)
}

// Where the panes stand, from what this load knows: the state may say otherwise, after a /clear or
// a write that failed.
const writePaneState = async ($: StateDollar & Pick<CoreEngineInterface, 'ui'>) => {
  const isOpen = () => openedTerminal() !== null
  if ((await read($, terminalOpen)) !== isOpen()) await update($, terminalOpen, isOpen)
  await refreshPaneSeat($)
}

const openInApp = async ($: StateDollar & Pick<CoreEngineInterface, 'ui'>, isFull = false): Promise<UiOpenResult> => {
  const opened = await $.ui.open({ id: PANE, title: TITLE, ...(isFull ? { placement: 'full' as const } : {}) })
  await refreshPaneSeat($).catch(() => undefined)
  return opened
}

// Opening a pane already open only retitles it, so one behind another's tab is closed first. For a
// press or a command alone: opened unasked, a narrow terminal would not place it again.
const bringToFront = async ($: StateDollar & Pick<CoreEngineInterface, 'ui'>, isFull = false): Promise<UiOpenResult> => {
  const seat = seatOf((await $.ui.panes().catch(() => [])).find(p => p.id === PANE))
  if (seat === 'behind') await $.ui.close({ id: PANE })
  return openInApp($, isFull)
}

const runCommand = async (
  $: StateDollar & Pick<CoreEngineInterface, 'ui' | 'config'>,
  sub: Subcommand | null,
  args: string,
  usage: string,
): Promise<string> => {
  switch (sub) {
    case null:
      return unknownText(args, usage)
    case 'help':
      return usage
    case 'settings':
      return settingsText(await $.config.list())
    case 'close':
      await $.ui.close({ id: PANE })
      await refreshPaneSeat($)
      return CLOSED
    case 'full':
    case '':
      return openedText(sub === 'full', await bringToFront($, sub === 'full'))
  }
}

// The terminal pane's state, besides the calls: the session's folder, the view, the options and the
// last action's answer.
type Frame = { cwd: string; viewAgent: string | undefined; outputLines: number; notice: ViewerState['notice'] }

type PaneMode = 'app' | 'terminal'

// What the panes need from this load of the mod.
type PaneContext = {
  paneMode: PaneMode
  frame: () => Frame
  isWorthAsking: (call: BashCall) => boolean
  // For a call not asked about as it started.
  isWorthAskingLate: (call: BashCall) => boolean
  // Shown in the pane for a moment, with its next state.
  say: (text: string) => void
}

const viewerState = async ($: StateDollar & Pick<CoreEngineInterface, 'clock'>, frame: () => Frame): Promise<ViewerState> => {
  const { cwd, viewAgent, outputLines, notice } = frame()
  const { calls: all, labels } = await allCalls($)
  return {
    cwd,
    calls: shownCalls(all, viewAgent),
    agents: labels,
    view: viewAgent === undefined ? {} : { agentId: viewAgent },
    outputLines,
    now: await $.clock.now(),
    flippedIds: await read($, toggled),
    fullIds: await read($, full),
    notice,
  }
}

// The engine switches its view for the person's own press in Claude Code alone: a key pressed in the
// viewer can only offer it there.
const offerView = async ($: StateDollar & Pick<CoreEngineInterface, 'clock'>, agentId: string | undefined) => {
  const { labels } = await allCalls($)
  const id = await $.clock.now()
  const label = agentId === undefined ? 'Back to the main conversation' : openAgentLabel(agentTypeOf(labels, agentId))
  await update($, viewOffer, (): ViewOffer => ({ id, label, ...(agentId === undefined ? {} : { agentId }) }))
  $.clock.after(OFFER_MS, () => void update($, viewOffer, offer => (offer?.id === id ? null : offer)).catch(() => undefined))
  await terminal?.focusClaude()
}

const actOnCall = async ($: EngineInterface, kind: 'toggle' | 'full' | 'copy' | 'expand', id: string, { frame, isWorthAsking, say }: PaneContext) => {
  const list = shownCalls((await allCalls($)).calls, frame().viewAgent)
  const call = list.find(c => c.id === id)
  if (call === undefined) return
  if (kind === 'copy') return say(await copyCommand($, call, 'terminal'))
  if (kind === 'expand') {
    explainCall($, call, isWorthAsking(call))
    if ((await terminal?.expand(id)) !== true) say('The large view did not open.')
    return
  }
  const isOpen = isOpenIn(list, await read($, toggled))
  const actions = actionsFor($, 'terminal', flipped => update($, toggled, flip(flipped)), isOpen, isWorthAsking)
  await (kind === 'full' ? actions.toggleFull(id) : actions.toggle(call))
}

const act = async ($: EngineInterface, action: ViewerAction, context: PaneContext) => {
  switch (action.kind) {
    case 'toggle':
    case 'full':
    case 'copy':
    case 'expand':
      return actOnCall($, action.kind, action.id, context)
    case 'agent':
      return offerView($, action.agentId)
    case 'back':
      return offerView($, undefined)
    case 'leave':
      await terminal?.focusClaude()
  }
}

// Closed by /shell-lens close, by hand or by a failure: it is open again at the person's next ask.
const forgetTerminal = async ($: StateDollar & Pick<CoreEngineInterface, 'ui'>, ended: TerminalPane) => {
  if (terminal !== ended) return
  terminal = null
  isTerminalGone = false
  await update($, terminalOpen, () => false)
  await refreshPaneSeat($)
}

const closeTerminal = async ($: StateDollar & Pick<CoreEngineInterface, 'ui'>) => {
  const closing = terminal
  if (closing === null) return
  await forgetTerminal($, closing).finally(() => closing.close())
}

// One lookup at a time, so an older answer never lands after a newer one.
let looking: Promise<void> | null = null
// The bridge tells of a pane's end alone, which comes late when the close can be undone.
const lookForTerminal = ($: StateDollar & Pick<CoreEngineInterface, 'ui'>) => {
  looking ??= (async () => {
    const looked = terminal
    if (looked === null) return
    const isThere = await looked.isThere()
    if (isThere === null || terminal !== looked) return
    isTerminalGone = !isThere
    await writePaneState($)
  })()
    .catch(() => undefined)
    .finally(() => {
      looking = null
    })
  return looking
}

// One opening at a time: the session's start and the person may ask together. Resolves why the
// terminal pane did not open, or null once it is open.
let opening: Promise<string | null> | null = null
const openTerminal = ($: EngineInterface, context: PaneContext) => {
  if (openedTerminal() !== null) return Promise.resolve(null)
  opening ??= (async () => {
    // Gives up the undo of one closed by hand: two would show the same calls.
    await closeTerminal($).catch(() => undefined)
    const opened = await openTerminalPane($, {
      snapshot: () => viewerState($, context.frame),
      act: action => act($, action, context),
    }).catch((error: unknown) => ({
      reason: error instanceof Error ? error.message : String(error),
    }))
    if ('reason' in opened) return opened.reason
    terminal = opened
    void opened.ended.then(() => forgetTerminal($, opened)).catch(() => undefined)
    // What changed while it opened.
    opened.changed()
    await update($, terminalOpen, () => true)
    // The two panes are exclusive.
    await $.ui.close({ id: PANE }).catch(() => undefined)
    await refreshPaneSeat($).catch(() => undefined)
    return null
  })().finally(() => {
    opening = null
  })
  return opening
}

const runTerminalCommand = async ($: EngineInterface, sub: '' | 'full' | 'close', context: PaneContext) => {
  if (sub === 'close') {
    // Typed while it opens: wait for the pane, to close it.
    await opening
    await closeTerminal($)
    await $.ui.close({ id: PANE })
    await refreshPaneSeat($)
    return CLOSED
  }
  await lookForTerminal($)
  const wasOpen = openedTerminal() !== null
  const reason = await openTerminal($, context)
  if (reason === null) {
    if (sub === 'full') return (await terminal?.zoom()) ? TERMINAL_ZOOMED : notReachedText('zoom')
    if (!wasOpen) return TERMINAL_OPENED
    return (await terminal?.focus()) ? TERMINAL_FOCUSED : notReachedText('focus')
  }
  return `${fallbackText(reason)}\n${openedText(sub === 'full', await bringToFront($, sub === 'full'))}`
}

// Claimed in `asked` before the request goes, so two callers at once send one. Deferred: neither the
// hook, a press nor a drawing waits on the model, and a drawing writes nothing.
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

// Inline, a card can be open without a press, and nothing asked if no pane showed when its command
// started.
const unaskedOpen = async ($: StateDollar, list: BashCall[], isOpen: (call: BashCall) => boolean, isWorth: (call: BashCall) => boolean) => {
  const askedIds = await read($, asked)
  return list.filter(c => isOpen(c) && c.ai === null && !askedIds.includes(c.id) && isWorth(c))
}

const askForTerminal = async ($: StateDollar & Pick<CoreEngineInterface, 'clock' | 'model'>, viewAgent: string | undefined, isWorth: (call: BashCall) => boolean) => {
  if (openedTerminal() === null) return
  const list = shownCalls((await allCalls($)).calls, viewAgent)
  for (const call of await unaskedOpen($, list, isOpenIn(list, []), isWorth)) explainCall($, call, true)
}

type Opener = 'start' | 'press' | 'chord'

const openPane = async ($: EngineInterface, context: PaneContext, opener: Opener): Promise<UiOpenResult> => {
  if (context.paneMode === 'terminal') {
    const reason = await openTerminal($, context)
    if (reason === null) {
      await askForTerminal($, context.frame().viewAgent, context.isWorthAskingLate)
      return { isPlaced: true }
    }
    if (opener !== 'start' || !(await read($, fallbackTold))) $.ui.toast(fallbackText(reason))
    await update($, fallbackTold, () => true)
  }
  return opener === 'press' ? bringToFront($) : openInApp($)
}

const focusOrOpenPane = async ($: EngineInterface, context: PaneContext): Promise<{ isDone: boolean }> => {
  await lookForTerminal($)
  const open = openedTerminal()
  if (open !== null) return { isDone: await open.focus() }
  const opened = await openPane($, context, 'chord')
  if (!opened.isPlaced) $.ui.toast(notPlacedText(opened.reason))
  return { isDone: true }
}

export const register: Register = (on, options) => {
  const explainMode = options.explain === 'off' || options.explain === 'always' ? options.explain : 'complex'
  const outputLines = Number(options.outputLines) > 0 ? Number(options.outputLines) : 15
  const transcriptMode = options.transcript === 'unfold' || options.transcript === 'inline' ? options.transcript : 'compact'
  const polledText = new Map<string, string>()
  // Starts over on a reload, as the module's variables do.
  const analysis = breakdowns(PARSED_MAX)
  const isWorthAsking = (call: BashCall) => {
    if (explainMode !== 'complex') return explainMode === 'always'
    const { steps } = analysis(call.id, call.command)
    return countSteps(steps) >= 3 || steps.some(s => s.nested.length > 0) || call.command.length > 160
  }

  // The other modes ask as each command starts.
  const isWorthAskingLate = (call: BashCall) => transcriptMode === 'inline' && isWorthAsking(call)

  const paneMode: PaneMode = options.pane === 'terminal' ? 'terminal' : 'app'
  let cwd = '/'
  // The transcript on screen, as the AbovePrompt site last saw it: the terminal pane follows it.
  let viewAgent: string | undefined
  let notice: ViewerState['notice'] = null
  const context: PaneContext = {
    paneMode,
    frame: () => ({ cwd, viewAgent, outputLines, notice }),
    isWorthAsking,
    isWorthAskingLate,
    say: text => {
      notice = { id: (notice?.id ?? 0) + 1, text }
    },
  }

  on('session.start', async ($, e, next) => {
    cwd = e.cwd
    await $.command.register({ name: COMMAND, description: DESCRIPTION, argumentHint: ARGUMENT_HINT })
    // A reload runs this again and drops the requests in flight: no card goes on waiting for them, and
    // each may ask again. Before the panes open: they ask for the cards they show.
    const dropped = await read($, asking)
    if (dropped.length > 0) await update($, asked, ids => ids.filter(id => !dropped.includes(id)))
    await update($, asking, () => [])
    // A reload, as an option change makes, ended the terminal pane: it opens again whatever openAtStart says.
    const wasTerminalOpen = await read($, terminalOpen)
    if (wasTerminalOpen) await update($, terminalOpen, () => false)
    const isOpening = options.openAtStart !== false || wasTerminalOpen
    // `claude -p` run from a Rex pane inherits REX_BLOCK: with nobody to look, it opens nothing.
    if (isOpening && (paneMode === 'app' || e.isInteractive)) void openPane($, context, 'start').catch(() => undefined)
    if (!isOpening) await refreshPaneSeat($).catch(() => undefined)
    // The reload dropped the offer's timer too.
    await update($, viewOffer, () => null)

    $.clock.every(1_000, () => {
      void lookForTerminal($)
      void (async () => {
        const list = await sessionCalls($)
        if (!list.some(c => c.status === 'running')) return
        await update($, tick, n => n + 1)
        await refreshPaneSeat($).catch(() => undefined)
      })().catch(() => undefined)
    })

    $.clock.every(POLL_MS, () => {
      void (async () => {
        const now = await $.clock.now()
        const polled = (await sessionCalls($)).filter(
          c => c.status === 'background' && c.backgroundPath && now - c.startedAt <= POLL_FOR_MS,
        )
        for (const id of polledText.keys()) if (!polled.some(c => c.id === id)) polledText.delete(id)
        for (const call of polled) {
          const text = await $.fs.read(call.backgroundPath!).catch(() => null)
          if (text === null || text === polledText.get(call.id)) continue
          polledText.set(call.id, text)
          await patch($, call.id, () => ({ stdout: tail(text), endedAt: now }))
        }
      })().catch(() => undefined)
    })

    return next(e)
  })

  // Swapping the conversation, as /clear and /resume do, puts the state back to its defaults and
  // raises no session.start: where the panes stand is written again.
  on('session.load', async ($, e, next) => {
    const loaded = await next(e)
    await writePaneState($).catch(() => undefined)
    return loaded
  }).catch(($, e, next) => next(e))

  // What it prints is for the person: none of it goes to the model.
  on('command.run', { command: COMMAND }, async ($, e) => {
    const sub = subcommand(e.args)
    const isTerminalPane = paneMode === 'terminal' && (sub === '' || sub === 'full' || sub === 'close')
    const text = isTerminalPane ? await runTerminalCommand($, sub, context) : await runCommand($, sub, e.args, paneMode === 'terminal' ? TERMINAL_USAGE : USAGE)
    if (isTerminalPane) await askForTerminal($, viewAgent, isWorthAskingLate).catch(() => undefined)
    return { text, isTextDisplayOnly: true as const }
  })

  // A site re-runs its hooks when the view changes: this one tells the terminal pane. Another
  // surface, such as the desktop app, has a view of its own.
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.surface !== 'terminal') return next(e)
    if (e.props.view.agentId !== viewAgent) {
      viewAgent = e.props.view.agentId
      terminal?.changed()
      await askForTerminal($, viewAgent, isWorthAskingLate)
    }
    const offer = await read($, viewOffer)
    const isTerminalOpen = await read($, terminalOpen)
    const seat = await read($, paneSeat)
    if (e.props.hasSurvey) return next(e)
    const { Box, Button } = $.ui.resolve(e)
    // No hook on keys hears Ctrl+X Tab. It focuses the first button above the prompt, this hidden one,
    // which ui.focus hears. It would keep the chord from an in-app pane: none is drawn with one open.
    const reachTarget = (isTerminalOpen || seat === 'closed') && (
      <Box display="none">
        <Button key={REACH_PANE} plain label="Bash pane" onPress={() => focusOrOpenPane($, context)} />
      </Box>
    )
    if (offer !== null && offer.agentId !== e.props.view.agentId) {
      return (
        <Box>
          {reachTarget}
          <Button
            key="view-offer"
            plain
            hotkey="1"
            label={offer.label}
            onPress={async () => {
              await switchView($, offer.agentId)
              await update($, viewOffer, () => null)
            }}
          />
        </Box>
      )
    }
    return reachTarget || next(e)
  }).catch(($, e, next) => next(e))

  on('ui.focus', { component: 'AbovePrompt', element: REACH_PANE }, async ($, e, next) =>
    (await focusOrOpenPane($, context)).isDone ? {} : next(e),
  ).catch(($, e, next) => next(e))

  on('ui.close', { id: PANE }, async ($, e, next) => {
    const closed = await next(e)
    await refreshPaneSeat($).catch(() => undefined)
    return closed
  }).catch(($, e, next) => next(e))

  if (paneMode === 'terminal') {
    // Every change to the calls or their agents' labels ends in `saved`, what a resume brings back included.
    on('state.set', { plugin: 'shell-lens', key: 'saved' }, async ($, e, next) => {
      const set = await next(e)
      terminal?.changed()
      return set
    }).catch(($, e, next) => next(e))

    // /clear raises no session.start, and goes on without `saved`.
    on('session.end', async ($, e, next) => {
      const ended = await next(e)
      terminal?.changed()
      return ended
    }).catch(($, e, next) => next(e))
  }

  on('ui.render', { component: 'SessionMode' }, async ($, e, next) => {
    if (e.surface !== 'terminal' || (await read($, paneSeat)) === 'front') return next(e)
    const running = (await sessionCalls($)).filter(c => c.status === 'running').length
    const { Box, Button } = $.ui.resolve(e)
    return (
      <Box flexDirection="row" gap={1}>
        {await next(e)}
        <Button
          key={OPEN_PANE}
          plain
          dimColor
          label={running === 0 ? PANE_BUTTON : `◐ ${running} running · Bash pane`}
          onPress={() => openPane($, context, 'press')}
        />
      </Box>
    )
  }).catch(($, e, next) => next(e))

  on('ui.render', { component: 'ToolUse' }, async ($, e, next) => {
    if (e.props.tool !== 'Bash') return next(e)
    // Inline cards start folded, so the transcript does not scroll past whole cards while Claude
    // works. A call gone from the list keeps the row.
    if (transcriptMode === 'inline') {
      const { calls: all, labels } = await allCalls($)
      const call = all.find(c => c.id === e.props.tool_use_id)
      if (call !== undefined) {
        if (call.status === 'running') await read($, tick)
        const opened = await read($, inlineOpened)
        const summary = await read($, memberOf(summaries, e))
        const els = $.ui.resolve(e)
        const now = await $.clock.now()
        const fullIds = await read($, full)
        const askingIds = await read($, asking)
        const isOpen = (c: BashCall) => opened.includes(c.id)
        return card(call, {
          els,
          layout: { width: Math.max(40, (e.viewport?.columns ?? 100) - 2), isFullWindow: false, outputLines, isTerminal: e.surface === 'terminal' },
          facts: { analysis, cwd, now, labels, viewAgent: null, askingIds, summaryOf: () => summary },
          person: { isOpen, fullIds, keys: () => ({}) },
          actions: actionsFor($, e.surface, id => update($, inlineOpened, flip(id)), isOpen, isWorthAsking),
        })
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

  // A folded run hides its Bash rows: compact adds their flags and newest summary under the count line,
  // unfold opens the run. A run of safe, plain commands stays as the transcript draws it.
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
      // Read for every call, so any summary arriving redraws the group.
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
    // Read inside the hook, it is a subagent's own folder; on the main conversation, wherever an
    // earlier cd that stayed inside the project left the shell.
    const ranInDir = await $.session.cwd().catch(() => cwd)
    const call: BashCall = {
      id,
      agentId,
      description: e.description ?? '',
      command: e.command,
      cwd: ranInDir,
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
      // The label is best-effort: a failed lookup must not keep the call out of the list. The call
      // is then drawn as a subagent's, unnamed, and the agent's next command looks it up again.
      if (agentId) await nameAgent($, agentId).catch(() => undefined)
      await add($, call)
      await refreshPaneSeat($).catch(() => undefined)
      // compact and unfold show Haiku's summary under the row, read without opening anything, and
      // the pane's newest card is open: both ask now. Inline with the pane hidden, the summary and
      // the lines are read in an open card only, and the card asks when it is first opened.
      if (transcriptMode !== 'inline' || (await read($, paneSeat)) === 'front') explainCall($, call, isWorthAsking(call))
    } catch {
      // The pane is a view: whatever fails here, the command still runs.
    }

    const ran = await next(e)

    try {
      const endedAt = await $.clock.now()
      const path = persistedPath(ran)
      const persistedText = path === null ? null : await $.fs.read(path).catch(() => null)
      const fields = outcome(ran, persistedText)
      await finish($, call, { ...fields, endedAt, stdout: tail(fields.stdout), stderr: tail(fields.stderr) })
    } catch {
      // Same: never let the view change what the model gets.
    }
    return ran
  }).catch(($, e, next) => next(e))

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    // A pane waiting for room raises nothing but this drawing once the terminal widens. A drawing
    // writes nothing: the write comes after it.
    if ((await read($, paneSeat)) !== 'front') $.clock.after(0, () => void refreshPaneSeat($).catch(() => undefined))
    const { Box, Text, Button, Code, Link, Progress } = $.ui.resolve(e)
    const { calls: all, labels } = await allCalls($)
    const flipped = await read($, toggled)
    const fullIds = await read($, full)
    const askingIds = await read($, asking)
    await read($, tick)
    const now = await $.clock.now()
    const width = Math.max(20, e.props.bodyColumns)
    const isFullWindow = e.props.placement === 'full'
    const viewAgent = e.props.view.agentId
    const list = shownCalls(all, viewAgent)
    const isOpen = isOpenIn(list, flipped)

    // Asked while the pane is in front. A minimized pane draws no card.
    if (transcriptMode === 'inline' && e.props.placement !== 'widget') {
      const unasked = await unaskedOpen($, list, isOpen, isWorthAsking)
      const isInFront = unasked.length > 0 && (await $.ui.panes().catch(() => [])).some(p => p.id === PANE && p.isShown)
      if (isInFront) for (const call of unasked) explainCall($, call, true)
    }

    // The desktop app's minimized pane: what reads at a glance, where clicks may not reach.
    if (e.props.placement === 'widget') {
      const last = list[0]
      const running = list.filter(c => c.status === 'running').length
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
                <Text wrap="truncate-end">{titleOf(last, cwd)}</Text>
              </Box>
            </Box>
          )}
        </Box>
      )
    }
    return pane({
      els: { Box, Text, Button, Code, Link, Progress },
      layout: { width, isFullWindow, outputLines, isTerminal: e.surface === 'terminal' },
      facts: { analysis, cwd, now, labels, viewAgent, askingIds },
      person: { isOpen, fullIds },
      actions: {
        // A card opened here asks Haiku, the first time, when the tool.call hook did not (the pane
        // hidden in the inline mode).
        ...actionsFor($, e.surface, id => update($, toggled, flip(id)), isOpen, isWorthAsking),
        back: () => switchView($, undefined),
      },
      calls: list,
      hint: e.surface === 'terminal' ? `Ctrl+X Tab: its keys · ${EMPTY_HINT}` : EMPTY_HINT,
    })
  })
}
