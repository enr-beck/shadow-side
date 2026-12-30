/* English texts, same structure as de.ts. */
import type { Texts } from './de.ts';

const en: Texts = {
  locale: 'en-GB',
  name: 'English',
  title: 'Shadow Side',
  start: {
    intro:
      'In the paper theatre, only shadows carry you. Move the lamp, and all shadows wander. That is how you build your way to the door.',
    play: 'Play',
    language: 'Language',
    progress: (n, all) => `${n} of ${all} scenes solved`,
    scene: (n, name, solved) => (solved ? `Scene ${n}: ${name}, solved` : `Scene ${n}: ${name}`),
    version: (v) => `Version ${v}`,
  },
  game: {
    home: 'To the start',
    scene: (n, name) => `${n}. ${name}`,
    stage: (name) => `Stage: ${name}`,
    sparks: (n, all) => `Sparks ${n} of ${all}`,
    figurePad: 'Walk, up: jump',
    lampPad: 'Lamp',
    restart: 'Restart scene (R)',
    next: 'Next scene',
    fall: 'You fell! Try again.',
    thorns: 'Ouch, thorns! Try again.',
    solved: 'Scene solved!',
    allSolved: 'Applause! That was the last scene.',
  },
  help: {
    title: 'How to play',
    move: 'Walk with A and D and jump with W or the space bar, or swipe with your left thumb on the left pad: sideways, the figure walks for as long as you keep the thumb there, and upwards, it jumps.',
    lamp: 'Drag the lamp with the mouse or a finger, swipe with your right thumb on the pad “Lamp”, or move it with the arrow keys. It stays within the dashed area.',
    camera:
      'On a phone in portrait format, you only see a part of the stage. Swipe anywhere on the stage to move the lamp. Signs at the edge show where the lamp, the door and the sparks are.',
    shadows:
      'Shadows always move against the lamp. The further a thing hangs from the wall, the faster. If you stand on a shadow, it carries you along. From below, you can jump through it.',
    sparks: 'The door is locked until you have all sparks of the scene.',
  },
  scenes: {
    push: {
      name: 'The lamp pushes',
      hint: 'The jump is too far. Drag the lamp to the left, and the shadow moves to the right.',
    },
    lift: { name: 'Lift', hint: 'Lamp down, shadow up. Stand on it and ride along.' },
    tempo: {
      name: 'Two speeds',
      hint: 'The crate hangs far in front and its shadow is fast. The book hangs close to the wall and hardly moves.',
    },
    thorns: {
      name: 'Thorns',
      hint: 'Thorns cast a shadow too, and it is dangerous. Get it out of the way.',
    },
    sparks: {
      name: 'Three sparks',
      hint: 'The door only opens once you have collected all sparks.',
    },
    fan: {
      name: 'The fan',
      hint: 'Three shadows in one heap, but each has its own speed. Pull them apart.',
    },
    island: {
      name: 'Tide of thorns',
      hint: 'The thorns are too wide to jump over. But they cannot get everywhere.',
    },
    dive: {
      name: 'Leap into the void',
      hint: 'There is nothing below to catch you. Not yet.',
    },
    curtain: {
      name: 'Raise the curtain',
      hint: 'The curtain of thorns runs ahead of you. Lift it before you arrive.',
    },
    finale: { name: 'Final curtain', hint: 'Everything together: lift, thorns and sparks.' },
  },
  changelog: {
    title: 'What’s new?',
    back: 'Back',
    unread: 'Unread',
    unreadCount: (n) => `${n} unread`,
    today: 'Today',
    yesterday: 'Yesterday',
    newer: 'Newer',
    older: 'Older',
    page: (n, all) => `Page ${n} of ${all}`,
  },
  update: { text: 'There is a new version.', reload: 'Reload' },
  legal: { imprint: 'Imprint', privacy: 'Privacy' },
};

export default en;
