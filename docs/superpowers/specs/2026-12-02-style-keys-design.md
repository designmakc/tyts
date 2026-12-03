# A key for each style: design (short)

Date: 2026-12-02. Status: approved by the owner in conversation.

**Intent.** The owner rewrites selections in different styles all the time (a custom "For an AI agent" style next to Neat). Picking a style from the menu every time is slow, so each style, standard or custom, gets an optional key of its own. Pressing it on a selection rewrites the selection in that style at once. The default style does not change.

**Goals**
- `settings.restyleKeys: Record<styleId, string>`, empty by default. The ids are the standard ones (`neat`, `business`, `friendly`, `shorter`) and the custom styles' ids.
- On the Text style page, every style row has its own key on the right, the way Layouts has one per layout (`layoutKeyRow` pattern): Set, the key, and ×.
- Pressing a style's key does exactly what the menu's `restyle:<id>` pick does: `restyle(id, key)`. The same checks apply (no model gives `restyle.noModel`, downloading gives `restyle.downloading`, busy), and the same paste and card.
- The existing single key (`restyleKey`, "the chosen style") stays as it is.

**Non-goals.** Keys by default; a key that changes the default style; keys for anything other than styles.

**Constraints (CLAUDE.md).**
- None by default.
- Ctrl+C twice is not allowed (selection keys only).
- A key already used anywhere (any action, a layout, another style) is refused with the existing "taken" message, which names the style.
- Deleting a custom style drops its key. `normalize` keeps only keys of styles that exist and drops empty ones.
- Nothing starts before a press.
- Reset all keys clears them, as it does `layoutKeys`.
- Three languages for every new phrase. No key text reaches a log beyond what keys already log.

**Approaches.** The only sensible way is to follow `layoutKeys`: a map in the settings, handed to the keyboard thread, which already handles every kind of key (chords, modifier taps, Pause, mouse buttons) and sends a hotkey message carrying the id. Registering Electron accelerators per style would split one feature across two key systems for no gain, and the layout keys already prove the thread path.

**How (decided).**
- `typist.ts` `Bound` gains `style?: string`. `configure` binds `config.restyleKeys` as `{action: 'restyle', spec, style}`.
- The `hotkey` message carries `style?: string`.
- `keyboard.ts` passes `restyleKeys` while not paused.
- `main.ts` calls `restyle(style, key)`.
- The Text style page gets a key cell per style row.
- `keyTakenBy` also checks `restyleKeys` and names the style.

**Left to the builder.** The exact row layout within the existing look; the wording of the "taken by style X" phrase.
