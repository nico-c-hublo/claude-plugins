import type { BashCall } from '../types'
import { resolve } from './paths'
import { tokenize } from './shell'

// `dir` is set only on a call with no description, when leading `cd`s take its command out of the
// folder it ran in.
export type Title = { dir: string | null; text: string }

export const PROMPT = ' $ '

// One `cd` with a single target (or none), ended by &&, ;, or the end of its line (a comment
// allowed): `cd x || exit` or `cd -P x` is left as written.
const LEADING_CD = /^[ \t]*cd(?:[ \t]+((?:'[^']*'|"(?:\\.|[^"\\])*"|\\.|[^\s;&|<>()'"\\])+))?[ \t]*(?:&&|;(?!;)|(?:#[^\n]*)?\r?\n)/
const BLANK_START = /^(?:\s|\\\r?\n)+/

// A target the shell alone can expand ($HOME, ~, -, $(…)) cannot be compared with a folder: it is
// shown as written.
type Folder = { kind: 'resolved'; path: string } | { kind: 'asWritten'; text: string }

// Null when the word holds a substitution: its value is the shell's to work out.
const literalWord = (raw: string) => {
  const [first] = tokenize(raw)
  return first?.kind === 'word' && first.word.subs.length === 0 ? first.word.value : null
}

const enter = (from: Folder, raw: string | undefined): Folder => {
  if (raw === undefined) return { kind: 'asWritten', text: '~' }
  const target = literalWord(raw)
  if (target === null || /^[~-]|\$/.test(target)) return { kind: 'asWritten', text: raw }
  if (target.startsWith('/')) return { kind: 'resolved', path: resolve(target, '/') }
  return from.kind === 'resolved' ? { kind: 'resolved', path: resolve(target, from.path) } : { kind: 'asWritten', text: `${from.text}/${target}` }
}

const dirLabel = (folder: Folder, ranInDir: string): string | null => {
  if (folder.kind === 'asWritten') return folder.text
  const start = resolve(ranInDir, '/')
  if (folder.path === start) return null
  return folder.path.startsWith(`${start}/`) ? folder.path.slice(start.length + 1) : folder.path
}

// A comment above the first command does not name it; a script of comments alone is named by its first.
const firstCommandLine = (script: string) => {
  const lines = script.split('\n').map(line => line.trim()).filter(line => line !== '')
  return lines.find(line => !line.startsWith('#')) ?? lines[0] ?? ''
}

// Agents often start every script with `cd <repo>`, the folder they are already in: titles and cards
// skip those and name the folder only when it is another one.
export const leadingCds = (command: string, ranInDir: string) => {
  let rest = command
  let folder: Folder = { kind: 'resolved', path: resolve(ranInDir, '/') }
  let count = 0
  for (let m = LEADING_CD.exec(rest); m !== null; m = LEADING_CD.exec(rest)) {
    folder = enter(folder, m[1])
    rest = rest.slice(m[0].length).replace(BLANK_START, '')
    count++
  }
  return { count, rest, dir: dirLabel(folder, ranInDir) }
}

export const commandTitle = (command: string, ranInDir: string): Title => {
  const { count, rest, dir } = leadingCds(command, ranInDir)
  const text = firstCommandLine(rest)
  if (count === 0 || text === '') return { dir: null, text: firstCommandLine(command) }
  return { dir, text }
}

// The folder the call's command started in; a call kept from before 0.13.1 has none, and the
// session's stands in.
export const ranIn = (call: BashCall, sessionCwd: string) => call.cwd ?? sessionCwd

export const titleParts = (call: BashCall, sessionCwd: string): Title =>
  call.description ? { dir: null, text: call.description } : commandTitle(call.command, ranIn(call, sessionCwd))

export const joinTitle = ({ dir, text }: Title) => (dir === null ? text : `${dir}${PROMPT}${text}`)

export const titleOf = (call: BashCall, sessionCwd: string) => joinTitle(titleParts(call, sessionCwd))
