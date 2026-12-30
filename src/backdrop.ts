/* The painted scenery behind the stage. It stays pale, so that nobody takes it for a shadow to stand on. */
import { HEIGHT, WIDTH } from './rules.ts';
import type { Mood } from './scenes.ts';

const layer = (depth: 'back' | 'middle' | 'front', d: string) =>
  `<path class="scenery ${depth}" d="${d}"/>`;

/* From the bottom left to the bottom right, y at every 20 units in between */
function hills(y: number, height: number, length: number) {
  const top = Array.from({ length: WIDTH / 20 + 1 }, (_, i) => {
    const at = (i * 20) / length;
    return `L${i * 20} ${(y + (Math.sin(at) + Math.sin(at * 2.3 + 1) * 0.4) * height).toFixed(1)}`;
  });
  return `M0 ${HEIGHT}${top.join('')}V${HEIGHT}z`;
}
/* x, y of the eaves, width, height of the roof */
const house = (x: number, y: number, w: number, roof: number) =>
  `M${x} ${HEIGHT}V${y}l${w / 2} ${-roof} ${w / 2} ${roof}V${HEIGHT}z`;
/* x of the trunk, y of the top, width at the bottom */
const tree = (x: number, y: number, w: number) => {
  const tiers = [0.5, 0.75, 1].map((part, i) => {
    const half = (w / 2) * part;
    return `M${x} ${y + i * 46}l${half} 86h${-2 * half}z`;
  });
  return `${tiers.join('')}M${x - 6} ${y + 178}h12V${HEIGHT}h-12z`;
};

/* x of the mast, y of its top, height of the sail */
const sail = (x: number, y: number, h: number) =>
  `M${x} ${y}l${h * 0.55} ${h * 0.8}h${-h * 0.55}zM${x - 5} ${y + h * 0.15}v${h * 0.65}h${-h * 0.35}z` +
  `M${x - h * 0.5} ${y + h * 0.86}h${h * 1.2}l${-h * 0.2} ${h * 0.2}h${-h * 0.8}z`;
const waves = (y: number) => `M0 ${y}${'q20 14 40 0'.repeat(WIDTH / 40)}V${HEIGHT}H0z`;

const TOWN =
  house(60, 380, 60, 46) +
  house(130, 350, 44, 60) +
  house(250, 400, 70, 40) +
  house(400, 390, 54, 50) +
  house(610, 390, 58, 44) +
  house(690, 350, 40, 70) +
  house(800, 385, 80, 46);

const SCENERY: Record<Mood, string> = {
  evening:
    layer('back', hills(330, 26, 120)) + layer('middle', TOWN) + layer('front', hills(460, 16, 90)),
  forest:
    layer('back', tree(190, 210, 120) + tree(420, 250, 110) + tree(640, 200, 130)) +
    layer('middle', tree(70, 240, 150) + tree(310, 290, 130) + tree(780, 230, 150)) +
    layer('front', hills(470, 14, 80)),
  morning:
    '<circle class="sun" cx="700" cy="330" r="64"/>' +
    layer('back', hills(350, 10, 200)) +
    layer('middle', sail(180, 300, 90) + sail(560, 330, 56) + `M0 385H960V${HEIGHT}H0z`) +
    layer('front', waves(440) + waves(490)),
  night:
    '<path class="moon" d="M230 40a46 46 0 1 0 46 62a38 38 0 1 1-46-62z"/>' +
    layer('back', 'M0 540V360L130 230 250 350 400 200 560 370 690 260 830 380 960 270V540z') +
    layer('middle', TOWN) +
    layer('front', hills(470, 14, 100)),
};

export const backdrop = (mood: Mood) => `<g>${SCENERY[mood]}</g>`;
