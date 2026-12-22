import type { Child } from 'claude-code'

import type { ViewerAction, ViewerState } from '../types'
import type { $, Host } from './hosts/host'
import { detectHost } from './hosts'

const SENT_OUTPUT = 16_000
// $.process.send takes 4 MiB at most, and a character at most 3 bytes of UTF-8.
const SENT_MAX = Math.floor((4 * 1024 * 1024) / 3)
const FEED_MS = 100
const BRIDGE_WITHIN_MS = 5_000
const VIEWER_WITHIN_MS = 10_000
// Ink needs node 22 or newer; any bun runs the bundle.
const NODE_MIN = 22
// What viewer/src/bridge.ts writes on its output.
const READY = 'ready '
const CONNECTED = 'connected'
const ACTION = 'action '

export type TerminalPane = {
  // Says the state changed: the pane gets it within FEED_MS, the changes since folded into one send.
  changed: () => void
  close: () => Promise<void>
  // False once it was closed by hand, though its program may still run; null when that is not known.
  isThere: () => Promise<boolean | null>
  // Each resolves whether the multiplexer did it.
  focus: () => Promise<boolean>
  zoom: () => Promise<boolean>
  focusClaude: () => Promise<boolean>
  // Shows one command large, over the panes; false where the multiplexer could not.
  expand: (callId: string) => Promise<boolean>
  // Resolves once the pane is gone, closed here, by hand or by a failure.
  ended: Promise<void>
}

type Failure = { reason: string }

// What the pane shows, and what the person's actions in it do.
export type TerminalPaneSource = {
  snapshot: () => Promise<ViewerState>
  act: (action: ViewerAction) => Promise<void>
}

// The newest calls come first: what does not fit loses the oldest.
const encode = (state: ViewerState, whole: Set<string>): string => {
  let calls = state.calls.map(c =>
    state.fullIds.includes(c.id) || whole.has(c.id) ? c : { ...c, stdout: c.stdout.slice(-SENT_OUTPUT), stderr: c.stderr.slice(-SENT_OUTPUT) },
  )
  let text = JSON.stringify({ ...state, calls })
  while (text.length > SENT_MAX && calls.length > 0) {
    calls = calls.slice(0, -1)
    text = JSON.stringify({ ...state, calls })
  }
  return text
}

const actionOf = (line: string): ViewerAction | null => {
  if (!line.startsWith(ACTION)) return null
  try {
    return JSON.parse(line.slice(ACTION.length)) as ViewerAction
  } catch {
    return null
  }
}

async function runs($: $, path: string, cwd: string): Promise<boolean> {
  const ran = await $.process.run([path, '--version'], { cwd, timeoutMs: 5_000 }).catch(() => null)
  if (ran === null || ran.exitCode !== 0) return false
  if (!path.endsWith('/node')) return true
  return Number(/^v(\d+)/.exec(ran.stdout.trim())?.[1] ?? 0) >= NODE_MIN
}

// Claude Code is often started with the login PATH alone, without the folders a version manager
// adds in an interactive shell: its usual install places are tried after the PATH. Each is tried in
// `cwd`, the folder it will run in: a version manager's shim picks its version by the folder.
export async function findRuntime($: $, cwd: string): Promise<string | null> {
  const listed = await $.process.run(['sh', '-c', 'command -v bun; command -v node']).catch(() => null)
  const onPath = (listed?.stdout ?? '').split('\n').filter(line => line.startsWith('/'))
  const home = await $.env.get('HOME')
  const installed = home
    ? ['.bun/bin/bun', '.local/share/mise/shims/bun', '.local/share/mise/shims/node', '.volta/bin/node', '.asdf/shims/node'].map(p => `${home}/${p}`)
    : []
  for (const path of [...onPath, ...installed]) if (await runs($, path, cwd)) return path
  return null
}

// The bridge's output line by line, then null once it ended.
function linesOf($: $, token: Child) {
  let rest = ''
  return async (): Promise<string | null> => {
    while (!rest.includes('\n')) {
      const piece = await $.process.read({ token }).catch(() => null)
      if (piece === null || 'exit' in piece) return null
      if ('text' in piece && piece.stream === 'stdout') rest += piece.text
    }
    const at = rest.indexOf('\n')
    const line = rest.slice(0, at)
    rest = rest.slice(at + 1)
    return line
  }
}

