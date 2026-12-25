// geekchess_art.js — the pictures of Geek Chess's wiki pages (./geekchess.js). The game draws its pieces and boards in code
// (/geekchess/js/draw.js) and has no picture of a badge, a gambit or a relic: so each of those gets a SCENE here, what it
// does in three squares and a few signs, drawn with the game's own pieces. Boards are the game's own view of a match its
// own engine set up.
import * as E from '/geekchess/js/engine.js';
import { PIECES } from '/geekchess/js/content/pieces.js';
import { UNITS } from '/geekchess/js/content/units.js';
import { RULESETS } from '/geekchess/js/content/rulesets.js';
import { drawPiece, makeView, THEMES } from '/geekchess/js/draw.js';

const FONT = 'm6x11, monospace';
/** The font the pictures are lettered in must be there before the first one is drawn. */
export const ready = () => Promise.race([document.fonts.load('20px m6x11'), new Promise((ok) => setTimeout(ok, 4000))]).catch(() => {});
/** The colours of the special squares (as draw.js has them; it does not lend them out). */
export const SQUARE = { gilded: '#f2c94c', aegis: '#5aa9e6', halo: '#c79bff', snare: '#5bbf6a', mirror: '#9fe7f5', hex: '#7a3fb0', spring: '#7fd1a0', pit: '#2b2b30', purse: '#e0b040', frost: '#bfe8ff', wall: '#6b6f7a', commission: '#ff9f5a', duck: '#f4d03f', water: '#3a8fd8' };
export const FRAME = { common: '#4bc292', uncommon: '#5aa9e6', rare: '#5aa9e6', epic: '#a978e0', legendary: '#f2c94c', boss: '#ff6452', special: '#ff9f5a', none: '#5d6a70' };
/** Each ruleset's board has a look of its own in the wiki, so a picture says which one it is from. */
export const LOOK = { passant: 0, rook: 1, gambit: 2, usurp: 3 };

function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
/** A canvas of w x h (drawn at twice that, so it is sharp on a phone). */
export function cv(w, h, cls, draw, label) {
  const el = document.createElement('canvas'); el.width = w * 2; el.height = h * 2; el.className = 'gw-cv ' + (cls || '');
  el.setAttribute('role', 'img'); if (label) el.setAttribute('aria-label', label);
  const c = el.getContext('2d'); c.scale(2, 2); draw(c, w, h);
  return el;
}

