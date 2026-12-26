// pairofpears_art.js — the pictures of the PAIR OF PEARS wiki (./pairofpears.js). Every card is painted by the game's own card
// painter (pairofpears/js/fruitcard.js) and every scene is PLAYED on its rules (pairofpears/js/pear.js): a run with these cards
// and charms is set up, the cards are flipped, and what the picture says it paid is what the rules paid.
import * as R from '../../pairofpears/js/pear.js';
import { composeFruitFace, cardData } from '../../pairofpears/js/fruitcard.js';
import { loadAll } from '../../pairofpears/js/assets.js';
import { loadImages } from '../../micatro/js/ui/assets.js';
import { FACE_W, FACE_H } from '../../micatro/js/ui/cardsprite.js';

export const PIC = '/pairofpears/assets/';
export const src = (name) => PIC + name + '.png';
const el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids.flat().filter((k) => k != null)); return e; };
const label = (e, text) => { e.setAttribute('role', 'img'); e.setAttribute('aria-label', text); return e; };

let READY = null;
export const ready = () => READY || (READY = Promise.all([document.fonts ? document.fonts.load('22px m6x11').catch(() => {}) : null, loadImages(), loadAll()]));

/** 2.5 -> 2½ */
export const half = (n) => {
  const a = Math.abs(n), w = Math.floor(a + 1e-9), f = a - w;
  const part = f > 0.7 ? '¾' : f > 0.45 ? '½' : f > 0.2 ? '¼' : '';
  return (n < 0 ? '−' : '') + (w || !part ? w : '') + part;
};
export const signed = (n) => (n > 0 ? '+' : '') + half(n);
export const icon = (name, alt, cls) => { const i = el('img', 'gw-pp-ico ' + (cls || '')); i.src = src(name); i.alt = alt || ''; return i; };

// ---------------------------------------------------------------- cards
const FACES = new Map();
/** A card's face (no fruit: the back), painted once by the game and kept as a picture. */
export function card(fruit, conds = []) {
  const key = fruit ? fruit + ':' + conds.join(',') : 'back';
  if (!FACES.has(key)) {
    const c = document.createElement('canvas'); c.width = FACE_W; c.height = FACE_H;
    composeFruitFace(c.getContext('2d'), fruit ? cardData({ fruit, conds, up: true }) : { facing: 'back' });
    FACES.set(key, c.toDataURL());
  }
  const i = el('img', 'gw-pp-card'); i.src = FACES.get(key);
  i.alt = fruit ? [...conds.map((k) => R.COND_INFO[k].name), R.cap(fruit)].join(' ') : 'A card face down';
  return i;
}
/** Two of the same card, side by side. */
export const pair = (fruit, conds, big) => el('span', 'gw-pp-pair' + (big ? ' big' : ''), card(fruit, conds), card(fruit, conds));
/** One large card. */
export const single = (fruit, conds) => el('span', 'gw-pp-one', card(fruit, conds));
/** A level's table. cards: the engine's; up(c): is it shown face up. */
export function table(cards, cols, up, cls) {
  const t = el('div', 'gw-pp-table ' + (cls || ''), cards.map((c) => card(up(c) ? c.fruit : null, up(c) ? condsOf(c) : [])));
  t.style.setProperty('--cols', cols); t.dataset.pic = 'table';
  return t;
}
const condsOf = (c) => R.COND_ORDER.filter((k) => (c.conditions || {})[k]);

// ---------------------------------------------------------------- Hearts, Berries, Stars, charms
/** The Hearts bar, as the game draws it. */
export function hearts(n, slots = Math.max(5, Math.ceil(n / 5) * 5), cls) {
  const full = Math.floor(n + 1e-9), part = n - full >= 0.5 - 1e-9;
  return label(el('span', 'gw-pp-hearts ' + (cls || ''), Array.from({ length: slots }, (_, i) => {
    const e = el('span', 'gw-pp-heart' + (i < full ? '' : ' is-empty'), icon('heart'));
    if (i === full && part) e.append(el('span', 'gw-pp-hfill', icon('heart')));
    return e;
  })), half(n) + ' Hearts');
}
/** So many of a thing in a row (Berries, Stars). */
export const row = (name, n, alt) => label(el('span', 'gw-pp-row', Array.from({ length: n }, () => icon(name))), alt || String(n));
export const sellOf = (id) => Math.max(1, Math.floor(R.CHARMS[id].cost * 0.5 + 0.5));
/** A charm in its slot, with what it sells for (none: an empty slot). */
export function charm(id, sell, big) {
  if (!id) return label(el('span', 'gw-pp-slot is-open' + (big ? ' big' : '')), 'An empty charm slot');
  const e = el('span', 'gw-pp-slot' + (big ? ' big' : ''), icon(id, R.CHARMS[id].name));
  if (sell !== false) e.append(el('span', 'gw-pp-sv', String(sell || sellOf(id))));
  return e;
}
export const slots = (ids, big) => el('span', 'gw-pp-slots', [0, 1, 2, 3].map((i) => charm(ids[i] || null, 0, big)));

