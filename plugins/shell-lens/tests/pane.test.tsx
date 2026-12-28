import { expect, mock, test, type TestBody } from 'claude-code/testing'
import type { On, UiOpenResult } from 'claude-code'

// The pane, against an engine that runs each Bash call by answering a canned result.

const PANE = {
  plugin: 'shell-lens',
  component: 'Pane',
  requestId: 'shell-lens',
  props: {
    title: 'Bash',
    isFocused: false,
    bodyColumns: 80,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 60 },
    view: {},
  },
} as const

// The test runner's timer, which the plugin typings leave out.
declare const setTimeout: (run: () => void, ms: number) => unknown

// Haiku's reply, when a test gives one (a promise to hold it back); otherwise the model never answers.
const setUp = (
  on: On,
  result: (command: string) => object,
  reply?: string | (() => Promise<string>),
  open: () => UiOpenResult = () => ({ isPlaced: true }),
) => {
  const clock = mock.clock(on, { now: 1_000 })
  const asked: string[] = []
  const ids: string[] = []
  const placements: (string | undefined)[] = []
  // Set to make the subagents' lookup fail.
  const agentList = { fails: false }
  on('command.register', () => ({ value: { command: 'shell-lens' } }))
  on('ui.open', (_, e) => {
    placements.push((e as { placement?: string }).placement)
    return { value: open() }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('agent.list', () => {
    if (agentList.fails) throw new Error('agent list unavailable')
    return { value: [{ id: 'ag1', type: 'Explore', description: 'Find the parser', status: 'running' }] as never }
  })
  on('model.complete', async (_, e) => {
    asked.push((e as { prompt: string }).prompt)
    const text = typeof reply === 'function' ? await reply() : reply
    return { value: (text === undefined ? { isAnswered: false, reason: 'aborted' } : { isAnswered: true, text }) as never }
  })
  on('tool.call', (_, e) => {
    ids.push((e as { tool_use_id: string }).tool_use_id)
    return result((e as { command: string }).command) as never
  })
  return { clock, asked, ids, placements, agentList }
}

test('a finished command shows its description, each line explained, and its output', async ($, on) => {
  setUp(on, () => ({ result: { stdout: 'a.ts\nb.ts\n', stderr: '', interrupted: false } }))
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await $.tool.call({ tool: 'Bash', command: 'git ls-files | grep ts', description: 'List tracked TypeScript files' })

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: /List tracked TypeScript files/ })).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /^list tracked files$/ })).toBeTruthy()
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

test('a failure whose text gives no exit code says it is not known', async ($, on) => {
  setUp(on, () => ({ isError: true, result: undefined, text: 'The command failed in a new way' }))
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await $.tool.call({ tool: 'Bash', command: 'cat nope', description: 'Print a missing file' })

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: /^exit \?$/ })).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /failed in a new way/ })).toBeTruthy()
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

test('with no description, the title steps over a leading cd and names its folder only when it is another', async ($, on) => {
  setUp(on, () => ({ result: { stdout: '', stderr: '', interrupted: false } }))
  await $.session.start({ cwd: '/repo', surface: 'terminal', isInteractive: true })
  await $.tool.call({ tool: 'Bash', command: 'cd /repo\ngit status --short\necho ok' })
  await $.tool.call({ tool: 'Bash', command: 'cd /repo/apps/front && npm test' })

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: /^git status --short$/ })).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /^apps\/front \$ $/ })).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /^apps\/front \$ npm test$/ })).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /^cd \/repo$/ })).toBeFalsy()
  await ui.unmount()
})

test('each call keeps the folder it ran in: a later move of the shell changes no earlier row, and links follow it', async ($, on) => {
  setUp(on, command => ({ result: { stdout: command.endsWith('npm test') ? 'src/main.ts:3 failed\n' : '', stderr: '', interrupted: false } }))
  let shellDir = '/repo'
  on('session.cwd', () => ({ value: shellDir }) as never)
  await $.session.start({ cwd: '/repo', surface: 'terminal', isInteractive: true })
  await $.tool.call({ tool: 'Bash', command: 'cd /repo\nls' })
  shellDir = '/repo/apps'
  await $.tool.call({ tool: 'Bash', command: 'cd /repo/apps && npm test' })

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: /^ls$/ })).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /^npm test$/ })).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /\$ $/ })).toBeFalsy()
  const links = await ui.findAll({ type: 'Link' })
  expect(links.map(l => (l.props as { href: string }).href)).toEqual(['file:///repo/apps/src/main.ts'])
  await ui.unmount()
})

test('a call whose folder cannot be read is read against the session folder', async ($, on) => {
  setUp(on, () => ({ result: { stdout: '', stderr: '', interrupted: false } }))
  on('session.cwd', () => {
    throw new Error('no folder')
  })
  await $.session.start({ cwd: '/repo', surface: 'terminal', isInteractive: true })
  await $.tool.call({ tool: 'Bash', command: 'cd /repo/apps && npm test' })

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: /^apps \$ npm test$/ })).toBeTruthy()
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

test("a subagent's command still shows, with its result, when its agent can't be looked up", async ($, on) => {
  const { agentList } = setUp(on, () => ({ result: { stdout: 'found it\n', stderr: '', interrupted: false } }))
  agentList.fails = true
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await $.tool.call({ tool: 'Bash', command: 'ls src', description: 'List the sources', agentId: 'ag1' })

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: /List the sources/ })).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /^found it$/ })).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /^⑂ subagent$/ })).toBeTruthy()
  await ui.unmount()

  // No label was kept: the agent's next command, once the lookup works, names it.
  agentList.fails = false
  await $.tool.call({ tool: 'Bash', command: 'ls tests', description: 'List the tests', agentId: 'ag1' })
  const after = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await after.find({ type: 'Text', text: /⑂ Explore: Find the parser/ })).toBeTruthy()
  await after.unmount()
})

test("pressing a subagent's tag opens its conversation; the status and the title still fold the card", async ($, on) => {
  const { ids } = setUp(on, command => ({ result: { stdout: `out of ${command}\n`, stderr: '', interrupted: false } }))
  const viewed: (string | undefined)[] = []
  const toasts: string[] = []
  let deny: string | undefined
  on('ui.view', (_, e) => {
    viewed.push((e as { agentId?: string }).agentId)
    return { value: (deny ? { deny } : {}) as never }
  })
  on('ui.toast', (_, e) => {
    toasts.push((e as { text: string }).text)
    return { value: undefined as never }
  })
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await $.tool.call({ tool: 'Bash', command: 'ls src', description: 'List the sources', agentId: 'ag1' })
  await $.tool.call({ tool: 'Bash', command: 'echo done', description: 'Newest' })
  const [fromAgent, newest] = ids as [string, string]

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  // Claude's own command has no tag to press.
  expect(await ui.find({ key: `agent-${newest}` })).toBeFalsy()
  await ui.press({ key: `agent-${fromAgent}` })
  expect(viewed).toEqual(['ag1'])
  expect(toasts).toEqual([])
  // The press opened the conversation, not the card.
  expect(await ui.find({ type: 'Text', text: /^out of ls src$/ })).toBeFalsy()
  await ui.press({ key: `title-${fromAgent}` })
  expect(await ui.find({ type: 'Text', text: /^out of ls src$/ })).toBeTruthy()
  await ui.press({ key: `head-${fromAgent}` })
  expect(await ui.find({ type: 'Text', text: /^out of ls src$/ })).toBeFalsy()

  deny = 'no agent holds the id'
  await ui.press({ key: `agent-${fromAgent}` })
  expect(toasts).toEqual(['Not opened: no agent holds the id'])
  await ui.unmount()

  // In that agent's own view the tag is text again: it would open what is open. Back to main,
  // on b, returns to the main conversation.
  deny = undefined
  const agentView = await $.ui.mount({ ...PANE, props: { ...PANE.props, view: { agentId: 'ag1' } }, surface: 'terminal' })
  expect(await agentView.find({ type: 'Text', text: /^⑂ Explore$/ })).toBeTruthy()
  expect(await agentView.find({ key: `agent-${fromAgent}` })).toBeFalsy()
  expect((await agentView.find({ key: 'back' }))?.props).toMatchObject({ label: 'Back to main', hotkey: 'b' })
  await agentView.press({ key: 'back' })
  expect(viewed).toEqual(['ag1', 'ag1', undefined])
  await agentView.unmount()
})

test("each part of a subagent's row is labelled with its own text only, for surfaces that draw labels alone", async ($, on) => {
  const { ids } = setUp(on, () => ({ result: { stdout: 'x\n', stderr: '', interrupted: false } }))
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await $.tool.call({ tool: 'Bash', command: 'ls src', description: 'List the sources', agentId: 'ag1' })
  const [id] = ids as [string]

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  const label = async (key: string) => ((await ui.find({ key }))?.props as { label?: string }).label
  expect(await label(`head-${id}`)).toMatch(/^✓ \d/)
  expect(await label(`agent-${id}`)).toBe("Open Explore's conversation")
  expect(await label(`title-${id}`)).toBe('List the sources')
  // No back button in the main view.
  expect(await ui.find({ key: 'back' })).toBeFalsy()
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

test('a leading cd is said once, as the folder, and not as a step', async ($, on) => {
  setUp(on, () => ({ result: { stdout: 'x\n', stderr: '', interrupted: false } }))
  await $.session.start({ cwd: '/repo', surface: 'terminal', isInteractive: true })
  await $.tool.call({ tool: 'Bash', command: 'cd /repo/apps && ls', description: 'List the apps' })

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: /^in apps$/ })).toBeTruthy()
  expect(await ui.find({ type: 'Code', text: /^ls$/ })).toBeTruthy()
  expect(await ui.find({ type: 'Code', text: /cd / })).toBeFalsy()
  expect(await ui.find({ type: 'Text', text: /^change folder$/ })).toBeFalsy()
  await ui.unmount()
})

