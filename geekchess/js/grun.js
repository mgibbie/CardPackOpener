// geekchess/js/grun.js — the GAMBONANZA-LIKE RUN (Plans/GEEK_CHESS_PLAN.md stage 5; the owner's study of Gambonanza,
// Desktop/Research/geekchess). Pure and deterministic like run.js (which dispatches here for a run whose mode is 'gambit'):
//   5 stages of 5 games; the 5th of each is a boss (and has one ELITE piece). One lost game ends the run; a stalemate costs a
//   strike and the game starts again from the formation (3 strikes end the run; a boss beaten clears them).
//   You start with 3 pieces off the wheel (a pawn 60 in 100, King / knight / bishop 10, rook / queen 5) and $5.
//   The board grows by stage (5x5, 6x6, 7x7, 8x8, 8x8). Before each game, the FORMATION: your pieces on your first two
//   rows (at most your cap, 3 to start, 10 at most), the rest in your Stock (7 rooms), to land during the game.
//   What a game takes from you is gone for the run. A won game pays $2 + (game - 1), $1 a piece taken, interest ($1 for
//   every $5 you held, up to $5), $2 a golden piece (which then turns plain), and what your gambits earned.
//   The shop: 2 gambits and a piece (rerolls: $2, +$2 each, back to $2 the next shop), 3 tokens (a gambit token $5: one of
//   3 gambits of a rolled rarity; piece tokens I / II / III $4 / $7 / $10: 1, a pick of 2, a pick of 3; square tokens
//   I / II $4 / $6: a pick of 2 or 3 special squares, then where it goes), and the cap (+1: $10, then $5 more each time).
//   Sell for half the price, rounded down; a ghost for nothing. 5 gambit slots.
//   (The studied game's mini-games — the slot machine, the pachinko, the capsule machine — are random draws; here they are
//   plain picks.)
//
//   newRun({ seed, level }) -> run       runActions(run)       runAct(run, a) -> the next run
//   a: { k: 'place', i, at: [x, y] } (a roster piece to a cell of your two rows: swaps with what is there) | { k: 'stock', i }
//      | { k: 'go' } | { k: 'move', a } (a match action) | { k: 'buy', i } (an item slot) | { k: 'token', i } (a token slot)
//      | { k: 'take', i } (-1: none) | { k: 'tile', at: [x, y] } | { k: 'upgrade' } | { k: 'reroll' }
//      | { k: 'sell', what: 'piece' | 'gambit', i } | { k: 'next' } | { k: 'resign' }
import * as E from './engine.js';
import { PIECES } from './content/pieces.js';
import { ITEMS } from './content/items.js';
import { GAMBITS, GRARITY, WHEEL } from './content/gambits.js';
import { GBOSSES } from './content/gbosses.js';
import { RULESETS } from './content/rulesets.js';
import { streams, hashStr } from '../../site/plat/rng.js';

