// bubblebop_art.js: what the Bubblebop wiki draws. Its boards are built of the game's OWN bubbles (the markup of
// bubblebop/js/table.js orb(), with bubblebop.css), so a bubble here looks as it does in play; its cards are Micatro's own
// painter (bubblebop/js/cardart.js), and its tags and blinds the cells of Micatro's sheets.
import { css } from './kit.js';
import { prepare, cardArt, deckArt } from '/bubblebop/js/cardart.js';
import { cellCanvas, TAGS, BLINDS } from '/micatro/js/ui/assets.js';

export const ready = () => Promise.all([css('/bubblebop/css/bubblebop.css'), prepare()]);

const SUIT = { S: '♠', H: '♥', C: '♣', D: '♦' }, SUIT_NAME = { S: 'Spades', H: 'Hearts', C: 'Clubs', D: 'Diamonds' };
const RANKS = '23456789TJQKA', RANK_NAME = { T: '10', J: 'Jack', Q: 'Queen', K: 'King', A: 'Ace' };
const ENH = { bonus: '+30', mult: '+4', wild: 'Wild', glass: 'Glass', steel: 'Steel', stone: 'Stone', gold: 'Gold', lucky: 'Lucky' };
const ED = { foil: 'Foil', holo: 'Holo', polychrome: 'Polychrome' };
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

/**
 * A bubble in words: "5S", "TH" (a ten), "KD:steel", "9C:glass,foil,red" (enhancement, edition, seal), "*" (a Stone bubble),
 * "??" (face down), ".." (an empty place); then "/" and its marks: 1-9 its step in the chain, d debuffed, b in the Bomb's
 * blast, m the Magnet has it, p picked for a card, s in the chain but not scoring, r in the ring, g ringing (Cerulean Bell).
 */
export function parse(t) {
  const [what, marks = ''] = String(t).split('/'), [card, looks = ''] = what.split(':'), on = looks.split(',').filter(Boolean);
  const step = marks.match(/\d/);
  return { card, rank: /^[2-9TJQKA][SHCD]$/.test(card) ? card[0] : '', suit: card[1] || '', empty: card === '..', down: card === '??', stone: card === '*',
    enh: card === '*' ? 'stone' : on.find((x) => ENH[x]) || '', ed: on.find((x) => ED[x]) || '', seal: on.find((x) => ['red', 'blue', 'gold!', 'purple'].includes(x)) || '',
    step: step ? +step[0] : 0, d: marks.includes('d'), b: marks.includes('b'), m: marks.includes('m'), p: marks.includes('p'), s: marks.includes('s'), r: marks.includes('r'), g: marks.includes('g') };
}
/** What a bubble is called: "King of Spades". */
export const bubbleName = (c) => (c.empty ? 'an empty place' : c.down ? 'a face-down bubble' : c.stone ? 'a Stone bubble' : `${RANK_NAME[c.rank] || c.rank} of ${SUIT_NAME[c.suit]}`);

/** The game's bubble (table.js orb). */
export function orb(c) {
  const bell = c.g ? '<i class="bb-bell"></i>' : '';
  if (c.down) return el('div', 'bb-orb is-down', '<i class="bb-film"></i><span class="bb-r">?</span>' + bell);
  const seal = c.seal.replace('!', '');
  return el('div', `bb-orb s-${(c.suit || 'x').toLowerCase()}${c.enh ? ' e-' + c.enh : ''}${c.ed ? ' ed-' + c.ed : ''}`, '<i class="bb-film"></i>'
    + (c.stone ? '' : `<span class="bb-r">${c.rank === 'T' ? '10' : c.rank}</span><span class="bb-s">${SUIT[c.suit]}</span>`)
    + bell + (c.enh ? `<i class="bb-tag">${ENH[c.enh]}</i>` : '') + (c.ed ? `<i class="bb-tag bb-edtag ed-${c.ed}">${ED[c.ed]}</i>` : '')
    + (seal ? `<i class="bb-seal seal-${seal}"></i>` : '') + (c.ed === 'polychrome' ? '<i class="bb-poly"></i>' : '') + (c.ed ? '<i class="bb-spk"></i>' : ''));
}

