// geekchess/js/run.js — the PASSANT-LIKE RUN (Plans/GEEK_CHESS_PLAN.md stage 4): a ladder of matches with a shop between them.
// Pure and deterministic: a run is plain JSON, every random thing comes from a named stream of its seed, and its action log
// replays it (the matches' actions, both sides', included). The numbers follow Passant's (the owner's study, 2026-12-22):
//   5 stages, each Round 1, Round 2 and a Boss. Before a round you pick STANDARD ($4) or CHALLENGING ($6), or SKIP it for a
//   pack (no reward, no shop); a boss pays $8 and carries a boss badge. Difficulty = the total value of the enemy's pieces
//   (its King not counted): 4 / 7 and 9 / 12 then boss 14 in stage 1, up to boss 53 in stage 5. Lose a match: the run ends.
//   Your army is a 2 x 8 setup board; what a match takes from it comes back after (your army is what you own).
//   The shop: 3 pieces, 2 badges, 2 coins; a reroll costs $2, +1 each time, back to $2 the next shop; an emergency pawn $2;
//   sell anything for half its price (rounded down). Badges: 4 slots; coins: 4.
//
//   newRun({ seed })  -> run              runActions(run) -> the run-level actions open now (not the match's moves)
//   runAct(run, a)    -> the next run      a: { k: 'pick', kind } | { k: 'move', a } (a match action) | { k: 'buy', i }
//                         | { k: 'sell', what: 'piece'|'badge'|'coin', i } | { k: 'reroll' } | { k: 'pawn' } | { k: 'next' }
//                         | { k: 'pack', i } (-1: take nothing) | { k: 'arrange', from: [x, y], to: [x, y] } | { k: 'resign' }
//   replayRun({ seed, log }) -> the run after it
import * as E from './engine.js';
import { PIECES } from './content/pieces.js';
import { ITEMS, SHOP_BADGES, RARITY, priceOf } from './content/items.js';
import { COINS } from './content/coins.js';
import { BOSSES } from './content/bosses.js';
import { streams } from '../../site/plat/rng.js';

export const RUN_REV = 1;
export const RUN = Object.freeze({
	STAGES: 5, START_MONEY: 6, REWARD: { standard: 4, challenging: 6, boss: 8 }, REROLL: 2, EMERGENCY: 2, BADGES: 4, COINS: 4, CELLS: 16,
	// difficulty targets by stage (Passant's, as seen): round 1 standard / challenging, round 2, the boss
	R1: [[4, 7], [18, 22], [29, 34], [38, 44], [49, 52]], R2: [[9, 12], [24, 26], [33, 38], [42, 46], [50, 55]], BOSS: [14, 26, 35, 44, 53],
	// a shop's piece rarity by stage (Passant's table): chance in 100 of levels 0..4
	SHOP_LEVEL: [[90, 8, 2, 0, 0], [70, 20, 8, 2, 0], [50, 30, 15, 5, 0], [40, 30, 20, 8, 2], [30, 30, 20, 10, 10]],
	POOLS: [['P', 'N', 'B'], ['R', 'squire', 'camel', 'archer'], ['mitre', 'archer'], ['Q', 'archbishop'], ['amazon', 'chancellor']],
	PACK: 3,
});
const START = [['K', 4, 0], ['B', 2, 0], ['N', 6, 0], ...[1, 2, 3, 4, 5, 6].map((x) => ['P', x, 1])];

// ---------------------------------------------------------------- the run
export function newRun({ seed = 1 } = {}) {
	const run = {
		rev: RUN_REV, seed: seed >>> 0, stage: 1, round: 1, phase: 'select', money: RUN.START_MONEY,
		roster: START.map(([type, x, y]) => ({ type, x, y, mods: {} })), badges: [], coins: [],
		offers: null, kind: null, boss: null, match: null, shop: null, pack: null, sold: 0, rerolls: 0, won: 0, log: [], last: null,
	};
	run.offers = roundOffers(run);
	return run;
}
const rng = (run, name) => streams(run.seed)(name);
const roundKey = (run) => `${run.stage}:${run.round}`;
const isBoss = (run) => run.round === 3;

