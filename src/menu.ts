// Tyts's menu on one key (menuwindow.ts shows it, the keyboard thread takes
// its keys): the actions in the sidebar's groups, each with the letter of its
// name in the interface's language. A letter is a physical key
// (KeyboardEvent.code), so it picks the same item in any layout: Russian's
// П is the key of English G. The tester's idea of 2026-11-04, the owner's
// prototype's table.

import type { UiLanguage } from './i18n'
import { STANDARD_STYLES } from './restyle'

/** What an item of the menu does (main.ts runMenu). */
export type MenuAction = 'translate' | 'inPlace' | 'screen' | 'restyle' | `restyle:${string}` | 'dictate' | 'fix' | 'awake'

/** An item: what it does, the letter shown, and the key that picks it; `label` in place of the action's name (a style of the list). */
export type MenuItem = { id: MenuAction; letter: string; code: string; label?: string }

type Row = [MenuAction, string, string]

/** The groups, each item's letter and key, per interface language: the translating, the rewriting, the voice, the layout, keeping the computer awake. */
const MENU: Readonly<Record<UiLanguage, readonly (readonly Row[])[]>> = {
  ru: [
    [
      ['translate', 'П', 'KeyG'],
      ['inPlace', 'З', 'KeyP'],
      ['screen', 'Э', 'Quote'],
    ],
    [['restyle', 'С', 'KeyC']],
    [['dictate', 'Г', 'KeyU']],
    [['fix', 'И', 'KeyB']],
    [['awake', 'Н', 'KeyY']],
  ],
  uk: [
    [
      ['translate', 'П', 'KeyG'],
      ['inPlace', 'З', 'KeyP'],
      ['screen', 'Е', 'KeyT'],
    ],
    [['restyle', 'С', 'KeyC']],
    [['dictate', 'Г', 'KeyU']],
    [['fix', 'В', 'KeyD']],
    [['awake', 'Н', 'KeyY']],
  ],
  en: [
    [
      ['translate', 'T', 'KeyT'],
      ['inPlace', 'P', 'KeyP'],
      ['screen', 'S', 'KeyS'],
    ],
    [['restyle', 'R', 'KeyR']],
    [['dictate', 'V', 'KeyV']],
    [['fix', 'F', 'KeyF']],
    [['awake', 'K', 'KeyK']],
  ],
}

/** The menu's groups for this language; dictation only once the speech engine is installed, rewriting only once its model is ready. */
export function menuGroups(lang: UiLanguage, speech: boolean, restyle = false): MenuItem[][] {
  return MENU[lang]
    .map(group => group.filter(([id]) => (speech || id !== 'dictate') && (restyle || id !== 'restyle')).map(([id, letter, code]) => ({ id, letter, code })))
    .filter(group => group.length > 0)
}

/** "Rewrite in style…"'s own list, shown in the menu in place of its groups: the styles, picked by the digits 1-9; later ones by click only. */
export const restyleGroups = (styles: { id: string; name: string }[]): MenuItem[][] => [
  styles.map((s, i) => ({ id: `restyle:${s.id}` as const, letter: i < 9 ? String(i + 1) : '', code: i < 9 ? `Digit${i + 1}` : '', label: s.name })),
]

/** What a button of the bar by a selection does: the menu's actions on a selection (main.ts runMenu), Copy, leaving this program out, the setting's page. */
export type BarAction = 'translate' | 'restyle' | 'copy' | 'notHere' | 'settings'

/** The pill's buttons, after the dot; "…" opens the list (`BAR_LIST`). */
export const BAR_ROW: readonly BarAction[] = ['translate', 'restyle', 'copy']

/** "…"'s list: leaving this program out and the settings. */
export const BAR_LIST: readonly (readonly BarAction[])[] = [
  ['notHere', 'settings'],
]

/** Whether a page's word names a button of the bar. */
export function isBarAction(id: string): id is BarAction {
  return (BAR_ROW as readonly string[]).includes(id) || BAR_LIST.some(group => (group as readonly string[]).includes(id))
}

