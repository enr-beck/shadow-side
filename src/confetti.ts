/* Confetti over the closed curtain. How it falls is in src/style.css. */
const COLOURS = 5;

export function celebrate(place: HTMLElement, count: number) {
  const random = (low: number, high: number) => low + Math.random() * (high - low);
  place.replaceChildren(
    ...Array.from({ length: count }, (_, i) => {
      const piece = document.createElement('i');
      piece.className = `piece-${i % COLOURS}`;
      piece.style.left = `${random(0, 100)}%`;
      piece.style.setProperty('--drift', `${random(-60, 60)}px`);
      piece.style.setProperty('--turn', `${random(-900, 900)}deg`);
      piece.style.animationDelay = `${random(0, 0.9)}s`;
      piece.style.animationDuration = `${random(1.8, 3.2)}s`;
      return piece;
    }),
  );
}
export const stopCelebrating = (place: HTMLElement) => place.replaceChildren();
