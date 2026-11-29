// Kai Cards: the art. Every card gets its own illustrated scene, drawn as SVG from the card's faction,
// and signed cards get Kai's signature.
(function () {
'use strict';
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
const W = 140, H = 108, cache = {};
const pick = (R, a) => a[Math.floor(R() * a.length)], f1 = n => n.toFixed(1);
function leaf(x, y, s, rot, c1, c2) { return '<g transform="translate(' + f1(x) + ',' + f1(y) + ') rotate(' + f1(rot) + ') scale(' + f1(s) + ')"><path d="M0 0 C 10 -14, 34 -14, 46 0 C 34 14, 10 14, 0 0 Z" fill="' + c1 + '"/><path d="M2 0 L44 0" stroke="' + c2 + '" stroke-width="1.6"/>' + [10, 18, 26, 34].map(k => '<path d="M' + k + ' 0 L' + (k + 6) + ' -7 M' + k + ' 0 L' + (k + 6) + ' 7" stroke="' + c2 + '" stroke-width=".9"/>').join('') + '</g>'; }
const SCENE = {
  off(R) {
    let s = '<rect width="140" height="108" fill="url(#gw)"/>';
    // a window with the city outside
    const wx = R() < 0.5 ? 8 : 78;
    s += '<rect x="' + wx + '" y="10" width="54" height="46" rx="3" fill="url(#gsky)" stroke="#6b4a1e" stroke-width="3"/>';
    let bx = wx + 3; while (bx < wx + 52) { const bw = 5 + R() * 9, bh = 8 + R() * 26; s += '<rect x="' + f1(bx) + '" y="' + f1(56 - bh) + '" width="' + f1(Math.min(bw, wx + 52 - bx)) + '" height="' + f1(bh) + '" fill="#5a6a8a" opacity=".75"/>';
      for (let wy = 58 - bh + 3; wy < 53; wy += 5) for (let wxx = bx + 1.5; wxx < bx + bw - 2 && wxx < wx + 50; wxx += 3.5) if (R() < 0.45) s += '<rect x="' + f1(wxx) + '" y="' + f1(wy) + '" width="1.6" height="2" fill="#ffe9a0"/>'; bx += bw + 1; }
    s += '<path d="M' + (wx + 27) + ' 10 V56 M' + wx + ' 33 H' + (wx + 54) + '" stroke="#6b4a1e" stroke-width="2.5"/>';
    // a clock or a chart on the wall
    const ox = wx < 50 ? 100 : 30;
    if (R() < 0.5) s += '<circle cx="' + ox + '" cy="26" r="12" fill="#fff" stroke="#333" stroke-width="2.5"/><path d="M' + ox + ' 26 L' + ox + ' 18 M' + ox + ' 26 L' + (ox + 6) + ' 29" stroke="#333" stroke-width="2" stroke-linecap="round"/>';
    else s += '<rect x="' + (ox - 15) + '" y="12" width="30" height="24" fill="#fff" stroke="#888" stroke-width="1.5"/><path d="M' + (ox - 12) + ' 32 L' + (ox - 4) + ' 24 L' + (ox + 2) + ' 28 L' + (ox + 12) + ' 15" stroke="#e8413a" stroke-width="2" fill="none"/>';
    // the desk, a plant, papers
    s += '<rect y="80" width="140" height="28" fill="#a06a36"/><rect y="78" width="140" height="5" fill="#c48a4c"/>';
    s += '<rect x="112" y="64" width="14" height="16" rx="2" fill="#d9603a"/>' + leaf(119, 64, 0.32, -110, '#3f9a43', '#2a6a2e') + leaf(119, 64, 0.3, -60, '#4cb04f', '#2a6a2e') + leaf(119, 64, 0.26, -150, '#4cb04f', '#2a6a2e');
    s += '<rect x="10" y="72" width="22" height="8" fill="#fff" stroke="#ccc"/><rect x="12" y="68" width="22" height="8" fill="#fff" stroke="#ccc"/>';
    return s;
  },
  jun(R) {
    let s = '<rect width="140" height="108" fill="url(#gj)"/>';
    s += '<circle cx="' + f1(20 + R() * 100) + '" cy="20" r="13" fill="#fff6b0" opacity=".9"/>';
    for (let k = 0; k < 3; k++) { const y0 = 52 + k * 16, a = 6 + R() * 8; s += '<path d="M0 ' + y0 + ' Q 35 ' + f1(y0 - a) + ' 70 ' + y0 + ' T 140 ' + y0 + ' V108 H0 Z" fill="' + ['#7cc86a', '#4fa64a', '#2f7d36'][k] + '"/>'; }
    for (let k = 0; k < 4; k++) { const x = R() * 140; s += '<path d="M' + f1(x) + ' 0 Q ' + f1(x + 8) + ' 20 ' + f1(x - 2) + ' ' + f1(26 + R() * 18) + '" stroke="#2f6a2a" stroke-width="2" fill="none"/>'; }
    s += leaf(-6, 6, 0.9, 30, '#2f8a3a', '#1c5a24') + leaf(146, 10, 0.9, 150, '#38a046', '#1c5a24') + leaf(-8, 104, 0.8, -35, '#2a7a34', '#1c5a24') + leaf(148, 100, 0.85, -145, '#2f8a3a', '#1c5a24');
    return s;
  },
  kit(R) {
    let s = '<rect width="140" height="108" fill="#fff4ea"/>';
    const c2 = pick(R, ['#f6c9b8', '#cfe6f2', '#f8e1a8']);
    for (let y = 0; y < 76; y += 12) for (let x = 0; x < 140; x += 12) if (((x + y) / 12) % 2 === 0) s += '<rect x="' + x + '" y="' + y + '" width="12" height="12" fill="' + c2 + '"/>';
    s += '<rect y="76" width="140" height="32" fill="#b5523b"/><rect y="74" width="140" height="5" fill="#d9775d"/>';
    // a pot with steam, or a pan
    const px = R() < 0.5 ? 22 : 104;
    s += '<rect x="' + (px - 14) + '" y="58" width="28" height="18" rx="3" fill="#555"/><rect x="' + (px - 17) + '" y="56" width="34" height="5" rx="2" fill="#777"/>';
    for (let k = 0; k < 3; k++) s += '<path d="M' + (px - 7 + k * 7) + ' 52 q -5 -8 0 -14 q 5 -6 0 -14" stroke="#fff" stroke-width="2.4" fill="none" opacity=".75"/>';
    // hanging spoons
    const hx = px < 70 ? 96 : 36;
    s += '<path d="M' + (hx - 14) + ' 6 H' + (hx + 18) + '" stroke="#555" stroke-width="2"/>';
    for (let k = 0; k < 3; k++) s += '<path d="M' + (hx - 8 + k * 10) + ' 6 v18" stroke="#888" stroke-width="2"/><ellipse cx="' + (hx - 8 + k * 10) + '" cy="27" rx="3.5" ry="5" fill="#999"/>';
    return s;
  },
  deep(R) {
    let s = '<rect width="140" height="108" fill="url(#gd)"/>';
    for (let k = 0; k < 4; k++) { const x = R() * 140; s += '<path d="M' + f1(x) + ' 0 L' + f1(x + 14) + ' 0 L' + f1(x + 40) + ' 108 L' + f1(x + 18) + ' 108 Z" fill="#fff" opacity=".07"/>'; }
    s += '<path d="M0 96 Q 35 88 70 96 T 140 94 V108 H0 Z" fill="#d9c08a"/>';
    for (let k = 0; k < 5; k++) { const x = 6 + R() * 128, h = 18 + R() * 30; s += '<path d="M' + f1(x) + ' 100 q 8 ' + f1(-h / 3) + ' 0 ' + f1(-h / 1.6) + ' q -8 ' + f1(-h / 3) + ' 0 ' + f1(-h / 2.6) + '" stroke="' + pick(R, ['#2fae6a', '#1f8a5a', '#3cbf7a']) + '" stroke-width="4" fill="none" stroke-linecap="round"/>'; }
    for (let k = 0; k < 9; k++) { const r = 1.5 + R() * 4; s += '<circle cx="' + f1(R() * 140) + '" cy="' + f1(R() * 90) + '" r="' + f1(r) + '" fill="rgba(255,255,255,.15)" stroke="rgba(255,255,255,.7)" stroke-width=".8"/>'; }
    return s;
  },
  cos(R) {
    let s = '<rect width="140" height="108" fill="url(#gc)"/>';
    s += '<circle cx="' + f1(R() * 140) + '" cy="' + f1(R() * 108) + '" r="40" fill="url(#neb1)"/><circle cx="' + f1(R() * 140) + '" cy="' + f1(R() * 108) + '" r="34" fill="url(#neb2)"/>';
    for (let k = 0; k < 40; k++) s += '<circle cx="' + f1(R() * 140) + '" cy="' + f1(R() * 108) + '" r="' + f1(0.3 + R() * 1.1) + '" fill="#fff" opacity="' + f1(0.4 + R() * 0.6) + '"/>';
    const px = R() < 0.5 ? 22 : 118, py = 18 + R() * 20, pc = pick(R, ['#ff9a5a', '#5ad0ff', '#c98aff', '#ffd24a']);
    s += '<circle cx="' + f1(px) + '" cy="' + f1(py) + '" r="12" fill="' + pc + '"/><circle cx="' + f1(px - 3) + '" cy="' + f1(py - 3) + '" r="12" fill="#fff" opacity=".15"/><ellipse cx="' + f1(px) + '" cy="' + f1(py) + '" rx="21" ry="5" fill="none" stroke="#fff" stroke-width="1.6" opacity=".7" transform="rotate(-18 ' + f1(px) + ' ' + f1(py) + ')"/>';
    return s;
  },
  neu(R) {   // kai.fun classics: a party of confetti
    let s = '<rect width="140" height="108" fill="url(#gn)"/>';
    for (let k = 0; k < 9; k++) { const x = R() * 140; s += '<path d="M' + f1(x) + ' 0 L' + f1(x + 10) + ' 0 L' + f1(x + 30) + ' 108 L' + f1(x + 18) + ' 108 Z" fill="#fff" opacity=".12"/>'; }
    for (let k = 0; k < 26; k++) s += '<rect x="' + f1(R() * 140) + '" y="' + f1(R() * 108) + '" width="4" height="7" rx="1" fill="' + pick(R, ['#ff5f7e', '#5fd0ff', '#7be07b', '#c98aff', '#ff9a3a']) + '" transform="rotate(' + f1(R() * 180) + ')" opacity=".85"/>';
    s += '<rect x="4" y="88" width="132" height="20" fill="#2a1d14" opacity=".2"/>';
    return s;
  }
};
const DEFS = '<defs><linearGradient id="gw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe9b6"/><stop offset="1" stop-color="#efcf7a"/></linearGradient><linearGradient id="gsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd0ff"/><stop offset="1" stop-color="#ffe0b0"/></linearGradient>' +
  '<linearGradient id="gj" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cdf6ff"/><stop offset="1" stop-color="#a8e88a"/></linearGradient><linearGradient id="gd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fc0ee"/><stop offset="1" stop-color="#0d3566"/></linearGradient>' +
  '<linearGradient id="gc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1a0b3d"/><stop offset="1" stop-color="#3d1a7a"/></linearGradient><radialGradient id="neb1"><stop offset="0" stop-color="#ff5fd0" stop-opacity=".55"/><stop offset="1" stop-color="#ff5fd0" stop-opacity="0"/></radialGradient>' +
  '<radialGradient id="neb2"><stop offset="0" stop-color="#5fb0ff" stop-opacity=".5"/><stop offset="1" stop-color="#5fb0ff" stop-opacity="0"/></radialGradient><linearGradient id="gn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6c0"/><stop offset="1" stop-color="#c9a24a"/></linearGradient>' +
  '<radialGradient id="glowS"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".4" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>';
const ACCENT = { off: '#ffb020', jun: '#7cff6a', kit: '#ff6a3a', deep: '#5fe0ff', cos: '#d38aff', neu: '#ffd24a' };
// Kai's signature (a quick handwritten "Kai" and a swoosh)
const SIG = '<g transform="translate(78,76) rotate(-8)" fill="none" stroke-linecap="round" stroke-linejoin="round">' +
  '<g stroke="#fff" stroke-width="4.6" opacity=".9"><path d="M5 2 L4 24 M17 4 Q 9 12 5 14 Q 11 16 19 24 M31 14 Q 24 9 22 16 Q 21 23 27 21 Q 31 19 31 13 L 32 23 M38 13 L 38 23 M2 28 Q 30 21 58 26"/></g>' +
  '<g stroke="#1a1430" stroke-width="2.2"><path d="M5 2 L4 24 M17 4 Q 9 12 5 14 Q 11 16 19 24 M31 14 Q 24 9 22 16 Q 21 23 27 21 Q 31 19 31 13 L 32 23 M38 13 L 38 23 M2 28 Q 30 21 58 26"/></g>' +
  '<circle cx="38.5" cy="8.5" r="2.2" fill="#1a1430" stroke="#fff" stroke-width="1"/></g>';
function art(card, signed) {
  const key = card.id + (signed ? '*' : ''); if (cache[key]) return cache[key];
  const R = rng(hash(card.id)); let s = SCENE[card.f] ? SCENE[card.f](R) : SCENE.neu(R);
  const acc = ACCENT[card.f] || '#fff';
  if (card.type === 'spell') {   // a magic burst behind the spell
    s += '<circle cx="70" cy="56" r="44" fill="url(#glowS)" opacity=".8"/>';
    for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2, a2 = a + 0.12; s += '<path d="M70 56 L' + f1(70 + Math.cos(a) * 80) + ' ' + f1(56 + Math.sin(a) * 80) + ' L' + f1(70 + Math.cos(a2) * 80) + ' ' + f1(56 + Math.sin(a2) * 80) + ' Z" fill="' + acc + '" opacity=".22"/>'; }
  } else s += '<ellipse cx="70" cy="' + (card.f === 'deep' ? 92 : 86) + '" rx="30" ry="6.5" fill="rgba(0,0,0,.3)"/>';
  if (card.r === 'L') s += '<circle cx="70" cy="56" r="38" fill="url(#glowS)" opacity=".55"/>';
  const size = card.type === 'spell' ? 54 : card.r === 'L' ? 64 : 58;
  const drawn = window.KCDraw && window.KCDraw.draw(card);
  if (drawn) s += '<g style="filter:drop-shadow(0 3px 2px rgba(0,0,0,.4))">' + drawn + '</g>';
  else s += '<text x="70" y="' + (card.type === 'spell' ? 76 : 82) + '" font-size="' + size + '" text-anchor="middle" font-family="Lilita One, Arial Black" fill="#fff" stroke="#1a1430" stroke-width="3" paint-order="stroke" style="filter:drop-shadow(0 3px 2px rgba(0,0,0,.45))">' + card.name.charAt(0) + '</text>';
  if (signed) s += SIG;
  return cache[key] = '<svg viewBox="0 0 140 108" preserveAspectRatio="xMidYMid slice" width="100%" height="100%">' + DEFS + s + '</svg>';
}
window.KCArt = { art, SIG };
})();