test('a cd into the folder the command started in says nothing', async ($, on) => {
  setUp(on, () => ({ result: { stdout: 'x\n', stderr: '', interrupted: false } }))
  await $.session.start({ cwd: '/repo', surface: 'terminal', isInteractive: true })
  await $.tool.call({ tool: 'Bash', command: 'cd /repo && ls', description: 'List the repo' })

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: /^in / })).toBeFalsy()
  expect(await ui.find({ type: 'Code', text: /cd / })).toBeFalsy()
  await ui.unmount()
})

test('pipelines are numbered, and each says what it waits for', async ($, on) => {
  setUp(on, () => ({ result: { stdout: 'x\n', stderr: '', interrupted: false } }))
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await $.tool.call({ tool: 'Bash', command: 'git fetch && git rebase origin/main; ls | head', description: 'Update the branch' })

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  for (const n of ['1', '2', '3']) expect(await ui.find({ type: 'Text', text: new RegExp(`^${n}$`) })).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /^4$/ })).toBeFalsy()
  expect(await ui.find({ type: 'Text', text: /^if 1 worked: replay commits onto another base$/ })).toBeTruthy()
  await ui.unmount()
})

test('an echoed separator is a title, in the steps and in the output', async ($, on) => {
  setUp(on, () => ({ result: { stdout: 'one\n--- the rest:\ntwo\n', stderr: '', interrupted: false } }))
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await $.tool.call({ tool: 'Bash', command: 'ls a; echo "--- the rest:"; ls b', description: 'List both' })

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.findAll({ type: 'Text', text: /^── the rest ──$/ })).toHaveLength(2)
  expect(await ui.find({ type: 'Text', text: /^print text$/ })).toBeFalsy()
  expect(await ui.find({ type: 'Text', text: /^--- the rest:$/ })).toBeFalsy()
  await ui.unmount()
})

test('a long heredoc is folded until the full text is asked for', async ($, on) => {
  const { ids } = setUp(on, () => ({ result: { stdout: '', stderr: '', interrupted: false } }))
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  const body = Array.from({ length: 10 }, (_, i) => `line ${i + 1}`).join('\n')
  await $.tool.call({ tool: 'Bash', command: `cat > notes.txt <<'EOF'\n${body}\nEOF`, description: 'Write the notes' })

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: /^write the text below to notes\.txt, replacing it$/ })).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /^┆ line 3$/ })).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /^┆ line 4$/ })).toBeFalsy()
  expect(await ui.find({ type: 'Text', text: /^┆ … 7 more lines$/ })).toBeTruthy()
  expect((await ui.find({ key: `full-${ids[0]}` }))?.props).toMatchObject({ label: 'Full input' })
  await ui.press({ key: `full-${ids[0]}` })
  expect(await ui.find({ type: 'Text', text: /^┆ line 10$/ })).toBeTruthy()
  expect((await ui.find({ key: `full-${ids[0]}` }))?.props).toMatchObject({ label: 'Fold input' })
  await ui.unmount()
})

test('a heredoc cut short, with no end tag, can still be unfolded', async ($, on) => {
  const { ids } = setUp(on, () => ({ result: { stdout: '', stderr: '', interrupted: false } }))
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  const body = Array.from({ length: 10 }, (_, i) => `line ${i + 1}`).join('\n')
  await $.tool.call({ tool: 'Bash', command: `cat > notes.txt <<'EOF'\n${body}`, description: 'Write the notes' })

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  await ui.press({ key: `full-${ids[0]}` })
  expect(await ui.find({ type: 'Text', text: /^┆ line 10$/ })).toBeTruthy()
  await ui.unmount()
})

test('a commit message fed by a heredoc is folded in the code and in the steps', async ($, on) => {
  setUp(on, () => ({ result: { stdout: '', stderr: '', interrupted: false } }))
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  const body = Array.from({ length: 10 }, (_, i) => `line ${i + 1}`).join('\n')
  await $.tool.call({ tool: 'Bash', command: `git commit -m "$(cat <<'EOF'\n${body}\nEOF\n)"`, description: 'Commit' })

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ type: 'Code', text: /line 3\n… 7 more lines/ })).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /… 7 more lines/ })).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /line 4/ })).toBeFalsy()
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

const TODOS = 'ls src && grep -rn TODO . | wc -l'
const ok = () => ({ result: { stdout: '3\n', stderr: '', interrupted: false } })

test("Haiku's answer replaces the glossary's, line by line", async ($, on) => {
  const { clock, asked } = setUp(on, ok, '1: enter the folder\n2: list each TODO\nnoise')
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await $.tool.call({ tool: 'Bash', command: TODOS, description: 'Count the TODOs' })
  await clock.settle()

  expect(asked[0]).toMatch(/^1: ls src$/m)
  expect(asked[0]).toMatch(/^2: && grep -rn TODO \.$/m)
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: /enter the folder/ })).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /list each TODO/ })).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /^list files$/ })).toBeFalsy()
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
  expect(await ui.find({ type: 'Text', text: /^list files$/ })).toBeTruthy()
  await ui.unmount()
})

