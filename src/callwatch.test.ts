import { describe, expect, test } from 'vitest'

import { answer, callOf, idleWatch, keepRecording, parseMicRegistry, step, topicTitle, type CallInput, type CallWatch, type MicUser } from './callwatch'

const OWN = { pid: 100, exe: '/Applications/Tyts.app/Contents/MacOS/Tyts' }
const zoom: MicUser = { pid: 7, name: 'zoom.us', titles: ['Zoom Meeting'] }

/** Looks every 2 s from `from` to `to` (ms) with the same input; the acts that came. */
function run(s: CallWatch, from: number, to: number, input: Omit<CallInput, 'now'>): [CallWatch, string[]] {
  const acts: string[] = []
  for (let now = from; now <= to; now += 2000) {
    const [next, act] = step(s, { ...input, now })
    s = next
    if (act.do !== 'none' && act.do !== 'missed') acts.push(`${act.do}@${now / 1000}`)
  }
  return [s, acts]
}

const chrome = (...titles: string[]): MicUser => ({ pid: 5, name: 'Google Chrome', titles })
/** What the log says of a call not recorded. */
function missed(from: number, to: number, input: Omit<CallInput, 'now'>, s = idleWatch()): string[] {
  const lines: string[] = []
  for (let now = from; now <= to; now += 2000) {
    const [next, act] = step(s, { ...input, now })
    s = next
    if (act.do === 'missed') lines.push(`${act.app}@${now / 1000}: ${act.why}`)
  }
  return lines
}

const base = { mode: 'record' as const, blocked: false as const, recording: false, own: OWN }

