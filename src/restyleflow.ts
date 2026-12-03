// Rewrite in style's decisions around the model (main.ts restyleSelection):
// whether to ask it at all, where its answer goes, how fast it was.

import { RESTYLE_MOST_CHARS } from './restyle'

export type Refusal = 'noModel' | 'tooLong' | 'tooSlow' | 'busy'

/** Before asking the model: why not, or undefined to go on. `wait`: restyle.ts budget, undefined when too long for this computer. */
export function precheck(o: { ready: boolean; chars: number; wait: number | undefined; busy: boolean }): Refusal | undefined {
  if (!o.ready) return 'noModel'
  if (o.chars > RESTYLE_MOST_CHARS) return 'tooLong'
  if (o.wait === undefined) return 'tooSlow'
  if (o.busy) return 'busy'
  return undefined
}

/** The badge after a rewrite that threw: `slow` when its time ran out (AbortSignal.timeout), else `failed`. */
export function failureSay(error: unknown): 'slow' | 'failed' {
  return (error as { name?: unknown } | null)?.name === 'TimeoutError' ? 'slow' : 'failed'
}

/** Where the answer goes: paste over the selection, or the card when the window changed or there is none. */
export function pasteTarget(selectedIn: bigint | undefined, frontNow: bigint | undefined): 'paste' | 'card' {
  return selectedIn !== undefined && selectedIn === frontNow ? 'paste' : 'card'
}

/** The new measured speed: the mean of the old and this one, answer chars / seconds (load excluded). */
export function nextSpeed(old: number | undefined, answerChars: number, ms: number): number {
  const now = answerChars / (ms / 1000)
  return old === undefined ? now : (old + now) / 2
}

/** A Mac's program in front, by the process id osascript prints for it; undefined when it printed none. */
export function pidOf(out: string): bigint | undefined {
  const text = out.trim()
  return /^[1-9]\d*$/.test(text) ? BigInt(text) : undefined
}
