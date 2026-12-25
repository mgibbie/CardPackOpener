// inkwell.js — Inkwell on the wiki (#/inkwell). Tiles are the game's own (inkwell/css/inkwell.css) and every word is scored by its
// engine. The words shown are picked by hand; the test checks each is in the game's dictionary and can be spelt from its bag.
import * as E from '../../inkwell/js/engine.js';
import { runGame, sharedRules, rulesSection } from './rungame.js';
import { plural } from './kit.js';

if (!E.wordsVersion()) E.setWords(['ink'], 1);   // (a run will not begin without a dictionary; nothing here asks it for a word)
const U = {};
const { CHIPS, LEN_MULT, QUILL, TILE_KINDS, START_BAG } = E;
const h = (...a) => U.K.h(...a);

// ---------------------------------------------------------------- tiles, drawn
/** 'WORD' -> its tiles; kinds: { 0: 'g', 3: 'h' } */
const tilesOf = (word, kinds = {}) => [...word].map((l, i) => ({ l, k: kinds[i] || '' }));
export function drawTiles(tiles, o = {}) {
  return h('div', { class: 'gw-iw' + (o.big ? ' big' : o.small ? ' small' : ''), style: `--n:${tiles.length}`, 'data-pic': 'tiles', role: 'img', 'aria-label': tiles.map((t) => t.l).join('') },
    h('div', { class: 'iw-row' }, tiles.map((t, i) => h('div', { class: 'iw-tile' + (t.k ? ' is-' + t.k : '') + (o.ring && o.ring(t, i) ? ' is-cursor' : '') + (o.used && o.used.includes(i) ? ' is-used' : '') }, t.l, h('small', null, CHIPS[t.l] + (t.k === 'h' ? 25 : 0))))));
}
const score = (word, ctx = {}, kinds) => E.scoreWord(tilesOf(word, kinds), ctx);
/** A word in tiles and what it scores. */
const scene = (word, ctx, o = {}) => h('div', { class: 'gw-rg-scene' }, drawTiles(tilesOf(word, o.kinds), o), U.P.sum(score(word, ctx, o.kinds)));

// ---------------------------------------------------------------- word lengths
const LEN = { 2: ['OX', 'AT', 'WE'], 3: ['INK', 'FOX', 'TEA'], 4: ['WORD', 'QUIZ', 'RAIN'], 5: ['STORY', 'WATER', 'JOKER'], 6: ['LETTER', 'GARDEN', 'WIZARD'], 7: ['CHAPTER', 'JOURNEY', 'WEATHER'], 8: ['NOTEBOOK', 'MOUNTAIN', 'KEYBOARD'] };
const lengths = {
  label: 'Word lengths', kind: 'Word length', short: 'Longer words multiply more.', sub: 'A word’s Mult comes from its length. A quill for a length makes every word of it score more.', grid: 'scenes',
  items: Object.keys(LEN).map((n) => ({ id: n, n: +n, name: n + ' letters', text: `x${LEN_MULT[n]} Mult.`, icon: tileSvg(n) })),
  art: (x, big) => scene(LEN[x.n][0], {}, { big }),
  facts: (x) => [['Mult', 'x' + LEN_MULT[x.n]], ['A letter more', x.n < E.MAX_WORD ? `x${LEN_MULT[x.n + 1]}` : 'No: a word is 8 letters at most'], ['Quill', x.n >= 3 ? `+${QUILL.chips} Chips and +${QUILL.mult(x.n)} Mult, for ${QUILL.price} coins` : 'None is sold for 2 letters']],
  body: (x) => {
    const { K, P } = U, w = LEN[x.n][0], out = [K.sect('Three of them', null, P.figs(LEN[x.n].map((v) => P.fig(scene(v)))))];
    if (x.n >= 3) out.push(K.sect('With its quill', `Sold in the shop. Each one you buy raises every word of ${x.n} letters, for the rest of the run.`, K.table(['Quills', 'Chips', 'Mult', w + ' scores'], [0, 1, 2, 3, 5].map((n) => { const r = score(w, { quills: { [x.n]: n } }); return [n ? String(n) : 'None', P.num(r.chips), P.num(r.mult), h('b', null, E.fmt(r.score))]; }))));
    out.push(K.sect('Beside the others', null, P.bars(Object.keys(LEN).map((n) => ({ name: n + ' letters', n: LEN_MULT[n], href: K.at('lengths', n), now: +n === x.n })), (n) => 'x' + n)));
    return out;
  },
};

