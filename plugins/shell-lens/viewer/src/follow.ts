import { connect } from 'node:net'

import { withDefaults, type ViewerState } from './view'

// The bridge may not listen yet when the viewer starts: it tries again until then.
const RETRY_MS = 50
const WAIT_MS = 5_000

// Reads each state the bridge relays, then calls `onEnd` once the bridge closes, or once it never
// answered: either way the viewer is done.
export const follow = (path: string, onState: (state: ViewerState) => void, onEnd: () => void, waitMs = WAIT_MS) => {
  const startedAt = Date.now()
  const attempt = () => {
    let buffer = ''
    let isConnected = false
    const socket = connect(path)
    socket.setEncoding('utf8')
    socket.on('connect', () => {
      isConnected = true
    })
    socket.on('data', (piece: string) => {
      buffer += piece
      for (let at = buffer.indexOf('\n'); at >= 0; at = buffer.indexOf('\n')) {
        const line = buffer.slice(0, at)
        buffer = buffer.slice(at + 1)
        const state = parse(line)
        if (state !== null) onState(state)
      }
    })
    // A 'close' follows every error.
    socket.on('error', () => undefined)
    socket.on('close', () => {
      if (!isConnected && Date.now() - startedAt < waitMs) setTimeout(attempt, RETRY_MS)
      else onEnd()
    })
  }
  attempt()
}

// A line that is no state is skipped: the next whole state replaces it.
const parse = (line: string): ViewerState | null => {
  try {
    return withDefaults(JSON.parse(line) as Partial<ViewerState>)
  } catch {
    return null
  }
}
