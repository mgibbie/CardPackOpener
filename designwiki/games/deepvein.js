// deepvein.js — Deepvein on the wiki (#/deepvein). Every wall is drawn in the game's own style from its own engine: the numbers
// on a tile, what a dig opens and what it scores are what the game would do, so none of it can be out of date.
import * as E from '../../deepvein/js/engine.js';
import { runGame, sharedRules, rulesSection } from './rungame.js';
import { plural } from './kit.js';

const U = {};
const { W, H, TILES, ENTRANCE, NEAR, ORES } = E;
const h = (...a) => U.K.h(...a);
const ORE = Object.keys(ORES), isOre = (c) => ORE.includes(c);
const at = (x, y) => y * W + x;

// ---------------------------------------------------------------- a wall, drawn
/** o: { wall, open, hard, lit, level: (from a run: a tile shows what it would in the game; without a level, both its numbers), likes: a shape's map, to tint where ore or gas is likelier, last, blast: [tiles], under: show what the closed tiles hide, marks: { tile: 'g' | 'o' }, ring: [tiles], crop: [x, y, w, h], size: a tile's largest side } */
export function drawWall(o) {
  const [x0, y0, w, n] = o.crop || [0, 0, W, H], cells = [];
  for (let y = y0; y < y0 + n; y++) for (let x = x0; x < x0 + w; x++) {
    const i = at(x, y), c = o.wall[i], open = o.open[i] === '1', seen = open || o.under;
    const rock = c === '#' ? 'is-pillar' : '', hd = !seen && o.hard && o.hard[i] !== '0' ? o.hard[i] : '', like = !seen && o.likes ? { o: 'is-more-ore', h: 'is-more-ore', x: 'is-more-gas' }[o.likes[i]] || '' : '';
    const cl = ['dv-cell', rock, hd ? 'is-hard' + (hd === '2' ? ' is-cracked' : '') : '', like, rock ? '' : open ? 'is-open' : seen ? 'is-open is-hid' : '', seen && isOre(c) ? 'is-ore' : '', seen && c === '*' ? 'is-gas' : '', i === o.last ? 'is-last' : '', (o.blast || []).includes(i) ? 'is-blast' : '', (o.ring || []).includes(i) ? 'is-cursor' : ''].filter(Boolean).join(' ');
    const kids = [];
    if (seen && c === '*') kids.push('☁');
    else if (seen && isOre(c)) kids.push(h('span', { class: 'dv-gem', style: 'background:' + ORES[c].color }));
    if (hd === '2') kids.push(h('span', { class: c === '*' ? 'dv-in-gas' : 'dv-in-safe' }, c === '*' ? '☁' : '✓'));
    if (open && c !== '*' && c !== '#') { const k = o.level ? E.shows(o, i) : E.clues(o.wall, o.open, i); if (k.sum) kids.push(h('span', { class: 'n-sum' }, k.sum)); if (k.gas) kids.push(h('span', { class: 'n-gas' }, k.gas)); if (k.ore) kids.push(h('span', { class: 'n-ore' }, k.ore)); }
    if (!seen && o.marks && o.marks[i]) kids.push(h('span', { class: o.marks[i] === 'g' ? 'dv-mark-g' : 'dv-mark-o' }, o.marks[i] === 'g' ? '✖' : '◆'));
    cells.push(h('div', { class: cl }, kids));
  }
  return h('div', { class: 'gw-dv' + (o.big ? ' big' : ''), 'data-pic': 'wall', style: `--n:${w}`, role: 'img', 'aria-label': 'A wall of rock' }, h('div', { class: 'dv-wall', style: `grid-template-columns:repeat(${w}, var(--cs))` }, cells));
}
/** What of a run is drawn. */
const of = (S) => ({ wall: S.wall, open: S.open, hard: S.hard, lit: S.lit, level: S.level });
const lamps = (n, out = 0) => U.P.many(n, 0, (i) => h('span', { class: 'gw-dv-lamp' + (i >= n - out ? ' is-out' : '') }, '🔦'));
const icons = (n, plus, ch) => U.P.many(n, plus, () => ch);