test('a wide pane wraps a long line of code in its column rather than cutting it', async ($, on) => {
  setUp(on, () => ({ result: { stdout: 'x\n', stderr: '', interrupted: false } }))
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  const long = `du -sh /Users/someone/projects/${'a-long-folder-name/'.repeat(5)}plugins/shell-lens && ls`
  await $.tool.call({ tool: 'Bash', command: long, description: 'List the plugin' })

  const ui = await $.ui.mount({ ...PANE, props: { ...PANE.props, bodyColumns: 120 }, surface: 'terminal' })
  const code = await ui.find({ type: 'Code', text: /^du -sh \/Users\/someone\/projects\// })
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

const SURFACES = ['terminal', 'desktop'] as const
const UNFOLD = { options: { transcript: 'unfold' } }

// The ToolUse row the engine draws for a Bash call, as the transcript asks for it.
const toolRow = (id: string, command: string, tool = 'Bash') => ({
  plugin: 'shell-lens',
  component: 'ToolUse',
  requestId: id,
  props: { tool_use_id: id, tool, input: { command }, isRunning: false, isErrored: false, isInterrupted: false },
}) as const

type Drawn = { hover?: { scope?: string }; children?: unknown[] }
const scopes = (node: unknown): string[] => {
  if (typeof node !== 'object' || node === null) return []
  const { hover, children = [] } = node as Drawn
  return [...(hover?.scope ? [hover.scope] : []), ...children.flatMap(scopes)]
}

for (const surface of SURFACES) {
  test(`${surface}: the transcript's Bash row keeps its row and adds what it deletes and Haiku's summary`, async ($, on) => {
    const { clock, ids } = setUp(on, ok, '0: count the TODOs under src\n1: enter the folder')
    await $.session.start({ cwd: '/', surface, isInteractive: true })
    await $.tool.call({ tool: 'Bash', command: `rm -rf dist && ${TODOS}`, description: 'Clean, then count' })
    await clock.settle()
    const [id] = ids

    const row = await $.ui.mount({ ...toolRow(id!, `rm -rf dist && ${TODOS}`), surface })
    expect(await row.find({ type: 'Text', text: /^▲ DELETE$/ })).toBeTruthy()
    expect(await row.find({ type: 'Text', text: /^✦ count the TODOs under src$/ })).toBeTruthy()
    // The row and the call's card in the pane share one hover group.
    expect((await row.drawn()) as Drawn).toMatchObject({ hover: { scope: `shell-lens:${id}` } })
    await row.unmount()

    const pane = await $.ui.mount({ ...PANE, surface })
    expect(scopes(await pane.drawn())).toEqual([`shell-lens:${id}`])
    await pane.unmount()
  })

  test(`${surface}: a safe, simple command adds nothing under its row, and other tools are left alone`, async ($, on) => {
    const { ids } = setUp(on, ok)
    await $.session.start({ cwd: '/', surface, isInteractive: true })
    await $.tool.call({ tool: 'Bash', command: 'ls', description: 'List files' })
    const [id] = ids

    const row = await $.ui.mount({ ...toolRow(id!, 'ls'), surface })
    expect(await row.find({ type: 'Text', text: /▲|✦/ })).toBeFalsy()
    await row.unmount()

    const read = await $.ui.mount({ ...toolRow('t9', 'rm -rf /', 'Read'), surface })
    expect(await read.find({ type: 'Text', text: /▲/ })).toBeFalsy()
    await read.unmount()
  })

  test(`${surface}: a running command shows a spinner, and the list scrolls under its summary`, async ($, on) => {
    let finish = () => {}
    const { clock } = setUp(on, () => new Promise(resolve => (finish = () => resolve(ok()))))
    await $.session.start({ cwd: '/', surface, isInteractive: true })
    const running = $.tool.call({ tool: 'Bash', command: 'sleep 5', description: 'Wait' })
    await clock.settle()

    const ui = await $.ui.mount({ ...PANE, surface })
    expect(await ui.find({ text: /^Running: its output shows here when it ends\./ })).toBeTruthy()
    // The terminal draws the spinner and the scroller; a surface without them draws the label,
    // and scrolls the pane its own way.
    if (surface === 'terminal') {
      const spinner = await ui.find({ type: 'Progress' })
      expect(spinner?.props).toMatchObject({ label: 'Running: its output shows here when it ends.' })
      expect((spinner?.props as { value?: number }).value).toBeUndefined()
      const scrollers = (await ui.findAll({ type: 'Box' })).filter(b => (b.props as { overflowY?: string }).overflowY === 'scroll')
      expect(scrollers).toHaveLength(1)
      expect(scrollers[0]!.text).toMatch(/Wait/)
      expect(scrollers[0]!.text).not.toMatch(/newest first/)
    }
    await ui.unmount()

    finish()
    await running
  })
}

// A folded run of calls, as the transcript asks for it; the test's own hook beneath the mod reads
// whether the mod unfolded it.
const group = (calls: { id?: string; tool: string; command: string }[], isExpanded = false) => ({
  plugin: 'shell-lens',
  component: 'ToolGroup',
  requestId: 'g1',
  props: {
    calls: calls.map(c => ({
      tool_use_id: c.id,
      tool: c.tool,
      input: c.tool === 'Bash' ? { command: c.command } : { file_path: c.command },
      isRunning: false,
      isErrored: false,
      isInterrupted: false,
    })),
    isActive: false,
    isExpanded,
    isCallsOnly: true,
  },
}) as const

const unfolded = (on: On) => {
  const seen: boolean[] = []
  on('ui.render', { component: 'ToolGroup' }, (_, e, next) => {
    seen.push((e.props as { isExpanded: boolean }).isExpanded)
    return next(e)
  })
  return seen
}

for (const surface of SURFACES) {
  test(`${surface}: unfold: a folded group with a Bash call that deletes is unfolded`, UNFOLD, async ($, on) => {
    setUp(on, ok)
    const seen = unfolded(on)
    await $.session.start({ cwd: '/', surface, isInteractive: true })
    const ui = await $.ui.mount({ ...group([{ tool: 'Read', command: 'a.ts' }, { id: 'b1', tool: 'Bash', command: 'rm -rf dist' }]), surface })
    expect(seen.at(-1)).toBe(true)
    await ui.unmount()
  })

  test(`${surface}: unfold: a folded group of safe, unexplained calls stays folded`, UNFOLD, async ($, on) => {
    setUp(on, ok)
    const seen = unfolded(on)
    await $.session.start({ cwd: '/', surface, isInteractive: true })
    const ui = await $.ui.mount({ ...group([{ tool: 'Read', command: 'rm -rf x' }, { id: 'b1', tool: 'Bash', command: 'ls' }]), surface })
    expect(seen.at(-1)).toBe(false)
    await ui.unmount()
  })

  test(`${surface}: unfold: a group unfolds once Haiku's summary of one of its Bash calls is back`, UNFOLD, async ($, on) => {
    const { clock, ids } = setUp(on, ok, '0: count the TODOs under src')
    const seen = unfolded(on)
    await $.session.start({ cwd: '/', surface, isInteractive: true })
    await $.tool.call({ tool: 'Bash', command: TODOS, description: 'Count the TODOs' })
    await clock.settle()
    const ui = await $.ui.mount({ ...group([{ id: ids[0], tool: 'Bash', command: TODOS }]), surface })
    expect(seen.at(-1)).toBe(true)
    await ui.unmount()
  })
}

test('compact: drawing the pane asks nothing the command start did not', async ($, on) => {
  const { clock, asked } = setUp(on, ok, '0: count the TODOs under src')
  paneIs(on, 'closed')
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await $.tool.call({ tool: 'Bash', command: TODOS, description: 'Count the TODOs' })
  await $.tool.call({ tool: 'Bash', command: 'ls', description: 'List files' })
  await clock.settle()
  expect(asked).toHaveLength(1)
  const pane = await $.ui.mount({ ...PANE, surface: 'terminal' })
  await clock.settle()
  await pane.unmount()
  expect(asked).toHaveLength(1)
})

// Compact, the default: the group stays one line, with what its Bash calls have to say under it.
for (const surface of SURFACES) {
  test(`${surface}: compact: a group with a Bash call that deletes stays folded, the flag under its line`, async ($, on) => {
    setUp(on, ok)
    const seen = unfolded(on)
    await $.session.start({ cwd: '/', surface, isInteractive: true })
    const calls = [
      { tool: 'Read', command: 'a.ts' },
      { id: 'b1', tool: 'Bash', command: 'rm -rf dist' },
      { id: 'b2', tool: 'Bash', command: 'rm -f out.log' },
    ]
    const ui = await $.ui.mount({ ...group(calls), surface })
    expect(seen.at(-1)).toBe(false)
    const flags = await ui.findAll({ type: 'Text', text: /▲/ })
    expect(flags).toHaveLength(1)
    expect(flags[0]!.text).toBe('▲ DELETE')
    await ui.unmount()
  })

  test(`${surface}: compact: a group of safe, unexplained calls gets no line`, async ($, on) => {
    setUp(on, ok)
    const seen = unfolded(on)
    await $.session.start({ cwd: '/', surface, isInteractive: true })
    const ui = await $.ui.mount({ ...group([{ id: 'b1', tool: 'Bash', command: 'ls' }]), surface })
    expect(seen.at(-1)).toBe(false)
    expect(await ui.find({ type: 'Text', text: /▲|✦/ })).toBeFalsy()
    await ui.unmount()
  })

  test(`${surface}: compact: Haiku's summary shows under the folded line once back`, async ($, on) => {
    const { clock, ids } = setUp(on, ok, '0: count the TODOs under src')
    const seen = unfolded(on)
    await $.session.start({ cwd: '/', surface, isInteractive: true })
    await $.tool.call({ tool: 'Bash', command: TODOS, description: 'Count the TODOs' })
    await clock.settle()
    const ui = await $.ui.mount({ ...group([{ id: ids[0], tool: 'Bash', command: TODOS }]), surface })
    expect(seen.at(-1)).toBe(false)
    expect((await ui.find({ type: 'Text', text: /✦/ }))?.text).toBe('✦ count the TODOs under src')
    await ui.unmount()
  })

  test(`${surface}: compact: an expanded group is left to the transcript`, async ($, on) => {
    setUp(on, ok)
    await $.session.start({ cwd: '/', surface, isInteractive: true })
    const ui = await $.ui.mount({ ...group([{ id: 'b1', tool: 'Bash', command: 'rm -rf dist' }], true), surface })
    expect(await ui.find({ type: 'Text', text: /▲/ })).toBeFalsy()
    await ui.unmount()
  })
}

// Inline: the call's card in place of the Bash row and its output.
const INLINE = { options: { transcript: 'inline' } }
const result = (id: string) => ({
  plugin: 'shell-lens',
  component: 'ToolResult',
  requestId: id,
  props: { tool_use_id: id, tool: 'Bash', output: { stdout: '3\n', stderr: '', interrupted: false }, isErrored: false },
}) as const

// Where the pane stands, as `$.ui.panes()` answers: in front, a tab behind another pane, or closed.
// The returned function moves it.
type Where = 'front' | 'behind' | 'closed'
const paneIs = (on: On, where: Where) => {
  let now = where
  on('ui.panes', () => ({
    value: (now === 'closed' ? [] : [{ id: 'shell-lens', title: 'Bash', isShown: now === 'front', isFocused: false, isPlaced: true }]) as never,
  }))
  return (next: Where) => {
    now = next
  }
}

for (const surface of SURFACES) {
  test(`${surface}: inline: a Bash row draws its card folded; a press opens it, Collapse folds it`, INLINE, async ($, on) => {
    const { clock, ids } = setUp(on, ok, '0: count the TODOs under src\n1: enter the folder')
    paneIs(on, 'front')
    await $.session.start({ cwd: '/', surface, isInteractive: true })
    await $.tool.call({ tool: 'Bash', command: `rm -rf dist && ${TODOS}`, description: 'Clean, then count' })
    await clock.settle()
    const [id] = ids
    const row = await $.ui.mount({ ...toolRow(id!, `rm -rf dist && ${TODOS}`), surface })
    // Folded: the header row alone, its warning in it.
    expect(await row.find({ type: 'Text', text: /^Clean, then count$/ })).toBeTruthy()
    expect(await row.find({ type: 'Text', text: /^▲ DELETE$/ })).toBeTruthy()
    expect(await row.find({ type: 'Text', text: /✦/ })).toBeFalsy()
    expect(await row.find({ type: 'Text', text: /^Output/ })).toBeFalsy()
    expect(await row.find({ key: `fold-${id}` })).toBeFalsy()
    expect(scopes(await row.drawn())).toContain(`shell-lens:${id}`)
    // Open: the summary, each line explained, the output.
    await row.press({ key: `head-${id}` })
    expect(await row.find({ type: 'Text', text: /^✦ count the TODOs under src$/ })).toBeTruthy()
    expect(await row.find({ type: 'Text', text: /enter the folder/ })).toBeTruthy()
    expect(await row.find({ type: 'Text', text: /^Output · 1 line/ })).toBeTruthy()
    // Collapse folds it again, in the transcript only: the pane keeps its newest card open.
    await row.press({ key: `fold-${id}` })
    expect(await row.find({ type: 'Text', text: /^Output/ })).toBeFalsy()
    expect(await row.find({ type: 'Text', text: /^Clean, then count$/ })).toBeTruthy()
    await row.unmount()
    const pane = await $.ui.mount({ ...PANE, surface })
    expect(await pane.find({ type: 'Text', text: /^Output · 1 line/ })).toBeTruthy()
    await pane.unmount()
  })

  test(`${surface}: inline, the pane hidden: Haiku is asked when a card is first opened, and only then`, INLINE, async ($, on) => {
    const { clock, ids, asked } = setUp(on, ok, '0: count the TODOs under src\n1: enter the folder')
    paneIs(on, 'closed')
    await $.session.start({ cwd: '/', surface, isInteractive: true })
    await $.tool.call({ tool: 'Bash', command: TODOS, description: 'Count the TODOs' })
    await clock.settle()
    expect(asked).toHaveLength(0)
    const [id] = ids
    const row = await $.ui.mount({ ...toolRow(id!, TODOS), surface })
    await row.press({ key: `head-${id}` })
    await clock.settle()
    expect(asked).toHaveLength(1)
    expect(await row.find({ type: 'Text', text: /^✦ count the TODOs under src$/ })).toBeTruthy()
    expect(await row.find({ type: 'Text', text: /enter the folder/ })).toBeTruthy()
    // Folded and opened again, here or in the pane: no second request.
    await row.press({ key: `fold-${id}` })
    await row.press({ key: `head-${id}` })
    await clock.settle()
    await row.unmount()
    const pane = await $.ui.mount({ ...PANE, surface })
    await pane.press({ key: `head-${id}` })
    await pane.press({ key: `head-${id}` })
    await clock.settle()
    await pane.unmount()
    expect(asked).toHaveLength(1)
  })

  test(`${surface}: inline, the pane hidden: a card opened in the pane asks Haiku`, INLINE, async ($, on) => {
    const { clock, ids, asked } = setUp(on, ok, '0: count the TODOs under src\n1: enter the folder')
    paneIs(on, 'closed')
    await $.session.start({ cwd: '/', surface, isInteractive: true })
    await $.tool.call({ tool: 'Bash', command: TODOS, description: 'Count the TODOs' })
    await $.tool.call({ tool: 'Bash', command: 'ls', description: 'List files' })
    await clock.settle()
    const [older] = ids
    const pane = await $.ui.mount({ ...PANE, surface })
    await pane.press({ key: `head-${older}` })
    await clock.settle()
    expect(asked).toHaveLength(1)
    expect(await pane.find({ type: 'Text', text: /enter the folder/ })).toBeTruthy()
    await pane.unmount()
  })

  test(`${surface}: inline: a pane shown after its newest command started asks Haiku for that open card`, INLINE, async ($, on) => {
    const { clock, asked } = setUp(on, ok, '0: count the TODOs under src\n1: enter the folder')
    const move = paneIs(on, 'closed')
    await $.session.start({ cwd: '/', surface, isInteractive: true })
    await $.tool.call({ tool: 'Bash', command: TODOS, description: 'Count the TODOs' })
    await clock.settle()
    expect(asked).toHaveLength(0)
    // Minimized on the desktop app, the pane draws no card: nothing is asked.
    const widget = await $.ui.mount({ ...PANE, props: { ...PANE.props, placement: 'widget' }, surface })
    await clock.settle()
    await widget.unmount()
    expect(asked).toHaveLength(0)
    // A tab behind another pane: not read, nothing is asked.
    move('behind')
    const behind = await $.ui.mount({ ...PANE, surface })
    await clock.settle()
    await behind.unmount()
    expect(asked).toHaveLength(0)
    move('front')
    const pane = await $.ui.mount({ ...PANE, surface })
    await clock.settle()
    expect(asked).toHaveLength(1)
    expect(await pane.find({ type: 'Text', text: /enter the folder/ })).toBeTruthy()
    await pane.unmount()
    // Drawn again: no second request.
    const again = await $.ui.mount({ ...PANE, surface })
    await clock.settle()
    await again.unmount()
    expect(asked).toHaveLength(1)
  })

  test(`${surface}: inline: a press and a redraw at once send one request`, INLINE, async ($, on) => {
    const { clock, ids, asked } = setUp(on, ok, '0: count the TODOs under src')
    const move = paneIs(on, 'closed')
    await $.session.start({ cwd: '/', surface, isInteractive: true })
    // Closed when the command started; in front by the time the card is pressed and the pane drawn,
    // both before either request goes out.
    await $.tool.call({ tool: 'Bash', command: TODOS, description: 'Count the TODOs' })
    move('front')
    const [id] = ids
    const row = await $.ui.mount({ ...toolRow(id!, TODOS), surface })
    await row.press({ key: `head-${id}` })
    const pane = await $.ui.mount({ ...PANE, surface })
    await clock.settle()
    expect(asked).toHaveLength(1)
    await pane.unmount()
    await row.unmount()
  })

  test(`${surface}: inline, the pane shown: Haiku is asked when the command starts`, INLINE, async ($, on) => {
    const { clock, ids, asked } = setUp(on, ok, '0: count the TODOs under src')
    paneIs(on, 'front')
    await $.session.start({ cwd: '/', surface, isInteractive: true })
    await $.tool.call({ tool: 'Bash', command: TODOS, description: 'Count the TODOs' })
    await clock.settle()
    expect(asked).toHaveLength(1)
    const [id] = ids
    const row = await $.ui.mount({ ...toolRow(id!, TODOS), surface })
    await row.press({ key: `head-${id}` })
    await clock.settle()
    expect(asked).toHaveLength(1)
    expect(await row.find({ type: 'Text', text: /^✦ count the TODOs under src$/ })).toBeTruthy()
    await row.unmount()
  })

  test(`${surface}: inline: while Haiku answers, the open card says so, the glossary's lines meanwhile`, INLINE, async ($, on) => {
    let answer = (_: string) => {}
    const { clock, ids } = setUp(on, ok, () => new Promise<string>(resolve => (answer = resolve)))
    paneIs(on, 'closed')
    await $.session.start({ cwd: '/', surface, isInteractive: true })
    await $.tool.call({ tool: 'Bash', command: TODOS, description: 'Count the TODOs' })
    const [id] = ids
    const row = await $.ui.mount({ ...toolRow(id!, TODOS), surface })
    await row.press({ key: `head-${id}` })
    await clock.advance(0)
    expect(await row.find({ type: 'Text', text: /^✦ asking Haiku…$/ })).toBeTruthy()
    expect(await row.find({ type: 'Text', text: /^list files$/ })).toBeTruthy()
    answer('0: count the TODOs under src\n1: enter the folder')
    await clock.settle()
    expect(await row.find({ type: 'Text', text: /asking Haiku/ })).toBeFalsy()
    expect(await row.find({ type: 'Text', text: /enter the folder/ })).toBeTruthy()
    expect(await row.find({ type: 'Text', text: /^list files$/ })).toBeFalsy()
    await row.unmount()
  })

  test(`${surface}: inline: a reload drops Haiku's pending answer, and the card opened again asks again`, INLINE, async ($, on) => {
    const answers: ((text: string) => void)[] = []
    const { clock, ids, asked } = setUp(on, ok, () => new Promise<string>(resolve => answers.push(resolve)))
    paneIs(on, 'closed')
    await $.session.start({ cwd: '/', surface, isInteractive: true })
    await $.tool.call({ tool: 'Bash', command: TODOS, description: 'Count the TODOs' })
    const [id] = ids
    const row = await $.ui.mount({ ...toolRow(id!, TODOS), surface })
    await row.press({ key: `head-${id}` })
    await clock.settle()
    expect(asked).toHaveLength(1)
    await $.session.start({ cwd: '/', surface, isInteractive: true })
    await row.press({ key: `fold-${id}` })
    await row.press({ key: `head-${id}` })
    await clock.settle()
    expect(asked).toHaveLength(2)
    answers[1]!('0: count the TODOs under src\n1: enter the folder')
    await clock.settle()
    expect(await row.find({ type: 'Text', text: /enter the folder/ })).toBeTruthy()
    await row.unmount()
  })

  test(`${surface}: inline: a reload after Haiku's answer asks nothing again, even one that explained no line`, INLINE, async ($, on) => {
    const { clock, ids, asked } = setUp(on, ok, '0: count the TODOs under src')
    paneIs(on, 'closed')
    await $.session.start({ cwd: '/', surface, isInteractive: true })
    await $.tool.call({ tool: 'Bash', command: TODOS, description: 'Count the TODOs' })
    const [id] = ids
    const row = await $.ui.mount({ ...toolRow(id!, TODOS), surface })
    await row.press({ key: `head-${id}` })
    await clock.settle()
    await $.session.start({ cwd: '/', surface, isInteractive: true })
    await row.press({ key: `fold-${id}` })
    await row.press({ key: `head-${id}` })
    await clock.settle()
    expect(asked).toHaveLength(1)
    await row.unmount()
  })

  test(`${surface}: inline: a simple command's card opens without asking Haiku`, INLINE, async ($, on) => {
    const { clock, ids, asked } = setUp(on, ok, '0: list the files')
    paneIs(on, 'closed')
    await $.session.start({ cwd: '/', surface, isInteractive: true })
    await $.tool.call({ tool: 'Bash', command: 'ls', description: 'List files' })
    const [id] = ids
    const row = await $.ui.mount({ ...toolRow(id!, 'ls'), surface })
    await row.press({ key: `head-${id}` })
    await clock.settle()
    expect(asked).toHaveLength(0)
    expect(await row.find({ type: 'Text', text: /asking Haiku/ })).toBeFalsy()
    await row.unmount()
  })

  test(`${surface}: inline: a command from a resumed conversation is explained when its card opens`, INLINE, async ($, on) => {
    const { clock, asked } = setUp(on, ok, '0: count the TODOs under src\n1: enter the folder')
    paneIs(on, 'closed')
    const call = {
      id: 'old1', agentId: null, description: 'Count the TODOs', command: TODOS, startedAt: 500, endedAt: 600, status: 'ok',
      exitCode: 0, stdout: '3\n', stderr: '', note: '', backgroundPath: null, ai: null,
    }
    // The kept history, as a resume brought it back: read and written here, so Haiku's lines
    // patched into it are read back.
    let kept: unknown = { shape: 'saved-1', value: { calls: [call], agents: {} } }
    let version = 1
    on('state.get', (_, e, next) => {
      const { plugin, key } = e as { plugin: string; key: string }
      return plugin === 'shell-lens' && key === 'saved' ? { value: { value: kept, version } as never } : next(e)
    })
    on('state.set', (_, e, next) => {
      const w = e as { plugin: string; key: string; value: unknown }
      if (w.plugin !== 'shell-lens' || w.key !== 'saved') return next(e)
      kept = w.value
      return { value: { isSet: true, version: ++version } as never }
    })
    await $.session.start({ cwd: '/', surface, isInteractive: true })
    const row = await $.ui.mount({ ...toolRow('old1', TODOS), surface })
    await row.press({ key: 'head-old1' })
    await clock.settle()
    expect(asked).toHaveLength(1)
    expect(asked[0]).toMatch(/^The agent's own description: Count the TODOs$/m)
    // The lines land on the kept copy, the only one a resumed call has.
    expect(await row.find({ type: 'Text', text: /enter the folder/ })).toBeTruthy()
    await row.unmount()
  })

  test(`${surface}: inline: the result block under a known Bash row is left to the card`, INLINE, async ($, on) => {
    const { ids } = setUp(on, ok)
    const drawn: string[] = []
    on('ui.render', { component: 'ToolResult' }, (_, e, next) => {
      drawn.push((e.props as { tool_use_id: string }).tool_use_id)
      return next(e)
    })
    await $.session.start({ cwd: '/', surface, isInteractive: true })
    await $.tool.call({ tool: 'Bash', command: 'ls', description: 'List files' })
    const known = await $.ui.mount({ ...result(ids[0]!), surface })
    const unknown = await $.ui.mount({ ...result('gone'), surface })
    expect(drawn).toEqual(['gone'])
    await known.unmount()
    await unknown.unmount()
  })

  test(`${surface}: inline: a run holding a known Bash call opens; one without stays folded`, INLINE, async ($, on) => {
    const { ids } = setUp(on, ok)
    const seen = unfolded(on)
    await $.session.start({ cwd: '/', surface, isInteractive: true })
    await $.tool.call({ tool: 'Bash', command: 'ls', description: 'List files' })
    const a = await $.ui.mount({ ...group([{ tool: 'Read', command: 'a.ts' }, { id: ids[0], tool: 'Bash', command: 'ls' }]), surface })
    expect(seen.at(-1)).toBe(true)
    await a.unmount()
    const b = await $.ui.mount({ ...group([{ id: 'gone', tool: 'Bash', command: 'rm -rf x' }]), surface })
    expect(seen.at(-1)).toBe(false)
    await b.unmount()
  })

  test(`${surface}: inline: a Bash row the pane no longer holds keeps the transcript's row`, INLINE, async ($, on) => {
    setUp(on, ok)
    await $.session.start({ cwd: '/', surface, isInteractive: true })
    const row = await $.ui.mount({ ...toolRow('gone', 'rm -rf dist'), surface })
    expect(await row.find({ type: 'Text', text: /^▲ DELETE$/ })).toBeTruthy()
    expect(await row.find({ type: 'Text', text: /^Output/ })).toBeFalsy()
    await row.unmount()
  })
}

// A shell block in a reply: its drawing kept, with a Copy button that copies the source whole.
const fence = (language: string, source: string, isClosed = true) => ({
  plugin: 'shell-lens',
  component: 'CodeBlock',
  requestId: `fence-${language}`,
  props: { language, source, isClosed },
}) as const

test('a shell block in a reply gets a Copy button that copies its source as written', async ($, on) => {
  setUp(on, ok)
  const copied: string[] = []
  const toasts: string[] = []
  on('ui.copy', (_, e) => {
    copied.push((e as { text: string }).text)
    return { value: { isCopied: true } as never }
  })
  on('ui.toast', (_, e) => {
    toasts.push((e as { text: string }).text)
    return { value: undefined as never }
  })
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  const long = `claude --plugin-dir plugins/shell-lens \\\n  --settings '${'{"a":1}'.repeat(30)}'\n`
  for (const language of ['', 'bash', 'console']) {
    const ui = await $.ui.mount({ ...fence(language, long), surface: 'terminal' })
    // The engine's own drawing of the block stays, first.
    expect(((await ui.drawn()) as { children: { type: string }[] }).children[0]!.type).toBe('engine')
    const button = (await ui.findAll({ type: 'Button' }))[0]!
    await ui.press({ key: String((button.props as { key: string }).key) })
    await ui.unmount()
  }
  expect(copied).toEqual([long.replace(/\n$/, ''), long.replace(/\n$/, ''), long.replace(/\n$/, '')])
  expect(toasts).toEqual(['Copied', 'Copied', 'Copied'])
})

test('other fences, and a shell block still streaming, get no button', async ($, on) => {
  setUp(on, ok)
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  for (const f of [fence('ts', 'const a = 1\n'), fence('json', '{}\n'), fence('bash', '', false)]) {
    const ui = await $.ui.mount({ ...f, surface: 'terminal' })
    expect(await ui.find({ type: 'Button' })).toBeFalsy()
    await ui.unmount()
  }
})

// The rows where code and explanation sit side by side: a row Box holding a Code.
const besides = async (ui: { findAll: (q: { type: string }) => Promise<{ props: unknown; text?: string }[]> }) =>
  (await ui.findAll({ type: 'Box' })).filter(b => {
    const p = b.props as { flexDirection?: string; gap?: number }
    return p.flexDirection === 'row' && (p.gap === 1 || p.gap === 2) && /^\d?(ls |du |grep |wc |&& |\| )/.test(b.text ?? '')
  })

const LONG = `du -sh /Users/someone/projects/${'a-long-folder-name/'.repeat(3)}src && grep -rn TODO . | wc -l`

for (const surface of SURFACES) {
  for (const [columns, command, isBeside] of [
    [80, TODOS, true],
    [80, LONG, true],
    [60, TODOS, true],
    [60, LONG, false],
    [40, TODOS, false],
  ] as const) {
    test(`${surface}: at ${columns} columns, ${command === LONG ? 'a long' : 'a short'} command is explained ${isBeside ? 'beside' : 'under'} its code`, async ($, on) => {
      setUp(on, ok)
      await $.session.start({ cwd: '/', surface, isInteractive: true })
      await $.tool.call({ tool: 'Bash', command, description: 'Count the TODOs' })
      const ui = await $.ui.mount({ ...PANE, props: { ...PANE.props, bodyColumns: columns }, surface })
      expect((await besides(ui)).length > 0).toBe(isBeside)
      await ui.unmount()
    })
  }
}

const hotkeys = async (ui: { findAll: (q: { type: string }) => Promise<{ props: unknown }[]> }) =>
  Object.fromEntries(
    (await ui.findAll({ type: 'Button' }))
      .map(b => b.props as { key?: string; hotkey?: string })
      .filter(p => p.hotkey !== undefined)
      .map(p => [p.key, p.hotkey]),
  )

const LONG_OUTPUT = () => ({ result: { stdout: Array.from({ length: 40 }, (_, i) => `line ${i}`).join('\n'), stderr: '', interrupted: false } })

for (const surface of SURFACES) {
  test(`${surface}: the open card nearest the top answers c, o and x; another open card none`, async ($, on) => {
    const { ids } = setUp(on, LONG_OUTPUT)
    await $.session.start({ cwd: '/', surface, isInteractive: true })
    await $.tool.call({ tool: 'Bash', command: 'seq 40', description: 'Count to 40' })
    await $.tool.call({ tool: 'Bash', command: 'seq 40 | tac', description: 'Count down from 40' })
    const [older, newer] = ids as [string, string]

    const ui = await $.ui.mount({ ...PANE, surface })
    expect(await hotkeys(ui)).toEqual({ [`copy-${newer}`]: 'c', [`full-${newer}`]: 'o', [`fold-${newer}`]: 'x' })
    // The older card opened too: the keys stay on the newer one, above it.
    await ui.press({ key: `head-${older}` })
    expect(await hotkeys(ui)).toEqual({ [`copy-${newer}`]: 'c', [`full-${newer}`]: 'o', [`fold-${newer}`]: 'x' })
    expect(await ui.find({ key: `copy-${older}` })).toBeTruthy()
    // The newer one collapsed: they move down to the older one.
    await ui.press({ key: `fold-${newer}` })
    expect(await hotkeys(ui)).toEqual({ [`copy-${older}`]: 'c', [`full-${older}`]: 'o', [`fold-${older}`]: 'x' })
    await ui.unmount()
  })

  test(`${surface}: Copy command says whether it copied`, async ($, on) => {
    setUp(on, ok)
    const toasts: string[] = []
    let isCopied = true
    on('ui.copy', () => ({ value: (isCopied ? { isCopied: true } : { isCopied: false, reason: 'no-clipboard' }) as never }))
    on('ui.toast', (_, e) => {
      toasts.push((e as { text: string }).text)
      return { value: undefined as never }
    })
    await $.session.start({ cwd: '/', surface, isInteractive: true })
    await $.tool.call({ tool: 'Bash', command: 'ls', description: 'List files' })

    const ui = await $.ui.mount({ ...PANE, surface })
    const copy = (await ui.findAll({ type: 'Button' })).find(b => /^copy-/.test(String((b.props as { key?: string }).key)))!
    await ui.press({ key: String((copy.props as { key: string }).key) })
    isCopied = false
    await ui.press({ key: String((copy.props as { key: string }).key) })
    expect(toasts).toEqual(['Command copied', 'Not copied: no-clipboard'])
    await ui.unmount()
  })
}

// Over the whole window, and minimized on the desktop app.

test('/shell-lens full asks for the whole window; /shell-lens alone does not', async ($, on) => {
  const { placements } = setUp(on, ok)
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  placements.length = 0
  const presentation = { isFullscreen: true, columns: 160 }
  const opened = await $.command.run({ command: 'shell-lens', args: 'full', origin: { kind: 'composer' }, presentation } as never)
  await $.command.run({ command: 'shell-lens', args: '', origin: { kind: 'composer' }, presentation } as never)
  expect(placements).toEqual(['full', undefined])
  expect((opened as { text?: string }).text).toMatch(/Esc puts it back/)
})

const runShellLens = async ($: Parameters<TestBody>[0], args: string) =>
  (await $.command.run({ command: 'shell-lens', args, origin: { kind: 'composer' }, presentation: { isFullscreen: true, columns: 160 } } as never)) as {
    text?: string
    isTextDisplayOnly?: true
  }

test('/shell-lens close closes the pane; help and an unknown argument print the usage and open nothing', async ($, on) => {
  const { placements } = setUp(on, ok)
  const closed: string[] = []
  on('ui.close', (_, e) => {
    closed.push((e as { id: string }).id)
    return { value: undefined }
  })
  on('ui.panes', () => ({ value: [] }))
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  placements.length = 0

  expect((await runShellLens($, 'close')).text).toBe('Bash pane closed. Ctrl+X Tab, ▸ Bash pane in the footer or /shell-lens opens it again.')
  expect(closed).toEqual(['shell-lens'])

  const help = await runShellLens($, 'help')
  const unknown = await runShellLens($, 'hide')
  expect(help.text).toMatch(/\/shell-lens close +close it/)
  expect(unknown.text).toMatch(/^Unknown argument: hide\n\/shell-lens +open the Bash pane/)
  expect(placements).toEqual([])
})

test('/shell-lens settings lists its own /config rows; what it prints is for the person alone', async ($, on) => {
  setUp(on, ok)
  on('config.list', () => ({
    value: [
      { key: 'theme', label: 'Theme', kind: 'choice', value: 'dark', provider: { plugin: 'engine', tier: 'core' }, isLocked: false },
      { key: 'shell-lens.explain', label: 'Model explanation', kind: 'choice', value: 'always', options: ['complex', 'always', 'off'], provider: { plugin: 'shell-lens', tier: 'user' }, isLocked: false },
    ] as never,
  }))
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })

  const settings = await runShellLens($, 'settings')
  expect(settings.text).toMatch(/Model explanation: always\n {2}\/config shell-lens\.explain=complex\|always\|off/)
  expect(settings.text).not.toMatch(/Theme/)
  expect(settings.isTextDisplayOnly).toBe(true)
  expect((await runShellLens($, '')).isTextDisplayOnly).toBe(true)
})

for (const surface of SURFACES) {
  test(`${surface}: the empty pane says how to reach its commands; the terminal's names its keys`, async ($, on) => {
    setUp(on, ok)
    await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
    const ui = await $.ui.mount({ ...PANE, surface })
    expect(await ui.find({ type: 'Text', text: /\/shell-lens settings: its options/ })).toBeTruthy()
    expect(Boolean(await ui.find({ type: 'Text', text: /Ctrl\+X Tab/ }))).toBe(surface === 'terminal')
    await ui.unmount()

    await $.tool.call({ tool: 'Bash', command: 'ls', description: 'List files' })
    const filled = await $.ui.mount({ ...PANE, surface })
    expect(await filled.find({ type: 'Text', text: /\/shell-lens settings/ })).toBeFalsy()
    await filled.unmount()
  })
}

for (const surface of SURFACES) {
  test(`${surface}: over the whole window, a narrow pane still puts each line beside what it does`, async ($, on) => {
    setUp(on, ok)
    await $.session.start({ cwd: '/', surface, isInteractive: true })
    await $.tool.call({ tool: 'Bash', command: TODOS, description: 'Count the TODOs' })
    const ui = await $.ui.mount({ ...PANE, props: { ...PANE.props, bodyColumns: 40, placement: 'full' }, surface })
    expect((await besides(ui)).length > 0).toBe(true)
    await ui.unmount()
  })

  test(`${surface}: a long output line wraps, cut after a few rows unless the pane has the window`, async ($, on) => {
    setUp(on, () => ({ result: { stdout: `${'word '.repeat(80)}end\n`, stderr: '', interrupted: false } }))
    await $.session.start({ cwd: '/', surface, isInteractive: true })
    await $.tool.call({ tool: 'Bash', command: 'echo words', description: 'Say words' })
    const shown = async (placement: 'dock' | 'full') => {
      const ui = await $.ui.mount({ ...PANE, props: { ...PANE.props, placement }, surface })
      const line = await ui.find({ type: 'Text', text: /^word word/ })
      await ui.unmount()
      return line?.text
    }
    expect(await shown('dock')).toMatch(/…$/)
    expect(await shown('full')).toMatch(/end$/)
  })
}

test('a cut line has a Full output button, however short the output', async ($, on) => {
  const { ids } = setUp(on, () => ({ result: { stdout: `${'word '.repeat(80)}end`, stderr: '', interrupted: false } }))
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await $.tool.call({ tool: 'Bash', command: 'echo words', description: 'Say words' })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect((await ui.find({ key: `full-${ids[0]}` }))?.props).toMatchObject({ label: 'Full output' })
  await ui.press({ key: `full-${ids[0]}` })
  expect(await ui.find({ type: 'Text', text: /end$/ })).toBeTruthy()
  await ui.unmount()
})

const numbered = (count: number) => Array.from({ length: count }, (_, i) => `row ${i + 1}`).join('\n')

for (const [count, leftOut] of [[40, 25], [16, 0]] as const) {
  test(`folded output of ${count} lines ${leftOut > 0 ? 'keeps its first and last lines' : 'hides no single line'}`, async ($, on) => {
    setUp(on, () => ({ result: { stdout: numbered(count), stderr: '', interrupted: false } }))
    await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
    await $.tool.call({ tool: 'Bash', command: 'seq', description: 'Count' })
    const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
    for (const row of [1, 5, count - 9, count]) expect(await ui.find({ type: 'Text', text: new RegExp(`^row ${row}$`) })).toBeTruthy()
    expect(Boolean(await ui.find({ type: 'Text', text: /^row 6$/ }))).toBe(leftOut === 0)
    expect(Boolean(await ui.find({ type: 'Text', text: `… ${leftOut} more lines …` }))).toBe(leftOut > 0)
    await ui.unmount()
  })
}

test('a rule stands between code and explanation in a terminal, not on other surfaces', async ($, on) => {
  setUp(on, ok)
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await $.tool.call({ tool: 'Bash', command: TODOS, description: 'Count the TODOs' })
  for (const surface of SURFACES) {
    const ui = await $.ui.mount({ ...PANE, surface })
    expect(Boolean(await ui.find({ type: 'Text', text: /^│(\n│)*$/ }))).toBe(surface === 'terminal')
    await ui.unmount()
  }
})

test('an open card shows its title whole, a folded row keeps to its line', async ($, on) => {
  setUp(on, ok)
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await $.tool.call({ tool: 'Bash', command: 'ls', description: 'List the files' })
  await $.tool.call({ tool: 'Bash', command: 'pwd', description: 'Say where we are' })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect((await ui.find({ type: 'Text', text: /^Say where we are$/ }))?.props).toMatchObject({ wrap: 'wrap' })
  expect((await ui.find({ type: 'Text', text: /^List the files$/ }))?.props).toMatchObject({ wrap: 'truncate-end' })
  await ui.unmount()
})

test('minimized on the desktop app, the pane shows the running count and the newest command', async ($, on) => {
  let finish = () => {}
  const { clock } = setUp(on, command => (command === 'sleep 5' ? new Promise(resolve => (finish = () => resolve(ok()))) : ok()))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await $.tool.call({ tool: 'Bash', command: 'ls', description: 'List files' })
  const running = $.tool.call({ tool: 'Bash', command: 'sleep 5', description: 'Wait a while' })
  await clock.settle()

  const ui = await $.ui.mount({ ...PANE, props: { ...PANE.props, placement: 'widget' }, surface: 'desktop' })
  expect(await ui.find({ type: 'Text', text: /^◐ 1 running · 2 commands$/ })).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /^Wait a while$/ })).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /List files/ })).toBeFalsy()
  expect(await ui.find({ type: 'Button' })).toBeFalsy()
  expect(await ui.find({ type: 'Code' })).toBeFalsy()
  await ui.unmount()

  finish()
  await running
  const done = await $.ui.mount({ ...PANE, props: { ...PANE.props, placement: 'widget' }, surface: 'desktop' })
  expect(await done.find({ type: 'Text', text: /^2 commands$/ })).toBeTruthy()
  expect(await done.find({ type: 'Text', text: /^✓$/ })).toBeTruthy()
  await done.unmount()
})

