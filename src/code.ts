/* A whole scene as a short code: one line that also fits into a link. Parts are separated by _, each is a letter with
   its numbers. A thing also has its scale, and then one number for its rail or three for its swing. A capital letter means that it has a
   second shadow in the mirror.

   1_mevening_l480,100_a300,90,660,190_f20,440,180,24_c260,430,120,30,1.6_s50,440_d880,440 */
import type { Mood, Plan, Point, Rect, Thing, Weights } from './scenes.ts';

const VERSION = '1';
const MOODS: readonly Mood[] = ['evening', 'forest', 'night', 'morning'];
const KINDS = { c: 'crate', b: 'book', t: 'thorns', i: 'silk' } as const;
/* Lamp, area, reflecting mirror, paint, candles, fixed ledges, weights, plates, sparks, locks, start, door and star */
const OTHERS = 'larpkfwqzosdx';
type KindLetter = keyof typeof KINDS;
const isKind = (letter: string): letter is KindLetter => Object.hasOwn(KINDS, letter);

export function encode(plan: Plan): string {
  const parts = [VERSION, `m${plan.mood}`];
  const add = (letter: string, numbers: readonly number[]) =>
    parts.push(letter + numbers.map(String).join());
  add('l', plan.lamp);
  add('a', plan.area);
  if (plan.mirror !== undefined) add('r', [plan.mirror]);
  if (plan.paint) add('p', plan.paint);
  for (const candle of plan.candles ?? []) add('k', candle);
  for (const ledge of plan.ledges) add('f', ledge);
  for (const { kind, shadow, scale, rail, swing, mirrored } of plan.things) {
    const letter = Object.keys(KINDS).find((k) => isKind(k) && KINDS[k] === kind) ?? '';
    const numbers = [...shadow, scale];
    if (rail !== undefined) numbers.push(rail);
    else if (swing) numbers.push(swing.way, swing.seconds, swing.passed ?? 0);
    add(mirrored ? letter.toUpperCase() : letter, numbers);
  }
  for (const { pair, rise, sink } of plan.weights ?? []) add('w', [...pair, rise, sink]);
  for (const { at, moves } of plan.plates ?? []) add('q', [...at, ...moves]);
  for (const spark of plan.sparks) add('z', spark);
  for (const lock of plan.locks ?? []) add('o', lock);
  add('s', plan.start);
  add('d', plan.door);
  if (plan.star) add('x', plan.star);
  return parts.join('_');
}

/* Throws if this is no code. Whether the scene can be solved is another question. */
export function decode(code: string, id: string): Plan {
  const [version, ...parts] = code.split('_');
  const wrong = (why: string) => new Error(`Not the code of a scene, ${why}: ${code}`);
  if (version !== VERSION) throw wrong('unknown version');

  const mood = MOODS.find((m) => parts.includes(`m${m}`));
  if (!mood) throw wrong('no mood');
  const read = parts
    .filter((part) => part !== `m${mood}`)
    .map((part) => {
      const numbers = part.slice(1).split(',').map(Number);
      if (!part[1] || !numbers.every(Number.isFinite)) throw wrong(part);
      return { letter: part.charAt(0), numbers };
    });
  for (const { letter } of read)
    if (!OTHERS.includes(letter) && !isKind(letter.toLowerCase())) throw wrong(letter);

  const all = <T extends readonly number[]>(letter: string, length: T['length']) =>
    read
      .filter((part) => part.letter === letter)
      .map(({ numbers }) => {
        if (numbers.length !== length) throw wrong(letter);
        return numbers as readonly number[] as T;
      });
  const one = <T extends readonly number[]>(letter: string, length: T['length']) => {
    const [found] = all<T>(letter, length);
    if (!found) throw wrong(`${letter} is missing`);
    return found;
  };

  const things = read.flatMap(({ letter, numbers }): Thing[] => {
    const kind = letter.toLowerCase();
    if (!isKind(kind)) return [];
    const [x, y, w, h, scale, wayOrRail, seconds, passed] = numbers;
    if (x === undefined || y === undefined || w === undefined || h === undefined || !scale)
      throw wrong(letter);
    return [
      {
        kind: KINDS[kind],
        shadow: [x, y, w, h],
        scale,
        ...(wayOrRail && seconds
          ? { swing: { way: wayOrRail, seconds, passed: passed ?? 0 } }
          : wayOrRail
            ? { rail: wayOrRail }
            : {}),
        ...(letter === kind ? {} : { mirrored: true }),
      },
    ];
  });
  const weights = all<readonly [number, number, number, number]>('w', 4).map(
    ([a, b, rise, sink]): Weights => ({ pair: [a, b], rise, sink }),
  );
  const plates = read
    .filter(({ letter }) => letter === 'q')
    .map(({ numbers: [x, y, ...moves] }) => {
      if (x === undefined || y === undefined) throw wrong('q');
      return { at: [x, y] as const, moves };
    });
  const candles = all<readonly [number, number, number]>('k', 3);
  const [mirror] = all<readonly [number]>('r', 1);
  const [paint] = all<Rect>('p', 4);
  const [star] = all<Point>('x', 2);
  return {
    id,
    mood,
    lamp: one<Point>('l', 2),
    area: one<Rect>('a', 4),
    ledges: all<Rect>('f', 4),
    start: one<Point>('s', 2),
    door: one<Point>('d', 2),
    things,
    sparks: all<Point>('z', 2),
    locks: all<Point>('o', 2),
    ...(mirror ? { mirror: mirror[0] } : {}),
    ...(paint ? { paint } : {}),
    ...(candles.length ? { candles } : {}),
    ...(weights.length ? { weights } : {}),
    ...(plates.length ? { plates } : {}),
    ...(star ? { star } : {}),
  };
}
