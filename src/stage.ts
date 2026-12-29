/* Draws a scene as SVG. All colours are in src/style.css. */
import {
  begin,
  type Box,
  clamp,
  FIGURE_WIDTH,
  hasSpark,
  HEIGHT,
  isOpen,
  type Scene,
  shadowOf,
  type State,
  WIDTH,
} from './rules.ts';
import type { Thing } from './scenes.ts';
import { $ } from './view.ts';

/* The camera looks this far ahead, as a part of the visible width, and reaches its goal at this speed */
const AHEAD = 0.12;
const CAMERA_SPEED = 5;
/* Distance of the markers from the edge */
const MARGIN = 24;

/* What the figure looks like, apart from its position */
export interface Pose {
  face: 1 | -1;
  walking: boolean;
  /* Moves the legs */
  stride: number;
  /* From 0 to 1 while the figure vanishes after a fall */
  gone: number;
}

const rect = (kind: string, { x, y, w, h }: Box, radius = 0) =>
  `<rect class="${kind}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}"/>`;

function star(size: number) {
  const points = Array.from({ length: 8 }, (_, i) => {
    const r = i % 2 ? size * 0.4 : size * 1.25;
    const angle = (i * Math.PI) / 4;
    return `${(Math.cos(angle) * r).toFixed(1)} ${(Math.sin(angle) * r).toFixed(1)}`;
  });
  return `<path d="M${points.join('L')}z"/>`;
}

/* A row of spikes, or two rows back to back if the thorns are upright */
function spikes(w: number, h: number) {
  const upright = h > w;
  const length = upright ? h : w;
  const count = Math.max(3, Math.round(length / (Math.min(w, h) * 0.6)));
  const step = length / count;
  return Array.from({ length: count }, (_, i) => {
    const [a, b, c] = [i * step, (i + 0.5) * step, (i + 1) * step];
    return upright
      ? `M${w / 2} ${a}L${w} ${b} ${w / 2} ${c} 0 ${b}z`
      : `M${a} ${h}L${b} 0 ${c} ${h}z`;
  }).join('');
}

function thing({ kind }: Thing, { x, y, w, h }: Box) {
  const end = kind === 'thorns' ? h / 2 : 0;
  const strings = `<path class="string" d="M${w * 0.2} ${-y}V${end}M${w * 0.8} ${-y}V${end}"/>`;
  const shapes = {
    thorns: `<path class="thorns" d="${spikes(w, h)}"/>`,
    book:
      rect('book', { x: 0, y: 0, w, h }, 3) +
      rect('paper', { x: 4, y: h * 0.22, w: w - 4, h: h * 0.56 }, 1) +
      rect('page', { x: 6, y: h * 0.48, w: w - 6, h: 1.5 }),
    crate:
      rect('crate', { x: 0, y: 0, w, h }, 2) +
      `<path class="boards" d="M2 2H${w - 2}V${h - 2}H2zL${w - 2} ${h - 2}"/>`,
  };
  return `<g transform="translate(${x} ${y})">${strings}${shapes[kind]}</g>`;
}

/* Around its top left corner, because only its position changes */
function shadow({ kind }: Thing, { w, h }: Box) {
  const shape =
    kind === 'thorns'
      ? `<path class="thorn-shadow" d="${spikes(w, h)}"/>`
      : rect('blur', { x: -5, y: 0, w: w + 10, h: h + 7 }, 8) +
        rect('shadow', { x: 0, y: 0, w, h }, 3);
  return `<g class="cast">${shape}</g>`;
}

const FIGURE = `<g id="figure"><g id="body">
  <path id="legs"/>
  <path class="ink" d="M-6-32H6l6 22h-24z"/>
  <circle class="ink" cy="-35" r="9"/>
  <path class="ink" d="M-9-39H9L-7-54z"/>
  <path class="scarf" d="M-7-29H7l-24 7z"/>
  <circle class="eye" cx="4" cy="-36" r="2.2"/>
</g></g>`;
const LAMP = `<g id="lamp">
  <path class="cable" d="M0-600V-20"/>
  <path class="lampshade" d="M-9-24H9L25-4h-50z"/>
  <circle class="glow" r="12"/>
  <path class="bulb" d="M-12 0a12 12 0 0 0 24 0z"/>
</g>`;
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
};

interface Parts {
  svg: SVGSVGElement;
  light: Element;
  casts: Element[];
  rays: Element[];
  door: Element;
  sparks: Element[];
  figure: Element;
  body: Element;
  legs: Element;
  lamp: Element;
  markers: Element[];
}
let parts: Parts;
/* The visible part of the stage */
let cameraX = 0;
let visible = WIDTH;

