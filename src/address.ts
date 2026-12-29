/* The address of the game, and pages on the website of Soft Cap Games. */
import type { LanguageId } from './lang/index.ts';

export const ADDRESS = 'https://browser-game-template.softcapgames.com/';
const WEBSITE = 'https://www.softcapgames.com/';

export const legalPage = (page: string, language: LanguageId) => `${WEBSITE}${language}/${page}/`;
