// The Notes page: everything the person keeps as words in one list (the dictated notes, the calls
// and recordings of the library, the knowledge base folder's Markdown files), a word found in all of
// it, and beside the list the note picked. A transcript opens as the Transcripts page draws it
// (transcripts.ts); a file of the folder opens here, to be renamed, shown in its folder or moved to the trash.

import { formatDate, t } from '../i18n'
import type { KbRow } from '../kbnotes'
import type { AppView, HostCall } from '../protocol'
import { el, icon } from './dom'
import { api, installed, pickKb, problem, redrawPage, running, toast, type Row } from './speech'
import { meta, openTranscript, openedTranscript, snippet, transcriptsBody } from './transcripts'
import { btn, linkBtn, post } from './ui'

type Kind = 'note' | 'call' | 'kb'
type Item = { kind: Kind; title: string; created: string; about: string; snippet?: string; id?: string; file?: string }
type OpenFile = { path: string; title: string; created: string; text?: string; mark?: string; jump?: boolean; deleting?: boolean }

const ns = {
  rows: undefined as Row[] | undefined,
  files: undefined as KbRow[] | undefined,
  query: '',
  kind: 'all' as Kind | 'all',
  file: undefined as OpenFile | undefined,
  wasOpen: false,
  listTop: 0,
  logTop: 0,
}

/** The right column's scrolling part: the note open. */
const scroller = (...children: (HTMLElement | null)[]) =>
  el('div', { class: 'nlog', id: 'nlog', 'aria-live': 'polite', onscroll: (event: Event) => (ns.logTop = (event.target as HTMLElement).scrollTop) }, ...children)
/** Another note shows on the right: it starts from its top. */
const turnTo = () => (ns.logTop = 0)

const host = <T>(request: HostCall) => window.tutorHost.call(request) as Promise<T>
const DAY: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }
const KINDS: Record<Kind, string> = { note: t('notes.dictated'), call: t('notes.calls'), kb: t('notes.files') }

let findTimer = 0

async function load(): Promise<void> {
  const query = ns.query
  const [rows, kb] = await Promise.all([
    api<Row[]>('GET', `/transcripts?q=${encodeURIComponent(query)}`).catch(() => undefined),
    host<{ dir: string; files: KbRow[] }>({ call: 'kbList', query }).catch(() => undefined),
  ])
  if (query !== ns.query) return
  if (rows) ns.rows = rows
  ns.files = kb?.files ?? ns.files ?? []
  redrawPage()
}

/** The page opened: the list is read anew (a note dictated or a file added meanwhile is in it). */
export function enterNotes(): void {
  void load()
}

function items(): Item[] {
  const rows: Item[] = (ns.rows ?? []).map(r => ({ kind: r.source === 'note' ? 'note' : 'call', title: r.title, created: r.created, about: meta(r), snippet: r.snippet, id: r.id }))
  const files: Item[] = (ns.files ?? []).map(f => ({ kind: 'kb', title: f.title, created: f.created, about: `${formatDate(new Date(f.created), DAY)} · ${t('notes.file')}`, snippet: f.snippet, file: f.path }))
  return [...rows, ...files].sort((a, b) => new Date(b.created).getTime() - new Date(a.created).getTime())
}

// ---------------------------------------------------------------- the list

function openItem(item: Item): void {
  turnTo()
  if (item.file) return void openFile(item.file, item.title, item.created)
  ns.file = undefined
  openTranscript(item.id ?? '')
}