/** TUNE: the balance knob (stage 7; tools/geekchess-sim.mjs tries values): the opponent's strength, 1 = as tuned. */
export const TUNE = { foe: 0.55 };   // (the owner, 2026-12-23, option 2: a rough setting from tools/geekchess-sim.mjs — at full strength 0 of 20 simulated runs
// were won, 6 of 30 at 0.55; the simulated player's buying limits the sim, so this is to be tuned again from real runs)
// ENDLESS (the owner, 2026-12-23: for all four rulesets, no extra stars): a won run may go on ({ k: 'endless' }) against ever
// harder opponents; its stars stay what the run had earned when it was won (run.starsWon).
export const GRUN = Object.freeze({
	STAGES: 5, GAMES: 5, START_MONEY: 5, CAP: 3, CAP_MAX: 10, STOCK: 7, SLOTS: 5, STRIKES: 3,
	SIZES: [[5, 5], [6, 6], [7, 7], [8, 8], [8, 8]],
	REWARD: (game) => 1 + game, PER_CAPTURE: 1, INTEREST: { per: 5, max: 5 }, GOLDEN: 2,
	PRICE: { gp: 2, gk: 3, B: 4, R: 5, N: 6, Q: 10 },
	REROLL: 2, REROLL_STEP: 2, UPGRADE: (cap) => 10 + 5 * (cap - 3),
	TOKENS: { gambit: { name: 'Gambit Token', price: 5 }, piece1: { name: 'Piece Token I', price: 4, n: 1 }, piece2: { name: 'Piece Token II', price: 7, n: 2 }, piece3: { name: 'Piece Token III', price: 10, n: 3 }, tile1: { name: 'Square Token I', price: 4, n: 2 }, tile2: { name: 'Square Token II', price: 6, n: 3 } },
	TILES: ['gilded', 'aegis', 'halo', 'snare', 'mirror'],
	// the opponent: the value of its pieces by stage and game (game 5 the boss), and which pieces it may have by stage
	// (a first guess, eased after AI-vs-AI runs died in stage 1: what a game takes is gone for the run; stage 7 tunes it)
	FOE: [[2, 3, 4, 5, 6], [5, 6, 7, 8, 10], [8, 9, 11, 12, 15], [12, 13, 15, 17, 20], [16, 18, 20, 22, 26]],
	FOE_POOL: [['gp', 'N', 'B', 'gk'], ['gp', 'N', 'B', 'gk', 'R'], ['gp', 'N', 'B', 'gk', 'R', 'Q'], ['gp', 'N', 'B', 'gk', 'R', 'Q'], ['gp', 'N', 'B', 'gk', 'R', 'Q']],
	STARS: { MATCH: 2, BOSS: 5, WIN: 25 },
});
const rng = (run, name) => streams(run.seed)(name);
const gameKey = (run) => `${run.stage}:${run.game}`;
const isBoss = (run) => run.game === GRUN.GAMES;
const size = (run) => GRUN.SIZES[Math.min(run.stage, GRUN.SIZES.length) - 1];
const lad = (run, n) => (run.ladder || 0) >= n;   // (the ladder's tiers, content/ladders.js; cumulative)
/** The Stock's rooms; what the ladder makes of prices; a cap upgrade's price; the stalemates a run can take. */
export const stockOf = (run) => (lad(run, 1) ? 4 : GRUN.STOCK);
const dear = (run, p) => (lad(run, 1) ? Math.floor(p * 1.2) : p);
export const upgradeCost = (run) => dear(run, GRUN.UPGRADE(run.cap));
export const strikesOf = (run) => (lad(run, 5) ? 2 : GRUN.STRIKES);
const noQueen = (run, t) => (lad(run, 2) && t === 'Q' ? 'R' : t);   // (ladder 2: no queens for sale)
const wheel = (r) => { let v = r.int(100); for (const [t, w] of WHEEL) { if (v < w) return t; v -= w; } return 'gp'; };
export const priceOf = (type) => GRUN.PRICE[type] ?? Math.max(1, PIECES[type].value);
const run$ = (k) => (ITEMS[k] && ITEMS[k].run) || {};
const has = (run, prop) => run.gambits.some((g) => run$(g.k)[prop]);
const sum = (run, prop) => run.gambits.reduce((a, g) => a + (run$(g.k)[prop] || 0), 0);
export const capOf = (run) => Math.min(GRUN.CAP_MAX, run.cap + sum(run, 'cap'));

