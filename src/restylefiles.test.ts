import * as fs from 'node:fs'
import * as os from 'node:os'
import * as path from 'node:path'

import { afterEach, describe, expect, it } from 'vitest'

import type { LlamaServer } from './llama'
import { createRestyleFiles } from './restylefiles'

const temp: string[] = []
const root = () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'tyts-restyle-test-'))
  temp.push(d)
  return d
}
afterEach(() => {
  for (const d of temp.splice(0)) fs.rmSync(d, { recursive: true, force: true })
})

let stopped = 0
const server = { stop: async () => void stopped++ } as unknown as LlamaServer

/** The files as `target` names them; it throws while they are absent, so read the paths from a fake-complete copy. */
function present(r: string) {
  const files = createRestyleFiles(r, server)
  const exe = path.join(files.dir, process.platform === 'win32' ? 'llama-server.exe' : 'llama-server')
  return { files, exe }
}

describe('the files of Rewrite in style', () => {
  it('are absent without files, and the engine is under root', () => {
    const r = root()
    const { files } = present(r)
    expect(files.state().status).toBe('absent')
    expect(files.state().size).toBeGreaterThan(2000)
    expect(path.relative(r, files.dir).startsWith('engine')).toBe(true)
    expect(() => files.target(false)).toThrow()
    expect(files.modelMb).toBeGreaterThan(2000)
  })

  it('are ready with the engine and the model of the right size, and run where asked', () => {
    const r = root()
    const { files, exe } = present(r)
    fs.mkdirSync(path.dirname(exe), { recursive: true })
    fs.writeFileSync(exe, '')
    expect(files.state().status).toBe('absent')
    const models = path.join(r, 'models')
    fs.mkdirSync(models)
    // A sparse file of the model's size: only its length counts.
    const name = path.join(models, `8e30dff3ac4c-gemma-4-E2B-it-Q4_0.gguf`)
    fs.closeSync(fs.openSync(name, 'w'))
    fs.truncateSync(name, 2841481184)
    expect(files.state().status).toBe('ready')
    const t = files.target(true)
    expect(t.cpu).toBe(true)
    expect(t.exe).toBe(exe)
    expect(t.model).toBe(name)
    expect(files.target(false).cpu).toBe(false)
  })

  it('go on remove, the server stopped first', async () => {
    const r = root()
    const { files, exe } = present(r)
    fs.mkdirSync(path.dirname(exe), { recursive: true })
    fs.writeFileSync(exe, '')
    stopped = 0
    await files.remove()
    expect(stopped).toBe(1)
    expect(fs.existsSync(exe)).toBe(false)
  })
})
