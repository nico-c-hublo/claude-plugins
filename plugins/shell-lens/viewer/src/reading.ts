import type { BashCall } from '../../types'
import type { Breakdown } from '../../hooks/card'
import { plain, render } from '../../hooks/screen'
import { foldHeredocs, places, separatorsOf, type Step } from '../../hooks/shell'

export type Part = { step: Step; code: string; said: string; isHaiku: boolean; input: string[] }
export type Block =
  | { kind: 'title'; title: string }
  | { kind: 'code'; lines: string[] }
  | { kind: 'pipeline'; number: number | null; lead: string; parts: Part[] }

const LEADING_OPERATOR = /^(\s*)(?:&&|\|\|)\s+/
// A line that opens a loop or a test is not the end of the command written before it.
const OPENS = /^\s*(for|while|until|if|case|select)\b/

type Line = { code: string; step: Step | null; input?: 'body' | 'end' }

// A command as the large view lists it: each pipeline with its words, its code and what it is fed.
export const blocksOf = ({ steps, rows }: Breakdown, ai: BashCall['ai'], skipped: number): Block[] => {
  // Without rows, the command could not be split line by line: a step's own text stands for its code.
  const lines: Line[] = rows ?? steps.map(step => ({ code: foldHeredocs(step.text).code, step }))
  const stepped = lines.flatMap(line => (line.step ? [line.step] : []))
  const separators = separatorsOf(stepped)
  const order = places(stepped, (_, i) => i >= skipped && !separators[i])
  const blocks: Block[] = []
  let k = -1
  let part: Part | null = null
  for (const [i, line] of lines.entries()) {
    if (line.input === 'body') {
      part?.input.push(line.code)
      continue
    }
    if (line.input === 'end') continue
    if (line.step === null) {
      const last = blocks.at(-1)
      if (part !== null && !OPENS.test(line.code)) part.code += `\n${line.code}`
      else if (last?.kind === 'code') last.lines.push(line.code)
      else blocks.push({ kind: 'code', lines: [line.code] })
      if (OPENS.test(line.code)) part = null
      continue
    }
    k++
    part = null
    if (k < skipped) continue
    const separator = separators[k]
    if (separator) {
      blocks.push({ kind: 'title', title: separator.title })
      continue
    }
    // The first command after a hidden cd has nothing left for its && to join.
    const isFirstShown = skipped > 0 && !blocks.some(b => b.kind === 'pipeline')
    const said = rows === null ? undefined : ai?.[i]
    part = {
      step: line.step,
      code: isFirstShown ? line.code.replace(LEADING_OPERATOR, '$1') : line.code,
      said: said ?? line.step.what,
      isHaiku: said !== undefined,
      input: [],
    }
    const last = blocks.at(-1)
    if (line.step.joiner === 'pipe' && last?.kind === 'pipeline') last.parts.push(part)
    else blocks.push({ kind: 'pipeline', number: order[k]!.number, lead: order[k]!.lead.replace(/: $/, ''), parts: [part] })
  }
  return blocks
}

const capitalized = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

// The glossary's words for a pipeline run into one sentence; Haiku writes a sentence for each line,
// so each keeps its own.
export const headlinesOf = (parts: Part[]) =>
  parts.some(p => p.isHaiku)
    ? parts.map(p => ({ text: capitalized(p.said), isHaiku: p.isHaiku }))
    : [{ text: capitalized(parts.map(p => p.said).join(', then ')), isHaiku: false }]

export type Verdict = { color: 'success' | 'error' | 'warning' | 'inactive' | 'suggestion'; text: string }

const REPORTED_ERROR = /^(\w*(Error|Exception):|error:|fatal:|ENOENT\b)/
const LIKELY_CAUSE = /error|fail|not found|no such/i

const printed = (call: BashCall) =>
  [...render(call.stdout).lines, ...render(call.stderr).lines].map(line => plain(line).trim()).filter(line => line !== '')

// How it went, in a line: what the person looks for before reading the steps.
export const verdictOf = (call: BashCall): Verdict => {
  if (call.status === 'running') return { color: 'warning', text: '◐ Still running' }
  if (call.status === 'denied') return { color: 'inactive', text: '⊘ Denied: it never ran' }
  if (call.status === 'background') return { color: 'suggestion', text: '↻ Running in the background' }
  if (call.status === 'unknown') return { color: 'inactive', text: '? The conversation closed before it ended' }
  const lines = printed(call)
  if (call.status === 'error') {
    const why = lines.find(line => LIKELY_CAUSE.test(line)) ?? lines.at(-1)
    const exit = typeof call.exitCode === 'number' ? ` (exit ${call.exitCode})` : ''
    return { color: 'error', text: `✗ Failed${exit}${why === undefined ? '' : ` · ${why}`}` }
  }
  // A pipe hides the exit code of what it reads from: `… | head` succeeds over a traceback.
  const reported = lines.find(line => REPORTED_ERROR.test(line))
  if (reported !== undefined) return { color: 'warning', text: `⚠ Exit 0, but the output reports an error · ${reported}` }
  const last = lines.at(-1)
  if (last === undefined) return { color: 'success', text: '✓ Worked · printed nothing' }
  return { color: 'success', text: `✓ Worked · ${lines.length} line${lines.length === 1 ? '' : 's'}, last: ${last}` }
}
