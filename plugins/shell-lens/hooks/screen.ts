// A small terminal emulator: replays what a command printed, escape sequences included, and
// answers the screen it leaves, as styled spans. A spinner or progress bar redrawn with \r, a
// menu redrawn with cursor-up and erase-line, a full-screen frame drawn after clearing: each
// shows as its last state, not as every frame glued together.

export type Style = { fg?: string; bg?: string; bold?: true; dim?: true; italic?: true; underline?: true; inverse?: true; strike?: true }
export type Span = { text: string } & Style
export type Line = Span[]
export type Screen = { lines: Line[]; fullScreen: Line[] | null }

type Cell = { ch: string; style: Style }

const BASE16 = ['#000000', '#cd3131', '#0dbc79', '#e5e510', '#2472c8', '#bc3fbc', '#11a8cd', '#e5e5e5', '#666666', '#f14c4c', '#23d18b', '#f5f543', '#3b8eea', '#d670d6', '#29b8db', '#ffffff']

const hex = (r: number, g: number, b: number) => `#${[r, g, b].map(n => Math.max(0, Math.min(255, n)).toString(16).padStart(2, '0')).join('')}`

const color256 = (n: number): string => {
  if (n < 16) return BASE16[n]!
  if (n < 232) {
    const i = n - 16
    const step = (v: number) => (v === 0 ? 0 : 55 + v * 40)
    return hex(step(Math.floor(i / 36)), step(Math.floor(i / 6) % 6), step(i % 6))
  }
  const g = 8 + (n - 232) * 10
  return hex(g, g, g)
}

const sgr = (style: Style, params: number[]): Style => {
  let s: Style = { ...style }
  if (params.length === 0) params = [0]
  for (let i = 0; i < params.length; i++) {
    const p = params[i]!
    if (p === 0) s = {}
    else if (p === 1) s.bold = true
    else if (p === 2) s.dim = true
    else if (p === 3) s.italic = true
    else if (p === 4) s.underline = true
    else if (p === 7) s.inverse = true
    else if (p === 9) s.strike = true
    else if (p === 22) (delete s.bold, delete s.dim)
    else if (p === 23) delete s.italic
    else if (p === 24) delete s.underline
    else if (p === 27) delete s.inverse
    else if (p === 29) delete s.strike
    else if (p >= 30 && p <= 37) s.fg = BASE16[p - 30]
    else if (p >= 90 && p <= 97) s.fg = BASE16[p - 90 + 8]
    else if (p >= 40 && p <= 47) s.bg = BASE16[p - 40]
    else if (p >= 100 && p <= 107) s.bg = BASE16[p - 100 + 8]
    else if (p === 39) delete s.fg
    else if (p === 49) delete s.bg
    else if (p === 38 || p === 48) {
      const key = p === 38 ? 'fg' : 'bg'
      if (params[i + 1] === 5 && params[i + 2] !== undefined) {
        s[key] = color256(params[i + 2]!)
        i += 2
      } else if (params[i + 1] === 2 && params[i + 4] !== undefined) {
        s[key] = hex(params[i + 2]!, params[i + 3]!, params[i + 4]!)
        i += 4
      }
    }
  }
  return s
}

const MAX_ROWS = 5000

