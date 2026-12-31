/* Checks one scene, in a worker of tests/check.ts. The solver needs a while for it. */
import assert from 'node:assert/strict';
import { workerData } from 'node:worker_threads';
import { ACTION, inputFor, readWay, WAYS } from '../src/prompter.ts';
import { begin, HEIGHT, isPressed, PLATE, readScene, tick, WIDTH } from '../src/rules.ts';
import { type Plan, type SceneId, SCENES } from '../src/scenes.ts';
import { solve } from './solver.ts';

const plan: Plan | undefined = SCENES.find(({ id }) => id === workerData);
assert.ok(plan, `There is no scene ${workerData}`);
const scene = readScene(plan);
const solution = solve(plan, true);
assert.ok(solution, `${plan.id}: cannot be solved`);
let state = begin(scene);
for (const { action } of solution)
  for (let i = 0; i < ACTION && !state.solved; i++)
    state = tick(scene, state, inputFor(action, state, i));
assert.ok(state.solved, `${plan.id}: the solution does not lead to the door`);
assert.equal(solve(plan, false), null, `${plan.id}: can be solved without the lamp`);
/* The mirror hangs at a side of the area, so the lamp never gets behind it */
const { mirror, area, things } = plan;
assert.ok(mirror === undefined || mirror <= area[0] || mirror >= area[2], plan.id);
assert.equal(
  mirror !== undefined,
  things.some((t) => t.mirrored),
  plan.id,
);
/* The paint is on the stage */
const { paint } = plan;
if (paint) assert.ok(paint[0] + paint[2] <= WIDTH && paint[1] + paint[3] <= HEIGHT, plan.id);
for (const { pair, rise, sink } of plan.weights ?? []) {
  assert.ok(rise >= 0 && sink >= 0 && rise + sink > 0, plan.id);
  assert.ok(pair[0] !== pair[1], plan.id);
  for (const i of pair) assert.ok(things[i] && !things[i].swing, `${plan.id}: thing ${i}`);
}
/* Jumping and moving the lamp at once is hard, so among candles nobody has to. They also matter, and never light
   a lock, which could not get dark then. */
if (plan.candles) {
  assert.ok(
    solve(plan, true, { calm: true }),
    `${plan.id}: only for those who do two things at once`,
  );
  const { candles, ...unlit } = plan;
  const easy = solve(unlit, true, { calm: true });
  let lit = begin(scene);
  for (const { action } of easy ?? [])
    for (let i = 0; i < ACTION && !lit.lost && !lit.solved; i++)
      lit = tick(scene, lit, inputFor(action, lit, i));
  assert.ok(!lit.solved, `${plan.id}: the candles make no difference`);
  for (const [x, y] of plan.locks ?? [])
    for (const [cx, cy, radius] of candles)
      assert.ok(Math.hypot(x - cx, y - cy) > radius, `${plan.id}: a candle lights a lock`);
}
/* The same goes for plates. They lie on ledges and move things on rails, and the figure does not start on one. */
const { plates } = plan;
assert.equal(
  plates !== undefined,
  things.some((t) => t.rail),
  plan.id,
);
if (plates) {
  assert.ok(
    solve(plan, true, { calm: true }),
    `${plan.id}: only for those who do two things at once`,
  );
  assert.equal(
    solve({ ...plan, plates: [] }, true, { calm: true }),
    null,
    `${plan.id}: the plates make no difference`,
  );
  for (const { at, moves } of plates) {
    const [x, y] = at;
    assert.ok(
      plan.ledges.some(([left, top, w]) => top === y && x - PLATE >= left && x + PLATE <= left + w),
      `${plan.id}: a plate in the air`,
    );
    assert.ok(moves.length && moves.every((i) => things[i]?.rail), `${plan.id}: moves nothing`);
    assert.ok(!isPressed(scene, begin(scene), at), `${plan.id}: starts on a plate`);
  }
  things.forEach(({ rail, scale, swing }, i) => {
    if (!rail) return;
    assert.ok(rail > 1 && rail !== scale && !swing, `${plan.id}: thing ${i}`);
    assert.ok(!plan.weights?.some(({ pair }) => pair.includes(i)), `${plan.id}: thing ${i}`);
    assert.ok(
      plates.some(({ moves }) => moves.includes(i)),
      `${plan.id}: nothing moves thing ${i}`,
    );
  });
}
/* The solver treats the star like one more spark */
assert.ok(plan.star, `${plan.id}: no star`);
assert.ok(!state.star, `${plan.id}: the star hangs on the usual way`);
const withStar = { ...plan, sparks: [...plan.sparks, plan.star] };
assert.ok(solve(withStar, true), `${plan.id}: the star cannot be reached`);
/* What the prompter shows: only the start, and the rest has to be possible from there */
let shown = begin(scene);
for (const action of readWay(WAYS[plan.id as SceneId]))
  for (let i = 0; i < ACTION; i++) {
    shown = tick(scene, shown, inputFor(action, shown, i));
    assert.ok(!shown.lost && !shown.solved, `${plan.id}: the prompter goes too far`);
  }
assert.ok(shown.on >= 0, `${plan.id}: the prompter stops in the air`);
assert.ok(!shown.star, `${plan.id}: the prompter gives the star away`);
assert.ok(solve(plan, true, { from: shown }), `${plan.id}: the prompter leads into a dead end`);
