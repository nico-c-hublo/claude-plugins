import { describe, expect, test } from 'bun:test'
import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, statSync } from 'node:fs'
import { connect } from 'node:net'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { PassThrough } from 'node:stream'

import { ACTION, bridge, CONNECTED, privateSocketPath, READY } from '../src/bridge'
import { follow } from '../src/follow'
import { withDefaults, type ViewerState } from '../src/view'
import fixture from './fixture.json'

const STATE = withDefaults(fixture as Partial<ViewerState>)
const ESCAPES = /\x1b\[[0-9;]*m|\x1b\]8;;[^\x07]*\x07/g

const socketPath = () => join(mkdtempSync(join(tmpdir(), 'shell-lens-')), 'bridge.sock')
const lineOf = (state: ViewerState) => `${JSON.stringify(state)}\n`
const firstCalls = (n: number): ViewerState => ({ ...STATE, calls: STATE.calls.slice(0, n) })

const until = async (isDone: () => boolean, ms = 3_000) => {
  const end = Date.now() + ms
  while (!isDone()) {
    if (Date.now() > end) throw new Error('timed out')
    await new Promise(done => setTimeout(done, 10))
  }
}

// A viewer of the bridge at `path`, keeping what it gets.
const viewer = (path: string, waitMs?: number) => {
  const seen = { states: [] as ViewerState[], isEnded: false }
  follow(path, state => seen.states.push(state), () => (seen.isEnded = true), waitMs)
  return seen
}

describe('the bridge', () => {
  test('relays each state, the last one again to a viewer that connects late', async () => {
    const path = socketPath()
    const input = new PassThrough()
    const { end, closed } = bridge(path, input, new PassThrough())
    input.write(lineOf(firstCalls(1)))
    await until(() => existsSync(path))
    const late = viewer(path)
    await until(() => late.states.length === 1)
    expect(late.states[0]!.calls).toHaveLength(1)
    input.write(lineOf(firstCalls(3)))
    await until(() => late.states.length === 2)
    expect(late.states[1]!.calls).toHaveLength(3)
    end()
    await closed
  })

  test('ends when its input closes, closing the viewer and removing the socket', async () => {
    const path = socketPath()
    const input = new PassThrough()
    const { closed } = bridge(path, input, new PassThrough())
    await until(() => existsSync(path))
    const seen = viewer(path)
    input.write(lineOf(STATE))
    await until(() => seen.states.length === 1)
    input.end()
    await closed
    await until(() => seen.isEnded)
    expect(existsSync(path)).toBe(false)
  })

  test('says where it listens, then that the viewer came', async () => {
    const path = socketPath()
    const output = new PassThrough()
    let said = ''
    output.setEncoding('utf8').on('data', (piece: string) => (said += piece))
    const { end, closed } = bridge(path, new PassThrough(), output)
    await until(() => said === `${READY}${path}\n`)
    viewer(path)
    await until(() => said === `${READY}${path}\n${CONNECTED}\n`)
    end()
    await closed
  })

  test("says each of the viewer's actions on its output, a line each", async () => {
    const path = socketPath()
    const input = new PassThrough()
    const output = new PassThrough()
    let said = ''
    output.setEncoding('utf8').on('data', (piece: string) => (said += piece))
    const { end, closed } = bridge(path, input, output)
    input.write(lineOf(STATE))
    let isReached = false
    const send = follow(path, () => (isReached = true), () => undefined)
    await until(() => isReached)
    send({ kind: 'toggle', id: 'toolu_haiku' })
    send({ kind: 'leave' })
    await until(() => said.endsWith(`${CONNECTED}\n${ACTION}{"kind":"toggle","id":"toolu_haiku"}\n${ACTION}{"kind":"leave"}\n`))
    end()
    await closed
  })

  test("a second viewer comes and goes; the pane's leaving ends the bridge and closes the others", async () => {
    const path = socketPath()
    const input = new PassThrough()
    const output = new PassThrough()
    let came = 0
    output.setEncoding('utf8').on('data', (piece: string) => (came += piece.split(CONNECTED).length - 1))
    const { closed } = bridge(path, input, output)
    input.write(lineOf(STATE))
    await until(() => existsSync(path))
    const pane = connect(path)
    await until(() => came === 1)
    const passing = connect(path, () => passing.destroy())
    await until(() => passing.destroyed && came === 2)
    const large = viewer(path)
    await until(() => large.states.length === 1)
    pane.destroy()
    await closed
    await until(() => large.isEnded)
    expect(existsSync(dirname(path))).toBe(false)
  })

  test('ends once its viewer left, as when the pane is closed by hand', async () => {
    const path = socketPath()
    const { closed } = bridge(path, new PassThrough(), new PassThrough())
    await until(() => existsSync(path))
    const socket = connect(path, () => socket.destroy())
    await closed
    expect(existsSync(dirname(path))).toBe(false)
  })

  test('a path that cannot be listened on fails, leaving nothing', async () => {
    const path = join(dirname(socketPath()), 'x'.repeat(120))
    await expect(bridge(path, new PassThrough(), new PassThrough()).closed).rejects.toThrow()
    expect(existsSync(dirname(path))).toBe(false)
  })

  test('each bridge listens in a folder of its own, open to this user alone', () => {
    const [one, other] = [privateSocketPath(), privateSocketPath()]
    expect(one).not.toBe(other)
    expect(statSync(dirname(one)).mode & 0o777).toBe(0o700)
  })

  test('output holding U+2028 and U+2029 crosses whole, a character cut between two pieces too', async () => {
    const path = socketPath()
    const input = new PassThrough()
    const { end, closed } = bridge(path, input, new PassThrough())
    await until(() => existsSync(path))
    const seen = viewer(path)
    const stdout = 'a\u2028b\u2029c'
    const bytes = Buffer.from(lineOf({ ...STATE, calls: [{ ...STATE.calls[0]!, stdout }] }))
    const middle = bytes.indexOf(Buffer.from('\u2028')) + 1
    input.write(bytes.subarray(0, middle))
    await new Promise(done => setTimeout(done, 20))
    input.write(bytes.subarray(middle))
    await until(() => seen.states.length === 1)
    expect(seen.states[0]!.calls[0]!.stdout).toBe(stdout)
    end()
    await closed
  })

  test('a line that is no state is skipped', async () => {
    const path = socketPath()
    const input = new PassThrough()
    const { end, closed } = bridge(path, input, new PassThrough())
    const seen = viewer(path)
    input.write('{"calls": "none"}\n')
    input.write(lineOf(firstCalls(2)))
    await until(() => seen.states.length === 1)
    expect(seen.states[0]!.calls).toHaveLength(2)
    end()
    await closed
  })
})

