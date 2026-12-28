import { describe, expect, test } from 'claude-code/testing'

import { detectHost } from '../hooks/hosts'
import { herdr } from '../hooks/hosts/herdr'
import { herdrApp } from '../hooks/hosts/herdr-app'
import type { $ } from '../hooks/hosts/host'
import { tmux } from '../hooks/hosts/tmux'

// Each multiplexer against a fake of its commands, whose answers are those the real ones gave
// (tmux 3.8a, Herdr 0.9.5, Herdr's app 0.1.21).

const VIEWER = ['/usr/bin/node', '/my plugins/viewer.js', '/tmp/bridge.sock']
const DATA = '/data/shell-lens'

type Ran = { exitCode: number; stdout: string; stderr: string }
const ok = (stdout: unknown = ''): Ran => ({ exitCode: 0, stdout: typeof stdout === 'string' ? stdout : JSON.stringify(stdout), stderr: '' })
const fail = (stderr = '', exitCode = 1): Ran => ({ exitCode, stdout: '', stderr })

const fake = (env: Record<string, string>, reply: (argv: string[]) => Ran | Promise<Ran>, files: Record<string, () => string> = {}) => {
  const runs: string[][] = []
  const $ = {
    env: { get: async (name: string) => env[name] },
    process: {
      run: async (argv: string[]) => {
        runs.push(argv)
        return reply(argv)
      },
    },
    clock: { sleep: async () => undefined },
    fs: { read: async (path: string) => files[path]!() },
  } as unknown as $
  return { $, runs }
}

describe('tmux', () => {
  const ENV = { TMUX: '/tmp/tmux-501/default,4242,0', TMUX_PANE: '%0' }
  const AT = ['tmux', '-S', '/tmp/tmux-501/default']

  test('splits right of Claude Code at 35%, the keyboard kept, the command as words', async () => {
    const { $, runs } = fake(ENV, argv => ok(argv.includes('split-window') ? '%5\n' : ''))
    const host = await tmux($)

    expect(await host!.open(VIEWER, DATA)).toBe('%5')
    expect(runs).toEqual([
      [...AT, 'split-window', '-h', '-d', '-l', '35%', '-t', '%0', '-c', DATA, '-P', '-F', '#{pane_id}', '--', ...VIEWER],
      [...AT, 'set-option', '-p', '-t', '%5', 'remain-on-exit', 'off'],
    ])
  })

  test('a refused split opens nothing', async () => {
    const { $, runs } = fake(ENV, () => fail('no space for new pane'))
    expect(await (await tmux($))!.open(VIEWER, DATA)).toBe(null)
    expect(runs).toHaveLength(1)
  })

  test('a pane is there when tmux names it, gone on its empty line, unknown when it does not answer', async () => {
    let answered = ok('%5\n')
    const { $ } = fake(ENV, () => answered)
    const host = (await tmux($))!
    const seen = [await host.has('%5')]
    answered = ok('\n')
    seen.push(await host.has('%5'))
    answered = fail('no server running')
    seen.push(await host.has('%5'))
    expect(seen).toEqual([true, false, null])
  })

  test('zooms only a window that is not zoomed yet', async () => {
    const { $, runs } = fake(ENV, () => ok())
    await (await tmux($))!.zoom('%5')
    expect(runs.at(-1)!.slice(3)).toEqual([
      'select-window', '-t', '%5', ';', 'select-pane', '-t', '%5', ';',
      'if-shell', '-F', '-t', '%5', '#{window_zoomed_flag}', '', 'resize-pane -Z -t %5',
    ])
  })

  test('the large view is open while its popup has not answered, and refused when it fails at once', async () => {
    let popup: Ran | Promise<Ran> = new Promise<Ran>(() => undefined)
    const { $, runs } = fake(ENV, () => popup)
    // The clock's turn comes after an answer already there.
    const sleep = async () => {
      for (let turn = 0; turn < 20; turn++) await null
    }
    ;($ as unknown as { clock: unknown }).clock = { sleep }
    const host = (await tmux($))!

    expect(await host.expand!([...VIEWER, 'call-1'], DATA)).toBe(true)
    expect(runs.at(-1)!.slice(-5)).toEqual([DATA, '--', ...VIEWER, 'call-1'].slice(-5))
    popup = fail('no current client')
    expect(await host.expand!([...VIEWER, 'call-1'], DATA)).toBe(false)
  })
})