// ---------------------------------------------------------------- walls to show things on
// (one wall for every example; what is around the top middle is always clear, as in the game)
const ROWS = ['.........', '.*......c', '..cs..*..', '*..g.c...', '...*.m.s.', '.c...*..c', '*..s...*.'];
const WALL = ROWS.join('');
/** A run standing on that wall, with these charms, and the digs done: [x, y] digs, [x, y, 'blast'] blasts. */
function play(acts, charms = [], o = {}) {
  const S = E.create('wiki');
  S.level = o.level || 1; S.charms = charms.slice(); S.wall = o.wall || WALL; S.open = [...S.wall].map((c) => (c === '#' ? '1' : '0')).join(''); S.hard = o.hard || '0'.repeat(TILES); S.lit = '0'.repeat(TILES); S.digs = 99;
  E.act(S, { t: 'dig', at: ENTRANCE });   // the way in, and all that opens from it
  S.digs = o.digs || E.digsFor(S); S.dynamite = 9; S.streak = 0; S.score = o.score || 0; S.reached = false; S.last = null;
  const did = [];
  for (const [x, y, how] of acts) { const r = E.act(S, { t: how || 'dig', at: at(x, y) }); if (!r.ok) throw new Error('the wiki’s example cannot be dug: ' + r.error); did.push({ ...S.last }); }
  return { S, did, last: did[did.length - 1] };
}
const drawn = (r, o = {}) => drawWall({ ...of(r.S), last: r.last ? r.last.at : undefined, ...o });
const sum = (l, cls) => U.P.sum({ chips: l.chips, mult: l.mult, score: l.gained }, cls);
/** The wall after the digs, and what the last one scored. */
const scene = (r, o) => h('div', { class: 'gw-rg-scene' }, drawn(r, o), sum(r.last));
const CROP = [1, 1, 7, 4];

const STREAK = [[3, 2], [3, 3], [5, 3]];
const CHARM = {
  canary: { does: 'more', acts: [[1, 1]] },
  geologist: { does: 'chips', acts: [[3, 2]] },
  pack: { does: 'more' },
  prospector: { does: 'mult', acts: STREAK },
  copper: { does: 'chips', acts: [[2, 2]] },
  lucky: { does: 'mult', acts: [[3, 3]] },
  steady: { does: 'mult', acts: [[3, 2], [4, 2], [3, 3]] },
  cutter: { does: 'chips', acts: [[5, 4]] },
  lastdig: { does: 'mult', acts: [[3, 3]], digs: 1 },
  blaster: { does: 'more' },
  piggy: { does: 'coins' },
};
const SAY = {
  prospector: 'Three ores in a row: silver, gold and copper.', lucky: 'The first ore of the level.', steady: 'A silver, an empty dig, then a gold.', lastdig: 'One dig left, spent on gold.',
  geologist: 'One silver.', copper: 'One copper.', cutter: 'One Gem.',
};
const charmRuns = (id) => { const c = CHARM[id], o = { digs: c.digs }; return [play(c.acts, [], o), play(c.acts, [id], o)]; };
function charmArt(c, big) {
  const o = big ? { big, crop: [0, 0, W, H] } : { crop: CROP };
  if (c.id === 'pack') return icons(E.DIGS[0], 3, '⛏');
  if (c.id === 'blaster') return icons(1, 1, '🧨');
  const r = play(CHARM[c.id].acts, [c.id], { digs: CHARM[c.id].digs });
  if (c.id === 'canary') return h('div', { class: 'gw-rg-scene' }, drawn(r, { ...o, crop: big ? o.crop : [0, 0, 6, 4] }), lamps(E.LAMPS));
  return scene(r, o);
}
function charmBody(c) {
  const { K, P } = U;
  if (c.id === 'pack') return [K.sect('Digs for a level', null, K.table(['Level', 'Without it', 'With it'], E.DIGS.map((n, i) => ['Level ' + (i + 1), String(n), h('b', { class: 'gw-rg-up' }, String(n + 3))])))];
  if (c.id === 'blaster') return [K.sect('What dynamite does', null, P.figs(blastFigs()))];
  if (c.id === 'canary') return [K.sect('The first gas of a level', null, P.figs(P.fig(h('div', { class: 'gw-rg-scene' }, drawn(play(CHARM.canary.acts)), lamps(E.LAMPS, 1)), 'Without it, a lamp goes out.'), P.fig(h('div', { class: 'gw-rg-scene' }, drawn(play(CHARM.canary.acts, ['canary'])), lamps(E.LAMPS)), 'With it, none does. The dig is still spent, and the run of ore still ends.')))];
  const [a, b] = charmRuns(c.id), row = (l) => ({ chips: l.chips, mult: l.mult, score: l.gained });
  const out = [K.sect('With it and without it', SAY[c.id], P.versus(row(a.last), row(b.last)))];
  if (CHARM[c.id].acts.length > 1) out.push(K.sect('Dig by dig', null, P.figs(b.did.map((l, i) => P.fig(h('div', { class: 'gw-rg-scene' }, drawn(play(CHARM[c.id].acts.slice(0, i + 1), [c.id]), { crop: CROP }), sum(l)), found(l))))));
  if (['geologist', 'copper', 'cutter'].includes(c.id)) out.push(K.sect('What each ore is worth', null, K.table(['Ore', 'Chips', 'With ' + c.name], ORE.map((o) => { const n = oreWorth(o, [c.id]); return [h('span', { class: 'gw-dv-ore' }, gem(o), K.link(K.at('tiles', TILE_ID[o]), ORES[o].name)), String(ORES[o].chips), n === ORES[o].chips ? String(n) : h('b', { class: 'gw-rg-up' }, String(n))]; }))));
  return out;
}
const found = (l) => (l.hit ? 'Gas' : isOre(l.found) ? ORES[l.found].name : 'Nothing');
/** What an ore scores on its own, with these charms: dug on a wall that holds only it. */
const oreWorth = (o, charms = []) => { const i = at(4, 3), wall = '.'.repeat(i) + o + '.'.repeat(TILES - i - 1); return play([[4, 3]], charms, { wall }).last.chips; };
const gem = (o) => h('span', { class: 'dv-gem', style: 'background:' + ORES[o].color });
const blastFigs = () => {
  const { P } = U, before = play([]), after = play([[2, 3, 'blast']]), hit = [at(2, 3), ...NEAR[at(2, 3)]];
  return [P.fig(drawn(before, { blast: hit }), 'Aimed at the tile in the middle, it opens the 9 marked.'), P.fig(h('div', { class: 'gw-rg-scene' }, drawn(after, { blast: hit, last: undefined }), h('p', { class: 'gw-rg-sum' }, 'Ore collected: ', h('b', null, E.fmt(after.last.gained)))), 'The gas is burnt off and no lamp goes out. The ore is collected at x1, whatever your run of ore.')];
};