// ---------------------------------------------------------------- the run
export function newRun({ seed = 1, level = 1, ladder = 0 } = {}) {
	const run = {
		rev: 1, mode: 'gambit', seed: typeof seed === 'string' ? hashStr(seed) : seed >>> 0, seedStr: String(seed), level,
		stage: 1, game: 1, phase: 'formation', money: GRUN.START_MONEY, cap: GRUN.CAP, strikes: 0,
		roster: [], nextRid: 1, gambits: [], tiles: [], foe: null, boss: null, match: null, shop: null, token: null, tile: null,
		won: 0, bosses: 0, sold: 0, rerolls: 0, log: [], last: null,
	};
	const r = rng(run, 'wheel');
	run.ladder = ladder;
	for (let i = 0; i < (lad(run, 2) ? 2 : 3); i++) addPiece(run, wheel(r));   // (ladder 2, Knight Tier: 2 pieces to start)
	run.bossOrder = rng(run, 'bosses').shuffle(GBOSSES.slice());
	enterFormation(run);
	return run;
}
/** A new piece into the roster: on a free cell of the two rows if the cap allows, else into the Stock. */
function addPiece(run, type, mods = {}) {
	if (run.roster.length >= capOf(run) + stockOf(run)) return false;
	const p = { rid: run.nextRid++, type, mods: { ...mods }, at: null };
	const cell = run.roster.filter((q) => q.at).length < capOf(run) ? freeCell(run) : null;
	if (cell) p.at = cell;
	run.roster.push(p);
	return true;
}
function freeCell(run) { const [w] = size(run); for (let y = 0; y < 2; y++) for (let x = 0; x < w; x++) if (!run.roster.some((p) => p.at && p.at[0] === x && p.at[1] === y)) return [x, y]; return null; }
/** Before each game: the opponent's formation (the same one again after a stalemate), and the boss. */
function enterFormation(run, again = false) {
	run.phase = 'formation';
	if (!again) { run.boss = isBoss(run) ? run.bossOrder[(run.stage - 1) % run.bossOrder.length] : null; run.foe = formation(run); }   // (again: the same game, after a stalemate)
	const [w] = size(run);
	for (const p of run.roster) if (p.at && p.at[0] >= w) p.at = null;   // (a board never shrinks, but be safe)
	if (run.boss && ITEMS[run.boss].run && ITEMS[run.boss].run.scramble) {   // The Glitch: your placed pieces swap cells
		const placed = run.roster.filter((p) => p.at), cells = placed.map((p) => p.at), r = rng(run, 'scramble:' + gameKey(run));
		r.shuffle(cells); placed.forEach((p, i) => { p.at = cells[i]; });
	}
}
/** The opponent's pieces on its two rows, worth the stage's and game's target, from a named stream. */
export function formation(run) {
	const [w, h] = size(run), r = rng(run, 'foe:' + gameKey(run)), st = Math.min(run.stage, GRUN.FOE.length) - 1, pool = GRUN.FOE_POOL[st];
	let left = Math.max(1, Math.round(GRUN.FOE[st][run.game - 1] * TUNE.foe * (1 + 0.25 * Math.max(0, run.stage - GRUN.STAGES))));   // (Endless: a quarter stronger a stage)
	const back = [...Array(w).keys()], front = [...Array(w).keys()];
	r.shuffle(back); r.shuffle(front);
	const out = [];
	for (let guard = 0; left > 0 && guard < 40 && (back.length || front.length); guard++) {
		const fit = pool.filter((t) => PIECES[t].value <= left);
		if (!fit.length) break;
		const big = fit.filter((t) => PIECES[t].value >= Math.min(5, left / 3)), t = big.length && r.chance(1, 2) ? r.pick(big) : r.pick(fit);
		const row = t === 'gp' ? (front.length ? front : back) : back.length ? back : front;
		out.push({ type: t, x: row.shift(), y: row === front ? h - 2 : h - 1, mods: {} });
		left -= PIECES[t].value;
	}
	if (!out.length) out.push({ type: 'gp', x: 0, y: h - 2, mods: {} });
	if (lad(run, 4) && !out.some((p) => p.type === 'Q')) { const big = out.slice().sort((p, q) => PIECES[q.type].value - PIECES[p.type].value)[0]; if (big) big.type = 'Q'; }   // (ladder 4, Queen Tier: every opponent has a queen)
	if (isBoss(run)) { const i = r.int(out.length); out[i].mods = { elite: 1 }; }   // (one ELITE piece in every boss game)
	return out;
}

