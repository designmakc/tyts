# Style Keys Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Each rewriting style, standard or custom, can have its own key, which rewrites the selection in that style at once.

**Architecture:** `settings.restyleKeys`, a map from style id to key, is built the way `layoutKeys` is. The keyboard thread binds each entry as `{action: 'restyle', style}` and its hotkey message carries the style. `main.ts` then calls the existing `restyle(id, key)`. On the Text style page, every style row gets a key cell built from the `layoutKeyRow` pattern.

**Tech Stack:** Electron + TypeScript, vitest.

**Spec:** `docs/superpowers/specs/2026-12-02-style-keys-design.md`

## Global Constraints

- None by default: `restyleKeys: {}`.
- Ctrl+C twice is refused (`keys.copyTwiceOnly`).
- A key already used by an action, a layout or another style is refused with `keys.taken`, whose `use` names the style.
- `normalize` keeps only ids of existing styles (the standard four plus the custom ids in the same settings) and drops empty keys. Deleting a custom style drops its key in the same save.
- Reset all keys clears `restyleKeys`.
- Every new visible phrase goes into en, uk and ru together.

## Review Focus

1. **A custom style is deleted while it has a key.** Its key must be gone from both the settings and the thread. Pinned in Task 1 (`normalize`) and Task 3 (the page's delete saves both).
2. **The same key is set for a style and for a layout or an action.** It must be refused. Pinned in Task 3.
3. **Tyts is paused.** Style keys must not fire. Pinned in Task 2: `keyboard.ts` passes `{}` while paused, as `layoutKeys` does.
4. **A style key is pressed with no model.** It gives the same badge as the bar button, through `restyle()`. No new code: it shares the path.

---

### Task 1: Settings

**Files:** Modify `src/settings.ts`, `src/settings.test.ts`, `src/main.ts` (`resetKeys`)

**Interfaces:**
- Produces: `Settings.restyleKeys: Record<string, string>`, defaulting to `{}`.
- Produces: `function restyleKeys(raw: unknown, ids: ReadonlySet<string>): Record<string, string>`. It trims each key and keeps an entry only when its id is in `ids` and its key is non-empty.
- `normalize` calls it with `STANDARD_STYLES` plus the normalized `restyleStyles` ids.

- [ ] Write the failing test: `normalize({restyleStyles:[{id:'a',name:'A',instruction:'x'}], restyleKeys:{neat:' Alt+1 ', a:'Alt+2', gone:'Alt+3', business:''}}).restyleKeys` equals `{neat:'Alt+1', a:'Alt+2'}`.
- [ ] Write a second failing test: `normalize({}).restyleKeys` equals `{}`.
- [ ] Run `npx vitest run src/settings.test.ts`. Expected: FAIL.
- [ ] Implement as above. In `resetKeys` in `main.ts`, add `restyleKeys: {}` next to `layoutKeys: {}`.
- [ ] Run `npm run typecheck && npx vitest run src/settings.test.ts`. Expected: PASS.
- [ ] Commit: "Style keys: the setting".

### Task 2: The keyboard thread and main

**Files:** Modify `src/typist.ts`, `src/typist.test.ts`, `src/keyboard.ts`, `src/main.ts`

**Interfaces:**
- `KbdConfig.restyleKeys: Record<string, string>`.
- `Bound` gains `style?: string`.
- `KbdOut` hotkey becomes `{ type: 'hotkey'; action: …; style?: string }`.
- `KeyboardHelper` events: `hotkey(action, style?)`.
- `configure` binds every entry as `{action: 'restyle', spec, style: id}`.
- `act` sends `{type: 'hotkey', action, style: key.style}` when `key.style` is set.
- `keyboard.ts` passes `restyleKeys: on ? s.restyleKeys : {}`, and counts them in `watched` the way `layoutKeys` is counted.
- `main.ts` hotkey handler: when `action === 'restyle'` and `style` is set, it calls `restyle(style, settings.restyleKeys[style] ?? '')`. Otherwise the current default-style call stays.

- [ ] Write the failing test in `typist.test.ts`. It follows the `layoutKeys` Desk tests around line 794, with `restyleKeys: { neat: 'Pause' }`. Pressing Pause sends `{type:'hotkey', action:'restyle', style:'neat'}`, and the key does not reach the program.
- [ ] Add `restyleKeys: {}` to every test `KbdConfig` that needs it (`typist.test.ts` line 10, `kbdmac-typist.test.ts` line 46).
- [ ] Run `npx vitest run src/typist.test.ts`. Expected: FAIL.
- [ ] Implement as above.
- [ ] Run `npm run typecheck && npx vitest run src/typist.test.ts src/kbdmac-typist.test.ts`. Expected: PASS.
- [ ] Commit: "Style keys: the keyboard thread presses them".

### Task 3: The Text style page

**Files:** Modify `src/webview/app.ts`, `src/i18n/{en,uk,ru}.ts`

**Interfaces:**
- `keyTakenBy(key, self)` also looks in `s.restyleKeys`, skipping `self`, which is the style id. A match returns `t('keys.toStyle', {style: <its name>})`. For a standard style the name is `t('restyle.style.<id>')`; for a custom style it is its `name`.
- `styleKeyRow(id)` is modelled on `layoutKeyRow`:
  - It refuses `COPY_TWICE` and refuses a key `keyTakenBy` names.
  - It saves `{restyleKeys}`.
  - It is rendered inside or right under each style row of the Text style page.
- Deleting a custom style saves `restyleKeys` without that id in the same `save` call.
- `keyTakenBy` for action keys and layouts must also see style keys. Check that `saveKey` and `layoutKeyRow` both go through `keyTakenBy`, which they do today.
- New i18n keys:
  - `keys.toStyle`: en "the style {style}", uk «стиль {style}», ru «стиль {style}».
  - `restyle.styleKey`: en "Key for this style", uk «Клавіша цього стилю», ru «Клавиша этого стиля». Used only if the row needs a label.

- [ ] Implement as above.
- [ ] Run `npm run typecheck && npx vitest run src/i18n/i18n.test.ts`. Expected: PASS.
- [ ] `npm run build`.
- [ ] Look at the page in Electron (Playwright `_electron`, `TYTS_TEST_HOME` in the scratchpad, xvfb), with a screenshot:
  - set Alt+1 on Neat;
  - try Alt+1 on Business and expect "taken … the style Neat";
  - add a custom style, give it a key, delete it, and confirm `settings.json` no longer has that key.
- [ ] Commit: "Style keys: a key per style on the Text style page".

### Task 4: Records and checks

**Files:** Modify `docs/history.md` (one paragraph in the 2026-12-02 section), `.github/release-notes.md` only when a release is asked for.

- [ ] Run `npm run typecheck && npm test`. Expected: all pass.
- [ ] Run one reviewer subagent on the branch diff, asking only for correctness bugs and CLAUDE.md breaches.
- [ ] Fix what it confirms.
- [ ] Commit and push. Open a draft PR.
