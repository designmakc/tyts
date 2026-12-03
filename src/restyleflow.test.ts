import { describe, expect, test } from 'vitest'

import { failureSay, nextSpeed, pasteTarget, pidOf, precheck } from './restyleflow'

describe('before asking the model', () => {
  const fine = { ready: true, chars: 100, wait: 30_000, busy: false }
  test('no model first, then too long, too slow, busy', () => {
    expect(precheck({ ...fine, ready: false, chars: 4001, wait: undefined, busy: true })).toBe('noModel')
    expect(precheck({ ...fine, chars: 4001, wait: undefined, busy: true })).toBe('tooLong')
    expect(precheck({ ...fine, wait: undefined, busy: true })).toBe('tooSlow')
    expect(precheck({ ...fine, busy: true })).toBe('busy')
  })
  test('4000 characters still go; all fine goes on', () => {
    expect(precheck({ ...fine, chars: 4000 })).toBeUndefined()
    expect(precheck(fine)).toBeUndefined()
  })
})

describe('after a failed rewrite', () => {
  test('a timeout is slow; anything else failed', async () => {
    // What fetch rejects with when the signal of AbortSignal.timeout fires.
    const signal = AbortSignal.timeout(1)
    await new Promise(done => signal.addEventListener('abort', done))
    expect(failureSay(signal.reason)).toBe('slow')
    expect(failureSay(new Error('The rewriter answered 500'))).toBe('failed')
    expect(failureSay(new DOMException('aborted', 'AbortError'))).toBe('failed')
    expect(failureSay(undefined)).toBe('failed')
  })
})

describe('where the answer goes', () => {
  test('over the selection in the same window, else the card', () => {
    expect(pasteTarget(5n, 5n)).toBe('paste')
    expect(pasteTarget(5n, 6n)).toBe('card')
    expect(pasteTarget(undefined, 6n)).toBe('card')
    expect(pasteTarget(undefined, undefined)).toBe('card')
  })
})

describe('the measured speed', () => {
  test('the first measure as it is, then the mean with the old', () => {
    expect(nextSpeed(undefined, 500, 10_000)).toBe(50)
    expect(nextSpeed(50, 300, 3000)).toBe(75)
  })
})

describe('pidOf', () => {
  test('reads the process id osascript prints, nothing else', () => {
    expect(pidOf('512\n')).toBe(512n)
    expect(pidOf('')).toBeUndefined()
    expect(pidOf('execution error')).toBeUndefined()
    expect(pidOf('0\n')).toBeUndefined()
  })
})
