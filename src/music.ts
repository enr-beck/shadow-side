/* The piece of the music box: a slow waltz, written for this game. */

export const SECONDS_PER_BEAT = 0.42;

/* Eight bars of the melody each: note and length in beats, - is a rest. Three beats make a bar. */
const MELODY = [
  'E5:2 G5:1 A5:3 G5:2 E5:1 D5:3 C5:2 D5:1 E5:2 G5:1 D5:3 -:3',
  'E5:2 G5:1 A5:2 C6:1 B5:2 G5:1 E5:3 F5:2 E5:1 D5:2 B4:1 C5:3 -:3',
  'A5:2 C6:1 B5:2 A5:1 G5:2 E5:1 G5:3 F5:2 A5:1 G5:2 E5:1 D5:3 -:3',
  'E5:2 G5:1 A5:3 G5:2 E5:1 D5:3 E5:1 D5:1 C5:1 D5:2 B4:1 C5:3 -:3',
];
/* A chord for every bar: its bass, and two notes above it */
const CHORDS: Record<string, readonly [string, string, string]> = {
  C: ['C3', 'E4', 'G4'],
  F: ['F3', 'C4', 'A4'],
  G: ['G3', 'B3', 'F4'],
  a: ['A3', 'C4', 'E4'],
  e: ['E3', 'B3', 'G4'],
};
const HARMONY = ['C F C G a C G G', 'C F e a F G C C', 'F G C C F C G G', 'C F C G a G C C'];

const STEPS: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export function noteToHertz(note: string) {
  const step = STEPS[note.charAt(0)];
  if (step === undefined) throw new Error(`No such note: ${note}`);
  return 440 * 2 ** ((step - 9) / 12 + Number(note.slice(1)) - 4);
}

interface Note {
  beat: number;
  note: string;
  loud: number;
}
function write() {
  const notes: Note[] = [];
  let beats = 0;
  for (const part of MELODY)
    for (const entry of part.split(' ')) {
      const [note = '-', length] = entry.split(':');
      if (note !== '-') notes.push({ beat: beats, note, loud: 1 });
      beats += Number(length);
    }
  const bars = HARMONY.join(' ').split(' ');
  bars.forEach((name, bar) =>
    CHORDS[name]?.forEach((note, i) =>
      notes.push({ beat: bar * 3 + i, note, loud: i ? 0.35 : 0.6 }),
    ),
  );
  return { notes, beats, bars: bars.length };
}
export const MUSIC = write();