describe('Herdr', () => {
  const ENV = { HERDR_ENV: '1', HERDR_PANE_ID: 'w1:p1' }
  const herdrFake = (over: (verb: string, args: string[]) => Ran | undefined = () => undefined) => {
    let made = 1
    return fake(ENV, ([, , verb, ...args]) => {
      const answered = over(verb!, args)
      if (answered) return answered
      if (verb === 'split') return ok({ result: { pane: { pane_id: `w1:p${++made}` } } })
      return ok({ result: {} })
    })
  }

  test("Claude Code's pane keeps 65%, and the viewer takes the place of the new pane's shell", async () => {
    const { $, runs } = herdrFake()
    expect(await (await herdr($))!.open(["/it's/node", ...VIEWER.slice(1)], DATA)).toBe('w1:p2')
    expect(runs).toEqual([
      ['herdr', 'pane', 'split', '--pane', 'w1:p1', '--direction', 'right', '--ratio', '0.65', '--no-focus', '--cwd', DATA],
      ['herdr', 'pane', 'run', 'w1:p2', ` exec '/it'\\''s/node' '/my plugins/viewer.js' '/tmp/bridge.sock'`],
    ])
  })

  test('a pane whose command Herdr refuses is closed', async () => {
    const { $, runs } = herdrFake(verb => (verb === 'run' ? fail() : undefined))
    expect(await (await herdr($))!.open(VIEWER, DATA)).toBe(null)
    expect(runs.at(-1)).toEqual(['herdr', 'pane', 'close', 'w1:p2'])
  })

  test('a pane is gone when Herdr says so, unknown on any other failure', async () => {
    let answered = ok()
    const { $ } = herdrFake(() => answered)
    const host = (await herdr($))!
    const seen = [await host.has('w1:p2')]
    answered = fail('{"error":{"code":"pane_not_found"}}')
    seen.push(await host.has('w1:p2'))
    answered = fail('connection refused')
    seen.push(await host.has('w1:p2'))
    expect(seen).toEqual([true, false, null])
  })

  test('Esc takes the zoom off and goes left to Claude Code', async () => {
    const { $, runs } = herdrFake(verb => (verb === 'focus' ? ok({ result: { focus: { focused_pane_id: 'w1:p1' } } }) : undefined))
    const host = (await herdr($))!
    await host.open(VIEWER, DATA)
    expect(await host.focusClaude()).toBe(true)
    expect(runs.slice(2)).toEqual([
      ['herdr', 'pane', 'zoom', 'w1:p2', '--off'],
      ['herdr', 'pane', 'focus', '--pane', 'w1:p2', '--direction', 'left'],
    ])
  })

  test('a pane moved away from its neighbour is reached through its zoom', async () => {
    const { $, runs } = herdrFake(verb => (verb === 'focus' ? ok({ result: { focus: { focused_pane_id: 'w1:p9' } } }) : undefined))
    expect(await (await herdr($))!.focus('w1:p2')).toBe(true)
    expect(runs.slice(-2)).toEqual([
      ['herdr', 'pane', 'zoom', 'w1:p2', '--on'],
      ['herdr', 'pane', 'zoom', 'w1:p2', '--off'],
    ])
  })

  test("the large view is a zoomed pane split off the viewer's", async () => {
    const { $, runs } = herdrFake()
    const host = (await herdr($))!
    await host.open(VIEWER, DATA)
    expect(await host.expand!([...VIEWER, 'call-1'], DATA)).toBe(true)
    expect(runs[2]!.slice(0, 7)).toEqual(['herdr', 'pane', 'split', '--pane', 'w1:p2', '--direction', 'down'])
    expect(runs.at(-1)).toEqual(['herdr', 'pane', 'zoom', 'w1:p3', '--on'])
  })
})

