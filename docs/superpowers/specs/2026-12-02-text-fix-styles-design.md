# Fix a selection in a chosen style: design

Date: 2026-12-02. Status: approach, behaviour and names agreed with the owner; awaiting approval of this document.

## Intent

The owner writes a message in any program (a messenger, mail, a form), selects it and presses **Fix**. Tyts rewrites it in the style chosen in its settings and puts the result in place of the selection. Tyts ships a few standard styles, and the person can make their own by describing in plain words how to write.

Why: the owner wants it back, but lighter. On 2026-12-01 the owner removed every language-model feature, "Rewrite a selection" among them, because the model (Gemma 4 E4B / 12B) was the heaviest part of Tyts: 5–7 GB on disk and 3–7 GB of graphics memory. On 2026-12-02 the owner asked for "a lighter version of this function". The messages are written in **Russian and Ukrainian**.

## Decision that changes a standing rule

This is a fifth job, and it brings back a language model. The owner said yes in the conversation of 2026-12-02 (approach 2 below). The builder updates:
- `CLAUDE.md`: "Four jobs, no more … No language model" becomes five jobs, with one small local language model for Fix only. The first paragraph and the Map get a line for it.
- `docs/history.md`: a section "2026-12-02: Fix a selection in a style (a small model)", with the reason and measurements.
- `docs/backlog.md`: the line of 2026-12-01 "без LLM вовсе" gets a note, and the resource contract gets the Fix line.

Everything else removed on 2026-12-01 stays removed: Accurate translation, summaries, Check my English, Explain, dictation's text editing.

## Goals

