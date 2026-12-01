// Translating a text as it is: its language guessed, each sentence beside its
// translation; a quick draft first where a slower translator follows.

import { langCode, scriptFor, scriptOf, type Script } from './languages'
import { lineUnits, unwrapLines } from './sentences'

/**
 * Translates sentences from one language code into another; a missing answer
 * leaves its sentence as it is. `progress`, when given, hears of a sentence
 * as soon as it is translated (a translator that does them all at once may
 * never call it); `draft`: a quick translation, an accurate one still coming.
 */
export type Translate = (sentences: string[], from: string, to: string, progress?: Progress) => Promise<(string | undefined)[]>
export type Progress = (index: number, text: string | undefined, draft: boolean) => void

/**
 * A translator that only goes to and from English (Firefox's) made to go
 * between any two languages: through English when neither side is.
 */
export function throughEnglish(translate: Translate): Translate {
  return async (sentences, from, to) => {
    if (from === to) return sentences
    if (from === 'en' || to === 'en') return translate(sentences, from, to)
    const english = (await translate(sentences, from, 'en')).map((s, i) => s?.trim() || sentences[i] || '')
    return translate(english, 'en', to)
  }
}

/**
 * The accurate translator with a quick draft before it: both start at once;
 * each sentence the draft has is heard of as a draft until its accurate
 * translation replaces it. Without `progress` nobody sees a draft, so only
 * the accurate one runs. Resolves with the accurate translation; a draft that
 * fails or comes late changes nothing. When the accurate one gives up
 * (`gaveUp` says so of its error: the model too slow just now), the draft
 * stands for every sentence it did not do (made then, without `progress`).
 */
export function drafted(accurate: Translate, draft: Translate, gaveUp: (error: unknown) => boolean = () => false): Translate {
  return async (sentences, from, to, progress) => {
    if (!progress) {
      try {
        return await accurate(sentences, from, to)
      } catch (error) {
        if (gaveUp(error)) return draft(sentences, from, to)
        throw error
      }
    }
    const final = new Map<number, string | undefined>()
    let over = false
    const drafting = draft(sentences, from, to)
    drafting.then(
      out => {
        if (!over) out.forEach((text, i) => text?.trim() && !final.has(i) && progress(i, text, true))
      },
      () => undefined,
    )
    try {
      return await accurate(sentences, from, to, (i, text, isDraft) => {
        if (isDraft || over) return
        final.set(i, text)
        progress(i, text, false)
      })
    } catch (error) {
      if (!gaveUp(error)) throw error
      over = true
      const out = await drafting
      return out.map((text, i) => (final.has(i) ? final.get(i) : text))
    } finally {
      over = true
    }
  }
}

// ---------------------------------------------------------------- a text as it is

/** The language a script is written in, where one is. */
const SCRIPT_LANGUAGE: Partial<Record<Script, string>> = { Greek: 'el', Hebrew: 'he', Devanagari: 'hi', Han: 'zh', Japanese: 'ja', Hangul: 'ko', Thai: 'th', Georgian: 'ka', Armenian: 'hy' }

/** Letters only one language of its script has, in the order they are looked for (Kazakh has і and ы too). */
const OWN_LETTERS: readonly [RegExp, string][] = [
  [/[қғүұһәө]/iu, 'kk'],
  [/[їєґі]/iu, 'uk'],
  [/[ђћџљњј]/iu, 'sr'],
  [/[ыэё]/iu, 'ru'],
  [/[پچژگ]/u, 'fa'],
]

/**
 * What tells languages of one script apart: the most common words of each
 * (media/lang-words.json), and all English words (media/layout/en.txt) for a
 * text too short to hold common ones.
 */
export type LanguageWords = { common: Readonly<Record<string, ReadonlySet<string>>>; english: ReadonlySet<string> }

/**
 * The language a text seems to be in, by code: a script only one language
 * is written in; letters only one language has; else the language most of
 * whose common words the text holds (the person's own, then English, win a
 * tie). A short text without them is English when it has an English word,
 * or in the person's language when it is written in its script. `pool`: the
 * languages the person uses (settings.ts myLanguages); when some of them are
 * written in the text's script, the guess stays among those, so a Russian
 * speaker's short Cyrillic line is not taken for Bulgarian. Letters only one
 * language has still win over it. A guess: the card lets it be changed.
 */
