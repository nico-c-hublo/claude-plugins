import { expect, mock, test, type TestBody } from 'claude-code/testing'
import type { On } from 'claude-code'

import type { ViewerAction, ViewerState } from '../types'

// The terminal pane in Rex, against a fake rex, a node on the PATH and a bridge that keeps what the
// mod sends it.

const BLOCK = 'block:01a2-claude'
const SPLIT = 'block:01a2-viewer'
const NODE = '/usr/bin/node'
const VIEWER = '/plugins/shell-lens/viewer/viewer.js'
const DATA = '/data/shell-lens'
const SOCKET = '/tmp/shell-lens-a1b2c3/bridge.sock'
const TERMINAL = { options: { pane: 'terminal' } }
const TYPED = { origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 80 } } as const

const SPLIT_MADE = JSON.stringify({ block_ids: [SPLIT], anchor_id: BLOCK })

const ok = (stdout = '') => ({ value: { exitCode: 0, stdout, stderr: '', isStdoutTruncated: false, isStderrTruncated: false } })
const fail = (stderr = '') => ({ value: { exitCode: 1, stdout: '', stderr, isStdoutTruncated: false, isStderrTruncated: false } })

type World = {
  runs: string[][]
  opened: string[][]
  sent: string[]
  closed: number
  asked: number
  cwds: (string | undefined)[]
  // The bridge ends: its viewer left, or it failed.
  endBridge: () => void
  // A key of the person in the viewer, as the bridge says it.
  press: (action: ViewerAction) => void
  copied: string[]
  viewed: unknown[]
  appPanes: string[]
  toasts: string[]
  // Rex holds a pane the person closed, still running, while the close can be undone.
  isHeld: boolean
  // What a lookup of the pane answers instead, when set.
  lookup: (() => unknown) | null
  arePanesFailing: boolean
  states: () => ViewerState[]
}

type Setting = {
  env?: Record<string, string>
  split?: () => ReturnType<typeof ok> | Promise<ReturnType<typeof ok>>
  bridge?: 'ends' | 'silent' | 'no viewer'
  send?: (text: string) => void
  output?: { stdout: string; stderr: string }
  // Holds each command until it resolves.
  running?: Promise<void>
  copy?: { isCopied: true } | { isCopied: false; reason: string }
}

const setUp = (
  on: On,
  { env = { HOME: '/home/u', REX_BLOCK: BLOCK }, split = () => ok(SPLIT_MADE), bridge, send, output = { stdout: 'built\n', stderr: '' }, running, copy = { isCopied: true } }: Setting = {},
) => {
  const clock = mock.clock(on, { now: 1_000 })
  mock.env(on, env)
  // What the open bridge still has to say, and who waits for it.
  let says: unknown[] = []
  let wake: () => void = () => undefined
  const say = (piece: unknown) => {
    says.push(piece)
    wake()
  }
  const exit = { exit: { code: 0, signal: null } }
  const world: World = {
    runs: [],
    opened: [],
    sent: [],
    closed: 0,
    asked: 0,
    cwds: [],
    endBridge: () => say(exit),
    press: action => say({ stream: 'stdout', text: `action ${JSON.stringify(action)}\n` }),
    copied: [],
    viewed: [],
    appPanes: [],
    toasts: [],
    isHeld: false,
    lookup: null,
    arePanesFailing: false,
    states: () => world.sent.map(text => JSON.parse(text) as ViewerState),
  }
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('command.register', () => ({ value: { command: 'shell-lens' } }))
  on('ui.open', (_, e) => (world.appPanes.push(e.id), { value: { isPlaced: true } }))
  on('ui.close', () => ({ value: undefined }))
  on('ui.panes', () => {
    if (world.arePanesFailing) throw new Error('no panes')
    return { value: [] }
  })
  on('ui.toast', (_, e) => (world.toasts.push(String((e as { text?: unknown }).text ?? e)), { value: undefined }))
  on('ui.copy', (_, e) => (world.copied.push(e.text), { value: copy as never }))
  on('ui.view', (_, e) => (world.viewed.push({ ...e }), { value: {} }) as never)
  on('model.complete', () => (world.asked++, { value: { isAnswered: false, reason: 'aborted' } as never }))
  on('process.hookEnv', () => ({ value: { CLAUDE_PLUGIN_ROOT: '/plugins/shell-lens', CLAUDE_PLUGIN_DATA: DATA, CLAUDE_PID: '4242' } }))
  on('process.run', async (_, e) => {
    const argv = [...e.argv]
    if (argv[0] === NODE) world.cwds.push(e.init?.cwd)
    world.runs.push(argv)
    const [cmd, ...args] = argv
    if (cmd === 'sh') return ok(`${NODE}\n`)
    if (cmd === NODE && args[0] === '--version') return ok('v22.12.0\n')
    if (cmd === 'rex' && args[0] === 'split') {
      const made = await split()
      if (made.value.exitCode === 0 && bridge !== 'no viewer') say({ stream: 'stdout', text: 'connected\n' })
      return made
    }
    if (cmd === 'rex' && args[1] === 'inspect' && world.lookup !== null) return world.lookup() as never
    if (cmd === 'rex' && args[1] === 'inspect' && world.isHeld) return { value: { ...fail().value, exitCode: 3 } }
    if (cmd === 'rex') return ok()
    throw new Error(`not found: ${cmd}`)
  })
  on('process.open', (_, e) => {
    world.opened.push([...e.argv])
    world.cwds.push(e.cwd)
    // In two pieces: a line may span them.
    says = bridge === 'ends' ? [exit] : bridge === 'silent' ? [] : [{ stream: 'stdout', text: 'ready ' }, { stream: 'stdout', text: `${SOCKET}\n` }]
    return { value: { pid: 77 } }
  })
  on('process.read', async () => {
    while (says.length === 0) await new Promise<void>(done => (wake = done))
    return { value: says.shift() } as never
  })
  on('process.send', (_, e) => {
    send?.(e.text)
    world.sent.push(e.text.trimEnd())
    return { value: undefined }
  })
  on('process.close', () => {
    world.closed++
    say(exit)
    return { value: undefined }
  })
  on('tool.call', async () => {
    await running
    return { result: { ...output, interrupted: false } } as never
  })
  return { clock, world }
}

