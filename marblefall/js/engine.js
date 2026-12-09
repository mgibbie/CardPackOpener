// engine.js — Marblefall's rules (owner, 2026-12-09: a single-player peg-board run, watched live, replayed, in the
// Balatro look). Pure and deterministic from a seed: no DOM, no clock, no Math.random, and no Math.sin / pow / exp
// (only + - * / and sqrt, which every JS engine computes the same), so a run replays the same in a browser and in node.
//
// A run is 8 levels. In a level you drop marbles down a board of 60 pegs; every peg a marble touches adds Chips or
// Mult, the bin it lands in adds more, and the drop scores Chips x Mult. Reach the level's target before the marbles
// run out and you are paid coins for the shop: new pegs (put on any spot of the board, for the rest of the run) and
// charms (up to 5 standing rules). Miss a target and the run is over.
//
//   create(seed) -> S            act(S, action) -> {ok, error?}       view(S) / label(S)
//   serialize(S) / restore(o)    replay(seed, actions) -> S           simulate(board, charms, slot, ds, ctx) -> a drop
//
// An action: {t:'drop', slot} {t:'buy', i, at?} {t:'reroll'} {t:'sell', i} {t:'next'}. A run's recipe is its seed and
// its actions packed as text (S.acts): 'd'+slot, 'b'+offer(+spot for a peg), 'r', 's'+charm, 'n'.
export const RULES_REV = 1;
export const LEVELS = 8;
export const FIELD = Object.freeze({ W: 400, H: 520, DROP_Y: 30, BIN_Y: 496, PEG_R: 7, BALL_R: 8, ROW_Y: 90, ROW_H: 48, COL_W: 45 });
export const SLOTS = 33;
export const slotX = (i) => 34 + i * 10.375;   // (from 34 to 366: the outermost slot still meets the first row)
export const TARGETS = Object.freeze([300, 500, 850, 1400, 2200, 3400, 5000, 7500]);
export const MARBLES = 4, MAX_CHARMS = 5, OFFERS = 3, REROLL = 2;
const G = 0.12, VMAX = 8, MAX_STEPS = 1500, MAX_BALLS = 5, HITS_SCORED = 3;

// ---------- the board: 8 rows, 8 pegs then 7, staggered ----------
export const PEGS = (() => {
	const out = [];
	for (let r = 0; r < 8; r++) {
		const n = r % 2 ? 7 : 8, x0 = r % 2 ? 65.5 : 43;
		for (let c = 0; c < n; c++) out.push({ i: out.length, r, c, x: x0 + c * FIELD.COL_W, y: FIELD.ROW_Y + r * FIELD.ROW_H });
	}
	return Object.freeze(out.map(Object.freeze));
})();
const ROW_START = [0, 8, 15, 23, 30, 38, 45, 53, 60];
const NEAR = PEGS.map((p) => PEGS.filter((q) => q.i !== p.i && (q.x - p.x) * (q.x - p.x) + (q.y - p.y) * (q.y - p.y) < 56 * 56).map((q) => q.i));
export const neighbours = (i) => NEAR[i].slice();

