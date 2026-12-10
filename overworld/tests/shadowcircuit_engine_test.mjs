// shadowcircuit_engine_test.mjs — Shadow Circuit's rules (shadowcircuit/js/engine.js; owner, 2026-12-09: a single-player
// auto-battler against shadow teams, its fights Poketactica battles; then "8 sets of 3 levels ... up to 10 pokemon ...
// trainers as jokers/charms ... pick from 3 opponents"). The roster is the species Poketactica can field; A FIGHT IS A
// POKETACTICA BATTLE played by its own engine with the computer on both seats, pinned to one revision of its rules;
// 24 levels in 8 sets, the third of each a boss; a team grows to 10; every trainer does what its text says, for the
// player and for the team fought; buying, training, selling, moving, hiring; hearts and wins; the 3 house teams of a
// level; a run that replays from its seed and actions; a view that tells nothing of shops to come.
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
	A(E.cleanTeam([{ r: 3, lv: 1 }]).length === 1 && E.cleanTeam([]) === null && E.cleanTeam([{ r: -1, lv: 1 }]) === null && E.cleanTeam([{ r: 3, lv: 4 }]) === null && E.cleanTeam([{ r: ROWS.length, lv: 1 }]) === null && E.cleanTeam(Array(10).fill({ r: 1, lv: 1 })).length === 10 && E.cleanTeam(Array(11).fill({ r: 1, lv: 1 })) === null && E.cleanTeam('x') === null && E.cleanTeam([{ r: 1.5, lv: 1 }]) === null, 'a team is 1 to 10 real monsters at level 1 to 3; anything else is not a team');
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
const O = (o = {}) => ({ round: 1, mt: [], ft: [], boss: 0, ...o });
{
	const mine = [U('pikachu'), U('squirtle')], foe = [U('charmander'), U('bulbasaur')];
	const setup = E.fightSetup(mine, foe, O());
	A(setup.pvp.step === true && setup.rev === E.PT_REV && setup.pvp.seats.length === 2 && setup.pvp.seats.every((s) => s.cpu) && setup.pvp.seats[0].team.map((f) => f.species).join() === 'pikachu,squirtle' && setup.pvp.seats[1].team.map((f) => f.species).join() === 'charmander,bulbasaur' && setup.map.w === 8, 'its setup: a Poketactica watched match on a duel arena, the computer on both seats, your team on seat a in the order it is lined up');
	A(E.arenaFor(1) === 'duel-hill' && E.arenaFor(2) === 'duel-moat' && E.arenaFor(3) === 'duel-prism' && E.arenaFor(4) === 'duel-hill' && E.fightSetup(mine, foe, O({ round: 2 })).map.name !== setup.map.name, 'the arena changes with the fight');
	const x = E.simulate(mine, foe, 'seed-1', O()), y = E.simulate(mine, foe, 'seed-1', O());
	A(J(x) === J(y) && typeof x.win === 'boolean' && x.steps >= 2 && x.steps <= E.STEPS_MAX && x.turns >= 1 && (x.winner === 'a') === x.win, 'the same teams and seed: the same fight', x);
	const S = B.newBattle('seed-1', E.fightSetup(mine, foe, O()), DATA);
	let n = 0; while (!S.over) { if (!B.act(S, { t: 'cpu' }, DATA).ok) break; n++; }
	A(S.over && n === x.steps && (S.pvp.winner === 'a') === x.win && S.turn === x.turns && S.log.some((e) => e.t === 'hit') && S.log.some((e) => e.t === 'move') && S.log.some((e) => e.t === 'ko'), 'its result is the Poketactica engine\'s: the figurines walk, strike and faint by its rules, and its winner wins', [n, S.pvp.winner, S.turn]);
	const last = { mine, foe, mt: [], ft: [], boss: 0, bseed: 'seed-1', round: 1, level: 1, steps: x.steps, by: 'bob_1' };
	const rec = E.fightRecipe(last);
	const R2 = B.replay(rec.seed, rec.setup, rec.actions, DATA);
	A(RP.validRecipe(rec) && rec.setup.pvp.step === true && rec.actions.length === x.steps && rec.actions.every((a) => a.t === 'cpu') && R2.over && (R2.pvp.winner === 'a') === x.win && /bob_1's shadow/.test(rec.label), 'the fight\'s Poketactica recipe (what its page is given to show) replays to the same winner');
	// who did what: read from the battle's own log
	{
		const dealt = { a: 0, b: 0 }, kos = { a: 0, b: 0 }, sideOf = Object.fromEntries(S.units.map((u) => [u.uid, u.side]));
		for (const e of S.log) { if (e.t === 'hit' && e.dmg > 0 && sideOf[e.uid]) dealt[sideOf[e.uid]] += e.dmg; if (e.t === 'ko' && sideOf[e.by]) kos[sideOf[e.by]]++; }
		const sum = (rows, k) => rows.reduce((n, r) => n + r[k], 0), R = x.report;
		A(R && R.a.length === mine.length && R.b.length === foe.length && sum(R.a, 0) === dealt.a && sum(R.b, 0) === dealt.b && sum(R.a, 1) === kos.a && sum(R.b, 1) === kos.b && dealt.a + dealt.b > 0, 'a fight reports what each monster did: the damage and the knock-outs add up to those of the battle log', [R, dealt, kos]);
		A(sum(R.a, 2) === S.units.filter((u) => u.side === 'a' && u.hp > 0).length && sum(R.b, 2) === S.units.filter((u) => u.side === 'b' && u.hp > 0).length && (x.win ? sum(R.b, 2) === 0 : sum(R.a, 2) === 0), '... and who was still standing (none of the loser)');
		x.report.a[0][0] = 9999;
		A(E.simulate(mine, foe, 'seed-1', O()).report.a[0][0] !== 9999, 'a report handed out is a copy (the kept fight is not changed through it)');
	}
	A(J(rec.names) === J({ a: 'Your team', b: "bob_1's team" }) && J(E.fightRecipe({ ...last, by: '' }).names.b) === J('The house team') && RP.validRecipe(rec), 'the recipe names the seats, for the banners of the battlefield');
	{
		const weak = [{ r: mine[0].r, lv: 1 }], strong = [{ r: mine[0].r, lv: 3 }], ty = E.mon(mine[0].r).types[0], tt = E.TRAINERS.find((t) => t.type === ty);
		A(E.power(strong) > E.power(weak) && E.power([...weak, ...weak]) > E.power(weak) && E.power(weak, [], 5) > E.power(weak) && (!tt || E.power(weak, [tt.id]) > E.power(weak)) && Number.isInteger(E.power(mine)), 'the strength figure of a team rises with levels, numbers, the levels of a boss and a fitting trainer');
	}
	A(E.PT_REV === 13 && B.RULES_REV >= E.PT_REV, 'fights are pinned to one revision of Poketactica\'s rules (Poketactica keeps old revisions playable, so a run replays the same after its rules move on)');
	let a = 0, ended = true, maxSteps = 0;
	for (let g = 0; g < 60; g++) { const lv = 1 + (g % 24), t1 = E.houseTeam('f' + g, lv, 0), t2 = E.houseTeam('g' + g, lv, 1); const s = E.simulate(t1, t2, 's' + g, O({ round: lv })); if (s.win) a++; if (s.steps >= E.STEPS_MAX) ended = false; maxSteps = Math.max(maxSteps, s.steps); }
	A(ended && maxSteps <= 62 && a > 15 && a < 45, '60 fights between house teams of every level all end (Poketactica calls a match on HP after 30 rounds), and neither seat wins them all', [a, maxSteps]);
	const strong = [1, 2, 3].map(() => U('mewtwo', 3));
	A(!E.simulate([U('caterpie')], strong, 'x', O()).win && E.simulate(strong, [U('caterpie')], 'x', O()).win, 'a team of three Mewtwo at level 45 beats one Caterpie, from either seat');
	// a team of 10: all 10 are in the battle, 6 on the board at a time
	const ten = E.houseTeam('ten', 24, 0);
	const S10 = B.newBattle('ten', E.fightSetup(ten, E.houseTeam('ten', 24, 1), O({ round: 24 })), DATA);
	let most = 0, k10 = 0; while (!S10.over && k10 < 200) { B.act(S10, { t: 'cpu' }, DATA); k10++; most = Math.max(most, S10.units.filter((u) => u.side === 'a' && u.hp > 0 && u.x != null).length); }
	A(ten.length === 10 && S10.units.filter((u) => u.side === 'a').length === 10 && most <= 6 && most >= 4 && S10.over && S10.units.filter((u) => u.side === 'a' && (u.x != null || u.hp <= 0)).length > 6, 'a team of 10 brings all 10 to the battle: 6 on the board at a time, the rest come on as room is made', [most, S10.units.filter((u) => u.side === 'a' && (u.x != null || u.hp <= 0)).length]);
}
// ---------- sets, levels, bosses ----------
{
	A(E.LEVELS === 24 && E.SETS === 8 && E.PER_SET === 3 && E.setOf(1) === 1 && E.setOf(3) === 1 && E.setOf(4) === 2 && E.setOf(24) === 8 && E.stageOf(1) === 1 && E.stageOf(3) === 3 && E.stageOf(22) === 1, 'a run is 24 levels: 8 sets of 3');
	A([3, 6, 9, 24].every((l) => E.isBoss(l)) && [1, 2, 4, 23].every((l) => !E.isBoss(l)) && E.bossBonus(3) === 4 && E.bossBonus(24) === 11 && E.bossBonus(2) === 0, 'the third level of every set is a boss: its team fights 4 levels higher in set 1, up to 11 in set 8');
	A([1, 3].every((l) => E.capFor(l) === 3) && E.capFor(4) === 4 && E.capFor(7) === 5 && E.capFor(16) === 8 && E.capFor(22) === 10 && E.capFor(24) === 10 && E.SLOTS === 10, 'a team has 3 places in set 1 and one more each set: 10 in set 8');
	const mine = [U('pikachu')], foe = [U('squirtle')];
	const plain = E.fightSetup(mine, foe, O()), boss = E.fightSetup(mine, foe, O({ boss: 7 }));
	A(plain.pvp.seats[1].team[0].level === 20 && boss.pvp.seats[1].team[0].level === 27 && boss.pvp.seats[0].team[0].level === 20, 'a boss\'s levels are added to the team you fight, not to yours');
}
// ---------- trainers ----------
{
	A(E.TRAINERS.length === 24 && new Set(E.TRAINERS.map((t) => t.id)).size === 24 && E.TRAINERS.every((t) => t.name && t.text && t.price >= 5 && t.price <= 8) && E.MAX_TRAINERS === 5, '24 trainers, each with a name, a price and a line that says what it does');
	const typed = E.TRAINERS.filter((t) => t.types);
	const covered = new Set(typed.flatMap((t) => t.types));
	A(typed.length === 17 && covered.size === 18 && E.trainer('brock').types.join() === 'Rock,Ground', 'the 17 type trainers cover all 18 types between them');
	const L = (key, i, tr) => E.levelBonus(U(key), i, tr);
	A(L('squirtle', 1, ['misty']) === 6 && L('pikachu', 1, ['misty']) === 0 && L('squirtle', 1, ['misty', 'surge']) === 6 && L('geodude', 1, ['brock']) === 6 && L('onix', 1, ['brock']) === 6, 'a type trainer: its type fights 6 levels higher (a monster with two of its types gets it once)');
	A(L('pikachu', 3, ['blue']) === 2 && L('pikachu', 0, ['red']) === 10 && L('pikachu', 1, ['red']) === 0 && L('pikachu', 0, ['red', 'blue', 'surge']) === 18, 'Blue: everyone +2; Red: the first in the line +10; they add up');
	A(['giovanni', 'oak', 'joy', 'bill', 'daycare'].every((id) => L('pikachu', 0, [id]) === 0), 'the trainers that change the run do not change a fight');
	const s = E.fightSetup([U('squirtle'), U('pikachu')], [U('squirtle'), U('charmander')], O({ mt: ['misty', 'red'], ft: ['blaine'], boss: 4 }));
	A(s.pvp.seats[0].team.map((f) => f.level).join() === '36,20' && s.pvp.seats[1].team.map((f) => f.level).join() === '24,30', 'in a fight each side has its own trainers: yours raise yours, theirs raise theirs (on top of a boss\'s levels)');
	A(E.cleanTrainers(['misty', 'oak']).length === 2 && E.cleanTrainers(null).length === 0 && E.cleanTrainers(['misty', 'misty']) === null && E.cleanTrainers(['nobody']) === null && E.cleanTrainers(['a', 'b', 'c', 'd', 'e', 'f']) === null && E.cleanTrainers('misty') === null && E.cleanTrainers(E.TRAINERS.slice(0, 5).map((t) => t.id)).length === 5, 'a list of trainers is up to 5 known ones, none twice');
	// a trainer can turn a fight
	let turned = 0;
	for (let g = 0; g < 30; g++) { const a = [U('squirtle'), U('totodile'), U('psyduck')], b = [U('charmander'), U('bulbasaur'), U('pikachu')]; if (!E.simulate(a, b, 't' + g, O()).win && E.simulate(a, b, 't' + g, O({ mt: ['misty', 'blue'] })).win) turned++; }
	A(turned >= 1, 'trainers matter: fights a Water team lost are won with Misty and Blue behind it', turned);
}
// ---------- every trainer has a face ----------
{
	const SCP = await import(pathToFileURL(path.join(ROOT, 'shadowcircuit/js/portraits.js')).href);
	const PTP = await import(pathToFileURL(path.join(ROOT, 'poketactica/js/td/portraits.js')).href);
	const ids = E.TRAINERS.map((t) => t.id), mine = ids.filter((id) => SCP.PORTRAITS[id]), theirs = ids.filter((id) => !SCP.PORTRAITS[id] && PTP.PORTRAITS[id]);
	A(mine.length + theirs.length === 24 && mine.length === 19 && theirs.join() === 'brock,misty,surge,erika,lance', 'every trainer has a portrait: 19 drawn here, and the five Poketactica has', ids.filter((id) => !SCP.PORTRAITS[id] && !PTP.PORTRAITS[id]));
	A(SCP.portraitProblems(mine).length === 0 && Object.keys(SCP.PORTRAITS).every((id) => E.trainer(id)), 'each is 20 rows of 20 letters its palette knows (and none is of somebody who is not a trainer)', SCP.portraitProblems(mine).slice(0, 5));
	const pics = ids.map((id) => (SCP.PORTRAITS[id] ? SCP.portraitSvg(id) : PTP.portraitSvg(id)));
	A(new Set(pics).size === 24 && pics.every((s) => s.startsWith('<svg') && s.length > 400) && SCP.portraitSrc('giovanni').startsWith('data:image/svg+xml,') && SCP.portraitSrc('nobody') === '', 'no two trainers look the same; a portrait is an SVG picture');
	const faces = mine.map((id) => SCP.PORTRAITS[id].rows.join('').replace(/[^s]/g, '').length);
	A(faces.every((n) => n >= 40 && n <= 130) && mine.every((id) => SCP.PORTRAITS[id].rows.slice(14).join('').includes('c')) && mine.every((id) => /[ew]|E/.test(SCP.PORTRAITS[id].rows[8])), 'each shows a face (skin, eyes) over what the trainer wears', faces);
}
// ---------- a run ----------
{
	const S = E.create('engine-1');
	A(S.phase === 'shop' && S.round === 1 && S.level === 1 && S.coins === E.START_COINS && S.hearts === E.HEARTS && S.team.length === 10 && S.team.every((u) => !u) && S.trainers.length === 0 && S.offers.length === E.OFFERS && S.hire.length === E.TRAINER_OFFERS && S.offers.every((o) => o.price === E.mon(o.r).price) && S.hire.every((o) => o.price === E.trainer(o.id).price) && S.roster === E.ROSTER_VERSION && S.rev === E.RULES_REV && E.create('bad seed!') === null, 'a new run: level 1, 10 coins, 3 hearts, an empty team, a shop of 5 monsters and 2 trainers');
	A(J(E.create('engine-1').offers) === J(S.offers) && J(E.create('engine-1').hire) === J(S.hire), 'the same seed opens the same shop');
	A(!E.act(S, { t: 'fight', foe: [{ r: 1, lv: 1 }] }).ok, 'no fight with an empty team');
	const cheap = S.offers.map((o, i) => [o, i]).sort((a, b) => a[0].price - b[0].price);
	const [o0, i0] = cheap[0];
	A(E.act(S, { t: 'buy', i: i0 }).ok && S.team[0].r === o0.r && S.team[0].lv === 1 && S.coins === E.START_COINS - o0.price && S.offers[i0] === null && !E.act(S, { t: 'buy', i: i0 }).ok, 'a bought monster takes the first free place; an offer sells once');
	A(!E.act(S, { t: 'buy', i: cheap[1][1], at: 0 }).ok && !E.act(S, { t: 'buy', i: cheap[1][1], at: 3 }).ok && !E.act(S, { t: 'buy', i: 9 }).ok, 'not onto a taken place, nor a place not open yet');
	S.coins = 60;
	A(E.act(S, { t: 'buy', i: cheap[1][1], at: 2 }).ok && S.team[2].r === cheap[1][0].r && S.team[1] === null, 'a place can be chosen');
	A(E.act(S, { t: 'move', a: 2, b: 1 }).ok && S.team[1] && !S.team[2] && E.act(S, { t: 'move', a: 0, b: 1 }).ok && S.team[0].r === cheap[1][0].r && !E.act(S, { t: 'move', a: 0, b: 3 }).ok && !E.act(S, { t: 'move', a: 2, b: 2 }).ok, 'monsters move to an empty place or swap with another, within the open places');
	const u = S.team[0], c0 = S.coins, t1 = E.trainCost(u, S);
	A(t1 === E.mon(u.r).price && E.act(S, { t: 'train', at: 0 }).ok && u.lv === 2 && S.coins === c0 - t1 && E.trainCost(u, S) === E.mon(u.r).price * 2 && E.act(S, { t: 'train', at: 0 }).ok && u.lv === 3 && E.trainCost(u, S) === null && !E.act(S, { t: 'train', at: 0 }).ok, 'training costs the monster\'s price, then double; level 3 is the top');
	const spent = u.spent, c1 = S.coins;
	A(spent === E.mon(u.r).price * 4 && E.sellValue(u) === Math.floor(spent / 2) && E.act(S, { t: 'sell', at: 0 }).ok && S.coins === c1 + Math.floor(spent / 2) && S.team[0] === null && !E.act(S, { t: 'sell', at: 0 }).ok, 'selling gives back half of everything spent on it');
	// hiring
	const h0 = S.hire[0], c2 = S.coins;
	A(E.act(S, { t: 'hire', i: 0 }).ok && S.trainers.join() === h0.id && S.coins === c2 - h0.price && S.hire[0] === null && !E.act(S, { t: 'hire', i: 0 }).ok && !E.act(S, { t: 'hire', i: 5 }).ok, 'a trainer is hired for its price, once');
	const before = J([S.offers, S.hire]), c3 = S.coins;
	A(E.act(S, { t: 'reroll' }).ok && S.coins === c3 - 1 && J([S.offers, S.hire]) !== before && S.offers.every(Boolean) && S.hire.every((o) => o && o.id !== h0.id), 'a reroll costs 1 coin and restocks the monsters and the trainers (never one you have)');
	const c4 = S.coins;
	A(E.act(S, { t: 'fire', i: 0 }).ok && S.trainers.length === 0 && S.coins === c4 + Math.floor(h0.price / 2) && !E.act(S, { t: 'fire', i: 0 }).ok, 'letting a trainer go gives back half its price');
	S.trainers = ['brock', 'misty', 'surge', 'erika', 'koga'];
	A(!E.act(S, { t: 'hire', i: S.hire.findIndex(Boolean) }).ok, 'no more than 5 trainers');
	S.coins = 0; S.trainers = [];
	A(!E.act(S, { t: 'reroll' }).ok && !E.act(S, { t: 'buy', i: 0 }).ok && !E.act(S, { t: 'hire', i: 0 }).ok, 'no coins, no shopping');
	const v = E.view(S);
	A(v.rs === undefined && v.seed === undefined && !J(v).includes(S.seed) && v.team.length === 10 && v.cap === 3 && v.set === 1 && v.stage === 1 && v.boss === 0 && v.offers.length === 5 && v.hire.length === 2 && Array.isArray(v.trainers) && v.run, 'the view: the set and level, the team, the trainers, the shop, a run id; not the seed, nor the dice of shops to come');
}
{
	// the trainers that change the run
	const mk = (tr) => { const S = E.create('engine-tr'); S.coins = 30; S.offers.forEach((o, i) => E.act(S, { t: 'buy', i })); S.trainers = tr; return S; };
	const plain = mk([]), gio = mk(['giovanni']);
	const w = foeFor(plain, true);
	const c0 = plain.coins; E.act(plain, { t: 'fight', foe: w }); E.act(gio, { t: 'fight', foe: w });
	A(plain.coins === c0 + E.ROUND_COINS + E.WIN_COINS && gio.coins === c0 + E.ROUND_COINS + E.WIN_COINS + 3 && gio.last.coins === plain.last.coins + 3, 'Giovanni: +3 coins after every fight');
	const oak = mk(['oak']); E.act(oak, { t: 'reroll' });
	A(oak.offers.length === 7 && E.offersFor(oak) === 7 && E.offersFor(plain) === 5, 'Prof. Oak: the shop shows 7 monsters');
	const bill = mk(['bill']); const cb = bill.coins;
	A(E.rerollCost(bill) === 0 && E.view(bill).reroll === 0 && E.act(bill, { t: 'reroll' }).ok && bill.coins === cb && E.rerollCost(bill) === 1 && E.act(bill, { t: 'reroll' }).ok && bill.coins === cb - 1, 'Bill: the first reroll of a shop is free, the next costs 1');
	const dc = mk(['daycare']); const u = dc.team.find(Boolean);
	A(E.trainCost(u, dc) === Math.max(1, E.mon(u.r).price - 1) && E.trainCost(u, plain) === E.mon(u.r).price, 'Day-Care Couple: training costs 1 coin less');
	// Nurse Joy and the boss's pay: a run set on a boss level with a heart lost
	const boss = (tr) => { const S = mk(tr); S.wins = 2; S.level = 3; S.hearts = 2; return S; };
	const j = boss(['joy']), nj = boss([]);
	const wj = foeFor(j, true), cj = j.coins;
	A(wj && E.act(j, { t: 'fight', foe: wj }).ok && j.last.win && j.last.boss === 4 && j.hearts === 3 && j.last.healed === 1 && j.coins === cj + E.ROUND_COINS + E.WIN_COINS + E.BOSS_COINS, 'a boss beaten pays 6 more coins; Nurse Joy gives back a heart');
	A(E.act(nj, { t: 'fight', foe: foeFor(nj, true) }).ok && nj.hearts === 2 && nj.last.healed === 0, '(without her, the heart stays lost)');
	const full = boss(['joy']); full.hearts = 3; E.act(full, { t: 'fight', foe: foeFor(full, true) });
	A(full.hearts === 3, 'never more than 3 hearts');
}
{
	// winning and losing a fight
	const S = E.create('engine-2'); S.coins = 30; S.offers.forEach((o, i) => E.act(S, { t: 'buy', i }));
	A(!E.act(S, { t: 'fight', foe: [] }).ok && !E.act(S, { t: 'fight', foe: [{ r: 99999, lv: 1 }] }).ok && !E.act(S, { t: 'fight' }).ok && !E.act(S, { t: 'fight', foe: [{ r: 1, lv: 1 }], ft: ['nobody'] }).ok && S.n === 0, 'a fight needs a real team (and real trainers) to fight');
	const mine = E.teamOf(S), coins = S.coins, weak = foeFor(S, true);
	const r = E.act(S, { t: 'fight', foe: weak, ft: ['koga'], by: 'bob_1' });
	A(r.ok && r.battle.win && S.wins === 1 && S.level === 2 && S.round === 2 && S.hearts === 3 && S.coins === coins + E.ROUND_COINS + E.WIN_COINS && S.last.win && S.last.by === 'bob_1' && J(S.last.mine) === J(mine) && S.last.ft.join() === 'koga' && S.last.level === 1 && S.last.arena === 'duel-hill' && S.last.steps === r.battle.steps && J(E.simulate(S.last.mine, S.last.foe, S.last.bseed, S.last)) === J(r.battle), 'a win: the next level, 8 coins and 2 more; the view holds all it takes to play the fight again (both sides\' trainers too)');
	const strong = foeFor(S, false);
	const r2 = E.act(S, { t: 'fight', foe: strong, by: '<script>' });
	A(r2.ok && !r2.battle.win && S.wins === 1 && S.level === 2 && S.losses === 1 && S.hearts === 2 && S.round === 3 && S.last.by === '' && S.last.arena === 'duel-moat', 'a loss: a heart, and the SAME level again (a name that is not a username is dropped)');
	A(E.label(S) === 'Level 2/24 · set 1 · 2 hearts', 'the label a friend sees', E.label(S));
	E.act(S, { t: 'fight', foe: foeFor(S, false) }); const end = E.act(S, { t: 'fight', foe: foeFor(S, false) });
	A(end.ok && S.phase === 'lost' && S.hearts === 0 && E.starsFor(S) === E.STARS.PER_LEVEL && !E.act(S, { t: 'reroll' }).ok && !E.act(S, { t: 'fight', foe: weak }).ok, 'the third loss ends the run; it pays its 1 level');
	const W = E.create('engine-win'); W.coins = 30; W.offers.forEach((o, i) => E.act(W, { t: 'buy', i }));
	const levels = [];
	for (let i = 0; i < 24; i++) { levels.push([W.level, E.view(W).set, E.view(W).boss]); E.act(W, { t: 'fight', foe: foeFor(W, true) }); }
	A(W.phase === 'won' && W.wins === 24 && E.starsFor(W) === 24 * E.STARS.PER_LEVEL + E.STARS.WIN && E.starsFor(W) === 60 && E.label(W) === 'Cleared all 24 levels', '24 wins clear the circuit: 60 stars');
	A(levels.map((l) => l[0]).join() === Array.from({ length: 24 }, (_, i) => i + 1).join() && levels[2][2] === 4 && levels[3][1] === 2 && levels[23][2] === 11 && E.label(E.replay(W.seed, W.acts, E.countActions(W.seed, W.acts) - 22)).includes('boss'), 'the levels come in order, the sets with them, a boss every third');
}
{
	// the 3 house teams of a level
	const worth = (t) => t.reduce((n, u) => n + E.mon(u.r).price * (u.lv === 1 ? 1 : u.lv === 2 ? 2 : 4), 0);
	const h = [0, 1, 2].map((k) => E.houseTeam('house', 5, k));
	A(new Set(h.map(J)).size === 3 && J(h[0]) === J(E.houseTeam('house', 5, 0)) && J(h[0]) !== J(E.houseTeam('house', 6, 0)) && h.every((t) => E.cleanTeam(t) && t.length <= E.capFor(5)), 'a level has 3 house teams, each the same every time, within the places open by then');
	A(worth(E.houseTeam('house', 1, 0)) <= 6 && worth(E.houseTeam('house', 24, 0)) > worth(E.houseTeam('house', 6, 0)) * 2.5 && E.houseTeam('house', 24, 0).length === 10, 'they are worth more each level, and field 10 by the last set', [worth(E.houseTeam('house', 1, 0)), worth(E.houseTeam('house', 24, 0))]);
	let ok = true, withTr = 0; for (let g = 0; g < 100; g++) for (let lv = 1; lv <= 24; lv++) for (let k = 0; k < 3; k++) { const t = E.houseTeam('h' + g, lv, k), tr = E.houseTrainers('h' + g, lv, k); if (!E.cleanTeam(t) || t.length > E.capFor(lv) || new Set(t.map((u) => u.r)).size !== t.length || !E.cleanTrainers(tr) || (E.setOf(lv) <= 2 && tr.length) || tr.length > 2) ok = false; if (tr.length) withTr++; }
	A(ok && withTr > 1000 && J(E.houseTrainers('house', 20, 1)) === J(E.houseTrainers('house', 20, 1)), '7,200 house teams are all real teams; from set 3 they bring a trainer, from set 5 two');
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
			S.hire.forEach((o, i) => { if (o && S.coins >= o.price + 6 && r() < 0.5) E.act(S, { t: 'hire', i }); });
			if (S.trainers.length > 1 && r() < 0.15) E.act(S, { t: 'fire', i: 0 });
			const k = Math.floor(r() * 3);
			if (E.act(S, { t: 'fight', foe: E.houseTeam(g % 3 ? S.seed : 'other' + g, S.level, k), ft: E.houseTrainers(g % 3 ? S.seed : 'other' + g, Math.min(24, S.level + (g % 2 ? 9 : 0)), k) }).ok) fights++;
		}
		const R = E.replay(S.seed, S.acts);
		if (R && (J(E.view(R)) === J(E.view(S)) || S.n === 0) && /^[A-Za-z0-9_-]*$/.test(S.acts) && S.acts.length < 6000) checked++;
		if (g === 1) {
			const n = E.countActions(S.seed, S.acts), half = E.replay(S.seed, S.acts, n >> 1);
			A(n > 4 && half.steps === n >> 1 && S.acts.startsWith(half.acts) && /f/.test(S.acts), 'a replay can stop at any action; the teams fought (and their trainers) are in the recipe');
			const o = E.serialize(E.replay(S.seed, S.acts, n - 1));
			A(J(E.view(E.restore(JSON.parse(J(o))))) === J(E.view(E.replay(S.seed, S.acts, n - 1))), 'a saved run is restored as it was');
			A(E.restore({ ...o, coins: o.coins + 50 }) === null && E.restore({ ...o, roster: 1 }) === null && E.restore({ ...o, rev: 2 }) === null && E.restore({ ...o, acts: o.acts + 'zz' }) === null && E.restore(null) === null, 'a save that does not replay to what it claims, or was played with earlier rules or another roster, is not restored');
		}
	}
	A(checked === 16 && fights >= 40, '16 runs, bought and trained and moved and sold and hired through, replay to the same table from seed + actions', [checked, fights]);
	A(E.replay('rp1', 'q') === null && E.replay('rp1', 'fB__BA') === null && E.replay('rp1', 'hZ') === null && E.replay('rp1', 'sA') === null && E.replay('bad seed', '') === null, 'a recipe that breaks a rule does not replay (a fight against something that is not a team)');
}
{
	const src = fs.readFileSync(path.join(ROOT, 'shadowcircuit/js/engine.js'), 'utf8').replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
	A(!/Math\.random|Date\.|performance\.|document\.|window\.|fetch\(/.test(src), 'the engine uses no clock, no Math.random and no page (a run replays the same everywhere)');
}
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