// The app's window: one tab with Claude Code's terminal, t1, and what a test puts beside it.
const appWorld = ({ before = [] as string[], after = [] as string[], isShown = true, learnsAfter = 1, doesDraw = true } = {}) => {
  const tab = [...before, 't1', ...after]
  const state = { zoomed: null as string | null, focused: 't1', columns: 100, started: 1, lookups: 0, peeks: 0 }
  const started: string[] = []
  const paneOf = (terminal: string) => `p-${terminal}`
  const begin = () => {
    const terminal = `t${++state.started * 10}`
    started.push(terminal)
    return terminal
  }
  const place = (terminal: string, at: number) => {
    tab.splice(at, 0, terminal)
    if (doesDraw) state.columns = 50
  }
  let isPending: string | null = null
  const does: Record<string, (args: Record<string, string>) => Ran> = {
    'pane.split': args => {
      const terminal = begin()
      place(terminal, tab.findIndex(t => paneOf(t) === args.pane) + 1)
      state.focused = terminal
      return ok({ pane: paneOf(terminal), terminal })
    },
    'pane.focus': args => {
      state.focused = args.terminal ?? args.pane!.slice(2)
      if (state.zoomed !== null) state.zoomed = paneOf(state.focused)
      return ok({ ok: true })
    },
    'pane.zoom': args => {
      state.zoomed = state.zoomed === args.pane ? null : args.pane!
      return ok({ ok: true })
    },
    'pane.resize': () => ok({ ok: true }),
    'terminal.peek': () => (++state.peeks > learnsAfter ? ok({ ok: true }) : fail('{"error":"no running terminal"}')),
  }
  const world = fake(
    { HC_TERMINAL_ID: 't1', HOME: '/home/u' },
    argv => {
      const [program, verb, what] = argv
      if (program === 'herdr-app' && verb === 'ls') {
        if (isPending !== null && ++state.lookups > learnsAfter) {
          place(isPending, tab.length)
          isPending = null
        }
        const terminals = tab.map(terminal => ({ terminal, pane: paneOf(terminal) }))
        return ok({ spaces: [{ id: 'sp1', active: true, tabs: [{ id: 'tb1', active: isShown, terminals }] }] })
      }
      if (program === 'herdr-app' && verb === 'status') return ok({ focused_pane: paneOf(state.focused), font_size: 20, zoom: 2 })
      if (program === 'herdr-app') return does[what!]!(JSON.parse(argv[3]!))
      if (verb === 'get') return ok({ cols: state.columns })
      if (verb === 'run') {
        const terminal = begin()
        if (argv.includes('herdr.tab=tb1')) isPending = terminal
        return ok({ address: terminal })
      }
      return ok()
    },
    { '/home/u/.config/herdr-app/view.json': () => JSON.stringify({ tabs: { tb1: { zoomed: state.zoomed } } }) },
  )
  const asked = (command: string) => world.runs.filter(r => r[2] === command).map(r => JSON.parse(r[3]!))
  const ran = (verb: string) => world.runs.filter(r => r[0] === 'hc' && r[1] === verb)
  return { ...world, tab, state, asked, ran }
}

