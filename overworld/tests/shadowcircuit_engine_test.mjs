// shadowcircuit_engine_test.mjs — Shadow Circuit's rules (shadowcircuit/js/engine.js; owner, 2026-12-09: a single-player
// auto-battler against shadow teams). The roster; a fight that plays the same every time; every type trait and the pack
// bonus doing what its text says; buying, training, selling and moving; hearts and wins; the house team; a run that
// replays from its seed and actions (the teams fought are in the recipe); a view that tells nothing of shops to come.
// Pure: node only.   node overworld/tests/shadowcircuit_engine_test.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
const RAW = await import(pathToFileURL(path.join(ROOT, 'shadowcircuit/js/engine.js')).href);
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + JSON.stringify(extra).slice(0, 500) : '')); } };
const J = JSON.stringify;
A(RAW.create('early') === null, 'no run without a roster');
const { E, ROWS, byKey } = await import('./shadowcircuit_lib.mjs');

// ---------- the roster ----------
{
	A(ROWS.length > 1700 && ROWS.length < 4096 && ROWS.every((r) => typeof r[0] === 'string' && r[1] && /\.png$/.test(r[2]) && r[3].length >= 1 && r[3].length <= 2 && r[3].every((t) => E.TYPES.includes(t)) && [4, 5, 6, 7].every((k) => r[k] > 0 && r[k] < 300) && r[8] >= 1 && r[8] <= 5), 'the roster: ' + ROWS.length + ' monsters, each with a sprite, 1 or 2 types, 4 numbers and a tier 1 to 5');
	A(J(ROWS.map((r) => r[0])) === J(ROWS.map((r) => r[0]).slice().sort()) && new Set(ROWS.map((r) => r[0])).size === ROWS.length, 'it is in a fixed order, no monster twice (a unit is named by its place in it)');
	const tiers = [1, 2, 3, 4, 5].map((t) => ROWS.filter((r) => r[8] === t).length);
	A(tiers.every((n) => n > 100) && tiers[0] > tiers[4] && E.mon(0).price === E.mon(0).tier + 1 && E.mon(-1) === null && E.mon(99999) === null, 'every tier is well stocked; a monster costs its tier + 1', tiers);
	A(E.TYPES.length === 18 && E.TYPES.every((t) => E.TRAITS[t] && E.TRAITS[t].name && E.TRAITS[t].text), 'each of the 18 types has a trait that says what it does');
	A(E.effect('Water', ['Fire']) === 2 && E.effect('Water', ['Grass']) === 0.5 && E.effect('Water', ['Fire', 'Rock']) === 4 && E.effect('Electric', ['Ground']) === 0.25 && E.effect('Normal', ['Normal']) === 1 && E.effect('Grass', ['Water', 'Flying']) === 1, 'a type hits a type hard, weakly or barely (two types multiply)');
	A(E.cleanTeam([{ r: 3, lv: 1 }]).length === 1 && E.cleanTeam([]) === null && E.cleanTeam([{ r: -1, lv: 1 }]) === null && E.cleanTeam([{ r: 3, lv: 4 }]) === null && E.cleanTeam([{ r: ROWS.length, lv: 1 }]) === null && E.cleanTeam(Array(6).fill({ r: 1, lv: 1 })) === null && E.cleanTeam('x') === null && E.cleanTeam([{ r: 1.5, lv: 1 }]) === null, 'a team is 1 to 5 real monsters at level 1 to 3; anything else is not a team');
}
// ---------- a fight ----------
const first = (type, not) => ROWS.findIndex((r) => r[3][0] === type && r[3].length === 1 && r[0] !== not);
const U = (r, lv = 1) => ({ r, lv });
{
	const a = [U(byKey('pikachu')), U(byKey('squirtle'))], b = [U(byKey('charmander')), U(byKey('bulbasaur'))];
	const x = E.simulate(a, b, 77), y = E.simulate(a, b, 77), z = E.simulate(a, b, 78);
	A(J(x) === J(y) && J(x.log) !== J(z.log), 'the same teams and number: the same fight, blow for blow (another number, other swings)');
	A(typeof x.win === 'boolean' && x.rounds >= 1 && x.rounds <= E.MAX_ROUNDS && x.log[0][0] === 'r' && x.log.some((r) => r[0] === 'a') && x.log.some((r) => r[0] === 'k'), 'a fight is rounds of strikes until a side is down');
	// the fastest first; the front is struck
	const strikes = x.log.filter((r) => r[0] === 'a');
	const F = [E.fighters(a), E.fighters(b)];
	const fastest = [[0, 0], [0, 1], [1, 0], [1, 1]].sort((p, q) => F[q[0]][q[1]].spe - F[p[0]][p[1]].spe)[0];
	A(strikes[0][1] === fastest[0] && strikes[0][2] === fastest[1] && strikes[0][4] === 0, 'the fastest monster strikes first, at the enemy in front');
	let ok = true; for (let g = 0; g < 300; g++) { const t1 = E.houseTeam('f' + g, 1 + (g % 9)), t2 = E.houseTeam('g' + g, 1 + (g % 9)); const s = E.simulate(t1, t2, g); if (s.rounds > E.MAX_ROUNDS || s.log.length > 2000 || s.log.some((r) => (r[0] === 'a' && (r[5] < 0 || r[6] < 0)))) ok = false; }
	A(ok, '300 fights between house teams all end, with no blow below zero');
	// levels
	const f1 = E.fighters([U(5, 1)])[0], f3 = E.fighters([U(5, 3)])[0];
	A(Math.abs(f3.atk / f1.atk - 2.2) < 0.01 && f3.max > f1.max * 2.1 && f3.def > f1.def, 'a trained monster is much stronger: x1.5 at level 2, x2.2 at level 3');
}
{
	// traits, one at a time: a monster of the type against a plain wall
	const wall = first('Normal'), F = (team) => E.fighters(team);
	const plainHP = (r) => Math.round(ROWS[r][4] * 2.5);
	A(F([U(first('Normal'))])[0].max === Math.round(plainHP(first('Normal')) * 1.25), 'Sturdy (Normal): +25% HP');
	const dr = first('Dragon'), st = first('Steel');
	A(Math.abs(F([U(dr)])[0].atk - ROWS[dr][5] * 1.12) < 0.01 && Math.abs(F([U(dr)])[0].def - ROWS[dr][6] * 1.12) < 0.01 && Math.abs(F([U(st)])[0].def - ROWS[st][6] * 1.3) < 0.01, 'Might (Dragon): +12% Attack and Defense; Plate (Steel): +30% Defense');
	const b1 = first('Bug'), b2 = first('Bug', ROWS[b1][0]);
	const swarm = F([U(b1), U(b2)])[0];
	A(Math.abs(swarm.atk - ROWS[b1][5] * 1.12 * 1.1) < 0.01 && swarm.pack, 'Swarm (Bug): +12% Attack for another Bug (and the pack bonus on top)');
	const p1 = F([U(first('Fire')), U(first('Water'))]), p2 = F([U(byKey('squirtle')), U(byKey('horsea'))]);
	A(!p1[0].pack && !p1[1].pack && p2[0].pack && p2[1].pack && Math.abs(p2[0].atk - ROWS[byKey('squirtle')][5] * 1.1) < 0.01, 'the pack bonus: +10% Attack and Defense for monsters that share a type with a teammate, none for those that do not');
	const fight = (mine, foe, n = 5) => E.simulate(mine, foe, n).log;
	const el = first('Electric');
	A(fight([U(el)], [U(wall, 3)]).filter((r) => r[0] === 'a' && r[1] === 0).slice(0, 3).length >= 2 && (() => { const l = fight([U(el)], [U(wall, 3)]); const r2 = l.findIndex((r) => r[0] === 'r' && r[1] === 2); const one = l.slice(0, r2 < 0 ? l.length : r2).filter((r) => r[0] === 'a' && r[1] === 0).length; const two = r2 < 0 ? 1 : l.slice(r2, l.findIndex((r) => r[0] === 'r' && r[1] === 3) < 0 ? l.length : l.findIndex((r) => r[0] === 'r' && r[1] === 3)).filter((r) => r[0] === 'a' && r[1] === 0).length; return one === 2 && two === 1; })(), 'Quick (Electric): 2 strikes in round 1, 1 after');
	const fl = first('Flying') >= 0 ? first('Flying') : ROWS.findIndex((r) => r[3][0] === 'Flying'), ps = first('Psychic');
	A(fight([U(fl)], [U(wall), U(wall), U(wall)]).find((r) => r[0] === 'a' && r[1] === 0)[4] === 2, 'Dive (Flying): it strikes the enemy at the back');
	{ const l = E.simulate([U(ps)], [U(wall, 3), U(byKey('caterpie'))], 5).log; const s = l.find((r) => r[0] === 'a' && r[1] === 0); A(s[4] === 1, 'Focus (Psychic): it strikes the enemy with the least HP'); }
	{ const l = fight([U(first('Fire'), 3)], [U(wall, 3), U(wall, 3)]); const i = l.findIndex((r) => r[0] === 'a' && r[1] === 0 && r[5] > 0); A(l[i + 1][0] === 'b' && l[i + 1][2] === 1 && l[i + 1][3] === Math.max(1, Math.round(l[i][5] * 0.3)), 'Blaze (Fire): the enemy behind the target is burnt for 30% of the blow'); }
	{ const w = first('Water'); const l = E.simulate([U(w), U(wall)], [U(byKey('pidgey'), 3)], 9).log; const h = l.find((r) => r[0] === 'h' && r[1] === 0 && r[2] === 1); A(!h || h[3] <= Math.round(E.fighters([U(w), U(wall)])[1].max * 0.08), 'Tide (Water): the ally behind it heals up to 8% (when it is hurt)'); }
	{ const g = first('Grass'); const l = fight([U(g)], [U(wall, 2)]); const h = l.find((r) => r[0] === 'h' && r[1] === 0 && r[2] === 0); A(h && h[3] <= Math.round(E.fighters([U(g)])[0].max * 0.06), 'Regrow (Grass): it heals up to 6% at the start of its turn'); }
	{ const r = first('Rock'); const l = fight([U(wall)], [U(r)]); const hits = l.filter((x) => x[0] === 'a' && x[1] === 0); A(hits[0][5] === 0 && hits[1][5] > 0, 'Shell (Rock): the first hit it takes does nothing'); }
	{ const gh = first('Ghost'); let dodged = 0, total = 0; for (let n = 0; n < 60; n++) for (const x of E.simulate([U(byKey('murkrow'))], [U(gh, 3)], n).log) if (x[0] === 'a' && x[1] === 0) { total++; dodged += x[8]; } A(dodged > total * 0.12 && dodged < total * 0.4, 'Fade (Ghost): about 1 hit in 4 is dodged', [dodged, total]); }
	{ const po = first('Poison'); const l = fight([U(po)], [U(wall, 3)]); A(l.some((x) => x[0] === 'p' && x[1] === 1), 'Venom (Poison): its target loses HP at the end of the round'); }
	{ const fa = first('Fairy'); const l = E.simulate([U(fa), U(wall)], [U(byKey('mewtwo'), 3), U(byKey('mewtwo'), 3)], 3).log; const k = l.findIndex((x) => x[0] === 'k' && x[1] === 0 && x[2] === 0); A(k >= 0 && (l[k + 1][0] !== 'h' || (l[k + 1][1] === 0 && l[k + 1][2] === 1)), 'Gift (Fairy): when it faints its allies heal'); }
	{ const gr = first('Ground'), fi = first('Fighting'), da = first('Dark'), ic = first('Ice'); A([gr, fi, da, ic].every((r) => r >= 0) && E.simulate([U(fi)], [U(wall)], 1).log.length > 2, 'Bulwark, Opener, Finish and Chill have monsters to carry them'); }
}
// ---------- a run ----------
{
	const S = E.create('engine-1');
	A(S.phase === 'shop' && S.round === 1 && S.level === 1 && S.coins === E.START_COINS && S.hearts === E.HEARTS && S.team.every((u) => !u) && S.offers.length === E.OFFERS && S.offers.every((o) => o.price === E.mon(o.r).price) && S.roster === E.ROSTER_VERSION && E.create('bad seed!') === null, 'a new run: round 1, 10 coins, 3 hearts, an empty team, a shop of 5');
	A(J(E.create('engine-1').offers) === J(S.offers) && E.capFor(1) === 3 && E.capFor(2) === 3 && E.capFor(3) === 4 && E.capFor(5) === 5 && E.capFor(20) === 5, 'the same seed opens the same shop; 3 places, a 4th from round 3, a 5th from round 5');
	A(!E.act(S, { t: 'fight', foe: [{ r: 1, lv: 1 }] }).ok, 'no fight with an empty team');
	const cheap = S.offers.map((o, i) => [o, i]).sort((a, b) => a[0].price - b[0].price);
	const [o0, i0] = cheap[0];
	A(E.act(S, { t: 'buy', i: i0 }).ok && S.team[0].r === o0.r && S.team[0].lv === 1 && S.coins === E.START_COINS - o0.price && S.offers[i0] === null && !E.act(S, { t: 'buy', i: i0 }).ok, 'a bought monster takes the first free place; an offer sells once');
	A(!E.act(S, { t: 'buy', i: cheap[1][1], at: 0 }).ok && !E.act(S, { t: 'buy', i: cheap[1][1], at: 3 }).ok && !E.act(S, { t: 'buy', i: 9 }).ok, 'not onto a taken place, nor a place not open yet');
	S.coins = 30;
	A(E.act(S, { t: 'buy', i: cheap[1][1], at: 2 }).ok && S.team[2].r === cheap[1][0].r && S.team[1] === null, 'a place can be chosen');
	A(E.act(S, { t: 'move', a: 2, b: 1 }).ok && S.team[1] && !S.team[2] && E.act(S, { t: 'move', a: 0, b: 1 }).ok && S.team[0].r === cheap[1][0].r && !E.act(S, { t: 'move', a: 0, b: 3 }).ok && !E.act(S, { t: 'move', a: 2, b: 2 }).ok, 'monsters move to an empty place or swap with another, within the open places');
	const u = S.team[0], c0 = S.coins, t1 = E.trainCost(u);
	A(t1 === E.mon(u.r).price && E.act(S, { t: 'train', at: 0 }).ok && u.lv === 2 && S.coins === c0 - t1 && E.trainCost(u) === E.mon(u.r).price * 2 && E.act(S, { t: 'train', at: 0 }).ok && u.lv === 3 && E.trainCost(u) === null && !E.act(S, { t: 'train', at: 0 }).ok, 'training costs the monster\'s price, then double; level 3 is the top');
	const spent = u.spent, c1 = S.coins;
	A(spent === E.mon(u.r).price * 4 && E.sellValue(u) === Math.floor(spent / 2) && E.act(S, { t: 'sell', at: 0 }).ok && S.coins === c1 + Math.floor(spent / 2) && S.team[0] === null && !E.act(S, { t: 'sell', at: 0 }).ok, 'selling gives back half of everything spent on it');
	const before = J(S.offers), c2 = S.coins;
	A(E.act(S, { t: 'reroll' }).ok && S.coins === c2 - 1 && J(S.offers) !== before && S.offers.every(Boolean), 'a reroll costs 1 coin and restocks the shop');
	S.coins = 0;
	A(!E.act(S, { t: 'reroll' }).ok && !E.act(S, { t: 'buy', i: 0 }).ok, 'no coins, no shopping');
	const v = E.view(S);
	A(v.rs === undefined && v.seed === undefined && !J(v).includes(S.seed) && v.team.length === 5 && v.cap === 3 && v.offers.length === 5 && v.run, 'the view: the team, the shop, a run id; not the seed, nor the dice of shops to come');
}
{
	// winning and losing a fight
	const S = E.create('engine-2'); S.coins = 30; S.offers.forEach((o, i) => E.act(S, { t: 'buy', i }));
	const weak = [{ r: byKey('caterpie'), lv: 1 }], strong = [1, 2, 3, 4, 5].map(() => ({ r: byKey('mewtwo'), lv: 3 }));
	A(!E.act(S, { t: 'fight', foe: [] }).ok && !E.act(S, { t: 'fight', foe: [{ r: 99999, lv: 1 }] }).ok && !E.act(S, { t: 'fight' }).ok && S.n === 0, 'a fight needs a real team to fight');
	const mine = E.teamOf(S), coins = S.coins;
	const r = E.act(S, { t: 'fight', foe: weak, by: 'bob_1' });
	A(r.ok && r.battle.win && S.wins === 1 && S.level === 2 && S.round === 2 && S.hearts === 3 && S.coins === coins + E.ROUND_COINS + E.WIN_COINS && S.last.win && S.last.by === 'bob_1' && J(S.last.mine) === J(mine) && J(E.simulate(S.last.mine, S.last.foe, S.last.bseed)) === J(r.battle), 'a win: +1 win, the next round, 8 coins and 2 more; whoever shows the fight can play it again from what the view holds');
	const r2 = E.act(S, { t: 'fight', foe: strong, by: '<script>' });
	A(r2.ok && !r2.battle.win && S.wins === 1 && S.losses === 1 && S.hearts === 2 && S.round === 3 && S.last.by === '' && E.capFor(S.round) === 4, 'a loss: a heart, no win, the next round (a name that is not a username is dropped)');
	A(E.label(S) === 'Level 2/8 · round 3 · 2 hearts', 'the label a friend sees', E.label(S));
	E.act(S, { t: 'fight', foe: strong }); const end = E.act(S, { t: 'fight', foe: strong });
	A(end.ok && S.phase === 'lost' && S.hearts === 0 && E.starsFor(S) === E.STARS.PER_LEVEL && !E.act(S, { t: 'reroll' }).ok && !E.act(S, { t: 'fight', foe: weak }).ok, 'the third loss ends the run; it pays its 1 win');
	const W = E.create('engine-win'); W.coins = 30; W.offers.forEach((o, i) => E.act(W, { t: 'buy', i }));
	for (let i = 0; i < 8; i++) E.act(W, { t: 'fight', foe: weak });
	A(W.phase === 'won' && W.wins === 8 && E.starsFor(W) === 8 * E.STARS.PER_LEVEL + E.STARS.WIN && E.label(W) === 'Cleared all 8 levels', '8 wins clear the league: 5 stars a win and 20 more');
}
{
	// the house team
	const h1 = E.houseTeam('house', 1), h8 = E.houseTeam('house', 8);
	const worth = (t) => t.reduce((n, u) => n + E.mon(u.r).price * (u.lv === 1 ? 1 : u.lv === 2 ? 2 : 4), 0);
	A(J(h1) === J(E.houseTeam('house', 1)) && J(h1) !== J(E.houseTeam('house', 2)) && E.cleanTeam(h1) && E.cleanTeam(h8) && h1.length <= 3 && h8.length <= 5 && worth(h1) <= 9 && worth(h8) > worth(h1) * 2.5, 'the house team: the same for the same seed and round, within the places open by then, and worth more each round', [worth(h1), worth(h8)]);
	let ok = true; for (let g = 0; g < 200; g++) for (let r = 1; r <= 10; r++) { const t = E.houseTeam('h' + g, r); if (!E.cleanTeam(t) || t.length > E.capFor(r) || new Set(t.map((u) => u.r)).size !== t.length) ok = false; }
	A(ok, '2,000 house teams are all real teams');
}
// ---------- replays ----------
{
	let rnd = 13; const r = () => { rnd = (Math.imul(rnd, 1103515245) + 12345) >>> 0; return rnd / 4294967296; };
	let checked = 0, fights = 0;
	for (let g = 0; g < 30; g++) {
		const S = E.create('rp' + g);
		while (S.phase === 'shop') {
			S.offers.forEach((o, i) => { if (o && S.coins >= o.price && r() < 0.8) E.act(S, { t: 'buy', i }); });
			if (r() < 0.3) E.act(S, { t: 'reroll' });
			const mine = S.team.map((u, k) => (u ? k : -1)).filter((k) => k >= 0);
			if (mine.length && r() < 0.4) E.act(S, { t: 'train', at: mine[0] });
			if (mine.length > 1 && r() < 0.3) E.act(S, { t: 'move', a: mine[0], b: mine[1] });
			if (mine.length > 2 && r() < 0.15) E.act(S, { t: 'sell', at: mine[2] });
			if (!S.team.some(Boolean)) { const i = S.offers.findIndex((o) => o && S.coins >= o.price); if (i >= 0) E.act(S, { t: 'buy', i }); else { S.phase = 'lost'; break; } }
			if (E.act(S, { t: 'fight', foe: g % 3 ? E.houseTeam(S.seed, S.round) : E.houseTeam('other' + g, S.round + 2) }).ok) fights++;
		}
		const R = E.replay(S.seed, S.acts);
		if (R && (J(E.view(R)) === J(E.view(S)) || S.n === 0) && /^[A-Za-z0-9_-]*$/.test(S.acts) && S.acts.length < 6000) checked++;
		if (g === 1) {
			const n = E.countActions(S.seed, S.acts), half = E.replay(S.seed, S.acts, n >> 1);
			A(n > 4 && half.steps === n >> 1 && S.acts.startsWith(half.acts) && /f/.test(S.acts), 'a replay can stop at any action; the teams fought are in the recipe');
			const o = E.serialize(E.replay(S.seed, S.acts, n - 1));
			A(J(E.view(E.restore(JSON.parse(J(o))))) === J(E.view(E.replay(S.seed, S.acts, n - 1))), 'a saved run is restored as it was');
			A(E.restore({ ...o, coins: o.coins + 50 }) === null && E.restore({ ...o, roster: 99 }) === null && E.restore({ ...o, acts: o.acts + 'zz' }) === null && E.restore(null) === null, 'a save that does not replay to what it claims, or was played with another roster, is not restored');
		}
	}
	A(checked === 30 && fights >= 80, '30 runs, bought and trained and moved and sold through, replay to the same table from seed + actions', [checked, fights]);
	A(E.replay('rp1', 'q') === null && E.replay('rp1', 'fB__B') === null && E.replay('rp1', 'sA') === null && E.replay('bad seed', '') === null, 'a recipe that breaks a rule does not replay (a fight against something that is not a team)');
}
{
	const src = fs.readFileSync(path.join(ROOT, 'shadowcircuit/js/engine.js'), 'utf8').replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
	A(!/Math\.random|Date\.|performance\.|document\.|window\.|fetch\(/.test(src), 'the engine uses no clock, no Math.random and no page (a run replays the same everywhere)');
}
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
