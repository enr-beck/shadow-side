/* What the browser remembers. All games on GitHub Pages share one storage, so every key has a prefix. */
const PREFIX = 'browser-game-template.';

/* Whoever reads something has to check it: it may come from an older version. */
export function load(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(PREFIX + key) ?? 'null');
  } catch {
    return null;
  }
}

/* Without storage, for example in a private window, the game goes on and simply forgets. */
export function save(key: string, value: unknown) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {}
}
