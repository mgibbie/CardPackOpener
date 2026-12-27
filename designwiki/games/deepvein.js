// deepvein.js — Deepvein on the wiki (#/deepvein). Every wall is drawn in the game's own style from its own engine: the numbers
// on a tile, what a dig opens and what it scores are what the game would do, so none of it can be out of date.
import * as ENGINE from '../../deepvein/js/engine.js';
import * as D from '../../deepvein/js/draw.js';
import { runGame, sharedRules, rulesSection } from './rungame.js';
import { plural } from './kit.js';

const E = { ...ENGINE, OFFERS: ENGINE.BELT_OFFERS };   // (a shop of the newest rules has four offers)
const U = {};
const { W, H, TILES, ENTRANCE, NEAR, ORES } = E;
const h = (...a) => U.K.h(...a);
const ORE = Object.keys(ORES), isOre = (c) => ORE.includes(c);
const at = (x, y) => y * W + x;
/** The game's own drawings (deepvein/js/draw.js), as parts of a page. */
const raw = (html) => { const t = document.createElement('template'); t.innerHTML = html; return t.content.firstElementChild; };
const pic = (name, cls, style) => raw(D.pic(name, cls, style)), icon = (name) => `/deepvein/art/icons/${name}.png`;

// ---------------------------------------------------------------- a wall, drawn
/** o: { wall, open, hard, lit, boss, seen, heart, water, dug (of a boss's wall), level: (from a run: a tile shows what it would in the game; without a level, both its numbers), layer: whose rock (without one, the level's), likes: a shape's map, to tint where ore or gas is likelier, last, blast: [tiles], under: show what the closed tiles hide, marks: { tile: 'g' | 'o' }, peek, bags, rows, cols: what tools told or left there, ring: [tiles], crop: [x, y, w, h], size: a tile's largest side } */
export function drawWall(o) {
  const [x0, y0, w, n] = o.crop || [0, 0, W, H], cells = [], layer = o.layer || (o.level ? E.layerOf(o.level) : 1), solid = (j) => o.open[j] !== '1' || o.wall[j] === '#' || (o.wall[j] === '~' && o.boss !== 'flood');
  for (let y = y0; y < y0 + n; y++) for (let x = x0; x < x0 + w; x++) {
    const i = at(x, y), c = o.wall[i], open = o.open[i] === '1', seen = open || o.under, lost = c === '~', thing = seen && D.THING[c];
    const rock = c === '#' ? 'is-pillar' : lost ? 'is-lost' : '', dark = seen ? '' : o.boss === 'seam' && !NEAR[i].some((j) => o.open[j] === '1' && o.wall[j] !== '#') ? 'is-far' : o.boss === 'flood' && o.dug % E.FLOOD_EVERY === E.FLOOD_EVERY - 1 && y === H - 1 - o.water ? 'is-next' : '', hd = !seen && o.hard && o.hard[i] !== '0' ? o.hard[i] : '', told = !seen && o.peek && o.peek[i] !== ' ' ? o.peek[i] : '', like = !seen && o.likes ? { o: 'is-more-ore', h: 'is-more-ore', x: 'is-more-gas' }[o.likes[i]] || '' : '';
    const cl = ['dv-cell', rock, dark, hd ? 'is-hard' + (hd === '2' ? ' is-cracked' : '') : told ? 'is-peek' : '', like, rock ? '' : open ? 'is-open' : seen ? 'is-open is-hid' : '', (seen && isOre(c)) || thing ? 'is-ore' : '', seen && c === '*' ? 'is-gas' : '', i === o.last ? 'is-last' : '', (o.blast || []).includes(i) ? 'is-blast' : '', (o.ring || []).includes(i) ? 'is-cursor' : ''].filter(Boolean).join(' ');
    const kids = [];
    if (seen && c === '*') kids.push(pic('gas', 'dv-gas'));
    else if (seen && isOre(c)) kids.push(raw(D.gem(c)));
    else if (thing) kids.push(pic(thing, 'dv-gem'));
    if (hd === '2') kids.push(c === '*' ? pic('gas', 'dv-in-gas') : pic('safe', 'dv-in-safe'));
    else if (told) kids.push(told === '*' ? pic('gas', 'dv-in-gas') : told === '.' ? pic('safe', 'dv-in-safe') : pic(D.ORE_PIC[told] || D.THING[told], 'dv-in-ore'));
    if (o.bone === i) kids.push(pic('bone', 'dv-bone'));
    if (!seen && o.bags && o.bags[i] === '1') kids.push(pic('sandbag', 'dv-bag'));
    if (open && c !== '*' && !rock) { const t = document.createElement('template'); t.innerHTML = D.says(o.level ? E.shows(o, i) : E.clues(o.wall, o.open, i)); kids.push(...t.content.children); }
    if (o.rod && o.rod.at === i) kids.push(raw(D.chip('rod', o.rod.far)));
    if (!seen && o.marks && o.marks[i]) kids.push(o.marks[i] === 'g' ? pic('mark_gas', 'dv-mark-g') : pic('mark_ore', 'dv-mark-o'));
    cells.push(h('div', { class: cl, style: D.tileStyle(layer, i, lost ? (o.boss === 'flood' ? 'water' : 'rubble') : rock ? 'pillar' : open ? 'open' : hd ? (hd === '2' ? 'cracked' : 'hard') : 'rock', solid) }, kids));
  }
  const sift = (list, side, from, many) => (list || []).map((k, j) => (k == null || j < from || j >= from + many ? null : h('span', { class: 'dv-sift is-' + side, style: `${side === 'row' ? 'top' : 'left'}:calc(var(--cs) * ${j - from})` }, String(k)))).filter(Boolean);
  return h('div', { class: 'gw-dv' + (o.big ? ' big' : ''), 'data-pic': 'wall', style: `--n:${w}`, role: 'img', 'aria-label': 'A wall of rock' }, h('div', { class: 'dv-wall' + (o.boss === 'fault' ? ' is-fault' : ''), style: `grid-template-columns:repeat(${w}, var(--cs))` }, cells, sift(o.rows, 'row', y0, n), sift(o.cols, 'col', x0, w)));
}
/** What of a run is drawn. */
const of = (S) => ({ wall: S.wall, open: S.open, hard: S.hard, lit: S.lit, level: S.level, boss: S.boss, seen: S.seen, heart: S.heart, water: S.water, dug: S.dug, rev: S.rev, charms: S.charms, rod: S.kit && S.kit.rod, bone: S.kit ? S.kit.bone : -1, ...told(S) });
/** What tools have told of a wall, or left on it. */
const told = (S) => { const { peek, bags, rows, cols } = E.view(S); return { peek, bags, rows, cols }; };
const lamps = (n, out = 0) => U.P.many(n, 0, (i) => pic(i >= n - out ? 'lamp_out' : 'lamp'));
const icons = (n, plus, name) => U.P.many(n, plus, () => pic(name));
/** A charm's picture, as its shop shows it. x: its id, or which of them all. */
const badge = (x) => { const id = typeof x === 'number' ? Object.keys(E.CHARMS)[x] : x; return h('span', { class: 'dv-ico is-' + E.CHARMS[id].rarity, 'data-pic': 'charm' }, pic(id)); };

// ---------------------------------------------------------------- walls to show things on
// (one wall for every example; what is around the top middle is always clear, as in the game)
const ROWS = ['.........', '.*......c', '..cs..*..', '*..g.c...', '...*.m.s.', '.c...*..c', '*..s...*.'];
const WALL = ROWS.join('');
const HANDY = ['rod', 'survey', 'night'];   // (what a charm lets you do)
/** A run standing on that wall, with these charms, and the digs done: [x, y] digs, [x, y, 'blast'] blasts, [x, y, 'flare'] uses that tool there ('rod', 'survey': that charm), ['timber'] one that needs no tile, ['night'] a dig bought. */
function play(acts, charms = [], o = {}) {
  const S = E.create('wiki');
  S.level = o.level || 1; S.charms = charms.slice(); S.wall = o.wall || WALL; S.open = [...S.wall].map((c) => (c === '#' ? '1' : '0')).join(''); S.hard = o.hard || '0'.repeat(TILES); S.lit = '0'.repeat(TILES); S.digs = 99;
  E.act(S, { t: 'dig', at: ENTRANCE });   // the way in, and all that opens from it
  S.boss = o.boss || ''; S.dug = o.dug || 0; if (o.coins != null) S.coins = o.coins;   // (the boss only now: the way in is no dig of its)
  S.digs = o.digs || E.digsFor(S); S.streak = 0; Object.assign(S.assay, o.assay); S.score = o.score || 0; S.reached = !!o.reached; S.haul = 0; S.last = null; if (o.lamps) S.lamps = o.lamps;
  Object.assign(S.kit, { run: 0, stored: 0, wind: 0, last: -1, rung: -1, climb: 0, top: 1, aside: [], box: 0, rod: null, survey: charms.includes('surveyor'), chips: 0, set: false, fossil: -1, bone: -1, pony: 0, night: 0, tinker: 0, bones: 0 }, o.kit); S.peek = '0'.repeat(TILES);   // (and what the charms made of the way in)
  if (charms.includes('oldmap')) { S.rows = '0001000'; S.cols = '000001000'; }
  const did = []; S.belt = [];
  for (const a of acts) {
    const [x, y, how] = a.length === 1 ? [0, 0, a[0]] : a, id = how === 'blast' ? 'dynamite' : how;
    if (how && !HANDY.includes(how)) S.belt = [id];   // (the belt has what the example uses)
    if (HANDY.includes(how)) { const r = E.act(S, how === 'night' ? { t: how } : { t: how, at: at(x, y) }); if (!r.ok) throw new Error('the wiki’s example cannot be done: ' + r.error); did.push({ ...S.last }); continue; }
    const r = E.act(S, how && how !== 'blast' ? { t: 'tool', id, at: E.TOOLS[id].aim ? at(x, y) : undefined } : { t: how || 'dig', at: at(x, y) }); if (!r.ok) throw new Error('the wiki’s example cannot be dug: ' + r.error); did.push({ ...S.last });
  }
  return { S, did, last: did[did.length - 1] };
}
const drawn = (r, o = {}) => drawWall({ ...of(r.S), last: r.last ? r.last.at : undefined, ...o });
const sum = (l, cls) => U.P.sum({ chips: l.chips, mult: l.mult, score: l.gained }, cls);
/** The wall after the digs, and what the last one scored. */
const scene = (r, o) => h('div', { class: 'gw-rg-scene' }, drawn(r, o), sum(r.last));
const CROP = [1, 1, 7, 4];