const rexRuns = (world: World) => world.runs.filter(r => r[0] === 'rex')
const start = async ($: Parameters<TestBody>[0], clock: { settle: () => Promise<void> }) => {
  await $.session.start({ cwd: '/work/app', surface: 'terminal', isInteractive: true })
  await clock.settle()
}

test('pane: terminal opens the terminal pane right of Claude Code, focus kept, and not the in-app pane', TERMINAL, async ($, on) => {
  const { clock, world } = setUp(on)
  await start($, clock)

  expect(world.opened).toEqual([[NODE, VIEWER, '--bridge']])
  expect(rexRuns(world)).toEqual([
    ['rex', 'split', '-b', BLOCK, '--split=right', '--ratio', '35', '--focus=false', '--cwd', DATA, '--label', 'shell-lens', '--shell=none', '--json', '--', NODE, VIEWER, SOCKET],
  ])
  expect(world.appPanes).toEqual([])
  expect(world.states()).toHaveLength(1)
  expect(world.states()[0]).toMatchObject({ cwd: '/work/app', calls: [], agents: {}, view: {}, outputLines: 15 })
})

test('each command reaches the terminal pane as it starts and when it ends, sends at most every 100 ms', TERMINAL, async ($, on) => {
  const { clock, world } = setUp(on)
  await start($, clock)

  await $.tool.call({ tool: 'Bash', command: 'make', description: 'Build the app' })
  expect(world.states()).toHaveLength(1)
  await clock.advance(100)
  const last = world.states().at(-1)!
  expect(world.states()).toHaveLength(2)
  expect(last.calls).toHaveLength(1)
  expect(last.calls[0]).toMatchObject({ command: 'make', description: 'Build the app', status: 'ok', stdout: 'built\n' })
})

test("the terminal pane follows the transcript in view: a subagent's shows its commands alone", TERMINAL, async ($, on) => {
  const { clock, world } = setUp(on)
  on('agent.list', () => ({ value: [{ id: 'ag1', type: 'Explore', description: 'Find the parser', status: 'running' }] as never }))
  await start($, clock)
  await $.tool.call({ tool: 'Bash', command: 'make', description: 'Build the app' })
  await $.tool.call({ tool: 'Bash', command: 'rg parse', description: 'Find the parser', agentId: 'ag1' })

  const band = (agentId?: string) =>
    $.ui.mount({
      plugin: 'shell-lens',
      surface: 'terminal',
      component: 'AbovePrompt',
      props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 10, bodyColumns: 80, scroll: { offset: 0, bodyRows: 10 }, view: agentId === undefined ? {} : { agentId } },
    })
  await (await band('ag1')).unmount()
  await clock.advance(100)
  expect(world.states().at(-1)).toMatchObject({ view: { agentId: 'ag1' }, agents: { ag1: 'Explore: Find the parser' } })
  expect(world.states().at(-1)!.calls.map(c => c.command)).toEqual(['rg parse'])

  await (await band()).unmount()
  await clock.advance(100)
  expect(world.states().at(-1)!.view).toEqual({})
  expect(world.states().at(-1)!.calls.map(c => c.command)).toEqual(['rg parse', 'make'])
})

