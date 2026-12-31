/* Draws scenes as SVG, for the stage and for the small pictures on the start screen. All colours are in
   src/style.css. */
import { backdrop } from './backdrop.ts';
import {
  type Box,
  box,
  castBy,
  FIGURE_WIDTH,
  type Hanging,
  hangsAt,
  hasSpark,
  HEIGHT,
  inMirror,
  isDark,
  isOpen,
  isPressed,
  isTorn,
  KEEP,
  PLATE,
  PRINTS,
  type Scene,
  shadowOf,
  SILK,
  type State,
  WIDTH,
} from './rules.ts';
import type { Plan, Thing } from './scenes.ts';

/* What the figure looks like, apart from its position */
export interface Pose {
  face: 1 | -1;
  walking: boolean;
  /* Moves the legs */
  stride: number;
  /* From 0 to 1 while the figure vanishes after a fall */
  gone: number;
  /* From 1 to 0 after landing */
  squash: number;
  /* From 0 to 1, how much the scarf streams behind the figure */
  wind: number;
  /* Seconds, makes the scarf flutter */
  time: number;
}
export const calm = (): Pose => ({
  face: 1,
  walking: false,
  stride: 0,
  gone: 0,
  squash: 0,
  wind: 0,
  time: 0,
});

const rect = (kind: string, { x, y, w, h }: Box, radius = 0) =>
  `<rect class="${kind}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}"/>`;

export function star(size: number) {
  const points = Array.from({ length: 8 }, (_, i) => {
    const r = i % 2 ? size * 0.4 : size * 1.25;
    const angle = (i * Math.PI) / 4;
    return `${(Math.cos(angle) * r).toFixed(1)} ${(Math.sin(angle) * r).toFixed(1)}`;
  });
  return `<path d="M${points.join('L')}z"/>`;
}

/* Five points, unlike the sparks */
export function goldStar(size: number) {
  const points = Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 ? size * 0.5 : size;
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    return `${(Math.cos(angle) * r).toFixed(1)} ${(Math.sin(angle) * r).toFixed(1)}`;
  });
  return `<path d="M${points.join('L')}z"/>`;
}

/* A lock that waits for a shadow */
export const KEYHOLE = 'M-5-4a5 5 0 1 1 7 4.6V11h-4V.6A5 5 0 0 1-5-4z';

/* A cloth with a wavy hem */
function cloth(w: number, h: number) {
  const count = Math.max(2, Math.round(w / 16));
  const step = w / count;
  const hem = `q${-step / 4} ${h * 0.5} ${-step / 2} 0t${-step / 2} 0`.repeat(count);
  return `M0 0H${w}V${h * 0.8}${hem}z`;
}

/* What a spark leaves behind when it is collected */
const BURST = `<g class="burst">${Array.from({ length: 8 }, (_, i) => {
  const angle = ((i + 0.5) * Math.PI) / 4;
  const [x, y] = [Math.cos(angle), Math.sin(angle)];
  return `<circle cx="${(x * 24).toFixed(1)}" cy="${(y * 24).toFixed(1)}" r="${i % 2 ? 3 : 5}"/>`;
}).join('')}</g>`;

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

/* Height of the pulleys for the counterweights, and their radius. A second thread runs a little lower. */
const pulleyY = (thread: number) => 34 + thread * 30;
const WHEEL = 13;
/* Two pulleys, and the thread between them. The threads down to the things belong to these. */
function pulleys({ plan, things }: Scene) {
  return (plan.weights ?? [])
    .map(({ pair }, i) => {
      const y = pulleyY(i);
      const [a = 0, b = 0] = pair.map((of) => {
        const thing = things[of];
        return thing && thing.x + thing.w / 2;
      });
      const [left, right] = [Math.min(a, b) + WHEEL, Math.max(a, b) - WHEEL];
      const wheel = (x: number) =>
        `<g transform="translate(${x} ${y})"><path class="string" d="M0 ${-y}V0"/><g class="wheel"><circle class="frame" r="${WHEEL}"/><path class="string" d="M-9 0H9M0-9V9"/></g></g>`;
      const quarter = (down: 1 | -1) => `a${WHEEL} ${WHEEL} 0 0 1 ${WHEEL} ${down * WHEEL}`;
      return `${wheel(left)}${wheel(right)}<path class="string" d="M${left - WHEEL} ${y}${quarter(-1)}H${right}${quarter(1)}"/>`;
    })
    .join('');
}

