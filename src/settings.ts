// Tyts's settings, kept in settings.json in the app's folder
// (%APPDATA%\Tyts).

import { correctionList, type Correction } from './corrections'
import { COPY_TWICE } from './hotkey'
import { AWAKE_HOURS, type AwakeHours } from './awake'
import { isUiLanguage, type UiLanguage } from './i18n'
import { findLanguage, LANGUAGES } from './languages'
import { STANDARD_STYLES, type CustomStyle } from './restyle'
import type { Prefer } from './speechplan'
import type { AppPart } from './typist'

/** A call recording by itself (callwatch.ts): off, asked, or at once. */
export type CallAuto = 'off' | 'ask' | 'record'
const CALL_AUTO: readonly CallAuto[] = ['off', 'ask', 'record']
/** Every call program Tyts knows, as the person sees them (callapps.ts names them by process; Google Meet is known by a browser's window, callwatch.ts): the list to untick from. */
export const CALL_PROGRAMS: readonly string[] = ['Zoom', 'Microsoft Teams', 'Slack', 'Telegram', 'Discord', 'FaceTime', 'Skype', 'Webex', 'Google Meet']

/** A program by its .exe name (lower case): the parts of the keyboard helper left out there, and the layout it starts in ('' for none). */
export type AppRule = { exe: string; off: AppPart[]; layout: string }

export const APP_PARTS: readonly AppPart[] = ['fix', 'switch', 'badge', 'keys', 'bar']

export const TARGET = 'English'

export type ThemeMode = 'system' | 'light' | 'dark'

/** The sounds of a layout switch, media/switch/<name>-<1|2|3>.wav (English's note, then the others' lower): glass and pluck are Kenney's (CC0), string and duck Tyts's own. */
export const SWITCH_SOUNDS = ['glass', 'pluck', 'string', 'duck'] as const
export type SwitchSound = (typeof SWITCH_SOUNDS)[number]

/** A recording's notes, at most (engine/app.py NOTES_MAX). */
export const NOTES_MAX = 20_000
export const CARD_WIDTH = { min: 320, max: 1200 }
/** A card's height cap set by hand; 0 is automatic (most of the screen). */
export const CARD_HEIGHT = { min: 160, max: 2400 }

