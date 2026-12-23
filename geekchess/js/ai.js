// geekchess/js/ai.js — Geek Chess's opponent (Plans/GEEK_CHESS_PLAN.md stage 2). It searches the engine's OWN rules (the
// Passant lesson: an outside chess engine can not know a game's items and squares), so it understands every piece,
// square, item and ending the content defines.
//
//   choose(state, { level, seed, nodes? }) -> an action from actions(state)
//
// Alpha-beta over the engine's pseudo-legal actions: a move that lets your own royal be taken loses there, so the search
// needs no legality test below its root (the root's choices are the legal ones). A turn of several action slots is
// searched as it is: while the same side acts, the same side maximises. Quiescence on captures past the horizon. Bounded
// by a NODE budget, not a clock, so the same position, level and seed always give the same move (spectating, tests).
// Chance in the search: the copies draw from a stream derived from the match's, so the AI never sees the match's real
// future rolls. Levels add deliberate, seeded slips.
import { actions, pseudoActions, searchAct, inCheck, copyState, resType } from './engine.js';
import { PIECES } from './content/pieces.js';
import { Rng, mix } from '../../site/plat/rng.js';

export const LEVELS = Object.freeze([
	{ name: 'Novice', depth: 1, quiesce: 0, slip: 35, nodes: 4000 },
	{ name: 'Casual', depth: 2, quiesce: 1, slip: 15, nodes: 12000 },
	{ name: 'Club', depth: 3, quiesce: 1, slip: 5, nodes: 30000 },
	{ name: 'Master', depth: 4, quiesce: 1, slip: 0, nodes: 60000 },
]);
const WIN = 1000000;
/** A buy-phase action (a deploy, a skip) is half a turn: the search does not count it as a ply of its depth. */
const free = (a) => a.k === 'deploy' || a.k === 'skip';
const QDEPTH = 4;

/** How good the position is for `me`, in hundredths of a pawn. */
export function evaluate(s, me) {
	if (s.result) return s.result.winner === -1 ? 0 : s.result.winner === me ? WIN : -WIN;
	let v = 0;
	const cx = (s.w - 1) / 2, cy = (s.h - 1) / 2;
	for (const id in s.pieces) {
		const p = s.pieces[id], def = PIECES[p.type], sign = p.side === me ? 1 : -1;
		let pv = def.value * 100;
		if (!def.royal) {
			const x = p.sq % s.w, y = (p.sq - x) / s.w;
			pv += Math.round((Math.max(s.w, s.h) / 2 - Math.max(Math.abs(x - cx), Math.abs(y - cy))) * 4);   // a little for the middle
			if (def.promotes) pv += (p.side === 0 ? y : s.h - 1 - y) * 6;   // a pawn nearer its promotion
		}
		if (p.status.frozen) pv -= 40;
		v += sign * pv;
	}
	for (const side of [0, 1]) for (const t of s.reserve[side]) v += (side === me ? 1 : -1) * PIECES[resType(t)].value * 90;   // a piece in hand
	v += ((s.vars[me].gold || 0) - (s.vars[1 - me].gold || 0)) * 15;
	return v;
}
const royalTaken = (s) => s.rules.check && [0, 1].some((side) => s.royals0[side] && !Object.values(s.pieces).some((p) => p.side === side && PIECES[p.type].royal));
/** Captures first, the most valuable victim by the least valuable taker; then promotions; then the rest. */
function order(s, list, best) {
	const score = (a) => {
		if (best && sameAct(a, best)) return 1e9;
		let v = 0;
		if (a.cap) { const q = s.pieces[a.cap], p = s.pieces[a.id]; v += 10000 + (q ? PIECES[q.type].value * 100 + (PIECES[q.type].royal ? 100000 : 0) : 0) - (p ? PIECES[p.type].value : 0); }
		if (a.promo) v += 5000 + PIECES[a.promo].value * 100;
		if (a.k === 'drop') v += 50;
		return v;
	};
	return list.map((a) => [score(a), a]).sort((x, y) => y[0] - x[0]).map((x) => x[1]);
}
const sameAct = (a, b) => a.k === b.k && a.id === b.id && a.from === b.from && a.to === b.to && a.capSq === b.capSq && a.promo === b.promo && a.type === b.type;

