/* German texts. Their structure is the model for all other languages. */
const de = {
  locale: 'de-DE',
  name: 'Deutsch',
  title: 'Schattenseite',
  start: {
    intro:
      'Im Papiertheater tragen dich nur Schatten. Verschiebe die Lampe, und alle Schatten wandern. So baust du dir den Weg zur Tür.',
    play: 'Spielen',
    ticket: 'Eintrittskarte',
    /* Below the number of the scene */
    ticketScene: 'Szene',
    /* The label of the ticket */
    playScene: (n: number, name: string) => `Spielen, Szene ${n}: ${name}`,
    programme: 'Programm',
    /* Stamped on the posters of solved acts */
    played: 'Gespielt',
    language: 'Sprache',
    /* Whether the music goes on while the game is not on the screen */
    background: 'Musik im Hintergrund',
    progress: (n: number, all: number) => `${n} von ${all} Szenen geschafft`,
    stars: (n: number, all: number) => `${n} von ${all} Sternen`,
    scene: (n: number, name: string, solved: boolean, star: boolean) =>
      `Szene ${n}: ${name}` +
      (solved ? `, geschafft, Stern ${star ? 'geholt' : 'fehlt noch'}` : ''),
    act: (n: number) => `Akt ${n}`,
    version: (v: string) => `Version ${v}`,
  },
  /* What each act is about. On the narrow buttons of the start screen, so short. */
  acts: [
    'Lampe',
    'Schlösser',
    'Pendel',
    'Spiegel',
    'Leuchtfarbe',
    'Gegengewichte',
    'Kerzen',
    'Schiebekulissen',
  ],
  game: {
    home: 'Zum Start',
    scene: (n: number, name: string) => `${n}. ${name}`,
    /* On the curtain before a scene */
    place: (act: number, n: number) => `Akt ${act} · Szene ${n}`,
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
  /* Scenes that were rolled in advance. Their hints and tips are put together from these pieces. */
  random: {
    title: 'Zufall',
    about: (levels: number) => `${levels} Stufen`,
    intro: 'Gewürfelte Szenen, bei jedem Klick eine andere.',
    levels: { easy: 'Leicht', medium: 'Mittel', tricky: 'Knifflig', hard: 'Schwer' },
    level: ([a, b]: readonly [number, number], [c, d]: readonly [number, number]) =>
      `${a} bis ${b} Mechaniken, ${c} bis ${d} Lampenzüge`,
    scene: (level: string, n: number) => `${level} ${n}`,
    levelSolved: (level: string) => `Applaus! Alle Szenen der Stufe „${level}“ sind geschafft.`,
    parts: {
      sparks: 'Funken',
      silk: 'Seide',
      pendulum: 'Pendel',
      mirror: 'Spiegel',
      paint: 'Leuchtfarbe',
      weights: 'Gegengewichte',
      candles: 'Kerzen',
      rails: 'Schiebekulissen',
      thorns: 'Dornen',
      lock: 'ein Schloss',
      twoLocks: 'zwei Schlösser',
    },
    hint: (parts: string, moves: number, jumps: number) =>
      `${parts}. Es geht mit ${moves} Lampenzügen und ${jumps} Sprüngen.`,
    tip: 'So fängt ein ruhiger Weg an:',
    lamp: (directions: string) => `Zieh die Lampe ${directions}.`,
    then: 'und dann',
    directions: { left: 'nach links', right: 'nach rechts', up: 'nach oben', down: 'nach unten' },
    places: {
      start: 'Geh zurück an den Anfang.',
      door: 'Spring zur Tür.',
      ledge: 'Spring auf den Absatz.',
      plate: {
        only: 'Tritt auf die Platte.',
        again: 'Tritt noch einmal auf die Platte.',
        left: 'Tritt auf die linke Platte.',
        right: 'Tritt auf die rechte Platte.',
      },
      crate: 'der Kiste',
      book: 'des Buchs',
      silk: 'der Seide',
      other: { crate: 'der anderen Kiste', book: 'des anderen Buchs', silk: 'der anderen Seide' },
    },
    shadow: {
      first: (thing: string) => `Spring auf den Schatten ${thing}.`,
      second: (thing: string) => `Spring auf den zweiten Schatten ${thing}.`,
      print: (thing: string) => `Spring auf den Abdruck ${thing}.`,
    },
  },
  prompter: {
    offer: 'Der Souffleur hilft dir.',
    show: 'Anfang zeigen',
    stop: 'Selbst spielen',
    showing: 'So fängt es an …',
    yourTurn: 'Jetzt du!',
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
    pendulum:
      'Manche Gegenstände schwingen an ihren Fäden, und ihr Schatten schwingt mit. Mit der Lampe verschiebst du den ganzen Schwung.',
    mirror:
      'In manchen Szenen hängt ein Spiegel. Die Lampe darin gibt einigen Gegenständen einen zweiten Schatten mit hellem Rand. Er wandert seitlich andersherum, nach oben und unten aber wie der erste. Liegen beide übereinander, wechselst du mit einem Sprung vom einen auf den anderen.',
    paint:
      'Auf manchen Wänden ist grüne Leuchtfarbe. Lässt du die Lampe kurz ruhen und bewegst sie dann, hinterlässt dort jeder Schatten einen Abdruck, der drei Sekunden bleibt. Er trägt dich wie ein Schatten, wandert aber nicht mit. Auch auf einem Schloss zählt er, und Dornen bleiben gefährlich.',
    weights:
      'Hängen zwei Gegenstände am selben Faden, sind sie Gegengewichte: Stehst du auf dem Schatten des einen, sinkt er, und der andere steigt. Gehst du herunter, bleiben beide, wo sie sind.',
    candles:
      'Kerzen löschen den Teil eines Schattens aus, den sie beleuchten. Dort trägt er dich nicht, und auch Dornen sind dort harmlos. Feste Absätze bleiben, wie sie sind.',
    rails:
      'Trittst du auf eine Platte, fahren alle Gegenstände mit demselben Zeichen an das andere Ende ihrer Schiene, und beim nächsten Tritt wieder zurück. Nah an der Lampe ist ein Schatten groß und schnell, nah an der Wand klein und langsam. Dabei wandert er auch von der Lampe weg oder zu ihr hin.',
    star: 'In jeder Szene hängt ein goldener Stern. Die Tür braucht ihn nicht, aber er zählt nur, wenn du mit ihm durch die Tür gehst.',
    prompter:
      'Kommst du in einer Szene mehrmals nicht weiter, flüstert dir der Souffleur einen deutlicheren Tipp zu. Auf Wunsch macht dir eine blasse Figur den Anfang vor.',
  },
  scenes: {
    push: {
      name: 'Die Lampe schiebt',
      hint: 'Der Sprung ist zu weit. Zieh die Lampe nach links, dann wandert der Schatten nach rechts.',
      tip: 'Spring auf den Schatten des Buchs und bleib darauf stehen. Zieh die Lampe ganz nach links, und er trägt dich hinüber. Von seinem rechten Rand springst du zur Tür.',
    },
    lift: {
      name: 'Aufzug',
      hint: 'Lampe runter, Schatten rauf. Stell dich drauf und fahr mit.',
      tip: 'Spring auf den Schatten der Kiste. Zieh die Lampe erst nach links und dann nach unten, so fährst du nach rechts oben. Auf der Höhe der Tür springst du hinüber.',
    },
    tempo: {
      name: 'Zwei Tempi',
      hint: 'Die Kiste hängt weit vorn und ihr Schatten ist schnell. Das Buch hängt nah an der Wand und bleibt fast stehen.',
      tip: 'Zieh die Lampe ein Stück nach unten, sonst hängt das Buch zu tief. Spring auf die Kiste und fahr nach rechts, indem du die Lampe nach links ziehst. Vom Buch aus springst du zur Tür.',
    },
    thorns: {
      name: 'Dornen',
      hint: 'Auch Dornen werfen Schatten, und der ist gefährlich. Schaff ihn aus dem Weg.',
      tip: 'Zieh die Lampe nach unten, bis die Dornen so hoch hängen, dass du darunter durchlaufen kannst. Danach hilft dir das Buch über die letzte Lücke.',
    },
    sparks: {
      name: 'Drei Funken',
      hint: 'Die Tür geht erst auf, wenn du alle Funken eingesammelt hast.',
      tip: 'Stell dich auf die Kiste und zieh die Lampe ganz nach unten, dann erreichst du den Funken in der Mitte. Zieh sie oben nach rechts, und die Kiste trägt dich zum linken. Zum rechten bringt dich das Buch.',
    },
    fan: {
      name: 'Der Fächer',
      hint: 'Drei Schatten auf einem Haufen, aber jeder hat sein eigenes Tempo. Zieh sie auseinander.',
      tip: 'Spring über die beiden Bücher bis auf die Kiste ganz oben. Zieh die Lampe erst dann ganz nach links: Die Kiste ist am schnellsten und trägt dich bis vor die Tür.',
    },
    island: {
      name: 'Dornenflut',
      hint: 'Die Dornen sind zu breit für einen Sprung. Aber sie kommen nicht überall hin.',
      tip: 'Zieh die Lampe nach links, dann strömen die Dornen nach rechts. Lauf ihnen hinterher und spring auf das Podest. Zieh die Lampe nun ganz nach rechts, und die Dornen fließen unter dir vorbei.',
    },
    dive: {
      name: 'Sprung ins Leere',
      hint: 'Unten ist nichts, was dich auffängt. Noch nicht.',
      tip: 'Spring nach rechts ab und zieh die Lampe sofort nach oben. Dann sinkt die Kiste und fängt dich unten beim Funken auf. Zieh die Lampe nach links, und sie trägt dich zur Tür.',
    },
    curtain: {
      name: 'Vorhang hoch',
      hint: 'Der Dornenvorhang läuft vor dir her. Heb ihn an, bevor du ankommst.',
      tip: 'Fahr auf der Kiste nach rechts und halte kurz vor dem Ziel an. Zieh die Lampe dann nach unten: Der Vorhang steigt schneller als die Kiste, und du kommst unter ihm durch.',
    },
    finale: {
      name: 'Schlussvorhang',
      hint: 'Alles zusammen: Aufzug, Dornen und Funken.',
      tip: 'Fahr mit der Kiste hoch zum ersten Funken. Lass sie wieder sinken und fahr nach rechts zum zweiten. Zieh die Lampe dann ganz nach unten: Die Dornen steigen aus dem Weg, und über das Buch kommst du zur Tür.',
    },
    keyhole: {
      name: 'Schlüsselloch',
      hint: 'Die Tür ist nur offen, solange ein Schatten auf dem Schloss liegt.',
      tip: 'Fahr wie in der ersten Szene mit dem Buch hinüber. Bist du vor der Tür, zieh die Lampe nach rechts und etwas nach unten, bis der Schatten der Kiste das Schloss verdeckt.',
    },
    silk: {
      name: 'Seide',
      hint: 'Seide trägt dich nur einen Moment. Bleib nicht stehen.',
      tip: 'Zieh die Lampe zuerst ein Stück nach rechts, dann liegen die Tücher näher beieinander. Lauf dann ohne Pause: auf das erste Tuch, auf das letzte, zur Tür.',
    },
    return: {
      name: 'Zurück auf Anfang',
      hint: 'Der Aufzug ist auch der Schlüssel. Bist du oben, wird er unten gebraucht.',
      tip: 'Fahr mit der Kiste nach oben und spring zur Tür. Zieh die Lampe dann wieder nach oben und ein Stück nach rechts, bis die Kiste unten auf dem Schloss liegt.',
    },
    pair: {
      name: 'Zwei Schlösser',
      hint: 'Beide zugleich, und jeder Schatten hat sein eigenes Tempo.',
      tip: 'Steig auf das Buch und zieh die Lampe nach unten. Zieh sie dann etwas nach links, bis auf beiden Schlössern ein Schatten liegt. Lass sie dort und spring vom Buch zur Tür.',
    },
    guard: {
      name: 'Dornenschloss',
      hint: 'Nur die Dornen passen auf das Schloss. Überleg dir, auf welcher Seite du dann stehst.',
      tip: 'Spring hinüber und zieh die Lampe nach unten, bis du unter den Dornen durchpasst. Stehst du auf der rechten Seite, zieh sie wieder nach oben, bis die Dornen auf dem Schloss liegen.',
    },
    embers: {
      name: 'Eilige Funken',
      hint: 'Links trägt dich nur Seide. Hol den Funken und dreh sofort um.',
      tip: 'Spring auf die Seide, von ihrem linken Rand hoch zum Funken und lauf sofort zurück. Den rechten Funken erreichst du mit einem Sprung vom Buch, am besten mit der Lampe weiter links.',
    },
    relay: {
      name: 'Staffellauf',
      hint: 'Keine Seide hält bis ganz nach oben. Steig rechtzeitig um.',
      tip: 'Spring vom ersten Tuch gleich auf das zweite und zieh erst dort die Lampe nach unten. Alle Tücher steigen zusammen. Spring auf das dritte, bevor deines reißt, und von dort zur Tür.',
    },
    gate: {
      name: 'Dornentor',
      hint: 'Zwischen den Dornen ist eine Lücke, und auch sie wandert.',
      tip: 'Fahr auf der Kiste nach rechts und lass die Lampe dabei auf ihrer Höhe. Die Kiste ist schneller als das Tor. Bist du nah genug, spring von ihrem rechten Rand durch die Lücke.',
    },
    patience: {
      name: 'Geduld',
      hint: 'Eine Brücke und ein Schlüssel, aber beides ist dieselbe Seide.',
      tip: 'Spring auf die Seide und zieh die Lampe nach unten. Dann steigen auch die Dornen, und du kommst darunter durch. Warte drüben, bis die Seide wieder ganz ist, und zieh die Lampe nach rechts, bis ihr Schatten auf dem Schloss liegt.',
    },
    encore: {
      name: 'Großes Finale',
      hint: 'Seide, Schloss und Dornen. Oben zählt, welchen Weg die Lampe zurück nimmt.',
      tip: 'Fahr mit der Kiste hoch zum Funken und spring über die Seide zur Tür. Zieh die Lampe dort erst ein wenig nach rechts und dann nach oben, bis die Kiste auf dem Schloss liegt. So kommen die Dornen neben dir herunter.',
    },
    pendulum: {
      name: 'Das Pendel',
      hint: 'Die Kiste schwingt von selbst, und die Lampe verschiebt den ganzen Schwung.',
      tip: 'Warte am Rand, bis der Schatten links ankommt, und spring auf. Zieh die Lampe ganz nach links, dann schwingt er weiter rechts. Spring erst ab, wenn er dort am Ende ist.',
    },
    handover: {
      name: 'Übergabe',
      hint: 'Zwei Pendel, die sich immer nur kurz treffen.',
      tip: 'Spring auf die Kiste und zieh die Lampe ganz nach unten, damit beide Pendel steigen. Wechsle auf das Buch, wenn sich beide in der Mitte treffen. An seinem rechten Ende springst du zur Tür.',
    },
    chime: {
      name: 'Glockenschlag',
      hint: 'Die Kiste schlägt im Takt. Noch trifft sie das Schloss nicht.',
      tip: 'Fahr mit dem Buch hinüber und stell dich vor die Tür. Zieh die Lampe dann ganz nach rechts: Die Kiste schwingt weiter links und trifft bei jedem Schwung das Schloss. Warte einfach vor der Tür.',
    },
    scythe: {
      name: 'Die Sense',
      hint: 'Diese Dornen sind zu breit für einen Sprung. Lauf ihnen hinterher, nicht entgegen.',
      tip: 'Warte links, bis die Dornen wieder nach rechts schwingen, lauf ihnen hinterher und spring auf das Podest. Dort bist du sicher. Sind sie links, spring auf das Buch und zieh die Lampe nach links, dann ist die Tür nah genug.',
    },
    trapeze: {
      name: 'Trapez',
      hint: 'Der Schwung allein reicht zu keinem Funken. Gib ihm mit der Lampe etwas dazu.',
      tip: 'Spring auf die Kiste und zieh die Lampe ganz nach rechts, dann schwingt sie bis unter den linken Funken. Hüpf dort nach oben. Für den rechten Funken ziehst du die Lampe ganz nach links. Zum Aussteigen stellst du sie wieder in die Mitte.',
    },
    gust: {
      name: 'Windstoß',
      hint: 'Die Seide hält keinen ganzen Schwung. Steig erst ein, wenn sie zu dir gekommen ist.',
      tip: 'Zieh die Lampe zuerst ganz nach links. Spring auf, wenn die Seide links umkehrt, und lauf auf ihr an den rechten Rand. Sie trägt dich gerade so weit, dass du die andere Seite mit einem Sprung erreichst.',
    },
    echo: {
      name: 'Doppelschlag',
      hint: 'Zwei Schlösser, zwei Pendel. Sie müssen im selben Moment treffen.',
      tip: 'Spring auf das Buch und zieh die Lampe nur ein kleines Stück nach unten. Dann treffen Kiste und Buch ihre Schlösser gleichzeitig, wenn beide ganz außen sind. Spring zur Tür und warte dort auf diesen Moment.',
    },
    ascent: {
      name: 'Schwungvoll nach oben',
      hint: 'Auf halber Höhe hängen Dornen. Steig auf, solange du links bist.',
      tip: 'Zieh die Lampe ein Stück nach rechts und spring auf, wenn die Kiste links ankommt. Zieh die Lampe sofort weit nach unten, dann schwingst du über die Dornen hinweg. Oben ziehst du sie nach links und springst am rechten Ende zur Tür.',
    },
    rope: {
      name: 'Springseil',
      hint: 'Auf der Fahrt kommen dir die Dornen entgegen. Aber sie hängen tief.',
      tip: 'Bleib auf der Kiste am linken Rand, dort erreichen dich die Dornen noch nicht. Sind sie ganz rechts, zieh die Lampe nach links und geh auf die rechte Hälfte. Kommen die Dornen zurück, spring gerade hoch und danach gleich zur anderen Seite.',
    },
    clockwork: {
      name: 'Das Uhrwerk',
      hint: 'Kiste, Seide und Dornen, jedes in seinem Takt. Und die Kiste wird unten noch einmal gebraucht.',
      tip: 'Fahr mit der Kiste hoch und hol links den Funken. Steig auf die Seide um, wenn sich beide treffen, und zieh die Lampe dabei nach links. An der Tür ziehst du sie erst ein Stück rechts von der Mitte und dann ganz nach oben. So schwingen die Dornen vor dir vorbei und die Kiste über das Schloss.',
    },
    mirror: {
      name: 'Spiegelbild',
      hint: 'Im Spiegel hängt eine zweite Lampe, und auch sie wirft Schatten. Sie bewegt sich seitlich genau andersherum.',
      tip: 'Zieh die Lampe nach rechts und spring auf den linken Schatten. Zieh sie zurück zum Spiegel, bis beide Schatten übereinander liegen, und wechsle mit einem Sprung auf den mit dem hellen Rand. Ziehst du die Lampe jetzt wieder nach rechts, trägt er dich zur Tür.',
    },
    detour: {
      name: 'Hin und zurück',
      hint: 'Die Tür ist gleich über dir, der Funke weit weg. Jeder Schatten kennt nur eine Seite.',
      tip: 'Steig am Spiegel auf den Schatten mit dem hellen Rand um. Zieh die Lampe ganz nach rechts und nach unten und hol den Funken mit einem Sprung am rechten Rand. Zurück am Spiegel wechselst du auf den anderen Schatten, und der trägt dich nach links zur Tür.',
    },
    brambles: {
      name: 'Dornen im Spiegel',
      hint: 'Auch die Dornen haben ein Spiegelbild. Es hängt genau dort, wo du abspringen willst.',
      tip: 'Fahr auf dem Schatten mit dem hellen Rand ganz nach rechts und bleib auf seiner linken Hälfte. Zieh die Lampe dann ganz nach unten, bis die Dornen knapp über der Kiste hängen, und spring über sie hinweg zur Tür.',
    },
    twins: {
      name: 'Zwillinge',
      hint: 'Zwei Schlösser, aber nur eine Kiste. Zum Glück ist sie zweimal da.',
      tip: 'Zieh die Lampe ein Stück nach unten und dann nach rechts, bis auf beiden Schlössern ein Schatten liegt. Lass sie dort. Spring auf das Buch, lauf an seinen rechten Rand und spring zur Tür.',
    },
    cloth: {
      name: 'Ein Tuch, zwei Schatten',
      hint: 'Reißt die Seide, sind beide Schatten weg. Mach in der Mitte eine Pause.',
      tip: 'Zieh die Lampe ganz nach rechts. Lauf über den linken Schatten der Seide auf das Buch und warte dort, bis sie wieder ganz ist. Dann geht es über den rechten Schatten genauso schnell weiter zur Tür.',
    },
    sides: {
      name: 'Links und rechts',
      hint: 'Zwei Funken, zwei Schatten. In der Mitte kannst du umsteigen.',
      tip: 'Spring auf die Kiste und zieh die Lampe nach rechts und nach unten. Am linken Rand erreichst du den Funken mit einem Sprung. Zieh die Lampe zum Spiegel, wechsle mit einem Sprung auf den anderen Schatten und fahr zum rechten Funken. Zurück in der Mitte lässt du dich zur Tür hinunterfallen.',
    },
    reversed: {
      name: 'Seitenverkehrt',
      hint: 'Diesmal geht es nach links. Der Schatten, den du zurücklässt, hat noch etwas zu tun.',
      tip: 'Zieh die Lampe nach links, dann kommt dir ein Schatten entgegen. Steig am Spiegel auf den mit dem hellen Rand um und fahr nach links, die Lampe etwas tiefer. An der Tür ziehst du sie wieder nach oben, bis der andere Schatten rechts auf dem Schloss liegt.',
    },
    pincer: {
      name: 'Dornenzange',
      hint: 'Die Dornen laufen nach beiden Seiten und sind schneller als du. Lass sie über dich hinwegziehen.',
      tip: 'Spring auf die Kiste und zieh die Lampe zuerst ganz nach unten: Die Dornen steigen hoch über dich. Erst dann fährst du zur Mitte, steigst um und fährst nach rechts. Lauf dort einfach vom Rand, ohne zu springen.',
    },
    unison: {
      name: 'Im Gleichschritt',
      hint: 'Die Lampe treibt die beiden Schatten auseinander, aber sie schwingen immer in dieselbe Richtung.',
      tip: 'Zieh die Lampe nach rechts und spring auf, wenn der linke Schatten bei dir ankommt. Schwingt er nach rechts, zieh die Lampe zum Spiegel und wechsle mit einem Sprung auf den Schatten mit dem hellen Rand. Zieh sie wieder nach rechts und spring an seinem rechten Ende zur Tür.',
    },
    hall: {
      name: 'Spiegelsaal',
      hint: 'Kiste, Seide und Dornen, alles doppelt. Und die Kiste wird unten noch einmal gebraucht.',
      tip: 'Fahr auf dem linken Schatten der Kiste ganz nach oben und hol an seinem linken Rand den Funken. Spring auf den rechten Schatten der Seide und zieh die Lampe sofort nach rechts, dann reicht der Sprung zur Tür. Stell dich dort weit nach rechts, denn mit der Lampe kommen auch die Dornen herunter. Zieh sie nach oben, bis die Kiste auf dem Schloss liegt.',
    },
    afterglow: {
      name: 'Nachleuchten',
      hint: 'Grüne Leuchtfarbe merkt sich Schatten. Lass die Lampe kurz ruhen und zieh sie dann weg.',
      tip: 'Fahr auf dem ersten Schatten auf die Leuchtfarbe und halte die Lampe kurz still. Zieh sie dann nach rechts: Du bleibst auf dem Abdruck, und der zweite Schatten kommt dir entgegen. Spring hinüber und fahr mit der Lampe nach links zur Tür.',
    },
    reminder: {
      name: 'Merkzettel',
      hint: 'Zwei Schlösser und nur ein Buch davor. Aber die Wand hat ein kurzes Gedächtnis.',
      tip: 'Zieh die Lampe nach rechts, damit die Kiste näher kommt, und fahr auf ihr mit der Lampe nach links zur Tür. Dort liegt der Schatten des Buchs auf dem rechten Schloss. Halte kurz still und zieh die Lampe dann zügig nach rechts, bis er auch auf dem linken liegt.',
    },
    fabric: {
      name: 'Der Stoff merkt sich dich',
      hint: 'Seide reißt nach einem Moment. Ihr Abdruck hält länger.',
      tip: 'Lass die Lampe ruhen, bevor du auf die Seide springst, und beweg sie, sobald du über der Leuchtfarbe stehst: Der Abdruck reißt nicht. So kommst du in kurzen Etappen an den rechten Rand der Farbe. Hol dir von dort die Kiste und fahr zur Tür.',
    },
    storeys: {
      name: 'Stockwerke',
      hint: 'Das Buch hängt zu hoch, und mit der Lampe steigt es immer mit. Fast immer.',
      tip: 'Spring auf die Kiste, zieh die Lampe ganz nach unten und halte sie kurz still. Zieh sie dann ganz nach oben: Du bleibst oben auf dem Abdruck, und das Buch kommt zu dir herunter. Spring hinauf und fahr mit der Lampe nach unten zur Tür.',
    },
    burrs: {
      name: 'Dornenschlüssel',
      hint: 'Nur die Dornen reichen bis zum Schloss. Aber die Leuchtfarbe merkt sich bloß ihre Spitzen.',
      tip: 'Warte unten vor dem Absatz der Tür. Zieh die Lampe nach links, bis die Dornen auf dem Schloss liegen, und halte sie kurz still. Zieh sie zurück nach rechts, und sobald die Dornen an dir vorbei sind, läufst du unter ihrem Abdruck zur Tür.',
    },
    snapshot: {
      name: 'Momentaufnahme',
      hint: 'Die beiden schwingen immer im Gleichschritt. Ein kleiner Ruck an der Lampe hält den Augenblick fest.',
      tip: 'Spring auf die Kiste und warte, bis sie ganz rechts ist. Zieh dann kurz an der Lampe: Du bleibst auf dem Abdruck stehen, während die Kiste zurückschwingt. Wenn das Buch zu dir herüberschwingt, springst du hinüber und fährst mit ihm zur Tür.',
    },
    double: {
      name: 'Doppelt belichtet',
      hint: 'Drei Schlösser, ein Buch und ein Spiegel. Zweimal hinsehen reicht.',
      tip: 'Spring auf die Kiste und steig am Spiegel mit einem Sprung auf den Schatten mit dem hellen Rand um. Er trägt dich mit der Lampe nach rechts zur Tür. Dort ziehst du die Lampe zum Spiegel, hältst sie kurz still und ziehst sie wieder nach rechts, bis das Buch auf den beiden äußeren Schlössern liegt.',
    },
    errand: {
      name: 'Botengang',
      hint: 'Die Tür ist gleich nebenan, der Funke am anderen Ende. Du musst hin und wieder zurück.',
      tip: 'Hinüber geht es wie beim Nachleuchten: auf dem Abdruck warten und den zweiten Schatten holen. Spring an seinem rechten Ende zum Funken. Für den Rückweg fährst du mit der Lampe nach rechts bis auf die Leuchtfarbe, hältst kurz still und holst dir mit der Lampe nach links den ersten Schatten zurück.',
    },
    attic: {
      name: 'Dachboden',
      hint: 'Zwei Stockwerke hintereinander. Jeder Abdruck hält nur drei Sekunden.',
      tip: 'Fahr auf der Kiste nach oben und halte die Lampe unten kurz still. Lampe hoch, dann kommt das Buch herunter: Spring hinauf und mach dort dasselbe noch einmal. Von der oberen Kiste springst du nach links zur Tür.',
    },
    darkroom: {
      name: 'Dunkelkammer',
      hint: 'Kiste, Seide, Dornen und Leuchtfarbe. Und oben an der Tür fängt die Arbeit erst an.',
      tip: 'Fahr auf der Kiste nach oben und hol links den Funken. Warte auf dem Abdruck der Kiste, bis mit der Lampe nach oben die Seide herunterkommt, und fahr mit ihr sofort hinauf. Stell dich an der Tür ganz nach rechts, halte die Lampe unten kurz still und zieh sie dann ganz nach oben. So liegt die Kiste auf dem einen Schloss und ihr Abdruck auf dem anderen.',
    },
    weights: {
      name: 'Gegengewichte',
      hint: 'Buch und Kiste hängen am selben Faden. Stehst du auf dem Schatten des einen, sinkt er, und der andere steigt.',
      tip: 'Bleib auf dem Schatten des Buchs, bis er ganz unten ist. Spring auf den Absatz daneben und zieh die Lampe ganz nach rechts. Spring auf den Schatten der Kiste und zieh die Lampe sofort nach links, denn jetzt sinkst du wieder.',
    },
    ballast: {
      name: 'Ballast',
      hint: 'Die Dornen versperren den Weg. Sie hängen am selben Faden wie die Kiste.',
      tip: 'Stell dich auf die Kiste und lass dich ein Stück sinken, dann steigen die Dornen. Zieh die Lampe nach links, damit dich die Kiste nach rechts trägt. Spring hinüber und lauf unter den Dornen hindurch, ohne zu springen.',
    },
    scales: {
      name: 'Genau richtig',
      hint: 'Der Schatten muss auf dem Schloss liegen. Zu hoch ist auch daneben.',
      tip: 'Lass dich auf der linken Kiste sinken, bis die rechte so hoch hängt wie das Schloss, und spring dann hinunter. Schieb ihren Schatten mit der Lampe seitlich auf das Schloss. Hängt sie zu hoch, stell dich kurz auf sie.',
    },
    thread: {
      name: 'Am seidenen Faden',
      hint: 'Diesmal hängt Seide am Faden. Sie reißt, bevor die Kiste hoch genug ist.',
      tip: 'Spring auf die Seide und lass dich fallen, wenn sie reißt. Die Kiste bleibt so hoch, wie sie ist. Warte, bis die Seide wieder ganz ist, und spring noch einmal darauf. Dann kommst du über die Kiste zur Tür.',
    },
    light: {
      name: 'Leichtfüßig',
      hint: 'Je länger du auf der Kiste stehst, desto höher steigen die Dornen.',
      tip: 'Zieh die Lampe zuerst ganz nach rechts, dann kommt dir die Kiste entgegen. Spring darauf und zieh die Lampe sofort nach links. Spring vom rechten Rand über die Dornen, solange sie noch unten sind.',
    },
    gears: {
      name: 'Kleiner Zug, große Wirkung',
      hint: 'Das Buch hängt nah an der Wand, die Kiste weit davor. Ihr Schatten steigt viel schneller, als deiner sinkt.',
      tip: 'Bleib auf dem Buch, bis es ganz unten ist, und spring auf den Absatz daneben. Zieh die Lampe nach rechts, bis du die Kiste erreichst. Auf ihr geht es schnell abwärts, also zieh die Lampe schon beim Absprung nach links.',
    },
    wings: {
      name: 'Zwei Flügel',
      hint: 'Das Buch hebt die Kiste, und die Kiste hat im Spiegel einen zweiten Schatten.',
      tip: 'Lass dich auf dem Buch sinken, dann steigen beide Schatten der Kiste. Steig auf einen davon um und zieh die Lampe nach rechts, er trägt dich zu einem Funken. Für den anderen Funken hebst du die Kiste noch einmal und nimmst den anderen Schatten.',
    },
    pace: {
      name: 'Zwischen den Gewichten',
      hint: 'Hier gibt es keinen festen Absatz. In der Mitte schwingt eine Kiste, und auf ihr sinkst du nicht.',
      tip: 'Lass dich auf dem Buch sinken und spring auf die schwingende Kiste, wenn sie zu dir kommt. Schwingt sie nach rechts, spring auf die andere Kiste und zieh die Lampe nach links. Von ihrem rechten Rand erreichst du die Tür.',
    },
    chain: {
      name: 'Über Kreuz',
      hint: 'Zwei Fäden, vier Schatten. Jeder hebt den übernächsten.',
      tip: 'Der zweite Schatten hebt den vierten, und der bringt dich zur Tür. Spring also nur kurz über den ersten und bleib auf dem zweiten, bis er weit unten ist. Über den dritten kommst du auf den vierten. Zieh die Lampe dabei nach links.',
    },
    balance: {
      name: 'Im Gleichgewicht',
      hint: 'Das Buch hebt die Kiste und gehört auf das Schloss. Die Seide hebt die Dornen an der Tür.',
      tip: 'Lass dich auf dem Buch ganz nach unten sinken und spring auf den Absatz. Spring von dort auf die Seide und bleib, bis sie fast reißt, dann hängen die Dornen hoch genug. Weiter geht es über die Kiste zur Tür. Lauf unter den Dornen hindurch und schieb das Buch mit der Lampe auf das Schloss.',
    },
    candles: {
      name: 'Kerzenschein',
      hint: 'Wo Kerzenlicht auf den Schatten fällt, trägt er nicht.',
      tip: 'Zieh die Lampe nach links, bis das Loch in der Mitte des Schattens liegt. Halte an und spring hinüber. Zieh die Lampe dann erst nach unten und danach ganz nach links.',
    },
    chandelier: {
      name: 'Kronleuchter',
      hint: 'Hinauf geht es im Zickzack. Jede Kerze leuchtet auf eine andere Seite des Schattens.',
      tip: 'Stell dich auf die rechte Seite des Schattens und zieh die Lampe nach unten, bis die erste Kerze unter dir liegt. Halte zwischen zwei Kerzen an und geh auf die andere Seite: vor der zweiten nach links, danach wieder nach rechts zur Tür.',
    },
    lights: {
      name: 'Zwei Lichter',
      hint: 'Zwei Kerzen, zwei Löcher. Nach dem ersten Sprung stehst du auf der falschen Seite.',
      tip: 'Halte die Lampe an, wenn das Loch in der Mitte liegt, und spring hinüber. Lass den Schatten danach nur ein Stück weiterfahren und lauf zu seinem linken Rand zurück, bevor die zweite Kerze kommt.',
    },
    cleansed: {
      name: 'Im Schutz des Lichts',
      hint: 'Über diese Dornen springt niemand. Aber auch ihr Schatten erlischt im Kerzenlicht.',
      tip: 'Bleib stehen und zieh die Lampe nach links, bis die Dornen mitten im Licht der Kerze stehen. Dann kannst du einfach hindurchlaufen, ohne zu springen.',
    },
    sentries: {
      name: 'Zwei Wächter',
      hint: 'Zwei Dornen, zwei Kerzen, aber nur eine Lampe.',
      tip: 'Zieh die Lampe nach links, bis die ersten Dornen im Licht stehen, und lauf hindurch. Warte zwischen den Kerzen und zieh die Lampe ein Stück zurück, bis die zweiten Dornen im Licht stehen.',
    },
    veils: {
      name: 'Über den Flammen',
      hint: 'Seide lässt dir keine Zeit für die Lampe. Richte alles her, bevor du losläufst.',
      tip: 'Zieh die Lampe weit nach unten und ein wenig nach links, bis beide Tücher über dem Licht der Kerzen hängen. Spring erst dann los, von Tuch zu Tuch und weiter zur Tür.',
    },
    flicker: {
      name: 'Flackern',
      hint: 'Die Kiste schwingt durch das Licht, und das Loch wandert mit.',
      tip: 'Spring auf die Kiste, wenn sie zu dir kommt. Stell die Lampe weiter nach links und bleib auf dem Rand, der nicht ins Licht gerät. Kommt das Loch auf dich zu, spring darüber.',
    },
    descent: {
      name: 'Dem Licht entgegen',
      hint: 'Das Buch hebt die Kiste. Aber unter ihm brennt eine Kerze.',
      tip: 'Bleib links auf dem Buch, dort trägt es dich weiter. Hängt die Kiste deutlich höher als vorher, spring über das Loch auf den Absatz. Zieh die Lampe nach rechts, bis du die Kiste erreichst, und spring über sie zur Tür. Achte auf die kleine Kerze.',
    },
    sconces: {
      name: 'Doppelt beleuchtet',
      hint: 'Zwei Schatten, zwei Funken. Links und rechts stehen die Kerzen verschieden.',
      tip: 'Nach rechts: Zieh die Lampe erst nach unten und dann nach rechts, so bleibt der Schatten über der großen Kerze. Nach links: Halte an, wenn das Loch in der Mitte des Schattens liegt, und spring hinüber.',
    },
    festival: {
      name: 'Lichterfest',
      hint: 'Ein Funke, ein Schloss, Dornen und fünf Kerzen. An der Tür musst du noch einmal zurückdenken.',
      tip: 'Zieh die Lampe ganz nach unten und hol links oben den Funken. Zieh sie dann nach links, so fährt der Schatten knapp über die vier Kerzen. Bleib oben links auf dem Absatz stehen und zieh die Lampe ganz zurück nach rechts oben. Dann stehen die Dornen im Licht, und die Kiste liegt auf dem Schloss.',
    },
    rails: {
      name: 'Die Brücke',
      hint: 'Tritt auf die Platte und sieh dir an, was der Schatten der Kiste macht.',
      tip: 'Tritt auf die Platte und warte, bis der Schatten groß ist und unten hängt. Spring auf ihn, zieh die Lampe ganz nach links und spring von seinem rechten Rand zur Tür.',
    },
    footlights: {
      name: 'Rampenlicht',
      hint: 'Die Lampe hängt so tief, dass große Schatten nach oben wachsen. Mach die Dornen klein.',
      tip: 'Tritt auf die Platte, dann schrumpfen die Dornen, und du kannst über sie springen. Am Rand ziehst du die Lampe nach rechts, bis das Buch nah genug ist. Fahr mit ihm hinüber, indem du sie nach links ziehst.',
    },
    sizes: {
      name: 'Groß und klein',
      hint: 'Jede Platte bewegt alles, was ihr Zeichen trägt. Mal brauchst du die Kiste groß, mal klein.',
      tip: 'Tritt auf die linke Platte und zieh die Lampe nach rechts, dann ist der große Schatten nah genug. Die Platte in der Mitte macht Kiste und Dornen klein. Steig über die kleine Kiste nach oben, zieh die Lampe nach links und spring über die Dornen.',
    },
    skip: {
      name: 'Nicht drauftreten',
      hint: 'Nicht jede Platte tut dir einen Gefallen. Achte auf die Zeichen.',
      tip: 'Spring über die erste Platte, sonst fährt auch die Kiste weg. Die zweite Platte hebt nur die Dornen. Fahr dann auf der Kiste hinüber: Zieh die Lampe erst nach rechts und, sobald du auf ihr stehst, nach links.',
    },
    swap: {
      name: 'Platztausch',
      hint: 'Zwei Lücken und zwei Brücken, aber immer nur eine davon ist unten.',
      tip: 'Zieh die Lampe nach rechts und spring über das Buch auf den Absatz. Tritt dort auf die Platte: Das Buch verschwindet nach oben, und die Kiste kommt herunter. Zieh die Lampe wieder nach links und spring über sie zur Tür.',
    },
    cover: {
      name: 'Zwei auf einen Streich',
      hint: 'Zwei Schlösser und nur eine Kiste. Wie groß muss ihr Schatten sein?',
      tip: 'Fahr auf der kleinen Kiste nach rechts, indem du die Lampe nach links ziehst. Tritt drüben auf die Platte, dann wird der Schatten groß genug für beide Schlösser. Schieb ihn mit der Lampe genau darüber.',
    },
    sails: {
      name: 'Große Segel',
      hint: 'Die Seide hängt zu hoch. Hol sie herunter und richte alles her, bevor du losspringst.',
      tip: 'Tritt auf die Platte. Zieh die Lampe dann nach links, bis zwischen den beiden großen Tüchern und zu beiden Seiten nur schmale Lücken sind. Lauf ohne Pause hinüber.',
    },
    fit: {
      name: 'Passt genau',
      hint: 'Im Kerzenlicht sind Dornen harmlos. Aber diese hier sind zu breit für das Licht.',
      tip: 'Tritt auf die Platte, dann werden die Dornen schmal genug. Zieh die Lampe ein kleines Stück nach links, bis sie ganz im Licht stehen, und lauf hindurch. Auch das Buch ist nun groß: Spring auf seinen Schatten und fahr mit ihm nach rechts.',
    },
    twofold: {
      name: 'Doppelt groß',
      hint: 'Für die Funken brauchst du beide Schatten groß, für den Weg zur Tür klein.',
      tip: 'Tritt auf die Platte und warte, bis beide Schatten groß sind. Zieh die Lampe nach rechts, dann fahren sie nach links und rechts zu den Funken. Tritt danach noch einmal auf die Platte und steig rechts über den Absatz auf die kleinen Schatten und zur Tür.',
    },
    transformation: {
      name: 'Verwandlung',
      hint: 'Groß, klein und wieder groß: Die Tür geht erst auf, wenn auch unten alles stimmt.',
      tip: 'Komm über die große Kiste in die Mitte und spring von dort nach links zum Funken. Mach dann Kiste und Dornen klein und steig nach oben. Die letzte Platte macht die Kiste wieder groß. Schieb ihren Schatten mit der Lampe auf das Schloss, sobald du an den Dornen vorbei bist.',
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
  /* Only in the app that was installed from the old address, see src/move */
  move: {
    title: 'Das Theater ist umgezogen',
    text: 'Das Spiel hat eine neue Adresse. Öffne sie hier, dann kommt dein Fortschritt mit. Danach kannst du es dort neu installieren und diese App löschen.',
    iphone:
      'Auf iPhone und iPad fängt eine neu installierte App von vorn an. Dort bleibt der Fortschritt im Browser.',
  },
  legal: { imprint: 'Impressum', privacy: 'Datenschutz' },
};

export default de;
export type Texts = typeof de;
