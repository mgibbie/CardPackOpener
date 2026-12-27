// rules3.js — Deepvein's rules from number 3 on (Plans/DEEPVEIN_PLAN.md, stage 2). engine.js hands every run begun since
// then to this file; rules1.js holds the ones before, frozen. Pure: a run is its seed and its actions.
//
// What changed from rules 1:
//   * DIGGING ON. Reaching the target does not end the level. {t:'up'} goes up (paid, to the shop); every dig after the
//     target puts coins in the haul, which gas empties. Out of digs, or no ore left: the level ends by itself. So does
//     the last level at its target: no shop comes after it, so there is nothing to dig on for.
//   * FOUR LAYERS of two levels, each with 3 shapes (LAYOUTS) the seed picks from and may mirror:
//       1 Topsoil      as rules 1
//       2 Limestone    pillars: solid tiles. They cannot be dug and hide nothing, and a free pocket stops at them. An open
//                      tile in a pillar's shadow (beside one) shows a single number, gas and ore added together
//       3 Basalt       hard rock: the first dig only cracks it, and shows whether gas is inside; the second opens it
//       4 Crystal Deep dark: every open tile shows the single number, but for tiles that are lit. The tiles beside the
//                      entrance are lit, and a free pocket lights itself and the tiles beside it
//   * Digs, targets, gas and ore are set level by level.
// Rules 4 (stage 4): BOSS WALLS. Each layer's second level is a boss (BOSSES), known from the start of the layer; it pays
// more, and the shop after it is sure to have a charm. '~' in a wall is a tile a boss took (under water, buried,
// swallowed): what it held is lost, and it counts for nothing.
// Rules 5 (stage 5): THE TOOL BELT. 4 places for any mix of TOOLS, dynamite among them; using one costs no dig. Out of digs
// is not the end while a tool on the belt could still dig. The shop has one offer more, and sells Assay Papers too.
// A change to any number or rule here needs the next rules number: gate it on S.rev, and leave what older numbers do.
//
// The record's letters are rules 1's ('d'+tile, 'k'+tile, 'b'+offer, 'x', 's'+charm, 'n') and 'u': go up;
// from rules 5 't'+tool(+tile): use a tool (dynamite stays 'k'+tile), 'o'+place: sell a tool.
import { LEVELS, W, H, TILES, LAMPS, MAX_LAMPS, MAX_CHARMS, OFFERS, REROLL, ENTRANCE, ORES, CHARMS, GOODS, STARS, NEAR, hash, cleanSeed, fmt } from './rules1.js';

export const FIRST_REV = 3;
export const DIGS = Object.freeze([11, 11, 9, 9, 12, 12, 9, 9]);
export const TARGETS = Object.freeze([130, 190, 200, 250, 660, 850, 860, 1080]);
const GAS = Object.freeze([9, 11, 11, 12, 14, 15, 14, 15]);
const ORE_MIX = Object.freeze(['cccccccccccss', 'cccccccccssg', 'cccccccsssgg', 'ccccccssssgg', 'cccccssssggggm', 'ccccsssssggggm', 'cccssssgggggmm', 'ccsssssgggggmm']);
export const oreCount = (level) => ORE_MIX[level - 1].length;
export const gasCount = (level) => GAS[level - 1];
/** The ore a level holds, one letter each. */
export const oreMix = (level) => ORE_MIX[level - 1];
/** What an ore dug after the target adds to the haul, in coins. */
export const HAUL = Object.freeze({ c: 1, s: 1, g: 2, m: 4 });
export const BASE_PAY = 4;

// ---------- layers and shapes ----------
export const LAYERS = Object.freeze([
	{ n: 1, id: 'topsoil', name: 'Topsoil', text: 'Every open tile shows its gas and its ore' },
	{ n: 2, id: 'limestone', name: 'Limestone', text: 'Pillars cannot be dug. A tile beside one shows a single number: gas and ore together' },
	{ n: 3, id: 'basalt', name: 'Basalt', text: 'Hard rock takes two digs. The first cracks it and shows whether gas is inside' },
	{ n: 4, id: 'crystal', name: 'Crystal Deep', text: 'It is dark: a tile shows a single number, gas and ore together. Free pockets light the tiles beside them' },
].map(Object.freeze));
export const layerOf = (level) => Math.ceil(level / 2);
// 7 rows of 9: '.' plain, '#' a pillar, 'h' hard rock (ore 3 times as likely), 'o' ore 3 times as likely, 'x' gas 3 times
// as likely. {side} in a text is the side it is on, which a mirrored wall turns round.
export const LAYOUTS = Object.freeze({
	loam: { name: 'Loam', layer: 1, text: 'Ore and gas can be anywhere', map: ['.........', '.........', '.........', '.........', '.........', '.........', '.........'] },
	richfloor: { name: 'Rich Floor', layer: 1, text: 'Ore is 3 times as likely in the bottom two rows', map: ['.........', '.........', '.........', '.........', '.........', 'ooooooooo', 'ooooooooo'] },
	badair: { name: 'Bad Air', layer: 1, text: 'Gas is 3 times as likely in the lower {side} corner', map: ['.........', '.........', '......xxx', '......xxx', '......xxx', '......xxx', '......xxx'] },
	colonnade: { name: 'Colonnade', layer: 2, text: '7 pillars stand in rows', map: ['.........', '.........', '.#..#..#.', '.........', '.#..#..#.', '.........', '....#....'] },
	chambers: { name: 'Chambers', layer: 2, text: '8 pillars wall off four rooms', map: ['.........', '.........', '...#.....', '...#.....', '.##..##..', '.....#...', '.....#...'] },
	stairs: { name: 'Stairs', layer: 2, text: '7 pillars step down to the {side}', map: ['.........', '.........', '#........', '.##......', '...##....', '.....##..', '.........'] },
	ring: { name: 'Ring', layer: 3, text: '8 hard tiles in a ring. Ore is 3 times as likely in them', map: ['.........', '.........', '...hhh...', '...h.h...', '...hhh...', '.........', '.........'] },
	seam: { name: 'Seam', layer: 3, text: '8 hard tiles lie across the wall. Ore is 3 times as likely in them', map: ['.........', '.........', '.........', '.........', 'hhhh.hhhh', '.........', '.........'] },
	boulders: { name: 'Boulders', layer: 3, text: '8 hard tiles are scattered about. Ore is 3 times as likely in them', map: ['.........', 'h.......h', '.........', '..h...h..', '.........', 'h...h...h', '....h....'] },
	geode: { name: 'Geode', layer: 4, text: 'Ore is 3 times as likely in the middle', map: ['.........', '.........', '.........', '...ooo...', '..ooooo..', '...ooo...', '.........'] },
	hollow: { name: 'Hollow', layer: 4, text: 'Ore and gas can be anywhere', map: ['.........', '.........', '.........', '.........', '.........', '.........', '.........'] },
	fissure: { name: 'Fissure', layer: 4, text: 'Gas is 3 times as likely along a crack that runs down to the {side}', map: ['.........', '.........', 'xx.......', '.xxx.....', '...xxx...', '.....xxx.', '.......xx'] },
});
const mapOf = (id, flip) => LAYOUTS[id].map.map((r) => (flip ? [...r].reverse().join('') : r)).join('');
/** The letters of a wall's shape, tile by tile (what LAYOUTS' maps say). */
export const shapeMap = (V) => mapOf(V.layout, V.flip);
export const shapeText = (V) => LAYOUTS[V.layout].text.replace('{side}', V.flip ? 'left' : 'right');

