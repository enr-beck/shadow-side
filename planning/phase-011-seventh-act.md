# Phase 011 – Seventh act

## Scope

Until now, a shadow always carries as a whole. A seventh act of ten scenes adds candles, whose light wipes out a part of it.

- **Candles:** a round light at a fixed place of the wall. Shadows of things do not carry in it, and thorns do no harm there.
- **Ten scenes:** Candlelight, Chandelier, Two lights, In the safety of light, Two guards, Above the flames, Flickering, Down into the light, Lit twice, Festival of lights

Out of scope: candles that move, go out or can be lit, candles together with glowing paint, a new mood, a sound for the candles.

## Decisions

- **Only the lit part is gone:** the trial compared this with a shadow that vanishes as a whole on touch. This way, there are more ways through, and everybody sees what still carries.
- **No round collision:** only the top edge of a shadow carries, so the light simply cuts it into pieces.
- **Never two things at once:** Enrico finds it hard to jump and move the lamp at the same time. So every scene has a way on which the lamp only moves while the figure stands still. The stars may ask for more.
- **Ledges stay:** otherwise a candle at a ledge would just be a gap.

## Work packages

- [x] Rules in `src/rules.ts`, scenes in `src/scenes.ts`, ways in `src/prompter.ts`, checked in `tests/check.ts` and `tests/scene.ts`
- [x] View, texts in all files of `src/lang/`
- [x] Browser tests play the seventh act
- [x] Both changelogs, texts for the website
- [x] `README.md` still right
- [ ] Enrico plays the ten new scenes on a computer and on a real phone

## Status log

- 2026-12-31: Phase created after Enrico solved a playable trial with the first scene and wanted an act of it. The solver finds a way through all ten scenes and to every star, and none without the lamp.

## Open items

- **Difficulty:** nobody has played the scenes by hand yet, except the first. “Flickering” and “Down into the light” are probably the hardest, because the shadow moves by itself there.
