// rules1.js — DEEPVEIN'S FIRST RULES, FROZEN (Plans/DEEPVEIN_PLAN.md, section 9). Every run begun before 2026-12-26 and every run
// of rules 2 (the same rules, with their number in the record) plays, replays and is paid by this file. Do not change what
// it does: overworld/tests/deepvein_rules_test.mjs holds real records that must end the same. New rules go elsewhere;
// engine.js picks the file by a record's number.
//
// engine.js — Deepvein's rules (owner, 2026-12-09: a single-player digging run, watched live, replayed, in the Balatro
// look). Pure and deterministic from a seed: no DOM, no clock, no Math.random.
//
// A run is 8 levels, each a wall of rock 9 tiles wide and 7 deep. Some tiles hide ORE, some hide GAS. An open tile shows
// two numbers: how many of the tiles touching it still hide gas (red), and how many still hide ore (gold). You have a few digs a
// level: dig where the numbers say ore is, and not where they say gas is. Ore scores its Chips x Mult, and the Mult
// climbs with every ore you dig in a row. Gas puts out one of your 3 lamps (they last the whole run). Reach the level's
// target and you are paid coins for the shop: charms (up to 5 standing rules), dynamite, lamp oil and a bigger pack.
// Out of digs under the target, or out of lamps, and the run is over.
//
//   create(seed) -> S     act(S, action) -> {ok, error?, opened?}     view(S) / label(S)
//   serialize(S) / restore(o)     replay(seed, actions, upTo?) -> S
//
// An action: {t:'dig', at} {t:'blast', at} {t:'buy', i} {t:'reroll'} {t:'sell', i} {t:'next'}   (at: a tile, 0..62)
// A run's recipe is its seed and its actions packed as text (S.acts): 'd'+tile, 'k'+tile, 'b'+offer, 'x', 's'+charm, 'n'.
export const RULES_REV = 1;
export const LEVELS = 8, W = 9, H = 7, TILES = W * H, DIGS = 16, LAMPS = 3, MAX_LAMPS = 5, MAX_CHARMS = 5, OFFERS = 3, REROLL = 2;
export const ENTRANCE = 4;   // the tile already open when a level starts (top row, middle); nothing is hidden beside it
export const TARGETS = Object.freeze([150, 240, 360, 520, 720, 960, 1250, 1600]);
export const ORES = Object.freeze({
	c: { id: 'c', name: 'Copper', chips: 20, color: '#d98a4e' },
	s: { id: 's', name: 'Silver', chips: 40, color: '#cfd8e3' },
	g: { id: 'g', name: 'Gold', chips: 80, color: '#f3b958' },
	m: { id: 'm', name: 'Gem', chips: 160, color: '#7fe3d2' },
});
export const oreCount = () => 14;
export const gasCount = (level) => 7 + level;
// how many of each ore a level holds: richer the deeper you go
const ORE_MIX = [null, 'cccccccccccsss', 'ccccccccccsssg', 'ccccccccssssgg', 'ccccccsssssggg', 'cccccssssggggm', 'ccccsssssggggm', 'cccssssgggggmm', 'ccsssssgggggmm'];
export const CHARMS = Object.freeze({
	canary: { id: 'canary', name: 'Canary', price: 6, text: 'The first gas you hit in a level puts out no lamp' },
	geologist: { id: 'geologist', name: 'Geologist', price: 5, text: '+15 Chips for every ore' },
	pack: { id: 'pack', name: 'Mule', price: 6, text: '+3 digs every level' },
	prospector: { id: 'prospector', name: 'Prospector', price: 7, text: 'Every ore in a row raises Mult by 2, not 1' },
	copper: { id: 'copper', name: 'Copper Top', price: 5, text: 'Copper is worth 40 Chips, not 20' },
	lucky: { id: 'lucky', name: 'Lucky Strike', price: 6, text: 'The first ore of a level scores x3 Mult' },
	steady: { id: 'steady', name: 'Steady Hands', price: 7, text: 'An empty dig does not break your run of ore (gas still does)' },
	cutter: { id: 'cutter', name: 'Gem Cutter', price: 6, text: 'Gold and Gems are worth double Chips' },
	lastdig: { id: 'lastdig', name: 'Last Light', price: 6, text: 'Your last dig of a level scores x3 Mult' },
	blaster: { id: 'blaster', name: 'Blaster', price: 5, text: '+1 dynamite at the start of every level' },
	piggy: { id: 'piggy', name: 'Piggy Bank', price: 6, text: 'Clearing a level pays +1 coin for every 5 coins you hold (5 at most)' },
});
export const GOODS = Object.freeze({
	dynamite: { id: 'dynamite', name: 'Dynamite', price: 4, text: 'Opens a tile and every tile touching it. Gas there is burnt off safely; ore there is collected at x1' },
	oil: { id: 'oil', name: 'Lamp Oil', price: 3, text: 'Lights 1 more lamp (' + MAX_LAMPS + ' at most)' },
	bigpack: { id: 'bigpack', name: 'Bigger Pack', price: 5, text: '+1 dig every level, for the run' },
});
export const STARS = Object.freeze({ PER_LEVEL: 5, WIN: 20 });
export const starsFor = (S) => { const cleared = S.phase === 'won' ? LEVELS : S.level - 1; return cleared * STARS.PER_LEVEL + (S.phase === 'won' ? STARS.WIN : 0); };

