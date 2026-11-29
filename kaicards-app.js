// Kai Cards: everything around the rules: your collection, packs, decks, quests, the battle screen and online play.
(function () {
'use strict';
const { CARDS, FACTIONS, RARITY, KW, COLLECTIBLE } = KC;
const $ = id => document.getElementById(id), main = $('main');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const today = () => new Date().toISOString().slice(0, 10);
const MAXCOPY = id => CARDS[id].r === 'L' ? 1 : 2, DECKSIZE = 20;


// ---------------------------------------------------------------- little drawn icons (no emoji anywhere)
const K_ = '#16112a', sv = b => '<svg class="svi" viewBox="0 0 24 24" aria-hidden="true">' + b + '</svg>';
const spk = '<path d="M3 9h4l5-4v14l-5-4H3z" fill="#fff" stroke="' + K_ + '" stroke-width="2" stroke-linejoin="round"/>';
const IC = {
  coin: sv('<circle cx="12" cy="12" r="9.5" fill="#ffd24a" stroke="' + K_ + '" stroke-width="2"/><circle cx="12" cy="12" r="5.5" fill="none" stroke="#c99a1c" stroke-width="1.8"/>'),
  dust: sv('<path d="M12 2Q13.2 10.8 22 12Q13.2 13.2 12 22Q10.8 13.2 2 12Q10.8 10.8 12 2Z" fill="#d7b8ff" stroke="' + K_ + '" stroke-width="1.7" stroke-linejoin="round"/>'),
  snd: sv(spk + '<path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" fill="none" stroke="' + K_ + '" stroke-width="2" stroke-linecap="round"/>'),
  mute: sv(spk + '<path d="M16 9l5 6M21 9l-5 6" stroke="#e8413a" stroke-width="2.4" stroke-linecap="round"/>'),
  swords: sv('<path d="M4 4l12 12M20 4L8 16" stroke="' + K_ + '" stroke-width="4" stroke-linecap="round"/><path d="M4.5 4.5l11 11M19.5 4.5l-11 11" stroke="#e8eef4" stroke-width="1.8" stroke-linecap="round"/><path d="M13 18l5-5M6 13l5 5M17 17l3 3M7 17l-3 3" stroke="' + K_ + '" stroke-width="2.6" stroke-linecap="round"/>'),
  map: sv('<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" fill="#fff3c4" stroke="' + K_ + '" stroke-width="2" stroke-linejoin="round"/><path d="M9 4v14M15 6v14" stroke="' + K_ + '" stroke-width="1.4"/><path d="M5 14l3-2 3 2 3-3 4 2" fill="none" stroke="#e8413a" stroke-width="1.8" stroke-dasharray="2 1.6"/>'),
  globe: sv('<circle cx="12" cy="12" r="9.5" fill="#8ad0ff" stroke="' + K_ + '" stroke-width="2"/><ellipse cx="12" cy="12" rx="4" ry="9.5" fill="none" stroke="' + K_ + '" stroke-width="1.5"/><path d="M3 9h18M3 15h18" stroke="' + K_ + '" stroke-width="1.5"/>'),
  gift: sv('<rect x="3.5" y="10" width="17" height="11" rx="1.5" fill="#ff7a9a" stroke="' + K_ + '" stroke-width="2"/><rect x="2" y="6.5" width="20" height="4.5" rx="1.5" fill="#ff9fb2" stroke="' + K_ + '" stroke-width="2"/><path d="M12 6.5v14.5" stroke="#ffd24a" stroke-width="3"/><path d="M12 6.5C9 2 5 4 7.5 6.5M12 6.5C15 2 19 4 16.5 6.5" fill="none" stroke="' + K_ + '" stroke-width="1.8"/>'),
  cards: sv('<rect x="4" y="4" width="10" height="15" rx="2" fill="#fff" stroke="' + K_ + '" stroke-width="2" transform="rotate(-14 9 12)"/><rect x="10" y="4" width="10" height="15" rx="2" fill="#ffd24a" stroke="' + K_ + '" stroke-width="2" transform="rotate(12 15 12)"/>'),
  deck: sv('<rect x="7" y="3" width="12" height="16" rx="2" fill="#c9a8ff" stroke="' + K_ + '" stroke-width="2"/><rect x="5" y="5" width="12" height="16" rx="2" fill="#fff" stroke="' + K_ + '" stroke-width="2"/><path d="M8 9h6M8 12h6M8 15h4" stroke="' + K_ + '" stroke-width="1.5" stroke-linecap="round"/>'),
  scroll: sv('<rect x="5" y="3" width="14" height="18" rx="2" fill="#fff3c4" stroke="' + K_ + '" stroke-width="2"/><path d="M8 8h8M8 11.5h8M8 15h5" stroke="' + K_ + '" stroke-width="1.6" stroke-linecap="round"/>'),
  person: sv('<circle cx="12" cy="8" r="4.5" fill="#ffd9b8" stroke="' + K_ + '" stroke-width="2"/><path d="M3.5 21c0-5 4-8 8.5-8s8.5 3 8.5 8z" fill="#8ad0ff" stroke="' + K_ + '" stroke-width="2" stroke-linejoin="round"/>'),
  trophy: sv('<path d="M7 3h10v5a5 5 0 0 1-10 0z" fill="#ffd24a" stroke="' + K_ + '" stroke-width="2" stroke-linejoin="round"/><path d="M7 5H4c0 3 1 4 3 4.5M17 5h3c0 3-1 4-3 4.5" fill="none" stroke="' + K_ + '" stroke-width="1.8"/><path d="M12 13v4M8 21h8l-1-4H9z" fill="#ffd24a" stroke="' + K_ + '" stroke-width="2" stroke-linejoin="round"/>'),
  lock: sv('<path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="' + K_ + '" stroke-width="2.4"/><rect x="5" y="11" width="14" height="10" rx="2" fill="#ffd24a" stroke="' + K_ + '" stroke-width="2"/>'),
  check: sv('<path d="M4 12.5l5 5L20 6.5" fill="none" stroke="' + K_ + '" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>'),
  flag: sv('<path d="M5 22V3" stroke="' + K_ + '" stroke-width="2.4" stroke-linecap="round"/><path d="M5 4h13l-3 4.5 3 4.5H5z" fill="#fff" stroke="' + K_ + '" stroke-width="2" stroke-linejoin="round"/>'),
  chat: sv('<path d="M3 5.5A2.5 2.5 0 0 1 5.5 3h13A2.5 2.5 0 0 1 21 5.5v9a2.5 2.5 0 0 1-2.5 2.5H10l-5 4v-4h0.5A2.5 2.5 0 0 1 3 14.5z" fill="#fff" stroke="' + K_ + '" stroke-width="2" stroke-linejoin="round"/>'),
  star: sv('<path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5-4.9-4.5 6.6-.8z" fill="#ffd24a" stroke="' + K_ + '" stroke-width="1.8" stroke-linejoin="round"/>'),
  pen: sv('<path d="M4 20l1.5-5L16 4.5a2.1 2.1 0 0 1 3 3L8.5 18z" fill="#ffd24a" stroke="' + K_ + '" stroke-width="1.8" stroke-linejoin="round"/><path d="M14 6.5l3 3" stroke="' + K_ + '" stroke-width="1.6"/>'),
  play: sv('<path d="M6 4l14 8-14 8z" fill="#7be07b" stroke="' + K_ + '" stroke-width="2" stroke-linejoin="round"/>'),
  rush: sv('<path d="M13 2L4 14h7l-2 8 10-12h-7z" fill="#ffd24a" stroke="' + K_ + '" stroke-width="1.8" stroke-linejoin="round"/>'),
  drain: sv('<path d="M12 2.5C8 8 5.5 11.5 5.5 15a6.5 6.5 0 0 0 13 0c0-3.5-2.5-7-6.5-12.5z" fill="#e8413a" stroke="' + K_ + '" stroke-width="1.8"/>'),
  venom: sv('<path d="M12 2.5C8 8 5.5 11.5 5.5 15a6.5 6.5 0 0 0 13 0c0-3.5-2.5-7-6.5-12.5z" fill="#7be07b" stroke="' + K_ + '" stroke-width="1.8"/><circle cx="10" cy="15" r="1.4" fill="' + K_ + '"/><circle cx="14" cy="15" r="1.4" fill="' + K_ + '"/>'),
  guard: sv('<path d="M12 2.5l8 3v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10v-6z" fill="#c9c0e0" stroke="' + K_ + '" stroke-width="1.8" stroke-linejoin="round"/>'),
  shield: sv('<circle cx="12" cy="12" r="9" fill="#bfeaff" stroke="' + K_ + '" stroke-width="1.8"/><ellipse cx="9" cy="8.5" rx="3" ry="1.8" fill="#fff" transform="rotate(-30 9 8.5)"/>'),
};
const fdot = f => '<i class="fdot" style="background:var(--' + f + ')"></i>';
// ---------------------------------------------------------------- sound
let AC = null, muted = false; try { muted = localStorage.getItem('kaifun_kaicards_mute') === '1'; } catch (e) {}
$('sndBtn').innerHTML = muted ? IC.mute : IC.snd; $('goldI').innerHTML = IC.coin; $('dustI').innerHTML = IC.dust;
$('sndBtn').onclick = () => { muted = !muted; $('sndBtn').innerHTML = muted ? IC.mute : IC.snd; try { localStorage.setItem('kaifun_kaicards_mute', muted ? '1' : '0'); } catch (e) {} };
function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } } if (AC.state === 'suspended') AC.resume(); return AC; }
function tone(f, d, type, v, slide, delay) { if (muted) return; const a = ac(); if (!a) return; const t = a.currentTime + (delay || 0), o = a.createOscillator(), e = a.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d); e.gain.setValueAtTime(v || 0.1, t); e.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(e); e.connect(a.destination); o.start(t); o.stop(t + d + 0.02); }
const SND = { play: () => tone(520, 0.12, 'triangle', 0.1, 780), hit: () => tone(160, 0.15, 'square', 0.08, 70), die: () => tone(300, 0.3, 'sawtooth', 0.06, 60), heal: () => tone(660, 0.2, 'sine', 0.08, 990),
  flip: () => tone(900, 0.06, 'triangle', 0.07, 1300), rare: () => [660, 880, 1320].forEach((f, i) => tone(f, 0.2, 'triangle', 0.1, null, i * 0.08)),
  legend: () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.3, 'triangle', 0.12, null, i * 0.09)),
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.25, 'triangle', 0.12, null, i * 0.12)), lose: () => [392, 330, 262].forEach((f, i) => tone(f, 0.3, 'sine', 0.1, null, i * 0.15)),
  turn: () => tone(740, 0.15, 'triangle', 0.1, 990) };