test('a failed split closes the bridge and opens the in-app pane, saying why', TERMINAL, async ($, on) => {
  const { clock, world } = setUp(on, { split: () => fail('no such block') })
  await start($, clock)

  expect(world.closed).toBe(1)
  expect(world.appPanes).toEqual(['shell-lens'])
  expect(world.toasts.join('\n')).toMatch(/No terminal pane: Rex did not open a pane/)
})

test('outside a multiplexer, the in-app pane opens', TERMINAL, async ($, on) => {
  const { clock, world } = setUp(on, { env: { HOME: '/home/u' } })
  await start($, clock)

  expect(world.opened).toEqual([])
  expect(world.appPanes).toEqual(['shell-lens'])
  expect(world.toasts.join('\n')).toMatch(/no multiplexer found/)
})

test('/shell-lens close closes the bridge and the pane; /shell-lens opens it again', TERMINAL, async ($, on) => {
  const { clock, world } = setUp(on)
  await start($, clock)

  const closed = await $.command.run({ command: 'shell-lens', args: 'close', ...TYPED })
  expect(closed.text).toMatch(/Bash pane closed/)
  expect(world.closed).toBe(1)
  expect(rexRuns(world)).toContainEqual(['rex', 'block', 'close', SPLIT])

  const opened = await $.command.run({ command: 'shell-lens', args: '', ...TYPED })
  expect(opened.text).toMatch(/terminal pane beside this one/)
  expect(world.opened).toHaveLength(2)
  expect(world.appPanes).toEqual([])
})

test('pane: app, the default, runs nothing', async ($, on) => {
  const { clock, world } = setUp(on)
  await start($, clock)

  expect(world.runs).toEqual([])
  expect(world.opened).toEqual([])
  expect(world.appPanes).toEqual(['shell-lens'])
})

const typed = async ($: Parameters<TestBody>[0], args: string) => (await $.command.run({ command: 'shell-lens', args, ...TYPED })).text
const splits = (world: World) => rexRuns(world).filter(r => r[1] === 'split')

test("nothing runs in the session's folder, where a bunfig.toml could add scripts", TERMINAL, async ($, on) => {
  const { clock, world } = setUp(on)
  await start($, clock)

  expect(world.cwds.length).toBeGreaterThan(1)
  expect(new Set(world.cwds)).toEqual(new Set([DATA]))
})

test('a headless run opens no pane at all', TERMINAL, async ($, on) => {
  const { clock, world } = setUp(on)
  await $.session.start({ cwd: '/work/app', surface: null, isInteractive: false })
  await clock.settle()

  expect(world.runs).toEqual([])
  expect(world.opened).toEqual([])
  expect(world.appPanes).toEqual([])
})

for (const [bridge, waitMs, reason] of [
  ['ends', 0, 'its bridge did not start'],
  ['silent', 5_000, 'its bridge did not start'],
  ['no viewer', 10_000, 'the viewer did not start in Rex'],
] as const)
  test(`a bridge that ${bridge === 'no viewer' ? 'gets no viewer' : bridge === 'ends' ? 'ends at once' : 'says nothing'} opens the in-app pane, saying why`, TERMINAL, async ($, on) => {
    const { clock, world } = setUp(on, { bridge })
    await start($, clock)
    await clock.advance(waitMs)

    expect(splits(world)).toHaveLength(bridge === 'no viewer' ? 1 : 0)
    expect(world.closed).toBe(1)
    expect(world.appPanes).toEqual(['shell-lens'])
    expect(world.toasts.join('\n')).toContain(`No terminal pane: ${reason}`)
  })

test('a first send that fails closes the bridge', TERMINAL, async ($, on) => {
  const { clock, world } = setUp(on, {
    send: () => {
      throw new Error('refused')
    },
  })
  await start($, clock)

  expect(world.closed).toBe(1)
  expect(splits(world)).toEqual([])
  expect(world.appPanes).toEqual(['shell-lens'])
})

test('a send that fails later keeps the pane: the next change sends the whole state', TERMINAL, async ($, on) => {
  let isRefusing = false
  const { clock, world } = setUp(on, {
    send: () => {
      if (isRefusing) throw new Error('refused')
    },
  })
  await start($, clock)
  isRefusing = true
  await $.tool.call({ tool: 'Bash', command: 'make', description: 'Build the app' })
  await clock.advance(100)
  isRefusing = false
  await $.tool.call({ tool: 'Bash', command: 'ls', description: 'List files' })
  await clock.advance(100)

  expect(world.states().at(-1)!.calls.map(c => c.command)).toEqual(['ls', 'make'])
})

