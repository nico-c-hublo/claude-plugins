import { Box as InkBox, Text as InkText, type TextProps as InkTextProps } from 'ink'
import { Children, createElement as el, useEffect, useState, type ReactNode } from 'react'

import type { CardElements } from '../../hooks/card'
import { highlight } from './highlight'

type Props = Record<string, unknown> & { children?: ReactNode }

// Claude Code's dark theme, near enough: the viewer runs apart from Claude Code and cannot read
// the person's theme. Any other colour is Ink's to read (a name or a hex).
const THEME: Record<string, string> = {
  text: '#ffffff',
  inactive: '#999999',
  subtle: '#505050',
  suggestion: '#b1b9f9',
  success: '#4eba65',
  error: '#ff6b80',
  warning: '#ffc107',
  claude: '#d77757',
  permission: '#b1b9f9',
}
const ACCENT = THEME.claude

const paint = (color: unknown) => (typeof color === 'string' ? (THEME[color] ?? color) : undefined)

// Ink 8 truncates the text of a box that shrank in a row one column wider than the box, over its
// neighbour or the card's padding; from a zero basis it fits. The card's boxes that both grow and
// shrink are each the one that takes what is left of their row, which a zero basis does not change.
const basisOf = ({ flexGrow, flexShrink, flexBasis, width }: Props) =>
  Number(flexGrow) > 0 && Number(flexShrink) > 0 && flexBasis === undefined && width === undefined ? { flexBasis: 0 } : {}

// Ink has no pointer, and no scrolling of its own: a box that would scroll keeps what fits.
const Box = ({ hover, overflowX, overflowY, mono, blur, anchor, borderColor, backgroundColor, children, ...rest }: Props) =>
  el(
    InkBox,
    {
      ...rest,
      ...basisOf(rest),
      ...(overflowX !== undefined || overflowY !== undefined ? { overflow: 'hidden' } : {}),
      borderColor: paint(borderColor),
      backgroundColor: paint(backgroundColor),
    },
    children,
  )

// Claude Code's own spellings, and what Ink calls them.
const WRAPS: Record<string, NonNullable<InkTextProps['wrap']>> = {
  wrap: 'wrap',
  truncate: 'truncate',
  'truncate-start': 'truncate-start',
  'truncate-middle': 'truncate-middle',
  'truncate-end': 'truncate-end',
  end: 'truncate-end',
  middle: 'truncate-middle',
  clip: 'truncate-end',
}

const Text = ({ hover, size, weight, mono, tabular, dir, maxLines, color, backgroundColor, wrap, children, ...rest }: Props) =>
  el(
    InkText,
    {
      ...rest,
      color: paint(color),
      backgroundColor: paint(backgroundColor),
      ...(typeof wrap === 'string' ? { wrap: WRAPS[wrap] ?? 'truncate-end' } : {}),
    },
    children,
  )

const Code = ({ source, wrap }: Props) =>
  el(
    InkText,
    { wrap: wrap === 'truncate-end' ? 'truncate-end' : 'wrap' },
    ...highlight(String(source)).map(t => (t.color === undefined && !t.dim ? t.text : el(InkText, { color: t.color, dimColor: t.dim }, t.text))),
  )

// OSC 8: a terminal that knows it opens the address on a click, others show the text alone.
export const hyperlink = (href: string, text: string) => `\x1b]8;;${href}\x07${text}\x1b]8;;\x07`

const Link = ({ href, label, children }: Props) => {
  const text = typeof children === 'string' ? children : typeof label === 'string' ? label : String(href)
  return el(InkText, null, hyperlink(String(href), text))
}

const FRAMES = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏']

const Progress = ({ label, color }: Props) => {
  const [frame, setFrame] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => setFrame(f => (f + 1) % FRAMES.length), 80)
    return () => clearInterval(timer)
  }, [])
  return el(InkText, null, el(InkText, { color: paint(color) }, FRAMES[frame]), ` ${String(label)}`)
}

// A button holding elements is a card: the terminal keeps one column at its left, where the focus
// draws its bar. Pressing comes with the viewer's keys.
const Button = ({ label, hotkey, plain, dimColor, variant, children }: Props) => {
  if (Children.count(children) > 0) return el(InkBox, { flexDirection: 'column', paddingLeft: 1 }, children)
  const text = el(InkText, { dimColor: dimColor === true, bold: variant === 'primary' }, String(label ?? ''))
  if (plain) return el(InkText, null, ...(hotkey ? [el(InkText, { color: ACCENT }, String(hotkey)), ': '] : []), text)
  return el(InkText, null, '[', text, ']')
}

// card.tsx types them as Claude Code's element constructors; here they are React components.
export const elements = { Box, Text, Button, Code, Link, Progress } as unknown as CardElements