export type Settings = {
  /** The person's own language, by its English name. */
  native: string
  /**
   * Other languages the person uses, by code, beyond their own and English
   * (always in): dictation, the translator's guess and the screen's text are
   * read as one of these.
   */
  languages: string[]
  /** Light, dark, or as Windows is. */
  theme: ThemeMode
  /** The interface's language (i18n): English unless the person picks Ukrainian or Russian; never taken from Windows by itself. */
  uiLanguage: UiLanguage
  /** The card's width, and how tall it may grow (0: automatic), as last set by dragging its edge. */
  cardWidth: number
  cardHeight: number
  /** One key for every action: it opens Tyts's menu by the text cursor, a letter picks (menu.ts); empty for none. */
  menuKey: string
  /** A small bar of actions by a text selected with the mouse in another program (barwindow.ts); off by default. */
  selectionBar: boolean
  /**
   * Keys (hotkey.ts; empty for none): translate the selection (Tyts copies it), or a piece of the screen;
   * Ctrl+C twice ("Control+C*2") may be the key of one action on the selection: translate or inPlace.
   */
  translateKey: string
  textKey: string
  /** Translate the selection in place: the translation pasted over it, no card. */
  inPlaceKey: string
  /** An empty card to type into, from anywhere: the translator (the tray's Type to translate…). */
  typeKey: string
  /** The keyboard: a key (hotkey.ts) that switches the layout to the next of `layouts`; empty for none. `switchOn` turns it and the layouts' own keys off without forgetting them. */
  switchKey: string
  switchOn: boolean
  /** The layouts that key goes through, in order, as Windows names them ("04090409"); empty: all of them. */
  layouts: string[]
  /** A key of each layout's own (layout id → key), going to it at once. */
  layoutKeys: Record<string, string>
  /** A word typed in the wrong layout is typed again in the right one, and the layout switched. */
  autoFix: boolean
  /** Fixing as one types also sets right two capitals at a word's start ("ПРивет") and a word typed with Caps Lock left on ("пРИВЕТ"). */
  fixTwoCaps: boolean
  fixCapsLock: boolean
  /** Words in capitals are left as typed. */
  keepCaps: boolean
  /** A word is fixed after a second without a key too, not only when it ends. */
  fixOnPause: boolean
  /** A quiet click when a word is fixed by itself. */
  fixSound: boolean
  /** A sound when the person switches the layout (Tyts's keys or Windows' own), `switchSoundName`, a note of its own for each layout. */
  switchSound: boolean
  switchSoundName: SwitchSound
  /** Tyts learns from the person's typing (learning.ts): words fixed by hand, words of theirs. */
  learn: boolean
  /** A key that types the words at the end, typed in the wrong layout, again in the right one (again: the next layout), or converts the selection; empty for none. `fixKeyOn` turns it off without forgetting it. */
  fixKey: string
  fixKeyOn: boolean
  /** Programs with parts of the keyboard helper left out, or a layout of their own. */
  apps: AppRule[]
  /** Words, as typed (lower case), never fixed by themselves: the ones a fix was taken back from, or added by hand. */
  keepWords: string[]
  /** A badge with the layout by the text cursor whenever the layout (or Caps Lock) changes. */
  layoutBadge: boolean
  /** The tray icon shows the layout in front, as a keycap ("en"). */
  trayLayout: boolean
  /** Nothing of the keyboard helper while a program fills the screen (a game, a presentation, a video). */
  quietFullScreen: boolean
  /** A key that pauses Tyts and resumes it; a key that opens its window. Empty for none. */
  pauseKey: string
  windowKey: string
  /** Dictate's key (hotkey.ts notation; empty for none): types what is said where the cursor is. It works once the speech engine is installed. */
  dictateKey: string
  /** Types the last dictated phrase again where the cursor is (dictationlog.ts); empty for none. */
  againKey: string
  /** Records a call (capture.ts): all of the computer's sound and the microphone; pressed again, stops and saves. None by default. */
  meetingKey: string
  /** The reminder that the others' consent is needed was shown once, before the first call recording. */
  callConsentSeen: boolean
  /** A known call program holding the microphone 10 s (callwatch.ts): nothing, a question, or a recording at once. Off by default. */
  callAuto: CallAuto
  /** The call programs `callAuto` leaves alone (their names from callapps.ts CALL_PROGRAMS): neither asked about nor recorded by themselves. */
  callAutoSkip: string[]
  /** Where the call panel sits, as `dictationBadge` (its own place, not the badge's). */
  callPanelOffset: { dx: number; dy: number }
  /** Speakers are told apart in a call's and a recording's transcript (engine diarize.py); off, that model is never loaded and its part is not offered. On by default. */
  callSpeakers: boolean
  /** Voices named in earlier calls are remembered and offered in new ones (engine voices.py); means nothing while `callSpeakers` is off. On by default. */
  callVoices: boolean
  /**
   * Where the dictation badge sits: its bottom centre from the bottom centre of
   * the work area of the screen being typed in, in CSS pixels, as the person
   * last dropped it (0, 0 is 12 px above the taskbar's edge, in the middle).
   */
  dictationBadge: { dx: number; dy: number }
  /** The badge shows while a phrase is dictated; off, only the tray's red dot does, and the badge comes up only to say what went wrong. */
  dictationPanel: boolean
  /** Hold a dictation key to talk: the release finishes the phrase (a quick tap still toggles). */
  dictateHold: boolean
  /**
   * Words dictation and transcripts spell as written, one line each as the
   * person typed it: the word, then what it may be heard as in parentheses
   * ("Tyts (тиц, тыц)"); vocabulary.ts reads them.
   */
  vocabulary: string[]
  /** What dictation learned from the person's fixes of a phrase (corrections.ts): put right before a phrase is typed. */
  corrections: Correction[]
  /** Speech models: the most accurate this computer runs in time, or quicker ones. */
  speechPrefer: Prefer
  /** A speech model the person picked for dictation and for transcripts (models.json names); empty: chosen for this computer. */
  dictationModel: string
  transcriptsModel: string
  /** Where "who spoke when" runs: chosen for this computer (the graphics card when it has room), the card, or the processor. */
  speakersDevice: 'auto' | 'cuda' | 'cpu'
  /** The person agreed to the speed test: it runs again by itself when something changes (a model, a card). */
  speechTestAgreed: boolean
  /** "Not now" to the test: what it would have measured then, and when; it is offered again when that changes, a day later at the soonest. */
  speechTestDeclinedKey: string
  speechTestDeclinedAt: number
  /** Start Tyts when Windows starts. */
  startWithWindows: boolean
  /** The Home's opening moment (one line through fix and translate) has played once; Replay plays it again. */
  introSeen: boolean
  /** What the features Tyts no longer has left on the disk was removed (leftovers.ts): done once. */
  leftoversGone: boolean
  /** Tyts paused: all its keys and reactions off (Ctrl+C twice, the keyboard helper, dictation) until turned back on. */
  paused: boolean
  /** Keep the computer awake (awake.ts): for how long when turned on from the tray or the menu, in hours, 0 until turned off; 1 by default. */
  awakeHours: AwakeHours
  /** While kept awake, the screen stays on too; off by default (the screen may turn off, the computer does not sleep). */
  awakeScreen: boolean
  /** The settings file's keys are of this kind (`KEYS_VERSION`). */
  keysVersion: number
  /** Rewrite in style (restyle.ts): the key; none by default. */
  restyleKey: string
  /** The style chosen: a standard id (neat, business, friendly, shorter) or the id of one of `restyleStyles`. */
  restyleStyle: string
  /** The person's own styles: at most 20, a name and an instruction each. */
  restyleStyles: CustomStyle[]
  /** A key of each style's own, by style id (standard or custom): it rewrites in that style at once; none by default. */
  restyleKeys: Record<string, string>
  /** How fast the model answered here, in characters a second, on the card and on the processor; measured, never asked. */
  restyleSpeed: { card?: number; cpu?: number }
  /**
   * The first-run setup (the window's wizard: language, this computer, what to
   * download) was finished or skipped. A settings file from before the wizard
   * counts as done; only a fresh install starts with it false (main.ts).
   */
  setupDone: boolean
}

