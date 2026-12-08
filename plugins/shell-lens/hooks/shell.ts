// A small shell reader: enough of POSIX sh / bash to split what an agent runs into the simple
// commands it is made of, say how they connect, and find the scripts nested inside them
// ($(...), backticks, ( ... ), bash -c '...', xargs CMD, find -exec CMD ;).
// It never runs anything and never fails: what it cannot read stays one opaque word.

import { REDIRECT, basename, describeParts, describeRedirect, redirectDanger, worstDanger, type Danger, type Parts } from './glossary'

// How a command is joined to the one before it.
export type Joiner = 'first' | 'and' | 'or' | 'then' | 'pipe' | 'background'

export type Step = {
  depth: number
  joiner: Joiner
  // The command as written (redirections included), on one line.
  text: string
  // What it does, in plain words, keyword prefixes (if, while) included: the line beside its code.
  what: string
  // Each flag it knows, explained ("-r: in folders, recursively").
  flags: string[]
  // what and flags on one line, flags in brackets.
  explain: string
  // Redirections and other notes, each already explained.
  notes: string[]
  // What it destroys, from the glossary entry or flag it matched; null when it is safe. Its nested
  // commands carry their own.
  danger: Danger | null
  // Commands found inside it, explained one level deeper.
  nested: Step[]
}

type Word = { raw: string; value: string; subs: string[] }
type Simple = { words: Word[]; redirects: string[] }
type Token = { kind: 'word'; word: Word } | { kind: 'op'; op: string } | { kind: 'redir'; text: string; target?: Word }

// A step's one-line explanation, from what it does and its flags.
const explainOf = (what: string, flags: string[]) => (flags.length > 0 ? `${what} (${flags.join('; ')})` : what)

// The same step, saying something else of what it does.
const withWhat = (s: Step, what: string): Step => ({ ...s, what, explain: explainOf(what, s.flags) })

const OPERATORS = ['&&', '||', ';;', '|&', '|', ';', '&', '\n']

const isSpace = (c: string) => c === ' ' || c === '\t'

// Reads a $( ... ) or ` ... ` or ${ ... } body starting after its opener; returns the body and
// the index after its closer.
const readBalanced = (src: string, start: number, open: string, close: string): [string, number] => {
  let depth = 1
  let i = start
  let quote: string | null = null
  while (i < src.length) {
    const c = src[i]!
    if (quote) {
      if (c === '\\' && quote === '"') i++
      else if (c === quote) quote = null
    } else if (c === '\\') i++
    else if (c === "'" || c === '"') quote = c
    else if (src.startsWith(open, i) && open !== close) depth++
    else if (src.startsWith(close, i)) {
      depth--
      if (depth === 0) return [src.slice(start, i), i + close.length]
    }
    i++
  }
  return [src.slice(start), src.length]
}

