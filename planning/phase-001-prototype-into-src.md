# Phase 001 – Shadow Side replaces the example game

## Scope

`src/` still contains the example game of the template, and Shadow Side only exists as a prototype on a single page. After this phase, the app is Shadow Side.

- **Rules and scenes:** the six scenes of the prototype with the same physics
- **View:** list of scenes, stage, lamp and figure by mouse, touch and keyboard, in German and English, for light and dark
- **Phone in portrait format:** a larger stage with a camera that follows the figure
- **Tests:** a solver for all scenes, and browser tests that play them

Out of scope: new scenes, sound, tests on real phones.

## Decisions

- **Fixed step of 1/60 s:** the physics never depend on the speed of the screen, so a solution of the solver also works in the browser.
- **SVG instead of canvas:** all colours stay in `src/style.css`.
- **Scenes have a name in the code (`id`):** solved scenes are saved under it, so scenes can be added or moved later. All of them are open from the start.
- **The solver is a test:** `tests/solver.ts` finds a way to the door with the lamp, and none without it. It treats similar positions as the same, so the second part is strong evidence but no proof.
- **Camera instead of “turn your phone”:** at 360 px, the stage is now about 300 px high instead of about 200, and 58 % of its width is visible. The full height always is, so the camera only moves sideways. It stayed clear in the screenshots of all sizes, because signs at the edge point to the lamp, the door and the missing sparks.
- **With the camera, the lamp copies the movement of the finger:** a swipe anywhere on the stage works, also while the lamp hangs outside. Where the whole stage is visible, the lamp comes to the pointer, as in the prototype.
- **Phone in landscape format:** the buttons are next to the stage, so everything fits on the screen.
- **The browser tests stop the time of the page:** they react to the position of the figure, or replay the solution of the solver and compare every action with the rules.
- **Port 4175 for the browser tests:** several games are developed at the same time, and would otherwise test each other's build.

## Work packages

- [x] Rules in `src/rules.ts`, scenes in `src/scenes.ts`, checked in `tests/check.ts`
- [x] View, texts in all files of `src/lang/`
- [x] Browser test in `tests/browser/`
- [x] Both changelogs
- [x] `README.md` still right

## Status log

- 2026-12-29: Phase created.
- 2026-12-29: The rules give exactly the same values as the prototype in 3.2 million random steps over all six scenes.
- 2026-12-29: All work packages done. `npm test` solves all six scenes in under a second, 41 browser tests pass on desktop and phone size.

## Open items

- Nobody has played it on a real phone yet, see the backlog.