function listColumn(v: AppView): HTMLElement {
  const all = items()
  const field = el('input', {
    type: 'text',
    'data-live': 'notesFind',
    placeholder: t('notes.find'),
    'aria-label': t('notes.find'),
    value: ns.query,
    oninput: (event: Event) => {
      ns.query = (event.target as HTMLInputElement).value
      window.clearTimeout(findTimer)
      findTimer = window.setTimeout(() => void load(), 200)
    },
  })
  const count = (kind: Kind | 'all') => (kind === 'all' ? all.length : all.filter(i => i.kind === kind).length)
  const chips = (['all', 'note', 'call', 'kb'] as const).map(kind =>
    el(
      'button',
      { class: kind === ns.kind ? 'nchip on' : 'nchip', 'aria-pressed': String(kind === ns.kind), onclick: () => ((ns.kind = kind), (ns.listTop = 0), redrawPage()) },
      kind === 'all' ? t('notes.all') : KINDS[kind],
      el('span', { class: 'num' }, String(count(kind))),
    ),
  )
  const shown = ns.kind === 'all' ? all : all.filter(i => i.kind === ns.kind)
  const open = openedTranscript()?.id
  const line = (item: Item) => {
    const on = item.file ? item.file === ns.file?.path : !ns.file && !!item.id && item.id === open
    return el(
      'li',
      {},
      el(
        'button',
        { class: on ? 'ti on' : 'ti', 'aria-current': on ? 'true' : undefined, onclick: () => openItem(item) },
        el('span', { class: 'tm' }, el('b', {}, item.title), el('small', {}, item.about), item.snippet ? snippet(item.snippet) : null),
      ),
    )
  }
  const body: HTMLElement[] = []
  if (!ns.rows && !ns.files) body.push(el('p', { class: 'nnote' }, t('tr.opening')))
  else if (!shown.length) body.push(el('p', { class: 'nnote' }, t(ns.query ? 'tr.nothing' : 'notes.empty')))
  else if (ns.query) body.push(el('ul', { class: 'tl' }, ...shown.map(line)))
  else {
    // By when: today, the last seven days, everything before.
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
    const groups: [string, Item[]][] = [
      [t('notes.today'), shown.filter(i => new Date(i.created).getTime() >= today)],
      [t('notes.week'), shown.filter(i => new Date(i.created).getTime() < today && new Date(i.created).getTime() >= today - 6 * 86_400_000)],
      [t('notes.earlier'), shown.filter(i => new Date(i.created).getTime() < today - 6 * 86_400_000)],
    ]
    for (const [name, list] of groups) if (list.length) body.push(el('h3', { class: 'ngroup' }, name), el('ul', { class: 'tl' }, ...list.map(line)))
  }
  return el(
    'section',
    { class: 'ncol nside', 'aria-label': t('nav.notes') },
    el('div', { class: 'tools' }, el('label', { class: 'search' }, icon('search'), field)),
    el('div', { class: 'nchips' }, ...chips),
    ns.query && shown.length ? el('p', { class: 'nfound' }, t('notes.foundCount', { n: shown.length })) : null,
    el('div', { class: 'nlist', onscroll: (event: Event) => (ns.listTop = (event.target as HTMLElement).scrollTop) }, ...body),
    el('div', { class: 'nfoot' }, btn(t('notes.dictate'), () => post({ type: 'tray', command: 'note' })), ...(v.speech.health?.kbDir === '' ? [el('small', {}, t('tr.needKb')), linkBtn(t('tr.choose'), () => void pickKb().then(load))] : [])),
  )
}

// ---------------------------------------------------------------- a file of the folder

async function openFile(path: string, title: string, created: string, mark?: string): Promise<void> {
  if (openedTranscript()) openTranscript('')
  ns.file = { path, title, created, mark, jump: !!mark }
  redrawPage()
  try {
    const note = await host<{ title: string; created: string; text: string }>({ call: 'kbRead', path })
    if (ns.file?.path !== path) return
    ns.file = { ...ns.file, ...note }
  } catch (error) {
    if (ns.file?.path !== path) return
    ns.file = undefined
    toast(problem(error), undefined, true)
    void load()
  }
  redrawPage()
}

async function rename(file: OpenFile, name: string): Promise<void> {
  try {
    const path = await host<string>({ call: 'kbRename', path: file.path, name })
    if (ns.file?.path === file.path) ns.file = { ...ns.file, path, title: name }
  } catch (error) {
    toast(problem(error) === 'nameTaken' ? t('notes.nameTaken') : problem(error), undefined, true)
  }
  void load()
}

