# Liberty Path (citizenship test study app)

Live app: https://fwmaicon.github.io/money-buddies/citizen/

A phone study app (installable PWA) for the 2025 U.S. naturalization civics test. Plain HTML, CSS and JS, no build step. Progress stays on the phone (localStorage).

- **Path**: 12 units in history order. Each has a narrated picture story (about a minute), learn cards for its questions (official answers, plain-English meaning, memory tip, picture), a quiz, listen mode, and links to short YouTube videos.
- **Practice**: daily spaced-repetition review, quick quiz, weak spots, the 20 starred (65/20) questions, all 128 flashcards, hands-free listen mode, reading and writing sentences.
- **Interview**: mock USCIS civics test read out loud; answer by voice or typing; stops at 12 correct or 9 missed.
- **Progress**: readiness, streak, 12-week study calendar, mastery per unit.
- **Reminders**: daily notification at a chosen time (when supported) plus a calendar reminder (.ics or Google Calendar) that works on any phone.

## Data
- `data.js`: the 128 questions and answers from USCIS M-1778 (09/25), public domain, and federal/state officials as of 2026-12-21, from the CC0 dataset github.com/ByKite/uscis-civics-test-dataset. Checked against the official PDF on 2026-12-24.
- `content.js`: units, stories, explanations and tips.
- `images.js`: Wikimedia Commons pictures with credits (loaded on the phone, cached for offline use).
- `audio/` + `audio.js`: narration recorded with the Kokoro TTS model (voice af_heart), 549 clips. The phone voice is only a fallback (for state officials).

Update officials after January 3, 2027 (new Congress) and check https://www.uscis.gov/citizenship/testupdates.

## Versions
The version shows at the bottom of every screen. Bump `VERSION`/`UPDATED` in `app.js` and `CACHE` in `sw.js` with every change.
- 1.2 (2026-12-25): version number at the bottom of the app.
- 1.1 (2026-12-24): natural recorded narration (Kokoro voice).
- 1.0 (2026-12-24): first release.