/* From the top of the stage down to a thing. aside: how far it has swung away from there */
const strings = ({ kind }: Thing, { y, w, h, thread }: Hanging, aside = 0) => {
  const end = kind === 'thorns' ? h / 2 : 0;
  /* From its pulley, and split just above the thing */
  if (thread)
    return `M${w / 2} ${pulleyY(thread.of) - y}V-14M${w * 0.2} ${end}L${w / 2}-14 ${w * 0.8} ${end}`;
  return [w * 0.2, w * 0.8].map((x) => `M${x - aside} ${-y}L${x} ${end}`).join('');
};

/* A sign on every plate, and the same one on the trolleys of all things that it moves */
const SIGNS = [
  '<circle class="sign-a" r="5"/>',
  '<path class="sign-b" d="M0-6L6 5H-6z"/>',
  '<path class="sign-c" d="M-4.5-4.5h9v9h-9z"/>',
];
/* The rail in perspective: its far end is high up and narrow, its near end lower and wide. depth: from 0 at the
   wall to 1 at the lamp */
const RAIL = { top: 10, way: 46 };
const railAt = ({ w }: Box, depth: number) => ({
  y: RAIL.top + RAIL.way * depth,
  half: (w / 2) * (0.6 + 0.6 * depth),
});
/* How close to the lamp a thing on a rail is */
function depthOf(first: Hanging, scale: number) {
  const [low, high] = [
    Math.min(first.scale, first.rail ?? 0),
    Math.max(first.scale, first.rail ?? 0),
  ];
  return (scale - low) / (high - low);
}
/* What is closer to the lamp is closer to the audience too, so it looks a little larger. Only for the eye. */
function looks(hanging: Hanging, depth: number): Box {
  const size = 0.8 + 0.4 * depth;
  const { x, y, w, h } = hanging;
  return { x: x + (w * (1 - size)) / 2, y: y + (h * (1 - size)) / 2, w: w * size, h: h * size };
}
function rail(hanging: Hanging) {
  const [far, near] = [railAt(hanging, 0), railAt(hanging, 1)];
  const middle = hanging.x + hanging.w / 2;
  const sleepers = [0.12, 0.37, 0.62, 0.87].map((depth) => {
    const { y, half } = railAt(hanging, depth);
    return `M${-half} ${y}H${half}`;
  });
  return `<g class="rail" transform="translate(${middle} 0)"><path class="sleepers" d="${sleepers.join('')}"/>
    <path d="M${-far.half} ${far.y}L${-near.half} ${near.y}M${far.half} ${far.y}L${near.half} ${near.y}"/></g>`;
}
const trolley = ({ plates = [] }: Plan, { of }: Hanging) => {
  const signs = SIGNS.filter((_, i) => plates[i]?.moves.includes(of));
  return `<g class="trolley"><path class="bar"/>${signs.map((sign, i) => `<g transform="translate(${(i - (signs.length - 1) / 2) * 17} 0)"><circle class="badge" r="9"/>${sign}</g>`).join('')}</g>`;
};
const plate = ([x, y]: readonly [number, number], i: number) =>
  `<g class="plate" transform="translate(${x} ${y})"><path class="base" d="M${-PLATE - 4} 0h${2 * PLATE + 8}v5h${-2 * PLATE - 8}z"/>
    <path class="top" d="M${-PLATE} 0l4-7h${2 * PLATE - 8}l4 7z"/>
    <g transform="translate(0 15)"><circle class="badge" r="9"/>${SIGNS[i]}</g></g>`;

function thing(t: Thing, hanging: Hanging) {
  const { kind } = t;
  const { x, y, w, h } = hanging;
  /* A second, darker layer lifts the thing off the wall like cut paper */
  const under =
    kind === 'thorns'
      ? `<path class="under" transform="translate(2 4)" d="${spikes(w, h)}"/>`
      : kind === 'silk'
        ? `<path class="under" transform="translate(2 4)" d="${cloth(w, h)}"/>`
        : rect('under', { x: 2, y: 4, w, h }, 3);
  const shapes = {
    thorns: `<path class="thorns" d="${spikes(w, h)}"/>`,
    book:
      rect('book', { x: 0, y: 0, w, h }, 3) +
      rect('paper', { x: 4, y: h * 0.22, w: w - 4, h: h * 0.56 }, 1) +
      rect('page', { x: 6, y: h * 0.48, w: w - 6, h: 1.5 }),
    silk: `<path class="silk" d="${cloth(w, h)}"/>`,
    crate:
      rect('crate', { x: 0, y: 0, w, h }, 2) +
      `<path class="boards" d="M2 2H${w - 2}V${h - 2}H2zL${w - 2} ${h - 2}"/>`,
  };
  return `<g class="thing" transform="translate(${x} ${y})"><path class="string" d="${hanging.rail === null ? strings(t, hanging) : ''}"/>${under}${shapes[kind]}</g>`;
}

