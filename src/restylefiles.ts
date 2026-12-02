// The files of Rewrite in style: llama.cpp's server (the Vulkan build for
// Windows, the Apple silicon build for a Mac, which runs on Metal) and one
// model, Gemma 4 E2B. Both are pinned with size and SHA-256 in
// restyle-manifest.json, downloaded only when the person presses Download on
// the page (`prepare`), deleted only from Storage (`remove`). The engine is
// unpacked once into <root>\engine\<sha256 head>, the model is
// <root>\models\<sha256 head>-<file>.

import * as fs from 'node:fs'
import * as path from 'node:path'

import { fetchPinned, openStream, unzip, type Pinned } from './download'
import type { LlamaServer, LlamaTarget } from './llama'
import manifest from './restyle-manifest.json'

type Build = { strip?: number; files: Pinned[] }
type Manifest = { engine: Build & { mac?: Build }; model: Pinned & { name: string; file: string } }

const M = manifest as Manifest
const MAC = process.platform === 'darwin'
const SERVER = process.platform === 'win32' ? 'llama-server.exe' : 'llama-server'
/** The build here: on a Mac the Apple silicon one. */
const BUILD: Build = (MAC && M.engine.mac) || M.engine

export type RestyleState = { status: 'absent' | 'downloading' | 'ready' | 'failed'; progress: number; size: number; message?: string }

export type RestyleFiles = {
  state(): RestyleState
  /** Downloads what is still missing (the engine, then the model); resolves once it can run. `onProgress` is called as bytes come. */
  prepare(onProgress: () => void): Promise<void>
  /** Deletes both; the server is stopped first, as Windows keeps a file in use. */
  remove(): Promise<void>
  /** What the server runs; throws while the files are not here. */
  target(cpu: boolean): LlamaTarget
  /** The model's size in MB: what the card must have free (llama.ts onCard). */
  modelMb: number
  /** The engine's folder. */
  dir: string
}

const sum = (files: Pinned[]) => files.reduce((n, f) => n + f.size, 0)
const mb = (bytes: number) => Math.round(bytes / 1e6)

export function createRestyleFiles(root: string, server: LlamaServer): RestyleFiles {
  const dir = path.join(root, 'engine', (BUILD.files[0]?.sha256 ?? '').slice(0, 12))
  const exe = path.join(dir, SERVER)
  const model = path.join(root, 'models', `${M.model.sha256.slice(0, 12)}-${M.model.file}`)
  const engineBytes = sum(BUILD.files)
  const total = engineBytes + M.model.size

  const hasEngine = () => fs.existsSync(exe)
  const hasModel = () => {
    try {
      return fs.statSync(model).size === M.model.size
    } catch {
      return false
    }
  }

  let running: Promise<void> | undefined
  let got = 0
  let failure: string | undefined

  function state(): RestyleState {
    if (running) return { status: 'downloading', progress: Math.min(1, got / total), size: mb(total) }
    if (hasEngine() && hasModel()) return { status: 'ready', progress: 1, size: mb(M.model.size) }
    const left = (hasEngine() ? 0 : engineBytes) + (hasModel() ? 0 : M.model.size)
    return { status: failure ? 'failed' : 'absent', progress: 0, size: mb(left), ...(failure ? { message: failure } : {}) }
  }

  async function fetchEngine(open: typeof openStream, tick: (bytes: number) => void): Promise<void> {
    const base = path.dirname(dir)
    const unpacking = `${dir}.part`
    fs.mkdirSync(base, { recursive: true })
    fs.rmSync(unpacking, { recursive: true, force: true })
    let done = 0
    for (const [i, file] of BUILD.files.entries()) {
      const zip = path.join(base, `${path.basename(dir)}.${i}.zip`)
      await fetchPinned(file, zip, 'The engine', n => tick(done + n), open)
      done += file.size
      await unzip(zip, unpacking, BUILD.strip)
      fs.rmSync(zip, { force: true })
    }
    if (!fs.existsSync(path.join(unpacking, SERVER))) throw new Error('The engine came without its server')
    if (MAC) fs.chmodSync(path.join(unpacking, SERVER), 0o755)
    fs.renameSync(unpacking, dir)
    // An older build goes.
    for (const name of fs.readdirSync(base)) if (name !== path.basename(dir)) fs.rmSync(path.join(base, name), { recursive: true, force: true })
  }

  function prepare(onProgress: () => void): Promise<void> {
    if (running) return running
    if (state().status === 'ready') return Promise.resolve()
    failure = undefined
    got = hasEngine() ? engineBytes : 0
    let shown = 0
    const tick = (bytes: number) => {
      got = bytes
      // Every whole percent, not every chunk.
      if (got - shown < total / 100) return
      shown = got
      onProgress()
    }
    running = (async () => {
      if (!hasEngine()) await fetchEngine(openStream, tick)
      if (hasModel()) return
      fs.mkdirSync(path.dirname(model), { recursive: true })
      await fetchPinned(M.model, model, M.model.name, n => tick(engineBytes + n), openStream)
    })()
      .catch(error => {
        failure = error instanceof Error ? error.message : String(error)
        throw error
      })
      .finally(() => {
        running = undefined
      })
    onProgress()
    return running
  }

  return {
    state,
    prepare,
    target(cpu) {
      if (!hasEngine() || !hasModel()) throw new Error(`${M.model.name} is not downloaded yet`)
      return { exe, model, cpu }
    },
    async remove() {
      if (running) return
      await server.stop()
      // Tried again for a moment while Windows still holds a file (a process just ended).
      for (const target of [path.dirname(dir), path.dirname(model)]) fs.rmSync(target, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
      failure = undefined
    },
    modelMb: mb(M.model.size),
    dir,
  }
}
