import { describe, expect, test } from 'bun:test'
import { spawnSync } from 'node:child_process'
import { EventEmitter } from 'node:events'
import { join } from 'node:path'
import { render, renderToString } from 'ink'
import { createElement as el, type ReactElement } from 'react'

import { App, Live } from '../src/app'
import { highlight } from '../src/highlight'
import { screen, type ViewerState } from '../src/view'
import fixture from './fixture.json'

const STATE = fixture as ViewerState
const ESCAPES = /\x1b\[[0-9;]*m|\x1b\]8;;[^\x07]*\x07/g
const ID = { haiku: 'toolu_haiku', running: 'toolu_running', multi: 'toolu_multi', failed: 'toolu_failed', agent: 'toolu_agent', delete: 'toolu_delete' }

const raw = (state: ViewerState, columns: number, open: 'newest' | 'all' = 'newest') => {
  // The newest card is open by default: flipping the others opens them.
  const flippedIds = open === 'all' ? state.calls.slice(1).map(c => c.id) : []
  return renderToString(screen(state, { columns, now: state.now, person: { flippedIds, fullIds: [] } }), { columns })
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
    expect(text).toMatch(/git log --oneline -20 +lists the last 20 commits, one line each ✦/)
    expect(text).toMatch(/\| awk '\{print \$1\}' +keeps each commit's hash ✦/)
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
  // Its longest line is 22 columns; the card's border and padding take 4, the gap 2.
  const lineOf = (columns: number) => cardOf(draw(only(ID.multi), columns), 'Rebase on main')

  test('keeps each explanation beside its line while 30 columns are left for it', () => {
    expect(lineOf(58).some(l => /git fetch origin +git fetch: download remote/.test(l))).toBe(true)
  })

  test('moves the explanations under their line with fewer', () => {
    const lines = lineOf(57)
    const at = lines.findIndex(l => /│ git fetch origin +│/.test(l))
    expect(at).toBeGreaterThan(-1)
    expect(lines[at + 1]).toMatch(/│ {6}git fetch: download remote commits/)
  })
})

test('a long title is cut inside the card, the marks at its right kept whole', () => {
  const text = draw(only(ID.haiku, ID.multi), 50)
  expect(cardOf(text, 'Show the files')[0]).toMatch(/the last \S+… │$/)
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

// The app in a terminal of 100 by 60 that keeps each frame it is sent.
const live = (state: ViewerState) => mounted(el(App, { state }))
const mounted = (node: ReactElement) => {
  const stdout = Object.assign(new EventEmitter(), {
    columns: 100,
    rows: 60,
    isTTY: true,
    frames: [] as string[],
    write(frame: string) {
      this.frames.push(frame)
      return true
    },
  })
  const app = render(node, { stdout: stdout as never, debug: true, interactive: true, patchConsole: false })
  return { stdout, app, last: () => stdout.frames.at(-1)!.replace(ESCAPES, '') }
}

test('resizing the terminal redraws at the new width', async () => {
  const { stdout, app, last } = live(only(ID.multi))
  expect(last()).toMatch(/git fetch origin +git fetch: download remote commits/)
  stdout.columns = 40
  stdout.emit('resize')
  await new Promise(done => setTimeout(done, 50))
  expect(last()).not.toMatch(/git fetch origin +git fetch/)
  expect(last()).toMatch(/│ {6}git fetch: download remote/)
  app.unmount()
})

test("elapsed times count from the mod's clock, not this machine's", () => {
  const { app, last } = live(only(ID.running))
  expect(last()).toMatch(/◐ +5\.0s Build the app/)
  app.unmount()
})

test('a live viewer waits for the first state, then draws each one it gets', async () => {
  let draw: (state: ViewerState) => void = () => undefined
  const { app, last } = mounted(el(Live, { feed: set => (draw = set) }))
  expect(last()).toContain('Waiting for Claude Code…')
  draw(only(ID.failed))
  await new Promise(done => setTimeout(done, 50))
  expect(last()).toContain('1 command · all agents · newest first')
  draw(only(ID.failed, ID.delete))
  await new Promise(done => setTimeout(done, 50))
  expect(last()).toContain('2 commands · all agents · newest first')
  app.unmount()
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