// ---------------------------------------------------------------- what is in the rock
const TILE_ID = { c: 'copper', s: 'silver', g: 'gold', m: 'gem', '*': 'gas', '.': 'rock', '#': 'pillar', h: 'hard' };
const countOf = (l, c) => [...E.makeWall('wiki', l).wall].filter((x) => x === c).length;
const LV = Array.from({ length: E.LEVELS }, (_, i) => i + 1);
const oneTile = (c, big) => { const i = at(4, 3), wall = '.'.repeat(i) + c + '.'.repeat(TILES - i - 1); return drawWall({ wall, open: '0'.repeat(i) + '1' + '0'.repeat(TILES - i - 1), crop: [4, 3, 1, 1], big }); };
const gemSvg = (c) => `<rect x="2" y="2" width="44" height="44" rx="7" fill="#332a1f"/><rect x="13" y="13" width="22" height="22" rx="3" fill="${c}" transform="rotate(45 24 24)"/>`;
const TILE = [
  ...ORE.map((c) => ({ id: TILE_ID[c], c, name: ORES[c].name, text: `${ORES[c].chips} Chips.`, icon: gemSvg(ORES[c].color), spot: { c: [2, 2], s: [3, 2], g: [3, 3], m: [5, 4] }[c] })),
  { id: 'gas', c: '*', name: 'Gas', text: 'Puts out a lamp and ends your run of ore.', icon: '<rect x="2" y="2" width="44" height="44" rx="7" fill="#5a1f1c"/><path d="M14 32a7 7 0 0 1 1-14 10 10 0 0 1 19 2 6 6 0 0 1 0 12z" fill="#fff"/>', spot: [1, 1] },
  { id: 'hard', c: 'h', name: 'Hard rock', text: 'Takes two digs. The first cracks it and shows whether gas is inside.', icon: '<rect x="2" y="2" width="44" height="44" rx="7" fill="#3d404a"/><path d="M4 30 30 4M10 44 44 10M26 46 46 26" stroke="#6b6f7d" stroke-width="5"/>' },
  { id: 'pillar', c: '#', name: 'Pillar', text: 'Solid stone. It cannot be dug or blasted.', icon: '<rect x="2" y="2" width="44" height="44" rx="7" fill="#a4a7ad"/><rect x="2" y="2" width="44" height="8" rx="4" fill="#dfe2e6"/><rect x="2" y="38" width="44" height="8" rx="4" fill="#595c62"/>' },
  { id: 'rock', c: '.', name: 'Empty rock', text: 'No ore and no gas. It shows its two numbers.', icon: '<rect x="2" y="2" width="44" height="44" rx="7" fill="#2a211b"/><text x="8" y="24" font-family="monospace" font-weight="bold" font-size="20" fill="#ff7b70">2</text><text x="28" y="42" font-family="monospace" font-weight="bold" font-size="20" fill="#f3b958">1</text>', spot: [4, 2] },
];
const span = (l) => { const lo = Math.min(...l), hi = Math.max(...l); return lo === hi ? String(lo) : `${lo} to ${hi}`; };
const ORES_IN = span(LV.map(E.oreCount)), DIGS_IN = span(E.DIGS);
const HARD = [at(2, 2), at(1, 1), at(3, 3)], hardWall = [...WALL].map((_, i) => (HARD.includes(i) ? '1' : '0')).join('');
const cracked = (acts) => play(acts, [], { level: 5, hard: hardWall });
const tiles = {
  label: 'In the rock', kind: 'Tile', short: 'Four ores, gas, hard rock and pillars.', sub: `Every wall hides ${ORES_IN} ores. The deeper you go, the richer they are, and the more gas there is.`, grid: 'mons', items: TILE,
  art: (x, big) => (x.id === 'hard' ? drawn(cracked([]), { big, crop: big ? [0, 0, 6, 5] : [2, 2, 1, 1], last: undefined }) : x.id === 'pillar' ? (big ? shapeArt(shapes.items[3], true) : oneTile('#')) : x.id === 'rock' ? (big ? drawn(play([[4, 2]]), { big }) : drawn(play([[4, 2]]), { crop: [4, 2, 1, 1] })) : oneTile(x.c, big)),
  cover: () => h('div', { class: 'gw-dv-row' }, [...ORE, '*'].map((c) => oneTile(c))),
  facts: (x) => (x.id === 'hard' ? [['Digs to open', 2], ['Found in', layerLink(3)], ['How many', '8 on each wall'], ['What it hides', 'Ore is 3 times as likely as in the rock around it'], ['Dynamite', 'Opens it at once']] : x.id === 'pillar' ? [['Found in', layerLink(2)], ['How many', '7 or 8 on each wall'], ['Tiles beside one', 'Show a single number'], ['A free pocket', 'Stops at it'], ['Dynamite', 'Leaves it standing']] : [['Chips', x.spot && isOre(x.c) ? ORES[x.c].chips : null], ['Two of them in a row', isOre(x.c) ? E.fmt(ORES[x.c].chips * 3) + ' in all' : null], ['On level 1', plural(countOf(1, x.c), 'tile')], ['On level 8', plural(countOf(8, x.c), 'tile')], ['Dug past the target', isOre(x.c) ? '+' + plural(E.HAUL[x.c], 'coin') + ' in the haul' : x.c === '*' ? 'The haul is lost' : null], ['Lamps', x.c === '*' ? `${E.LAMPS} for the whole run` : null]]),
  body: (x) => {
    if (x.id === 'hard') return [U.K.sect('Two digs', null, U.P.figs(crackFigs()))];
    if (x.id === 'pillar') return [U.K.sect('The shapes they make', null, shapeGrid(2))];
    const { K, P } = U, before = play([]), r = play([x.spot]), out = [];
    out.push(K.sect('Digging it', null, P.figs(P.fig(drawn(before, { ring: [at(...x.spot)] }), 'Before the dig.'), P.fig(h('div', { class: 'gw-rg-scene' }, drawn(r), x.c === '*' ? lamps(E.LAMPS, 1) : isOre(x.c) ? sum(r.last) : null), { '*': 'A lamp goes out.', '.': 'Nothing hidden, but two numbers to read. An empty dig ends your run of ore.' }[x.c] || 'It scores its Chips x your Mult, and shows its two numbers.'))));
    if (isOre(x.c)) out.push(K.sect('With more ore in a row', null, K.table(['Ore in a row', 'Mult', 'Scores'], [1, 2, 3, 4, 5, 6, 8].map((n) => [String(n), 'x' + n, E.fmt(ORES[x.c].chips * n)]))));
    out.push(K.sect('How many a level hides', null, P.bars(LV.map((l) => ({ name: 'Level ' + l, n: countOf(l, x.c), href: K.at('levels', String(l)), color: isOre(x.c) ? ORES[x.c].color : x.c === '*' ? '#c0453d' : '#6d5a4b' })))));
    return out;
  },
};