// ---------------------------------------------------------------- signs
const DARK = '#14181c', WHITE = '#ffffff';
const say = (c, text, x, y, size, color = WHITE, align = 'center') => { c.font = `${size}px ${FONT}`; c.textAlign = align; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = DARK; c.lineWidth = Math.max(2, size / 6); c.strokeText(text, x, y); c.fillStyle = color; c.fillText(text, x, y); };
const star = (c, x, y, r, n, inner, fill) => { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i / n * Math.PI - Math.PI / 2, q = i % 2 ? r * inner : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fillStyle = fill; c.fill(); };
const ICON = {
  coin(c, x, y, r) { c.fillStyle = '#b5811c'; c.beginPath(); c.arc(x, y + 1.5, r, 0, 7); c.fill(); c.fillStyle = '#f2c94c'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = '#ffe9a6'; c.lineWidth = 1.4; c.beginPath(); c.arc(x, y, r * 0.66, 0, 7); c.stroke(); c.fillStyle = '#8a5f10'; c.fillRect(x - 1, y - r * 0.4, 2, r * 0.8); },
  bolt(c, x, y, r) { c.fillStyle = '#7ee0ff'; c.strokeStyle = DARK; c.lineWidth = 1.5; c.beginPath(); for (const [a, b] of [[0.25, -1.1], [-0.65, 0.15], [-0.05, 0.15], [-0.3, 1.1], [0.65, -0.25], [0.05, -0.25]]) c.lineTo(x + a * r, y + b * r); c.closePath(); c.stroke(); c.fill(); },
  flask(c, x, y, r) { c.fillStyle = '#dfe6ea'; c.fillRect(x - r * 0.28, y - r, r * 0.56, r * 0.8); c.beginPath(); c.arc(x, y + r * 0.25, r * 0.78, 0, 7); c.fill(); c.fillStyle = '#e36bd0'; c.beginPath(); c.arc(x, y + r * 0.25, r * 0.6, 0, Math.PI); c.fill(); c.fillStyle = '#8f5a2c'; c.fillRect(x - r * 0.34, y - r * 1.15, r * 0.68, r * 0.35); },
  die(c, x, y, r) { c.fillStyle = WHITE; rr(c, x - r * 0.85, y - r * 0.85, r * 1.7, r * 1.7, r * 0.35); c.fill(); c.fillStyle = '#c0392b'; for (const [a, b] of [[-0.42, -0.42], [0, 0], [0.42, 0.42], [-0.42, 0.42], [0.42, -0.42]]) { c.beginPath(); c.arc(x + a * r, y + b * r, r * 0.17, 0, 7); c.fill(); } },
  wait(c, x, y, r) { c.fillStyle = '#c99a5b'; c.fillRect(x - r * 0.75, y - r, r * 1.5, r * 0.28); c.fillRect(x - r * 0.75, y + r * 0.72, r * 1.5, r * 0.28); c.fillStyle = '#dff3fb'; c.beginPath(); c.moveTo(x - r * 0.55, y - r * 0.72); c.lineTo(x + r * 0.55, y - r * 0.72); c.lineTo(x - r * 0.55, y + r * 0.72); c.lineTo(x + r * 0.55, y + r * 0.72); c.closePath(); c.fill(); c.fillStyle = '#f2c94c'; c.beginPath(); c.moveTo(x, y + r * 0.1); c.lineTo(x + r * 0.45, y + r * 0.72); c.lineTo(x - r * 0.45, y + r * 0.72); c.fill(); },
  again(c, x, y, r) { c.strokeStyle = '#5efd65'; c.lineWidth = r * 0.38; c.beginPath(); c.arc(x, y, r * 0.66, -0.9, 3.9); c.stroke(); c.fillStyle = '#5efd65'; c.beginPath(); c.moveTo(x + r * 0.05, y - r * 1.05); c.lineTo(x + r * 0.95, y - r * 0.62); c.lineTo(x + r * 0.2, y - r * 0.02); c.fill(); },
  skip(c, x, y, r) { c.fillStyle = '#ff6452'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = WHITE; c.lineWidth = r * 0.34; c.beginPath(); c.moveTo(x - r * 0.5, y); c.lineTo(x + r * 0.5, y); c.stroke(); },
  heart(c, x, y, r) { c.fillStyle = '#ff5a6e'; c.strokeStyle = DARK; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y + r); c.bezierCurveTo(x - r * 1.7, y - r * 0.2, x - r * 0.8, y - r * 1.3, x, y - r * 0.4); c.bezierCurveTo(x + r * 0.8, y - r * 1.3, x + r * 1.7, y - r * 0.2, x, y + r); c.stroke(); c.fill(); },
  gambit(c, x, y, r) { c.save(); c.translate(x, y); c.rotate(-0.12); c.fillStyle = DARK; rr(c, -r * 0.75, -r * 1.05, r * 1.5, r * 2.1, r * 0.25); c.fill(); c.fillStyle = '#a978e0'; rr(c, -r * 0.62, -r * 0.92, r * 1.24, r * 1.84, r * 0.2); c.fill(); star(c, 0, 0, r * 0.5, 4, 0.4, WHITE); c.restore(); },
};
/** The signs above the squares, one after the other. Returns nothing: they are centred on the picture. */
function pills(c, spec, W, y, k = 1) {
  const list = spec.match(/t:[^;]+;?|\S+/g) || [], parts = [];
  const H = 24 * k, R = 8 * k, fs = 18 * k;
  c.font = `${fs}px ${FONT}`;
  const text = (s) => c.measureText(s).width;
  for (const raw of list) {
    const p = raw.replace(/;$/, '');
    let m;
    if (p === '>') parts.push({ w: 14 * k, bare: 1, draw: (x) => { c.fillStyle = WHITE; c.beginPath(); c.moveTo(x + 3 * k, y - 6 * k); c.lineTo(x + 12 * k, y); c.lineTo(x + 3 * k, y + 6 * k); c.fill(); } });
    else if ((m = /^\$(-?)(\d+)$/.exec(p))) { const s = (m[1] ? '-' : '+') + m[2]; parts.push({ w: 26 * k + text(s), draw: (x) => { ICON.coin(c, x + 12 * k, y, R); say(c, s, x + 22 * k, y, fs, m[1] ? '#ff8f80' : '#ffe08a', 'left'); } }); }
    else if ((m = /^E(-?)(\d+)$/.exec(p))) { const s = m[2] === '99' ? 'Lots' : m[2] === '0' ? '0' : (m[1] ? '-' : '+') + m[2]; parts.push({ w: 24 * k + text(s), draw: (x) => { ICON.bolt(c, x + 11 * k, y, R); say(c, s, x + 20 * k, y, fs, m[1] ? '#ff8f80' : '#bdf0ff', 'left'); } }); }
    else if ((m = /^d(\d+)$/.exec(p))) { const s = '1 in ' + m[1]; parts.push({ w: 26 * k + text(s), draw: (x) => { ICON.die(c, x + 12 * k, y, R); say(c, s, x + 23 * k, y, fs, WHITE, 'left'); } }); }
    else if ((m = /^S:(.)(h?)$/.exec(p))) parts.push({ w: 34 * k, draw: (x) => { say(c, '+', x + 8 * k, y, fs, '#5efd65'); if (m[1] === '?') say(c, '?', x + 22 * k, y, fs * 1.2, '#ffe08a'); else drawPiece(c, m[1], 0, x + 22 * k, y + 10 * k, 17 * k, m[2] ? { alpha: 0.5, flat: 1 } : { flat: 1 }); } });
    else if (p === 'skip') parts.push({ w: 26 * k + text('Their turn'), draw: (x) => { ICON.skip(c, x + 12 * k, y, R); say(c, 'Their turn', x + 23 * k, y, fs, WHITE, 'left'); } });
    else if (p === 'again') parts.push({ w: 26 * k + text('Again'), draw: (x) => { ICON.again(c, x + 12 * k, y, R); say(c, 'Again', x + 23 * k, y, fs, WHITE, 'left'); } });
    else if (p === 'wait') parts.push({ w: 24 * k + text('Wait'), draw: (x) => { ICON.wait(c, x + 11 * k, y, R); say(c, 'Wait', x + 21 * k, y, fs, WHITE, 'left'); } });
    else if (p === 'F' || p === 'H' || p === 'G') parts.push({ w: 24 * k, draw: (x) => ICON[{ F: 'flask', H: 'heart', G: 'gambit' }[p]](c, x + 12 * k, y, R) });
    else { const s = p.replace(/^t:/, ''); parts.push({ w: 14 * k + text(s), draw: (x) => say(c, s, x + 7 * k, y, fs, WHITE, 'left') }); }
  }
  const gap = 5 * k, total = parts.reduce((n, p) => n + p.w, 0) + gap * (parts.length - 1);
  if (total > W - 12 && k > 0.6) return pills(c, spec, W, y, k * Math.max(0.6, (W - 12) / total));
  let x = (W - total) / 2;
  for (const p of parts) {
    if (!p.bare) { c.fillStyle = 'rgba(10,14,18,0.82)'; rr(c, x, y - H / 2, p.w, H, 7 * k); c.fill(); c.strokeStyle = 'rgba(255,255,255,0.18)'; c.lineWidth = 1; c.stroke(); }
    p.draw(x); x += p.w + gap;
  }
}

