// llama.cpp's server (llama-server of the build restyle.ts downloads) as a
// process of Tyts's own, for rewriting a selection in a style: one model, on a
// free port of 127.0.0.1, started by the first request (or a key that will
// make one, `warm`), stopped after three idle minutes and with Tyts. The model
// goes whole on the graphics card or whole on the processor, never split
// (`onCard` decides, the caller passes `cpu`). A card that refuses to load it
// (an old driver, a broken Vulkan) leaves it on the processor (`--device none`)
// until Tyts starts again.

import { spawn as nodeSpawn, type ChildProcess } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import * as fs from 'node:fs'
import * as net from 'node:net'
import * as path from 'node:path'

import { rotate } from './log'

const IDLE_MS = 3 * 60_000
/** The model from a slow disk takes a while to load. */
const READY_MS = 3 * 60_000
const POLL_MS = 250
const STOP_MS = 5000

export type LlamaOptions = {
  log: string
  idleMs?: number
  readyMs?: number
  spawn?: (exe: string, args: string[], env: NodeJS.ProcessEnv) => ChildProcess
  freePort?: () => Promise<number>
  fetch?: typeof fetch
}

/** What to run: a build's llama-server and a model; `cpu`, on the processor (otherwise whole on the card). */
export type LlamaTarget = { exe: string; model: string; cpu: boolean }

type Running = LlamaTarget & {
  key: string
  child?: ChildProcess
  ready: Promise<string>
  isReady: boolean
  stopped: boolean
}

/** A port nobody listens on now. */
export function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const server = net.createServer()
    server.once('error', reject)
    server.listen(0, '127.0.0.1', () => {
      const address = server.address()
      server.close(() => (typeof address === 'object' && address ? resolve(address.port) : reject(new Error('no free port'))))
    })
  })
}

/**
 * Whether the model goes on the graphics card: a Mac's Metal always; on Windows only when the card's free
 * memory (nvidia-smi, MB) holds the model and 512 MB more, and not when it is unknown.
 */
export function onCard(platform: NodeJS.Platform, freeMb: number | undefined, modelMb: number): boolean {
  return platform === 'darwin' || (freeMb !== undefined && freeMb >= modelMb + 512)
}

/**
 * The server's arguments: the model, 8192 tokens for one rewrite at a time, no web page, no /slots; all its layers
 * on the card or none (`--device none`), never `--fit`, which would split it.
 * `--cache-ram 0`: no copy of each finished request kept in the computer's memory (up to 8 GB by default), as none is reused.
 */
export function serverArgs(target: LlamaTarget, port: number): string[] {
  const where = target.cpu ? ['--device', 'none'] : ['-ngl', 'all']
  return ['-m', target.model, '--host', '127.0.0.1', '--port', String(port), '-c', '8192', '-np', '1', '--cache-ram', '0', '--no-webui', '--no-slots', ...where]
}

/**
 * The server's environment: Tyts's own, without the person's LLAMA_* settings (LLAMA_ARG_TOOLS would give
 * the model a shell), with Tyts's key: llama.cpp answers anyone on 127.0.0.1 (any program, a web page)
 * unless asked for a key, which it takes from LLAMA_API_KEY (never in the arguments, which other programs can read).
 */
export function serverEnv(from: NodeJS.ProcessEnv, apiKey: string): NodeJS.ProcessEnv {
  const env = Object.fromEntries(Object.entries(from).filter(([name]) => !/^LLAMA_/i.test(name)))
  return { ...env, LLAMA_API_KEY: apiKey }
}

const keyOf = (t: LlamaTarget) => `${t.exe}|${t.model}`