/** The choices before a round: Standard and Challenging (and Skip), or the Boss. */
function roundOffers(run) {
	const st = run.stage - 1;
	if (isBoss(run)) {
		const r = rng(run, 'boss:' + run.stage), boss = BOSSES[r.int(BOSSES.length)];
		return { boss: { kind: 'boss', army: army(run, RUN.BOSS[Math.min(st, 4)] + 9 * Math.max(0, st - 4), 'boss', boss), badge: boss.key, reward: RUN.REWARD.boss } };
	}
	const [s, c] = (run.round === 1 ? RUN.R1 : RUN.R2)[Math.min(st, 4)];
	return { standard: { kind: 'standard', army: army(run, s, 'standard'), reward: RUN.REWARD.standard }, challenging: { kind: 'challenging', army: army(run, c, 'challenging'), reward: RUN.REWARD.challenging }, skip: { kind: 'skip' } };
}
/** An enemy army worth `target` (its King not counted), from a named stream: pawns on its 7th rank, the rest on its 8th. */
export function army(run, target, kind, boss = null) {
	const r = rng(run, `army:${roundKey(run)}:${kind}`), out = [{ type: 'K', x: 4, y: 7 }];
	const st = run.stage - 1, pool = ['P', 'N', 'B', 'R', ...(st >= 1 ? ['camel', 'archer'] : []), ...(st >= 2 ? ['Q', 'mitre'] : []), ...(st >= 3 ? ['archbishop', 'chancellor'] : [])];
	const back = [0, 1, 2, 3, 5, 6, 7], front = [0, 1, 2, 3, 4, 5, 6, 7];
	r.shuffle(back); r.shuffle(front);
	if (boss && boss.army) boss.army(out, back, front);   // (a boss's own pieces first: a second King, a Vampire ...)
	let left = target - out.reduce((a, p) => a + (PIECES[p.type].royal ? 0 : PIECES[p.type].value), 0);
	for (let guard = 0; left > 0 && guard < 60; guard++) {
		const fit = pool.filter((t) => PIECES[t].value <= left && (t === 'P' ? front.length || back.length : back.length || front.length));
		if (!fit.length) break;
		const big = fit.filter((t) => PIECES[t].value >= Math.min(5, left / 3));   // (bigger armies lean on bigger pieces)
		const t = big.length && r.chance(2, 3) ? r.pick(big) : r.pick(fit);
		const row = t === 'P' ? (front.length ? front : back) : back.length ? back : front;
		const x = row.shift(), y = row === front ? 6 : 7;
		out.push({ type: t, x, y });
		left -= PIECES[t].value;
	}
	return out;
}
export const difficulty = (armyList) => armyList.reduce((a, p) => a + (PIECES[p.type].royal ? 0 : PIECES[p.type].value), 0);

/** The run-level actions open now. */
export function runActions(run) {
	if (run.phase === 'select') return isBoss(run) ? [{ k: 'pick', kind: 'boss' }] : [{ k: 'pick', kind: 'standard' }, { k: 'pick', kind: 'challenging' }, { k: 'pick', kind: 'skip' }];
	if (run.phase === 'pack') return [...run.pack.map((_, i) => ({ k: 'pack', i })), { k: 'pack', i: -1 }];
	if (run.phase === 'shop') {
		const out = [{ k: 'next' }];
		run.shop.offers.forEach((o, i) => { if (o && canBuy(run, o)) out.push({ k: 'buy', i }); });
		if (run.money >= rerollCost(run)) out.push({ k: 'reroll' });
		if (run.money >= RUN.EMERGENCY && freeCell(run)) out.push({ k: 'pawn' });
		run.roster.forEach((p, i) => { if (!PIECES[p.type].royal) out.push({ k: 'sell', what: 'piece', i }); });
		run.badges.forEach((_, i) => out.push({ k: 'sell', what: 'badge', i }));
		run.coins.forEach((_, i) => out.push({ k: 'sell', what: 'coin', i }));
		return out;
	}
	return [];
}