/* Around its top left corner, because only its position changes: its size does
   not depend on the lamp. The soft edge is made of layers, because
   a filter would be slow on phones. It stays off the top, where the figure stands. */
function shadow({ kind }: Thing, { w, h }: Box, mirrored: boolean) {
  const shape =
    kind === 'thorns'
      ? `<path class="thorn-shadow" d="${spikes(w, h)}"/>`
      : [12, 8, 4]
          .map((d) => rect('blur', { x: -d, y: 0, w: w + 2 * d, h: h + d * 1.2 }, d + 2))
          .join('') + rect('shadow', { x: 0, y: 0, w, h }, 3);
  /* A silver edge tells the second shadow from the first */
  const edge = !mirrored
    ? ''
    : kind === 'thorns'
      ? `<path class="silver" d="${spikes(w, h)}"/>`
      : rect('silver', { x: 1.5, y: 1.5, w: w - 3, h: h - 3 }, 2);
  return `<g class="cast">${shape}${edge}</g>`;
}

const FIGURE = `<g class="figure"><g class="body">
  <path class="legs"/>
  <path class="ink" d="M-6-32H6l6 22h-24z"/>
  <circle class="ink" cy="-35" r="9"/>
  <path class="ink" d="M-9-39H9L-7-54z"/>
  <path class="tail"/>
  <path class="scarf" d="M-7-30H7l-1 5H-7z"/>
  <circle class="eye" cx="4" cy="-36" r="2.2"/>
</g></g>`;
const LAMP_SHAPE = `<path class="cable" d="M0-600V-20"/>
  <path class="lampshade" d="M-9-24H9L25-4h-50z"/>
  <circle class="glow" r="12"/>
  <path class="bulb" d="M-12 0a12 12 0 0 0 24 0z"/>`;
const LAMP = `<g class="lamp">${LAMP_SHAPE}</g>`;

/* The mirror, a little higher than the area of the lamp, and the lamp in it */
const mirrorAt = (x: number, top: number, bottom: number) => {
  const [y, h] = [top - 40, bottom - top + 70];
  return `<g class="mirror" transform="translate(${x} 0)">
    <path class="string" d="M0 0V${y}"/>
    ${rect('frame', { x: -9, y, w: 18, h }, 9)}
    ${rect('glass', { x: -5, y: y + 5, w: 10, h: h - 10 }, 5)}
    ${[0.25, 0.65].map((part) => `<path class="shine" d="M-4 ${y + h * part + 14}l8-14v18l-8 14z"/>`).join('')}
  </g>
  <g class="twin">${LAMP_SHAPE}</g>`;
};

/* A candle, a little below the middle of its light so that the flame is in it */
const candle = ([x, y, radius]: NonNullable<Plan['candles']>[number]) =>
  `<g class="candle" transform="translate(${x} ${y})">
    <circle class="rim" r="${radius}"/>
    <path class="holder" d="M-13 27H13L9 33H-9z"/>
    ${rect('wax', { x: -6, y: 2, w: 12, h: 25 }, 2)}
    <g class="flame"><path d="M0-19C8-8 7 1 0 1S-8-8 0-19z"/><path class="core" d="M0-10C4-4 3 0 0 0S-4-4 0-10z"/></g>
  </g>`;

/* The outline of a print. The paint may have cut it off, so its size changes. */
const printShape = (deadly: boolean, { x, y, w, h }: Box) =>
  deadly
    ? `<path d="${spikes(w, h)}" transform="translate(${x} ${y})"/>`
    : rect('', { x, y, w, h }, 3);

export interface Picture {
  svg: SVGSVGElement;
  light: Element;
  halo: Element;
  things: Element[];
  strings: Element[];
  wheels: Element[];
  trolleys: Element[];
  plates: Element[];
  casts: Element[];
  beams: Element[];
  prints: Element[];
  door: Element;
  sparks: Element[];
  locks: Element[];
  goldStar: Element | null;
  figure: Element;
  body: Element;
  legs: Element;
  tail: Element;
  lamp: Element;
  twin: Element | null;
}

