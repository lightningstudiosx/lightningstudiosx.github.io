// Kai Cards: hand-drawn characters. Every card has its own vector drawing in the kai.fun style:
// thick outlines, soft shading, and googly eyes on everything.
(function () {
'use strict';
const INK = '#1a1430';
let ID = 'x', N = 0;
const f = n => (Math.round(n * 10) / 10);
const E = (cx, cy, rx, ry) => 'M' + f(cx - rx) + ' ' + f(cy) + ' a' + f(rx) + ' ' + f(ry) + ' 0 1 0 ' + f(2 * rx) + ' 0 a' + f(rx) + ' ' + f(ry) + ' 0 1 0 ' + f(-2 * rx) + ' 0Z';
const RR = (x, y, w, h, r) => 'M' + (x + r) + ' ' + y + 'H' + (x + w - r) + 'Q' + (x + w) + ' ' + y + ' ' + (x + w) + ' ' + (y + r) + 'V' + (y + h - r) + 'Q' + (x + w) + ' ' + (y + h) + ' ' + (x + w - r) + ' ' + (y + h) + 'H' + (x + r) + 'Q' + x + ' ' + (y + h) + ' ' + x + ' ' + (y + h - r) + 'V' + (y + r) + 'Q' + x + ' ' + y + ' ' + (x + r) + ' ' + y + 'Z';
// a filled shape with a shadow on the lower right, an optional shine, and an outline
function S(d, fill, o) {
  o = o || {}; const id = 'c' + ID + (N++);
  let s = '<clipPath id="' + id + '"><path d="' + d + '"/></clipPath><path d="' + d + '" fill="' + fill + '"/>';
  if (!o.flat) s += '<g clip-path="url(#' + id + ')"><rect x="-20" y="-20" width="200" height="160" fill="#000" opacity="' + (o.dark || 0.2) + '"/><path d="' + d + '" fill="' + fill + '" transform="translate(' + (o.sx != null ? o.sx : -4) + ',' + (o.sy != null ? o.sy : -5) + ')"/></g>';
  if (o.hl) s += '<ellipse cx="' + o.hl[0] + '" cy="' + o.hl[1] + '" rx="' + o.hl[2] + '" ry="' + o.hl[3] + '" fill="#fff" opacity=".45" transform="rotate(' + (o.hl[4] || -20) + ' ' + o.hl[0] + ' ' + o.hl[1] + ')"/>';
  if (!o.noline) s += '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="' + (o.w || 2.4) + '" stroke-linejoin="round"/>';
  return s;
}
const L = (d, c, w) => '<path d="' + d + '" fill="none" stroke="' + (c || INK) + '" stroke-width="' + (w || 2.4) + '" stroke-linecap="round" stroke-linejoin="round"/>';
const C = (x, y, r, fill, line) => '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(r) + '" fill="' + fill + '"' + (line ? ' stroke="' + INK + '" stroke-width="' + line + '"' : '') + '/>';
// googly eyes and a mouth
function face(x, y, s, mood, look) {
  s = s || 1; mood = mood || 'happy'; const lx = look || 1, dx = 7.5 * s;
  let o = '';
  for (const k of [-1, 1]) {
    const ex = x + k * dx;
    if (mood === 'sleepy') o += L('M' + f(ex - 4.5 * s) + ' ' + f(y) + ' Q' + f(ex) + ' ' + f(y + 3.5 * s) + ' ' + f(ex + 4.5 * s) + ' ' + f(y), INK, 2.2 * s);
    else { o += C(ex, y, 6 * s, '#fff', 2 * s) + C(ex + lx * 1.6 * s, y + 0.6 * s, (mood === 'shock' ? 2 : 3) * s, INK) + C(ex + lx * 1.6 * s - 1 * s, y - 0.8 * s, 0.9 * s, '#fff'); }
    if (mood === 'angry') o += L('M' + f(ex - 6 * s) + ' ' + f(y - 7 * s - (k > 0 ? 0 : 3) * s) + ' L' + f(ex + 6 * s) + ' ' + f(y - 7 * s - (k > 0 ? 3 : 0) * s), INK, 2.6 * s);
  }
  const my = y + 10 * s;
  if (mood === 'happy' || mood === 'sleepy') o += L('M' + f(x - 6 * s) + ' ' + f(my) + ' Q' + f(x) + ' ' + f(my + 6 * s) + ' ' + f(x + 6 * s) + ' ' + f(my), INK, 2.2 * s);
  else if (mood === 'grin') o += '<path d="M' + f(x - 8 * s) + ' ' + f(my - 1 * s) + ' Q' + f(x) + ' ' + f(my + 11 * s) + ' ' + f(x + 8 * s) + ' ' + f(my - 1 * s) + 'Z" fill="' + INK + '"/><path d="M' + f(x - 6 * s) + ' ' + f(my) + 'H' + f(x + 6 * s) + 'V' + f(my + 2.5 * s) + 'H' + f(x - 6 * s) + 'Z" fill="#fff"/>';
  else if (mood === 'shock') o += '<ellipse cx="' + x + '" cy="' + f(my + 2 * s) + '" rx="' + f(3.5 * s) + '" ry="' + f(4.5 * s) + '" fill="' + INK + '"/>';
  else if (mood === 'angry') o += L('M' + f(x - 6 * s) + ' ' + f(my + 3 * s) + ' Q' + f(x) + ' ' + f(my - 2 * s) + ' ' + f(x + 6 * s) + ' ' + f(my + 3 * s), INK, 2.2 * s);
  else if (mood === 'fang') o += L('M' + f(x - 7 * s) + ' ' + f(my) + ' Q' + f(x) + ' ' + f(my + 5 * s) + ' ' + f(x + 7 * s) + ' ' + f(my), INK, 2.2 * s) + '<path d="M' + f(x - 4 * s) + ' ' + f(my + 1.5 * s) + 'l' + f(1.6 * s) + ' ' + f(4 * s) + 'l' + f(1.6 * s) + ' ' + f(-3.4 * s) + 'Z M' + f(x + 1 * s) + ' ' + f(my + 1.8 * s) + 'l' + f(1.6 * s) + ' ' + f(4 * s) + 'l' + f(1.6 * s) + ' ' + f(-4 * s) + 'Z" fill="#fff" stroke="' + INK + '" stroke-width="1"/>';
  else if (mood === 'flat') o += L('M' + f(x - 5 * s) + ' ' + f(my + 1 * s) + ' H' + f(x + 5 * s), INK, 2.2 * s);
  if (mood === 'happy' || mood === 'grin') o += C(x - 13 * s, y + 6 * s, 3 * s, '#ff8fa3') .replace('/>', ' opacity=".6"/>') + C(x + 13 * s, y + 6 * s, 3 * s, '#ff8fa3').replace('/>', ' opacity=".6"/>');
  return o;
}
const crown = (x, y, s) => S('M' + f(x - 12 * s) + ' ' + f(y) + ' L' + f(x - 14 * s) + ' ' + f(y - 13 * s) + ' L' + f(x - 6 * s) + ' ' + f(y - 6 * s) + ' L' + x + ' ' + f(y - 16 * s) + ' L' + f(x + 6 * s) + ' ' + f(y - 6 * s) + ' L' + f(x + 14 * s) + ' ' + f(y - 13 * s) + ' L' + f(x + 12 * s) + ' ' + f(y) + 'Z', '#ffd24a', { hl: [x - 5 * s, y - 8 * s, 3 * s, 1.5 * s] }) + C(x, y - 5 * s, 2 * s, '#e8413a');
const sparkle = (x, y, r, c) => '<path d="M' + x + ' ' + (y - r) + ' Q' + x + ' ' + y + ' ' + (x + r) + ' ' + y + ' Q' + x + ' ' + y + ' ' + x + ' ' + (y + r) + ' Q' + x + ' ' + y + ' ' + (x - r) + ' ' + y + ' Q' + x + ' ' + y + ' ' + x + ' ' + (y - r) + 'Z" fill="' + (c || '#fff') + '"/>';
const zzz = (x, y) => [[0, 0, 9], [9, -9, 7], [16, -16, 5]].map(z => '<text x="' + (x + z[0]) + '" y="' + (y + z[1]) + '" font-family="Lilita One, Arial Black" font-size="' + (z[2] * 1.6) + '" fill="#fff" stroke="' + INK + '" stroke-width="1.2" paint-order="stroke">Z</text>').join('');
const steam = (x, y) => L('M' + x + ' ' + y + ' q-5 -7 0 -13 q5 -6 0 -12', '#fff', 2.6);
const flame = (x, y, s) => S('M' + x + ' ' + y + ' C' + f(x - 14 * s) + ' ' + f(y - 6 * s) + ' ' + f(x - 10 * s) + ' ' + f(y - 22 * s) + ' ' + f(x - 2 * s) + ' ' + f(y - 32 * s) + ' C' + f(x - 2 * s) + ' ' + f(y - 22 * s) + ' ' + f(x + 6 * s) + ' ' + f(y - 22 * s) + ' ' + f(x + 6 * s) + ' ' + f(y - 28 * s) + ' C' + f(x + 16 * s) + ' ' + f(y - 16 * s) + ' ' + f(x + 14 * s) + ' ' + f(y - 4 * s) + ' ' + x + ' ' + y + 'Z', '#ff8a2a', { flat: true }) + '<path d="M' + x + ' ' + f(y - 3 * s) + ' C' + f(x - 7 * s) + ' ' + f(y - 6 * s) + ' ' + f(x - 5 * s) + ' ' + f(y - 14 * s) + ' ' + x + ' ' + f(y - 18 * s) + ' C' + f(x + 5 * s) + ' ' + f(y - 13 * s) + ' ' + f(x + 7 * s) + ' ' + f(y - 6 * s) + ' ' + x + ' ' + f(y - 3 * s) + 'Z" fill="#ffe14a"/>';

// ---------------------------------------------------------------- body makers
function critter(o) {   // a chubby standing animal
  const s = o.s || 1, cx = 70, by = 74 + (1 - s) * 14, hy = 48 + (1 - s) * 22, c = o.c, b = o.b || c; let out = '';
  out += S(E(cx - 14 * s, 95, 9 * s, 5 * s), c) + S(E(cx + 14 * s, 95, 9 * s, 5 * s), c);
  if (o.tail) out += L(o.tail, INK, 6.5) + L(o.tail, c, 3.8);
  if (o.wings) out += S('M' + (cx - 20) + ' 66 C' + (cx - 46) + ' 44 ' + (cx - 60) + ' 60 ' + (cx - 58) + ' 76 C' + (cx - 48) + ' 70 ' + (cx - 40) + ' 78 ' + (cx - 32) + ' 74 C' + (cx - 28) + ' 82 ' + (cx - 22) + ' 80 ' + (cx - 18) + ' 76Z', o.wings) + S('M' + (cx + 20) + ' 66 C' + (cx + 46) + ' 44 ' + (cx + 60) + ' 60 ' + (cx + 58) + ' 76 C' + (cx + 48) + ' 70 ' + (cx + 40) + ' 78 ' + (cx + 32) + ' 74 C' + (cx + 28) + ' 82 ' + (cx + 22) + ' 80 ' + (cx + 18) + ' 76Z', o.wings);
  out += S(E(cx, by, 25 * s, 21 * s), c, { hl: [cx - 10 * s, by - 10 * s, 7 * s, 4 * s] });
  if (o.belly) out += S(E(cx, by + 4 * s, 15 * s, 13 * s), b, { flat: true, w: 1.6 });
  if (o.pat === 'stripes') for (const k of [-1, 1]) out += L('M' + f(cx + k * 22 * s) + ' ' + f(by - 8 * s) + ' q' + f(-k * 6 * s) + ' 6 0 12', INK, 2.6) + L('M' + f(cx + k * 24 * s) + ' ' + f(by + 4 * s) + ' q' + f(-k * 6 * s) + ' 5 -1 10', INK, 2.6);
  if (o.pat === 'spots') for (const p of [[-15, -6], [14, -2], [-8, 8], [17, 9], [2, -12]]) out += C(cx + p[0] * s, by + p[1] * s, 2.6 * s, '#5a3a1a');
  out += S(E(cx - 24 * s, by - 2 * s, 6 * s, 9 * s), c) + S(E(cx + 24 * s, by - 2 * s, 6 * s, 9 * s), c);
  // ears
  const ear = o.ears;
  if (ear === 'round') out += S(E(cx - 20 * s, hy - 10 * s, 8 * s, 8 * s), c) + S(E(cx + 20 * s, hy - 10 * s, 8 * s, 8 * s), c) + C(cx - 20 * s, hy - 10 * s, 4 * s, b) + C(cx + 20 * s, hy - 10 * s, 4 * s, b);
  if (ear === 'pointy') out += S('M' + f(cx - 20 * s) + ' ' + f(hy - 4 * s) + ' L' + f(cx - 18 * s) + ' ' + f(hy - 26 * s) + ' L' + f(cx - 6 * s) + ' ' + f(hy - 14 * s) + 'Z', c) + S('M' + f(cx + 20 * s) + ' ' + f(hy - 4 * s) + ' L' + f(cx + 18 * s) + ' ' + f(hy - 26 * s) + ' L' + f(cx + 6 * s) + ' ' + f(hy - 14 * s) + 'Z', c);
  if (ear === 'flap') out += S(E(cx - 24 * s, hy + 2 * s, 13 * s, 17 * s), c) + S(E(cx + 24 * s, hy + 2 * s, 13 * s, 17 * s), c) + S(E(cx - 24 * s, hy + 2 * s, 8 * s, 11 * s), b, { flat: true, w: 1.4 }) + S(E(cx + 24 * s, hy + 2 * s, 8 * s, 11 * s), b, { flat: true, w: 1.4 });
  if (ear === 'frog') out += S(E(cx - 11 * s, hy - 14 * s, 9 * s, 8 * s), c) + S(E(cx + 11 * s, hy - 14 * s, 9 * s, 8 * s), c);
  if (ear === 'antenna') out += L('M' + f(cx - 8 * s) + ' ' + f(hy - 16 * s) + ' q-4 -10 -10 -12') + L('M' + f(cx + 8 * s) + ' ' + f(hy - 16 * s) + ' q4 -10 10 -12') + C(cx - 18 * s, hy - 28 * s, 3.5 * s, o.tip || '#ffd24a', 1.8) + C(cx + 18 * s, hy - 28 * s, 3.5 * s, o.tip || '#ffd24a', 1.8);
  out += S(E(cx, hy, 22 * s, 20 * s), c, { hl: [cx - 9 * s, hy - 10 * s, 6 * s, 3.5 * s] });
  if (o.patch) out += S(E(cx, hy + 5 * s, 15 * s, 12 * s), b, { flat: true, w: 1.6 });
  if (o.pat === 'stripes') out += L('M' + f(cx) + ' ' + f(hy - 20 * s) + ' v7', INK, 2.6) + L('M' + f(cx - 8 * s) + ' ' + f(hy - 18 * s) + ' l2 6', INK, 2.4) + L('M' + f(cx + 8 * s) + ' ' + f(hy - 18 * s) + ' l-2 6', INK, 2.4);
  if (o.mask) out += S(E(cx - 8 * s, hy - 1 * s, 7 * s, 5.5 * s), o.mask, { flat: true, noline: true }) + S(E(cx + 8 * s, hy - 1 * s, 7 * s, 5.5 * s), o.mask, { flat: true, noline: true });
  out += face(cx, hy - (ear === 'frog' ? 14 * s : 1 * s), s * (ear === 'frog' ? 1.1 : 1), o.mood, o.look);
  if (o.snout === 'cat') out += '<path d="M' + f(cx - 2 * s) + ' ' + f(hy + 5 * s) + 'h' + f(4 * s) + 'l' + f(-2 * s) + ' ' + f(2.5 * s) + 'Z" fill="#ff8fa3"/>' + L('M' + f(cx - 10 * s) + ' ' + f(hy + 6 * s) + ' h-12 M' + f(cx - 10 * s) + ' ' + f(hy + 9 * s) + ' l-11 3 M' + f(cx + 10 * s) + ' ' + f(hy + 6 * s) + ' h12 M' + f(cx + 10 * s) + ' ' + f(hy + 9 * s) + ' l11 3', INK, 1.2);
  if (o.snout === 'trunk') out += L('M' + cx + ' ' + f(hy + 6 * s) + ' C' + f(cx - 2) + ' ' + f(hy + 26 * s) + ' ' + f(cx + 18) + ' ' + f(hy + 34 * s) + ' ' + f(cx + 20) + ' ' + f(hy + 22 * s), INK, 11) + L('M' + cx + ' ' + f(hy + 6 * s) + ' C' + f(cx - 2) + ' ' + f(hy + 26 * s) + ' ' + f(cx + 18) + ' ' + f(hy + 34 * s) + ' ' + f(cx + 20) + ' ' + f(hy + 22 * s), c, 7);
  if (o.snout === 'horn') out += S('M' + f(cx - 6) + ' ' + f(hy + 9) + ' L' + cx + ' ' + f(hy - 6) + ' L' + f(cx + 7) + ' ' + f(hy + 9) + 'Z', '#efe6cf');
  if (o.snout === 'beak') out += S('M' + f(cx - 6 * s) + ' ' + f(hy + 5 * s) + ' L' + cx + ' ' + f(hy + 13 * s) + ' L' + f(cx + 6 * s) + ' ' + f(hy + 5 * s) + 'Z', '#ff9a2a');
  if (o.hands) out += S(E(cx - 8 * s, hy - 1 * s, 8 * s, 6.5 * s), b) + S(E(cx + 8 * s, hy - 1 * s, 8 * s, 6.5 * s), b);
  if (o.crown) out += crown(cx, hy - 18 * s, 0.9 * s);
  return out + (o.extra || '');
}
function fish(o) {   // a side-on fish facing right
  const s = o.s || 1, c = o.c, b = o.b || c; let out = '';
  out += S('M' + f(70 - 30 * s) + ' 60 L' + f(70 - 50 * s) + ' ' + f(60 - 16 * s) + ' L' + f(70 - 44 * s) + ' 60 L' + f(70 - 50 * s) + ' ' + f(60 + 16 * s) + 'Z', c);
  if (o.fin !== false) out += S('M' + f(70 - 8 * s) + ' ' + f(60 - 16 * s) + ' Q' + f(70) + ' ' + f(60 - (o.fin === 'big' ? 40 : 30) * s) + ' ' + f(70 + 14 * s) + ' ' + f(60 - 16 * s) + 'Z', c);
  if (o.spikes) for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2, x = 70 + Math.cos(a) * 30 * s, y = 60 + Math.sin(a) * 26 * s; out += S('M' + f(x - Math.sin(a) * 3) + ' ' + f(y + Math.cos(a) * 3) + ' L' + f(70 + Math.cos(a) * 38 * s) + ' ' + f(60 + Math.sin(a) * 33 * s) + ' L' + f(x + Math.sin(a) * 3) + ' ' + f(y - Math.cos(a) * 3) + 'Z', '#fff4c8', { flat: true, w: 1.6 }); }
  out += S(o.round ? E(70, 60, 30 * s, 26 * s) : E(70, 60, 34 * s, 20 * s), c, { hl: [70 - 8 * s, 60 - 12 * s, 10 * s, 4 * s] });
  if (!o.round) out += S('M' + f(70 - 26 * s) + ' ' + f(60 + 6 * s) + ' Q' + f(70) + ' ' + f(60 + 26 * s) + ' ' + f(70 + 30 * s) + ' ' + f(60 + 6 * s) + ' Q' + f(70) + ' ' + f(60 + 12 * s) + ' ' + f(70 - 26 * s) + ' ' + f(60 + 6 * s) + 'Z', b, { flat: true, w: 1.4 });
  if (o.stripe) out += L('M' + f(70 - 26 * s) + ' 56 l10 -6 l8 8 l10 -8 l8 8 l10 -6', o.stripe, 3);
  out += S('M' + f(70 - 2 * s) + ' ' + f(60 + 4 * s) + ' q8 10 16 2 q-6 -2 -16 -2Z', c);
  const ex = o.round ? 82 : 70 + 16 * s, ey = o.round ? 54 : 54;
  out += C(ex, ey, 6.5 * s, '#fff', 2) + C(ex + 2, ey + 0.5, 3 * s, INK) + C(ex + 1, ey - 1, 1, '#fff');
  if (o.mood === 'angry') out += L('M' + f(ex - 7) + ' ' + f(ey - 10) + ' L' + f(ex + 6) + ' ' + f(ey - 6), INK, 2.6);
  const mx = o.round ? 96 : 70 + 30 * s, my = o.round ? 64 : 64;
  if (o.teeth) out += '<path d="M' + f(mx - 16) + ' ' + f(my - 2) + ' Q' + f(mx - 8) + ' ' + f(my + 8) + ' ' + mx + ' ' + f(my - 3) + 'Z" fill="' + INK + '"/><path d="M' + f(mx - 14) + ' ' + f(my - 1) + ' l2 4 l2 -4 l2 4 l2 -4 l2 4 l2 -4Z" fill="#fff"/>';
  else out += L('M' + f(mx - 10) + ' ' + f(my) + ' q5 4 10 -1');
  if (o.beak) out += S(E(mx + 4, my - 2, 8, 4), c);
  return out + (o.extra || '');
}
function squid(o) {   // an octopus / jellyfish
  const s = o.s || 1, c = o.c; let out = '';
  for (let k = 0; k < (o.n || 6); k++) { const x = 70 + (k - ((o.n || 6) - 1) / 2) * 10 * s, w = k % 2 ? 8 : -8;
    const d = 'M' + f(x) + ' ' + f(62) + ' C' + f(x + w) + ' 76 ' + f(x - w) + ' 84 ' + f(x + w * 0.6) + ' ' + f(98);
    out += o.thin ? L(d, INK, 4) + L(d, c, 2) : L(d, INK, 10 * s) + L(d, c, 6.6 * s) + (o.suckers ? C(x + w * 0.2, 80, 1.5, '#ffd0e0') : ''); }
  out += S(o.thin ? 'M' + f(70 - 30 * s) + ' 64 Q' + f(70 - 30 * s) + ' ' + f(26) + ' 70 ' + f(26) + ' Q' + f(70 + 30 * s) + ' 26 ' + f(70 + 30 * s) + ' 64 Q70 58 ' + f(70 - 30 * s) + ' 64Z' : E(70, 48, 27 * s, 25 * s), c, { hl: [60, 38, 8 * s, 5 * s] });
  out += face(70, o.thin ? 50 : 50, s, o.mood);
  return out + (o.extra || '');
}
function person(o) {
  let out = '';
  out += S('M36 104 Q38 72 56 68 H84 Q102 72 104 104Z', o.shirt, { hl: [50, 80, 6, 3] });
  if (o.tie) out += S('M66 68 H74 L76 74 L72 92 L68 92 L64 74Z', o.tie, { flat: true, w: 1.6 });
  if (o.collar) out += S('M58 68 L66 68 L70 78 Z', '#fff', { flat: true, w: 1.4 }) + S('M82 68 L74 68 L70 78 Z', '#fff', { flat: true, w: 1.4 });
  out += S(E(70, 48, 19, 21), o.skin, { hl: [62, 38, 5, 3] });
  if (o.hair) out += S(o.hair, o.hc || '#3a2416', { hl: [62, 30, 6, 2] });
  out += face(70, 48, 1, o.mood, o.look);
  if (o.bags) out += L('M58 54 q4 3 8 0 M74 54 q4 3 8 0', '#8a6a9a', 1.6);
  return out + (o.extra || '');
}
const hairShort = 'M51 46 Q50 24 70 24 Q90 24 89 46 Q86 34 70 33 Q54 34 51 46Z';
const hairMessy = 'M50 46 L48 32 L56 34 L54 24 L64 30 L68 20 L74 30 L82 22 L82 32 L91 30 L89 46 Q84 34 70 33 Q56 34 50 46Z';
const hairGray = 'M51 44 Q52 28 70 28 Q88 28 89 44 Q84 36 70 36 Q56 36 51 44Z';
function obj(d, c, o) { o = o || {}; return S(d, c, { hl: o.hl }) + (o.inner || '') + face(o.fx || 70, o.fy || 60, o.fs || 1, o.mood) + (o.extra || ''); }

// ---------------------------------------------------------------- every card
const D = {
  // ===== Office
  cone: () => S('M70 18 L46 88 H94 Z', '#ff7a1a', { hl: [64, 40, 3, 10, 15] }) + S('M57 56 H83 L86 66 H54 Z', '#fff', { flat: true, w: 1.8 }) + S('M63 36 H77 L79 44 H61 Z', '#fff', { flat: true, w: 1.8 }) + S(RR(38, 86, 64, 9, 3), '#3a3a42') + face(70, 74, 0.8, 'happy'),
  note: () => obj('M40 30 H100 V80 L88 92 H40 Z', '#ffe14a', { inner: S('M88 92 V80 H100 Z', '#e8c41a', { flat: true }) + L('M48 42 H86 M48 50 H80', '#c9a22a', 2.4), fy: 66 }),
  shred: () => S(RR(38, 50, 64, 42, 6), '#9aa0b0', { hl: [50, 58, 8, 3] }) + S(RR(44, 44, 52, 10, 3), '#5a5f6e') + [0, 1, 2, 3, 4].map(k => S('M' + (50 + k * 9) + ' 26 V44 H' + (55 + k * 9) + ' V26 Z', '#fff', { flat: true, w: 1.4 })).join('') + face(70, 70, 0.9, 'grin'),
  mug: () => L('M96 54 q16 2 14 16 q-2 12 -16 10', INK, 9) + L('M96 54 q16 2 14 16 q-2 12 -16 10', '#4a8ad8', 5) + S(RR(42, 42, 54, 52, 9), '#4a8ad8', { hl: [52, 54, 5, 12, 0] }) + S(E(69, 44, 25, 6), '#6b3d1e', { flat: true }) + steam(60, 34) + steam(74, 30) + face(69, 66, 1, 'happy'),
  kbcat: () => S(RR(26, 84, 88, 14, 3), '#3a3a42') + [0, 1, 2, 3, 4, 5, 6].map(k => S(RR(30 + k * 12, 87, 9, 7, 1.5), '#e8e8ee', { flat: true, w: 1 })).join('') + critter({ c: '#f0a040', b: '#fff1dc', ears: 'pointy', pat: 'stripes', snout: 'cat', mood: 'happy', belly: 1, s: 0.86, tail: 'M92 80 q20 -6 16 -28' }),
  stapler: () => S('M30 84 H112 Q114 92 106 92 H34 Q28 92 30 84Z', '#2a2a30') + S('M34 82 L108 64 Q114 70 108 76 L36 88 Z', '#e8413a', { hl: [70, 72, 14, 2, -12] }) + face(84, 70, 0.8, 'grin'),
  intern: () => person({ skin: '#f1c7a0', hair: hairShort, hc: '#6b4423', shirt: '#7fb8ff', collar: 1, mood: 'happy', extra: L('M60 70 L66 88 M80 70 L74 88', '#e8413a', 2) + S(RR(64, 86, 12, 14, 2), '#fff', { flat: true, w: 1.4 }) }),
  printer: () => S(RR(30, 50, 80, 42, 8), '#c8ccd8', { hl: [44, 58, 10, 3] }) + S('M44 50 L48 26 H92 L96 50 Z', '#fff', { flat: true }) + L('M54 32 H86 M54 38 H82', '#888', 2) + S(RR(36, 70, 68, 8, 3), '#3a3a42', { flat: true }) + C(100, 58, 3.5, '#ff3030', 1.5) + face(66, 62, 0.85, 'fang'),
  overtime: () => L('M50 30 L58 38 M90 30 L82 38', INK, 6) + S(E(48, 30, 10, 8), '#e8413a') + S(E(92, 30, 10, 8), '#e8413a') + S(E(70, 60, 30, 30), '#e8413a', { hl: [58, 46, 8, 5] }) + S(E(70, 60, 23, 23), '#fff', { flat: true, w: 1.8 }) + L('M70 60 V44 M70 60 L80 66', INK, 3) + face(70, 64, 0.7, 'shock') + L('M30 60 h-12 M110 60 h12 M32 44 l-10 -6 M108 44 l10 -6', '#fff', 3),
  sheet: () => obj(RR(36, 26, 68, 68, 5), '#fff', { inner: [0, 1, 2, 3, 4].map(k => L('M36 ' + (38 + k * 12) + ' H104', '#7bc47b', 1.4)).join('') + L('M58 26 V94 M82 26 V94', '#7bc47b', 1.4) + S(RR(36, 26, 68, 12, 4), '#2f9e4f', { flat: true }), fy: 64 }),
  monday: () => S(RR(34, 32, 72, 62, 6), '#fff', { hl: [46, 50, 6, 3] }) + S(RR(34, 32, 72, 18, 5), '#5a6a8a', { flat: true }) + '<text x="70" y="46" text-anchor="middle" font-family="Lilita One, Arial Black" font-size="13" fill="#fff">MON</text>' + face(70, 66, 0.9, 'angry') + S('M40 20 Q36 10 48 10 Q52 2 62 8 Q72 4 74 14 Q84 14 80 22 Z', '#9aa4b8', { flat: true }) + L('M48 22 l-3 8 M60 24 l-3 8 M72 22 l-3 8', '#5fb0ff', 2),
  boss: () => person({ skin: '#f0c49c', hair: hairGray, hc: '#9a9aa4', shirt: '#2a2f45', tie: '#e8413a', collar: 1, mood: 'angry' }),
  workaholic: () => S(RR(26, 82, 40, 20, 3), '#3a3a42') + person({ skin: '#f1c7a0', hair: hairMessy, hc: '#3a2416', shirt: '#6a7a8a', tie: '#3f6fd8', collar: 1, mood: 'sleepy', bags: 1, extra: S(RR(90, 72, 16, 20, 4), '#fff') + steam(98, 68) }),
  pen: () => '<g transform="rotate(-35 70 60)">' + S(RR(60, 16, 20, 84, 8), '#3f6fd8', { hl: [65, 40, 2, 12, 0] }) + S(RR(64, 8, 12, 12, 3), '#e8e8ee') + S('M60 96 L70 112 L80 96 Z', '#e8d8b0') + face(70, 50, 0.75, 'happy') + '</g>',
  chair: () => L('M70 76 V92', INK, 6) + L('M50 98 H90', INK, 5) + C(50, 99, 4, '#333', 1.5) + C(90, 99, 4, '#333', 1.5) + C(70, 99, 4, '#333', 1.5) + S(RR(42, 64, 56, 14, 6), '#2a2f45') + S(RR(46, 20, 48, 48, 12), '#2a2f45', { hl: [56, 30, 6, 3] }) + face(70, 42, 0.9, 'happy'),
  cooler: () => S(RR(44, 60, 52, 40, 4), '#e8eef4', { hl: [52, 70, 4, 8, 0] }) + S('M50 60 Q46 26 60 22 H80 Q94 26 90 60 Z', '#7fd0ff', { hl: [58, 34, 5, 10, 0] }) + S(RR(60, 14, 20, 10, 2), '#3f8cff') + face(70, 76, 0.85, 'happy') + C(84, 92, 3, '#3f8cff', 1.4),
  copier: () => S(RR(26, 46, 88, 48, 6), '#d8dce6', { hl: [40, 56, 10, 3] }) + S(RR(32, 36, 76, 12, 3), '#8a90a0') + S(RR(36, 74, 30, 14, 2), '#fff', { flat: true, w: 1.4 }) + S(RR(34, 78, 30, 14, 2), '#fff', { flat: true, w: 1.4 }) + C(100, 56, 3, '#2ad04a', 1.4) + face(82, 64, 0.85, 'grin'),
  manager: () => person({ skin: '#e8b48c', hair: hairShort, hc: '#4a2a14', shirt: '#7a8090', tie: '#3f6fd8', collar: 1, mood: 'happy', extra: S(RR(92, 66, 22, 30, 3), '#c48a4c') + S(RR(95, 72, 16, 20, 1), '#fff', { flat: true, w: 1 }) + L('M98 78 h10 M98 83 h8 M98 88 h10', '#888', 1.2) }),
  replyall: () => S('M30 40 H110 V92 H30 Z', '#fff', { hl: [40, 50, 6, 3] }) + L('M30 40 L70 70 L110 40', INK, 2.4) + [[-1, 0], [1, 0], [0, -1]].map((v, i) => L('M70 66 l' + (v[0] * 40 + (i - 1) * 10) + ' ' + (-30 - i * 4), '#e8413a', 3.4)).join('') + face(70, 80, 0.7, 'shock'),
  meeting: () => S(RR(32, 30, 76, 64, 6), '#fff', { hl: [44, 46, 6, 3] }) + S(RR(32, 30, 76, 16, 5), '#e8413a', { flat: true }) + [0, 1, 2, 3].map(r => [0, 1, 2, 3, 4].map(c => S(RR(38 + c * 14, 50 + r * 10, 10, 7, 1), r * 5 + c < 17 ? '#ffb3a8' : '#eee', { flat: true, w: 0.8 })).join('')).join('') + zzz(100, 26),
  fired: () => S(RR(42, 18, 56, 82, 3), '#8a5a2e', { hl: [50, 30, 4, 12, 0] }) + S('M42 18 L70 26 V104 L42 100 Z', '#c48a4c') + C(64, 62, 3, '#ffd24a', 1.4) + S(RR(50, 4, 40, 12, 2), '#2ab04a', { flat: true }) + '<text x="70" y="13" text-anchor="middle" font-family="Arial Black" font-size="8" fill="#fff">EXIT</text>',
  ceo: () => person({ skin: '#f0c49c', shirt: '#14141a', tie: '#ffd24a', collar: 1, mood: 'grin', extra: S(RR(52, 6, 36, 26, 3), '#14141a') + S(RR(44, 28, 52, 6, 3), '#14141a') + S(RR(52, 22, 36, 5, 0), '#e8413a', { flat: true }) + '<circle cx="78" cy="48" r="7.5" fill="none" stroke="#ffd24a" stroke-width="2"/>' + L('M85 50 q4 10 0 18', '#ffd24a', 1.4) }),
  // ===== Jungle
  peel: () => S('M70 50 C 50 54 36 72 38 94 C 48 80 58 72 68 70 Z', '#ffd84a', { hl: [50, 76, 3, 8, 30] }) + S('M70 50 C 90 54 104 72 102 94 C 92 80 82 72 72 70 Z', '#ffd84a') + S('M70 50 C 64 66 64 84 70 98 C 76 84 76 66 70 50 Z', '#f2c22a') + S(E(70, 46, 12, 10), '#fff8d8') + face(70, 46, 0.6, 'shock') + L('M24 98 q20 -10 40 0', '#fff', 2),
  monkey: () => critter({ c: '#8a5a2e', b: '#f1c9a0', ears: 'round', patch: 1, belly: 1, mood: 'grin', tail: 'M92 82 q22 0 20 -22 q-2 -10 -10 -6' }),
  minimonkey: () => critter({ c: '#a06a36', b: '#f1c9a0', ears: 'round', patch: 1, belly: 1, mood: 'happy', s: 0.7, tail: 'M86 86 q14 0 12 -14' }),
  toucan: () => L('M20 92 H120', '#6b4423', 7) + S(E(64, 66, 20, 26), '#1a1a22', { hl: [56, 52, 4, 6] }) + S(E(66, 72, 11, 15), '#fff', { flat: true, w: 1.4 }) + S('M74 46 C96 40 116 50 116 60 C106 58 92 58 76 58 Z', '#ff8a2a', { hl: [92, 48, 8, 2, -5] }) + S('M76 58 C92 58 106 58 116 60 C110 66 92 64 78 62 Z', '#ffd24a') + C(70, 50, 6, '#fff', 2) + C(72, 50, 3, INK),
  vine: () => L('M70 100 C40 90 40 60 70 56 C100 52 100 24 70 22', '#2f7d36', 10) + L('M70 100 C40 90 40 60 70 56 C100 52 100 24 70 22', '#4caf50', 6) + [[52, 80, 30], [90, 46, -150], [56, 54, 200], [84, 76, -30]].map(p => '<g transform="translate(' + p[0] + ',' + p[1] + ') rotate(' + p[2] + ') scale(.42)">' + S('M0 0 C10 -14 34 -14 46 0 C34 14 10 14 0 0Z', '#5ac85a', { flat: true }) + '</g>').join('') + S(E(70, 24, 13, 11), '#5ac85a') + face(70, 24, 0.7, 'happy'),
  bunch: () => [[-22, 10, -40], [0, 0, 0], [22, 10, 40]].map(b => '<g transform="translate(' + (70 + b[0]) + ',' + (60 + b[1]) + ') rotate(' + b[2] + ')">' + S('M-10 -30 C-20 -6 -14 18 8 30 C2 10 0 -8 4 -30 Z', '#ffd84a', { hl: [-8, -6, 2, 8, 10] }) + '</g>').join('') + S(RR(62, 20, 16, 12, 3), '#6b8a2a') + face(70, 62, 0.6, 'happy'),
  orangutan: () => critter({ c: '#d9702a', b: '#f0b07a', patch: 1, belly: 1, mood: 'happy', extra: S(E(48, 50, 9, 13), '#f0b07a', { flat: true, w: 1.4 }) + S(E(92, 50, 9, 13), '#f0b07a', { flat: true, w: 1.4 }) }),
  drums: () => L('M44 26 L70 56 M96 26 L70 56', '#c48a4c', 5) + C(44, 26, 5, '#fff', 2) + C(96, 26, 5, '#fff', 2) + S('M38 58 H102 V90 Q70 100 38 90 Z', '#e8413a', { hl: [48, 70, 4, 10, 0] }) + L('M38 62 L56 90 L74 62 L92 90 L102 72', '#ffd24a', 2.4) + S(E(70, 58, 32, 9), '#f8ecd8') + face(70, 76, 0.7, 'grin'),
  chameleon: () => L('M42 70 C20 74 20 98 40 96 C54 94 50 80 42 82', INK, 9) + L('M42 70 C20 74 20 98 40 96 C54 94 50 80 42 82', '#7cd04a', 5.6) + S('M40 72 C50 46 96 44 108 62 C100 78 60 84 40 72 Z', '#7cd04a', { hl: [70, 56, 14, 4, -8] }) + L('M54 66 q6 -10 14 -6 q8 -8 16 -2', '#ffd24a', 2.4) + S(E(96, 58, 9, 9), '#9ae05a') + C(97, 58, 3.5, INK) + L('M106 66 q8 2 12 -2', INK, 2) + L('M56 78 L52 90 M84 76 L88 90', INK, 3),
  gorilla: () => critter({ c: '#4a4a52', b: '#8a8a96', ears: 'round', patch: 1, belly: 1, mood: 'angry' }),
  silverback: () => critter({ c: '#3a3a42', b: '#c8c8d4', ears: 'round', patch: 1, belly: 1, mood: 'grin', crown: 1, extra: S(RR(48, 76, 44, 10, 3), '#ffd24a') + C(70, 81, 5, '#e8413a', 1.4) + '<g transform="translate(104,62) rotate(30)">' + S('M-4 -14 C-10 0 -6 12 6 16 C2 4 2 -6 4 -14 Z', '#ffd84a') + '</g>' }),
  tiger: () => critter({ c: '#ff8c2a', b: '#fff1dc', ears: 'pointy', pat: 'stripes', patch: 1, belly: 1, snout: 'cat', mood: 'fang', crown: 1, tail: 'M92 84 q24 -4 18 -30' }),
  // ===== Kitchen
  hotsauce: () => S(RR(52, 30, 36, 66, 10), '#e8413a', { hl: [60, 50, 3, 14, 0] }) + S(RR(60, 14, 20, 18, 3), '#2a2a30') + S(RR(54, 50, 32, 26, 3), '#fff', { flat: true, w: 1.6 }) + flame(70, 74, 0.55) + face(70, 40, 0.6, 'grin'),
  toast: () => S('M40 98 V56 Q30 52 34 40 Q40 22 70 22 Q100 22 106 40 Q110 52 100 56 V98 Z', '#c8833a', { hl: [52, 34, 8, 3] }) + S('M48 92 V58 Q40 54 42 44 Q48 32 70 32 Q92 32 98 44 Q100 54 92 58 V92 Z', '#f5d08a', { flat: true, w: 1.2 }) + face(70, 62, 1, 'happy'),
  popcorn: () => [[50, 34], [62, 26], [76, 28], [88, 34], [58, 40], [80, 40], [70, 36]].map(p => S(E(p[0], p[1], 10, 9), '#fff8e0')).join('') + S('M40 44 H100 L92 100 H48 Z', '#fff', { hl: [52, 60, 3, 12, 0] }) + [0, 1, 2].map(k => S('M' + (46 + k * 18) + ' 44 H' + (54 + k * 18) + ' L' + (54 + k * 16) + ' 100 H' + (50 + k * 16) + ' Z', '#e8413a', { flat: true, noline: true })).join('') + face(70, 66, 0.9, 'grin'),
  slice: () => S('M30 30 Q70 16 110 30 L70 102 Z', '#ffcf4a', { hl: [56, 34, 12, 3, -5] }) + S('M28 30 Q70 12 112 30 Q110 40 104 38 Q70 26 36 38 Q30 40 28 30Z', '#d9873a') + [[60, 46], [82, 48], [70, 70]].map(p => S(E(p[0], p[1], 6, 6), '#d9433a', { flat: true, w: 1.4 })).join('') + face(70, 56, 0.7, 'happy'),
  chef: () => person({ skin: '#f1c7a0', shirt: '#fff', mood: 'happy', extra: S('M50 32 Q42 12 56 12 Q60 2 70 6 Q80 2 84 12 Q98 12 90 32 Z', '#fff', { hl: [60, 14, 6, 3] }) + S(RR(52, 26, 36, 8, 2), '#f2f2f6') + L('M60 58 q5 -3 10 0 q5 -3 10 0', '#3a2416', 3.4) + C(66, 78, 2.5, INK) + C(74, 78, 2.5, INK) }),
  oven: () => S('M30 98 V60 Q30 26 70 26 Q110 26 110 60 V98 Z', '#b5523b', { hl: [48, 40, 8, 4] }) + [0, 1, 2].map(r => L('M30 ' + (50 + r * 16) + ' H110', '#8a3a28', 1.6)).join('') + S('M50 98 V76 Q50 62 70 62 Q90 62 90 76 V98 Z', '#2a140e') + flame(70, 96, 0.6) + face(70, 44, 0.8, 'happy'),
  flambe: () => flame(56, 70, 1.1) + flame(80, 70, 0.9) + S('M24 72 H96 Q96 92 70 92 H50 Q24 92 24 72 Z', '#3a3a42', { hl: [40, 80, 8, 2] }) + L('M96 76 H122', INK, 7) + L('M96 76 H122', '#5a5a64', 3.5),
  foodfight: () => L('M24 84 l18 -10 M28 98 l20 -6', '#fff', 3) + '<g transform="rotate(-20 70 56)">' + S('M36 60 H104 L96 80 H44 Z', '#d9a05a', { hl: [50, 66, 6, 2] }) + S('M34 60 Q38 36 70 36 Q102 36 106 60 Z', '#fff8f0') + C(70, 34, 6, '#e8413a', 1.6) + '</g>' + face(70, 56, 0.7, 'grin') + S('M100 30 q10 -6 14 4 q8 2 2 10 q-6 6 -14 -2 Z', '#fff8f0'),
  ghostpepper: () => S('M70 20 C90 22 104 44 98 70 C92 96 66 104 54 92 C40 80 52 66 50 46 C48 30 56 20 70 20 Z', '#e8413a', { hl: [80, 38, 6, 10, 20] }) + S('M64 20 Q60 6 72 4 Q70 12 74 20 Z', '#4caf50') + face(74, 54, 0.9, 'fang') + S('M30 50 Q30 30 42 30 Q54 30 54 50 V66 l-4 -4 l-4 4 l-4 -4 l-4 4 l-4 -4 l-4 4 Z', '#fff', { flat: true, w: 1.6 }) + C(38, 44, 2, INK) + C(46, 44, 2, INK),
  tower: () => [0, 1, 2, 3].map(k => '<g transform="translate(' + (k % 2 ? 4 : -4) + ',' + (-k * 17) + ') rotate(' + (k % 2 ? 3 : -3) + ' 70 90)">' + S(RR(40, 82, 60, 15, 3), '#f2e2c4', { hl: [52, 86, 8, 2] }) + L('M50 89 H90', '#c4a27a', 1.4) + '</g>').join('') + S(E(70, 26, 26, 7), '#ffcf4a') + C(62, 25, 3, '#d9433a') + C(78, 26, 3, '#d9433a') + face(70, 72, 0.7, 'grin'),
  // ===== Deep
  bubble: () => '<circle cx="70" cy="58" r="34" fill="rgba(180,235,255,.35)" stroke="' + INK + '" stroke-width="2.4"/><ellipse cx="58" cy="42" rx="10" ry="6" fill="#fff" opacity=".8" transform="rotate(-30 58 42)"/>' + C(84, 76, 3, '#fff') + face(70, 60, 1, 'happy'),
  shrimp: () => [0, 1, 2, 3, 4].map(k => { const a = Math.PI * (0.9 - k * 0.28), x = 70 + Math.cos(a) * 26, y = 64 + Math.sin(a) * -22; return S(E(x, y, 13 - k, 11 - k), '#ff9a8a'); }).join('') + S('M86 80 L104 88 L96 74 Z', '#ff9a8a') + L('M46 56 q-14 -20 -6 -34 M50 52 q-4 -24 8 -32', INK, 1.6) + C(52, 60, 5, '#fff', 1.8) + C(53, 60, 2.4, INK) + L('M60 74 l-4 10 M68 76 l-2 10 M76 74 l0 10', INK, 1.6),
  jelly: () => squid({ c: 'rgba(205,150,255,.85)', thin: 1, n: 7, mood: 'happy', extra: C(56, 36, 3, '#fff') }),
  diver: () => person({ skin: '#f1c7a0', shirt: '#1a2a5a', mood: 'happy', hair: hairShort, hc: '#14141a', extra: S(RR(52, 38, 36, 18, 6), 'rgba(140,210,255,.7)') + L('M88 44 q10 0 10 -16 V12', INK, 5) + L('M88 44 q10 0 10 -16 V12', '#ffd24a', 2.6) + C(46, 64, 2, '#fff') + C(40, 50, 3, 'rgba(255,255,255,.6)', 1) }),
  echo: () => critter({ c: '#5a3a8a', b: '#9a7ad0', ears: 'pointy', belly: 1, mood: 'fang', wings: '#4a2a7a', s: 0.85, extra: L('M56 46 q4 3 8 0 M76 46 q4 3 8 0', '#fff', 2.4) }),
  puffer: () => fish({ c: '#f2d060', b: '#fff4c8', round: 1, spikes: 1, fin: false, mood: 'shock' }),
  tidal: () => S('M14 100 C14 60 40 30 76 30 C104 30 120 48 112 64 C104 76 86 66 92 56 C80 54 74 70 86 84 C96 96 120 96 126 100 Z', '#2f86d6', { hl: [50, 44, 14, 4, -30] }) + L('M30 70 C40 50 60 42 76 42', '#bfe8ff', 3) + [[94, 56], [104, 48], [114, 58]].map(p => C(p[0], p[1], 4, '#fff', 1.2)).join(''),
  octopus: () => squid({ c: '#e85a9a', n: 6, suckers: 1, mood: 'happy' }),
  angler: () => L('M82 44 Q96 10 116 22', INK, 2.6) + '<circle cx="116" cy="24" r="10" fill="#fff6a0" opacity=".35"/>' + C(116, 24, 5, '#fff6a0', 1.6) + fish({ c: '#3a3a5a', b: '#5a5a7a', teeth: 1, mood: 'angry', s: 1.05 }),
  shark: () => fish({ c: '#7a8a9a', b: '#e8eef2', fin: 'big', teeth: 1, mood: 'angry', s: 1.1 }),
  kraken: () => squid({ c: '#b03a5a', n: 8, suckers: 1, mood: 'angry', s: 1.2, extra: crown(70, 26, 1) + L('M22 30 l6 6 M118 30 l-6 6', '#fff', 2) }),
  // ===== Cosmic
  stardust: () => sparkle(70, 56, 26, '#fff6a0') + sparkle(40, 34, 12, '#ffd24a') + sparkle(102, 36, 14, '#c98aff') + sparkle(96, 84, 10, '#5fd0ff') + sparkle(38, 82, 9, '#fff') + face(70, 56, 0.6, 'happy'),
  comet: () => S('M30 30 L78 50 L58 74 Z', 'rgba(255,170,70,.7)', { flat: true, noline: true }) + S('M38 22 L84 52 L50 66 Z', 'rgba(255,220,120,.6)', { flat: true, noline: true }) + S(E(84, 66, 22, 20), '#a8a0b8', { hl: [76, 56, 6, 3] }) + C(92, 74, 4, '#8a8298') + C(76, 72, 3, '#8a8298') + face(86, 62, 0.8, 'grin'),
  satellite: () => S(RR(14, 50, 34, 20, 2), '#3f6fd8') + S(RR(92, 50, 34, 20, 2), '#3f6fd8') + L('M14 60 H48 M31 50 V70 M92 60 H126 M109 50 V70', '#9ac0ff', 1.4) + L('M48 60 H56 M84 60 H92', INK, 3) + S(RR(54, 40, 32, 40, 4), '#e8e8ee', { hl: [60, 48, 3, 8, 0] }) + S('M60 40 Q70 18 80 40 Z', '#c8c8d4') + L('M70 30 V18', INK, 2) + C(70, 17, 3, '#e8413a', 1.4) + face(70, 58, 0.7, 'happy'),
  alien: () => critter({ c: '#7be07b', b: '#c8ffc0', ears: 'antenna', tip: '#ff5fd0', belly: 1, mood: 'happy', extra: C(70, 36, 4.5, '#fff', 1.6) + C(70.8, 36, 2, INK) }),
  ufo: () => S('M54 92 L44 112 H96 L86 92 Z', 'rgba(160,255,180,.35)', { flat: true, noline: true }) + S(E(70, 50, 20, 18), 'rgba(170,230,255,.6)') + critter({ c: '#7be07b', s: 0.42, mood: 'happy' }).replace(/<path d="M[^"]*" fill="#7be07b"\/>/, '$&') + S(E(70, 68, 46, 13), '#9aa0b0', { hl: [54, 62, 10, 2] }) + [42, 56, 70, 84, 98].map(x => C(x, 70, 3, '#ffd24a', 1.2)).join(''),
  moon: () => S(E(70, 58, 36, 36), '#f2ecd0', { hl: [56, 40, 10, 6] }) + C(88, 44, 6, '#d8d0b0', 1.4) + C(54, 80, 5, '#d8d0b0', 1.4) + C(90, 78, 4, '#d8d0b0', 1.4) + face(68, 58, 1, 'sleepy') + zzz(100, 26),
  galaxybrain: () => S('M38 66 Q30 44 48 34 Q54 20 70 24 Q86 18 94 32 Q110 38 104 58 Q112 76 92 82 Q80 94 66 86 Q46 92 42 78 Q30 76 38 66 Z', '#ff9ac8', { hl: [58, 36, 10, 4] }) + L('M70 26 V84 M52 40 q10 6 4 16 q-6 8 4 14 M88 38 q-10 8 -2 16 q8 8 -2 16', '#d9608a', 2.2) + sparkle(28, 28, 8, '#fff6a0') + sparkle(112, 86, 8, '#9ac8ff') + face(70, 58, 0.9, 'grin'),
  supernova: () => S('M70 6 L80 38 L112 22 L94 50 L130 60 L94 70 L112 98 L80 82 L70 112 L60 82 L28 98 L46 70 L10 60 L46 50 L28 22 L60 38 Z', '#ffb02a', { flat: true }) + S('M70 24 L77 46 L100 38 L86 56 L108 60 L86 64 L100 82 L77 74 L70 96 L63 74 L40 82 L54 64 L32 60 L54 56 L40 38 L63 46 Z', '#fff2a0', { flat: true, w: 1.6 }) + C(70, 60, 12, '#fff'),
  blackhole: () => '<ellipse cx="70" cy="58" rx="56" ry="16" fill="none" stroke="#ff9a3a" stroke-width="9" opacity=".9" transform="rotate(-12 70 58)"/>' + S(E(70, 58, 26, 26), '#05030a', { flat: true }) + '<ellipse cx="70" cy="58" rx="56" ry="16" fill="none" stroke="#ffe08a" stroke-width="3" stroke-dasharray="70 400" transform="rotate(-12 70 58)"/>' + C(70, 58, 26, 'none', 2.4) + '<path d="M14 64 Q70 80 126 52" stroke="#ff9a3a" stroke-width="9" fill="none" opacity=".9"/>',
  kai: () => '<circle cx="70" cy="58" r="40" fill="#ffd24a" opacity=".25"/>' + S(E(70, 58, 32, 32), '#f5b829', { hl: [58, 42, 9, 5] }) + C(58, 52, 9, '#fff', 2.6) + C(82, 52, 9, '#fff', 2.6) + C(60, 53, 4.4, INK) + C(84, 53, 4.4, INK) + L('M54 68 Q70 84 86 68', INK, 3.6) + crown(70, 26, 1.1) + sparkle(24, 30, 8, '#fff6a0') + sparkle(116, 34, 9, '#fff6a0') + sparkle(110, 92, 6, '#fff'),
  // ===== Set 1, part two
  copierr: null,
  frog: () => critter({ c: '#5ac85a', b: '#c8f0a0', ears: 'frog', belly: 1, mood: 'happy', s: 0.9 }),
  capuchin: () => critter({ c: '#5a3a1e', b: '#f3d6b0', ears: 'round', patch: 1, belly: 1, hands: 1, mood: 'happy' }),
  sloth: () => L('M18 24 H122', '#6b4423', 6) + L('M48 24 Q46 40 56 48 M92 24 Q94 40 84 48', '#b08a5a', 7) + critter({ c: '#b08a5a', b: '#e8d0a8', patch: 1, mask: '#6b5a3a', mood: 'sleepy' }),
  python: () => L('M36 98 C 10 80 40 66 66 76 C 96 88 112 68 92 52 C 76 40 66 50 70 36', INK, 18) + L('M36 98 C 10 80 40 66 66 76 C 96 88 112 68 92 52 C 76 40 66 50 70 36', '#5aa84a', 13) + L('M40 92 C 30 84 40 76 52 76 M82 82 C 98 80 104 68 94 58', '#ffd24a', 3) + S(E(72, 30, 14, 11), '#5aa84a') + face(72, 28, 0.6, 'happy') + L('M84 34 l10 2 l2 -3 M94 36 l3 2', '#e8413a', 2),
  jaguar: () => critter({ c: '#f2b23a', b: '#fff1dc', ears: 'pointy', pat: 'spots', patch: 1, belly: 1, snout: 'cat', mood: 'fang', tail: 'M92 84 q26 0 18 -26' }),
  croc: () => S('M14 76 Q40 60 70 64 L124 62 Q128 70 120 74 L70 84 Q40 92 14 76 Z', '#4caf50', { hl: [40, 68, 12, 3] }) + '<path d="M80 72 l3 5 l3 -5 l3 5 l3 -5 l3 5 l3 -5 l3 5 l3 -5" fill="#fff" stroke="' + INK + '" stroke-width="1"/>' + [30, 44, 58].map(x => S('M' + x + ' 64 l5 -8 l5 8 Z', '#3a8a3a', { flat: true, w: 1.4 })).join('') + S(E(74, 58, 9, 8), '#4caf50') + C(76, 57, 5, '#fff', 1.8) + C(77.5, 57, 2.5, INK) + L('M28 84 l-2 12 M54 86 l0 12', INK, 4),
  elephant: () => critter({ c: '#9aa0b0', b: '#c8ccd8', ears: 'flap', snout: 'trunk', belly: 1, mood: 'happy' }),
  bananastorm: () => L('M30 24 C70 14 110 24 104 34 C90 44 50 36 40 46 C36 56 90 54 86 64 C80 74 56 70 58 80 C60 90 74 88 70 100', '#c8ccd8', 12) + L('M30 24 C70 14 110 24 104 34 C90 44 50 36 40 46 C36 56 90 54 86 64 C80 74 56 70 58 80 C60 90 74 88 70 100', '#e8ecf4', 6) + [[28, 50, -30], [104, 54, 30], [50, 86, 10], [96, 20, 60]].map(b => '<g transform="translate(' + b[0] + ',' + b[1] + ') rotate(' + b[2] + ')">' + S('M-4 -12 C-10 0 -6 10 6 14 C2 4 2 -6 4 -12 Z', '#ffd84a') + '</g>').join(''),
  rhino: () => critter({ c: '#8a8a95', b: '#b8b8c4', ears: 'round', snout: 'horn', belly: 1, mood: 'angry', crown: 1 }),
  egg: () => S('M70 20 C96 20 104 66 100 80 C96 96 82 100 70 100 C58 100 44 96 40 80 C36 66 44 20 70 20 Z', '#fff8ea', { hl: [58, 40, 7, 12, 0] }) + L('M48 56 l8 6 l6 -6 l8 6 l6 -6 l8 6 l6 -6', '#c8b89a', 1.6) + face(70, 72, 0.9, 'happy'),
  taco: () => S('M24 86 Q24 36 70 36 Q116 36 116 86 Z', '#f2c84a', { hl: [48, 48, 10, 3, -20] }) + [34, 50, 66, 82, 98].map((x, i) => S(E(x + 6, 40 + Math.abs(i - 2) * 4, 9, 6), i % 2 ? '#e8413a' : '#7be07b', { flat: true, w: 1.2 })).join('') + face(70, 66, 0.9, 'grin'),
  cupcake: () => S('M44 62 H96 L88 100 H52 Z', '#ff9ab8', { hl: [52, 72, 3, 10, 0] }) + [52, 62, 72, 82].map(x => L('M' + x + ' 64 L' + (x + 2) + ' 98', '#e86a98', 1.6)).join('') + S('M40 64 Q36 46 52 44 Q54 30 70 30 Q86 30 88 44 Q104 46 100 64 Z', '#fff4fa', { hl: [56, 40, 8, 3] }) + C(70, 26, 6, '#e8413a', 1.6) + face(70, 80, 0.7, 'happy'),
  knife: () => '<g transform="rotate(-25 70 60)">' + S('M30 48 H96 Q104 48 104 58 V64 H30 Z', '#dfe4ec', { hl: [50, 52, 14, 2, 0] }) + S(RR(96, 50, 30, 16, 5), '#6b4423') + C(110, 58, 2.5, '#ccc', 1) + C(118, 58, 2.5, '#ccc', 1) + '</g>' + L('M30 30 l8 8 M24 44 l10 2', '#fff', 2.4),
  chili: () => S('M30 54 H110 V82 Q110 98 92 98 H48 Q30 98 30 82 Z', '#5a5a64', { hl: [42, 66, 6, 2] }) + S(E(70, 54, 40, 9), '#c8402a', { flat: true }) + L('M26 62 h-8 M114 62 h8', INK, 5) + steam(56, 44) + steam(70, 40) + steam(84, 44) + face(70, 76, 0.85, 'grin'),
  brainfreeze: () => S('M52 60 L70 104 L88 60 Z', '#e8b06a', { hl: [64, 70, 2, 8, 0] }) + L('M58 70 L80 62 M62 82 L84 70', '#c48a4a', 1.4) + S('M46 62 Q42 40 58 38 Q60 22 74 24 Q90 24 92 40 Q100 46 94 62 Z', '#bfe8ff', { hl: [62, 34, 8, 3] }) + face(70, 48, 0.75, 'shock') + sparkle(36, 30, 8, '#e8f8ff') + sparkle(104, 34, 7, '#e8f8ff') + L('M50 22 l-4 -6 M90 20 l4 -6', '#fff', 2),
  burger: () => S('M34 50 Q34 22 70 22 Q106 22 106 50 Z', '#e8a04a', { hl: [56, 30, 10, 3] }) + [52, 64, 76, 88].map((x, i) => C(x, 32 + (i % 2) * 4, 1.6, '#fff')).join('') + S('M30 50 H110 L104 58 H36 Z', '#7be07b', { flat: true, w: 1.6 }) + S('M32 56 H108 L100 64 L86 58 L70 66 L54 58 L40 64 Z', '#ffd24a', { flat: true, w: 1.6 }) + S(RR(32, 62, 76, 14, 6), '#7a3a1a') + S('M34 76 H106 Q106 92 70 92 Q34 92 34 76 Z', '#e8a04a') + face(70, 40, 0.65, 'happy'),
  grill: () => L('M48 84 L38 104 M92 84 L102 104 M70 86 V104', INK, 4) + S('M28 52 H112 Q112 90 70 90 Q28 90 28 52 Z', '#2a2a30', { hl: [42, 64, 8, 3] }) + L('M30 52 H110', '#8a8a94', 3) + [44, 62, 80].map(x => S(RR(x, 42, 16, 8, 4), '#c8502a', { flat: true, w: 1.4 })).join('') + steam(52, 36) + steam(88, 34) + face(70, 70, 0.8, 'grin'),
  cake: () => S(RR(30, 66, 80, 32, 5), '#ff9ab8', { hl: [42, 74, 6, 3] }) + S(RR(42, 42, 56, 26, 5), '#fff4fa') + L('M30 70 q10 6 20 0 q10 6 20 0 q10 6 20 0 q10 6 20 0', '#fff', 3) + [56, 70, 84].map(x => S(RR(x - 2, 24, 4, 18, 1), '#5fb0ff', { flat: true, w: 1.2 }) + flame(x, 24, 0.28)).join('') + face(70, 80, 0.8, 'grin'),
  ink: () => S('M30 64 Q22 44 42 40 Q46 22 66 26 Q82 14 96 28 Q116 28 112 48 Q122 62 106 70 Q100 82 82 76 Q66 86 52 76 Q34 80 30 64 Z', '#1d1a2a', { hl: [56, 34, 8, 3] }) + [[48, 86], [70, 92], [92, 84]].map(p => S('M' + p[0] + ' ' + (p[1] - 8) + ' Q' + (p[0] + 5) + ' ' + p[1] + ' ' + p[0] + ' ' + (p[1] + 4) + ' Q' + (p[0] - 5) + ' ' + p[1] + ' ' + p[0] + ' ' + (p[1] - 8) + 'Z', '#1d1a2a', { flat: true, w: 1.4 })).join('') + face(70, 54, 0.9, 'grin'),
  crab: () => L('M44 74 l-14 12 M44 80 l-12 16 M96 74 l14 12 M96 80 l12 16', INK, 3.4) + S(E(70, 70, 30, 20), '#e8503a', { hl: [60, 60, 8, 3] }) + S('M30 48 Q16 34 26 24 Q34 30 30 38 Q38 34 40 42 Q38 52 30 48 Z', '#e8503a') + S('M110 48 Q124 34 114 24 Q106 30 110 38 Q102 34 100 42 Q102 52 110 48 Z', '#e8503a') + L('M60 52 V40 M80 52 V40', INK, 2.4) + C(60, 38, 6, '#fff', 2) + C(80, 38, 6, '#fff', 2) + C(61, 39, 3, INK) + C(81, 39, 3, INK) + L('M62 76 Q70 82 78 76', INK, 2.2),
  seal: () => S('M22 92 Q20 60 52 56 Q60 36 80 38 Q100 40 102 60 Q120 72 118 92 Z', '#8a98a8', { hl: [70, 46, 8, 4] }) + S('M20 92 L8 82 L10 98 Z', '#8a98a8') + S('M96 80 Q112 84 110 96 Q100 96 94 88 Z', '#7a8898') + face(82, 54, 0.9, 'happy') + C(82, 64, 2.6, INK) + L('M74 66 h-12 M74 69 l-11 3 M90 66 h12 M90 69 l11 3', INK, 1.1),
  dolphin: () => fish({ c: '#6aa8d8', b: '#dcefff', beak: 1, mood: 'happy', s: 1.05, extra: L('M110 30 q-6 6 -2 12', '#fff', 2) }),
  eel: () => L('M18 70 C34 46 50 90 70 66 C88 44 100 80 116 58', INK, 18) + L('M18 70 C34 46 50 90 70 66 C88 44 100 80 116 58', '#e8c830', 13) + L('M24 66 L32 60 L38 70 L48 62', '#4a3a8a', 2.4) + S(E(116, 56, 11, 9), '#e8c830') + C(118, 54, 4.5, '#fff', 1.8) + C(119, 54, 2.2, INK) + L('M96 24 l-6 12 h8 l-6 12', '#ffe14a', 3) + L('M40 26 l-6 12 h8 l-6 12', '#ffe14a', 3),
  turtle: () => S(E(36, 80, 12, 7), '#7cc05a') + S(E(104, 80, 12, 7), '#7cc05a') + S(E(100, 54, 13, 11), '#7cc05a') + face(102, 52, 0.6, 'happy') + S('M28 78 Q30 34 70 32 Q110 34 108 78 Z', '#8a6a3a', { hl: [56, 42, 10, 4] }) + L('M50 78 L56 52 L70 44 L84 52 L90 78 M56 52 L40 64 M84 52 L100 64 M70 44 V34', '#5a4020', 2),
  sub: () => S(RR(56, 20, 8, 22, 2), '#e8c830') + S(RR(56, 20, 20, 8, 3), '#e8c830') + S(E(70, 62, 46, 22), '#f2d040', { hl: [52, 50, 12, 4] }) + S(RR(56, 34, 30, 14, 5), '#f2d040') + [52, 70, 88].map(x => C(x, 62, 6, '#8ad0ff', 2)).join('') + S('M18 62 L8 50 V74 Z', '#c8a020') + face(70, 76, 0.55, 'happy'),
  whale: () => L('M66 24 q-4 -12 -10 -14 M66 24 q4 -12 10 -14 M66 24 V10', '#bfe8ff', 3) + fish({ c: '#3a6ab8', b: '#cfe0ff', fin: false, mood: 'happy', s: 1.35 }),
  abyss: () => [42, 34, 26, 18, 10].map((r, i) => '<ellipse cx="70" cy="58" rx="' + (r * 1.5) + '" ry="' + r + '" fill="' + ['#0d3566', '#14508a', '#1f6aa8', '#2f86d6', '#05030a'][i] + '" stroke="' + INK + '" stroke-width="1.4" transform="rotate(' + (i * 18) + ' 70 58)"/>').join('') + L('M20 58 C40 20 100 20 120 58', '#5fe0ff', 2.4) + L('M120 58 C100 96 40 96 20 58', '#5fe0ff', 2.4),
  shootingstar: () => S('M24 86 L66 56 L72 64 Z', 'rgba(255,230,120,.5)', { flat: true, noline: true }) + S('M80 26 L87 44 L106 44 L91 56 L97 75 L80 64 L63 75 L69 56 L54 44 L73 44 Z', '#ffd24a', { hl: [76, 40, 4, 2] }) + face(80, 52, 0.6, 'happy'),
  astronaut: () => person({ skin: '#f1c7a0', shirt: '#e8eef4', mood: 'happy', hair: hairShort, hc: '#6b4423', extra: '<circle cx="70" cy="48" r="26" fill="rgba(180,230,255,.25)" stroke="' + INK + '" stroke-width="2.4"/><ellipse cx="58" cy="34" rx="7" ry="4" fill="#fff" opacity=".7" transform="rotate(-30 58 34)"/>' + S(RR(58, 80, 24, 12, 2), '#3f6fd8', { flat: true, w: 1.4 }) + C(64, 86, 2, '#e8413a') + C(72, 86, 2, '#ffd24a') }),
  meteor: () => S('M14 18 L84 58 L58 84 Z', 'rgba(255,150,60,.7)', { flat: true, noline: true }) + flame(78, 92, 0.7) + S('M60 46 Q66 34 82 36 Q100 34 104 52 Q110 70 92 80 Q74 88 62 76 Q50 64 60 46 Z', '#8a7a6a', { hl: [72, 44, 7, 3] }) + C(92, 62, 4, '#6a5a4a') + face(80, 58, 0.75, 'angry'),
  wormhole: () => [0, 1, 2, 3, 4, 5].map(k => '<path d="M70 58 m0 -' + (8 + k * 7) + ' a' + (8 + k * 7) + ' ' + (8 + k * 7) + ' 0 1 1 -' + (6 + k * 5) + ' ' + (4 + k * 6) + '" fill="none" stroke="' + ['#fff', '#e8c8ff', '#c98aff', '#9a5af0', '#6a2ad0', '#4a1aa0'][k] + '" stroke-width="5" transform="rotate(' + k * 40 + ' 70 58)"/>').join('') + C(70, 58, 6, '#fff') + sparkle(28, 26, 6, '#fff') + sparkle(112, 92, 7, '#fff'),
  rocket: () => flame(70, 104, 0.7) + S('M54 86 L44 98 L56 96 Z', '#e8413a') + S('M86 86 L96 98 L84 96 Z', '#e8413a') + S('M70 10 Q92 34 88 90 H52 Q48 34 70 10 Z', '#e8eef4', { hl: [62, 40, 3, 12, 0] }) + S('M58 26 Q70 10 82 26 Z', '#e8413a', { flat: true }) + C(70, 48, 9, '#8ad0ff', 2.4) + face(70, 70, 0.6, 'grin'),
  robot: () => L('M70 26 V14', INK, 2.4) + C(70, 12, 4, '#ff5fd0', 1.6) + S(RR(46, 26, 48, 38, 8), '#b8c0cc', { hl: [56, 34, 6, 3] }) + S(RR(42, 66, 56, 34, 8), '#9aa4b0') + S(RR(56, 74, 28, 16, 3), '#5fd0ff', { flat: true, w: 1.6 }) + C(64, 82, 2, '#fff') + C(72, 82, 2, '#ffd24a') + face(70, 42, 0.85, 'flat') + L('M42 74 H28 V90 M98 74 H112 V90', INK, 5),
  saturn: () => '<ellipse cx="70" cy="60" rx="58" ry="15" fill="none" stroke="' + INK + '" stroke-width="9" transform="rotate(-15 70 60)"/><ellipse cx="70" cy="60" rx="58" ry="15" fill="none" stroke="#f2d080" stroke-width="5.6" transform="rotate(-15 70 60)"/>' + S(E(70, 58, 30, 30), '#e8a04a', { hl: [58, 42, 9, 5] }) + L('M44 50 Q70 44 96 50 M42 66 Q70 72 98 66', '#c87a2a', 2) + face(70, 58, 0.85, 'happy') + '<path d="M14 72 Q70 90 126 46" fill="none" stroke="' + INK + '" stroke-width="9"/><path d="M14 72 Q70 90 126 46" fill="none" stroke="#f2d080" stroke-width="5.6"/>',
  sun: () => [...Array(12)].map((_, k) => { const a = k / 12 * Math.PI * 2; return S('M' + f(70 + Math.cos(a - 0.15) * 34) + ' ' + f(58 + Math.sin(a - 0.15) * 34) + ' L' + f(70 + Math.cos(a) * 52) + ' ' + f(58 + Math.sin(a) * 52) + ' L' + f(70 + Math.cos(a + 0.15) * 34) + ' ' + f(58 + Math.sin(a + 0.15) * 34) + 'Z', '#ffb02a', { flat: true, w: 1.6 }); }).join('') + S(E(70, 58, 34, 34), '#ffd24a', { hl: [58, 42, 9, 5] }) + S(RR(48, 46, 18, 11, 4), INK, { flat: true }) + S(RR(74, 46, 18, 11, 4), INK, { flat: true }) + L('M66 50 H74', INK, 2.4) + L('M58 70 Q70 80 82 70', INK, 3),
  timemachine: () => S('M44 18 H96 V26 H44 Z', '#8a5a2e') + S('M44 96 H96 V104 H44 Z', '#8a5a2e') + S('M48 26 H92 Q92 50 74 60 Q92 70 92 96 H48 Q48 70 66 60 Q48 50 48 26 Z', 'rgba(200,235,255,.55)', { hl: [56, 36, 3, 8, 0] }) + S('M56 34 H84 Q82 48 70 56 Q58 48 56 34 Z', '#ffd24a', { flat: true, w: 1.4 }) + S('M58 96 Q70 76 82 96 Z', '#ffd24a', { flat: true, w: 1.4 }) + L('M70 58 V80', '#ffd24a', 2) + [[30, 40], [110, 40], [26, 86], [114, 84]].map(p => C(p[0], p[1], 8, 'none', 3) + L('M' + p[0] + ' ' + (p[1] - 8) + ' v-3 M' + p[0] + ' ' + (p[1] + 8) + ' v3 M' + (p[0] - 8) + ' ' + p[1] + ' h-3 M' + (p[0] + 8) + ' ' + p[1] + ' h3', INK, 2.6)).join(''),
  bottle: () => L('M28 90 Q20 50 44 24', '#fff', 2.4) + '<g transform="rotate(12 70 60)">' + S(RR(50, 34, 40, 66, 12), 'rgba(140,210,255,.65)', { hl: [58, 52, 3, 14, 0] }) + S(RR(58, 18, 24, 18, 4), '#3f8cff') + S(RR(50, 64, 40, 34, 10), 'rgba(80,170,240,.55)', { flat: true, noline: true }) + face(70, 66, 0.85, 'grin') + '</g>',
  rarityroll: () => '<g transform="rotate(-14 50 62)">' + S(RR(26, 40, 44, 44, 9), '#fff', { hl: [36, 48, 6, 3] }) + [[38, 52], [58, 72], [48, 62]].map(p => C(p[0], p[1], 4, '#e8413a')).join('') + '</g><g transform="rotate(16 92 56)">' + S(RR(72, 34, 40, 40, 8), '#ffd24a', { hl: [82, 42, 6, 3] }) + [[82, 44], [102, 44], [82, 64], [102, 64]].map(p => C(p[0], p[1], 3.6, INK)).join('') + '</g>' + sparkle(70, 22, 9, '#fff'),
  snitch: () => person({ skin: '#e8b48c', shirt: '#c8a878', mood: 'happy', look: -1, extra: S('M44 34 Q46 18 70 18 Q94 18 96 34 Z', '#6b4423') + S(RR(36, 32, 68, 7, 3), '#6b4423') + S(RR(50, 30, 40, 4, 0), '#3a2416', { flat: true }) + L('M56 70 L70 104 L84 70', '#8a7050', 2.4) + '<circle cx="104" cy="74" r="11" fill="rgba(200,235,255,.6)" stroke="' + INK + '" stroke-width="3"/>' + L('M96 82 L86 96', '#6b4423', 5) }),
  // ===== tokens
  papercut: () => '<g transform="rotate(-20 70 60)">' + S(E(54, 84, 10, 8), '#e8413a') + S(E(86, 84, 10, 8), '#e8413a') + C(54, 84, 4, '#fff', 1.6) + C(86, 84, 4, '#fff', 1.6) + S('M58 76 L80 20 L84 22 L66 78 Z', '#dfe4ec') + S('M82 76 L60 20 L56 22 L74 78 Z', '#dfe4ec') + '</g>' + face(70, 56, 0.6, 'grin'),
  chick: () => S('M44 74 L52 66 L60 74 L68 66 L76 74 L84 66 L92 74 L96 100 H40 Z', '#fff8ea') + S(E(70, 60, 24, 24), '#ffe14a', { hl: [60, 46, 7, 4] }) + face(70, 56, 0.8, 'happy').replace(/<path d="M[^"]*Q[^"]*" fill="none"[^>]*>/, '') + S('M64 64 L70 72 L76 64 Z', '#ff9a2a'),
  spacebug: () => critter({ c: '#c98aff', b: '#e8d0ff', ears: 'antenna', tip: '#7be07b', belly: 1, s: 0.75, mood: 'grin', extra: L('M44 78 l-10 6 M96 78 l10 6', INK, 3) }),
  coin: () => S(E(70, 58, 34, 34), '#ffd24a', { hl: [56, 42, 9, 5] }) + C(70, 58, 26, 'none', 2) + '<text x="70" y="70" text-anchor="middle" font-family="Lilita One, Arial Black" font-size="32" fill="#c99a1c" stroke="' + INK + '" stroke-width="1.2">K</text>' + sparkle(104, 28, 8, '#fff'),
};
// the ones that share a drawing
D.copier = D.copier; delete D.copierr;
function draw(card) {
  const fn = D[card.id]; ID = card.id.replace(/[^a-z0-9]/gi, ''); N = 0;
  if (!fn) return null;
  try { return fn(); } catch (e) { return null; }
}
window.KCDraw = { draw, has: id => !!D[id] };
})();