// ---------------------------------------------------------------- squares and what stands on them
const LETTER = { A: 'archer', D: 'dragonking', V: 'vampire', U: 'buffalo', C: 'camel' };
/** Things that are no piece: * a duck, O a boulder, = a crate, ~ a well, # a gambit, ? something at random. */
const THING = {
  '*'(c, x, y, s) { c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(x + s * 0.05, y, s * 0.36, s * 0.1, 0, 0, 7); c.fill(); c.strokeStyle = DARK; c.lineWidth = s * 0.045; c.fillStyle = '#f4d03f'; c.beginPath(); c.ellipse(x, y - s * 0.24, s * 0.36, s * 0.23, 0, 0, 7); c.stroke(); c.fill(); c.beginPath(); c.arc(x + s * 0.16, y - s * 0.56, s * 0.19, 0, 7); c.stroke(); c.fill(); c.fillStyle = '#ff9f3a'; c.beginPath(); c.ellipse(x + s * 0.4, y - s * 0.53, s * 0.12, s * 0.055, 0, 0, 7); c.stroke(); c.fill(); c.fillStyle = DARK; c.beginPath(); c.arc(x + s * 0.2, y - s * 0.61, s * 0.035, 0, 7); c.fill(); c.strokeStyle = '#d3a81c'; c.beginPath(); c.arc(x - s * 0.08, y - s * 0.28, s * 0.14, 0.3, 2.6); c.stroke(); },
  O(c, x, y, s) { c.fillStyle = '#8b8f98'; c.strokeStyle = DARK; c.lineWidth = s * 0.05; c.beginPath(); c.arc(x, y - s * 0.42, s * 0.44, 0, 7); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.arc(x - s * 0.14, y - s * 0.56, s * 0.18, 0, 7); c.fill(); c.fillStyle = 'rgba(0,0,0,.25)'; for (const [a, b, r] of [[0.18, -0.3, 0.08], [-0.1, -0.24, 0.06], [0.12, -0.62, 0.05]]) { c.beginPath(); c.arc(x + a * s, y + b * s, r * s, 0, 7); c.fill(); } },
  '='(c, x, y, s) { c.fillStyle = '#a8713c'; c.strokeStyle = DARK; c.lineWidth = s * 0.05; c.fillRect(x - s * 0.42, y - s * 0.72, s * 0.84, s * 0.72); c.strokeRect(x - s * 0.42, y - s * 0.72, s * 0.84, s * 0.72); c.strokeStyle = '#6f4720'; c.beginPath(); c.moveTo(x - s * 0.42, y - s * 0.48); c.lineTo(x + s * 0.42, y - s * 0.48); c.moveTo(x - s * 0.42, y - s * 0.24); c.lineTo(x + s * 0.42, y - s * 0.24); c.stroke(); c.fillStyle = '#f2c94c'; rr(c, x - s * 0.1, y - s * 0.46, s * 0.2, s * 0.2, 2); c.fill(); c.strokeStyle = '#f2c94c'; c.beginPath(); c.arc(x, y - s * 0.46, s * 0.08, Math.PI, 0); c.stroke(); },
  '~'(c, x, y, s) { c.fillStyle = '#7d8590'; c.strokeStyle = DARK; c.lineWidth = s * 0.05; c.fillRect(x - s * 0.4, y - s * 0.4, s * 0.8, s * 0.4); c.strokeRect(x - s * 0.4, y - s * 0.4, s * 0.8, s * 0.4); c.fillStyle = '#3a8fd8'; c.beginPath(); c.ellipse(x, y - s * 0.4, s * 0.4, s * 0.12, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#6f4720'; c.fillRect(x - s * 0.38, y - s * 1, s * 0.07, s * 0.6); c.fillRect(x + s * 0.31, y - s * 1, s * 0.07, s * 0.6); c.fillStyle = '#c0503c'; c.beginPath(); c.moveTo(x - s * 0.52, y - s * 0.98); c.lineTo(x, y - s * 1.28); c.lineTo(x + s * 0.52, y - s * 0.98); c.closePath(); c.fill(); c.stroke(); },
  '#'(c, x, y, s) { ICON.gambit(c, x, y - s * 0.5, s * 0.46); },
  '?'(c, x, y, s) { c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(x, y, s * 0.3, s * 0.09, 0, 0, 7); c.fill(); say(c, '?', x, y - s * 0.5, s * 1.05, '#ffe08a'); },
};
function tile(c, x, y, w, h, light, T, terrain) {
  const g = w * 0.07, r = w * 0.14, d = w * 0.09;
  c.fillStyle = light ? T.lightSide : T.side; rr(c, x + g / 2, y + g / 2 + d, w - g, h - g, r); c.fill();
  c.fillStyle = light ? T.light : T.dark; rr(c, x + g / 2, y + g / 2, w - g, h - g, r); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.14)'; rr(c, x + g / 2 + 1, y + g / 2 + 1, w - g - 2, (h - g) * 0.2, r * 0.6); c.fill();
  if (terrain) { c.globalAlpha = 0.72; c.fillStyle = SQUARE[terrain] || WHITE; rr(c, x + g * 1.6, y + g * 1.6, w - g * 3.2, h - g * 3.2, r * 0.7); c.fill(); c.globalAlpha = 1; }
}
/** What has happened to a piece: drawn under it (before) or over it. */
function under(c, m, x, y, s) {
  if (m.includes('g')) { c.fillStyle = 'rgba(255,214,79,0.75)'; c.beginPath(); c.ellipse(x, y, s * 0.46, s * 0.15, 0, 0, 7); c.fill(); }
  if (m.includes('s')) { c.strokeStyle = '#5ab8ff'; c.lineWidth = s * 0.07; c.beginPath(); c.ellipse(x, y, s * 0.47, s * 0.16, 0, 0, 7); c.stroke(); }
  if (m.includes('n')) { c.strokeStyle = '#0fcdff'; c.lineWidth = s * 0.07; c.beginPath(); c.ellipse(x, y, s * 0.47, s * 0.16, 0, 0, 7); c.stroke(); }
}
function over(c, m, x, y, s) {
  const top = y - s * 1.18;
  if (m.includes('g')) for (const [a, b, r] of [[-0.4, -0.8, 0.13], [0.42, -0.45, 0.1], [0.3, -1.06, 0.08]]) star(c, x + a * s, y + b * s, r * s, 4, 0.35, '#ffe98a');
  if (m.includes('s')) { c.fillStyle = 'rgba(90,184,255,.22)'; c.strokeStyle = 'rgba(150,215,255,.9)'; c.lineWidth = s * 0.035; c.beginPath(); c.ellipse(x, y - s * 0.52, s * 0.5, s * 0.7, 0, 0, 7); c.fill(); c.stroke(); }
  if (m.includes('o')) { c.strokeStyle = '#ffdc78'; c.lineWidth = s * 0.07; c.beginPath(); c.ellipse(x, top - s * 0.1, s * 0.24, s * 0.08, 0, 0, 7); c.stroke(); }
  if (m.includes('z')) { c.fillStyle = 'rgba(150,220,255,.5)'; c.strokeStyle = '#e4f6ff'; c.lineWidth = s * 0.03; rr(c, x - s * 0.46, y - s * 1.16, s * 0.92, s * 1.26, s * 0.12); c.fill(); c.stroke(); c.beginPath(); c.moveTo(x - s * 0.3, y - s * 0.9); c.lineTo(x - s * 0.1, y - s * 1.05); c.moveTo(x + s * 0.1, y - s * 0.1); c.lineTo(x + s * 0.32, y - s * 0.3); c.stroke(); }
  if (m.includes('a')) { c.strokeStyle = '#ffb347'; c.lineWidth = s * 0.04; for (const a of [0.5, -0.5]) { c.save(); c.translate(x, y - s * 0.5); c.rotate(a); c.beginPath(); c.ellipse(0, 0, s * 0.56, s * 0.2, 0, 0, 7); c.stroke(); c.restore(); } c.fillStyle = '#ffe08a'; c.beginPath(); c.arc(x + s * 0.46, y - s * 0.72, s * 0.07, 0, 7); c.fill(); }
  if (m.includes('u')) { c.strokeStyle = '#ff6452'; c.lineWidth = s * 0.05; c.lineJoin = 'miter'; c.beginPath(); for (const [i, [a, b]] of [[-0.06, -0.86], [0.09, -0.66], [-0.09, -0.5], [0.1, -0.3], [-0.02, -0.1]].entries()) c[i ? 'lineTo' : 'moveTo'](x + a * s, y + b * s); c.stroke(); }
  if (m.includes('y')) ICON.heart(c, x + s * 0.36, y - s * 0.98, s * 0.14);
  if (m.includes('e')) { c.fillStyle = '#ff4d4d'; c.strokeStyle = DARK; c.lineWidth = s * 0.035; c.beginPath(); c.moveTo(x, top - s * 0.26); c.lineTo(x + s * 0.13, top - s * 0.1); c.lineTo(x, top + s * 0.06); c.lineTo(x - s * 0.13, top - s * 0.1); c.closePath(); c.fill(); c.stroke(); }
  if (m.includes('i')) { c.fillStyle = 'rgba(120,210,60,.42)'; c.beginPath(); c.ellipse(x, y - s * 0.52, s * 0.46, s * 0.68, 0, 0, 7); c.fill(); }
  if (m.includes('m')) ICON.coin(c, x + s * 0.34, y - s * 0.98, s * 0.15);
  if (m.includes('x')) { c.globalAlpha = 0.92; star(c, x, y - s * 0.5, s * 0.52, 9, 0.5, '#ff6452'); star(c, x, y - s * 0.5, s * 0.32, 9, 0.5, '#ffe98a'); c.globalAlpha = 1; }
  if (m.includes('+')) for (const [a, b, r] of [[-0.44, -0.98, 0.14], [0.46, -0.84, 0.11], [0.36, -0.14, 0.09], [-0.42, -0.24, 0.09]]) star(c, x + a * s, y + b * s, r * s, 4, 0.3, '#d8ffd9');
}
/** One square's words: [things][:marks][@terrain]; '-' no square, '.' an empty one; a piece after '-' is falling. */
function stand(c, tok, x, y, s) {
  const [, body, marks = ''] = /^([^:@]*)(?::([^@]*))?/.exec(tok);
  const ch = body.replace(/^-/, '');
  if (!ch || ch === '.') { if (marks) over(c, marks, x, y, s); return; }
  under(c, marks, x, y, s);
  if (THING[ch]) THING[ch](c, x, y, s);
  else { const mine = ch === ch.toUpperCase(), U = ch.toUpperCase(); drawPiece(c, LETTER[U] || U, mine ? 0 : 1, x, y, s, /[hc]/.test(marks) ? { alpha: 0.5 } : marks.includes('x') ? { alpha: 0.45 } : {}); }
  if (marks.includes('c')) { c.save(); c.setLineDash([4, 4]); c.strokeStyle = '#d9c4ff'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(x, y - s * 0.52, s * 0.48, s * 0.68, 0, 0, 7); c.stroke(); c.restore(); }
  over(c, marks, x, y, s);
}
function arrow(c, x0, x1, y, kind, s) {
  const dir = Math.sign(x1 - x0), a = x0 + dir * s * 0.34, b = x1 - dir * s * 0.42, col = kind === 'x' ? '#ff6452' : kind === '=' ? '#ff3b3b' : '#fdd9fe';
  if (kind === '=') { for (const [w, k] of [[9, 'rgba(255,59,59,.35)'], [4, '#ff3b3b'], [1.6, WHITE]]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.moveTo(a, y); c.lineTo(x1, y); c.stroke(); } return; }
  const top = y - s * 0.42, head = s * 0.17, ang = Math.atan2(y - top, (b - (a + b) / 2));
  for (const [w, k] of [[8.5, DARK], [4.5, col]]) {
    c.strokeStyle = k; c.fillStyle = k; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(a, y); c.quadraticCurveTo((a + b) / 2, top, b - Math.cos(ang) * head * 0.7, y - Math.sin(ang) * head * 0.7); c.stroke();
    c.beginPath(); c.moveTo(b, y); c.lineTo(b - Math.cos(ang - 0.55) * head * 1.5, y - Math.sin(ang - 0.55) * head * 1.5); c.lineTo(b - Math.cos(ang + 0.55) * head * 1.5, y - Math.sin(ang + 0.55) * head * 1.5); c.closePath(); if (k === DARK) { c.lineWidth = 4; c.stroke(); } c.fill();
  }
}
/** A scene. spec: 'squares|arrows|signs' (see SCENES in ./geekchess_scenes.js). */
export function scene(spec, { theme = 0, frame = FRAME.none, big, label } = {}) {
  const [cells, arrows = '', signs = ''] = spec.split('|'), T = THEMES[theme], dark = cells.startsWith('!'), toks = cells.replace(/^!/, '').trim().split(/\s+/);
  return cv(264, 160, 'gw-scn' + (big ? ' big' : ''), (c, W, H) => {
    c.fillStyle = frame; rr(c, 0, 0, W, H, 12); c.fill();
    const bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, T.back); bg.addColorStop(1, '#12181c'); c.fillStyle = bg; rr(c, 3, 3, W - 6, H - 6, 10); c.fill();
    const w = Math.min(74, (W - 18) / toks.length), h = w * 0.8, x0 = (W - w * toks.length) / 2, y = H - h - 18, s = w * 0.78, cx = (i) => x0 + (i + 0.5) * w, base = y + h * 0.78;
    toks.forEach((t, i) => { if (!/^-/.test(t)) tile(c, x0 + i * w, y, w, h, (i % 2 === 0) !== dark, T, (/@(\w+)/.exec(t) || [])[1]); else { c.fillStyle = 'rgba(0,0,0,.45)'; rr(c, x0 + i * w + 4, y + 4, w - 8, h - 4, 8); c.fill(); } });
    toks.forEach((t, i) => { const fall = /^-./.test(t); if (fall) { c.save(); c.translate(cx(i), base + h * 0.1); c.rotate(0.45); c.globalAlpha = 0.85; stand(c, t, 0, 0, s * 0.8); c.restore(); } else stand(c, t, cx(i), base, s); });
    for (const m of arrows.matchAll(/(\d)([>x=])(\d)/g)) arrow(c, cx(+m[1]), cx(+m[3]), base - s * 0.62, m[2], s);
    if (signs.trim()) pills(c, signs.trim(), W, 21);
  }, label);
}

