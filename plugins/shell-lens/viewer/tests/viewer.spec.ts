import { describe, expect, test } from 'bun:test'
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
import { renderToString } from 'ink'
import { createElement as el } from 'react'

import type { ViewerAction } from '../../types'
import { App, Live } from '../src/app'
import { highlight } from '../src/highlight'
import { MOUSE_OFF, MOUSE_ON, mouseReader, type MouseEvent } from '../src/mouse'
import { screen, withDefaults, type ViewerState } from '../src/view'
import fixture from './fixture.json'
import { ESCAPES, KEY, mounted } from './mounted'

const STATE = withDefaults(fixture as Partial<ViewerState>)
const ID = { haiku: 'toolu_haiku', running: 'toolu_running', multi: 'toolu_multi', failed: 'toolu_failed', agent: 'toolu_agent', delete: 'toolu_delete' }

const raw = (state: ViewerState, columns: number, open: 'newest' | 'all' = 'newest') => {
  // The newest card is open by default: flipping the others opens them.
  const flippedIds = open === 'all' ? state.calls.slice(1).map(c => c.id) : []
  return renderToString(screen({ ...state, flippedIds }, { columns, now: state.now }), { columns })
}
const draw = (state: ViewerState, columns: number, open?: 'newest' | 'all') => raw(state, columns, open).replace(ESCAPES, '')

// The card of one call, from its border's top to its bottom.
const cardOf = (text: string, title: string) => {
  const lines = text.split('\n')
  const head = lines.findIndex(l => l.includes(title))
  const end = lines.findIndex((l, i) => i > head && l.startsWith('╰'))
  return lines.slice(head, end + 1)
}

const only = (...ids: string[]): ViewerState => ({ ...STATE, calls: STATE.calls.filter(c => ids.includes(c.id)) })