const STREAK = [[3, 2], [3, 3], [5, 3]], IN_ROW = [[3, 2], [3, 3], [5, 3], [5, 4]];
const COPPERS = ['.........', '.*......c', '..ccc.*..', '*........', '...*.m.s.', '.c...*..c', '*..s...*.'].join('');
const GASSY = ['.........', '.*......c', '..cs..*..', '..*g*.c..', '...*.m.s.', '.c...*..c', '*..s...*.'].join('');
const POCKET = ['.........', '.*......c', '..cs..*..', '*..g.....', '...*.....', '.c.......', '*..s..c..'].join('');
/** Each charm at work: what it does; acts: the digs of its example; say: those digs in words; o: how that run stands; crop: what of the wall
 *  its tile shows; first: how many of the digs its tile shows (all); tells: it scores nothing, and shows something; caps: what is said under each step;
 *  under: what stands under each of those walls; after: the charm it stands below, for the Apprentice; bare: the digs that can be done without it, if not all. */
const beltOf = (r) => h('p', { class: 'gw-rg-sum' }, 'Belt: ', r.S.belt.length ? r.S.belt.map((id) => pic(id)) : h('b', null, 'empty')), purseOf = (r) => h('p', { class: 'gw-rg-sum' }, 'You have ', h('b', null, plural(r.S.coins, 'coin'))), lampsOf = (r) => lamps(Math.max(E.LAMPS, r.S.lamps), Math.max(E.LAMPS, r.S.lamps) - r.S.lamps);
const both = (...f) => (r) => h('div', null, f.map((x) => x(r)));
const CHARM = {
  canary: { does: 'more', acts: [[1, 1]] },
  geologist: { does: 'chips', acts: [[3, 3]], o: { wall: GASSY }, say: 'One gold, with 3 gas touching it.' },
  pack: { does: 'more' },
  prospector: { does: 'mult', acts: IN_ROW, say: 'Four ores in a row: silver, gold, copper and a Gem. The third and the fourth each add 2.' },
  copper: { does: 'chips', acts: [[2, 2], [3, 2], [4, 2]], o: { wall: COPPERS }, say: 'Three coppers, side by side. The last one scores all three.' },
  lucky: { does: 'mult', acts: [[3, 3]], say: 'The first ore of the level.' },
  steady: { does: 'mult', acts: [[3, 2], [4, 2], [3, 3]], say: 'A silver, an empty dig, then a gold.' },
  cutter: { does: 'mult', acts: [[5, 4], [5, 3], [3, 2]], say: 'A Gem first, then a copper and a silver. Each time your Mult goes up, the Gem scores the difference.', total: true },
  lastdig: { does: 'mult', acts: [[3, 3]], o: { digs: 1 }, say: 'One dig left, spent on gold.' },
  blaster: { does: 'mult', acts: [[3, 2], [3, 3], [5, 3, 'blast']], say: 'A silver, a gold, then dynamite on a copper and a Gem.', total: true },
  piggy: { does: 'coins' },
  oldmap: { does: 'read', acts: [], tells: true, crop: [0, 0, W, H], caps: ['A wall as it starts: the ore of one row and of one column, counted.'] },
  loupe: { does: 'read', acts: [[3, 2]], tells: true, caps: ['The small ore in a corner is the best one touching that tile.', 'It is looked at again after every dig.'] },
  rod: { does: 'read', acts: [[4, 1, 'rod']], tells: true, caps: ['Before you ask.', `The nearest Gold or Gem is 2 steps from there, in any direction. That is within ${E.NEAR_ROD}, so it is shown.`] },
  echo: { does: 'read', acts: [[7, 4]], o: { wall: POCKET }, tells: true, crop: [0, 0, W, H], caps: ['Before the dig.', 'A tile with nothing beside it opens a free pocket, and one hidden ore is shown. Another is shown as each boss wall begins.'] },
  moth: { does: 'read', acts: [[4, 5]], tells: true, crop: [1, 2, 7, 5], caps: ['Before the dig.', 'An empty dig, and the two gas that touch it are shown.'] },
  surveyor: { does: 'read', acts: [[6, 2, 'survey']], tells: true, caps: ['The ringed tile holds gas.', 'Opened with it: the gas has moved away, and no dig is spent.'] },
  wind: { does: 'mult', acts: [...IN_ROW, [4, 2], [7, 4]], say: 'Four ores in a row, an empty dig, then a silver. Half of the four stayed, so it is number 3 in a row, not number 1.' },
  strongbox: { does: 'mult', acts: [[3, 3], [3, 2]], o: { kit: { box: 4 } }, first: 1, say: 'The last wall ended with 8 ores in a row, and half of them waited. The gold scores with those 4, and the silver after it does not.', total: true },
  vein: { does: 'mult', acts: [[3, 2], [3, 3]], say: 'A silver, then the gold that touches it.' },
  ladder: { does: 'mult', acts: [[5, 3], [3, 2], [3, 3], [5, 4]], say: 'Copper, silver, gold, Gem: three steps up.' },
  faith: { does: 'mult', acts: [[3, 6]], say: 'A silver far down, with nothing open beside it.', crop: [1, 3, 7, 4] },
  echopick: { does: 'chips', acts: [[3, 2], [5, 3], [5, 4]], say: 'Three ores in a row. The third is a Gem.' },
  patience: { does: 'mult', acts: [[4, 2], [3, 3]], say: 'An empty dig, then a gold.' },
  twin: { does: 'chips', acts: [[3, 2], [7, 4]], say: 'A silver, then another one.' },
  magpie: { does: 'chips', acts: [[3, 2], [7, 4], [3, 3]], say: 'Two silvers, then a gold.' },
  collector: { does: 'coins', acts: IN_ROW, o: { level: 5 }, tells: true, caps: ['This wall holds all four kinds.', 'Silver.', 'Gold.', 'Copper.', 'And a Gem: that is every kind.'], under: both(purseOf, beltOf) },
  fossil: { does: 'more', acts: [[3, 3]], o: { kit: { fossil: at(2, 4) } }, tells: true, caps: ['Nothing tells you where the fossil is.', `The gold touches its tile, so it is found, for ${E.FIND} coins. It lies under rock with no gas and no ore.`] },
  bottle: { does: 'more', acts: [[1, 1]], tells: true, crop: [0, 0, 6, 4], caps: ['Before the dig.', 'Gas: the lamp goes out, and the belt has a Dynamite.'], under: both(lampsOf, beltOf) },
  candle: { does: 'more', acts: [[1, 1]], tells: true, crop: [0, 0, 6, 4], caps: ['Before the dig.', 'Gas: that dig cost two, and every lamp still burns.'], under: (r) => h('div', null, lampsOf(r), digsLeft(r)) },
  lastlamp: { does: 'mult', acts: [[3, 2], [3, 3]], o: { lamps: 1 }, say: 'One lamp left. A silver, then a gold.' },
  firedamp: { does: 'read', acts: [[2, 3, 'blast']], tells: true, crop: [0, 1, 7, 5], caps: ['Dynamite is aimed at the tile in the middle of the ringed ones.', 'It catches gas at the corner. That explodes too, and opens every tile touching it.'] },
  pony: { does: 'more', acts: [[1, 1]], tells: true, crop: [0, 0, 6, 4], caps: ['Before the dig.', 'It stops: the gas is shown, and every lamp still burns. The dig is spent.'], under: lampsOf },
  night: { does: 'more', acts: [[3, 3], ['night'], [3, 2]], bare: 1, o: { digs: 1, coins: 6 }, tells: true, caps: ['One dig left.', 'A gold, and no digs left.', `One dig bought for ${E.NIGHT_COST} coins.`, 'A silver with it.'], under: (r) => h('div', null, digsLeft(r), purseOf(r)) },
  shaft: { does: 'more', acts: [[3, 2], [3, 3], [3, 6]], tells: true, crop: [0, 1, 7, 6], caps: ['Before the first dig.', 'A silver.', 'A gold below it: the dig is given back.', 'A third ore in that column: so is this one.'], under: (r) => digsLeft(r) },
  mirror: { does: 'chips', acts: [[5, 3]], o: { dug: E.MIRROR - 1 }, say: 'The fifth dig: a copper. The gold on the opposite side is dug with it.', total: true, under: (r) => (r.last ? h('p', { class: 'gw-rg-sum' }, 'Both score: ', h('b', null, E.fmt(r.S.score))) : digsLeft(r)) },
  tinker: { does: 'more', acts: [[2, 3, 'blast']], tells: true, caps: ['One Dynamite on the belt.', 'It is used, and still there.'], under: (r) => (r.last ? beltOf(r) : h('p', { class: 'gw-rg-sum' }, 'Belt: ', pic('dynamite'))) },
  boot: { does: 'coins' },
  foreman: { does: 'coins', acts: [[3, 3], [5, 4]], o: { reached: true }, tells: true, caps: ['The target is reached, and you dig on.', 'A gold.', 'A Gem.'], under: (r) => h('p', { class: 'gw-rg-sum' }, 'The haul: ', h('b', null, plural(r.S.haul, 'coin'))) },
  apprentice: { does: 'more', acts: [[3, 2], [3, 3]], after: 'vein', say: 'Follow the Vein, with the Apprentice below it and without. A silver, then the gold that touches it.' },
};
const heldFor = (id) => [CHARM[id].after, id].filter(Boolean);
const charmPlay = (id, n = Infinity) => play(CHARM[id].acts.slice(0, n), heldFor(id), CHARM[id].o);
/** The same digs without the charm (what it lets you do left out). */
const without = (id) => play(CHARM[id].acts.slice(0, CHARM[id].bare).filter((a) => !HANDY.includes(a[2])), heldFor(id).slice(0, -1), { ...CHARM[id].o, kit: undefined });
const charmRuns = (id) => [without(id), charmPlay(id)];
/** What a dig scored, and what an earlier Gem gains by it. */
const scored = (l) => (!l ? null : l.t === 'blast' || l.t === 'tool' ? gained({ last: l }) : l.gained ? h('div', null, sum(l), l.more ? h('p', { class: 'gw-rg-sum' }, 'The Gem: ', h('b', null, '+' + E.fmt(l.more))) : null) : null);
const ringOf = (id) => ({ surveyor: [at(6, 2)], rod: [at(4, 1)] }[id]);
function charmArt(c, big) {
  if (c.id === 'pack') return icons(E.DIGS[2], E.MULE, 'pick');
  if (c.id === 'piggy') return U.P.coins(E.sellPrice(E.create('wiki'), 'piggy'), 5);
  if (c.id === 'boot') return U.P.coins(bootWorth(0), E.BOOT);
  const o = big ? { big, crop: [0, 0, W, H] } : { crop: CHARM[c.id].crop || CROP }, r = charmPlay(c.id, CHARM[c.id].first);
  if (c.id === 'canary') return h('div', { class: 'gw-rg-scene' }, drawn(r, { ...o, crop: big ? o.crop : [0, 0, 6, 4] }), lamps(E.LAMPS));
  return h('div', { class: 'gw-rg-scene' }, drawn(r, o), CHARM[c.id].under ? CHARM[c.id].under(r) : CHARM[c.id].tells ? null : scored(r.last));
}
const bootWorth = (walls) => { const S = E.create('wiki'); S.kit.boot = walls; return E.sellPrice(S, 'boot'); };
/** What the Piggy Bank sells for after so many walls, the bosses among them beaten. */
const piggyWorth = (walls) => { const S = E.create('wiki'); Object.assign(S.kit, { took: walls, bosses: walls >> 1 }); return E.sellPrice(S, 'piggy'); };
function charmBody(c) {
  const { K, P } = U, x = CHARM[c.id];
  if (c.id === 'pack') return [K.sect('What comes along', 'Counted when you go up. Two digs left are also still worth a coin.', K.table(['Digs left', 'The next wall has'], [0, 1, 2, 3, 4, 5, 8].map((n) => [String(n), n ? h('b', { class: 'gw-rg-up' }, '+' + Math.min(E.MULE, n)) : 'no more']))), K.sect('Digs for a level', null, K.table(['Level', 'Without it', 'At most'], E.DIGS.slice(1).map((n, i) => ['Level ' + (i + 2), String(n), h('b', { class: 'gw-rg-up' }, String(n + E.MULE))])))];
  if (c.id === 'piggy') return [K.sect('What it sells for', `It costs ${plural(c.price, 'coin')}. Every other wall has a boss.`, K.table(['Walls held', 'It took', 'Sells for'], [0, 1, 2, 3, 4, 5, 6, 7].map((n) => [String(n), plural(n, 'coin'), h('b', { class: n ? 'gw-rg-up' : null }, plural(piggyWorth(n), 'coin'))])))];
  if (c.id === 'boot') return [K.sect('What it sells for', `It costs ${plural(c.price, 'coin')}, and it takes a place a charm could have.`, K.table(['Walls held', 'Sells for'], [0, 1, 2, 3, 4, 5, 6, 7].map((n) => [String(n), h('b', { class: n ? 'gw-rg-up' : null }, plural(bootWorth(n), 'coin'))])))];
  if (c.id === 'canary') return [K.sect('The first gas of a level', null, P.figs(P.fig(h('div', { class: 'gw-rg-scene' }, drawn(play(x.acts)), lamps(E.LAMPS, 1)), 'Without it, a lamp goes out.'), P.fig(h('div', { class: 'gw-rg-scene' }, drawn(play(x.acts, ['canary'])), lamps(E.LAMPS)), 'With it, none does. The dig is still spent, and the run of ore still ends.')))];
  if (x.tells) {
    const steps = x.caps.map((s, i) => P.fig(h('div', { class: 'gw-rg-scene' }, drawn(charmPlay(c.id, i), i ? {} : { ring: ringOf(c.id), blast: c.id === 'firedamp' ? [at(2, 3), ...NEAR[at(2, 3)]] : undefined }), x.under ? x.under(charmPlay(c.id, i)) : null), s));
    return [K.sect('At work', null, P.figs(steps, P.fig(drawn(charmPlay(c.id), { under: true }), 'The same wall with the rock lifted.')))];
  }
  const [a, b] = charmRuns(c.id), row = (l) => ({ chips: l.chips, mult: l.mult, score: l.gained }), all = (r) => r.S.score;
  const out = [K.sect('With it and without it', x.say, x.total ? h('div', { class: 'gw-rg-vs' }, K.table(['', 'All of it scores'], [['Without it', E.fmt(all(a))], ['With it', E.fmt(all(b))]]), h('p', null, h('b', { class: 'gw-rg-up' }, '+' + E.fmt(all(b) - all(a))))) : P.versus(row(a.last), row(b.last)))];
  if (x.acts.length > 1) out.push(K.sect('Dig by dig', null, P.figs(b.did.map((l, i) => P.fig(h('div', { class: 'gw-rg-scene' }, drawn(charmPlay(c.id, i + 1), { crop: CROP }), scored(l)), l.t === 'blast' ? 'Dynamite' : found(l))))));
  if (c.id === 'geologist') out.push(K.sect('What each ore is worth', null, K.table(['Gas touching it', ...ORE.map((o) => ORES[o].name)], [0, 1, 2, 3, 4].map((n) => [String(n), ...ORE.map((o) => String(besideGas(o, n)))]))));
  if (c.id === 'copper') out.push(K.sect('A patch of Copper', 'What the last one of it scores.', K.table(['Coppers connected', 'Chips'], [1, 2, 3, 4, 5].map((n) => [String(n), String(patch(n))]))));
  return out;
}
/** What an ore scores with so many gas beside it, for a Geologist; and the last Copper of a row of so many, with Copper Top. */
const besideGas = (o, n) => { const w = [...'.'.repeat(TILES)]; w[at(4, 4)] = o; NEAR[at(4, 4)].slice(0, n).forEach((i) => { w[i] = '*'; }); return play([[4, 4]], ['geologist'], { wall: w.join('') }).last.chips; };
const patch = (n) => { const w = [...'.'.repeat(TILES)], xs = Array.from({ length: n }, (_, i) => i + 2); xs.forEach((x) => { w[at(x, 4)] = 'c'; }); return play(xs.map((x) => [x, 4]), ['copper'], { wall: w.join('') }).last.chips; };
const found = (l) => (l.hit ? 'Gas' : isOre(l.found) ? ORES[l.found].name : 'Nothing');
const gem = (o) => raw(D.gem(o));
const blastFigs = () => {
  const { P } = U, before = play([]), after = play([[2, 3, 'blast']]), hit = [at(2, 3), ...NEAR[at(2, 3)]];
  return [P.fig(drawn(before, { blast: hit }), 'Aimed at the tile in the middle, it opens the 9 marked.'), P.fig(h('div', { class: 'gw-rg-scene' }, drawn(after, { blast: hit, last: undefined }), h('p', { class: 'gw-rg-sum' }, 'Ore collected: ', h('b', null, E.fmt(after.last.gained)))), 'The gas is burnt off and no lamp goes out. The ore is collected at x1, whatever your run of ore.')];
};

