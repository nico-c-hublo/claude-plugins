// A small shell reader: enough of POSIX sh / bash to split what an agent runs into the simple
// commands it is made of, say how they connect, and find the scripts nested inside them
// ($(...), backticks, ( ... ), bash -c '...', xargs CMD, find -exec CMD ;).
// It never runs anything and never fails: what it cannot read stays one opaque word.

import { REDIRECT, basename, describeParts, describeRedirect, redirectDanger, worstDanger, type Danger, type Parts } from './glossary'

export type Joiner = 'first' | 'and' | 'or' | 'then' | 'pipe' | 'background'

export type Step = {
  depth: number
  joiner: Joiner
  text: string
  // What it does, in plain words, keyword prefixes (if, while) included: the line beside its code.
  what: string
  flags: string[]
  explain: string
  notes: string[]
  // Null when safe. Nested commands carry their own.
  danger: Danger | null
  nested: Step[]
  // After then, else, if or !: it runs, or counts, on a condition.
  isGuarded?: true
}

type Word = { raw: string; value: string; subs: string[] }
type Simple = { words: Word[]; redirects: string[] }
type Token = { kind: 'word'; word: Word } | { kind: 'op'; op: string } | { kind: 'redir'; text: string; target?: Word }

const explainOf = (what: string, flags: string[]) => (flags.length > 0 ? `${what} (${flags.join('; ')})` : what)

const withWhat = (s: Step, what: string): Step => ({ ...s, what, explain: explainOf(what, s.flags) })

const OPERATORS = ['&&', '||', ';;', '|&', '|', ';', '&', '\n']

const isSpace = (c: string) => c === ' ' || c === '\t'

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

  // Their bodies start on the line after the one that opened them.
  const skipHeredocBodies = () => {
    i++
    for (const tag of heredocs.splice(0)) {
      while (i < src.length) {
        const end = src.indexOf('\n', i)
        const line = src.slice(i, end === -1 ? src.length : end)
        i = end === -1 ? src.length : end + 1
        if (line.trim() === tag) break
      }
    }
  }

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
      skipHeredocBodies()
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

const readGroup = (tokens: Token[], from: number, open: string, close: string): { inner: Token[]; end: number } => {
  let level = 1
  let end = from
  const inner: Token[] = []
  while (end < tokens.length) {
    const tk = tokens[end]!
    if (tk.kind === 'op' && tk.op === open) level++
    if (tk.kind === 'op' && tk.op === close) {
      level--
      if (level === 0) break
    }
    inner.push(tk)
    end++
  }
  return { inner, end }
}