test('a pane closed by hand is noticed: /shell-lens opens it again', TERMINAL, async ($, on) => {
  const { clock, world } = setUp(on)
  await start($, clock)
  expect(await typed($, '')).toMatch(/Keyboard moved to the Bash pane/)

  world.endBridge()
  await clock.settle()
  expect(await typed($, '')).toMatch(/opened in a terminal pane/)
  expect(splits(world)).toHaveLength(2)
})

test('close typed while the pane opens closes it once open', TERMINAL, async ($, on) => {
  let made: () => void = () => undefined
  const { clock, world } = setUp(on, { split: () => new Promise(done => (made = () => done(ok(SPLIT_MADE)))) })
  await start($, clock)
  const closing = typed($, 'close')
  await clock.settle()
  made()

  expect(await closing).toMatch(/Bash pane closed/)
  expect(world.closed).toBe(1)
  expect(rexRuns(world).at(-1)).toEqual(['rex', 'block', 'close', SPLIT])
})

test('a command that ends while the pane opens shows ended in it', TERMINAL, async ($, on) => {
  let made: () => void = () => undefined
  const { clock, world } = setUp(on, { split: () => new Promise(done => (made = () => done(ok(SPLIT_MADE)))) })
  await start($, clock)
  await $.tool.call({ tool: 'Bash', command: 'make', description: 'Build the app' })
  made()
  await clock.settle()
  await clock.advance(100)

  expect(world.states().at(-1)!.calls[0]).toMatchObject({ command: 'make', status: 'ok' })
})

test('with every output in 3-byte characters, a send stays under the 4 MiB the engine takes, the newest calls kept', TERMINAL, async ($, on) => {
  const { clock, world } = setUp(on, { output: { stdout: '─'.repeat(20_000), stderr: '─'.repeat(20_000) } })
  await start($, clock)
  for (let n = 0; n < 40; n++) await $.tool.call({ tool: 'Bash', command: `echo ${n} ${'x'.repeat(10_000)}`, description: `Call ${n}` })
  await clock.advance(100)

  const text = world.sent.at(-1)!
  expect(new TextEncoder().encode(text).length).toBeLessThan(4 * 1024 * 1024)
  const { calls } = JSON.parse(text) as ViewerState
  expect(calls[0]!.description).toBe('Call 39')
  expect(calls.length).toBeGreaterThan(20)
})

test("another surface's view leaves the terminal pane as it is", TERMINAL, async ($, on) => {
  const { clock, world } = setUp(on)
  await start($, clock)
  const band = await $.ui.mount({
    plugin: 'shell-lens',
    surface: 'desktop',
    component: 'AbovePrompt',
    props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 10, bodyColumns: 80, scroll: { offset: 0, bodyRows: 10 }, view: { agentId: 'ag1' } },
  })
  await band.unmount()
  await $.tool.call({ tool: 'Bash', command: 'make', description: 'Build the app' })
  await clock.advance(100)

  expect(world.states().at(-1)!.view).toEqual({})
})

test('inline, opening the terminal pane asks Haiku about the card it shows open', { options: { pane: 'terminal', transcript: 'inline', openAtStart: false } }, async ($, on) => {
  const { clock, world } = setUp(on)
  await start($, clock)
  await $.tool.call({ tool: 'Bash', command: 'cd a && make && make test && make install', description: 'Build and install' })
  await clock.settle()
  const askedBefore = world.asked

  await typed($, '')
  await clock.settle()
  expect([askedBefore, world.asked]).toEqual([0, 1])
})

test('why the terminal pane did not open is said once a session, not again at a reload', TERMINAL, async ($, on) => {
  const { clock, world } = setUp(on, { env: { HOME: '/home/u' } })
  await start($, clock)
  // A reload raises session.start again, the state kept.
  await start($, clock)

  expect(world.toasts).toHaveLength(1)
  expect(world.appPanes).toEqual(['shell-lens', 'shell-lens'])
})

const footer = ($: Parameters<TestBody>[0]) =>
  $.ui.mount({ plugin: 'shell-lens', surface: 'terminal', component: 'SessionMode', requestId: 'session-mode', props: { modes: [] } })

test('once the terminal pane is closed by hand, the footer has a button that opens another', TERMINAL, async ($, on) => {
  const { clock, world } = setUp(on)
  on('ui.render', { component: 'SessionMode' }, () => ({ type: 'Box', props: {}, children: [] }) as never)
  await start($, clock)
  const open = await footer($)
  expect(await open.find({ type: 'Button', key: 'open-pane' })).toBeUndefined()
  await open.unmount()

  world.endBridge()
  await clock.settle()
  const closed = await footer($)
  expect(await closed.find({ type: 'Button', key: 'open-pane' })).toMatchObject({ props: { label: '▸ Bash pane' } })
  await closed.press({ key: 'open-pane' })
  await closed.unmount()
  expect(splits(world)).toHaveLength(2)
  expect(world.appPanes).toEqual([])
})

