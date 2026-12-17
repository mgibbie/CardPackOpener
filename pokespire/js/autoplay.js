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
	{ const pc = L.filter((a) => a.t === 'pickCard'); if (pc.length) return pc[Math.floor(r() * pc.length)]; }   // (rules 29: a key item asks which card: any)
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

// ---------------------------------------------------------------- S7: a better player, to tune against
// (Plans/POKESPIRE_SPIRE_PLAN.md, S7.) The plain player above is too weak to tune a game against: it never looks past the
// card in its hand. This one looks one turn ahead: it weighs where the turn would END (who would be knocked out by what
// the enemies show, what Block would be wasted, which enemy is nearly down), tries each card with each card that could
// follow it, and on the road it rests when hurt, keeps away from elites when weak and spends at Marts on key items
// first. It sees only what a player sees (view()): it never peeks at the deck's order or at the dice.

/** How good S looks if the turn ended here. */
export function scoreTurn(S) {
	if (S.phase === 'won') return 1e6;
	if (S.phase === 'lost') return -1e6;
	const v = view(S);
	const incoming = {};
	for (const u of v.units) if (u.side === 'foe' && u.intent && !u.fainted && !u.gone && !u.intent.asleep && !u.intent.frozen) for (const d of u.intent.dmg || []) incoming[d.uid] = (incoming[d.uid] || 0) + d.n * d.hits;
	let s = 0;
	for (const u of v.units) {
		const c = u.conds || {};
		if (u.side === 'foe') {
			if (u.fainted || u.gone) { s += 90; continue; }
			const gone = (u.maxHp - u.hp) / u.maxHp;
			s += (u.maxHp - u.hp) * 1.6 + gone * gone * 40;   // (finish what is nearly down)
			s += 1.6 * ((c.burn || 0) + (c.toxic || 0) * 2) + 0.9 * (c.poison || 0) * Math.min(4, c.poison || 0) + 4 * Math.min(3, c.weak || 0) + 5 * Math.min(3, c.vulnerable || 0) + 6 * ((c.sleep || 0) + (c.freeze || 0)) + 3 * ((c.paralysis || 0) + (c.flinch || 0));
			s -= 5 * (c.strength || 0) + Math.min(u.block, 20) * 0.6;
		} else {
			if (u.fainted) { s -= 320; continue; }
			const hit = Math.max(0, (incoming[u.uid] || 0) - u.block), left = u.hp - hit;
			if (left <= 0) { s -= 300; continue; }   // (it would be knocked out this turn)
			s += left * 2.2 + (left / u.maxHp < 0.3 ? -25 : 0);
			s += 7 * (c.strength || 0) + 5 * (c.dexterity || 0) + 3 * (c.plated || 0) + 6 * (c.buffer || 0) + 4 * (c.intangible || 0);
			s -= 2 * ((c.burn || 0) + (c.poison || 0) + (c.toxic || 0)) + 2 * ((c.weak || 0) + (c.frail || 0)) + 3 * (c.vulnerable || 0);
			s += (u.charges || []).length * 4;
		}
	}
	return s;
}

/**
 * The action the better player takes in S: the card that leaves the turn best, or end the turn. With `deep` it also tries
 * each card that could follow. That is about 8 times slower and plays better (measured over 36 runs of rules 15: 50% of
 * runs won against 38%), so the tuning was set with the quick one and confirmed with this one.
 */
export function chooseBetter(S, deep = false) {
	const acts = legal(S);
	if (S.pending) {
		// (a card is waiting for a choice: try each answer)
		let best = acts[0], bestS = -Infinity;
		for (const a of acts) { let n; try { n = act(S, a); } catch (e) { continue; } const sc = scoreTurn(n) - (a.t === 'done' ? 0.01 : 0); if (sc > bestS) { bestS = sc; best = a; } }
		return best;
	}
	const end = acts.find((a) => a.t === 'end') || acts[0];
	let best = end, bestS = scoreTurn(S);
	const plays = acts.filter((a) => a.t === 'play');
	for (const a of plays) {
		let n;
		try { n = act(S, a); } catch (e) { continue; }
		let sc = scoreTurn(n);
		if (deep && n.phase === 'player' && !n.pending) {
			const next = legal(n).filter((b) => b.t === 'play');
			for (const b of next.slice(0, 14)) { let m; try { m = act(n, b); } catch (e) { continue; } const s2 = scoreTurn(m); if (s2 > sc) sc = s2; }
		}
		if (sc > bestS + 1e-9) { bestS = sc; best = a; }
	}
	return best;
}