export const tokenize = (src: string): Token[] => {
  const tokens: Token[] = []
  let i = 0
  const heredocs: string[] = []

  const readWord = (): Word => {
    let raw = ''
    let value = ''
    const subs: string[] = []
    while (i < src.length) {
      const c = src[i]!
      if (isSpace(c) || c === '\n' || c === ';' || c === '&' || c === '|' || c === '<' || c === '>' || c === ')') {
        // `(` / `)` end a word only outside $( ); a bare `)` closes a subshell.
        break
      }
      if (c === '(' && raw === '') break
      if (c === '\\') {
        raw += src.slice(i, i + 2)
        value += src[i + 1] ?? ''
        i += 2
      } else if (c === "'") {
        const end = src.indexOf("'", i + 1)
        const stop = end === -1 ? src.length : end
        raw += src.slice(i, stop + 1)
        value += src.slice(i + 1, stop)
        i = stop + 1
      } else if (c === '"') {
        let j = i + 1
        let inner = ''
        while (j < src.length && src[j] !== '"') {
          if (src[j] === '\\') {
            inner += src[j + 1] ?? ''
            j += 2
          } else if (src.startsWith('$(', j)) {
            const [body, next] = readBalanced(src, j + 2, '(', ')')
            subs.push(body)
            inner += `$(${body})`
            j = next
          } else if (src[j] === '`') {
            const [body, next] = readBalanced(src, j + 1, '`', '`')
            subs.push(body)
            inner += `\`${body}\``
            j = next
          } else inner += src[j++]
        }
        raw += src.slice(i, j + 1)
        value += inner
        i = j + 1
      } else if (src.startsWith('$(', i) && !src.startsWith('$((', i)) {
        const [body, next] = readBalanced(src, i + 2, '(', ')')
        subs.push(body)
        raw += src.slice(i, next)
        value += src.slice(i, next)
        i = next
      } else if (src.startsWith('$((', i)) {
        const [body, next] = readBalanced(src, i + 3, '((', '))')
        raw += src.slice(i, next)
        value += `$((${body}))`
        i = next
      } else if (src.startsWith('${', i)) {
        const [, next] = readBalanced(src, i + 2, '{', '}')
        raw += src.slice(i, next)
        value += src.slice(i, next)
        i = next
      } else if (c === '`') {
        const [body, next] = readBalanced(src, i + 1, '`', '`')
        subs.push(body)
        raw += src.slice(i, next)
        value += src.slice(i, next)
        i = next
      } else if ((c === '<' || c === '>') && raw === '') break
      else {
        raw += c
        value += c
        i++
      }
    }
    return { raw, value, subs }
  }

  while (i < src.length) {
    const c = src[i]!
    if (isSpace(c)) {
      i++
      continue
    }
    if (c === '\\' && src[i + 1] === '\n') {
      i += 2
      continue
    }
    if (c === '#' && (i === 0 || isSpace(src[i - 1]!) || src[i - 1] === '\n')) {
      while (i < src.length && src[i] !== '\n') i++
      continue
    }
    if (c === '\n' && heredocs.length > 0) {
      // Skip the bodies of the heredocs opened on the line that just ended.
      i++
      for (const tag of heredocs.splice(0)) {
        while (i < src.length) {
          const end = src.indexOf('\n', i)
          const line = src.slice(i, end === -1 ? src.length : end)
          i = end === -1 ? src.length : end + 1
          if (line.trim() === tag) break
        }
      }
      tokens.push({ kind: 'op', op: '\n' })
      continue
    }
    const redir = REDIRECT.exec(src.slice(i))
    if (redir) {
      i += redir[0].length
      if (redir[2]!.endsWith('&') && /^[\d-]/.test(src[i] ?? '')) {
        const m = /^[\d-]+/.exec(src.slice(i))!
        i += m[0].length
        tokens.push({ kind: 'redir', text: redir[0] + m[0] })
        continue
      }
      while (isSpace(src[i] ?? '')) i++
      const target = readWord()
      if (redir[2] === '<<' || redir[2] === '<<-') heredocs.push(target.value)
      tokens.push({ kind: 'redir', text: redir[0], target })
      continue
    }
    const op = OPERATORS.find(o => src.startsWith(o, i))
    if (op) {
      tokens.push({ kind: 'op', op })
      i += op.length
      continue
    }
    if (c === '(' || c === ')' || c === '{' || c === '}') {
      if (c === '(' || c === ')' || isSpace(src[i + 1] ?? ' ') || src[i + 1] === '\n' || i + 1 >= src.length) {
        tokens.push({ kind: 'op', op: c })
        i++
        continue
      }
    }
    const before = i
    const word = readWord()
    if (i === before) {
      // Something readWord cannot start on: keep it as a word of one character.
      tokens.push({ kind: 'word', word: { raw: c, value: c, subs: [] } })
      i++
    } else tokens.push({ kind: 'word', word })
  }
  return tokens
}

const JOINER: Record<string, Joiner> = { '&&': 'and', '||': 'or', ';': 'then', '\n': 'then', '|': 'pipe', '|&': 'pipe', '&': 'background' }

const KEYWORDS: Record<string, string> = {
  if: 'if this succeeds:',
  then: 'then',
  elif: 'else, if this succeeds:',
  else: 'otherwise',
  fi: '',
  do: '',
  done: '',
  while: 'repeat while this succeeds:',
  until: 'repeat until this succeeds:',
  case: 'choose by value:',
  esac: '',
  '!': 'negated:',
}

const MAX_DEPTH = 4