// ---------------------------------------------------------------- letters
function tileSvg(l, bg = '#f2ead8', low = '#c9b98f') { return `<rect x="6" y="6" width="36" height="40" rx="6" fill="${low}"/><rect x="6" y="2" width="36" height="40" rx="6" fill="${bg}"/><text x="24" y="33" font-family="monospace" font-weight="bold" font-size="28" text-anchor="middle" fill="#2a3739">${l}</text>`; }
export const WORDS = {
  A: ['APPLE', 'SALAD', 'AWAY'], B: ['BREAD', 'RABBIT', 'BABY'], C: ['CLOUD', 'CIRCLE', 'CAT'], D: ['DREAM', 'PUDDLE', 'ROAD'], E: ['EAGLE', 'TREE', 'SLEEP'], F: ['FLAME', 'LEAF', 'FISH'], G: ['GHOST', 'EGG', 'SUGAR'],
  H: ['HOUSE', 'BEACH', 'HAT'], I: ['ISLAND', 'RAIN', 'INDIGO'], J: ['JEWEL', 'JOKER', 'JAM'], K: ['KNIGHT', 'DARK', 'KEY'], L: ['LEMON', 'BALL', 'SHELL'], M: ['MOUSE', 'SUMMER', 'ARM'], N: ['NIGHT', 'DINNER', 'PEN'],
  O: ['OCEAN', 'BOOK', 'MOON'], P: ['PAPER', 'HAPPY', 'SHIP'], Q: ['QUEEN', 'QUIET', 'QUIZ'], R: ['RIVER', 'MIRROR', 'STAR'], S: ['STONE', 'GRASS', 'SEASON'], T: ['TIGER', 'BUTTER', 'NEST'], U: ['UNCLE', 'SUN', 'UNUSUAL'],
  V: ['VIOLET', 'OVEN', 'WAVE'], W: ['WATER', 'SNOW', 'WINTER'], X: ['XENON', 'FOX', 'WAX'], Y: ['YELLOW', 'YES', 'SKY'], Z: ['ZEBRA', 'LAZY', 'MAZE'],
};
const inBag = (l) => [...START_BAG].filter((x) => x === l).length;
/** How often an opening hand has at least one. */
const inHand = (l) => { let p = 1; for (let i = 0; i < E.HAND; i++) p *= (START_BAG.length - inBag(l) - i) / (START_BAG.length - i); return Math.round((1 - p) * 100) + '%'; };
const isVowel = (l) => 'AEIOU'.includes(l), isHard = (l) => 'JKQVWXZ'.includes(l);
const letters = {
  label: 'Letters', kind: 'Letter', short: 'What each is worth, and how many you have.', sub: `Your bag begins with ${START_BAG.length} tiles. Rare letters are worth more Chips.`, grid: 'mons',
  items: Object.keys(CHIPS).sort().map((l) => ({ id: l.toLowerCase(), l, name: l, text: `${CHIPS[l]} Chips. ${inBag(l)} in the bag.`, icon: tileSvg(l) })),
  sorts: [{ id: 'az', label: 'A to Z' }, { id: 'chips', label: 'By Chips', cmp: (a, b) => CHIPS[b.l] - CHIPS[a.l] || a.l.localeCompare(b.l) }, { id: 'bag', label: 'By how many', cmp: (a, b) => inBag(b.l) - inBag(a.l) || a.l.localeCompare(b.l) }],
  art: (x, big) => drawTiles(tilesOf(x.l), { big }), cover: () => drawTiles(tilesOf('INKWELL')),
  lead: (x) => `${CHIPS[x.l]} Chips.`,
  facts: (x) => [['Chips', CHIPS[x.l]], ['In your bag', `${inBag(x.l)} of ${START_BAG.length}`], ['In your first hand', inHand(x.l) + ' of the time'], ['Vowel', isVowel(x.l) ? U.K.link(U.K.at('charms', 'vowels'), 'Yes: Open Vowels counts it') : null], ['Hard letter', isHard(x.l) ? U.K.link(U.K.at('charms', 'hard'), 'Yes: Hard Edges counts it') : null], ['S at the end', x.l === 'S' ? U.K.link(U.K.at('charms', 'plural'), 'Plural pays for it') : null]],
  body: (x) => {
    const { K, P } = U, w = WORDS[x.l][0], i = w.indexOf(x.l);
    return [
      K.sect('Words with it', null, P.figs(WORDS[x.l].map((v) => P.fig(scene(v, {}, { ring: (t) => t.l === x.l }))))),
      K.sect('Gilded and heavy', 'The shop sells special tiles, of any letter in the bag you begin with. They join your bag.', P.figs(['g', 'h'].map((k) => P.fig(scene(w, {}, { kinds: { [i]: k } }), `${TILE_KINDS[k].name}: ${TILE_KINDS[k].text}.`)))),
    ];
  },
  after: () => U.K.sect('The bag you begin with', `All ${START_BAG.length} tiles.`, h('div', { class: 'gw-iw-bag', 'data-pic': 'bag' }, Object.keys(CHIPS).sort().map((l) => h('a', { href: U.K.at('letters', l.toLowerCase()) }, drawTiles(tilesOf(l.repeat(inBag(l))), { small: true }))))),
};