// The right end of the footer under the prompt, and the band above it, as the terminal asks for them.
const FOOTER = { plugin: 'shell-lens', component: 'SessionMode', requestId: 'session-mode', props: { modes: ['focus'] } } as const
const BAND = {
  plugin: 'shell-lens',
  component: 'AbovePrompt',
  requestId: 'above-prompt',
  props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 10, bodyColumns: 80, scroll: { offset: 0, bodyRows: 10 }, view: {} },
} as const
const CHORD = { component: 'AbovePrompt', requestId: 'above-prompt', plugin: 'shell-lens', element: 'reach-pane', origin: { kind: 'person' } } as const

const closePane = ($: Parameters<TestBody>[0]) =>
  $.command.run({ command: 'shell-lens', args: 'close', origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 80 } })

const setUpWithPaneRecord = (on: On, result: (command: string) => object, { isPlaced = true }: { isPlaced?: boolean } = {}) => {
  const record = { isOpen: false, isBehind: false, asked: [] as string[], toasts: [] as string[] }
  const { clock } = setUp(on, result, undefined, () => {
    record.asked.push('open')
    record.isOpen = true
    return isPlaced ? { isPlaced } : { isPlaced, reason: 'unasked below 110 columns' }
  })
  on('ui.close', () => {
    record.asked.push('close')
    record.isOpen = record.isBehind = false
    return { value: undefined }
  })
  on('ui.panes', () => ({
    value: record.isOpen ? [{ id: 'shell-lens', title: 'Bash', isShown: isPlaced && !record.isBehind, isFocused: false, isPlaced }] : [],
  }))
  on('ui.toast', (_, e) => (record.toasts.push(String((e as { text?: unknown }).text ?? e)), { value: undefined }))
  on('ui.render', { component: 'SessionMode' }, (_, e) => ({ type: 'Text', props: {}, children: [(e.props as { modes: string[] }).modes.join(' & ')] }) as never)
  return { clock, record }
}