// Explains the commands of a script, in order, nested commands as children.
export const explainScript = (src: string, depth = 0): Step[] => {
  if (depth > MAX_DEPTH) return []
  const tokens = tokenize(src)
  const steps: Step[] = []
  let joiner: Joiner = 'first'
  let simple: Simple = { words: [], redirects: [] }
  let pendingNotes: string[] = []
  let i = 0

  const flush = () => {
    if (simple.words.length === 0 && simple.redirects.length === 0) return
    steps.push(explainSimple(simple, joiner, depth, pendingNotes))
    simple = { words: [], redirects: [] }
    pendingNotes = []
  }

  while (i < tokens.length) {
    const t = tokens[i]!
    if (t.kind === 'word') {
      const v = t.word.value
      if (simple.words.length === 0 && v in KEYWORDS) {
        if (KEYWORDS[v]) pendingNotes.push(KEYWORDS[v]!)
        i++
        continue
      }
      if (simple.words.length === 0 && (v === 'for' || v === 'select')) {
        // for NAME in WORDS ; do ... done
        const name = tokens[i + 1]?.kind === 'word' ? (tokens[i + 1] as { word: Word }).word.value : '?'
        let j = i + 2
        const list: string[] = []
        if (tokens[j]?.kind === 'word' && (tokens[j] as { word: Word }).word.value === 'in') {
          j++
          while (tokens[j]?.kind === 'word') list.push((tokens[j++] as { word: Word }).word.raw)
        }
        const subs = list.flatMap(w => tokenize(w).flatMap(tk => (tk.kind === 'word' ? tk.word.subs : [])))
        steps.push({
          depth,
          joiner,
          text: `for ${name} in ${list.join(' ')}`,
          what: `repeat the commands below once for each item, as $${name}`,
          flags: [],
          explain: `repeat the commands below once for each item, as $${name}`,
          notes: [],
          danger: null,
          nested: subs.flatMap(s => explainScript(s, depth + 1)),
        })
        joiner = 'then'
        i = j
        continue
      }
      simple.words.push(t.word)
      i++
    } else if (t.kind === 'redir') {
      simple.redirects.push(t.target ? `${t.text}${t.target.raw}` : t.text)
      i++
    } else if (t.op === '(' || t.op === '{') {
      flush()
      const close = t.op === '(' ? ')' : '}'
      // Find the matching closer by depth, then read the group as a script of its own.
      let level = 1
      let j = i + 1
      const inner: Token[] = []
      while (j < tokens.length) {
        const tk = tokens[j]!
        if (tk.kind === 'op' && tk.op === t.op) level++
        if (tk.kind === 'op' && tk.op === close) {
          level--
          if (level === 0) break
        }
        inner.push(tk)
        j++
      }
      const text = renderTokens(inner)
      const what = t.op === '(' ? 'run these in a subshell (a cd or variable inside stays inside)' : 'run these as one group'
      steps.push({
        depth,
        joiner,
        text: t.op === '(' ? `( ${text} )` : `{ ${text}; }`,
        what,
        flags: [],
        explain: what,
        notes: [],
        danger: null,
        nested: explainScript(text, depth + 1),
      })
      joiner = 'then'
      i = j + 1
    } else {
      flush()
      if (t.op !== ')' && t.op !== '}') joiner = JOINER[t.op] ?? 'then'
      i++
    }
  }
  flush()
  return steps
}

const renderTokens = (tokens: Token[]): string =>
  tokens
    .map(t => (t.kind === 'word' ? t.word.raw : t.kind === 'redir' ? `${t.text}${t.target?.raw ?? ''}` : t.op === '\n' ? ';' : t.op))
    .join(' ')
    .replace(/ ;/g, ';')

// Wrappers whose arguments hold the real command: what they add, and where it starts.
const WRAPPERS: Record<string, { explain: string; skip: (args: string[]) => number }> = {
  sudo: { explain: 'as root', skip: args => args.findIndex(a => !a.startsWith('-')) },
  env: { explain: 'with the environment set', skip: args => args.findIndex(a => !a.startsWith('-') && !a.includes('=')) },
  nohup: { explain: 'immune to hangups', skip: () => 0 },
  time: { explain: 'timing it', skip: args => args.findIndex(a => !a.startsWith('-')) },
  nice: { explain: 'at low priority', skip: args => args.findIndex(a => !a.startsWith('-') && !/^\d+$/.test(a)) },
  timeout: { explain: 'stopping it after a time limit', skip: args => args.findIndex((a, i) => i > 0 && !a.startsWith('-') && /^\D/.test(a)) },
  command: { explain: 'bypassing aliases and functions', skip: args => args.findIndex(a => !a.startsWith('-')) },
  exec: { explain: 'replacing the shell', skip: () => 0 },
  caffeinate: { explain: 'keeping the Mac awake', skip: args => args.findIndex(a => !a.startsWith('-')) },
}

