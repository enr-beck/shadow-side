---
name: new-phase
description: Start a new phase - pick the next phase number, create planning/phase-NNN-<shortname>.md from the template below and add a row to the phase index in planning/plan.md. Use before a larger change, or when the user says "new phase", "neue Phase", "plan a phase".
argument-hint: "<shortname> [title]"
---

# Start a new phase

Arguments: `$ARGUMENTS` (shortname in kebab-case, e.g. `daily-challenge`; optional title).

## Number
- Highest number from `ls planning/phase-*.md | tail -1`, plus one (do not read `plan.md` for this). Three digits: `planning/phase-NNN-<shortname>.md`.
- No numbers for mere ideas: those go unnumbered into `planning/backlog.md`.

## Clarify content
Before writing the file, settle goal, scope and open decisions with the user (ask rather than guess). Read only the affected backlog entries (`grep -n` in `planning/backlog.md`, then `sed -n a,bp`). Look at code only with `grep -n` for names, never whole files – reading code properly belongs to the implementation, not to creating the phase.

## Template (English; this template is enough, do not read an old phase file as a model)

```markdown
# Phase NNN – <Title>

## Scope
<What is missing today and why it matters, 1–2 sentences.>

- **<Part>:** <what>

Out of scope: <deliberately left out>.

## Decisions
- **<Topic>:** <decision and reason>

## Work packages
- [ ] Rules in `src/rules.ts`, checked in `tests/check.ts`
- [ ] View, texts in all files of `src/lang/`
- [ ] Browser test in `tests/browser/`
- [ ] Both changelogs, if players notice the change (`CLAUDE.md`)
- [ ] `README.md` still right

## Status log
- YYYY-MM-DD: Phase created.

## Open items
- <…>
```

## plan.md
Add one row at the end of the table under `## Phase index` (find it with `grep -n '^## ' planning/plan.md`, read only that section with `sed -n a,bp`):

```markdown
| NNN | [phase-NNN-<shortname>.md](phase-NNN-<shortname>.md) | <short description> | in progress |
```

If the phase picks up backlog entries: remove them from their section in `planning/backlog.md` and add them under `## Done and discarded` with "→ Phase NNN" (find both places with `grep -n`).

## During and after
- Tick work packages; status log with date and test result.
- On completion: status `done` in the `plan.md` row.
