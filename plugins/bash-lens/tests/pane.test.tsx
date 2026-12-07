import { expect, mock, test } from 'claude-code/testing'
import type { On } from 'claude-code'

// The pane, against an engine that runs each Bash call by answering a canned result.

const PANE = {
  plugin: 'bash-lens',
  component: 'Pane',
  requestId: 'bash-lens',
  props: {
    title: 'Bash',
    isFocused: false,
    bodyColumns: 80,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 60 },
    view: {},
  },
} as const

// Haiku's reply, when a test gives one; otherwise the model never answers.
const setUp = (on: On, result: (command: string) => object, reply?: string) => {
  const clock = mock.clock(on, { now: 1_000 })
  const asked: string[] = []
  on('command.register', () => ({ value: { command: 'bash-lens' } }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('agent.list', () => ({ value: [{ id: 'ag1', type: 'Explore', description: 'Find the parser', status: 'running' }] as never }))
  on('model.complete', (_, e) => {
    asked.push((e as { prompt: string }).prompt)
    return { value: (reply === undefined ? { isAnswered: false, reason: 'aborted' } : { isAnswered: true, text: reply }) as never }
  })
  on('tool.call', (_, e) => result((e as { command: string }).command) as never)
  return { clock, asked }
}

test('a finished command shows its description, each line explained, and its output', async ($, on) => {
  setUp(on, () => ({ result: { stdout: 'a.ts\nb.ts\n', stderr: '', interrupted: false } }))
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await $.tool.call({ tool: 'Bash', command: 'git ls-files | grep ts', description: 'List tracked TypeScript files' })

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: /List tracked TypeScript files/ })).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /git ls-files: list tracked files/ })).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /^Steps$/ })).toBeFalsy()
  expect(await ui.find({ type: 'Text', text: /Output · 2 lines/ })).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /^b\.ts$/ })).toBeTruthy()
  await ui.unmount()
})

test('a failed command shows its exit code and output', async ($, on) => {
  setUp(on, () => ({ isError: true, result: undefined, text: 'Exit code 2\nno such file' }))
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await $.tool.call({ tool: 'Bash', command: 'cat nope', description: 'Print a missing file' })

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: /exit 2/ })).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /no such file/ })).toBeTruthy()
  await ui.unmount()
})

test('older commands fold to one line, and open on a press', async ($, on) => {
  setUp(on, command => ({ result: { stdout: `out of ${command}\n`, stderr: '', interrupted: false } }))
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await $.tool.call({ tool: 'Bash', command: 'echo one', description: 'First' })
  await $.tool.call({ tool: 'Bash', command: 'echo two', description: 'Second' })

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: /^out of echo two$/ })).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /^out of echo one$/ })).toBeFalsy()
  const heads = await ui.findAll({ type: 'Button', text: /First/ })
  await ui.press({ key: heads[0]!.key! })
  expect(await ui.find({ type: 'Text', text: /^out of echo one$/ })).toBeTruthy()
  await ui.unmount()
})

test("Claude's own command carries no agent tag, and a subagent's transcript in view shows only its commands", async ($, on) => {
  setUp(on, () => ({ result: { stdout: 'x\n', stderr: '', interrupted: false } }))
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await $.tool.call({ tool: 'Bash', command: 'ls', description: 'From main' })

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: /^\s*0\.0s$/ })).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /⑂/ })).toBeFalsy()
  await ui.unmount()

  const agentView = await $.ui.mount({ ...PANE, props: { ...PANE.props, view: { agentId: 'ag1' } }, surface: 'terminal' })
  expect(await agentView.find({ type: 'Text', text: /No shell commands from Explore: Find the parser|No shell commands from this agent/ })).toBeTruthy()
  await agentView.unmount()
})

test('a folded command is one row: destructive mark, failed exit, subagent type, no $ line', async ($, on) => {
  setUp(on, command =>
    command === 'cat nope' ? { isError: true, result: undefined, text: 'Exit code 2\nno such file' } : { result: { stdout: 'x\n', stderr: '', interrupted: false } },
  )
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await $.tool.call({ tool: 'Bash', command: 'rm -rf dist', description: 'Clean the build' })
  await $.tool.call({ tool: 'Bash', command: 'cat nope', description: 'Print a missing file' })
  await $.tool.call({ tool: 'Bash', command: 'ls src', description: 'List the sources', agentId: 'ag1' })
  await $.tool.call({ tool: 'Bash', command: 'echo done', description: 'Newest' })

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: /^▲ DELETE$/ })).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /^exit 2$/ })).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /^⑂ Explore$/ })).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /Find the parser/ })).toBeFalsy()
  expect(await ui.find({ type: 'Text', text: /^\s*\$ / })).toBeFalsy()
  await ui.unmount()
})

test("a subagent's open command names its task", async ($, on) => {
  setUp(on, () => ({ result: { stdout: 'x\n', stderr: '', interrupted: false } }))
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await $.tool.call({ tool: 'Bash', command: 'ls src', description: 'List the sources', agentId: 'ag1' })

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: /⑂ Explore: Find the parser/ })).toBeTruthy()
  await ui.unmount()
})

