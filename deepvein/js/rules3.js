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
// A change to any number or rule here needs the next rules number: gate it on S.rev, and leave what older numbers do.
//
// The record's letters are rules 1's ('d'+tile, 'k'+tile, 'b'+offer, 'x', 's'+charm, 'n') and 'u': go up.
import { LEVELS, W, H, TILES, LAMPS, MAX_LAMPS, MAX_CHARMS, OFFERS, REROLL, ENTRANCE, ORES, CHARMS, GOODS, STARS, NEAR, clues, hash, cleanSeed, fmt } from './rules1.js';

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

// ---------- numbers ----------
const A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
function next(state) { const a = (state + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return [a, ((t ^ (t >>> 14)) >>> 0) / 4294967296]; }
function roll(S) { const [a, v] = next(S.rs); S.rs = a; return v; }
const isOre = (c) => c === 'c' || c === 's' || c === 'g' || c === 'm';
const put = (s, i, c) => s.slice(0, i) + c + s.slice(i + 1);

// ---------- the wall ----------
/** A level's wall, the same for the same seed and level: {wall: TILES letters ('.' rock, '#' pillar, '*' gas, c s g m
 *  ore), hard: '1' where the rock is hard, layout, flip}. */
export function makeWall(seed, level) {
	let st = hash('mine:' + seed + ':' + level);
	const rnd = () => { const [a, v] = next(st); st = a; return v; };
	const ids = Object.keys(LAYOUTS).filter((k) => LAYOUTS[k].layer === layerOf(level)), layout = ids[Math.floor(rnd() * ids.length)], flip = rnd() < 0.5;
	const map = mapOf(layout, flip), wall = [...map].map((c) => (c === '#' ? '#' : '.'));
	const free = []; for (let i = 0; i < TILES; i++) if (i !== ENTRANCE && !NEAR[ENTRANCE].includes(i) && wall[i] === '.') free.push(i);
	const hide = (k, likes) => {
		const at = free.filter((i) => wall[i] === '.'), w = at.map((i) => (likes.includes(map[i]) ? 3 : 1));
		let r = Math.floor(rnd() * w.reduce((a, b) => a + b, 0)), j = 0;
		while (r >= w[j]) r -= w[j++];
		wall[at[j]] = k;
	};
	const mix = oreMix(level);
	for (let k = mix.length - 1; k >= 0; k--) hide(mix[k], 'oh');
	for (let n = 0; n < gasCount(level); n++) hide('*', 'x');
	return { wall: wall.join(''), hard: [...map].map((c) => (c === 'h' ? '1' : '0')).join(''), layout, flip };
}
/** Does an open tile show one number (gas and ore added together)? */
export const isDim = (S, i) => (layerOf(S.level) === 4 && S.lit[i] !== '1') || NEAR[i].some((j) => S.wall[j] === '#');
/** What an open tile shows: {gas, ore}, or {sum} where it is dim. */
export const shows = (S, i) => { const c = clues(S.wall, S.open, i); return isDim(S, i) ? { sum: c.gas + c.ore } : c; };

// ---------- a run ----------
const has = (S, id) => S.charms.includes(id);
export const digsFor = (S) => DIGS[S.level - 1] + S.pack + (has(S, 'pack') ? 3 : 0);
export const target = (S) => TARGETS[S.level - 1];
export const rerollCost = (S) => REROLL + S.rerolls;
export const starsFor = (S) => { const cleared = S.phase === 'won' ? LEVELS : S.level - 1; return cleared * STARS.PER_LEVEL + (S.phase === 'won' ? STARS.WIN : 0); };
const oreChips = (S, c) => { let n = ORES[c].chips; if (c === 'c' && has(S, 'copper')) n = 40; if ((c === 'g' || c === 'm') && has(S, 'cutter')) n *= 2; if (has(S, 'geologist')) n += 15; return n; };
/** Open a tile that holds nothing dangerous, and every tile around a tile with nothing beside it (a free pocket). */
function openFrom(S, start, opened) {
	const stack = [start];
	while (stack.length) {
		const i = stack.pop();
		if (S.open[i] !== '0') continue;
		S.open = put(S.open, i, '1'); opened.push(i);
		const c = clues(S.wall, S.open, i);
		if (S.wall[i] !== '.' || c.gas || c.ore) continue;
		S.lit = put(S.lit, i, '1');
		for (const j of NEAR[i]) { S.lit = put(S.lit, j, '1'); if (S.open[j] === '0') stack.push(j); }
	}
}
function startLevel(S) {
	const m = makeWall(S.seed, S.level);
	S.wall = m.wall; S.hard = m.hard; S.layout = m.layout; S.flip = m.flip;   // hard: '1' uncracked, '2' cracked
	S.open = [...m.wall].map((c) => (c === '#' ? '1' : '0')).join(''); S.lit = '0'.repeat(TILES);
	S.score = 0; S.digs = digsFor(S); S.streak = 0; S.ores = 0; S.gasHits = 0; S.dug = 0; S.haul = 0; S.reached = false;
	if (has(S, 'blaster')) S.dynamite++;
	openFrom(S, ENTRANCE, []);
	for (const j of NEAR[ENTRANCE]) S.lit = put(S.lit, j, '1');
}
function makeOffers(S) {
	const out = [], taken = new Set(S.charms);
	for (let i = 0; i < OFFERS; i++) {
		const free = Object.values(CHARMS).filter((c) => !taken.has(c.id)), r = roll(S);
		if (r < 0.45 && free.length) { const c = free[Math.floor(roll(S) * free.length)]; taken.add(c.id); out.push({ t: 'charm', id: c.id, price: c.price }); }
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
	startLevel(S);
	return S;
}
/** What going up now pays, part by part. */
export function payFor(S) {
	const p = { base: BASE_PAY, digs: Math.floor(S.digs / 2), haul: S.haul, piggy: has(S, 'piggy') ? Math.min(5, Math.floor(S.coins / 5)) : 0 };
	return { ...p, all: p.base + p.digs + p.haul + p.piggy };
}
function goUp(S) {
	const pay = payFor(S).all;
	S.coins += pay; S.last.pay = pay;
	if (S.level >= LEVELS) S.phase = 'won'; else { S.phase = 'shop'; S.rerolls = 0; S.offers = makeOffers(S); }
}
const lose = (S, why) => { S.phase = 'lost'; S.last.why = why; };
function settle(S) {
	if (S.score >= target(S)) S.reached = true;
	const oreLeft = [...S.wall].some((c, i) => isOre(c) && S.open[i] === '0');
	if (S.lamps <= 0) lose(S, 'lamps');   // (even past the target: digging on is a risk)
	else if (S.reached && (S.level >= LEVELS || S.digs <= 0 || !oreLeft)) goUp(S);
	else if (S.digs > 0 && oreLeft) return;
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
	if (a.t === 'dig' || a.t === 'blast') {
		if (S.phase !== 'play') return no('not now');
		const at = a.at | 0;
		if (at !== +a.at || at < 0 || at >= TILES) return no('no such tile');
		const opened = [], digOn = S.reached;
		let gained = 0, hit = false, mult = 1, chips = 0, saved = false, cracked = false, haul = 0;
		if (a.t === 'dig') {
			if (S.wall[at] === '#') return no('a pillar cannot be dug');
			if (S.open[at] !== '0') return no('that tile is already open');
			const c = S.wall[at], lastDig = S.digs === 1;
			S.digs--; S.dug++;
			if (S.hard[at] === '1') { S.hard = put(S.hard, at, '2'); cracked = true; }   // (the streak is left as it is)
			else if (c === '*') {
				hit = true; S.streak = 0; S.gasHits++; S.haul = 0;
				if (S.gasHits === 1 && has(S, 'canary')) saved = true; else S.lamps--;
				S.open = put(S.open, at, '1'); opened.push(at);
			} else if (isOre(c)) {
				S.streak++; S.ores++;
				chips = oreChips(S, c);
				mult = 1 + (S.streak - 1) * (has(S, 'prospector') ? 2 : 1);
				if (S.ores === 1 && has(S, 'lucky')) mult *= 3;
				if (lastDig && has(S, 'lastdig')) mult *= 3;
				gained = chips * mult;
				if (digOn) haul = HAUL[c];
				openFrom(S, at, opened);
			} else {
				if (!has(S, 'steady')) S.streak = 0;
				openFrom(S, at, opened);
			}
			S.acts += 'd' + A64[at];
		} else {
			if (S.dynamite <= 0) return no('no dynamite');
			if ([at, ...NEAR[at]].every((j) => S.open[j] !== '0')) return no('nothing there to blast');
			S.dynamite--;
			for (const j of [at, ...NEAR[at]]) {
				if (S.open[j] !== '0') continue;
				const c = S.wall[j];
				if (isOre(c)) { S.ores++; gained += oreChips(S, c); if (digOn) haul += HAUL[c]; }
				if (c === '.') openFrom(S, j, opened); else { S.open = put(S.open, j, '1'); opened.push(j); }
			}
			chips = gained;
			S.acts += 'k' + A64[at];
		}
		S.haul += haul; S.score += gained; S.total += gained; S.best = Math.max(S.best, gained);
		S.n++;
		S.last = { n: S.n, level: S.level, t: a.t, at, opened, found: cracked ? '' : S.wall[at], chips, mult, gained, hit, saved, cracked, haul, pay: 0, why: '' };
		settle(S);
		return { ok: true, opened, gained, hit };
	}
	if (S.phase !== 'shop') return no('not now');
	if (a.t === 'buy') {
		const i = a.i | 0, o = S.offers[i];
		if (!o || i !== +a.i) return no('nothing there');
		if (S.coins < o.price) return no('not enough coins');
		if (o.t === 'charm') { if (S.charms.length >= MAX_CHARMS) return no('no room: sell a charm first'); S.charms.push(o.id); }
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
		if (S.wall[i] === '#') cells.push({ k: '#' });
		else if (S.open[i] === '1') cells.push({ k: S.wall[i], ...shows(S, i) });
		else {
			if (S.wall[i] === '*') gasLeft++; else if (isOre(S.wall[i])) oresLeft++;
			cells.push(over ? { k: S.wall[i], gas: 0, ore: 0, hid: true } : null);
		}
	}
	const hard = [...S.hard].map((h, i) => (h === '0' || S.open[i] === '1' ? '.' : h === '1' ? 'h' : S.wall[i] === '*' ? 'g' : 'r')).join('');
	return { v: S.v, rev: S.rev, run: hash('run:' + S.seed).toString(36), level: S.level, levels: LEVELS, phase: S.phase, w: W, h: H, cells, hard, layer: layerOf(S.level), layout: S.layout, flip: S.flip, oresLeft, gasLeft,
		charms: S.charms.slice(), lamps: S.lamps, dynamite: S.dynamite, pack: S.pack, coins: S.coins, score: S.score, target: target(S), total: S.total, best: S.best,
		digs: S.digs, streak: S.streak, mult: 1 + S.streak * (has(S, 'prospector') ? 2 : 1), reached: S.reached, haul: S.haul, pay: S.phase === 'play' && S.reached ? payFor(S) : null, n: S.n,
		offers: S.offers.map((o) => (o ? { ...o } : null)), reroll: rerollCost(S), last: S.last ? { ...S.last, opened: S.last.opened.slice() } : null, stars: starsFor(S) };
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
		else if (c === 'n') a = { t: 'next' };
		else return null;
		if (!act(S, a).ok) return null;
		n++;
	}
	S.steps = n;
	return S;
}