// ---------------------------------------------------------------- your save
const SAVE = 'kaifun_kaicards';
function newProfile() {
  const coll = {}; COLLECTIBLE.filter(id => CARDS[id].r === 'C').forEach(id => coll[id] = 2);
  const p = { v: 1, name: 'Player' + Math.floor(100 + Math.random() * 900), hero: 'art:kai', gold: 150, dust: 0, packs: 3, coll, seen: Object.assign({}, coll), decks: [], sel: 0,
    stats: { w: 0, l: 0, ow: 0, ol: 0, packs: 0 }, story: {}, daily: {}, sig: {} };
  p.decks.push({ name: 'Starter', cards: autoDeck(p.coll, []) });
  return p;
}
let P = null;
try { P = JSON.parse(localStorage.getItem(SAVE) || 'null'); } catch (e) {}
if (!P || P.v !== 1) P = newProfile();
P.sig = P.sig || {};
if (!/^art:/.test(P.hero || '') || !CARDS[String(P.hero).slice(4)]) P.hero = 'art:kai';   // older saves used emoji heroes
if (P.daily && P.daily.quests) P.daily.quests.forEach(q => { q.text = String(q.text).replace(/[^ -~]+ ?/g, ''); });
const sig = id => (P.sig[id] || 0) > 0;
function store() { try { localStorage.setItem(SAVE, JSON.stringify(P)); } catch (e) {} hud(); }
function hud() { $('goldV').textContent = P.gold; $('dustV').textContent = P.dust; }
const QUESTS = [
  () => ({ k: 'win', need: 2, reward: 60, text: 'Win 2 games' }),
  () => { const f = ['off', 'jun', 'kit', 'deep', 'cos'][Math.floor(Math.random() * 5)]; return { k: 'f_' + f, need: 8, reward: 50, text: 'Play 8 ' + FACTIONS[f].name + ' cards' }; },
  () => ({ k: 'kills', need: 10, reward: 50, text: 'Destroy 10 enemy units' }), () => ({ k: 'face', need: 40, reward: 50, text: 'Deal 40 damage to enemy heroes' }),
  () => ({ k: 'spells', need: 6, reward: 40, text: 'Cast 6 spells' }), () => ({ k: 'played', need: 25, reward: 40, text: 'Play 25 cards' })];
function freshDaily() {
  if (P.daily.date === today()) return;
  const picks = []; while (picks.length < 3) { const q = QUESTS[Math.floor(Math.random() * QUESTS.length)](); if (!picks.some(x => x.k === q.k)) picks.push(Object.assign(q, { have: 0, done: false })); }
  P.daily = { date: today(), free: true, quests: picks }; store();
}
freshDaily(); hud();
// build a decent 20-card deck from what you own (or from a list of factions)
function autoDeck(coll, prefer) {   // a 20-card deck with a sensible spread of cheap and expensive cards
  const ids = Object.keys(coll).filter(id => coll[id] > 0 && CARDS[id]);
  const score = id => { const c = CARDS[id]; return ({ C: 1, R: 2, E: 3, L: 4 })[c.r] * 2 + (prefer.length && prefer.includes(c.f) ? 6 : 0) + Math.random(); };
  ids.sort((a, b) => score(b) - score(a));
  const want = { 1: 3, 2: 5, 3: 5, 4: 3, 5: 2, 6: 2 }, bucket = c => Math.min(6, Math.max(1, c)), have = {}, deck = [], left = {};
  ids.forEach(id => left[id] = Math.min(coll[id], MAXCOPY(id)));
  for (const id of ids) while (left[id] > 0 && deck.length < DECKSIZE && (have[bucket(CARDS[id].cost)] || 0) < want[bucket(CARDS[id].cost)]) { deck.push(id); left[id]--; have[bucket(CARDS[id].cost)] = (have[bucket(CARDS[id].cost)] || 0) + 1; }
  for (const id of ids) while (left[id] > 0 && deck.length < DECKSIZE) { deck.push(id); left[id]--; }
  return deck.sort((a, b) => CARDS[a].cost - CARDS[b].cost);
}
function factionDeck(fs, rich) { const coll = {}; COLLECTIBLE.forEach(id => { if (fs.includes(CARDS[id].f) && (rich || CARDS[id].r !== 'L')) coll[id] = 2; }); const d = autoDeck(coll, fs);
  if (d.length < DECKSIZE) { const extra = autoDeck(Object.fromEntries(COLLECTIBLE.filter(id => CARDS[id].r === 'C').map(id => [id, 2])), []); while (d.length < DECKSIZE) d.push(extra[d.length % extra.length]); } return d; }
function myDeck() { const d = P.decks[P.sel] || P.decks[0]; return d && d.cards.length === DECKSIZE ? d.cards.slice() : null; }

// ---------------------------------------------------------------- drawing a card
function cardHTML(id, o) {
  o = o || {}; const c = CARDS[id];
  const kw = c.kw.map(k => '<b>' + KW[k].name + '</b>').join(', ');
  const txt = (kw ? kw + (c.text ? '. ' : '') : '') + esc(c.text);
  const num = COLLECTIBLE.indexOf(id) + 1;
  return '<div class="card f-' + c.f + ' r-' + c.r + (o.signed ? ' signed' : '') + (o.cls ? ' ' + o.cls : '') + '"' + (o.attrs || '') + '><div class="cost">' + c.cost + '</div>' + (o.count != null ? '<div class="count">×' + o.count + '</div>' : '') + (o.signed ? '<div class="sigtag">' + IC.pen + ' SIGNED</div>' : '') +
    '<div class="art">' + KCArt.art(c, o.signed) + '</div><div class="name">' + esc(c.name) + '</div><div class="type"><i class="gem" title="' + (RARITY[c.r] ? RARITY[c.r].name : 'Token') + '"></i>' + FACTIONS[c.f].name + ' ' + (c.type === 'unit' ? 'unit' : 'spell') + '<i class="gem"></i></div>' +
    '<div class="text' + (txt.replace(/<[^>]+>/g, '').length > 58 ? ' long' : '') + '"><span>' + txt + '</span></div><div class="num">' + (num ? '#' + String(num).padStart(3, '0') + ' · Set 1' : 'token') + '</div>' + (c.type === 'unit' ? '<div class="atk">' + c.atk + '</div><div class="hp">' + c.hp + '</div>' : '') + '</div>';
}
function modal(html) { $('modalBox').innerHTML = html; $('modal').hidden = false; }
function closeModal() { $('modal').hidden = true; }
$('modal').addEventListener('click', e => { if (e.target === $('modal')) closeModal(); });