- Select, press Fix (the bar by a selection, the menu on one key, or a key of the person's own), and the selection is replaced in the default style. The badge says "Fixed · Ctrl+Z to undo".
- Standard styles (my proposal, the owner accepted it):
  - **Neat**: typos, commas, capitals and full stops only. The wording stays the person's. This is the default.
  - **Business**
  - **Friendly**
  - **Shorter**
- Custom styles: a name and an instruction in plain words (for example "write briefly, use the polite «вы», no emoji"). Add, edit and delete them; any of them can be the default.
- The menu on one key has a Fix… submenu listing all styles for a one-off fix in another style. The default style is set on the page.
- Good quality in Russian and Ukrainian. The language of the text never changes.

## Non-goals

- Translating while fixing, explaining, answering, summarising: Fix only rewrites.
- A preview card before the replacement. The owner chose to replace at once (2026-12-02). When there is no window to paste into, the result goes to the card, as the old Rewrite did.
- Fixing as one types, or fixing dictated phrases automatically.
- English as a target. A text in any language is fixed in its own language, but quality is only checked for ru/uk.
- A second model size ("fast" or "quality"). The owner chose one model.

## Anti-goals (failure even if it works)

- Tyts gets heavy again: something loaded at start, a model kept in memory while idle, the graphics card taken in part, a download nobody asked for.
- The person's text is lost or mangled: an empty or odd answer is pasted, a question in the text gets answered instead of rewritten, the language switches, facts or names change.
- The clipboard is left changed.
- The text, or a custom style's instruction, ends up in a log or a report.

## Constraints (the rules of CLAUDE.md, applied here)

- **Resources.** One model of about 2.5–3 GB (quantised), owner's approach 2. Nothing starts before the first Fix. The server stops after **3 idle minutes**. The model goes on the graphics card **whole or not at all**: free memory must be at least the model's size plus a margin, the same rule as the speech engine (`engine/jobs.py CARD_HEADROOM_MB`, 512 MB). Otherwise it runs on the processor. The old `llama.ts` let llama.cpp put part of the layers on the card (`--fit`); that must not come back. Add the Fix line to the resource contract in `docs/backlog.md`.
- **Downloads.** Only when the person presses Download on the Fix page. Pinned with size and SHA-256 (`download.ts fetchPinned`). Stored in `%LOCALAPPDATA%\Tyts\restyle\` (engine and model), shown on the Storage page, removed only by the person. Not under `translate\`, which `leftovers.ts` removes.
- **Clipboard.** Copy the selection and paste the result through `ClipboardGuard`, exactly like Replace with translation.
- **Privacy.** tyts.log gets the style kind (`neat`/`business`/…/`custom`), seconds, characters and the reason for a refusal, never the text and never a custom style's name or instruction. `report.ts` gets the number of custom styles only. Backups carry the styles, because they are the person's settings.
- **Security.** The llama.cpp server listens on 127.0.0.1 with a random key passed through `LLAMA_API_KEY` in its environment, with the person's `LLAMA_*` variables removed (as `serverEnv` did). It is run by full path.
- **Three interface languages.** Every phrase goes in en/uk/ru. The standard style names are translated, while their instructions to the model are fixed English text in code. A custom instruction is sent as the person wrote it.
- **Keys.** None by default; the key is set on the Fix page (`hotkey.ts` notation).
- **Never lose the text.** If the model refuses, is slow or is not downloaded, the selection stays as it was and the badge says why. Limit: about 4000 characters (`REWRITE_MOST_CHARS`); a longer selection is left untouched, with the reason given.

## Approaches considered

1. **A tiny model (~1 GB, processor only).** As light as translation, but it writes poorly in Russian and especially Ukrainian; fine for typos, weak for tone. Rejected: it would disappoint in the owner's languages.
2. **One mid-size model (~2.5–3 GB, card if it fits whole, else the processor).** Normal quality in ru/uk, 5–20 s on a weak processor, about half of the old Gemma 4 E4B. **Chosen by the owner.**
3. **Both, the person picks.** Doubles the download, test and support work for a choice the owner does not need. Rejected.

Not considered: a cloud API (the "nothing is sent anywhere" rule), rules without a model (they cannot change tone or follow a custom style).

## How it is built (decided)

Restore and trim the code removed in commit `8c736e5` instead of writing it anew. Take the files from `8c736e5^`:
- `src/llama.ts` (+ test): one server process, a free port, start on first request, stop after 3 idle minutes. Change: whole-or-nothing on the card, never part of it.
- `src/llmfiles.ts` + `src/llm-manifest.json` (+ test): pinned downloads, the state (`absent/downloading/ready/failed`), Storage. Trim to one engine kind: **llama.cpp Vulkan for Windows and Metal for a Mac. No CUDA build** (that is 670 MB of downloads for a model that fits or goes to the processor anyway; my call) and one model.
- `src/rewrite.ts` (+ test), renamed to `fix.ts`: the prompt structure (`RULES`, the text in `<text>` tags and never addressed to the model, JSON answer, temperature 0, thinking off, the `max_tokens` cap, `guardRewrite` checks: empty, the same text, length bounds per style, alphabet change, a lost question mark). Drop Explain and Natural English. Add Neat, Business, Friendly, Shorter, and custom styles: the custom instruction is placed inside the system prompt after the fixed rules, so the rules ("never answer the text, keep facts, same language") still hold. Custom styles get generous length bounds (like `polite`).
- `src/modelbusy.ts` only if it is needed for "a busy spell" messaging; otherwise leave it out.
- Bar by a selection: add a `fix` button to `BAR_ROW` (`menu.ts`), so the row is Translate, Fix, Copy. Menu on one key: a `fix` item with a submenu of the styles (`menuwindow.ts sub`, as the old Rewrite… did).
- Flow in `main.ts`: copy the selection (as Replace with translation), then the length check, then a "Fixing…" badge, then `fix()` with a timeout (15 s on the card, 45 s on the processor, as `REWRITE_WAIT_MS`), then paste through `ClipboardGuard` and the badge "Fixed · Ctrl+Z to undo". On any refusal the selection is untouched and the badge gives the reason.
- If the model is not downloaded, Fix shows a badge "Download the model on the Fix page" with a button that opens that page. Nothing downloads by itself.
- Settings (`settings.ts`, with `normalize`): `fixStyle` (an id: `neat|business|friendly|shorter|<custom id>`, default `neat`), `fixStyles` (custom: `{id, name, instruction}[]`, the name up to 40 characters, the instruction up to 500, at most 20 styles), `fixKey`. If the chosen custom style is deleted, the default goes back to `neat`.
- A Fix page in the app window, with its own sidebar item: the style list with radio buttons, the custom ones with edit and delete, "+ Your own style" (name + instruction), the model's size and a Download button (and its progress), the key.

## Settled after the builder check (my calls, the owner may overrule)

- **Internal names do not use `fix`**: it is taken by the layout fixer (`settings.fixKey`, the menu's `fix` item, `APP_PARTS 'fix'`, «Исправить раскладку»). In code the feature is `restyle` (`restyle.ts`, `restyleKey`, `restyleStyle`, `restyleStyles`, menu and bar id `restyle`). Where this document says Fix, read `restyle`. The visible name is the owner's question (open below).
- **Where the model runs.** Windows: on the card only when free card memory can be measured (NVIDIA through nvidia-smi, as the removed `device.ts cardMemoryFree` did) and is at least the model plus 512 MB. Otherwise, including an unknown amount on AMD, Intel or integrated chips, it runs on the processor (`--device none`). Mac (Apple silicon): Metal always, because its memory is shared and Metal is much faster than the processor there. The whole-or-nothing rule holds because Metal takes the model whole.
- **Time limit and length.** The time limit is not fixed at 45 s. It is loading plus the length of the text at the measured speed of this computer (measured at the first Fix and kept, as `bench.py` does for speech), with a ceiling of 90 s. The 4000-character limit stays. If the estimated time for a selection is over the ceiling, Fix refuses before it starts and the badge says "too long for this computer, select less", so the person never waits only to get nothing. The builder reports the real seconds for 300, 1000 and 4000 characters on a weak processor in `docs/history.md`.

## Names on screen (the owner, 2026-12-02)

«Исправить» already means the layout fixer, so the feature is called:

| Where | ru | uk | en |
|---|---|---|---|
| Menu item (letter) | Переписать в стиле… (С) | Переписати в стилі… (С) | Rewrite in style… (R) |
| Bar button | Стиль | Стиль | Style |
| Page and sidebar | Стиль текста | Стиль тексту | Text style |
| Badge after the paste | Переписано · Ctrl+Z — отменить | Переписано · Ctrl+Z — скасувати | Rewritten · Ctrl+Z to undo |

The menu letters are the key under that letter in each layout (ru/uk С = `KeyC`, en R = `KeyR`). The builder checks they are free in `menu.ts`. Where this document says "Fix" or "Fixed" as a visible word, use these names.

## Left to the builder

- **Which model.** A model of about 2.5–3 GB in GGUF that writes Russian and Ukrainian well, with a licence that allows redistribution in a free app, runs in llama.cpp, and has a chat template that supports turning thinking off. The builder compares two or three candidates on a fixed set of about 20 real-looking ru/uk messages across the four styles plus two custom ones. Report quality and seconds per message on the processor, then put the winner and the figures in `docs/history.md`. Pin the llama.cpp build at the same time.
- The exact wording of the four style instructions, and their length bounds in `guardRewrite`.
- The Fix page layout within the existing look (`media/theme.css`, 6 px corners, no new icons except the sidebar's Lucide one).
- Whether the first-run setup mentions Fix. My suggestion is no: the Fix page alone offers the download.
- Tests: `fix.test.ts` (prompts, the guard, custom styles in the prompt), `llama.test.ts` (whole-or-nothing card choice), `llmfiles.test.ts`, `settings.test.ts` (normalize of the new keys, a deleted default), `menu.test.ts`, `i18n.test.ts`, `report.test.ts` (no style text in the report), `bridge.test.ts` (which page may send the new messages).
