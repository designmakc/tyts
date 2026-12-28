## Tyts 0.8.1

**Google Meet records by itself again (Mac).** Once Chrome had been closed and opened again while Tyts was running, Tyts no longer noticed calls in it. Now it does. Meet installed as an app of its own is looked for too, and a call in a browser is recognized while its tab plays sound.

**A recording goes on when you look at another tab.** A call in a browser on a Mac that Tyts began recording by itself stopped 20 seconds after another tab came to the front, and one shorter than a minute was deleted. Now it stops when the call lets the microphone go.

**Tyts recovers by itself.** If something ends the parts of Tyts that watch the keys and the clipboard, they start again in about 10 seconds, and a window left blank loads again. Before, they stayed dead until you restarted Tyts. If this happens in the middle of a dictated phrase, Tyts says that the phrase was lost.

**A silent recording is not an error.** On a Mac, a recording in which nobody spoke no longer says that telling the speakers apart failed.

**The log says why a call was not recorded**: the program and the reason, never the window's title. It helps when you report a problem.

**On a Mac, after the update:** macOS may ask again for Screen Recording, Accessibility and Input Monitoring. Until Screen Recording is allowed, calls are not recorded.

## Install

**Windows:** download `Tyts-Setup-<version>.exe` and run it. The installer is not signed, so Windows warns: **More info → Run anyway**. Tyts starts with Windows and lives in the tray.

**Mac:** download `Tyts-<version>-arm64.dmg`, drag Tyts to Applications, then right-click it → Open the first time.

Tyts installs into its own folders. Once installed, it asks at start when a new version is out and updates itself on **Update**. The notes of earlier versions are on their releases.
