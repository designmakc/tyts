import { describe, expect, test } from 'vitest'

import { barOpen, barStyles, barTick, isBarAction, isBarPick, menuGroups, menuKeyOf, restyleGroups, type BarClock } from './menu'
import { placeMenu } from './placement'

describe('the items', () => {
  test('five in four groups with the speech engine, dictation gone without it', () => {
    for (const lang of ['en', 'uk', 'ru'] as const) {
      expect(menuGroups(lang, true).map(g => g.length)).toEqual([3, 1, 1, 1])
      expect(menuGroups(lang, false).map(g => g.length)).toEqual([3, 1, 1])
    }
  })

  test('in each language every letter is its own key', () => {
    for (const lang of ['en', 'uk', 'ru'] as const) {
      const items = menuGroups(lang, true).flat()
      expect(new Set(items.map(i => i.code)).size).toBe(items.length)
      expect(new Set(items.map(i => i.letter)).size).toBe(items.length)
    }
  })

  test('a Russian or Ukrainian letter is the key that types it in ЙЦУКЕН', () => {
    const code = (lang: 'uk' | 'ru', id: string) => menuGroups(lang, true).flat().find(i => i.id === id)?.code
    expect(code('ru', 'translate')).toBe('KeyG')
    expect(code('ru', 'screen')).toBe('Quote')
    expect(code('uk', 'fix')).toBe('KeyD')
    expect(code('ru', 'awake')).toBe('KeyY')
  })
})

describe('rewrite in style', () => {
  test('its letter is С, С, R, and only when the model is ready', () => {
    const letter = (lang: 'en' | 'uk' | 'ru') => menuGroups(lang, true, true).flat().find(i => i.id === 'restyle')?.letter
    expect([letter('ru'), letter('uk'), letter('en')]).toEqual(['С', 'С', 'R'])
    for (const lang of ['en', 'uk', 'ru'] as const) {
      expect(menuGroups(lang, true, false).flat().some(i => i.id === 'restyle')).toBe(false)
      const items = menuGroups(lang, true, true).flat()
      expect(new Set(items.map(i => i.code)).size).toBe(items.length)
      expect(new Set(items.map(i => i.letter)).size).toBe(items.length)
    }
  })

  test('the list: digits 1-9, the rest by click only', () => {
    const items = restyleGroups(Array.from({ length: 11 }, (_, i) => ({ id: `s${i}`, name: `S${i}` }))).flat()
    expect(items.slice(0, 9).map(i => i.letter)).toEqual(['1', '2', '3', '4', '5', '6', '7', '8', '9'])
    expect(items[8]).toEqual({ id: 'restyle:s8', letter: '9', code: 'Digit9', label: 'S8' })
    expect(items.slice(9)).toEqual([{ id: 'restyle:s9', letter: '', code: '', label: 'S9' }, { id: 'restyle:s10', letter: '', code: '', label: 'S10' }])
  })

  test('the bar has its button', () => {
    expect(isBarAction('restyle')).toBe(true)
  })
})

describe('a key in the open menu', () => {
  const items = menuGroups('en', true).flat()

  test('a letter picks its item, wherever the light is', () => {
    expect(menuKeyOf('KeyF', items, 0)).toEqual({ pick: 4 })
  })

  test('the arrows go round, Enter picks what is lit, Esc closes', () => {
    expect(menuKeyOf('ArrowUp', items, 0)).toEqual({ lit: items.length - 1 })
    expect(menuKeyOf('ArrowDown', items, items.length - 1)).toEqual({ lit: 0 })
    expect(menuKeyOf('Enter', items, 3)).toEqual({ pick: 3 })
    expect(menuKeyOf('Escape', items, 3)).toBe('close')
  })

  test('a letter of the other language\'s table is nothing here', () => {
    expect(menuKeyOf('KeyB', items, 0)).toBeUndefined()
  })
})

describe('where it opens', () => {
  const area = { x: 0, y: 0, width: 1000, height: 800 }
  const size = { width: 300, height: 400 }

  test('under the text cursor, a little left of it', () => {
    expect(placeMenu({ x: 200, top: 100, bottom: 120 }, size, area)).toEqual({ x: 188, y: 128, width: 300, height: 400 })
  })

  test('over it where the screen ends', () => {
    expect(placeMenu({ x: 200, top: 600, bottom: 620 }, size, area).y).toBe(192)
  })

  test('never outside the work area, on a screen left of the first too', () => {
    expect(placeMenu({ x: 990, top: 100, bottom: 120 }, size, area).x).toBe(700)
    expect(placeMenu({ x: 5, top: 100, bottom: 120 }, size, area).x).toBe(0)
    expect(placeMenu({ x: -1900, top: 100, bottom: 120 }, size, { ...area, x: -1920 }).x).toBe(-1912)
  })
})

