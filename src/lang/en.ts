/* English texts, same structure as de.ts. */
import type { Texts } from './de.ts';

const en: Texts = {
  locale: 'en-GB',
  name: 'English',
  title: 'Browser Game Template',
  start: {
    intro: 'Tap the lit field as fast as you can. Missing it costs a point.',
    play: 'Play',
    language: 'Language',
    version: (v) => `Version ${v}`,
  },
  game: {
    field: (n, lit) => (lit ? `Field ${n}, lit` : `Field ${n}`),
    points: (n) => (n === 1 ? '1 point' : `${n} points`),
    seconds: (n) => `${n} s`,
  },
  end: {
    title: 'Time is up',
    record: 'New record!',
    best: (n) => `Your record: ${n}`,
    again: 'Once more',
    home: 'To the start',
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