describe('a call recording that starts by itself', () => {
  test('a program the person unticked neither starts nor asks; the others still do', () => {
    const slack: MicUser = { pid: 8, name: 'Slack', titles: [] }
    expect(run(idleWatch(), 0, 30_000, { ...base, skip: ['Zoom'], users: [zoom] })[1]).toEqual([])
    expect(run(idleWatch(), 0, 30_000, { ...base, mode: 'ask', skip: ['Zoom'], users: [zoom] })[1]).toEqual([])
    expect(run(idleWatch(), 0, 14_000, { ...base, skip: ['Zoom'], users: [zoom, slack] })[1]).toEqual(['start@10'])
  })

  test('starts once a call program holds the microphone 10 s in a row, stops 20 s after it lets go', () => {
    let [s, acts] = run(idleWatch(), 0, 14_000, { ...base, users: [zoom] })
    expect(acts).toEqual(['start@10'])
    expect(s.auto).toBe(true)
    ;[s, acts] = run(s, 16_000, 30_000, { ...base, users: [zoom], recording: true })
    expect(acts).toEqual([])
    ;[s, acts] = run(s, 32_000, 56_000, { ...base, users: [], recording: true })
    expect(acts).toEqual(['stop@52'])
    expect(s.app).toBeNull()
  })

  test('a voice message under 10 s starts nothing', () => {
    let [s, acts] = run(idleWatch(), 0, 8000, { ...base, users: [{ pid: 9, name: 'Telegram', titles: [] }] })
    ;[s, acts] = [s, [...acts, ...run(s, 10_000, 40_000, { ...base, users: [] })[1]]]
    expect(acts).toEqual([])
  })

  test('the microphone let go a moment starts the 10 s again', () => {
    let [s, acts] = run(idleWatch(), 0, 6000, { ...base, users: [zoom] })
    ;[s] = run(s, 8000, 8000, { ...base, users: [] })
    ;[s, acts] = run(s, 10_000, 18_000, { ...base, users: [zoom] })
    expect(acts).toEqual([])
    expect(run(s, 20_000, 20_000, { ...base, users: [zoom] })[1]).toEqual(['start@20'])
  })

  test('Tyts itself, a program that is no call, off, blocked or a recording running: nothing', () => {
    const me: MicUser = { pid: OWN.pid, name: 'zoom.us', titles: [] }
    expect(run(idleWatch(), 0, 30_000, { ...base, users: [me] })[1]).toEqual([])
    expect(run(idleWatch(), 0, 30_000, { ...base, users: [{ pid: 3, name: 'Tyts', titles: [] }] })[1]).toEqual([])
    expect(run(idleWatch(), 0, 30_000, { ...base, users: [{ pid: 3, name: 'QuickTime Player', titles: [] }] })[1]).toEqual([])
    expect(run(idleWatch(), 0, 30_000, { ...base, mode: 'off', users: [zoom] })[1]).toEqual([])
    expect(run(idleWatch(), 0, 30_000, { ...base, blocked: 'dictation is on', users: [zoom] })[1]).toEqual([])
    expect(run(idleWatch(), 0, 30_000, { ...base, recording: true, users: [zoom] })[1]).toEqual([])
    expect(run(idleWatch(), 0, 30_000, { ...base, users: null })[1]).toEqual([])
  })

  test('a recording the person started is never stopped by the call', () => {
    const [s] = run(idleWatch(), 0, 30_000, { ...base, recording: true, users: [zoom] })
    expect(run(s, 32_000, 80_000, { ...base, recording: true, users: [] })[1]).toEqual([])
  })

  test('stopped by the person, the call ends with nothing more', () => {
    let [s] = run(idleWatch(), 0, 10_000, { ...base, users: [zoom] })
    ;[s] = run(s, 12_000, 40_000, { ...base, recording: false, users: [zoom] })
    expect(run(s, 42_000, 80_000, { ...base, recording: false, users: [] })[1]).toEqual([])
  })

  test('ask: Not now holds for the call; Record starts and stops with it; let go unanswered, the question goes', () => {
    const ask = { ...base, mode: 'ask' as const }
    let [s, acts] = run(idleWatch(), 0, 30_000, { ...ask, users: [zoom] })
    expect(acts).toEqual(['ask@10'])
    ;[s] = answer(s, false, 31_000)
    expect(run(s, 32_000, 60_000, { ...ask, users: [zoom] })[1]).toEqual([])

    ;[s] = run(idleWatch(), 0, 10_000, { ...ask, users: [zoom] })
    const [after, act] = answer(s, true, 11_000)
    expect(act).toMatchObject({ do: 'start', app: 'Zoom' })
    expect(run(after, 12_000, 40_000, { ...ask, users: [], recording: true })[1]).toEqual(['stop@32'])

    ;[s] = run(idleWatch(), 0, 10_000, { ...ask, users: [zoom] })
    expect(run(s, 12_000, 40_000, { ...ask, users: [] })[1]).toEqual(['unask@32'])
  })

  test('Meet stays the call when another tab comes to the front, before the 10 s and after', () => {
    let [s, acts] = run(idleWatch(), 0, 2000, { ...base, users: [chrome('Meet – Daily')] })
    ;[s, acts] = run(s, 4000, 12_000, { ...base, users: [chrome('Inbox - Gmail 🔊')] })
    expect(acts).toEqual(['start@10'])
    expect(s.title).toBe('Google Meet · Daily')
    // Minutes on the other tab, with a headset changed meanwhile: the recording goes on.
    ;[s, acts] = run(s, 14_000, 200_000, { ...base, recording: true, users: [chrome('Inbox - Gmail 🔊')] })
    expect(acts).toEqual([])
    ;[s] = run(s, 202_000, 206_000, { ...base, recording: true, users: [] })
    ;[s, acts] = run(s, 208_000, 260_000, { ...base, recording: true, users: [chrome('Inbox - Gmail')] })
    expect(acts).toEqual([])
    // The call over, the browser is only a browser again.
    ;[s, acts] = run(s, 262_000, 290_000, { ...base, recording: true, users: [] })
    expect(acts).toEqual(['stop@282'])
    expect(run(s, 292_000, 340_000, { ...base, users: [chrome('Inbox - Gmail')] })[1]).toEqual([])
  })

  test('dictation in a browser starts nothing, even right after a look at Meet without the microphone', () => {
    expect(run(idleWatch(), 0, 60_000, { ...base, users: [chrome('Report - Google Docs')] })[1]).toEqual([])
    let [s] = run(idleWatch(), 0, 4000, { ...base, users: [chrome('Meet')] })
    ;[s] = run(s, 6000, 6000, { ...base, users: [] })
    expect(run(s, 8000, 60_000, { ...base, users: [chrome('Report - Google Docs')] })[1]).toEqual([])
    // Another browser's Meet is not this one's.
    ;[s] = run(idleWatch(), 0, 4000, { ...base, users: [chrome('Meet')] })
    expect(run(s, 6000, 60_000, { ...base, users: [{ pid: 6, name: 'Arc', titles: ['Report'] }] })[1]).toEqual([])
  })

  test('a call not recorded is said once, with the reason and never a title', () => {
    expect(missed(0, 60_000, { ...base, users: [chrome('Secret plan - Google Docs')] })).toEqual(['google chrome@10: no known call in its window titles (1)'])
    expect(missed(0, 60_000, { ...base, users: [chrome()] })).toEqual(['google chrome@10: its window titles are not known'])
    expect(missed(0, 60_000, { ...base, users: [{ pid: 5, name: 'Google Chrome Helper', titles: [] }] })).toEqual(['google chrome helper@10: its window titles are not known'])
    expect(missed(0, 60_000, { ...base, blocked: 'dictation is on', users: [chrome('Meet')] })).toEqual(['Google Meet@10: dictation is on'])
    expect(missed(0, 60_000, { ...base, recording: true, users: [chrome('Meet')] })).toEqual(['Google Meet@10: a recording runs already'])
    // Under 10 s, recorded, unticked, turned off: nothing to say.
    expect(missed(0, 8000, { ...base, users: [chrome('Inbox')] })).toEqual([])
    expect(missed(0, 60_000, { ...base, users: [chrome('Meet')] })).toEqual([])
    expect(missed(0, 60_000, { ...base, skip: ['Google Meet'], users: [chrome('Meet')] })).toEqual([])
    expect(missed(0, 60_000, { ...base, mode: 'off', users: [chrome('Inbox')] })).toEqual([])
  })

  test('kept from a minute on', () => {
    expect(keepRecording(59)).toBe(false)
    expect(keepRecording(60)).toBe(true)
  })
})