// ---------------------------------------------------------------- the shop's goods
const GOOD_ICON = { dynamite: '🧨', oil: '🔦', bigpack: '🎒' };
const GOOD_ODDS = { dynamite: 0.27, oil: 0.16, bigpack: 0.12 };
const goods = {
  label: 'Supplies', kind: 'Supply', short: 'Dynamite, lamp oil and a bigger pack.', sub: 'Sold beside the charms. You can buy the same one again and again.', grid: 'scenes',
  items: Object.values(E.GOODS).map((g) => ({ ...g, icon: `<text x="24" y="36" font-size="34" text-anchor="middle">${GOOD_ICON[g.id]}</text>` })),
  meta: (x) => plural(x.price, 'coin'),
  art: (x, big) => (x.id === 'dynamite' ? drawn(play([[2, 3, 'blast']]), { big, last: undefined, crop: big ? undefined : [0, 1, 7, 4], blast: [at(2, 3), ...NEAR[at(2, 3)]] }) : x.id === 'oil' ? U.P.many(E.LAMPS - 1, 1, () => '🔦') : icons(E.DIGS[0], 1, '⛏')),
  facts: (x) => [['Price', plural(x.price, 'coin')], ['Each offer is one', Math.round(GOOD_ODDS[x.id] * 100) + '% of the time'], ['You begin with', { dynamite: '1', oil: plural(E.LAMPS, 'lamp'), bigpack: DIGS_IN + ' digs a level' }[x.id]]],
  body: (x) => {
    const { K, P } = U;
    if (x.id === 'dynamite') return [K.sect('Before and after', null, P.figs(blastFigs())), K.sect('It costs no dig', 'Dynamite can be used at any time in a level, and what you do not use you keep.')];
    if (x.id === 'oil') return [K.sect('Lamps', `Gas puts one out, and the run ends with the last. Clearing a level lights none: only oil does, up to ${E.MAX_LAMPS}.`, P.figs(P.fig(lamps(E.LAMPS, 1), 'After one gas.'), P.fig(lamps(E.LAMPS), 'Lit again.'), P.fig(lamps(E.MAX_LAMPS), 'As many as you can have.')))];
    return [K.sect('Digs for a level', null, K.table(['Level', 'None', '1 pack', '2 packs', '3 packs'], E.DIGS.map((n, i) => ['Level ' + (i + 1), ...[0, 1, 2, 3].map((k) => String(n + k))])))];
  },
};