// ---------------------------------------------------------------- actions
export function runActions(run) {
	const out = [];
	if (run.phase === 'won' && !run.endless) return [{ k: 'endless' }];
	if (run.phase === 'formation') {
		const [w] = size(run), cells = [];
		for (let y = 0; y < 2; y++) for (let x = 0; x < w; x++) cells.push([x, y]);
		const placed = run.roster.filter((p) => p.at).length;
		run.roster.forEach((p, i) => {
			for (const at of cells) {
				if (p.at && p.at[0] === at[0] && p.at[1] === at[1]) continue;
				const there = run.roster.find((q) => q.at && q.at[0] === at[0] && q.at[1] === at[1]);
				if (!p.at && !there && placed >= capOf(run)) continue;   // (a piece from the Stock onto an empty cell needs room under the cap)
				out.push({ k: 'place', i, at });
			}
			if (p.at) out.push({ k: 'stock', i });
		});
		if (placed >= 1 && placed <= capOf(run) && run.roster.length - placed <= stockOf(run)) out.push({ k: 'go' });
	} else if (run.phase === 'shop') {
		out.push({ k: 'next' });
		run.shop.items.forEach((o, i) => { if (o && canBuy(run, o)) out.push({ k: 'buy', i }); });
		run.shop.tokens.forEach((o, i) => { if (o && run.money >= o.price) out.push({ k: 'token', i }); });
		if (capOf(run) < GRUN.CAP_MAX && run.money >= upgradeCost(run)) out.push({ k: 'upgrade' });
		if (run.money >= rerollCost(run)) out.push({ k: 'reroll' });
		run.roster.forEach((_, i) => out.push({ k: 'sell', what: 'piece', i }));
		run.gambits.forEach((_, i) => out.push({ k: 'sell', what: 'gambit', i }));
	} else if (run.phase === 'token') {
		run.token.offers.forEach((_, i) => out.push({ k: 'take', i }));
		if (run.token.kind === 'gambit') out.push({ k: 'take', i: -1 });
	} else if (run.phase === 'tile') {
		const [w, h] = size(run);
		for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) out.push({ k: 'tile', at: [x, y] });
	}
	return out;
}
const same = (a, b) => a.k === b.k && a.i === b.i && a.what === b.what && (!a.at || (b.at && a.at[0] === b.at[0] && a.at[1] === b.at[1]));
export const sameAction = same;

export function runAct(prev, a) {
	const run = clone(prev);
	run.log.push(a);
	if (a.k === 'move') { if (run.phase !== 'match') throw new Error('no match on'); run.match = E.act(run.match, a.a); if (run.match.result) settle(run); return run; }
	if (a.k === 'resign') { if (run.phase !== 'match') throw new Error('no match on'); run.match = null; run.phase = 'lost'; run.last = { won: false, why: 'resigned' }; return run; }
	if (!runActions(prev).some((x) => same(x, a))) throw new Error('not now: ' + JSON.stringify(a));
	if (a.k === 'place') {
		const p = run.roster[a.i], there = run.roster.find((q) => q.at && q.at[0] === a.at[0] && q.at[1] === a.at[1]);
		if (there) there.at = p.at;   // (a swap; a piece from the Stock sends the other to the Stock)
		p.at = [a.at[0], a.at[1]];
		return run;
	}
	if (a.k === 'stock') { run.roster[a.i].at = null; return run; }
	if (a.k === 'go') return startGame(run);
	if (a.k === 'endless') { run.starsWon = starsFor(run); run.endless = 1; return nextGame(run); }
	if (a.k === 'buy') { const o = run.shop.items[a.i]; run.money -= o.price; run.shop.items[a.i] = null; gainOffer(run, o); bought(run, o); return run; }
	if (a.k === 'token') { const o = run.shop.tokens[a.i]; run.money -= o.price; run.shop.tokens[a.i] = null; bought(run, o); return openToken(run, o.key); }
	if (a.k === 'take') {
		const t = run.token, o = a.i >= 0 ? t.offers[a.i] : null;
		run.token = null; run.phase = 'shop';
		if (o && t.kind === 'tile') { run.tile = o; run.phase = 'tile'; return run; }
		if (o) gainOffer(run, o);
		return run;
	}
	if (a.k === 'tile') { run.tiles = run.tiles.filter((t) => t.x !== a.at[0] || t.y !== a.at[1]); run.tiles.push({ x: a.at[0], y: a.at[1], k: run.tile }); run.tile = null; run.phase = 'shop'; return run; }
	if (a.k === 'upgrade') { run.money -= upgradeCost(run); run.cap++; return run; }
	if (a.k === 'reroll') { run.money -= rerollCost(run); run.rerolls++; run.shop.items = shopItems(run); return run; }
	if (a.k === 'sell') {
		if (a.what === 'piece') { run.money += sellPiece(run.roster[a.i]); run.roster.splice(a.i, 1); run.sold++; const t = sum(run, 'tradeIn'); if (t && run.sold % 3 === 0) randomGambit(run, 'tradein:' + gameKey(run) + ':' + run.sold); }
		else { run.money += sellGambit(run.gambits[a.i]); run.gambits.splice(a.i, 1); }
		return run;
	}
	if (a.k === 'next') { run.shop = null; return nextGame(run); }
	throw new Error('unknown run action ' + a.k);
}
const clone = (o) => { const { match, ...rest } = o; const c = structuredClone(rest); c.match = match; return c; };