describe('the viewer', () => {
  test('waits for a bridge that starts after it', async () => {
    const path = socketPath()
    const seen = viewer(path)
    await new Promise(done => setTimeout(done, 150))
    const input = new PassThrough()
    const { end, closed } = bridge(path, input, new PassThrough())
    input.write(lineOf(firstCalls(1)))
    await until(() => seen.states.length === 1)
    end()
    await closed
  })

  test('gives up on a bridge that never comes', async () => {
    const seen = viewer(socketPath(), 200)
    await until(() => seen.isEnded)
    expect(seen.states).toEqual([])
  })
})

describe('the bundle, as bridge and viewer', () => {
  const bundle = join(import.meta.dir, '..', 'viewer.js')
  for (const runtime of ['bun', 'node']) {
    test(`under ${runtime}, draws what the bridge relays, and both end with its input`, async () => {
      const bridged = spawn(runtime, [bundle, '--bridge'], { stdio: ['pipe', 'pipe', 'pipe'] })
      bridged.stdin.write(lineOf(STATE))
      let said = ''
      bridged.stdout.setEncoding('utf8').on('data', (piece: string) => (said += piece))
      await until(() => said.includes('\n'))
      const path = said.slice(READY.length, said.indexOf('\n'))
      const shown = spawn(runtime, [bundle, path], { env: { ...process.env, COLUMNS: '100' } })
      let text = ''
      shown.stdout.setEncoding('utf8').on('data', (piece: string) => (text += piece))
      const exits = [bridged, shown].map(child => new Promise<number | null>(done => child.on('exit', done)))
      await until(() => text.replace(ESCAPES, '').includes('6 commands · all agents · 1 running · newest first'))
      bridged.stdin.end()
      expect(await Promise.all(exits)).toEqual([0, 0])
      expect(existsSync(dirname(path))).toBe(false)
    })
  }
})