/** One piece, on a square of its ruleset's board. */
export function piece(type, { side = 0, theme = 0, size = 92, label, marks = '', bare } = {}) {
  return cv(size, size * 1.12, 'gw-pc', (c, W, H) => {
    if (!bare) tile(c, W * 0.06, H * 0.52, W * 0.88, H * 0.42, true, THEMES[theme]);
    under(c, marks, W / 2, H * 0.84, W * 0.62); drawPiece(c, type, side, W / 2, H * 0.84, W * 0.62, /[hc]/.test(marks) ? { alpha: 0.5 } : {}); over(c, marks, W / 2, H * 0.84, W * 0.62);
  }, label || (PIECES[type] || {}).name);
}

// ---------------------------------------------------------------- the Usurper-like run's cards
function ucardAt(c, x, y, w, o) {
  const h = w * 1.36, line = o.elite ? '#ff6452' : o.promo ? '#fbfe7d' : '#565a66';
  if (o.gone) c.globalAlpha = 0.4;
  c.fillStyle = line; rr(c, x, y, w, h, w * 0.12); c.fill(); c.fillStyle = '#2a2c33'; rr(c, x + 2.5, y + 2.5, w - 5, h - 5, w * 0.1); c.fill();
  c.fillStyle = 'rgba(126,224,255,.09)'; rr(c, x + w * 0.12, y + h * 0.24, w * 0.76, h * 0.52, 5); c.fill();
  drawPiece(c, o.type, 0, x + w / 2, y + h * 0.74, w * 0.5);
  const chip = (cx, cy, text, bg, ink) => { const hot = /!$/.test(text), t = text.replace('!', ''); c.font = `${w * 0.26}px ${FONT}`; const cw = Math.max(w * 0.3, c.measureText(t).width + w * 0.14); c.fillStyle = hot ? '#ffe08a' : bg; rr(c, Math.max(x + 3, cx - (cx < x + w / 2 ? 0 : cw)), cy, cw, w * 0.3, w * 0.09); c.fill(); c.fillStyle = hot ? '#3a2a00' : ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, Math.max(x + 3, cx - (cx < x + w / 2 ? 0 : cw)) + cw / 2, cy + w * 0.155); };
  chip(x + 3, y + 3, String(o.cost), '#7ee0ff', '#10242c'); chip(x + w - 3, y + h - 3 - w * 0.3, String(o.res), o.spent ? '#ff6452' : '#4c505c', WHITE);
  c.globalAlpha = 1;
  if (o.gone) { c.strokeStyle = '#ff6452'; c.lineWidth = w * 0.09; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + w * 0.2, y + h * 0.28); c.lineTo(x + w * 0.8, y + h * 0.72); c.moveTo(x + w * 0.8, y + h * 0.28); c.lineTo(x + w * 0.2, y + h * 0.72); c.stroke(); }
  if (o.lock) { c.fillStyle = 'rgba(10,14,18,.6)'; rr(c, x + 2.5, y + 2.5, w - 5, h - 5, w * 0.1); c.fill(); c.strokeStyle = WHITE; c.lineWidth = 3; c.beginPath(); c.arc(x + w / 2, y + h * 0.45, w * 0.13, Math.PI, 0); c.stroke(); c.fillStyle = '#f2c94c'; rr(c, x + w * 0.32, y + h * 0.45, w * 0.36, h * 0.2, 3); c.fill(); }
  if (o.fresh) for (const [a, b, r] of [[0.06, 0.1, 6], [0.96, 0.2, 5], [0.95, 0.78, 6], [0.04, 0.8, 4]]) star(c, x + a * w, y + b * h, r, 4, 0.3, '#d8ffd9');
}
/** A unit as the card you hold: its Power top left, its Reserves bottom right. */
export function unitCard(key, { w = 96, promo } = {}) {
  const u = UNITS[key];
  return cv(w, w * 1.36, 'gw-uc', (c) => ucardAt(c, 0, 0, w, { type: promo ? key + '_p' : key, cost: u.cost, res: u.res, elite: u.elite, promo }), u.name);
}
/** Cards side by side: 'unit:Power:Reserves:flags' (a number with ! has just changed; flags p promoted, e elite, + joins, x leaves, L locked, o never refills). */
export function hand(spec, { frame = FRAME.none, big, label } = {}) {
  const [cards, signs = ''] = spec.split('|'), list = cards.trim().split(/\s+/).map((t) => { const [type, cost, res, f = ''] = t.split(':'); return { type: f.includes('p') ? type + '_p' : type, cost, res, promo: f.includes('p'), elite: f.includes('e'), fresh: f.includes('+'), gone: f.includes('x'), lock: f.includes('L'), spent: f.includes('o') }; });
  return cv(264, 160, 'gw-scn' + (big ? ' big' : ''), (c, W, H) => {
    c.fillStyle = frame; rr(c, 0, 0, W, H, 12); c.fill();
    const bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#343a48'); bg.addColorStop(1, '#14171d'); c.fillStyle = bg; rr(c, 3, 3, W - 6, H - 6, 10); c.fill();
    const w = Math.min(signs ? 74 : 84, (W - 26) / list.length - 8), h = w * 1.36, x0 = (W - list.length * w - (list.length - 1) * 8) / 2, y = signs ? 38 + (H - 46 - h) / 2 : (H - h) / 2;
    list.forEach((o, i) => ucardAt(c, x0 + i * (w + 8), y, w, o));
    if (signs) pills(c, signs, W, 21);
  }, label);
}