test('the button opens the in-app pane, saying why, when the terminal pane does not open', { options: { pane: 'terminal', openAtStart: false } }, async ($, on) => {
  const { clock, world } = setUp(on, { split: () => fail('no such block') })
  on('ui.render', { component: 'SessionMode' }, () => ({ type: 'Box', props: {}, children: [] }) as never)
  await start($, clock)
  const closed = await footer($)
  await closed.press({ key: 'open-pane' })
  await closed.unmount()

  expect(world.appPanes).toEqual(['shell-lens'])
  expect(world.toasts.join('\n')).toMatch(/No terminal pane: Rex did not open a pane/)
})

const buttonIn = async ($: Parameters<TestBody>[0]) => {
  const drawn = await footer($)
  const button = await drawn.find({ type: 'Button', key: 'open-pane' })
  await drawn.unmount()
  return button
}

const HELD_OPENERS = {
  'the footer button': async ($: Parameters<TestBody>[0]) => {
    const drawn = await footer($)
    await drawn.press({ key: 'open-pane' })
    await drawn.unmount()
  },
  '/shell-lens': ($: Parameters<TestBody>[0]) => typed($, ''),
  'Ctrl+X Tab': async ($: Parameters<TestBody>[0]) => {
    const above = await band($)
    await $.ui.focus(CHORD)
    await above.unmount()
  },
}

for (const [opener, open] of Object.entries(HELD_OPENERS))
  test(`a pane held for an undo counts as closed: the footer has its button, and ${opener} opens another`, TERMINAL, async ($, on) => {
    const { clock, world } = setUp(on)
    on('ui.render', { component: 'SessionMode' }, () => ({ type: 'Box', props: {}, children: [] }) as never)
    await start($, clock)
    expect(await buttonIn($)).toBeUndefined()

    world.isHeld = true
    await clock.advance(1_000)
    expect(await buttonIn($)).toBeTruthy()

    await open($)
    await clock.settle()
    expect(splits(world)).toHaveLength(2)
    expect(world.closed).toBe(1)
  })

test('a close that is undone brings the same pane back', TERMINAL, async ($, on) => {
  const { clock, world } = setUp(on)
  on('ui.render', { component: 'SessionMode' }, () => ({ type: 'Box', props: {}, children: [] }) as never)
  await start($, clock)
  world.isHeld = true
  await clock.advance(1_000)
  world.isHeld = false
  await clock.advance(1_000)

  expect(await buttonIn($)).toBeUndefined()
  expect(await typed($, '')).toMatch(/Keyboard moved to the Bash pane/)
  expect(splits(world)).toHaveLength(1)
  expect(world.closed).toBe(0)
})

const emptyFooter = (on: On) => on('ui.render', { component: 'SessionMode' }, () => ({ type: 'Box', props: {}, children: [] }) as never)
const lookups = (world: World) => rexRuns(world).filter(r => r[2] === 'inspect')
const unreachable = () => ({ value: { ...fail().value, exitCode: 4 } })

test('a lookup that fails says nothing: the button stays away, or stays', TERMINAL, async ($, on) => {
  const { clock, world } = setUp(on)
  emptyFooter(on)
  await start($, clock)
  world.lookup = unreachable
  await clock.advance(1_000)
  expect(await buttonIn($)).toBeUndefined()

  world.lookup = null
  world.isHeld = true
  await clock.advance(1_000)
  world.lookup = unreachable
  await clock.advance(1_000)
  expect(await buttonIn($)).toBeTruthy()
})

test('with openAtStart off, a reload while a close can be undone opens nothing', { options: { pane: 'terminal', openAtStart: false } }, async ($, on) => {
  const { clock, world } = setUp(on)
  await start($, clock)
  await typed($, '')
  world.isHeld = true
  await clock.advance(1_000)

  await start($, clock)
  expect(splits(world)).toHaveLength(1)
})

test('/shell-lens right after a close opens another pane, not waiting for the next lookup', TERMINAL, async ($, on) => {
  const { clock, world } = setUp(on)
  await start($, clock)
  world.isHeld = true

  expect(await typed($, '')).toMatch(/opened in a terminal pane/)
  expect(splits(world)).toHaveLength(2)
})