// ---------------------------------------------------------------- special tiles
const KIND = { plain: { id: 'plain', k: '', name: 'Plain', text: 'Gives its letter’s Chips.' }, gilded: { ...TILE_KINDS.g, id: 'gilded', k: 'g' }, heavy: { ...TILE_KINDS.h, id: 'heavy', k: 'h' } };
const all = (w, k, n = w.length) => Object.fromEntries([...w].slice(0, n).map((_, i) => [i, k]));
const tiles = {
  label: 'Special tiles', kind: 'Tile', short: 'Gilded and heavy tiles.', sub: 'A special tile is bought in the shop and joins your bag for the rest of the run.', grid: 'scenes',
  items: Object.values(KIND).map((k) => ({ ...k, icon: tileSvg('A', { g: '#f3d77a', h: '#c9d3e6' }[k.k], { g: '#b48f34', h: '#7f8aa3' }[k.k]) })),
  meta: (x) => (x.price ? plural(x.price, 'coin') : 'Yours at the start'), art: (x, big) => drawTiles(tilesOf('INK', all('INK', x.k)), { big }),
  facts: (x) => [['Price', x.price ? plural(x.price, 'coin') : null], ['Which letter', x.price ? 'The shop says: one from the bag you begin with' : 'Any'], ['How many', x.k ? 'As many as you can buy' : `${START_BAG.length} at the start`]],
  body: (x) => (x.k ? [
    U.K.sect('With it and without it', null, U.P.versus(score('STORY'), score('STORY', {}, { 0: x.k }))),
    U.K.sect('More of them in one word', null, U.P.figs([0, 1, 2, 3, 5].map((n) => U.P.fig(scene('STORY', {}, { kinds: all('STORY', x.k, n) }), n ? null : 'None.')))),
  ] : [U.K.sect('What each letter gives', null, U.P.bars(Object.keys(CHIPS).sort((a, b) => CHIPS[b] - CHIPS[a] || a.localeCompare(b)).map((l) => ({ name: l, n: CHIPS[l], href: U.K.at('letters', l.toLowerCase()) }))))]),
};

