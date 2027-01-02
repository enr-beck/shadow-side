# Phase 012 – Random scenes

## Scope

Whoever has solved all acts has nothing left to play. Rolled scenes in several levels of difficulty add a large number of different ones.

- **Four levels:** easy, medium, tricky and hard, by the number of mechanics at once and of lamp moves
- **Start screen:** a row of its own below the acts leads to the levels, and each level starts a random unsolved scene
- **Buttons:** a small picture for every act, dice for the random scenes, and a raised edge for all buttons
- **Codes:** a scene fits into one short line, which the workshop in the [backlog](backlog.md) could use for links

Out of scope: rolling within the game, showing or entering codes, choosing a certain random scene, more scenes for the stock.

## Decisions

- **A stock instead of rolling in the game:** most rolled scenes are useless, and judging one takes seconds to minutes. In advance, all of them can be checked thoroughly.
- **The acts stay the main game:** random scenes are counted on their own and do not change the progress of the acts.
- **Four levels:** Enrico missed something between medium and hard in a trial with three. Mechanics and lamp moves together make the level: up to 5, 5 to 6, 7 to 8, and from 9 on.
- **Never two things at once:** every scene has a way on which the lamp only moves while the figure stands. Its jumps leave some room for mistakes, and nobody has to move the lamp while standing on silk.
- **Hints and tips from pieces:** they are put together from the scene and its way, so new scenes need no texts.
- **A small stock first:** at least ten scenes for each level, so that Enrico can try the levels before many more are rolled.

## Work packages

- [x] Codes, levels and stock, checked in `tests/check.ts`
- [x] Start screen and game, texts in all files of `src/lang/`
- [x] Browser tests
- [x] Both changelogs, texts for the website
- [x] `README.md` still right
- [ ] Enrico plays some scenes of each level

## Status log

- 2026-12-31: Phase created after three playable trials. A search found a calm way to the door and to the star of every scene, and none without the lamp. Scenes with a big short cut and those too similar to others, also of other levels, were left out. The stock has 29 easy, 30 medium, 23 tricky and 12 hard scenes. Hard ones are rare, so most of them were developed from easier ones.
- 2027-01-02: At Enrico's wish, 193 more scenes. The stock now has 86 easy, 92 medium, 75 tricky and 34 hard ones, without the mechanic of act 8.
- 2027-01-02: At Enrico's wish, 32 scenes with the sliding scenery of act 8, eight for each level, 319 in all. Their ways also work if the figure waits after every step onto a plate until everything stands still, so nobody has to hurry. Scenes with nearly the same layout were left out.

## Open items

- **Difficulty:** nobody has played the stock by hand. The levels are calculated.
- **More scenes:** the program that rolls them is not in this repository yet. It needs a clean-up first.
