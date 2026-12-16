// Messages between the main process and the card, the small window that
// shows one picked text or one snipped piece of the screen at a time.
import type { DictationEntry } from './dictationlog'
import type { DeviceProfile } from './hardware'
import type { Settings } from './settings'
import type { AccessId, AccessRow } from './access'
import type { SpeechPackState, SpeechPart } from './speechpack'
import type { Choice, Feature, FeaturePlan, SpeechPlan } from './speechplan'
import type { SpeechHealth, SpeechResult, SpeechServiceState } from './speechservice'
import type { TranslationEntry } from './translationlog'
import type { TranslatorState } from './translator'
import type { RestyleState } from './restylefiles'
import type { Learned } from './typist'

export type { Choice, DeviceProfile, DictationEntry, Feature, FeaturePlan, Settings, SpeechHealth, SpeechPackState, SpeechPart, SpeechPlan, SpeechResult }

/**
 * What the card is for, and where the text came from: shown as it is with its
 * translation, From and To, like DeepL: `translate` (selected), `text` (read from the screen);
 * `restyle`, a selection rewritten in a style with no window to paste it into.
 */
export type CardKind = 'translate' | 'text' | 'restyle'

/** The translation under a text shown as it is (a `translate` or `text` card), asked for with `translateText`. */
export type TextResult =
  | { status: 'none' }
  | { status: 'translating' }
  /** The translator for `language` (a code) is downloading, once. */
  | { status: 'downloading'; language: string; progress: number; size: number }
  /**
   * `text`: the translation as plain text (Copy, Paste); `html`: the same,
   * every sentence a `span.t` (render.ts textOutHtml); `sentences`: the
   * text's sentences in order, as translated, for the card to find in its field;
   * `rest`: the end of a text too long to
   * translate at once, as it was: Paste puts it back after the translation, so none of the selection is lost.
   */
  | { status: 'ready'; text: string; from: string; to: string; html: string; sentences: string[]; rest?: string }
  | { status: 'failed'; message: string }

/** What the card shows. */
export type CardState =
  | { status: 'reading' }
  /**
   * The translator's text, as it is: `from` is the language it seems to be
   * in and `to` the one it is translated into (codes, out of `languages`,
   * those the translator has); `canPaste`: it was selected in a window the
   * translation can be pasted into, over the selection.
   */
  /** `mine`: the languages the person uses, put first in From and To. */
  | { status: 'text'; text: string; from: string; to: string; languages: string[]; mine?: string[]; result: TextResult; canPaste?: boolean }
  /** The snipped piece of the screen holds no text. */
  | { status: 'empty' }
  /** Windows has no text recognition installed for any language the card could use. */
  | { status: 'no-ocr' }
  | { status: 'failed'; message: string }
  /** A selection rewritten in a style (main.ts restyleSelection) whose window was left meanwhile: the text and its rewrite, to copy. */
  | { status: 'restyled'; text: string; answer: string }

export type CardView = {
  /** A new id is a new text: the card scrolls to the top. */
  id: number
  kind: CardKind
  state: CardState
  /** The learned language (English) and the person's own. */
  target: string
  native: string
  /**
   * The key that called the card, lit in its header (hotkey.ts notation;
   * "Control+C*2" for Ctrl+C pressed twice); none when it came from the tray.
   */
  via?: string
}

/**
 * The app window's places: Home (always first), the action pages, the person's lists, Settings, Models,
 * Disk space, About; 'checkModel' is Models › the local model. The names before 2026-11-04 still come (a second
 * start, an older page): 'listen' and 'screen' Translate, 'dictate' Voice typing,
 * 'transcribe' Recordings and meetings, 'keyboard' Keyboard layout, 'howto' Home.
 */
export type AppTab =
  | 'home'
  | 'translate'
  | 'voice'
  | 'recordings'
  | 'layout'
  | 'restyle'
  | 'transcripts'
  | 'vocabulary'
  | 'kept'
  | 'settings'
  | 'models'
  | 'checkModel'
  | 'storage'
  | 'about'
  | 'report'
  | 'listen'
  | 'screen'
  | 'dictate'
  | 'transcribe'
  | 'keyboard'
  | 'howto'

/** A keyboard layout Windows has: `id` as settings.ts keeps it ("04090409"), `name` as Windows calls its language. */
/** One of Windows' layouts: `lang` is its language's code, as the layout fixer's word lists are named. */
export type KeyboardLayout = { id: string; name: string; short: string; lang: string }

/**
 * The speech engine (Dictate, Transcribe, Transcripts): its installed parts,
 * the running service and what it reports. `download` is each choice's size in MB.
 */