// ---------------------------------------------------------------- screens
let screen = 'home';
function go(s, arg) { screen = s; if (s !== 'battle') $('battle').hidden = true; window.scrollTo(0, 0); (SCREENS[s] || SCREENS.home)(arg); }
const tile = (go_, bg, ic, title, sub, badge) => '<button class="tile" data-go="' + go_ + '" style="background:' + bg + '"><span class="ic">' + ic + '</span><b>' + title + (badge ? ' <span style="font:900 14px var(--ui);background:#ff4a7a;color:#fff;border-radius:999px;padding:2px 9px;vertical-align:middle">' + badge + '</span>' : '') + '</b><span>' + sub + '</span></button>';
main.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) { ac(); go(b.dataset.go, b.dataset.arg); } });
const SCREENS = {};
SCREENS.home = () => {
  freshDaily();
  const owned = COLLECTIBLE.filter(id => P.coll[id] > 0).length, qDone = P.daily.quests.filter(q => q.done).length;
  main.innerHTML = '<section class="screen"><div class="hero-banner"><div class="logo">KAI<br>CARDS</div><div class="muted" style="max-width:520px;font-size:16px">The kai.fun trading card game. Collect <b>' + COLLECTIBLE.length + ' cards</b> from kai.fun games, build a deck, and battle the computer, the bosses of Story mode, or your friends online.<br><br>' +
    '<span class="pill">' + heroArt(P.hero) + ' ' + esc(P.name) + '</span> <span class="pill">' + IC.cards + ' ' + owned + '/' + COLLECTIBLE.length + ' cards</span> <span class="pill">' + IC.trophy + ' ' + (P.stats.w + P.stats.ow) + ' wins</span></div></div>' +
    '<div class="menu">' + tile('play', '#7be07b', IC.swords, 'Battle', 'Fight the computer on Easy, Normal or Hard.') + tile('story', '#ffb36b', IC.map, 'Story', 'Beat 6 bosses. Win their cards.') +
    tile('online', '#8ad0ff', IC.globe, 'Online', 'Play a friend with a room code.') + tile('packs', '#ffd24a', IC.gift, 'Packs', 'Open packs, get cards.', P.packs + (P.daily.free ? 1 : 0) || '') +
    tile('collection', '#c9a8ff', IC.cards, 'Collection', 'Every card. Craft the ones you want.') + tile('decks', '#ff9fb2', IC.deck, 'Decks', 'Build up to 4 decks.') +
    tile('quests', '#a8f0e0', IC.scroll, 'Daily Quests', qDone + '/3 done today. Free pack every day.') + tile('profile', '#e8e2ff', IC.person, 'Profile', 'Name, stats and your save code.') + '</div></section>';
};
// ---- battle setup
SCREENS.play = () => {
  const d = myDeck();
  main.innerHTML = '<section class="screen"><h2>' + IC.swords + ' Battle the computer</h2><div class="panel"><p>Your deck: <b>' + (d ? esc(P.decks[P.sel].name) : '— your deck needs 20 cards') + '</b> <button class="btn sm" data-go="decks">Change</button></p>' +
    '<div class="row">' + [['easy', 'Easy', '+15 ' + IC.coin, '#7be07b'], ['normal', 'Normal', '+25 ' + IC.coin, '#ffd24a'], ['hard', 'Hard', '+40 ' + IC.coin, '#ff8a7a']].map(l => '<button class="btn big" style="background:' + l[3] + '" data-lvl="' + l[0] + '" ' + (d ? '' : 'disabled') + '>' + l[1] + ' <small style="font:900 13px var(--ui)">' + l[2] + '</small></button>').join('') + '</div>' +
    '<p class="muted">Your opponent gets a random faction deck. Winning gives gold; losing still gives 5.</p></div><p><button class="btn" data-go="home">← Back</button></p></section>';
  main.querySelectorAll('[data-lvl]').forEach(b => b.onclick = () => { const lv = b.dataset.lvl, fs = [['off', 'jun'], ['kit', 'deep'], ['cos', 'kit'], ['jun', 'deep'], ['off', 'cos']][Math.floor(Math.random() * 5)];
    battle({ mode: 'ai', level: lv, decks: [d, factionDeck(fs, lv === 'hard')], names: [P.name, ['Bot Bob', 'Card Shark', 'Deck Destroyer', 'Professor Cards', 'Lil Shuffle'][Math.floor(Math.random() * 5)]], heroes: [P.hero, ['art:robot', 'art:jaguar', 'art:frog', 'art:galaxybrain', 'art:capuchin'][Math.floor(Math.random() * 5)]], theme: fs[0], reward: { easy: 15, normal: 25, hard: 40 }[lv] }); });
};
const BOSSES = [
  { id: 'office', name: 'The Office Boss', hero: 'art:boss', fs: ['off'], hp: 25, lvl: 'easy', card: 'boss', theme: 'off', line: 'Your report is late.' },
  { id: 'jungle', name: 'Bananazz King', hero: 'art:silverback', fs: ['jun'], hp: 28, lvl: 'normal', card: 'silverback', theme: 'jun', line: 'OOK. (That means: fight me.)' },
  { id: 'chef', name: 'The Head Chef', hero: 'art:chef', fs: ['kit'], hp: 30, lvl: 'normal', card: 'ghostpepper', theme: 'kit', line: 'You will be well done.' },
  { id: 'deep', name: 'The Deep One', hero: 'art:kraken', fs: ['deep'], hp: 30, lvl: 'hard', card: 'kraken', theme: 'deep', line: '...blub.' },
  { id: 'space', name: 'Space Captain', hero: 'art:alien', fs: ['cos'], hp: 32, lvl: 'hard', card: 'galaxybrain', theme: 'cos', line: 'Take me to your deck.' },
  { id: 'kai', name: 'Kai', hero: 'art:kai', fs: ['off', 'jun', 'kit', 'deep', 'cos'], hp: 35, lvl: 'hard', card: 'kai', theme: 'cos', line: 'I made all of these. Good luck.' }];