export const render = (input: string): Screen => {
  let grid: Cell[][] = [[]]
  let row = 0
  let col = 0
  let style: Style = {}
  let saved: { row: number; col: number } = { row: 0, col: 0 }
  let mainGrid: Cell[][] | null = null
  let mainCursor = { row: 0, col: 0 }
  let fullScreen: Cell[][] | null = null

  const line = (r: number) => {
    while (grid.length <= r) grid.push([])
    return grid[r]!
  }
  const put = (ch: string) => {
    const l = line(row)
    while (l.length < col) l.push({ ch: ' ', style: {} })
    l[col] = { ch, style }
    col++
  }
  const clearScreen = () => {
    grid = [[]]
    row = 0
    col = 0
  }

  let i = 0
  while (i < input.length) {
    const c = input[i]!
    const code = c.charCodeAt(0)
    if (c === '\x1b') {
      const next = input[i + 1]
      if (next === '[') {
        const m = /^\x1b\[([?>=!]?)([\d;:]*)([ -/]*)([@-~])/.exec(input.slice(i, i + 64))
        if (!m) {
          i += 2
          continue
        }
        i += m[0].length
        const priv = m[1]
        const params = m[2] === '' ? [] : m[2]!.split(/[;:]/).map(n => (n === '' ? 0 : Number(n)))
        const n = params[0] || 1
        switch (m[4]) {
          case 'm':
            if (!priv) style = sgr(style, params)
            break
          case 'A':
            row = Math.max(0, row - n)
            break
          case 'B':
          case 'e':
            row += n
            break
          case 'C':
          case 'a':
            col += n
            break
          case 'D':
            col = Math.max(0, col - n)
            break
          case 'E':
            row += n
            col = 0
            break
          case 'F':
            row = Math.max(0, row - n)
            col = 0
            break
          case 'G':
          case '`':
            col = Math.max(0, n - 1)
            break
          case 'd':
            row = Math.max(0, n - 1)
            break
          case 'H':
          case 'f':
            row = Math.max(0, (params[0] || 1) - 1)
            col = Math.max(0, (params[1] || 1) - 1)
            break
          case 'J': {
            const mode = params[0] ?? 0
            if (mode === 2 || mode === 3) clearScreen()
            else if (mode === 0) {
              line(row).length = Math.min(line(row).length, col)
              grid.length = row + 1
            } else if (mode === 1) {
              for (let r = 0; r < row; r++) grid[r] = []
              const l = line(row)
              for (let k = 0; k <= col && k < l.length; k++) l[k] = { ch: ' ', style: {} }
            }
            break
          }
          case 'K': {
            const mode = params[0] ?? 0
            const l = line(row)
            if (mode === 0) l.length = Math.min(l.length, col)
            else if (mode === 1) for (let k = 0; k <= col && k < l.length; k++) l[k] = { ch: ' ', style: {} }
            else l.length = 0
            break
          }
          case 'X': {
            const l = line(row)
            for (let k = col; k < col + n && k < l.length; k++) l[k] = { ch: ' ', style: {} }
            break
          }
          case 'P': {
            line(row).splice(col, n)
            break
          }
          case 's':
            saved = { row, col }
            break
          case 'u':
            ;({ row, col } = saved)
            break
          case 'h':
          case 'l':
            if (priv === '?' && /^(1049|47|1047)$/.test(String(params[0]))) {
              if (m[4] === 'h' && mainGrid === null) {
                mainGrid = grid
                mainCursor = { row, col }
                clearScreen()
              } else if (m[4] === 'l' && mainGrid !== null) {
                fullScreen = grid
                grid = mainGrid
                ;({ row, col } = mainCursor)
                mainGrid = null
              }
            }
            break
          default:
            break
        }
        continue
      }
      if (next === ']' || next === 'P' || next === '_' || next === '^') {
        // OSC / DCS / APC / PM: up to BEL or ST. An OSC 8 link keeps its visible text.
        let j = i + 2
        while (j < input.length && input[j] !== '\x07' && !(input[j] === '\x1b' && input[j + 1] === '\\')) j++
        i = input[j] === '\x07' ? j + 1 : j + 2
        continue
      }
      if (next === '7') saved = { row, col }
      else if (next === '8') ({ row, col } = saved)
      else if (next === 'M') row = Math.max(0, row - 1)
      else if (next === 'c') clearScreen()
      i += next === '(' || next === ')' || next === '#' ? 3 : 2
      continue
    }
    if (c === '\r') {
      if (input[i + 1] === '\n') {
        i++
        continue
      }
      col = 0
      i++
      continue
    }
    if (c === '\n') {
      row++
      col = 0
      if (row > MAX_ROWS) {
        grid.splice(0, grid.length - MAX_ROWS)
        row = grid.length
      }
      i++
      continue
    }
    if (c === '\b') {
      col = Math.max(0, col - 1)
      i++
      continue
    }
    if (c === '\t') {
      const to = (Math.floor(col / 8) + 1) * 8
      while (col < to) put(' ')
      i++
      continue
    }
    if (code < 0x20 || code === 0x7f || (code >= 0x80 && code < 0xa0)) {
      i++
      continue
    }
    // A surrogate pair is one character.
    if (code >= 0xd800 && code <= 0xdbff && i + 1 < input.length) {
      put(input.slice(i, i + 2))
      i += 2
      continue
    }
    put(c)
    i++
  }

  if (mainGrid !== null) {
    // Still in the alternate screen when the output ended: that frame is what was on screen.
    fullScreen = grid
    grid = mainGrid
  }
  return { lines: toLines(grid), fullScreen: fullScreen ? toLines(fullScreen) : null }
}

const same = (a: Style, b: Style) =>
  a.fg === b.fg && a.bg === b.bg && a.bold === b.bold && a.dim === b.dim && a.italic === b.italic && a.underline === b.underline && a.inverse === b.inverse && a.strike === b.strike

const toLines = (grid: Cell[][]): Line[] => {
  const lines = grid.map(cells => {
    const spans: Span[] = []
    for (const cell of cells) {
      const last = spans[spans.length - 1]
      if (last && same(last, cell.style)) last.text += cell.ch
      else spans.push({ ...cell.style, text: cell.ch })
    }
    // Trailing blanks with no background say nothing.
    const tail = spans[spans.length - 1]
    if (tail && !tail.bg && !tail.inverse) {
      tail.text = tail.text.replace(/\s+$/, '')
      if (tail.text === '') spans.pop()
    }
    return spans
  })
  while (lines.length > 0 && lines[lines.length - 1]!.length === 0) lines.pop()
  while (lines.length > 0 && lines[0]!.length === 0) lines.shift()
  return lines
}

export const plain = (line: Line) => line.map(s => s.text).join('')
