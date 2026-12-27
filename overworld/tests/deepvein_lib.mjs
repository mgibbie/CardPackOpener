// deepvein_lib.mjs — what Deepvein's suites share: what two tables must agree on, and the moves the browser suites play
// inside the page (sent to it as text: no closures). The page-side moves read the wall itself (the run's own state on
// the player's page): they are a test's way to get somewhere, not how the game is played.
export const sig = (v) => JSON.stringify({ l: v.level, p: v.phase, s: v.score, c: v.coins, cells: v.cells.map((c) => (c ? c.k + c.gas + '/' + c.ore + '/' + c.sum + (c.hid ? 'h' : '') : '_')).join(''), ch: v.charms, la: v.lamps, dy: v.dynamite, h: v.hard, ha: v.haul, re: v.reached, pay: v.pay, pk: v.pack, d: v.digs, st: v.streak, n: v.n, o: v.offers });
/** One move: 'best' digs a hidden ore, and goes up as soon as it may; 'worst' digs a rock tile that opens nothing else (the level ends out of digs). Returns the phase. */
export const step = (G, how) => {
	const E = G.E, S = G.S;
	if (!S || S.phase !== 'play') return S && S.phase;
	const cov = (f) => [...S.wall].map((c, i) => (S.open[i] === '0' && f(c, i) ? i : -1)).filter((i) => i >= 0);
	let at;
	if (how === 'best' && S.reached) { G.act({ t: 'up' }); return G.S ? G.S.phase : 'gone'; }
	if (how === 'best') at = cov((c) => 'csgm'.includes(c))[0];
	else { const rocks = cov((c) => c === '.'); at = rocks.find((i) => { const c = E.clues(S.wall, S.open, i); return c.gas + c.ore > 0; }); if (at == null) at = rocks[0]; }
	G.act({ t: 'dig', at });
	return G.S ? G.S.phase : 'gone';
};
/** A run of the newest rules played by one who sees through rock (cheapest ore first, nothing bought), as it stands at the
 *  start of that level; level 9: won. */
export function runAt(E, seed, level) {
	const S = E.create(seed), worth = (i) => E.ORES[S.wall[i]].chips;
	while (S.level < level && S.phase !== 'won' && S.phase !== 'lost') {
		if (S.phase === 'shop') { E.act(S, { t: 'next' }); continue; }
		if (S.reached) { E.act(S, { t: 'up' }); continue; }
		const ore = [...S.wall].map((c, i) => i).filter((i) => 'csgm'.includes(S.wall[i]) && S.open[i] === '0'), soft = ore.filter((i) => S.hard[i] !== '1');
		E.act(S, { t: 'dig', at: (soft.length ? soft : ore).sort((a, b) => worth(a) - worth(b) || a - b)[0] });
	}
	return S;
}
/** A run a bot dug on 2026-12-26: every tile of level 8 open, 200 short of the target, with a dig left. */
export const STUCK = { seed: 'sim236', acts: 'kQdgdibAbBndgkudebBbCndLdYdVdXdCbAbBbCndUdWdBdKkQdfdpbAbBndVdCdKdBxbAnkwdgdhdqdudcd3dCdLbBxbBndgdfdCdPdndhdGdHdQklxbBxbBbCnkKdYdVdhdgdrdikvk0dykQdfdxdcdWdodtdbddd7dXdjdpd2dedkd6' };
/** That run as the page saved it before such a run ended: still in play. */
export const stuckSave = (E) => { const o = E.serialize(E.replay(STUCK.seed, STUCK.acts)); o.phase = 'play'; o.last.why = ''; return o; };
export const one = (G) => { const S = G.S; G.act({ t: 'dig', at: [...S.wall].findIndex((c, i) => S.open[i] === '0' && 'csgm'.includes(c)) }); };
// (what the shop really offers, with the coins the run really has: the run's replay must still be its recipe)
export const shopBuy = (G) => { G.view().offers.forEach((o, i) => { if (o && G.S.coins >= o.price && !(o.id === 'oil' && G.S.lamps >= G.E.MAX_LAMPS)) G.act({ t: 'buy', i }); }); };
