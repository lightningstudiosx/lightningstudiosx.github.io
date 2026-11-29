// Kai Cards: the cards, the rules and the computer player.
// The rules are deterministic (all randomness comes from a seed kept in the game state), so two players online
// can each run the same game and just send each other their moves.
(function () {
'use strict';
const FACTIONS = { off: { name: 'Office' }, jun: { name: 'Jungle' }, kit: { name: 'Kitchen' }, deep: { name: 'Deep' }, cos: { name: 'Cosmic' }, neu: { name: 'Classic' } };
const RARITY = { C: { name: 'Common', dust: 5, craft: 40 }, R: { name: 'Rare', dust: 20, craft: 100 }, E: { name: 'Epic', dust: 100, craft: 400 }, L: { name: 'Legendary', dust: 400, craft: 1600 } };
const KW = { guard: { name: 'Guard', tip: 'Enemies must attack this first.' }, rush: { name: 'Rush', tip: 'Can attack the turn it is played.' },
  shield: { name: 'Shield', tip: 'Ignores the first damage it takes.' }, drain: { name: 'Drain', tip: 'Damage it deals heals your hero.' },
  venom: { name: 'Venom', tip: 'Destroys any unit it damages.' } };
// fx: list of steps. Each step: { on: 'play' | 'death' | 'turn', do, n, ... }. A card's `tgt` says what you aim it at.
const CARDS = {};
function C(id, name, f, r, cost, atk, hp, kw, tgt, fx, text) { CARDS[id] = { id, name, f, r, cost, atk, hp, type: atk == null ? 'spell' : 'unit', kw: kw || [], tgt: tgt || null, fx: fx || [], text: text || '' }; }
// ---------------- Office: walls, card draw
C('cone', 'Traffic Cone', 'off', 'C', 1, 0, 3, ['guard'], null, [], 'Nobody saw it move.');
C('note', 'Sticky Note', 'off', 'C', 1, null, null, [], null, [{ on: 'play', do: 'draw', n: 1 }], 'Draw a card.');
C('shred', 'Paper Shredder', 'off', 'C', 2, 2, 2, [], 'enemyUnit', [{ on: 'play', do: 'dmg', n: 1 }], 'Debut: deal 1 damage to an enemy unit.');
C('mug', 'Coffee Mug', 'off', 'C', 2, 1, 3, [], null, [{ on: 'turn', do: 'heal', n: 1 }], 'At the start of your turn, heal your hero 1.');
C('kbcat', 'Keyboard Cat', 'off', 'R', 2, 2, 1, ['rush'], null, [{ on: 'play', do: 'draw', n: 1 }], 'Debut: draw a card. (It walked on the keys.)');
C('stapler', 'Stapler', 'off', 'C', 2, 3, 1, [], null, [], 'Ka-chunk.');
C('intern', 'Intern', 'off', 'C', 3, 3, 3, [], null, [], 'Will do anything for experience.');
C('printer', 'Printer of Doom', 'off', 'R', 3, 2, 4, ['guard'], null, [{ on: 'death', do: 'face', n: 2 }], 'Farewell: deal 2 damage to the enemy hero.');
C('overtime', 'Overtime', 'off', 'R', 3, null, null, [], null, [{ on: 'play', do: 'draw', n: 2 }], 'Draw 2 cards.');
C('sheet', 'Spreadsheet', 'off', 'C', 4, 2, 6, ['guard'], null, [], 'Rows and rows of defence.');
C('monday', 'Monday', 'off', 'E', 4, null, null, [], null, [{ on: 'play', do: 'dmgAllEnemy', n: 2 }], 'Deal 2 damage to every enemy unit.');
C('boss', 'The Boss', 'off', 'E', 5, 4, 6, ['guard'], null, [{ on: 'play', do: 'buffAll', a: 1, h: 1, others: true }], 'Debut: give your other units +1/+1.');
C('workaholic', 'Workaholic', 'off', 'L', 7, 6, 6, [], null, [{ on: 'play', do: 'draw', n: 3 }], 'Debut: draw 3 cards.');
// ---------------- Jungle: fast swarms and buffs
C('peel', 'Banana Peel', 'jun', 'C', 1, null, null, [], 'unit', [{ on: 'play', do: 'dmg', n: 1 }, { on: 'play', do: 'freeze' }], 'Deal 1 damage to a unit. It slips and can\'t attack next turn.');
C('monkey', 'Monkey', 'jun', 'C', 1, 1, 2, ['rush'], null, [], 'Already halfway up your arm.');
C('toucan', 'Toucan', 'jun', 'C', 2, 2, 2, [], 'allyUnit', [{ on: 'play', do: 'buff', a: 1, h: 1 }], 'Debut: give an ally +1/+1.');
C('vine', 'Vine', 'jun', 'C', 2, 1, 4, ['guard'], null, [], 'It is everywhere.');
C('bunch', 'Banana Bunch', 'jun', 'R', 3, null, null, [], null, [{ on: 'play', do: 'summon', id: 'minimonkey', n: 2 }], 'Summon two 1/1 Mini Monkeys.');
C('orangutan', 'Orangutan', 'jun', 'C', 3, 3, 3, [], null, [{ on: 'play', do: 'summon', id: 'minimonkey', n: 1 }], 'Debut: summon a 1/1 Mini Monkey.');
C('drums', 'Jungle Drums', 'jun', 'R', 2, null, null, [], null, [{ on: 'play', do: 'buffAll', a: 1, h: 1 }], 'Give your units +1/+1.');
C('chameleon', 'Chameleon', 'jun', 'C', 3, 2, 3, ['shield'], null, [], 'You did not see it.');
C('gorilla', 'Gorilla', 'jun', 'R', 4, 5, 4, [], null, [], 'Very strong. Very sure of it.');
C('silverback', 'Bananazz Champion', 'jun', 'E', 6, 6, 6, ['rush'], null, [], 'Slid across the whole arena once.');
C('tiger', 'Jungle King', 'jun', 'L', 7, 7, 5, ['rush'], null, [{ on: 'play', do: 'dmgAllEnemy', n: 2 }], 'Debut: deal 2 damage to every enemy unit.');
// ---------------- Kitchen: damage, damage, damage
C('hotsauce', 'Hot Sauce', 'kit', 'C', 1, null, null, [], 'any', [{ on: 'play', do: 'dmg', n: 2 }], 'Deal 2 damage to anything.');
C('toast', 'Toast', 'kit', 'C', 1, 2, 1, [], null, [], 'Pops up at the worst moment.');
C('popcorn', 'Popcorn', 'kit', 'C', 2, 1, 1, [], null, [{ on: 'death', do: 'dmgAllEnemy', n: 1 }], 'Farewell: deal 1 damage to every enemy unit.');
C('slice', 'Pizza Slice', 'kit', 'C', 3, 3, 2, [], null, [{ on: 'play', do: 'face', n: 2 }], 'Debut: deal 2 damage to the enemy hero.');
C('chef', 'Fire Chef', 'kit', 'R', 3, 3, 3, [], 'enemyUnit', [{ on: 'play', do: 'dmg', n: 2 }], 'Debut: deal 2 damage to an enemy unit.');
C('oven', 'Pizza Oven', 'kit', 'R', 4, 2, 5, [], null, [{ on: 'turn', do: 'randomEnemy', n: 1, times: 2 }], 'At the start of your turn, deal 1 damage to a random enemy, twice.');
C('flambe', 'Flambé', 'kit', 'R', 4, null, null, [], 'any', [{ on: 'play', do: 'dmg', n: 4 }], 'Deal 4 damage to anything.');
C('foodfight', 'Food Fight', 'kit', 'E', 5, null, null, [], null, [{ on: 'play', do: 'dmgAllEnemy', n: 3 }], 'Deal 3 damage to every enemy unit.');
C('ghostpepper', 'Ghost Pepper', 'kit', 'E', 5, 5, 4, [], null, [{ on: 'play', do: 'face', n: 3 }], 'Debut: deal 3 damage to the enemy hero.');
C('tower', 'Pizza Tower', 'kit', 'L', 8, 6, 8, [], null, [{ on: 'play', do: 'randomEnemy', n: 1, times: 6 }], 'Debut: deal 1 damage to a random enemy, six times.');
// ---------------- Deep: control, shields and healing
C('bubble', 'Bubble', 'deep', 'C', 1, 1, 1, ['shield'], null, [], 'Pop it. Go on. You can\'t.');
C('shrimp', 'Shrimp', 'deep', 'C', 1, 1, 2, [], null, [], 'Small but rude.');
C('jelly', 'Jellyfish', 'deep', 'C', 2, 1, 3, ['venom'], null, [], 'Do not touch.');
C('diver', 'Cave Diver', 'deep', 'C', 3, 2, 4, [], null, [{ on: 'play', do: 'heal', n: 3 }], 'Debut: heal your hero 3.');
C('echo', 'The Echo', 'deep', 'R', 3, 3, 2, ['venom'], null, [], 'It heard you play that.');
C('puffer', 'Pufferfish', 'deep', 'R', 3, 2, 3, ['guard', 'shield'], null, [], 'Very round. Very defensive.');
C('tidal', 'Tidal Wave', 'deep', 'R', 4, null, null, [], null, [{ on: 'play', do: 'dmgAllUnits', n: 2 }, { on: 'play', do: 'heal', n: 3 }], 'Deal 2 damage to ALL units. Heal your hero 3.');
C('octopus', 'Octopus', 'deep', 'C', 4, 3, 5, [], 'enemyUnit', [{ on: 'play', do: 'freeze' }], 'Debut: an enemy unit can\'t attack next turn.');
C('angler', 'Anglerfish', 'deep', 'E', 5, 4, 5, ['guard', 'drain'], null, [], 'Follow the light.');
C('shark', 'Shark', 'deep', 'E', 6, 6, 5, ['rush', 'drain'], null, [], 'It smells a weak hero.');
C('kraken', 'Kraken', 'deep', 'L', 8, 8, 8, [], 'enemyUnit', [{ on: 'play', do: 'destroy' }], 'Debut: destroy an enemy unit.');
// ---------------- Cosmic: big and strange
C('stardust', 'Stardust', 'cos', 'C', 1, null, null, [], null, [{ on: 'play', do: 'mana' }], 'Gain an empty mana crystal.');
C('comet', 'Comet', 'cos', 'C', 2, 3, 1, ['rush'], null, [], 'Here, then gone.');
C('satellite', 'Satellite', 'cos', 'C', 3, 1, 4, [], null, [{ on: 'play', do: 'draw', n: 1 }], 'Debut: draw a card.');
C('alien', 'Alien', 'cos', 'R', 3, 3, 3, [], 'allyUnit', [{ on: 'play', do: 'shield' }], 'Debut: give an ally Shield.');
C('ufo', 'UFO', 'cos', 'R', 4, 3, 3, [], null, [{ on: 'play', do: 'summon', id: 'spacebug', n: 2 }], 'Debut: summon two 1/1 Space Bugs.');
C('moon', 'Moon', 'cos', 'C', 5, 3, 7, ['guard'], null, [], 'Pulls the tides. And aggro.');
C('galaxybrain', 'Galaxy Brain', 'cos', 'E', 5, 4, 4, [], null, [{ on: 'play', do: 'draw', n: 2 }], 'Debut: draw 2 cards.');
C('supernova', 'Supernova', 'cos', 'E', 6, null, null, [], null, [{ on: 'play', do: 'dmgAllUnits', n: 5 }], 'Deal 5 damage to ALL units.');
C('blackhole', 'Black Hole', 'cos', 'L', 7, null, null, [], null, [{ on: 'play', do: 'destroyAll' }], 'Destroy every unit.');
C('kai', 'Kai, the Creator', 'cos', 'L', 9, 7, 7, ['guard', 'drain'], null, [{ on: 'play', do: 'buffAll', a: 2, h: 2, shield: true, others: true }], 'Debut: give your other units +2/+2 and Shield.');

// ---------------- Set 1, part two: 48 more cards
C('pen', 'Clicky Pen', 'off', 'C', 1, 1, 1, [], null, [{ on: 'death', do: 'draw', n: 1 }], 'Farewell: draw a card.');
C('chair', 'Spinny Chair', 'off', 'C', 2, 2, 3, [], null, [], 'Wheee.');
C('cooler', 'Water Cooler', 'off', 'C', 3, 1, 6, ['guard'], null, [], 'Everyone gathers here.');
C('copier', 'Photocopier', 'off', 'R', 4, 3, 4, [], null, [{ on: 'play', do: 'summon', id: 'papercut', n: 1 }], 'Debut: summon a 2/1 Paper Cut.');
C('manager', 'Middle Manager', 'off', 'R', 4, 3, 5, [], 'allyUnit', [{ on: 'play', do: 'buff', a: 2, h: 0 }], 'Debut: give an ally +2 attack.');
C('replyall', 'Reply All', 'off', 'R', 2, null, null, [], null, [{ on: 'play', do: 'dmgAllEnemy', n: 1 }, { on: 'play', do: 'face', n: 1 }], 'Deal 1 damage to every enemy, heroes too.');
C('meeting', 'Endless Meeting', 'off', 'E', 3, null, null, [], null, [{ on: 'play', do: 'freezeAll' }], 'Every enemy unit can\'t attack next turn.');
C('fired', 'You\'re Fired', 'off', 'E', 5, null, null, [], 'enemyUnit', [{ on: 'play', do: 'destroy' }], 'Destroy an enemy unit.');
C('ceo', 'The CEO', 'off', 'L', 8, 5, 9, ['guard'], null, [{ on: 'play', do: 'draw', n: 2 }, { on: 'play', do: 'heal', n: 5 }], 'Debut: draw 2 cards and heal your hero 5.');
C('frog', 'Tree Frog', 'jun', 'C', 1, 1, 1, ['venom'], null, [], 'Bright colours mean "no".');
C('capuchin', 'Capuchin', 'jun', 'C', 2, 2, 2, [], null, [{ on: 'play', do: 'summon', id: 'minimonkey', n: 1 }], 'Debut: summon a 1/1 Mini Monkey.');
C('sloth', 'Sloth', 'jun', 'C', 3, 2, 5, ['guard'], null, [], 'Will move eventually.');
C('python', 'Python', 'jun', 'R', 3, 2, 3, ['venom'], null, [], 'Hugs. Very tight hugs.');
C('jaguar', 'Jaguar', 'jun', 'R', 4, 4, 3, ['rush'], null, [], 'Faster than you.');
C('croc', 'Crocodile', 'jun', 'R', 5, 5, 5, [], 'enemyUnit', [{ on: 'play', do: 'dmg', n: 3 }], 'Debut: deal 3 damage to an enemy unit.');
C('elephant', 'Elephant', 'jun', 'C', 5, 4, 6, ['guard'], null, [], 'Never forgets a grudge.');
C('bananastorm', 'Banana Storm', 'jun', 'E', 5, null, null, [], null, [{ on: 'play', do: 'summon', id: 'minimonkey', n: 3 }, { on: 'play', do: 'buffAll', a: 1, h: 0 }], 'Summon three Mini Monkeys. Give your units +1 attack.');
C('rhino', 'Rhino King', 'jun', 'L', 8, 7, 7, ['rush', 'shield'], null, [], 'Rush. Shield. Charge.');
C('egg', 'Egg', 'kit', 'C', 1, 0, 2, [], null, [{ on: 'death', do: 'summon', id: 'chick', n: 1 }], 'Farewell: summon a 2/2 Chick.');
C('taco', 'Taco', 'kit', 'C', 2, 2, 2, [], null, [{ on: 'play', do: 'face', n: 1 }], 'Debut: deal 1 damage to the enemy hero.');
C('cupcake', 'Cupcake', 'kit', 'C', 2, 2, 2, ['drain'], null, [], 'So sweet it heals you.');
C('knife', 'Chef\'s Knife', 'kit', 'C', 2, null, null, [], 'unit', [{ on: 'play', do: 'dmg', n: 3 }], 'Deal 3 damage to a unit.');
C('chili', 'Chili Pot', 'kit', 'R', 3, 2, 3, [], null, [{ on: 'death', do: 'face', n: 2 }], 'Farewell: deal 2 damage to the enemy hero.');
C('brainfreeze', 'Brain Freeze', 'kit', 'R', 2, null, null, [], 'enemyUnit', [{ on: 'play', do: 'freeze' }, { on: 'play', do: 'draw', n: 1 }], 'An enemy unit can\'t attack next turn. Draw a card.');
C('burger', 'Burger', 'kit', 'C', 4, 4, 4, [], null, [{ on: 'play', do: 'heal', n: 2 }], 'Debut: heal your hero 2.');
C('grill', 'BBQ Grill', 'kit', 'E', 6, 4, 6, [], null, [{ on: 'turn', do: 'dmgAllEnemy', n: 1 }], 'At the start of your turn, deal 1 damage to every enemy unit.');
C('cake', 'Birthday Cake', 'kit', 'L', 7, 5, 5, [], null, [{ on: 'play', do: 'buffAll', a: 2, h: 1, others: true }, { on: 'play', do: 'heal', n: 5 }], 'Debut: give your other units +2/+1 and heal your hero 5.');
C('ink', 'Ink Cloud', 'deep', 'C', 1, null, null, [], 'enemyUnit', [{ on: 'play', do: 'freeze' }], 'An enemy unit can\'t attack next turn.');
C('crab', 'Crab', 'deep', 'C', 2, 2, 2, ['shield'], null, [], 'Sideways. Always sideways.');
C('seal', 'Seal', 'deep', 'C', 3, 3, 3, [], null, [{ on: 'play', do: 'heal', n: 2 }], 'Debut: heal your hero 2.');
C('dolphin', 'Dolphin', 'deep', 'R', 3, 3, 2, ['rush', 'drain'], null, [], 'Clever, quick and a bit smug.');
C('eel', 'Electric Eel', 'deep', 'R', 3, 2, 3, [], null, [{ on: 'play', do: 'dmgAllEnemy', n: 1 }], 'Debut: deal 1 damage to every enemy unit.');
C('turtle', 'Sea Turtle', 'deep', 'R', 4, 2, 7, ['guard', 'shield'], null, [], 'Has seen a hundred years of this.');
C('sub', 'Submarine', 'deep', 'C', 5, 4, 6, [], null, [], 'Dives deep. Hits hard.');
C('whale', 'Blue Whale', 'deep', 'E', 7, 6, 9, ['guard'], null, [{ on: 'play', do: 'heal', n: 5 }], 'Debut: heal your hero 5.');
C('abyss', 'The Abyss', 'deep', 'L', 6, null, null, [], null, [{ on: 'play', do: 'bounceAll' }], 'Send every enemy unit back to its owner\'s hand.');
C('shootingstar', 'Shooting Star', 'cos', 'C', 1, 1, 1, [], null, [{ on: 'death', do: 'draw', n: 1 }], 'Farewell: draw a card. Make a wish.');
C('astronaut', 'Astronaut', 'cos', 'C', 2, 2, 2, [], null, [{ on: 'play', do: 'mana' }], 'Debut: gain an empty mana crystal.');
C('meteor', 'Meteor', 'cos', 'C', 3, null, null, [], 'unit', [{ on: 'play', do: 'dmg', n: 4 }], 'Deal 4 damage to a unit.');
C('wormhole', 'Wormhole', 'cos', 'R', 3, null, null, [], 'unit', [{ on: 'play', do: 'bounce' }], 'Send a unit back to its owner\'s hand.');
C('rocket', 'Rocket', 'cos', 'R', 4, 5, 2, ['rush'], null, [], '3, 2, 1, hit.');
C('robot', 'Space Robot', 'cos', 'R', 5, 4, 4, ['guard', 'shield'], null, [], 'Beep. Blocked.');
C('saturn', 'Ringed Planet', 'cos', 'C', 6, 4, 8, ['guard'], null, [], 'Rings are just for show.');
C('sun', 'The Sun', 'cos', 'E', 8, 7, 7, [], null, [{ on: 'play', do: 'dmgAllUnits', n: 2 }], 'Debut: deal 2 damage to ALL units, even itself.');
C('timemachine', 'Time Machine', 'cos', 'L', 6, null, null, [], null, [{ on: 'play', do: 'mana' }, { on: 'play', do: 'mana' }, { on: 'play', do: 'draw', n: 2 }], 'Gain 2 empty mana crystals. Draw 2 cards.');
C('bottle', 'Water Bottle', 'neu', 'C', 2, 2, 2, [], null, [{ on: 'play', do: 'heal', n: 2 }], 'Debut: heal your hero 2. Landed the flip.');
C('rarityroll', 'Rarity Roll', 'neu', 'R', 1, null, null, [], null, [{ on: 'play', do: 'draw', n: 1 }, { on: 'play', do: 'coin' }], 'Draw a card. Gain 1 mana this turn.');
C('snitch', 'The Snitch', 'neu', 'E', 4, 3, 3, [], null, [{ on: 'play', do: 'steal' }], 'Debut: steal the top card of the enemy deck.');
C('papercut', 'Paper Cut', 'off', 'T', 1, 2, 1, [], null, [], 'Small. Sharp. Annoying.'); C('chick', 'Chick', 'kit', 'T', 1, 2, 2, [], null, [], 'Fresh out of the egg and cross about it.');
// ---------------- tokens (not collectible)
C('minimonkey', 'Mini Monkey', 'jun', 'T', 1, 1, 1, [], null, [], 'Tiny, but it brought friends.'); C('spacebug', 'Space Bug', 'cos', 'T', 1, 1, 1, [], null, [], 'Bzzt. Bzzt.');
C('coin', 'Lucky Coin', 'neu', 'T', 0, null, null, [], null, [{ on: 'play', do: 'coin' }], 'Gain 1 mana this turn only.');
const COLLECTIBLE = Object.values(CARDS).filter(c => c.r !== 'T').map(c => c.id);

// ================================================================ the rules
const MAXHP = 30, MAXBOARD = 6, MAXHAND = 9;
function rand(st) { let s = st.rs >>> 0; s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; st.rs = s || 1; return s / 4294967296; }
function shuffle(st, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand(st) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function newGame(o) {
  const st = { rs: (o.seed >>> 0) || 12345, turn: 0, active: o.first || 0, uid: 1, winner: null, ev: [], log: [], stats: [{}, {}],
    players: [0, 1].map(i => ({ name: o.names[i], hero: o.heroes[i] || 'art:kai', hp: o.hp ? o.hp[i] || MAXHP : MAXHP, maxHp: o.hp ? o.hp[i] || MAXHP : MAXHP, maxMana: 0, mana: 0, deck: o.decks[i].slice(), hand: [], board: [], fatigue: 0 })) };
  st.players.forEach(p => shuffle(st, p.deck));
  const f = st.active; draw(st, f, 3); draw(st, 1 - f, 4); st.players[1 - f].hand.push({ uid: st.uid++, id: 'coin' });
  startTurn(st, f);
  return st;
}
function log(st, msg) { st.log.push(msg); if (st.log.length > 60) st.log.shift(); }
function draw(st, p, n) {
  const pl = st.players[p];
  for (let i = 0; i < n; i++) {
    if (!pl.deck.length) { pl.fatigue++; pl.hp -= pl.fatigue; st.ev.push({ k: 'dmg', to: { hero: p }, n: pl.fatigue }); log(st, pl.name + ' is out of cards and takes ' + pl.fatigue + ' fatigue.'); continue; }
    const id = pl.deck.pop();
    if (pl.hand.length >= MAXHAND) { log(st, pl.name + '\'s hand is full: ' + CARDS[id].name + ' was burned.'); continue; }
    pl.hand.push({ uid: st.uid++, id });
  }
}
function startTurn(st, p) {
  st.active = p; st.turn++;
  const pl = st.players[p]; pl.maxMana = Math.min(10, pl.maxMana + 1); pl.mana = pl.maxMana;
  draw(st, p, 1);
  for (const u of pl.board) { u.sick = false; u.attacked = false; u.frozenNow = !!u.frozen; u.frozen = false; }
  for (const u of pl.board.slice()) for (const fx of CARDS[u.id].fx) if (fx.on === 'turn') runFx(st, p, fx, null, u);
  cleanup(st);
}
function findUnit(st, uid) { for (let p = 0; p < 2; p++) { const u = st.players[p].board.find(x => x.uid === uid); if (u) return { p, u }; } return null; }
function makeUnit(st, id) { const c = CARDS[id]; return { uid: st.uid++, id, atk: c.atk, hp: c.hp, maxHp: c.hp, kw: c.kw.slice(), shield: c.kw.includes('shield'), sick: !c.kw.includes('rush'), attacked: false, frozen: false, frozenNow: false }; }
function summon(st, p, id) { const pl = st.players[p]; if (pl.board.length >= MAXBOARD) return null; const u = makeUnit(st, id); pl.board.push(u); st.ev.push({ k: 'summon', uid: u.uid }); return u; }
function damageUnit(st, u, n, venom) {
  if (n <= 0 || u.hp <= 0) return 0;
  if (u.shield) { u.shield = false; st.ev.push({ k: 'shield', uid: u.uid }); return 0; }
  u.hp -= n; if (venom) u.hp = Math.min(u.hp, 0); st.ev.push({ k: 'dmg', to: { uid: u.uid }, n }); return n;
}
function damageHero(st, p, n) { if (n <= 0) return 0; st.players[p].hp -= n; st.ev.push({ k: 'dmg', to: { hero: p }, n }); st.stats[1 - p].face = (st.stats[1 - p].face || 0) + n; return n; }
function heal(st, p, n) { const pl = st.players[p], b = pl.hp; pl.hp = Math.min(pl.maxHp, pl.hp + n); if (pl.hp > b) st.ev.push({ k: 'heal', to: { hero: p }, n: pl.hp - b }); }
function hit(st, target, n, srcP) { if (target.hero != null) return damageHero(st, target.hero, n); const f = findUnit(st, target.uid); return f ? damageUnit(st, f.u, n, false) : 0; }
function runFx(st, p, fx, target, src) {
  const me = st.players[p], foe = st.players[1 - p];
  switch (fx.do) {
    case 'draw': draw(st, p, fx.n); break;
    case 'heal': heal(st, p, fx.n); break;
    case 'face': damageHero(st, 1 - p, fx.n); break;
    case 'dmg': if (target) hit(st, target, fx.n, p); break;
    case 'freeze': if (target && target.uid) { const f = findUnit(st, target.uid); if (f && f.u.hp > 0) { f.u.frozen = true; st.ev.push({ k: 'freeze', uid: f.u.uid }); } } break;
    case 'buff': if (target && target.uid) { const f = findUnit(st, target.uid); if (f) { f.u.atk += fx.a; f.u.hp += fx.h; f.u.maxHp += fx.h; st.ev.push({ k: 'buff', uid: f.u.uid }); } } break;
    case 'shield': if (target && target.uid) { const f = findUnit(st, target.uid); if (f) { f.u.shield = true; st.ev.push({ k: 'buff', uid: f.u.uid }); } } break;
    case 'buffAll': for (const u of me.board) { if (fx.others && src && u.uid === src.uid) continue; u.atk += fx.a; u.hp += fx.h; u.maxHp += fx.h; if (fx.shield) u.shield = true; st.ev.push({ k: 'buff', uid: u.uid }); } break;
    case 'dmgAllEnemy': for (const u of foe.board.slice()) damageUnit(st, u, fx.n, false); break;
    case 'dmgAllUnits': for (const u of foe.board.concat(me.board)) damageUnit(st, u, fx.n, false); break;
    case 'randomEnemy': for (let k = 0; k < (fx.times || 1); k++) { const opts = foe.board.filter(u => u.hp > 0).map(u => ({ uid: u.uid })).concat([{ hero: 1 - p }]); hit(st, opts[Math.floor(rand(st) * opts.length)], fx.n, p); } break;
    case 'summon': for (let k = 0; k < fx.n; k++) summon(st, p, fx.id); break;
    case 'destroy': if (target && target.uid) { const f = findUnit(st, target.uid); if (f) { f.u.hp = 0; st.ev.push({ k: 'dmg', to: { uid: f.u.uid }, n: 99 }); } } break;
    case 'destroyAll': for (const u of foe.board.concat(me.board)) { u.hp = 0; } st.ev.push({ k: 'boom' }); break;
    case 'mana': me.maxMana = Math.min(10, me.maxMana + 1); break;
    case 'freezeAll': for (const u of foe.board) { u.frozen = true; st.ev.push({ k: 'freeze', uid: u.uid }); } break;
    case 'bounce': if (target && target.uid) { const f = findUnit(st, target.uid); if (f) bounce(st, f.p, f.u); } break;
    case 'bounceAll': for (const u of foe.board.slice()) bounce(st, 1 - p, u); break;
    case 'steal': if (foe.deck.length) { const id = foe.deck.pop(); if (me.hand.length < MAXHAND) { me.hand.push({ uid: st.uid++, id }); log(st, me.name + ' stole a card!'); } } break;
    case 'coin': me.mana += 1; break;
  }
}
function bounce(st, p, u) {   // back to its owner's hand (tokens just vanish)
  const pl = st.players[p]; pl.board = pl.board.filter(x => x !== u); st.ev.push({ k: 'bounce', uid: u.uid });
  if (KC_TOKEN(u.id) || pl.hand.length >= MAXHAND) return; pl.hand.push({ uid: st.uid++, id: u.id });
}
const KC_TOKEN = id => CARDS[id].r === 'T';
function cleanup(st) {
  for (let guard = 0; guard < 20; guard++) {
    const dead = [];
    for (let p = 0; p < 2; p++) { const pl = st.players[p]; for (const u of pl.board) if (u.hp <= 0) dead.push({ p, u }); pl.board = pl.board.filter(u => u.hp > 0); }
    if (!dead.length) break;
    for (const { p, u } of dead) { st.ev.push({ k: 'die', uid: u.uid, p }); st.stats[1 - p].kills = (st.stats[1 - p].kills || 0) + 1; for (const fx of CARDS[u.id].fx) if (fx.on === 'death') runFx(st, p, fx, null, u); }
  }
  const a = st.players[0].hp <= 0, b = st.players[1].hp <= 0;
  if ((a || b) && st.winner == null) st.winner = a && b ? 'draw' : a ? 1 : 0;
}
// what a card (or attack) can aim at
function targetsFor(st, p, tgt) {
  const me = st.players[p], foe = st.players[1 - p], out = [];
  if (tgt === 'enemyUnit' || tgt === 'unit' || tgt === 'any') foe.board.forEach(u => out.push({ uid: u.uid }));
  if (tgt === 'allyUnit' || tgt === 'unit' || tgt === 'any') me.board.forEach(u => out.push({ uid: u.uid }));
  if (tgt === 'any') out.push({ hero: 1 - p }, { hero: p });
  return out;
}
function canPlay(st, p, handUid) {
  if (st.winner != null || st.active !== p) return false;
  const pl = st.players[p], h = pl.hand.find(x => x.uid === handUid); if (!h) return false; const c = CARDS[h.id];
  if (c.cost > pl.mana) return false;
  if (c.type === 'unit' && pl.board.length >= MAXBOARD) return false;
  if (c.type === 'spell' && c.tgt && !targetsFor(st, p, c.tgt).length) return false;
  return true;
}
function canAttack(u) { return !!u && u.atk > 0 && !u.attacked && !u.frozenNow && !u.frozen && (!u.sick || u.kw.includes('rush')); }
function attackTargets(st, p) {
  const foe = st.players[1 - p], guards = foe.board.filter(u => u.kw.includes('guard'));
  if (guards.length) return guards.map(u => ({ uid: u.uid }));
  return foe.board.map(u => ({ uid: u.uid })).concat([{ hero: 1 - p }]);
}
const sameT = (a, b) => a && b && ((a.uid != null && a.uid === b.uid) || (a.hero != null && a.hero === b.hero));
// apply one move. Returns false if it is not allowed.
function act(st, a) {
  if (st.winner != null) return false;
  const p = a.p; if (p !== st.active) return false;
  const me = st.players[p];
  if (a.t === 'play') {
    if (!canPlay(st, p, a.uid)) return false;
    const h = me.hand.find(x => x.uid === a.uid), c = CARDS[h.id];
    let target = null;
    if (c.tgt) { const opts = targetsFor(st, p, c.tgt); target = a.target && opts.some(o => sameT(o, a.target)) ? a.target : null; if (!target && c.type === 'spell') return false; }
    me.mana -= c.cost; me.hand = me.hand.filter(x => x.uid !== a.uid);
    st.ev.push({ k: 'play', p, id: c.id }); log(st, me.name + ' played ' + c.name + '.');
    const s = st.stats[p]; s.played = (s.played || 0) + 1; s['f_' + c.f] = (s['f_' + c.f] || 0) + 1; if (c.type === 'spell') s.spells = (s.spells || 0) + 1;
    let src = null; if (c.type === 'unit') src = summon(st, p, c.id);
    for (const fx of c.fx) if (fx.on === 'play') runFx(st, p, fx, target, src);
    cleanup(st); return true;
  }
  if (a.t === 'attack') {
    const u = me.board.find(x => x.uid === a.from); if (!canAttack(u)) return false;
    if (!attackTargets(st, p).some(o => sameT(o, a.to))) return false;
    u.attacked = true; st.ev.push({ k: 'attack', from: u.uid, to: a.to, p });
    if (a.to.hero != null) { const d = damageHero(st, a.to.hero, u.atk); if (u.kw.includes('drain')) heal(st, p, d); log(st, me.name + '\'s ' + CARDS[u.id].name + ' hit the enemy hero for ' + u.atk + '.'); }
    else { const t = findUnit(st, a.to.uid).u, ta = t.atk, tv = t.kw.includes('venom'), td = t.kw.includes('drain');
      const d1 = damageUnit(st, t, u.atk, u.kw.includes('venom')); const d2 = damageUnit(st, u, ta, tv);
      if (u.kw.includes('drain')) heal(st, p, d1); if (td) heal(st, 1 - p, d2);
      log(st, me.name + '\'s ' + CARDS[u.id].name + ' fought ' + CARDS[t.id].name + '.'); }
    cleanup(st); return true;
  }
  if (a.t === 'end') {
    for (const u of me.board) u.frozenNow = false;
    log(st, me.name + ' ended their turn.'); startTurn(st, 1 - p); return true;
  }
  if (a.t === 'concede') { st.winner = 1 - p; return true; }
  return false;
}

// ================================================================ the computer player
function unitValue(u) { return u.atk * 1.1 + u.hp * 0.9 + (u.kw.includes('guard') ? 1 : 0) + (u.shield ? 1.6 : 0) + (u.kw.includes('drain') ? u.atk * 0.4 : 0) + (u.kw.includes('venom') ? 2.2 : 0) + (u.frozen ? -1 : 0); }
function evaluate(st, p) {
  if (st.winner === p) return 1e6; if (st.winner === 1 - p) return -1e6; if (st.winner === 'draw') return -5e5;
  const me = st.players[p], foe = st.players[1 - p];
  let v = 0; for (const u of me.board) v += unitValue(u); for (const u of foe.board) v -= unitValue(u) * 1.05;
  v += (me.hp - foe.hp) * 0.35 + Math.min(me.hand.length, 6) * 0.8 - foe.hand.length * 0.3;
  if (foe.hp <= 10) v -= foe.hp * 0.4;   // smell blood
  return v;
}
const clone = st => JSON.parse(JSON.stringify(st));
function bestMove(st, p, level) {
  const moves = [], me = st.players[p];
  for (const h of me.hand) { if (!canPlay(st, p, h.uid)) continue; const c = CARDS[h.id], ts = c.tgt ? targetsFor(st, p, c.tgt) : [null]; for (const t of (ts.length ? ts : [null])) moves.push({ t: 'play', p, uid: h.uid, target: t }); }
  for (const u of me.board) { if (!canAttack(u)) continue; for (const t of attackTargets(st, p)) moves.push({ t: 'attack', p, from: u.uid, to: t }); }
  if (!moves.length) return null;
  if (level === 'easy') { if (Math.random() < 0.25) return null; if (Math.random() < 0.5) { const m = moves[Math.floor(Math.random() * moves.length)]; const s2 = clone(st); s2.ev = []; if (act(s2, m)) return m; } }   // Easy plays like a beginner
  const base = evaluate(st, p); let best = null, bestV = -Infinity;
  for (const m of moves) {
    const s2 = clone(st); s2.ev = []; if (!act(s2, m)) continue;
    let v = evaluate(s2, p) - base;
    if (m.t === 'play') v += 0.6 + CARDS[me.hand.find(h => h.uid === m.uid).id].cost * 0.25;   // using mana is good
    if (level === 'easy') v += (Math.random() - 0.5) * 6; else if (level === 'normal') v += (Math.random() - 0.5) * 2.5;
    if (v > bestV) { bestV = v; best = m; }
  }
  if (best && bestV > (best.t === 'attack' ? -0.5 : -1.5)) return best;
  return null;
}
window.KC = { CARDS, FACTIONS, RARITY, KW, COLLECTIBLE, MAXHP, newGame, act, canPlay, canAttack, targetsFor, attackTargets, bestMove, evaluate, rand };
})();
