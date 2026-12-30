# Shadow Side

A game for the browser, in TypeScript without a framework and built with Vite. `README.md` has all commands and what is in which file. Keep it up to date when any of that changes.

**Read before larger changes:** `planning/plan.md` with the goal and the phases, and `planning/learnings.md` with known problems of the environment and how to avoid them.

## Branches

Always a prefix and a descriptive English name in kebab-case: `<prefix>/<what-it-does>`

- `feature/` for something new, e.g. `feature/daily-challenge`
- `fix/` for a bug, e.g. `fix/text-cut-off`
- `refactor/` for restructuring without a visible change
- `docs/` for documentation only
- `chore/` for dependencies, build and CI

This also applies to Claude sessions: use such a name instead of a preassigned one like `claude/project-thread-…`. Never commit directly to `main`: every push there is published once the checks pass.

## Language

- Names of files, classes, functions and variables are English. So are comments, commit messages and documentation.
- Texts that players see belong in `src/lang/`, never in the code, and always in every language. The only exception are the entries of the changelog.
- `CHANGELOG.de.md` is the only Markdown file in German, because the game shows it to players.

## Structure

- Rules go into `src/rules.ts`, without texts and without the page, so that `tests/check.ts` can try them quickly.
- `src/` is the root for Vite, `public/` is copied into the build unchanged, `dist/` is generated.
- All paths in the build must stay relative, because GitHub Pages shows the game in a subfolder.
- No scripts within a page, the server blocks them (`deploy/setup.sh`).
- `service-worker.js` must stay at its address, otherwise installed apps get no new version.
- Saved data goes through `src/store.ts` and is `unknown` until it has been checked. Do not make saved games unusable in passing: new fields need a default.
- `public/softcap-splash.js` is an unchanged copy from [soft-cap-brand](https://github.com/enr-beck/soft-cap-brand). Changes are made there first.

## TypeScript

- Imports end in `.ts`, because Node runs the tests directly from the source. Therefore only syntax that can be stripped: no `enum`, no `namespace`.
- No `any` and no `@ts-ignore`. `as` and `!` only where the type is certain.
- Switch off a rule of ESLint only in `eslint.config.js`, with the reason.

## Version and changelog

The game shows `CHANGELOG.md` and `CHANGELOG.de.md` under “What’s new?”.

- **Every pull request with visible changes** to the interface or the mechanics adds the next patch version at the top of both files (`0.1.14` → `0.1.15`). All others get no entry and no version, for example refactoring, tests, CI, dependencies and documentation.
- **A new minor version** only if Enrico asks for it.
- **Heading:** `## [0.1.15] - 2026-12-28 14:05 UTC - Short title`, with the time of writing (`date -u '+%F %H:%M'`). Below it, only as needed and in this order: `### Added`, `### Changed`, `### Fixed`, in German `### Neu`, `### Geändert`, `### Behoben`. Whatever was removed belongs to “Changed”.
- **Both files** have the same versions, times and groups, and the same number of entries in each group. `npm test` checks this.
- **Entries** are short and written for players, in the words of the game and without names of files or functions. They do not give away what players should discover themselves. In the English file, each entry ends with the link to the pull request, which the game leaves out.
- **Highlights:** Big new things get `<!-- highlight -->` below the heading, only in `CHANGELOG.md`: new content or ways to play, but no fixes and small conveniences. softcapgames.com shows the newest three with their title and first entry, so that entry has to make sense on its own.
- **Several open pull requests:** the one merged first keeps its number. The others fetch `main`, leave its entries unchanged and put their own on top with the next number and a new time.

## Page on softcapgames.com

The website shows a page about the game. Everything on it comes from here: `scripts/website-texts.ts` has the texts, `scripts/website.ts` takes the pictures. CI publishes both with the game, and the website fetches them every night.

If a change makes these texts wrong or adds something players should know before they start, change them in the same pull request, in both languages. Take numbers from the code instead of writing them down.

A check reminds of this: it is red if a pull request has a new entry under “Added” but leaves `scripts/website-texts.ts` unchanged. Then read the texts first, in full. Only if they still fit, add this line to the description of the pull request, with the real reason:

```
Website texts: not affected, because <reason>
```

The check only counts entries under “Added”. Think of the texts for “Changed” too, for example when the controls change.

## Planning

- `planning/plan.md`: goal, decisions and the index of phases. Larger changes get a phase file, see the skill `new-phase`. Hand-over between sessions goes through its status log, not through the old chat.
- `planning/backlog.md`: ideas without a concrete start, without numbers.
- `planning/learnings.md`: problems of the environment with cause and workaround.

## Before every commit

```bash
npm run format
npm run lint
npm run typecheck
npm test
npm run test:browser
```