/** Every board drawn, as it was asked for (the wiki's test checks their chains and hands against the game's rules). */
export const parsed = (rows) => rows.map((r) => (Array.isArray(r) ? r : r.trim().split(/\s+/)).map(parse));

/** A board: rows from the top. o: { big, cls, ring (light the ring), label } */
export function board(rows, o = {}) {
  const G = parsed(rows), nx = Math.max(...G.map((r) => r.length)), path = [];
  G.forEach((r, y) => r.forEach((c, x) => { if (c.step) path[c.step - 1] = [x, y]; }));
  const ring = (x, y) => o.ring && !path.some((p) => p[0] === x && p[1] === y) && path.some((p) => Math.abs(p[0] - x) <= 1 && Math.abs(p[1] - y) <= 1);
  const wrap = el('div', 'gw-bb' + (o.big ? ' big' : '') + (o.cls ? ' ' + o.cls : '')), b = el('div', 'bb-board');
  wrap.style.setProperty('--n', nx); wrap.dataset.pic = 'board'; wrap.setAttribute('role', 'img');
  wrap.setAttribute('aria-label', o.label || (path.length ? 'A chain: ' + path.map(([x, y]) => bubbleName(G[y][x])).join(', ') : `A board of ${nx} by ${G.length} bubbles`));
  b.style.gridTemplateColumns = `repeat(${nx}, var(--bw))`;
  if (path.length > 1) {
    const pts = path.map(([x, y]) => `${x + 0.5},${y + 0.5}`).join(' ');
    b.innerHTML = `<svg class="bb-link" viewBox="0 0 ${nx} ${G.length}" preserveAspectRatio="none" aria-hidden="true"><polyline class="bb-link-o" points="${pts}"/><polyline class="bb-link-i" points="${pts}"/></svg>`;
  }
  let i = 0;
  G.forEach((r, y) => r.forEach((c, x) => {
    const cell = el('div', 'bb-cell ' + (c.empty ? 'is-empty' : 'b-bubble') + (c.step ? ' is-path' : '') + (c.step && c.step === path.length ? ' is-end' : '') + (c.d ? ' is-debuff' : '') + (c.b ? ' is-blast' : '') + (c.m ? ' is-magnet' : '') + (c.p ? ' is-pick' : '') + (c.s ? ' is-spare' : '') + (c.g ? ' is-bell' : '') + (!c.empty && (c.r || ring(x, y)) ? ' gw-ring' : ''));
    if (c.step) cell.dataset.n = c.step;
    if (!c.empty) { const o2 = orb(c); o2.style.setProperty('--ph', -((i * 7) % 36) / 10 + 's'); cell.append(o2); }
    i++; b.append(cell);
  }));
  wrap.append(b);
  return wrap;
}

