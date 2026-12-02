## Tyts 0.7.1

**Rewrite in style works every time.** In 0.7.0 only the first rewrite worked; every later one said "Could not rewrite: the text is as it was" at once. Fixed.

- When a rewrite fails, Tyts's log now says why, and Report a problem also takes the rewriting model's own log.
- The first rewrite after a start takes longer (on one computer, half a minute with the graphics card): the model loads and the graphics card gets ready once. After that a short text takes under a second on a graphics card, until 3 idle minutes let the model go.

## Install

**Windows:** download `Tyts-Setup-<version>.exe` and run it. The installer is not signed, so Windows warns: **More info → Run anyway**. Tyts starts with Windows and lives in the tray.

**Mac:** download `Tyts-<version>-arm64.dmg`, drag Tyts to Applications, then right-click it → Open the first time.

Tyts installs into its own folders. Once installed, it asks at start when a new version is out and updates itself on **Update**. The notes of earlier versions are on their releases.