export type SpeechView = {
  pack: SpeechPackState
  service: SpeechServiceState
  trouble?: string
  health?: SpeechHealth
  port: number
  download: { core: number; gpu: number; speakers: number }
  /** What each choice takes on the disk once installed, in MB. */
  installed: { core: number; gpu: number; speakers: number }
  /**
   * Who spoke when: where it runs (the person's choice, else the advice), each way's download and disk in MB,
   * and whether the voices' model itself is on the disk already (then no Hugging Face key is asked).
   */
  speakers: {
    on: 'cuda' | 'cpu'
    sizes: Record<'cuda' | 'cpu', { download: number; installed: number }>
    model: boolean
    /** A Mac: its own chip tells the voices apart (FluidAudio's models, ~21 MB); no key, no place to choose. */
    ane?: true
  }
  /** The model dictation downloads at its first use (0 MB: it is here), on the processor or on the card, and its time for a phrase. */
  firstModel: { cpu: { model: string; mb: number; phrase: number }; cuda: { model: string; mb: number; phrase: number } }
  /** Free space where the engine goes. */
  disk: { freeMb: number; drive: string }
  /** This computer: processor, memory, cards. */
  device: DeviceProfile
  /** Which model runs where and how long each takes here. */
  plan: SpeechPlan
  /** The speed test: offered now (the person has not agreed, and something is still unmeasured), agreed once, models it would measure. */
  test: { offer: boolean; agreed: boolean; runs: number }
  /** The dictation keys are registered (false: another program holds one). */
  keysOk: { dictate: boolean; again: boolean; meeting: boolean }
}

/** A call recording (capture.ts): getting the sound, recording, paused, being saved, or none. */
export type CallState = 'idle' | 'starting' | 'recording' | 'paused' | 'stopping'

/** Everything the app window shows, sent whole whenever any of it changes. */
export type AppView = {
  settings: Settings
  /** What the system lets Tyts do (access.ts), for the Permissions page; read anew each time the window is shown or comes to the front. */
  access: AccessRow[]
  version: string
  /** When this copy was built, and from which commit ("30 Oct, 07:12 (ff17ba8, changed)"). */
  build: string
  /** A run from source, not an installed copy. */
  dev: boolean
  /** The languages a person may name as their own: English name and own name. */
  languages: { name: string; native: string }[]
  /** Each shortcut is registered (false: another program holds it). */
  keysOk: { translate: boolean; text: boolean; inPlace: boolean; type: boolean; pause: boolean; window: boolean; restyle: boolean }
  /** What Tyts learned from the person's typing (learning.ts): words fixed always, words of theirs. */
  learned: { alwaysFix: Learned[]; myWords: Learned[] }
  /** A program that runs as administrator was in front lately: its keys never reach Tyts. */
  elevatedApp?: string
  /** The texts translated lately, newest first (the last 10). */
  translations: TranslationEntry[]
  /** The translator between English and the person's language: here, downloading, or to be downloaded on the first translation. */
  translator: 'absent' | 'downloading' | 'ready' | 'failed' | 'unsupported'
  /** The keyboard layouts Windows has, in its order. */
  layouts: KeyboardLayout[]
  /** Why the keyboard helper does not run, when it should. */
  keyboardTrouble?: string
  /** The program typed in last (its .exe name), to keep words in it as typed. */
  lastApp?: string
  /** Other layout switchers running now (EveryLang, Punto Switcher): they would fix words twice. */
  rivals: string[]
  /** Other programs known to watch the keyboard, running now (AutoHotkey, WhisperTyping…): no harm, named so the person knows. */
  keyboardApps: string[]
  /** Some program pressed keys by itself since the keyboard helper started; Tyts ignores those. */
  foreignKeys: boolean
  speech: SpeechView
  /** The call recording now, and its seconds recorded (the pauses left out). */
  call: { state: CallState; seconds: number }
  /** The phrases dictated lately, newest first (the last 10). */
  dictation: { recent: DictationEntry[] }
  /** The translator for the person's language with its download's progress and size (MB), for the setup's list. */
  translatorState: TranslatorState
  /** What Tyts keeps on this computer, measured once the Storage page was opened. */
  storage?: StorageView
  /** Rewrite in style's files (restylefiles.ts): here, downloading, or to be downloaded on the Text style page. */
  restyle: RestyleState
}

/**
 * A part of what Tyts keeps (storage.ts): Firefox's models by language,
 * each speech model, the speech engine's program and its
 * graphics card's and speakers' parts, the person's own things.
 */