const footerLabel = async ($: Parameters<TestBody>[0]) => {
  const footer = await $.ui.mount({ ...FOOTER, surface: 'terminal' })
  const button = await footer.find({ type: 'Button', key: 'open-pane' })
  await footer.unmount()
  return (button?.props as { label?: string } | undefined)?.label
}

test('closed, the pane leaves a button in the footer, which opens it again and goes away', async ($, on) => {
  const { clock, record } = setUpWithPaneRecord(on, ok)
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await clock.settle()
  expect(await footerLabel($)).toBeUndefined()

  await closePane($)
  const footer = await $.ui.mount({ ...FOOTER, surface: 'terminal' })
  expect(await footer.find({ type: 'Text', text: /^focus$/ })).toBeTruthy()
  expect(await footer.find({ type: 'Button', key: 'open-pane' })).toMatchObject({ props: { label: '▸ Bash pane' } })
  await footer.press({ key: 'open-pane' })
  await footer.unmount()
  expect(record.asked).toEqual(['open', 'close', 'open'])
  expect(await footerLabel($)).toBeUndefined()
})

test('the button counts the running commands', async ($, on) => {
  let finish = () => {}
  const { clock } = setUpWithPaneRecord(on, () => new Promise(resolve => (finish = () => resolve(ok()))))
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await clock.settle()
  await closePane($)
  const running = $.tool.call({ tool: 'Bash', command: 'sleep 5', description: 'Wait' })
  await clock.settle()
  expect(await footerLabel($)).toBe('◐ 1 running · Bash pane')

  finish()
  await running
  expect(await footerLabel($)).toBe('▸ Bash pane')
})

