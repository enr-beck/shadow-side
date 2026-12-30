# Phase 002 – More scenes

## Scope

Six scenes are over quickly, and most of them show one idea only once. Four more scenes let players use what they have learned in new ways.

- **The fan:** three shadows in one place, pulled apart into steps by their different speeds
- **Tide of thorns:** thorns that have to pass below the figure
- **Leap into the void:** the shadow has to catch a falling figure, and a spark hangs below the way
- **Raise the curtain:** a ride behind thorns that have to be lifted before the end

Out of scope: new shapes, new rules, changes to the first six scenes.

## Decisions

- **No new shapes:** the four ideas work with crates, books and thorns. Slopes and round objects would need a different collision and stay in the backlog.
- **Before the finale:** “Final curtain” stays the last scene. Solved scenes are saved by name, so existing progress stays valid.
- **A slow solver as a check for people:** besides `npm test`, the new scenes were also solved with only one decision every 0.37 s instead of every 0.13 s. This does not replace playing them.

## Work packages

- [x] Scenes in `src/scenes.ts`, checked in `tests/check.ts`
- [x] Texts in all files of `src/lang/`
- [x] Browser tests play all ten scenes
- [x] Both changelogs
- [x] `README.md` still right
- [x] Enrico plays all ten scenes on a computer and on a real phone

## Status log

- 2026-12-30: Phase created. Four scenes added, the solver finds a way through all ten, and none without the lamp. 41 browser tests pass on desktop and phone size.
- 2026-12-30: Enrico played all ten scenes on a computer and found none too hard. Played on a real phone, too.

## Open items

- “Tide of thorns” has a second, daring way: a jump over the thorns while they rush past. It stays in for people who like to experiment.
- “Thorns” (scene 4) is the only scene that the slow solver does not solve. It may be too hard for people, so watch it while playing.
