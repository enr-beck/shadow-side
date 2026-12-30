# Phase 006 – Prompter

## Scope

Whoever gets stuck in a scene only has its one hint. Enrico asked for tips for scenes 18 and 19 himself.

- **Clearer hint:** after three failed attempts, it takes the place of the first one
- **Pale figure:** on request, it shows the first seconds of a way

Out of scope: a whole solution, hints for the stars.

## Decisions

- **Starting over counts as an attempt:** in some scenes, nobody falls but gets stuck. It only counts if something has been tried.
- **The pale figure has the stage to itself:** its lamp moves all shadows, so it cannot run next to the player. Any input ends it, and the player starts at the beginning.
- **At half speed:** otherwise nobody can follow figure and lamp at once.
- **The ways are data:** the solver finds ways within milliseconds, but they are hectic. The ones in `src/prompter.ts` come from a slower search that avoids every change of direction. `npm test` checks that the door can still be reached from where they end.
- **Attempts are not saved:** they are forgotten when the page is closed or the scene is solved.

## Work packages

- [x] Ways in `src/prompter.ts`, checked in `tests/check.ts`
- [x] View, texts in all files of `src/lang/`
- [x] Browser tests
- [x] Both changelogs, texts for the website
- [x] `README.md` still right
- [ ] Enrico has tried it, on a computer and on a real phone

## Status log

- 2026-12-30: Phase created and built. All tests are green. On a phone, the clearer hint lies on the stage until something moves, because above it, it pushed the pads off the screen.

## Open items

- **Three attempts:** a guess, to be adjusted if the prompter comes too early or too late.