// ---------------------------------------------------------------- what is in the rock
const TILE_ID = { c: 'copper', s: 'silver', g: 'gold', m: 'gem' };
const countOf = (l, c) => [...E.makeWall('wiki', l).wall].filter((x) => x === c).length;
const LV = Array.from({ length: E.LEVELS }, (_, i) => i + 1);
const oneTile = (c, big, layer, boss) => { const i = at(4, 3), wall = '.'.repeat(i) + c + '.'.repeat(TILES - i - 1); return drawWall({ wall, open: '0'.repeat(i) + '1' + '0'.repeat(TILES - i - 1), crop: [4, 3, 1, 1], big, layer, boss }); };
const TILE = [
  ...ORE.map((c) => ({ id: TILE_ID[c], c, name: ORES[c].name, text: `${ORES[c].chips} Chips.`, img: icon(D.ORE_PIC[c]), spot: { c: [2, 2], s: [3, 2], g: [3, 3], m: [5, 4] }[c] })),
  { id: 'gas', c: '*', name: 'Gas', text: 'Puts out a lamp and ends your run of ore.', img: icon('gas'), spot: [1, 1] },
  { id: 'hard', c: 'h', name: 'Hard rock', text: 'Takes two digs. The first cracks it and shows whether gas is inside.', img: icon('hard') },
  { id: 'pillar', c: '#', name: 'Pillar', text: 'Solid stone. It cannot be dug or blasted.', img: icon('pillar') },
  { id: 'rock', c: '.', name: 'Empty rock', text: 'No ore and no gas. It shows its two numbers.', img: icon('open'), spot: [4, 2] },
  { id: 'fools', c: 'f', name: 'Fool’s gold', boss: 'fools', text: 'Counts as ore in the numbers, is worth nothing, and ends your run of ore.', img: icon('fools_gold') },
  { id: 'water', c: '~', name: 'Water', boss: 'flood', text: 'A drowned tile. It cannot be dug, and what was hidden in it is lost.', img: icon('water') },
  { id: 'rubble', c: '~', name: 'Rubble', boss: 'cavein', text: 'A buried tile. It cannot be dug, and what was hidden in it is lost.', img: icon('rubble') },
  { id: 'heart', c: 'H', name: 'The Heart', boss: 'heart', text: 'The one thing you must find on its wall. Every open tile shows how many steps away it is.', img: icon('heart') },
];
const span = (l) => { const lo = Math.min(...l), hi = Math.max(...l); return lo === hi ? String(lo) : `${lo} to ${hi}`; };
const ORES_IN = span(LV.map(E.oreCount)), DIGS_IN = span(E.DIGS);
const HARD = [at(2, 2), at(1, 1), at(3, 3)], hardWall = [...WALL].map((_, i) => (HARD.includes(i) ? '1' : '0')).join('');
const cracked = (acts) => play(acts, [], { level: 5, hard: hardWall });
const tiles = {
  label: 'In the rock', kind: 'Tile', short: 'Four ores, gas, hard rock, pillars, and what the bosses bring.', sub: `Every wall hides ${ORES_IN} ores. The deeper you go, the richer they are, and the more gas there is.`, grid: 'mons', items: TILE,
  art: (x, big) => (x.boss ? (big ? bossArt({ id: x.boss }, true) : oneTile(x.c, false, E.layerOf(E.BOSSES[x.boss].from), x.boss)) : x.id === 'hard' ? drawn(cracked([]), { big, crop: big ? [0, 0, 6, 5] : [2, 2, 1, 1], last: undefined }) : x.id === 'pillar' ? (big ? shapeArt(shapes.items[3], true) : oneTile('#', false, 2)) : x.id === 'rock' ? (big ? drawn(play([[4, 2]]), { big }) : drawn(play([[4, 2]]), { crop: [4, 2, 1, 1] })) : oneTile(x.c, big)),
  cover: () => h('div', { class: 'gw-dv-row' }, [...ORE, '*'].map((c) => oneTile(c))),
  facts: (x) => (x.boss ? [['Found on', x.id === 'rubble' ? h('span', null, bossLink('cavein'), ', ', bossLink('sleeper')) : bossLink(x.boss)], ...{ fools: [['How many', E.FOOLS + ' on that wall, besides its ore'], ['Chips', 'None']], water: [['Rises', `A row every ${E.FLOOD_EVERY} digs, from the bottom`], ['Dynamite', 'Does nothing to it']], rubble: [['The Cave-In', 'One tile, after an empty dig or gas'], ['The Sleeper', 'A whole row, each time it wakes'], ['Dynamite', 'Does nothing to it']], heart: [['How many', 'One, at least 4 steps from the way in'], ['Free pockets', 'Stop at it: it has to be dug or blasted'], ['Your run of ore', 'Goes on']] }[x.id]] : x.id === 'hard' ? [['Digs to open', 2], ['Found in', layerLink(3)], ['How many', '8 on each wall'], ['What it hides', 'Ore is 3 times as likely as in the rock around it'], ['Dynamite', 'Opens it at once']] : x.id === 'pillar' ? [['Found in', layerLink(2)], ['How many', '7 or 8 on each wall'], ['Tiles beside one', 'Show a single number'], ['A free pocket', 'Stops at it'], ['Dynamite', 'Leaves it standing']] : [['Chips', x.spot && isOre(x.c) ? ORES[x.c].chips : null], ['Two of them in a row', isOre(x.c) ? E.fmt(ORES[x.c].chips * 3) + ' in all' : null], ['On level 1', plural(countOf(1, x.c), 'tile')], ['On level 8', plural(countOf(8, x.c), 'tile')], ['Dug past the target', isOre(x.c) ? '+' + plural(E.HAUL[x.c], 'coin') + ' in the haul' : x.c === '*' ? 'The haul is lost' : null], ['Lamps', x.c === '*' ? `${E.LAMPS} for the whole run` : null]]),
  body: (x) => {
    if (x.boss) return [U.K.sect('At work', null, U.P.figs(bossFigs(x.boss)))];
    if (x.id === 'hard') return [U.K.sect('Two digs', null, U.P.figs(crackFigs()))];
    if (x.id === 'pillar') return [U.K.sect('The shapes they make', null, shapeGrid(2))];
    const { K, P } = U, before = play([]), r = play([x.spot]), out = [];
    out.push(K.sect('Digging it', null, P.figs(P.fig(drawn(before, { ring: [at(...x.spot)] }), 'Before the dig.'), P.fig(h('div', { class: 'gw-rg-scene' }, drawn(r), x.c === '*' ? lamps(E.LAMPS, 1) : isOre(x.c) ? sum(r.last) : null), { '*': 'A lamp goes out.', '.': 'Nothing hidden, but two numbers to read. An empty dig ends your run of ore.' }[x.c] || 'It scores its Chips x your Mult, and shows its two numbers.'))));
    if (isOre(x.c)) out.push(K.sect('With more ore in a row', null, K.table(['Ore in a row', 'Mult', 'Scores'], [1, 2, 3, 4, 5, 6, 8].map((n) => [String(n), 'x' + n, E.fmt(ORES[x.c].chips * n)]))));
    out.push(K.sect('How many a level hides', null, P.bars(LV.map((l) => ({ name: 'Level ' + l, n: countOf(l, x.c), href: K.at('levels', String(l)), color: isOre(x.c) ? ORES[x.c].color : x.c === '*' ? '#c0453d' : '#6d5a4b' })))));
    return out;
  },
};