// ---------------------------------------------------------------- how a piece moves
export const KIND_COL = { move: '#5efd65', place: '#fbfe7d', ranged: '#c79bff', attack: '#ff6452' };
const PLAIN = { name: 'card', w: 7, h: 7, check: 0, castling: 0, enPassant: 0, promotion: null, stalemate: 'draw', goals: [], turn: { slots: 1, acts: ['move'] }, drops: null };
const D8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
const seen = new Map();
/** Where a piece in the middle of a 7 x 7 board goes: { moves, caps: Map(sq -> shot 0 | 1), jump: [the squares its hops need something on] }. */
export function moveMap(type, { boost, friends = [], at = 24, moved = 0 } = {}) {
  const key = [type, boost, JSON.stringify(friends), at, moved].join('|');
  if (seen.has(key)) return seen.get(key);
  const betza = PIECES[type].betza || '', hops = /[pg]/.test(betza), W = 7;
  const posts = hops ? D8.map(([dx, dy]) => ({ type: 'P', side: 0, x: 3 + dx * 2, y: 3 + dy * 2, moved: 1 })) : [];
  const own = [...posts, ...friends.map(([t, x, y]) => ({ type: t, side: 0, x, y, moved: 1 }))], mine = new Set(own.map((p) => p.y * W + p.x));
  const boosts = boost ? [{ [friends.some((f) => f[3]) ? friends.find((f) => f[3])[0] : type]: [boost] }, {}] : undefined;
  const acts = (extra) => { const s = E.newMatch({ rules: PLAIN, setup: [{ type, side: 0, x: at % W, y: Math.floor(at / W), moved }, ...own, ...extra], ...(boosts ? { boosts } : {}) }); const id = s.board[at]; return E.pseudoActions(s).filter((a) => a.id === id); };
  const moves = new Set(acts([]).filter((a) => !a.cap).map((a) => a.to)), caps = new Map();
  for (let sq = 0; sq < 49; sq++) {
    if (sq === at || mine.has(sq)) continue;
    const a = acts([{ type: 'P', side: 1, x: sq % W, y: Math.floor(sq / W), moved: 1 }]).find((x) => x.cap && x.capSq === sq);
    if (a) caps.set(sq, a.to === sq ? 0 : 1);
  }
  const out = { moves, caps, posts: own.map((p) => ({ sq: p.y * W + p.x, type: p.type })), at };
  seen.set(key, out);
  return out;
}
/** What it adds needs a neighbour: these stand beside the piece in the picture. (Marked: the boosted one is the neighbour.) */
const BESIDE = { shapeshift: { N: [['B', 3, 4]], B: [['R', 2, 3]], R: [['N', 3, 4]] }, jump1: { B: [['P', 4, 4], ['P', 2, 4]], R: [['P', 3, 4], ['P', 4, 3]], Q: [['P', 3, 4], ['P', 4, 4]] } };
export function boostMap(key, b) {
  if (b.pylon) { const o = { friends: [['P', 4, 4, 1]], at: 8 }; return [moveMap('R', { ...o, boost: key }), moveMap('R', { friends: [['P', 4, 4]], at: 8 }), 'R']; }
  const friends = b.shapeshift ? BESIDE.shapeshift[b.piece] : b.jump1 ? BESIDE.jump1[b.piece] : [];
  const moved = b.piece === 'P' ? 1 : 0;   // (a pawn's own first step of two would hide what a boost adds)
  return [moveMap(b.piece, { boost: key, friends, moved }), moveMap(b.piece, { friends, moved }), b.piece];
}
/** The board of a piece's moves. was: the same piece without its boost (what is new is drawn in yellow). */
export function moves(type, map, { theme = 0, was, big, label, sign } = {}) {
  const T = THEMES[theme], q = 30;
  return cv(7 * q + 12, 7 * q + 12 + (sign ? 30 : 0), 'gw-mv' + (big ? ' big' : ''), (c, W, H) => {
    c.fillStyle = T.back; rr(c, 0, 0, W, H, 10); c.fill();
    const top = sign ? 36 : 6, xy = (sq) => [6 + (sq % 7) * q, top + (6 - Math.floor(sq / 7)) * q];
    for (let sq = 0; sq < 49; sq++) {
      const [x, y] = xy(sq), light = ((sq % 7) + Math.floor(sq / 7)) % 2 === 1;
      c.fillStyle = light ? T.light : T.dark; rr(c, x + 1, y + 1, q - 2, q - 2, 4); c.fill();
      const m = map.moves.has(sq), k = map.caps.get(sq), nm = was && m && !was.moves.has(sq), nk = was && k !== undefined && !was.caps.has(sq);
      if (nm || nk) { c.fillStyle = 'rgba(255,224,60,.62)'; rr(c, x + 1, y + 1, q - 2, q - 2, 4); c.fill(); }
      if (k !== undefined) { c.strokeStyle = k ? '#8a3ff0' : '#ff3b30'; c.lineWidth = 3.4; const a = 4.5, b = q - 4.5, L = 7; c.lineCap = 'butt'; c.beginPath(); for (const [px, py, dx, dy] of [[a, a, 1, 1], [b, a, -1, 1], [a, b, 1, -1], [b, b, -1, -1]]) { c.moveTo(x + px, y + py + dy * L); c.lineTo(x + px, y + py); c.lineTo(x + px + dx * L, y + py); } c.stroke(); }
      if (m) { c.fillStyle = '#5efd65'; c.strokeStyle = 'rgba(0,0,0,.65)'; c.lineWidth = 1.6; c.beginPath(); c.arc(x + q / 2, y + q / 2, 5, 0, 7); c.fill(); c.stroke(); }
    }
    for (const p of map.posts) { const [x, y] = xy(p.sq); drawPiece(c, p.type, 0, x + q / 2, y + q * 0.88, q * 0.64, { alpha: 0.7, flat: 1 }); }
    const [x, y] = xy(map.at); drawPiece(c, type, 0, x + q / 2, y + q * 0.92, q * 0.8);
    if (sign) pills(c, sign, W, 20);
  }, label);
}
/** Squares round a Ruler, by kind: { move, place, ranged, attack: [[dx, dy]] }. */
export function rulerGrid(tiles, { type = 'K', side = 0, big, label } = {}) {
  const q = 34;
  return cv(5 * q + 12, 5 * q + 12, 'gw-mv' + (big ? ' big' : ''), (c, W, H) => {
    c.fillStyle = '#1d2026'; rr(c, 0, 0, W, H, 10); c.fill();
    for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
      const dx = x - 2, dy = 2 - y, px = 6 + x * q, py = 6 + y * q, near = Math.max(Math.abs(dx), Math.abs(dy)) === 1;
      c.fillStyle = near ? '#4a4f5c' : '#30343d'; rr(c, px + 1.5, py + 1.5, q - 3, q - 3, 5); c.fill();
      const kinds = Object.keys(tiles).filter((k) => tiles[k].some(([a, b]) => a === dx && b === dy));
      kinds.forEach((k, i) => { c.fillStyle = KIND_COL[k]; const w = (q - 9) / kinds.length; rr(c, px + 4.5 + i * w, py + 4.5, w - (kinds.length > 1 ? 1 : 0), q - 9, 4); c.fill(); });
    }
    drawPiece(c, type, side, W / 2, H / 2 + q * 0.42, q * 0.8);
  }, label);
}