// ---------------------------------------------------------------- charms
const CHARM = {
  vowels: { does: 'chips', words: ['ADIEU', 'OCEAN', 'QUEUE'], ring: (t) => isVowel(t.l) }, hard: { does: 'mult', words: ['QUIZ', 'JOKER', 'WAX'], ring: (t) => isHard(t.l) }, long: { does: 'mult', words: ['GARDEN', 'JOURNEY', 'NOTEBOOK'] },
  short: { does: 'mult', words: ['FOX', 'OX', 'TEA'] }, double: { does: 'mult', words: ['LETTER', 'BALL', 'YELLOW'], ring: (t, i, w) => w[i - 1] === t.l || w[i + 1] === t.l }, first: { does: 'mult', words: ['WATER', 'INK', 'CHAPTER'] }, last: { does: 'mult', words: ['STORM', 'RAIN', 'WIZARD'] },
  ink: { does: 'more' }, page: { does: 'more' }, bookends: { does: 'mult', words: ['TREAT', 'EAGLE', 'RIVER'], ring: (t, i, w) => i === 0 || i === w.length - 1 }, plural: { does: 'chips', words: ['STARS', 'CATS', 'LETTERS'], ring: (t, i, w) => i === w.length - 1 }, bighand: { does: 'more' }, piggy: { does: 'coins' },
};
const with1 = (c) => ({ charms: [c], first: true, last: true });
const ringed = (c, w) => (CHARM[c].ring ? (t, i) => CHARM[c].ring(t, i, w) : null);
const HANDFUL = tilesOf('RAINYDOG');
const glyph = (ch) => () => h('span', { class: 'gw-iw-glyph' }, ch);
const charmArt = (c, big) => (c.id === 'ink' ? U.P.many(E.SWAPS, 1, glyph('↻')) : c.id === 'page' ? U.P.many(E.PLAYS, 1, glyph('✎')) : c.id === 'bighand' ? drawTiles([...HANDFUL, { l: 'S', k: '' }], { big, ring: (t, i) => i === E.HAND }) : scene(CHARM[c.id].words[0], with1(c.id), { big, ring: ringed(c.id, CHARM[c.id].words[0]) }));
function charmBody(c) {
  const { K, P } = U, vs = (what, n, m) => K.sect(what, null, P.bars([{ name: 'Without it', n }, { name: 'With it', n: m, now: true }]));
  if (c.id === 'ink') return [vs('Redraws for a level', E.SWAPS, E.SWAPS + 1), K.sect('What a redraw does', `It throws back up to ${E.SWAP_MAX} tiles and draws as many new ones.`, P.figs(P.fig(drawTiles(HANDFUL), 'A hand of 8.')))];
  if (c.id === 'page') return [vs('Words for a level', E.PLAYS, E.PLAYS + 1), K.sect('What each word has to score', 'To reach each level’s target, if you share it out.', K.table(['Level', `In ${E.PLAYS} words`, `In ${E.PLAYS + 1} words`], E.TARGETS.map((t, i) => [K.link(K.at('levels', String(i + 1)), 'Level ' + (i + 1)), E.fmt(Math.ceil(t / E.PLAYS)), h('b', null, E.fmt(Math.ceil(t / (E.PLAYS + 1))))])))];
  if (c.id === 'bighand') return [vs('Tiles in your hand', E.HAND, E.HAND + 1), K.sect('Without it and with it', null, P.figs(P.fig(drawTiles(HANDFUL), 'A hand of 8.'), P.fig(drawTiles([...HANDFUL, { l: 'S', k: '' }], { ring: (t, i) => i === E.HAND }), 'A hand of 9. A word is still 8 letters at most.')))];
  const w = CHARM[c.id].words[0], b = score(w, with1(c.id));
  return [
    K.sect('With it and without it', w[0] + w.slice(1).toLowerCase() + '.', P.versus(score(w), b), P.lines(b.lines)),
    K.sect('More words it raises', null, P.figs(CHARM[c.id].words.slice(1).map((v) => { const a = score(v), r = score(v, with1(c.id)); return P.fig(scene(v, with1(c.id), { ring: ringed(c.id, v) }), `${E.fmt(a.score)} without it: ${E.fmt(r.score - a.score)} more.`); }))),
  ];
}

// ---------------------------------------------------------------- levels
const share = (l) => Math.ceil(E.TARGETS[l - 1] / E.PLAYS);
const ALL = Object.values(LEN).flat();
/** The word shown that does a level's share by the least. */
const enough = (n) => ALL.map((w) => ({ w, s: score(w).score })).sort((a, b) => a.s - b.s).find((x) => x.s >= n) || ALL.map((w) => ({ w, s: score(w).score })).sort((a, b) => b.s - a.s)[0];
const levels = {
  each: 'words', count: E.PLAYS, pay: '4 coins, and 2 more for each word left', text: () => `${E.PLAYS} words and ${E.SWAPS} redraws.`,
  art: (l, big) => scene(enough(share(l)).w, {}, { big }),
  facts: (l) => [['A word that does it', enough(share(l)).w], ['Its length', U.K.link(U.K.at('lengths', String(enough(share(l)).w.length)), enough(share(l)).w.length + ' letters')]],
  body: (l) => [U.K.sect('What it takes', `A word of each length, with no quills and no charms, and how many like it reach ${E.fmt(E.TARGETS[l - 1])}. You have ${E.PLAYS} words.`,
    U.K.table(['Length', 'A word', 'Scores', 'How many'], Object.keys(LEN).map((n) => { const w = LEN[n][0], s = score(w).score, k = Math.ceil(E.TARGETS[l - 1] / s); return [U.K.link(U.K.at('lengths', n), n + ' letters'), drawTiles(tilesOf(w), { small: true }), E.fmt(s), k <= E.PLAYS ? h('b', { class: 'gw-rg-up' }, String(k)) : `${k}: too many`]; })))],
};

