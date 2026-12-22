import './globals'

import { readFileSync, statSync } from 'node:fs'
import { render, renderToString } from 'ink'
import { createElement as el } from 'react'

import { App, drawOnce, Live, type Act, type Feed } from './app'
import { bridge, privateSocketPath } from './bridge'
import { follow } from './follow'
import { drawLargeOnce, LargeView } from './large'
import { withDefaults, type ViewerState } from './view'

const USAGE = [
  'Usage: viewer.js <state.json> [call id]   draw a state, or one of its commands large',
  '       viewer.js <socket> [call id]       the same, for each state the bridge sends',
  '       viewer.js --bridge                 relay states, saying on which socket',
].join('\n')
const DEFAULT_COLUMNS = 80

const readState = (path: string): ViewerState => {
  try {
    return withDefaults(JSON.parse(readFileSync(path, 'utf8')) as Partial<ViewerState>)
  } catch (error) {
    throw new Error(`${path}: ${error instanceof Error ? error.message : String(error)}`)
  }
}

const isFile = (path: string) => {
  try {
    return statSync(path).isFile()
  } catch {
    return false
  }
}

const fail = (message: string) => {
  process.stderr.write(`${message}\n${USAGE}\n`)
  return 1
}

const columnsWhenPiped = () => Number(process.env.COLUMNS) || DEFAULT_COLUMNS

const drawing = (state: ViewerState, columns: number, id?: string) => (id === undefined ? drawOnce(state, columns) : drawLargeOnce(state, id, columns))

const runBridge = () => {
  const path = privateSocketPath()
  const { closed, end } = bridge(path, process.stdin, process.stdout)
  for (const signal of ['SIGTERM', 'SIGHUP', 'SIGINT'] as const) process.on(signal, end)
  closed.then(
    () => process.exit(0),
    (error: unknown) => {
      process.stderr.write(`${path}: ${error instanceof Error ? error.message : String(error)}\n`)
      process.exit(1)
    },
  )
}

// Closes when the bridge does, which closes the pane it runs in. Piped, it prints each state.
const runLive = (path: string, id?: string) => {
  if (!process.stdout.isTTY) {
    const columns = columnsWhenPiped()
    follow(
      path,
      state => process.stdout.write(`${renderToString(drawing(state, columns, id), { columns })}\n`),
      () => process.exit(0),
    )
    return
  }
  let send: Act = () => undefined
  const feed: Feed = draw => {
    send = follow(path, draw, () => app.unmount())
  }
  const view = id === undefined ? {} : { view: (props: { state: ViewerState; act: Act }) => el(LargeView, { ...props, id }) }
  const app = render(el(Live, { feed, act: action => send(action), ...view }), { alternateScreen: true })
  // The person's q or Ctrl+C ends Ink alone: the open socket would keep the process, and its pane.
  void app.waitUntilExit().finally(() => process.exit(0))
}

const main = (args: string[]) => {
  const [first, id] = args
  if (first === undefined || first === '--help') {
    process.stderr.write(`${USAGE}\n`)
    return first === undefined ? 2 : 0
  }
  if (first === '--bridge') {
    runBridge()
    return null
  }
  if (!isFile(first)) {
    runLive(first, id)
    return null
  }
  let state: ViewerState
  try {
    state = readState(first)
  } catch (error) {
    return fail(error instanceof Error ? error.message : String(error))
  }
  // Piped, it draws once at the width it is given and ends.
  if (!process.stdout.isTTY) {
    const columns = columnsWhenPiped()
    process.stdout.write(`${renderToString(drawing(state, columns, id), { columns })}\n`)
    return 0
  }
  const shown = id === undefined ? el(App, { state, act: () => undefined }) : el(LargeView, { state, id, act: () => undefined })
  render(shown, { alternateScreen: true })
  return null
}

const code = main(process.argv.slice(2))
if (code !== null) process.exitCode = code
