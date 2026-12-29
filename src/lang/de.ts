/* German texts. Their structure is the model for all other languages. */
const de = {
  locale: 'de-DE',
  name: 'Deutsch',
  title: 'Browserspiel-Vorlage',
  start: {
    intro: 'Tippe so schnell du kannst auf das leuchtende Feld. Daneben kostet einen Punkt.',
    play: 'Spielen',
    language: 'Sprache',
    version: (v: string) => `Version ${v}`,
  },
  game: {
    field: (n: number, lit: boolean) => (lit ? `Feld ${n}, leuchtet` : `Feld ${n}`),
    points: (n: number) => (n === 1 ? '1 Punkt' : `${n} Punkte`),
    seconds: (n: number) => `${n} s`,
  },
  end: {
    title: 'Die Zeit ist um',
    record: 'Neuer Rekord!',
    best: (n: number) => `Dein Rekord: ${n}`,
    again: 'Noch einmal',
    home: 'Zum Start',
  },
  changelog: {
    title: 'Was ist neu?',
    back: 'Zurück',
    unread: 'Ungelesen',
    unreadCount: (n: number) => `${n} ungelesen`,
    today: 'Heute',
    yesterday: 'Gestern',
    newer: 'Neuere',
    older: 'Ältere',
    page: (n: number, all: number) => `Seite ${n} von ${all}`,
  },
  update: { text: 'Es gibt eine neue Version.', reload: 'Neu laden' },
  legal: { imprint: 'Impressum', privacy: 'Datenschutz' },
};

export default de;
export type Texts = typeof de;
