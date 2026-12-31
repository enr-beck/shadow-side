# Phase 007 – Third act

## Scope

Until now, nothing on the stage moves unless the player moves the lamp. A third act of ten scenes brings waiting for the right moment into the game.

- **Pendulum:** a thing that swings on its strings by itself. Its shadow swings along, and the lamp moves the whole swing.
- **Ten scenes:** The pendulum, Handover, Chime, The scythe, Trapeze, Gust of wind, Double chime, Upswing, Skipping rope, Clockwork

Out of scope: the workshop, slopes and round shapes, a new mood, a sound for the pendulum.

## Decisions

- **Everything can swing:** `swing` belongs to a thing of any kind, so thorns and silk swing too, without further rules.
- **The thing stays upright:** it hangs on two parallel strings, so its shadow is still a rectangle.
- **The time starts with the scene:** every attempt begins with the same swing, so players can learn it.
- **No new sound:** Enrico chooses sounds by ear from several versions. The lock already clicks with every swing.
- **The solver tells six moments of a swing apart:** more of them make the search slower and find nothing else.

## Work packages

- [x] Rules in `src/rules.ts`, scenes in `src/scenes.ts`, ways in `src/prompter.ts`, checked in `tests/check.ts`
- [x] View, texts in all files of `src/lang/`
- [x] Browser tests play the third act
- [x] Both changelogs, texts for the website
- [x] `README.md` still right
- [ ] Enrico plays the ten new scenes on a computer and on a real phone

## Status log

- 2026-12-30: Phase created after Enrico chose it. The solver finds a way through all ten scenes and to every star, and none without the lamp, also when it tells 24 moments of a swing apart.

## Open items

- **Difficulty:** nobody has played the scenes by hand yet. “Skipping rope” and “Clockwork” are probably the hardest.