// ---------------------------------------------------------------- playing it
export const C = (fruit, ...conds) => ({ fruit, conditions: Object.fromEntries([...(fruit === 'pear' ? ['special'] : []), ...conds].map((k) => [k, 1])) });
/** Set a run up with exactly these cards (their ids are 1, 2, 3 …), charms and numbers. */
export function setup({ cards, charms = [], sells = [], hearts: hp = 3, berries = 0, stars = 0, pairs = 0, level = 3, boosts = {}, seed = 'WIKI', over = {} }) {
  R.startNewRun(seed);
  const s = R.serialize();
  Object.assign(s, { level, hearts: hp, berries, stars, first: null, flipBackTimer: 0, rngN: 0, nextId: cards.length + 1, cards: cards.map((c, i) => ({ id: i + 1, fruit: c.fruit, conditions: { ...c.conditions }, faceUp: false, matched: false })) }, over);
  s.round.pairsMatched = pairs;
  s.charm.inventory = [0, 1, 2, 3].map((i) => (charms[i] ? { id: charms[i], name: R.CHARMS[charms[i]].name, sellValue: sells[i] || sellOf(charms[i]) } : null));
  s.charm.deckConditions = structuredClone(boosts);
  R.restore(s);
  return R.view();
}
/**
 * Play a run: o as setup()'s, with steps: [[ids to flip], …]. After each step: { before, after (the game's views), cards: how each
 * one stands, fx }. The mismatched cards are still up in the picture; they turn back before the next step.
 */
export function play(o) {
  let before = setup(o);
  const flipped = new Set(), gone = new Set();
  return o.steps.map((ids) => {
    const seq = R.serialize().fxSeq;
    ids.forEach((id) => { if (R.reveal(id)) flipped.add(id); });
    const after = R.view(), fx = R.serialize().fx.filter((f) => f.seq > seq), hit = new Set(fx.filter((f) => f.kind === 'match').flatMap((f) => f.ids)), miss = new Set(fx.filter((f) => f.kind === 'mismatch').flatMap((f) => f.ids));
    const real = new Map(R._cards().map((c) => [c.id, c]));
    const cards = after.cards.map((c) => {
      const seen = hit.has(c.id) || miss.has(c.id) || c.peek || (flipped.has(c.id) && c.up && !c.m);
      return { fruit: seen ? c.fruit : null, conds: seen ? condsOf(real.get(c.id)) : [], how: hit.has(c.id) ? 'hit' : miss.has(c.id) ? 'miss' : c.peek ? 'peek' : gone.has(c.id) ? 'gone' : 'rest' };
    });
    hit.forEach((id) => gone.add(id));
    const got = { before, after, cards, fx };
    R.update(1);
    for (const c of R.serialize().cards) if (!c.faceUp) flipped.delete(c.id);
    before = R.view();
    return got;
  });
}
const change = (name, a, b, say = String) => (a === b ? null : el('span', 'gw-pp-delta ' + (b > a ? 'is-up' : 'is-down'), icon(name), say(a), el('i', null, '▶'), el('b', null, say(b))));
/** One step of play() as a picture: the cards, and what it did to the Hearts, Berries and Stars. o: { charms: show the slots, none: what to say when nothing changed } */
export function frame(s, o = {}) {
  const cards = el('span', 'gw-pp-cards', s.cards.map((c) => { const e = el('span', 'gw-pp-c is-' + c.how); if (c.how !== 'gone') e.append(card(c.fruit, c.conds)); return e; }));
  const said = [change('heart', s.before.hearts, s.after.hearts, half), change('berry', s.before.berries, s.after.berries), change('star', s.before.stars, s.after.stars)].filter(Boolean);
  const e = el('div', 'gw-pp-frame', cards, el('span', 'gw-pp-says', said.length ? said : el('span', 'gw-pp-delta', o.none || 'nothing changes')));
  if (o.charms !== false && s.before.charms.some(Boolean)) e.append(el('span', 'gw-pp-slots', s.after.charms.map((c, i) => (s.before.charms[i] || c ? charm(c && c.id, c && c.sell) : null))));
  e.dataset.pic = 'frame';
  return e;
}
/** What a pair pays, by the rules: { berries, hearts, stars, rotten }. nth: it is the level's nth pair. */
export function pays(fruit, conds, { charms = [], nth = 1 } = {}) {
  const cs = C(fruit, ...conds), rest = fruit === 'orange' ? 'lemon' : 'orange';
  const [s] = play({ cards: [cs, cs, C(rest), C(rest)], charms, pairs: nth - 1, steps: [[1, 2]] }), f = s.fx.find((x) => x.kind === 'match');
  return { berries: f.gain, hearts: f.hearts, stars: f.stars, rotten: f.rotten };
}
export const payNode = (p) => {
  const l = [['berry', p.berries], ['heart', p.hearts], ['star', p.stars]].filter(([, n]) => n).map(([k, n]) => el('span', 'gw-pp-pay', '+' + half(n), icon(k)));
  return el('span', 'gw-pp-pays', l.length ? l : 'nothing');
};