/** What the bar's page may name besides its buttons: a style of the chevron's list, for one rewrite (the menu's `restyle:<id>`, main.ts runMenu). */
export type BarPick = BarAction | `restyle:${string}`

/** A line of the chevron's list; `on`: the style the wand itself rewrites in. */
export type BarStyle = { id: `restyle:${string}`; label: string; on: boolean }

/**
 * The chevron's list by the wand: the menu's list of styles (`restyleGroups`) in its order, the standard ones and then the
 * person's own as a second group (a hairline between them; either may be empty), the chosen one marked (Neat when the chosen
 * one is no longer there, as main.ts styleOf).
 */
export function barStyles(styles: { id: string; name: string }[], chosen: string): BarStyle[][] {
  const on = `restyle:${styles.some(s => s.id === chosen) ? chosen : 'neat'}`
  const all = restyleGroups(styles).flat().map(item => ({ id: item.id as `restyle:${string}`, label: item.label ?? '', on: item.id === on }))
  const standard = (s: BarStyle) => (STANDARD_STYLES as readonly string[]).includes(s.id.slice('restyle:'.length))
  return [all.filter(standard), all.filter(s => !standard(s))]
}

/** Whether a page's word names something the bar does now: a button, or a style of the list it was given. */
export function isBarPick(id: string, styles: readonly (readonly { id: string }[])[]): id is BarPick {
  return isBarAction(id) || styles.some(group => group.some(item => item.id === id))
}

/** The bar's look: the dot alone, the pill, the pill with "…"'s list, or the pill with the chevron's list of styles. */
export type BarPhase = 'dot' | 'pill' | 'list' | 'styles'

/** The bar's look after a press on "…" ('more') or the chevron ('styles'): its list opens (in place of the other one), or closes when it was open. */
export function barOpen(phase: BarPhase, button: 'more' | 'styles'): BarPhase {
  const list = button === 'more' ? 'list' : 'styles'
  return phase === list ? 'pill' : list
}
/** The pill folds back into the dot this long after the pointer left it; the dot goes this long after that (or after it came). */
export const BAR_FOLD_MS = 600
export const BAR_DOT_MS = 4000
/** What the bar is now: its look, and since when the pointer has been away from it (undefined: over it). */
export type BarClock = { phase: BarPhase; away: number | undefined }

/** The bar's next look, the pointer over it (`inside`) or not at `now`: over the dot it opens; away, the pill folds and the dot goes ('gone'). */
export function barTick(c: BarClock, inside: boolean, now: number): BarClock | 'gone' {
  if (inside) return { phase: c.phase === 'dot' ? 'pill' : c.phase, away: undefined }
  const away = c.away ?? now
  if (c.phase !== 'dot') return now - away >= BAR_FOLD_MS ? { phase: 'dot', away: now } : { phase: c.phase, away }
  return now - away >= BAR_DOT_MS ? 'gone' : { phase: 'dot', away }
}

/** The keys the menu takes besides its letters: ↑ ↓ move, Enter picks, Esc closes. */
export const MENU_MOVES: ReadonlySet<string> = new Set(['ArrowUp', 'ArrowDown', 'Enter', 'Escape'])

/** What a key pressed in the open menu does: picks an item (its index among all), moves the light, or closes it. */
export function menuKeyOf(code: string, items: readonly MenuItem[], lit: number): { pick: number } | { lit: number } | 'close' | undefined {
  const n = items.length
  if (code === 'Escape') return 'close'
  if (n === 0) return undefined
  if (code === 'ArrowDown') return { lit: (lit + 1) % n }
  if (code === 'ArrowUp') return { lit: (lit + n - 1) % n }
  if (code === 'Enter') return { pick: Math.min(Math.max(lit, 0), n - 1) }
  const i = items.findIndex(it => it.code === code)
  return i >= 0 ? { pick: i } : undefined
}