// ---------------------------------------------------------------- the levels: the walls of a run
/** A level as it is found, and after some digs by one who knows where the ore is: [the run, the digs]. */
function level(l, seed = 'wiki', digs = 0) {
  const S = E.create(seed); S.level = l - 1; S.phase = 'shop'; E.act(S, { t: 'next' }); S.score = -1e6;
  for (let n = 0; n < digs; n++) {
    const next = [...S.wall].map((c, i) => i).filter((i) => isOre(S.wall[i]) && S.open[i] === '0' && NEAR[i].some((j) => S.open[j] === '1')).sort((a, b) => ORES[S.wall[b]].chips - ORES[S.wall[a]].chips || a - b)[0];
    const i = next != null ? next : [...S.wall].findIndex((c, k) => c === '.' && S.open[k] === '0' && NEAR[k].some((j) => S.open[j] === '1'));
    if (i < 0) break;
    E.act(S, { t: 'dig', at: i });
  }
  return S;
}
const levels = {
  each: 'digs', count: (l) => E.DIGS[l - 1], pay: '4 coins, 1 more for every 2 digs left, and the haul',
  text: (l) => `${E.LAYERS[E.layerOf(l) - 1].name}: ${E.DIGS[l - 1]} digs, ${E.oreCount(l)} ores and ${E.gasCount(l)} gas.`,
  art: (l, big) => { const S = level(l, 'wiki', 6); return drawWall({ ...of(S), big }); },
  facts: (l) => [['Layer', layerLink(E.layerOf(l))], ['Digs', E.DIGS[l - 1]], ['Gas in the wall', plural(E.gasCount(l), 'tile')], ['The ore', h('span', { class: 'gw-dv-mix' }, ORE.filter((c) => countOf(l, c)).map((c) => h('span', { class: 'gw-dv-ore' }, gem(c), ' ', countOf(l, c) + ' ' + ORES[c].name)))]],
  body: (l) => {
    const { K, P } = U, a = level(l), b = level(l, 'wiki', 6);
    return [
      K.sect('One of its walls', `Every run has its own walls. This is one of them, of the shape ${E.LAYOUTS[a.layout].name}.`, P.figs(P.fig(drawWall(of(a)), 'As you find it.'), P.fig(drawWall(of(b)), 'After 6 digs by someone who knows where the ore is.'), P.fig(drawWall({ ...of(b), under: true }), 'What the rest of the rock hides.'))),
      K.sect('Its three shapes', 'Each run gets one of them, sometimes mirrored.', shapeGrid(E.layerOf(l))),
    ];
  },
};