// ---------------------------------------------------------------- levels
/** The table a level deals. o: { seed, extra: added cards, rotten: { fruit: cards gone }, boosts } */
export function dealt(level, o = {}) {
  if (level === 1) { R.startNewRun(o.seed || 'WIKI'); return R._cards(); }
  setup({ cards: [C('orange'), C('orange')], level: level - 1, seed: o.seed, boosts: o.boosts, over: { levelClearing: true, levelShopOpen: true } });
  const s = R.serialize();
  if (o.extra) s.charm.extraCards = o.extra;
  if (o.rotten) s.charm.rottenRemoved = o.rotten;
  R.restore(s); R.nextLevel();
  return R._cards();
}
/** Clear a level, holding these charms, and see what it left in the deck: { fruit: { condition: 1 } } */
export function boostsAfter(charms, level, seed) {
  const cards = dealt(level, { seed }).map((c) => ({ fruit: c.fruit, conditions: c.conditions })), pears = cards.map((c, i) => (c.fruit === 'pear' ? i + 1 : 0)).filter(Boolean);
  setup({ cards, charms, level, seed });
  pears.forEach((id) => R.reveal(id));
  return R.view().deckConds;
}
/** The shop after a level: the game's three offers. */
export function shopOf({ seed, berries = 20, level = 4, charms = [] }) {
  const cards = dealt(level, { seed }).map((c) => ({ fruit: c.fruit, conditions: c.conditions }));
  setup({ cards, charms, level, seed, berries });
  cards.forEach((c, i) => { if (c.fruit === 'pear') R.reveal(i + 1); });
  R.continueClear();
  return R.view();
}

/**
 * One level played by somebody who never forgets a card. all: they leave the Pears for last (every pair pays); otherwise
 * the Pears are taken as soon as both are known. Returns { misses, berries }.
 */
function perfect(level, seed, all) {
  const cards = dealt(level, { seed }).map((c) => ({ fruit: c.fruit, conditions: c.conditions }));
  setup({ cards, level, seed, hearts: R.MAX_HEARTS });
  const known = {}, done = new Set(), fresh = cards.map((c, i) => i + 1);
  const learn = (id) => { const f = cards[id - 1].fruit; (known[f] = known[f] || new Set()).add(id); return f; };
  const take = (f) => { [...known[f]].forEach((id) => R.reveal(id)); done.add(f); };
  for (let turn = 0; turn < 200 && R.phase() === 'play'; turn++) {
    const two = Object.keys(known).filter((f) => !done.has(f) && known[f].size === 2), now = two.find((f) => f !== 'pear') || (two.includes('pear') && (!all || !fresh.length) ? 'pear' : null);
    if (!all && two.includes('pear')) take('pear');
    else if (now) take(now);
    else {
      const a = fresh.shift(), f = learn(a), mate = [...known[f]].find((id) => id !== a);
      R.reveal(a);
      if (mate && (f !== 'pear' || !all || !fresh.length)) { R.reveal(mate); done.add(f); }
      else { const b = fresh.shift(); if (b) { const g = learn(b); R.reveal(b); if (g === f) done.add(f); } else { const other = [...known[f === 'pear' ? 'pear' : f]].find((id) => id !== a); if (other) R.reveal(other); } }
    }
    R.update(1);
  }
  const v = R.view();
  return { misses: v.mismatches, berries: v.berries, ended: v.phase === 'clear' };
}
const ODDS = new Map();
/** The average of many levels played so: { misses, berries } */
export function average(level, all, games = 120) {
  const key = level + (all ? 'a' : 'q');
  if (!ODDS.has(key)) {
    let m = 0, b = 0, n = 0;
    for (let i = 0; i < games; i++) { const r = perfect(level, 'M' + i, all); m += r.misses; b += r.berries; n += r.ended ? 1 : 0; }
    ODDS.set(key, { misses: m / games, berries: b / games, ended: n / games });
  }
  return ODDS.get(key);
}
export { R as rules };