test('not opened at start, the pane has its button from the start', { options: { openAtStart: false } }, async ($, on) => {
  setUpWithPaneRecord(on, ok)
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  expect(await footerLabel($)).toBe('▸ Bash pane')
})

const startBehindATab = async ($: Parameters<TestBody>[0], on: On) => {
  const { clock, record } = setUpWithPaneRecord(on, ok)
  on('ui.render', { component: 'AbovePrompt' }, () => ({ type: 'Box', props: {}, children: [] }) as never)
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await clock.settle()
  record.isBehind = true
  await $.tool.call({ tool: 'Bash', command: 'ls', description: 'List files' })
  return { clock, record }
}

test("behind another pane's tab, the button closes the pane to open it in front", async ($, on) => {
  const { record } = await startBehindATab($, on)
  const footer = await $.ui.mount({ ...FOOTER, surface: 'terminal' })
  await footer.press({ key: 'open-pane' })
  await footer.unmount()
  expect(record.asked).toEqual(['open', 'close', 'open'])
})

test("behind another pane's tab, the pane is open: Ctrl+X Tab is left to the engine", async ($, on) => {
  await startBehindATab($, on)
  const band = await $.ui.mount({ ...BAND, surface: 'terminal' })
  expect(await band.find({ type: 'Button', key: 'reach-pane' })).toBeUndefined()
  await band.unmount()
})

