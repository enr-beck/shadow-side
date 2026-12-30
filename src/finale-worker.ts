/* Calculates the sounds at the end of a scene next to the game, so that the picture never stops for it */
import { buildFinale, type Ears, type Finale } from './finale.ts';

export type Finales = Record<Finale, Ears>;
const finales: Finales = { solved: buildFinale('solved'), act: buildFinale('act') };
postMessage(finales);