test('Ctrl+X Tab right after a close opens another pane, not waiting for the next lookup', TERMINAL, async ($, on) => {
  const { clock, world } = setUp(on)
  await start($, clock)
  world.isHeld = true

  await HELD_OPENERS['Ctrl+X Tab']($)
  await clock.settle()
  expect(splits(world)).toHaveLength(2)
})

test('inline, Haiku is asked about no card once the pane is closed by hand', { options: { pane: 'terminal', transcript: 'inline' } }, async ($, on) => {
  const { clock, world } = setUp(on)
  on('agent.list', () => ({ value: AGENTS as never }))
  await start($, clock)
  world.isHeld = true
  await clock.advance(1_000)
  await $.tool.call({ tool: 'Bash', command: 'cd a && make && make test && make install', description: 'Build and install', agentId: 'ag1' })

  await (await band($, 'ag1')).unmount()
  await clock.settle()
  expect(world.asked).toBe(0)
})

test('a footer refresh that failed is done again at the next lookup', TERMINAL, async ($, on) => {
  const { clock, world } = setUp(on)
  emptyFooter(on)
  await start($, clock)
  world.isHeld = true
  world.arePanesFailing = true
  await clock.advance(1_000)

  world.arePanesFailing = false
  await clock.advance(1_000)
  expect(await buttonIn($)).toBeTruthy()
})

test('one lookup at a time, however slow Rex is', TERMINAL, async ($, on) => {
  const { clock, world } = setUp(on)
  await start($, clock)
  let answer: () => void = () => undefined
  world.lookup = () => new Promise(done => (answer = () => done(ok())))

  for (let second = 0; second < 3; second++) await clock.advance(1_000)
  expect(lookups(world)).toHaveLength(1)
  answer()
})

test('a held pane is ended for a new one even when the footer cannot be refreshed', TERMINAL, async ($, on) => {
  const { clock, world } = setUp(on)
  await start($, clock)
  world.isHeld = true
  await clock.advance(1_000)
  world.arePanesFailing = true

  await typed($, '')
  await clock.settle()
  expect([world.closed, splits(world).length]).toEqual([1, 2])
})

// The engine puts the state back to its defaults as it swaps the conversation, for /clear as for
// /resume. The kit keeps it, so the swap forgets it here, and can only answer as one not made.
const clearing = (on: On) => {
  const forgotten = new Set<string>()
  on('session.load', () => {
    forgotten.add('paneSeat').add('terminalOpen')
    return { skip: 'the kit holds no conversation' }
  })
  on('state.get', async (_, e, next) => {
    const held = await next(e)
    return forgotten.has(e.key) ? { value: { version: held.value!.version, value: undefined } } : held
  })
  on('state.set', (_, e, next) => (forgotten.delete(e.key), next(e)))
  return async ($: Parameters<TestBody>[0]) => void (await $.session.load({}))
}

for (const [mode, options] of [
  ['terminal', TERMINAL.options],
  ['in-app', { openAtStart: false }],
] as const)
  test(`after /clear, the footer keeps its button for a closed ${mode} pane`, { options }, async ($, on) => {
    const { clock } = setUp(on)
    const clear = clearing(on)
    on('ui.render', { component: 'SessionMode' }, () => ({ type: 'Box', props: {}, children: [] }) as never)
    await start($, clock)
    await typed($, 'close')
    expect(await buttonIn($)).toBeTruthy()

    await clear($)
    expect(await buttonIn($)).toBeTruthy()
  })

test('after /clear, Ctrl+X Tab still reaches the open terminal pane', TERMINAL, async ($, on) => {
  const { clock } = setUp(on)
  const clear = clearing(on)
  await start($, clock)

  await clear($)
  const above = await band($)
  expect(await above.find({ type: 'Button', key: 'reach-pane' })).toBeTruthy()
  await above.unmount()
})

// Ctrl+X Tab, as the engine raises it.
const CHORD = { component: 'AbovePrompt', requestId: 'above-prompt', plugin: 'shell-lens', element: 'reach-pane', origin: { kind: 'person' } } as const
const AGENTS = [{ id: 'ag1', type: 'Explore', description: 'Find the parser', status: 'running' }]
const band = ($: Parameters<TestBody>[0], agentId?: string) =>
  $.ui.mount({
    plugin: 'shell-lens',
    surface: 'terminal',
    component: 'AbovePrompt',
    requestId: 'above-prompt',
    props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 10, bodyColumns: 80, scroll: { offset: 0, bodyRows: 10 }, view: agentId === undefined ? {} : { agentId } },
  })