// ---------------------------------------------------------------- boards made round a chain
/** The rest of the deck, in an order that is the same every time. */
function deckWithout(used, seed) {
  const list = []; for (const r of RANKS) for (const s of 'SHCD') if (!used.has(r + s)) list.push(r + s);
  let n = 7; for (const ch of seed) n = (n * 31 + ch.charCodeAt(0)) >>> 0;
  const rnd = () => { n = (Math.imul(n, 1664525) + 1013904223) >>> 0; return n / 4294967296; };
  for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
  return list;
}
/** Rows with this chain drawn through them. o: { rows, cols, near: the bubbles that go beside the chain first, mark(card): marks } */
export function chain(tokens, o = {}) {
  const T = Array.isArray(tokens) ? tokens : tokens.trim().split(/\s+/), nx = o.cols || 7, ny = o.rows || 4, n = T.length;
  const near = o.near ? o.near.trim().split(/\s+/) : [], card = (t) => t.split(/[:/]/)[0];
  const rest = deckWithout(new Set([...T, ...near].map(card)), T.join(' ') + (o.seed || '')).filter(o.only || (() => true));
  const g = Array.from({ length: ny }, () => Array(nx).fill(''));
  const x0 = Math.floor((nx - n) / 2), y0 = Math.max(0, Math.floor((ny - 2) / 2)), at = T.map((t, i) => [x0 + i, y0 + (i % 2 && ny > 1 ? 1 : 0)]);
  T.forEach((t, i) => { const [a, m = ''] = t.split('/'); g[at[i][1]][at[i][0]] = `${a}/${i + 1}${m}`; });
  const beside = [];
  for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) if (!g[y][x] && at.some((p) => Math.abs(p[0] - x) <= 1 && Math.abs(p[1] - y) <= 1)) beside.push([x, y]);
  near.forEach((t, i) => { const p = beside[(i * 3 + 1) % beside.length], q = g[p[1]][p[0]] ? beside.find(([x, y]) => !g[y][x]) : p; g[q[1]][q[0]] = t.includes('/') ? t : t + '/r'; });
  for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) if (!g[y][x]) { const c = rest.shift(); g[y][x] = c + (o.mark ? '/' + (o.mark(c) || '') : ''); }
  if (o.mark) T.forEach((t, i) => { const [x, y] = at[i]; g[y][x] += o.mark(card(t)) || ''; });
  return g;
}
/** A piece of a board with no chain. o: { rows, cols, only(card), mark(card, x, y): marks or a whole bubble } */
export function fill(seed, o = {}) {
  const rest = deckWithout(new Set(), seed).filter(o.only || (() => true)), nx = o.cols || 7, ny = o.rows || 4;
  return Array.from({ length: ny }, (_, y) => Array.from({ length: nx }, (_, x) => { const c = rest[(y * nx + x) % rest.length], m = o.mark ? o.mark(c, x, y) || '' : ''; return m.length > 1 && !m.startsWith('/') ? m : c + (m.startsWith('/') ? m : '/' + m); }));
}

/** Bubbles before and after: what a card does to them. */
export function change(from, to, o = {}) {
  const w = el('div', 'gw-bb-change' + (o.big ? ' big' : ''));
  w.dataset.pic = 'change';
  const rows = (t) => (Array.isArray(t) ? t : [t]);
  const side = (t) => { const R = rows(t), n = R[0].trim().split(/\s+/).length, b = board(R, { label: parsed(R).flat().map(bubbleName).join(', ') }); b.style.flex = `${n} 1 0`; b.style.maxWidth = `calc(var(--cell, 62px) * ${n})`; b.classList.add('row'); return b; };
  w.append(side(from), el('span', 'gw-bb-to', '▶'), rows(to)[0] ? side(to) : el('span', 'gw-bb-gone', o.gone || 'gone'));
  return w;
}
/** One bubble, large. */
export const single = (t, o = {}) => board([[t]], { ...o, cls: 'one ' + (o.cls || '') });

// ---------------------------------------------------------------- the figures of bubblebop_scenes.js
/** A Bomb's nine bubbles in the middle of a piece of board. centre: more marks for the one it is set on. */
export function blast(nine, o = {}) {
  const N = nine.trim().split(/\s+/), rest = deckWithout(new Set(N), nine);
  return Array.from({ length: 5 }, (_, y) => Array.from({ length: 5 }, (_, x) => (x && x < 4 && y && y < 4 ? `${N[(y - 1) * 3 + x - 1]}/b${x === 2 && y === 2 ? o.centre || '' : ''}` : rest.shift())));
}
/** The rows of a figure's board (null if it is not a board: a change, cards, tools ...). */
export function rowsOf(f) {
  if (f.rows) return f.rows.map((r) => r.trim().split(/\s+/));
  if (f.chain) return chain(f.chain, { near: f.near, only: f.only, mark: f.mark });
  if (f.fill) return fill(f.fill, { rows: f.rows7 ? 7 : 4, only: f.only, mark: f.mark });
  if (f.blast) return blast(f.blast, f);
  return null;
}
/** A figure of bubbles as a picture. */
export const bubbles = (f, o = {}) => (f.change ? change(f.change[0], f.change[1], { ...o, gone: f.gone }) : board(rowsOf(f), { ...o, ring: f.ring }));

