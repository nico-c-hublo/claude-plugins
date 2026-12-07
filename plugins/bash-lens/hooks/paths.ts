// File paths in a command's output, so the pane can draw them as links to the file.

export type Piece = { text: string; href: string | null }

// A run of characters a path can be made of; quotes, brackets and commas end it.
const TOKEN = /[^\s'"`()<>[\]{},;|]+/g
// What may close a path in prose or a compiler's message: a full stop, a colon, a line and column.
const TRAILING = /(?::\d+(?::\d+)?)?[.:]*$/
const EXTENSION = /\.[A-Za-z0-9]{1,10}$/

// The path a token names, without its line and column; null for anything else: a URL, a flag,
// an assignment, a fraction (1/2), a word with a slash in it (and/or).
const pathOf = (token: string): string | null => {
  if (token.includes('://') || token.startsWith('-') || token.includes('=') || token.startsWith('~')) return null
  const path = token.replace(TRAILING, '')
  if (path.length < 2) return null
  const hasLine = /:\d+/.test(token.slice(path.length))
  const isRooted = /^(\/|\.\.?\/)[^/]/.test(path)
  const isNested = path.includes('/') && EXTENSION.test(path.split('/').pop()!)
  const isFileAtLine = hasLine && EXTENSION.test(path) && /^[\w.@+-]+$/.test(path)
  return isRooted || isNested || isFileAtLine ? path : null
}

const normalize = (abs: string) => {
  const out: string[] = []
  for (const part of abs.split('/')) {
    if (part === '' || part === '.') continue
    if (part === '..') out.pop()
    else out.push(part)
  }
  return `/${out.join('/')}`
}

// A file: URL for a path, relative paths read from `cwd`.
export const fileHref = (path: string, cwd: string) => `file://${encodeURI(normalize(path.startsWith('/') ? path : `${cwd}/${path}`))}`

// The text cut into plain pieces and paths; the pieces join back to the text.
export const linkPaths = (text: string, cwd: string): Piece[] => {
  const pieces: Piece[] = []
  let at = 0
  for (const match of text.matchAll(TOKEN)) {
    const path = pathOf(match[0])
    if (path === null) continue
    const start = match.index!
    if (start > at) pieces.push({ text: text.slice(at, start), href: null })
    pieces.push({ text: path, href: fileHref(path, cwd) })
    at = start + path.length
  }
  if (at < text.length) pieces.push({ text: text.slice(at), href: null })
  return pieces
}