// ---------------------------------------------------------------- the tools
const CHARM_ODDS = 0.42, TOOL_ODDS = 0.3, PAPER_ODDS = 0.12, GOOD_ODDS = { oil: 0.09, bigpack: 0.07 };
/** How often one offer is this charm: its rarity's part of the charms, shared among those of that rarity. */
const oddsOf = (x) => CHARM_ODDS * E.RARITIES[x.rarity].odds / 100 / charmsLike(x.rarity).length, charmsLike = (r) => Object.values(E.CHARMS).filter((c) => c.rarity === r);
const shopIn = (odds) => `About 1 shop in ${Math.round(1 / (E.OFFERS * odds))}`;
const figOf = (acts, say, o = {}, under) => { const r = play(acts, [], o); return U.P.fig(h('div', { class: 'gw-rg-scene' }, drawn(r, o.draw), under ? under(r) : null), say); };
const gained = (r) => h('p', { class: 'gw-rg-sum' }, r.last.t === 'blast' ? 'The blast alone: ' : 'Ore collected: ', h('b', null, E.fmt(r.last.gained)));
const digsLeft = (r) => h('p', { class: 'gw-rg-sum' }, h('b', null, plural(r.S.digs, 'dig')), ' left');
const BAGGED = [[1, 1, 'sandbag']], HELD = [[3, 2], ['timber'], [4, 2], [3, 3]];
/** Each tool at work on the example wall: the acts, what they show, and what stands under them. art: which of them stands for it. */
const TOOL = {
  dynamite: { figs: () => blastFigs() },
  flare: { figs: () => [figOf([], 'What is in the ringed tile?', { draw: { ring: [at(2, 2)] } }), figOf([[2, 2, 'flare']], 'Copper. The tile is still closed, and no dig is spent.'), figOf([[2, 2, 'flare'], [1, 1, 'flare']], 'A second flare finds gas. A tile known to hold gas cannot be dug by mistake.')], art: [[2, 2, 'flare'], [1, 1, 'flare']] },
  drill: { figs: () => [figOf([], 'Aimed at the top one of the tiles outlined.', { draw: { blast: E.drillLine(at(5, 3), () => false) } }), figOf([[5, 3, 'drill']], 'Copper, then a Gem at x2. It stops at the gas below, and shows it.', {}, gained), figOf([[3, 2], [5, 3, 'drill']], 'After a silver, the same two score at x2 and x3.', {}, gained)], art: [[5, 3, 'drill']] },
  sandbag: { figs: () => [figOf(BAGGED, 'The tile and every closed one touching it are covered.', { draw: { last: undefined } }), figOf([...BAGGED, [1, 1]], 'A dig into gas there puts out no lamp.', {}, () => lamps(E.LAMPS)), figOf([[1, 1]], 'The same dig without them.', {}, () => lamps(E.LAMPS, 1))], art: [...BAGGED, [1, 1]] },
  timber: { figs: () => [figOf(HELD.slice(0, 3), 'A silver, then the timber, then an empty dig. The run of ore holds.'), figOf(HELD, 'So the gold is the second in a row.', {}, (r) => sum(r.last)), figOf(HELD.filter((a) => a.length > 1), 'The same digs without it.', {}, (r) => sum(r.last))], art: HELD },
  sifter: { figs: () => [figOf([[3, 2, 'sifter']], 'Used on the ringed tile: 2 ores are hidden in its row, and 3 in its column.', { draw: { last: undefined, ring: [at(3, 2)] } }), figOf([[3, 2, 'sifter']], 'The same wall with the rock lifted.', { draw: { last: undefined, under: true } }), figOf([[3, 2, 'sifter'], [3, 2]], 'The counts go down as the ore is dug.')], art: [[3, 2, 'sifter']] },
  coffee: { figs: () => [figOf([[3, 2]], 'After one dig.', {}, digsLeft), figOf([[3, 2], ['coffee']], 'And a coffee.', {}, digsLeft)] },
};
const tools = {
  label: 'Tools', kind: 'Tool', short: 'Seven, for the four places on your belt.', sub: `Each is used once and costs no dig. Your belt has room for ${E.BELT}, and one kind can be on it more than once.`, grid: 'scenes',
  items: Object.values(E.TOOLS).map((g) => ({ ...g, img: icon(g.id) })),
  meta: (x) => plural(x.price, 'coin'), cover: () => h('div', { class: 'gw-dv-row' }, ['flare', 'drill', 'sifter'].map(tool)),
  art: (x, big) => h(...(big ? ['div', { class: 'gw-rg-scene' }] : ['div', { class: 'gw-rg-dress' }]), tool(x.id), x.id === 'coffee' ? icons(big ? E.DIGS[0] : 3, E.COFFEE, 'pick') : x.id === 'dynamite' ? drawn(play([[2, 3, 'blast']]), { big, last: undefined, crop: big ? undefined : [0, 1, 7, 4], blast: [at(2, 3), ...NEAR[at(2, 3)]] }) : drawn(play(TOOL[x.id].art), { big, crop: big ? undefined : x.id === 'sifter' ? [0, 0, 6, 4] : x.id === 'drill' ? [3, 2, 6, 4] : [0, 1, 6, 4] })),
  facts: (x) => [['Price', plural(x.price, 'coin')], ['Sells for', plural(Math.floor(x.price / 2), 'coin')], ['In a shop', shopIn(TOOL_ODDS / 7)], ['Costs a dig', 'No'], ['Used on', x.aim ? 'A tile you pick' : 'The whole wall, at once'], ['You begin with', x.id === 'dynamite' ? 'One' : null],
    ...({ drill: [['Digs', `${E.DRILL} tiles, straight down`], ['A pillar', 'Stops it'], ['Hard rock', 'Dug at once'], [bossLink('sleeper'), `Hears ${E.BLAST_NOISE} noise`]], dynamite: [['Ore', 'Collected at x1'], [U.K.link(U.K.at('charms', 'blaster'), 'With ' + E.CHARMS.blaster.name), 'It scores with your run of ore'], ['Hard rock', 'Opened at once'], [bossLink('sleeper'), `Hears ${E.BLAST_NOISE} noise`]], sandbag: [['Your run of ore', 'Goes on'], ['The haul', 'Is kept']], timber: [['With ' + E.CHARMS.steady.name, 'Not needed: the charm does it already']], sifter: [['Fool’s gold', 'Is counted as ore']], flare: [['Hard rock', 'Shows what is inside it too']] }[x.id] || [])],
  body: (x) => [U.K.sect('At work', null, U.P.figs(TOOL[x.id].figs()))],
};
const tool = (id) => h('span', { class: 'dv-ico is-good', 'data-pic': 'tool' }, pic(id));

