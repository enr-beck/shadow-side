# Phase 009 – Fifth act

## Scope

Until now, only the current position of the lamp counts. A fifth act of ten scenes adds glowing paint that remembers shadows, so players plan where the lamp was before.

- **Glowing paint:** when the lamp moves on after a short rest, every shadow on the paint leaves a print for three seconds.
- **Ten scenes:** Afterglow, Reminder, Remembered by the cloth, Storeys, Key of thorns, Snapshot, Double exposure, Errand, Attic, Darkroom

Out of scope: counterweights (the next act), a new mood, a sound for the prints.

## Decisions

- **The lamp has to rest first:** otherwise prints would appear all along its way. Movements of up to 4 units still count as rest, because a finger is never quite still.
- **Whoever stands on a shadow stays on its print:** the shadow moves on alone. Outside the paint, it carries as always.
- **Three seconds:** Enrico solved the trial scene with it and had no complaint.
- **A print counts like a shadow:** it covers locks, and thorns leave dangerous prints. The print of silk does not tear.
- **Only what lies on the paint:** a print is cut off at its edge. In “Key of thorns”, this leaves the way free.
- **At most three prints for each shadow:** a new one takes the place of the oldest, but never of the one below the figure.

## Work packages

- [x] Rules in `src/rules.ts`, scenes in `src/scenes.ts`, ways in `src/prompter.ts`, checked in `tests/check.ts`
- [x] View, texts in all files of `src/lang/`
- [x] Browser tests play the fifth act
- [x] Both changelogs, texts for the website
- [x] `README.md` still right
- [ ] Enrico plays the ten new scenes on a computer and on a real phone

## Status log

- 2026-12-31: Phase created after Enrico solved a playable trial with one scene. The solver finds a way through all ten scenes and to every star, and none without the lamp. Without the paint, it finds no way either, but gives up early in “Reminder” and “Darkroom”.

## Open items

- **Difficulty:** nobody has played the scenes by hand yet, except the first. “Attic” and “Darkroom” are probably the hardest.