describe('the fixture', () => {
  test('draws each kind of command, opened', () => {
    const text = draw(STATE, 100, 'all')
    expect(text).toContain('6 commands · all agents · 1 running · newest first')
    expect(cardOf(text, 'Remove the old build')[0]).toContain('▲ DELETE')
    expect(text).toContain('⑂ Explore: Find the argument parser')
    expect(cardOf(text, 'Read the missing config')[0]).toMatch(/✗ .*exit 1/)
    expect(text).toContain('No such file or directory')
    expect(cardOf(text, 'Build the app').join('\n')).toContain('Running: its output shows here when it ends.')
    expect(text).toMatch(/git log --oneline -20 +│ lists the last 20 commits, one line each ✦/)
    expect(text).toMatch(/\| awk '\{print \$1\}' +│ keeps each commit's hash ✦/)
  })

  test('keeps the marks on folded rows: delete, subagent, exit, running', () => {
    const rows = draw(STATE, 100).split('\n')
    const row = (title: string) => rows.find(l => l.includes(title)) ?? ''
    expect(row('Remove the old build')).toContain('▲ DELETE')
    expect(row('Find where arguments are parsed')).toContain('⑂ Explore')
    expect(row('Read the missing config')).toMatch(/✗ .*exit 1/)
    expect(row('Build the app')).toMatch(/◐ +5\.0s/)
    expect(rows.filter(l => l.startsWith('╭'))).toHaveLength(1)
  })

  test('shows a subagent view with its way back', () => {
    const text = draw({ ...only(ID.agent), view: { agentId: 'agent_explore' } }, 100)
    expect(text).toContain('1 command · Explore: Find the argument parser · newest first')
    expect(text).toContain('b: Back to main')
  })

  test('says how to start while no command has run', () => {
    expect(draw({ ...STATE, calls: [] }, 100)).toContain('No shell commands yet.')
  })
})

describe('a multi-line command', () => {
  // Its longest line is 22 columns; the card's border and padding take 4, the line numbers 3, the rule 3.
  const lineOf = (columns: number) => cardOf(draw(only(ID.multi), columns), 'Rebase on main')

  test('keeps each explanation beside its line while 30 columns are left for it', () => {
    expect(lineOf(62).some(l => /git fetch origin +│ download remote/.test(l))).toBe(true)
  })

  test('moves the explanations under their line with fewer', () => {
    const lines = lineOf(61)
    const at = lines.findIndex(l => /│ 1  git fetch origin +│/.test(l))
    expect(at).toBeGreaterThan(-1)
    expect(lines[at + 1]).toMatch(/│ {6}│ download remote commits/)
  })
})

test('an open card shows its title whole; a folded row is cut, the marks at its right kept', () => {
  const text = draw(only(ID.haiku, ID.multi), 50)
  expect(cardOf(text, 'Show the files').slice(0, 2).join('\n')).toMatch(/non-merge │\n│ +commits +│/)
  expect(text.split('\n').find(l => l.includes('Rebase on'))).toMatch(/Rebase on .*\S… +▲ REWRITE$/)
})

test('a path in the output is a hyperlink to the file', () => {
  expect(raw(only(ID.failed), 100)).toContain('\x1b]8;;file:///work/app/config/missing.json\x07config/missing.json\x1b]8;;\x07')
})

test('shell is coloured by token: keywords, built-ins, strings, variables, comments', () => {
  const tokens = highlight('if true; then echo "hi $USER" $HOME; fi # done').filter(t => t.text.trim() !== '')
  expect(tokens).toEqual([
    { text: 'if', color: 'magenta' },
    { text: 'true', color: 'blue' },
    { text: ';' },
    { text: 'then', color: 'magenta' },
    { text: 'echo', color: 'blue' },
    { text: '"hi $USER"', color: 'green' },
    { text: '$HOME', color: 'cyan' },
    { text: ';' },
    { text: 'fi', color: 'magenta' },
    { text: '# done', dim: true },
  ])
})

// The app in a terminal of 100 by 60.
const live = (state: ViewerState) => mounted(el(App, { state, act: () => undefined }))

test('resizing the terminal redraws at the new width', async () => {
  const { stdout, app, last } = live(only(ID.multi))
  expect(last()).toMatch(/git fetch origin +│ download remote commits/)
  stdout.columns = 40
  stdout.emit('resize')
  await new Promise(done => setTimeout(done, 50))
  expect(last()).not.toMatch(/git fetch origin +│ download/)
  expect(last()).toMatch(/│ {6}│ download remote/)
  app.unmount()
})

test("elapsed times count from the mod's clock, not this machine's", () => {
  const { app, last } = live(only(ID.running))
  expect(last()).toMatch(/◐ +5\.0s Build the app/)
  app.unmount()
})

test('a live viewer waits for the first state, then draws each one it gets', async () => {
  let draw: (state: ViewerState) => void = () => undefined
  const { app, last } = mounted(el(Live, { feed: set => (draw = set), act: () => undefined }))
  expect(last()).toContain('Waiting for Claude Code…')
  draw(only(ID.failed))
  await new Promise(done => setTimeout(done, 50))
  expect(last()).toContain('1 command · all agents · newest first')
  draw(only(ID.failed, ID.delete))
  await new Promise(done => setTimeout(done, 50))
  expect(last()).toContain('2 commands · all agents · newest first')
  app.unmount()
})

const ESCAPE_FLUSH_MS = 60

// The viewer with a keyboard, its mod answering folds and full outputs as hooks/register.tsx does.
const keyboard = async (first: ViewerState, rows?: number) => {
  let state = first
  let draw: (state: ViewerState) => void = () => undefined
  const actions: ViewerAction[] = []
  const flip = (ids: string[], id: string) => (ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id])
  const settled = () => new Promise(done => setTimeout(done, ESCAPE_FLUSH_MS))
  const show = async (next: ViewerState) => {
    draw((state = next))
    await settled()
  }
  const act = (action: ViewerAction) => {
    actions.push(action)
    if (action.kind === 'toggle') draw((state = { ...state, flippedIds: flip(state.flippedIds, action.id) }))
    if (action.kind === 'full') draw((state = { ...state, fullIds: flip(state.fullIds, action.id) }))
  }
  const { stdin, stdout, app, last } = mounted(el(Live, { feed: set => (draw = set), act }), rows)
  await show(first)
  const send = async (text: string) => {
    stdin.write(text)
    await settled()
  }
  return {
    actions,
    modes: stdout.modes,
    send,
    // Where the terminal shows this text, pressed and let go.
    click: async (text: string) => {
      const lines = last().split('\n')
      const y = lines.findIndex(l => l.includes(text))
      if (y < 0) throw new Error(`not on the screen: ${text}`)
      const at = `${lines[y]!.indexOf(text) + 1};${y + 1}`
      await send(`\x1b[<0;${at}M\x1b[<0;${at}m`)
    },
    app,
    last,
    show,
    press: async (...keys: string[]) => {
      for (const key of keys) await send(key)
    },
    // The row the focus bar is on.
    focused: () => last().split('\n').find(l => l.includes('▌')) ?? '',
  }
}

