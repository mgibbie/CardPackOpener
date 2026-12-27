// deepvein_lib.mjs — what Deepvein's suites share: what two tables must agree on, and the moves the browser suites play
// inside the page (sent to it as text: no closures). The page-side moves read the wall itself (the run's own state on
// the player's page): they are a test's way to get somewhere, not how the game is played.
export const sig = (v) => JSON.stringify({ l: v.level, p: v.phase, s: v.score, c: v.coins, cells: v.cells.map((c) => (c ? c.k + c.gas + '/' + c.ore + '/' + c.sum + (c.hid ? 'h' : '') : '_')).join(''), ch: v.charms, la: v.lamps, dy: v.dynamite, be: [v.belt, v.timber, v.assay, v.peek, v.bags, v.rows, v.cols], kit: v.kit, h: v.hard, ha: v.haul, re: v.reached, pay: v.pay, pk: v.pack, b: [v.boss, v.ahead, v.comes, v.water, v.turn, v.noise, v.heart, v.halves, v.half, v.fools], says: v.cells.map((c) => (c ? [c.some, c.far, c.best] : 0)), d: v.digs, st: v.streak, n: v.n, o: v.offers });
/** One move: 'best' digs a hidden ore, and goes up as soon as it may; 'worst' digs a rock tile that opens nothing else (the level ends out of digs, and the belt is used up). Returns the phase. */
export const step = (G, how) => {
	const E = G.E, S = G.S;
	if (!S || S.phase !== 'play') return S && S.phase;
	const cov = (f) => [...S.wall].map((c, i) => (S.open[i] === '0' && f(c, i) ? i : -1)).filter((i) => i >= 0);
	let at;
	if (S.digs <= 0 && !S.reached) { const i = cov(() => true)[0]; G.act(!S.belt.some((id) => ['dynamite', 'coffee', 'drill'].includes(id)) ? { t: 'night' } : S.belt.includes('dynamite') ? { t: 'blast', at: i } : S.belt.includes('coffee') ? { t: 'tool', id: 'coffee' } : { t: 'tool', id: 'drill', at: i }); return G.S ? G.S.phase : 'gone'; }   // (out of digs: a tool left, or the Night Shift)
	if (how === 'best' && S.reached) { G.act({ t: 'up' }); return G.S ? G.S.phase : 'gone'; }
	// (what a boss asks: the Narrow Seam, a tile that touches an open one; the Heart; the Fault Line, the half that is short)
	const can = (i) => S.boss !== 'seam' || E.NEAR[i].some((j) => S.open[j] === '1' && S.wall[j] !== '#');
	const x = (i) => i % E.W, m = (E.W - 1) / 2, need = S.boss === 'fault' ? E.halfTarget(S) : 0, short = (i) => !need || (x(i) <= m && S.halves[0] < need) || (x(i) >= m && S.halves[1] < need);
	if (how === 'best') { at = cov((c, i) => c === 'H' || ('csgm'.includes(c) && can(i) && short(i))).sort((a, b) => (S.wall[b] === 'H') - (S.wall[a] === 'H') || a - b)[0]; if (at == null) at = cov((c, i) => c !== '*' && can(i))[0]; }
	else { const rocks = cov((c, i) => c === '.' && can(i)); at = rocks.find((i) => { const c = E.clues(S.wall, S.open, i); return c.gas + c.ore > 0; }); if (at == null) at = rocks[0]; }
	G.act({ t: 'dig', at });
	return G.S ? G.S.phase : 'gone';
};
/** The next dig of one who sees through rock, whatever boss the wall has: the first ore in this order, the Heart before
 *  any, the half that is short, and in the Narrow Seam a safe way there. -1: nothing worth a dig. */
