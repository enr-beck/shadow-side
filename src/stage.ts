/* The stage: the picture of the current scene with the camera and the markers at its edges. */
import {
  arrange,
  buildPicture,
  goldStar,
  KEYHOLE,
  type Picture,
  type Pose,
  star,
} from './picture.ts';
import {
  clamp,
  FIGURE_WIDTH,
  hasSpark,
  HEIGHT,
  isDark,
  type Scene,
  type State,
  WIDTH,
} from './rules.ts';
import { $ } from './view.ts';

/* The camera looks this far ahead, as a part of the visible width, and reaches its goal at this speed */
const AHEAD = 0.12;
const CAMERA_SPEED = 5;
/* Distance of the markers from the edge */
const MARGIN = 24;

/* Point to what is outside the visible part of the stage. Drawn for the right edge. */
const marker = (kind: string, icon: string) =>
  `<g class="marker ${kind}"><path class="sign" d="M20 0L6-14A17 17 0 1 0 6 14z"/>${icon}</g>`;
const MARKERS = {
  lamp: marker(
    'to-lamp',
    '<path d="M-14 0L-9-9h10l5 9z"/><path class="bulb" d="M-9 2a5 5 0 0 0 10 0z"/>',
  ),
  door: marker('to-door', '<path d="M-11 9V-2a7 7 0 0 1 14 0V9z"/>'),
  spark: marker('to-spark', `<g transform="translate(-4 0)">${star(8)}</g>`),
  star: marker('to-star', `<g transform="translate(-4 0)">${goldStar(11)}</g>`),
  lock: marker('to-lock', `<path transform="translate(-4 -1)" d="${KEYHOLE}"/>`),
};

let picture: Picture;
let markers: Element[] = [];
/* The visible part of the stage */
let cameraX = 0;
let visible = WIDTH;

/* owned: the star of this scene was already won earlier */
export function buildStage(scene: Scene, owned: boolean) {
  const { sparks, locks = [], star } = scene.plan;
  const extra =
    MARKERS.door +
    sparks.map(() => MARKERS.spark).join('') +
    locks.map(() => MARKERS.lock).join('') +
    (star ? MARKERS.star : '') +
    MARKERS.lamp;
  picture = buildPicture($('picture'), scene, 'stage', extra);
  picture.goldStar?.classList.toggle('owned', owned);
  markers = [...picture.svg.querySelectorAll('.marker')];
}

/* passed: seconds since the last picture, null to put the camera there at once */
export function drawStage(scene: Scene, state: State, pose: Pose, passed: number | null) {
  const { plan } = scene;
  const { lampX, lampY } = state;
  const { svg } = picture;
  arrange(picture, scene, state, pose);

  /* In portrait format, the stage is higher than the screen is wide, so only a part of it fits */
  const { clientWidth, clientHeight } = svg;
  visible = clientHeight ? Math.min(WIDTH, (HEIGHT * clientWidth) / clientHeight) : WIDTH;
  const middle = state.x + FIGURE_WIDTH / 2;
  const goal = clamp(middle + pose.face * visible * AHEAD - visible / 2, 0, WIDTH - visible);
  const part = passed === null ? 1 : 1 - Math.exp(-CAMERA_SPEED * passed);
  cameraX = clamp(cameraX + (goal - cameraX) * part, 0, WIDTH - visible);
  svg.setAttribute('viewBox', `${cameraX.toFixed(2)} 0 ${visible.toFixed(2)} ${HEIGHT}`);

  const goals = [
    { x: plan.door[0], y: plan.door[1] - 35, needed: true },
    ...plan.sparks.map(([x, y], i) => ({ x, y, needed: !hasSpark(state, i) })),
    ...(plan.locks ?? []).map((lock) => ({
      x: lock[0],
      y: lock[1],
      needed: !isDark(scene, state, lock),
    })),
    ...(plan.star ? [{ x: plan.star[0], y: plan.star[1], needed: !state.star }] : []),
    { x: lampX, y: lampY, needed: true },
  ];
  markers.forEach((element, i) => {
    const to = goals[i];
    if (!to) return;
    const side = to.x < cameraX ? -1 : to.x > cameraX + visible ? 1 : 0;
    element.classList.toggle('shown', to.needed && side !== 0);
    if (!side) return;
    const x = side < 0 ? cameraX + MARGIN : cameraX + visible - MARGIN;
    element.setAttribute('transform', `translate(${x.toFixed(2)} ${to.y}) scale(${side} 1)`);
  });
}

/* Whether the whole stage is visible, without the camera */
export const seesAll = () => visible >= WIDTH - 1;

/* From a position on the screen to one on the stage */
export function onStage(clientX: number, clientY: number) {
  const { left, top, width, height } = picture.svg.getBoundingClientRect();
  return {
    x: cameraX + ((clientX - left) / width) * visible,
    y: ((clientY - top) / height) * HEIGHT,
  };
}
/* Length of a pixel on the stage */
export const pixel = () => HEIGHT / picture.svg.getBoundingClientRect().height;
