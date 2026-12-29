/* The rules of the game, without any text and without the page, so that tests/check.ts can try them. */

export const FIELDS = 9;
export const SECONDS = 20;

export interface Round {
  /* The field that is lit */
  lit: number;
  hits: number;
  misses: number;
}

/* Never the same field twice in a row, otherwise a hit would not be visible */
function nextField(random: () => number, before?: number) {
  const free = Array.from({ length: FIELDS }, (_, i) => i).filter((i) => i !== before);
  return free[Math.floor(random() * free.length)] ?? 0;
}

export const newRound = (random: () => number): Round => ({
  lit: nextField(random),
  hits: 0,
  misses: 0,
});

export const tap = (round: Round, field: number, random: () => number): Round =>
  field === round.lit
    ? { ...round, lit: nextField(random, round.lit), hits: round.hits + 1 }
    : { ...round, misses: round.misses + 1 };

/* A miss costs a point, but nobody ends up below zero. */
export const points = ({ hits, misses }: Round) => Math.max(0, hits - misses);