// ---------------------------------------------------------------- the assay papers
const papers = {
  label: 'Assay Papers', kind: 'Papers', short: 'Four, one for each ore: it is worth more for the rest of the run.', sub: 'Each raises what one ore is worth, for the rest of the run. You can buy the same one again, and they add up.', grid: 'scenes',
  items: Object.values(E.PAPERS).map((g) => ({ ...g, img: icon(g.id) })),
  meta: (x) => plural(x.price, 'coin'), cover: () => h('div', { class: 'gw-dv-row' }, ['assay_c', 'assay_s', 'assay_m'].map(tool)),
  art: (x, big) => h('div', { class: big ? 'gw-rg-scene' : 'gw-rg-dress' }, tool(x.id), paperScene(x, 1, big ? { big } : { crop: PAPER_CROP[x.ore] })),
  facts: (x) => [['Price', plural(x.price, 'coin')], [ORES[x.ore].name + ' is worth', `${ORES[x.ore].chips + x.chips} Chips, not ${ORES[x.ore].chips}`], ['In a shop', shopIn(PAPER_ODDS / 4)], ['How many', 'As many as you find'], ['On the belt', 'They take no place on it']],
  body: (x) => {
    const { K, P } = U, worth = (n) => paperDig(x, n).last;
    return [K.sect('The same dig', null, P.figs([0, 1, 2].map((n) => P.fig(paperScene(x, n, { crop: PAPER_CROP[x.ore] }), n ? `With ${n === 1 ? 'one' : 'two'} of them.` : 'Without.')))),
      K.sect('With more ore in a row', null, K.table([ORES[x.ore].name + ' in a row', 'Without', '1 paper', '2 papers', '3 papers'], [1, 2, 3, 4, 5].map((m) => ['x' + m, ...[0, 1, 2, 3].map((n) => E.fmt(worth(n).chips * m))]))),
      K.sect('What it does to', null, K.grid('mons', [U.K.tile({ href: K.at('tiles', TILE_ID[x.ore]), art: oneTile(x.ore), name: ORES[x.ore].name, text: `${ORES[x.ore].chips} Chips.` })]))];
  },
};
const PAPER_SPOT = { c: [2, 2], s: [3, 2], g: [3, 3], m: [5, 4] }, PAPER_CROP = { c: [0, 1, 6, 3], s: [1, 1, 6, 3], g: [1, 1, 6, 3], m: [3, 2, 6, 3] };
const paperDig = (x, n) => play([PAPER_SPOT[x.ore]], [], { assay: { [x.ore]: n * x.chips } });
const paperScene = (x, n, o) => scene(paperDig(x, n), o);

// ---------------------------------------------------------------- the shop's other goods
const goods = {
  label: 'Supplies', kind: 'Supply', short: 'Lamp oil and a bigger pack.', sub: 'Sold beside the charms. You can buy the same one again and again.', grid: 'scenes',
  items: ['oil', 'bigpack'].map((id) => E.GOODS[id]).map((g) => ({ ...g, img: icon(g.id) })),
  meta: (x) => plural(x.price, 'coin'),
  art: (x, big) => (x.id === 'oil' ? U.P.many(E.LAMPS - 1, 1, () => pic('lamp')) : icons(E.DIGS[0], 1, 'pick')),
  facts: (x) => [['Price', plural(x.price, 'coin')], ['In a shop', shopIn(GOOD_ODDS[x.id])], ['You begin with', { oil: plural(E.LAMPS, 'lamp'), bigpack: DIGS_IN + ' digs a level' }[x.id]]],
  body: (x) => {
    const { K, P } = U;
    if (x.id === 'oil') return [K.sect('Lamps', `Gas puts one out, and the run ends with the last. Clearing a level lights none: only oil does, up to ${E.MAX_LAMPS}.`, P.figs(P.fig(lamps(E.LAMPS, 1), 'After one gas.'), P.fig(lamps(E.LAMPS), 'Lit again.'), P.fig(lamps(E.MAX_LAMPS), 'As many as you can have.')))];
    return [K.sect('Digs for a level', null, K.table(['Level', 'None', '1 pack', '2 packs', '3 packs'], E.DIGS.map((n, i) => ['Level ' + (i + 1), ...[0, 1, 2, 3].map((k) => String(n + k))])))];
  },
};

