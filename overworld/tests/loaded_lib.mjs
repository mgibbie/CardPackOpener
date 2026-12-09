// loaded_lib.mjs — what Loaded's suites share: what two tables must agree on, and the moves the browser suites play
// inside the page (sent to it as text: no closures).
export const sig = (v) => JSON.stringify({ l: v.level, p: v.phase, s: v.score, c: v.coins, d: v.dice, sh: v.shown, ch: v.charms, tr: v.train, n: v.n, t: v.turns, r: v.rolls, th: v.throws, o: v.offers });
/** One action: 'best' keeps the most common number and rolls the rest, scoring when nothing is left to roll; 'worst'
 *  scores at once after breaking up whatever the dice made. Returns the phase. */
export const step = (G, how) => {
	const E = G.E, S = G.S;
	G.skip();
	if (!S || S.phase !== 'play') return S && S.phase;
	if (how === 'best' && S.rolls > 0) {
		const cnt = {}; S.shown.forEach((x) => { cnt[x] = (cnt[x] || 0) + 1; });
		const top = +Object.entries(cnt).sort((a, b) => b[1] - a[1] || b[0] - a[0])[0][0], c = E.findCombo(S.shown).id;
		const again = [0, 1, 2, 3, 4].filter((i) => S.shown[i] !== top);
		if (again.length && c !== 'straight' && c !== 'house') { G.act({ t: 'roll', dice: again }); G.skip(); return G.S.phase; }
	}
	if (how === 'worst') { while (G.S.phase === 'play' && G.S.rolls > 0 && E.findCombo(G.S.shown).id !== 'none') { const c = E.findCombo(G.S.shown); G.act({ t: 'roll', dice: c.used.slice(0, Math.max(1, c.used.length - 1)) }); G.skip(); } }
	G.act({ t: 'score' }); G.skip();
	return G.S ? G.S.phase : 'gone';
};
/** One turn scored, its moment on the table left running. */
export const one = (G) => { G.act({ t: 'score' }); };
// (what the shop really offers, with the coins the run really has: the run's replay must still be its recipe)
export const shopBuy = (G) => { G.view().offers.forEach((o, i) => { if (o && G.S.coins >= o.price) G.act(o.t === 'die' ? { t: 'buy', i, at: 1 } : { t: 'buy', i }); }); };