export const DEFAULTS: Settings = {
  native: 'Russian',
  languages: [],
  theme: 'system',
  uiLanguage: 'en',
  cardWidth: 440,
  cardHeight: 0,
  menuKey: '',
  selectionBar: false,
  translateKey: '',
  textKey: 'Control+Alt+T',
  inPlaceKey: '',
  typeKey: '',
  switchKey: '',
  switchOn: true,
  layouts: [],
  layoutKeys: {},
  autoFix: false,
  fixTwoCaps: true,
  fixCapsLock: true,
  keepCaps: false,
  fixOnPause: false,
  fixSound: false,
  switchSound: false,
  switchSoundName: 'glass',
  learn: true,
  fixKey: '',
  fixKeyOn: true,
  apps: [],
  keepWords: [],
  layoutBadge: false,
  trayLayout: false,
  quietFullScreen: true,
  pauseKey: '',
  windowKey: '',
  dictateKey: 'Control+Alt+D',
  againKey: '',
  meetingKey: '',
  callConsentSeen: false,
  callAuto: 'off',
  callAutoSkip: [],
  callPanelOffset: { dx: 0, dy: 0 },
  callSpeakers: true,
  callVoices: true,
  dictationBadge: { dx: 0, dy: 0 },
  dictationPanel: true,
  dictateHold: false,
  vocabulary: [],
  corrections: [],
  speechPrefer: 'accuracy',
  dictationModel: '',
  transcriptsModel: '',
  speakersDevice: 'auto',
  speechTestAgreed: false,
  speechTestDeclinedKey: '',
  speechTestDeclinedAt: 0,
  startWithWindows: true,
  introSeen: false,
  leftoversGone: false,
  paused: false,
  awakeHours: 1,
  awakeScreen: false,
  keysVersion: 2,
  restyleKey: '',
  restyleStyle: 'neat',
  restyleStyles: [],
  restyleKeys: {},
  restyleSpeed: {},
  setupDone: true,
}

export const RESTYLE_STYLES_MOST = 20
export const RESTYLE_NAME_MOST = 40
export const RESTYLE_INSTRUCTION_MOST = 500

/** The person's own styles: whole entries only, trimmed, unique ids, the first 20. */
function customStyles(v: unknown): CustomStyle[] {
  const out: CustomStyle[] = []
  if (!Array.isArray(v)) return out
  for (const e of v) {
    if (!e || typeof e !== 'object') continue
    const { id, name, instruction } = e as Record<string, unknown>
    if (typeof id !== 'string' || typeof name !== 'string' || typeof instruction !== 'string') continue
    const n = name.trim().slice(0, RESTYLE_NAME_MOST).trim()
    const i = instruction.trim().slice(0, RESTYLE_INSTRUCTION_MOST).trim()
    if (!n || !i || !id || out.some(c => c.id === id)) continue
    out.push({ id, name: n, instruction: i })
    if (out.length === RESTYLE_STYLES_MOST) break
  }
  return out
}

