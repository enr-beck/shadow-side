/* What the browser remembers. All games on GitHub Pages share one storage, so every key has a prefix. */
const PREFIX = 'shadow-side.';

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

/* The keys of everything that is saved, without the prefix */
export function savedKeys() {
  try {
    return Object.keys(localStorage)
      .filter((key) => key.startsWith(PREFIX))
      .map((key) => key.slice(PREFIX.length));
  } catch {
    return [];
  }
}
