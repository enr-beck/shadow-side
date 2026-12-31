# Phase 010 – Sixth act

## Scope

Until now, only the lamp decides how high a shadow is. A sixth act of ten scenes adds counterweights, so the figure changes the heights itself by where it stands.

- **Counterweights:** two things hang on one thread over two pulleys. Standing on the shadow of one lowers it and raises the other.
- **Ten scenes:** Counterweights, Ballast, Just right, By a silken thread, Light-footed, Small pull, big effect, Two wings, Between the weights, Crossed threads, In balance

Out of scope: glowing paint together with counterweights, a new mood, a sound for the pulleys.

## Decisions

- **Both stay where they are without the figure:** then players can plan, and lift something for later.
- **A constant speed of 32 units per second:** Enrico solved the trial scene with it and had no complaint. A shadow is faster by its scale, which “Small pull, big effect” is about.
- **Weights do not swing:** otherwise nobody could tell which way a shadow moves.
- **A flat area for the lamp:** the lamp moves the shadows sideways, and the weights decide the height. This also keeps the search of the solver short.
- **`npm test` checks the scenes on all cores:** with sixty scenes, one core would need too long for the time limit in CI.

## Work packages

- [x] Rules in `src/rules.ts`, scenes in `src/scenes.ts`, ways in `src/prompter.ts`, checked in `tests/check.ts` and `tests/scene.ts`
- [x] View, texts in all files of `src/lang/`
- [x] Browser tests play the sixth act
- [x] Both changelogs, texts for the website
- [x] `README.md` still right
- [ ] Enrico plays the ten new scenes on a computer and on a real phone

## Status log

- 2026-12-31: Phase created after Enrico solved a playable trial with one scene. The solver finds a way through all ten scenes and to every star, and none without the lamp. With the weights standing still, it finds no way either, except in “Light-footed”, where they are the obstacle.

## Open items

- **Difficulty:** nobody has played the scenes by hand yet, except the first. “Crossed threads” and “In balance” are probably the hardest.
- **Dead ends:** in some scenes, weights in the wrong place can only be undone by starting the scene again.
