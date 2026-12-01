import { describe, expect, test } from 'vitest'

import { escapeHtml, textOutHtml } from './render'

describe('escapeHtml', () => {
  test('escapes ampersands first, then angle brackets', () => {
    expect(escapeHtml('a & b < c > d')).toBe('a &amp; b &lt; c &gt; d')
    expect(escapeHtml('&lt;')).toBe('&amp;lt;')
  })

  test('leaves quotes alone, as text is never put in an attribute', () => {
    expect(escapeHtml('say "hi"')).toBe('say "hi"')
  })
})

describe('textOutHtml', () => {
  test("the translator's lower half: every translation a span.t numbered as the text's sentences", () => {
    const lines = [
      { prefix: '', pairs: [{ src: 'Hallo.', out: 'Hello.' }, { src: 'Wie?', out: 'How?' }] },
      { prefix: '', pairs: [] },
      { prefix: '- ', pairs: [{ src: 'a < b', out: 'a < b' }] },
    ]
    expect(textOutHtml(lines)).toBe(
      '<p><span class="t" data-i="0" dir="auto">Hello.</span> <span class="t" data-i="1" dir="auto">How?</span></p><p>- <span class="t" data-i="2" dir="auto">a &lt; b</span></p>',
    )
  })
})