// ---------------------------------------------------------------- rules
const TURN = { hand: 'RIAETNWO', word: 'WATER' };
const usedIn = (hand, word) => { const left = [...word], out = []; [...hand].forEach((l, i) => { const k = left.indexOf(l); if (k >= 0) { left.splice(k, 1); out.push(i); } }); return out; };
const rules = [
  { id: 'spell', name: 'Spelling', text: `You hold ${E.HAND} tiles. Spell a word of ${E.MIN_WORD} to ${E.MAX_WORD} letters with them.`, art: (big) => drawTiles(tilesOf(TURN.hand), { big }),
    facts: () => [['Your hand', `${E.HAND} tiles`], ['A word', `${E.MIN_WORD} to ${E.MAX_WORD} letters, in the game’s dictionary`], ['Words', `${E.PLAYS} a level`], ['After a word', 'You draw back up to a full hand']],
    body: () => [U.K.sect('One word', null, U.P.figs(U.P.fig(drawTiles(tilesOf(TURN.hand)), 'Your hand.'), U.P.fig(h('div', { class: 'gw-rg-scene' }, drawTiles(tilesOf(TURN.hand), { used: usedIn(TURN.hand, TURN.word) }), scene(TURN.word)), 'Five of its tiles, played.')))] },
  { id: 'score', name: 'Scoring', text: 'A word scores its letters’ Chips x the Mult for its length.', art: (big) => scene('STORY', {}, { big }),
    facts: () => [['Chips', 'The number on each tile, added up'], ['Mult', 'From the length'], ['Fractions', 'Rounded down']],
    body: () => [U.K.sect('Longer is worth more', null, U.K.table(['Length', 'A word', 'Mult', 'Scores'], Object.keys(LEN).map((n) => [U.K.link(U.K.at('lengths', n), n + ' letters'), drawTiles(tilesOf(LEN[n][0]), { small: true }), 'x' + LEN_MULT[n], h('b', null, E.fmt(score(LEN[n][0]).score))])))] },
  { id: 'redraw', name: 'Redraws', text: `Throw back up to ${E.SWAP_MAX} tiles and draw new ones. You have ${E.SWAPS} redraws a level.`, art: (big) => drawTiles(tilesOf('UUIVOWAE'), { big, used: [0, 1, 3, 4] }),
    facts: () => [['Redraws', `${E.SWAPS} a level`], ['Tiles each time', `Up to ${E.SWAP_MAX}`], ['It costs a word', 'No']],
    body: () => [U.K.sect('Before and after', null, U.P.figs(U.P.fig(drawTiles(tilesOf('UUIVOWAE'), { used: [0, 1, 3, 4] }), 'The faded tiles go back.'), U.P.fig(drawTiles(tilesOf('TRIDNWAE'), { ring: (t, i) => [0, 1, 3, 4].includes(i) }), 'Four new ones.'), U.P.fig(scene('TRAINED'), 'And a word of 7.')))] },
  { id: 'bag', name: 'The bag', text: `${START_BAG.length} tiles, dealt afresh every level. The tiles you buy join it.`, art: () => h('div', { class: 'gw-iw-bag', 'data-pic': 'bag' }, ['E', 'A', 'T', 'Q'].map((l) => drawTiles(tilesOf(l.repeat(inBag(l))), { small: true }))),
    facts: () => [['Tiles', START_BAG.length], ['Vowels', [...START_BAG].filter(isVowel).length], ['The commonest', `E: ${inBag('E')}`], ['Only one of each', Object.keys(CHIPS).filter((l) => inBag(l) === 1).sort().join(', ')]], body: () => [letters.after()] },
  { id: 'target', name: 'The target', text: `You have ${E.PLAYS} words to reach a level’s target. Reach it and the level ends at once.`, art: () => U.P.meter(['WATER', 'GARDEN'].reduce((n, w) => n + score(w).score, 0), E.TARGETS[2]),
    facts: () => [['Words', `${E.PLAYS} a level`], ['Words left', 'Pay 2 coins each'], ['Not reached', 'The run is over']],
    body: () => { let sum = 0; return [U.K.sect('A first level', null, U.P.figs(['RAIN', 'STORY'].map((w, i) => { sum += score(w).score; return U.P.fig(h('div', { class: 'gw-rg-scene' }, scene(w), U.P.meter(sum, E.TARGETS[0])), `Word ${i + 1}.`); })))]; } },
  { id: 'quills', name: 'Quills', text: 'A quill belongs to a word length, from 3 letters to 8. Every word that long scores more for the rest of the run.', art: (big) => scene('WORD', { quills: { 4: 2 } }, { big }),
    facts: () => [['Price', plural(QUILL.price, 'coin')], ['How often', 'As many times as you like']],
    body: () => [U.K.sect('What each gives', null, U.K.table(['Length', 'Chips', 'Mult', 'Without', 'With one', 'With three'], [3, 4, 5, 6, 7, 8].map((n) => { const s = (q) => E.fmt(score(LEN[n][0], { quills: { [n]: q } }).score); return [U.K.link(U.K.at('lengths', String(n)), n + ' letters'), '+' + QUILL.chips, '+' + QUILL.mult(n), s(0), s(1), h('b', null, s(3))]; })))] },
  ...sharedRules(E, U, { seed: 'page', start: 4, leftover: '2 more for each word left', charmArt, kinds: [['A charm', 0.4, '#/inkwell/charms'], ['A quill', 0.3, '#/inkwell/rules/quills'], ['A special tile', 0.3, '#/inkwell/tiles']],
    offer: (o) => (o.t === 'charm' ? { name: E.CHARMS[o.id].name, text: E.CHARMS[o.id].text, art: U.P.charmDot(), href: U.K.at('charms', o.id) }
      : o.t === 'quill' ? { name: `Quill of ${o.len}`, text: `Words of ${o.len} letters: +${QUILL.chips} Chips and +${QUILL.mult(o.len)} Mult`, art: h('span', { class: 'gw-iw-glyph' }, '✎'), href: U.K.at('lengths', String(o.len)) }
        : { name: `${TILE_KINDS[o.k].name} ${o.l}`, text: TILE_KINDS[o.k].text, art: drawTiles([{ l: o.l, k: o.k }]), href: U.K.at('tiles', o.k === 'g' ? 'gilded' : 'heavy') }) }),
];

