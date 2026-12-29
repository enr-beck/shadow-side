# Browser Game Template

Template for new browser games of Soft Cap Games, made from what has proven itself in [not-next-to-kevin](https://github.com/enr-beck/not-next-to-kevin), [ministry-of-everything](https://github.com/enr-beck/ministry-of-everything), [forge-table](https://github.com/enr-beck/forge-table) and [quadrant-reign](https://github.com/enr-beck/quadrant-reign). It contains a tiny game, so that everything around it can be seen working:

- TypeScript without a framework, built with Vite, checked with ESLint and Prettier
- Installable app that runs offline and points out new versions, but not during a round
- English and German, “What’s new?” from the changelogs, intro of Soft Cap Games
- Tests of the rules with Node, and of the built game with Playwright on desktop and phone size
- CI that publishes exactly the checked build on GitHub Pages and on the own server
- `CLAUDE.md`, planning in phases and grouped updates by Dependabot

## Starting a new game

1. “Use this template” on GitHub, or

   ```bash
   gh repo create enr-beck/my-game --template enr-beck/browser-game-template --public --clone
   ```

2. Give it its name. The short name becomes the address, the English and the German title are shown in the game:

   ```bash
   npm install
   npm run setup -- my-game "My Game" "Mein Spiel"
   ```

   This changes all files, puts a README for the game in place of this one and removes itself.

3. Switch on GitHub Pages, see [Publishing](#publishing), then commit and push.
4. Fill in `README.md` and `planning/plan.md`, draw `scripts/icon.svg` and run `npm run icons`. Then replace the example game in `src/rules.ts` and `src/game.ts`.

There is no license, choose one per game. A file `LICENSE` is added to `licenses.txt` in the build by itself.

## Development

You need Node.js 22.18 or newer.

```bash
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm run build` | Builds the game into `dist` |
| `npm run lint` | Checks the code with ESLint |
| `npm run typecheck` | Checks the types, also of the tests and of the service worker |
| `npm test` | Checks rules and texts, both changelogs, and names that have to match in several files |
| `npm run test:browser` | Builds the game and plays it in a browser, on desktop and phone size (once before: `npx playwright install chromium`) |
| `npm run test:deploy` | Checks publishing on the server, also with Caddy if `CADDY` is the path to it. Needs Linux |
| `npm run icons` | Draws the app icons again from `scripts/icon.svg` |
| `npm run format` | Formats the code |

Every push is checked. On `main`, the checked build is then published, see [Publishing](#publishing). The conventions for branches, names and the changelog are in [CLAUDE.md](CLAUDE.md).

| File | Content |
|---|---|
| `src/index.html`, `src/style.css` | The page and all colours, for light and dark |
| `src/main.ts` | Start screen and entry point |
| `src/rules.ts`, `src/game.ts` | The rules, and the game on the page |
| `src/lang/`, `src/i18n.ts` | All texts, one file per language, and the choice of language |
| `src/store.ts` | What the browser remembers |
| `src/changelog.ts`, `src/whats-new.ts` | Reads the changelog, and shows it under “What’s new?” |
| `src/pwa.ts`, `src/service-worker.ts` | Installable app, offline copy and notice about new versions |
| `src/address.ts` | Address of the game, imprint and privacy notice |
| `public/softcap-splash.js` | The intro of Soft Cap Games, an unchanged copy from [soft-cap-brand](https://github.com/enr-beck/soft-cap-brand) |
| `deploy/` | Setup of the server, and publishing there |
| `planning/` | Goal and phases, backlog, known problems of the environment |

**Adding a language:** copy `src/lang/en.ts`, translate it, add a manifest in `public`, and add the language in `src/lang/index.ts`. The type check and `npm test` report anything missing. “What’s new?” then shows the English changelog.

**TypeScript twice:** `tsc` is TypeScript 7 (`@typescript/native`). ESLint cannot use it yet, so the package `typescript` is version 6. Once typescript-eslint supports version 7, one of them is enough.

## Publishing

**GitHub Pages:** switch it on once, under Settings → Pages → Source: GitHub Actions, or with

```bash
gh api -X POST repos/enr-beck/browser-game-template/pages -f build_type=workflow
```

From the next push to `main` on, the game is at <https://enr-beck.github.io/browser-game-template/>. A private repository needs a paid plan for this.

**Own server:** the game then also runs at <https://browser-game-template.softcapgames.com/>, behind the Caddy of [quadrant-reign](https://github.com/enr-beck/quadrant-reign). Setting it up, once:

1. **DNS:** `browser-game-template.softcapgames.com` gets an A record with the address of the server.
2. **Server:** the key belongs only to GitHub Actions and may only publish this game.

   ```bash
   ssh-keygen -t ed25519 -N "" -C browser-game-template-deploy -f deploy_key
   scp deploy/setup.sh root@<server>:/root/browser-game-template-setup.sh
   scp deploy_key.pub root@<server>:/root/browser-game-template_deploy_key.pub
   ssh root@<server> bash /root/browser-game-template-setup.sh /root/browser-game-template_deploy_key.pub
   ```

3. **GitHub**, under Settings → Secrets and variables → Actions:

   | Name | Kind | Content |
   |---|---|---|
   | `GAME_HOST` | variable | address of the server |
   | `GAME_SSH_KEY` | secret | content of `deploy_key`, delete the file afterwards |
   | `GAME_KNOWN_HOSTS` | secret | output of `ssh-keyscan -t ed25519 <server>`; compare the fingerprint with the known one first |

4. Actions → CI → Run workflow, after each change to these settings.

After a change to `deploy/setup.sh`, copy it to the server and run it there again with the same public key.