// ---------------------------------------------------------------- a game
function startGame(run) {
	const [w, h] = size(run), boss = run.boss ? ITEMS[run.boss] : null, B = (boss && boss.run) || {};
	const mine = run.roster.filter((p) => p.at), stock = run.roster.filter((p) => !p.at);
	const setup = [...mine.map((p) => ({ type: p.type, side: 0, x: p.at[0], y: p.at[1], mods: { ...p.mods, rid: p.rid } })), ...run.foe.map((p) => ({ ...p, side: 1 }))];
	const terrain = {};
	for (const t of run.tiles) if (t.x < w && t.y < h) terrain[t.y * w + t.x] = { k: t.k, side: 0 };
	const items = run.gambits.filter((g) => Object.keys(ITEMS[g.k]).some((h2) => h2 !== 'run' && typeof ITEMS[g.k][h2] === 'function')).map((g) => g.k);
	run.match = E.newMatch({
		rules: { ...RULESETS.gambit, id: 'gambit', w, h, ...(lad(run, 2) ? { drops: { rows: [0] } } : {}), ...(lad(run, 3) || lad(run, 5) ? { crumble: { at: lad(run, 5) ? 4 : RULESETS.gambit.crumble.at, fall: lad(run, 3) ? 3 : RULESETS.gambit.crumble.fall } } : {}) }, setup, first: lad(run, 3) ? 1 : 0, seed: rng(run, 'match:' + gameKey(run) + ':' + run.strikes).next(), terrain,   // (ladder 2: land on row 1 only; 3: 3 squares fall, they move first; 5: crumbling after 4)
		reserve: [stock.map((p) => ({ type: p.type, mods: { ...p.mods, rid: p.rid } })), []],
		items: [items, run.boss && Object.keys(boss).some((h2) => typeof boss[h2] === 'function') ? [run.boss] : []],
		vars: [{ gold: 0, waits: sum(run, 'waits') }, {}], cap: [capOf(run), 99], locked: [B.lock ? 1 : 0, 0], stockMax: [stockOf(run), 0],
	});
	run.phase = 'match';
	if (run.match.result) settle(run);   // (a game that begins over: you stuck at once)
	return run;
}
/** A game over: a stalemate (a strike, and the formation again), a loss (the run ends), or a win (the payout, the shop). */
function settle(run) {
	const m = run.match, res = m.result;
	run.match = null;
	if (res.winner === -1) {
		run.strikes++;
		if (run.strikes >= strikesOf(run)) { run.phase = 'lost'; run.last = { won: false, why: strikesOf(run) === 3 ? 'three stalemates' : 'two stalemates' }; return; }
		run.last = { won: false, why: 'stalemate', strikes: run.strikes, again: true };
		enterFormation(run, true);
		return;
	}
	if (res.winner === 1) { run.phase = 'lost'; run.last = { won: false, why: res.why }; return; }
	// what came through: your pieces on the board and in the Stock (not ghosts); what a game made of them goes back
	const keepPromo = has(run, 'permanentPromo'), byRid = new Map(run.roster.map((p) => [p.rid, p])), next = [];
	const back = (type, mods) => {
		const md = { ...mods }, rid = md.rid;
		if (md.phantom) return;
		let t = type;
		if (t === 'gpn') t = 'gp';
		if (md.promoted && !keepPromo) t = 'gp';
		delete md.promoted; delete md.golden; delete md.rid; delete md.elite; delete md.stasis;
		const old = rid && byRid.get(rid);
		next.push({ rid: old ? rid : 0, type: t, mods: md, at: old ? old.at : null });
		if (old) byRid.delete(rid);
	};
	let golden = 0;
	for (const p of Object.values(m.pieces)) if (p.side === 0) { if (p.mods.golden && !p.mods.phantom) golden++; back(p.type, p.mods); }
	for (const r of m.reserve[0]) back(E.resType(r), typeof r === 'string' ? {} : r.mods);
	for (const p of next) if (!p.rid) p.rid = run.nextRid++;
	// (a piece in the Stock keeps no cell; a survivor keeps the cell it set out from, if it had one)
	const seen = new Set();
	for (const p of next) { const key = p.at ? p.at.join() : ''; if (p.at && seen.has(key)) p.at = null; if (p.at) seen.add(key); }
	run.roster = next.slice(0, capOf(run) + stockOf(run));
	// the payout
	const lines = [['Win reward', GRUN.REWARD(run.game)]];
	const caps = m.taken[0].length;
	if (caps) lines.push(['Pieces taken', caps * GRUN.PER_CAPTURE]);
	const interest = Math.min(GRUN.INTEREST.max, Math.floor(Math.max(0, run.money) / (lad(run, 1) ? 15 : GRUN.INTEREST.per)));   // (ladder 1: $1 for every $15)
	if (interest) lines.push(['Interest', interest]);
	if (golden) lines.push(['Golden pieces', golden * GRUN.GOLDEN]);
	if (m.vars[0].gold) lines.push(['Gambits', m.vars[0].gold]);
	for (const g of run.gambits) { const R = run$(g.k); if (R.gameEnd) { const v = R.gameEnd(run, m); if (v) lines.push([ITEMS[g.k].name, v]); } }
	const total = lines.reduce((a, l) => a + l[1], 0);
	run.money = Math.max(0, run.money + total);
	// gambits: the broken ones go; the growing ones grow; what a game owes you in gambits comes
	m.items[0].forEach((sl) => { if (sl.vars.broken) { const i = run.gambits.findIndex((g) => g.k === sl.k); if (i >= 0) run.gambits.splice(i, 1); } });
	for (const g of run.gambits) { const p = run$(g.k).sellPlus; if (p) g.plus = (g.plus || 0) + p; }
	for (let i = 0; i < (m.vars[0].gambits || 0); i++) randomGambit(run, 'blood:' + gameKey(run) + ':' + i);
	if (lad(run, 4)) { for (const g of run.gambits) g.age = (g.age || 0) + 1; run.gambits = run.gambits.filter((g) => g.age < 5); }   // (ladder 4: gambits fade after 5 games)
	run.won++;
	if (isBoss(run)) { run.bosses++; run.strikes = 0; }
	run.last = { won: true, why: res.why, lines, total };
	if (isBoss(run) && run.stage >= GRUN.STAGES && !run.endless) { run.phase = 'won'; return; }
	run.phase = 'shop'; run.rerolls = 0; run.sold = 0;
	run.shop = { items: shopItems(run), tokens: shopTokens(run) };
}
function nextGame(run) {
	run.game++;
	if (run.game > GRUN.GAMES) { run.game = 1; run.stage++; }
	enterFormation(run);
	return run;
}