// ---------- boss walls ----------
export const BOSS_REV = 4;
export const BOSS_PAY = 5, BOSS_CHARM = 6;   // the shop after a boss has a charm of this price or more
export const FLOOD_EVERY = 4, CREEP_EVERY = 4, SLEEP = 5, BLAST_NOISE = 3, SEEN = 6, FOOLS = 4;
// from: the first level it can be on (the ones from 8 are the last level's). mul: what the boss level's target
// (BOSS_TARGETS) is multiplied by.
export const BOSS_TARGETS = Object.freeze({ 2: 200, 4: 250, 6: 1050, 8: 1080 });
export const BOSSES = Object.freeze({
	seam: { name: 'The Narrow Seam', from: 2, mul: 1.1, text: 'You can only dig tiles that touch an open one' },
	store: { name: 'The Company Store', from: 2, mul: 1, text: 'Every dig costs 1 coin. With no coins, a dig costs 2 digs' },
	fools: { name: 'Fool’s Gold', from: 2, mul: 1.05, text: FOOLS + ' tiles count as ore in the numbers. They are worth nothing, and end your run of ore' },
	flood: { name: 'The Flood', from: 2, mul: 1.1, text: 'Every ' + FLOOD_EVERY + ' digs the lowest dry row goes under water. What is still hidden there is lost' },
	cavein: { name: 'The Cave-In', from: 4, mul: 1.1, text: 'An empty dig, or gas, buries one closed tile beside it. What it held is lost' },
	blackout: { name: 'The Blackout', from: 4, mul: 1, text: 'Only the ' + SEEN + ' newest tiles with numbers can be read' },
	fault: { name: 'The Fault Line', from: 4, mul: 1, text: 'Each half of the wall has its own target, and you must reach both. The middle column counts for both' },
	creep: { name: 'The Creeping Gas', from: 6, mul: 1.1, text: 'Every ' + CREEP_EVERY + ' digs one hidden gas moves to a tile beside it, and the numbers change' },
	sleeper: { name: 'The Sleeper', from: 8, mul: 1, text: 'A dig makes 1 noise, dynamite or a drill ' + BLAST_NOISE + '. At ' + SLEEP + ' it wakes and swallows the row with the most closed tiles' },
	longdark: { name: 'The Long Dark', from: 8, mul: 1.45, text: 'A tile shows how much gas is beside it, but of ore only whether there is some' },
	heart: { name: 'The Heart of the Mountain', from: 8, mul: 1.1, text: 'You must find the Heart as well as reach the target. Every open tile shows how many steps away it is' },
});
/** The boss of a level, '' where there is none: the same for the same seed. No boss comes twice in a run. */
export function bossFor(seed, level) {
	if (level % 2 || level < 2 || level > LEVELS) return '';
	const met = []; for (let l = 2; l < level; l += 2) met.push(bossFor(seed, l));
	const pool = Object.keys(BOSSES).filter((k) => (level === LEVELS ? BOSSES[k].from === LEVELS : BOSSES[k].from <= level) && !met.includes(k));
	return pool[Math.floor(next(hash('boss:' + seed + ':' + level))[1] * pool.length)];
}