export function languageOf(text: string, native: string, words: LanguageWords, pool: readonly string[] = []): string {
  const own = langCode(native)
  const script = scriptOf(text)
  if (!script) return 'en'
  const only = SCRIPT_LANGUAGE[script]
  if (only) return only
  for (const [letters, code] of OWN_LETTERS) if (scriptFor(code) === script && letters.test(text)) return code
  const mine = pool.filter(code => scriptFor(code) === script)
  const among = (code: string) => mine.length === 0 || mine.includes(code)
  const tokens = text.toLowerCase().replace(/[’ʼ]/g, "'").match(/\p{L}+(?:'\p{L}+)*/gu) ?? []
  let best: { code: string; score: number } | undefined
  for (const [code, common] of Object.entries(words.common)) {
    if (scriptFor(code) !== script || !among(code)) continue
    const score = tokens.filter(t => common.has(t)).length
    const wins = !best || score > best.score || (score === best.score && (code === own || (code === 'en' && best.code !== own)))
    if (score > 0 && wins) best = { code, score }
  }
  if (best) return best.code
  if (script === 'Latin' && among('en') && tokens.some(t => words.english.has(t))) return 'en'
  if (scriptFor(native) === script) return own
  if (mine[0]) return mine[0]
  return script === 'Cyrillic' ? 'ru' : script === 'Arabic' ? 'ar' : 'en'
}

/** The language a text is translated into: English from the person's own, the person's own from any other. */
export function targetFor(from: string, native: string): string {
  const own = langCode(native)
  return from === own ? 'en' : own
}

/** One line of a text translated as it is: its list marker, then each sentence and its translation (`draft`: a quick one, the accurate still coming); no pairs is an empty line. */
export type TextLine = { prefix: string; pairs: { src: string; out: string; draft?: boolean }[] }

type Out = { out: string; draft?: boolean }

/**
 * A text translated from one language into another, by codes, sentence by
 * sentence: through English when neither is English, as Firefox's translator
 * only goes to and from it (`direct`: one that goes between any two). Lines,
 * list markers and empty lines are kept. `onLines` (a direct translator's):
 * the lines as they stand each time a sentence comes in, drafts marked; a
 * sentence not in yet is its source.
 */
export async function translatePairs(
  text: string,
  from: string,
  to: string,
  translate: Translate,
  direct = false,
  onLines?: (lines: TextLine[]) => void,
): Promise<TextLine[]> {
  const lines = unwrapLines(text.replace(/\r\n?/g, '\n').split('\n')).map(lineUnits)
  const all = lines.flatMap(l => l.sentences)
  const shape = (out: (i: number, src: string) => Out): TextLine[] => {
    let i = 0
    return lines.map(line => ({ prefix: line.prefix, pairs: line.sentences.map(src => ({ src, ...out(i++, src) })) }))
  }
  let done: (string | undefined)[] = all
  if (from !== to && all.length > 0 && direct) {
    const now: (Out | undefined)[] = []
    const progress: Progress | undefined = onLines
      ? (i, text, draft) => {
          const src = all[i]
          if (src === undefined) return
          now[i] = { out: text?.trim() || src, ...(draft ? { draft } : {}) }
          onLines(shape((j, s) => now[j] ?? { out: s, draft: true }))
        }
      : undefined
    done = await translate(all, from, to, progress)
  } else if (from !== to && all.length > 0) {
    const english = from === 'en' ? all : (await translate(all, from, 'en')).map((s, i) => s?.trim() || all[i])
    done = to === 'en' ? english : await translate(english as string[], 'en', to)
  }
  return shape((i, src) => ({ out: done[i]?.trim() || src }))
}

/** A translated text as plain text: every line its marker and its sentences' translations. */
/**
 * A text too long to translate at once, cut where a line ends (else a sentence, else a word) at or before
 * `max` characters: `head` is translated, `rest` is left as it is and goes back after the translation, so a
 * Paste over the whole selection loses nothing. `head + rest` is the text.
 */
export function cutLong(text: string, max: number): { head: string; rest: string } {
  if (text.length <= max) return { head: text, rest: '' }
  const part = text.slice(0, max)
  // In the second half of what fits: a line break near the start would leave almost nothing translated.
  const late = (at: number) => (at >= max / 2 ? at : 0)
  const at = late(part.lastIndexOf('\n')) || late(part.lastIndexOf('. ') + 1) || late(part.lastIndexOf(' ')) || max
  return { head: text.slice(0, at), rest: text.slice(at) }
}

export function plainText(lines: readonly TextLine[]): string {
  return lines.map(line => line.prefix + line.pairs.map(p => p.out).join(' ')).join('\n')
}

export async function translatePlain(text: string, from: string, to: string, translate: Translate, direct = false): Promise<string> {
  return plainText(await translatePairs(text, from, to, translate, direct))
}
