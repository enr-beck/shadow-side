# Phase 003 – Stage makeover

## Scope

The stage was a plain gradient in a thin frame, and the start screen only text and numbers. The game should look like the paper theatre it talks about.

- **Theatre:** curtain, valance, floor with footlights
- **Light:** a glowing lamp, darker edges, soft trails from things to their shadows
- **Scenery and moods:** painted paper, in evening, forest and night
- **Movement:** curtain, landing, scarf, sparks, confetti
- **Start screen:** a small stage with a lamp to play with, and a picture of every scene

Out of scope: rules, controls, timing and the layout of the scenes.

## Decisions

- **The frame never covers the stage:** the figure can be anywhere on it. On phones the frame is narrow instead.
- **The curtain keeps nobody waiting:** the time runs while it opens, and the button for the next scene works at once.
- **No SVG filters on anything that moves:** they are slow on phones. Soft edges are layers, and the fibres of the paper are a still image on top.
- **Scenery stays pale:** nobody should take it for a shadow to stand on.
- **Reduced motion:** without curtain movement, confetti, burst, landing and scarf.

## Work packages

- [x] Pictures in `src/picture.ts` and `src/backdrop.ts`, for the stage and the start screen
- [x] Browser tests for curtain, landing and the lamp on the start screen
- [x] Both changelogs
- [x] `README.md` still right
- [x] Enrico has looked at it on a computer and on a real phone

## Status log

- 2026-12-30: Phase created from six proposals that Enrico chose together. With a processor slowed down four times, a picture still takes the usual 16.7 ms in a simulated phone, as before the change.
- 2026-12-30: Enrico tried it on a computer and on a real phone. Two problems in landscape format are fixed.

## Open items

- None.
