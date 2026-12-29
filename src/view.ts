/* Finds elements of the page and switches between its views. */

export function $(id: string): HTMLElement;
export function $<T extends HTMLElement>(id: string, type: new () => T): T;
export function $(id: string, type: new () => HTMLElement = HTMLElement) {
  const element = document.getElementById(id);
  if (!(element instanceof type)) throw new Error(`The page has no fitting #${id}`);
  return element;
}

const VIEWS = ['start', 'game', 'end', 'changelog'] as const;
export type View = (typeof VIEWS)[number];

export function show(view: View) {
  for (const id of VIEWS) $(id).hidden = id !== view;
  scrollTo(0, 0);
}