// a peg's kind is one letter on the board string
export const KINDS = Object.freeze({
	p: { id: 'p', name: 'Plain Peg', color: '#bfc7d5', price: 0, text: '+10 Chips' },
	c: { id: 'c', name: 'Chip Peg', color: '#009dff', price: 3, weight: 3, text: '+30 Chips' },
	m: { id: 'm', name: 'Mult Peg', color: '#fe5f55', price: 4, weight: 3, text: '+2 Mult' },
	g: { id: 'g', name: 'Gold Peg', color: '#f3b958', price: 4, weight: 2, text: '+1 coin' },
	u: { id: 'u', name: 'Bumper', color: '#4bc292', price: 4, weight: 2, text: '+15 Chips, and it kicks the marble away hard' },
	x: { id: 'x', name: 'Times Peg', color: '#8867a5', price: 7, weight: 1, text: 'x1.5 Mult' },
	s: { id: 's', name: 'Splitter', color: '#fda200', price: 6, weight: 1, text: '+10 Chips. The first touch of a drop sets a second marble falling' },
	o: { id: 'o', name: 'Bomb Peg', color: '#2a3739', price: 5, weight: 1, text: '+10 Chips. The first touch of a drop also scores every peg next to it' },
});
export const BINS = Object.freeze([{ k: 'mult', n: 2, text: 'x2 Mult' }, { k: 'chips', n: 50, text: '+50 Chips' }, { k: 'coin', n: 2, text: '+2 coins' }, { k: 'chips', n: 50, text: '+50 Chips' }, { k: 'mult', n: 2, text: 'x2 Mult' }]);
export const CHARMS = Object.freeze({
	heavy: { id: 'heavy', name: 'Spare Marble', price: 7, text: '+1 marble every level' },
	opening: { id: 'opening', name: 'Opening Shot', price: 6, text: 'The first drop of a level scores x2 Mult' },
	lastcall: { id: 'lastcall', name: 'Last Call', price: 6, text: 'Your last marble of a level scores x3 Mult' },
	longfall: { id: 'longfall', name: 'Long Fall', price: 6, text: '+5 Chips for every touch after the 10th in a drop' },
	edge: { id: 'edge', name: 'Edge Work', price: 6, text: 'The 2 side bins give x3 Mult, not x2' },
	bullseye: { id: 'bullseye', name: 'Bullseye', price: 6, text: 'The middle bin also gives +3 Mult' },
	goldrush: { id: 'goldrush', name: 'Gold Rush', price: 5, text: 'A Gold Peg also gives +20 Chips' },
	plain: { id: 'plain', name: 'Plain Sailing', price: 5, text: 'A Plain Peg gives +20 Chips, not +10' },
	streak: { id: 'streak', name: 'Hot Streak', price: 7, text: '+1 Mult for every 5 touches in a drop' },
	rubber: { id: 'rubber', name: 'Rubber Marbles', price: 6, text: 'Marbles bounce higher off every peg' },
	piggy: { id: 'piggy', name: 'Piggy Bank', price: 6, text: 'Clearing a level pays +1 coin for every 5 coins you hold (5 at most)' },
	echo: { id: 'echo', name: 'Echo', price: 7, text: 'The first peg touched in a drop scores twice' },
});
export const STARS = Object.freeze({ PER_LEVEL: 5, WIN: 20 });   // a finished run pays its cleared levels, and a bonus for all 8
export const starsFor = (S) => { const cleared = S.phase === 'won' ? LEVELS : S.level - 1; return cleared * STARS.PER_LEVEL + (S.phase === 'won' ? STARS.WIN : 0); };