const SHELLS = new Set(['bash', 'sh', 'zsh', 'dash', 'ksh'])

const explainSimple = (simple: Simple, joiner: Joiner, depth: number, pre: string[]): Step => {
  const words = simple.words
  const text = [...words.map(w => w.raw), ...simple.redirects].join(' ')
  const notes = simple.redirects.map(describeRedirect)
  const nested: Step[] = []

  // VAR=value assignments before the command.
  let k = 0
  const assigns: string[] = []
  while (k < words.length && /^[A-Za-z_][A-Za-z0-9_]*=/.test(words[k]!.raw)) assigns.push(words[k++]!.raw.split('=')[0]!)
  for (const w of words) for (const s of w.subs) nested.push(...explainScript(s, depth + 1).map(markSub))

  // What the command does, its flags and its danger, replaced together where a wrapper hands the
  // real command to a nested step.
  let parts: Parts
  const values = words.slice(k).map(w => w.value)
  if (values.length === 0) {
    parts = { what: assigns.length > 0 ? `set ${assigns.map(a => `$${a}`).join(', ')}` : 'redirect only', flags: [], danger: null }
  } else {
    parts = describeParts(values)
    const name = basename(values[0]!)
    const wrap = WRAPPERS[name]
    if (wrap) {
      const at = wrap.skip(values.slice(1))
      if (at >= 0) {
        const inner = values.slice(1 + at)
        parts = { what: `run the command below ${wrap.explain}`, flags: [], danger: null }
        nested.unshift(...explainScript(quoteAll(inner), depth + 1))
      }
    } else if (SHELLS.has(name)) {
      const c = values.indexOf('-c')
      const lc = values.findIndex(v => /^-[a-z]*c[a-z]*$/.test(v) && v !== '-c')
      const at = c >= 0 ? c : lc
      if (at >= 0 && values[at + 1] !== undefined) {
        parts = { what: `run a ${name} script given inline`, flags: [], danger: null }
        nested.unshift(...explainScript(values[at + 1]!, depth + 1))
      }
    } else if (name === 'xargs') {
      const at = xargsCommandAt(values)
      if (at > 0) {
        parts = { ...parts, what: `${parts.what}: run the command below once per input line/batch, with the input as its arguments` }
        nested.unshift(...explainScript(quoteAll(values.slice(at)), depth + 1))
      }
    } else if (name === 'find') {
      const at = values.findIndex(v => v === '-exec' || v === '-execdir' || v === '-ok')
      if (at >= 0) {
        const end = values.findIndex((v, i) => i > at && (v === ';' || v === '+'))
        const inner = values.slice(at + 1, end === -1 ? undefined : end)
        nested.unshift(...explainScript(quoteAll(inner), depth + 1).map(s => withWhat(s, `${s.what} on each match ({} = the file)`)))
      }
    } else if (name === 'watch') {
      const at = values.findIndex((v, i) => i > 0 && !v.startsWith('-') && !/^\d/.test(v))
      if (at > 0) nested.unshift(...explainScript(values.slice(at).join(' '), depth + 1))
    } else if (name === 'eval') {
      nested.unshift(...explainScript(values.slice(1).join(' '), depth + 1))
    }
  }
  if (assigns.length > 0 && values.length > 0) notes.unshift(`with ${assigns.map(a => `$${a}`).join(', ')} set for this command`)

  const what = [...pre, parts.what].join(' ')
  const stepDanger = simple.redirects.map(redirectDanger).reduce(worstDanger, parts.danger)
  return { depth, joiner, text, what, flags: parts.flags, explain: explainOf(what, parts.flags), notes, danger: stepDanger, nested }
}

const markSub = (s: Step): Step =>
  s.joiner === 'first' ? withWhat(s, `${s.what}, used in place of $(…)`) : s

