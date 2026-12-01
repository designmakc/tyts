import { describe, expect, test } from 'vitest'

import { defaultNative, hasScript, langCode, scriptFor, scriptOf } from './languages'

describe('languages', () => {
  test('the first language comes from VS Code, then the system, else Russian', () => {
    expect(defaultNative(['de', 'en-US'], 'English')).toBe('German')
    expect(defaultNative(['en', 'pl-PL'], 'English')).toBe('Polish')
    expect(defaultNative(['en', 'en-US'], 'English')).toBe('Russian')
    expect(defaultNative(['nb-NO'], 'English')).toBe('Norwegian')
    expect(defaultNative(['zh-cn'], 'English')).toBe('Chinese')
    expect(defaultNative([undefined, 'xx'], 'English')).toBe('Russian')
    expect(defaultNative(['en'], 'Polish')).toBe('English')
  })

  test('codes', () => {
    expect(langCode('English')).toBe('en')
    expect(langCode('Deutsch')).toBe('de')
    expect(langCode('Esperanto')).toBe('')
  })
})

describe('scripts', () => {
  test('scriptOf reads the prose, not code or URLs', () => {
    expect(scriptOf('Открой меню `Get-Content` https://example.com')).toBe('Cyrillic')
    expect(scriptOf('Open the menu.')).toBe('Latin')
    expect(scriptOf('Ок')).toBeUndefined()
    expect(scriptOf('こんにちは、世界')).toBe('Japanese')
    expect(hasScript('design-lab build.mjs, раздел', 'Cyrillic')).toBe(true)
    expect(hasScript('Ctrl+С `Открой`', 'Cyrillic')).toBe(false)
    expect(scriptFor('Ukrainian')).toBe('Cyrillic')
    expect(scriptFor('German')).toBe('Latin')
    expect(scriptFor('Esperanto')).toBeUndefined()
  })
})
