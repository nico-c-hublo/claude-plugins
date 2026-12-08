import type { BuiltinToolResults } from 'claude-code'
import { expect, test } from 'claude-code/testing'

import { outcome, persistedPath, type BashRan } from '../hooks/outcome'

// Each shape a Bash result comes back in, and the fields the call gets from it.

const ran = (record: Partial<BuiltinToolResults['Bash']>, text?: string): BashRan => ({
  result: { stdout: '', stderr: '', interrupted: false, ...record },
  ...(text === undefined ? {} : { text }),
})
const failed = (text?: string): BashRan => ({ isError: true, result: undefined, ...(text === undefined ? {} : { text }) })

test('a command that succeeded keeps its output, with no code and no note', async () => {
  expect(outcome(ran({ stdout: 'a.ts\n', stderr: 'warn\n' }), null)).toEqual({
    status: 'ok',
    exitCode: null,
    stdout: 'a.ts\n',
    stderr: 'warn\n',
    note: '',
    backgroundPath: null,
  })
  expect(outcome(ran({ stdout: '', returnCodeInterpretation: 'No matches found' }), null).note).toBe('No matches found')
})

test('a record without stdout falls back to the text the model read', async () => {
  const r: BashRan = { result: { stderr: '', interrupted: false } as BuiltinToolResults['Bash'], text: 'from text' }
  expect(outcome(r, null).stdout).toBe('from text')
})

test('a failure reads its exit code from the text, and drops the line where it opens the text', async () => {
  expect(outcome(failed('Exit code 2\nno such file'), null)).toEqual({
    status: 'error',
    exitCode: 2,
    stdout: 'no such file',
    stderr: '',
    note: '',
    backgroundPath: null,
  })
  expect(outcome(failed('Exit code 137'), null).exitCode).toBe(137)
  expect(outcome(failed('Exit code 137'), null).stdout).toBe('')
})

test('an exit code further into the text is read, and the text kept whole', async () => {
  const o = outcome(failed('Command failed: something new\nExit code 3'), null)
  expect(o.exitCode).toBe(3)
  expect(o.stdout).toBe('Command failed: something new\nExit code 3')
  expect(outcome(failed('Exit code 3 (killed)'), null)).toMatchObject({ exitCode: 3, stdout: 'Exit code 3 (killed)' })
})

test('a failure whose text gives no exit code has an unknown one, and keeps the whole text', async () => {
  const o = outcome(failed('The command failed in a new way\nno such file'), null)
  expect(o.status).toBe('error')
  expect(o.exitCode).toBe('unknown')
  expect(o.stdout).toBe('The command failed in a new way\nno such file')
  expect(outcome(failed(), null).stdout).toBe('')
  expect(outcome(failed(), null).exitCode).toBe('unknown')
})

test('a denied call keeps the reason as its note', async () => {
  expect(outcome({ deny: 'not in this folder' }, null)).toEqual({
    status: 'denied',
    exitCode: null,
    stdout: '',
    stderr: '',
    note: 'not in this folder',
    backgroundPath: null,
  })
  expect(persistedPath({ deny: 'no' })).toBeNull()
})

test('an interrupted command says so', async () => {
  const o = outcome(ran({ stdout: 'partial\n', interrupted: true }), null)
  expect(o.status).toBe('ok')
  expect(o.note).toBe('Interrupted.')
  expect(o.stdout).toBe('partial\n')
})

test('a command that timed out goes to the background, with its output file', async () => {
  const o = outcome(ran({ stdout: 'building\n', timedOutAfterMs: 120_000, backgroundTaskId: 'b7', backgroundOutputPath: '/tmp/b7.out' }), null)
  expect(o.status).toBe('background')
  expect(o.note).toBe('Timed out after 2m00s, moved to the background. Running in the background (task b7).')
  expect(o.backgroundPath).toBe('/tmp/b7.out')
  expect(o.stdout).toBe('building\n')
})

test('a command the person moved to the background is in the background too', async () => {
  const o = outcome(ran({ backgroundTaskId: 'b8', backgroundedByUser: true, backgroundOutputPath: '/tmp/b8.out' }), null)
  expect(o.status).toBe('background')
  expect(o.note).toBe('Running in the background (task b8).')
  expect(o.backgroundPath).toBe('/tmp/b8.out')
})

test('a background command without its output file has no path to poll', async () => {
  const o = outcome(ran({ backgroundTaskId: 'b9' }), null)
  expect(o.status).toBe('background')
  expect(o.backgroundPath).toBeNull()
})

test('a large output is read from the file it was persisted to, else from stdout', async () => {
  const big = ran({ stdout: 'head\n… middle left out …\nend\n', persistedOutputPath: '/tmp/out.txt', persistedOutputSize: 900_000, stdoutHoldsOutputEnd: true })
  expect(persistedPath(big)).toBe('/tmp/out.txt')
  expect(outcome(big, 'the whole output\n').stdout).toBe('the whole output\n')
  expect(outcome(big, null).stdout).toBe('head\n… middle left out …\nend\n')
  expect(persistedPath(ran({ stdout: 'small' }))).toBeNull()
  expect(persistedPath(failed('Exit code 1'))).toBeNull()
})