test('a wide pane shows each line of code beside what it does', async ($, on) => {
  setUp(on, () => ({ result: { stdout: '3\n', stderr: '', interrupted: false } }))
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await $.tool.call({ tool: 'Bash', command: 'grep -rn TODO src 2>/dev/null | wc -l', description: 'Count the TODOs' })

  const ui = await $.ui.mount({ ...PANE, props: { ...PANE.props, bodyColumns: 120 }, surface: 'terminal' })
  expect(await ui.find({ type: 'Code', text: /^\| wc -l$/ })).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /^search text for a pattern$/ })).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /^-r in folders, recursively · -n show line numbers · 2>\/dev\/null discard errors$/ })).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /its output is piped into/ })).toBeFalsy()
  await ui.unmount()
})

test('a command the lines cannot follow falls back to the steps apart', async ($, on) => {
  setUp(on, () => ({ result: { stdout: 'a\n', stderr: '', interrupted: false } }))
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await $.tool.call({ tool: 'Bash', command: '( cd x; ls )', description: 'List in a subshell' })

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: /run these in a subshell/ })).toBeTruthy()
  await ui.unmount()
})

const TODOS = 'cd src && grep -rn TODO . | wc -l'
const ok = () => ({ result: { stdout: '3\n', stderr: '', interrupted: false } })

test("Haiku's answer replaces the glossary's, line by line", async ($, on) => {
  const { clock, asked } = setUp(on, ok, '1: enter the folder\n2: list each TODO\nnoise')
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await $.tool.call({ tool: 'Bash', command: TODOS, description: 'Count the TODOs' })
  await clock.settle()

  expect(asked[0]).toMatch(/^1: cd src$/m)
  expect(asked[0]).toMatch(/^2: && grep -rn TODO \.$/m)
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: /enter the folder/ })).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /list each TODO/ })).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /^change folder$/ })).toBeFalsy()
  // Line 3 got no answer: the glossary keeps it, and the flags stay the glossary's.
  expect(await ui.find({ type: 'Text', text: /^count$/ })).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /-r in folders, recursively/ })).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /Explained by Haiku/ })).toBeFalsy()
  await ui.unmount()
})

test('an unnumbered answer leaves the glossary in place', async ($, on) => {
  const { clock } = setUp(on, ok, 'cd src — enter the folder')
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await $.tool.call({ tool: 'Bash', command: TODOS, description: 'Count the TODOs' })
  await clock.settle()

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: /enter the folder/ })).toBeFalsy()
  expect(await ui.find({ type: 'Text', text: /✦/ })).toBeFalsy()
  await ui.unmount()
})

test('where the lines cannot be annotated, Haiku answers apart, after each line', async ($, on) => {
  const { clock } = setUp(on, ok, '1: list x in a subshell, leaving the folder as is')
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await $.tool.call({ tool: 'Bash', command: '( cd x; ls ); ( cd y; ls ); echo done', description: 'List two folders' })
  await clock.settle()

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: /^Explained by Haiku$/ })).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /— list x in a subshell, leaving the folder as is$/ })).toBeTruthy()
  await ui.unmount()
})

test('with the explanation off, the model is not asked', { options: { explain: 'off' } }, async ($, on) => {
  const { clock, asked } = setUp(on, ok, '1: enter the folder')
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await $.tool.call({ tool: 'Bash', command: TODOS, description: 'Count the TODOs' })
  await clock.settle()

  expect(asked).toEqual([])
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: /^change folder$/ })).toBeTruthy()
  await ui.unmount()
})

test('a wide pane wraps a long line of code in its column rather than cutting it', async ($, on) => {
  setUp(on, () => ({ result: { stdout: 'x\n', stderr: '', interrupted: false } }))
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  const long = `cd /Users/someone/projects/${'a-long-folder-name/'.repeat(5)}plugins/bash-lens && ls`
  await $.tool.call({ tool: 'Bash', command: long, description: 'List the plugin' })

  const ui = await $.ui.mount({ ...PANE, props: { ...PANE.props, bodyColumns: 120 }, surface: 'terminal' })
  const code = await ui.find({ type: 'Code', text: /^cd \/Users\/someone\/projects\// })
  expect(code).toBeTruthy()
  expect(code!.props.wrap).not.toBe('truncate-end')
  // Broken after a slash, to fit its column (55% of the pane less the gap): never mid-word.
  const pieces = String(code!.props.source).split('\n')
  expect(pieces.length).toBeGreaterThan(1)
  for (const p of pieces.slice(0, -1)) expect(p).toMatch(/\/$/)
  expect(pieces.join('').replace(/ /g, '')).toBe(long.replace(' && ls', '').replace(/ /g, ''))
  expect(await ui.find({ type: 'Code', text: /^&& ls$/ })).toBeTruthy()
  await ui.unmount()
})
