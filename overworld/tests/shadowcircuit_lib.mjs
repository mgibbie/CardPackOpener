// shadowcircuit_lib.mjs — what Shadow Circuit's suites share: the engine with its roster loaded, what two tables must agree
// on, and the moves the browser suites play inside the page (sent to it as text: no closures).
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as E from '../../shadowcircuit/js/engine.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
export const ROWS = JSON.parse(fs.readFileSync(path.join(ROOT, 'shadowcircuit/data/roster_v' + E.ROSTER_VERSION + '.json'), 'utf8'));
E.setRoster(ROWS, E.ROSTER_VERSION);
export { E };
export const byKey = (key) => ROWS.findIndex((r) => r[0] === key);
export const sig = (v) => JSON.stringify({ l: v.level, p: v.phase, r: v.round, w: v.wins, lo: v.losses, h: v.hearts, c: v.coins, t: v.team.map((u) => (u ? u.r + ':' + u.lv : '-')).join(','), o: v.offers.map((o) => (o ? o.r : '-')).join(','), n: v.n, last: v.last ? [v.last.n, v.last.win, v.last.bseed] : null });
// ---- in the page ----
/**
 * One round: buy what the coins allow (cheapest first), then fight. 'best' fights 1 weak level-1 monster (a win unless
 * the team is hopeless); 'worst' fights 5 of the strongest at top level (a loss). Returns 'play' while the run is on
 * its first level ('worst': while it is on at all), 'shop' once a fight is won, or the phase when the run is over.
 * The fight's showing is skipped.
 */
export const step = (G, how) => {
	const E = G.E, S = G.S;
	G.skip();
	if (!S || S.phase !== 'shop') return S && S.phase;
	if (how === 'best') { const o = G.view().offers.map((x, i) => [x, i]).filter((x) => x[0]).sort((a, b) => a[0].price - b[0].price); for (const [x, i] of o) if (G.S.coins >= x.price && G.S.team.some((u, k) => !u && k < G.view().cap)) G.act({ t: 'buy', i }); }
	let weak = 0, strong = 0;
	for (let r = 0; r < E.rosterSize(); r++) { const m = E.mon(r), a = E.mon(weak), b = E.mon(strong); if (m.hp + m.atk + m.def < a.hp + a.atk + a.def) weak = r; if (m.hp + m.atk + m.def > b.hp + b.atk + b.def) strong = r; }
	if (!G.S.team.some(Boolean)) G.act({ t: 'buy', i: G.view().offers.findIndex(Boolean) });
	G.act({ t: 'fight', foe: how === 'best' ? [{ r: weak, lv: 1 }] : [1, 2, 3, 4, 5].map(() => ({ r: strong, lv: 3 })) }); G.skip();
	const ph = G.S.phase;
	if (ph !== 'shop') return ph;
	return how === 'worst' || G.S.level === 1 ? 'play' : 'shop';   // (the suites loop while 'play': to the first win, or to the end of the run)
};
/** One move that shows on the table and leaves the run on its first level: the cheapest monster in the shop, bought. */
export const one = (G) => { const o = G.view().offers.map((x, i) => [x, i]).filter((x) => x[0]).sort((p, q) => p[0].price - q[0].price)[0]; G.act({ t: 'buy', i: o[1] }); };
export const shopBuy = (G) => { G.view().offers.forEach((o, i) => { if (o && G.S.coins >= o.price && G.S.team.some((u, k) => !u && k < G.view().cap)) G.act({ t: 'buy', i }); }); };
