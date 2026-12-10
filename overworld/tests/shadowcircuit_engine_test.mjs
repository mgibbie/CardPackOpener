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
	A([3, 6, 9, 24].every((l) => E.isBoss(l)) && [1, 2, 4, 23].every((l) => !E.isBoss(l)) && E.bossBonus(3) === 2 && E.bossBonus(24) === 9 && E.bossBonus(2) === 0, 'the third level of every set is a boss: its team fights 2 levels higher in set 1, up to 9 in set 8');
	// every boss has a RULE of its own (as a boss blind's): 12 of them, 8 drawn for a run from its seed
	{
		const R = E.BOSS_RULES, of = (seed) => Array.from({ length: 8 }, (_, k) => E.bossRule(seed, k * 3 + 3).id);
		A(R.length === 12 && new Set(R.map((b) => b.id)).size === 12 && new Set(R.map((b) => b.name)).size === 12 && new Set(R.map((b) => b.text)).size === 12 && R.every((b) => b.mine || b.foe || b.lv), '12 boss rules, each with a name, a line that says what it does, and something it does');
		A(new Set(of('boss-a')).size === 8 && J(of('boss-a')) === J(of('boss-a')) && J(of('boss-a')) !== J(of('boss-b')) && [1, 2, 3].every((l) => E.bossRule('boss-a', l).id === of('boss-a')[0]) && E.bossRule('boss-a', 4).id === of('boss-a')[1], 'a run draws 8 of them from its seed, none twice: the same for the same seed, and known from the first level of a set');
		const seen = new Set(); for (let g = 0; g < 60; g++) for (const id of of('bs' + g)) seen.add(id);
		A(seen.size === 12, 'over many runs every rule turns up');
		const a = U('squirtle'), b = U('pikachu', 2), c = U('geodude', 3), T = (id, side) => J(E.bossRigs(id, [a, b, c], [c, b, a])[side]);
		A(T('headwind', 'a') === J([{ move: -1 }, { move: -1 }, { move: -1 }]) && T('headwind', 'b') === J([null, null, null]) && T('ambush', 'a') === J([{ status: 'slp' }, null, null]) && T('miasma', 'a') === J([{ status: 'psn' }, { status: 'psn' }, null]) && T('static', 'a') === J([null, null, { status: 'par' }]) && T('stagefright', 'a') === J([{ boosts: { atk: -1, spa: -1 } }, null, null]) && T('heavyair', 'a') === J([{ deal: 85 }, { deal: 85 }, { deal: 85 }]), 'the rules that fall on YOUR line: walk less, the first asleep, the first 2 poisoned, the last paralysed, the 1-star ones weakened, less damage');
		A(T('thickhide', 'b') === J([{ take: 80 }, { take: 80 }, { take: 80 }]) && T('thickhide', 'a') === J([null, null, null]) && T('frenzy', 'b') === J([{ deal: 120 }, { deal: 120 }, { deal: 120 }]) && T('bulwark', 'b') === J([{ hp: 200 }, null, null]) && T('quickstep', 'b') === J([{ move: 2 }, { move: 2 }, { move: 2 }]) && T('sharpeyes', 'b') === J([{ crit: true }, { crit: true }, { crit: true }]) && T('laststand', 'lv') === '[0,0,10]' && T('headwind', 'lv') === '[0,0,0]' && T(null, 'a') === J([null, null, null]), 'the rules that help the BOSS: less damage taken, more dealt, a first monster of twice the HP, further walks, critical hits, a last monster 10 levels higher');
		const fs1 = E.fightSetup([a, b], [c, a], O({ boss: 2, br: 'headwind', mt: ['surge'] })), fs2 = E.fightSetup([a, b], [c, a], O({ boss: 2, br: 'laststand' })), fs3 = E.fightSetup([a, b], [c, a], O({ boss: 2, br: 'nonsense' })), fs0 = E.fightSetup([a, b], [c, a], O({ boss: 2 }));
		A(J(fs1.pvp.seats[0].team.map((x) => x.tune)) === J([{ move: -1 }, { move: 1 }]) && fs1.pvp.seats[1].team.every((x) => !x.tune) && fs2.pvp.seats[1].team.map((x) => x.level).join() === '47,32' && fs0.pvp.seats[1].team.map((x) => x.level).join() === '47,22' && J(fs3) === J(fs0), 'a fight is set up by the rule of its boss, on top of what the trainers do (Surge gives +2 tiles, the Headwind takes 1); a rule nobody knows is no rule');
		const s1 = E.simulate([c, b], [a, a], 'br1', O({ boss: 2, br: 'bulwark' })), s2 = E.simulate([c, b], [a, a], 'br1', O({ boss: 2 }));   // (a first monster of twice the HP takes more knocking out)
		A(J(s1) !== J(s2), 'and fought by it: the same fight with and without the rule goes differently');
		const Rn = E.create('boss-run'); Rn.coins = 60; Rn.offers.forEach((o, i) => E.act(Rn, { t: 'buy', i }));
		const v1 = E.view(Rn);
		A(v1.bossRule.id === E.bossRule('boss-run', 1).id && v1.bossRule.name && v1.bossRule.text && E.fightOf(Rn).br === null, 'the view of a run names the boss of its set from the first shop; a level that is no boss is fought by no rule');
		E.act(Rn, { t: 'fight', foe: [a] });
		A(Rn.last.br === null, '... and its result says so');
		Rn.level = 3; Rn.round = 3; Rn.hearts = 3;
		A(E.fightOf(Rn).br === v1.bossRule.id && E.act(Rn, { t: 'fight', foe: [a] }).ok && Rn.last.br === v1.bossRule.id && Rn.last.boss === 2 && RP.validRecipe(E.fightRecipe(E.view(Rn).last)), 'the boss level is fought by the rule of its set, and the result (and the recipe of the fight) carries it');
	}
	A([1, 3].every((l) => E.capFor(l) === 3) && E.capFor(4) === 4 && E.capFor(7) === 5 && E.capFor(16) === 8 && E.capFor(22) === 10 && E.capFor(24) === 10 && E.SLOTS === 10, 'a team has 3 places in set 1 and one more each set: 10 in set 8');
	const mine = [U('pikachu')], foe = [U('squirtle')];
	const plain = E.fightSetup(mine, foe, O()), boss = E.fightSetup(mine, foe, O({ boss: 7 }));
	A(plain.pvp.seats[1].team[0].level === 20 && boss.pvp.seats[1].team[0].level === 27 && boss.pvp.seats[0].team[0].level === 20, 'a boss\'s levels are added to the team you fight, not to yours');
}
// ---------- trainers ----------
{
	// (owner, 2026-12-10: "the trainer designs are bad and generic ... look at the plethora of varied effects that the jokers in
	// balatro/micatro have": every trainer has a rule of its own, and each is played here)
	A(E.TRAINERS.length === 32 && new Set(E.TRAINERS.map((t) => t.id)).size === 32 && E.TRAINERS.every((t) => t.name && t.text && t.price >= 5 && t.price <= 8) && E.MAX_TRAINERS === 5 && E.TRAINERS.length <= 64, '32 trainers, each with a name, a price and a line that says what it does');
	A(new Set(E.TRAINERS.map((t) => t.text)).size === 32 && new Set(E.TRAINERS.map((t) => t.text.replace(/\b(Rock or Ground|Water|Electric|Grass|Poison|Psychic|Fire|Dragon|Fighting|Ghost|Ice|Flying|Bug|Normal|Steel|Dark|Fairy)\b/g, 'TYPE').replace(/\d+/g, 'N'))).size === 32, 'no two trainers have the same rule, even with the type and the numbers taken out');
	A(new Set(E.TRAINERS.filter((t) => t.of).flatMap((t) => t.of)).size === 18 && E.TRAINERS.filter((t) => t.of).length === 17, 'the 17 gym leaders and champions still cover all 18 types between them');
	const LB = (team, tr, nums, other, otr, onums) => E.lineBonus(team, tr, nums, other, otr, onums).join();
	// (owner, 2026-12-10: "build the Poketactica change for in-battle effects": a trainer may change the battle itself)
	const RG = (team, tr, nums, other, otr, onums) => J(E.lineRigs(team, tr, nums, other, otr, onums).map((r) => r.tune));
	const w = U('squirtle'), w2 = U('psyduck'), el = U('pikachu'), rk = U('geodude'), gr = U('oddish'), ps = U('drowzee'), fi = U('charmander'), dr = U('dratini'), fg = U('machop'), gh = U('gastly'), ic = U('snorunt'), fl = U('pidgey'), bg = U('caterpie'), nm = U('rattata'), st = U('magnemite'), dk = U('poochyena'), fy = U('clefairy'), po = U('ekans');
	A(RG([el, rk, rk], ['brock']) === J([{ hp: 130 }, null, null]) && RG([rk, el], ['brock']) === J([{ hp: 115 }, null]) && RG([el, w], ['brock']) === J([null, null]) && LB([el, rk, rk], ['brock']) === '0,0,0', 'Brock: the FIRST in line has 15% more HP for each Rock or Ground monster on the team');
	A(LB([w, el, w2], ['misty']) === '4,0,4' && LB([w], ['misty']) === '2', 'Misty: each Water monster gets 2 levels for every Water monster on the team');
	A(RG([el, w], ['surge'], [0]) === J([{ move: 2 }, null]) && RG([el, w], ['surge'], [3]) === J([{ move: 2, deal: 130 }, null]) && E.trainerNow('surge', 3) === 'now +30% damage', 'Lt. Surge: Electric monsters walk 2 tiles further and deal 10% more damage for each boss beaten');
	A(LB([gr, w], ['erika'], [7]) === '7,0' && LB([gr], ['erika'], [0]) === '0', 'Erika: Grass monsters get a level for every 2 coins held when the fight starts');
	A(LB([po, w], ['koga']) === '5,0' && RG([w, w2, el], [], [], [po, gr, el], ['koga'], [0]) === J([{ status: 'psn' }, { status: 'psn' }, null]) && RG([po, w], ['koga']) === J([null, null]), 'Koga: Poison +5, and the first enemies start poisoned, one for each Poison monster he has (Oddish is one)');
	A(LB([ps, w], ['sabrina'], [2]) === '8,0' && LB([ps], ['sabrina'], [0]) === '0', 'Sabrina: Psychic monsters get 4 levels for each empty place');
	A(LB([fi, w], ['blaine']) === '4,0' && LB([fi, w, el, rk], ['blaine']).split(',')[0] === String(2 * new Set([fi, w, el, rk].flatMap((u) => E.mon(u.r).types)).size), 'Blaine: Fire monsters get 2 levels for each different type on the team');
	A(LB([U('squirtle', 3), dr, U('dratini', 3), w], ['lance']) === '6,6,12,0', 'Lance: top-level monsters +6, Dragons +6 (both: +12)');
	A(RG([fg, U('machop', 2), U('machop', 3), w], ['bruno']) === J([{ boosts: { atk: 1 } }, { boosts: { atk: 2 } }, { boosts: { atk: 3 } }, null]), 'Bruno: Fighting monsters start with +1 Attack for each star');
	A(LB([gh, w], ['agatha'], [9]) === '9,0', 'Agatha: Ghost monsters get a level for each monster sold');
	A(LB([ic, w], ['lorelei']) === '6,0' && RG([w, w2, el, rk], [], [], [ic], ['lorelei'], [0]) === J([null, null, null, { status: 'frz' }]) && RG([w], [], [], [ic], ['lorelei'], [0]) === J([{ status: 'frz' }]), 'Lorelei: Ice +6, and the last enemy in line starts frozen');
	A(LB([fl, w, el], ['falkner']) === '0,0,8' && RG([fl, w, el], ['falkner']) === J([{ move: 2 }, null, null]), 'Falkner: Flying monsters walk 2 tiles further, the last in line +8');
	A(LB([bg, U('caterpie', 2), w, U('squirtle', 2)], ['bugsy']) === '11,8,3,0', 'Bugsy: Bugs +8, one-star monsters +3');
	A(LB([nm, w], ['whitney'], [0]) === '4,0' && LB([nm, w], ['whitney'], [2]) === '12,0', 'Whitney: Normal +4, and 4 more for each fight lost');
	A(RG([w, st, el, w2], ['jasmine']) === J([{ take: 85 }, { take: 75 }, { take: 85 }, null]) && RG([st, st], ['jasmine']) === J([{ take: 64 }, { take: 64 }]), 'Jasmine: Steel monsters take 25% less damage, a monster beside a Steel one 15% less');
	{ const cheap = E.mon(w.r).price === 2 ? w : null; A(E.mon(dk.r).types.includes('Dark') && (!cheap || LB([cheap], ['karen']) === '8') && RG([dk, w], ['karen']) === J([{ crit: true }, null]), 'Karen: Dark monsters land critical hits more often, monsters that cost 2 coins +8'); }
	A(LB([fy, w], ['valerie']) === '6,0', 'Valerie: Fairy +6 (her coins: below)');
	A(LB([w, el, rk], ['red']) === '10,10,10' && LB([w, el, rk, fi], ['red']) === '0,0,0,0', 'Red: a team of 3 or fewer fights 10 levels higher; a 4th ends it');
	A(J(E.lineRigs([w, el], ['joy'])) === J([{ tune: null, held: 'leftovers' }, { tune: null, held: 'leftovers' }]) && E.rigSay(E.lineRigs([w], ['joy'])[0]).join() === 'Holds Leftover Clay' && LB([w, el], ['joy']) === '0,0', 'Nurse Joy: every monster holds Leftover Clay');
	A(LB([w, el], ['cynthia'], [5]) === '5,5' && E.trainerNow('cynthia', 5) === 'now +5', 'Cynthia: everyone fights as many levels higher as she has counted');
	A(LB([w, w2], ['misty', 'blue']) === '8,8' && LB([w, w2], ['blue', 'misty']) === '4,4' && RG([el], ['surge', 'blue'], [3, 0]) === J([{ move: 3, deal: 169 }]) && RG([w, w2, el], [], [], [po], ['koga', 'blue'], [0, 0]) === J([{ status: 'psn' }, null, null]) && LB([w], ['giovanni', 'blue']) === '0', 'Blue: copies what the trainer hired just before him does in a fight (with that trainer\'s number; first in the list he copies nobody)');
	A(['giovanni', 'oak', 'bill', 'daycare', 'silver', 'steven'].every((id) => LB([w, el], [id]) === '0,0'), 'the trainers that change the run do not change a fight');
	const s = E.fightSetup([w, el], [w, fi], O({ mt: ['misty', 'red'], ft: ['blaine'], boss: 4 }));
	A(s.pvp.seats[0].team.map((x) => x.level).join() === '32,30' && s.pvp.seats[1].team.map((x) => x.level).join() === '24,28', 'in a fight each side has its own trainers: yours raise yours, theirs raise theirs (on top of the levels of a boss)', [s.pvp.seats[0].team.map((x) => x.level), s.pvp.seats[1].team.map((x) => x.level)]);
	const s2 = E.fightSetup([po, po, po, po, po, po], [w, el], O({ mt: ['koga', 'lorelei'] }));
	A(s2.pvp.seats[1].team.map((x) => x.tune && x.tune.status).join() === 'psn,psn' && s2.pvp.seats[0].team.every((x) => !x.tune) && E.figurine(w, -100).level === 5, '... and yours may harm theirs: the figurines of a fight carry what the trainers changed (a level never falls below 5)', s2.pvp.seats[1].team.map((x) => x.tune));
	{
		const sj = E.fightSetup([w, el], [fi], O({ mt: ['joy', 'jasmine'] })), rj = E.fightRecipe({ mine: [w, el], foe: [po], mt: ['joy'], mn: [0], ft: ['koga'], fn: [0], boss: 0, bseed: 'rg1', round: 1, steps: 0, level: 1 });
		A(sj.pvp.seats[0].team.every((x) => x.held === 'leftovers') && !sj.pvp.seats[1].team[0].held && RP.validRecipe(rj) && rj.setup.pvp.seats[0].team.every((x) => x.held === 'leftovers') && J(rj.setup.pvp.seats[0].team[0].tune) === J({ status: 'psn' }), 'an item a trainer hands out is held in the fight, and the recipe of a fight keeps both');
		const Bt = B.newBattle('rg2', E.fightSetup([el, fg, po], [w, gr], O({ mt: ['surge', 'bruno', 'koga', 'joy'], mn: [2, 0, 0, 0] })), DATA), plain = B.newBattle('rg2', E.fightSetup([el, fg, po], [w, gr], O()), DATA);
		const ua = (S, i) => S.units.filter((u) => u.side === 'a')[i];
		A(ua(Bt, 0).move === ua(plain, 0).move + 2 && ua(Bt, 0).tune.deal === 120 && ua(Bt, 1).boosts.atk === 1 && ua(plain, 1).boosts.atk === 0 && ua(Bt, 0).heldId === 'leftovers' && !ua(plain, 0).heldId, 'in the Poketactica battle itself: Surge\'s Pikachu walks 2 further and hits harder, Bruno\'s Machop starts at +1 Attack, Joy\'s team holds Leftover Clay');
		B.act(Bt, { t: 'cpu' }, DATA); B.act(Bt, { t: 'cpu' }, DATA);
		const first = Bt.units.filter((u) => u.side === 'b')[0];
		A(first.x != null && (first.status === 'psn' || Bt.log.some((e) => e.t === 'status' && e.uid === first.uid && e.st === 'psn')), '... and Koga\'s first enemy is poisoned the moment it comes onto the board');
	}
	A(J(E.simulate([el], [w], 'n1', O({ mt: ['surge'], mn: [0] }))) !== undefined && E.fightSetup([el], [w], O({ mt: ['surge'], mn: [5] })).pvp.seats[0].team[0].tune.deal === 150 && E.fightSetup([el], [w], O({ mt: ['surge'] })).pvp.seats[0].team[0].tune.deal === undefined && E.fightSetup([el], [w], O({ mt: ['whitney'], mn: [2] })).pvp.seats[0].team[0].level === 20 && E.fightSetup([nm], [w], O({ mt: ['whitney'], mn: [2] })).pvp.seats[0].team[0].level === 32, 'a fight is given the numbers of the trainers with them');
	A(E.cleanTrainers(['misty', 'oak']).length === 2 && E.cleanTrainers(null).length === 0 && E.cleanTrainers(['misty', 'misty']) === null && E.cleanTrainers(['nobody']) === null && E.cleanTrainers(['a', 'b', 'c', 'd', 'e', 'f']) === null && E.cleanTrainers('misty') === null && E.cleanTrainers(E.TRAINERS.slice(0, 5).map((t) => t.id)).length === 5, 'a list of trainers is up to 5 known ones, none twice');
	A(J(E.cleanNums(null, 2)) === '[0,0]' && J(E.cleanNums([3, 63], 2)) === '[3,63]' && E.cleanNums([1], 2) === null && E.cleanNums([64, 0], 2) === null && E.cleanNums([-1, 0], 2) === null && E.cleanNums([1.5, 0], 2) === null && E.cleanNums('12', 2) === null, 'their numbers: one from 0 to 63 each');
	// ---- the rules that read or change the run
	let runN = 0; const run = (trainers, coins = 30) => { const S = E.create('tr' + (runN++)); S.coins = coins; S.trainers = trainers.slice(); return S; };
	const weak = [U('caterpie')], strong = [U('dragonite', 3), U('gyarados', 3), U('snorlax', 3)];
	const put = (S, team) => { team.forEach((u, k) => { S.team[k] = { ...u, spent: 4 }; }); };
	{
		const S = run(['surge', 'erika', 'sabrina', 'agatha', 'whitney', 'joy']); S.trainers.length = 5; S.wins = 7; S.level = 8; S.coins = 9; S.sold = 3; S.losses = 2; put(S, [w, el]);
		A(J(E.trainerNums(S)) === J([2, 4, E.capFor(8) - 2, 3, 2]) && J(E.view(S).tn) === J(E.trainerNums(S)) && J(E.fightOf(S).mn) === J(E.trainerNums(S)), 'the numbers are read from the run when a fight starts: bosses beaten, coins held, empty places, monsters sold, fights lost');
		const J1 = run(['joy']); J1.hearts = 1; A(J(E.trainerNums(J1)) === '[0]' && E.trainerNow('joy', 1) === '', '... and a trainer whose rule reads nothing of the run carries 0');
	}
	{
		const S = run(['giovanni']); put(S, strong); const c0 = S.coins; const r = E.act(S, { t: 'fight', foe: [U('caterpie'), U('rattata')] });
		const kos = r.battle.report.a.reduce((n, x) => n + x[1], 0);
		A(r.battle.win && kos === 2 && S.coins === c0 + E.ROUND_COINS + E.WIN_COINS + 2 && J(S.last.pay) === J([['giovanni', 2]]), 'Giovanni: a coin for each enemy knocked out', [kos, S.coins - c0, S.last.pay]);
	}
	{
		const S = run(['steven'], 23); put(S, strong); const r = E.act(S, { t: 'fight', foe: weak });
		const T = run(['steven'], 99); put(T, strong); E.act(T, { t: 'fight', foe: weak });
		A(r.battle.win && S.coins === 23 + E.ROUND_COINS + E.WIN_COINS + 4 && T.coins === 99 + E.ROUND_COINS + E.WIN_COINS + 5, 'Steven: a coin for every 5 held, 5 at most');
	}
	{
		const S = run(['valerie']); put(S, [...strong, fy, U('jigglypuff')]); S.level = 4; S.wins = 3; const c0 = S.coins; const r = E.act(S, { t: 'fight', foe: weak });
		const n = [fy, U('jigglypuff')].filter((u) => E.mon(u.r).types.includes('Fairy')).length;
		A(r.battle.win && n >= 1 && S.coins === c0 + E.ROUND_COINS + E.WIN_COINS + n, 'Valerie: after a win, a coin for each Fairy monster');
		const L = run(['valerie', 'giovanni']); put(L, [fy]); const l0 = L.coins; const r2 = E.act(L, { t: 'fight', foe: strong });
		A(!r2.battle.win && L.coins === l0 + E.ROUND_COINS && L.last.pay.length === 0, '... and nothing after a loss');
	}
	{
		const S = run(['cynthia']); put(S, strong); E.act(S, { t: 'fight', foe: weak });
		A(S.tn.cynthia === 1 && J(E.trainerNums(S)) === '[1]', 'Cynthia: a win with nobody knocked out is counted');
		E.act(S, { t: 'fight', foe: weak }); A(S.tn.cynthia === 2, '... and the next');
		const L = run(['cynthia']); put(L, [U('caterpie'), ...strong]); let lost = false;
		for (let g = 0; g < 6 && !lost; g++) { const r = E.act(L, { t: 'fight', foe: [U('charizard', 3), U('caterpie')] }); if (!r.ok) break; if (r.battle.win && r.battle.report.a.some((x) => !x[2])) lost = true; }
		A(!lost || (L.tn.cynthia | 0) < L.wins, '... a win that cost a monster is not');
		E.act(S, { t: 'fire', i: 0 }); A(S.tn.cynthia === undefined, 'her count leaves with her');
	}
	{
		const S = run(['oak'], 40); const o = S.offers.findIndex(Boolean), r0 = S.offers[o].r, c0 = S.coins, pr = S.offers[o].price;
		A(E.offersFor(S) === 7, 'Prof. Oak: the shop shows 7');
		const r = E.act(S, { t: 'buy', i: o });
		A(r.ok && r.fresh && S.coins === c0 - pr + 1 && S.dex.includes(r0), '... and a kind of monster bought for the first time pays a coin');
		S.offers[0] = { r: r0, price: pr }; const c1 = S.coins; const r2 = E.act(S, { t: 'buy', i: 0 });
		A(r2.ok && !r2.fresh && S.coins === c1 - pr, '... the same kind again does not');
		const N = run([], 40); const c2 = N.coins, i2 = N.offers.findIndex(Boolean), p2 = N.offers[i2].price; E.act(N, { t: 'buy', i: i2 });
		A(N.coins === c2 - p2 && N.dex.length === 1, 'without him no coin (the kinds bought are still noted)');
	}
	{
		const S = run(['bill']); S.team[0] = { r: w.r, lv: 2, spent: 7 }; const c0 = S.coins;
		A(E.sellValue(S.team[0], S) === 7 && E.sellValue(S.team[0], E.view(S)) === 7 && E.sellValue(S.team[0], run([])) === 3 && E.rerollCost(S) === 0, 'Bill: a sold monster gives back all that was spent on it; the first reroll is free');
		E.act(S, { t: 'sell', at: 0 }); A(S.coins === c0 + 7 && S.sold === 1, '... and so it does');
	}
	{
		const S = run(['daycare', 'silver', 'joy']); S.wins = 2; S.level = 3; S.hearts = 2; S.team[0] = { r: w.r, lv: 3, spent: 4 }; S.team[1] = { ...strong[0], spent: 4 }; S.team[2] = { r: el.r, lv: 1, spent: 4 };
		A(E.trainCost({ r: w.r, lv: 1 }, S) === Math.max(1, E.mon(w.r).price - 1), 'Day-Care Couple: training costs a coin less');
		const r = E.act(S, { t: 'fight', foe: [U('rattata'), U('caterpie')] });
		A(r.battle.win && S.last.boss > 0 && S.team[2].lv === 2 && S.last.trained === 2 && S.team[0].lv === 3, '... and beating a boss trains the first monster that is not at its top level, free');
		A(S.team[3] && S.team[3].r === U('rattata').r && S.team[3].lv === 1 && S.team[3].spent === 0 && S.last.joined.at === 3 && E.sellValue(S.team[3], S) === 0, 'Silver: the first monster of a beaten boss joins the team at one star (it sells for nothing)');
		A(S.hearts === 3 && S.last.healed === 1, 'Nurse Joy: a heart back for a boss');
		const F = run(['silver']); F.wins = 2; F.level = 3; for (let k = 0; k < E.capFor(4); k++) F.team[k] = { ...strong[k % 3], spent: 4 };
		E.act(F, { t: 'fight', foe: [U('rattata')] }); A(F.last.win && F.last.joined === null && F.team.filter(Boolean).length === E.capFor(4), '... not when the team is full');
		const N = run(['silver', 'daycare']); put(N, strong); N.team[3] = { r: el.r, lv: 1, spent: 4 }; E.act(N, { t: 'fight', foe: [U('rattata')] });
		A(N.last.win && !N.last.boss && N.last.joined === null && N.last.trained === null && N.team[3].lv === 1, '... and neither does anything after a level that is not a boss');
	}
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
	A(mine.length + theirs.length === 32 && mine.length === 27 && theirs.join() === 'brock,misty,surge,erika,lance', 'every trainer has a portrait: 27 drawn here, and the five Poketactica has', ids.filter((id) => !SCP.PORTRAITS[id] && !PTP.PORTRAITS[id]));
	A(SCP.portraitProblems(mine).length === 0 && Object.keys(SCP.PORTRAITS).every((id) => E.trainer(id)), 'each is 20 rows of 20 letters its palette knows (and none is of somebody who is not a trainer)', SCP.portraitProblems(mine).slice(0, 5));
	const pics = ids.map((id) => (SCP.PORTRAITS[id] ? SCP.portraitSvg(id) : PTP.portraitSvg(id)));
	A(new Set(pics).size === 32 && pics.every((s) => s.startsWith('<svg') && s.length > 400) && SCP.portraitSrc('giovanni').startsWith('data:image/svg+xml,') && SCP.portraitSrc('nobody') === '', 'no two trainers look the same; a portrait is an SVG picture');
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
	// ITEMS to hold (Poketactica's held items: the shop offers 2 a visit, bought onto a monster)
	{
		A(E.ITEMS.length === 15 && E.ITEMS.every((t, i) => t.i === i && t.name && t.text && t.price >= 3 && t.price <= 5) && new Set(E.ITEMS.map((t) => t.id)).size === 15 && E.item(0).id === 'leftovers' && E.item(15) === null && E.item(-1) === null && E.item('0') === null, '15 items, each with a name, a price and what it does (15 at most: an item shares a character of the recipe with the level)');
		const I = E.create('items-1'), I2 = E.create('items-1'), V0 = E.view(I);
		A(I.items.length === E.ITEM_OFFERS && I.items.every((o) => E.item(o.it) && o.price === E.item(o.it).price) && I.items[0].it !== I.items[1].it && J(I.items) === J(I2.items) && J(V0.items) === J(I.items) && J(E.create('items-2').items) !== J(I.items), 'a shop offers 2 different items, the same for the same seed');
		const before = J(I.items); E.act(I, { t: 'reroll' });
		A(J(I.items) !== before || J(E.create('items-9').items) !== before, 'a reroll draws new ones');
		const G = E.create('items-3'); G.coins = 60;
		A(!E.act(G, { t: 'give', i: 0, at: 0 }).ok && G.coins === 60 && G.items[0], 'an item is bought onto a monster: not onto an empty place');
		E.act(G, { t: 'buy', i: 0 }); E.act(G, { t: 'buy', i: 1 });
		const o0 = G.items[0], o1 = G.items[1], c0 = G.coins, sp = G.team[0].spent;
		A(E.act(G, { t: 'give', i: 0, at: 0 }).ok && G.team[0].it === o0.it && G.coins === c0 - o0.price && G.items[0] === null && G.team[0].spent === sp + o0.price && !E.act(G, { t: 'give', i: 0, at: 1 }).ok, 'given: the monster holds it, the coins are paid (and count in what it sells for), the offer is gone');
		A(J(E.teamOf(G)[0]) === J({ r: G.team[0].r, lv: 1, it: o0.it }) && !('it' in E.teamOf(G)[1]) && E.view(G).team[0].it === o0.it, 'the team that fights carries it');
		A(E.act(G, { t: 'give', i: 1, at: 0 }).ok && G.team[0].it === o1.it && G.coins === c0 - o0.price - o1.price, 'a second item takes the place of the first (a monster holds 1)');
		// in the battle
		const a = U('squirtle'), b = U('pikachu', 2), held = (s, side) => s.pvp.seats[side].team.map((x) => x.held || '-').join();
		A(held(E.fightSetup([{ ...a, it: 6 }, b], [{ ...b, it: 0 }], O()), 0) === 'lifeorb,-' && held(E.fightSetup([{ ...a, it: 6 }, b], [{ ...b, it: 0 }], O()), 1) === 'leftovers' && held(E.fightSetup([{ ...a, it: 6 }, b], [a], O({ mt: ['joy'] })), 0) === 'lifeorb,leftovers', 'in the fight its figurine holds the item (a monster with one of its own keeps it over what a trainer hands out)');
		A(E.rigSay(E.lineRigs([{ ...a, it: 6 }, b], ['joy'])[0]).length === 0 && E.rigSay(E.lineRigs([{ ...a, it: 6 }, b], ['joy'])[1]).join() === 'Holds Leftover Clay', '... and the page is told so');
		const Bt = B.newBattle('it1', E.fightSetup([{ ...a, it: 0 }], [{ ...b, it: 9 }], O()), DATA);
		A(Bt.units.find((u) => u.side === 'a').heldId === 'leftovers' && Bt.units.find((u) => u.side === 'b').heldId === 'rockyhelmet', 'Poketactica fields them with their items');
		A(J(E.simulate([{ ...b, it: 3 }], [b], 'it2', O())) !== J(E.simulate([b], [b], 'it2', O())) || J(E.simulate([{ ...b, it: 0 }], [b], 'it2', O())) !== J(E.simulate([b], [b], 'it2', O())), 'the same fight with and without an item goes differently');
		A(J(E.cleanTeam([{ r: 3, lv: 2, it: 4, junk: 1 }, { r: 3, lv: 1 }])) === J([{ r: 3, lv: 2, it: 4 }, { r: 3, lv: 1 }]) && E.cleanTeam([{ r: 3, lv: 1, it: 15 }]) === null && E.cleanTeam([{ r: 3, lv: 1, it: -1 }]) === null && E.cleanTeam([{ r: 3, lv: 1, it: 'x' }]) === null, 'a team may name the item each unit holds (a real one)');
		// a run with items in it, and a foe that holds some, replays from its recipe
		const H = E.create('items-4'); E.act(H, { t: 'buy', i: H.offers.map((o, i) => [o.price, i]).sort((x, y) => x[0] - y[0])[0][1] });
		const cheap = H.items.map((o, i) => [o.price, i]).sort((x, y) => x[0] - y[0])[0][1], itWas = H.items[cheap].it;
		const gave = E.act(H, { t: 'give', i: cheap, at: 0 }).ok;
		const foe = [{ r: a.r, lv: 1, it: 14 }, { r: b.r, lv: 3 }, { r: b.r, lv: 2, it: 0 }];
		A(gave && E.act(H, { t: 'fight', foe }).ok && J(H.last.foe) === J(foe) && H.last.mine[0].it === itWas, 'a fight is fought with the items on both sides');
		const Rh = E.replay(H.seed, H.acts);
		A(H.acts.includes('i') && Rh && J(Rh.last.foe) === J(foe) && Rh.last.mine[0].it === itWas && Rh.last.win === H.last.win && Rh.coins === H.coins && J(Rh.team) === J(H.team) && RP.validRecipe(E.fightRecipe(E.view(Rh).last)) && E.fightRecipe(E.view(Rh).last).setup.pvp.seats[1].team[0].held === 'weaknesspolicy', 'the run replays from its recipe: the item given, and the items the foe held');
		// it stays with its monster
		const K = E.create('items-5'); K.coins = 60; E.act(K, { t: 'buy', i: 0 }); E.act(K, { t: 'give', i: 0, at: 0 }); const kit = K.team[0].it;
		K.offers[1] = { r: K.team[0].r, price: 2 }; E.act(K, { t: 'merge', i: 1 }); E.act(K, { t: 'train', at: 0 }); E.act(K, { t: 'move', a: 0, b: 2 });
		const worth = E.sellValue(K.team[2], K);
		A(K.team[2].it === kit && K.team[2].lv === 3 && worth === Math.floor(K.team[2].spent / 2) && E.act(K, { t: 'sell', at: 2 }).ok && K.team.every((u) => !u), 'an item stays with its monster when it is merged, trained or moved, and goes with it when it is sold');
		// house teams hold items from set 3
		const cnt = (lvl) => [0, 1, 2].map((k) => E.houseTeam('house-it', lvl, k).filter((u) => u.it != null).length);
		A(cnt(1).join() === '0,0,0' && cnt(9).join() === '0,0,0' && cnt(10).every((n) => n === 1) && cnt(18).every((n) => n === 1) && cnt(19).every((n) => n === 2) && cnt(24).every((n) => n === 2) && J(E.houseTeam('house-it', 24, 1)) === J(E.houseTeam('house-it', 24, 1)) && E.cleanTeam(E.houseTeam('house-it', 24, 1)), 'house teams hold items from set 4: 1 of them, and 2 from set 7');
	}
	// what the page says of a rig counts the unit's type: a status it shrugs off is left out (the rig, and so the fight, is as it was)
	{
		const po = U('ekans'), st = U('magnemite'), w = U('squirtle'), fi = U('charmander'), ic = U('snorunt'), el = U('pikachu');
		A(E.shrugs(po, 'psn') && E.shrugs(st, 'psn') && !E.shrugs(w, 'psn') && E.shrugs(fi, 'brn') && E.shrugs(ic, 'frz') && !E.shrugs(el, 'par') && !E.shrugs(w, 'slp') && !E.shrugs(null, 'psn'), 'a Poison or Steel type shrugs poison off, a Fire type a burn, an Ice type the frost (nothing shrugs paralysis or sleep off by its type: the battle’s own table)');
		const rig = { tune: { status: 'psn', move: 1 }, held: null };
		A(E.rigSay(rig).join() === '+1 Move,Starts poisoned' && E.rigSay(rig, w).join() === '+1 Move,Starts poisoned' && E.rigSay(rig, po).join() === '+1 Move' && E.rigSay({ tune: { status: 'psn' }, held: null }, st).length === 0 && rig.tune.status === 'psn', 'said for the unit it is on, a status its type shrugs off is left out');
		A(J(E.lineRigs([po, w], [], [], [po, po], ['koga'], [0]).map((r) => r.tune)) === J([{ status: 'psn' }, { status: 'psn' }]), '... while the rig itself is what it was (the battle refuses the status, as before)');
	}
	// PRACTICE bouts and the BOUNTY: a team that beats you in practice pays for being beaten
	{
		const strong = [U('snorlax', 3), U('snorlax', 3), U('snorlax', 3)], weak = [U('caterpie')];
		A(E.PRACTICE === 5 && E.BOUNTY.join() === '5,4,3,2,1,0' && E.BOUNTY_MAX === 5, '5 practice bouts; the bounty is 1 coin for each one you lost');
		const mk = () => { const S = E.create('bounty-1'); S.team[0] = { r: strong[0].r, lv: 3, spent: 9 }; return S; };
		const S = mk(), o = { ...E.fightOf(S), ft: [], fn: [] };
		const pw = E.practice(E.teamOf(S), weak, E.fightSeed(S), o, 0), ps = E.practice(E.teamOf(S), [...strong, ...strong], E.fightSeed(S), o, 1);
		A(pw === 5 && ps === 0 && E.practice(E.teamOf(S), weak, E.fightSeed(S), o, 0) === pw, 'practice bouts: all won against a team far weaker, none against one far stronger (and the same asked twice)');
		const real = E.simulate(E.teamOf(S), weak, E.fightSeed(S), o);
		A(real.win === true && [0, 1, 2, 3, 4].every((j) => 'p' + E.hash('practice:' + E.fightSeed(S) + ':0:' + j).toString(36) !== E.fightSeed(S)), 'a practice bout is not the fight itself: it has a seed of its own');
		const c0 = S.coins;
		A(E.act(S, { t: 'fight', foe: weak, bounty: 3 }).ok && S.last.win && S.last.bounty === 3 && S.last.stake === 3 && S.coins === c0 + E.ROUND_COINS + E.WIN_COINS + 3 && E.view(S).last.bounty === 3, 'beating a team with a bounty pays it, on top of the rest');
		const L = mk(); L.team[0] = { r: weak[0].r, lv: 1, spent: 2 }; const c1 = L.coins;
		A(E.act(L, { t: 'fight', foe: [...strong, ...strong], bounty: 5 }).ok && !L.last.win && L.last.bounty === 0 && L.last.stake === 5 && L.coins === c1 + E.ROUND_COINS, 'losing to it pays no bounty');
		const N = mk(), c2 = N.coins;
		A(E.act(N, { t: 'fight', foe: weak }).ok && N.last.bounty === 0 && N.coins === c2 + E.ROUND_COINS + E.WIN_COINS && N.acts.includes('f') && !N.acts.includes('F'), 'a fight with no bounty is written as it always was');
		const B = mk();
		A(!E.act(B, { t: 'fight', foe: weak, bounty: 6 }).ok && !E.act(B, { t: 'fight', foe: weak, bounty: -1 }).ok && !E.act(B, { t: 'fight', foe: weak, bounty: 1.5 }).ok && !E.act(B, { t: 'fight', foe: weak, bounty: '2' }).ok && B.n === 0, 'a bounty is a whole number from 0 to 5');
		// an honest run with a bounty replays from its recipe
		const H = E.create('bounty-2'); E.act(H, { t: 'buy', i: H.offers.map((x, i) => [x.price, i]).sort((x, y) => x[0] - y[0])[0][1] });
		E.act(H, { t: 'fight', foe: weak, bounty: 2 });
		const Rh = E.replay(H.seed, H.acts);
		A(H.acts.includes('F') && Rh && Rh.coins === H.coins && Rh.last.bounty === H.last.bounty && Rh.last.stake === 2 && Rh.wins === H.wins, 'a run with a bounty in it replays from its recipe');
	}
	// KEEP: one shop monster is kept through rerolls and into the next shop
	{
		const K = E.create('keep-1'), plain = E.create('keep-1');
		A(K.keep === null && E.view(K).keep === null && !E.act(K, { t: 'keep', i: 9 }).ok && !E.act(K, { t: 'keep' }).ok, 'nothing is kept to begin with; only a monster the shop offers can be');
		const k2 = { ...K.offers[2] };
		A(E.act(K, { t: 'keep', i: 2 }).kept === true && K.keep === 2 && E.view(K).keep === 2 && K.coins === plain.coins, 'Keep costs nothing and marks the offer');
		E.act(K, { t: 'reroll' }); E.act(plain, { t: 'reroll' });
		A(J(K.offers[0]) === J(k2) && K.keep === 0 && J(K.offers.slice(1)) === J(plain.offers.slice(1)) && J(K.hire) === J(plain.hire) && J(K.items) === J(plain.items), 'after a reroll the kept monster is the first of the new shop; the rest of the shop is what it would have been');
		E.act(K, { t: 'fight', foe: [U('caterpie')] });
		A(J(K.offers[0]) === J(k2) && K.keep === 0, 'and it is still there in the shop after the fight');
		A(E.act(K, { t: 'keep', i: 1 }).ok && K.keep === 1 && E.act(K, { t: 'keep', i: 1 }).kept === false && K.keep === null, 'one at a time: keeping another lets the first go; asked again of the kept one, it is let go');
		E.act(K, { t: 'keep', i: 0 }); K.coins = 20; const at = K.team.findIndex((u) => !u);
		A(E.act(K, { t: 'buy', i: 0 }).ok && K.keep === null && K.team[at].r === k2.r, 'bought, it is kept no longer');
		const before = J(K.offers); E.act(K, { t: 'reroll' });
		A(K.keep === null && J(K.offers) !== before && K.offers.every(Boolean), 'with nothing kept a reroll changes the whole shop');
		// an honest run that keeps replays from its recipe
		const H = E.create('keep-2'); E.act(H, { t: 'keep', i: 3 }); const h3 = J(H.offers[3]); E.act(H, { t: 'reroll' }); E.act(H, { t: 'buy', i: 0 }); E.act(H, { t: 'fight', foe: [U('caterpie')] });
		const Rh = E.replay(H.seed, H.acts);
		A(H.acts.includes('k') && Rh && J({ r: H.team.find(Boolean).r, price: H.team.find(Boolean).spent }) === h3 && J(Rh.team) === J(H.team) && J(Rh.offers) === J(H.offers) && Rh.coins === H.coins && Rh.keep === H.keep, 'a run that keeps a monster replays from its recipe');
	}
	// the house teams' curve: the bosses of sets 1 and 2 field less, ordinary levels from set 3 on field more
	{
		const worth = (lvl) => { let n = 0, c = 0; for (let g = 0; g < 40; g++) for (let k = 0; k < 3; k++) { for (const u of E.houseTeam('curve' + g, lvl, k)) n += E.mon(u.r).price * (1 + (u.lv > 1 ? 1 : 0) + (u.lv > 2 ? 2 : 0)); c++; } return n / c; };
		const w2 = worth(2), w3 = worth(3), w4 = worth(4), w5 = worth(5), w6 = worth(6), w22 = worth(22), w23 = worth(23), w24 = worth(24);
		A(E.HOUSE_EARLY_BOSS === 0.8 && E.HOUSE_LATE === 0.08 && w3 < w4 && w3 > w2 * 0.9 && w6 < w5 * 1.15 && w23 > w24 * 1.15 && w23 > w22, 'the house team of an early boss is worth less than the level after it; late in a run an ordinary level fields more than the boss does (the boss has its levels and its rule)', [w2, w3, w4, w5, w6, w22, w23, w24].map((x) => Math.round(x * 10) / 10));
	}
	// the 5 trainers of rules 7: about items and the rules of bosses
	{
		const a = U('squirtle'), b = U('pikachu', 2), LBq = (team, tr, nums) => E.lineBonus(team, tr, nums).join();
		A(E.TRAINERS.slice(27).map((t) => t.id).join() === 'brendan,may,wallace,n,leon' && E.TRAINERS[26].id === 'steven', 'they come after the first 27 (a trainer is named by its place in the list)');
		A(LBq([{ ...a, it: 3 }, b, { ...b, it: 0 }], ['brendan']) === '4,0,4' && LBq([a, b], ['brendan', 'joy']) === '0,0', 'Brendan: monsters that hold an item you bought fight 4 levels higher (what Nurse Joy hands out is not one)');
		const M0 = E.create('r7-may'), M1 = E.create('r7-may'); M1.trainers = ['may']; E.act(M0, { t: 'reroll' }); E.act(M1, { t: 'reroll' });
		A(M0.items.length === 2 && M1.items.length === 3 && M1.items.every((o) => o.price === E.item(o.it).price - 1) && J(M1.items.slice(0, 2).map((o) => o.it)) === J(M0.items.map((o) => o.it)) && E.view(M1).items.length === 3, 'May: the shop offers 3 items, each for 1 coin less');
		const boss = (tr, items) => { const S = E.create('r7-boss'); S.trainers = tr; S.level = 3; S.round = 3; S.wins = 2; S.team[0] = { r: U('snorlax').r, lv: 3, spent: 9, ...(items ? { it: 2 } : {}) }; S.team[1] = { r: U('snorlax').r, lv: 3, spent: 9 }; return S; };
		const W = boss(['wallace']), W2 = boss(['wallace'], true), Wn = boss([]);
		const okW = E.act(W, { t: 'fight', foe: [U('caterpie')] }).ok && W.last.win, okW2 = E.act(W2, { t: 'fight', foe: [U('caterpie')] }).ok && W2.last.win; E.act(Wn, { t: 'fight', foe: [U('caterpie')] });
		A(okW && E.item(W.team[0].it) && W.team[1].it == null && J(W.last.handed) === J({ at: 0, it: W.team[0].it }) && J(E.view(W).last.handed) === J(W.last.handed) && okW2 && W2.team[0].it === 2 && E.item(W2.team[1].it) && W2.last.handed.at === 1 && Wn.last.handed === null && Wn.team[0].it == null, 'Wallace: beating a boss, the first monster in line that holds nothing is handed an item');
		const N1 = boss(['n']), N0 = boss([]), rule = E.bossRule('r7-boss', 3);
		A(E.fightOf(N0).br === rule.id && E.fightOf(N1).br === null && E.view(N1).bossRule.off === true && E.view(N0).bossRule.off === false && E.view(N1).bossRule.id === rule.id && E.fightOf(N1).boss === E.bossBonus(3), 'N: bosses fight by no rule of their own (they still fight their levels higher)');
		E.act(N1, { t: 'fight', foe: [U('caterpie')] }); E.act(N0, { t: 'fight', foe: [U('caterpie')] });
		A(N1.last.br === null && N0.last.br === rule.id && N1.last.boss === 2, '... and the fight is fought so');
		const L1 = boss(['leon']), L0 = boss(['leon']); L0.level = 2; L0.wins = 1;
		A(J(E.trainerNums(L1)) === '[1]' && J(E.trainerNums(L0)) === '[0]' && J(E.lineRigs([a, b], ['leon'], [1]).map((r) => r.tune)) === J([{ deal: 120 }, { deal: 120 }]) && J(E.lineRigs([a, b], ['leon'], [0]).map((r) => r.tune)) === J([null, null]) && E.trainerNow('leon', 1) !== '' && E.trainerNow('leon', 0) === '', 'Leon: against a boss your monsters deal 20% more damage (his number says whether the boss is next)');
		// a run that hires one of them replays from its recipe
		let H = null;
		for (let g = 0; g < 400 && !H; g++) { const X = E.create('r7h' + g), i = X.hire.findIndex((o) => o && ['brendan', 'may', 'wallace', 'n', 'leon'].includes(o.id) && o.price <= X.coins); if (i >= 0 && E.act(X, { t: 'hire', i }).ok) { E.act(X, { t: 'reroll' }); E.act(X, { t: 'buy', i: X.offers.map((o, k) => [o.price, k]).sort((x, y) => x[0] - y[0])[0][1] }); H = X; } }
		const Rh = H && E.replay(H.seed, H.acts);
		A(H && Rh && J(Rh.trainers) === J(H.trainers) && J(Rh.items) === J(H.items) && Rh.coins === H.coins && J(Rh.team) === J(H.team), 'a run that hires one replays from its recipe');
	}

	{
		const M = E.create('merge-1'); M.coins = 50;
		const r = M.offers[0].r, pr = M.offers[0].price;
		A(E.mergeTarget(M, r) === -1 && !E.act(M, { t: 'merge', i: 0 }).ok && M.coins === 50, 'with no monster of that kind there is nothing to merge into');
		E.act(M, { t: 'buy', i: 0 }); M.offers[1] = { r, price: pr }; M.offers[2] = { r, price: pr }; M.offers[3] = { r, price: pr };
		const c0 = M.coins, dex0 = M.dex.length;
		A(E.mergeTarget(M, r) === 0 && E.act(M, { t: 'merge', i: 1 }).ok && M.team[0].lv === 2 && M.team[0].spent === 2 * pr && M.coins === c0 - pr && M.offers[1] === null && M.team.filter(Boolean).length === 1 && M.dex.length === dex0, 'merged: yours goes up a star for the shop price, the offer is gone, and it takes no place');
		A(E.act(M, { t: 'merge', i: 2 }).ok && M.team[0].lv === 3 && M.coins === c0 - 2 * pr && E.trainCost({ r, lv: 2 }, M) === 2 * pr, 'a second merge takes it to the top for the shop price again (training it there costs twice that)');
		A(E.mergeTarget(M, r) === -1 && !E.act(M, { t: 'merge', i: 3 }).ok && M.offers[3] && M.coins === c0 - 2 * pr, 'a monster at its top level takes no more');
		const F = E.create('merge-2'); F.coins = 50; const fr = F.offers[0].r;
		for (let k = 0; k < E.capFor(1); k++) F.team[k] = { r: fr, lv: k === 1 ? 2 : 1, spent: 2 };
		const poor = E.create('merge-2'); poor.team[0] = { r: fr, lv: 1, spent: 2 }; poor.coins = 0;
		A(!E.act(F, { t: 'buy', i: 0 }).ok && E.mergeTarget(F, fr) === 1 && E.act(F, { t: 'merge', i: 0 }).ok && F.team[1].lv === 3 && F.team[0].lv === 1 && !E.act(poor, { t: 'merge', i: 0 }).ok, 'a full team can still merge; it goes into the highest of that kind; not without the coins');
		A(!E.act(F, { t: 'merge', i: 1, at: 0 }).ok || F.offers[1] === null, 'a merge onto a place holding another kind is refused');
		// an honest run that merges replays from its recipe (seeds are tried until a shop offers a kind already bought)
		let H = null;
		for (let g = 0; g < 600 && !H; g++) {
			const X = E.create('mg' + g); E.act(X, { t: 'buy', i: X.offers.map((o, i) => [o.price, i]).sort((x, y) => x[0] - y[0])[0][1] });
			for (let n = 0; n < 12 && !H; n++) { const i = X.offers.findIndex((o) => o && E.mergeTarget(X, o.r) >= 0 && o.price <= X.coins); if (i >= 0) { if (E.act(X, { t: 'merge', i }).ok) H = X; } else if (!E.act(X, { t: 'reroll' }).ok) break; }
		}
		const Rh = H && E.replay(H.seed, H.acts);
		A(H && H.acts.includes('g') && Rh && J(Rh.team) === J(H.team) && Rh.coins === H.coins && H.team.some((u) => u && u.lv === 2), 'a merge is written in the run, and the run replays from its recipe');
	}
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
	A(plain.coins === c0 + E.ROUND_COINS + E.WIN_COINS && gio.coins === c0 + E.ROUND_COINS + E.WIN_COINS + w.length && gio.last.coins === plain.last.coins + w.length && w.length <= 6, 'a won fight pays 8 + 2 coins; with Giovanni, one more for each enemy knocked out');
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
	A(wj && E.act(j, { t: 'fight', foe: wj }).ok && j.last.win && j.last.boss === 2 && j.hearts === 3 && j.last.healed === 1 && j.coins === cj + E.ROUND_COINS + E.WIN_COINS + E.BOSS_COINS, 'a boss beaten pays 6 more coins; Nurse Joy gives back a heart');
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
	A(levels.map((l) => l[0]).join() === Array.from({ length: 24 }, (_, i) => i + 1).join() && levels[2][2] === 2 && levels[3][1] === 2 && levels[23][2] === 9 && E.label(E.replay(W.seed, W.acts, E.countActions(W.seed, W.acts) - 22)).includes('boss'), 'the levels come in order, the sets with them, a boss every third');
}
{
	// the 3 house teams of a level
	const worth = (t) => t.reduce((n, u) => n + E.mon(u.r).price * (u.lv === 1 ? 1 : u.lv === 2 ? 2 : 4), 0);
	const h = [0, 1, 2].map((k) => E.houseTeam('house', 5, k));
	A(new Set(h.map(J)).size === 3 && J(h[0]) === J(E.houseTeam('house', 5, 0)) && J(h[0]) !== J(E.houseTeam('house', 6, 0)) && h.every((t) => E.cleanTeam(t) && t.length <= E.capFor(5)), 'a level has 3 house teams, each the same every time, within the places open by then');
	A(worth(E.houseTeam('house', 1, 0)) <= 6 && worth(E.houseTeam('house', 24, 0)) > worth(E.houseTeam('house', 6, 0)) * 2.5 && E.houseTeam('house', 24, 0).length === 10, 'they are worth more each level, and field 10 by the last set', [worth(E.houseTeam('house', 1, 0)), worth(E.houseTeam('house', 24, 0))]);
	let ok = true, withTr = 0; for (let g = 0; g < 100; g++) for (let lv = 1; lv <= 24; lv++) for (let k = 0; k < 3; k++) { const t = E.houseTeam('h' + g, lv, k), tr = E.houseTrainers('h' + g, lv, k); if (!E.cleanNums(E.houseNums('h' + g, lv, k), tr.length) || !tr.every((id) => E.trainer(id).of) || !E.cleanTeam(t) || t.length > E.capFor(lv) || new Set(t.map((u) => u.r)).size !== t.length || !E.cleanTrainers(tr) || (E.setOf(lv) <= 2 && tr.length) || tr.length > 2) ok = false; if (tr.length) withTr++; }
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
			if (E.act(S, { t: 'fight', foe: E.houseTeam(g % 3 ? S.seed : 'other' + g, S.level, k), ft: E.houseTrainers(g % 3 ? S.seed : 'other' + g, Math.min(24, S.level + (g % 2 ? 9 : 0)), k), fn: E.houseNums(g % 3 ? S.seed : 'other' + g, Math.min(24, S.level + (g % 2 ? 9 : 0)), k).map((n, q) => (n + g + q) % 64) }).ok) fights++;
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