SCREENS.story = () => {
  const d = myDeck(); let html = '<section class="screen"><h2>' + IC.map + ' Story</h2><p class="muted">Beat each boss to unlock the next. First win: 100 gold and the boss\'s own card.</p><div class="grid">';
  BOSSES.forEach((b, i) => { const done = P.story[b.id], open = i === 0 || P.story[BOSSES[i - 1].id];
    html += '<div class="boss ' + (done ? 'done' : open ? '' : 'locked') + '"><div class="bh">' + heroArt(b.hero) + '</div><div class="grow"><b>' + (i + 1) + '. ' + b.name + '</b><div class="muted">"' + b.line + '" · ' + b.hp + ' HP · ' + b.lvl + '</div><div class="muted">Reward: ' + heroArt('art:' + b.card) + ' ' + CARDS[b.card].name + '</div></div>' +
      '<button class="btn ' + (done ? 'g' : 'y') + '" data-boss="' + i + '" ' + (open && d ? '' : 'disabled') + '>' + (done ? IC.check + ' Again' : open ? 'Fight' : IC.lock) + '</button></div>'; });
  main.innerHTML = html + '</div><p><button class="btn" data-go="home">← Back</button></p></section>';
  main.querySelectorAll('[data-boss]').forEach(b => b.onclick = () => { const bo = BOSSES[+b.dataset.boss];
    battle({ mode: 'story', boss: bo, level: bo.lvl, decks: [d, factionDeck(bo.fs, true)], names: [P.name, bo.name], heroes: [P.hero, bo.hero], hp: [30, bo.hp], theme: bo.theme, reward: 30 }); });
};
// ---- packs
SCREENS.packs = () => {
  freshDaily();
  main.innerHTML = '<section class="screen"><h2>' + IC.gift + ' Packs</h2><p class="muted">5 cards per pack, at least one Rare or better. Extra copies you can\'t use turn into ' + IC.dust + ' dust for crafting.</p>' +
    '<div class="packs">' + (P.daily.free ? '<div class="pack" data-open="free"><b>FREE</b><span>Daily pack</span><span>tap to open</span></div>' : '') +
    (P.packs > 0 ? '<div class="pack" data-open="owned"><b>' + P.packs + '×</b><span>Packs you own</span><span>tap to open</span></div>' : '') +
    '<div class="pack" data-open="buy" style="filter:' + (P.gold >= 100 ? 'none' : 'grayscale(1)') + '"><b>100' + IC.coin + '</b><span>Buy a pack</span><span>' + (P.gold >= 100 ? 'tap to buy and open' : 'not enough gold') + '</span></div></div>' +
    '<div id="openArea"></div><p><button class="btn" data-go="home">← Back</button></p></section>';
  main.querySelectorAll('[data-open]').forEach(p => p.onclick = () => { const k = p.dataset.open;
    if (k === 'free') { P.daily.free = false; } else if (k === 'owned') { P.packs--; } else { if (P.gold < 100) return; P.gold -= 100; }
    store(); openPack(); });
};
function rollRarity(slot5) { const r = Math.random(); if (slot5) return r < 0.04 ? 'L' : r < 0.2 ? 'E' : 'R'; return r < 0.015 ? 'L' : r < 0.08 ? 'E' : r < 0.3 ? 'R' : 'C'; }
function openPack() {
  ac(); const pulls = [];
  for (let i = 0; i < 5; i++) { const r = rollRarity(i === 4), pool = COLLECTIBLE.filter(id => CARDS[id].r === r), id = pool[Math.floor(Math.random() * pool.length)];
    const isNew = !P.seen[id]; P.seen[id] = 1; let dust = 0, signed = Math.random() < (r === 'L' ? 0.12 : r === 'E' ? 0.07 : 0.04), upg = false;
    if ((P.coll[id] || 0) < MAXCOPY(id)) { P.coll[id] = (P.coll[id] || 0) + 1; if (signed) P.sig[id] = (P.sig[id] || 0) + 1; }
    else if (signed && (P.sig[id] || 0) < P.coll[id]) { P.sig[id] = (P.sig[id] || 0) + 1; upg = true; }   // a signed copy replaces a plain one
    else { dust = RARITY[r].dust * (signed ? 3 : 1); P.dust += dust; }
    pulls.push({ id, isNew, dust, signed, upg }); }
  P.stats.packs++; store();
  SCREENS.packs(); const area = $('openArea');
  area.innerHTML = '<p class="muted" style="text-align:center">Tap each card to flip it.</p><div class="opening">' + pulls.map((p, i) => { const r = CARDS[p.id].r;
    return '<div class="flip ' + (r === 'L' || p.signed ? 'glowL' : r === 'E' ? 'glowE' : '') + '" data-i="' + i + '"><div class="back"><div class="card back"></div></div><div class="front"><div class="cardwrap">' + cardHTML(p.id, { signed: p.signed }) + (p.isNew ? '<div class="newtag">NEW!</div>' : p.upg ? '<div class="newtag" style="background:#d9a400">UPGRADED</div>' : '') +
      (p.dust ? '<div class="newtag" style="background:#8a5cf0">+' + p.dust + ' ' + IC.dust + '</div>' : '') + '</div></div></div>'; }).join('') + '</div><p style="text-align:center"><button class="btn y" id="flipAll">Flip all</button></p>';
  area.scrollIntoView({ behavior: 'smooth' });
  const flip = el => { if (el.classList.contains('open')) return; el.classList.add('open'); const pl = pulls[+el.dataset.i], r = CARDS[pl.id].r; r === 'L' || pl.signed ? SND.legend() : r === 'E' || r === 'R' ? SND.rare() : SND.flip(); };
  area.querySelectorAll('.flip').forEach(f => f.onclick = () => flip(f));
  $('flipAll').onclick = () => area.querySelectorAll('.flip').forEach((f, i) => setTimeout(() => flip(f), i * 180));
}
// ---- collection
let cf = { f: 'all', r: 'all', owned: false };
SCREENS.collection = () => {
  const chips = (key, opts) => opts.map(o => '<button class="chip ' + (cf[key] === o[0] ? 'on' : '') + '" data-cf="' + key + ':' + o[0] + '">' + o[1] + '</button>').join('');
  const list = COLLECTIBLE.filter(id => (cf.f === 'all' || CARDS[id].f === cf.f) && (cf.r === 'all' || CARDS[id].r === cf.r) && (!cf.owned || P.coll[id] > 0)).sort((a, b) => CARDS[a].cost - CARDS[b].cost || CARDS[a].name.localeCompare(CARDS[b].name));
  main.innerHTML = '<section class="screen"><h2>' + IC.cards + ' Collection <span class="muted" style="font:900 16px var(--ui)">' + COLLECTIBLE.filter(id => P.coll[id] > 0).length + ' / ' + COLLECTIBLE.length + '</span></h2>' +
    '<div class="filters">' + chips('f', [['all', 'All']].concat(['off', 'jun', 'kit', 'deep', 'cos', 'neu'].map(f => [f, fdot(f) + ' ' + FACTIONS[f].name]))) + '</div>' +
    '<div class="filters">' + chips('r', [['all', 'Any rarity'], ['C', 'Common'], ['R', 'Rare'], ['E', 'Epic'], ['L', 'Legendary']]) + '<button class="chip ' + (cf.owned ? 'on' : '') + '" data-cf="owned:x">Only mine</button></div>' +
    '<div class="cardgrid">' + list.map(id => '<div data-card="' + id + '" style="cursor:pointer">' + cardHTML(id, { count: P.coll[id] || 0, cls: P.coll[id] ? '' : 'locked', signed: sig(id) }) + '</div>').join('') + '</div><p><button class="btn" data-go="home">← Back</button></p></section>';
  main.querySelectorAll('[data-cf]').forEach(b => b.onclick = () => { const [k, v] = b.dataset.cf.split(':'); if (k === 'owned') cf.owned = !cf.owned; else cf[k] = v; SCREENS.collection(); });
  main.querySelectorAll('[data-card]').forEach(b => b.onclick = () => cardModal(b.dataset.card));
};
function cardModal(id) {
  const c = CARDS[id], have = P.coll[id] || 0, rr = RARITY[c.r], canCraft = have < MAXCOPY(id) && P.dust >= rr.craft;
  modal('<div style="display:flex;justify-content:center;margin:6px 0 16px"><div style="transform:scale(1.4);transform-origin:50% 0;margin-bottom:90px">' + cardHTML(id, { signed: sig(id) }) + '</div></div>' +
    '<p>You have <b>' + have + '</b> (max ' + MAXCOPY(id) + ' in a deck)' + (P.sig[id] ? ', <b>' + P.sig[id] + ' ' + IC.pen + ' signed by Kai</b>' : '') + '.</p>' + (have && !P.sig[id] ? '<p class="muted">' + IC.pen + ' Kai Signature foils come from packs (4% of cards, 12% of Legendaries) and Story rewards.</p>' : '') + c.kw.map(k => '<p class="muted">' + IC[k] + ' <b>' + KW[k].name + ':</b> ' + KW[k].tip + '</p>').join('') +
    '<div class="row" style="justify-content:center"><button class="btn p" id="craftB" ' + (canCraft ? '' : 'disabled') + '>Craft · ' + rr.craft + ' ' + IC.dust + '</button><button class="btn" id="dustB" ' + (have ? '' : 'disabled') + '>Turn into ' + rr.dust + ' ' + IC.dust + '</button><button class="btn y" id="closeB">Close</button></div>');
  $('craftB').onclick = () => { P.dust -= rr.craft; P.coll[id] = have + 1; P.seen[id] = 1; store(); SND.rare(); closeModal(); SCREENS.collection(); };
  $('dustB').onclick = () => { P.coll[id] = have - 1; if ((P.sig[id] || 0) > P.coll[id]) P.sig[id] = P.coll[id]; P.dust += rr.dust; store(); P.decks.forEach(d => { while (d.cards.filter(x => x === id).length > (P.coll[id] || 0)) d.cards.splice(d.cards.indexOf(id), 1); }); store(); closeModal(); SCREENS.collection(); };
  $('closeB').onclick = closeModal;
}
// ---- decks
SCREENS.decks = () => {
  let html = '<section class="screen"><h2>' + IC.deck + ' Decks</h2><p class="muted">20 cards each. Up to 2 copies of a card (1 of a Legendary). The deck with the ' + IC.star + ' is the one you play with.</p><div class="grid">';
  P.decks.forEach((d, i) => { const fs = [...new Set(d.cards.map(id => CARDS[id].f))].map(fdot).join('');
    html += '<div class="boss ' + (i === P.sel ? 'done' : '') + '"><div class="bh">' + (fs || IC.deck) + '</div><div class="grow"><b>' + (i === P.sel ? IC.star + ' ' : '') + esc(d.name) + '</b><div class="muted">' + d.cards.length + '/20 cards</div></div>' +
      '<button class="btn sm g" data-use="' + i + '" ' + (d.cards.length === DECKSIZE ? '' : 'disabled') + '>Use</button><button class="btn sm y" data-edit="' + i + '">Edit</button><button class="btn sm r" data-del="' + i + '" ' + (P.decks.length > 1 ? '' : 'disabled') + '>Delete</button></div>'; });
  html += '</div><p class="row">' + (P.decks.length < 4 ? '<button class="btn y" id="newDeck">+ New deck</button>' : '') + '<button class="btn" data-go="home">← Back</button></p></section>';
  main.innerHTML = html;
  main.querySelectorAll('[data-use]').forEach(b => b.onclick = () => { P.sel = +b.dataset.use; store(); SCREENS.decks(); });
  main.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => editDeck(+b.dataset.edit));
  main.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { if (!confirm('Delete this deck?')) return; P.decks.splice(+b.dataset.del, 1); P.sel = 0; store(); SCREENS.decks(); });
  if ($('newDeck')) $('newDeck').onclick = () => { P.decks.push({ name: 'Deck ' + (P.decks.length + 1), cards: [] }); store(); editDeck(P.decks.length - 1); };
};
let ef = 'all';
function editDeck(i) {
  const d = P.decks[i], cnt = id => d.cards.filter(x => x === id).length;
  const owned = COLLECTIBLE.filter(id => P.coll[id] > 0 && (ef === 'all' || CARDS[id].f === ef)).sort((a, b) => CARDS[a].cost - CARDS[b].cost);
  const curve = [0, 0, 0, 0, 0, 0, 0, 0]; d.cards.forEach(id => curve[Math.min(7, CARDS[id].cost)]++); const mx = Math.max(1, ...curve);
  const uniq = [...new Set(d.cards)].sort((a, b) => CARDS[a].cost - CARDS[b].cost);
  main.innerHTML = '<section class="screen"><h2>' + IC.pen + ' Edit deck</h2><div class="deckedit"><div><div class="filters">' + [['all', 'All']].concat(['off', 'jun', 'kit', 'deep', 'cos', 'neu'].map(f => [f, fdot(f) + ' ' + FACTIONS[f].name])).map(o => '<button class="chip ' + (ef === o[0] ? 'on' : '') + '" data-ef="' + o[0] + '">' + o[1] + '</button>').join('') + '</div>' +
    '<p class="muted">Tap a card to add it.</p><div class="cardgrid">' + owned.map(id => { const left = Math.min(P.coll[id], MAXCOPY(id)) - cnt(id); return '<div data-add="' + id + '" style="cursor:pointer">' + cardHTML(id, { count: left, cls: left > 0 ? '' : 'locked' }) + '</div>'; }).join('') + '</div></div>' +
    '<div class="decklist panel"><input class="txt" id="dname" value="' + esc(d.name) + '" maxlength="20"><p><b>' + d.cards.length + ' / 20</b> cards</p><div class="curve">' + curve.map((n, k) => '<div style="height:' + (n / mx * 100) + '%"><span>' + (k === 7 ? '7+' : k) + '</span></div>').join('') + '</div><br>' +
    uniq.map(id => '<div class="dl-item" data-rem="' + id + '"><span class="c">' + CARDS[id].cost + '</span><span class="dlart">' + KCArt.art(CARDS[id]) + '</span><span class="n">' + esc(CARDS[id].name) + '</span><span class="x">×' + cnt(id) + '</span></div>').join('') +
    '<div class="row" style="margin-top:10px"><button class="btn sm y" id="autoB">Auto-fill</button><button class="btn sm" id="clearB">Clear</button><button class="btn sm g" id="doneB">Done</button></div></div></div></section>';
  $('dname').oninput = e => { d.name = e.target.value || 'Deck'; store(); };
  main.querySelectorAll('[data-ef]').forEach(b => b.onclick = () => { ef = b.dataset.ef; editDeck(i); });
  main.querySelectorAll('[data-add]').forEach(b => b.onclick = () => { const id = b.dataset.add; if (d.cards.length >= DECKSIZE || cnt(id) >= Math.min(P.coll[id], MAXCOPY(id))) return; d.cards.push(id); d.cards.sort((a, c) => CARDS[a].cost - CARDS[c].cost); store(); SND.flip(); editDeck(i); });
  main.querySelectorAll('[data-rem]').forEach(b => b.onclick = () => { d.cards.splice(d.cards.indexOf(b.dataset.rem), 1); store(); editDeck(i); });
  $('autoB').onclick = () => { const left = {}; COLLECTIBLE.forEach(id => { const l = Math.min(P.coll[id] || 0, MAXCOPY(id)) - cnt(id); if (l > 0) left[id] = l; }); const fs = [...new Set(d.cards.map(id => CARDS[id].f))];
    for (const id of autoDeck(left, fs)) if (d.cards.length < DECKSIZE) d.cards.push(id); d.cards.sort((a, c) => CARDS[a].cost - CARDS[c].cost); store(); editDeck(i); };
  $('clearB').onclick = () => { d.cards = []; store(); editDeck(i); };
  $('doneB').onclick = () => { if (d.cards.length === DECKSIZE && !(P.decks[P.sel] && P.decks[P.sel].cards.length === DECKSIZE)) P.sel = i; store(); SCREENS.decks(); };
}
// ---- quests and profile
SCREENS.quests = () => {
  freshDaily();
  main.innerHTML = '<section class="screen"><h2>' + IC.scroll + ' Daily Quests</h2><p class="muted">New quests and a free pack every day.</p>' + P.daily.quests.map(q => '<div class="quest"><span style="font-size:26px">' + (q.done ? IC.check : IC.scroll) + '</span><div class="grow"><b>' + q.text + '</b><div class="bar"><i style="width:' + Math.min(100, q.have / q.need * 100) + '%"></i></div></div><span class="pill">' + Math.min(q.have, q.need) + '/' + q.need + '</span><span class="pill">+' + q.reward + ' ' + IC.coin + '</span></div>').join('') +
    '<p>' + (P.daily.free ? IC.gift + ' Your free daily pack is waiting! <button class="btn sm y" data-go="packs">Open it</button>' : IC.gift + ' Free pack already opened today. Come back tomorrow!') + '</p><p><button class="btn" data-go="home">← Back</button></p></section>';
};
SCREENS.profile = () => {
  const heroes = ['kai', 'monkey', 'kbcat', 'tiger', 'frog', 'robot', 'alien', 'octopus', 'shark', 'toast', 'sun', 'moon', 'intern', 'chef', 'astronaut', 'sloth'].map(i => 'art:' + i);
  main.innerHTML = '<section class="screen"><h2>' + IC.person + ' Profile</h2><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(280px,1fr))"><div class="panel"><p><b>Name</b></p><input class="txt" id="pname" maxlength="14" value="' + esc(P.name) + '"><p><b>Hero</b></p><div class="row">' +
    heroes.map(h => '<button class="btn ' + (P.hero === h ? 'y' : '') + '" data-hero="' + h + '" style="font-size:30px;padding:4px 6px">' + heroArt(h) + '</button>').join('') + '</div></div>' +
    '<div class="panel"><p><b>Stats</b></p><p>vs computer: ' + P.stats.w + ' wins · ' + P.stats.l + ' losses</p><p>Online: ' + P.stats.ow + ' wins · ' + P.stats.ol + ' losses</p><p>Packs opened: ' + P.stats.packs + '</p><p>Story: ' + BOSSES.filter(b => P.story[b.id]).length + '/' + BOSSES.length + ' bosses beaten</p></div>' +
    '<div class="panel"><p><b>Save code</b></p><p class="muted">Your cards are saved in this browser automatically. To move them to another device, copy this code and paste it there.</p><textarea class="txt" id="scode" readonly></textarea><div class="row"><button class="btn sm y" id="copyB">Copy</button><button class="btn sm" id="loadB">Load a code…</button></div></div></div>' +
    '<p><button class="btn" data-go="home">← Back</button></p></section>';
  $('scode').value = 'KAICARDS:' + btoa(unescape(encodeURIComponent(JSON.stringify(P))));
  $('pname').oninput = e => { P.name = e.target.value.trim().slice(0, 14) || 'Player'; store(); };
  main.querySelectorAll('[data-hero]').forEach(b => b.onclick = () => { P.hero = b.dataset.hero; store(); SCREENS.profile(); });
  $('copyB').onclick = () => { $('scode').select(); try { navigator.clipboard.writeText($('scode').value); } catch (e) { document.execCommand('copy'); } $('copyB').textContent = 'Copied!'; };
  $('loadB').onclick = () => modal('<h3>Load a save code</h3><p class="muted">This replaces the cards in this browser.</p><textarea class="txt" id="lcode" placeholder="KAICARDS:..."></textarea><div class="row" style="justify-content:center;margin-top:10px"><button class="btn y" id="lgo">Load</button><button class="btn" id="lno">Cancel</button></div>') ||
    ($('lgo').onclick = () => { try { const t = $('lcode').value.trim().replace(/^KAICARDS:/, ''), o = JSON.parse(decodeURIComponent(escape(atob(t)))); if (o.v !== 1 || !o.coll) throw 0; P = o; store(); closeModal(); go('home'); } catch (e) { alert('That code did not work.'); } }, $('lno').onclick = closeModal);
};

