export type Token = { text: string; color?: string; dim?: true }

const KEYWORDS = new Set([
  'if', 'then', 'else', 'elif', 'fi', 'for', 'while', 'until', 'do', 'done', 'case', 'esac', 'in', 'function', 'select', 'time',
])
const BUILT_INS = new Set([
  'cd', 'echo', 'printf', 'export', 'unset', 'set', 'source', 'eval', 'exec', 'exit', 'return', 'read', 'local', 'declare',
  'test', 'true', 'false', 'shift', 'trap', 'wait', 'pwd', 'alias', 'type', 'command', 'builtin', 'let', 'readonly',
])

// Near the colours Claude Code's code blocks give shell in its dark theme.
const STRING = 'green'
const VARIABLE = 'cyan'
const KEYWORD = 'magenta'
const BUILT_IN = 'blue'

// One alternative a token: a comment, a quoted string, a variable, an operator, a word, spaces.
const TOKEN = /(#.*$)|('[^']*'?|"(?:\\.|[^"\\])*"?)|(\$\{[^}]*\}?|\$[A-Za-z_][A-Za-z0-9_]*|\$[0-9#?@*$!-])|(&&|\|\||[|;&<>()]+)|([^\s'"|;&<>()$#]+(?:#[^\s'"|;&<>()$]*)*)|(\s+|.)/gm

const ASSIGNMENT = /^[A-Za-z_][A-Za-z0-9_]*=/

export const highlight = (source: string): Token[] => {
  const tokens: Token[] = []
  // Keywords and built-ins are read where a command's name goes: first, after an operator, a line
  // break, a keyword such as `then`, or an assignment such as `LANG=C`.
  let atCommand = true
  for (const m of source.matchAll(TOKEN)) {
    const [text, comment, quoted, variable, operator, word] = m
    const isComment = comment !== undefined && (m.index === 0 || /\s/.test(source[m.index - 1]!))
    const isKeyword: boolean = word !== undefined && atCommand && KEYWORDS.has(word)
    if (isComment) tokens.push({ text, dim: true })
    else if (quoted !== undefined) tokens.push({ text, color: STRING })
    else if (variable !== undefined) tokens.push({ text, color: VARIABLE })
    else if (isKeyword) tokens.push({ text, color: KEYWORD })
    else if (word !== undefined && atCommand && BUILT_INS.has(word)) tokens.push({ text, color: BUILT_IN })
    else tokens.push({ text })
    if (operator !== undefined || text.includes('\n')) atCommand = true
    else if (text.trim() !== '') atCommand = isKeyword || (atCommand && ASSIGNMENT.test(text))
  }
  return tokens
}