test("a reload leaves the pane behind another's tab, never closing it", async ($, on) => {
  const { clock, record } = await startBehindATab($, on)
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await clock.settle()
  expect(record.asked).toEqual(['open', 'open'])
})

test('Ctrl+X Tab opens the closed pane, and is left to the engine with the pane in front', async ($, on) => {
  const { clock, record } = setUpWithPaneRecord(on, ok)
  on('ui.render', { component: 'AbovePrompt' }, () => ({ type: 'Box', props: {}, children: [] }) as never)
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await clock.settle()
  await closePane($)

  const closed = await $.ui.mount({ ...BAND, surface: 'terminal' })
  expect(await closed.find({ type: 'Button', key: 'reach-pane' })).toBeTruthy()
  await $.ui.focus(CHORD)
  await closed.unmount()
  expect(record.asked).toEqual(['open', 'close', 'open'])
  expect(record.toasts).toEqual([])

  const opened = await $.ui.mount({ ...BAND, surface: 'terminal' })
  expect(await opened.find({ type: 'Button', key: 'reach-pane' })).toBeUndefined()
  await opened.unmount()
})

test('in a terminal too narrow for Ctrl+X Tab to show the pane, a toast names the button, which stays', async ($, on) => {
  const { clock, record } = setUpWithPaneRecord(on, ok, { isPlaced: false })
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await clock.settle()
  const band = await $.ui.mount({ ...BAND, surface: 'terminal' })
  await $.ui.focus(CHORD)
  await band.unmount()

  expect(record.toasts).toEqual(['Click ▸ Bash pane in the footer, or type /shell-lens, to show the Bash pane: unasked below 110 columns'])
  expect(await footerLabel($)).toBe('▸ Bash pane')
})

// The history kept with the conversation.

// What the pane reads once a resume brought the kept history back: the test fills `values`, by
// key, when the resume happens; other keys read as stored.
const restored = (on: On) => {
  const values: Record<string, unknown> = {}
  on('state.get', (_, e, next) => {
    const { plugin, key } = e as { plugin: string; key: string }
    return plugin === 'shell-lens' && key in values ? { value: { value: values[key], version: 1 } as never } : next(e)
  })
  return values
}

test('the history is kept with the conversation, and comes back on a resume', async ($, on) => {
  setUp(on, () => ({ result: { stdout: 'x\n'.repeat(5_000), stderr: '', interrupted: false } }))
  const resume = restored(on)
  const writes: { value: unknown; lasts?: string }[] = []
  on('state.set', (_, e, next) => {
    const w = e as { plugin: string; key: string; value: unknown; lasts?: string }
    if (w.plugin === 'shell-lens' && w.key === 'saved') writes.push({ value: w.value, lasts: w.lasts })
    return next(e)
  })
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await $.tool.call({ tool: 'Bash', command: 'ls src', description: 'List the sources', agentId: 'ag1' })
  await $.tool.call({ tool: 'Bash', command: 'echo two', description: 'Second' })

  expect(writes.length > 0).toBe(true)
  expect(writes.every(w => w.lasts === 'transcript')).toBe(true)
  const last = writes.at(-1)!.value as { shape: string; value: { calls: { stdout: string }[]; agents: Record<string, string> } }
  expect(last.value.calls).toHaveLength(2)
  expect(last.value.calls[0]!.stdout.length <= 2_000).toBe(true)
  expect(last.value.agents).toEqual({ ag1: 'Explore: Find the parser' })

  // A new process: the session's own list starts empty, and the kept one comes back.
  Object.assign(resume, { calls: { shape: 'calls-2', value: [] }, agents: {}, saved: last })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: /^Second$/ })).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /^⑂ Explore$/ })).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /^2 commands · all agents · newest first$/ })).toBeTruthy()
  await ui.unmount()
})

const COMMAND_CUT = '\n# … the rest of this command was not kept with the conversation'

test('one very long command is kept cut short, one still too large is left out, and the others stay', async ($, on) => {
  const { clock } = setUp(on, ok, '1: write the file')
  type Kept = { value: { calls: { command: string; description: string; ai: Record<number, string> | null }[] } }
  const writes: Kept[] = []
  on('state.set', (_, e, next) => {
    const w = e as { plugin: string; key: string; value: unknown }
    if (w.plugin === 'shell-lens' && w.key === 'saved') writes.push(w.value as Kept)
    return next(e)
  })
  const long = `cat > mid.txt <<'EOF'\n${'x'.repeat(10_000)}\nEOF`
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await $.tool.call({ tool: 'Bash', command: long, description: 'Write a long file' })
  await $.tool.call({ tool: 'Bash', command: `cat > big.txt <<'EOF'\n${'x'.repeat(100_000)}\nEOF`, description: 'Write a big file' })
  await $.tool.call({ tool: 'Bash', command: 'echo three', description: 'y'.repeat(100_000) })
  await $.tool.call({ tool: 'Bash', command: 'echo four', description: 'Fourth' })
  await clock.settle()

  const last = writes.at(-1)!
  expect(JSON.stringify(last).length <= 90_000).toBe(true)
  const [mid, big] = last.value.calls
  expect(last.value.calls.map(c => c.description)).toEqual(['Write a long file', 'Write a big file', 'Fourth'])
  // Under the cut, a long command is kept whole, with Haiku's lines.
  expect(mid!.command).toBe(long)
  expect(mid!.ai).toEqual({ 0: 'write the file' })
  // Over it, only its start, and none of Haiku's lines: they follow the whole command's lines.
  expect(big!.command.length).toBe(16_000)
  expect(big!.command.startsWith("cat > big.txt <<'EOF'\nxxx")).toBe(true)
  expect(big!.command.endsWith(COMMAND_CUT)).toBe(true)
  expect(big!.ai).toBeNull()
})

