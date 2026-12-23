// geekchess_rrun_test.mjs — the ROOKERY-LIKE RUN (geekchess/js/rrun.js; Plans/GEEK_CHESS_PLAN.md stage 5): the start (a relic of
// 5, a boost of 3), the acts' fixed path, a fight's board from your squad and reinforcements, energy, the turn limit, the
// heart shield (one loss taken, a boss mends it), rewards (two of a rarity or gold), the shop, slots, moving pieces between
// squad / reinforcements / bench, boosts replacing boosts, relics' pickup and discard, events, a whole run recorded and
// replayed ("1r|..."), and every relic and boss playing through.
//   node overworld/tests/geekchess_rrun_test.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const imp = (p) => import(pathToFileURL(path.join(ROOT, p)).href);
const R = await imp('geekchess/js/run.js'), RR = await imp('geekchess/js/rrun.js'), E = await imp('geekchess/js/engine.js'), AI = await imp('geekchess/js/ai.js');
const { RELICS } = await imp('geekchess/js/content/relics.js');
const { BOSSES_R, FAMILIES } = await imp('geekchess/js/content/rfights.js');
const { BOOSTS } = await imp('geekchess/js/content/boosts.js');
let pass = 0, fail = 0;
const A = (ok, msg, info) => { if (ok) { pass++; console.log('ok  - ' + msg); } else { fail++; console.log('FAIL: ' + msg + (info !== undefined ? '  ' + JSON.stringify(info).slice(0, 400) : '')); } };
const act = (run, a) => R.runAct(run, a);
const open = (run, k, f = () => true) => R.runActions(run).find((a) => a.k === k && f(a));
/** Plays the fight out: you at `mine`, they at the run's level. */
function playOut(run, mine = 2) { let n = 0; while (run.phase === 'fight' && n++ < 800) run = act(run, { k: 'move', a: AI.choose(run.match, { level: run.match.side === 0 ? mine : run.level, seed: R.aiSeed(run) }) }); return run; }
const begin = (seed = 7) => { let run = R.newRun({ seed, mode: 'rook' }); run = act(run, { k: 'starter', i: 0 }); return act(run, { k: 'take', i: 0 }); };