export const explainScript = (src: string, depth = 0): Step[] => {
  if (depth > MAX_DEPTH) return []
  const tokens = tokenize(src)
  const steps: Step[] = []
  let joiner: Joiner = 'first'
  let simple: Simple = { words: [], redirects: [] }
  let pendingNotes: string[] = []
  let i = 0
  // The variables that hold a temporary folder or file here, and how deep in if, for, while or case.
  const temps = new Set<string>()
  let block = 0

  const flush = (terminator = '') => {
    if (simple.words.length === 0 && simple.redirects.length === 0) return
    steps.push(explainSimple(simple, joiner, depth, pendingNotes, temps))
    const isSure = block === 0 && (joiner === 'first' || joiner === 'then') && terminator !== '&' && !terminator.startsWith('|')
    noteTemps(temps, simple.words, isSure)
    simple = { words: [], redirects: [] }
    pendingNotes = []
  }

  while (i < tokens.length) {
    const t = tokens[i]!
    if (t.kind === 'word') {
      const v = t.word.value
      if (simple.words.length === 0 && v in KEYWORDS) {
        if (KEYWORDS[v]) pendingNotes.push(KEYWORDS[v]!)
        if (v === 'if' || v === 'while' || v === 'until' || v === 'case') block++
        else if (v === 'fi' || v === 'done' || v === 'esac') block--
        i++
        continue
      }
      if (simple.words.length === 0 && (v === 'for' || v === 'select')) {
        const name = tokens[i + 1]?.kind === 'word' ? (tokens[i + 1] as { word: Word }).word.value : '?'
        let j = i + 2
        const list: string[] = []
        if (tokens[j]?.kind === 'word' && (tokens[j] as { word: Word }).word.value === 'in') {
          j++
          while (tokens[j]?.kind === 'word') list.push((tokens[j++] as { word: Word }).word.raw)
        }
        const subs = list.flatMap(w => tokenize(w).flatMap(tk => (tk.kind === 'word' ? tk.word.subs : [])))
        temps.delete(name)
        block++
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
      // What a group assigns is not followed.
      temps.clear()
      const close = t.op === '(' ? ')' : '}'
      const { inner, end } = readGroup(tokens, i + 1, t.op, close)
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
      i = end + 1
    } else {
      flush(t.op)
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

const WRAPPERS: Record<string, { explain: string; commandAt: (args: string[]) => number }> = {
  sudo: { explain: 'as root', commandAt: args => args.findIndex(a => !a.startsWith('-')) },
  env: { explain: 'with the environment set', commandAt: args => args.findIndex(a => !a.startsWith('-') && !a.includes('=')) },
  nohup: { explain: 'immune to hangups', commandAt: () => 0 },
  time: { explain: 'timing it', commandAt: args => args.findIndex(a => !a.startsWith('-')) },
  nice: { explain: 'at low priority', commandAt: args => args.findIndex(a => !a.startsWith('-') && !/^\d+$/.test(a)) },
  timeout: { explain: 'stopping it after a time limit', commandAt: args => args.findIndex((a, i) => i > 0 && !a.startsWith('-') && /^\D/.test(a)) },
  // With -v or -V, `command` looks its argument up and runs nothing.
  command: { explain: 'bypassing aliases and functions', commandAt: args => (args.some(a => /^-[pvV]*[vV]/.test(a)) ? -1 : args.findIndex(a => !a.startsWith('-'))) },
  exec: { explain: 'replacing the shell', commandAt: () => 0 },
  caffeinate: { explain: 'keeping the Mac awake', commandAt: args => args.findIndex(a => !a.startsWith('-')) },
}

const SHELLS = new Set(['bash', 'sh', 'zsh', 'dash', 'ksh'])

const ASSIGN = /^([A-Za-z_]\w*)(\+?)=(.*)$/s
// These may set a variable anew, to anything.
const SETTERS = new Set(['export', 'declare', 'typeset', 'local', 'readonly', 'unset', 'read', 'mapfile', 'getopts', 'printf'])

// Literal, under a temp folder, or what mktemp makes there: nothing the shell could point elsewhere.
const isTempValue = (value: string) =>
  /^\$\(mktemp( -d)?\)$/.test(value) || (!/[$`]/.test(value.replace(/^\$\{?TMPDIR\}?/, '')) && !redirectDanger(`>${value}/x`))

const noteTemps = (temps: Set<string>, words: Word[], isSure: boolean) => {
  const [first] = words
  if (!first) return
  if (words.every(w => ASSIGN.test(w.raw))) {
    for (const w of words) {
      const [, name, plus, value] = ASSIGN.exec(w.value)!
      if (isSure && plus === '' && isTempValue(value!)) temps.add(name!)
      else temps.delete(name!)
    }
  } else if (first.value === 'eval' || first.value === 'source' || first.value === '.') temps.clear()
  else if (SETTERS.has(first.value)) for (const w of words.slice(1)) temps.delete(w.value.split(/\+?=/)[0]!)
}

// Only to judge what a write destroys: a variable known to be temporary reads as a temp path.
const inTemp = (text: string, temps: Set<string>) =>
  text.replace(/\$\{?([A-Za-z_]\w*)\}?/g, (all, name: string) => (temps.has(name) ? '/tmp/var' : all))

const INTERPRETERS: Record<string, string> = { python: 'Python', python3: 'Python', node: 'JavaScript', bun: 'JavaScript', ruby: 'Ruby', bash: 'bash', sh: 'shell', zsh: 'zsh' }

const operatorOf = (redirect: string) => REDIRECT.exec(redirect)?.[2]
const isHeredoc = (redirect: string) => operatorOf(redirect) === '<<' || operatorOf(redirect) === '<<-'
const writesOutput = (redirect: string) => /^1?(>>|>\||&>>|&>|>(?!&))/.test(redirect)

// A command fed a heredoc, where that says more than its name: the redirections it covers are not
// noted again.
const fed = (values: string[], redirects: string[]): { what: string; covered: (redirect: string) => boolean } | null => {
  if (!redirects.some(isHeredoc)) return null
  const name = basename(values[0]!)
  const args = values.slice(1)
  if (name === 'cat' && args.every(a => a === '-')) {
    const out = redirects.find(writesOutput)
    const target = out?.replace(/^1?(>>|>\||&>>|&>|>)/, '')
    const what =
      out === undefined ? 'print the text below' : operatorOf(out)?.endsWith('>>') ? `add the text below to the end of ${target}` : `write the text below to ${target}, replacing it`
    return { what, covered: r => isHeredoc(r) || writesOutput(r) }
  }
  const language = INTERPRETERS[name]
  if (language && (args.includes('-') || args.every(a => a.startsWith('-')))) return { what: `run the ${language} script below`, covered: isHeredoc }
  return null
}

const explainSimple = (simple: Simple, joiner: Joiner, depth: number, pre: string[], temps: Set<string>): Step => {
  const words = simple.words
  const text = [...words.map(w => w.raw), ...simple.redirects].join(' ')
  let redirects = simple.redirects
  const nested: Step[] = []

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
    parts = { ...describeParts(values), danger: describeParts(values.map(v => inTemp(v, temps))).danger }
    const name = basename(values[0]!)
    const wrap = WRAPPERS[name]
    if (wrap) {
      const at = wrap.commandAt(values.slice(1))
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
  const input = values.length > 0 ? fed(values, redirects) : null
  if (input) {
    parts = { ...parts, what: input.what }
    redirects = redirects.filter(r => !input.covered(r))
  }
  const notes = redirects.map(describeRedirect)
  if (assigns.length > 0 && values.length > 0) notes.unshift(`with ${assigns.map(a => `$${a}`).join(', ')} set for this command`)

  const what = [...pre, parts.what].join(' ')
  const stepDanger = simple.redirects.map(r => redirectDanger(inTemp(r, temps))).reduce(worstDanger, parts.danger)
  return { depth, joiner, text, what, flags: parts.flags, explain: explainOf(what, parts.flags), notes, danger: stepDanger, nested, ...(pre.length > 0 ? { isGuarded: true as const } : {}) }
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

export const countSteps = (steps: Step[]): number => steps.reduce((n, s) => n + 1 + countSteps(s.nested), 0)

export const firstDanger = (steps: Step[]): Uppercase<Danger> | null => {
  for (const s of steps) {
    const found = (s.danger?.toUpperCase() as Uppercase<Danger> | undefined) ?? firstDanger(s.nested)
    if (found) return found
  }
  return null
}

// One line of the laid-out command and the step it runs; null for a line that runs nothing of its
// own: a keyword (do, then, fi, done), a comment, a heredoc body.
// `input` marks a heredoc: the lines fed to the command, then the tag that ends them.
export type Row = { code: string; step: Step | null; input?: 'body' | 'end' }

const BARE = new Set(['do', 'then', 'else', 'fi', 'done', 'esac', ';;'])
const GROUPS = new Set(['(', ')', '{', '}'])
const LEADS = new Set(['if', 'elif', 'while', 'until', '!'])
const LEAD_OPS = new Set(['&&', '||', '|', '|&'])

// Written as explainSimple writes Step.text: annotate compares the two.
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
      const isEnd = code.trim() === heredoc
      rows.push({ code, step: null, input: isEnd ? 'end' : 'body' })
      if (isEnd) heredoc = null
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

// Past INPUT_FOLD_OVER lines, a heredoc shows its first INPUT_SHOWN.
const INPUT_SHOWN = 3
const INPUT_FOLD_OVER = 5

export const foldLines = (body: string[]): { shown: string[]; hidden: number } =>
  body.length > INPUT_FOLD_OVER ? { shown: body.slice(0, INPUT_SHOWN), hidden: body.length - INPUT_SHOWN } : { shown: body, hidden: 0 }

// For a command shown as written: a heredoc inside a quoted $(…) has no rows of its own.
export const foldHeredocs = (text: string): { code: string; isFolded: boolean } => {
  const lines = text.split('\n')
  const out: string[] = []
  let isFolded = false
  for (let i = 0; i < lines.length; i++) {
    out.push(lines[i]!)
    const tag = /(?<!<)<<-?(?!<)\s*\\?['"]?([A-Za-z_]\w*)/.exec(lines[i]!)?.[1]
    if (tag === undefined) continue
    const end = lines.findIndex((l, j) => j > i && l.trim() === tag)
    if (end === -1) continue
    const { shown, hidden } = foldLines(lines.slice(i + 1, end))
    out.push(...shown, ...(hidden > 0 ? [`… ${hidden} more lines`] : []), lines[end]!)
    isFolded ||= hidden > 0
    i = end
  }
  return { code: out.join('\n'), isFolded }
}

export type Place = { number: number | null; lead: string }

// Each pipeline of the command, numbered, with what it waits for. A step that is not shown takes no
// number.
export const places = (steps: Step[], isShown: (step: Step, at: number) => boolean): Place[] => {
  let count = 0
  const chain = new Set<Joiner>()
  const out = steps.map((s, i): Place => {
    if (s.joiner !== 'and' && s.joiner !== 'or' && s.joiner !== 'pipe') chain.clear()
    if (s.joiner === 'pipe' || !isShown(s, i)) return { number: null, lead: '' }
    let lead = s.joiner === 'background' ? 'in the background, at once: ' : ''
    if (count > 0 && (s.joiner === 'and' || s.joiner === 'or')) {
      chain.add(s.joiner)
      // Past a mix of && and ||, no single earlier one decides it.
      lead = `if ${chain.size === 1 ? count : 'that'} ${s.joiner === 'and' ? 'worked' : 'failed'}: `
    }
    return { number: ++count, lead }
  })
  return count > 1 ? out : out.map(p => ({ number: null, lead: p.lead }))
}

// An echo that only marks where one part of the output ends.
export type Separator = { title: string; printed: string }

const SEPARATOR = /^[-=#*]{2,}[ \t]*(.*?)[ \t]*(?:[-=#*]{2,})?$/

const separatorOf = (s: Step, next: Step | undefined): Separator | null => {
  if (s.notes.length > 0 || s.nested.length > 0) return null
  // Said on a condition, it tells how things went; piped on, it marks no part of the output.
  if (s.isGuarded || s.joiner === 'or' || s.joiner === 'pipe' || next?.joiner === 'or' || next?.joiner === 'pipe') return null
  if (s.joiner === 'and' && next === undefined) return null
  const [name, ...args] = tokenize(s.text).flatMap(t => (t.kind === 'word' ? [t.word.raw] : []))
  if (name !== 'echo' && name !== 'printf') return null
  const said = args.filter(a => !/^-[neE]+$/.test(a))
  if (said.length !== 1) return null
  const printed = said[0]!.replace(/^(['"])(.*)\1$/s, '$2').replace(/\\n/g, '').trim()
  const m = SEPARATOR.exec(printed)
  return m === null ? null : { title: m[1]!.replace(/:$/, ''), printed }
}

export const separatorsOf = (steps: Step[]): (Separator | null)[] => steps.map((s, i) => separatorOf(s, steps[i + 1]))

export const details = (s: Step): string => [...s.flags, ...s.notes].map(x => x.replace(': ', ' ')).join(' · ')

// Only for drawing: the command itself is never changed.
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