const xargsCommandAt = (values: string[]): number => {
  const withArg = new Set(['-I', '-n', '-P', '-L', '-d', '-s', '-E', '-a'])
  for (let i = 1; i < values.length; i++) {
    const v = values[i]!
    if (withArg.has(v)) i++
    else if (!v.startsWith('-')) return i
  }
  return -1
}

const quoteAll = (values: string[]) => values.map(v => (/^[\w@%+=:,./{}-]+$/.test(v) ? v : `'${v.replace(/'/g, `'\\''`)}'`)).join(' ')

// The command laid out to read: each top-level command on its own line, pipes and && / ||
// leading the line they join, nested groups indented. Heredoc bodies and quotes are kept as is.
export const pretty = (src: string): string => {
  const out: string[] = []
  let line = ''
  let depth = 0
  let i = 0
  let quote: string | null = null
  let sub = 0
  const indent = () => '  '.repeat(depth)
  const push = (lead: string) => {
    if (line.trim()) out.push(indent() + line.trim().replace(/^(&&|\|\||\|)\s+/, '$1 '))
    line = lead
  }
  let heredoc: string | null = null
  while (i < src.length) {
    const c = src[i]!
    if (heredoc !== null) {
      const end = src.indexOf('\n', i)
      const l = src.slice(i, end === -1 ? src.length : end)
      out.push(l)
      i = end === -1 ? src.length : end + 1
      if (l.trim() === heredoc) heredoc = null
      continue
    }
    if (quote) {
      line += c
      if (c === '\\' && quote === '"') line += src[++i] ?? ''
      else if (c === quote) quote = null
      i++
      continue
    }
    if (c === "'" || c === '"' || c === '`') {
      quote = c
      line += c
      i++
      continue
    }
    if (c === '\\') {
      if (src[i + 1] === '\n') {
        i += 2
        continue
      }
      line += c + (src[i + 1] ?? '')
      i += 2
      continue
    }
    if (src.startsWith('$(', i)) sub++
    if (sub > 0) {
      line += c
      if (c === ')') sub--
      i++
      continue
    }
    const here = /^<<-?\s*['"]?(\w+)['"]?/.exec(src.slice(i))
    if (here) {
      line += here[0]
      i += here[0].length
      const end = src.indexOf('\n', i)
      line += end === -1 ? src.slice(i) : src.slice(i, end)
      push('')
      i = end === -1 ? src.length : end + 1
      heredoc = here[1]!
      continue
    }
    if (src.startsWith('&&', i) || src.startsWith('||', i)) {
      push(`${src.slice(i, i + 2)} `)
      i += 2
      continue
    }
    if (c === '|' && src[i + 1] !== '|') {
      push('| ')
      i++
      continue
    }
    if (c === ';' && src[i + 1] !== ';') {
      push('')
      i++
      continue
    }
    if (c === '\n') {
      push('')
      i++
      continue
    }
    if (/^(then|do|else)\b/.test(src.slice(i)) && line.trim() === '') {
      const kw = /^(then|do|else)/.exec(src.slice(i))![1]!
      if (kw === 'else') depth = Math.max(0, depth - 1)
      push('')
      out.push(indent() + kw)
      depth++
      i += kw.length
      continue
    }
    if (/^(fi|done|esac)\b/.test(src.slice(i)) && line.trim() === '') {
      const kw = /^(fi|done|esac)/.exec(src.slice(i))![1]!
      push('')
      depth = Math.max(0, depth - 1)
      line = kw
      i += kw.length
      continue
    }
    line += c
    i++
  }
  push('')
  return out.join('\n')
}

// How tangled a command is: the number of commands in it, nested ones included.
export const countSteps = (steps: Step[]): number => steps.reduce((n, s) => n + 1 + countSteps(s.nested), 0)

// The danger of the first destructive step, nested ones included, as the word a folded row
// flags (DELETE). Null when the command deletes, forces, rewrites, discards or merges nothing.
export const danger = (steps: Step[]): Uppercase<Danger> | null => {
  for (const s of steps) {
    const found = (s.danger?.toUpperCase() as Uppercase<Danger> | undefined) ?? danger(s.nested)
    if (found) return found
  }
  return null
}

