import { useStdin, useStdout } from 'ink'
import { useEffect, useEffectEvent } from 'react'

// Cells are counted from 0, from the top left of the screen.
export type MouseEvent = { kind: 'press'; x: number; y: number } | { kind: 'wheel'; direction: 1 | -1 }

// Presses and the wheel alone (1000), not the pointer's moves; positions as decimal text (1006).
export const MOUSE_ON = '\x1b[?1000h\x1b[?1006h'
export const MOUSE_OFF = '\x1b[?1006l\x1b[?1000l'

const REPORT = /\x1b\[<(\d+);(\d+);(\d+)([Mm])/g
const UNFINISHED_REPORT = /\x1b(?:\[(?:<[\d;]*)?)?$/

const LEFT = 0
const WHEEL_UP = 64
const WHEEL_DOWN = 65

const eventOf = (button: number, column: number, row: number, isRelease: boolean): MouseEvent | null => {
  if (isRelease) return null
  if (button === LEFT) return { kind: 'press', x: column - 1, y: row - 1 }
  if (button === WHEEL_UP) return { kind: 'wheel', direction: -1 }
  if (button === WHEEL_DOWN) return { kind: 'wheel', direction: 1 }
  return null
}

export const mouseReader = (onMouse: (event: MouseEvent) => void) => {
  let rest = ''
  return (piece: string) => {
    const text = rest + piece
    rest = UNFINISHED_REPORT.exec(text)?.[0] ?? ''
    for (const [, button, column, row, end] of text.matchAll(REPORT)) {
      const event = eventOf(Number(button), Number(column), Number(row), end === 'm')
      if (event !== null) onMouse(event)
    }
  }
}

// Ink drops the mouse's reports before useInput. It reads stdin by 'readable', and each chunk it
// reads is also a 'data' event, so listening to those takes nothing from it.
export const useMouse = (onMouse: (event: MouseEvent) => void, { isActive }: { isActive: boolean }) => {
  const { stdin } = useStdin()
  const { stdout } = useStdout()
  const handle = useEffectEvent(onMouse)
  useEffect(() => {
    if (!isActive) return
    const read = mouseReader(event => handle(event))
    const onData = (chunk: unknown) => read(String(chunk))
    stdin.on('data', onData)
    stdout.write(MOUSE_ON)
    return () => {
      stdin.off('data', onData)
      stdout.write(MOUSE_OFF)
    }
  }, [isActive, stdin, stdout])
}