/* key: tells the gradients of several pictures on the page apart. extra: drawn on top. */
export function buildPicture(place: Element, scene: Scene, key: string, extra = ''): Picture {
  const { plan, ledges, things } = scene;
  const [left, top, right, bottom] = plan.area;
  const [doorX, doorY] = plan.door;
  const halo = `url(#halo-${key})`;
  const candles = plan.candles ?? [];
  /* There is always a partner */
  const casts = things.flatMap((hanging) => {
    const t = plan.things[hanging.of];
    return t ? [{ t, hanging }] : [];
  });
  place.innerHTML = `<svg class="${plan.mood}" viewBox="0 0 ${WIDTH} ${HEIGHT}" aria-hidden="true">
    <defs>
      <radialGradient class="light" id="light-${key}" gradientUnits="userSpaceOnUse" r="820">
        <stop class="light-near" offset="0"/><stop class="light-middle" offset="0.25"/>
        <stop class="light-far" offset="0.65"/><stop class="light-edge" offset="1"/>
      </radialGradient>
      <radialGradient id="halo-${key}">
        <stop class="halo-near" offset="0"/><stop class="halo-middle" offset="0.35"/><stop class="halo-far" offset="1"/>
      </radialGradient>
      ${
        candles.length
          ? `<mask id="unlit-${key}" maskUnits="userSpaceOnUse" x="0" y="0" width="${WIDTH}" height="${HEIGHT}">
        <rect width="${WIDTH}" height="${HEIGHT}" fill="#fff"/>${candles.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}
      </mask>`
          : ''
      }
    </defs>
    <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#light-${key})"/>
    ${backdrop(plan.mood)}
    <circle class="halo" r="100" fill="${halo}"/>
    ${rect('area', { x: left, y: top, w: right - left, h: bottom - top })}
    ${plan.paint ? rect('paint', box(plan.paint), 12) : ''}
    ${ledges.map((l) => rect('shadow', l, 3) + rect('ledge', { ...l, h: 4 })).join('')}
    <g class="door" transform="translate(${doorX} ${doorY})">
      <circle class="door-glow" cy="-34" r="70" fill="${halo}"/>
      <path class="shadow" d="M-24 0V-46a24 24 0 0 1 48 0V0z"/>
      <path class="opening" d="M-17 0V-45a17 17 0 0 1 34 0V0z"/>
      <path class="lock" d="M-5-32a5 5 0 1 1 7 4.6V-17h-4v-10.4A5 5 0 0 1-5-32z"/>
    </g>
    ${candles.map(([x, y, r]) => `<circle class="candle-light" cx="${x}" cy="${y}" r="${r}"/><circle class="candle-light" cx="${x}" cy="${y}" r="${r * 0.6}"/>`).join('')}
    <g${candles.length ? ` mask="url(#unlit-${key})"` : ''}>
    ${plan.paint ? casts.map(({ hanging }) => `<g class="print${hanging.deadly ? ' deadly' : ''}"></g>`.repeat(PRINTS)).join('') : ''}
    ${casts.map(() => '<path class="beam"/>').join('')}
    ${casts.map(({ t, hanging }) => shadow(t, shadowOf(hanging, 0, 0), hanging.mirror !== null)).join('')}
    </g>
    ${candles.map(candle).join('')}
    ${plan.sparks
      .map(
        ([x, y]) =>
          `<g class="spark" transform="translate(${x} ${y})"><circle class="spark-glow" r="40" fill="${halo}"/><g class="star">${star(12)}</g>${BURST}</g>`,
      )
      .join('')}
    ${(plan.locks ?? [])
      .map(
        ([x, y]) =>
          `<g class="keyhole" transform="translate(${x} ${y})"><circle r="19"/><path d="${KEYHOLE}"/></g>`,
      )
      .join('')}
    ${plan.mirror === undefined ? '' : mirrorAt(plan.mirror, top, bottom)}
    ${pulleys(scene)}
    ${things
      .filter((t) => t.rail !== null && t.mirror === null)
      .map((t) => rail(t) + trolley(plan, t))
      .join('')}
    ${(plan.plates ?? []).map(({ at }, i) => plate(at, i)).join('')}
    ${casts
      .filter(({ hanging }) => hanging.mirror === null)
      .map(({ t, hanging }) => thing(t, hanging))
      .join('')}
    ${
      plan.star
        ? `<g class="gold-star" transform="translate(${plan.star.join(' ')})"><circle class="spark-glow" r="40" fill="${halo}"/><g class="star">${goldStar(17)}</g>${BURST}</g>`
        : ''
    }
    ${FIGURE}${LAMP}${extra}
  </svg>`;
  const one = (selector: string) => {
    const element = place.querySelector(selector);
    if (!element) throw new Error(`The picture has no ${selector}`);
    return element;
  };
  const all = (selector: string) => [...place.querySelectorAll(selector)];
  return {
    svg: one('svg') as SVGSVGElement,
    light: one('.light'),
    halo: one('.halo'),
    things: all('.thing'),
    strings: all('.thing .string'),
    wheels: all('.wheel'),
    trolleys: all('.trolley'),
    plates: all('.plate'),
    casts: all('.cast'),
    beams: all('.beam'),
    prints: all('.print'),
    door: one('.door'),
    sparks: all('.spark'),
    locks: all('.keyhole'),
    goldStar: place.querySelector('.gold-star'),
    figure: one('.figure'),
    body: one('.body'),
    legs: one('.legs'),
    tail: one('.tail'),
    lamp: one('.lamp'),
    twin: place.querySelector('.twin'),
  };
}