export type StorageId = 'fast' | 'speechModel' | 'speech' | 'gpu' | 'speakers' | 'speakersOld' | 'restyle' | 'yours' | 'transcripts'
/**
 * Its place, its bytes, and how many of them are files linked from elsewhere too (a developer's uv cache), which a removal does not free.
 * `item`: the language's code (fast), the speech model's name. `users`: the actions it serves now;
 * `unused`: nothing uses it, Clean up removes it; `reserve`: kept for when the graphics card fails ("Dictate"), not cleaned up.
 */
export type StoragePart = { id: StorageId; item?: string; path: string; bytes: number; shared: number; users?: string[]; unused?: boolean; reserve?: string }
/** `refused`: the parts the last removal or Clean up could not take off the disk, each with why, in the interface's language. */
export type StorageView = { measuring: boolean; root: string; drive: string; freeMb: number; parts: StoragePart[]; refused?: Refused[] }
export type Refused = { id: StorageId; item?: string; why: string }

/** What the tray's panel shows, sent whole whenever any of it changes. */
export type TrayView = {
  /** The keys of its commands, hotkey.ts notation ("Control+C*2" for Ctrl+C twice); empty when there is none. */
  keys: { translateCopied: string; typeToTranslate: string; snipTranslate: string; switch: string; call: string }
  /** The quick settings' switches: fixing as one types, the switch key, the badge, the layout in the tray's icon, Tyts paused. */
  autoFix: boolean
  switchOn: boolean
  layoutBadge: boolean
  trayLayout: boolean
  paused: boolean
  /** "Keep a word as typed…": shown while the fixer works (fixing as one types, or the fix key on); `word` the last word fixed by itself, as typed, and `fixed` what it became (empty when none, or it is kept already). */
  keep: { on: boolean; word: string; fixed: string }
  /** The speech engine is installed; a phrase is being recorded now. */
  speech: { installed: boolean; recording: boolean }
  /** A call is being recorded: its row stops it. */
  call: boolean
  /** Keep the computer awake (awake.ts): on, and for how long still ("3 h 20 min", or empty until turned off). */
  awake: { on: boolean; left: string }
  /** The translator between English and the person's language (as `AppView.translator`). */
  translator: AppView['translator']
  native: string
  version: string
  build: string
  dev: boolean
}

/** What the tray's panel can do; each puts the panel away first. */
export type TrayCommand = 'translateCopied' | 'typeToTranslate' | 'translateScreen' | 'call' | 'transcripts' | 'transcribe' | 'vocabulary' | 'kept' | 'settings' | 'report' | 'open' | 'quit' | 'awake'

export type ToView =
  /** `maximized`: the card fills the screen's work area (and stays, pinned, until closed or restored). */
  | { type: 'card'; card: CardView; pinned: boolean; maximized: boolean }
  /** The app window's whole state. */
  | { type: 'app'; view: AppView }
  /** Show this tab of the app window (the tray's "About Tyts…"). */
  | { type: 'appTab'; tab: AppTab }
  /** The app window fills the screen or not (its button, a double click on its bar, Windows' keys): Maximize or Restore. */
  | { type: 'appWindow'; maximized: boolean }
  /** A key went down or up while a key field waits for one (`recordKeys`), read by the keyboard thread's hook: KeyboardEvent.code ('' for a key no hotkey names), at (ms since 1970). */
  | { type: 'keyEvent'; code: string; down: boolean; at: number }
  /** The tray's panel's whole state. */
  | { type: 'tray'; view: TrayView }
  /** Show this transcript in the app window. */
  | { type: 'openTranscript'; id: string }
  /** A report was made at `file` for the person to attach, or could not be. */
  | { type: 'reported'; file?: string; error?: string }
  /**
   * The dictation badge: record, then stop (and type it), or throw away.
   * `session`: the engine's dictation heard while spoken (engine/stream.py), when the engine has them;
   * `expected`: the languages the person uses (their own, English, the others named); the phrase is one of them.
   */
  | { type: 'dictation'; command: 'start' | 'stop' | 'cancel' | 'rest'; key: string; session?: string; expected?: string[] }
  | { type: 'dictationError'; message: string }
  /** The call recording's panel (capture.ts): record, under `title` (`app`: the call program running, for the engine; ), stop and save, pause or go on. */
  | { type: 'capture'; command: 'start' | 'stop' | 'pause' | 'resume' | 'discard' | 'ask' | 'unask'; title?: string; app?: string; auto?: boolean }
  /** The tray's panel was just shown: focus its first command. */
  | { type: 'trayShown' }
  /** Tyts's menu on one key: what it draws now. */
  | { type: 'menu'; view: MenuView }
  /** The bar by a selection: what it draws now (`n` grows with each showing, which fades it in again). */
  | { type: 'bar'; view: BarView }
  /** Where the pointer is over the bar's window (CSS pixels; -1, -1 away from it): main looks, as a window that never takes the keyboard may get no pointer events. */
  | { type: 'barPointer'; x: number; y: number }
  /** A click on the bar there (CSS pixels): the keyboard thread kept it from every window, the page finds the button. */
  | { type: 'barClick'; x: number; y: number }


