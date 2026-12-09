// shadowcircuit_engine_test.mjs — Shadow Circuit's rules (shadowcircuit/js/engine.js; owner, 2026-12-09: a single-player
// auto-battler against shadow teams, its fights "in a more poketactica setting"). The roster is the species Poketactica
// can field; A FIGHT IS A POKETACTICA BATTLE played by its own engine with the computer on both seats, the same every
// time, pinned to one revision of Poketactica's rules; buying, training, selling and moving; hearts and wins; the house
// team; a run that replays from its seed and actions (the teams fought are in the recipe); a view that tells nothing of
// shops to come.
// Pure: node only.   node overworld/tests/shadowcircuit_engine_test.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
const RAW = await import(pathToFileURL(path.join(ROOT, 'shadowcircuit/js/engine.js')).href);
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + JSON.stringify(extra).slice(0, 500) : '')); } };
const J = JSON.stringify;
A(RAW.create('early') === null, 'no run without the data and a roster');
const { E, ROWS, DATA, byKey, foeFor } = await import('./shadowcircuit_lib.mjs');
const B = await import(pathToFileURL(path.join(ROOT, 'poketactica/js/engine/battle.js')).href);
const RP = await import(pathToFileURL(path.join(ROOT, 'poketactica/js/replay.js')).href);