// ================================================================ the battle screen
let B = null;
function battle(o) {
  ac(); const seed = o.seed || Math.floor(Math.random() * 4e9) + 1;
  const st = KC.newGame({ seed, first: o.first != null ? o.first : Math.random() < 0.5 ? 0 : 1, decks: o.decks, names: o.names, heroes: o.heroes, hp: o.hp });
  B = { st, me: o.localP || 0, o, sel: null, busy: false, over: false, aiT: null };
  screen = 'battle'; const el = $('battle'); el.hidden = false; el.className = o.theme ? 'theme-' + o.theme : '';
  st.ev = []; renderBattle(); banner(st.active === B.me ? 'YOUR TURN' : (st.players[1 - B.me].name + ' goes first'), st.active === B.me ? '#ffd24a' : '#fff');
  maybeAI();
}
const isMine = () => B && B.st.active === B.me && !B.over;
function heroArt(h) { h = String(h || ''); return h.indexOf('art:') === 0 && CARDS[h.slice(4)] ? '<span class="hart">' + KCArt.art(CARDS[h.slice(4)]) + '</span>' : esc(h); }
function heroHTML(p, side) {
  const pl = B.st.players[p];
  return '<div class="hero" data-hero="' + p + '">' + heroArt(pl.hero) + '<div class="hhp">' + Math.max(0, pl.hp) + '</div></div>';
}
function unitHTML(u, mine) {
  const c = KC.CARDS[u.id], ready = mine && isMine() && KC.canAttack(u), signedU = mine && sig(u.id);
  const kws = u.kw.filter(k => k !== 'shield' && k !== 'guard').map(k => IC[k]).join('');
  return '<div class="unit f-' + c.f + (u.kw.includes('guard') ? ' guard' : '') + (u.shield ? ' shield' : '') + (u.frozen || u.frozenNow ? ' frozen' : '') + (ready ? ' ready' : '') + (signedU ? ' signedU' : '') + '" data-unit="' + u.uid + '" style="background:' + ({ off: '#ffe6a0', jun: '#c4f2b8', kit: '#ffc8b4', deep: '#bfe2ff', cos: '#e0ccff', neu: '#eee' })[c.f] + '">' +
    '<div class="uart">' + KCArt.art(c, signedU) + '</div><div class="un">' + esc(c.name) + '</div><div class="kws">' + kws + '</div><div class="atk' + (u.atk > c.atk ? ' up' : '') + '">' + u.atk + '</div><div class="hp' + (u.hp < u.maxHp ? ' hurt' : u.hp > c.hp ? ' up' : '') + '">' + u.hp + '</div></div>';
}
function renderBattle() {
  const st = B.st, me = st.players[B.me], foe = st.players[1 - B.me], mine = isMine();
  const mana = pl => '<div class="mana">' + Array.from({ length: Math.max(pl.maxMana, 1) }, (_, i) => '<i class="' + (i < pl.mana ? 'full' : '') + '"></i>').join('') + '</div><span class="deckct">Mana ' + pl.mana + '/' + pl.maxMana + ' · Deck ' + pl.deck.length + '</span>';
  $('battle').innerHTML =
    '<div class="bside">' + heroHTML(1 - B.me) + '<div class="binfo"><div class="nm">' + esc(foe.name) + '</div>' + mana(foe) + '</div><div class="handbacks">' + foe.hand.map(() => '<i></i>').join('') + '</div></div>' +
    '<div class="board" id="foeBoard">' + foe.board.map(u => unitHTML(u, false)).join('') + '</div>' +
    '<div class="mid"><span class="turnlbl">' + (st.winner != null ? '' : mine ? 'Your turn' : esc(foe.name) + '\'s turn') + '</span><div class="line"></div>' +
    (B.o.mode === 'online' ? '<button class="btn sm" id="emoteB" aria-label="Say something">' + IC.chat + '</button>' : '') + '<button class="btn sm r" id="concedeB" aria-label="Give up">' + IC.flag + '</button><button class="btn y" id="endB" ' + (mine ? '' : 'disabled') + '>End turn</button></div>' +
    '<div class="board" id="myBoard">' + me.board.map(u => unitHTML(u, true)).join('') + '</div>' +
    '<div class="bside">' + heroHTML(B.me) + '<div class="binfo"><div class="nm">' + esc(me.name) + '</div>' + mana(me) + '</div></div>' +
    '<div class="hand" id="hand">' + me.hand.map(h => cardHTML(h.id, { signed: sig(h.id), cls: (mine && KC.canPlay(st, B.me, h.uid) ? 'playable' : '') + (B.sel && B.sel.hand === h.uid ? ' sel' : ''), attrs: ' data-hand="' + h.uid + '"' })).join('') + '</div>' +
    '<div class="blog" id="blog">' + st.log.slice(-14).map(l => '<div>' + esc(l) + '</div>').join('') + '</div>';
  const lg = $('blog'); lg.scrollTop = lg.scrollHeight;
  fitHand();
  if (B.sel) {
    if (B.sel.unit) { const u = $('battle').querySelector('[data-unit="' + B.sel.unit + '"]'); if (u) u.classList.add('sel'); }
    for (const t of B.sel.targets) { const el = t.hero != null ? $('battle').querySelector('[data-hero="' + t.hero + '"]') : $('battle').querySelector('[data-unit="' + t.uid + '"]'); if (el) el.classList.add(B.sel.friendly && (t.hero === B.me || me.board.some(u => u.uid === t.uid)) ? 'healtarget' : 'target'); }
  }
  $('endB').onclick = () => { if (!isMine() || B.busy) return; B.sel = null; doAct({ t: 'end', p: B.me }); };
  $('concedeB').onclick = () => { if (B.over) return; if (confirm('Give up this game?')) doAct({ t: 'concede', p: B.me }, true); };
  if ($('emoteB')) $('emoteB').onclick = () => { const s = ['Hi!', 'Wow!', 'Oops', 'Nice one', 'Good game'][Math.floor(Math.random() * 5)]; showEmote(B.me, s); NET.send({ t: 'emote', s }); };
}
// fan the hand so every card fits on screen, however many there are
function fitHand() {
  const h = $('hand'); if (!h) return; const cs = h.querySelectorAll('.card'), n = cs.length; if (!n) return;
  const hs = innerWidth <= 760 || innerHeight < 700 ? 0.72 : innerHeight < 860 ? 0.84 : 1; $('battle').style.setProperty('--hs', hs);
  const vis = 150 * hs, avail = h.clientWidth - 16;
  const step = Math.min(vis + 8, n > 1 ? (avail - vis) / (n - 1) : vis), m = (step - 150) / 2;
  cs.forEach(c => c.style.margin = '0 ' + m.toFixed(1) + 'px');
}
addEventListener('resize', () => { if (B && !$('battle').hidden) fitHand(); });
$('battle').addEventListener('click', e => {
  if (!B || B.busy || B.over) return;
  const st = B.st, h = e.target.closest('[data-hand]'), un = e.target.closest('[data-unit]'), he = e.target.closest('[data-hero]');
  // choosing a target
  if (B.sel) {
    const t = un ? { uid: +un.dataset.unit } : he ? { hero: +he.dataset.hero } : null;
    if (t && B.sel.targets.some(x => (x.uid != null && x.uid === t.uid) || (x.hero != null && x.hero === t.hero))) {
      const s = B.sel; B.sel = null;
      if (s.hand) doAct({ t: 'play', p: B.me, uid: s.hand, target: t }); else doAct({ t: 'attack', p: B.me, from: s.unit, to: t });
      return;
    }
    if (h && +h.dataset.hand === B.sel.hand) { B.sel = null; renderBattle(); return; }
    if (un && B.sel.unit === +un.dataset.unit) { B.sel = null; renderBattle(); return; }
    B.sel = null;
  }
  if (!isMine()) { renderBattle(); return; }
  if (h) {
    const uid = +h.dataset.hand, card = st.players[B.me].hand.find(x => x.uid === uid), c = KC.CARDS[card.id];
    if (!KC.canPlay(st, B.me, uid)) { renderBattle(); return; }
    const ts = c.tgt ? KC.targetsFor(st, B.me, c.tgt) : [];
    if (c.tgt && ts.length) { B.sel = { hand: uid, targets: ts, friendly: ['allyUnit'].includes(c.tgt) || c.fx.some(f => f.do === 'buff' || f.do === 'shield') }; renderBattle(); return; }
    doAct({ t: 'play', p: B.me, uid }); return;
  }
  if (un) { const uid = +un.dataset.unit, u = st.players[B.me].board.find(x => x.uid === uid);
    if (u && KC.canAttack(u)) { B.sel = { unit: uid, targets: KC.attackTargets(st, B.me) }; renderBattle(); return; } }
  renderBattle();
});
// hovering a card or unit shows it big
let peekEl = null;
$('battle').addEventListener('mouseover', e => { const el = e.target.closest('[data-unit],[data-hand]'); if (!el || !B) return hidePeek(); let id;
  if (el.dataset.unit) { const f = B.st.players.flatMap(p => p.board).find(u => u.uid === +el.dataset.unit); id = f && f.id; } else { const f = B.st.players[B.me].hand.find(x => x.uid === +el.dataset.hand); id = f && f.id; if (el.dataset.hand) return hidePeek(); }
  if (!id) return; hidePeek(); peekEl = document.createElement('div'); peekEl.className = 'peek'; peekEl.innerHTML = cardHTML(id, { signed: el.closest('#myBoard') ? sig(id) : false }); const r = el.getBoundingClientRect();
  peekEl.style.left = Math.min(innerWidth - 200, r.right + 12) + 'px'; peekEl.style.top = Math.max(8, Math.min(innerHeight - 280, r.top - 40)) + 'px'; document.body.appendChild(peekEl); });