/** The menu on one key: its groups of items by letter and name, the one lit, and the one just picked (-1 for none); both count through all the groups. */
export type MenuView = { groups: { letter: string; label: string }[][]; lit: number; fired: number }

/**
 * The bar by a selection: the dot alone, the pill, or the pill and a list (over it when `listAbove`): "…"'s ('list') or the
 * chevron's styles ('styles'; `list` holds the open one's lines, `on` marks the style the wand rewrites in). The pill's buttons
 * and the list's lines by name; `styles` names the chevron by the wand, absent when there is none.
 */
export type BarView = {
  phase: 'dot' | 'pill' | 'list' | 'styles'
  row: { id: string; label: string }[]
  more: string
  styles?: string
  list: { id: string; label: string; on?: boolean }[][]
  listAbove: boolean
  n: number
}

export type ToHost =
  | { type: 'ready' }
  /** Windows Settings → Language, where text recognition for a language is added. */
  | { type: 'openLanguageSettings' }
  /** The card's content is this tall, in CSS pixels; the window follows. */
  | { type: 'height'; px: number }
  /** A pinned card stays open when another window is clicked. */
  | { type: 'pin'; on: boolean }
  /** The card fills the screen, or goes back to where and how big it was. */
  | { type: 'maximize'; on: boolean }
  | { type: 'close' }
  /** Translate a text card's text (as it stands, maybe edited) from one language into another, by codes. */
  | { type: 'translateText'; id: number; text: string; from: string; to: string }
  | { type: 'copyText'; text: string }
  /** Paste a translation over the selection it was made from, in the window it was selected in. */
  | { type: 'pasteText'; id: number; text: string }
  // The app window.
  | { type: 'appReady' }
  | { type: 'saveSettings'; patch: Partial<Settings> }
  /** Open one of the About tab's links in the browser. */
  | { type: 'openLink'; url: string }
  /** The app window's own buttons: it has no Windows frame. Close hides it, as Tyts lives in the tray. */
  | { type: 'window'; action: 'minimize' | 'maximize' | 'close' }
  /** A key field waits for a key, or no longer: the keyboard thread reads the keys first (Ctrl+Esc, Shift+Caps Lock, Alt) and sends them as `keyEvent`. */
  | { type: 'recordKeys'; on: boolean }
  /** The Transcribe page's microphone recording began or ended: the tray shows it. */
  | { type: 'micRecording'; on: boolean }
  // The menu on one key (menuwindow.ts): its page is ready; its content is this tall, in CSS pixels; the pointer is on an item, or clicked one (counted through all the groups).
  | { type: 'menuReady' }
  | { type: 'menuHeight'; px: number }
  | { type: 'menuHover'; index: number }
  | { type: 'menuPick'; index: number }
  // The bar by a selection (barwindow.ts): its page is ready; its pill (with the list when open) is this big, in CSS pixels; a button was clicked ('more': "…", 'styles': the chevron by the wand, 'restyle:<id>': a style of its list).
  | { type: 'barReady' }
  | { type: 'barSize'; width: number; height: number }
  | { type: 'barPick'; id: string }
  // The tray's panel.
  | { type: 'trayReady' }
  /** The panel's content is this tall, in CSS pixels; the window follows. */
  | { type: 'trayHeight'; px: number }
  | { type: 'tray'; command: TrayCommand }
  /** The tray's "Keep a word as typed…" field: add it to Kept as typed (the panel stays). */
  | { type: 'keepWord'; word: string }
  /** Esc, or a click outside it. */
  | { type: 'trayClose' }
  // The speech engine; `models` are downloaded once the service runs (the setup's picks).
  | { type: 'installSpeech'; parts: SpeechPart[]; models?: string[] }
  /** The first-run setup: the translator for the person's language and its word dictionary, downloaded ahead of use. */
  | { type: 'prepareTranslator' }
  /** The Text style page's Download: Rewrite in style's engine and model. */
  | { type: 'prepareRestyle' }
  /** Run the speed test (the person agreed), or not now. */
  | { type: 'testSpeech' }
  | { type: 'declineSpeechTest' }
  /** A speech model downloaded now, ahead of its use. */
  | { type: 'downloadSpeechModel'; model: string }
  | { type: 'restartSpeech' }
  | { type: 'showInFolder'; path: string }
  | { type: 'openPath'; path: string }
  /** Forget the phrases dictated lately; the texts translated lately. */
  | { type: 'clearDictation' }
  | { type: 'clearTranslations' }
  /** One phrase or one translation forgotten, by when it was kept. */
  | { type: 'forgetPhrase'; at: string }
  | { type: 'fixPhrase'; at: string; text: string }
  | { type: 'forgetTranslation'; at: string }
  /** What Tyts learned from the person's typing: one word out of a list, or everything. */
  | { type: 'unlearn'; list: 'alwaysFix' | 'myWords'; word: string }
  | { type: 'forgetLearned' }
  /** A backup of the settings and the libraries saved as a file, imported from one (the person picks it), or the settings all back to how they came. */
  | { type: 'exportBackup' }
  | { type: 'importBackup' }
  | { type: 'resetSettings' }
  /** Every key back to how it came (after a question). */
  | { type: 'resetKeys' }
  /** Report a problem (report.ts): the zip made and shown in its folder, then the email or the GitHub issue opened with `text` in it; or Tyts's folder with the logs opened. */
  | { type: 'reportProblem'; via: 'email' | 'github'; text: string }
  | { type: 'openLogs' }
  /**
   * Measure what Tyts keeps (the Models or Storage page opened). Remove one part (the speech engine whole, or its graphics card's or speakers' part); each downloads again when
   * wanted. Clean up removes every part nothing uses. Use recommended: the models advised for this computer, and their downloads.
   */
  | { type: 'storage' }
  | { type: 'removeStored'; id: StorageId; item?: string }
  | { type: 'cleanUp' }
  | { type: 'useRecommended' }
  /** What is left in the old folders moved into Tyts's: the engine and the model's server stopped first, Tyts started again after. */
  // The dictation badge.
  | { type: 'dictationReady' }
  /** A phrase to type: the whole recording, as webm (an engine without sessions). */
  | { type: 'dictationAudio'; audio: Uint8Array }
  /** A phrase to type, recognized while it was spoken. */
  | { type: 'dictationText'; text: string }
  /** The badge's content is this tall, in CSS pixels; the window follows, its bottom edge kept. */
  | { type: 'dictationHeight'; px: number }
  /** The person folded the badge away for this phrase; `fly`: into the tray, or at once where motion is reduced. */
  | { type: 'dictationTuck'; fly: boolean }
  | { type: 'dictationCancelled' }
  // The call recording's panel: how the recording goes (`seconds` recorded; `silent`: no sound from the computer yet in its first minute;
  // `quiet`: nobody heard for ten minutes, the panel asks before it stops;
  // `micMissing`: the others alone; `error`: the computer's sound could not be had), its end (`id` null when nothing was recorded),
  // hidden by its chevron, or the system's settings asked for (macOS' Screen & System Audio Recording).
  | { type: 'captureState'; state: CallState; id?: string; seconds?: number; silent?: boolean; quiet?: boolean; micMissing?: boolean; error?: string }
  | { type: 'captureDone'; id: string | null; lost: number }
  | { type: 'captureHide' }
  | { type: 'captureOpenSettings' }
  /** The question "Record the call?" answered (callAuto 'ask'). */
  | { type: 'captureAnswer'; record: boolean }
  /** "Copy a phrase for the chat": main puts its own sentence (call.phrase) on the clipboard; the page names no text. */
  | { type: 'captureCopyPhrase' }
  /** From the app window's Recordings page: a call recording started, or stopped and saved. */
  | { type: 'toggleCall' }
  /** The Permissions page: ask the system for this one, or open its settings where it was refused. */
  | { type: 'grantAccess'; id: AccessId }
  | { type: 'dictationFailed'; message: string }

/** Calls a page makes and waits for (ipcMain.handle), through `window.tutorHost.call`. */
export type HostCall =
  /** One call to the speech engine's HTTP API. */
  | { call: 'speech'; method: string; route: string; body?: unknown }
  | { call: 'pickFolder'; title: string; current: string }
  /** Save a transcript: a Save dialog, then the engine writes the file. */
  | { call: 'exportTranscript'; id: string; format: string; name: string }
  | { call: 'copy'; text: string }
  /** The programs with a window open now, by .exe name, for the Programs page: answers string[]. */
  | { call: 'runningApps' }

/** What every page has as `window.tutorHost` (preload.ts). */
export type TutorHost = {
  post(message: ToHost): void
  call(request: HostCall): Promise<unknown>
  /** A dropped or picked file's path on disk. */
  pathOf(file: File): string
}