export const { view, search, PAGES, undrawn } = runGame({
  id: 'inkwell', name: 'Inkwell', css: '/inkwell/css/inkwell.css', E, U,
  lead: `Spell words from ${E.HAND} letter tiles and build the bag they come from. ${E.LEVELS} levels, ${E.PLAYS} words each.`,
  levels, charms: { does: Object.fromEntries(Object.entries(CHARM).map(([k, v]) => [k, v.does])), odds: 0.4, art: charmArt, body: charmBody },
  sections: { rules: rulesSection(rules), lengths, letters, tiles, levels: 'levels', charms: 'charms' },
  overview: () => [U.K.sect('The letters', 'The Chips each is worth, on the tile.', h('div', { class: 'gw-iw-all', 'data-pic': 'letters' }, Object.keys(CHIPS).sort().map((l) => h('a', { href: U.K.at('letters', l.toLowerCase()), 'aria-label': l }, drawTiles(tilesOf(l))))))],
});
/** What the pages show (for the test). */
export const examples = () => ({ words: [...new Set([...ALL, ...Object.values(WORDS).flat(), ...Object.values(CHARM).flatMap((c) => c.words || []), TURN.word, 'STORY', 'TRAINED', 'INK', 'RAIN', 'GARDEN'])],
  charms: Object.entries(CHARM).filter(([, c]) => c.words).map(([id, c]) => ({ id, each: c.words.map((w) => [w, score(w).score, score(w, with1(id)).score]) })) });
