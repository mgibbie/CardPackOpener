// bubblebop_lib.mjs — what Bubblebop's suites share: what two tables must agree on, and the moves the browser suites
// play inside the page (sent to it as text: each function stands alone, no closures). The moves play the game honestly
// (a run's replay must still be its record): `best` looks at every path of up to 5 bubbles on the board and pops the
// one that scores most by the hand table; `worst` pops one low bubble. A face-down bubble is not known to the bot: it
// leaves them out of its best path, and pops one alone when there is nothing else.
export const sig = (v) => JSON.stringify({ p: v.phase, l: v.level, s: v.score, h: v.hands, t: v.tools, d: v.dollars, n: v.n, b: v.board.map((col) => col.map((c) => (c ? (c.down ? 'd' + c.id : c.key) : '.')).join('')).join('|'), dk: v.deck, ds: v.discard, sh: v.shop, bo: v.bonus, j: (v.jokers || []).map((x) => x.key + x.sell), sj: (v.shopJokers || []).map((x) => x.key + x.cost), rr: v.reroll, c: (v.cards || []).map((x) => x.key), pk: (v.packs || []).map((x) => x.key + x.cost), op: v.pack ? v.pack.cards.map((x) => x.key).join() + "/" + v.pack.picks : "", it: (v.items || []).map((x) => x.id + x.left + '/' + x.own + '+' + x.next).join(), vo: (v.vouchers || []).map((x) => x.key + x.cost).join(), ow: (v.owned || []).map((x) => x.key).join(), bs: v.boss ? v.boss.name + (v.boss.reroll || '') : '', tg: (v.tag ? v.tag.key : '') + '/' + (v.tags || []).map((x) => x.key).join() + '/' + (v.passed | 0), pg: JSON.stringify([v.opts, v.pages, v.page, v.cut ? v.cut.n : 0]) });

/**
 * One step of a run, for a page hook G (window.__bubblebop) or a node stand-in { E, S, view(), act(a) }.
 *   'best'   take the blind if one is on offer; pop the best path; cash out when the blind is beaten. -> the phase after
 *            ('play' while the blind goes on, 'shop' once it is beaten and cashed)
 *   'worst'  take the blind if one is on offer; pop the lowest single bubble. -> the phase after
 */
