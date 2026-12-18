import { connect, type Socket } from 'node:net'

import type { ViewerAction } from '../../types'
import { lineReader } from './lines'
import { withDefaults, type ViewerState } from './view'

// The bridge may not listen yet when the viewer starts: it tries again until then.
const RETRY_MS = 50
const WAIT_MS = 5_000

// Reads each state the bridge relays, then calls `onEnd` once the bridge closes, or once it never
// answered: either way the viewer is done. Returns how to send the person's actions back.
export const follow = (path: string, onState: (state: ViewerState) => void, onEnd: () => void, waitMs = WAIT_MS) => {
  const startedAt = Date.now()
  let connected: Socket | null = null
  const attempt = () => {
    let isConnected = false
    const socket = connect(path)
    socket.setEncoding('utf8')
    socket.on('connect', () => {
      isConnected = true
      connected = socket
    })
    socket.on(
      'data',
      lineReader(line => {
        const state = parse(line)
        if (state !== null) onState(state)
      }),
    )
    // A 'close' follows every error.
    socket.on('error', () => undefined)
    socket.on('close', () => {
      if (!isConnected && Date.now() - startedAt < waitMs) setTimeout(attempt, RETRY_MS)
      else onEnd()
    })
  }
  attempt()
  return (action: ViewerAction) => void connected?.write(`${JSON.stringify(action)}\n`)
}

// A line that is no state is skipped: the next whole state replaces it.
const parse = (line: string): ViewerState | null => {
  try {
    return withDefaults(JSON.parse(line) as Partial<ViewerState>)
  } catch {
    return null
  }
}
