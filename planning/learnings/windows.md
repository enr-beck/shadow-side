# Learnings: Windows

Index: [learnings.md](../learnings.md). Taken over from earlier projects.

## 2026-12-18 · No Python, use Node for helper scripts

- **Problem:** `python - <<'EOF' …` fails, Windows only offers the alias of the Microsoft Store.
- **Workaround:** `node -e` or a `.mjs` file for scripted changes.

## 2026-12-18 · npm drops `"peer": true` lines from package-lock.json

- **Cause:** another npm version writes the lockfile slightly differently, no packages change.
- **Workaround:** harmless, `npm ci` accepts it. Revert the lockfile if nothing else changed.

## 2026-12-22 · `npm ci` empties `node_modules` while the dev server runs

- **Cause:** `npm ci` deletes `node_modules` first and then fails with `EPERM` on a file that Vite keeps open.
- **Workaround:** stop `npm run dev` before `npm ci`. To repair: stop it, then `npm ci`.

## 2026-12-29 · `npm run test:deploy` needs Linux

- **Cause:** `deploy/deploy.sh` uses `flock` and `mv -T`, which Git Bash does not have or handles differently.
- **Workaround:** leave it to CI, which also checks the site with a real Caddy.