describe('the keys', () => {
  test('the arrows go from row to row, Enter opens and folds the one they are on', async () => {
    const { press, focused, actions, last, app } = await keyboard(only(ID.haiku, ID.multi, ID.failed))
    expect(focused()).toContain('Show the files')
    await press(KEY.down)
    expect(focused()).toContain('Rebase on main')
    await press(KEY.enter)
    expect(cardOf(last(), 'Rebase on main').join('\n')).toContain('c: Copy command')
    await press(KEY.enter, KEY.up)
    expect(focused()).toContain('Show the files')
    expect(actions).toEqual([{ kind: 'toggle', id: ID.multi }, { kind: 'toggle', id: ID.multi }])
    app.unmount()
  })

  test('keys read at once each count, as when an arrow is held down', async () => {
    const { press, focused, app } = await keyboard(STATE)
    await press(KEY.down.repeat(5))
    expect(focused()).toContain(STATE.calls[5]!.description)
    await press(KEY.up.repeat(3))
    expect(focused()).toContain(STATE.calls[2]!.description)
    app.unmount()
  })

  test('c, o and x act on the selected open card, whose buttons show them; c on a folded row too', async () => {
    const long = { ...STATE.calls.find(c => c.id === ID.haiku)!, stdout: Array.from({ length: 20 }, (_, i) => `line ${i}`).join('\n') }
    const { press, actions, last, app } = await keyboard({ ...STATE, calls: [long, ...only(ID.multi).calls] })
    expect(last()).toContain('o: Full output')
    expect(last()).toContain('… 5 more lines …')
    expect(last()).not.toMatch(/line 7\b/)
    await press('o')
    expect(last()).toMatch(/line 7\b/)
    expect(last()).toContain('o: Fold output')
    await press('c', 'x', 'o', 'c', KEY.down, 'x', 'c')
    expect(actions).toEqual([
      { kind: 'full', id: ID.haiku },
      { kind: 'copy', id: ID.haiku },
      { kind: 'toggle', id: ID.haiku },
      { kind: 'copy', id: ID.haiku },
      { kind: 'copy', id: ID.multi },
    ])
    app.unmount()
  })

  test("a opens the subagent of the selected row, which shows the key; on Claude's own it does nothing", async () => {
    const { press, focused, actions, app } = await keyboard(only(ID.haiku, ID.agent))
    await press('a', KEY.down)
    expect(focused()).toContain('a: ⑂ Explore')
    await press('a')
    expect(actions).toEqual([{ kind: 'agent', agentId: 'agent_explore' }])
    app.unmount()
  })

  test('a letter read with an arrow acts on the row the arrow went to, as when read after it', async () => {
    const long = { ...STATE.calls.find(c => c.id === ID.haiku)!, stdout: Array.from({ length: 20 }, (_, i) => `line ${i}`).join('\n') }
    const agent = STATE.calls.find(c => c.id === ID.agent)!
    const folded = { ...STATE, calls: [long, agent], canExpand: true }
    const opened = { ...folded, flippedIds: [ID.agent] }
    const cases: [ViewerState, string, ViewerAction[]][] = [
      [folded, 'x', []],
      [folded, 'o', []],
      [folded, 'c', [{ kind: 'copy', id: ID.agent }]],
      [folded, 'e', [{ kind: 'expand', id: ID.agent }]],
      [folded, 'a', [{ kind: 'agent', agentId: 'agent_explore' }]],
      [opened, 'x', [{ kind: 'toggle', id: ID.agent }]],
      [opened, 'c', [{ kind: 'copy', id: ID.agent }]],
      [opened, 'e', [{ kind: 'expand', id: ID.agent }]],
    ]
    for (const [state, letter, expected] of cases)
      for (const reads of [[KEY.down + letter], [KEY.down, letter]]) {
        const { press, focused, actions, app } = await keyboard(state)
        await press(...reads)
        expect(focused()).toContain(agent.description)
        expect({ letter, reads: reads.length, actions }).toEqual({ letter, reads: reads.length, actions: expected })
        app.unmount()
      }
  })

  test('b asks for the main conversation from a subagent view alone', async () => {
    const { press, show, actions, app } = await keyboard(only(ID.agent))
    await press('b')
    expect(actions).toEqual([])
    await show({ ...only(ID.agent), view: { agentId: 'agent_explore' } })
    await press('b')
    expect(actions).toEqual([{ kind: 'back' }])
    app.unmount()
  })

  test('Esc gives the keyboard back, q ends the viewer', async () => {
    const { press, actions, app } = await keyboard(only(ID.haiku))
    await press(KEY.escape)
    expect(actions).toEqual([{ kind: 'leave' }])
    await press('q')
    await app.waitUntilExit()
  })

  test('what an action came to shows in place of the keys, then the keys again', async () => {
    const { show, last, app } = await keyboard(only(ID.haiku))
    expect(last()).toContain('q: close')
    await show({ ...only(ID.haiku), notice: { id: 1, text: 'Command copied' } })
    expect(last()).toContain('Command copied')
    expect(last()).not.toContain('q: close')
    await new Promise(done => setTimeout(done, 2_000))
    expect(last()).toContain('q: close')
    app.unmount()
  })
})

