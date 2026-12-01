// What the features Tyts no longer has left on the disk (2026-12-01: reading
// aloud, the local language model, English practice, the clipboard history):
// their downloads and their lists. Removed once, at the first start of a
// version without them. The owner's decision, and the one exception to
// "removal is the person's": nothing in Tyts can show or use these any more.
// Only the names below, each straight inside one of Tyts's two folders; never
// the settings, the learning, the vocabulary, dictation's log, a transcript,
// a call's sound or screenshots, a backup, or a note of the person's.

import * as fs from 'node:fs'
import * as path from 'node:path'

import { folderSize } from './storage'

/** In %LOCALAPPDATA%\Tyts: the voices, the language model with its server, the downloaded word dictionaries. The translator's models (`models`) and the speech engine (`speech`) stay. */
export const LOCAL_LEFTOVERS: readonly string[] = ['voice', 'translate', 'dict']
/** In %APPDATA%\Tyts: the word notebook, the mistakes, the talks with the duck, the clipboard history, the language model's log. */
export const USER_LEFTOVERS: readonly string[] = ['words.json', 'mistakes.json', 'talks.json', 'clips.json', 'translate.log', 'translate.old.log']

/** `name` as a path straight inside `root`; undefined for anything that would be elsewhere (a path, `..`, the folder itself). */
export function inside(root: string, name: string): string | undefined {
  if (!root || !name || name === '.' || name === '..' || /[\\/]/.test(name) || path.isAbsolute(name)) return undefined
  const full = path.resolve(root, name)
  return path.dirname(full) === path.resolve(root) ? full : undefined
}

/** Every leftover's path, inside the folder it belongs to. */
export function leftoverPaths(userDir: string, localDir: string): string[] {
  return [...LOCAL_LEFTOVERS.map(name => inside(localDir, name)), ...USER_LEFTOVERS.map(name => inside(userDir, name))].filter((p): p is string => !!p)
}

/** Removes the leftovers that are there; how many there were and their size. Never throws: one that will not go is left and counted as `failed`. */
export async function removeLeftovers(userDir: string, localDir: string): Promise<{ removed: number; failed: number; bytes: number }> {
  const out = { removed: 0, failed: 0, bytes: 0 }
  for (const target of leftoverPaths(userDir, localDir)) {
    try {
      if (!fs.existsSync(target)) continue
      const { bytes } = await folderSize(target)
      await fs.promises.rm(target, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
      out.removed += 1
      out.bytes += bytes
    } catch {
      out.failed += 1
    }
  }
  return out
}