test('folding a card in the viewer answers with a new state at once', TERMINAL, async ($, on) => {
  const { clock, world } = setUp(on)
  await start($, clock)
  await $.tool.call({ tool: 'Bash', command: 'make', description: 'Build the app' })
  await clock.advance(100)
  const { id } = world.states().at(-1)!.calls[0]!
  const before = world.sent.length

  world.press({ kind: 'toggle', id })
  await clock.settle()
  expect(world.sent.length).toBe(before + 1)
  expect(world.states().at(-1)!.flippedIds).toEqual([id])
  world.press({ kind: 'toggle', id })
  await clock.settle()
  expect(world.states().at(-1)!.flippedIds).toEqual([])
})

test('the full output crosses whole only once asked for', TERMINAL, async ($, on) => {
  const { clock, world } = setUp(on, { output: { stdout: 'x'.repeat(40_000), stderr: '' } })
  await start($, clock)
  await $.tool.call({ tool: 'Bash', command: 'make', description: 'Build the app' })
  await clock.advance(100)
  const call = () => world.states().at(-1)!.calls[0]!
  expect(call().stdout).toHaveLength(16_000)

  world.press({ kind: 'full', id: call().id })
  await clock.settle()
  expect(call().stdout).toHaveLength(40_000)
  expect(world.states().at(-1)!.fullIds).toEqual([call().id])
  world.press({ kind: 'full', id: call().id })
  await clock.settle()
  expect(call().stdout).toHaveLength(16_000)
})

for (const [copy, said] of [
  [{ isCopied: true }, 'Command copied'],
  [{ isCopied: false, reason: 'no clipboard' }, 'Not copied: no clipboard'],
] as const)
  test(`copying from the viewer says there: ${said}`, TERMINAL, async ($, on) => {
    const { clock, world } = setUp(on, { copy })
    await start($, clock)
    await $.tool.call({ tool: 'Bash', command: 'make', description: 'Build the app' })
    await clock.advance(100)
    const { id } = world.states().at(-1)!.calls[0]!

    for (const n of [1, 2]) {
      world.press({ kind: 'copy', id })
      await clock.settle()
      expect(world.states().at(-1)!.notice).toEqual({ id: n, text: said })
    }
    expect(world.copied).toEqual(['make', 'make'])
    expect(world.toasts).toEqual([])
  })

test('an action on a call that is gone, or a line that is none, changes nothing', TERMINAL, async ($, on) => {
  const { clock, world } = setUp(on)
  await start($, clock)
  world.press({ kind: 'copy', id: 'gone' })
  world.press('nonsense' as never)
  await clock.settle()

  expect(world.copied).toEqual([])
  expect(world.closed).toBe(0)
})

test('Esc in the viewer gives the keyboard back to the pane Claude Code runs in', TERMINAL, async ($, on) => {
  const { clock, world } = setUp(on)
  await start($, clock)
  world.press({ kind: 'leave' })
  await clock.settle()

  expect(rexRuns(world).at(-1)).toEqual(['rex', 'focus', BLOCK])
})

test("opening a subagent from the viewer moves to Claude Code, which switches on the person's own press there; so does going back", TERMINAL, async ($, on) => {
  const { clock, world } = setUp(on)
  on('agent.list', () => ({ value: AGENTS as never }))
  await start($, clock)
  await $.tool.call({ tool: 'Bash', command: 'rg parse', description: 'Find the parser', agentId: 'ag1' })

  world.press({ kind: 'agent', agentId: 'ag1' })
  await clock.settle()
  expect(rexRuns(world).at(-1)).toEqual(['rex', 'focus', BLOCK])
  expect(world.viewed).toEqual([])
  const offered = await band($)
  expect(await offered.find({ type: 'Button', key: 'view-offer' })).toMatchObject({ props: { label: "Open Explore's conversation", hotkey: '1' } })
  await offered.press({ key: 'view-offer' })
  expect(world.viewed).toEqual([{ agentId: 'ag1' }])
  await offered.unmount()

  world.press({ kind: 'back' })
  await clock.settle()
  const back = await band($, 'ag1')
  await back.press({ key: 'view-offer' })
  expect(world.viewed).toEqual([{ agentId: 'ag1' }, {}])
  await back.unmount()
})

test('an offer left alone goes away', TERMINAL, async ($, on) => {
  const { clock, world } = setUp(on)
  on('agent.list', () => ({ value: AGENTS as never }))
  await start($, clock)
  await $.tool.call({ tool: 'Bash', command: 'rg parse', description: 'Find the parser', agentId: 'ag1' })
  world.press({ kind: 'agent', agentId: 'ag1' })
  await clock.settle()
  await clock.advance(30_000)

  const after = await band($)
  expect(await after.find({ type: 'Button', key: 'view-offer' })).toBeUndefined()
  await after.unmount()
})