export function nextDig(E, S, order = (a, b) => a - b) {
	const W = E.W, m = (W - 1) / 2, far = (i, j) => Math.max(Math.abs((i % W) - (j % W)), Math.abs(((i / W) | 0) - ((j / W) | 0)));
	const shut = [...S.wall].map((c, i) => i).filter((i) => S.open[i] === '0'), heart = shut.find((i) => S.wall[i] === 'H');
	if (heart != null) return heart;
	const need = S.boss === 'fault' ? E.halfTarget(S) : 0, short = (i) => (i % W <= m && S.halves[0] < need) || (i % W >= m && S.halves[1] < need);
	let ore = shut.filter((i) => 'csgm'.includes(S.wall[i]));
	if (need) ore = ore.filter(short);
	const soft = ore.filter((i) => S.hard[i] !== '1');
	ore = (soft.length ? soft : ore).sort(order);
	if (S.boss !== 'seam') return ore.length ? ore[0] : -1;
	const edge = shut.filter((i) => E.NEAR[i].some((j) => S.open[j] === '1' && S.wall[j] !== '#')), at = ore.find((i) => edge.includes(i));
	if (at != null || !ore.length) return at ?? -1;
	const way = (i) => Math.min(...ore.map((j) => far(i, j)));
	return edge.filter((i) => S.wall[i] !== '*').sort((x, y) => way(x) - way(y))[0] ?? edge[0];
}
const worth = (E, S) => (a, b) => E.ORES[S.wall[a]].chips - E.ORES[S.wall[b]].chips || a - b;
const ORDERS = [worth, () => (a, b) => b - a, (E, S) => (a, b) => worth(E, S)(b, a), () => (a, b) => a - b];
/** The Narrow Seam cleared by looking ahead (the way matters there): the 150 best runs are kept, dig after dig. null: none does it. */
function lookAhead(E, S0) {
	const worthIt = (S) => S.score + S.streak * 60 + 25 * [...S.wall].filter((c, i) => S.open[i] === '0' && 'csgm'.includes(c) && E.NEAR[i].some((j) => S.open[j] === '1')).length;
	for (let all = [S0], d = 0; d < 30 && all.length; d++) {
		const next = new Map();
		for (const S of all) for (let at = 0; at < E.TILES; at++) {
			if (S.open[at] !== '0' || S.wall[at] === '*') continue;
			const T = JSON.parse(JSON.stringify(S));
			if (!E.act(T, { t: 'dig', at }).ok) continue;
			if (T.reached) { if (T.phase === 'play') E.act(T, { t: 'up' }); return T; }
			const k = T.open + T.hard + T.streak;
			if (T.phase === 'play' && !(next.has(k) && next.get(k).score >= T.score)) next.set(k, T);
		}
		all = [...next.values()].sort((a, b) => worthIt(b) - worthIt(a)).slice(0, 150);
	}
	return null;
}
/** Digs the level a run is on, in the first order that clears it. */
export function clearLevel(E, S0) {
	const from = S0.acts, begun = S0.boss === 'seam' ? JSON.parse(JSON.stringify(S0)) : null;
	let S = S0;
	for (const o of ORDERS) {
		if (o !== ORDERS[0]) S = E.replay(S0.seed, from, Infinity, S0.rev);
		const l = S.level;
		while (S.phase === 'play' && S.level === l) { const at = S.reached ? -2 : nextDig(E, S, o(E, S)); if (at === -1) break; if (!E.act(S, at === -2 ? { t: 'up' } : { t: 'dig', at }).ok) break; }
		if (S.phase !== 'play' && S.phase !== 'lost') return S;
	}
	return (begun && lookAhead(E, begun)) || S;
}
/** A run of the newest rules played by one who sees through rock (cheapest ore first, nothing bought), as it stands at the
 *  start of that level; level 9: won. */
export function runAt(E, seed, level) {
	let S = E.create(seed);
	while (S.level < level && S.phase !== 'won' && S.phase !== 'lost') { if (S.phase === 'shop') E.act(S, { t: 'next' }); else { const n = S.acts; S = clearLevel(E, S); if (S.acts === n) break; } }
	return S;
}
/** A run at the start of a wall with this boss: {S, seed, level}. level: only that one. */
export function bossRun(E, boss, tag = 'boss', level = 0) {
	for (let k = 0; k < 400; k++) for (const l of level ? [level] : [2, 4, 6, 8]) {
		if (E.bossFor(tag + k, l) !== boss) continue;
		const S = runAt(E, tag + k, l);
		if (S.level === l && S.phase === 'play') return { S, seed: tag + k, level: l };
	}
	return null;
}
/** A run a bot dug on 2026-12-26: every tile of level 8 open, 200 short of the target, with a dig left. */
export const STUCK = { seed: 'sim236', acts: 'kQdgdibAbBndgkudebBbCndLdYdVdXdCbAbBbCndUdWdBdKkQdfdpbAbBndVdCdKdBxbAnkwdgdhdqdudcd3dCdLbBxbBndgdfdCdPdndhdGdHdQklxbBxbBbCnkKdYdVdhdgdrdikvk0dykQdfdxdcdWdodtdbddd7dXdjdpd2dedkd6' };
/** That run as the page saved it before such a run ended: still in play. */
export const stuckSave = (E) => { const o = E.serialize(E.replay(STUCK.seed, STUCK.acts)); o.phase = 'play'; o.last.why = ''; return o; };
export const one = (G) => { const S = G.S; G.act({ t: 'dig', at: [...S.wall].findIndex((c, i) => S.open[i] === '0' && 'csgm'.includes(c)) }); };
// (what the shop really offers, with the coins the run really has: the run's replay must still be its recipe)
export const shopBuy = (G) => { G.view().offers.forEach((o, i) => { if (o && G.S.coins >= o.price && !(o.id === 'oil' && G.S.lamps >= G.E.MAX_LAMPS)) G.act({ t: 'buy', i }); }); };
