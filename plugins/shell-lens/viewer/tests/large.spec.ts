import { describe, expect, test } from 'bun:test'
import { renderToString } from 'ink'
import { createElement as el } from 'react'

import { breakdowns } from '../../hooks/card'
import type { BashCall, ViewerAction } from '../../types'
import { App } from '../src/app'
import { drawLargeOnce, LargeView } from '../src/large'
import { blocksOf, headlinesOf, verdictOf } from '../src/reading'
import { withDefaults, type ViewerState } from '../src/view'
import { ESCAPES, KEY, mounted } from './mounted'

const call = (command: string, more: Partial<BashCall> = {}): BashCall => ({
  id: 'a', agentId: null, description: 'Count the lines', command, startedAt: 0, endedAt: 1200, status: 'ok', exitCode: null,
  stdout: '', stderr: '', note: '', backgroundPath: null, ai: null, ...more,
})
const stateOf = (one: BashCall, more: Partial<ViewerState> = {}) => withDefaults({ cwd: '/repo', calls: [one], now: 2000, ...more })
const read = (command: string, skipped = 0) => blocksOf(breakdowns(1)('a', command), null, skipped)
const draw = (state: ViewerState, columns: number) => renderToString(drawLargeOnce(state, 'a', columns), { columns }).replace(ESCAPES, '')
const settled = () => new Promise(done => setTimeout(done, 60))

const SCRIPT = `cd /repo/app && git ls-files . | xargs wc -l && cat package.json; echo "--- flag ---"; grep -rn flag hooks`

describe('what a command is read as', () => {
  test('a pipeline is one block, numbered, with what it waits for, and a separator is a title', () => {
    const blocks = read(SCRIPT, 1)
    expect(blocks.map(b => (b.kind === 'pipeline' ? `${b.number} ${b.lead}|${b.parts.length}` : b.kind))).toEqual(['1 |2', '2 if 1 worked|1', 'title', '3 |1'])
    expect(blocks[0]).toMatchObject({ parts: [{ code: 'git ls-files .' }, { code: '| xargs wc -l' }] })
  })

  test("a heredoc's lines are what its command is fed", () => {
    const [block] = read("cat > notes.txt <<'EOF'\none\ntwo\nEOF")
    expect(block).toMatchObject({ kind: 'pipeline', parts: [{ input: ['one', 'two'] }] })
  })

  test('a loop keeps the line that opens it apart from the command before', () => {
    const blocks = read('echo start\nfor f in *.ts; do\n  wc -l "$f"\ndone')
    expect(JSON.stringify(blocks[0])).not.toContain('for f')
    expect(JSON.stringify(blocks)).toContain('  wc -l \\"$f\\"')
  })

  test("Haiku's lines take the steps' words, each on its own, marked", () => {
    const command = 'git log --oneline | head -3'
    const [block] = blocksOf(breakdowns(1)('b', command), { 0: 'Prints the history.', 1: 'Keeps three lines.' }, 0)
    expect(block?.kind === 'pipeline' && headlinesOf(block.parts)).toEqual([
      { text: 'Prints the history.', isHaiku: true },
      { text: 'Keeps three lines.', isHaiku: true },
    ])
  })

  test("the glossary's words for a pipeline make one sentence", () => {
    const [block] = read('ls | wc -l')
    expect(block?.kind === 'pipeline' && headlinesOf(block.parts)).toEqual([{ text: 'List files, then count', isHaiku: false }])
  })
})

describe('how it went, in a line', () => {
  test.each([
    [call('ls', { stdout: 'a\nb\n' }), '✓ Worked · 2 lines, last: b'],
    [call('true'), '✓ Worked · printed nothing'],
    [call('python3 x.py | head', { stdout: "Traceback\nKeyError: 'id'\n" }), "⚠ Exit 0, but the output reports an error · KeyError: 'id'"],
    [call('cat x', { status: 'error', exitCode: 1, stderr: 'cat: x: No such file or directory\n' }), '✗ Failed (exit 1) · cat: x: No such file or directory'],
    [call('sleep 9', { status: 'running', endedAt: null }), '◐ Still running'],
    [call('rm -rf x', { status: 'denied' }), '⊘ Denied: it never ran'],
  ])('%#', (one, said) => expect(verdictOf(one).text).toBe(said))
})

