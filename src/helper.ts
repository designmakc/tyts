// A small program of Tyts's own that runs beside it (build/*-mac.swift): should it end by itself
// (killed, crashed), it is started again after a while. On 2026-12-22 something ended all of them
// at once, and only the microphone's came back: Command+C twice was dead until Tyts was restarted.

import type { ChildProcess } from 'node:child_process'

export const AGAIN_MS = 10_000

/** Starts `run` and starts it again each time it ends by itself; `ended` hears why. Returns the stop. */
export function keepRunning(run: () => ChildProcess, ended: (why: string) => void, again = AGAIN_MS): () => void {
  let stopped = false
  let child: ChildProcess | undefined
  let timer: NodeJS.Timeout | undefined
  const start = () => {
    child = run()
    child.on('exit', (code, signal) => {
      if (stopped) return
      ended(`${code ?? signal}, started again in ${again / 1000} s`)
      timer = setTimeout(start, again)
    })
  }
  start()
  return () => {
    stopped = true
    clearTimeout(timer)
    child?.kill()
  }
}