const move = (element: Element | null | undefined, x: number, y: number) =>
  element?.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);

const resize = (element: Element | undefined, { x, y }: Box, size: number) =>
  element?.setAttribute(
    'transform',
    `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${size.toFixed(4)})`,
  );

/* The outline of a thing and its shadow together: the convex hull of all their corners */
function outline(a: Box, b: Box) {
  const corners = [a, b].flatMap(({ x, y, w, h }) => [
    [x, y] as const,
    [x + w, y] as const,
    [x + w, y + h] as const,
    [x, y + h] as const,
  ]);
  corners.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  type Corner = (typeof corners)[number];
  const half = (points: Corner[]) => {
    const line: Corner[] = [];
    for (const p of points) {
      for (;;) {
        const [q, r] = [line.at(-1), line.at(-2)];
        if (!q || !r) break;
        if ((q[0] - r[0]) * (p[1] - r[1]) - (q[1] - r[1]) * (p[0] - r[0]) > 0) break;
        line.pop();
      }
      line.push(p);
    }
    return line.slice(0, -1);
  };
  const points = [...half(corners), ...half(corners.toReversed())];
  return `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}z`;
}

/* The tail of the scarf: hangs down in calm air and streams behind the figure when it moves */
function tail(wind: number, time: number) {
  const wave = (late: number) => Math.sin(time * 14 - late) * (0.6 + wind * 2.4);
  const [x1, y1] = [-9 - wind * 6, -20 - wind * 6 + wave(0)];
  const [x2, y2] = [-11 - wind * 15, -12 - wind * 14 + wave(1.4)];
  const n = (value: number) => value.toFixed(1);
  return `M-7-29Q${n(x1)} ${n(y1 - 3)} ${n(x2)} ${n(y2 - 2)}L${n(x2)} ${n(y2 + 4)}Q${n(x1)} ${n(y1 + 4)}-5-25z`;
}

/* How dark the shadow of silk is. It fades until it tears, so everybody sees how much time is left. */
const silkStrength = (since: number) => (since > SILK ? 0 : 0.8 - (since / SILK) * 0.5);

/* A print fades until it is gone, so everybody sees how much time is left. */
const printStrength = (age: number) => 1 - 0.75 * Math.min(1, age / KEEP);

/* A thing on a rail, which changes its size and that of its shadow. For the shadow from the lamp in the mirror,
   thing and trolley are missing. */
function slide(
  hanging: Hanging,
  scale: number,
  cast: Box,
  parts: Record<'thing' | 'cast' | 'beam' | 'trolley', Element | undefined>,
) {
  const depth = depthOf(hanging, scale);
  const seen = looks(hanging, depth);
  resize(parts.cast, cast, scale / hanging.scale);
  resize(parts.thing, seen, seen.w / hanging.w);
  parts.beam?.setAttribute('d', outline(seen, cast));
  const { y, half } = railAt(hanging, depth);
  move(parts.trolley, hanging.x + hanging.w / 2, y);
  const down = seen.y - y + (hanging.deadly ? seen.h / 2 : 0);
  const strings = [-1, 1].map((side) => `M${side * half * 0.7} 0L${side * seen.w * 0.3} ${down}`);
  parts.trolley?.querySelector('.bar')?.setAttribute('d', `M${-half} 0H${half}${strings.join('')}`);
}

