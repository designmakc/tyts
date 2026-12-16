// The call recording's panel: one hidden window that records and shows it. All
// of the computer's sound (getDisplayMedia, which main answers with the screen's
// loopback sound, its picture dropped here at once) and the microphone, each a
// MediaRecorder of 10 s chunks sent to the speech engine as a meeting's are
// (tracks `system` and `mic`); a chunk that never goes is counted as `lost`.
// The panel: a red dot, "Call", the time, Pause, a red Stop with its word, and
// past a hairline a chevron that hides it, the recording going on; under them
// the source, or what is wrong.
// The transcript comes after the call.

import { t } from '../i18n'
import { onMac } from '../hotkey'
import type { CallState, SpeechResult, ToHost, ToView, TutorHost } from '../protocol'
import { TrackSender } from '../capturesend'
import { QUIET_MS, quiet } from '../callquiet'
import { el } from './dom'
import { lucide } from './lucide'
import { micTrouble } from './recorder'

declare global {
  interface Window {
    tutorHost: TutorHost
  }
}

const host = window.tutorHost
const post = (message: ToHost) => host.post(message)
const root = document.getElementById('panel')!

const SLICE = 10_000
/** The computer's sound is asked for this many times when its recorder does not start (the sound devices change as a call begins), a second apart. */
const SYSTEM_TRIES = 3
/** No sound from the computer for this long at the start: the panel asks the person to check the source. */
const SILENT_MS = 60_000
/** Louder than this, the computer's sound is there (RMS, 0…1). */
const HEARD = 0.005

type Track = { name: 'mic' | 'system'; stream: MediaStream; recorder: MediaRecorder; sender: TrackSender }

let state: CallState = 'idle'
let id: string | undefined
let tracks: Track[] = []
let micMissing = false
/** The computer's sound could not be recorded (its recorder did not start, tried again): the call goes on with the microphone alone. */
let systemMissing = false
let silent = false
let heard = false
/** When anybody was last heard, me or the others, and the seconds left to answer "still there?" (callquiet.ts); null while nothing is asked. */
let lastHeard = 0
let left: number | null = null
let error = ''
/** Started by itself (callwatch.ts): the panel says so and offers not to record. */
let auto = false
/** "Record the call?" asked for this program, while nothing records. */
let asking: string | null = null
/** Seconds recorded before the last pause, and since when the time runs again. */
let before = 0
let since = 0
let started = 0
let listening: number | undefined
let ticking: number | undefined
let meter: { context: AudioContext; taps: { name: 'mic' | 'system'; analyser: AnalyserNode }[]; samples: Float32Array<ArrayBuffer> } | undefined

const speech = <T>(method: string, route: string, body?: unknown) => host.call({ call: 'speech', method, route, body }) as Promise<SpeechResult<T>>

function seconds(): number {
  return before + (state === 'recording' && since ? (Date.now() - since) / 1000 : 0)
}