// ---------------------------------------------------------------- whole boards, as the game draws them
/** The game's own board of a match. o: { theme, ui, extra(ctx, view, state) } */
export function board(state, { theme = 0, ui = {}, extra, big, label } = {}) {
  const w = 300, h = Math.round(w * (state.h * 0.86 + 0.87) / (state.w + 0.6)), dpr = window.devicePixelRatio || 1, k = 2 / dpr;
  const el = document.createElement('canvas'); el.className = 'gw-cv gw-bd' + (big ? ' big' : ''); el.setAttribute('role', 'img'); if (label) el.setAttribute('aria-label', label);
  el.getBoundingClientRect = () => ({ width: w * k, height: h * k, left: 0, top: 0 });   // (it is drawn before it is on the page)
  const view = makeView(el);
  view.draw(state, { theme, ...ui });
  const g = view.geometry(), c = el.getContext('2d');
  const at = (sq) => { const x = sq % g.w, y = (sq - x) / g.w; return [g.x0 + (x + 0.5) * g.tile, g.y0 + (g.h - 1 - y + 0.8) * g.rowH, g.tile * 0.86]; };
  // (what the game shows in words beside its board, shown here on it)
  for (const p of Object.values(state.pieces)) { const m = (p.mods.unstable ? 'u' : '') + (p.mods.mercenary ? 'm' : '') + (p.mods.undying ? 'y' : ''); if (m) over(c, m, ...at(p.sq)); }
  if (extra) extra(c, g, at);
  delete el.getBoundingClientRect;
  return el;
}
export const paint = { arrow: (c, at, a, b, col) => { const [x0, y0, s] = at(a), [x1, y1] = at(b), u = Math.atan2(y1 - y0, x1 - x0), e = s * 0.32; for (const [w, k] of [[s * 0.2, DARK], [s * 0.11, col]]) { c.strokeStyle = c.fillStyle = k; c.lineWidth = w; c.lineCap = 'round'; const tx = x1 - Math.cos(u) * e, ty = y1 - Math.sin(u) * e; c.beginPath(); c.moveTo(x0, y0); c.lineTo(tx, ty); c.stroke(); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1 - Math.cos(u - 0.5) * e * 1.4, y1 - Math.sin(u - 0.5) * e * 1.4); c.lineTo(x1 - Math.cos(u + 0.5) * e * 1.4, y1 - Math.sin(u + 0.5) * e * 1.4); c.closePath(); if (k === DARK) { c.lineWidth = s * 0.07; c.stroke(); } c.fill(); } },
  wash: (c, g, sq, col) => { const x = sq % g.w, y = (sq - x) / g.w; c.fillStyle = col; c.fillRect(g.x0 + x * g.tile + g.tile * 0.05, g.y0 + (g.h - 1 - y) * g.rowH + g.tile * 0.05, g.tile * 0.9, g.rowH - g.tile * 0.1); },
  mark: over, star };
/** A match to draw: `rules` a ruleset's name, or a rules object. */
export const match = (rules, setup, more = {}) => E.newMatch({ rules: typeof rules === 'string' ? { ...RULESETS[rules], id: rules } : rules, setup, seed: 5, ...more });
