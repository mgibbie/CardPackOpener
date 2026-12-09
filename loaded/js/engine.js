// engine.js — Loaded's rules (owner, 2026-12-09: a single-player dice run, watched live, replayed, in the Balatro
// look). Pure and deterministic from a seed: no DOM, no clock, no Math.random.
//
// A run is 8 levels. A level is a few turns. A turn: your 5 dice are rolled; you may roll any of them again, twice;
// then you score them. The best combo they make (a pair, a straight, a full house...) gives Chips and Mult, the dice in
// it add their pips, and the turn scores Chips x Mult. Reach the level's target and you are paid coins for the shop:
// charms (up to 5 standing rules), training (a combo scores more for the run) and loaded dice (a die with other faces
// or a power, swapped in for one of your 5). Miss a target and the run is over.
//
//   create(seed) -> S     act(S, action) -> {ok, error?, turn?}     view(S) / label(S) / combo(dice, ...)
//   serialize(S) / restore(o)     replay(seed, actions, upTo?) -> S
//
// An action: {t:'roll', dice:[positions to roll again]} {t:'score'} {t:'buy', i, at?} {t:'reroll'} {t:'sell', i} {t:'next'}
// A run's recipe is its seed and its actions packed as text (S.acts): 'r'+mask, 'c', 'b'+offer(+slot for a die), 'x',
// 's'+charm, 'n'.
export const RULES_REV = 1;
export const LEVELS = 8, DICE = 5, TURNS = 4, ROLLS = 2, MAX_CHARMS = 5, OFFERS = 3, REROLL = 2, PIP_CHIPS = 5;
export const TARGETS = Object.freeze([600, 900, 1300, 1800, 2400, 3200, 4200, 5400]);