// ---------------------------------------------------------------- the levels: the walls of a run
/** A level as it is found, and after some digs by one who knows where the ore is: [the run, the digs]. */
function level(l, seed = 'wiki', digs = 0) {
  const S = E.create(seed); S.level = l - 1; S.phase = 'shop'; E.act(S, { t: 'next' }); S.score = -1e6; S.halves = [-1e6, -1e6];
  for (let n = 0; n < digs; n++) {
    const next = [...S.wall].map((c, i) => i).filter((i) => isOre(S.wall[i]) && S.open[i] === '0' && NEAR[i].some((j) => S.open[j] === '1')).sort((a, b) => ORES[S.wall[b]].chips - ORES[S.wall[a]].chips || a - b)[0];
    const i = next != null ? next : [...S.wall].findIndex((c, k) => c === '.' && S.open[k] === '0' && NEAR[k].some((j) => S.open[j] === '1'));
    if (i < 0) break;
    E.act(S, { t: 'dig', at: i });
  }
  return S;
}
const bossesAt = (l) => (l % 2 ? [] : Object.keys(E.BOSSES).filter((id) => (l === E.LEVELS ? E.BOSSES[id].from === l : E.BOSSES[id].from <= l)));
const targetsAt = (l) => (l % 2 ? [E.TARGETS[l - 1]] : bossesAt(l).map((id) => E.targetOf(l, id)));
const targetSpan = (l) => { const t = targetsAt(l), lo = Math.min(...t), hi = Math.max(...t); return lo === hi ? E.fmt(lo) : E.fmt(lo) + ' to ' + E.fmt(hi); };
const levels = {
  targets: targetsAt, short: 'Eight walls to clear, every second one a boss’s.',
  each: 'digs', count: (l) => E.DIGS[l - 1], pay: (l) => `4 coins, ${l % 2 ? '' : E.BOSS_PAY + ' for the boss, '}1 more for every 2 digs left, and the haul`,
  text: (l) => `${E.LAYERS[E.layerOf(l) - 1].name}: ${E.DIGS[l - 1]} digs, ${E.oreCount(l)} ores and ${E.gasCount(l)} gas.${l % 2 ? '' : ' A boss wall.'}`,
  art: (l, big) => { const S = level(l, 'wiki', 6); return drawWall({ ...of(S), big }); },
  facts: (l) => [['Layer', layerLink(E.layerOf(l))], ['Boss wall', l % 2 ? null : `1 of ${bossesAt(l).length} bosses, each with its own target`], ['Digs', E.DIGS[l - 1]], ['Gas in the wall', plural(E.gasCount(l), 'tile')], ['The ore', h('span', { class: 'gw-dv-mix' }, ORE.filter((c) => countOf(l, c)).map((c) => h('span', { class: 'gw-dv-ore' }, gem(c), ' ', countOf(l, c) + ' ' + ORES[c].name)))]],
  body: (l) => {
    const { K, P } = U, a = level(l), b = level(l, 'wiki', 6);
    return [
      K.sect('One of its walls', `Every run has its own walls. This is one of them, of the shape ${E.LAYOUTS[a.layout].name}${a.boss ? ', and its boss is ' + E.BOSSES[a.boss].name : ''}.`, P.figs(P.fig(drawWall(of(a)), 'As you find it.'), P.fig(drawWall(of(b)), 'After 6 digs by someone who knows where the ore is.'), P.fig(drawWall({ ...of(b), under: true }), 'What the rest of the rock hides.'))),
      l % 2 ? null : K.sect('The bosses it can have', 'A run meets four, and none of them twice.', bossGrid(bossesAt(l), l)),
      K.sect('Its three shapes', 'Each run gets one of them, sometimes mirrored.', shapeGrid(E.layerOf(l))),
    ].filter(Boolean);
  },
};

