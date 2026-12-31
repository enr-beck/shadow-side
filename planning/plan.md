# Plan

## Goal

A platform game for people who like to experiment. Only shadows carry the player, and moving the lamp moves them all at once. The fun is in handling two things together: the figure and the light.

## Decisions

- **Shadows are rectangles:** a rectangle in front of a wall casts a rectangle, so shadows and collisions stay exact and simple.
- **Shadows can be jumped through from below:** a moving shadow can then never crush the player.
- **Lamp has a limited area and speed:** otherwise one shadow could carry the player anywhere.

## Phase index

One file per phase, created with the skill `new-phase`. Small changes need none.

| No. | File | Goal | Status |
|---|---|---|---|
| 001 | [phase-001-prototype-into-src.md](phase-001-prototype-into-src.md) | Shadow Side replaces the example game | done |
| 002 | [phase-002-more-scenes.md](phase-002-more-scenes.md) | Four more scenes with the existing shapes | done |
| 003 | [phase-003-stage-makeover.md](phase-003-stage-makeover.md) | A real theatre: light, scenery, moods, movement, start screen | done |
| 004 | [phase-004-second-act.md](phase-004-second-act.md) | Ten more scenes with locks and silk | in progress |
| 005 | [phase-005-stars-and-sound.md](phase-005-stars-and-sound.md) | A golden star in every scene, sounds and a music box | in progress |
| 006 | [phase-006-prompter.md](phase-006-prompter.md) | Clearer hints after several falls, and a pale figure that shows the start | in progress |
| 007 | [phase-007-third-act.md](phase-007-third-act.md) | Ten more scenes around a pendulum | in progress |
| 008 | [phase-008-fourth-act.md](phase-008-fourth-act.md) | Ten more scenes around a mirror | in progress |
| 009 | [phase-009-fifth-act.md](phase-009-fifth-act.md) | Ten more scenes around glowing paint | in progress |
| 010 | [phase-010-sixth-act.md](phase-010-sixth-act.md) | Ten more scenes around counterweights | in progress |
| 011 | [phase-011-seventh-act.md](phase-011-seventh-act.md) | Ten more scenes around candles | in progress |
| 012 | [phase-012-random-scenes.md](phase-012-random-scenes.md) | Random scenes in four levels of difficulty | in progress |
| 013 | [phase-013-eighth-act.md](phase-013-eighth-act.md) | Ten more scenes around sliding scenery | in progress |
| 014 | [phase-014-theatre-look.md](phase-014-theatre-look.md) | Start screen outside the theatre, game in its dark hall | in progress |
