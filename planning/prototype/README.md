# Prototype

The first playable version: 6 scenes with lifts, thorns and sparks. It is one page without a build, open `index.html` in a browser. It was made to try the idea, so it does not follow the rules in `CLAUDE.md` and is not part of the build, the linting or the formatting.

`check.cjs` plays every scene with a search and also checks that no scene can be finished without moving the lamp:

```bash
node planning/prototype/check.cjs planning/prototype/index.html
```
