import { describe, expect, test } from 'vitest'

import { addKept, DEFAULTS, KEYS_VERSION, keptForm, myLanguages, normalize, resetAll, speakerChoices } from './settings'

describe('Kept as typed', () => {
  test('a word is kept trimmed and in lower case', () => {
    expect(keptForm('  Ghbdtn ')).toBe('ghbdtn')
    expect(addKept(['vbh'], ' GHBDTN')).toEqual(['vbh', 'ghbdtn'])
  })

  test('an empty word or one kept already adds nothing', () => {
    expect(addKept(['ghbdtn'], '   ')).toBeUndefined()
    expect(addKept(['ghbdtn'], 'Ghbdtn')).toBeUndefined()
  })
})

describe('normalize', () => {
  test('shows the dictation panel until it is turned off', () => {
    expect(normalize({}).dictationPanel).toBe(true)
    // The unticked call programs: only names Tyts knows, once each.
    expect(normalize({}).callAutoSkip).toEqual([])
    expect(normalize({ callAutoSkip: ['Zoom', 'Zoom', 'Winamp', 7] }).callAutoSkip).toEqual(['Zoom'])
    expect(normalize({ dictationPanel: false }).dictationPanel).toBe(false)
    expect(normalize({ dictationPanel: 'no' }).dictationPanel).toBe(true)
  })

  test('a missing or broken file gives the defaults, with the native language from the system', () => {
    expect(normalize(undefined)).toEqual(DEFAULTS)
    expect(normalize('nonsense', 'German')).toEqual({ ...DEFAULTS, native: 'German' })
  })

  test('keeps valid values, replaces the rest', () => {
    // A file from before reading aloud went still loads: its keys are dropped.
    const s = normalize({ native: 'Українська', voice: 'natural:bf_emma', rate: 3, autoRead: false, wordHint: 'hover', theme: 'blue', oneAtATime: 'yes', autoFix: true, keysVersion: KEYS_VERSION })
    expect(s).toEqual({ ...DEFAULTS, native: 'Ukrainian', autoFix: true })
    expect(normalize({ theme: 'dark', fixSound: true })).toMatchObject({ theme: 'dark', fixSound: true })
  })

  test('a file from when a local model translated, summed up and edited still loads, its keys dropped', () => {
    const old = normalize({ translationLevel: 'most', model: 'most', notesModel: 'accurate', shareOfferSeen: ['most'], callSummaryAuto: true, callTemplates: [{ name: 'a', text: 'b' }], dictateEdit: true, keysVersion: KEYS_VERSION })
    expect(old).toEqual(DEFAULTS)
  })

  test('Ctrl+C twice, once the key of Translate and read aloud, translates now', () => {
    expect(normalize({ selectKey: 'Control+C*2' })).toMatchObject({ translateKey: 'Control+C*2', keysVersion: KEYS_VERSION })
    expect(normalize({ selectKey: 'Control+C*2', translateKey: 'Control+Alt+L' }).translateKey).toBe('Control+Alt+L')
    expect(normalize({ selectKey: 'Control+C*2', inPlaceKey: 'Control+C*2' }).translateKey).toBe('')
    expect('selectKey' in normalize({ selectKey: 'Control+C*2' })).toBe(false)
    expect(normalize(undefined).translateKey).toBe('')
  })

  test('a shortcut may be cleared; a missing one is the default', () => {
    expect(normalize({ textKey: ' ', translateKey: ' Control+Alt+L ' })).toMatchObject({ textKey: '', translateKey: 'Control+Alt+L' })
    expect(normalize({}).textKey).toBe('Control+Alt+T')
  })

  test('the card size stays within reach; a height of 0 is automatic', () => {
    expect(normalize({ cardWidth: 90, cardHeight: 9000 })).toMatchObject({ cardWidth: 320, cardHeight: 2400 })
    expect(normalize({ cardWidth: 612.4, cardHeight: 0 })).toMatchObject({ cardWidth: 612, cardHeight: 0 })
    expect(normalize({ cardWidth: 'wide' }).cardWidth).toBe(440)
  })

  test('the keyboard helper is off at first; its lists keep only what they may hold', () => {
    expect(normalize({})).toMatchObject({ switchKey: '', fixKey: '', autoFix: false, layoutBadge: false, layouts: [], translateKey: '', textKey: 'Control+Alt+T' })
    expect(normalize({ layouts: ['04090409', 'f0a80422', 'nonsense', 5, '04090409'], keepWords: ['jwt', 'jwt'], layoutKeys: { '04190419': ' RightControl ', bad: 'X', '04090409': '' } })).toMatchObject({
      layouts: ['04090409', 'F0A80422'],
      keepWords: ['jwt'],
      layoutKeys: { '04190419': 'RightControl' },
    })
    expect(normalize({ translateKey: ' LeftShift*2 ' }).translateKey).toBe('LeftShift*2')
    // An older file's keys of what Tyts no longer does (Check my English, practice, Talk) are dropped.
    expect(Object.keys(normalize({ checkKey: ' RightControl*2 ', practiceKey: 'Control+Alt+P', talkKey: 'F9', talkAbout: 'me', wordHint: 'hover' })).sort()).toEqual(Object.keys(DEFAULTS).sort())
  })

  test('programs: the old list of programs left out of fixing becomes rules; a rule keeps known parts and a layout id only', () => {
    expect(normalize({ fixApps: [' Code.EXE ', ''] }).apps).toEqual([{ exe: 'code.exe', off: ['fix'], layout: '' }])
    expect(normalize({ fixApps: ['old.exe'], apps: [] }).apps).toEqual([])
    expect(normalize({ apps: [{ exe: 'Term.exe', off: ['fix', 'nonsense', 'badge'], layout: '04090409' }, { exe: 'term.exe' }, { off: ['fix'] }] }).apps).toEqual([
      { exe: 'term.exe', off: ['fix', 'badge'], layout: '04090409' },
    ])
  })

  test('new keyboard parts start as decided: capitals set right, learning on, quiet on the full screen, the rest off', () => {
    expect(normalize({})).toMatchObject({ fixTwoCaps: true, fixCapsLock: true, learn: true, quietFullScreen: true, keepCaps: false, fixOnPause: false, fixSound: false, trayLayout: false, switchOn: true, fixKeyOn: true })
  })

  test('English is the learned language, never the native one', () => {
    expect(normalize({ native: 'English' }).native).toBe('Russian')
  })

  test('the languages used: valid codes beyond the person’s own and English, each once', () => {
    const s = normalize({ native: 'Russian', languages: ['UK', 'en', 'ru', 'xx', 'de', 'uk', 7] })
    expect(s.languages).toEqual(['uk', 'de'])
    expect(myLanguages(s)).toEqual(['ru', 'en', 'uk', 'de'])
    expect(myLanguages(normalize({}))).toEqual(['ru', 'en'])
  })
})

