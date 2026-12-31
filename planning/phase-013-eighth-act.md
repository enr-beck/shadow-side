# Phase 013 – Eighth act

## Scope

Until now, a shadow always keeps its size. An eighth act of ten scenes adds sliding scenery, which changes it for good. Number 012 belongs to the random scenes, which are built at the same time.

- **Rails and plates:** a step on a plate sends all things with its sign to the other end of their rails, towards the lamp or back to the wall
- **Ten scenes:** The bridge, Footlights, Large and small, Mind the plate, Trading places, Two at one stroke, Large sails, A perfect fit, Twice as large, Transformation

Out of scope: plates on moving shadows, things on rails that also swing or hang on a counterweight, stops between both ends, sliding scenery together with glowing paint.

## Decisions

- **Every step switches:** a second step sends things back, so a wrong step is never a dead end. Standing on a plate does nothing more.
- **Size and place belong together:** close to the lamp, a shadow also moves away from it. This follows from the light and makes better puzzles than a shadow that only grows. With the lamp at the height of the floor, shadows grow upwards.
- **The figure stays above the same part of a shadow** while it grows or shrinks.
- **Signs with a shape and a colour** on plates and trolleys show what belongs together.
- **Never two things at once:** as in the seventh act, every scene has a way on which the lamp only moves while the figure stands still. The stars may ask for more.

## Work packages

- [x] Rules in `src/rules.ts`, scenes in `src/scenes.ts`, ways in `src/prompter.ts`, checked in `tests/check.ts` and `tests/scene.ts`
- [x] View, texts in all files of `src/lang/`
- [x] Browser tests play the eighth act
- [x] Both changelogs, texts for the website
- [x] `README.md` still right
- [ ] Enrico plays the ten new scenes on a computer and on a real phone

## Status log

- 2026-12-31: Phase created after Enrico had a playable trial with two scenes and wanted an act of it. The solver finds a way through all ten scenes and to every star, and none without the lamp or without the plates.

## Open items

- **Difficulty:** nobody has played the scenes by hand yet, except perhaps the two of the trial (“The bridge” and “Large and small”). “Twice as large” and “Transformation” are the longest.