test('/shell-lens focuses the terminal pane once open; /shell-lens full zooms it, opening it first if need be', TERMINAL, async ($, on) => {
  const { clock, world } = setUp(on)
  await start($, clock)

  expect(await typed($, '')).toMatch(/Keyboard moved to the Bash pane/)
  expect(rexRuns(world).at(-1)).toEqual(['rex', 'focus', SPLIT])
  expect(await typed($, 'full')).toMatch(/over the whole window/)
  expect(rexRuns(world).at(-1)).toEqual(['rex', 'zoom', SPLIT, '--on'])
  expect(splits(world)).toHaveLength(1)

  await typed($, 'close')
  await typed($, 'full')
  expect(splits(world)).toHaveLength(2)
  expect(rexRuns(world).at(-1)).toEqual(['rex', 'zoom', SPLIT, '--on'])
  expect(world.appPanes).toEqual([])
})

test("/shell-lens help lists the viewer's keys", TERMINAL, async ($, on) => {
  const { clock } = setUp(on)
  await start($, clock)

  expect(await typed($, 'help')).toMatch(/PgUp PgDn[\s\S]*q +close the pane/)
  expect(await typed($, 'nope')).toMatch(/Unknown argument: nope[\s\S]*q +close the pane/)
})

test('the keyboard reaching the hidden button above the prompt, as Ctrl+X Tab takes it there, goes to the terminal pane, or opens it once closed', TERMINAL, async ($, on) => {
  const { clock, world } = setUp(on)
  await start($, clock)
  const above = await band($)
  expect(await above.find({ type: 'Button', key: 'reach-pane' })).toBeTruthy()
  await $.ui.focus(CHORD)
  expect(rexRuns(world).at(-1)).toEqual(['rex', 'focus', SPLIT])
  await above.unmount()

  await typed($, 'close')
  const closed = await band($)
  await $.ui.focus(CHORD)
  expect(splits(world)).toHaveLength(2)
  expect(rexRuns(world).at(-1)![1]).toBe('split')
  await closed.unmount()
})

test('with an offer above the prompt, Ctrl+X Tab still goes to the terminal pane: its hidden button comes first', TERMINAL, async ($, on) => {
  const { clock, world } = setUp(on)
  on('agent.list', () => ({ value: AGENTS as never }))
  await start($, clock)
  await $.tool.call({ tool: 'Bash', command: 'rg parse', description: 'Find the parser', agentId: 'ag1' })
  world.press({ kind: 'agent', agentId: 'ag1' })
  await clock.settle()

  const offered = await band($)
  const buttons = await offered.findAll({ type: 'Button' })
  expect(buttons.map(b => b.key)).toEqual(['reach-pane', 'view-offer'])
  await $.ui.focus(CHORD)
  expect(rexRuns(world).at(-1)).toEqual(['rex', 'focus', SPLIT])
  await offered.unmount()
})

const HERE = JSON.stringify({ session_id: 'session:01a2', block: { window_id: 'window:01a2' } })

test('a card asked large opens in a floating pane of Claude Code\'s window, its whole output sent', TERMINAL, async ($, on) => {
  const long = 'x'.repeat(20_000)
  const { clock, world } = setUp(on, { output: { stdout: long, stderr: '' } })
  world.lookup = () => ok(HERE)
  await start($, clock)
  await $.tool.call({ tool: 'Bash', command: 'make', description: 'Build the app' })
  await clock.advance(100)
  const [call] = world.states().at(-1)!.calls
  expect(world.states().at(-1)!.canExpand).toBe(true)
  expect(call!.stdout).toHaveLength(16_000)

  world.press({ kind: 'expand', id: call!.id })
  await clock.settle()
  const made = rexRuns(world).find(r => r[1] === 'api')!
  expect(made.slice(0, 6)).toEqual(['rex', 'api', 'call', '-s', 'session:01a2', 'session.new_layer'])
  expect(JSON.parse(made[6]!)).toMatchObject({
    window_id: 'window:01a2',
    focus: true,
    layout: { block: { options: { shell: 'none', cwd: DATA, command: [NODE, VIEWER, SOCKET, call!.id] } } },
  })
  expect(world.states().at(-1)!.calls[0]!.stdout).toHaveLength(20_000)
})

test('a large view Rex does not open is said in the pane', TERMINAL, async ($, on) => {
  const { clock, world } = setUp(on)
  await start($, clock)
  await $.tool.call({ tool: 'Bash', command: 'make', description: 'Build the app' })
  await clock.advance(100)

  world.press({ kind: 'expand', id: world.states().at(-1)!.calls[0]!.id })
  await clock.settle()
  expect(world.states().at(-1)!.notice?.text).toBe('The large view did not open.')
  expect(rexRuns(world).some(r => r[1] === 'api')).toBe(false)
})