describe('Reset all settings', () => {
  test('keys, switches and lists go back; the languages and what the person wrote or taught stay', () => {
    const mine = {
      ...DEFAULTS,
      native: 'Ukrainian',
      languages: ['Polish'],
      uiLanguage: 'uk' as const,
      vocabulary: ['Tyts (тиц)'],
      corrections: [{ heard: 'тиц', right: 'Tyts' }],
      keepWords: ['ghbdtn'],
      dictateKey: 'Control+Alt+J',
      autoFix: !DEFAULTS.autoFix,
      apps: [{ exe: 'code.exe' }] as typeof DEFAULTS.apps,
      setupDone: false,
    }
    const after = resetAll(mine)
    for (const key of ['native', 'languages', 'uiLanguage', 'vocabulary', 'corrections', 'keepWords'] as const) expect(after[key]).toEqual(mine[key])
    expect(after.dictateKey).toBe(DEFAULTS.dictateKey)
    expect(after.autoFix).toBe(DEFAULTS.autoFix)
    expect(after.apps).toEqual([])
    expect(after.setupDone).toBe(true)
  })
})

describe('the calls\' switches for speakers and voices', () => {
  test('are on unless turned off, whatever an old file held', () => {
    expect(normalize({})).toMatchObject({ callSpeakers: true, callVoices: true })
    expect(normalize({ callSpeakers: false, callVoices: 'no' })).toMatchObject({ callSpeakers: false, callVoices: true })
  })

  test('remember no voice while speakers are not told apart', () => {
    expect(speakerChoices({ callSpeakers: true, callVoices: true })).toEqual({ speakers: true, voices: true })
    expect(speakerChoices({ callSpeakers: true, callVoices: false })).toEqual({ speakers: true, voices: false })
    expect(speakerChoices({ callSpeakers: false, callVoices: true })).toEqual({ speakers: false, voices: false })
  })
})