/* Puts everything where it belongs */
export function arrange(parts: Picture, scene: Scene, state: State, pose: Pose) {
  const { lampX, lampY } = state;
  parts.light.setAttribute('cx', String(lampX));
  parts.light.setAttribute('cy', String(lampY));
  move(parts.halo, lampX, lampY);
  move(parts.lamp, lampX, lampY);
  if (scene.plan.mirror !== undefined) move(parts.twin, inMirror(scene.plan.mirror, lampX), lampY);
  let trolleys = 0;
  scene.things.forEach((hanging, i) => {
    const cast = castBy(hanging, state);
    const now = hangsAt(hanging, state);
    move(parts.casts[i], cast.x, cast.y);
    parts.beams[i]?.setAttribute('d', outline(now, cast));
    const t = scene.plan.things[hanging.of];
    if ((hanging.swing || hanging.thread) && t && hanging.mirror === null) {
      move(parts.things[i], now.x, now.y);
      parts.strings[i]?.setAttribute('d', strings(t, now, now.x - hanging.x));
    }
    if (hanging.rail !== null) {
      const trolley = hanging.mirror === null ? parts.trolleys[trolleys++] : undefined;
      slide(hanging, now.scale, cast, {
        thing: parts.things[i],
        cast: parts.casts[i],
        beam: parts.beams[i],
        trolley,
      });
    }
    if (!hanging.silk) return;
    const strength = String(silkStrength(state.touched[i] ?? 0));
    for (const element of [parts.casts[i], parts.beams[i]])
      element?.setAttribute('opacity', strength);
    parts.things[i]?.classList.toggle('torn', isTorn(state, i));
  });
  parts.prints.forEach((element, i) => {
    const print = state.prints[i];
    const deadly = scene.things[Math.floor(i / PRINTS)]?.deadly ?? false;
    const shape = print ? printShape(deadly, print) : '';
    if (element.innerHTML !== shape) element.innerHTML = shape;
    if (print) element.setAttribute('opacity', printStrength(print.age).toFixed(3));
  });
  /* Two wheels for each thread. They turn towards the side that sinks. */
  scene.plan.weights?.forEach(({ pair: [a, b] }, i) => {
    const way = (scene.things[a]?.x ?? 0) < (scene.things[b]?.x ?? 0) ? -1 : 1;
    const angle = ((way * (state.sunk[i] ?? 0)) / WHEEL) * (180 / Math.PI);
    for (const wheel of parts.wheels.slice(2 * i, 2 * i + 2))
      wheel.setAttribute('transform', `rotate(${angle.toFixed(1)})`);
  });
  scene.plan.plates?.forEach(({ at }, i) =>
    parts.plates[i]?.classList.toggle('pressed', isPressed(scene, state, at)),
  );
  scene.plan.locks?.forEach((lock, i) =>
    parts.locks[i]?.classList.toggle('dark', isDark(scene, state, lock)),
  );
  parts.door.classList.toggle('locked', !isOpen(scene, state));
  parts.sparks.forEach((spark, i) => spark.classList.toggle('collected', hasSpark(state, i)));

  parts.goldStar?.classList.toggle('collected', state.star);

  const { face, walking, stride, gone, squash, wind, time } = pose;
  move(parts.figure, state.x + FIGURE_WIDTH / 2, Math.min(state.y, HEIGHT + 40));
  const wide = (1 + gone) * (1 + squash * 0.25);
  const high = (1 - gone * 0.6) * (1 - squash * 0.25);
  parts.body.setAttribute('transform', `scale(${(face * wide).toFixed(3)} ${high.toFixed(3)})`);
  parts.body.setAttribute('opacity', String(1 - gone));
  const step = (state.on < 0 ? 0.7 : walking ? Math.sin(stride) * 0.7 : 0) * 11;
  parts.legs.setAttribute('d', `M0-15L${step.toFixed(1)}-3M0-15L${(-step).toFixed(1)}-3`);
  parts.tail.setAttribute('d', tail(wind, time));
}