export class LlamaServer {
  private running: Running | undefined
  private busy = 0
  /** Jobs answering on the server that runs now: a request for another model waits for them, never stopping it mid-answer. */
  private holders = 0
  private freed: (() => void)[] = []
  /** Requests take the server one at a time, in the order they came, so two never switch the model under each other. */
  private gate: Promise<unknown> = Promise.resolve()
  private idle: NodeJS.Timeout | undefined
  /** When the last request ended, or the server was warmed. */
  private usedAt = 0
  /** Models the card could not take: on the processor until Tyts starts again. */
  private readonly cpuOnly = new Set<string>()

  /** The key every request to the server carries (Authorization: Bearer), new each time Tyts starts. */
  readonly apiKey = randomBytes(32).toString('hex')

  constructor(private readonly o: LlamaOptions) {}

  /** How long a running server has had nothing to do (ms); undefined while it serves, or when none runs. */
  get restingFor(): number | undefined {
    return this.running && this.busy === 0 ? Date.now() - this.usedAt : undefined
  }

  /** The model loaded and answering now, if any (not while it starts). */
  get loaded(): string | undefined {
    return this.running?.isReady ? this.running.model : undefined
  }

  /** The model being served now, and by which build, if any. */
  get model(): string | undefined {
    return this.running?.model
  }

  get exe(): string | undefined {
    return this.running?.exe
  }

  /** Whether the server running now was started on the processor (the card could not take the model). */
  get onProcessor(): boolean {
    return !!this.running?.cpu
  }

  /** Runs `job` against the server of `target` (its base URL; `loaded`: whether it waited for the model to load), started first when another one or none runs. */
  async run<T>(target: LlamaTarget, job: (base: string, loaded: boolean) => Promise<T>): Promise<T> {
    this.busy++
    clearTimeout(this.idle)
    try {
      const { base, loaded } = await this.hold(target)
      try {
        return await job(base, loaded)
      } finally {
        this.holders--
        if (this.holders === 0) for (const free of this.freed.splice(0)) free()
      }
    } finally {
      this.busy--
      this.touch()
    }
  }

  /** The server of `target`, held for one job: another model's server finishes what it is answering first. */
  private hold(target: LlamaTarget): Promise<{ base: string; loaded: boolean }> {
    const key = keyOf(target)
    const warm = () => this.running !== undefined && this.running.key === key && this.running.isReady
    // Loaded already when asked, and still when its turn came: only then did the job not wait for the model.
    const before = warm()
    const mine = this.gate.then(async () => {
      while (this.running && this.running.key !== key && this.holders > 0) await new Promise<void>(resolve => this.freed.push(resolve))
      const still = before && warm()
      this.holders++
      try {
        return { base: await this.ready(target), loaded: !still }
      } catch (error) {
        this.holders--
        if (this.holders === 0) for (const free of this.freed.splice(0)) free()
        throw error
      }
    })
    this.gate = mine.catch(() => undefined)
    return mine
  }

  /**
   * Starts the server of `target` ahead of a request (a key pressed, an empty
   * card opened), so the model loads while the text is copied, snipped or
   * typed; no request is made, and it stops when idle as after one. A server
   * busy with another model is left alone.
   */
  warm(target: LlamaTarget): void {
    if (this.running?.key === keyOf(target)) return this.touch()
    if (this.busy > 0) return
    this.usedAt = Date.now()
    this.ready(target).then(
      () => this.touch(),
      () => undefined,
    )
  }

  /** Stops the server; resolves once its process is gone (Windows keeps the model's file in use until then), or after a few seconds regardless. */
  stop(): Promise<void> {
    const r = this.running
    this.running = undefined
    clearTimeout(this.idle)
    if (!r) return Promise.resolve()
    r.stopped = true
    const child = r.child
    if (!child || child.exitCode !== null || child.signalCode !== null) return Promise.resolve()
    const gone = new Promise<void>(resolve => {
      child.once('exit', () => resolve())
      setTimeout(resolve, STOP_MS)
    })
    child.kill()
    return gone
  }

  dispose(): void {
    void this.stop()
  }