// ---------- the roster ----------
{
	const win = { G: {} };
	new Function('window', 'G', fs.readFileSync(path.join(ROOT, 'micasurvivor/js/data/sprites-meta.js'), 'utf8'))(win, win.G);
	const META = win.G.SPRITE_META;
	A(ROWS.length > 1000 && ROWS.length < 4096 && ROWS.every((r) => DATA.species[r[0]] && r[1] >= 1 && r[1] <= 5), 'the roster: ' + ROWS.length + ' species the data knows, each with a tier 1 to 5');
	A(ROWS.every((r) => { const s = DATA.species[r[0]], m = META[s.num]; return m && m.a && m.a.Idle && m.a.Walk && s.learnset.some(([, id]) => DATA.moves[id] && DATA.moves[id].power > 0); }), 'every one of them can be fielded in Poketactica: it has a 3D sprite sheet and a move that does damage');
	A(J(ROWS.map((r) => r[0])) === J(ROWS.map((r) => r[0]).slice().sort()) && new Set(ROWS.map((r) => r[0])).size === ROWS.length, 'it is in a fixed order, no monster twice (a unit is named by its place in it)');
	const tiers = [1, 2, 3, 4, 5].map((t) => ROWS.filter((r) => r[1] === t).length);
	const m = E.mon(byKey('pikachu'));
	A(tiers.every((n) => n > 80) && tiers[0] > tiers[4] && m.name === 'Pikachu' && m.types.join() === 'Electric' && /\.png$/.test(m.sprite) && m.price === m.tier + 1 && E.mon(-1) === null && E.mon(99999) === null, 'every tier is well stocked; a monster has its name, types and sprite from the data and costs its tier + 1', tiers);
	A(E.cleanTeam([{ r: 3, lv: 1 }]).length === 1 && E.cleanTeam([]) === null && E.cleanTeam([{ r: -1, lv: 1 }]) === null && E.cleanTeam([{ r: 3, lv: 4 }]) === null && E.cleanTeam([{ r: ROWS.length, lv: 1 }]) === null && E.cleanTeam(Array(6).fill({ r: 1, lv: 1 })) === null && E.cleanTeam('x') === null && E.cleanTeam([{ r: 1.5, lv: 1 }]) === null, 'a team is 1 to 5 real monsters at level 1 to 3; anything else is not a team');
}
// ---------- a unit is a Poketactica figurine ----------
const U = (key, lv = 1) => ({ r: byKey(key), lv });
{
	const f1 = E.figurine(U('pikachu', 1)), f3 = E.figurine(U('pikachu', 3));
	A(f1.species === 'pikachu' && f1.level === 20 && f3.level === 45 && E.figurine(U('pikachu', 2)).level === 32 && f1.equipped.length >= 1 && f1.equipped.length <= 4 && f1.equipped.every((m) => DATA.moves[m]), 'a unit is a Poketactica figurine of its species: level 20, 32 or 45, with the moves it has learned by then');
	A(J(E.figurine(U('pikachu', 1))) === J(f1) && J(E.figurine(U('pikachu', 3)).equipped) !== J(f1.equipped), 'the same monster at the same level is the same figurine for everybody (a trained one knows later moves)');
	const s1 = E.statsOf(U('pikachu', 1)), s3 = E.statsOf(U('pikachu', 3));
	A(s3.maxHP > s1.maxHP * 1.5 && s3.atk > s1.atk * 1.5 && s1.move >= 3 && s1.types.join() === 'Electric', 'its numbers are Poketactica\'s own, and training raises them');
}
// ---------- a fight is a Poketactica battle ----------
{
	const mine = [U('pikachu'), U('squirtle')], foe = [U('charmander'), U('bulbasaur')];
	const setup = E.fightSetup(mine, foe, 1);
	A(setup.pvp.step === true && setup.rev === E.PT_REV && setup.pvp.seats.length === 2 && setup.pvp.seats.every((s) => s.cpu) && setup.pvp.seats[0].team.map((f) => f.species).join() === 'pikachu,squirtle' && setup.pvp.seats[1].team.map((f) => f.species).join() === 'charmander,bulbasaur' && setup.map.w === 8, 'its setup: a Poketactica watched match on a duel arena, the computer on both seats, your team on seat a in the order it is lined up');
	A(E.arenaFor(1) === 'duel-hill' && E.arenaFor(2) === 'duel-moat' && E.arenaFor(3) === 'duel-prism' && E.arenaFor(4) === 'duel-hill' && E.fightSetup(mine, foe, 2).map.name !== setup.map.name, 'the arena changes with the round');
	const x = E.simulate(mine, foe, 'seed-1', 1), y = E.simulate(mine, foe, 'seed-1', 1);
	A(J(x) === J(y) && typeof x.win === 'boolean' && x.steps >= 2 && x.steps <= E.STEPS_MAX && x.turns >= 1 && (x.winner === 'a') === x.win, 'the same teams and seed: the same fight', x);
	// it IS what Poketactica's engine says: play the same battle with its engine here
	const S = B.newBattle('seed-1', E.fightSetup(mine, foe, 1), DATA);
	let n = 0; while (!S.over) { if (!B.act(S, { t: 'cpu' }, DATA).ok) break; n++; }
	A(S.over && n === x.steps && (S.pvp.winner === 'a') === x.win && S.turn === x.turns && S.log.some((e) => e.t === 'hit') && S.log.some((e) => e.t === 'move') && S.log.some((e) => e.t === 'ko'), 'its result is the Poketactica engine\'s: the figurines walk, strike and faint by its rules, and its winner wins', [n, S.pvp.winner, S.turn]);
	// the recipe its page plays
	const last = { mine, foe, bseed: 'seed-1', round: 1, steps: x.steps, by: 'bob_1' };
	const rec = E.fightRecipe(last);
	const R2 = B.replay(rec.seed, rec.setup, rec.actions, DATA);
	A(RP.validRecipe(rec) && rec.setup.pvp.step === true && rec.actions.length === x.steps && rec.actions.every((a) => a.t === 'cpu') && R2.over && (R2.pvp.winner === 'a') === x.win && /bob_1's shadow/.test(rec.label), 'the fight\'s Poketactica recipe (what its page is given to show) replays to the same winner');
	A(E.PT_REV === 13 && B.RULES_REV >= E.PT_REV, 'fights are pinned to one revision of Poketactica\'s rules (Poketactica keeps old revisions playable, so a run replays the same after its rules move on)');
	// neither seat is favoured, and every fight ends
	let a = 0, ended = true, maxSteps = 0;
	for (let g = 0; g < 60; g++) { const t1 = E.houseTeam('f' + g, 1 + (g % 8)), t2 = E.houseTeam('g' + g, 1 + (g % 8)); const s = E.simulate(t1, t2, 's' + g, 1 + (g % 8)); if (s.win) a++; if (s.steps >= E.STEPS_MAX) ended = false; maxSteps = Math.max(maxSteps, s.steps); }
	A(ended && maxSteps <= 62 && a > 15 && a < 45, '60 fights between house teams all end (Poketactica calls a match on HP after 30 rounds), and neither seat wins them all', [a, maxSteps]);
	const strong = [1, 2, 3].map(() => U('mewtwo', 3));
	A(!E.simulate([U('caterpie')], strong, 'x', 1).win && E.simulate(strong, [U('caterpie')], 'x', 1).win, 'a team of three Mewtwo at level 45 beats one Caterpie, from either seat');
}
// ---------- a run ----------
{
	const S = E.create('engine-1');
	A(S.phase === 'shop' && S.round === 1 && S.level === 1 && S.coins === E.START_COINS && S.hearts === E.HEARTS && S.team.every((u) => !u) && S.offers.length === E.OFFERS && S.offers.every((o) => o.price === E.mon(o.r).price) && S.roster === E.ROSTER_VERSION && S.rev === E.RULES_REV && E.create('bad seed!') === null, 'a new run: round 1, 10 coins, 3 hearts, an empty team, a shop of 5');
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
	A(!E.act(S, { t: 'fight', foe: [] }).ok && !E.act(S, { t: 'fight', foe: [{ r: 99999, lv: 1 }] }).ok && !E.act(S, { t: 'fight' }).ok && S.n === 0, 'a fight needs a real team to fight');
	const mine = E.teamOf(S), coins = S.coins, weak = foeFor(S, true);
	const r = E.act(S, { t: 'fight', foe: weak, by: 'bob_1' });
	A(r.ok && r.battle.win && S.wins === 1 && S.level === 2 && S.round === 2 && S.hearts === 3 && S.coins === coins + E.ROUND_COINS + E.WIN_COINS && S.last.win && S.last.by === 'bob_1' && J(S.last.mine) === J(mine) && S.last.arena === 'duel-hill' && S.last.steps === r.battle.steps && J(E.simulate(S.last.mine, S.last.foe, S.last.bseed, S.last.round)) === J(r.battle), 'a win: +1 win, the next round, 8 coins and 2 more; the view holds all it takes to play the fight again');
	const strong = foeFor(S, false);
	const r2 = E.act(S, { t: 'fight', foe: strong, by: '<script>' });
	A(r2.ok && !r2.battle.win && S.wins === 1 && S.losses === 1 && S.hearts === 2 && S.round === 3 && S.last.by === '' && S.last.arena === 'duel-moat' && E.capFor(S.round) === 4, 'a loss: a heart, no win, the next round (a name that is not a username is dropped)');
	A(E.label(S) === 'Level 2/8 · round 3 · 2 hearts', 'the label a friend sees', E.label(S));
	E.act(S, { t: 'fight', foe: foeFor(S, false) }); const end = E.act(S, { t: 'fight', foe: foeFor(S, false) });
	A(end.ok && S.phase === 'lost' && S.hearts === 0 && E.starsFor(S) === E.STARS.PER_LEVEL && !E.act(S, { t: 'reroll' }).ok && !E.act(S, { t: 'fight', foe: weak }).ok, 'the third loss ends the run; it pays its 1 win');
	const W = E.create('engine-win'); W.coins = 30; W.offers.forEach((o, i) => E.act(W, { t: 'buy', i }));
	for (let i = 0; i < 8; i++) E.act(W, { t: 'fight', foe: foeFor(W, true) });
	A(W.phase === 'won' && W.wins === 8 && E.starsFor(W) === 8 * E.STARS.PER_LEVEL + E.STARS.WIN && E.label(W) === 'Cleared all 8 levels', '8 wins clear the circuit: 5 stars a win and 20 more');
}
{
	// the house team
	const h1 = E.houseTeam('house', 1), h8 = E.houseTeam('house', 8);
	const worth = (t) => t.reduce((n, u) => n + E.mon(u.r).price * (u.lv === 1 ? 1 : u.lv === 2 ? 2 : 4), 0);
	A(J(h1) === J(E.houseTeam('house', 1)) && J(h1) !== J(E.houseTeam('house', 2)) && E.cleanTeam(h1) && E.cleanTeam(h8) && h1.length <= 3 && h8.length <= 5 && worth(h1) <= 8 && worth(h8) > worth(h1) * 2.5, 'the house team: the same for the same seed and round, within the places open by then, and worth more each round', [worth(h1), worth(h8)]);
	let ok = true; for (let g = 0; g < 200; g++) for (let r = 1; r <= 10; r++) { const t = E.houseTeam('h' + g, r); if (!E.cleanTeam(t) || t.length > E.capFor(r) || new Set(t.map((u) => u.r)).size !== t.length) ok = false; }
	A(ok, '2,000 house teams are all real teams');
}
// ---------- replays ----------
{
	let rnd = 13; const r = () => { rnd = (Math.imul(rnd, 1103515245) + 12345) >>> 0; return rnd / 4294967296; };
	let checked = 0, fights = 0;
	for (let g = 0; g < 16; g++) {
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
			A(E.restore({ ...o, coins: o.coins + 50 }) === null && E.restore({ ...o, roster: 1 }) === null && E.restore({ ...o, rev: 1 }) === null && E.restore({ ...o, acts: o.acts + 'zz' }) === null && E.restore(null) === null, 'a save that does not replay to what it claims, or was played with the first rules or roster, is not restored');
		}
	}
	A(checked === 16 && fights >= 40, '16 runs, bought and trained and moved and sold through, replay to the same table from seed + actions', [checked, fights]);
	A(E.replay('rp1', 'q') === null && E.replay('rp1', 'fB__B') === null && E.replay('rp1', 'sA') === null && E.replay('bad seed', '') === null, 'a recipe that breaks a rule does not replay (a fight against something that is not a team)');
}
{
	const src = fs.readFileSync(path.join(ROOT, 'shadowcircuit/js/engine.js'), 'utf8').replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
	A(!/Math\.random|Date\.|performance\.|document\.|window\.|fetch\(/.test(src), 'the engine uses no clock, no Math.random and no page (a run replays the same everywhere)');
}
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
