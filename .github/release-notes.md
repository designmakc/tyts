## Tyts 0.6.0

**Tyts is lighter and does four things.** It fixes the keyboard layout, types what you say, records and transcribes calls, and translates a selection or a piece of the screen. Everything else is gone, so Tyts takes less memory and disk and leaves a weak computer alone.

**Gone in this version:**
- English practice: Check my English, Talk to the duck, the word notebook and word hints.
- Reading aloud: the voices, the player and the card's Listen half with its keys. If your Listen key was Ctrl+C twice and Translate had no key, Translate gets it.
- The local language model (Gemma): Accurate and Most accurate translation, call summaries, questions to recordings and notes, editing of dictated text and Rewrite. Translation is Firefox's translator on the processor. Summaries made earlier stay inside their transcript files.
- Notes and the knowledge base, dictation into English, the clipboard history, the words of a call while it records, call screenshots, and the panel and look at the top of the screen.

At its first start this version deletes the files only those parts used: the voices, the language model and its program, the word dictionary, and the lists of practice and the clipboard history. Your settings, learned words, dictionary of names and terms, dictation log, transcripts and recordings stay.

**Two switches for calls (new).** On the Calls page: **Tell speakers apart** (who said what) and **Remember voices** (a voice you named is offered by name in later calls). Both are on. With the first off, nothing is loaded or downloaded for speakers, and a call still tells "Me" from the others.

**Lighter when idle:**
- The speech engine stops after 30 minutes with nothing to do and starts again when it is needed. A phrase you dictate meanwhile waits for it.
- A closed window is gone a few seconds later instead of hiding, and the tray panel is made at the first click.
- The computer's hardware is looked at once a week, not at every start.
- A transcript on a computer with four cores or fewer leaves one core to other programs.

## Install

**Windows:** download `Tyts-Setup-<version>.exe` and run it. The installer is not signed, so Windows warns: **More info → Run anyway**. Tyts starts with Windows and lives in the tray.

**Mac:** download `Tyts-<version>-arm64.dmg`, drag Tyts to Applications, then right-click it → Open the first time.

Tyts installs into its own folders. Once installed, it asks at start when a new version is out and updates itself on **Update**. The notes of earlier versions are on their releases.