// ---------- the tool belt ----------
export const BELT_REV = 5;
export const BELT = 4, BELT_OFFERS = 4, DRILL = 4, COFFEE = 3;
// aim: does it need a tile? (Their order is the record's: new ones go at the end.)
export const TOOLS = Object.freeze({
	dynamite: { id: 'dynamite', name: 'Dynamite', price: 4, aim: true, text: GOODS.dynamite.text },
	flare: { id: 'flare', name: 'Flare', price: 3, aim: true, text: 'Shows what one closed tile holds, without digging it' },
	drill: { id: 'drill', name: 'Drill', price: 5, aim: true, text: 'Digs a tile and the ' + (DRILL - 1) + ' below it, one by one, hard rock too. Ore scores with your run of ore. It stops at gas and shows it' },
	sandbag: { id: 'sandbag', name: 'Sandbags', price: 3, aim: true, text: 'Cover a tile and every tile touching it. Gas you dig there puts out no lamp and breaks nothing' },
	timber: { id: 'timber', name: 'Timber', price: 3, aim: false, text: 'Your next empty dig does not break your run of ore' },
	sifter: { id: 'sifter', name: 'Sifter', price: 2, aim: true, text: 'Counts the ore still hidden in the row and in the column of a tile' },
	coffee: { id: 'coffee', name: 'Coffee', price: 3, aim: false, text: '+' + COFFEE + ' digs on this wall' },
});
const TOOL_IDS = Object.keys(TOOLS);
/** Assay Papers: each raises one kind of ore for the run. */
export const PAPERS = Object.freeze(Object.fromEntries([['c', 10], ['s', 15], ['g', 25], ['m', 40]].map(([ore, chips]) => ['assay_' + ore, { id: 'assay_' + ore, ore, chips, name: ORES[ore].name + ' Papers', price: 4, text: ORES[ore].name + ' is worth +' + chips + ' Chips, for the run' }])));
const CHARMS5 = Object.freeze({ ...CHARMS, blaster: { ...CHARMS.blaster, text: '+1 dynamite at the start of every level, if the belt has room' } });
/** The charms and the goods as the rules of this number have them. */
export const charmsOf = (rev) => (rev >= BELT_REV ? CHARMS5 : CHARMS);
const GOODS5 = Object.freeze({ ...TOOLS, oil: GOODS.oil, bigpack: GOODS.bigpack, ...PAPERS });
export const goodsOf = (rev) => (rev >= BELT_REV ? GOODS5 : GOODS);
/** The tiles a drill goes through from this one down (a pillar stops it). isPillar(tile) */
export function drillLine(at, isPillar) { const out = []; for (let i = at; i < TILES && out.length < DRILL && !isPillar(i); i += W) out.push(i); return out; }
/** Hidden ore in each row and column a sifter was used on, as the numbers count it; null where none was. */
function sifted(S) {
	const n = (list) => list.filter((i) => S.open[i] === '0' && (isOre(S.wall[i]) || S.wall[i] === 'f')).length, line = (k, f) => Array.from({ length: k }, (_, j) => f(j));
	return { rows: line(H, (y) => (S.rows[y] === '1' ? n(line(W, (x) => y * W + x)) : null)), cols: line(W, (x) => (S.cols[x] === '1' ? n(line(H, (y) => y * W + x)) : null)) };
}