// ---------------------------------------------------------------- the layers and the shapes of their walls
const layerLink = (n) => U.K.link(U.K.at('layers', E.LAYERS[n - 1].id), E.LAYERS[n - 1].name);
/** A wall of that shape: the first one the game makes, the right way round (or mirrored). */
const shaped = (x, flip = false) => { for (let n = 0; ; n++) { const l = x.layer * 2 - 1, m = E.makeWall('shape' + n, l); if (m.layout === x.id && m.flip === flip) return level(l, 'shape' + n); } };
/** Its shape alone, all closed: pillars, hard rock, and a tint where ore or gas is likelier. */
const shapeArt = (x, big, flip = false) => { const map = E.shapeMap({ layout: x.id, flip }); return drawWall({ big, layer: x.layer, wall: [...map].map((c) => (c === '#' ? '#' : '.')).join(''), open: '0'.repeat(TILES), hard: [...map].map((c) => (c === 'h' ? '1' : '0')).join(''), likes: map }); };
const shapes = {
  label: 'Wall shapes', kind: 'Shape', short: 'Twelve, three for each layer.', sub: 'Each layer has three. A run gets one of them a level, sometimes mirrored. Gold tint: ore is likelier there. Red tint: gas is.', grid: 'scenes',
  items: Object.entries(E.LAYOUTS).map(([id, x]) => ({ id, name: x.name, layer: x.layer, text: E.shapeText({ layout: id, flip: false }) + '.', img: icon('layer' + x.layer) })),
  groups: E.LAYERS.map((l) => ({ title: l.name, test: (x) => x.layer === l.n })),
  cover: () => shapeArt(shapes.items[4]), art: (x, big) => shapeArt(x, big), meta: (x) => E.LAYERS[x.layer - 1].name,
  facts: (x) => { const n = (c) => E.LAYOUTS[x.id].map.join('').split(c).length - 1; return [['Layer', layerLink(x.layer)], ['Levels', `${x.layer * 2 - 1} and ${x.layer * 2}`], ['Pillars', n('#') || null], ['Hard tiles', n('h') || null], ['Comes up', '1 time in 3 on those levels']]; },
  body: (x) => { const S = shaped(x), M = shaped(x, true); return [U.K.sect('One of its walls', null, U.P.figs(U.P.fig(drawWall(of(S)), 'As you find it.'), U.P.fig(drawWall({ ...of(S), under: true }), 'What the rock hides.'))), U.K.sect('Mirrored', null, U.P.figs(U.P.fig(shapeArt(x, false, true), 'The same shape, turned round.'), U.P.fig(drawWall({ ...of(M), under: true }), 'A wall of it.')))]; },
};
const shapeGrid = (n) => U.K.grid('scenes', shapes.items.filter((x) => x.layer === n).map((x) => U.K.tile({ href: U.K.at('shapes', x.id), cls: 'scn', art: shapeArt(x, false), name: x.name, text: x.text })));
const layers = {
  label: 'Layers', kind: 'Layer', short: 'Four, of two levels each, and each with a rule of its own.', sub: 'A run goes down through four layers, two levels in each.', grid: 'scenes',
  items: E.LAYERS.map((l) => ({ id: l.id, n: l.n, name: l.name, text: l.text + '.', img: icon('layer' + l.n) })),
  art: (x, big) => drawWall({ ...of(level(x.n * 2 - 1, 'wiki', 5)), big }), meta: (x) => `Levels ${x.n * 2 - 1} and ${x.n * 2}`,
  facts: (x) => [['Levels', h('span', null, [1, 0].map((k) => [U.K.link(U.K.at('levels', String(x.n * 2 - k)), 'Level ' + (x.n * 2 - k)), k ? ', ' : '']))], ['Digs', span([E.DIGS[x.n * 2 - 2], E.DIGS[x.n * 2 - 1]])], ['Targets', `${targetSpan(x.n * 2 - 1)}, then ${targetSpan(x.n * 2)} for the boss`], ['Its boss', `On level ${x.n * 2}, 1 of ${bossesAt(x.n * 2).length}`]],
  body: (x) => [U.K.sect('Its rule', x.text, U.P.figs(...[() => [U.P.fig(drawn(play([[3, 2]])), 'Red counts gas, gold counts ore.')], pillarFigs, crackFigs, darkFigs][x.n - 1]())), U.K.sect('Its three shapes', null, shapeGrid(x.n)), U.K.sect('The bosses it can end with', null, bossGrid(bossesAt(x.n * 2), x.n * 2))],
};
const PILLARS = ['.........', '.*......c', '..cs#.*..', '*..g#c...', '...*#m.s.', '.c...*..c', '*..s...*.'].join('');
const pillarFigs = () => { const r = play([], [], { level: 3, wall: PILLARS }); return [U.P.fig(drawn(r, { ring: [at(4, 1)], last: undefined }), 'The ringed tile touches a pillar, so it shows one number: 1 silver, and nothing else beside it. Tiles away from the pillars show both numbers.')]; };
const crackFigs = () => [U.P.fig(drawn(cracked([]), { last: undefined }), 'Three hard tiles, as you find them.'), U.P.fig(drawn(cracked([[2, 2], [1, 1]])), ['Two are cracked. ', pic('safe'), ' is safe, ', pic('gas'), ' has gas inside: leave it, or blast it.']), U.P.fig(h('div', { class: 'gw-rg-scene' }, drawn(cracked([[2, 2], [2, 2]])), sum(cracked([[2, 2], [2, 2]]).last)), 'A second dig opens the safe one. Cracking a tile does not end your run of ore.')];
const darkFigs = () => { const o = { level: 7 }, a = play([[3, 2]], [], o), b = play([[7, 5]], [], o); return [U.P.fig(drawn(a), 'Beside a free pocket the tiles are lit, and show both numbers.'), U.P.fig(drawn(b, { ring: [at(7, 5)] }), 'Away from one, a tile shows a single number: gas and ore together.')]; };
// ---------------------------------------------------------------- the bosses
const bossLink = (id) => U.K.link(U.K.at('bosses', id), E.BOSSES[id].name);
const bossBadge = (id) => h('span', { class: 'dv-ico is-boss', 'data-pic': 'boss' }, raw(D.bossPic(id)));
const swap = (x, y, c) => WALL.slice(0, at(x, y)) + c + WALL.slice(at(x, y) + 1);
const FOUR = [[3, 2], [3, 3], [5, 3], [4, 2]];
/** Each boss at work on the example wall: digs, and what they show. art: which of them stands for it. */
const BOSS = {
  seam: { figs: [[[], 'The dark tiles touch no open one: they are out of reach.'], [[[3, 2], [3, 3], [2, 4]], 'Each dig brings more of them into reach.']] },
  store: { o: { coins: 2 }, figs: [[[], 'You come with 2 coins.'], [FOUR.slice(0, 2), 'Two digs, and both are spent.'], [FOUR.slice(0, 3), 'With none left, the third cost 2 digs.']], under: (S) => h('p', { class: 'gw-rg-sum' }, h('b', null, plural(S.coins, 'coin')), ', ' + plural(S.digs, 'dig') + ' left'), art: 2 },
  fools: { o: { wall: swap(5, 3, 'f') }, figs: [[[[3, 2], [3, 3]], 'Two ores in a row. The numbers say there is more beside them.'], [[[3, 2], [3, 3], [5, 3]], 'It was fool’s gold: no Chips, and the next ore is back to x1.']] },
  flood: { figs: [[FOUR.slice(0, 3), 'Three digs. The row that goes under next is tinted.'], [FOUR, 'The fourth: it is under water, with the ore that was in it.'], [[...FOUR, [2, 2], [7, 3], [5, 4], [7, 4]], 'After eight, two rows are gone.']], art: 2 },
  cavein: { figs: [[[[3, 2], [3, 3]], 'Ore brings nothing down.'], [[[3, 2], [3, 3], [4, 2]], 'An empty dig: a closed tile beside it is buried.'], [[[3, 2], [3, 3], [4, 2], [1, 1]], 'Gas does the same.']], art: 2 },
  blackout: { figs: [[[[3, 2], [3, 3]], 'Only the 6 newest can be read. The others show a question mark.'], [[...FOUR, [2, 2], [7, 3]], 'Four digs later, others have gone dark.']], art: 1 },
  fault: { full: true, figs: [[[[2, 2], [3, 2]], 'Ore on the left counts for the left.'], [[[2, 2], [3, 2], [5, 3], [5, 4]], 'Then two on the right. Both halves must reach their target.']], under: (S) => h('div', { class: 'gw-dv-halves' }, S.halves.map((n) => U.P.meter(n, E.halfTarget(S)))), art: 1 },
  creep: { figs: [[FOUR.slice(0, 3), 'Three digs, with the rock lifted to show the gas.'], [FOUR, 'The fourth: the ringed gas has moved there from the tile beside it.']], lift: true, art: 1 },
  sleeper: { full: true, figs: [[FOUR, 'Four digs: 4 noise.'], [[...FOUR, [2, 2]], 'The fifth wakes it, and the row with the most closed tiles is gone.']], under: (S) => h('p', { class: 'gw-rg-sum' }, 'Noise ', h('b', null, S.noise + ' of ' + E.SLEEP)), art: 1 },
  longdark: { figs: [[[[3, 2]], 'The red number counts gas. The gold + only says there is ore beside the tile.'], [[[3, 2], [3, 3], [5, 3], [7, 3]], 'No ore beside it: no +.']], art: 1 },
  heart: { full: true, o: { wall: swap(8, 5, 'H') }, figs: [[[[3, 2]], 'The pink number is the steps from that tile to the Heart.'], [[[3, 2], [7, 3]], 'Nearer.'], [[[3, 2], [7, 3], [8, 5]], 'Found. The numbers for it are gone, and only the target is left.']], art: 1 },
};
const bossPlay = (id, n) => play(BOSS[id].figs[n][0], [], { level: E.BOSSES[id].from, boss: id, ...BOSS[id].o });
function bossScene(id, n, big) {
  const B = BOSS[id], r = bossPlay(id, n), o = { big };
  if (B.lift) { const was = bossPlay(id, 0).S.wall; o.under = true; o.last = undefined; o.ring = n ? [...r.S.wall].map((c, i) => i).filter((i) => r.S.wall[i] === '*' && was[i] !== '*') : []; }
  return h('div', { class: 'gw-rg-scene' }, drawn(r, o), B.under ? B.under(r.S) : null);
}
const bossFigs = (id) => BOSS[id].figs.map(([, say], n) => U.P.fig(bossScene(id, n), say));
const bossArt = (x, big) => (big ? h('div', { class: 'gw-rg-scene' }, bossBadge(x.id), drawnBoss(x.id, true)) : h('div', { class: 'gw-rg-dress' }, bossBadge(x.id), drawnBoss(x.id)));
const drawnBoss = (id, big) => bossScene(id, BOSS[id].art ?? 1, big).firstElementChild;
/** A wall of that boss: the first the game makes. */
const bossWall = (id) => { const l = E.BOSSES[id].from; for (let n = 0; ; n++) if (E.bossFor('boss' + n, l) === id) return level(l, 'boss' + n); };
const LEVELS_OF = (id) => [2, 4, 6, 8].filter((l) => bossesAt(l).includes(id));
const bosses = {
  label: 'Bosses', kind: 'Boss', short: 'Eleven rules that change the wall.', sub: `The second level of each layer is a boss wall. A run meets four of the eleven, and none twice.`, grid: 'scenes',
  items: Object.entries(E.BOSSES).map(([id, x]) => ({ id, name: x.name, from: x.from, text: x.text + '.', img: icon('boss_' + id) })),
  groups: [2, 4, 6, 8].map((l) => ({ title: l === 8 ? 'On level 8 only' : `From level ${l}`, test: (x) => x.from === l })),
  cover: () => h('div', { class: 'gw-dv-row' }, ['flood', 'sleeper', 'heart'].map(bossBadge)),
  art: (x, big) => bossArt(x, big), meta: (x) => (x.from >= 6 ? 'Level ' + x.from : `Levels ${LEVELS_OF(x.id).join(', ')}`),
  facts: (x) => [['Comes up on', h('span', null, LEVELS_OF(x.id).map((l, i) => [i ? ', ' : '', U.K.link(U.K.at('levels', String(l)), 'Level ' + l)]))], ['Its target', LEVELS_OF(x.id).map((l) => `${E.fmt(E.targetOf(l, x.id))} on level ${l}`).join(', ')], ['Digs', LEVELS_OF(x.id).map((l) => `${E.DIGS[l - 1]} on level ${l}`).join(', ')], ['Beating it pays', plural(E.BOSS_PAY, 'coin') + ' more than another level'], ['The shop after it', `Always has a charm of ${E.BOSS_CHARM} coins or more`]],
  body: (x) => { const S = bossWall(x.id); return [U.K.sect('What it does', null, U.P.figs(bossFigs(x.id))), U.K.sect('One of its walls', `From level ${x.from} of a run.`, U.P.figs(U.P.fig(drawWall(of(S)), 'As you find it.'), U.P.fig(drawWall({ ...of(S), under: true }), 'What the rock hides.')))]; },
};
const bossGrid = (ids, l) => U.K.grid('scenes', bosses.items.filter((x) => ids.includes(x.id)).map((x) => U.K.tile({ href: U.K.at('bosses', x.id), cls: 'scn', art: bossArt(x, false), name: x.name, meta: l ? 'Target ' + E.fmt(E.targetOf(l, x.id)) : null, text: x.text })));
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
    facts: () => [['In the haul', h('span', { class: 'gw-dv-mix' }, ORE.map((c) => h('span', { class: 'gw-dv-ore' }, gem(c), ' ', `${ORES[c].name} ${plural(E.HAUL[c], 'coin')}`)))], ['Gas', 'The haul is lost, and a lamp with it'], ['Going up', `4 coins, 1 for every 2 digs left, and the haul. On a boss wall, ${E.BOSS_PAY} more`], ['Out of digs', 'You go up by yourself, haul and all'], ['The last lamp', 'Ends the run, target or not'], ['Level 8', 'Is won as its target is reached']],
    body: () => [U.K.sect('Should you dig on?', 'The bright coins are the haul. The others are what going up pays without it.', figs(haulFig(1, 'The target is reached. You could go up now.'), haulFig(2, 'One more dig: silver, 1 coin.'), haulFig(4, 'Two more: gold and a Gem.')))] },
  { id: 'bosses', name: 'Boss walls', text: 'The second level of each layer is a boss wall, with a rule of its own.', art: (big) => bossArt({ id: 'flood' }, big),
    facts: () => [['In a run', 'Four, and none of them twice'], ['You see it coming', 'Its name and its rule, from the start of the layer'], ['Beating it pays', plural(E.BOSS_PAY, 'coin') + ' more'], ['The shop after it', `Always has a charm of ${E.BOSS_CHARM} coins or more`], ['The last level', 'Has a boss of its own: ' + bossesAt(E.LEVELS).map((id) => E.BOSSES[id].name).join(', ')]],
    body: () => [U.K.sect('All of them', null, bossGrid(Object.keys(E.BOSSES)))] },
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
    facts: () => [['Lamps', `${E.LAMPS} at the start, ${E.MAX_LAMPS} at most`], ['No lamps left', 'The run is over'], ['Lit again by', U.K.link(U.K.at('goods', 'oil'), 'Lamp Oil')], ['Saved by', ['canary', 'pony', 'candle'].map((id, i) => [i ? ', ' : '', U.K.link(U.K.at('charms', id), E.CHARMS[id].name)])]],
    body: () => [U.K.sect('Gas on each level', null, U.P.bars(LV.map((l) => ({ name: 'Level ' + l, n: E.gasCount(l), href: U.K.at('levels', String(l)), color: '#c0453d' }))))] },
  { id: 'belt', name: 'The tool belt', text: `Your belt has ${E.BELT} places for tools. Each is used once, and costs no dig.`, art: () => U.P.many(E.BELT, 0, (i) => tool(['dynamite', 'flare', 'drill', 'coffee'][i])),
    facts: () => [['Places', E.BELT], ['You begin with', [U.K.link(U.K.at('tools', 'dynamite'), 'Dynamite'), ', one']], ['Used', 'At any time in a level'], ['Not used', 'You keep it for the next one'], ['No room?', 'Sell one in the shop, for half its price'], ['Out of digs', ['The level goes on while the belt has dynamite, a drill or coffee, or while ', U.K.link(U.K.at('charms', 'night'), E.CHARMS.night.name), ' can sell you a dig']]],
    body: () => [U.K.sect('All of them', null, U.K.grid('scenes', tools.items.map((x) => U.K.tile({ href: U.K.at('tools', x.id), cls: 'scn', art: tools.art(x, false), name: x.name, text: x.text }))))] },
  { id: 'marks', name: 'Marks', text: 'Notes you leave on the rock: gas here, or ore here.', art: (big) => drawn(play([]), { big, crop: big ? undefined : [0, 0, 5, 4], marks: { [at(1, 1)]: 'g', [at(2, 2)]: 'o', [at(3, 2)]: 'o' } }),
    facts: () => [['Mark once', h('span', { class: 'gw-dv-ore' }, pic('mark_gas'), 'gas')], ['Twice', h('span', { class: 'gw-dv-ore' }, pic('mark_ore'), 'ore')], ['Three times', 'Clear again'], ['A tile marked as gas', 'Cannot be dug by mistake']], body: () => [] },
  { id: 'rarity', name: 'Rarity', text: `A charm is ${Object.values(E.RARITIES).map((r) => r.name).join(', ').replace(/, (\w+)$/, ' or $1')}. The rarer it is, the less often the shop has it.`, art: () => h('div', { class: 'gw-dv-row' }, ['magpie', 'pony', 'mirror'].map(badge)),
    facts: () => [...Object.entries(E.RARITIES).map(([k, r]) => [r.name, `${r.odds} of 100 charms offered. There are ${charmsLike(k).length}`]), ['After a boss', 'The shop has at least one that is not Common'], ['A Rare one for nothing', [U.K.link(U.K.at('charms', 'fossil'), E.CHARMS.fossil.name), ` gives one for ${E.BONES} fossils`]]],
    body: () => Object.entries(E.RARITIES).map(([k, r]) => U.K.sect(r.name, null, U.K.grid('scenes', charmsLike(k).map((c) => U.K.tile({ href: U.K.at('charms', c.id), cls: 'scn', art: U.P.dress(c.id, charmArt(c, false)), name: c.name, text: c.text }))))) },
  ...sharedRules(E, U, { seed: 'pick', start: 4, leftover: '1 more for every 2 digs left, besides your haul', coinFacts: [['Selling a tool', 'Half its price']], charmArt, ownPiggy: true, kinds: [['A charm', CHARM_ODDS, '#/deepvein/charms'], ['A tool', TOOL_ODDS, '#/deepvein/tools'], ['Assay Papers', PAPER_ODDS, '#/deepvein/papers'], ['Lamp Oil', GOOD_ODDS.oil, '#/deepvein/goods/oil'], ['Bigger Pack', GOOD_ODDS.bigpack, '#/deepvein/goods/bigpack']],
    offer: (o) => (o.t === 'charm' ? { name: E.CHARMS[o.id].name, text: E.CHARMS[o.id].text, art: badge(o.id), href: U.K.at('charms', o.id) } : { name: E.GOODS[o.id].name, text: E.GOODS[o.id].text, art: h('span', { class: 'dv-ico is-good' }, pic(o.id)), href: U.K.at(E.TOOLS[o.id] ? 'tools' : E.PAPERS[o.id] ? 'papers' : 'goods', o.id) }) }),
];