// ---------------------------------------------------------------- the layers and the shapes of their walls
const layerLink = (n) => U.K.link(U.K.at('layers', E.LAYERS[n - 1].id), E.LAYERS[n - 1].name);
const LAYER_TINT = ['#6d5a4b', '#a4a7ad', '#4a4d58', '#5a4a86'];
/** A wall of that shape: the first one the game makes, the right way round (or mirrored). */
const shaped = (x, flip = false) => { for (let n = 0; ; n++) { const l = x.layer * 2 - 1, m = E.makeWall('shape' + n, l); if (m.layout === x.id && m.flip === flip) return level(l, 'shape' + n); } };
/** Its shape alone, all closed: pillars, hard rock, and a tint where ore or gas is likelier. */
const shapeArt = (x, big, flip = false) => { const map = E.shapeMap({ layout: x.id, flip }); return drawWall({ big, wall: [...map].map((c) => (c === '#' ? '#' : '.')).join(''), open: '0'.repeat(TILES), hard: [...map].map((c) => (c === 'h' ? '1' : '0')).join(''), likes: map }); };
const shapes = {
  label: 'Wall shapes', kind: 'Shape', short: 'Twelve, three for each layer.', sub: 'Each layer has three. A run gets one of them a level, sometimes mirrored. Gold tint: ore is likelier there. Red tint: gas is.', grid: 'scenes',
  items: Object.entries(E.LAYOUTS).map(([id, x]) => ({ id, name: x.name, layer: x.layer, text: E.shapeText({ layout: id, flip: false }) + '.', icon: `<rect x="2" y="2" width="44" height="44" rx="7" fill="${LAYER_TINT[x.layer - 1]}"/>` })),
  groups: E.LAYERS.map((l) => ({ title: l.name, test: (x) => x.layer === l.n })),
  art: (x, big) => shapeArt(x, big), meta: (x) => E.LAYERS[x.layer - 1].name,
  facts: (x) => { const n = (c) => E.LAYOUTS[x.id].map.join('').split(c).length - 1; return [['Layer', layerLink(x.layer)], ['Levels', `${x.layer * 2 - 1} and ${x.layer * 2}`], ['Pillars', n('#') || null], ['Hard tiles', n('h') || null], ['Comes up', '1 time in 3 on those levels']]; },
  body: (x) => { const S = shaped(x), M = shaped(x, true); return [U.K.sect('One of its walls', null, U.P.figs(U.P.fig(drawWall(of(S)), 'As you find it.'), U.P.fig(drawWall({ ...of(S), under: true }), 'What the rock hides.'))), U.K.sect('Mirrored', null, U.P.figs(U.P.fig(shapeArt(x, false, true), 'The same shape, turned round.'), U.P.fig(drawWall({ ...of(M), under: true }), 'A wall of it.')))]; },
};
const shapeGrid = (n) => U.K.grid('scenes', shapes.items.filter((x) => x.layer === n).map((x) => U.K.tile({ href: U.K.at('shapes', x.id), cls: 'scn', art: shapeArt(x, false), name: x.name, text: x.text })));
const layers = {
  label: 'Layers', kind: 'Layer', short: 'Four, of two levels each, and each with a rule of its own.', sub: 'A run goes down through four layers, two levels in each.', grid: 'scenes',
  items: E.LAYERS.map((l) => ({ id: l.id, n: l.n, name: l.name, text: l.text + '.', icon: `<rect x="2" y="2" width="44" height="44" rx="7" fill="${LAYER_TINT[l.n - 1]}"/><text x="24" y="33" font-size="26" font-family="monospace" font-weight="bold" text-anchor="middle" fill="#fff">${l.n}</text>` })),
  art: (x, big) => drawWall({ ...of(level(x.n * 2, 'wiki', 5)), big }), meta: (x) => `Levels ${x.n * 2 - 1} and ${x.n * 2}`,
  facts: (x) => [['Levels', h('span', null, [1, 0].map((k) => [U.K.link(U.K.at('levels', String(x.n * 2 - k)), 'Level ' + (x.n * 2 - k)), k ? ', ' : '']))], ['Digs', span([E.DIGS[x.n * 2 - 2], E.DIGS[x.n * 2 - 1]])], ['Targets', [2, 1].map((k) => E.fmt(E.TARGETS[x.n * 2 - k])).join(', then ')]],
  body: (x) => [U.K.sect('Its rule', x.text, U.P.figs(...[() => [U.P.fig(drawn(play([[3, 2]])), 'Red counts gas, gold counts ore.')], pillarFigs, crackFigs, darkFigs][x.n - 1]())), U.K.sect('Its three shapes', null, shapeGrid(x.n))],
};
const PILLARS = ['.........', '.*......c', '..cs#.*..', '*..g#c...', '...*#m.s.', '.c...*..c', '*..s...*.'].join('');
const pillarFigs = () => { const r = play([], [], { level: 3, wall: PILLARS }); return [U.P.fig(drawn(r, { ring: [at(4, 1)], last: undefined }), 'The ringed tile touches a pillar, so it shows one number: 1 silver, and nothing else beside it. Tiles away from the pillars show both numbers.')]; };
const crackFigs = () => [U.P.fig(drawn(cracked([]), { last: undefined }), 'Three hard tiles, as you find them.'), U.P.fig(drawn(cracked([[2, 2], [1, 1]])), 'Two are cracked. ✓ is safe, ☁ has gas inside: leave it, or blast it.'), U.P.fig(h('div', { class: 'gw-rg-scene' }, drawn(cracked([[2, 2], [2, 2]])), sum(cracked([[2, 2], [2, 2]]).last)), 'A second dig opens the safe one. Cracking a tile does not end your run of ore.')];
const darkFigs = () => { const o = { level: 7 }, a = play([[3, 2]], [], o), b = play([[7, 5]], [], o); return [U.P.fig(drawn(a), 'Beside a free pocket the tiles are lit, and show both numbers.'), U.P.fig(drawn(b, { ring: [at(7, 5)] }), 'Away from one, a tile shows a single number: gas and ore together.')]; };
/** Digging on: past the target, ore by ore. */
const ONWARD = [[2, 2], [3, 2], [3, 3], [5, 4]];
const onward = (n) => play(ONWARD.slice(0, n), [], { score: E.TARGETS[0] - 20 });
const haulFig = (n, say) => { const S = onward(n).S; return U.P.fig(h('div', { class: 'gw-rg-scene' }, drawn(onward(n), { crop: CROP }), U.P.coins(4 + Math.floor(S.digs / 2), S.haul)), say); };

