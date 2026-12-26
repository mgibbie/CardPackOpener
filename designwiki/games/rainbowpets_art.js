// rainbowpets_art.js — the pictures of the RAINBOW PETS wiki (rainbowpets.js), all from the game's own art and rules: the maker's
// cards, drawings, swatches and mats (rainbowpets/art, js/art.js), the finishes' real shaders (js/editions.js), and the table
// itself, drawn from a match's state (js/rules.js view()).
import * as R from '../../rainbowpets/js/rules.js';
import * as A from '../../rainbowpets/js/art.js';
import * as E from '../../rainbowpets/js/editions.js';
import { FINISHES } from '../../rainbowpets/js/collection.js';
import { css } from './kit.js';
import { ME } from './rainbowpets_play.js';

/** (the finishes are the game's own style sheet) */
export const ready = () => css('../rainbowpets/css/finishes.css?v=2');
const ART = '../rainbowpets/art/';
const here = (url) => (url ? url.replace(/^.*\/rainbowpets\/art\//, ART) : null);
const el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids.flat().filter((k) => k != null)); return e; };
const label = (e, text) => { e.setAttribute('role', 'img'); e.setAttribute('aria-label', text); return e; };
const image = (src, alt, cls) => { const e = el('img', cls); e.src = src; e.alt = alt; e.loading = 'lazy'; e.decoding = 'async'; e.draggable = false; return e; };
const svgUrl = (s) => 'data:image/svg+xml,' + encodeURIComponent(/xmlns=/.test(s) ? s : s.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'));

// ---------------------------------------------------------------- a Pet
/** A Pet's side: 0 the one printed first, 1 its other side. */
export const sideOf = (p, side) => (side && p.alt ? p.alt : p);
export const made = (p) => R.playable(p.id);
export const cardUrl = (p, side) => here(A.cardUrl(p.id, side ? 1 : 0));
const hueOf = (p, side) => { const c = sideOf(p, side).c; return R.mix(c[0], c[1]).hex; };
/** The child's drawing (a Pet with no card yet: the creature the game draws for it). */
export const drawUrl = (p, side, hue) => (A.hasArt(p.id, side ? 1 : 0) ? `${ART}pets/${p.id}${side ? '_2' : ''}_art.webp` : svgUrl(A.petSvg(p.n + (side ? 500 : 0), hue || hueOf(p, side), { size: 100 })));
export const drawing = (p, side = 0) => { const e = image(drawUrl(p, side), sideOf(p, side).name, 'gw-rb-draw'); e.style.borderColor = hueOf(p, side); return e; };
/** The whole card, in a finish. */
export function card(p, side = 0, f = 0, shown = true) {
  const url = cardUrl(p, side), e = el('span', 'rp-face rp-fin-' + f + ' gw-rb-card', url ? image(url, '', 'gw-rb-cardimg') : image(drawUrl(p, side), '', 'gw-rb-nocard'));
  e.dataset.fin = String(f); e.dataset.pic = 'card';
  if (url && f && shown) E.attach(e, url, f);
  return label(e, sideOf(p, side).name + ', ' + FINISHES[f]);
}
export const cards = (p, f = 0) => el('span', 'gw-rb-cards' + (p.alt ? ' two' : ''), card(p, 0, f), p.alt ? card(p, 1, f) : null);
/** A Pet as it stands on the table in a finish. */
export function worn(p, side, f) {
  const art = el('span', 'rp-art', image(drawUrl(p, side), '')), e = el('span', 'rp-pet gw-rb-worn rp-wear-' + f, art);
  if (f && A.hasArt(p.id, side ? 1 : 0)) E.attach(art, drawUrl(p, side), f);
  e.dataset.wear = String(f); e.dataset.pic = 'worn';
  return label(e, sideOf(p, side).name + ' on the table, ' + FINISHES[f]);
}

// ---------------------------------------------------------------- colors
export const colorName = (c) => (c === 'N' ? 'Newspaper' : R.COLOR_NAME[c]);
export const iconUrl = (c, kind = 'full') => `${ART}ui/icon_${kind}_${c}.webp`;
export const icon = (c, cls = '', kind = 'full') => image(iconUrl(c, kind), colorName(c), 'gw-rb-ico ' + cls);
export const colorCard = (c, cls = '') => image(`${ART}colors/${c}.webp`, c === 'back' ? 'a Color Card, face down' : colorName(c) + ' Color Card', 'gw-rb-cc ' + cls);
export const colorCards = (list, cls = '') => { const e = el('span', 'gw-rb-ccs ' + cls, list.map((c) => colorCard(c))); e.dataset.pic = 'color cards'; return e; };
export const mixOf = (k, o) => R.mix(k[0], k[1], o);
/** What two swatches make, said once: Orange, or "wiped out". */
export const blendName = (k) => R.BLEND[k] || 'Wiped out';
/** The two swatches and the color they make. */
export function blend(k, cls = '') {
  const m = mixOf(k), dot = el('span', 'gw-rb-blob' + (m.wipe ? ' is-wipe' : ''));
  dot.style.background = m.hex;
  const e = el('span', 'gw-rb-blend ' + cls, icon(k[0]), el('i', '', '+'), icon(k[1]), el('i', '', '='), dot);
  e.dataset.pic = 'blend';
  return label(e, `${colorName(k[0])} + ${colorName(k[1])}: ${blendName(k)}`);
}
/** Two swatches and an answer the caller says (an optional rule's). */
export function sum(a, b, hex, say) {
  const dot = el('span', 'gw-rb-blob'); dot.style.background = hex;
  return label(el('span', 'gw-rb-blend', icon(a), el('i', '', '+'), icon(b), el('i', '', '='), dot), say);
}
/** A few Pets side by side, each its drawing. */
export const pets = (list) => { const e = el('span', 'gw-rb-pets', list.map((p) => drawing(p))); e.dataset.pic = 'pets'; return e; };
/** Cards held in a fan: [Pet, side, finish] each; or one Pet's card in every finish. */
export const fan = (list) => { const e = el('span', 'gw-rb-fan', list.map(([p, side, f]) => card(p, side, f || 0))); e.dataset.pic = 'cards'; return e; };
export const cardsFan = (p) => fan([1, 2, 3].map((f) => [p, 0, f]));
/** A power's banner: the two swatches it needs (no banner: always on). */
export const banner = (k) => { const e = el('span', 'gw-rb-banner', k ? [icon(k[0]), icon(k[1])] : 'Always on'); if (k) e.style.background = R.BLEND_HEX[k] || mixOf(k).hex; return e; };
export const powerArt = (p, side, q) => { const e = el('span', 'gw-rb-pw', drawing(p, side), banner(q.banner)); e.dataset.pic = 'power'; return e; };
/** The 6 Canvas colors round their wheel, with some lit. */
export function wheel(lit = [], cls = '') {
  const e = el('span', 'gw-rb-wheel ' + cls, [...R.WHEEL].map((c) => { const s = el('span', 'gw-rb-ws' + (lit.includes(c) ? ' is-lit' : ''), icon(c)), [x, y] = SPOT[c]; s.style.left = x + '%'; s.style.top = y + '%'; return s; }));
  e.style.backgroundImage = `url("${ART}mats/canvas_mat.webp")`; e.dataset.pic = 'canvas';
  return label(e, 'The Canvas' + (lit.length ? ', with ' + lit.map(colorName).join(', ') + ' lit' : ''));
}
export const mat = (which, alt) => image(`${ART}mats/${which}.webp`, alt, 'gw-rb-mat');
export const logo = () => image(ART + 'ui/logo_600.webp', 'Rainbow Pets', 'gw-rb-logo');

// ---------------------------------------------------------------- the table
/** Where each Canvas spot is on the maker's mat, in percent (rainbowpets/js/main.js MAT_SPOT). */
const SPOT = { R: [50, 20.1], O: [81.4, 27.8], Y: [81.4, 71.9], G: [50, 80], B: [18.6, 71.9], P: [18.6, 27.8] };
/** A Pet on the table: its drawing in a frame of its true color, its 2 swatches, its name on its painter's color. */
function token(V, u, o = {}) {
  const p = V.pets[u], P = R.petById(p.id), side = p.f ? 1 : 0;
  const e = el('span', `gw-rb-tok is-${p.owner}` + (o.now ? ' is-now' : '') + (u === ME ? ' is-me' : '') + (o.small ? ' small' : ''), image(drawUrl(P, side, p.hue), '', ''),
    o.small ? null : el('span', 'gw-rb-tsw', p.colors.map((c, k) => { const i = icon(c, p.stacks[k] ? 'is-paint' : ''); return i; })), o.small ? null : el('b', '', p.name));
  e.style.setProperty('--hue', p.hue);
  return label(e, `${p.name}, ${p.colors.map(colorName).join(' and ')}`);
}
function pile(V, st, now, cls) {
  if (!st || !st.length) return null;
  const under = st.slice(0, -1).map((u) => { const e = token(V, u, { now: now.has(u) }); e.classList.add('is-under'); return e; });
  return el('span', 'gw-rb-pile ' + (cls || '') + (under.length ? ' has-under' : ''), under, token(V, st[st.length - 1], { now: now.has(st[st.length - 1]) }));
}
const ZONES = [['hand', 'Hand'], ['scrap', 'Scrap Pile'], ['extra', 'Extra Pets'], ['wiped', 'Wiped out']];
const cardsIn = (P, z) => (z === 'hand' ? (P.hand ? P.hand.map((x) => x.c) : P.shown || Array(P.handN).fill('back')) : P[z]);
/** What differs between two looks at the table: the Pets that moved, turned or were painted. */
function changed(a, b) {
  const place = (V) => { const at = {}; for (const [c, st] of Object.entries(V.canvas)) st.forEach((u, i) => { at[u] = 'c' + c + (st.length - i); }); for (const P of V.players) { P.palette.forEach((st, k) => st.forEach((u, i) => { at[u] = P.seat + k + (st.length - i); })); for (const z of ['extra', 'wiped']) P[z].forEach((u) => { at[u] = P.seat + z; }); } return at; };
  const A1 = place(a), B1 = place(b), out = new Set();
  for (const u of Object.keys(b.pets)) { const x = a.pets[u], y = b.pets[u]; if (A1[u] !== B1[u] || x.name !== y.name || String(x.colors) !== String(y.colors) || String(x.stacks) !== String(y.stacks)) out.add(u); }
  return out;
}
/** The zones beside the table worth drawing: those that change while the scene plays. */
function rowsOf(Vs) {
  const out = [];
  for (const seat of ['b', 'a']) for (const [z, name] of ZONES) {
    const say = (V) => String(cardsIn(V.players.find((p) => p.seat === seat), z));
    if (Vs.some((V) => say(V) !== say(Vs[0]))) out.push([seat, z, name]);
  }
  return out;
}
function board(V, rows, now) {
  const seat = (s) => V.players.find((p) => p.seat === s);
  const palette = (s, name) => el('span', `gw-rb-pal is-${s}`, el('i', '', name), seat(s).palette.map((st) => el('span', 'gw-rb-slot', pile(V, st, now))));
  const canvas = el('span', 'gw-rb-canvas', [...R.WHEEL].map((c) => { const s = el('span', 'gw-rb-spot', V.canvas[c].length ? pile(V, V.canvas[c], now) : icon(c, 'gw-rb-open')); s.style.left = SPOT[c][0] + '%'; s.style.top = SPOT[c][1] + '%'; return s; }));
  canvas.style.backgroundImage = `url("${ART}mats/canvas_mat.webp")`;
  const row = ([s, z, name]) => { const l = cardsIn(seat(s), z), pets = z === 'extra' || z === 'wiped'; return el('span', `gw-rb-row is-${s} is-${z}`, el('i', '', (s === 'a' ? 'Your ' : 'Rival’s ') + name), l.length ? l.map((x) => (pets ? token(V, x, { small: true, now: now.has(x) }) : colorCard(x))) : el('em', '', 'empty')); };
  const e = el('span', 'gw-rb-board', palette('b', 'Rival'), canvas, palette('a', 'You'), rows.length ? el('span', 'gw-rb-rows', rows.map(row)) : null);
  e.dataset.pic = 'table';
  return label(e, 'The table: your Pets are named on yellow, your Rival’s on pink');
}
/** A played scene's frames, each drawn: [{ node, frame }]. */
export function boards(frames) {
  const Vs = frames.map((f) => R.view(f.S, 'a')), rows = rowsOf(Vs);
  return Vs.map((V, i) => ({ frame: frames[i], node: () => board(V, rows, i ? changed(Vs[i - 1], V) : new Set()) }));
}