describe('the large view', () => {
  const one = call(SCRIPT, { stdout: 'total 52\n--- flag ---\nhooks/a.ts:1: flag\n' })

  test('says the words, then the code, with what it printed beside them on a wide terminal', () => {
    const rows = draw(stateOf(one), 160).split('\n')
    expect(rows.find(r => r.includes('WHAT IT DOES'))).toContain('WHAT IT PRINTED')
    const words = rows.findIndex(r => r.includes('List tracked files, then'))
    expect(rows.slice(words + 1).join('\n')).toContain('│ git ls-files .')
    expect(rows.join('\n')).toContain('in app')
    expect(rows.join('\n')).toContain('↓ only if 1 worked')
    expect(rows.join('\n')).toContain('── flag ──')
  })

  test('puts the output under the steps on a narrow terminal', () => {
    const rows = draw(stateOf(one), 80).split('\n')
    expect(rows.findIndex(r => r.includes('WHAT IT PRINTED'))).toBeGreaterThan(rows.findIndex(r => r.includes('WHAT IT DOES')) + 3)
  })

  test('says when its command is no longer kept', () => {
    expect(draw(withDefaults({ calls: [] }), 80)).toContain('no longer kept')
  })

  const open = async (state: ViewerState, rows = 16, columns = 160) => {
    const actions: ViewerAction[] = []
    const drawn = mounted(el(LargeView, { state, id: 'a', act: action => actions.push(action) }), rows, columns)
    let isClosed = false
    void drawn.app.waitUntilExit().then(() => (isClosed = true))
    await settled()
    const press = async (key: string, times = 1) => {
      for (let i = 0; i < times; i++) {
        drawn.stdin.write(key)
        await settled()
      }
    }
    return { ...drawn, actions, press, isClosed: () => isClosed }
  }

  test.each(['q', KEY.escape])('%j closes it', async key => {
    const view = await open(stateOf(one))
    await view.press(key)
    expect(view.isClosed()).toBe(true)
  })

  test('c asks the mod to copy the command', async () => {
    const view = await open(stateOf(one))
    await view.press('c')
    expect(view.actions).toEqual([{ kind: 'copy', id: 'a' }])
    view.app.unmount()
  })

  test('scrolled to the end of the steps, a short output stays in sight', async () => {
    const view = await open(stateOf(one))
    expect(view.last()).toMatch(/↓ \d+ more/)
    await view.press(KEY.pageDown, 4)
    expect(view.last()).not.toContain('List tracked files')
    expect(view.last()).toContain('Search text for a pattern')
    expect(view.last()).toContain('total 52')
    expect(view.last()).not.toMatch(/↓ \d+ more/)
    view.app.unmount()
  })

  test('on a narrow terminal, each line of the output keeps a row of its own', async () => {
    const view = await open(stateOf(call(SCRIPT, { stdout: 'first line\nsecond line\n' })), 16, 80)
    await view.press(KEY.pageDown, 6)
    const rows = view.last().split('\n').map(r => r.trim())
    expect(rows).toContain('first line')
    expect(rows).toContain('second line')
    view.app.unmount()
  })

  test('o shows a long heredoc whole', async () => {
    const body = Array.from({ length: 9 }, (_, i) => `entry ${i + 1}`).join('\n')
    const view = await open(stateOf(call(`cat > notes.txt <<'EOF'\n${body}\nEOF`)), 30)
    expect(view.last()).toContain('… 6 more lines')
    await view.press('o')
    expect(view.last()).toContain('entry 9')
    view.app.unmount()
  })
})

describe('asking for it from the pane', () => {
  const folded = call('ls', { id: 'b', description: 'Older' })
  const newest = call('pwd', { description: 'Newest' })

  const pane = async (canExpand: boolean) => {
    const actions: ViewerAction[] = []
    const state = withDefaults({ cwd: '/repo', calls: [newest, folded], now: 2000, canExpand })
    const drawn = mounted(el(App, { state, act: action => actions.push(action) }))
    await settled()
    const press = async (key: string) => {
      drawn.stdin.write(key)
      await settled()
    }
    return { ...drawn, actions, press }
  }

  test('e expands the open card, and a folded row too', async () => {
    const { press, actions, last, app } = await pane(true)
    expect(last()).toContain('e: Expand')
    await press('e')
    await press(KEY.down)
    await press('e')
    expect(actions).toEqual([{ kind: 'expand', id: 'a' }, { kind: 'expand', id: 'b' }])
    app.unmount()
  })

  test('where nothing can show it large, there is no button and e does nothing', async () => {
    const { press, actions, last, app } = await pane(false)
    expect(last()).not.toContain('Expand')
    await press('e')
    await press(KEY.down)
    await press('e')
    expect(actions).toEqual([])
    app.unmount()
  })
})