// ---------------------------------------------------------------- the rules
const figs = (...l) => U.P.figs(l);
const spreadWall = () => { const S = level(1, 'wiki'); return S; };
const rules = [
  { id: 'dig', name: 'Digging', text: `You have ${DIGS_IN} digs a level, by how deep you are. Each opens one tile of the wall.`, art: (big) => drawn(play([[3, 2]]), { big, ...(big ? {} : { crop: CROP }) }),
    facts: () => [['Digs', E.DIGS.join(', ') + ', from level 1 to 8'], ['The wall', `${W} tiles wide and ${H} deep`], ['Hidden in it', `${E.oreCount(1)} ores and ${E.gasCount(1)} gas on level 1`]],
    body: () => [U.K.sect('What a dig can find', null, U.K.grid('mons', TILE.map((x) => U.K.tile({ href: U.K.at('tiles', x.id), art: tiles.art(x, false), name: x.name, text: x.text })))), U.K.sect('The target', 'Reach it before your digs run out. From then on you may go up whenever you like: the digs you have left pay coins, or you can spend them digging on.')] },
  { id: 'digon', name: 'Digging on', text: 'Reaching the target does not end the level. Go up and be paid, or dig on for the haul.', art: (big) => h('div', { class: 'gw-rg-scene' }, drawn(onward(4), big ? { big } : { crop: CROP }), U.P.coins(0, onward(4).S.haul)),
    facts: () => [['In the haul', h('span', { class: 'gw-dv-mix' }, ORE.map((c) => h('span', { class: 'gw-dv-ore' }, gem(c), ' ', `${ORES[c].name} ${plural(E.HAUL[c], 'coin')}`)))], ['Gas', 'The haul is lost, and a lamp with it'], ['Going up', '4 coins, 1 for every 2 digs left, and the haul'], ['Out of digs', 'You go up by yourself, haul and all'], ['The last lamp', 'Ends the run, target or not'], ['Level 8', 'Is won as its target is reached']],
    body: () => [U.K.sect('Should you dig on?', 'The bright coins are the haul. The others are what going up pays without it.', figs(haulFig(1, 'The target is reached. You could go up now.'), haulFig(2, 'One more dig: silver, 1 coin.'), haulFig(4, 'Two more: gold and a Gem.')))] },
  { id: 'single', name: 'The single number', text: 'Beside a pillar, and in the dark, a tile shows one number: gas and ore together.', art: (big) => drawn(play([[7, 5]], [], { level: 7 }), { big, crop: big ? undefined : [4, 3, 5, 4] }),
    facts: () => [['Drawn', 'In blue'], ['Beside a pillar', layerLink(2)], ['In the dark', layerLink(4)], ['Free pockets', 'Light the tiles beside them, which show both']],
    body: () => [U.K.sect('Beside a pillar', null, figs(pillarFigs())), U.K.sect('In the dark', null, figs(darkFigs()))] },
  { id: 'numbers', name: 'The two numbers', text: 'Red: how many of the tiles touching it still hide gas. Gold: how many still hide ore.', art: (big) => drawn(play([]), { big, crop: big ? undefined : [1, 0, 4, 3] }),
    facts: () => [['Touching', 'All 8 tiles around, corners too'], ['No number', 'None of that kind'], ['They count down', 'An ore dug or a gas hit is not counted any more']],
    body: () => { const r = play([]), ring = NEAR[at(2, 1)], after = play([[2, 2]]); return [U.K.sect('Reading one', null, figs(U.P.fig(drawn(r, { ring: [at(2, 1)], crop: [0, 0, 5, 4] }), 'The ringed tile says 1 gas and 2 ores.'), U.P.fig(drawn(r, { blast: ring, under: true, crop: [0, 0, 5, 4], last: undefined }), 'What it is counting: the tiles outlined, with the rock lifted.'), U.P.fig(drawn(after, { ring: [at(2, 1)], crop: [0, 0, 5, 4] }), 'One of the ores is dug: now it says 1 and 1.')))]; } },
  { id: 'spread', name: 'Clear ground', text: 'A tile with no gas and no ore beside it opens every tile around it, for free.', art: (big) => { const S = spreadWall(); return drawWall({ ...of(S), big, ring: [ENTRANCE] }); },
    facts: () => [['It costs', 'Nothing: only the first tile was a dig'], ['The way in', 'The top middle tile is open when a level starts, and nothing is ever hidden beside it']],
    body: () => [U.K.sect('Where three runs begin', 'The ringed tile is the way in. Everything open here opened by itself.', figs(['wiki', 'vein', 'lode'].map((s) => { const S = level(1, s); return U.P.fig(drawWall({ ...of(S), ring: [ENTRANCE] })); })))] },
  { id: 'streak', name: 'Ore in a row', text: 'Ore scores its Chips x Mult, and Mult goes up by 1 for every ore you dig in a row.', art: (big) => scene(play(STREAK), big ? { big } : { crop: CROP }),
    facts: () => [['The first ore', 'x1'], ['Each one after', '1 more Mult'], ['An empty dig', 'Starts it again'], ['Gas', 'Starts it again'], ['Dynamite', 'Leaves it as it is']],
    body: () => { const r = play([...STREAK, [4, 2], [5, 4]]); return [U.K.sect('Dig by dig', null, figs(r.did.map((l, i) => U.P.fig(h('div', { class: 'gw-rg-scene' }, drawn(play([...STREAK, [4, 2], [5, 4]].slice(0, i + 1)), { crop: CROP }), isOre(l.found) ? sum(l) : h('p', { class: 'gw-rg-sum' }, 'Nothing: the count starts again')), found(l)))))]; } },
  { id: 'gas', name: 'Gas and lamps', text: `Gas puts out a lamp. You have ${E.LAMPS}, for the whole run.`, art: (big) => h('div', { class: 'gw-rg-scene' }, drawn(play([[1, 1]]), { big, crop: big ? undefined : [0, 0, 6, 4] }), lamps(E.LAMPS, 1)),
    facts: () => [['Lamps', `${E.LAMPS} at the start, ${E.MAX_LAMPS} at most`], ['No lamps left', 'The run is over'], ['Lit again by', U.K.link(U.K.at('goods', 'oil'), 'Lamp Oil')], ['Saved by', U.K.link(U.K.at('charms', 'canary'), 'Canary')]],
    body: () => [U.K.sect('Gas on each level', null, U.P.bars(LV.map((l) => ({ name: 'Level ' + l, n: E.gasCount(l), href: U.K.at('levels', String(l)), color: '#c0453d' }))))] },
  { id: 'blast', name: 'Blasting', text: 'Dynamite opens a tile and all 8 around it, safely.', art: (big) => goods.art({ id: 'dynamite' }, big), facts: () => [['You begin with', '1'], ['Costs a dig', 'No'], ['Gas', 'Burnt off: no lamp goes out'], ['Ore', 'Collected at x1']], body: () => [U.K.sect('Before and after', null, U.P.figs(blastFigs()))] },
  { id: 'marks', name: 'Marks', text: 'Notes you leave on the rock: gas here, or ore here.', art: (big) => drawn(play([]), { big, crop: big ? undefined : [0, 0, 5, 4], marks: { [at(1, 1)]: 'g', [at(2, 2)]: 'o', [at(3, 2)]: 'o' } }),
    facts: () => [['Mark once', h('span', { class: 'dv-mark-g' }, '✖ gas')], ['Twice', h('span', { class: 'dv-mark-o' }, '◆ ore')], ['Three times', 'Clear again'], ['A tile marked as gas', 'Cannot be dug by mistake']], body: () => [] },
  ...sharedRules(E, U, { seed: 'pick', start: 4, leftover: '1 more for every 2 digs left, besides your haul', charmArt, kinds: [['A charm', 0.45, '#/deepvein/charms'], ['Dynamite', 0.27, '#/deepvein/goods/dynamite'], ['Lamp Oil', 0.16, '#/deepvein/goods/oil'], ['Bigger Pack', 0.12, '#/deepvein/goods/bigpack']],
    offer: (o) => (o.t === 'charm' ? { name: E.CHARMS[o.id].name, text: E.CHARMS[o.id].text, art: U.P.charmDot(), href: U.K.at('charms', o.id) } : { name: E.GOODS[o.id].name, text: E.GOODS[o.id].text, art: GOOD_ICON[o.id], href: U.K.at('goods', o.id) }) }),
];

