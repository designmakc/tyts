# Tyts design system (as shipped, 2026-12-16)

## Product
Tyts (Тиць) is a tray app for Windows and Mac. Everything runs on the person's computer: no cloud, no account. Five jobs: fixes keyboard layouts as you type (and learns), types what you say, records and transcribes calls, translates a selection or a piece of the screen, rewrites a selection in a chosen style. It must feel light, calm and trustworthy: a utility that stays out of the way. People are Ukrainian- and Russian-speaking knowledge workers; the interface comes in English, Ukrainian and Russian.

## Surfaces
- App window (960×700 desktop, frameless): sidebar 240 px + content column (max 760 px) under a 52 px bar with the page title and window buttons. Pages: Dashboard (Home), Wrong letters, Say it I type it, Calls, Translate, Text style, Settings, Permissions, About, Report a problem.
- Small windows over other programs: tray panel, translation card, call recording panel (pill at the bottom of the screen: red dot, "Call", time, Pause, Stop, hide), calls window (list + transcript), bar by a selection (dot → pill: Translate, Style ▾, Copy, …), one-key menu (letters pick actions), layout badge, dictation badge.

## Words
Every line says what it does in plain words. No jargon; model names only in brackets.

## Colors (light / dark)
bg #f4f2f1 / #1a1817 · surface #fbfaf9 / #242120 · raised #f7f5f4 / #2a2625 · overlay #eeeae8 / #332e2c · selected #e9e5e3 / #302b29 · border #e7e2df / #3b3633 · hairline #efebe9 / #2e2a28 · text #1a1614 / #ece7e4 · strong #0d0b0a / #fff · muted #6b635e / #a59d98.
Accent #ff5a36 (fill only, with ink #1d0b05 on it; hover #ff6f50); accent as text #b5361a / #ff8466. Green #0f7b0f / #6ccb5f (ready), red #c42b1c / #ff99a4 (fault), rec #e81123 (recording), paused indigo #5a5fb0 / #a9b1f5, amber #e8a000 (waiting dot).
Neutral warm greys carry the interface; the accent is rare: primary button, switch on, progress, radio, the logo dot.

## Type
Inter for all text (14 px body, 13 px notes, 16 px/600 section headings, 15 px/600 bar title, 22 px titles, 34 px display). JetBrains Mono only for keys, times, numbers. Logo: "Tyts" Inter 800, tight, with an accent dot.

## Shape and layout
Radius 6 px (buttons, fields, keycaps), 8 px (rows, tiles, sidebar items), pill for chips and switches. 1 px borders, hairlines between rows, shadows only on popovers, no gradients. Rows 56 px min, buttons and fields 36 px, sidebar items 32 px, keycaps 22 px mono. Icons: Lucide, 1.5 stroke, 18–20 px; in the sidebar, on tiles and buttons, not on rows.

## Motion
0.12–0.25 s transitions, none under reduced motion.