/** Measured speeds that are numbers above zero. */
function restyleSpeed(v: unknown): Settings['restyleSpeed'] {
  const r = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>
  const ok = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x) && x > 0
  return { ...(ok(r.card) ? { card: r.card } : {}), ...(ok(r.cpu) ? { cpu: r.cpu } : {}) }
}

/** Since 0.16 Ctrl+C twice is a key of an action (`COPY_TWICE`). */
export const KEYS_VERSION = 2

/** The actions on the selected text, the only ones Ctrl+C twice may be the key of (it copies the selection itself). */
export const COPY_TWICE_KEYS = ['translateKey', 'inPlaceKey'] as const

export const VOCABULARY = { lines: 200, chars: 120 }

/** The vocabulary's lines tidied: one line each, single spaces, short; the same word (before its parentheses) once. */
function vocabularyLines(raw: unknown): string[] {
  if (!Array.isArray(raw)) return []
  const seen = new Set<string>()
  const out: string[] = []
  for (const item of raw) {
    if (typeof item !== 'string') continue
    const line = item.replace(/\s+/g, ' ').trim().slice(0, VOCABULARY.chars).trim()
    const word = (line.split('(')[0] ?? '').trim().toLowerCase()
    if (!word || seen.has(word)) continue
    seen.add(word)
    out.push(line)
    if (out.length >= VOCABULARY.lines) break
  }
  return out
}

/** A word as Kept as typed holds it: trimmed and in lower case, as the keyboard thread compares them. */
export const keptForm = (text: string): string => text.trim().toLowerCase()

/** Kept as typed with `text` added (the page's Add and the tray's field); undefined when it is empty or there already. */
export function addKept(list: readonly string[], text: string): string[] | undefined {
  const word = keptForm(text)
  if (!word || list.includes(word)) return undefined
  return [...list, word]
}

/** The languages a text of the person's is read as, by code: their own, English, then the others they named. */
/**
 * What Reset all settings keeps: the person's languages, and what they wrote or taught and no switch gives back
 * (the words to spell, the remembered fixes of dictation, the words kept as typed).
 */
const KEPT_ON_RESET = ['native', 'languages', 'uiLanguage', 'vocabulary', 'corrections', 'keepWords', 'restyleStyles'] as const

/** The settings after Reset all settings: every key, switch and list as it came, the person's own things as they are. */
export function resetAll(s: Settings): Settings {
  const kept = Object.fromEntries(KEPT_ON_RESET.map(key => [key, s[key]])) as Pick<Settings, (typeof KEPT_ON_RESET)[number]>
  const own = kept.restyleStyles.some(c => c.id === s.restyleStyle) ? { restyleStyle: s.restyleStyle } : {}
  return { ...DEFAULTS, ...kept, ...own, setupDone: true, introSeen: true, leftoversGone: s.leftoversGone }
}

/** What the speech engine is told of the calls' switches: voices are remembered only while speakers are told apart. */
export function speakerChoices(s: Pick<Settings, 'callSpeakers' | 'callVoices'>): { speakers: boolean; voices: boolean } {
  return { speakers: s.callSpeakers, voices: s.callSpeakers && s.callVoices }
}

export function myLanguages(s: Pick<Settings, 'native' | 'languages'>): string[] {
  return [...new Set([findLanguage(s.native)?.code ?? '', 'en', ...s.languages].filter(Boolean))]
}

/**
 * The programs' rules, whatever the file held: one per program, known parts
 * only. A file from before (`fixApps`, programs where words were never fixed)
 * becomes rules that leave fixing out.
 */
function appRules(raw: unknown, old: unknown): AppRule[] {
  const items = Array.isArray(raw) ? raw : Array.isArray(old) ? old.map(exe => ({ exe, off: ['fix'], layout: '' })) : []
  const seen = new Set<string>()
  const out: AppRule[] = []
  for (const item of items) {
    const r = (item && typeof item === 'object' ? item : {}) as { exe?: unknown; off?: unknown; layout?: unknown }
    const exe = typeof r.exe === 'string' ? r.exe.trim().toLowerCase() : ''
    if (!exe || seen.has(exe)) continue
    seen.add(exe)
    const off = Array.isArray(r.off) ? APP_PARTS.filter(p => (r.off as unknown[]).includes(p)) : []
    const layout = typeof r.layout === 'string' && /^[0-9A-F]{8}$/i.test(r.layout) ? r.layout.toUpperCase() : ''
    out.push({ exe, off, layout })
  }
  return out
}

