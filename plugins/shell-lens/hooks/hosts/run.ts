import type { $ } from './host'

type Limits = { timeoutMs?: number }

// Null when the command could not run at all, or never ended.
export async function tryRun($: $, argv: string[], limits?: Limits) {
  return $.process.run(argv, limits).catch(() => null)
}

export async function isDone($: $, argv: string[], limits?: Limits): Promise<boolean> {
  return (await tryRun($, argv, limits))?.exitCode === 0
}

// The JSON a command that worked wrote.
export async function answer<T>($: $, argv: string[], limits?: Limits): Promise<T | null> {
  const ran = await tryRun($, argv, limits)
  if (ran?.exitCode !== 0) return null
  try {
    return JSON.parse(ran.stdout) as T
  } catch {
    return null
  }
}