export const { view, search, PAGES, undrawn } = runGame({
  id: 'deepvein', name: 'Deepvein', css: '/deepvein/css/deepvein.css', E, U,
  lead: `Dig a wall of rock for ore, reading the numbers to keep clear of the gas. ${E.LEVELS} levels in four layers, ${DIGS_IN} digs each, and ${E.LAMPS} lamps for the lot.`,
  levels, charms: { does: Object.fromEntries(Object.entries(CHARM).map(([k, v]) => [k, v.does])), odds: 0.45, art: charmArt, body: charmBody },
  sections: { rules: rulesSection(rules), layers, shapes, tiles, levels: 'levels', charms: 'charms', goods },
  overview: () => { const a = level(1), b = level(1, 'wiki', 6); return [U.K.sect('A wall, dug', null, U.P.figs(U.P.fig(drawWall(of(a)), 'A level as you find it.'), U.P.fig(drawWall({ ...of(b), last: b.last.at }), 'After 6 digs.'), U.P.fig(drawWall({ ...of(b), under: true }), 'What the rest of the rock hides.')))]; },
});
/** The walls and digs shown (for the test). */
export const examples = () => Object.entries(CHARM).filter(([, c]) => c.acts).map(([id]) => { const [a, b] = charmRuns(id); return { id, without: a.last, with: b.last, lamps: [a.S.lamps, b.S.lamps] }; });
export const exampleWall = WALL;
