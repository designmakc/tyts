import * as fs from 'node:fs'
import * as os from 'node:os'
import * as path from 'node:path'

import { afterEach, beforeEach, describe, expect, test } from 'vitest'

import { inside, leftoverPaths, removeLeftovers } from './leftovers'

let home: string
let user: string
let local: string
const put = (file: string, text = 'x') => (fs.mkdirSync(path.dirname(file), { recursive: true }), fs.writeFileSync(file, text))

beforeEach(() => {
  home = fs.mkdtempSync(path.join(os.tmpdir(), 'tyts-leftovers-'))
  user = path.join(home, 'Roaming', 'Tyts')
  local = path.join(home, 'Local', 'Tyts')
})
afterEach(() => fs.rmSync(home, { recursive: true, force: true }))

describe('what removed features left behind', () => {
  test('a name stays straight inside its folder, or is refused', () => {
    expect(inside(local, 'voice')).toBe(path.join(local, 'voice'))
    for (const name of ['', '.', '..', '../Tyts', '..\\x', 'a/b', 'a\\b', path.join(home, 'elsewhere'), '/etc']) expect(inside(local, name), name).toBeUndefined()
    expect(inside('', 'voice')).toBeUndefined()
    for (const p of leftoverPaths(user, local)) expect([user, local]).toContain(path.dirname(p))
  })

  test('they go, with their size; the person\'s things and what Tyts still uses stay', async () => {
    put(path.join(local, 'voice', 'kokoro-1', 'kokoro.onnx'), '12345')
    put(path.join(local, 'translate', 'models', 'gemma.gguf'), '1234567890')
    put(path.join(local, 'dict', 'en-de.json'))
    for (const name of ['words.json', 'mistakes.json', 'talks.json', 'clips.json', 'translate.log']) put(path.join(user, name))
    const kept = [
      path.join(local, 'models', 'enru', 'model.bin'),
      path.join(local, 'speech', 'models', 'parakeet', 'model.onnx'),
      path.join(user, 'settings.json'),
      path.join(user, 'learning.json'),
      path.join(user, 'dictation.json'),
      path.join(user, 'translations.json'),
      path.join(user, 'tyts.log'),
      path.join(home, 'Documents', 'Tyts', 'Transcripts', 'call', 'shots', '1.jpg'),
      path.join(home, 'Notes', 'idea.md'),
    ]
    for (const file of kept) put(file)
    expect(await removeLeftovers(user, local)).toEqual({ removed: 8, failed: 0, bytes: 21 })
    for (const p of leftoverPaths(user, local)) expect(fs.existsSync(p), p).toBe(false)
    for (const file of kept) expect(fs.existsSync(file), file).toBe(true)
    // Nothing left: nothing to do, and folders that are not there are no trouble.
    expect(await removeLeftovers(user, local)).toEqual({ removed: 0, failed: 0, bytes: 0 })
    expect(await removeLeftovers(path.join(home, 'none'), path.join(home, 'none2'))).toEqual({ removed: 0, failed: 0, bytes: 0 })
  })
})
