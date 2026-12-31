# Phase 008 – Fourth act

## Scope

Until now, the lamp moves all shadows the same way. A fourth act of ten scenes adds shadows that move the other way, so players have to decide which one to stand on.

- **Mirror:** it shows a second lamp, which gives some things a second shadow with a bright edge.
- **Ten scenes:** Mirror image, There and back, Thorns in the mirror, Twins, One cloth, two shadows, Left and right, The wrong way round, Pincer of thorns, In step, Hall of mirrors

Out of scope: the workshop, slopes and round shapes, a new mood, a sound for the mirror.

## Decisions

- **The mirror hangs upright at a side of the lamp's area:** the lamp in it moves the other way sideways, but up and down with the real one. So both shadows are always at the same height, and players can change over.
- **Only some things are mirrored:** `mirrored` belongs to the thing, so a scene stays easy to read.
- **A jump changes over:** where both shadows of a thing lie on top of each other, the figure lands on the one it did not stand on before. Otherwise nobody could choose between them when the lamp is exactly at the mirror.
- **Silk tears as a whole:** both of its shadows disappear at once.
- **Walking across while both shadows sink:** the figure used to fall through, in all scenes. Fixed in `src/rules.ts`, because changing over needs it.

## Work packages

- [x] Rules in `src/rules.ts`, scenes in `src/scenes.ts`, ways in `src/prompter.ts`, checked in `tests/check.ts`
- [x] View, texts in all files of `src/lang/`
- [x] Browser tests play the fourth act
- [x] Both changelogs, texts for the website
- [x] `README.md` still right
- [ ] Enrico plays the ten new scenes on a computer and on a real phone

## Status log

- 2026-12-31: Phase created after Enrico saw a trial with two scenes. The solver finds a way through all ten scenes and to every star, and none without the lamp. Without the second shadows, it finds no way either, but gives up after 200,000 positions in some scenes.

## Open items

- **Difficulty:** nobody has played the scenes by hand yet. “In step” and “Hall of mirrors” are probably the hardest.