/** The better player for a whole run. `r` gives numbers in [0, 1), so a run plays the same way each time. */
export function chooseRunBetter(R, legalRun, r) {
	const L = legalRun(R);
	{ const pc = L.filter((a) => a.t === 'pickCard'); if (pc.length) return pc[Math.floor(r() * pc.length)]; }   // (rules 29: a key item asks which card: any)
	const any = (t) => L.filter((a) => a.t === t);
	const one = (list) => list[Math.floor(r() * list.length)];
	const alive = R.team.filter((m) => m.hp > 0), health = alive.reduce((n, m) => n + m.hp, 0) / Math.max(1, R.team.reduce((n, m) => n + m.maxHp, 0));
	switch (R.phase) {
		case 'combat': return { t: 'fight', a: chooseBetter(R.combat) };
		case 'starter': return one(L);
		case 'map': {
			const eq = any('equip').find((a) => !R.team[a.m].item);
			if (eq) return eq;
			const go = any('go'), row = R.map.rows[R.pos ? R.pos.r + 1 : 0] || [];
			const want = (a) => { const n = row.find((x) => x && x.c === a.c) || {}; const t = n.type;
				if (t === 'rest') return health < 0.6 ? 10 : 4;
				if (t === 'elite') return health > 0.75 && alive.length === R.team.length ? 7 : -5;
				if (t === 'treasure') return 8; if (t === 'shop') return R.money >= 180 ? 7 : 3; if (t === 'grass') return R.team.length < 3 ? 9 : 2;
				if (t === 'event') return 5; if (t === 'fight') return health > 0.4 ? 6 : 1; return 5; };
			return go.reduce((b, a) => (want(a) > want(b) ? a : b), go[0]);
		}
		case 'reward': {
			const eq = any('equip').find((a) => !R.team[a.m].item);
			if (eq) return eq;
			if (any('takeBoss').length) return any('takeBoss')[0];
			if (any('takeKey').length) return any('takeKey')[0];
			if (any('takeItem').length) return any('takeItem')[0];
			const c = any('catch').filter((a) => a.release == null);
			if (c.length && R.team.length < 3) return c[0];
			const takes = any('take');
			if (takes.length) {
				// (a card worth having: an Attack that hits hard for its cost, a Power, Block; nothing once the deck is fat)
				const rw = R.pending.reward, worth = (a) => { const x = rw.cards[a.i], card = CARD.get(x.id) || {}, deck = R.team[x.m].deck.length; const cost = Number.isFinite(card.cost) ? card.cost : 2; const d = (card.fx || []).filter((f) => f.op === 'dmg').reduce((n, f) => n + (f.n || 0) * (f.hits || 1), 0), b = (card.fx || []).filter((f) => f.op === 'block').reduce((n, f) => n + (f.n || 0), 0); return (d + b) / Math.max(1, cost) + (card.kind === 'power' ? 9 : 0) + ((card.fx || []).length > 1 ? 2 : 0) - Math.max(0, deck - 14) * 1.5; };
				const bestTake = takes.reduce((b, a) => (worth(a) > worth(b) ? a : b));
				if (worth(bestTake) >= 7) return bestTake;
			}
			return { t: 'done' };
		}
		case 'rest': {
			if (any('heal').length && health < 0.55) return { t: 'heal' };
			const ups = any('upgrade');
			if (ups.length) { const worth = (a) => { const c = CARD.get(R.team[a.m].deck[a.k]); return (c.kind === 'attack' ? 10 : c.kind === 'power' ? 8 : 0) + (Number.isFinite(c.cost) ? c.cost : 2); }; return ups.reduce((b, a) => (worth(a) > worth(b) ? a : b)); }
			return any('heal').length ? { t: 'heal' } : { t: 'leave' };
		}
		case 'shop': {
			const stock = R.pending.shop.stock, buys = any('buy');
			const key = buys.find((a) => stock[a.i].kind === 'key'); if (key) return key;
			const item = buys.find((a) => stock[a.i].kind === 'item' && R.team.some((m) => !m.item) && !R.bag.length); if (item) return item;
			return { t: 'leave' };
		}
		case 'event': {
			const opts = R.pending.options || [], pick = (f) => L.find((a) => a.t === 'choose' && opts[a.i] && f(opts[a.i]));
			return pick((o) => o.do === 'key' && !/does nothing|no longer be healed|1 Weak|holds no key item/.test(o.label)) || pick((o) => o.do === 'levels') || pick((o) => o.do === 'heal') || pick((o) => o.do === 'items' && !o.hurt) || pick((o) => o.do === 'learn') || pick((o) => o.do === 'money') || pick((o) => o.do === 'leave') || one(L);
		}
		case 'grass': { const c = any('catch').filter((a) => a.release == null); return c.length ? c[0] : { t: 'leave' }; }
	}
	return L[0];
}