/** Chooses the side to act's action. */
export function choose(state, { level = 2, seed = 1, nodes } = {}) {
	const L = LEVELS[Math.max(0, Math.min(LEVELS.length - 1, level))];
	const legal = actions(state);
	if (legal.length <= 1) return legal[0] || null;
	const me = state.side;
	const root = copyState(state);
	root.rng = mix(state.rng, 0x5eed) >>> 0;   // (the search's chance is not the match's)
	const ctx = { me, nodes: 0, budget: nodes || L.nodes, quiesce: L.quiesce, out: false };
	let scored = legal.map((a) => ({ a, v: 0 })), best = null;
	for (let d = 1; d <= L.depth; d++) {
		const round = [];
		let alpha = -Infinity;
		for (const a of order(root, scored.map((x) => x.a), best)) {
			const child = searchAct(root, a);
			// a root move that leaves the other side with nothing to do is mate or stalemate, at any depth (the search's
			// leaves do not look for it); otherwise a level that slips needs every root move's true value (a slip must not be
			// a blunder): a full window; else alpha-beta
			const stuck = !child.result && child.side !== me && !actions(child).length;
			const v = stuck ? noMoves(child, ctx) : search(child, d - (free(a) ? 0 : 1), L.slip || alpha === -Infinity ? -Infinity : alpha - 1, Infinity, ctx);
			round.push({ a, v });
			if (v > alpha) alpha = v;
			if (ctx.out) break;
		}
		if (ctx.out && round.length < scored.length) {   // a cut-off round: keep what it searched over the last full round
			const seen = new Set(round.map((r) => key(r.a)));
			for (const r of scored) if (!seen.has(key(r.a))) round.push({ a: r.a, v: r.v - 1 });
		}
		round.sort((x, y) => y.v - x.v);
		scored = round;
		best = scored[0].a;
		if (ctx.out || Math.abs(scored[0].v) >= WIN - 100) break;
	}
	// a slip, by the level and the seed: sometimes take a lesser move that does not throw the game away
	const rng = new Rng(mix(seed >>> 0, state.ply + 1));
	if (L.slip && rng.chance(L.slip, 100)) {
		const ok = scored.filter((x) => x.v > scored[0].v - 250 && x.v > -WIN + 100);
		if (ok.length > 1) return ok[1 + rng.int(ok.length - 1)].a;
	}
	return scored[0].a;
}
const key = (a) => `${a.k}${a.id}:${a.from}-${a.to}x${a.capSq}=${a.promo}${a.type}`;

function search(s, depth, alpha, beta, ctx) {
	ctx.nodes++;
	if (ctx.nodes >= ctx.budget) ctx.out = true;
	const max = s.side === ctx.me;
	if (s.result || royalTaken(s)) return terminal(s, ctx);
	if (depth <= 0 || ctx.out) return ctx.quiesce ? quiesce(s, alpha, beta, ctx, QDEPTH) : evaluate(s, ctx.me);
	const list = order(s, pseudoActions(s));
	if (!list.length) return noMoves(s, ctx);
	let best = max ? -Infinity : Infinity, any = false;
	for (const a of list) {
		const child = searchAct(s, a);
		const v = search(child, depth - (free(a) ? 0 : 1), alpha, beta, ctx);
		if (!(royalTaken(child) && ownRoyalLost(child, s.side))) any = true;
		if (max) { if (v > best) best = v; if (v > alpha) alpha = v; } else { if (v < best) best = v; if (v < beta) beta = v; }
		if (alpha >= beta) break;
	}
	if (!any && s.rules.check) return noMoves(s, ctx);   // every move loses the royal: mate or stalemate
	return best;
}
const ownRoyalLost = (s, side) => s.royals0[side] && !Object.values(s.pieces).some((p) => p.side === side && PIECES[p.type].royal);
function terminal(s, ctx) {
	if (s.result) return s.result.winner === -1 ? 0 : evaluate(s, ctx.me) + (s.result.winner === ctx.me ? -s.ply : s.ply);   // (a quicker win, a slower loss)
	for (const side of [0, 1]) if (ownRoyalLost(s, side)) return (side === ctx.me ? -WIN : WIN) + (side === ctx.me ? s.ply : -s.ply);
	return evaluate(s, ctx.me);
}
function noMoves(s, ctx) {
	const side = s.side, R = s.rules;
	if (R.check && inCheck(s, side)) return (side === ctx.me ? -WIN : WIN) + (side === ctx.me ? s.ply : -s.ply);
	const r = R.stalemate === 'lose' ? 1 - side : R.stalemate === 'win' ? side : -1;
	return r === -1 ? 0 : r === ctx.me ? WIN - s.ply : -WIN + s.ply;
}
/** Past the horizon, only captures, until it is quiet (the side to act may also stand pat). */
function quiesce(s, alpha, beta, ctx, depth) {
	ctx.nodes++;
	const max = s.side === ctx.me, stand = evaluate(s, ctx.me);
	if (depth <= 0 || ctx.nodes >= ctx.budget * 2) return stand;
	if (max) { if (stand >= beta) return stand; if (stand > alpha) alpha = stand; } else { if (stand <= alpha) return stand; if (stand < beta) beta = stand; }
	let best = stand;
	for (const a of order(s, pseudoActions(s).filter((x) => x.cap))) {
		const child = searchAct(s, a);
		const v = royalTaken(child) || child.result ? terminal(child, ctx) : quiesce(child, alpha, beta, ctx, depth - 1);
		if (max) { if (v > best) best = v; if (v > alpha) alpha = v; } else { if (v < best) best = v; if (v < beta) beta = v; }
		if (alpha >= beta) break;
	}
	return best;
}
