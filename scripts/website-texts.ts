/* What softcapgames.com says about the game. Numbers come from the code, so they are always right. */
import type { LanguageId } from '../src/lang/index.ts';
import { LEVEL_NAMES, RANDOM } from '../src/random.ts';
import { ACT, SCENES } from '../src/scenes.ts';

const scenes = SCENES.length;
const acts = scenes / ACT;
const random = RANDOM.length;
const levels = LEVEL_NAMES.length;
const moods = new Set(SCENES.map(({ mood }) => mood)).size;

interface WebsiteTexts {
  /* On the start page of the website, too */
  text: string;
  facts: string[];
  /* Describes the first picture */
  alt: string;
  features: { title: string; text: string }[];
  /* Captions of the pictures in the size of a phone */
  screens: { phone: string; solved: string; scenes: string };
  gallery: { title: string; text: string };
}

export const texts: Record<LanguageId, WebsiteTexts> = {
  de: {
    text: 'Im Papiertheater tragen dich nur Schatten. Verschiebst du die Lampe, wandern alle Schatten in die andere Richtung. So baust du dir mit Licht den Weg zur Tür.',
    facts: ['Jump ’n’ Run mit Licht und Schatten', 'Allein', `${scenes} Szenen in ${acts} Akten`],
    alt: 'Die Bühne eines Papiertheaters: Eine Lampe wirft die Schatten von Kiste und Buch an die Wand, darauf ist die Spielfigur unterwegs.',
    features: [
      {
        title: 'Zwei Dinge zugleich',
        text: 'Du steuerst die Figur und die Lampe. Stehst du auf einem Schatten, trägt er dich mit.',
      },
      {
        title: 'Jeder Schatten hat sein Tempo',
        text: 'Was weit vor der Wand hängt, wirft einen schnellen Schatten. Was nah an der Wand hängt, bewegt sich kaum. Pendel schwingen sogar von selbst, und die Lampe im Spiegel wirft Schatten, die andersherum wandern. Auf Leuchtfarbe bleibt sogar ein Abdruck zurück, der dich noch einen Moment trägt. Und hängen zwei Dinge am selben Faden, hebst du das eine, indem du auf dem Schatten des anderen sinkst. Kerzen brennen Löcher in jeden Schatten, auch in den der Dornen. Und manche Dinge fahren auf Schienen: Nah an der Lampe wird ihr Schatten riesig, nah an der Wand winzig.',
      },
      {
        title: 'Dornen und Funken',
        text: 'Auch Dornen werfen Schatten, und die sind gefährlich. Manche Türen öffnen sich erst, wenn du alle Funken hast oder ein Schatten auf dem Schloss liegt.',
      },
      {
        title: 'Zum Ausprobieren',
        text: 'Nach einem Sturz stehst du sofort wieder am Anfang der Szene. Kommst du nicht weiter, flüstert dir der Souffleur einen Tipp zu. Wer mehr will, holt sich in jeder Szene den goldenen Stern.',
      },
      {
        title: 'Zufall in Stufen',
        text: `Neben den Akten warten ${random} gewürfelte Szenen in ${levels} Stufen von leicht bis schwer. Welche als Nächstes kommt, entscheidet der Zufall.`,
      },
      {
        title: 'Ein richtiges Theater',
        text: 'Vorhang, Holzboden und gemalte Kulissen aus Papier. Dazu spielt eine Spieluhr, und für jede geschaffte Szene fällt der Vorhang.',
      },
      {
        title: 'Auch auf dem Handy und ohne Netz',
        text: 'Der linke Daumen steuert die Figur, der rechte die Lampe. Im Hochformat folgt dir die Bühne. Das Spiel lässt sich als App installieren.',
      },
    ],
    screens: {
      phone: 'Auf dem Handy folgt dir die Bühne',
      solved: 'Vorhang zu, Szene geschafft',
      scenes: 'Die Szenen eines Akts auf einen Blick',
    },
    gallery: {
      title: 'Abend, Wald, Nacht und Morgen',
      text: `Die ${scenes} Szenen spielen in ${moods} Stimmungen, jede mit eigenen Kulissen und Farben.`,
    },
  },
  en: {
    text: 'In the paper theatre, only shadows carry you. Move the lamp, and all shadows wander the other way. That is how you build your path to the door with light.',
    facts: [
      'Platform game with light and shadow',
      'Single-player',
      `${scenes} scenes in ${acts} acts`,
    ],
    alt: 'The stage of a paper theatre: a lamp casts the shadows of a crate and a book on the wall, and the figure is making its way across them.',
    features: [
      {
        title: 'Two things at once',
        text: 'You control the figure and the lamp. If you stand on a shadow, it carries you along.',
      },
      {
        title: 'Every shadow has its own speed',
        text: 'Whatever hangs far from the wall casts a fast shadow. Whatever hangs close to it hardly moves. Pendulums even swing by themselves, and the lamp in the mirror casts shadows that move the other way. On glowing paint, they even leave a print that carries you a moment longer. And where two things hang on the same thread, you lift one by sinking on the shadow of the other. Candles burn holes into every shadow, even into that of thorns. And some things run on rails: close to the lamp their shadow is huge, close to the wall tiny.',
      },
      {
        title: 'Thorns and sparks',
        text: 'Thorns cast shadows too, and those are dangerous. Some doors only open once you have all sparks, or while a shadow lies on the lock.',
      },
      {
        title: 'Made for trying things out',
        text: 'After a fall, you are back at the start of the scene at once. If you get stuck, the prompter whispers a hint to you. If you want more, get the golden star in every scene.',
      },
      {
        title: 'Random scenes by level',
        text: `Besides the acts, ${random} rolled scenes are waiting in ${levels} levels from easy to hard. Chance decides which one comes next.`,
      },
      {
        title: 'A real theatre',
        text: 'A curtain, a wooden floor and painted scenery made of paper. A music box plays along, and the curtain falls for every scene you solve.',
      },
      {
        title: 'On your phone and offline, too',
        text: 'Your left thumb controls the figure, your right thumb the lamp. In portrait format the stage follows you. You can install the game as an app.',
      },
    ],
    screens: {
      phone: 'On a phone, the stage follows you',
      solved: 'Curtain down, scene solved',
      scenes: 'The scenes of an act at a glance',
    },
    gallery: {
      title: 'Evening, forest, night and morning',
      text: `The ${scenes} scenes are set in ${moods} moods, each with its own scenery and colours.`,
    },
  },
};