// ---------------------------------------------------------------- the shop
export const rerollCost = (run) => GRUN.REROLL + GRUN.REROLL_STEP * run.rerolls;
const owned = (run, k) => run.gambits.some((g) => g.k === k);
function pickGambit(run, r, rarity, not = []) {
	const pool = Object.keys(GAMBITS).filter((k) => GAMBITS[k].rarity === rarity && !owned(run, k) && !not.includes(k));
	return pool.length ? r.pick(pool) : null;
}
function rollRarity(run, r, legendary) {
	const rs = Object.keys(GRARITY).filter((k) => k !== 'legendary' || legendary);
	return rs[r.weighted(rs.map((k) => GRARITY[k].weight))];
}
function shopItems(run) {
	const r = rng(run, `shop:${gameKey(run)}:${run.rerolls}`), out = [], leg = has(run, 'legendary');
	for (let i = 0; i < 2; i++) { const k = pickGambit(run, r, rollRarity(run, r, leg), out.map((o) => o.key)); if (k) out.push({ what: 'gambit', key: k, price: dear(run, GAMBITS[k].price) }); else out.push(null); }
	for (let i = 0; i < 1 + sum(run, 'pieces'); i++) { const t = noQueen(run, wheel(r)); out.push({ what: 'piece', type: t, price: dear(run, priceOf(t)) }); }
	return out;
}
function shopTokens(run) {
	const r = rng(run, `tokens:${gameKey(run)}`), keys = Object.keys(GRUN.TOKENS), n = 3 + sum(run, 'tokens'), out = [];
	for (let i = 0; i < n; i++) out.push(keys[r.int(keys.length)]);
	if (out.every((k) => k === out[0])) out[out.length - 1] = keys[(keys.indexOf(out[0]) + 1 + r.int(keys.length - 1)) % keys.length];   // (never all the same kind)
	return out.map((k) => ({ what: 'token', key: k, price: dear(run, GRUN.TOKENS[k].price) }));
}
function canBuy(run, o) {
	if (run.money < o.price) return false;
	if (o.what === 'gambit') return run.gambits.length < GRUN.SLOTS && !owned(run, o.key);
	return run.roster.length < capOf(run) + stockOf(run);
}
function gainOffer(run, o) {
	if (o.what === 'gambit') { if (run.gambits.length < GRUN.SLOTS && !owned(run, o.key)) run.gambits.push({ k: o.key }); }
	else if (o.what === 'piece') addPiece(run, o.type, o.mods);
}
/** The gambits that react to a purchase. */
function bought(run, o) {
	const r = rng(run, `buy:${gameKey(run)}:${run.log.length}`);
	for (const g of run.gambits.slice()) { const f = run$(g.k).onBuy; if (f) for (const x of f(run, o, r) || []) gainOffer(run, x); }
}
function openToken(run, key) {
	const T = GRUN.TOKENS[key], r = rng(run, `token:${gameKey(run)}:${run.log.length}`);
	let offers = [];
	if (key === 'gambit') { const rar = rollRarity(run, r, true); for (let i = 0; i < 3; i++) { const k = pickGambit(run, r, rar, offers.map((o) => o.key)); if (k) offers.push({ what: 'gambit', key: k }); } run.token = { kind: 'gambit', rarity: rar, offers }; }
	else if (key.startsWith('piece')) { for (let i = 0; i < T.n; i++) offers.push({ what: 'piece', type: noQueen(run, wheel(r)) }); run.token = { kind: 'piece', offers }; }
	else { const pool = GRUN.TILES.slice(); r.shuffle(pool); offers = pool.slice(0, T.n); run.token = { kind: 'tile', offers }; }
	run.phase = 'token';
	return run;
}
function randomGambit(run, stream) {
	if (run.gambits.length >= GRUN.SLOTS) return;
	const r = rng(run, stream), k = pickGambit(run, r, rollRarity(run, r, false));
	if (k) run.gambits.push({ k });
}
export const sellPiece = (p) => (p.mods && p.mods.phantom ? 0 : Math.floor(priceOf(p.type) / 2));
export const sellGambit = (g) => Math.floor(GAMBITS[g.k].price / 2) + (g.plus || 0);
export const starsFor = (run) => run.starsWon ?? run.won * GRUN.STARS.MATCH + run.bosses * GRUN.STARS.BOSS + (run.phase === 'won' ? GRUN.STARS.WIN : 0);
export const boardSize = size;