$('battle').addEventListener('mouseleave', () => hidePeek());
function hidePeek() { if (peekEl) { peekEl.remove(); peekEl = null; } }
function rects() { const m = {}; $('battle').querySelectorAll('[data-unit]').forEach(el => m['u' + el.dataset.unit] = el.getBoundingClientRect()); $('battle').querySelectorAll('[data-hero]').forEach(el => m['h' + el.dataset.hero] = el.getBoundingClientRect()); return m; }
function floatAt(r, txt, col) { if (!r) return; const f = document.createElement('div'); f.className = 'float'; f.textContent = txt; f.style.color = col; f.style.left = (r.left + r.width / 2) + 'px'; f.style.top = (r.top + r.height * 0.3) + 'px'; document.body.appendChild(f); setTimeout(() => f.remove(), 1000); }
function animate(ev, old) {
  let dmgS = false, dieS = false, healS = false;
  for (const e of ev) {
    const key = e.to ? (e.to.hero != null ? 'h' + e.to.hero : 'u' + e.to.uid) : e.uid != null ? 'u' + e.uid : null;
    const now = key && $('battle').querySelector(key[0] === 'h' ? '[data-hero="' + key.slice(1) + '"]' : '[data-unit="' + key.slice(1) + '"]'), r = now ? now.getBoundingClientRect() : old[key];
    if (e.k === 'dmg') { floatAt(r, e.n >= 99 ? 'KO' : '-' + e.n, '#ff5a4a'); if (now) { now.classList.remove('hit'); void now.offsetWidth; now.classList.add('hit'); } dmgS = true; }
    else if (e.k === 'heal') { floatAt(r, '+' + e.n, '#5aff8a'); healS = true; }
    else if (e.k === 'shield') floatAt(r, 'BLOCK', '#9ff');
    else if (e.k === 'die') { floatAt(old['u' + e.uid], 'POOF', '#fff'); dieS = true; }
    else if (e.k === 'freeze') floatAt(r, 'FROZEN', '#9ff');
    else if (e.k === 'buff') floatAt(r, 'UP', '#5aff8a');
    else if (e.k === 'attack') { const a = $('battle').querySelector('[data-unit="' + e.from + '"]'); if (a) a.classList.add(e.p === B.me ? 'lunge-up' : 'lunge-down'); }
    else if (e.k === 'play') SND.play();
    else if (e.k === 'boom') banner('BLACK HOLE', '#fff');
  }
  if (dmgS) SND.hit(); if (dieS) setTimeout(SND.die, 120); if (healS) SND.heal();
}
function banner(txt, col) { const b = document.createElement('div'); b.className = 'banner'; b.innerHTML = '<div style="color:' + col + '">' + txt + '</div>'; document.body.appendChild(b); setTimeout(() => b.remove(), 1200); }
function doAct(a, local) {
  const st = B.st, old = rects(), wasActive = st.active;
  st.ev = []; if (!KC.act(st, a)) { renderBattle(); return false; }
  if (B.o.mode === 'online' && a.p === B.me) NET.send({ t: 'act', a });
  const ev = st.ev.splice(0); hidePeek(); renderBattle(); animate(ev, old);
  if (st.winner != null) { endBattle(); return true; }
  if (st.active !== wasActive && st.active === B.me) { banner('YOUR TURN', '#ffd24a'); SND.turn(); }
  maybeAI(); return true;
}
function maybeAI() {
  if (!B || B.over || (B.o.mode !== 'ai' && B.o.mode !== 'story')) return;
  const ai = 1 - B.me; if (B.st.active !== ai) return;
  clearTimeout(B.aiT); B.busy = true;
  B.aiT = setTimeout(function step() {
    if (!B || B.over) return;
    const m = KC.bestMove(B.st, ai, B.o.level);
    if (m) { doAct(m); if (!B.over && B.st.active === ai) B.aiT = setTimeout(step, 650); }
    else { B.busy = false; doAct({ t: 'end', p: ai }); }
    if (B && B.st.active !== ai) B.busy = false;
  }, 900);
}
function endBattle() {
  B.over = true; B.busy = false; clearTimeout(B.aiT); const st = B.st, won = st.winner === B.me, o = B.o;
  let gold = won ? o.reward : (o.mode === 'online' ? 10 : 5), extra = '';
  if (o.mode === 'online') { won ? P.stats.ow++ : P.stats.ol++; if (won) gold = 40; } else { won ? P.stats.w++ : P.stats.l++; }
  if (o.mode === 'story' && won && !P.story[o.boss.id]) { P.story[o.boss.id] = 1; gold += 100; const id = o.boss.card; if ((P.coll[id] || 0) < MAXCOPY(id)) P.coll[id] = (P.coll[id] || 0) + 1; P.sig[id] = Math.min(P.coll[id], (P.sig[id] || 0) + 1); P.seen[id] = 1; extra = '<div style="display:flex;justify-content:center;margin:10px 0">' + cardHTML(id, { signed: true }) + '</div><p>You won a <b>' + IC.pen + ' signed ' + KC.CARDS[id].name + '</b>!</p>'; }
  // quests
  const s = st.stats[B.me]; let qmsg = '';
  for (const q of P.daily.quests) { if (q.done) continue; const add = q.k === 'win' ? (won ? 1 : 0) : (s[q.k] || 0); q.have = Math.min(q.need, q.have + add); if (q.have >= q.need) { q.done = true; gold += q.reward; qmsg += '<p>' + IC.scroll + ' Quest done: ' + q.text + ' (+' + q.reward + ' gold)</p>'; } }
  P.gold += gold; store();
  won ? SND.win() : SND.lose();
  setTimeout(() => {
    modal('<h3>' + (won ? IC.trophy + ' Victory!' : st.winner === 'draw' ? 'A draw' : 'Defeat') + '</h3>' + extra + '<p>+' + gold + ' ' + IC.coin + ' gold</p>' + qmsg +
      '<div class="row" style="justify-content:center;margin-top:12px">' + (o.mode === 'online' ? (NET.host ? '<button class="btn y" id="againB">Rematch</button>' : '<span class="muted">The host can start a rematch.</span>') : '<button class="btn y" id="againB">Play again</button>') + '<button class="btn" id="menuB">Menu</button></div>');
    if ($('againB')) $('againB').onclick = () => { closeModal(); if (o.mode === 'online') NET.rematch(); else battle(Object.assign({}, o, { seed: 0, first: null })); };
    $('menuB').onclick = () => { closeModal(); if (o.mode === 'online') NET.close(); B = null; go(o.mode === 'story' ? 'story' : 'home'); };
  }, 900);
}
function showEmote(p, s) { const el = $('battle').querySelector('[data-hero="' + p + '"]'); if (!el) return; const r = el.getBoundingClientRect(), b = document.createElement('div'); b.className = 'float'; b.style.cssText = 'left:' + (r.left + r.width / 2 + 90) + 'px;top:' + r.top + 'px;color:#fff;font-size:22px;animation-duration:2.2s'; b.textContent = s; document.body.appendChild(b); setTimeout(() => b.remove(), 2200); }