// ---------- numbers ----------
const A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
function next(state) { const a = (state + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return [a, ((t ^ (t >>> 14)) >>> 0) / 4294967296]; }
function roll(S) { const [a, v] = next(S.rs); S.rs = a; return v; }
const isOre = (c) => c === 'c' || c === 's' || c === 'g' || c === 'm';
const put = (s, i, c) => s.slice(0, i) + c + s.slice(i + 1);
const MID = (W - 1) / 2;   // the middle column
const steps = (a, b) => Math.max(Math.abs((a % W) - (b % W)), Math.abs(((a / W) | 0) - ((b / W) | 0)));

// ---------- the wall ----------
/** A level's wall, the same for the same seed and level: {wall: TILES letters ('.' rock, '#' pillar, '*' gas, c s g m
 *  ore), hard: '1' where the rock is hard, layout, flip}. A boss may add to it: 'f' fool's gold, 'H' the Heart. */
export function makeWall(seed, level, boss = '') {
	let st = hash('mine:' + seed + ':' + level);
	const rnd = () => { const [a, v] = next(st); st = a; return v; };
	const ids = Object.keys(LAYOUTS).filter((k) => LAYOUTS[k].layer === layerOf(level)), layout = ids[Math.floor(rnd() * ids.length)], flip = rnd() < 0.5;
	const map = mapOf(layout, flip), wall = [...map].map((c) => (c === '#' ? '#' : '.'));
	const free = []; for (let i = 0; i < TILES; i++) if (i !== ENTRANCE && !NEAR[ENTRANCE].includes(i) && wall[i] === '.') free.push(i);
	const hide = (k, likes, ok = () => true) => {
		const at = free.filter((i) => wall[i] === '.' && ok(i)), w = at.map((i) => (likes.includes(map[i]) ? 3 : 1));
		let r = Math.floor(rnd() * w.reduce((a, b) => a + b, 0)), j = 0;
		while (r >= w[j]) r -= w[j++];
		wall[at[j]] = k;
	};
	const mix = oreMix(level);
	for (let k = mix.length - 1; k >= 0; k--) hide(mix[k], 'oh', boss === 'fault' ? (i) => (k % 2 ? i % W >= MID : i % W <= MID) : undefined);
	for (let n = 0; n < gasCount(level); n++) hide('*', 'x');
	if (boss === 'fools') for (let n = 0; n < FOOLS; n++) hide('f', '');
	if (boss === 'heart') hide('H', '', (i) => steps(i, ENTRANCE) >= 4);
	return { wall: wall.join(''), hard: [...map].map((c) => (c === 'h' ? '1' : '0')).join(''), layout, flip };
}
/** How many gas and ore the closed tiles beside this one hide (fool's gold looks like ore). */
const clues = (S, i) => { let gas = 0, ore = 0; for (const j of NEAR[i]) { if (S.open[j] !== '0') continue; const c = S.wall[j]; if (c === '*') gas++; else if (isOre(c) || c === 'f') ore++; } return { gas, ore }; };
/** Does an open tile show one number (gas and ore added together)? */
export const isDim = (S, i) => (layerOf(S.level) === 4 && S.lit[i] !== '1') || NEAR[i].some((j) => S.wall[j] === '#');
/** What an open tile shows: {gas, ore}, or {sum} where it is dim; {gas, some} in the Long Dark, {} in the Blackout; and
 *  far: the steps to the Heart, until it is found. */
export const shows = (S, i) => {
	const c = clues(S, i);
	if (S.boss === 'blackout' && c.gas + c.ore + NEAR[i].filter((j) => S.open[j] === '0').length && !S.seen.slice(-SEEN).includes(i)) return {};
	if (S.boss === 'longdark') return { gas: c.gas, some: c.ore > 0 };
	const n = isDim(S, i) ? { sum: c.gas + c.ore } : c;
	return S.boss === 'heart' && !S.heart ? { ...n, far: steps(i, S.wall.indexOf('H')) } : n;
};

// ---------- a run ----------
const has = (S, id) => S.charms.includes(id);
export const digsFor = (S) => DIGS[S.level - 1] + S.pack + (has(S, 'pack') ? 3 : 0);
export const targetOf = (level, boss) => (boss ? Math.round(BOSS_TARGETS[level] * BOSSES[boss].mul / 20) * 20 : TARGETS[level - 1]);
export const target = (S) => targetOf(S.level, S.boss);
export const rerollCost = (S) => REROLL + S.rerolls;
export const starsFor = (S) => { const cleared = S.phase === 'won' ? LEVELS : S.level - 1; return cleared * STARS.PER_LEVEL + (S.phase === 'won' ? STARS.WIN : 0); };
/** What an ore is worth before Mult, in a run (or the view of one). */
export const oreChips = (S, c) => { let n = ORES[c].chips; if (c === 'c' && has(S, 'copper')) n = 40; if (S.assay) n += S.assay[c]; if ((c === 'g' || c === 'm') && has(S, 'cutter')) n *= 2; if (has(S, 'geologist')) n += 15; return n; };
/** Open a tile that holds nothing dangerous, and every tile around a tile with nothing beside it (a free pocket). */
function openFrom(S, start, opened) {
	const stack = [start];
	while (stack.length) {
		const i = stack.pop();
		if (S.open[i] !== '0') continue;
		S.open = put(S.open, i, '1'); opened.push(i);
		const c = clues(S, i);
		if (S.wall[i] !== '.' || c.gas || c.ore) S.seen.push(i);
		if (S.wall[i] !== '.' || c.gas || c.ore) continue;
		S.lit = put(S.lit, i, '1');
		for (const j of NEAR[i]) { S.lit = put(S.lit, j, '1'); if (S.open[j] === '0' && S.wall[j] !== 'H') stack.push(j); }   // (the Heart has to be dug)
	}
}
function startLevel(S) {
	S.boss = S.rev >= BOSS_REV ? bossFor(S.seed, S.level) : '';
	const m = makeWall(S.seed, S.level, S.boss);
	S.wall = m.wall; S.hard = m.hard; S.layout = m.layout; S.flip = m.flip;   // hard: '1' uncracked, '2' cracked
	S.open = [...m.wall].map((c) => (c === '#' ? '1' : '0')).join(''); S.lit = '0'.repeat(TILES);
	S.score = 0; S.digs = digsFor(S); S.streak = 0; S.ores = 0; S.gasHits = 0; S.dug = 0; S.haul = 0; S.reached = false;
	if (S.belt) { S.peek = S.bags = '0'.repeat(TILES); S.rows = '0'.repeat(H); S.cols = '0'.repeat(W); if (has(S, 'blaster') && S.belt.length < BELT) S.belt.push('dynamite'); }
	else if (has(S, 'blaster')) S.dynamite++;
	S.bs = hash('bossroll:' + S.seed + ':' + S.level); S.water = 0; S.noise = 0; S.heart = false; S.halves = [0, 0]; S.seen = [];
	openFrom(S, ENTRANCE, []);
	for (const j of NEAR[ENTRANCE]) S.lit = put(S.lit, j, '1');
}
/** The shop from rules 5 on: nothing twice, and a tool where the thing rolled is there already. */
function beltOffers(S) {
	const out = [], taken = new Set(S.charms), beaten = !!S.boss && !S.rerolls;
	for (let i = 0; i < BELT_OFFERS; i++) {
		const free = Object.values(CHARMS5).filter((c) => !taken.has(c.id)), sure = beaten && !i, v = roll(S), r = sure ? 0 : v;
		const list = (l) => l.filter((x) => !taken.has(x.id)), one = (l) => l[Math.floor(roll(S) * l.length)];
		if (r < 0.42 && free.length) { const c = one(sure ? free.filter((x) => x.price >= BOSS_CHARM) : free); taken.add(c.id); out.push({ t: 'charm', id: c.id, price: c.price }); continue; }
		let pool = r < 0.72 ? [] : r < 0.84 ? Object.values(PAPERS) : r < 0.93 ? [GOODS.oil] : [GOODS.bigpack];
		pool = list(pool); if (!pool.length) pool = list(Object.values(TOOLS));
		const g = one(pool); taken.add(g.id); out.push({ t: 'good', id: g.id, price: g.price });
	}
	return out;
}
function makeOffers(S) {
	if (S.belt) return beltOffers(S);
	const out = [], taken = new Set(S.charms), beaten = !!S.boss && !S.rerolls;   // (the first shop after a boss has a charm)
	for (let i = 0; i < OFFERS; i++) {
		const free = Object.values(CHARMS).filter((c) => !taken.has(c.id)), v = roll(S), sure = beaten && !i, r = sure ? 0 : v;
		if (r < 0.45 && free.length) { const from = sure ? free.filter((c) => c.price >= BOSS_CHARM) : free, c = from[Math.floor(roll(S) * from.length)]; taken.add(c.id); out.push({ t: 'charm', id: c.id, price: c.price }); }
		else if (r < 0.72) out.push({ t: 'good', id: 'dynamite', price: GOODS.dynamite.price });
		else if (r < 0.88) out.push({ t: 'good', id: 'oil', price: GOODS.oil.price });
		else out.push({ t: 'good', id: 'bigpack', price: GOODS.bigpack.price });
	}
	return out;
}
export function create(seed, rev = FIRST_REV) {
	const s = cleanSeed(seed);
	if (!s) return null;
	const S = { v: 1, rev, seed: s, level: 1, phase: 'play', wall: '', open: '', hard: '', lit: '', layout: '', flip: false, charms: [], lamps: LAMPS, dynamite: 1, pack: 0,
		coins: 4, score: 0, total: 0, best: 0, digs: 0, streak: 0, ores: 0, gasHits: 0, dug: 0, haul: 0, reached: false, n: 0, offers: [], rerolls: 0, rs: hash('deepvein:' + s), acts: '', last: null };
	if (rev >= BELT_REV) { delete S.dynamite; Object.assign(S, { belt: ['dynamite'], timber: 0, assay: { c: 0, s: 0, g: 0, m: 0 } }); }   // (peek, bags: tiles; rows, cols: sifted. startLevel sets them)
	startLevel(S);
	return S;
}
/** What going up now pays, part by part. */
export function payFor(S) {
	const p = { base: BASE_PAY, digs: Math.floor(S.digs / 2), haul: S.haul, piggy: has(S, 'piggy') ? Math.min(5, Math.floor(S.coins / 5)) : 0 };
	if (S.boss) p.boss = BOSS_PAY;
	return { ...p, all: p.base + p.digs + p.haul + p.piggy + (p.boss || 0) };
}
function goUp(S) {
	const pay = payFor(S).all;
	S.coins += pay; S.last.pay = pay;
	if (S.level >= LEVELS) S.phase = 'won'; else { S.phase = 'shop'; S.rerolls = 0; S.offers = makeOffers(S); }
}
const lose = (S, why) => { S.phase = 'lost'; S.last.why = why; };
/** Each half's own target, on the Fault Line. */
export const halfTarget = (S) => target(S) / 2;
const halfOf = (i) => (i % W < MID ? [0] : i % W > MID ? [1] : [0, 1]);
/** A tile a boss takes. */
const take = (S, i) => { S.wall = put(S.wall, i, '~'); S.open = put(S.open, i, '1'); };
/** What the boss does after a dig or a blast. Returns {t, tiles} when it did something. */
function bossTurn(S, a, found) {
	const any = (list) => { const [st, v] = next(S.bs); S.bs = st; return list[Math.floor(v * list.length)]; };
	const row = (y) => Array.from({ length: W }, (_, x) => y * W + x).filter((i) => S.open[i] === '0');
	if (S.boss === 'flood' && a.t === 'dig' && S.dug % FLOOD_EVERY === 0 && S.water < H) {
		const tiles = row(H - 1 - S.water++);
		tiles.forEach((i) => take(S, i));
		return { t: 'flood', tiles };
	}
	if (S.boss === 'cavein' && a.t === 'dig' && found) {
		const beside = NEAR[a.at].filter((i) => S.open[i] === '0');
		if (!beside.length) return null;
		const i = any(beside); take(S, i);
		return { t: 'cavein', tiles: [i] };
	}
	if (S.boss === 'creep' && a.t === 'dig' && S.dug % CREEP_EVERY === 0) {
		const known = (i) => S.hard[i] === '2' || (!!S.peek && S.peek[i] === '1');   // (what a tile was seen to hold stays true)
		const room = (i) => NEAR[i].filter((j) => S.open[j] === '0' && S.wall[j] === '.' && !known(j));
		const gas = [...S.wall].map((c, i) => i).filter((i) => S.wall[i] === '*' && S.open[i] === '0' && !known(i) && room(i).length);
		if (!gas.length) return null;
		const from = any(gas), to = any(room(from));
		S.wall = put(put(S.wall, from, '.'), to, '*');
		return { t: 'creep', tiles: [] };   // (where from and to is not told)
	}
	if (S.boss === 'sleeper') {
		S.noise += a.t === 'dig' ? 1 : BLAST_NOISE;
		if (S.noise < SLEEP) return null;
		S.noise = 0;
		let tiles = [];
		for (let y = H - 1; y >= 0; y--) { const r = row(y); if (r.length > tiles.length) tiles = r; }
		tiles.forEach((i) => take(S, i));
		return { t: 'sleeper', tiles };
	}
	return null;
}
/** May this tile be dug (the Narrow Seam)? */
const inReach = (S, at) => S.boss !== 'seam' || NEAR[at].some((j) => S.open[j] === '1' && S.wall[j] !== '#');
const knownGas = (S, i) => S.wall[i] === '*' && (S.hard[i] === '2' || (!!S.peek && S.peek[i] === '1'));
/** Out of digs: has the belt something that still opens a tile? */
const toolLeft = (S) => !!S.belt && S.belt.some((id) => id === 'dynamite' || id === 'coffee' || (id === 'drill' && [...S.open].some((o, i) => o === '0' && !knownGas(S, i) && inReach(S, i))));
/** An ore dug, by hand or by a drill: {chips, mult, gained}. */
function oreDug(S, c, last) {
	S.streak++; S.ores++;
	const chips = oreChips(S, c);
	let mult = 1 + (S.streak - 1) * (has(S, 'prospector') ? 2 : 1);
	if (S.ores === 1 && has(S, 'lucky')) mult *= 3;
	if (last && has(S, 'lastdig')) mult *= 3;
	return { chips, mult, gained: chips * mult };
}
/** An empty tile dug: the run of ore ends (fool's gold ends any; finding the Heart is no empty dig). Did timber hold it? */
function emptyDug(S, c) {
	if (c === 'H' || (c !== 'f' && has(S, 'steady'))) return false;
	if (c !== 'f' && S.timber > 0 && S.streak) { S.timber--; return true; }
	S.streak = 0;
	return false;
}
/** Uses a tool from the belt (dynamite: act's blast). Returns why not, '' when it was used. */
function useTool(S, id, at) {
	const tool = TOOLS[id], slot = S.belt ? S.belt.indexOf(id) : -1, shut = (i) => S.open[i] === '0', all = [at, ...(NEAR[at] || [])];
	if (S.phase !== 'play') return 'not now';
	if (!tool || slot < 0) return 'not on the belt';
	if (tool.aim && (!Number.isInteger(at) || at < 0 || at >= TILES)) return 'no such tile';
	const L = { n: S.n + 1, level: S.level, t: 'tool', tool: id, at: tool.aim ? at : -1, opened: [], found: '', chips: 0, mult: 1, gained: 0, hit: false, saved: false, cracked: false, haul: 0, pay: 0, why: '' };
	if (id === 'flare') {
		if (!shut(at)) return 'that tile is already open';
		if (S.peek[at] === '1' || knownGas(S, at)) return 'you know what is in there';
		S.peek = put(S.peek, at, '1'); L.found = S.wall[at];
	} else if (id === 'sandbag') {
		const over = all.filter((i) => shut(i) && S.bags[i] !== '1');
		if (!over.length) return 'nothing there to cover';
		for (const i of over) S.bags = put(S.bags, i, '1');
	} else if (id === 'timber') {
		if (has(S, 'steady')) return 'Steady Hands does that already';
		S.timber++;
	} else if (id === 'sifter') {
		const x = at % W, y = (at / W) | 0;
		if (S.rows[y] === '1' && S.cols[x] === '1') return 'both are counted already';
		S.rows = put(S.rows, y, '1'); S.cols = put(S.cols, x, '1');
	} else if (id === 'coffee') S.digs += COFFEE;
	else {   // the drill
		if (S.wall[at] === '#') return 'a pillar cannot be drilled';
		if (!shut(at)) return 'start on a closed tile';
		if (!inReach(S, at)) return 'only tiles that touch an open one';
		if (knownGas(S, at)) return 'there is gas in there';
		const digOn = S.reached;
		L.got = []; L.through = [];
		for (const i of drillLine(at, (j) => S.wall[j] === '#')) {
			if (!shut(i)) continue;
			const c = S.wall[i];
			if (c === '*') { S.peek = put(S.peek, i, '1'); L.stop = i; break; }
			L.through.push(i);
			if (isOre(c)) {
				const o = oreDug(S, c, false);
				L.gained += o.gained; L.got.push([i, o.gained]); if (digOn) L.haul += HAUL[c];
				if (S.boss === 'fault') for (const k of halfOf(i)) S.halves[k] += o.gained;
			} else if (emptyDug(S, c)) L.timber = true;
			openFrom(S, i, L.opened);
		}
		if (L.opened.some((i) => S.wall[i] === 'H')) S.heart = true;
	}
	S.belt.splice(S.belt.indexOf(id), 1); S.n++; S.last = L;
	if (id === 'drill') {
		const did = S.boss ? bossTurn(S, { t: 'tool', at }, false) : null;
		if (did) L.boss = did;
		S.haul += L.haul; S.score += L.gained; S.total += L.gained; S.best = Math.max(S.best, L.gained);
	}
	S.acts += 't' + A64[TOOL_IDS.indexOf(id)] + (tool.aim ? A64[at] : '');
	settle(S);
	return '';
}
function settle(S) {
	const need = halfTarget(S), left = (ok) => [...S.wall].some((c, i) => isOre(c) && S.open[i] === '0' && ok(i));
	if (S.boss === 'fault' ? S.halves.every((n) => n >= need) : S.score >= target(S) && (S.boss !== 'heart' || S.heart)) S.reached = true;
	// is there still something to dig for?
	const oreLeft = S.boss === 'fault' && !S.reached ? S.halves.every((n, k) => n >= need || left((i) => halfOf(i).includes(k)))
		: S.boss === 'heart' && !S.heart && S.score >= target(S) ? true : left(() => true);
	if (S.lamps <= 0) lose(S, 'lamps');   // (even past the target: digging on is a risk)
	else if (S.reached && (S.level >= LEVELS || S.digs <= 0 || !oreLeft)) goUp(S);
	else if (oreLeft && (S.digs > 0 || toolLeft(S))) return;
	else lose(S, S.digs <= 0 ? 'digs' : 'wall');
}
export function act(S, a) {
	const no = (error) => ({ ok: false, error });
	if (!S || !a) return no('no run');
	if (a.t === 'up') {
		if (S.phase !== 'play') return no('not now');
		if (!S.reached) return no('the target is not reached yet');
		S.n++; S.acts += 'u';
		S.last = { n: S.n, level: S.level, t: 'up', at: -1, opened: [], found: '', chips: 0, mult: 1, gained: 0, hit: false, saved: false, cracked: false, haul: 0, pay: 0, why: '' };
		goUp(S);
		return { ok: true };
	}
	if (a.t === 'tool' && a.id !== 'dynamite') {
		const why = useTool(S, a.id, a.at == null ? -1 : +a.at);
		return why ? no(why) : { ok: true, opened: S.last.opened, gained: S.last.gained, hit: false };
	}
	if (a.t === 'dig' || a.t === 'blast' || a.t === 'tool') {
		if (S.phase !== 'play') return no('not now');
		const at = a.at | 0;
		if (at !== +a.at || at < 0 || at >= TILES) return no('no such tile');
		const opened = [], digOn = S.reached, score = (i, n) => { if (S.boss === 'fault') for (const k of halfOf(i)) S.halves[k] += n; };
		let gained = 0, hit = false, mult = 1, chips = 0, saved = false, cracked = false, haul = 0, held = false, timber = false;
		if (a.t === 'dig') {
			if (S.wall[at] === '#') return no('a pillar cannot be dug');
			if (S.open[at] !== '0') return no('that tile is already open');
			if (!inReach(S, at)) return no('only tiles that touch an open one');
			if (S.digs <= 0) return no('no digs left: use a tool');
			const c = S.wall[at], broke = S.boss === 'store' && S.coins <= 0, lastDig = S.digs <= (broke ? 2 : 1);
			S.digs = Math.max(0, S.digs - (broke ? 2 : 1)); S.dug++;
			if (S.boss === 'store' && !broke) S.coins--;
			if (S.hard[at] === '1') { S.hard = put(S.hard, at, '2'); cracked = true; }   // (the streak is left as it is)
			else if (c === '*' && S.bags && S.bags[at] === '1') { hit = held = true; S.open = put(S.open, at, '1'); opened.push(at); }
			else if (c === '*') {
				hit = true; S.streak = 0; S.gasHits++; S.haul = 0;
				if (S.gasHits === 1 && has(S, 'canary')) saved = true; else S.lamps--;
				S.open = put(S.open, at, '1'); opened.push(at);
			} else if (isOre(c)) {
				({ chips, mult, gained } = oreDug(S, c, lastDig)); score(at, gained);
				if (digOn) haul = HAUL[c];
				openFrom(S, at, opened);
			} else {
				timber = emptyDug(S, c);
				openFrom(S, at, opened);
			}
			S.acts += 'd' + A64[at];
		} else {
			if (S.belt ? !S.belt.includes('dynamite') : S.dynamite <= 0) return no('no dynamite');
			if ([at, ...NEAR[at]].every((j) => S.open[j] !== '0')) return no('nothing there to blast');
			if (S.belt) S.belt.splice(S.belt.indexOf('dynamite'), 1); else S.dynamite--;
			for (const j of [at, ...NEAR[at]]) {
				if (S.open[j] !== '0') continue;
				const c = S.wall[j];
				if (isOre(c)) { S.ores++; gained += oreChips(S, c); score(j, oreChips(S, c)); if (digOn) haul += HAUL[c]; }
				if (c === '.') openFrom(S, j, opened); else { if (c !== '*') S.seen.push(j); S.open = put(S.open, j, '1'); opened.push(j); }
			}
			chips = gained;
			S.acts += 'k' + A64[at];
		}
		if (opened.some((i) => S.wall[i] === 'H')) S.heart = true;
		const found = cracked ? '' : S.wall[at];
		const did = S.boss ? bossTurn(S, { t: a.t === 'dig' ? 'dig' : 'blast', at }, !cracked && (found === '.' || hit)) : null;
		S.haul += haul; S.score += gained; S.total += gained; S.best = Math.max(S.best, gained);
		S.n++;
		S.last = { n: S.n, level: S.level, t: a.t === 'dig' ? 'dig' : 'blast', at, opened, found, chips, mult, gained, hit, saved, cracked, haul, pay: 0, why: '' };
		if (did) S.last.boss = did;
		if (held) S.last.held = true;
		if (timber) S.last.timber = true;
		settle(S);
		return { ok: true, opened, gained, hit };
	}
	if (S.phase !== 'shop') return no('not now');
	if (a.t === 'buy') {
		const i = a.i | 0, o = S.offers[i];
		if (!o || i !== +a.i) return no('nothing there');
		if (S.coins < o.price) return no('not enough coins');
		if (o.t === 'charm') { if (S.charms.length >= MAX_CHARMS) return no('no room: sell a charm first'); S.charms.push(o.id); }
		else if (S.belt && TOOLS[o.id]) { if (S.belt.length >= BELT) return no('no room on the belt: sell a tool first'); S.belt.push(o.id); }
		else if (S.belt && PAPERS[o.id]) S.assay[PAPERS[o.id].ore] += PAPERS[o.id].chips;
		else if (o.id === 'dynamite') S.dynamite++;
		else if (o.id === 'oil') { if (S.lamps >= MAX_LAMPS) return no('every lamp is lit'); S.lamps++; }
		else S.pack++;
		S.coins -= o.price; S.offers[i] = null; S.acts += 'b' + A64[i];
		return { ok: true };
	}
	if (a.t === 'reroll') {
		const cost = rerollCost(S);
		if (S.coins < cost) return no('not enough coins');
		S.coins -= cost; S.rerolls++; S.offers = makeOffers(S); S.acts += 'x';
		return { ok: true };
	}
	if (a.t === 'sell') {
		const i = a.i | 0, id = S.charms[i];
		if (!id || i !== +a.i) return no('nothing there');
		S.charms.splice(i, 1); S.coins += Math.floor(CHARMS[id].price / 2); S.acts += 's' + A64[i];
		return { ok: true };
	}
	if (a.t === 'drop' && S.belt) {   // (sells a tool)
		const i = a.i | 0, id = S.belt[i];
		if (!id || i !== +a.i) return no('nothing there');
		S.belt.splice(i, 1); S.coins += Math.floor(TOOLS[id].price / 2); S.acts += 'o' + A64[i];
		return { ok: true };
	}
	if (a.t === 'next') {
		S.level++; S.phase = 'play'; S.offers = []; S.acts += 'n';
		startLevel(S);
		return { ok: true };
	}
	return no('unknown action');
}

/**
 * What the table shows (and what a spectator is sent), as rules 1's view with more in it. cells[i] is null while a tile
 * is covered, {k: '#'} for a pillar, {k, gas, ore} for an open tile, or {k, sum} where one number is shown. hard[i] tells
 * of closed tiles only: 'h' hard rock, 'g' cracked with gas inside, 'r' cracked and safe. pay is what going up pays.
 */
export function view(S) {
	if (!S) return null;
	const over = S.phase === 'won' || S.phase === 'lost', cells = [];
	let oresLeft = 0, gasLeft = 0;
	for (let i = 0; i < TILES; i++) {
		if (S.wall[i] === '#' || S.wall[i] === '~') cells.push({ k: S.wall[i] });
		else if (S.open[i] === '1') cells.push({ k: S.wall[i], ...shows(S, i) });
		else {
			if (S.wall[i] === '*') gasLeft++; else if (isOre(S.wall[i])) oresLeft++;
			cells.push(over ? { k: S.wall[i], gas: 0, ore: 0, hid: true } : null);
		}
	}
	const hard = [...S.hard].map((h, i) => (h === '0' || S.open[i] === '1' ? '.' : h === '1' ? 'h' : S.wall[i] === '*' ? 'g' : 'r')).join('');
	return { v: S.v, rev: S.rev, run: hash('run:' + S.seed).toString(36), ...bossView(S), level: S.level, levels: LEVELS, phase: S.phase, w: W, h: H, cells, hard, layer: layerOf(S.level), layout: S.layout, flip: S.flip, oresLeft, gasLeft,
		charms: S.charms.slice(), lamps: S.lamps, dynamite: S.belt ? S.belt.filter((id) => id === 'dynamite').length : S.dynamite, pack: S.pack, coins: S.coins, score: S.score, target: target(S), total: S.total, best: S.best,
		digs: S.digs, streak: S.streak, mult: 1 + S.streak * (has(S, 'prospector') ? 2 : 1), reached: S.reached, haul: S.haul, pay: S.phase === 'play' && S.reached ? payFor(S) : null, n: S.n,
		offers: S.offers.map((o) => (o ? { ...o } : null)), reroll: rerollCost(S), last: S.last ? { ...S.last, opened: S.last.opened.slice() } : null, stars: starsFor(S), ...beltView(S) };
}
/** The belt, and what tools have told of this wall. peek: of a closed tile, the letter of what it is known to hold ('.' an
 *  empty one, ' ' not known); bags: '1' where sandbags lie; rows, cols: hidden ore in each one sifted, or null. */
function beltView(S) {
	if (!S.belt) return {};
	const shut = (i) => S.open[i] === '0';
	return { belt: S.belt.slice(), timber: S.timber, assay: { ...S.assay }, ...sifted(S), peek: [...S.peek].map((p, i) => (p === '1' && shut(i) ? S.wall[i] : ' ')).join(''), bags: [...S.bags].map((b, i) => (b === '1' && shut(i) ? '1' : '0')).join('') };
}
/** The boss a run is at or comes to next, and how it stands. ahead: the level it is on. */
function bossView(S) {
	if (S.rev < BOSS_REV) return {};
	const l = S.phase === 'shop' ? S.level + 1 : S.level, ahead = l + (l % 2), v = { boss: S.phase === 'shop' ? '' : S.boss, ahead, comes: bossFor(S.seed, ahead) };
	if (!v.boss) return v;
	if (v.boss === 'flood') { v.water = S.water; v.turn = FLOOD_EVERY - (S.dug % FLOOD_EVERY); }
	if (v.boss === 'creep') v.turn = CREEP_EVERY - (S.dug % CREEP_EVERY);
	if (v.boss === 'sleeper') v.noise = S.noise;
	if (v.boss === 'heart') v.heart = S.heart;
	if (v.boss === 'fault') { v.halves = S.halves.slice(); v.half = halfTarget(S); }
	if (v.boss === 'fools') v.fools = [...S.wall].filter((c, i) => c === 'f' && S.open[i] === '0').length;
	return v;
}
export function label(S) {
	if (!S) return '';
	if (S.phase === 'won') return 'Cleared all ' + LEVELS + ' levels';
	return 'Level ' + S.level + '/' + LEVELS + (S.phase === 'shop' ? ' · shop' : ' · ' + fmt(S.score) + ' / ' + fmt(target(S)));
}
export function restore(o, rev = FIRST_REV) {
	if (!o || typeof o !== 'object' || o.v !== 1 || !cleanSeed(o.seed) || typeof o.acts !== 'string') return null;
	const S = replay(o.seed, o.acts, Infinity, rev);   // a save is trusted only as far as its recipe replays
	return S && S.phase === o.phase && S.level === o.level && S.score === o.score ? S : null;
}
export function replay(seed, acts, upTo = Infinity, rev = FIRST_REV) {
	const S = create(seed, rev);
	if (!S || typeof acts !== 'string' || !/^[A-Za-z0-9_-]*$/.test(acts)) return null;
	let k = 0, n = 0;
	const idx = () => A64.indexOf(acts[k++]);
	while (k < acts.length && n < upTo) {
		const c = acts[k++];
		let a = null;
		if (c === 'd') a = { t: 'dig', at: idx() };
		else if (c === 'k') a = { t: 'blast', at: idx() };
		else if (c === 'u') a = { t: 'up' };
		else if (c === 'b') a = { t: 'buy', i: idx() };
		else if (c === 'x') a = { t: 'reroll' };
		else if (c === 's') a = { t: 'sell', i: idx() };
		else if (c === 'o') a = { t: 'drop', i: idx() };
		else if (c === 't') { const id = TOOL_IDS[idx()]; if (!id || id === 'dynamite') return null; a = TOOLS[id].aim ? { t: 'tool', id, at: idx() } : { t: 'tool', id }; }
		else if (c === 'n') a = { t: 'next' };
		else return null;
		if (!act(S, a).ok) return null;
		n++;
	}
	S.steps = n;
	return S;
}
