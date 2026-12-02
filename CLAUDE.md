# CLAUDE.md

You are the owner and long-term maintainer of this codebase, and its design is up to you.

Tyts (Тиць): a tray app for Windows and Mac (Apple silicon, the `mac` branch and `npm run dist:mac`), Electron + TypeScript, with a local Python speech engine. It does five jobs and is kept light for weak computers (the owner, 2026-12-01): it fixes keyboard layouts and learns from the typing, types what you say, records and transcribes calls, translates a selection or a piece of the screen, and rewrites a selection in a chosen style with one small local model. Everything runs on this computer: no cloud, no account.

**`docs/history.md` is the full record** (every owner decision with its date, measurements, reasons, the details of each module). Read the part you need there before changing a feature; this file is only the map and the rules that always hold. Other docs: `docs/backlog.md` (backlog, bugs, the resource contract), `docs/roadmap.md`, `docs/meetings-tz.md`, `docs/adr/`.

## Commands

```
npm install
npm test                    # vitest; one file: npx vitest run src/translate.test.ts
npm run typecheck
npm run build               # esbuild → dist/*.js, media/*.js
npm start                   # build + electron .
npm run dist                # Windows installer → release/Tyts-Setup-<version>.exe
npm run dist:mac            # Swift helpers (vendor/*-mac) + dmg, arm64
npm run icons | models | glyphs | shots
node scripts/build-site.mjs # landing's uk/ru pages from site/index.html
cd engine; uv sync --extra speakers-gpu --group dev   # speech engine for development
npm run test:engine
```

- A shell from VS Code or Claude Code may carry `ELECTRON_RUN_AS_NODE=1`: run `env -u ELECTRON_RUN_AS_NODE npm start`.
- One Tyts at a time (single-instance lock): quit the installed one before `npm start` or a test run. `TYTS_TEST_HOME=<folder>` gives a run its own settings and engine folder, `TYTS_TEST_PORT` its port.
- Known failures on a Mac: setup `recommendedModels`, storage (Windows paths).

## Release and updates

Bump `version` in package.json, commit, tag `v<version>`, push the tag. `.github/workflows/release.yml` builds and tests, then drafts the GitHub release; publishing it is the owner's step. `src/update.ts` asks `/releases/latest` 5 s after start and offers Update or Later; the download is checked against GitHub's SHA-256 (`fetchPinned`). A run from source says "dev" and never checks. The installer is unsigned.

## Map

