import { describe, expect, test } from 'bun:test'
import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { PassThrough } from 'node:stream'

import { bridge } from '../src/bridge'
import { follow } from '../src/follow'
import type { ViewerState } from '../src/view'
import fixture from './fixture.json'

const STATE = fixture as ViewerState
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
    const { end, closed } = bridge(path, input)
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
    const { closed } = bridge(path, input)
    await until(() => existsSync(path))
    const seen = viewer(path)
    input.write(lineOf(STATE))
    await until(() => seen.states.length === 1)
    input.end()
    await closed
    await until(() => seen.isEnded)
    expect(existsSync(path)).toBe(false)
  })

  test('a line that is no state is skipped', async () => {
    const path = socketPath()
    const input = new PassThrough()
    const { end, closed } = bridge(path, input)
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
    const { end, closed } = bridge(path, input)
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
      const path = socketPath()
      const bridged = spawn(runtime, [bundle, '--bridge', path], { stdio: ['pipe', 'pipe', 'pipe'] })
      bridged.stdin.write(lineOf(STATE))
      const shown = spawn(runtime, [bundle, path], { env: { ...process.env, COLUMNS: '100' } })
      let text = ''
      shown.stdout.setEncoding('utf8').on('data', (piece: string) => (text += piece))
      const exits = [bridged, shown].map(child => new Promise<number | null>(done => child.on('exit', done)))
      await until(() => text.replace(ESCAPES, '').includes('6 commands · all agents · 1 running · newest first'))
      bridged.stdin.end()
      expect(await Promise.all(exits)).toEqual([0, 0])
      expect(existsSync(path)).toBe(false)
    })
  }
})
