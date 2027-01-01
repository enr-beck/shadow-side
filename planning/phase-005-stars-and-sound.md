# Phase 005 – Stars and sound

## Scope

Whoever has solved all scenes has no reason to come back, and the theatre is silent.

- **Stars:** a golden star in every scene, in a place that is hard to reach. The door does not need it.
- **Sound:** steps, jumps, lamp, sparks, locks, silk, falls and applause
- **Music box:** a waltz of 32 bars that repeats

Out of scope: best times, volume control, the other ideas in the backlog.

## Decisions

- **A star only counts at the door:** otherwise a jump into the void would be enough.
- **Only solved scenes show a missing star:** new players should not feel they are missing something.
- **No audio files:** everything is calculated in the browser. That keeps the game small, works offline and raises no question about licences.
- **Two switches, both on at first:** many people want sounds without music. Browsers allow sound only after a click, so nothing can start by surprise, and nothing starts before the intro is over.
- **The music is calculated once and repeats by itself:** no timer has to place the notes while the game runs.

## Work packages

- [x] Star in `src/rules.ts` and in all scenes, checked in `tests/check.ts`
- [x] `src/sound.ts` and `src/music.ts`
- [x] View, texts in all files of `src/lang/`
- [x] Browser tests for stars and switches
- [x] Both changelogs, texts for the website
- [x] `README.md` still right
- [ ] Enrico has listened to it and has looked for the stars, on a computer and on a real phone

## Status log

- 2026-12-30: Phase created. The solver reaches every star and then the door, and never passes one on the usual way. Nobody has listened to sounds and music yet, only their level and the point where the music repeats are measured.
- 2026-12-30: Enrico did not like the applause of random noise and chose from five versions by ear: the music box runs up the scale after a scene, and an audience joins in at the end of an act (`src/finale.ts`).
- 2027-01-01: Enrico wants the music in all views, not only in scenes. It now starts after the intro or with the first input, and is silent while the player is elsewhere, unless “Music in the background” is switched on.

## Open items

- **Star in “Thorns”:** the slow solver does not reach it, but it does not solve this scene at all, and Enrico did.
