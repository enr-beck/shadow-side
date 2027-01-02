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
    ticket: 'Ticket',
    ticketScene: 'Scene',
    playScene: (n, name) => `Play, scene ${n}: ${name}`,
    programme: 'Programme',
    played: 'Played',
    language: 'Language',
    background: 'Music in the background',
    progress: (n, all) => `${n} of ${all} scenes solved`,
    stars: (n, all) => `${n} of ${all} stars`,
    scene: (n, name, solved, star) =>
      `Scene ${n}: ${name}` + (solved ? `, solved, star ${star ? 'won' : 'still missing'}` : ''),
    act: (n) => `Act ${n}`,
    version: (v) => `Version ${v}`,
  },
  acts: [
    'Lamp',
    'Locks',
    'Pendulums',
    'Mirror',
    'Glowing paint',
    'Counterweights',
    'Candles',
    'Sliding scenery',
  ],
  game: {
    home: 'To the start',
    scene: (n, name) => `${n}. ${name}`,
    place: (act, n) => `Act ${act} · Scene ${n}`,
    stage: (name) => `Stage: ${name}`,
    sparks: (n, all) => `Sparks ${n} of ${all}`,
    locks: (n, all) => `Locks ${n} of ${all}`,
    star: 'Star collected',
    sound: 'Sounds',
    music: 'Music',
    figurePad: 'Walk, up: jump',
    lampPad: 'Lamp',
    restart: 'Restart scene (R)',
    next: 'Next scene',
    fall: 'You fell! Try again.',
    thorns: 'Ouch, thorns! Try again.',
    solved: 'Scene solved!',
    withStar: 'With the star!',
    actSolved: (n) => `Applause! Act ${n} is complete.`,
    allSolved: 'Applause! That was the last scene.',
  },
  random: {
    title: 'Random',
    about: (levels) => `${levels} levels`,
    intro: 'Rolled scenes, a different one with every click.',
    levels: { easy: 'Easy', medium: 'Medium', tricky: 'Tricky', hard: 'Hard' },
    level: ([a, b], [c, d]) => `${a} to ${b} mechanics, ${c} to ${d} lamp moves`,
    scene: (level, n) => `${level} ${n}`,
    levelSolved: (level) => `Applause! All scenes of the level “${level}” are solved.`,
    parts: {
      sparks: 'sparks',
      silk: 'silk',
      pendulum: 'pendulum',
      mirror: 'mirror',
      paint: 'glowing paint',
      weights: 'counterweights',
      candles: 'candles',
      rails: 'sliding scenery',
      thorns: 'thorns',
      lock: 'a lock',
      twoLocks: 'two locks',
    },
    hint: (parts, moves, jumps) =>
      `${parts}. It works with ${moves} moves of the lamp and ${jumps} jumps.`,
    tip: 'This is how a calm way begins:',
    lamp: (directions) => `Move the lamp ${directions}.`,
    then: 'and then',
    directions: { left: 'to the left', right: 'to the right', up: 'up', down: 'down' },
    places: {
      start: 'Go back to the start.',
      door: 'Jump to the door.',
      ledge: 'Jump onto the ledge.',
      plate: {
        only: 'Step on the plate.',
        again: 'Step on the plate once more.',
        left: 'Step on the plate on the left.',
        right: 'Step on the plate on the right.',
      },
      crate: 'the crate',
      book: 'the book',
      silk: 'the silk',
      other: { crate: 'the other crate', book: 'the other book', silk: 'the other silk' },
    },
    shadow: {
      first: (thing) => `Jump onto the shadow of ${thing}.`,
      second: (thing) => `Jump onto the second shadow of ${thing}.`,
      print: (thing) => `Jump onto the print of ${thing}.`,
    },
  },
  prompter: {
    offer: 'The prompter helps you.',
    show: 'Show the start',
    stop: 'Play yourself',
    showing: 'This is how it starts …',
    yourTurn: 'Your turn!',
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
    locks: 'If there is a lock on the wall, the door is only open while a shadow lies on it.',
    silk: 'The shadow of silk only carries you for a moment, then it tears. Shortly after, it is whole again.',
    pendulum:
      'Some things swing on their strings, and their shadow swings along. The lamp moves the whole swing.',
    mirror:
      'In some scenes, there is a mirror. The lamp in it gives some things a second shadow with a bright edge. Sideways, it moves the other way, but up and down just like the first one. Where both lie on top of each other, a jump takes you from one to the other.',
    paint:
      'Some walls have green glowing paint. If you let the lamp rest for a moment and then move it, every shadow leaves a print there, which stays for three seconds. It carries you like a shadow, but does not move. It also counts on a lock, and thorns stay dangerous.',
    weights:
      'Two things on the same thread are counterweights: if you stand on the shadow of one, it sinks and the other one rises. If you leave it, both stay where they are.',
    candles:
      'Candles wipe out the part of a shadow that they light. There, it does not carry you, and thorns do no harm either. Fixed ledges stay as they are.',
    rails:
      'If you step on a plate, all things with the same sign move to the other end of their rails, and back again with the next step. Close to the lamp, a shadow is large and fast, close to the wall small and slow. It also moves away from the lamp or towards it.',
    star: 'There is a golden star in every scene. The door does not need it, but it only counts if you take it through the door.',
    prompter:
      'If you fail several times in a scene, the prompter whispers a clearer hint to you. If you like, a pale figure shows you how to start.',
  },
  scenes: {
    push: {
      name: 'The lamp pushes',
      hint: 'The jump is too far. Drag the lamp to the left, and the shadow moves to the right.',
      tip: 'Jump onto the shadow of the book and stay there. Drag the lamp all the way to the left, and it carries you across. From its right edge, jump to the door.',
    },
    lift: {
      name: 'Lift',
      hint: 'Lamp down, shadow up. Stand on it and ride along.',
      tip: 'Jump onto the shadow of the crate. Drag the lamp to the left first and then down, and you ride up to the right. Once you are level with the door, jump across.',
    },
    tempo: {
      name: 'Two speeds',
      hint: 'The crate hangs far in front and its shadow is fast. The book hangs close to the wall and hardly moves.',
      tip: 'Drag the lamp down a little, or the book hangs too low. Jump onto the crate and ride to the right by dragging the lamp to the left. From the book, jump to the door.',
    },
    thorns: {
      name: 'Thorns',
      hint: 'Thorns cast a shadow too, and it is dangerous. Get it out of the way.',
      tip: 'Drag the lamp down until the thorns hang so high that you can walk below them. After that, the book helps you across the last gap.',
    },
    sparks: {
      name: 'Three sparks',
      hint: 'The door only opens once you have collected all sparks.',
      tip: 'Stand on the crate and drag the lamp all the way down to reach the spark in the middle. Up there, drag it to the right, and the crate carries you to the left one. The book takes you to the right one.',
    },
    fan: {
      name: 'The fan',
      hint: 'Three shadows in one heap, but each has its own speed. Pull them apart.',
      tip: 'Jump across both books and onto the crate at the very top. Only then drag the lamp all the way to the left: the crate is the fastest and carries you right up to the door.',
    },
    island: {
      name: 'Tide of thorns',
      hint: 'The thorns are too wide to jump over. But they cannot get everywhere.',
      tip: 'Drag the lamp to the left, and the thorns flow to the right. Follow them and jump onto the platform. Now drag the lamp all the way to the right, and the thorns pass below you.',
    },
    dive: {
      name: 'Leap into the void',
      hint: 'There is nothing below to catch you. Not yet.',
      tip: 'Jump off to the right and drag the lamp up at once. The crate sinks and catches you down by the spark. Drag the lamp to the left, and it carries you to the door.',
    },
    curtain: {
      name: 'Raise the curtain',
      hint: 'The curtain of thorns runs ahead of you. Lift it before you arrive.',
      tip: 'Ride the crate to the right and stop shortly before the other side. Then drag the lamp down: the curtain rises faster than the crate, and you get through below it.',
    },
    finale: {
      name: 'Final curtain',
      hint: 'Everything together: lift, thorns and sparks.',
      tip: 'Ride the crate up to the first spark. Let it sink again and ride to the right to the second one. Then drag the lamp all the way down: the thorns rise out of the way, and the book takes you to the door.',
    },
    keyhole: {
      name: 'Keyhole',
      hint: 'The door is only open while a shadow lies on the lock.',
      tip: 'Ride across on the book, as in the first scene. Once you are at the door, drag the lamp to the right and down a little until the shadow of the crate covers the lock.',
    },
    silk: {
      name: 'Silk',
      hint: 'Silk only carries you for a moment. Do not stand still.',
      tip: 'Drag the lamp to the right a little first, and the cloths are closer together. Then run without a break: onto the first cloth, onto the last one, to the door.',
    },
    return: {
      name: 'Back to the beginning',
      hint: 'The lift is also the key. Once you are at the top, it is needed at the bottom.',
      tip: 'Ride up on the crate and jump to the door. Then drag the lamp back up and to the right a little until the crate lies on the lock at the bottom.',
    },
    pair: {
      name: 'Two locks',
      hint: 'Both at once, and each shadow has its own speed.',
      tip: 'Get on the book and drag the lamp down. Then drag it to the left a little until there is a shadow on both locks. Leave it there and jump from the book to the door.',
    },
    guard: {
      name: 'Lock of thorns',
      hint: 'Only the thorns fit the lock. Think about which side you will be on then.',
      tip: 'Jump across and drag the lamp down until you fit through below the thorns. Once you are on the right side, drag it back up until the thorns lie on the lock.',
    },
    embers: {
      name: 'Hasty sparks',
      hint: 'On the left, only silk carries you. Get the spark and turn back at once.',
      tip: 'Jump onto the silk, from its left edge up to the spark, and run back at once. You reach the right spark with a jump from the book, best with the lamp further to the left.',
    },
    relay: {
      name: 'Relay race',
      hint: 'No silk lasts all the way to the top. Change over in time.',
      tip: 'Jump from the first cloth straight onto the second, and only drag the lamp down there. All cloths rise together. Jump onto the third before yours tears, and from there to the door.',
    },
    gate: {
      name: 'Gate of thorns',
      hint: 'There is a gap between the thorns, and it wanders too.',
      tip: 'Ride the crate to the right and keep the lamp at its height. The crate is faster than the gate. Once you are close enough, jump from its right edge through the gap.',
    },
    patience: {
      name: 'Patience',
      hint: 'One bridge and one key, but both are the same silk.',
      tip: 'Jump onto the silk and drag the lamp down. The thorns rise too, and you get through below them. On the other side, wait until the silk is whole again and drag the lamp to the right until its shadow lies on the lock.',
    },
    encore: {
      name: 'Grand finale',
      hint: 'Silk, lock and thorns. At the top, it matters which way the lamp goes back.',
      tip: 'Ride the crate up to the spark and jump across the silk to the door. There, drag the lamp to the right a little first and then up until the crate lies on the lock. That way, the thorns come down next to you.',
    },
    pendulum: {
      name: 'The pendulum',
      hint: 'The crate swings by itself, and the lamp moves the whole swing.',
      tip: 'Wait at the edge until the shadow arrives on the left, and jump on. Drag the lamp all the way to the left, and it swings further to the right. Only jump off when it reaches the end there.',
    },
    handover: {
      name: 'Handover',
      hint: 'Two pendulums that only ever meet for a moment.',
      tip: 'Jump onto the crate and drag the lamp all the way down, so that both pendulums rise. Change to the book when the two meet in the middle. At its right end, jump to the door.',
    },
    chime: {
      name: 'Chime',
      hint: 'The crate keeps the beat. It does not hit the lock yet.',
      tip: 'Ride across on the book and stand in front of the door. Then drag the lamp all the way to the right: the crate swings further to the left and hits the lock with every swing. Just wait at the door.',
    },
    scythe: {
      name: 'The scythe',
      hint: 'These thorns are too wide to jump over. Run after them, not towards them.',
      tip: 'Wait on the left until the thorns swing back to the right, run after them and jump onto the platform. You are safe there. Once they are on the left, jump onto the book and drag the lamp to the left, and the door is close enough.',
    },
    trapeze: {
      name: 'Trapeze',
      hint: 'The swing alone does not reach either spark. Add a little with the lamp.',
      tip: 'Jump onto the crate and drag the lamp all the way to the right, and it swings until it is below the left spark. Jump up there. For the right spark, drag the lamp all the way to the left. To get off, move it back to the middle.',
    },
    gust: {
      name: 'Gust of wind',
      hint: 'The silk does not last for a whole swing. Only get on once it has come to you.',
      tip: 'Drag the lamp all the way to the left first. Jump on when the silk turns around on the left, and run to its right edge. It carries you just far enough to reach the other side with a jump.',
    },
    echo: {
      name: 'Double chime',
      hint: 'Two locks, two pendulums. They have to hit at the same moment.',
      tip: 'Jump onto the book and drag the lamp down just a little. Now the crate and the book hit their locks at the same time, when both are furthest out. Jump to the door and wait there for that moment.',
    },
    ascent: {
      name: 'Upswing',
      hint: 'There are thorns halfway up. Rise while you are on the left.',
      tip: 'Drag the lamp to the right a little and jump on when the crate arrives on the left. Drag the lamp far down at once, and you swing across above the thorns. Up there, drag it to the left and jump to the door at the right end.',
    },
    rope: {
      name: 'Skipping rope',
      hint: 'On the ride, the thorns come towards you. But they hang low.',
      tip: 'Stay at the left edge of the crate, where the thorns cannot reach you yet. When they are furthest to the right, drag the lamp to the left and move to the right half. When the thorns come back, jump straight up, and then on to the other side at once.',
    },
    clockwork: {
      name: 'Clockwork',
      hint: 'Crate, silk and thorns, each to its own beat. And the crate is needed once more at the bottom.',
      tip: 'Ride up on the crate and get the spark on the left. Change to the silk when the two meet, and drag the lamp to the left as you do. At the door, drag it a little to the right of the middle first and then all the way up. That way, the thorns swing past in front of you and the crate across the lock.',
    },
    mirror: {
      name: 'Mirror image',
      hint: 'There is a second lamp in the mirror, and it casts shadows too. Sideways, it moves exactly the other way.',
      tip: 'Drag the lamp to the right and jump onto the left shadow. Drag it back to the mirror until both shadows lie on top of each other, and change to the one with the bright edge with a jump. If you drag the lamp to the right again now, it carries you to the door.',
    },
    detour: {
      name: 'There and back',
      hint: 'The door is right above you, the spark is far away. Each shadow only knows one side.',
      tip: 'At the mirror, change to the shadow with the bright edge. Drag the lamp all the way to the right and down, and get the spark with a jump at the right edge. Back at the mirror, change to the other shadow, and it carries you to the door on the left.',
    },
    brambles: {
      name: 'Thorns in the mirror',
      hint: 'The thorns have a mirror image too. It hangs exactly where you want to jump off.',
      tip: 'Ride the shadow with the bright edge all the way to the right and stay on its left half. Then drag the lamp all the way down until the thorns hang just above the crate, and jump over them to the door.',
    },
    twins: {
      name: 'Twins',
      hint: 'Two locks, but only one crate. Luckily, it is there twice.',
      tip: 'Drag the lamp down a little and then to the right until there is a shadow on both locks. Leave it there. Jump onto the book, walk to its right edge and jump to the door.',
    },
    cloth: {
      name: 'One cloth, two shadows',
      hint: 'If the silk tears, both shadows are gone. Take a break in the middle.',
      tip: 'Drag the lamp all the way to the right. Run across the left shadow of the silk onto the book and wait there until it is whole again. Then go on across the right shadow to the door, just as quickly.',
    },
    sides: {
      name: 'Left and right',
      hint: 'Two sparks, two shadows. You can change over in the middle.',
      tip: 'Jump onto the crate and drag the lamp to the right and down. At the left edge, you reach the spark with a jump. Drag the lamp to the mirror, change to the other shadow with a jump and ride to the right spark. Back in the middle, drop down to the door.',
    },
    reversed: {
      name: 'The wrong way round',
      hint: 'This time, you are going left. The shadow you leave behind still has something to do.',
      tip: 'Drag the lamp to the left, and a shadow comes towards you. At the mirror, change to the one with the bright edge and ride to the left, with the lamp a little lower. At the door, drag it back up until the other shadow lies on the lock on the right.',
    },
    pincer: {
      name: 'Pincer of thorns',
      hint: 'The thorns run to both sides, and they are faster than you. Let them pass above you.',
      tip: 'Jump onto the crate and drag the lamp all the way down first: the thorns rise high above you. Only then ride to the middle, change over and ride to the right. There, just walk off the edge without jumping.',
    },
    unison: {
      name: 'In step',
      hint: 'The lamp drives the two shadows apart, but they always swing in the same direction.',
      tip: 'Drag the lamp to the right and jump on when the left shadow arrives next to you. While it swings to the right, drag the lamp to the mirror and change to the shadow with the bright edge with a jump. Drag it to the right again, and jump to the door at its right end.',
    },
    hall: {
      name: 'Hall of mirrors',
      hint: 'Crate, silk and thorns, all of them twice. And the crate is needed once more at the bottom.',
      tip: 'Ride all the way up on the left shadow of the crate and get the spark at its left edge. Jump onto the right shadow of the silk and drag the lamp to the right at once, and the door is close enough for a jump. Stand far to the right there, because the thorns come down along with the lamp. Drag it up until the crate lies on the lock.',
    },
    afterglow: {
      name: 'Afterglow',
      hint: 'Green glowing paint remembers shadows. Let the lamp rest for a moment, then drag it away.',
      tip: 'Ride the first shadow onto the glowing paint and keep the lamp still for a moment. Then drag it to the right: you stay on the print, and the second shadow comes towards you. Jump across and drag the lamp to the left to ride to the door.',
    },
    reminder: {
      name: 'Reminder',
      hint: 'Two locks, and only one book in front of them. But the wall has a short memory.',
      tip: 'Drag the lamp to the right to bring the crate closer, then ride it to the door with the lamp going left. There, the shadow of the book lies on the right lock. Keep still for a moment, then quickly drag the lamp to the right until it lies on the left one, too.',
    },
    fabric: {
      name: 'Remembered by the cloth',
      hint: 'Silk tears after a moment. Its print lasts longer.',
      tip: 'Let the lamp rest before you jump onto the silk, and move it as soon as you stand above the glowing paint: the print does not tear. That way, you get to the right edge of the paint in short stages. From there, fetch the crate and ride to the door.',
    },
    storeys: {
      name: 'Storeys',
      hint: 'The book hangs too high, and it always rises along with the crate. Almost always.',
      tip: 'Jump onto the crate, drag the lamp all the way down and keep it still for a moment. Then drag it all the way up: you stay up there on the print, and the book comes down to you. Jump onto it and ride up to the door with the lamp going down.',
    },
    burrs: {
      name: 'Key of thorns',
      hint: 'Only the thorns reach the lock. But the glowing paint just remembers their tips.',
      tip: 'Wait on the floor below the ledge of the door. Drag the lamp to the left until the thorns lie on the lock, and keep it still for a moment. Drag it back to the right, and once the thorns are past you, run to the door below their print.',
    },
    snapshot: {
      name: 'Snapshot',
      hint: 'The two of them always swing in step. A little tug at the lamp captures the moment.',
      tip: 'Jump onto the crate and wait until it is all the way to the right. Then give the lamp a short tug: you stay on the print while the crate swings back. When the book swings over to you, jump across and ride it to the door.',
    },
    double: {
      name: 'Double exposure',
      hint: 'Three locks, one book and a mirror. Looking twice is enough.',
      tip: 'Jump onto the crate and change to the shadow with the bright edge with a jump at the mirror. With the lamp going right, it carries you to the door. There, drag the lamp to the mirror, keep it still for a moment and drag it to the right again until the book lies on both outer locks.',
    },
    errand: {
      name: 'Errand',
      hint: 'The door is right next to you, the spark at the other end. You have to get there and back.',
      tip: 'Going there works just like in Afterglow: wait on the print and fetch the second shadow. At its far right, jump to the spark. For the way back, ride onto the glowing paint with the lamp going right, keep still for a moment, and fetch the first shadow back with the lamp going left.',
    },
    attic: {
      name: 'Attic',
      hint: 'Two storeys in a row. Each print only lasts three seconds.',
      tip: 'Ride up on the crate and keep the lamp still for a moment at the bottom. Drag the lamp up, and the book comes down: jump onto it and do the same once more. From the upper crate, jump to the door on the left.',
    },
    darkroom: {
      name: 'Darkroom',
      hint: 'Crate, silk, thorns and glowing paint. And up at the door, the work has only just begun.',
      tip: 'Ride up on the crate and get the spark on the left. Wait on the print of the crate until the silk comes down with the lamp going up, and ride up on it at once. Stand far to the right at the door, keep the lamp still for a moment at the bottom, then drag it all the way up. That way, the crate lies on one lock and its print on the other.',
    },
    weights: {
      name: 'Counterweights',
      hint: 'Book and crate hang on the same thread. If you stand on the shadow of one, it sinks and the other one rises.',
      tip: 'Stay on the shadow of the book until it is all the way down. Jump onto the ledge next to it and drag the lamp all the way to the right. Jump onto the shadow of the crate and drag the lamp to the left at once, because now you are sinking again.',
    },
    ballast: {
      name: 'Ballast',
      hint: 'The thorns block the way. They hang on the same thread as the crate.',
      tip: 'Stand on the crate and let it sink a little, and the thorns rise. Drag the lamp to the left, so that the crate carries you to the right. Jump across and walk below the thorns without jumping.',
    },
    scales: {
      name: 'Just right',
      hint: 'The shadow has to lie on the lock. Too high is a miss, too.',
      tip: 'Let the left crate sink with you until the right one hangs as high as the lock, and then jump off. Push its shadow sideways onto the lock with the lamp. If it hangs too high, stand on it for a moment.',
    },
    thread: {
      name: 'By a silken thread',
      hint: 'This time, silk hangs on the thread. It tears before the crate is high enough.',
      tip: 'Jump onto the silk and let yourself fall when it tears. The crate stays as high as it is. Wait until the silk is whole again and jump onto it once more. Then the crate takes you to the door.',
    },
    light: {
      name: 'Light-footed',
      hint: 'The longer you stand on the crate, the higher the thorns rise.',
      tip: 'First drag the lamp all the way to the right, and the crate comes towards you. Jump onto it and drag the lamp to the left at once. From the right edge, jump over the thorns while they are still down.',
    },
    gears: {
      name: 'Small pull, big effect',
      hint: 'The book hangs close to the wall, the crate far in front of it. Its shadow rises much faster than yours sinks.',
      tip: 'Stay on the book until it is all the way down, and jump onto the ledge next to it. Drag the lamp to the right until you can reach the crate. It takes you down quickly, so drag the lamp to the left as soon as you jump.',
    },
    wings: {
      name: 'Two wings',
      hint: 'The book lifts the crate, and the crate has a second shadow in the mirror.',
      tip: 'Let the book sink with you, and both shadows of the crate rise. Change to one of them and drag the lamp to the right, and it carries you to a spark. For the other spark, lift the crate once more and take the other shadow.',
    },
    pace: {
      name: 'Between the weights',
      hint: 'There is no fixed ledge here. A crate swings in the middle, and it does not sink with you.',
      tip: 'Let the book sink with you and jump onto the swinging crate when it comes to you. When it swings to the right, jump onto the other crate and drag the lamp to the left. From its right edge, you can reach the door.',
    },
    chain: {
      name: 'Crossed threads',
      hint: 'Two threads, four shadows. Each one lifts the next but one.',
      tip: 'The second shadow lifts the fourth, and that one takes you to the door. So only touch the first one briefly and stay on the second until it is far down. The third one takes you to the fourth. Drag the lamp to the left on the way.',
    },
    balance: {
      name: 'In balance',
      hint: 'The book lifts the crate and belongs on the lock. The silk lifts the thorns at the door.',
      tip: 'Let the book sink with you all the way down and jump onto the ledge. From there, jump onto the silk and stay until it almost tears, and the thorns hang high enough. The crate takes you on to the door. Walk below the thorns and push the book onto the lock with the lamp.',
    },
    candles: {
      name: 'Candlelight',
      hint: 'Where candlelight falls on the shadow, it does not carry.',
      tip: 'Drag the lamp to the left until the hole is in the middle of the shadow. Stop there and jump across. Then drag the lamp down first and all the way to the left after that.',
    },
    chandelier: {
      name: 'Chandelier',
      hint: 'The way up is a zigzag. Each candle lights another side of the shadow.',
      tip: 'Stand on the right side of the shadow and drag the lamp down until the first candle is below you. Stop between two candles and change sides: to the left before the second one, then back to the right for the door.',
    },
    lights: {
      name: 'Two lights',
      hint: 'Two candles, two holes. After the first jump, you are on the wrong side.',
      tip: 'Stop the lamp when the hole is in the middle, and jump across. Then let the shadow move on only a little and walk back to its left edge before the second candle comes.',
    },
    cleansed: {
      name: 'In the safety of light',
      hint: 'Nobody can jump over these thorns. But their shadow goes out in candlelight, too.',
      tip: 'Stay where you are and drag the lamp to the left until the thorns are in the middle of the candlelight. Then simply walk through without jumping.',
    },
    sentries: {
      name: 'Two guards',
      hint: 'Two sets of thorns, two candles, but only one lamp.',
      tip: 'Drag the lamp to the left until the first thorns are in the light, and walk through. Wait between the candles and drag the lamp back a little until the second thorns are in the light.',
    },
    veils: {
      name: 'Above the flames',
      hint: 'Silk leaves you no time for the lamp. Prepare everything before you set off.',
      tip: 'Drag the lamp far down and a little to the left until both cloths hang above the candlelight. Only then set off, from cloth to cloth and on to the door.',
    },
    flicker: {
      name: 'Flickering',
      hint: 'The crate swings through the light, and the hole moves along.',
      tip: 'Jump onto the crate when it comes to you. Move the lamp further to the left and stay on the edge that does not get into the light. When the hole comes towards you, jump over it.',
    },
    descent: {
      name: 'Down into the light',
      hint: 'The book lifts the crate. But a candle burns below it.',
      tip: 'Stay on the left of the book, where it keeps carrying you. Once the crate hangs much higher than before, jump over the hole onto the ledge. Drag the lamp to the right until you can reach the crate, and take it to the door. Mind the small candle.',
    },
    sconces: {
      name: 'Lit twice',
      hint: 'Two shadows, two sparks. The candles on the left and on the right differ.',
      tip: 'To the right: drag the lamp down first and then to the right, so that the shadow stays above the large candle. To the left: stop when the hole is in the middle of the shadow, and jump across.',
    },
    festival: {
      name: 'Festival of lights',
      hint: 'A spark, a lock, thorns and five candles. At the door, you have to think back once more.',
      tip: 'Drag the lamp all the way down and get the spark at the top left. Then drag it to the left, and the shadow passes just above the four candles. Stay on the left of the upper ledge and drag the lamp all the way back to the top right. Then the thorns are in the light, and the crate lies on the lock.',
    },
    rails: {
      name: 'The bridge',
      hint: 'Step on the plate and watch what the shadow of the crate does.',
      tip: 'Step on the plate and wait until the shadow is large and low. Jump onto it, drag the lamp all the way to the left and jump from its right edge to the door.',
    },
    footlights: {
      name: 'Footlights',
      hint: 'The lamp hangs so low that large shadows grow upwards. Make the thorns small.',
      tip: 'Step on the plate, and the thorns shrink until you can jump over them. At the edge, drag the lamp to the right until the book is close enough. Ride across on it by dragging the lamp to the left.',
    },
    sizes: {
      name: 'Large and small',
      hint: 'Every plate moves whatever has its sign. Sometimes you need the crate large, sometimes small.',
      tip: 'Step on the left plate and drag the lamp to the right, and the large shadow is close enough. The plate in the middle makes the crate and the thorns small. Climb up over the small crate, drag the lamp to the left and jump over the thorns.',
    },
    skip: {
      name: 'Mind the plate',
      hint: 'Not every plate does you a favour. Look at the signs.',
      tip: 'Jump over the first plate, or the crate leaves too. The second plate only lifts the thorns. Then ride across on the crate: drag the lamp to the right first, and to the left once you stand on it.',
    },
    swap: {
      name: 'Trading places',
      hint: 'Two gaps and two bridges, but only one of them is down at a time.',
      tip: 'Drag the lamp to the right and cross the book to the ledge. Step on the plate there: the book goes up, and the crate comes down. Drag the lamp back to the left and cross the crate to the door.',
    },
    cover: {
      name: 'Two at one stroke',
      hint: 'Two locks and only one crate. How large does its shadow have to be?',
      tip: 'Ride to the right on the small crate by dragging the lamp to the left. Step on the plate over there, and the shadow gets large enough for both locks. Push it right over them with the lamp.',
    },
    sails: {
      name: 'Large sails',
      hint: 'The silk hangs too high. Bring it down and prepare everything before you jump.',
      tip: 'Step on the plate. Then drag the lamp to the left until there are only narrow gaps between the two large cloths and on both sides. Run across without a break.',
    },
    fit: {
      name: 'A perfect fit',
      hint: 'Thorns do no harm in candlelight. But these are too wide for the light.',
      tip: 'Step on the plate, and the thorns become narrow enough. Drag the lamp a little to the left until all of them are in the light, and walk through. The book is large now, too: jump onto its shadow and ride to the right.',
    },
    twofold: {
      name: 'Twice as large',
      hint: 'For the sparks, you need both shadows large, for the way to the door small.',
      tip: 'Step on the plate and wait until both shadows are large. Drag the lamp to the right, and they take you left and right to the sparks. Then step on the plate once more and climb over the ledge on the right to the small shadows and the door.',
    },
    transformation: {
      name: 'Transformation',
      hint: 'Large, small and large again: the door only opens once everything is right below, too.',
      tip: 'Take the large crate to the middle and jump to the left from there for the spark. Then make the crate and the thorns small and climb up. The last plate makes the crate large again. Push its shadow onto the lock with the lamp as soon as you are past the thorns.',
    },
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
  /* Only in the app that was installed from the old address, see src/move */
  move: {
    title: 'The theatre has moved',
    text: 'The game has a new address. Open it here, and your progress comes along. You can then install it there again and delete this app.',
    iphone:
      'On iPhone and iPad, a newly installed app starts from the beginning. The progress stays in the browser there.',
  },
  legal: { imprint: 'Imprint', privacy: 'Privacy' },
};

export default en;