describe('the call and its title', () => {
  const title = (name: string, titles: string[]) => {
    const call = callOf({ pid: 1, name, titles })
    return call && (topicTitle(call) ?? call.app)
  }
  test('call programs, by their windows', () => {
    expect(title('Slack', ['general (Channel) - Acme - Slack', 'Huddle: #design – Acme'])).toBe('Slack · #design')
    expect(title('zoom.us', ['Zoom Meeting', 'Quarterly review - Zoom'])).toBe('Zoom · Quarterly review')
    expect(title('zoom.us', ['Zoom Meeting', 'Zoom Workplace'])).toBe('Zoom')
    expect(title('MSTeams', ['Design sync | Microsoft Teams'])).toBe('Microsoft Teams · Design sync')
    expect(title('Telegram', ['Anna'])).toBe('Telegram')
    expect(title('C:\\Users\\x\\AppData\\Roaming\\Zoom\\bin\\Zoom.exe', [])).toBe('Zoom')
    expect(title('MSTeams_8wekyb3d8bbwe', [])).toBe('Microsoft Teams')
  })
  test('a browser counts only on Meet, Zoom or Teams', () => {
    expect(title('Google Chrome', ['Meet – Планёрка'])).toBe('Google Meet · Планёрка')
    expect(title('Microsoft Edge', ['Meet - abc-defg-hij - Microsoft Edge'])).toBe('Google Meet · abc-defg-hij')
    expect(title('Google Chrome', ['Inbox (3) - Gmail', 'Meet'])).toBe('Google Meet')
    expect(title('Google Chrome', ['Standup | Microsoft Teams'])).toBe('Microsoft Teams · Standup')
    expect(title('Arc', ['Zoom'])).toBe('Zoom')
    // As Chrome 159 titles its windows on a Mac (browser_view.cc GetWindowTitle): the page's title, then 🔊 or 🔇 while a tab plays sound.
    expect(title('Google Chrome', ['Meet 🔊'])).toBe('Google Meet')
    expect(title('Google Chrome', ['Meet – Планёрка 🔊'])).toBe('Google Meet · Планёрка')
    expect(title('Google Chrome', ['Meet - abc-defg-hij 🔇'])).toBe('Google Meet · abc-defg-hij')
    expect(title('Google Chrome', ['Zoom Meeting 🔊'])).toBe('Zoom')
    expect(title('Google Chrome', ['Standup | Microsoft Teams 🔊'])).toBe('Microsoft Teams · Standup')
    expect(title('Google Chrome', ['Meetup in Kyiv 🔊'])).toBeNull()
    expect(title('Google Chrome', ['YouTube', 'Meeting notes - Google Docs'])).toBeNull()
    expect(title('Google Chrome', [])).toBeNull()
  })
})

test('Windows: the programs on the microphone, from the registry', () => {
  const out = [
    'HKEY_CURRENT_USER\\Software\\Microsoft\\Windows\\CurrentVersion\\CapabilityAccessManager\\ConsentStore\\microphone\\MSTeams_8wekyb3d8bbwe',
    '    LastUsedTimeStop    REG_QWORD    0x0',
    '',
    'HKEY_CURRENT_USER\\Software\\Microsoft\\Windows\\CurrentVersion\\CapabilityAccessManager\\ConsentStore\\microphone\\NonPackaged\\C:#Users#x#AppData#Roaming#Zoom#bin#Zoom.exe',
    '    LastUsedTimeStop    REG_QWORD    0x0',
    '',
    'HKEY_CURRENT_USER\\Software\\Microsoft\\Windows\\CurrentVersion\\CapabilityAccessManager\\ConsentStore\\microphone\\NonPackaged\\C:#Program Files#Telegram#Telegram.exe',
    '    LastUsedTimeStop    REG_QWORD    0x1db4f2a3c5e6f70',
    '',
    'End of search: 3 match(es) found.',
  ].join('\r\n')
  expect(parseMicRegistry(out)).toEqual(['MSTeams_8wekyb3d8bbwe', 'C:\\Users\\x\\AppData\\Roaming\\Zoom\\bin\\Zoom.exe'])
})
