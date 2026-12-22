import { EventEmitter } from 'node:events'
import { PassThrough } from 'node:stream'
import { render } from 'ink'
import type { ReactElement } from 'react'

import { MOUSE_OFF, MOUSE_ON } from '../src/mouse'

export const ESCAPES = /\x1b\[[0-9;]*m|\x1b\]8;;[^\x07]*\x07/g
export const KEY = { up: '\x1b[A', down: '\x1b[B', pageUp: '\x1b[5~', pageDown: '\x1b[6~', enter: '\r', escape: '\x1b' }

// A node drawn in a terminal of this size, which keeps each frame it is sent.
export const mounted = (node: ReactElement, rows = 60, columns = 100) => {
  const stdin = Object.assign(new PassThrough(), { isTTY: true, setRawMode: () => stdin, ref: () => stdin, unref: () => stdin })
  const stdout = Object.assign(new EventEmitter(), {
    columns,
    rows,
    isTTY: true,
    frames: [] as string[],
    modes: [] as string[],
    write(text: string, onWritten?: () => void) {
      if (text === MOUSE_ON || text === MOUSE_OFF) this.modes.push(text)
      else this.frames.push(text)
      onWritten?.()
      return true
    },
  })
  const app = render(node, { stdin: stdin as never, stdout: stdout as never, debug: true, interactive: true, patchConsole: false })
  return { stdin, stdout, app, last: () => stdout.frames.at(-1)!.replace(ESCAPES, '') }
}
