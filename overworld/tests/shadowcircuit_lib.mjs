// shadowcircuit_lib.mjs — what Shadow Circuit's suites share: the engine with Poketactica's data and the roster loaded,
// what two tables must agree on, and the moves the browser suites play inside the page (sent to it as text: no closures).
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as E from '../../shadowcircuit/js/engine.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
const J = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
export const DATA = { species: J('overworld/data/species_battle.json'), abilities: J('overworld/data/species_abilities.json'), extra: J('overworld/data/species_extra.json'), moves: J('overworld/data/moves_battle.json'), shapes: J('poketactica/data/move_shapes.json'), abilityShapes: J('poketactica/data/ability_shapes.json') };
export const ROWS = J('shadowcircuit/data/roster_v' + E.ROSTER_VERSION + '.json');
E.setData(DATA, ROWS, E.ROSTER_VERSION);
export { E };
export const byKey = (key) => ROWS.findIndex((r) => r[0] === key);
export const sig = (v) => JSON.stringify({ l: v.level, p: v.phase, r: v.round, w: v.wins, lo: v.losses, h: v.hearts, c: v.coins, t: v.team.map((u) => (u ? u.r + ':' + u.lv : '-')).join(','), tr: v.trainers.join(), o: v.offers.map((o) => (o ? o.r : '-')).join(','), hi: v.hire.map((o) => (o ? o.id : '-')).join(','), n: v.n, last: v.last ? [v.last.n, v.last.win, v.last.bseed, v.last.steps] : null });
/** A team the run's own team beats (want = true) or loses to (false) in its next fight, by the engine's word. */
export function foeFor(S, want) {
	const mine = E.teamOf(S), bseed = E.fightSeed(S);
	const weak = ['caterpie', 'magikarp', 'weedle', 'wurmple', 'sunkern', 'metapod', 'kakuna'].map((k) => [{ r: byKey(k), lv: 1 }]);
	const strong = ['mewtwo', 'rayquaza', 'kyogre', 'groudon', 'dialga'].map((k) => [1, 2, 3, 4, 5].map(() => ({ r: byKey(k), lv: 3 })));
	for (const foe of want ? weak : strong) if (foe.every((u) => u.r >= 0) && E.simulate(mine, foe, bseed, { ...E.fightOf(S), ft: [] }).win === want) return foe;
	return null;
}
// ---- in the page ----
/**
 * One round: buy what the coins allow (cheapest first), then fight a team the engine says this one beats ('best') or
 * loses to ('worst'). Returns 'play' while the run is on its first level ('worst': while it is on at all), 'shop' once a
 * fight is won, or the phase when the run is over. The fight's showing is skipped.
 */
export const step = (G, how) => {
	const E = G.E, S = G.S;
	G.skip();
	if (!S || S.phase !== 'shop') return S && S.phase;
	if (how === 'best') { const o = G.view().offers.map((x, i) => [x, i]).filter((x) => x[0]).sort((a, b) => a[0].price - b[0].price); for (const [x, i] of o) if (G.S.coins >= x.price && G.S.team.some((u, k) => !u && k < G.view().cap)) G.act({ t: 'buy', i }); }
	if (!G.S.team.some(Boolean)) G.act({ t: 'buy', i: G.view().offers.findIndex(Boolean) });
	const at = (k) => { for (let r = 0; r < E.rosterSize(); r++) if (E.mon(r).key === k) return r; return -1; };
	const want = how === 'best', mine = E.teamOf(G.S), bseed = E.fightSeed(G.S);
	const pool = want ? ['caterpie', 'magikarp', 'weedle', 'wurmple', 'sunkern', 'metapod', 'kakuna'].map((k) => [{ r: at(k), lv: 1 }]) : ['mewtwo', 'rayquaza', 'kyogre', 'groudon', 'dialga'].map((k) => [1, 2, 3, 4, 5].map(() => ({ r: at(k), lv: 3 })));
	const foe = pool.find((f) => f.every((u) => u.r >= 0) && E.simulate(mine, f, bseed, { ...E.fightOf(G.S), ft: [] }).win === want) || pool[0];
	G.act({ t: 'fight', foe }); G.skip();
	const ph = G.S.phase;
	if (ph !== 'shop') return ph;
	return how === 'worst' || G.S.level === 1 ? 'play' : 'shop';   // (the suites loop while 'play': to the first win, or to the end of the run)
};
/** One move that shows on the table and leaves the run on its first level: the cheapest monster in the shop, bought. */
export const one = (G) => { const o = G.view().offers.map((x, i) => [x, i]).filter((x) => x[0]).sort((p, q) => p[0].price - q[0].price)[0]; G.act({ t: 'buy', i: o[1] }); };
// (what the shop really offers, with the coins the run really has: the run's replay must still be its recipe)
export const shopBuy = (G) => { G.view().offers.forEach((o, i) => { if (o && G.S.coins >= o.price && G.S.team.some((u, k) => !u && k < G.view().cap)) G.act({ t: 'buy', i }); }); };
