import { rmSync, statSync } from 'node:fs'
import { createServer, type Socket } from 'node:net'
import { createInterface } from 'node:readline'
import type { Readable } from 'node:stream'

// The mod's end of the terminal pane: each line on its input is a whole state, relayed to the
// viewers connected to the socket, and the last one again to a viewer that connects late. Its input
// closing (Claude Code ended, a crash included) ends it, and closing the socket ends the viewer.
export const bridge = (path: string, input: Readable = process.stdin) => {
  const viewers = new Set<Socket>()
  let latest: string | null = null
  let inode: number | null = null
  let isEnded = false
  let ended: () => void = () => undefined
  let failed: (error: Error) => void = () => undefined
  const closed = new Promise<void>((resolve, reject) => {
    ended = resolve
    failed = reject
  })

  const server = createServer(socket => {
    viewers.add(socket)
    socket.on('close', () => viewers.delete(socket))
    socket.on('error', () => socket.destroy())
    if (latest !== null) socket.write(latest)
  })
  const lines = createInterface({ input, crlfDelay: Infinity })

  const end = () => {
    if (isEnded) return
    isEnded = true
    lines.close()
    for (const viewer of viewers) viewer.destroy()
    server.close(() => {
      // A bridge started after this one, for the same session, may hold the path by now.
      try {
        if (inode !== null && statSync(path).ino === inode) rmSync(path)
      } catch {
        // Already gone.
      }
      ended()
    })
  }

  server.on('error', error => {
    isEnded = true
    lines.close()
    failed(error)
  })
  // Left by a session of the same process id that ended without cleaning up.
  rmSync(path, { force: true })
  server.listen(path, () => {
    inode = statSync(path).ino
  })
  lines.on('line', line => {
    if (line === '') return
    latest = `${line}\n`
    for (const viewer of viewers) viewer.write(latest)
  })
  lines.on('close', end)

  return { closed, end }
}