Main process `src/main.ts` (tray, windows, flows). Pages in `src/webview/*` with HTML/CSS in `media/`, talking to main through `preload.ts` and `protocol.ts`; `src/bridge.ts` decides which page may send what (tested). Data: `%APPDATA%\Tyts` (settings, the person's lists, logs) and `%LOCALAPPDATA%\Tyts` (everything downloaded).

- **Selection and clipboard**: `winclip.ts`, `clipboard.ts` (Ctrl+C twice), `clipguard.ts` + `winclipboard.ts` (every borrowing of the clipboard is put back; Tyts's writes are hidden from Win+V and the cloud clipboard).
- **Screen text**: `ocr.ts` (Windows.Media.Ocr), `ocrpick.ts`, `ocrtext.ts`; on a Mac `build/ocr.swift`.
- **Translation**: `translate.ts` (direction, language guess, pairs), `translator.ts`, `sentences.ts`, `render.ts`, `languages.ts`, `translationlog.ts`; the one translator is Firefox's Bergamot on the processor (`engine.ts`, `mt-worker.ts`, `src/mt-manifest.json`), its worker ended after 5 idle minutes. The card (`webview/card.ts`, `halves.ts`): the text and its translation, copy or paste over.
- **Keyboard**: `keyboard.ts` → `kbd-worker.ts` (Windows hooks) or `kbdmac-worker.ts` + `build/kbd-mac.swift`; `winkbd.ts` (Windows layouts and typing; a Mac's keys in the same terms: `kbdmac.ts`); all decisions in `typist.ts` (tested with a simulated field); `layoutfix.ts` (word lists `media/layout/*.txt`), `learning.ts`, `hotkey.ts` (key notation), `field-worker.ts` + `uia.ts` (password fields), `menu.ts` + `menuwindow.ts` (the menu on one key).
- **Speech engine** (`engine/`, Python, 127.0.0.1:8765–8774): `app.py` (API), `asr.py`, `stream.py`, `jobs.py`, `store.py`, `diarize.py`, `vocab.py`, `phantoms.py`, `calls.py`, `auth.py`, `settings.py`, `audio.py`, `merge.py` (who said what), `export.py`, `voices.py` (voices known from earlier calls), `bench.py` (how fast each model runs here); installed in parts by `speechpack.ts`, run by `speechservice.ts`, held by `speechhost.ts` (`processes.ts` stops an older engine left running); models chosen per computer by `speechplan.ts` from `engine/models.json` and `device.ts` measurements.
- **Dictation** (it only types): `dictation.ts`, `holdtalk.ts`, `vocabulary.ts` + `corrections.ts` + `worddiff.ts` (the person's words and remembered fixes), `dictationlog.ts`, `webview/dictation.ts`, `webview/recorder.ts` (the microphone).
- **Calls**: `capture.ts`, `webview/capture.ts` (the recording panel), `capturesend.ts`, `callapps.ts`, `callwatch.ts` + `micwatch.ts` (a recording that starts by itself), `callquiet.ts` ("still there?"), `webview/calls.ts` (the calls window), `webview/transcripts.ts`. Two switches (`settings.ts`): `callSpeakers` (tell speakers apart; off, the engine never loads that model) and `callVoices` (remember voices from earlier calls).
- **Rewrite in style**: `restyle.ts` (styles, prompt, guard, time budget), `restyleflow.ts`, `restylefiles.ts` (the model's files), `llama.ts` (the llama.cpp server), `src/restyle-manifest.json`; page `webview/app.ts` (Text style).
- **Over other programs**: the bar by a selection (`barwindow.ts`, `webview/bar.ts`), the menu on one key, `placement.ts` (where a window opens).
- **App window**: `webview/app.ts`, `ui.ts`, `speech.ts`, `transcripts.ts`, `setup.ts` (first run); tray panel `webview/tray.ts`. **Look**: `media/theme.css` (tokens), Lucide icons via `npm run glyphs`, `dwm.ts` (Windows 11 frame).
- **Permissions** (the page that checks what the system allows, before a call needs it): `access.ts`, `accessNow` / `grantAccess` in `main.ts`.
- **Other**: `settings.ts` (`normalize` reads old settings and drops keys of removed features), `leftovers.ts` (files of removed features, deleted once at the first start), `backup.ts`, `report.ts` (problem report zip), `log.ts`, `storage.ts`, `hardware.ts`, `awake.ts` (keeps the computer awake), `loginmac.ts`, `i18n/`.
- **Landing**: `site/` (not part of the app), uk/ru pages generated, published by `.github/workflows/pages.yml`.

## Rules that always hold

- **Three interface languages.** Every visible phrase is a key in `src/i18n/en.ts`, written in `uk.ts` and `ru.ts` at the same time (the typecheck and `i18n.test.ts` fail otherwise). What the developer reads (logs, report.txt, thrown errors) stays English.
- **Privacy.** Logs and reports never hold what the person typed, said or translated, their lists (only counts), the Hugging Face key, or their Windows name (`report.ts cleanText`). Nothing is sent anywhere by Tyts itself.
- **Security.** The engine answers only with Tyts's key (`X-Tyts-Token`, proof by HMAC before the key is sent); a request with an Origin gets 403. Windows programs are run by full path (`system32.ts`). The engine writes no file a caller names.
- **A good neighbour.** Tyts must not eat the computer's resources: a speech model goes on the graphics card whole or not at all and lets go after 3 idle minutes; dictation stays on the processor where Parakeet fits; translation runs on the processor only; the rewriting model goes on the card whole or not at all (NVIDIA with room, a Mac's Metal), else the processor, and lets go after 3 idle minutes. Nothing is started before it is needed, a window that is closed is destroyed, and the speech engine is stopped after 30 idle minutes (a phrase dictated meanwhile waits for it to start). A new feature adds its line to the resource contract in `docs/backlog.md`.
- **Clipboard.** Whatever Tyts borrows goes through `ClipboardGuard` and is put back; a copy the person made meanwhile stays.
- **Nothing downloads unasked**; every download is pinned with size and SHA-256 (`download.ts fetchPinned`). Removal is the person's (Storage, Clean up), never automatic, with one exception: the files left by features Tyts no longer has are deleted once, at the first start after the update (`leftovers.ts`, the owner 2026-12-01).
- **Never lose the person's text**: a dictated phrase is typed as said and kept in dictation's log (the again key types it once more); when something goes wrong the badge says why.
- **Five jobs, no more** (the owner, 2026-12-01 and 2026-12-02): layouts, dictation, calls, translation, rewriting in a style. One small local language model, for rewriting only; no other model features, no reading aloud, no English practice; a new feature outside the five needs the owner's yes.
- **Keys**: none by default for most actions; any key may be a tap or double tap of a modifier, a chord, Pause or a mouse side button (`hotkey.ts`). Every key is set on its action's page.
- **Look**: neutral greys, duck yellow `--accent` as a fill, ink for text and links on light; Inter for text, JetBrains Mono only for keys, times and numbers; Lucide icons only in the sidebar and on Home; 6 px corners.
- **Words**: every line says what it does in plain words; model names only in brackets or on About.
- **Before a test or a fix that touches the running app**, quit the installed Tyts. Tests in `*.test.ts` beside each module; pure logic gets one.

## Working here

- After an edit, run `npm run typecheck` and the tests of the modules you touched (`npx vitest run src/<module>.test.ts`), and show their output; "done" alone is not a report.
- When a change spans several files or the approach is unclear, plan first, then write the code.
- After a notable feature, run `/code-review` or a reviewer subagent on the diff, and ask it only for correctness bugs and breaches of this file's rules, not style.
- When the context is compacted, keep the list of changed files and the commands that check them.

## Finishing work

Do not stop while work that was asked for is still owed. An ordinary obstacle (an error, a timeout, a tool that failed) is diagnosed first and worked around with the access you have. A deliberate ban (a rule of this file, a file marked not to be touched) is not worked around: say what you found. Risky or irreversible actions still wait for a yes.