/** Each style's own key, by style id: only styles that exist (`ids`), empty keys dropped. */
export function restyleKeys(raw: unknown, ids: ReadonlySet<string>): Record<string, string> {
  if (!raw || typeof raw !== 'object') return {}
  const out: Record<string, string> = {}
  for (const [id, key] of Object.entries(raw as Record<string, unknown>)) {
    if (ids.has(id) && typeof key === 'string' && key.trim()) out[id] = key.trim()
  }
  return out
}

/** Each layout's own key, by layout id; empty keys dropped. */
function layoutKeys(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== 'object') return {}
  const out: Record<string, string> = {}
  for (const [id, key] of Object.entries(raw as Record<string, unknown>)) {
    if (/^[0-9A-F]{8}$/i.test(id) && typeof key === 'string' && key.trim()) out[id.toUpperCase()] = key.trim()
  }
  return out
}

/** The badge's offset as numbers, whatever the file held; a screen is never wider than this. */
function badgeOffset(v: unknown): Settings['dictationBadge'] {
  const r = (v && typeof v === 'object' ? v : {}) as { dx?: unknown; dy?: unknown }
  const n = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) ? Math.round(Math.max(-20000, Math.min(20000, x))) : 0)
  return { dx: n(r.dx), dy: n(r.dy) }
}