// ---------- numbers: a seeded rng (mulberry32) and a text hash ----------
export function hash(str) { let h = 2166136261 >>> 0; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } h ^= h >>> 15; h = Math.imul(h, 2246822507) >>> 0; h ^= h >>> 13; return h >>> 0; }
function next(state) { const a = (state + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return [a, ((t ^ (t >>> 14)) >>> 0) / 4294967296]; }
const rngFrom = (seed) => { let s = seed >>> 0; return () => { const [a, v] = next(s); s = a; return v; }; };
export const cleanSeed = (s) => { const t = String(s == null ? '' : s).trim(); return /^[A-Za-z0-9_-]{1,24}$/.test(t) ? t : null; };
const A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

// ---------- one drop ----------
/** A marble's fall. Calls hit(step, pegIndex, ball) for each touch that counts; returns its path and its bin. */
function fall(board, ball, rng, rest, hit) {
	let { x, y, vx, vy } = ball;
	const R = FIELD.PEG_R + FIELD.BALL_R, path = [x, y], count = {};
	let lastPeg = -1, lastStep = -99, bin = -1, step = 0;
	for (step = 1; step <= MAX_STEPS; step++) {
		vy += G;
		const sp2 = vx * vx + vy * vy;
		if (sp2 > VMAX * VMAX) { const k = VMAX / Math.sqrt(sp2); vx *= k; vy *= k; }
		x += vx; y += vy;
		if (x < FIELD.BALL_R) { x = FIELD.BALL_R; vx = Math.abs(vx) * 0.6; }
		else if (x > FIELD.W - FIELD.BALL_R) { x = FIELD.W - FIELD.BALL_R; vx = -Math.abs(vx) * 0.6; }
		const row = Math.round((y - FIELD.ROW_Y) / FIELD.ROW_H);
		for (let r = Math.max(0, row - 1); r <= Math.min(7, row + 1); r++) {
			for (let i = ROW_START[r]; i < ROW_START[r + 1]; i++) {
				const p = PEGS[i], dx = x - p.x, dy = y - p.y, d2 = dx * dx + dy * dy;
				if (d2 >= R * R) continue;
				const d = Math.sqrt(d2) || 0.001, nx = dx / d, ny = dy / d, vn = vx * nx + vy * ny;
				x += nx * (R - d); y += ny * (R - d);
				if (vn < 0) {
					const e = board[i] === 'u' ? 1.3 : rest;
					vx -= (1 + e) * vn * nx; vy -= (1 + e) * vn * ny;
					if (board[i] === 'u') { vx += nx * 1.5; vy += ny * 1.5; }
					vx += (rng() - 0.5) * 0.5;
				}
				if (i !== lastPeg || step - lastStep > 8) {
					count[i] = (count[i] || 0) + 1;
					if (count[i] <= HITS_SCORED) hit(step, i, { x, y, vx, vy });
				}
				lastPeg = i; lastStep = step;
			}
		}
		path.push(x, y);
		if (y > FIELD.BIN_Y) break;
	}
	bin = Math.max(0, Math.min(4, Math.floor(x / (FIELD.W / 5))));
	return { path, bin, steps: Math.min(step, MAX_STEPS) };
}

/**
 * A whole drop, from what is on the table: the board (60 letters), the charms' ids, the slot, and the drop's own
 * number `ds` (its small random nudges come from it). ctx = {first, last}: the level's first drop / its last marble.
 * -> {balls: [{t0, path:[x,y,...], bin}], steps: [{t, ball, peg?|bin?, blast?, chips, mult, coins, text}], chips, mult, coins, score, hits}
 */
export function simulate(board, charms, slot, ds, ctx = {}) {
	const has = (id) => charms.includes(id);
	const rng = rngFrom(ds), rest = has('rubber') ? 0.72 : 0.55;
	const queue = [{ x: slotX(slot), y: FIELD.DROP_Y, vx: (rng() - 0.5) * 0.4, vy: 0, t0: 0 }];
	const events = [], balls = [], fired = {};
	for (let b = 0; b < queue.length; b++) {
		const ball = queue[b];
		const res = fall(board, ball, rng, rest, (step, i, at) => {
			const k = board[i], t = ball.t0 + step;
			events.push({ t, ball: b, peg: i });
			if ((k === 's' || k === 'o') && !fired[i]) {
				fired[i] = true;
				if (k === 's' && queue.length < MAX_BALLS) queue.push({ x: at.x, y: at.y, vx: -at.vx - (at.vx >= 0 ? 0.9 : -0.9), vy: Math.min(at.vy, -1), t0: t });
				if (k === 'o') for (const j of NEAR[i]) events.push({ t, ball: b, peg: j, blast: true });
			}
		});
		balls.push({ t0: ball.t0, path: res.path, bin: res.bin });
		events.push({ t: ball.t0 + res.steps, ball: b, bin: res.bin });
	}
	events.sort((a, b) => a.t - b.t);   // (stable: touches at the same step keep their order)
	let chips = 0, mult = 1, coins = 0, hits = 0;
	const steps = [];
	const apply = (e, kind) => {
		let text = '';
		if (kind === 'p') { const n = has('plain') ? 20 : 10; chips += n; text = '+' + n; }
		else if (kind === 'c') { chips += 30; text = '+30'; }
		else if (kind === 'm') { mult += 2; text = '+2 Mult'; }
		else if (kind === 'g') { coins += 1; text = '+1 coin'; if (has('goldrush')) { chips += 20; text = '+1 coin +20'; } }
		else if (kind === 'x') { mult *= 1.5; text = 'x1.5'; }
		else if (kind === 'u') { chips += 15; text = '+15'; }
		else { chips += 10; text = '+10'; }
		return text;
	};
	for (const e of events) {
		let text = '';
		if (e.bin != null) {
			const B = BINS[e.bin];
			if (B.k === 'mult') { const n = has('edge') ? 3 : B.n; mult *= n; text = 'x' + n; }
			else if (B.k === 'chips') { chips += B.n; text = '+' + B.n; }
			else { coins += B.n; text = '+' + B.n + ' coins'; if (has('bullseye')) { mult += 3; text += ' +3 Mult'; } }
		} else {
			text = apply(e, board[e.peg]);
			if (!e.blast) {
				hits++;
				if (hits === 1 && has('echo')) text += ' ' + apply(e, board[e.peg]);
				if (hits > 10 && has('longfall')) chips += 5;
				if (hits % 5 === 0 && has('streak')) { mult += 1; text += ' +1 Mult'; }
			}
		}
		steps.push({ t: e.t, ball: e.ball, ...(e.bin != null ? { bin: e.bin } : { peg: e.peg }), ...(e.blast ? { blast: true } : {}), chips, mult, coins, text });
	}
	if (ctx.first && has('opening')) mult *= 2;
	if (ctx.last && has('lastcall')) mult *= 3;
	mult = Math.round(mult * 100) / 100;
	return { balls, steps, chips, mult, coins, hits, score: Math.floor(chips * mult) };
}

// ---------- a run ----------
const marblesFor = (S) => MARBLES + (S.charms.includes('heavy') ? 1 : 0);
function roll(S) { const [a, v] = next(S.rs); S.rs = a; return v; }
function makeOffers(S) {
	const out = [], kinds = Object.values(KINDS).filter((k) => k.weight);
	const total = kinds.reduce((n, k) => n + k.weight, 0);
	const taken = new Set(S.charms);
	for (let i = 0; i < OFFERS; i++) {
		const free = Object.values(CHARMS).filter((c) => !taken.has(c.id));
		if (roll(S) < 0.42 && free.length) { const c = free[Math.floor(roll(S) * free.length)]; taken.add(c.id); out.push({ t: 'charm', id: c.id, price: c.price }); }
		else { let r = roll(S) * total, k = kinds[0]; for (const q of kinds) { r -= q.weight; if (r < 0) { k = q; break; } } out.push({ t: 'peg', id: k.id, price: k.price }); }
	}
	return out;
}
export function create(seed) {
	const s = cleanSeed(seed);
	if (!s) return null;
	return { v: 1, rev: RULES_REV, seed: s, level: 1, phase: 'play', board: 'p'.repeat(PEGS.length), charms: [], coins: 4, score: 0, total: 0, best: 0,
		left: MARBLES, drops: 0, n: 0, offers: [], rerolls: 0, rs: hash('shop:' + s), acts: '', last: null };
}
export const target = (S) => TARGETS[S.level - 1];
export const rerollCost = (S) => REROLL + S.rerolls;
const dropSeed = (S) => hash(S.seed + ':' + S.level + ':' + S.drops);

/** Do one action. Returns {ok:true, drop?} or {ok:false, error}. */
export function act(S, a) {
	const no = (error) => ({ ok: false, error });
	if (!S || !a) return no('no run');
	if (a.t === 'drop') {
		if (S.phase !== 'play') return no('not now');
		const slot = a.slot | 0;
		if (slot < 0 || slot >= SLOTS || slot !== +a.slot) return no('no such slot');
		const ds = dropSeed(S), board = S.board, charms = S.charms.slice();
		const ctx = { first: S.drops === 0, last: S.left === 1 };
		const d = simulate(board, charms, slot, ds, ctx);
		S.left--; S.drops++; S.n++;
		S.score += d.score; S.total += d.score; S.coins += d.coins; S.best = Math.max(S.best, d.score);
		S.acts += 'd' + A64[slot];
		S.last = { n: S.n, level: S.level, slot, ds, board, charms, first: ctx.first, last: ctx.last, chips: d.chips, mult: d.mult, coins: d.coins, score: d.score, pay: 0 };
		if (S.score >= target(S)) {
			const pay = 4 + 2 * S.left + (S.charms.includes('piggy') ? Math.min(5, Math.floor(S.coins / 5)) : 0);
			S.coins += pay; S.last.pay = pay;
			if (S.level >= LEVELS) S.phase = 'won';
			else { S.phase = 'shop'; S.rerolls = 0; S.offers = makeOffers(S); }
		} else if (S.left <= 0) S.phase = 'lost';
		return { ok: true, drop: d };
	}
	if (S.phase !== 'shop') return no('not now');
	if (a.t === 'buy') {
		const i = a.i | 0, o = S.offers[i];
		if (!o || i !== +a.i) return no('nothing there');
		if (S.coins < o.price) return no('not enough coins');
		if (o.t === 'charm') {
			if (S.charms.length >= MAX_CHARMS) return no('no room: sell a charm first');
			S.charms.push(o.id); S.acts += 'b' + A64[i];
		} else {
			const at = a.at | 0;
			if (a.at == null || at !== +a.at || at < 0 || at >= PEGS.length) return no('pick a spot on the board');
			S.board = S.board.slice(0, at) + o.id + S.board.slice(at + 1); S.acts += 'b' + A64[i] + A64[at];
		}
		S.coins -= o.price; S.offers[i] = null;
		return { ok: true };
	}
	if (a.t === 'reroll') {
		const cost = rerollCost(S);
		if (S.coins < cost) return no('not enough coins');
		S.coins -= cost; S.rerolls++; S.offers = makeOffers(S); S.acts += 'r';
		return { ok: true };
	}
	if (a.t === 'sell') {
		const i = a.i | 0, id = S.charms[i];
		if (!id || i !== +a.i) return no('nothing there');
		S.charms.splice(i, 1); S.coins += Math.floor(CHARMS[id].price / 2); S.acts += 's' + A64[i];
		return { ok: true };
	}
	if (a.t === 'next') {
		S.level++; S.phase = 'play'; S.score = 0; S.drops = 0; S.left = marblesFor(S); S.offers = []; S.acts += 'n';
		return { ok: true };
	}
	return no('unknown action');
}

/** What the table shows (and what a spectator is sent): nothing of the shops to come. */
export function view(S) {
	if (!S) return null;
	return { v: S.v, rev: S.rev, run: hash('run:' + S.seed).toString(36), level: S.level, levels: LEVELS, phase: S.phase, board: S.board, charms: S.charms.slice(),
		coins: S.coins, score: S.score, target: target(S), total: S.total, best: S.best, left: S.left, marbles: marblesFor(S), drops: S.drops, n: S.n,
		offers: S.offers.map((o) => (o ? { ...o } : null)), reroll: rerollCost(S), last: S.last ? { ...S.last, charms: S.last.charms.slice() } : null, stars: starsFor(S) };
}
export const fmt = (n) => String(Math.floor(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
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

/** Split a packed action string into actions, against the run it is played on (a peg buy carries its spot). */
export function replay(seed, acts, upTo = Infinity) {
	const S = create(seed);
	if (!S || typeof acts !== 'string' || !/^[A-Za-z0-9_-]*$/.test(acts)) return null;
	let k = 0, n = 0;
	const idx = () => A64.indexOf(acts[k++]);
	while (k < acts.length && n < upTo) {
		const c = acts[k++];
		let a = null;
		if (c === 'd') a = { t: 'drop', slot: idx() };
		else if (c === 'b') { const i = idx(), o = S.offers[i]; a = { t: 'buy', i }; if (o && o.t === 'peg') a.at = idx(); }
		else if (c === 'r') a = { t: 'reroll' };
		else if (c === 's') a = { t: 'sell', i: idx() };
		else if (c === 'n') a = { t: 'next' };
		else return null;
		const want = S.acts.length;
		if (!act(S, a).ok || S.acts.length === want) return null;
		n++;
	}
	S.steps = n;
	return S;
}
/** How many actions a packed string holds (null: it does not replay). */
export function countActions(seed, acts) { const S = replay(seed, acts); return S ? S.steps : null; }
export const ACTS_MAX = 2000;
