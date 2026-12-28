import { spawn } from 'node:child_process'
import { expect, test, vi } from 'vitest'

import { keepRunning } from './helper'

test('a helper that was killed is started again; stopped by Tyts, it stays stopped', async () => {
  const runs: ReturnType<typeof spawn>[] = []
  const said: string[] = []
  const stop = keepRunning(
    () => {
      const child = spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)'], { stdio: 'ignore' })
      runs.push(child)
      return child
    },
    why => said.push(why),
    20,
  )
  runs[0]!.kill()
  await vi.waitFor(() => expect(runs).toHaveLength(2), 5000)
  expect(said).toEqual(['SIGTERM, started again in 0.02 s'])
  const ended = new Promise(resolve => runs[1]!.on('exit', resolve))
  stop()
  await ended
  await new Promise(resolve => setTimeout(resolve, 60))
  expect(runs).toHaveLength(2)
  expect(said).toHaveLength(1)
})