export const { view, search, PAGES, undrawn } = runGame({
  id: 'deepvein', name: 'Deepvein', css: '/deepvein/css/deepvein.css', E, U,
  lead: `Dig a wall of rock for ore, reading the numbers to keep clear of the gas. ${E.LEVELS} levels in four layers, a boss at the end of each, ${DIGS_IN} digs each, and ${E.LAMPS} lamps for the lot.`,
  levels, charms: { does: Object.fromEntries(Object.entries(CHARM).map(([k, v]) => [k, v.does])), odds: CHARM_ODDS, art: charmArt, body: charmBody, ownPiggy: true, oddsOf, facts: (x) => [['Rarity', U.K.link(U.K.at('rules', 'rarity'), E.RARITIES[x.rarity].name)], ...(x.id === 'apprentice' ? [['Charms it can copy', E.COPIES.map((id, i) => [i ? ', ' : '', U.K.link(U.K.at('charms', id), E.CHARMS[id].name)])], ['Moved', 'In the shop, one place at a time']] : E.COPIES.includes(x.id) ? [[U.K.link(U.K.at('charms', 'apprentice'), 'With the ' + E.CHARMS.apprentice.name + ' below it'), 'Works twice']] : []), ...(x.id === 'rod' || x.id === 'surveyor' ? [['Used', 'By hand, once a wall: it stands beside your belt'], ['Costs a dig', 'No']] : x.id === 'piggy' ? [['On the last wall', 'It still takes its coin, and there is no shop after to sell it in']] : x.id === 'fossil' ? [['On the last wall', 'There is no fossil'], ['If you sell it', 'The fossils you have found are gone']] : x.id === 'night' ? [['With no digs left', 'A button in the place of Dig buys one']] : x.id === 'foreman' ? [['Before the target', 'Gas costs one lamp, as ever']] : [])],
    sells: (x) => (x.id === 'piggy' ? plural(piggyWorth(0), 'coin') + ', and more for each wall' : x.id === 'boot' ? plural(bootWorth(0), 'coin') + `, and ${E.BOOT} more for each wall` : null), badge, img: icon },
  sections: { rules: rulesSection(rules), layers, bosses, shapes, tiles, levels: 'levels', charms: 'charms', tools, papers, goods },
  overview: () => { const a = level(1), b = level(1, 'wiki', 6); return [U.K.sect('A wall, dug', null, U.P.figs(U.P.fig(drawWall(of(a)), 'A level as you find it.'), U.P.fig(drawWall({ ...of(b), last: b.last.at }), 'After 6 digs.'), U.P.fig(drawWall({ ...of(b), under: true }), 'What the rest of the rock hides.')))]; },
});
/** The walls and digs shown (for the test). */
export const examples = () => Object.entries(CHARM).filter(([, c]) => c.acts).map(([id]) => { const [a, b] = charmRuns(id); return { id, score: [a.S.score, b.S.score], lamps: [a.S.lamps, b.S.lamps], knows: [a.S, b.S].map(known), has: [a.S, b.S].map((S) => S.coins + S.digs + S.belt.length + S.haul + S.kit.bones) }; });
/** How much of a wall is known: tiles shown, counts, what the Loupe and the Dowsing Rod say, the tiles open. */
const known = (S) => { const v = E.view(S), n = (l) => l.filter((x) => x != null).length; return v.peek.replace(/ /g, '').length + n(v.rows) + n(v.cols) + v.cells.filter((c) => c && c.best).length + (v.kit.rod ? 1 : 0) + [...S.open].filter((c) => c === '1').length; };
export const exampleWall = WALL;
/** What a tool's example does (for the test): the run after it. */
export const toolExamples = () => Object.fromEntries(Object.entries(TOOL).map(([id, t]) => { const { S, last } = play(t.art || (id === 'coffee' ? [['coffee']] : [[2, 3, 'blast']])); return [id, { tool: id, last, view: E.view(S) }]; }));
