import type { ViewerState } from '../types'
import type { $ } from './hosts/host'
import { detectHost } from './hosts'

// The bridge's input takes 4 MiB at most a send: each stream of the 40 calls sent is cut to fit.
const SENT_OUTPUT = 16_000
const FEED_MS = 100
// Ink needs node 22 or newer; any bun runs the bundle.
const NODE_MIN = 22

export type TerminalPane = {
  // Says the state changed: the pane gets it within FEED_MS, the changes since folded into one send.
  changed: () => void
  close: () => Promise<void>
}

const forSending = (state: ViewerState): ViewerState => ({
  ...state,
  calls: state.calls.map(c => ({ ...c, stdout: c.stdout.slice(-SENT_OUTPUT), stderr: c.stderr.slice(-SENT_OUTPUT) })),
})

async function runs($: $, path: string): Promise<boolean> {
  const ran = await $.process.run([path, '--version'], { timeoutMs: 5_000 }).catch(() => null)
  if (ran === null || ran.exitCode !== 0) return false
  if (!path.endsWith('/node')) return true
  return Number(/^v(\d+)/.exec(ran.stdout.trim())?.[1] ?? 0) >= NODE_MIN
}

// Claude Code is often started with the login PATH alone, without the folders a version manager
// adds in an interactive shell: its usual install places are tried after the PATH.
export async function findRuntime($: $): Promise<string | null> {
  const listed = await $.process.run(['sh', '-c', 'command -v bun; command -v node']).catch(() => null)
  const onPath = (listed?.stdout ?? '').split('\n').filter(line => line.startsWith('/'))
  const home = await $.env.get('HOME')
  const installed = home
    ? ['.bun/bin/bun', '.local/share/mise/shims/bun', '.local/share/mise/shims/node', '.volta/bin/node', '.asdf/shims/node'].map(p => `${home}/${p}`)
    : []
  for (const path of [...onPath, ...installed]) if (await runs($, path)) return path
  return null
}

// The bridge, the bundle run with --bridge, is the mod's child: when Claude Code ends, a crash
// included, its input closes and it exits, closing the socket, the viewer and the viewer's pane.
export async function openTerminalPane($: $, snapshot: () => Promise<ViewerState>): Promise<TerminalPane | { reason: string }> {
  const host = await detectHost($)
  if (host === null) return { reason: 'no multiplexer found' }
  const runtime = await findRuntime($)
  if (runtime === null) return { reason: `neither bun nor node ${NODE_MIN} or newer found` }
  const env = await $.process.hookEnv()
  const viewer = `${env.CLAUDE_PLUGIN_ROOT}/viewer/viewer.js`
  const socket = `${env.CLAUDE_PLUGIN_DATA}/${env.CLAUDE_PID}.sock`
  const { token } = await $.process.open({ argv: [runtime, viewer, '--bridge', socket] })

  let sent = ''
  const send = async () => {
    const text = JSON.stringify(forSending(await snapshot()))
    if (text === sent) return
    sent = text
    await $.process.send({ token, text: `${text}\n` })
  }
  // The bridge keeps it for the viewer, which draws it as soon as it connects.
  await send()
  const paneId = await host.open([runtime, viewer, socket])
  if (paneId === null) {
    await $.process.close({ token }).catch(() => undefined)
    return { reason: `${host.name} did not open a pane` }
  }

  let isScheduled = false
  let isClosed = false
  return {
    changed: () => {
      if (isScheduled || isClosed) return
      isScheduled = true
      $.clock.after(FEED_MS, () => {
        isScheduled = false
        if (!isClosed) void send().catch(() => undefined)
      })
    },
    close: async () => {
      isClosed = true
      await $.process.close({ token }).catch(() => undefined)
      // Closing the bridge closes the pane too, unless the viewer hangs.
      await host.close(paneId).catch(() => undefined)
    },
  }
}
