## Tyts 0.8.2

**Common words are no longer spoiled by learning.** After you fixed a short word by hand twice, Tyts could learn to change it every time, even a very common one: "кошки и собаки" came out "кошки b собаки", and "вы" became "ds". Now a common word is never learned this way. If Tyts has already learned such a fix, it forgets it at the first start after the update; everything else it learned stays.

**Good to know:** an abbreviation whose keys make a common word in the other layout ("DS" typed in the Russian layout is "ВЫ") is no longer learned. The fix key still changes it each time.

**On a Mac, after the update:** macOS may ask again for Screen Recording, Accessibility and Input Monitoring. Until Accessibility and Input Monitoring are allowed, layouts are not fixed; until Screen Recording is, calls are not recorded.

## Install

**Windows:** download `Tyts-Setup-<version>.exe` and run it. The installer is not signed, so Windows warns: **More info → Run anyway**. Tyts starts with Windows and lives in the tray.

**Mac:** download `Tyts-<version>-arm64.dmg`, drag Tyts to Applications, then right-click it → Open the first time.

Tyts installs into its own folders. Once installed, it asks at start when a new version is out and updates itself on **Update**. The notes of earlier versions are on their releases.