// ================================================================ online play (peer to peer, like Bananazz)
const NET = { peer: null, conn: null, host: false, code: '', PREFIX: 'kaicards-v1-',
  send(o) { try { if (this.conn && this.conn.open) this.conn.send(o); } catch (e) {} },
  close() { const c = this.conn, pr = this.peer; this.conn = null; this.peer = null; try { c && c.close(); } catch (e) {} try { pr && pr.destroy(); } catch (e) {} },
  rematch() { if (!this.host || !this.guest) return; this.start(this.guest); } };
function loadPeer(cb) { if (window.Peer) return cb(); const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/peerjs/1.5.4/peerjs.min.js'; s.onload = cb; s.onerror = () => netMsg('Could not load online play. Check your internet.'); document.head.appendChild(s); }
function netMsg(t) { const m = $('netMsg'); if (m) m.innerHTML = t; }
SCREENS.online = () => {
  const d = myDeck();
  main.innerHTML = '<section class="screen"><h2>' + IC.globe + ' Play online</h2><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(280px,1fr))">' +
    '<div class="panel"><h3 style="font:400 24px var(--title);margin:0 0 8px">Make a room</h3><p class="muted">Get a code and send it to a friend.</p><button class="btn y big" id="hostB" ' + (d ? '' : 'disabled') + '>Create room</button></div>' +
    '<div class="panel"><h3 style="font:400 24px var(--title);margin:0 0 8px">Join a room</h3><p class="muted">Type your friend\'s code.</p><div class="row"><input class="txt" id="codeIn" maxlength="5" placeholder="CODE" style="max-width:150px;text-transform:uppercase"><button class="btn g" id="joinB" ' + (d ? '' : 'disabled') + '>Join</button></div></div></div>' +
    '<div class="panel" style="margin-top:14px"><p id="netMsg">' + (d ? 'You will play with your ' + IC.star + ' deck: <b>' + esc(P.decks[P.sel].name) + '</b>. Win: +40 ' + IC.coin + ' · lose: +10 ' + IC.coin + '.' : 'Your ' + IC.star + ' deck needs 20 cards first. <button class="btn sm" data-go="decks">Decks</button>') + '</p></div>' +
    '<p><button class="btn" data-go="home">← Back</button></p></section>';
  $('hostB').onclick = () => hostRoom(); $('joinB').onclick = () => joinRoom($('codeIn').value.trim().toUpperCase());
};
function hostRoom(n) {
  NET.close(); NET.host = true; NET.code = Array.from({ length: 5 }, () => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 31)]).join('');
  netMsg('Opening a room…');
  loadPeer(() => {
    const peer = NET.peer = new Peer(NET.PREFIX + NET.code, { debug: 0 });
    peer.on('open', () => netMsg('Room code: <span style="font:400 40px var(--title);color:var(--gold);letter-spacing:.1em">' + NET.code + '</span><br>Send it to your friend. Waiting for them to join…'));
    peer.on('error', e => { if (e.type === 'unavailable-id' && (n || 0) < 3) hostRoom((n || 0) + 1); else netMsg('Online trouble: ' + esc(e.type || e.message)); });
    peer.on('connection', c => {
      if (NET.conn && NET.conn.open) { c.on('open', () => { c.send({ t: 'full' }); setTimeout(() => c.close(), 300); }); return; }
      NET.conn = c; c.on('data', d => onNet(d)); c.on('close', () => { if (NET.conn === c) netLost(); });
    });
  });
}
function joinRoom(code) {
  if (!/^[A-Z0-9]{5}$/.test(code)) return netMsg('Codes are 5 letters and numbers.');
  NET.close(); NET.host = false; NET.code = code; netMsg('Joining ' + esc(code) + '…');
  loadPeer(() => {
    const peer = NET.peer = new Peer({ debug: 0 });
    peer.on('open', () => { const c = NET.conn = peer.connect(NET.PREFIX + code, { reliable: true });
      c.on('open', () => { c.send({ t: 'hi', name: P.name, hero: P.hero, deck: myDeck() }); netMsg('Connected! Waiting for the game to start…'); });
      c.on('data', d => onNet(d)); c.on('close', () => { if (NET.conn === c) netLost(); }); });
    peer.on('error', e => netMsg(e.type === 'peer-unavailable' ? 'Room not found. Check the code.' : 'Online trouble: ' + esc(e.type || e.message)));
  });
}
NET.start = function (g) {
  NET.guest = g; const seed = Math.floor(Math.random() * 4e9) + 1, first = Math.random() < 0.5 ? 0 : 1, deck = myDeck();
  const o = { t: 'start', seed, first, decks: [deck, g.deck], names: [P.name, g.name], heroes: [P.hero, g.hero] };
  NET.send(o); closeModal(); battle({ mode: 'online', localP: 0, seed, first, decks: o.decks, names: o.names, heroes: o.heroes, theme: 'cos', reward: 40 });
};
function validDeck(d) { return Array.isArray(d) && d.length === DECKSIZE && d.every(id => KC.CARDS[id] && KC.CARDS[id].r !== 'T'); }
function onNet(d) {
  if (!d || typeof d !== 'object') return;
  if (d.t === 'full') { netMsg('That room is already playing.'); return; }
  if (d.t === 'hi' && NET.host) { if (!validDeck(d.deck)) return; NET.start({ name: String(d.name || 'Friend').slice(0, 14), hero: /^art:[a-z]{1,20}$/.test(String(d.hero)) && CARDS[String(d.hero).slice(4)] ? String(d.hero) : 'art:kai', deck: d.deck }); return; }
  if (d.t === 'start' && !NET.host) { if (!validDeck(d.decks[0])) return; closeModal(); battle({ mode: 'online', localP: 1, seed: d.seed, first: d.first, decks: d.decks, names: d.names, heroes: d.heroes, theme: 'cos', reward: 40 }); return; }
  if (d.t === 'act' && B && B.o.mode === 'online' && d.a && d.a.p === 1 - B.me) { doAct(d.a); return; }
  if (d.t === 'emote' && B) showEmote(1 - B.me, String(d.s).slice(0, 20));
}
function netLost() {
  if (B && B.o.mode === 'online' && !B.over) { B.st.winner = B.me; endBattle(); setTimeout(() => banner('Opponent left', '#fff'), 200); }
  else netMsg('Disconnected.');
}

window.KCApp = { go, battle, P: () => P, cardHTML, openPack, doAct, B: () => B, NET, myDeck, BOSSES, factionDeck };
go('home');
})();
