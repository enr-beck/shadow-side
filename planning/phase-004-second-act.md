# Phase 004 – Second act

## Scope

Enrico found none of the ten scenes too hard, and the game is over quickly. A second act of ten scenes brings two new ideas that need no further button, because walking, jumping and the lamp already keep both thumbs busy.

- **Lock:** the door is only open while a shadow lies on the lock
- **Silk:** its shadow carries for a second, then tears, and is whole again after a while
- **Ten scenes:** Keyhole, Silk, Back to the beginning, Two locks, Lock of thorns, Hasty sparks, Relay race, Gate of thorns, Patience, Grand finale
- **Acts:** headings on the start screen, applause after each act, and a fourth mood, morning by the sea

Out of scope: changes to the first ten scenes, and the ideas in the backlog (stars, sound, pendulum, prompter, workshop).

## Decisions

- **Ten scenes instead of six:** Enrico asked for as many as in the first act.
- **A lock does not stay open:** otherwise it would be a spark that a shadow collects. This way, the lamp has two jobs one after the other.
- **Silk tears from the first touch on:** counting only the time on it would let players hop across without end.
- **Silk comes back:** a scene never becomes unsolvable without a restart.
- **Acts have a fixed length (`ACT`):** solved scenes are still saved by name, so existing progress stays valid.

## Work packages

- [x] Rules in `src/rules.ts`, scenes in `src/scenes.ts`, checked in `tests/check.ts`
- [x] View, texts in all files of `src/lang/`
- [x] Browser tests play both acts
- [x] Both changelogs, texts and pictures for the website
- [x] `README.md` still right
- [ ] Enrico plays the ten new scenes on a computer and on a real phone

## Status log

- 2026-12-30: Phase created after Enrico chose it from several ideas. The solver finds a way through all ten scenes, also with only one decision every 0.37 s, and none without the lamp. The browser tests pass on desktop and phone size.
- 2026-12-30: Merged and published. Enrico has solved scenes 17 and 18 and finds “Relay race” rather challenging, which is fine for the second act. The lock in “Patience” now has room for the lamp in the corner.

## Open items

- **Time of silk:** one second is a guess, to be set after playing.
- **Phone in portrait format:** in some scenes, the lock is outside the picture when the figure is at the door. A sign at the edge shows it until a shadow lies on it.