/** The next run after an action (the given run is untouched). */
export function runAct(prev, a) {
	const run = clone(prev);
	run.log.push(a);
	if (a.k === 'move') return matchMove(run, a.a);
	if (a.k === 'arrange') return arrange(run, a.from, a.to);
	if (a.k === 'resign') { if (run.phase !== 'match') throw new Error('no match on'); run.phase = 'lost'; run.coins = run.match.coins[0].slice(); run.last = { won: false, why: 'resigned' }; run.match = null; return run; }
	const ok = runActions(prev).some((x) => x.k === a.k && x.kind === a.kind && x.i === a.i && x.what === a.what);
	if (!ok) throw new Error('not now: ' + JSON.stringify(a));
	if (a.k === 'pick') return pick(run, a.kind);
	if (a.k === 'pack') { if (a.i >= 0) gain(run, run.pack[a.i]); run.pack = null; return advance(run); }
	if (a.k === 'buy') { const o = run.shop.offers[a.i]; run.money -= o.price; gain(run, o); run.shop.offers[a.i] = null; return run; }
	if (a.k === 'reroll') { run.money -= rerollCost(run); run.rerolls++; run.shop.offers = shopOffers(run); return run; }
	if (a.k === 'pawn') { run.money -= RUN.EMERGENCY; gain(run, { what: 'piece', type: 'P' }); return run; }
	if (a.k === 'sell') { run.money += sellValue(run, a.what, a.i); run.sold++; (a.what === 'piece' ? run.roster : a.what === 'badge' ? run.badges : run.coins).splice(a.i, 1); return run; }
	if (a.k === 'next') { run.shop = null; return advance(run); }
	throw new Error('unknown run action ' + a.k);
}
/** A run's copy: everything but the match, which is shared (the engine never changes a match in place: act() makes a new one). */
const clone = (o) => { const { match, ...rest } = o; const c = structuredClone(rest); c.match = match; return c; };

function pick(run, kind) {
	if (kind === 'skip') { run.pack = packOffers(run); run.phase = 'pack'; run.offers = null; return run; }
	const o = kind === 'boss' ? run.offers.boss : run.offers[kind];
	run.kind = kind; run.boss = o.badge || null;
	const setup = [...run.roster.map((p) => ({ type: p.type, side: 0, x: p.x, y: p.y, mods: p.mods })), ...o.army.map((p) => ({ ...p, side: 1 }))];
	const mine = run.badges.filter((k) => !ITEMS[k].run || Object.keys(ITEMS[k]).some((h) => h !== 'run' && typeof ITEMS[k][h] === 'function'));
	run.match = E.newMatch({ rules: 'passant', setup, seed: rng(run, 'match:' + roundKey(run)).next(), items: [mine, run.boss ? [run.boss] : []], coins: [run.coins.slice(), []], vars: [{ gold: 0 }, {}] });
	run.phase = 'match'; run.offers = null;
	return run;
}
function matchMove(run, a) {
	if (run.phase !== 'match') throw new Error('no match on');
	run.match = E.act(run.match, a);
	if (run.match.result) settle(run);
	return run;
}
/** A match over: the reward, what the badges and pieces add, what was used; then the shop, or the end. */
function settle(run) {
	const m = run.match, won = m.result.winner === 0;
	run.coins = m.coins[0].slice();   // (coins used in the match are gone)
	if (!won) { run.phase = 'lost'; run.last = { won: false, why: m.result.why }; return; }
	const mine = Object.values(m.pieces).filter((p) => p.side === 0);
	const lines = [[`${run.kind[0].toUpperCase()}${run.kind.slice(1)} reward`, RUN.REWARD[run.kind]]];
	const golden = mine.filter((p) => p.mods.golden).length, merc = mine.filter((p) => p.mods.mercenary).length;
	if (golden) lines.push(['Golden pieces', golden]);
	if (merc) lines.push(['Mercenaries', -merc]);
	if (m.vars[0].gold) lines.push(['Badges', m.vars[0].gold]);
	for (const k of run.badges) { const R = ITEMS[k].run; if (R && R.roundEnd) { const g = R.roundEnd(run); if (g) lines.push([ITEMS[k].name, g]); } }
	const total = Math.max(0, lines.reduce((a, l) => a + l[1], 0));
	run.money += total;
	for (const t of m.vars[0].recruits || []) gain(run, { what: 'piece', type: t });
	run.won++;
	run.last = { won: true, why: m.result.why, lines, total };
	run.match = null;
	if (isBoss(run) && run.stage >= RUN.STAGES) { run.phase = 'won'; return; }
	run.phase = 'shop'; run.sold = 0; run.rerolls = 0;
	run.shop = { offers: null }; run.shop.offers = shopOffers(run);
}
function advance(run) {
	run.round++;
	if (run.round > 3) { run.round = 1; run.stage++; }
	run.phase = 'select'; run.kind = null; run.boss = null;
	run.offers = roundOffers(run);
	return run;
}

