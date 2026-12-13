// pokespire/js/autoplay.js — a simple player for Pokespire's combats: it tries each card it may play now and keeps the
// one that leaves the best-looking state, until nothing beats ending the turn. tools/pokespire_sim.mjs uses it to tune
// health (Plans/POKESPIRE_PLAN.md section 5), and the tests use it to pin that tuning. It plays plainly (it never plans a
// turn ahead and undervalues Skills), so the win rates it finds are a floor for a real player's.
import { act, legal, view } from './combat.js';

/** How good S looks for your side. */
export function score(S) {
	if (S.phase === 'won') return 1e6;
	if (S.phase === 'lost') return -1e6;
	const v = view(S);
	const incoming = {};
	for (const u of v.units) if (u.side === 'foe' && u.intent && !u.fainted && !u.gone) for (const d of u.intent.dmg || []) incoming[d.uid] = (incoming[d.uid] || 0) + d.n * d.hits;
	let s = 0;
	for (const u of v.units) {
		const c = u.conds || {};
		if (u.side === 'foe') {
			if (u.fainted || u.gone) { s += 60; continue; }
			s += (u.maxHp - u.hp) * 2;
			s += 1.5 * ((c.burn || 0) + (c.poison || 0) + (c.toxic || 0) * 2) + 3 * ((c.weak || 0) + (c.vulnerable || 0)) + 4 * ((c.sleep || 0) + (c.freeze || 0) + (c.paralysis || 0) + (c.flinch || 0));
			s -= 2 * (c.strength || 0) + u.block * 0.5;
		} else {
			if (u.fainted) { s -= 200; continue; }
			s += u.hp * 1.5 + Math.min(u.block, incoming[u.uid] || 0) * 1.4 + 3 * ((c.strength || 0) + (c.dexterity || 0));
			s -= 2 * ((c.burn || 0) + (c.poison || 0) + (c.toxic || 0)) + 2 * ((c.weak || 0) + (c.vulnerable || 0) + (c.frail || 0));
		}
	}
	return s;
}

/** The action this player takes in S (a player turn). */
export function choose(S) {
	const acts = legal(S);
	let best = acts.find((a) => a.t === 'end') || acts[0], bestS = score(S);
	for (const a of acts) {
		if (a.t !== 'play') continue;
		let n;
		try { n = act(S, a); } catch (e) { continue; }
		const sc = score(n);
		if (sc > bestS) { bestS = sc; best = a; }
	}
	return best;
}

/** Play S out to its end with this player (at most maxActions actions). Returns { S, actions }. */
export function playOut(S, maxActions = 600) {
	const actions = [];
	while (S.phase === 'player' && actions.length < maxActions) {
		const a = choose(S);
		actions.push(a);
		S = act(S, a);
	}
	return { S, actions };
}