function within<T>($: $, ms: number, answer: Promise<T | null>): Promise<T | null> {
  return Promise.race([answer, $.clock.sleep(ms).then(() => null)])
}

async function connect($: $, host: Host, token: Child, viewer: string[], cwd: string, { snapshot, act }: TerminalPaneSource): Promise<TerminalPane | Failure> {
  const nextLine = linesOf($, token)
  const ready = await within($, BRIDGE_WITHIN_MS, nextLine())
  if (!ready?.startsWith(READY)) return { reason: 'its bridge did not start' }

  const socket = ready.slice(READY.length)
  // The large view shows a command's whole output, whatever its card folds.
  const expanded = new Set<string>()
  let sent = ''
  const send = async () => {
    const text = encode({ ...(await snapshot()), canExpand: host.expand !== undefined }, expanded)
    if (text === sent) return
    await $.process.send({ token, text: `${text}\n` })
    sent = text
  }
  // The bridge keeps it for the viewer, which draws it as soon as it connects.
  await send()

  const paneId = await host.open([...viewer, socket], cwd)
  if (paneId === null) return { reason: `${host.name} did not open a pane` }
  const closePane = () => host.close(paneId).catch(() => undefined)
  if ((await within($, VIEWER_WITHIN_MS, nextLine())) !== CONNECTED) {
    await closePane()
    return { reason: `the viewer did not start in ${host.name}` }
  }

  let isScheduled = false
  let isEnded = false
  // One at a time, so an older state never arrives last. A bridge that is gone ends the pane through
  // `ended`; any other failure, the next change sends again.
  let sending: Promise<void> = Promise.resolve()
  const sendInTurn = () => {
    sending = sending.then(() => (isEnded ? undefined : send())).catch(() => undefined)
  }
  const ended = (async () => {
    for (let line = await nextLine(); line !== null; line = await nextLine()) {
      const action = actionOf(line)
      // Answered at once, not within FEED_MS: the person waits for what they pressed.
      if (action !== null) void act(action).catch(() => undefined).then(sendInTurn)
    }
    isEnded = true
  })()
  return {
    ended,
    changed: () => {
      if (isScheduled || isEnded) return
      isScheduled = true
      $.clock.after(FEED_MS, () => {
        isScheduled = false
        sendInTurn()
      })
    },
    isThere: () => host.has(paneId),
    focus: () => host.focus(paneId),
    zoom: () => host.zoom(paneId),
    focusClaude: () => host.focusClaude(),
    // A second viewer on the same bridge, so the large view follows a command still running.
    expand: async id => {
      if (host.expand === undefined) return false
      expanded.add(id)
      return host.expand([...viewer, socket, id], cwd)
    },
    close: async () => {
      isEnded = true
      await $.process.close({ token }).catch(() => undefined)
      // Closing the bridge closes the pane too, unless the viewer hangs.
      await closePane()
    },
  }
}

// The bridge, the bundle run with --bridge, is the mod's child: when Claude Code ends, a crash
// included, its input closes and it exits, closing the socket, the viewer and the viewer's pane.
export async function openTerminalPane($: $, source: TerminalPaneSource): Promise<TerminalPane | Failure> {
  const host = await detectHost($)
  if (host === null) return { reason: 'no multiplexer found' }
  const env = await $.process.hookEnv()
  // Not the session's folder: bun runs the `preload` scripts of a bunfig.toml it finds where it starts.
  const cwd = env.CLAUDE_PLUGIN_DATA!
  const runtime = await findRuntime($, cwd)
  if (runtime === null) return { reason: `neither bun nor node ${NODE_MIN} or newer found` }
  const viewer = [runtime, `${env.CLAUDE_PLUGIN_ROOT}/viewer/viewer.js`]

  const { token } = await $.process.open({ argv: [...viewer, '--bridge'], cwd })
  const opened = await connect($, host, token, viewer, cwd, source).catch((error: unknown) => ({
    reason: error instanceof Error ? error.message : String(error),
  }))
  if ('reason' in opened) await $.process.close({ token }).catch(() => undefined)
  return opened
}
