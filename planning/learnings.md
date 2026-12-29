# Learnings (problems of the environment)

Index: one line per problem. Read this file at the start of a session, a topic file only when its problem comes up.

New entry: into the topic file (problem, cause, workaround, heading `## YYYY-MM-DD · Title`), plus one line here.

## Windows → [windows.md](learnings/windows.md)

- No Python: use `node -e` or a `.mjs` file
- `package-lock.json` loses `"peer": true` lines after `npm install`: revert it
- `npm ci` fails with `EPERM` while the dev server runs, and leaves `node_modules` half empty
- `npm run test:deploy` does not run on plain Windows: CI does it