export function normalize(raw: unknown, native = DEFAULTS.native): Settings {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<Record<keyof Settings | 'fixApps' | 'selectKey', unknown>>
  const flag = (v: unknown, d: boolean) => (typeof v === 'boolean' ? v : d)
  const key = (v: unknown, d: string) => (typeof v === 'string' ? v.trim() : d)
  const within = (v: unknown, range: { min: number; max: number }, d: number) =>
    typeof v === 'number' && Number.isFinite(v) ? Math.round(Math.min(range.max, Math.max(range.min, v))) : d
  const strings = (v: unknown, clean: (s: string) => string = s => s.trim()) =>
    Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string').map(clean).filter(Boolean))] : []
  const restyleStyles = customStyles(r.restyleStyles)
  const known = typeof r.native === 'string' ? findLanguage(r.native) : undefined
  const own = known && known.name !== TARGET ? known.name : native
  const ownCode = findLanguage(own)?.code
  return {
    native: own,
    // The person's own and English are always in, so they are never listed twice.
    languages: strings(r.languages, s => s.trim().toLowerCase()).filter(c => c !== 'en' && c !== ownCode && LANGUAGES.some(l => l.code === c)),
    theme: r.theme === 'light' || r.theme === 'dark' ? r.theme : 'system',
    uiLanguage: isUiLanguage(r.uiLanguage) ? r.uiLanguage : DEFAULTS.uiLanguage,
    cardWidth: within(r.cardWidth, CARD_WIDTH, DEFAULTS.cardWidth),
    cardHeight: r.cardHeight === 0 ? 0 : within(r.cardHeight, CARD_HEIGHT, DEFAULTS.cardHeight),
    menuKey: key(r.menuKey, DEFAULTS.menuKey),
    selectionBar: flag(r.selectionBar, DEFAULTS.selectionBar),
    // Ctrl+C twice was the key of Translate and read aloud (gone): it translates now, unless Translate has a key already.
    translateKey: key(r.translateKey, DEFAULTS.translateKey) || (r.selectKey === COPY_TWICE && r.inPlaceKey !== COPY_TWICE ? COPY_TWICE : ''),
    textKey: key(r.textKey, DEFAULTS.textKey),
    inPlaceKey: key(r.inPlaceKey, DEFAULTS.inPlaceKey),
    typeKey: key(r.typeKey, DEFAULTS.typeKey),
    switchKey: key(r.switchKey, DEFAULTS.switchKey),
    switchOn: flag(r.switchOn, DEFAULTS.switchOn),
    layouts: strings(r.layouts, s => s.trim().toUpperCase()).filter(s => /^[0-9A-F]{8}$/.test(s)),
    layoutKeys: layoutKeys(r.layoutKeys),
    autoFix: flag(r.autoFix, DEFAULTS.autoFix),
    fixTwoCaps: flag(r.fixTwoCaps, DEFAULTS.fixTwoCaps),
    fixCapsLock: flag(r.fixCapsLock, DEFAULTS.fixCapsLock),
    keepCaps: flag(r.keepCaps, DEFAULTS.keepCaps),
    fixOnPause: flag(r.fixOnPause, DEFAULTS.fixOnPause),
    fixSound: flag(r.fixSound, DEFAULTS.fixSound),
    switchSound: flag(r.switchSound, DEFAULTS.switchSound),
    switchSoundName: SWITCH_SOUNDS.find(n => n === r.switchSoundName) ?? DEFAULTS.switchSoundName,
    learn: flag(r.learn, DEFAULTS.learn),
    fixKey: key(r.fixKey, DEFAULTS.fixKey),
    fixKeyOn: flag(r.fixKeyOn, DEFAULTS.fixKeyOn),
    apps: appRules(r.apps, r.fixApps),
    // Lower case, as the keyboard thread compares them; the Set in `strings` drops the same word twice.
    keepWords: strings(r.keepWords, keptForm),
    layoutBadge: flag(r.layoutBadge, DEFAULTS.layoutBadge),
    trayLayout: flag(r.trayLayout, DEFAULTS.trayLayout),
    quietFullScreen: flag(r.quietFullScreen, DEFAULTS.quietFullScreen),
    pauseKey: key(r.pauseKey, DEFAULTS.pauseKey),
    windowKey: key(r.windowKey, DEFAULTS.windowKey),
    dictateKey: key(r.dictateKey, DEFAULTS.dictateKey),
    againKey: key(r.againKey, DEFAULTS.againKey),
    meetingKey: key(r.meetingKey, DEFAULTS.meetingKey),
    callConsentSeen: flag(r.callConsentSeen, DEFAULTS.callConsentSeen),
    callAuto: CALL_AUTO.includes(r.callAuto as CallAuto) ? (r.callAuto as CallAuto) : DEFAULTS.callAuto,
    callAutoSkip: strings(r.callAutoSkip).filter(name => CALL_PROGRAMS.includes(name)),
    callPanelOffset: badgeOffset(r.callPanelOffset),
    callSpeakers: flag(r.callSpeakers, DEFAULTS.callSpeakers),
    callVoices: flag(r.callVoices, DEFAULTS.callVoices),
    dictationBadge: badgeOffset(r.dictationBadge),
    dictationPanel: flag(r.dictationPanel, DEFAULTS.dictationPanel),
    dictateHold: flag(r.dictateHold, DEFAULTS.dictateHold),
    vocabulary: vocabularyLines(r.vocabulary),
    corrections: correctionList(r.corrections),
    speechPrefer: r.speechPrefer === 'speed' ? 'speed' : 'accuracy',
    dictationModel: key(r.dictationModel, DEFAULTS.dictationModel),
    transcriptsModel: key(r.transcriptsModel, DEFAULTS.transcriptsModel),
    speakersDevice: r.speakersDevice === 'cuda' || r.speakersDevice === 'cpu' ? r.speakersDevice : 'auto',
    speechTestAgreed: flag(r.speechTestAgreed, DEFAULTS.speechTestAgreed),
    setupDone: flag(r.setupDone, DEFAULTS.setupDone),
    speechTestDeclinedKey: key(r.speechTestDeclinedKey, DEFAULTS.speechTestDeclinedKey),
    speechTestDeclinedAt: typeof r.speechTestDeclinedAt === 'number' && Number.isFinite(r.speechTestDeclinedAt) ? r.speechTestDeclinedAt : 0,
    startWithWindows: flag(r.startWithWindows, DEFAULTS.startWithWindows),
    introSeen: flag(r.introSeen, DEFAULTS.introSeen),
    leftoversGone: flag(r.leftoversGone, DEFAULTS.leftoversGone),
    paused: flag(r.paused, DEFAULTS.paused),
    awakeHours: AWAKE_HOURS.includes(r.awakeHours as AwakeHours) ? (r.awakeHours as AwakeHours) : DEFAULTS.awakeHours,
    awakeScreen: flag(r.awakeScreen, DEFAULTS.awakeScreen),
    restyleKey: key(r.restyleKey, DEFAULTS.restyleKey),
    restyleStyle:
      typeof r.restyleStyle === 'string' && ((STANDARD_STYLES as readonly string[]).includes(r.restyleStyle) || restyleStyles.some(c => c.id === r.restyleStyle)) ? r.restyleStyle : DEFAULTS.restyleStyle,
    restyleStyles,
    restyleKeys: restyleKeys(r.restyleKeys, new Set([...STANDARD_STYLES, ...restyleStyles.map(c => c.id)])),
    restyleSpeed: restyleSpeed(r.restyleSpeed),
    keysVersion: KEYS_VERSION,
  }
}