// ---------- numbers ----------
export function hash(str) { let h = 2166136261 >>> 0; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } h ^= h >>> 15; h = Math.imul(h, 2246822507) >>> 0; h ^= h >>> 13; return h >>> 0; }
function next(state) { const a = (state + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return [a, ((t ^ (t >>> 14)) >>> 0) / 4294967296]; }
function roll(S) { const [a, v] = next(S.rs); S.rs = a; return v; }
export const cleanSeed = (s) => { const t = String(s == null ? '' : s).trim(); return /^[A-Za-z0-9_-]{1,24}$/.test(t) ? t : null; };
const A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
export const fmt = (n) => String(Math.floor(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

// ---------- the wall ----------
export const NEAR = Object.freeze(Array.from({ length: TILES }, (_, i) => {
	const x = i % W, y = (i / W) | 0, out = [];
	for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const nx = x + dx, ny = y + dy; if (nx >= 0 && nx < W && ny >= 0 && ny < H) out.push(ny * W + nx); }
	return Object.freeze(out);
}));
/** A level's wall: a string of TILES letters ('.' rock, '*' gas, c s g m ore), the same for the same seed and level. */
export function makeWall(seed, level) {
	let st = hash('wall:' + seed + ':' + level);
	const rnd = () => { const [a, v] = next(st); st = a; return v; };
	const free = []; for (let i = 0; i < TILES; i++) if (i !== ENTRANCE && !NEAR[ENTRANCE].includes(i)) free.push(i);
	for (let i = free.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [free[i], free[j]] = [free[j], free[i]]; }
	const wall = Array(TILES).fill('.'), mix = ORE_MIX[level];
	let k = 0;
	for (let n = 0; n < gasCount(level); n++) wall[free[k++]] = '*';
	for (let n = 0; n < mix.length; n++) wall[free[k++]] = mix[n];
	return wall.join('');
}
const isOre = (c) => c === 'c' || c === 's' || c === 'g' || c === 'm';
/** A tile's two numbers: how many of the tiles touching it STILL hide gas, and ore (they count down as tiles are opened). */
export const clues = (wall, open, i) => { let gas = 0, ore = 0; for (const j of NEAR[i]) { if (open[j] !== '0') continue; if (wall[j] === '*') gas++; else if (isOre(wall[j])) ore++; } return { gas, ore }; };

// ---------- a run ----------
const has = (S, id) => S.charms.includes(id);
export const digsFor = (S) => DIGS + S.pack + (has(S, 'pack') ? 3 : 0);
export const target = (S) => TARGETS[S.level - 1];
export const rerollCost = (S) => REROLL + S.rerolls;
const oreChips = (S, c) => { let n = ORES[c].chips; if (c === 'c' && has(S, 'copper')) n = 40; if ((c === 'g' || c === 'm') && has(S, 'cutter')) n *= 2; if (has(S, 'geologist')) n += 15; return n; };
/** Open a tile that holds nothing dangerous, and every tile around a tile whose two numbers are both 0. */
function openFrom(S, start, opened) {
	const stack = [start];
	while (stack.length) {
		const i = stack.pop();
		if (S.open[i] !== '0') continue;
		S.open = S.open.slice(0, i) + '1' + S.open.slice(i + 1); opened.push(i);
		const c = clues(S.wall, S.open, i);
		if (S.wall[i] === '.' && c.gas === 0 && c.ore === 0) for (const j of NEAR[i]) if (S.open[j] === '0') stack.push(j);
	}
}
function startLevel(S) {
	S.wall = makeWall(S.seed, S.level); S.open = '0'.repeat(TILES);
	S.score = 0; S.digs = digsFor(S); S.streak = 0; S.ores = 0; S.gasHits = 0; S.dug = 0;
	if (has(S, 'blaster')) S.dynamite++;
	openFrom(S, ENTRANCE, []);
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
export function create(seed) {
	const s = cleanSeed(seed);
	if (!s) return null;
	const S = { v: 1, rev: RULES_REV, seed: s, level: 1, phase: 'play', wall: '', open: '', charms: [], lamps: LAMPS, dynamite: 1, pack: 0,
		coins: 4, score: 0, total: 0, best: 0, digs: DIGS, streak: 0, ores: 0, gasHits: 0, dug: 0, n: 0, offers: [], rerolls: 0, rs: hash('deepvein:' + s), acts: '', last: null };
	startLevel(S);
	return S;
}
function settle(S) {
	if (S.score >= target(S)) {
		const pay = 4 + Math.floor(S.digs / 2) + (has(S, 'piggy') ? Math.min(5, Math.floor(S.coins / 5)) : 0);
		S.coins += pay; S.last.pay = pay;
		if (S.level >= LEVELS) S.phase = 'won'; else { S.phase = 'shop'; S.rerolls = 0; S.offers = makeOffers(S); }
	} else if (S.lamps <= 0) { S.phase = 'lost'; S.last.why = 'lamps'; }
	else if (S.digs <= 0) { S.phase = 'lost'; S.last.why = 'digs'; }
	else if (!S.open.includes('0')) { S.phase = 'lost'; S.last.why = 'wall'; }   // (nothing left to dig: until 2026-12-26 such a run never ended)
}
export function act(S, a) {
	const no = (error) => ({ ok: false, error });
	if (!S || !a) return no('no run');
	if (a.t === 'dig' || a.t === 'blast') {
		if (S.phase !== 'play') return no('not now');
		const at = a.at | 0;
		if (at !== +a.at || at < 0 || at >= TILES) return no('no such tile');
		const opened = [];
		let gained = 0, hit = false, mult = 1, chips = 0, saved = false;
		if (a.t === 'dig') {
			if (S.open[at] !== '0') return no('that tile is already open');
			const c = S.wall[at], lastDig = S.digs === 1;
			S.digs--; S.dug++;
			if (c === '*') {
				hit = true; S.streak = 0; S.gasHits++;
				if (S.gasHits === 1 && has(S, 'canary')) saved = true; else S.lamps--;
				S.open = S.open.slice(0, at) + '1' + S.open.slice(at + 1); opened.push(at);
			} else if (isOre(c)) {
				S.streak++; S.ores++;
				chips = oreChips(S, c);
				mult = 1 + (S.streak - 1) * (has(S, 'prospector') ? 2 : 1);
				if (S.ores === 1 && has(S, 'lucky')) mult *= 3;
				if (lastDig && has(S, 'lastdig')) mult *= 3;
				gained = chips * mult;
				openFrom(S, at, opened);
			} else {
				if (!has(S, 'steady')) S.streak = 0;
				openFrom(S, at, opened);
			}
			S.acts += 'd' + A64[at];
		} else {
			if (S.dynamite <= 0) return no('no dynamite');
			if (S.open[at] !== '0' && NEAR[at].every((j) => S.open[j] !== '0')) return no('nothing there to blast');
			S.dynamite--;
			for (const j of [at, ...NEAR[at]]) {
				if (S.open[j] !== '0') continue;
				const c = S.wall[j];
				if (isOre(c)) { S.ores++; gained += oreChips(S, c); }
				if (c === '.') openFrom(S, j, opened); else { S.open = S.open.slice(0, j) + '1' + S.open.slice(j + 1); opened.push(j); }
			}
			chips = gained;
			S.acts += 'k' + A64[at];
		}
		S.score += gained; S.total += gained; S.best = Math.max(S.best, gained);
		S.n++;
		S.last = { n: S.n, level: S.level, t: a.t, at, opened, found: S.wall[at], chips, mult, gained, hit, saved, pay: 0, why: '' };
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
 * What the table shows (and what a spectator is sent). A tile still covered tells nothing: cells[i] is null. An open
 * tile is {k: '.' | '*' | ore letter, gas, ore}. When the run is over the whole wall is shown (cells[i].hid = true for
 * the tiles that were never opened).
 */
export function view(S) {
	if (!S) return null;
	const over = S.phase === 'won' || S.phase === 'lost';
	const cells = [];
	for (let i = 0; i < TILES; i++) {
		if (S.open[i] === '1') cells.push({ k: S.wall[i], ...clues(S.wall, S.open, i) });
		else if (over) cells.push({ k: S.wall[i], gas: 0, ore: 0, hid: true });
		else cells.push(null);
	}
	const oresLeft = [...S.wall].filter((c, i) => isOre(c) && S.open[i] === '0').length, gasLeft = [...S.wall].filter((c, i) => c === '*' && S.open[i] === '0').length;
	return { v: S.v, rev: S.rev, run: hash('run:' + S.seed).toString(36), level: S.level, levels: LEVELS, phase: S.phase, w: W, h: H, cells, oresLeft, gasLeft,
		charms: S.charms.slice(), lamps: S.lamps, dynamite: S.dynamite, pack: S.pack, coins: S.coins, score: S.score, target: target(S), total: S.total, best: S.best,
		digs: S.digs, streak: S.streak, mult: 1 + S.streak * (has(S, 'prospector') ? 2 : 1), n: S.n,
		offers: S.offers.map((o) => (o ? { ...o } : null)), reroll: rerollCost(S), last: S.last ? { ...S.last, opened: S.last.opened.slice() } : null, stars: starsFor(S) };
}
export function label(S) {
	if (!S) return '';
	if (S.phase === 'won') return 'Cleared all ' + LEVELS + ' levels';
	return 'Level ' + S.level + '/' + LEVELS + (S.phase === 'shop' ? ' · shop' : ' · ' + fmt(S.score) + ' / ' + fmt(target(S)));
}
export const serialize = (S) => JSON.parse(JSON.stringify(S));
export function restore(o) {
	if (!o || typeof o !== 'object' || o.v !== 1 || !cleanSeed(o.seed) || typeof o.acts !== 'string') return null;
	const S = replay(o.seed, o.acts);   // a save is trusted only as far as its recipe replays
	const stuck = S && S.phase === 'lost' && S.last.why === 'wall' && o.phase === 'play';   // (saved before a wall with nothing left to dig ended the run: it is over now, not thrown away)
	return S && (S.phase === o.phase || stuck) && S.level === o.level && S.score === o.score ? S : null;
}
export function replay(seed, acts, upTo = Infinity) {
	const S = create(seed);
	if (!S || typeof acts !== 'string' || !/^[A-Za-z0-9_-]*$/.test(acts)) return null;
	let k = 0, n = 0;
	const idx = () => A64.indexOf(acts[k++]);
	while (k < acts.length && n < upTo) {
		const c = acts[k++];
		let a = null;
		if (c === 'd') a = { t: 'dig', at: idx() };
		else if (c === 'k') a = { t: 'blast', at: idx() };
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
export function countActions(seed, acts) { const S = replay(seed, acts); return S ? S.steps : null; }