  private async ready(target: LlamaTarget): Promise<string> {
    const key = keyOf(target)
    // The model before is gone first: its memory on the card is free for the next.
    if (this.running && this.running.key !== key) await this.stop()
    const r = (this.running ??= this.launch(target, target.cpu || this.cpuOnly.has(key)))
    try {
      return await r.ready
    } catch (error) {
      if (r.cpu || r.stopped) throw error
      // The card could not take it: once more on the processor.
      this.cpuOnly.add(key)
      // Another model's server took its place meanwhile (a request came while this one was only warming): that one stays.
      if (this.running && this.running !== r) throw error
      this.running = undefined
      return this.ready(target)
    }
  }

  private touch(): void {
    clearTimeout(this.idle)
    if (this.busy > 0 || !this.running) return
    this.usedAt = Date.now()
    this.idle = setTimeout(() => {
      if (this.busy === 0) void this.stop()
    }, this.o.idleMs ?? IDLE_MS)
  }

  private launch(target: LlamaTarget, cpu: boolean): Running {
    // `cpu` here is the effective choice (the caller's `target.cpu` or the cpuOnly fallback), overriding the target's.
    const r: Running = { ...target, cpu, key: keyOf(target), stopped: false, isReady: false, ready: Promise.resolve('') }
    r.ready = (async () => {
      const port = await (this.o.freePort ?? freePort)()
      if (r.stopped) throw new Error('llama.cpp was stopped')
      fs.mkdirSync(path.dirname(this.o.log), { recursive: true })
      // Past 2 MB a start begins it afresh, the last one kept as llama.old.log.
      rotate(this.o.log, 2_000_000)
      const log = fs.createWriteStream(this.o.log, { flags: 'a' })
      // A log that cannot be written is no reason to stop.
      log.on('error', () => undefined)
      log.write(`\n--- ${new Date().toISOString()} start ${path.basename(target.model)} with ${path.basename(path.dirname(target.exe))}${cpu ? ' on the processor' : ''}\n`)
      const spawn = this.o.spawn ?? ((file: string, args: string[], env: NodeJS.ProcessEnv) => nodeSpawn(file, args, { cwd: path.dirname(file), env, windowsHide: true }))
      const child = spawn(target.exe, serverArgs({ ...target, cpu }, port), serverEnv(process.env, this.apiKey))
      r.child = child
      // Its last words, for the error when it stops before it is ready.
      const tail: string[] = []
      const keep = (data: Buffer | string) => {
        log.write(data)
        tail.push(...String(data).split(/\r?\n/).filter(Boolean))
        tail.splice(0, Math.max(0, tail.length - 6))
      }
      child.stdout?.on('data', keep)
      child.stderr?.on('data', keep)
      let exit: string | undefined
      child.on('error', error => {
        exit ??= error.message
        log.write(`--- ${error.message}\n`)
      })
      child.on('exit', code => {
        exit ??= `exit ${code}`
        log.end(`--- exit ${code}\n`)
        if (this.running === r) this.running = undefined
      })
      if (r.stopped) child.kill()
      const base = `http://127.0.0.1:${port}`
      const get = this.o.fetch ?? fetch
      const deadline = Date.now() + (this.o.readyMs ?? READY_MS)
      for (;;) {
        if (r.stopped) throw new Error('llama.cpp was stopped')
        if (exit !== undefined) throw new Error(`llama.cpp stopped (${exit}): ${tail.join(' / ')}`)
        if (Date.now() > deadline) {
          child.kill()
          throw new Error('llama.cpp did not start in time')
        }
        try {
          const response = await get(`${base}/health`, { signal: AbortSignal.timeout(1000) })
          if (response.ok) {
            r.isReady = true
            return base
          }
        } catch {
          // still loading, or not listening yet
        }
        await new Promise(resolve => setTimeout(resolve, POLL_MS))
      }
    })()
    // Nobody may wait for it (stopped meanwhile): never an unhandled rejection.
    r.ready.catch(() => undefined)
    return r
  }
}
