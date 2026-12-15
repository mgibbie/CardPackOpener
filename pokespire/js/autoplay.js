// pokespire/js/autoplay.js — a simple player for Pokespire's combats: it tries each card it may play now and keeps the
// one that leaves the best-looking state, until nothing beats ending the turn. tools/pokespire_sim.mjs uses it to tune
// health (Plans/POKESPIRE_PLAN.md section 5), and the tests use it to pin that tuning. It plays plainly (it never plans a
// turn ahead and undervalues Skills), so the win rates it finds are a floor for a real player's.
import { act, legal, view, CARD } from './combat.js';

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

/**
 * A plain player for a whole run (pokespire/js/run.js): fights with choose(), catches while the team has room, takes the
 * first card offered, equips what it finds, heals at a Pokemon Center when hurt, and otherwise picks at random (from r,
 * a function giving numbers in [0, 1), so a run plays the same way each time).
 */
export function chooseRun(R, legalRun, r) {
	const L = legalRun(R);
	const any = (t) => L.filter((a) => a.t === t);
	const one = (list) => list[Math.floor(r() * list.length)];
	switch (R.phase) {
		case 'combat': return { t: 'fight', a: choose(R.combat) };
		case 'starter': return one(L);
		case 'map': {
			const eq = any('equip').find((a) => !R.team[a.m].item);
			return eq || one(any('go'));
		}
		case 'reward': {
			const eq = any('equip').find((a) => !R.team[a.m].item);
			if (eq) return eq;
			if (any('takeBoss').length) return any('takeBoss')[0];
			if (any('takeKey').length) return any('takeKey')[0];
			if (any('takeItem').length) return any('takeItem')[0];
			const c = any('catch').filter((a) => a.release == null);
			if (c.length && r() < 0.6) return c[0];
			if (any('take').length) return any('take')[0];
			return { t: 'done' };
		}
		case 'rest': {
			if (!any('heal').length) return { t: 'leave' };   // (S6: a key item may forbid resting)
			if (R.team.some((m) => m.hp < m.maxHp * 0.7)) return { t: 'heal' };
			// (S3: in good health it upgrades its dearest attack, the first such; where no card can be upgraded it does as it did)
			const ups = any('upgrade');
			if (ups.length) { const worth = (a) => { const c = CARD.get(R.team[a.m].deck[a.k]); return (c.kind === 'attack' ? 10 : 0) + (Number.isFinite(c.cost) ? c.cost : 2); }; return ups.reduce((b, a) => (worth(a) > worth(b) ? a : b)); }
			return any('forget').length ? one(any('forget')) : { t: 'heal' };
		}
		case 'shop': { const b = any('buy'); return b.length && r() < 0.7 ? one(b) : { t: 'leave' }; }
		case 'event': return one(L);
		case 'grass': { const c = any('catch').filter((a) => a.release == null); return c.length ? c[0] : { t: 'leave' }; }
	}
	return L[0];
}