describe("Herdr's app", () => {
  test('a terminal its window does not show is no place for a pane', async () => {
    const { $ } = fake({ HC_TERMINAL_ID: 't1', HOME: '/home/u' }, () => ok({ spaces: [] }))
    expect(await herdrApp($)).toBe(null)
    const { $: closed } = fake({ HC_TERMINAL_ID: 't1', HOME: '/home/u' }, () => fail('no Herdr window'))
    expect(await herdrApp(closed)).toBe(null)
  })

  test("last of its tab, Claude Code gets the pane at its right without losing the keyboard, and hc's notes stay out of its prompt", async () => {
    const { $, tab, state, asked, ran } = appWorld({ before: ['t0'] })
    expect(await (await herdrApp($))!.open(VIEWER, DATA)).toBe('t20')

    expect(tab).toEqual(['t0', 't1', 't20'])
    expect(state.focused).toBe('t1')
    expect(asked('pane.focus')).toEqual([])
    expect(ran('run')).toEqual([
      ['hc', 'run', '--bg', '--json', '--rm', '--no-notify', '--no-parent', '--cwd', DATA, '--label', 'herdr.space=sp1', '--label', 'herdr.tab=tb1', '--', ...VIEWER],
    ])
    // 15 of 100 columns, 12 pixels each at a zoom of 2.
    expect(asked('pane.resize')).toEqual([{ direction: 'right', pane: 'p-t1', px: 90 }])
  })

  test('the border moves once the split is drawn', async () => {
    const { $, state, runs } = appWorld({ doesDraw: false })
    ;($ as unknown as { clock: unknown }).clock = {
      sleep: async () => {
        if (runs.filter(r => r[1] === 'get').length === 3) state.columns = 50
      },
    }
    await (await herdrApp($))!.open(VIEWER, DATA)
    expect(runs.slice(-2).map(r => r[2])).toEqual(['t1', 'pane.resize'])
    expect(runs.filter(r => r[1] === 'get')).toHaveLength(4)
  })

  test('with a pane at its right already, the split lands between them, in the data folder, and the keyboard goes back', async () => {
    const { $, tab, state, asked } = appWorld({ after: ['t2'] })
    expect(await (await herdrApp($))!.open(VIEWER, DATA)).toBe('t20')

    expect(tab).toEqual(['t1', 't20', 't2'])
    expect(state.focused).toBe('t1')
    expect(asked('pane.split')[0].argv.slice(-5)).toEqual(['sh', DATA, ...VIEWER])
  })

  test('in a tab out of sight, neither the tab shown nor the keyboard changes', async () => {
    const { $, state, asked } = appWorld({ after: ['t2'], isShown: false })
    expect(await (await herdrApp($))!.open(VIEWER, DATA)).toBe('t20')
    expect(state.focused).toBe('t1')
    expect([asked('pane.split'), asked('pane.focus'), asked('pane.resize')]).toEqual([[], [], []])
  })

  test('a terminal the window never shows is ended', async () => {
    const { $, ran } = appWorld({ learnsAfter: Infinity })
    expect(await (await herdrApp($))!.open(VIEWER, DATA)).toBe(null)
    expect(ran('kill')).toEqual([['hc', 'kill', 't20']])
  })

  test('Esc leaves the zoom behind, which would follow the keyboard to Claude Code', async () => {
    const { $, state } = appWorld()
    const host = (await herdrApp($))!
    const viewer = (await host.open(VIEWER, DATA))!
    expect(await host.zoom(viewer)).toBe(true)
    expect(state.zoomed).toBe('p-t20')
    // Asked twice, it stays zoomed.
    expect(await host.zoom(viewer)).toBe(true)
    expect(state.zoomed).toBe('p-t20')

    expect(await host.focusClaude()).toBe(true)
    expect(state).toMatchObject({ focused: 't1', zoomed: null })
  })

  test('the large view waits until the app knows its terminal, and ends the one before', async () => {
    const { $, state, ran } = appWorld()
    const host = (await herdrApp($))!
    expect(await host.expand!([...VIEWER, 'call-1'], DATA)).toBe(true)
    expect(state.peeks).toBe(2)
    expect(ran('kill')).toEqual([])
    expect(await host.expand!([...VIEWER, 'call-2'], DATA)).toBe(true)
    expect(ran('kill')).toEqual([['hc', 'kill', 't20']])
  })

  test('a pane is there while the window lists it, unknown with no window to ask', async () => {
    const { $, tab } = appWorld()
    const host = (await herdrApp($))!
    const viewer = (await host.open(VIEWER, DATA))!
    const seen = [await host.has(viewer)]
    tab.pop()
    seen.push(await host.has(viewer))
    ;($ as unknown as { process: unknown }).process = { run: async () => fail('no Herdr window') }
    seen.push(await host.has(viewer))
    expect(seen).toEqual([true, false, null])
  })
})

describe('the multiplexer asked', () => {
  const TMUX = { TMUX: '/tmp/s,1,0', TMUX_PANE: '%0' }
  const HERDR = { HERDR_ENV: '1', HERDR_PANE_ID: 'w1:p1' }
  const REX = { REX_BLOCK: 'block:1' }
  const noWindow = () => fail('no Herdr window')

  for (const [where, env, name] of [
    ['tmux run in a Herdr pane', { ...TMUX, ...HERDR, TERM_PROGRAM: 'tmux' }, 'tmux'],
    ['Herdr run in a tmux pane', { ...TMUX, ...HERDR, TERM_PROGRAM: 'herdr' }, 'Herdr'],
    ['tmux run in a Rex pane', { ...TMUX, ...REX, TERM_PROGRAM: 'tmux' }, 'tmux'],
    ['Rex, with a terminal of the Herdr app out of its window', { ...REX, HC_TERMINAL_ID: 't1' }, 'Rex'],
  ] as const)
    test(`${where}: ${name}`, async () => {
      const { $ } = fake(env, noWindow)
      expect((await detectHost($))?.name).toBe(name)
    })

  test('none outside of them all', async () => {
    const { $, runs } = fake({ TERM_PROGRAM: 'ghostty' }, noWindow)
    expect(await detectHost($)).toBe(null)
    expect(runs).toEqual([])
  })
})