for (const heldKey of ['calls', 'saved'])
  test(`a write of ${heldKey} another mod holds keeps neither its command nor the later ones waiting`, async ($, on) => {
    const { clock, ids } = setUp(on, command => ({ result: { stdout: `out of ${command}\n`, stderr: '', interrupted: false } }))
    type Kept = { value: { calls: { command: string; status: string }[] } }
    let kept: Kept | null = null
    let release = () => {}
    let isHeld = false
    on('state.set', async (_, e, next) => {
      const w = e as { plugin: string; key: string; value: unknown }
      if (w.plugin !== 'shell-lens') return next(e)
      if (w.key === heldKey && !isHeld) {
        isHeld = true
        await new Promise<void>(resolve => (release = resolve))
      }
      const set = await next(e)
      if (w.key === 'saved' && (set as unknown as { value: { isSet: boolean } }).value.isSet) kept = w.value as Kept
      return set
    })
    await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
    const first = $.tool.call({ tool: 'Bash', command: 'echo one', description: 'First' })
    await clock.settle()
    expect(ids).toHaveLength(0)
    await clock.advance(1_000)
    expect(ids).toHaveLength(1)
    await first

    await $.tool.call({ tool: 'Bash', command: 'echo two', description: 'Second' })
    const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
    expect(await ui.find({ type: 'Text', text: /^out of echo two$/ })).toBeTruthy()
    await ui.unmount()

    // Let go, the held write puts nothing older over what came after it.
    release()
    await clock.settle()
    expect(kept!.value.calls.map(c => `${c.command}: ${c.status}`)).toEqual(['echo one: ok', 'echo two: ok'])
  })

test('a command that ends after /clear does not come back in the new conversation', async ($, on) => {
  let end = () => {}
  const { clock } = setUp(on, () => new Promise(resolve => (end = () => resolve({ result: { stdout: 'x\n', stderr: '', interrupted: false } }))))
  // /clear puts the state back to its defaults: read so until written again.
  let isCleared = false
  on('state.get', (_, e, next) => {
    const { plugin, key } = e as { plugin: string; key: string }
    return isCleared && plugin === 'shell-lens' && (key === 'calls' || key === 'saved') ? { value: { value: undefined, version: 0 } as never } : next(e)
  })
  const written: string[] = []
  on('state.set', (_, e, next) => {
    const w = e as { plugin: string; key: string; value: unknown }
    if (!isCleared || w.plugin !== 'shell-lens' || (w.key !== 'calls' && w.key !== 'saved')) return next(e)
    written.push(JSON.stringify(w.value))
    return { value: { isSet: true, version: 1 } as never }
  })
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  const running = $.tool.call({ tool: 'Bash', command: 'echo old', description: 'Old' })
  await clock.settle()
  isCleared = true
  end()
  await running
  expect(written.length > 0).toBe(true)
  expect(written.filter(value => value.includes('echo old'))).toEqual([])
})

test('commands that run at once never send the kept history back to an older list', async ($, on) => {
  setUp(on, command => ({ result: { stdout: `out of ${command}\n`, stderr: '', interrupted: false } }))
  type Kept = { value: { calls: { command: string; status: string; stdout: string }[] } }
  const writes: Kept[] = []
  on('state.set', (_, e, next) => {
    const w = e as { plugin: string; key: string; value: unknown }
    if (w.plugin === 'shell-lens' && w.key === 'saved') writes.push(w.value as Kept)
    return next(e)
  })
  // The kept history is slow to read once, so one command's changes overtake the other's.
  let reads = 0
  on('state.get', async (_, e, next) => {
    const { plugin, key } = e as { plugin: string; key: string }
    if (plugin === 'shell-lens' && key === 'saved' && ++reads === 3) await new Promise(r => setTimeout(() => r(undefined), 30))
    return next(e)
  })
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await Promise.all(['one', 'two'].map(n => $.tool.call({ tool: 'Bash', command: `echo ${n}`, description: n })))

  // Each write keeps every call the one before held, and none goes from finished back to running.
  const states = writes.map(w => Object.fromEntries(w.value.calls.map(c => [c.command, c.status])))
  states.slice(1).forEach((now, i) => {
    for (const [command, status] of Object.entries(states[i]!)) {
      expect(`${command}: ${now[command] ?? 'dropped'}`).not.toBe(`${command}: dropped`)
      expect(`${command}: ${status} then ${now[command]}`).not.toBe(`${command}: ok then running`)
    }
  })
  expect(writes.at(-1)!.value.calls.map(c => [c.command, c.status, c.stdout])).toEqual([
    ['echo one', 'ok', 'out of echo one\n'],
    ['echo two', 'ok', 'out of echo two\n'],
  ])
})

test('a command still running when the conversation closed comes back without a result', async ($, on) => {
  setUp(on, ok)
  const resume = restored(on)
  const call = {
    id: 'old1', agentId: null, description: 'Wait', command: 'sleep 5', startedAt: 500, endedAt: null, status: 'running',
    exitCode: null, stdout: '', stderr: '', note: '', backgroundPath: null, ai: null,
  }
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  Object.assign(resume, { saved: { shape: 'saved-1', value: { calls: [call], agents: {} } } })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ text: /^Running:/ })).toBeFalsy()
  expect(await ui.find({ type: 'Text', text: /Its result was not kept/ })).toBeTruthy()
  // Neither failed nor succeeded: its own icon, a neutral tone, and no time (it never ended here).
  expect((await ui.find({ type: 'Text', text: /^\?$/ }))?.props).toMatchObject({ color: 'inactive' })
  expect(await ui.find({ type: 'Text', text: /^✗$/ })).toBeFalsy()
  expect(await ui.find({ type: 'Text', text: /^—$/ })).toBeTruthy()
  expect(((await ui.find({ key: 'head-old1' }))?.props as { label?: string }).label).toBe('Wait · —')
  const red = (await ui.findAll({})).filter(el => {
    const props = el.props as { color?: string; borderColor?: string }
    return props.color === 'error' || props.borderColor === 'error'
  })
  expect(red).toHaveLength(0)
  await ui.unmount()
})

test('a history saved before the unknown status existed still resumes, its cut-off commands without a result', async ($, on) => {
  setUp(on, ok)
  const resume = restored(on)
  const cutOff = 'Its result was not kept: the conversation closed while it ran.'
  const call = (id: string, status: string, endedAt: number | null, note = '') => ({
    id, agentId: null, description: `Command ${id}`, command: `echo ${id}`, startedAt: 500, endedAt, status,
    exitCode: status === 'ok' ? 0 : null, stdout: '', stderr: '', note, backgroundPath: null, ai: null,
  })
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  // Older versions kept the history under these same tags: a command still running at the close as
  // it was, or, once resumed, as failed with the cut-off note.
  const kept = [call('a', 'ok', 900), call('b', 'running', null), call('c', 'error', 500, cutOff)]
  Object.assign(resume, { calls: { shape: 'calls-2', value: [] }, saved: { shape: 'saved-1', value: { calls: kept, agents: {} } } })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: /^3 commands · all agents · newest first$/ })).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /^Command a$/ })).toBeTruthy()
  expect(((await ui.find({ key: 'head-b' }))?.props as { label?: string }).label).toBe('Command b · —')
  expect(((await ui.find({ key: 'head-c' }))?.props as { label?: string }).label).toBe('Command c · —')
  expect(await ui.findAll({ type: 'Text', text: /^\?$/ })).toHaveLength(2)
  expect(await ui.find({ type: 'Text', text: /^✗$/ })).toBeFalsy()
  await ui.unmount()
})

test("a background command's output file is read again every 2 seconds, for 30 minutes", async ($, on) => {
  const { clock } = setUp(on, () => ({
    result: { stdout: '', stderr: '', interrupted: false, backgroundTaskId: 'b1', backgroundOutputPath: '/tmp/b1.out' },
  }))
  let file = 'starting\n'
  let reads = 0
  on('fs.read', (_, e, next) => {
    if ((e as { path: string }).path !== '/tmp/b1.out') return next(e)
    reads++
    return { value: file as never }
  })
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await $.tool.call({ tool: 'Bash', command: 'npm run dev', description: 'Start the dev server' })

  await clock.advance(2_000)
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: /^starting$/ })).toBeTruthy()
  file = 'starting\nready on :3000\n'
  await clock.advance(2_000)
  expect(await ui.find({ type: 'Text', text: /^ready on :3000$/ })).toBeTruthy()
  await ui.unmount()

  await clock.advance(30 * 60_000)
  const before = reads
  await clock.advance(10_000)
  expect(reads).toBe(before)
})

// Smaller things on the open card.

test('file paths in the output are links to the file, read from the folder the command ran in', async ($, on) => {
  setUp(on, () => ({ result: { stdout: 'src/app.ts:12:3 error\nsee https://example.com/a.ts\n', stderr: '', interrupted: false } }))
  await $.session.start({ cwd: '/repo', surface: 'terminal', isInteractive: true })
  await $.tool.call({ tool: 'Bash', command: 'tsc', description: 'Type-check' })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  const links = await ui.findAll({ type: 'Link' })
  expect(links.map(l => (l.props as { href: string }).href)).toEqual(['file:///repo/src/app.ts'])
  expect(links[0]!.text).toMatch(/src\/app\.ts$/)
  await ui.unmount()
})

test('Copy command is the open card’s main button', async ($, on) => {
  setUp(on, ok)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await $.tool.call({ tool: 'Bash', command: 'ls', description: 'List files' })
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  const copy = (await ui.findAll({ type: 'Button' })).find(b => /^copy-/.test(String((b.props as { key?: string }).key)))!
  expect((copy.props as { variant?: string }).variant).toBe('primary')
  await ui.unmount()
})

test('the in-app pane has no Expand button: only a multiplexer shows a command large', async ($, on) => {
  const { ids } = setUp(on, () => ({ result: { stdout: '', stderr: '', interrupted: false } }))
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await $.tool.call({ tool: 'Bash', command: 'ls', description: 'Show the files' })

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ key: `copy-${ids[0]}` })).toBeTruthy()
  expect(await ui.find({ key: `expand-${ids[0]}` })).toBeFalsy()
  await ui.unmount()
})