describe('the bar by a selection', () => {
  test('takes its buttons and its list from its page, nothing else', () => {
    for (const id of ['translate', 'copy', 'notHere', 'settings']) expect(isBarAction(id), id).toBe(true)
    for (const id of ['listen', 'shorten', 'explain', 'fix', 'dictate', 'awake', 'clipboard', 'screen', 'inPlace', 'rewrite', '']) expect(isBarAction(id), id).toBe(false)
  })

  const styles = [
    { id: 'neat', name: 'Neat' },
    { id: 'shorter', name: 'Shorter' },
    { id: 'c1', name: 'Mine' },
  ]

  test("the chevron's list: the menu's styles by its action ids, the person's own a group of their own, the chosen one marked", () => {
    expect(barStyles(styles, 'c1')).toEqual([
      [
        { id: 'restyle:neat', label: 'Neat', on: false },
        { id: 'restyle:shorter', label: 'Shorter', on: false },
      ],
      [{ id: 'restyle:c1', label: 'Mine', on: true }],
    ])
    expect(barStyles(styles, 'c1').flat().map(s => s.id)).toEqual(restyleGroups(styles).flat().map(s => s.id))
    // The chosen style was deleted: the wand rewrites in Neat (main.ts styleOf).
    expect(barStyles(styles, 'gone').flat().filter(s => s.on).map(s => s.id)).toEqual(['restyle:neat'])
    expect(barStyles([], 'neat').flat()).toEqual([])
  })

  test('a pick is a button or a style of the list given, nothing else', () => {
    const list = barStyles(styles, 'neat')
    expect(isBarPick('restyle:c1', list)).toBe(true)
    expect(isBarPick('copy', list)).toBe(true)
    for (const id of ['restyle:c2', 'restyle:', 'styles', 'more', 'dictate']) expect(isBarPick(id, list), id).toBe(false)
    // No model, no list: no style is taken.
    expect(isBarPick('restyle:neat', [])).toBe(false)
  })

  test('"…" and the chevron each open their list, in place of the other, and close it', () => {
    expect(barOpen('pill', 'more')).toBe('list')
    expect(barOpen('list', 'more')).toBe('pill')
    expect(barOpen('pill', 'styles')).toBe('styles')
    expect(barOpen('styles', 'styles')).toBe('pill')
    expect(barOpen('list', 'styles')).toBe('styles')
    expect(barOpen('styles', 'more')).toBe('list')
  })

  test('the open list of styles folds and goes as the pill does', () => {
    expect(barTick({ phase: 'styles', away: undefined }, true, 100)).toEqual({ phase: 'styles', away: undefined })
    expect(barTick({ phase: 'styles', away: 100 }, false, 699)).toEqual({ phase: 'styles', away: 100 })
    expect(barTick({ phase: 'styles', away: 100 }, false, 700)).toEqual({ phase: 'dot', away: 700 })
  })

  test('the dot opens under the pointer, folds back 0.6 s after it leaves, and goes 4 s later', () => {
    let c: BarClock | 'gone' = { phase: 'dot', away: 0 }
    c = barTick(c as BarClock, false, 3000)
    expect(c).toEqual({ phase: 'dot', away: 0 })
    c = barTick(c as BarClock, true, 3500)
    expect(c).toEqual({ phase: 'pill', away: undefined })
    c = barTick({ phase: 'list', away: undefined }, false, 10_000)
    expect(c).toEqual({ phase: 'list', away: 10_000 })
    expect(barTick(c as BarClock, false, 10_500)).toEqual({ phase: 'list', away: 10_000 })
    c = barTick(c as BarClock, false, 10_600)
    expect(c).toEqual({ phase: 'dot', away: 10_600 })
    expect(barTick(c as BarClock, false, 14_500)).toEqual({ phase: 'dot', away: 10_600 })
    expect(barTick(c as BarClock, false, 14_600)).toBe('gone')
  })
})
