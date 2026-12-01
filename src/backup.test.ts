import { describe, expect, it } from 'vitest'

import { backupSummary, makeBackup, readBackup } from './backup'

describe('backup', () => {
  const parts = {
    learned: { fixedOnce: [], alwaysFix: [{ word: 'ghbdtn', lang: 'ru' }], myWords: [{ word: 'Tyts', lang: 'en' }] },
    translations: [],
    dictation: [{ at: '2026-10-30T10:00:00.000Z', mode: 'type', text: 'Привет' }],
  }

  it('reads back what it wrote, and says what it holds', () => {
    const file = JSON.parse(JSON.stringify(makeBackup('0.10.2', new Date('2026-10-30T12:00:00Z'), { theme: 'dark' }, parts)))
    expect(file).toMatchObject({ kind: 'tyts-backup', version: '0.10.2', exported: '2026-10-30T12:00:00.000Z' })
    const read = readBackup(file)
    expect(read).toEqual({ settings: { theme: 'dark' }, ...parts })
    expect(backupSummary(read)).toBe('settings, 2 learned words, 1 dictated phrase')
  })

  it('takes a settings file from before backups as the settings alone', () => {
    const read = readBackup({ theme: 'light', selectKey: 'Control+Alt+L' })
    expect(read.settings).toEqual({ theme: 'light', selectKey: 'Control+Alt+L' })
    expect(backupSummary(read)).toBe('settings')
  })

  it('refuses a file with no settings, and skips parts that are not lists', () => {
    expect(() => readBackup([1, 2])).toThrow('it holds no settings')
    expect(() => readBackup('text')).toThrow('it holds no settings')
    expect(readBackup({ kind: 'tyts-backup', settings: [], dictation: 'many' })).toMatchObject({ settings: {}, dictation: [] })
  })
})