describe('in a pane too short for the cards', () => {
  const HEADER = /^\d+ commands? · /

  test('the header and the keys stay put while the arrows scroll through the open card', async () => {
    const { press, last, focused, app } = await keyboard(only(ID.haiku, ID.multi, ID.failed), 8)
    const isFramed = () => HEADER.test(last()) && last().split('\n').at(-1)!.includes('q: close')
    expect(isFramed()).toBe(true)
    expect(focused()).toContain('Show the files')
    await press(KEY.down, KEY.down)
    expect(isFramed()).toBe(true)
    expect(focused()).toBe('')
    for (let n = 0; n < 40 && focused() === ''; n++) await press(KEY.down)
    expect(focused()).toContain('Rebase on main')
    app.unmount()
  })

  test('the page keys scroll by a page, the keyboard staying on a card in view', async () => {
    const { press, last, app } = await keyboard(only(ID.haiku, ID.multi, ID.failed), 8)
    await press(KEY.pageDown, KEY.pageDown, KEY.pageDown, KEY.pageDown, KEY.pageDown)
    expect(last()).toContain('Read the missing config')
    expect(last()).not.toContain('Show the files')
    expect(last()).toContain('c: Copy command')
    await press(KEY.pageUp, KEY.pageUp, KEY.pageUp, KEY.pageUp, KEY.pageUp)
    expect(last()).toContain('Show the files')
    app.unmount()
  })

  test('opening the last row scrolls to its card', async () => {
    const { press, last, app } = await keyboard({ ...only(ID.haiku, ID.multi, ID.failed), flippedIds: [ID.haiku] }, 8)
    await press(KEY.down, KEY.down, KEY.enter)
    expect(last().split('\n')[1]).toMatch(/^╭/)
    expect(last()).toContain('Read the missing config')
    app.unmount()
  })

  test('a new command leaves the keyboard on the row it was on, or on the newest when it was there', async () => {
    const { press, show, focused, app } = await keyboard(only(ID.multi, ID.failed))
    await show(only(ID.haiku, ID.multi, ID.failed))
    expect(focused()).toContain('Show the files')
    await press(KEY.down, KEY.down)
    await show(STATE)
    expect(focused()).toContain('Read the missing config')
    app.unmount()
  })
})

