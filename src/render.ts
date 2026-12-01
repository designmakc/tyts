import type { TextLine } from './translate'

export function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/**
 * The translator's lower half as plain paragraphs (a picked text is not
 * markdown): every line is a paragraph (lines broken mid-sentence were joined
 * back by `unwrapLines`), list markers stay, everything is escaped. Every
 * sentence's translation is a `span.t` carrying its number across the text,
 * so a sentence and its other side find each other.
 */
export function textOutHtml(lines: readonly TextLine[]): string {
  let i = 0
  return lines
    .filter(line => line.pairs.length > 0)
    .map(line => `<p>${escapeHtml(line.prefix)}${line.pairs.map(p => `<span class="t" data-i="${i++}" dir="auto">${escapeHtml(p.out)}</span>`).join(' ')}</p>`)
    .join('')
}