// the combos, best first: what 5 dice can make
export const COMBOS = Object.freeze({
	five: { id: 'five', name: 'Five of a Kind', chips: 100, mult: 12 },
	four: { id: 'four', name: 'Four of a Kind', chips: 60, mult: 7 },
	house: { id: 'house', name: 'Full House', chips: 45, mult: 5 },
	straight: { id: 'straight', name: 'Straight', chips: 45, mult: 5 },
	run4: { id: 'run4', name: 'Short Straight', chips: 30, mult: 3 },
	three: { id: 'three', name: 'Three of a Kind', chips: 30, mult: 3 },
	twopair: { id: 'twopair', name: 'Two Pair', chips: 20, mult: 2 },
	pair: { id: 'pair', name: 'Pair', chips: 10, mult: 2 },
	none: { id: 'none', name: 'Scatter', chips: 0, mult: 1 },
});
export const COMBO_ORDER = Object.freeze(['five', 'four', 'house', 'straight', 'run4', 'three', 'twopair', 'pair', 'none']);
export const TRAIN = Object.freeze({ chips: 15, mult: 1, price: 4 });   // one level of training, for a combo
// a die: its 6 faces and, for some, a power when it is part of the combo
export const DICE_KINDS = Object.freeze({
	plain: { id: 'plain', name: 'Plain Die', faces: [1, 2, 3, 4, 5, 6], text: '1 to 6' },
	high: { id: 'high', name: 'High Roller', faces: [4, 4, 5, 5, 6, 6], price: 5, text: 'Faces 4, 4, 5, 5, 6, 6' },
	low: { id: 'low', name: 'Low Roller', faces: [1, 1, 2, 2, 3, 3], price: 4, text: 'Faces 1, 1, 2, 2, 3, 3' },
	even: { id: 'even', name: 'Even Die', faces: [2, 2, 4, 4, 6, 6], price: 4, text: 'Faces 2, 2, 4, 4, 6, 6' },
	odd: { id: 'odd', name: 'Odd Die', faces: [1, 1, 3, 3, 5, 5], price: 4, text: 'Faces 1, 1, 3, 3, 5, 5' },
	sixer: { id: 'sixer', name: 'Sixer', faces: [1, 1, 1, 6, 6, 6], price: 5, text: 'Faces 1, 1, 1, 6, 6, 6' },
	gold: { id: 'gold', name: 'Gold Die', faces: [1, 2, 3, 4, 5, 6], price: 4, text: '1 to 6. +1 coin when it is part of the combo' },
	hot: { id: 'hot', name: 'Hot Die', faces: [1, 2, 3, 4, 5, 6], price: 5, text: '1 to 6. +3 Mult when it is part of the combo' },
	glass: { id: 'glass', name: 'Glass Die', faces: [1, 2, 3, 4, 5, 6], price: 6, text: '1 to 6. x1.5 Mult when it is part of the combo' },
});
export const CHARMS = Object.freeze({
	snake: { id: 'snake', name: 'Snake Eyes', price: 5, text: '+3 Mult for every 1 in the combo' },
	boxcars: { id: 'boxcars', name: 'Boxcars', price: 5, text: '+25 Chips for every 6 in the combo' },
	evens: { id: 'evens', name: 'Even Money', price: 6, text: 'If all 5 dice show even numbers: x2 Mult' },
	odds: { id: 'odds', name: 'Odd Job', price: 6, text: 'If all 5 dice show odd numbers: x2 Mult' },
	steady: { id: 'steady', name: 'Steady Hand', price: 6, text: 'Score without rolling any die again: x2 Mult' },
	lastturn: { id: 'lastturn', name: 'Last Throw', price: 6, text: 'Your last turn of a level scores x3 Mult' },
	shooter: { id: 'shooter', name: 'Straight Shooter', price: 6, text: 'A Straight or Short Straight scores +5 Mult' },
	pairs: { id: 'pairs', name: 'Pairs Well', price: 5, text: 'A Pair or Two Pair scores +40 Chips' },
	lowball: { id: 'lowball', name: 'Lowball', price: 6, text: 'If your 5 dice add up to 12 or less: x3 Mult' },
	again: { id: 'again', name: 'Once More', price: 6, text: '+1 roll every turn' },
	extra: { id: 'extra', name: 'Extra Turn', price: 7, text: '+1 turn every level' },
	piggy: { id: 'piggy', name: 'Piggy Bank', price: 6, text: 'Clearing a level pays +1 coin for every 5 coins you hold (5 at most)' },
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

// ---------- the combo 5 dice make ----------
/** values: the 5 numbers showing. -> {id, used: [positions in the combo]} (the best combo, by COMBO_ORDER) */
export function findCombo(values) {
	const by = {};
	values.forEach((v, i) => { (by[v] = by[v] || []).push(i); });
	const groups = Object.entries(by).map(([v, at]) => ({ v: +v, at })).sort((a, b) => b.at.length - a.at.length || b.v - a.v);
	const all = values.map((_, i) => i);
	const uniq = Object.keys(by).map(Number).sort((a, b) => a - b);
	const runOf = (n) => { for (let s = uniq.length - n; s >= 0; s--) { let ok = true; for (let k = 1; k < n; k++) if (uniq[s + k] !== uniq[s] + k) ok = false; if (ok) return uniq.slice(s, s + n).map((v) => by[v][0]); } return null; };
	if (groups[0].at.length >= 5) return { id: 'five', used: all };
	if (groups[0].at.length === 4) return { id: 'four', used: groups[0].at.slice() };
	if (groups[0].at.length === 3 && groups[1] && groups[1].at.length === 2) return { id: 'house', used: all };
	const r5 = runOf(5); if (r5) return { id: 'straight', used: r5 };
	const r4 = runOf(4); if (r4) return { id: 'run4', used: r4 };
	if (groups[0].at.length === 3) return { id: 'three', used: groups[0].at.slice() };
	if (groups[0].at.length === 2 && groups[1] && groups[1].at.length === 2) return { id: 'twopair', used: [...groups[0].at, ...groups[1].at] };
	if (groups[0].at.length === 2) return { id: 'pair', used: groups[0].at.slice() };
	return { id: 'none', used: all };
}
/**
 * What these dice score. dice: [{k: kind id, v: value showing}]; ctx: {charms, train, steady, last}.
 * -> {id, name, used, chips, mult, coins, score, lines}
 */
export function scoreDice(dice, ctx = {}) {
	const charms = ctx.charms || [], on = (id) => charms.includes(id);
	const values = dice.map((d) => d.v), c = findCombo(values), C = COMBOS[c.id], lv = (ctx.train && ctx.train[c.id]) | 0;
	const used = c.used.slice().sort((a, b) => a - b), inCombo = used.map((i) => dice[i]);
	let chips = C.chips, mult = C.mult, coins = 0;
	const lines = [];
	const pips = inCombo.reduce((n, d) => n + d.v, 0) * PIP_CHIPS;
	chips += pips;
	lines.push(C.name + ': ' + C.chips + ' Chips x ' + C.mult + ' Mult, +' + pips + ' Chips for the pips');
	if (lv) { chips += lv * TRAIN.chips; mult += lv * TRAIN.mult; lines.push('Training (level ' + lv + '): +' + lv * TRAIN.chips + ' Chips, +' + lv * TRAIN.mult + ' Mult'); }
	if (on('boxcars')) { const n = inCombo.filter((d) => d.v === 6).length; if (n) { chips += 25 * n; lines.push('Boxcars: +' + 25 * n + ' Chips'); } }
	if (on('pairs') && (c.id === 'pair' || c.id === 'twopair')) { chips += 40; lines.push('Pairs Well: +40 Chips'); }
	if (on('snake')) { const n = inCombo.filter((d) => d.v === 1).length; if (n) { mult += 3 * n; lines.push('Snake Eyes: +' + 3 * n + ' Mult'); } }
	if (on('shooter') && (c.id === 'straight' || c.id === 'run4')) { mult += 5; lines.push('Straight Shooter: +5 Mult'); }
	const hot = inCombo.filter((d) => d.k === 'hot').length, glass = inCombo.filter((d) => d.k === 'glass').length, gold = inCombo.filter((d) => d.k === 'gold').length;
	if (hot) { mult += 3 * hot; lines.push('Hot Die: +' + 3 * hot + ' Mult'); }
	if (gold) { coins += gold; lines.push('Gold Die: +' + gold + (gold === 1 ? ' coin' : ' coins')); }
	for (let i = 0; i < glass; i++) mult *= 1.5;
	if (glass) lines.push('Glass Die' + (glass > 1 ? ' x' + glass : '') + ': x1.5 Mult' + (glass > 1 ? ' each' : ''));
	if (on('evens') && values.every((v) => v % 2 === 0)) { mult *= 2; lines.push('Even Money: x2 Mult'); }
	if (on('odds') && values.every((v) => v % 2 === 1)) { mult *= 2; lines.push('Odd Job: x2 Mult'); }
	if (on('lowball') && values.reduce((a, b) => a + b, 0) <= 12) { mult *= 3; lines.push('Lowball: x3 Mult'); }
	if (on('steady') && ctx.steady) { mult *= 2; lines.push('Steady Hand: x2 Mult'); }
	if (on('lastturn') && ctx.last) { mult *= 3; lines.push('Last Throw: x3 Mult'); }
	mult = Math.round(mult * 100) / 100;
	return { id: c.id, name: C.name, used, chips, mult, coins, score: Math.floor(chips * mult), lines };
}

// ---------- a run ----------
const has = (S, id) => S.charms.includes(id);
export const turnsFor = (S) => TURNS + (has(S, 'extra') ? 1 : 0);
export const rollsFor = (S) => ROLLS + (has(S, 'again') ? 1 : 0);
export const target = (S) => TARGETS[S.level - 1];
export const rerollCost = (S) => REROLL + S.rerolls;
const throwDie = (S, i) => { S.shown[i] = DICE_KINDS[S.dice[i]].faces[Math.floor(roll(S) * 6)]; };
function newTurn(S) { S.rolls = rollsFor(S); S.rolled = 0; for (let i = 0; i < DICE; i++) throwDie(S, i); S.throws++; }
function makeOffers(S) {
	const out = [], taken = new Set(S.charms), kinds = Object.values(DICE_KINDS).filter((k) => k.price), combos = COMBO_ORDER.filter((c) => c !== 'none');
	for (let i = 0; i < OFFERS; i++) {
		const free = Object.values(CHARMS).filter((c) => !taken.has(c.id)), r = roll(S);
		if (r < 0.4 && free.length) { const c = free[Math.floor(roll(S) * free.length)]; taken.add(c.id); out.push({ t: 'charm', id: c.id, price: c.price }); }
		else if (r < 0.7) out.push({ t: 'train', id: combos[Math.floor(roll(S) * combos.length)], price: TRAIN.price });
		else { const k = kinds[Math.floor(roll(S) * kinds.length)]; out.push({ t: 'die', id: k.id, price: k.price }); }
	}
	return out;
}
export function create(seed) {
	const s = cleanSeed(seed);
	if (!s) return null;
	const S = { v: 1, rev: RULES_REV, seed: s, level: 1, phase: 'play', dice: Array(DICE).fill('plain'), shown: Array(DICE).fill(1), charms: [], train: {},
		coins: 4, score: 0, total: 0, best: 0, turns: TURNS, rolls: ROLLS, rolled: 0, played: 0, throws: 0, n: 0, offers: [], rerolls: 0, rs: hash('loaded:' + s), acts: '', last: null };
	newTurn(S);
	return S;
}
export const diceOf = (S) => S.dice.map((k, i) => ({ k, v: S.shown[i] }));
/** What the dice on the table would score now. */
export const preview = (S) => (S && S.phase === 'play' ? scoreDice(diceOf(S), { charms: S.charms, train: S.train, steady: S.rolled === 0, last: S.turns === 1 }) : null);

export function act(S, a) {
	const no = (error) => ({ ok: false, error });
	if (!S || !a) return no('no run');
	if (a.t === 'roll') {
		if (S.phase !== 'play') return no('not now');
		if (S.rolls <= 0) return no('no rolls left: score your dice');
		const at = a.dice;
		if (!Array.isArray(at) || !at.length || !at.every((i) => Number.isInteger(i) && i >= 0 && i < DICE) || new Set(at).size !== at.length) return no('pick the dice to roll again');
		const sorted = at.slice().sort((x, y) => x - y);
		for (const i of sorted) throwDie(S, i);
		S.rolls--; S.rolled++; S.throws++;
		S.acts += 'r' + A64[sorted.reduce((m, i) => m | (1 << i), 0)];
		return { ok: true, rolled: sorted };
	}
	if (a.t === 'score') {
		if (S.phase !== 'play') return no('not now');
		const p = preview(S);
		S.score += p.score; S.total += p.score; S.coins += p.coins; S.best = Math.max(S.best, p.score);
		S.n++; S.turns--; S.played++;
		S.last = { n: S.n, level: S.level, dice: diceOf(S), id: p.id, name: p.name, used: p.used, chips: p.chips, mult: p.mult, coins: p.coins, score: p.score, lines: p.lines, pay: 0 };
		S.acts += 'c';
		if (S.score >= target(S)) {
			const pay = 4 + 2 * S.turns + (has(S, 'piggy') ? Math.min(5, Math.floor(S.coins / 5)) : 0);
			S.coins += pay; S.last.pay = pay;
			if (S.level >= LEVELS) S.phase = 'won'; else { S.phase = 'shop'; S.rerolls = 0; S.offers = makeOffers(S); }
		} else if (S.turns <= 0) S.phase = 'lost';
		else newTurn(S);
		return { ok: true, turn: p };
	}
	if (S.phase !== 'shop') return no('not now');
	if (a.t === 'buy') {
		const i = a.i | 0, o = S.offers[i];
		if (!o || i !== +a.i) return no('nothing there');
		if (S.coins < o.price) return no('not enough coins');
		if (o.t === 'charm') { if (S.charms.length >= MAX_CHARMS) return no('no room: sell a charm first'); S.charms.push(o.id); S.acts += 'b' + A64[i]; }
		else if (o.t === 'train') { S.train[o.id] = (S.train[o.id] | 0) + 1; S.acts += 'b' + A64[i]; }
		else {
			const at = a.at | 0;
			if (a.at == null || at !== +a.at || at < 0 || at >= DICE) return no('pick the die it replaces');
			S.dice[at] = o.id; S.acts += 'b' + A64[i] + A64[at];
		}
		S.coins -= o.price; S.offers[i] = null;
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
		S.level++; S.phase = 'play'; S.score = 0; S.played = 0; S.turns = turnsFor(S); S.offers = []; S.acts += 'n';
		newTurn(S);
		return { ok: true };
	}
	return no('unknown action');
}

/** What the table shows (and what a spectator is sent): the dice as they lie, not the rolls to come. */
export function view(S) {
	if (!S) return null;
	return { v: S.v, rev: S.rev, run: hash('run:' + S.seed).toString(36), level: S.level, levels: LEVELS, phase: S.phase, dice: S.dice.slice(), shown: S.shown.slice(), charms: S.charms.slice(), train: { ...S.train },
		coins: S.coins, score: S.score, target: target(S), total: S.total, best: S.best, turns: S.turns, rolls: S.rolls, rolled: S.rolled, played: S.played, throws: S.throws, n: S.n,
		now: S.phase === 'play' ? (({ id, name, used, chips, mult, score }) => ({ id, name, used, chips, mult, score }))(preview(S)) : null,
		offers: S.offers.map((o) => (o ? { ...o } : null)), reroll: rerollCost(S), last: S.last ? { ...S.last, dice: S.last.dice.map((d) => ({ ...d })), used: S.last.used.slice(), lines: S.last.lines.slice() } : null, stars: starsFor(S) };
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
	return S && S.phase === o.phase && S.level === o.level && S.score === o.score ? S : null;
}
export function replay(seed, acts, upTo = Infinity) {
	const S = create(seed);
	if (!S || typeof acts !== 'string' || !/^[A-Za-z0-9_-]*$/.test(acts)) return null;
	let k = 0, n = 0;
	const idx = () => A64.indexOf(acts[k++]);
	while (k < acts.length && n < upTo) {
		const c = acts[k++];
		let a = null;
		if (c === 'r') { const m = idx(); a = { t: 'roll', dice: [0, 1, 2, 3, 4].filter((i) => m > 0 && m & (1 << i)) }; }
		else if (c === 'c') a = { t: 'score' };
		else if (c === 'b') { const i = idx(), o = S.offers[i]; a = { t: 'buy', i }; if (o && o.t === 'die') a.at = idx(); }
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