// ---------------------------------------------------------------- cards, tags, blinds
const copy = (src, cls) => { const c = el('canvas', cls); c.width = src.width; c.height = src.height; c.getContext('2d').drawImage(src, 0, 0); return c; };
const wear = (cv, cls, name) => { if (!cv) return null; cv.classList.add('gw-bbc', ...(cls || '').split(' ').filter(Boolean)); cv.removeAttribute('aria-hidden'); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', name || ''); return cv; };
export const card = (key, name, cls) => wear(cardArt(key), cls, name);
export const deckBack = (key, name, cls) => wear(deckArt(key), cls, name);
export const tagPic = (key, name, cls) => (TAGS[key] ? wear(copy(cellCanvas('tags', TAGS[key].pos)), 'chip ' + (cls || ''), name) : null);
export const blindPic = (key, name, cls) => (BLINDS[key] ? wear(copy(cellCanvas('blind_chips', BLINDS[key].pos)), 'chip ' + (cls || ''), name) : null);
/** A tool of the Inventory, on the round button it has in the game. */
export function tool(id, name) { const t = el('span', 'gw-bbtool ' + id, { bomb: '💣', magnet: '🧲' }[id]); t.setAttribute('role', 'img'); t.setAttribute('aria-label', name); t.dataset.pic = id; return t; }

/** A card of a mod, from its sheets (bubblebop_mods.js): layers, each [sheet, x, y]. It is drawn when the sheets arrive. */
const SHEET = new Map();
const sheet = (src) => { if (!SHEET.has(src)) SHEET.set(src, new Promise((ok) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; })); return SHEET.get(src); };
export function modCard(base, [name, ...layers], cls) {
  const cv = el('canvas'), g = cv.getContext('2d'); cv.width = 142; cv.height = 190;
  Promise.all(layers.map((l) => sheet(base + l[0]))).then((I) => { I.forEach((im, i) => { if (im) g.drawImage(im, layers[i][1], layers[i][2], 142, 190, 0, 0, 142, 190); }); cv.dataset.art = I.every(Boolean) ? 'ok' : 'none'; });
  return wear(cv, cls, name);
}

/** A bubble as a small picture (the search page's thumbnails). */
const INK = { S: ['#bcc6ff', '#4a5be0', '#171a5e'], H: ['#ffb8c2', '#ec3d58', '#6e0a20'], C: ['#a6f2c9', '#19b06c', '#053d26'], D: ['#ffd9a3', '#f5841f', '#873503'], '': ['#eef2f7', '#9aa8ba', '#3a4658'] };
const MADE = { gold: ['#fff3c0', '#f0b92c', '#8a5a05'], steel: ['#ffffff', '#aeb9c6', '#56616e'], glass: ['#ffffff', '#bfe6f2', '#4aa0bd'], stone: ['#c9ced4', '#868d95', '#3d4247'], wild: ['#ffd0f0', '#a46ee0', '#2f8fd8'] };
export function thumb(t) {
  const c = parse(t), cv = el('canvas'), g = cv.getContext('2d'), I = MADE[c.enh] || INK[c.suit] || INK['']; cv.width = cv.height = 64;
  const grad = g.createRadialGradient(24, 20, 2, 32, 32, 32); grad.addColorStop(0, I[0]); grad.addColorStop(0.45, I[1]); grad.addColorStop(1, I[2]);
  g.fillStyle = grad; g.beginPath(); g.arc(32, 32, 30, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 26px sans-serif'; g.shadowColor = '#000a'; g.shadowBlur = 3;
  g.fillText(c.down ? '?' : c.stone ? '' : (c.rank === 'T' ? '10' : c.rank) + (SUIT[c.suit] || ''), 32, 34);
  return cv;
}