export const step = (G, how) => {
	const phase = () => (G.S ? G.S.phase : 'gone');
	if (phase() === 'blind') { G.act({ t: 'blind' }); if (phase() === 'pages') G.act({ t: 'page', i: 0 }); return phase(); }
	if (phase() === 'pages') { G.act({ t: 'page', i: 0 }); return phase(); }   // (Pages on: the first Page is picked)
	if (phase() === 'cut') { G.act({ t: 'cut', i: 0 }); return phase(); }
	if (phase() === 'pack') { G.act({ t: 'skip' }); return phase(); }
	if (phase() === 'eval') { G.act({ t: 'cash' }); return phase(); }
	if (phase() !== 'play') return phase();
	const v = G.view(), W = v.w, H = v.h, at = (x, y) => (x >= 0 && x < W && y >= 0 && y < H ? v.board[x][y] : null);
	const R = { Ace: 14, King: 13, Queen: 12, Jack: 11 }, rk = (c) => R[c.rank] || +c.rank, chip = (c) => (c.rank === 'Ace' ? 11 : R[c.rank] ? 10 : +c.rank);
	if (how !== 'best') {
		if (v.bell) { G.act({ t: 'pop', path: [v.bell.slice()] }); return phase(); }   // (Cerulean Bell: the ringing bubble alone)
		let low = null;
		for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) { const c = at(x, y); if (c && (!low || (!c.down && (low.c.down || chip(c) < chip(low.c))))) low = { c, x, y }; }
		G.act({ t: 'pop', path: [[low.x, low.y]] });
		return phase();
	}
	const L = v.handLevels, score = (cards) => {
		const n = cards.length, counts = {}; for (const c of cards) counts[rk(c)] = (counts[rk(c)] || 0) + 1;
		const groups = Object.entries(counts).map(([r, k]) => [k, +r]).sort((a, b) => b[0] - a[0] || b[1] - a[1]);
		const flush = n === 5 && cards.every((c) => c.suit === cards[0].suit), rs = [...new Set(cards.map(rk))].sort((a, b) => a - b);
		const straight = n === 5 && rs.length === 5 && (rs[4] - rs[0] === 4 || rs.join() === '2,3,4,5,14');
		const sum = (f) => cards.filter(f).reduce((t, c) => t + chip(c), 0), all = () => true, of = (...r) => (c) => r.includes(rk(c));
		let name, chips;
		if (straight && flush) { name = 'Straight Flush'; chips = sum(all); }
		else if (groups[0][0] === 4) { name = 'Four of a Kind'; chips = sum(of(groups[0][1])); }
		else if (groups[0][0] === 3 && groups[1] && groups[1][0] === 2) { name = 'Full House'; chips = sum(all); }
		else if (flush) { name = 'Flush'; chips = sum(all); }
		else if (straight) { name = 'Straight'; chips = sum(all); }
		else if (groups[0][0] === 3) { name = 'Three of a Kind'; chips = sum(of(groups[0][1])); }
		else if (groups[0][0] === 2 && groups[1] && groups[1][0] === 2) { name = 'Two Pair'; chips = sum(of(groups[0][1], groups[1][1])); }
		else if (groups[0][0] === 2) { name = 'Pair'; chips = sum(of(groups[0][1])); }
		else { name = 'High Card'; chips = Math.max(...cards.map(chip)); }
		const b = L[name] || { chips: 0, mult: 1 };
		return (b.chips + chips) * b.mult;
	};
	let best = null, bestScore = -1;
	const rings = (path) => !v.bell || path.some((p) => p[0] === v.bell[0] && p[1] === v.bell[1]);   // (Cerulean Bell: the chain passes through the ringing bubble)
	const walk = (path, cards) => {
		const s = score(cards); if (s > bestScore && rings(path)) { bestScore = s; best = path.map((p) => p.slice()); }
		if (path.length >= Math.min(5, v.chainMax)) return;
		const [x, y] = path[path.length - 1];
		for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
			if (!dx && !dy) continue; const c = at(x + dx, y + dy);
			if (!c || c.down || path.some((p) => p[0] === x + dx && p[1] === y + dy)) continue;
			path.push([x + dx, y + dy]); cards.push(c); walk(path, cards); path.pop(); cards.pop();
		}
	};
	for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) { const c = at(x, y); if (c && !c.down) walk([[x, y]], [c]); }
	if (!best && v.bell) best = [v.bell.slice()];
	if (!best) { for (let x = 0; x < W && !best; x++) for (let y = 0; y < H && !best; y++) if (at(x, y)) best = [[x, y]]; }   // (every bubble is face-down)
	if (!best) return phase();
	G.act({ t: 'pop', path: best });
	if (phase() === 'eval') G.act({ t: 'cash' });
	return phase();
};
/** The first move of a run that uses no hand: take the blind, then swap two touching bubbles with a Magnet. */
export const one = (G) => { if (G.S.phase === 'blind') G.act({ t: 'blind' }); if (G.S.phase === 'pages') G.act({ t: 'page', i: 0 }); G.act({ t: 'magnet', a: [0, 0], b: [1, 1] }); };
/** In the shop: buy the first thing the run can pay for. */
export const shopBuy = (G) => { const v = G.view(); const i = (v.shop || []).findIndex((o) => !o.sold && o.price <= v.dollars); if (i >= 0) G.act({ t: 'buy', i }); };
/** In the shop: buy a joker the run can pay for and has room for (else nothing). */
export const jokerBuy = (G) => { const v = G.view(); const i = (v.shopJokers || []).findIndex((j) => j.cost <= v.dollars); if (i >= 0 && v.jokers.length < v.jokerSlots) G.act({ t: 'joker', i }); };
/** A node stand-in for the page's hook, over the engine (solo.js) and a run S. */
export const nodeHook = (E, S) => ({ E, S, view: () => E.view(S), act: (a) => E.act(S, a) });