export function buildStage(scene: Scene) {
  const { plan, ledges, things } = scene;
  const { lampX, lampY } = begin(scene);
  const [left, top, right, bottom] = plan.area;
  const [doorX, doorY] = plan.door;
  /* Two lists of the same length, so there is always a partner */
  const both = plan.things.flatMap((t, i) => (things[i] ? [{ t, hanging: things[i] }] : []));
  const picture = $('picture');
  picture.innerHTML = `<svg viewBox="0 0 ${WIDTH} ${HEIGHT}" aria-hidden="true">
    <defs><radialGradient id="light" gradientUnits="userSpaceOnUse" r="820">
      <stop class="light-near" offset="0"/><stop class="light-middle" offset="0.25"/><stop class="light-far" offset="1"/>
    </radialGradient></defs>
    <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#light)"/>
    ${rect('area', { x: left, y: top, w: right - left, h: bottom - top })}
    ${ledges.map((l) => rect('shadow', l, 3) + rect('ledge', { ...l, h: 4 })).join('')}
    <g id="door" transform="translate(${doorX} ${doorY})">
      <path class="shadow" d="M-24 0V-46a24 24 0 0 1 48 0V0z"/>
      <path class="opening" d="M-17 0V-45a17 17 0 0 1 34 0V0z"/>
      <path class="lock" d="M-5-32a5 5 0 1 1 7 4.6V-17h-4v-10.4A5 5 0 0 1-5-32z"/>
    </g>
    ${both.map(() => '<path class="rays"/>').join('')}
    ${both.map(({ t, hanging }) => shadow(t, shadowOf(hanging, lampX, lampY))).join('')}
    ${plan.sparks.map(([x, y]) => `<g class="spark" transform="translate(${x} ${y})">${star(12)}</g>`).join('')}
    ${both.map(({ t, hanging }) => thing(t, hanging)).join('')}
    ${FIGURE}${LAMP}
    ${MARKERS.door}${plan.sparks.map(() => MARKERS.spark).join('')}${MARKERS.lamp}
  </svg>`;
  const one = (selector: string) => {
    const element = picture.querySelector(selector);
    if (!element) throw new Error(`The stage has no ${selector}`);
    return element;
  };
  const all = (selector: string) => [...picture.querySelectorAll(selector)];
  parts = {
    svg: one('svg') as SVGSVGElement,
    light: one('#light'),
    casts: all('.cast'),
    rays: all('.rays'),
    door: one('#door'),
    sparks: all('.spark'),
    figure: one('#figure'),
    body: one('#body'),
    legs: one('#legs'),
    lamp: one('#lamp'),
    markers: all('.marker'),
  };
}

const move = (element: Element | undefined, x: number, y: number) =>
  element?.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);

/* passed: seconds since the last picture, null to put the camera there at once */
export function drawStage(scene: Scene, state: State, pose: Pose, passed: number | null) {
  const { plan, things } = scene;
  const { lampX, lampY } = state;

  parts.light.setAttribute('cx', String(lampX));
  parts.light.setAttribute('cy', String(lampY));
  move(parts.lamp, lampX, lampY);
  things.forEach((hanging, i) => {
    const cast = shadowOf(hanging, lampX, lampY);
    move(parts.casts[i], cast.x, cast.y);
    const { x, y, w, h } = hanging;
    const ray = (right: 0 | 1, low: 0 | 1) =>
      `M${x + w * right} ${y + h * low}L${cast.x + cast.w * right} ${cast.y + cast.h * low}`;
    parts.rays[i]?.setAttribute('d', ray(0, 0) + ray(1, 0) + ray(0, 1) + ray(1, 1));
  });
  parts.door.classList.toggle('locked', !isOpen(scene, state));
  parts.sparks.forEach((spark, i) => spark.classList.toggle('collected', hasSpark(state, i)));

  const { face, walking, stride, gone } = pose;
  const middle = state.x + FIGURE_WIDTH / 2;
  move(parts.figure, middle, Math.min(state.y, HEIGHT + 40));
  parts.body.setAttribute('transform', `scale(${face * (1 + gone)} ${1 - gone * 0.6})`);
  parts.body.setAttribute('opacity', String(1 - gone));
  const step = (state.on < 0 ? 0.7 : walking ? Math.sin(stride) * 0.7 : 0) * 11;
  parts.legs.setAttribute('d', `M0-15L${step.toFixed(1)}-3M0-15L${(-step).toFixed(1)}-3`);

  /* In portrait format, the stage is higher than the screen is wide, so only a part of it fits */
  const { clientWidth, clientHeight } = parts.svg;
  visible = clientHeight ? Math.min(WIDTH, (HEIGHT * clientWidth) / clientHeight) : WIDTH;
  const goal = clamp(middle + face * visible * AHEAD - visible / 2, 0, WIDTH - visible);
  const part = passed === null ? 1 : 1 - Math.exp(-CAMERA_SPEED * passed);
  cameraX = clamp(cameraX + (goal - cameraX) * part, 0, WIDTH - visible);
  parts.svg.setAttribute('viewBox', `${cameraX.toFixed(2)} 0 ${visible.toFixed(2)} ${HEIGHT}`);

  const goals = [
    { x: plan.door[0], y: plan.door[1] - 35, needed: true },
    ...plan.sparks.map(([x, y], i) => ({ x, y, needed: !hasSpark(state, i) })),
    { x: lampX, y: lampY, needed: true },
  ];
  parts.markers.forEach((element, i) => {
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
  const { left, top, width, height } = parts.svg.getBoundingClientRect();
  return {
    x: cameraX + ((clientX - left) / width) * visible,
    y: ((clientY - top) / height) * HEIGHT,
  };
}
/* Length of a pixel on the stage */
export const pixel = () => HEIGHT / parts.svg.getBoundingClientRect().height;
