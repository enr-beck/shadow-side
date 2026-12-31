/* The small stage on the start screen. The lamp follows the pointer, so it shows what the game is about:
   the shadow moves the other way. */
import { arrange, buildPicture, calm } from './picture.ts';
import { begin, clamp, readScene, WIDTH } from './rules.ts';
import type { Plan } from './scenes.ts';
import { $ } from './view.ts';

/* Only this part of the height is visible */
const TOP = 0;
const VISIBLE = 380;
const PLAN: Plan = {
  id: 'hero',
  mood: 'evening',
  lamp: [300, 90],
  area: [120, 60, 840, 120],
  ledges: [
    [40, 340, 200, 24],
    [740, 340, 180, 24],
  ],
  start: [110, 340],
  door: [850, 340],
  things: [{ kind: 'book', shadow: [420, 340, 130, 28], scale: 1.5 }],
  sparks: [],
};

export function prepareHero() {
  const hero = $('hero');
  const scene = readScene(PLAN);
  const state = begin(scene);
  const parts = buildPicture($('hero-picture'), scene, PLAN.id);
  parts.svg.setAttribute('viewBox', `0 ${TOP} ${WIDTH} ${VISIBLE}`);
  const [left, top, right, bottom] = PLAN.area;
  const draw = () => arrange(parts, scene, state, calm());
  hero.onpointermove = (e) => {
    const box = parts.svg.getBoundingClientRect();
    state.lampX = clamp(((e.clientX - box.left) / box.width) * WIDTH, left, right);
    state.lampY = clamp(TOP + ((e.clientY - box.top) / box.height) * VISIBLE, top, bottom);
    draw();
  };
  draw();
}