describe('the mouse', () => {
  const WHEEL = { up: '\x1b[<64;5;5M', down: '\x1b[<65;5;5M' }

  test('its reports are read whole, in pieces, or among keys; other buttons and releases are not', () => {
    const events: MouseEvent[] = []
    const read = mouseReader(event => events.push(event))
    for (const piece of ['c\x1b[<0;3;4Mx', '\x1b', '[<0;1', '2;7M\x1b[<0;12;7m', '\x1b[<2;1;1M\x1b[A', '\x1b[<64;1;1M\x1b[<65;1;1M']) read(piece)
    expect(events).toEqual([
      { kind: 'press', x: 2, y: 3 },
      { kind: 'press', x: 11, y: 6 },
      { kind: 'wheel', direction: -1 },
      { kind: 'wheel', direction: 1 },
    ])
  })

  test('a click opens a row and folds it, the keyboard following', async () => {
    const { click, focused, actions, last, app } = await keyboard(only(ID.haiku, ID.multi, ID.failed))
    await click('Rebase on main')
    expect(focused()).toContain('Rebase on main')
    expect(cardOf(last(), 'Rebase on main').join('\n')).toContain('c: Copy command')
    await click('Rebase on main')
    expect(actions).toEqual([{ kind: 'toggle', id: ID.multi }, { kind: 'toggle', id: ID.multi }])
    app.unmount()
  })

  test('a click on a button does what its key does, the space beside it nothing', async () => {
    const long = { ...STATE.calls.find(c => c.id === ID.haiku)!, stdout: Array.from({ length: 20 }, (_, i) => `line ${i}`).join('\n') }
    const { click, send, actions, last, app } = await keyboard({ ...STATE, calls: [long] })
    const y = last().split('\n').findIndex(l => l.includes('Full output')) + 1
    await send(`\x1b[<0;60;${y}M`)
    expect(actions).toEqual([])
    await click('Full output')
    await click('Copy command')
    await click('Collapse')
    expect(actions).toEqual([
      { kind: 'full', id: ID.haiku },
      { kind: 'copy', id: ID.haiku },
      { kind: 'toggle', id: ID.haiku },
    ])
    app.unmount()
  })

  test("a click on a subagent's tag offers its conversation, on the way back the main one", async () => {
    const { click, show, actions, app } = await keyboard(only(ID.haiku, ID.agent))
    await click('⑂ Explore')
    await show({ ...only(ID.agent), view: { agentId: 'agent_explore' } })
    await click('Back to main')
    expect(actions).toEqual([{ kind: 'agent', agentId: 'agent_explore' }, { kind: 'back' }])
    app.unmount()
  })

  test('the wheel scrolls under the header, and a click lands on what is shown there', async () => {
    const { send, click, actions, last, app } = await keyboard(only(ID.haiku, ID.multi, ID.failed), 8)
    const top = last()
    await send(WHEEL.down)
    expect(last().split('\n')[1]).toBe(top.split('\n')[4]!)
    expect(last().split('\n')[0]).toBe(top.split('\n')[0]!)
    await send(WHEEL.up)
    expect(last()).toBe(top)
    await send(WHEEL.down.repeat(20))
    await click('Read the missing config')
    expect(actions).toEqual([{ kind: 'toggle', id: ID.failed }])
    expect(last().split('\n')[1]).toMatch(/^╭/)
    app.unmount()
  })

  test('a button scrolled out of view is not pressed through the header or the keys', async () => {
    const { send, actions, app } = await keyboard({ ...STATE, flippedIds: STATE.calls.slice(1).map(c => c.id) }, 8)
    const clicks = [1, 8].flatMap(row => [3, 6, 20, 40].map(column => `\x1b[<0;${column};${row}M`)).join('')
    for (let n = 0; n < 12; n++) {
      await send(clicks)
      await send(WHEEL.down)
    }
    expect(actions).toEqual([])
    app.unmount()
  })

  test('its reports are asked for while the viewer runs, and no longer once it ends', async () => {
    const { modes, app } = await keyboard(only(ID.haiku))
    expect(modes).toEqual([MOUSE_ON])
    app.unmount()
    await app.waitUntilExit()
    expect(modes).toEqual([MOUSE_ON, MOUSE_OFF])
  })
})

describe('the bundle', () => {
  const bundle = join(import.meta.dir, '..', 'viewer.js')
  for (const runtime of ['bun', 'node']) {
    test(`draws the fixture under ${runtime}`, () => {
      const ran = spawnSync(runtime, [bundle, join(import.meta.dir, 'fixture.json')], { encoding: 'utf8', env: { ...process.env, COLUMNS: '100' } })
      expect(ran.stderr).toBe('')
      expect(ran.status).toBe(0)
      const text = ran.stdout.replace(ESCAPES, '')
      expect(text).toContain('6 commands · all agents · 1 running · newest first')
      expect(text).toContain('▲ DELETE')
      expect(text).toContain('⑂ Explore')
      expect(text).toMatch(/lists the last 20 commits, one line each ✦/)
      expect(text).toMatch(/◐ +5\.0s Build the app/)
    })
  }

  test('says how to run it when given no state', () => {
    const ran = spawnSync('node', [bundle], { encoding: 'utf8' })
    expect(ran.status).toBe(2)
    expect(ran.stderr).toContain('Usage: viewer.js <state.json>')
  })
})
