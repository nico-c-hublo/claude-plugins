import './globals'

import { readFileSync } from 'node:fs'
import { render, renderToString } from 'ink'
import { createElement as el } from 'react'

import { App, drawOnce } from './app'
import type { ViewerState } from './view'

const USAGE = 'Usage: viewer.js <state.json>'
const DEFAULT_COLUMNS = 80

const readState = (path: string): ViewerState => {
  const state = JSON.parse(readFileSync(path, 'utf8')) as Partial<ViewerState>
  if (!Array.isArray(state.calls)) throw new Error(`${path}: no calls list`)
  return { cwd: '/', agents: {}, view: {}, outputLines: 15, now: Date.now(), ...state, calls: state.calls }
}

const main = (args: string[]) => {
  const path = args[0]
  if (path === undefined || path === '--help') {
    process.stderr.write(`${USAGE}\n`)
    return path === undefined ? 2 : 0
  }
  let state: ViewerState
  try {
    state = readState(path)
  } catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n${USAGE}\n`)
    return 1
  }
  // Piped, it draws once at the width it is given and ends.
  if (!process.stdout.isTTY) {
    const columns = Number(process.env.COLUMNS) || DEFAULT_COLUMNS
    process.stdout.write(`${renderToString(drawOnce(state, columns), { columns })}\n`)
    return 0
  }
  render(el(App, { state }), { alternateScreen: true })
  return null
}

const code = main(process.argv.slice(2))
if (code !== null) process.exitCode = code