function clock(s: number): string {
  const n = Math.floor(s)
  const h = Math.floor(n / 3600)
  const mm = String(Math.floor((n % 3600) / 60)).padStart(h ? 2 : 1, '0')
  const ss = String(n % 60).padStart(2, '0')
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`
}

function tell(): void {
  post({ type: 'captureState', state, ...(id ? { id } : {}), seconds: Math.round(seconds()), silent, quiet: left !== null, micMissing, ...(error ? { error } : {}) })
}

function set(next: CallState): void {
  state = next
  tell()
  draw()
}

function button(icon: Parameters<typeof lucide>[0], label: string, onclick: () => void, cls = ''): HTMLElement {
  return el('button', { class: `pb ${cls}`, title: label, 'aria-label': label, onclick }, lucide(icon, 's'))
}

const link = (label: string, onclick: () => void) => el('button', { class: 'link', onclick }, label)

/** A button with its word: Stop (red), Record (the accent), Not now (quiet). */
const worded = (cls: string, label: string, onclick: () => void, icon?: Parameters<typeof lucide>[0]) =>
  el('button', { class: `wb ${cls}`, onclick }, icon ? lucide(icon, 's') : null, el('span', {}, label))

/** "Copy a phrase for the chat" (main copies call.phrase), "Copied" for a moment after. */
let copied: number | undefined
function copyPhrase(): HTMLElement {
  if (copied) return el('span', { class: 'link done', role: 'status' }, t('common.copied'))
  return link(t('call.copyPhrase'), () => {
    post({ type: 'captureCopyPhrase' })
    copied = window.setTimeout(() => {
      copied = undefined
      draw()
    }, 1500)
    draw()
  })
}

function answer(record: boolean): void {
  asking = null
  post({ type: 'captureAnswer', record })
  draw()
}

function draw(): void {
  if (asking && state === 'idle') {
    root.className = 'panel asking'
    root.replaceChildren(
      el('div', { class: 'line' }, el('i', { class: 'dot still' }), el('span', { class: 'what' }, t('call.askTitle')), el('span', { class: 'gap' }), button('chevron-down', t('call.hide'), () => post({ type: 'captureHide' }), 'tuck')),
      el('div', { class: 'ask' }, el('span', { class: 'note' }, t('call.askNote', { app: asking })), worded('quiet', t('call.askLater'), () => answer(false)), worded('go', t('call.askRecord'), () => answer(true))),
    )
    return
  }
  const busy = state === 'starting' || state === 'stopping'
  const head = el(
    'div',
    { class: 'line' },
    el('i', { class: `dot ${state === 'recording' ? '' : 'still'}` }),
    // Paused, the time and the word take the label's place: the row holds an hour's time in any language.
    state === 'paused' ? null : el('span', { class: 'what' }, t('call.panel')),
    busy ? el('span', { class: 'state' }, state === 'starting' ? t('call.starting') : t('call.saving')) : el('span', { class: 'time' }, clock(seconds())),
    state === 'paused' ? el('span', { class: 'state' }, `· ${t('call.paused')}`) : null,
    el('span', { class: 'gap' }),
    ...(state === 'recording' || state === 'paused'
      ? [
          state === 'paused' ? button('play', t('call.resume'), resume) : button('pause', t('call.pause'), pause),
          worded('stop', t('call.stopShort'), () => void stop(), 'square'),
          el('i', { class: 'rule' }),
        ]
      : []),
    button('chevron-down', t('call.hide'), () => post({ type: 'captureHide' }), 'tuck'),
  )
  const note = error
    ? el('div', { class: 'note error' }, el('span', {}, error), onMac ? el('button', { class: 'link', onclick: () => post({ type: 'captureOpenSettings' }) }, t('call.openSettings')) : null)
    : systemMissing && (state === 'recording' || state === 'paused')
      ? el('div', { class: 'note warn' }, el('span', {}, t('call.noSystem')), onMac ? el('button', { class: 'link', onclick: () => post({ type: 'captureOpenSettings' }) }, t('call.openSettings')) : null)
      : left !== null
        ? el('div', { class: 'note warn' }, t('call.stillAsk', { minutes: String(QUIET_MS / 60_000), time: clock(left) }), link(t('call.stillGoOn'), goOn))
      : silent
        ? el('div', { class: 'note warn' }, t('call.silent'))
      : micMissing
        ? el('div', { class: 'note warn' }, t('call.noMic'))
        : auto && state !== 'stopping'
          ? el('div', { class: 'note' }, t('call.autoStarted'), link(t('call.dontRecord'), () => void discard()), copyPhrase())
          : el('div', { class: 'note' }, busy ? '' : t('call.allSound'), busy ? null : copyPhrase())
  root.className = `panel ${state}`
  root.replaceChildren(head, note)
}

/** The computer's sound: main answers with the screen's loopback sound; its picture is dropped at once. */
async function computerSound(): Promise<MediaStream> {
  const display = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true })
  for (const v of display.getVideoTracks()) v.stop()
  const audio = display.getAudioTracks()
  if (audio.length === 0) throw new Error(t('call.noSound'))
  return new MediaStream(audio)
}

async function start(title: string, app?: string, byItself = false): Promise<void> {
  if (state !== 'idle') return
  asking = null
  auto = byItself
  error = ''
  micMissing = false
  systemMissing = false
  silent = false
  heard = false
  left = null
  before = 0
  since = 0
  set('starting')
  let system: MediaStream
  try {
    system = await computerSound()
  } catch (e) {
    error = t('call.failed', { why: e instanceof Error && e.message ? e.message : String(e) })
    return set('idle')
  }
  let mic: MediaStream | undefined
  try {
    mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } })
  } catch (e) {
    console.warn(`call: no microphone (${micTrouble(e)})`)
    micMissing = true
  }
  // The recorders start before the engine is asked for a recording: one that does not start (the
  // system refused it, 2026-11-09 and 11-10: the call then recorded the microphone unseen and could
  // not be stopped) is tried again or left out, and what the others record waits for the recording's id.
  type Begun = { name: 'mic' | 'system'; stream: MediaStream; recorder: MediaRecorder; at: number; early: Blob[] }
  const begin = (name: 'mic' | 'system', stream: MediaStream): Begun | undefined => {
    try {
      const recorder = new MediaRecorder(stream, { mimeType: 'audio/webm;codecs=opus', audioBitsPerSecond: 64000 })
      const early: Blob[] = []
      recorder.ondataavailable = event => {
        if (event.data.size > 0) early.push(event.data)
      }
      recorder.start(SLICE)
      return { name, stream, recorder, at: Date.now(), early }
    } catch (e) {
      const sound = stream.getAudioTracks().map(a => `${a.readyState}${a.muted ? ', muted' : ''}`).join('; ') || 'no track'
      console.warn(`call: the ${name} recorder did not start (${e instanceof Error ? e.name : 'error'}; its sound: ${sound})`)
      return undefined
    }
  }
  let theirs = begin('system', system)
  for (let tries = 1; !theirs && tries < SYSTEM_TRIES; tries++) {
    for (const s of system.getTracks()) s.stop()
    await new Promise(done => setTimeout(done, 1000))
    try {
      system = await computerSound()
    } catch {
      break
    }
    theirs = begin('system', system)
  }
  if (!theirs) for (const s of system.getTracks()) s.stop()
  const mine = mic ? begin('mic', mic) : undefined
  if (mic && !mine) {
    for (const s of mic.getTracks()) s.stop()
    micMissing = true
  }
  systemMissing = !theirs
  const begun = [mine, theirs].filter((b): b is Begun => !!b)
  const end = () => {
    for (const b of begun) {
      b.recorder.ondataavailable = null
      b.recorder.stop()
      for (const s of b.stream.getTracks()) s.stop()
    }
  }
  if (begun.length === 0) {
    error = t('call.failed', { why: t('call.noSound') })
    return set('idle')
  }
  const opened = await speech<{ id: string }>('POST', '/recordings', {
    source: 'system',
    title,
    ...(app ? { app } : {}),
    tracks: Object.fromEntries(begun.map(b => [b.name, { startedAt: b.at }])),
  })
  if (!opened.ok) {
    end()
    error = t('call.failed', { why: opened.error })
    return set('idle')
  }
  id = opened.data.id
  const call = (method: string, route: string, body?: unknown) => speech(method, route, body)
  tracks = begun.map(({ name, stream, recorder, early }) => {
    const sender = new TrackSender(call, id!, name)
    const send = (chunk: Blob) => sender.send(chunk.arrayBuffer().then(b => new Uint8Array(b)))
    for (const chunk of early) send(chunk)
    recorder.ondataavailable = event => {
      if (event.data.size > 0) send(event.data)
    }
    return { name, stream, recorder, sender }
  })
  // The system cut the computer's sound off (another capture took it, the screen went away): what came is saved.
  if (theirs) for (const track of system.getAudioTracks()) track.addEventListener('ended', () => void stop())
  started = Date.now()
  lastHeard = started
  listen(begun)
  since = started
  ticking = window.setInterval(draw, 1000)
  set('recording')
}

/**
 * Is anybody heard? Asked twice a second of each track. The computer's sound silent through the first
 * minute: the panel says so. Both tracks quiet for ten minutes: the panel asks and then stops (callquiet.ts).
 * ponytail: one loudness threshold; a noisy room counts as somebody there and the question never comes.
 */
function listen(streams: { name: 'mic' | 'system'; stream: MediaStream }[]): void {
  const context = new AudioContext()
  const taps = streams.map(({ name, stream }) => {
    const analyser = context.createAnalyser()
    analyser.fftSize = 1024
    context.createMediaStreamSource(stream).connect(analyser)
    return { name, analyser }
  })
  meter = { context, taps, samples: new Float32Array(1024) }
  const others = taps.some(tap => tap.name === 'system')
  listening = window.setInterval(() => {
    if (!meter || state !== 'recording') return
    const now = Date.now()
    for (const tap of meter.taps) {
      tap.analyser.getFloatTimeDomainData(meter.samples)
      let sum = 0
      for (const v of meter.samples) sum += v * v
      if (Math.sqrt(sum / meter.samples.length) <= HEARD) continue
      lastHeard = now
      if (tap.name === 'system') heard = true
    }
    const asked = quiet(lastHeard, now)
    if (asked === 'stop') return void stop()
    const nextSilent = others && !heard && now - started > SILENT_MS
    const nextLeft = asked === 'fine' ? null : asked.left
    const told = nextSilent !== silent || (nextLeft === null) !== (left === null)
    const drawn = told || nextLeft !== left
    silent = nextSilent
    left = nextLeft
    if (told) tell()
    if (drawn) draw()
  }, 500)
}

/** "Keep recording": the quiet minutes are counted anew. */
function goOn(): void {
  lastHeard = Date.now()
  left = null
  tell()
  draw()
}

/**
 * A pause records silence rather than nothing: the chunks go on, so the engine
 * never takes a long pause for a recording cut off, and the tracks stay in step.
 */
function pause(): void {
  if (state !== 'recording') return
  before = seconds()
  since = 0
  for (const track of tracks) for (const s of track.stream.getTracks()) s.enabled = false
  set('paused')
}

function resume(): void {
  if (state !== 'paused') return
  for (const track of tracks) for (const s of track.stream.getTracks()) s.enabled = true
  since = Date.now()
  lastHeard = since
  set('recording')
}

const stopped = (recorder: MediaRecorder) =>
  recorder.state === 'inactive' ? Promise.resolve() : new Promise<void>(resolve => (recorder.addEventListener('stop', () => resolve(), { once: true }), recorder.stop()))

/** Stops both tracks, sends what is left and hands the recording to the engine; says its id and the chunks lost. `drop`: deleted instead, nothing transcribed. */
async function stop(drop = false): Promise<void> {
  if (state === 'starting') {
    // Started still: it stops as soon as it records.
    const wait = window.setInterval(() => {
      if (state === 'starting') return
      window.clearInterval(wait)
      void stop(drop)
    }, 200)
    return
  }
  if (state !== 'recording' && state !== 'paused') return
  before = seconds()
  since = 0
  left = null
  set('stopping')
  window.clearInterval(ticking)
  window.clearInterval(listening)
  await Promise.all(tracks.map(track => stopped(track.recorder)))
  await Promise.all(tracks.map(track => track.sender.done()))
  const lost = tracks.reduce((n, track) => n + track.sender.lost, 0)
  for (const track of tracks) for (const s of track.stream.getTracks()) s.stop()
  void meter?.context.close()
  meter = undefined
  tracks = []
  auto = false
  if (drop) {
    // The engine deletes a recording only while it is still recording: before any finish.
    const gone = await speech('DELETE', `/recordings/${id}`)
    if (!gone.ok) console.warn(`call: the engine did not delete the recording (${gone.status ?? ''})`)
    post({ type: 'captureDone', id: null, lost: 0 })
  } else {
    const finished = await speech('POST', `/recordings/${id}/finish`, { lost })
    if (!finished.ok) console.warn(`call: the engine did not take the recording (${finished.status ?? ''})`)
    post({ type: 'captureDone', id: finished.ok ? (id ?? null) : null, lost })
  }
  id = undefined
  set('idle')
}

const discard = () => stop(true)

window.addEventListener('message', event => {
  const message = event.data as ToView
  if (event.source !== window || message?.type !== 'capture') return
  if (message.command === 'start') void start(message.title ?? '', message.app, !!message.auto)
  else if (message.command === 'stop') void stop()
  else if (message.command === 'discard') void discard()
  else if (message.command === 'ask') {
    asking = message.app ?? ''
    draw()
  } else if (message.command === 'unask') {
    asking = null
    draw()
  }
  else if (message.command === 'pause') pause()
  else if (message.command === 'resume') resume()
})

draw()
post({ type: 'captureState', state: 'idle' })