// ---- the start
{
	const run = R.newRun({ seed: 1, mode: 'rook' });
	const n = (t, at) => run.roster.filter((p) => p.type === t && (!at || p.at === at)).length;
	A(run.phase === 'start' && run.gold === 200 && run.shield && run.potions.length === 1 && R.runActions(run).length === 5, 'a run: 200 gold, a heart shield, a consumable, and a choice of 5 starting relics');
	A(n('Q') === 1 && n('R') === 1 && n('N') === 2 && n('B') === 2 && n('P') === 5 && n('B', 'reserve') === 1 && n('N', 'reserve') === 1, 'its army: a queen, a rook, two knights, two bishops, five pawns (a bishop and a knight in reinforcements)');
	let s = act(run, { k: 'starter', i: 1 });
	A(s.relics.length === 1 && s.phase === 'boost0' && s.reward.offers.length === 3 && s.reward.offers.every((o) => o.what === 'boost' && ['uncommon', 'rare'].includes(BOOSTS[o.key].rarity)), 'then a choice of 3 boosts, uncommon or rare', s.reward.offers);
	s = act(s, { k: 'take', i: 0 });
	A(Object.keys(s.boosts).length === 1 && s.phase === 'shop' && s.node === 0 && s.shop.items.length === 3, 'one taken; then the first shop (3 things)', s.shop.items);
}
// ---- the path and a fight's board
{
	let run = begin(11);
	run = act(run, { k: 'next' });
	A(run.phase === 'fight' && run.node === 1 && run.fight.kind === 'fight', 'after the shop, a fight');
	const m = run.match, mine = Object.values(m.pieces).filter((p) => p.side === 0);
	A(mine.length === 1 + 5 + 4 && m.reserve[0].slice().sort().join() === 'B,N' && m.vars[0].energy >= 3, 'on its board: your King, your squad (5 pawns, 4 pieces); your reinforcements to drop; energy', [mine.length, m.reserve[0], m.vars[0].energy]);
	A(mine.filter((p) => p.type === 'P').every((p) => Math.floor(p.sq / 8) === 1) && mine.find((p) => p.type === 'K').sq === 4, 'pawns on rank 2, the King on e1');
	const T = run.fight.turns, F = FAMILIES[run.fight.family], tgt = run.fight.target;
	A(T === Math.max(12, 26 + 1 + 3 * Math.max(-3, Math.min(3, F.diff - tgt))) && tgt === 7, `its turn limit: 26, +1 in act 1, +3 for each step its difficulty is over the target (${T})`, [T, F.diff, tgt]);
	const lim = m.rules.goals.find((g) => g.k === 'turnLimit');
	A(lim && lim.n === T, 'the match knows it');
	run = playOut(run);
	A(run.phase === 'reward' && run.reward.offers.length >= 2 && run.reward.offers[run.reward.offers.length - 1].what === 'gold', 'a win: a reward of two things or some gold', run.reward && run.reward.offers);
	const rar = run.reward.offers.map((o) => o.rarity);
	A(new Set(rar).size === 1, 'all one rarity', rar);
	run = act(run, { k: 'take', i: run.reward.offers.length - 1 });
	A(run.phase === 'shop' && run.node === 2, 'then the next shop');
	let path = [];
	let p = begin(12);
	for (let i = 0; i < 80 && p.act === 1 && !['won', 'lost'].includes(p.phase); i++) {
		if (p.phase === 'shop') { path.push('shop'); p = act(p, { k: 'next' }); }
		else if (p.phase === 'fight') { path.push(p.fight.kind); p = playOut(p); }
		else if (p.phase === 'event') { path.push('event'); p = act(p, R.runActions(p).slice(-1)[0]); }
		else p = act(p, { k: 'take', i: -1 });
	}
	const want = ['shop', 'fight', 'shop', 'fight', 'event', 'shop', 'fight', 'shop', 'fight', 'shop', 'boss'];
	A(path.join() === want.slice(0, path.length).join() && path.length >= 5, 'an act: shop, fight, shop, fight, event, shop, fight, shop, fight, shop, boss', path);
}
// ---- the heart shield
{
	let run = begin(13);
	run = act(run, { k: 'next' });
	const pot = run.potions.slice();
	run = act(run, { k: 'resign' });
	A(run.phase === 'shop' && !run.shield && run.last.shielded && JSON.stringify(run.potions) === JSON.stringify(pot), 'a lost fight: the shield breaks, no reward, consumables back, on to the next shop');
	run = act(run, { k: 'next' });
	run = act(run, { k: 'resign' });
	A(run.phase === 'lost', 'a second loss ends the run');
	let b = begin(14);
	b.shield = false; b.node = 9;
	b = act(b, { k: 'next' });
	A(b.fight.kind === 'boss' && BOSSES_R[b.fight.boss] && b.fight.turns === 60, 'the boss: 60 turns', b.fight);
	b = playOut(b, 3);
	if (b.phase === 'reward') A(b.shield && b.bosses === 1 && b.reward.offers.filter((o) => o.what !== 'gold').every((o) => o.rarity === 'rare'), 'a boss won: the shield is mended, and the reward is rare');
	else A(b.phase === 'lost', '(the boss won that one)');
}
// ---- the shop, slots, the squad
{
	let run = begin(15);
	run.gold = 1000;
	const g0 = run.gold, sq0 = run.slots.squad;
	run = act(run, { k: 'slot', what: 'squad' });
	A(run.slots.squad === sq0 + 1 && run.gold === g0 - 50, 'a squad slot: 50 gold');
	run = act(run, { k: 'slot', what: 'reserve' });
	A(run.slots.reserve === 3, 'a reinforcement slot');
	const q = run.roster.findIndex((p) => p.type === 'Q');
	run = act(run, { k: 'put', i: q, to: 'reserve' });
	A(run.roster[q].at === 'reserve', 'a piece moves from the squad to the reinforcements');
	run = act(run, { k: 'put', i: q, to: 'bench' });
	run = act(run, { k: 'next' });
	A(!Object.values(run.match.pieces).some((p) => p.type === 'Q') && !run.match.reserve[0].includes('Q'), 'a benched piece stays out of the fight');
	const s2 = begin(16); s2.gold = 1000;
	const item = s2.shop.items.findIndex((o) => o && o.what !== 'potion');
	const after = act(s2, { k: 'buy', i: item });
	A(after.shop.items[item] === null && after.gold === 1000 - s2.shop.items[item].price, 'buying: the price is paid, the thing is gone from the shop');
	A(!R.runActions(s2).some((a) => a.k === 'reroll'), 'no reroll');
}
// ---- boosts, relics, events
{
	let run = begin(17);
	const t = 'N';
	run.boosts = { N: 'brawlknight' };
	run.reward = { offers: [{ what: 'boost', key: 'crownknight', rarity: 'rare' }] }; run.phase = 'reward';
	run = act(run, { k: 'take', i: 0 });
	A(run.boosts[t] === 'crownknight', 'a boost replaces that type\'s boost (one per type)');
	let tr = begin(18); tr.relics = [];
	tr.reward = { offers: [{ what: 'relic', key: 'tiaras', rarity: 'uncommon' }] }; tr.phase = 'reward'; tr.node = 1;   // (the next node: a shop, where relics may be let go)
	const q0 = tr.roster.filter((p) => p.type === 'Q').length;
	tr = act(tr, { k: 'take', i: 0 });
	A(tr.roster.filter((p) => p.type === 'Q').length === q0 + 2, 'Twin Tiaras: two queens when you take it');
	tr = act(tr, { k: 'discard', i: tr.relics.findIndex((x) => x.k === 'tiaras') });
	A(tr.roster.filter((p) => p.type === 'Q').length === q0, '... and two go when you let it go');
	const ev = (key) => { const r = begin(19); r.event = null; r.phase = 'shop'; r.node = 3; const x = act(r, { k: 'next' }); return x; };
	const e = ev();
	A(e.phase === 'event' && e.event && e.event.choices.length >= 2, 'the fifth node: an event with choices', e.event && e.event.name);
	let v = begin(20); v.node = 3; v.seen = Object.keys(RR.EVENTS).filter((k) => k !== 'vault');
	v = act(v, { k: 'next' });
	const gv = v.gold;
	v = act(v, { k: 'choose', i: 0 });
	A(v.gold === gv + 250 && v.harder.join() === '4,4' && v.phase === 'shop', 'The Unwatched Vault: 250 gold, and harder fights ahead');
	let el = begin(21); el.node = 3; el.seen = Object.keys(RR.EVENTS).filter((k) => k !== 'elite');
	el = act(act(el, { k: 'next' }), { k: 'choose', i: 0 });
	A(el.phase === 'fight' && el.fight.kind === 'elite' && el.fight.target === RR.targetOf(el) + 3, 'An Elite Challenger: a harder fight', el.fight);
}
// ---- a whole run, recorded and replayed
{
	let run = R.newRun({ seed: 'rook-test-seed', level: 1, mode: 'rook' }), n = 0;
	while (!['won', 'lost'].includes(run.phase) && n++ < 6000) {
		const acts = R.runActions(run);
		if (run.phase === 'fight') { run = act(run, { k: 'move', a: AI.choose(run.match, { level: run.match.side === 0 ? 2 : run.level, seed: R.aiSeed(run) }) }); continue; }
		run = act(run, run.phase === 'shop' ? acts.find((a) => a.k === 'buy') || acts[0] : acts[0]);
		if (run.won >= 4 && run.phase === 'fight') run = act(run, { k: 'resign' });
	}
	const rec = R.encode(run);
	A(/^1r\|/.test(rec) && R.RECORD_RE.test(rec), 'the record says its mode (1r|...)', rec.slice(0, 16));
	const back = R.replayRecord('rook-test-seed', rec);
	A(JSON.stringify({ ...back, log: 0, match: 0, event: 0 }) === JSON.stringify({ ...run, log: 0, match: 0, event: 0 }), `the record (${rec.length} characters, ${run.won} fights won) replays the run exactly`);
	const P2 = R.parseReplay(R.replayParam(run));
	A(P2 && P2.record === rec, 'its replay link round-trips');
	A(R.starsFor(run) === run.won * 2 + run.bosses * 5 + (run.phase === 'won' ? 25 : 0), 'its stars: 2 a fight won, 5 a boss, 25 a run');
}
// ---- every relic and every boss plays through
{
	const bad = [];
	for (const k of Object.keys(RELICS)) {
		try { let run = begin(30); run.relics = [{ k }]; run = act(run, { k: 'next' }); for (let i = 0; i < 40 && run.phase === 'fight'; i++) { const legal = E.actions(run.match); const a = run.match.side === 0 ? legal[(i * 7) % legal.length] : AI.choose(run.match, { level: 0, seed: R.aiSeed(run) }); run = act(run, { k: 'move', a }); } }
		catch (e) { bad.push(k + ': ' + e.message); }
	}
	A(!bad.length, `all ${Object.keys(RELICS).length} relics play a fight's first moves`, bad);
	const bb = [];
	for (const k of Object.keys(BOSSES_R)) {
		try { let run = begin(31); run.node = 9; run.act = (BOSSES_R[k].acts || [1])[0]; run.bossesMet = Object.keys(BOSSES_R).filter((x) => x !== k); run = act(run, { k: 'next' }); if (run.fight.boss !== k) throw new Error('got ' + run.fight.boss); for (let i = 0; i < 30 && run.phase === 'fight'; i++) run = act(run, { k: 'move', a: AI.choose(run.match, { level: 0, seed: R.aiSeed(run) }) }); }
		catch (e) { bb.push(k + ': ' + e.message); }
	}
	A(!bb.length, `all ${Object.keys(BOSSES_R).length} bosses play a fight's first moves`, bb);
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