// ---------------------------------------------------------------- the shop
const has = (run, k) => run.badges.includes(k);
export const rerollCost = (run) => (run.badges.some((k) => ITEMS[k].run && ITEMS[k].run.rerollStart !== undefined) ? 0 : RUN.REROLL) + run.rerolls;
function shopOffers(run) {
	const r = rng(run, `shop:${roundKey(run)}:${run.rerolls}`), lvl = RUN.SHOP_LEVEL[Math.min(run.stage - 1, 4)];
	const pieces = [0, 1, 2].map(() => { let roll = r.int(100), L = 0; while (roll >= lvl[L]) { roll -= lvl[L]; L++; } const type = r.pick(RUN.POOLS[L]); return { what: 'piece', type, price: PIECES[type].value, mods: {} }; });
	const pool = SHOP_BADGES.filter((k) => !has(run, k)), badges = [];
	for (let i = 0; i < 2 && pool.length; i++) { const k = pool.splice(r.weighted(pool.map((b) => RARITY[ITEMS[b].rarity].weight)), 1)[0]; badges.push({ what: 'badge', key: k, price: priceOf(k) }); }
	const coinKeys = Object.keys(COINS), coins = [0, 1].map(() => { const k = r.pick(coinKeys); return { what: 'coin', key: k, price: COINS[k].price }; });
	return [...badges, ...coins, ...pieces];
}
function packOffers(run) {
	const r = rng(run, 'pack:' + roundKey(run)), lvl = RUN.SHOP_LEVEL[Math.min(run.stage, 4)], out = [];
	for (let i = 0; i < RUN.PACK; i++) {
		const t = r.int(100);
		if (t < 70) { let roll = r.int(100), L = 0; while (roll >= lvl[L]) { roll -= lvl[L]; L++; } out.push({ what: 'piece', type: r.pick(RUN.POOLS[L]), mods: {} }); }
		else if (t < 85) { const pool = SHOP_BADGES.filter((k) => !has(run, k) && !out.some((o) => o.key === k)); if (pool.length) out.push({ what: 'badge', key: r.pick(pool) }); else out.push({ what: 'coin', key: r.pick(Object.keys(COINS)) }); }
		else out.push({ what: 'coin', key: r.pick(Object.keys(COINS)) });
	}
	return out;
}
const freeCell = (run) => { for (let y = 1; y >= 0; y--) for (let x = 0; x < 8; x++) if (!run.roster.some((p) => p.x === x && p.y === y)) return [x, y]; return null; };
function canBuy(run, o) {
	if (run.money < o.price) return false;
	if (o.what === 'piece') return !!freeCell(run);
	if (o.what === 'badge') return run.badges.length < RUN.BADGES && !has(run, o.key);
	return run.coins.length < RUN.COINS;
}
/** Something gained (bought, from a pack, recruited): into the army, the badge slots or the coin slots, if there is room. */
function gain(run, o) {
	if (o.what === 'piece') { const c = freeCell(run); if (c) run.roster.push({ type: o.type, x: c[0], y: c[1], mods: { ...(o.mods || {}) } }); }
	else if (o.what === 'badge') { if (run.badges.length < RUN.BADGES && !has(run, o.key)) run.badges.push(o.key); }
	else if (run.coins.length < RUN.COINS) run.coins.push(o.key);
}
export function sellValue(run, what, i) {
	const full = run.sold === 0 && run.badges.some((k) => ITEMS[k].run && ITEMS[k].run.fullSale);
	const price = what === 'piece' ? PIECES[run.roster[i].type].value : what === 'badge' ? priceOf(run.badges[i]) : COINS[run.coins[i]].price;
	return full ? price : Math.floor(price / 2);
}
/** Swaps two cells of the setup board (in a shop or before a round; a camel may not stand on the second rank). */
function arrange(run, from, to) {
	if (run.phase === 'match') throw new Error('not during a match');
	const ok = (c) => c[0] >= 0 && c[0] < 8 && (c[1] === 0 || c[1] === 1);
	if (!ok(from) || !ok(to)) throw new Error('off the setup board');
	const a = run.roster.find((p) => p.x === from[0] && p.y === from[1]), b = run.roster.find((p) => p.x === to[0] && p.y === to[1]);
	if (!a) throw new Error('nothing there');
	if ((a.type === 'camel' && to[1] === 1) || (b && b.type === 'camel' && from[1] === 1)) throw new Error('a camel may not stand on the second rank');
	a.x = to[0]; a.y = to[1];
	if (b) { b.x = from[0]; b.y = from[1]; }
	return run;
}

/** The run after its whole log (resume, replays). */
export function replayRun({ seed, log }) {
	let run = newRun({ seed });
	for (const a of log) run = runAct(run, a);
	return run;
}
