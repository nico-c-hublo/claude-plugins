import { mkdtempSync, rmSync } from 'node:fs'
import { createServer, type Socket } from 'node:net'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'

import { lineReader } from './lines'

// What the mod reads on the bridge's output, a line each: where it listens, then that the viewer
// came, then each action of the person in it, as the viewer wrote it.
export const READY = 'ready '
export const CONNECTED = 'connected'
export const ACTION = 'action '

// A folder of its own, open to this user alone: the states hold the commands' output. A path no other
// bridge has used, as closing a socket removes whatever file stands at its path by then.
export const privateSocketPath = () => join(mkdtempSync(join(tmpdir(), 'shell-lens-')), 'bridge.sock')

// The mod's end of the terminal pane: each line on its input is a whole state, relayed to each
// viewer, and the last one again to a viewer that connects late. It ends with its input (Claude Code
// ended, a crash included), which ends the viewers, or once the pane's viewer left (the pane was
// closed). The first to connect is the pane's: a large view comes and goes beside it.
export const bridge = (path: string, input: NodeJS.ReadableStream, output: NodeJS.WritableStream) => {
  const viewers = new Set<Socket>()
  let pane: Socket | null = null
  let latest: string | null = null
  let isEnded = false
  let ended: () => void = () => undefined
  let failed: (error: Error) => void = () => undefined
  const closed = new Promise<void>((resolve, reject) => {
    ended = resolve
    failed = reject
  })
  const removeFolder = () => rmSync(dirname(path), { recursive: true, force: true })

  const end = () => {
    if (isEnded) return
    isEnded = true
    for (const viewer of viewers) viewer.destroy()
    server.close(() => {
      removeFolder()
      ended()
    })
  }

  const server = createServer(viewer => {
    viewers.add(viewer)
    pane ??= viewer
    viewer.setEncoding('utf8')
    viewer.on(
      'data',
      lineReader(line => output.write(`${ACTION}${line}\n`)),
    )
    viewer.on('close', () => {
      viewers.delete(viewer)
      if (viewer === pane) end()
    })
    viewer.on('error', () => viewer.destroy())
    if (latest !== null) viewer.write(latest)
    output.write(`${CONNECTED}\n`)
  })
  server.on('error', error => {
    isEnded = true
    removeFolder()
    failed(error)
  })
  server.listen(path, () => output.write(`${READY}${path}\n`))

  input.setEncoding('utf8')
  input.on(
    'data',
    lineReader(line => {
      latest = `${line}\n`
      for (const viewer of viewers) viewer.write(latest)
    }),
  )
  input.on('end', end)

  return { closed, end }
}
