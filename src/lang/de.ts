/* German texts. Their structure is the model for all other languages. */
const de = {
  locale: 'de-DE',
  name: 'Deutsch',
  title: 'Schattenseite',
  start: {
    intro:
      'Im Papiertheater tragen dich nur Schatten. Verschiebe die Lampe, und alle Schatten wandern. So baust du dir den Weg zur Tür.',
    play: 'Spielen',
    language: 'Sprache',
    progress: (n: number, all: number) => `${n} von ${all} Szenen geschafft`,
    stars: (n: number, all: number) => `${n} von ${all} Sternen`,
    scene: (n: number, name: string, solved: boolean, star: boolean) =>
      `Szene ${n}: ${name}` +
      (solved ? `, geschafft, Stern ${star ? 'geholt' : 'fehlt noch'}` : ''),
    act: (n: number) => `Akt ${n}`,
    version: (v: string) => `Version ${v}`,
  },
  game: {
    home: 'Zum Start',
    scene: (n: number, name: string) => `${n}. ${name}`,
    stage: (name: string) => `Bühne: ${name}`,
    sparks: (n: number, all: number) => `Funken ${n} von ${all}`,
    locks: (n: number, all: number) => `Schlösser ${n} von ${all}`,
    star: 'Stern geholt',
    sound: 'Geräusche',
    music: 'Musik',
    figurePad: 'Laufen, hoch: Springen',
    lampPad: 'Lampe',
    restart: 'Szene neu (R)',
    next: 'Nächste Szene',
    fall: 'Abgestürzt! Noch einmal.',
    thorns: 'Autsch, Dornen! Noch einmal.',
    solved: 'Szene geschafft!',
    withStar: 'Mit Stern!',
    actSolved: (n: number) => `Applaus! Akt ${n} ist geschafft.`,
    allSolved: 'Applaus! Das war die letzte Szene.',
  },
  help: {
    title: 'So geht es',
    move: 'Laufe mit A und D und springe mit W oder der Leertaste, oder wische mit dem linken Daumen im linken Feld: zur Seite läuft die Figur, solange du den Daumen dort hältst, nach oben springt sie.',
    lamp: 'Ziehe die Lampe mit Maus oder Finger, wische mit dem rechten Daumen im Feld „Lampe“, oder bewege sie mit den Pfeiltasten. Sie bleibt im gestrichelten Feld.',
    camera:
      'Auf dem Handy im Hochformat siehst du nur einen Teil der Bühne. Wische irgendwo über die Bühne, um die Lampe zu bewegen. Zeichen am Rand zeigen, wo Lampe, Tür und Funken sind.',
    shadows:
      'Schatten wandern immer entgegen der Lampe. Je weiter ein Gegenstand von der Wand entfernt hängt, desto schneller. Stehst du auf einem Schatten, trägt er dich mit. Von unten kannst du hindurchspringen.',
    sparks: 'Die Tür ist verschlossen, bis du alle Funken der Szene hast.',
    locks:
      'Hängt ein Schloss an der Wand, ist die Tür nur offen, solange ein Schatten darauf liegt.',
    silk: 'Der Schatten von Seide trägt dich nur einen Moment, dann reißt sie. Kurz darauf ist sie wieder ganz.',
    star: 'In jeder Szene hängt ein goldener Stern. Die Tür braucht ihn nicht, aber er zählt nur, wenn du mit ihm durch die Tür gehst.',
  },
  scenes: {
    push: {
      name: 'Die Lampe schiebt',
      hint: 'Der Sprung ist zu weit. Zieh die Lampe nach links, dann wandert der Schatten nach rechts.',
    },
    lift: { name: 'Aufzug', hint: 'Lampe runter, Schatten rauf. Stell dich drauf und fahr mit.' },
    tempo: {
      name: 'Zwei Tempi',
      hint: 'Die Kiste hängt weit vorn und ihr Schatten ist schnell. Das Buch hängt nah an der Wand und bleibt fast stehen.',
    },
    thorns: {
      name: 'Dornen',
      hint: 'Auch Dornen werfen Schatten, und der ist gefährlich. Schaff ihn aus dem Weg.',
    },
    sparks: {
      name: 'Drei Funken',
      hint: 'Die Tür geht erst auf, wenn du alle Funken eingesammelt hast.',
    },
    fan: {
      name: 'Der Fächer',
      hint: 'Drei Schatten auf einem Haufen, aber jeder hat sein eigenes Tempo. Zieh sie auseinander.',
    },
    island: {
      name: 'Dornenflut',
      hint: 'Die Dornen sind zu breit für einen Sprung. Aber sie kommen nicht überall hin.',
    },
    dive: {
      name: 'Sprung ins Leere',
      hint: 'Unten ist nichts, was dich auffängt. Noch nicht.',
    },
    curtain: {
      name: 'Vorhang hoch',
      hint: 'Der Dornenvorhang läuft vor dir her. Heb ihn an, bevor du ankommst.',
    },
    finale: { name: 'Schlussvorhang', hint: 'Alles zusammen: Aufzug, Dornen und Funken.' },
    keyhole: {
      name: 'Schlüsselloch',
      hint: 'Die Tür ist nur offen, solange ein Schatten auf dem Schloss liegt.',
    },
    silk: { name: 'Seide', hint: 'Seide trägt dich nur einen Moment. Bleib nicht stehen.' },
    return: {
      name: 'Zurück auf Anfang',
      hint: 'Der Aufzug ist auch der Schlüssel. Bist du oben, wird er unten gebraucht.',
    },
    pair: {
      name: 'Zwei Schlösser',
      hint: 'Beide zugleich, und jeder Schatten hat sein eigenes Tempo.',
    },
    guard: {
      name: 'Dornenschloss',
      hint: 'Nur die Dornen passen auf das Schloss. Überleg dir, auf welcher Seite du dann stehst.',
    },
    embers: {
      name: 'Eilige Funken',
      hint: 'Links trägt dich nur Seide. Hol den Funken und dreh sofort um.',
    },
    relay: {
      name: 'Staffellauf',
      hint: 'Keine Seide hält bis ganz nach oben. Steig rechtzeitig um.',
    },
    gate: { name: 'Dornentor', hint: 'Zwischen den Dornen ist eine Lücke, und auch sie wandert.' },
    patience: {
      name: 'Geduld',
      hint: 'Eine Brücke und ein Schlüssel, aber beides ist dieselbe Seide.',
    },
    encore: {
      name: 'Großes Finale',
      hint: 'Seide, Schloss und Dornen. Oben zählt, welchen Weg die Lampe zurück nimmt.',
    },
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
