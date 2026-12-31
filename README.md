# Shadow Side

[![CI](https://github.com/enr-beck/shadow-side/actions/workflows/ci.yml/badge.svg)](https://github.com/enr-beck/shadow-side/actions/workflows/ci.yml)

A platform game in a paper theatre. You can only stand on shadows. Move the lamp, and all shadows move the other way, so you build your path to the door with light. The German title is *Schattenseite*.

**[Play it in your browser](https://shadow-side.softcapgames.com/)**, on a computer or a phone.

The scenes are grouped into acts, and each act brings something new, such as locks, silk, pendulums, a mirror, glowing paint, counterweights, candles or sliding scenery. Every scene hides a golden star, and the prompter helps whoever gets stuck. Besides the acts, there are random scenes in several levels of difficulty.

It is available in English and German and starts in the preferred language of your browser. It can be installed as an app and then also runs without a network.

## Development

You need Node.js 22.18 or newer.

```bash
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm run build` | Builds the game into `dist`, and the way there from the old address into `dist-move` |
| `npm run lint` | Checks the code with ESLint |
| `npm run typecheck` | Checks the types, also of the tests and of the service worker |
| `npm test` | Checks rules and texts, both changelogs, and names that have to match in several files |
| `npm run test:browser` | Builds the game and plays it in a browser, on desktop and phone size (once before: `npx playwright install chromium`) |
| `npm run test:deploy` | Checks publishing on the server, also with Caddy if `CADDY` is the path to it. Needs Linux |
| `npm run icons` | Draws the app icons again from `scripts/icon.svg` |
| `npm run website` | Puts texts and pictures for softcapgames.com into `dist`, after `npm run build` |
| `npm run format` | Formats the code |

Every push is checked, and every pull request also for whether the texts for the website were thought of. On `main`, the checked build is then published, see [Publishing](#publishing). The page of the run on GitHub shows the results of the browser tests, with the errors of failed ones, and what was published. The conventions for branches, names and the changelog are in [CLAUDE.md](CLAUDE.md).

| File | Content |
|---|---|
| `src/index.html`, `src/style.css` | The page and all colours |
| `src/main.ts` | Start screen with the acts and their scenes, and entry point |
| `src/view.ts` | Finds elements of the page and switches between its views |
| `src/scenes.ts`, `src/rules.ts` | The scenes as data, and the rules in steps of 1/60 s |
| `src/game.ts`, `src/stage.ts` | The game on the page with its time and all input, and the stage with its camera and markers |
| `src/prompter.ts` | The start of a way through every scene, which the pale figure shows |
| `src/random.ts`, `src/stock.ts` | The random scenes with their levels, hints and tips, and their stock |
| `src/code.ts` | A whole scene as a short code, for the stock |
| `src/picture.ts`, `src/backdrop.ts` | The drawing of a scene, also for the small pictures, and the painted scenery behind it |
| `src/posters.ts` | The small pictures on the buttons of the acts and levels |
| `src/hero.ts`, `src/confetti.ts` | The small stage on the start screen, and the confetti |
| `src/art/`, `src/fonts.css` | Pictures around the stage, such as valance, floor, audience and the wall outside, and the font |
| `src/sound.ts`, `src/music.ts` | All sounds, calculated instead of recorded, and the piece of the music box as notes |
| `src/finale.ts`, `src/finale-worker.ts` | The sound at the end of a scene and of an act, calculated in a worker |
| `tests/check.ts`, `tests/scene.ts` | What `npm test` checks, and its checks of a single scene, which run at the same time on all cores |
| `tests/stars.ts` | A way to the star of every random scene, for `npm test` |
| `tests/solver.ts` | Searches for a way to the door, for `npm test` and the browser tests |
| `src/lang/`, `src/i18n.ts` | All texts, one file per language, and the choice of language |
| `src/store.ts` | What the browser remembers |
| `src/changelog.ts`, `src/whats-new.ts` | Reads the changelog, and shows it under “What’s new?” |
| `src/pwa.ts`, `src/service-worker.ts` | Installable app, offline copy and notice about new versions |
| `src/address.ts` | Address of the game, imprint and privacy notice |
| `src/move/`, `src/transfer.ts`, `src/arrival.ts` | What the old address shows, and how the progress gets to the new one and is taken over there |
| `public/softcap-splash.js` | The intro of Soft Cap Games, an unchanged copy from [soft-cap-brand](https://github.com/enr-beck/soft-cap-brand) |
| `scripts/website.ts`, `scripts/website-texts.ts` | Pictures and texts for the page about the game on softcapgames.com |
| `scripts/website-reminder.ts` | Reminds of these texts when a pull request adds something to the changelog |
| `deploy/` | Setup of the server, and publishing there |
| `planning/` | Goal and phases, backlog, known problems of the environment |
| `planning/prototype/` | The first playable version, a single page in German, and the check of its levels |

**Adding a scene:** add it in `src/scenes.ts` with one of the moods, and its name, hint and clearer tip in all files of `src/lang/`. The start of a way for the prompter goes into `src/prompter.ts`. An act always has as many scenes as `ACT` says, its topic is in `acts` in all files of `src/lang/`, and the small picture on its button in `src/posters.ts`. Hang its star in a place that is hard to reach and not on the usual way. `npm test` then reports if a scene or its star cannot be solved, if it can be solved without moving the lamp, or if the prompter leads nowhere. The solver reacts faster than people, so also play it yourself.

A thing with `swing` becomes a pendulum. The shadow is given for the middle of its swing.

A scene with `mirror` has an upright mirror at a side of the lamp's area. Things with `mirrored` then cast a second shadow, which moves sideways against the first. The two meet when the lamp is at the mirror.

A scene with `paint` has glowing paint on that part of the wall. When the lamp moves on after a short rest, every shadow leaves a print there, which stays for three seconds. `npm test` does not check whether a scene needs the paint, so try it without.

Two things in `weights` hang on one thread. While the figure stands on the shadow of one of them, it sinks and the other one rises, within the limits given there. Counterweights make the search of the solver longer, so give such scenes a flat area for the lamp.

`candles` light round spots of the wall. There, shadows of things do not carry and thorns do no harm, while ledges stay. `npm test` checks that nobody has to jump and move the lamp at once in such a scene.

`plates` lie on ledges, and every step on one sends its things along their `rail` between the wall and the lamp, which changes the size, speed and place of their shadows. Things on a rail cannot swing or hang on a thread with a counterweight. Here, too, nobody has to jump and move the lamp at once.

**Random scenes** are not rolled in the game. They come from a stock in `src/stock.ts`, where each one has an id, its code and a calm way to the door, on which the lamp only moves while the figure stands. The game puts their names, hints and tips together from pieces in `src/lang/`. New ones go to the end of their level, together with a way to their star in `tests/stars.ts`. Ids must not change, because solved scenes are saved under them. `npm test` plays all ways and checks that every scene fits its level in `LEVELS` and needs the lamp. After a change to the rules, it reports the scenes that no longer work. The program that rolls scenes is not in this repository.

**Adding a language:** copy `src/lang/en.ts`, translate it, add a manifest in `public`, and add the language in `src/lang/index.ts`. The type check and `npm test` report anything missing. “What’s new?” then shows the English changelog.

**TypeScript twice:** `tsc` is TypeScript 7 (`@typescript/native`). ESLint cannot use it yet, so the package `typescript` is version 6. Once typescript-eslint supports version 7, one of them is enough.

## Publishing

Along with the game, CI publishes `website/`: texts, pictures and highlights for the page about the game on [softcapgames.com](https://www.softcapgames.com/), which fetches them every night. With the secret `WEBSITE_TOKEN`, CI also starts that right after publishing, see [there](https://github.com/enr-beck/softcapgames-website#pages-of-the-games).

**GitHub Pages:** switch it on once, under Settings → Pages → Source: GitHub Actions, or with

```bash
gh api -X POST repos/enr-beck/shadow-side/pages -f build_type=workflow
```

From the next push to `main` on, <https://enr-beck.github.io/shadow-side/> shows the game, or with `MOVED` the way to the new address, see below. A private repository needs a paid plan for this.

**Own server:** the game runs at <https://shadow-side.softcapgames.com/>, behind the Caddy of [quadrant-reign](https://github.com/enr-beck/quadrant-reign). With `MOVED`, the old address <https://enr-beck.github.io/shadow-side/> forwards browsers there and takes the progress along. The installed app of the old address explains the move instead. Setting it up, once:

1. **DNS:** `shadow-side.softcapgames.com` gets an A record with the address of the server.
2. **Server:** the key belongs only to GitHub Actions and may only publish this game.

   ```bash
   ssh-keygen -t ed25519 -N "" -C shadow-side-deploy -f deploy_key
   scp deploy/setup.sh root@<server>:/root/shadow-side-setup.sh
   scp deploy_key.pub root@<server>:/root/shadow-side_deploy_key.pub
   ssh root@<server> bash /root/shadow-side-setup.sh /root/shadow-side_deploy_key.pub
   ```

3. **GitHub**, under Settings → Secrets and variables → Actions:

   | Name | Kind | Content |
   |---|---|---|
   | `GAME_HOST` | variable | address of the server |
   | `GAME_SSH_KEY` | secret | content of `deploy_key`, delete the file afterwards |
   | `GAME_KNOWN_HOSTS` | secret | output of `ssh-keyscan -t ed25519 <server>`; compare the fingerprint with the known one first |
   | `MOVED` | variable | `true` as soon as the game works at the new address and softcapgames.com links to it. Until then, the game also stays at the old address |

4. Actions → CI → Run workflow, after each change to these settings.

After a change to `deploy/setup.sh`, copy it to the server and run it there again with the same public key.
