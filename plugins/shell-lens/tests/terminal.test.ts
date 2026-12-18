import { expect, mock, test, type TestBody } from 'claude-code/testing'
import type { On } from 'claude-code'

import type { ViewerState } from '../types'

// The terminal pane in Rex, against a fake rex, a node on the PATH and a bridge that keeps what the
// mod sends it.

const BLOCK = 'block:01a2-claude'
const SPLIT = 'block:01a2-viewer'
const NODE = '/usr/bin/node'
const VIEWER = '/plugins/shell-lens/viewer/viewer.js'
const SOCKET = '/data/shell-lens/4242.sock'
const TERMINAL = { options: { pane: 'terminal' } }
const TYPED = { origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 80 } } as const

const ok = (stdout = '') => ({ value: { exitCode: 0, stdout, stderr: '', isStdoutTruncated: false, isStderrTruncated: false } })
const fail = (stderr = '') => ({ value: { exitCode: 1, stdout: '', stderr, isStdoutTruncated: false, isStderrTruncated: false } })

type World = {
  runs: string[][]
  opened: string[][]
  sent: string[]
  closed: number
  appPanes: string[]
  toasts: string[]
  states: () => ViewerState[]
}

type Setting = { env?: Record<string, string>; split?: () => ReturnType<typeof ok> }

const setUp = (
  on: On,
  { env = { HOME: '/home/u', REX_BLOCK: BLOCK }, split = () => ok(JSON.stringify({ block_ids: [SPLIT], anchor_id: BLOCK })) }: Setting = {},
) => {
  const clock = mock.clock(on, { now: 1_000 })
  mock.env(on, env)
  const world: World = {
    runs: [],
    opened: [],
    sent: [],
    closed: 0,
    appPanes: [],
    toasts: [],
    states: () => world.sent.map(text => JSON.parse(text) as ViewerState),
  }
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('command.register', () => ({ value: { command: 'shell-lens' } }))
  on('ui.open', (_, e) => (world.appPanes.push(e.id), { value: { isPlaced: true } }))
  on('ui.close', () => ({ value: undefined }))
  on('ui.panes', () => ({ value: [] }))
  on('ui.toast', (_, e) => (world.toasts.push(String((e as { text?: unknown }).text ?? e)), { value: undefined }))
  on('model.complete', () => ({ value: { isAnswered: false, reason: 'aborted' } as never }))
  on('process.hookEnv', () => ({ value: { CLAUDE_PLUGIN_ROOT: '/plugins/shell-lens', CLAUDE_PLUGIN_DATA: '/data/shell-lens', CLAUDE_PID: '4242' } }))
  on('process.run', (_, e) => {
    const argv = [...e.argv]
    world.runs.push(argv)
    const [cmd, ...args] = argv
    if (cmd === 'sh') return ok(`${NODE}\n`)
    if (cmd === NODE && args[0] === '--version') return ok('v22.12.0\n')
    if (cmd === 'rex' && args[0] === 'split') return split()
    if (cmd === 'rex') return ok()
    throw new Error(`not found: ${cmd}`)
  })
  on('process.open', (_, e) => (world.opened.push([...e.argv]), { value: { pid: 77 } }))
  on('process.send', (_, e) => (world.sent.push(e.text.trimEnd()), { value: undefined }))
  on('process.close', () => (world.closed++, { value: undefined }))
  on('tool.call', () => ({ result: { stdout: 'built\n', stderr: '', interrupted: false } }) as never)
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

  expect(world.opened).toEqual([[NODE, VIEWER, '--bridge', SOCKET]])
  expect(rexRuns(world)).toEqual([
    ['rex', 'split', '-b', BLOCK, '--split=right', '--ratio', '35', '--focus=false', '--label', 'shell-lens', '--shell=none', '--json', '--', NODE, VIEWER, SOCKET],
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
