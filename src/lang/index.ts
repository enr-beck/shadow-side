/* A new language needs its file, its place here and a manifest in public. */
import de from './de.ts';
import en from './en.ts';

/* The structure comes from the German texts, all others have to match it exactly */
export type { Texts } from './de.ts';
export const LANGUAGES = { de, en };
export type LanguageId = keyof typeof LANGUAGES;