// One line of the laid-out command and the step it runs; null for a line that runs nothing of its
// own: a keyword (do, then, fi, done), a comment, a heredoc body.
export type Row = { code: string; step: Step | null }

const BARE = new Set(['do', 'then', 'else', 'fi', 'done', 'esac', ';;'])
const GROUPS = new Set(['(', ')', '{', '}'])
const LEADS = new Set(['if', 'elif', 'while', 'until', '!'])
const LEAD_OPS = new Set(['&&', '||', '|', '|&'])

// A line's command words and redirections up to its first operator, written as Step.text writes them.
const lineText = (tokens: Token[]): string => {
  const words: string[] = []
  const redirects: string[] = []
  for (const t of tokens) {
    if (t.kind === 'op') break
    if (t.kind === 'word') words.push(t.word.raw)
    else redirects.push(t.target ? `${t.text}${t.target.raw}` : t.text)
  }
  return [...words, ...redirects].join(' ')
}

// The laid-out command (pretty) line by line, each line beside the top-level step it runs. Null when
// a line and the steps do not agree one to one (a & b on one line, a ( ... ) group, a $( ... ) over
// several lines): the caller then shows the code and the steps apart, never a step beside the
// wrong line.
export const annotate = (src: string): Row[] | null => {
  const steps = explainScript(src)
  const rows: Row[] = []
  let k = 0
  let heredoc: string | null = null
  for (const code of pretty(src).split('\n')) {
    if (heredoc !== null) {
      rows.push({ code, step: null })
      if (code.trim() === heredoc) heredoc = null
      continue
    }
    const body = code.trim()
    if (body === '' || body.startsWith('#')) {
      rows.push({ code, step: null })
      continue
    }
    let tokens = tokenize(body)
    if (tokens[0]?.kind === 'op' && LEAD_OPS.has(tokens[0].op)) tokens = tokens.slice(1)
    const first = tokens[0]
    if (first?.kind === 'word' && BARE.has(first.word.raw)) {
      // done < list.txt: the loop's redirection is read as a step of its own.
      const rest = lineText(tokens.slice(1))
      const step = rest !== '' && steps[k]?.text === rest ? steps[k++]! : null
      rows.push({ code, step })
      continue
    }
    if (first?.kind === 'op' && GROUPS.has(first.op)) {
      if (tokens.length > 1) return null
      rows.push({ code, step: null })
      continue
    }
    while (tokens[0]?.kind === 'word' && LEADS.has(tokens[0].word.raw)) tokens = tokens.slice(1)
    const text = lineText(tokens)
    const step = steps[k]
    if (text === '' || !step || step.text !== text) return null
    rows.push({ code, step })
    k++
    const opener = tokens.find(t => t.kind === 'redir' && /<<-?$/.test(t.text) && !t.text.includes('<<<'))
    if (opener?.kind === 'redir' && opener.target) heredoc = opener.target.value
  }
  return k === steps.length ? rows : null
}

// A step's flags and redirections on one line, each "-r in folders, recursively".
export const details = (s: Step): string => [...s.flags, ...s.notes].map(x => x.replace(': ', ' ')).join(' · ')

// A line of code cut to fit `width` columns, at a space or after a `/` rather than mid-word, each
// following piece indented two past the line's own indent. A word longer than the room is cut
// where the room ends. Only for drawing: the command itself is never changed.
export const breakLine = (line: string, width: number): string => {
  if (line.length <= width || width < 12) return line
  const pad = ' '.repeat(line.length - line.trimStart().length + 2)
  const out: string[] = []
  let rest = line
  let room = width
  while (rest.length > room) {
    const space = rest.lastIndexOf(' ', room)
    const slash = rest.lastIndexOf('/', room - 1)
    // A break too near the start would leave a stub of a line: cut at the edge instead.
    const floor = Math.floor(room / 3)
    let cut: number
    let next: number
    if (space >= floor && space + 1 >= slash + 1) [cut, next] = [space, space + 1]
    else if (slash >= floor) [cut, next] = [slash + 1, slash + 1]
    else [cut, next] = [room, room]
    out.push(rest.slice(0, cut).trimEnd())
    rest = pad + rest.slice(next).trimStart()
    room = width
  }
  out.push(rest)
  return out.join('\n')
}