async function trash(file: OpenFile): Promise<void> {
  try {
    await host({ call: 'kbTrash', path: file.path })
    ns.file = undefined
    toast(t('notes.trashed'))
  } catch (error) {
    toast(problem(error), undefined, true)
  }
  void load()
}

/** Closes the open note. */
const backLine = () =>
  el(
    'p',
    { class: 'nback' },
    linkBtn(t('notes.back'), () => {
      turnTo()
      ns.file = undefined
      if (openedTranscript()) openTranscript('')
      else redrawPage()
    }),
  )

function filePane(file: OpenFile): HTMLElement[] {
  const title = el('h2', {
    class: 'ttitle',
    contenteditable: 'plaintext-only',
    spellcheck: 'false',
    title: t('tr.rename'),
    onkeydown: (event: Event) => {
      const e = event as KeyboardEvent
      if (e.key === 'Enter') (e.preventDefault(), (e.target as HTMLElement).blur())
      if (e.key === 'Escape') (e.preventDefault(), ((e.target as HTMLElement).textContent = file.title), (e.target as HTMLElement).blur())
    },
    onblur: (event: Event) => {
      const node = event.target as HTMLElement
      const name = node.textContent?.trim() ?? ''
      if (name && name !== file.title) void rename(file, name)
      else node.textContent = file.title
    },
  })
  title.textContent = file.title
  const actions = file.deleting
    ? el('div', { class: 'confirm' }, el('small', {}, t('notes.trashAsk')), btn(t('notes.trash'), () => void trash(file), 'danger'), linkBtn(t('common.cancel'), () => ((file.deleting = false), redrawPage())))
    : el(
        'div',
        { class: 'confirm' },
        linkBtn(t('notes.open'), () => post({ type: 'openPath', path: file.path })),
        linkBtn(t('notes.show'), () => post({ type: 'showInFolder', path: file.path })),
        linkBtn(t('notes.copy'), () => void host({ call: 'copy', text: file.text ?? '' }).then(() => toast(t('tr.copied')))),
        linkBtn(t('notes.trash'), () => ((file.deleting = true), redrawPage())),
      )
  const text =
    file.text === undefined
      ? el('p', { class: 'nnote' }, t('tr.opening'))
      : el(
          'div',
          { class: 'ntext' },
          ...file.text.split(/\n\s*\n/).map(paragraph => el('p', { class: file.mark && paragraph.trim().startsWith(file.mark.slice(0, 200)) ? 'cited' : undefined }, paragraph.trim())),
        )
  if (file.jump && file.text !== undefined) {
    file.jump = false
    window.setTimeout(() => document.querySelector('.ntext .cited')?.scrollIntoView({ block: 'center' }), 0)
  }
  return [
    backLine(),
    el('div', { class: 'thead' }, title, el('small', { class: 'tmeta' }, `${formatDate(new Date(file.created), DAY)} · ${t('notes.file')}`)),
    actions,
    scroller(text),
  ]
}

// ---------------------------------------------------------------- the page

export function notesBody(v: AppView): HTMLElement[] {
  // Without the engine there is no library and no folder to read: the Transcripts page's own words say what to do.
  if (!installed(v) || !running(v)) return transcriptsBody(v)
  const opened = openedTranscript()
  // A transcript closed (renamed or deleted, maybe, while it was open): the list is read again.
  if (ns.wasOpen && !opened) void load()
  ns.wasOpen = !!opened
  const right = ns.file ? filePane(ns.file) : opened ? [backLine(), scroller(...transcriptsBody(v))] : [el('p', { class: 'nnote' }, t('notes.pick'))]
  // The columns are drawn anew each time: each keeps the place it was scrolled to.
  window.setTimeout(() => {
    const list = document.querySelector('.nlist')
    if (list) list.scrollTop = ns.listTop
    const log = document.getElementById('nlog')
    if (log) log.scrollTop = ns.logTop
  }, 0)
  return [el('div', { class: 'notes' }, listColumn(v), el('section', { class: 'ncol nmain' }, ...right))]
}
