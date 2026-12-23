// geekchess_run_test.mjs — the Passant-like run (geekchess/js/run.js; Plans/GEEK_CHESS_PLAN.md stage 4) and what it adds to the
// engine (coins, piece modifiers, bosses' rules). Node.
//   * the ladder: 5 stages of Round 1, Round 2 and a Boss; Standard / Challenging / Skip before a round; difficulty is the
//     enemy's value (its King not counted) and follows Passant's targets; rewards $4 / $6 / $8; a loss ends the run
//   * a win pays its reward (plus golden pieces, less mercenaries, plus badges) and opens the shop: 2 badges, 2 coins,
//     3 pieces; rerolls $2, +1, back to $2 next shop; an emergency pawn $2; selling at half price; slots of 4
//   * skipping a round gives a pack (one of three, or nothing) and no shop; the setup board can be arranged
//   * coins: used on a piece, then the turn passes; what a match uses up is gone from the run
//   * modifiers: golden, mercenary, unstable (a 1 in 3 chance to break after taking), rainbow; badges that recruit,
//     commission, gild; bosses: shattered glass, scramble, hirelings, twin crowns (no check while two Kings stand), dragon throne
//   * a run is plain JSON, deterministic from its seed, and its log replays it exactly
//   node overworld/tests/geekchess_run_test.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const imp = (p) => import(pathToFileURL(path.join(ROOT, p)).href);
const R = await imp('geekchess/js/run.js'), E = await imp('geekchess/js/engine.js'), AI = await imp('geekchess/js/ai.js'), IT = await imp('geekchess/js/content/items.js'), RS = await imp('geekchess/js/content/rulesets.js');
let pass = 0, fail = 0;
const A = (ok, what, info) => { if (ok) { pass++; console.log('ok  - ' + what); } else { fail++; console.log('FAIL: ' + what + (info !== undefined ? '  ' + JSON.stringify(info) : '')); } };
const J = JSON.stringify;
/** Plays the match out: you strong, them weak (or the other way round). */
function playOut(run, youWin = true) {
	let n = 0;
	while (run.phase === 'match' && n < 400) { const lv = (run.match.side === 0) === youWin ? 3 : 0; run = R.runAct(run, { k: 'move', a: AI.choose(run.match, { level: lv, seed: n + 1 }) }); n++; }
	return run;
}
const rules = (over) => ({ ...RS.RULESETS.passant, ...over });

// ---------- the ladder
{
	const run = R.newRun({ seed: 3 });
	A(run.phase === 'select' && run.stage === 1 && run.round === 1 && run.money === R.RUN.START_MONEY && J(R.runActions(run).map((a) => a.kind)) === J(['standard', 'challenging', 'skip']), 'a run starts at stage 1, round 1: Standard, Challenging or Skip; $6');
	A(R.difficulty(run.offers.standard.army) === 4 && R.difficulty(run.offers.challenging.army) === 7 && run.offers.standard.reward === 4 && run.offers.challenging.reward === 6, "difficulty is the enemy's value (its King not counted): 4 and 7 in stage 1, paying $4 and $6");
	const targets = [];
	for (let st = 0; st < 5; st++) { const t = { ...run, stage: st + 1, round: 3 }; targets.push(R.difficulty(R.army(t, R.RUN.BOSS[st], 'boss'))); }
	A(J(targets) === J(R.RUN.BOSS), `the bosses' armies are worth Passant's targets: ${targets.join(', ')}`);
	let lost = R.runAct(run, { k: 'pick', kind: 'challenging' });
	A(lost.phase === 'match' && lost.match && Object.values(lost.match.pieces).filter((p) => p.side === 0).length === run.roster.length, 'picking a round starts its match: your army against theirs');
	lost = playOut(lost, false);
	A(lost.phase === 'lost' && !R.runActions(lost).length, 'lose a match and the run is over');
}
// ---------- a win, the shop
{
	let run = R.runAct(R.newRun({ seed: 5 }), { k: 'pick', kind: 'standard' });
	run = playOut(run);
	A(run.phase === 'shop' && run.last.won && run.money === R.RUN.START_MONEY + run.last.total && run.last.lines[0][1] === 4, `win and the reward is paid (${run.last.lines.map((l) => l.join(' ')).join(', ')}); then the shop`);
	const offers = run.shop.offers;
	A(offers.filter((o) => o.what === 'badge').length === 2 && offers.filter((o) => o.what === 'coin').length === 2 && offers.filter((o) => o.what === 'piece').length === 3, 'the shop: 2 badges, 2 coins, 3 pieces');
	A(offers.filter((o) => o.what === 'badge').every((o) => o.price === IT.RARITY[IT.ITEMS[o.key].rarity].price) && offers.filter((o) => o.what === 'coin').every((o) => o.price === 3), 'badges cost their rarity ($3 / $4 / $5 / $6), coins $3, pieces their value');
	run.money = 50;
	A(R.rerollCost(run) === 2, 'a reroll costs $2');
	run = R.runAct(run, { k: 'reroll' });
	A(R.rerollCost(run) === 3 && run.money === 48 && J(run.shop.offers) !== J(offers), 'then $3; the offers change');
	const before = run.roster.length;
	run = R.runAct(run, { k: 'pawn' });
	A(run.roster.length === before + 1 && run.roster[run.roster.length - 1].type === 'P' && run.money === 46, 'an emergency pawn: $2, into the army');
	const kn = run.roster.findIndex((p) => p.type === 'N');
	const m0 = run.money; run = R.runAct(run, { k: 'sell', what: 'piece', i: kn });
	A(run.money === m0 + 1 && !run.roster.some((p) => p.type === 'N'), 'selling a knight (value 3) pays half, rounded down: $1');
	const bi = run.shop.offers.findIndex((o) => o && o.what === 'badge');
	const bkey = run.shop.offers[bi].key, bp = run.shop.offers[bi].price;
	run = R.runAct(run, { k: 'buy', i: bi });
	A(run.badges.includes(bkey) && run.money === m0 + 1 - bp && run.shop.offers[bi] === null, 'buying a badge: it takes a slot, the offer is gone');
	run.badges = ['bounty', 'lucky', 'martyr', 'echo'];
	A(!R.runActions(run).some((a) => a.k === 'buy' && run.shop.offers[a.i] && run.shop.offers[a.i].what === 'badge'), 'four badge slots: a fifth can not be bought');
	run = R.runAct(run, { k: 'next' });
	A(run.phase === 'select' && run.round === 2 && R.difficulty(run.offers.standard.army) === 9, 'leave the shop: round 2 (difficulty 9)');
}
// ---------- skip, packs, arranging
{
	let run = R.runAct(R.newRun({ seed: 9 }), { k: 'pick', kind: 'skip' });
	A(run.phase === 'pack' && run.pack.length === 3, 'skip a round: a pack of three to choose from');
	const got = run.pack[0];
	run = R.runAct(run, { k: 'pack', i: 0 });
	const has = got.what === 'piece' ? run.roster.some((p) => p.type === got.type) : got.what === 'badge' ? run.badges.includes(got.key) : run.coins.includes(got.key);
	A(has && run.phase === 'select' && run.round === 2 && run.money === R.RUN.START_MONEY, 'take one: it is yours; no reward and no shop, on to round 2');
	const k = run.roster.find((p) => p.type === 'K');
	run = R.runAct(run, { k: 'arrange', from: [k.x, k.y], to: [3, 0] });
	A(run.roster.find((p) => p.type === 'K').x === 3, 'the setup board can be arranged between rounds');
	run.roster.push({ type: 'camel', x: 0, y: 0, mods: {} });
	let threw = false; try { R.runAct(run, { k: 'arrange', from: [0, 0], to: [0, 1] }); } catch { threw = true; }
	A(threw, 'a camel may not stand on the second rank');
}
// ---------- coins
{
	const setup = [{ type: 'K', side: 0, x: 4, y: 0 }, { type: 'R', side: 0, x: 0, y: 0 }, { type: 'K', side: 1, x: 4, y: 7 }, { type: 'R', side: 1, x: 7, y: 7 }, { type: 'P', side: 1, x: 0, y: 6 }];
	let m = E.newMatch({ rules: 'passant', setup, coins: [['humble', 'frost'], []] });
	const use = E.actions(m).filter((a) => a.k === 'use');
	A(use.some((a) => a.coin === 'humble' && a.target === 63) && !use.some((a) => a.target === 60), 'a coin is used on a piece it may be used on (not the King)');
	m = E.act(m, use.find((a) => a.coin === 'humble' && a.target === 63));
	A(m.pieces[m.board[63]].type === 'P' && m.side === 1 && J(m.coins[0]) === J(['frost']), 'the Humbling Coin: their rook is a pawn; the coin is spent; the turn passes');
	m = E.act(m, E.actions(m).find((a) => a.k === 'move'));
	m = E.act(m, E.actions(m).find((a) => a.k === 'use' && a.coin === 'frost' && a.target === 48));
	A(m.pieces[m.board[48]].status.frozen && !E.actions(E.act(m, E.actions(m)[0])).some((a) => a.k === 'move' && a.from === 48), 'the Frost Coin: their pawn is frozen and can not move');
}
// ---------- modifiers, badges, bosses
{
	const base = (over = {}) => [{ type: 'K', side: 0, x: 4, y: 0 }, { type: 'R', side: 0, x: 0, y: 0, ...over }, { type: 'K', side: 1, x: 7, y: 7 }, { type: 'N', side: 1, x: 0, y: 5 }, { type: 'P', side: 1, x: 5, y: 6 }];
	let broke = 0;
	for (let seed = 1; seed <= 60; seed++) { let m = E.newMatch({ rules: 'passant', setup: base({ mods: { unstable: 1 } }), seed }); m = E.act(m, E.actions(m).find((a) => a.cap)); if (!Object.values(m.pieces).some((p) => p.type === 'R')) broke++; }
	A(broke > 10 && broke < 32, `unstable: a 1 in 3 chance to break after taking (${broke} of 60)`);
	let m = E.newMatch({ rules: 'passant', setup: [...base(), { type: 'B', side: 1, x: 0, y: 7, mods: { rainbow: 1 } }].filter((p) => !(p.type === 'N')) });
	m = E.act(m, E.actions(m).find((a) => a.cap && a.capSq === 56));
	A(m.events.some((e) => e.k === 'rainbow') && Object.values(m.pieces).some((p) => p.side === 1 && p.type === 'P' && p.sq >= 48), 'rainbow: taken, it leaves a lesser piece (worth under half) on its side\'s back rows');
	let s = E.newMatch({ rules: 'passant', setup: base(), items: [['spoils'], []], vars: [{ gold: 0 }, {}] });
	s = E.act(s, E.actions(s).find((a) => a.cap));
	A(J(s.vars[0].recruits) === J(['N']), 'Spoils of War: the first piece you take is recruited');
	s = E.newMatch({ rules: 'passant', setup: base(), items: [['commission'], []] });
	const sq = Object.keys(s.terrain).map(Number)[0];
	A(s.terrain[sq] && s.terrain[sq].k === 'commission' && sq >= 16 && sq < 48, 'Field Commission: a square in the middle is marked at match start');
	const g = E.newMatch({ rules: 'passant', setup: [...base(), { type: 'P', side: 0, x: 2, y: 1 }], items: [['gilded'], []] });
	A(Object.values(g.pieces).some((p) => p.type === 'P' && p.side === 0 && p.mods.golden), 'Gilded Pawn: one of your pawns is golden');
	let v = E.newMatch({ rules: 'passant', setup: base(), items: [[], ['shattered']] });
	v = E.act(v, E.actions(v).find((a) => a.cap));
	const rook = Object.values(v.pieces).find((p) => p.type === 'R');
	A(rook && rook.mods.unstable, 'Shattered Glass (boss): your piece that takes becomes unstable (it may break from its next capture)');
	const sc = E.newMatch({ rules: 'passant', setup: [{ type: 'K', side: 0, x: 4, y: 0 }, ...[0, 1, 2, 3, 5, 6, 7].map((x, i) => ({ type: ['R', 'N', 'B', 'Q', 'B', 'N', 'R'][i], side: 0, x, y: 0 })), { type: 'K', side: 1, x: 4, y: 7 }], items: [[], ['shuffle']], seed: 4 });
	A(sc.pieces[sc.board[4]].type === 'K' && J([0, 1, 2, 3, 5, 6, 7].map((x) => sc.pieces[sc.board[x]].type)) !== J(['R', 'N', 'B', 'Q', 'B', 'N', 'R']), 'Scramble (boss): your pieces are shuffled, your King stays');
	const two = E.newMatch({ rules: 'passant', setup: [{ type: 'K', side: 0, x: 4, y: 0 }, { type: 'R', side: 0, x: 0, y: 7 }, { type: 'K', side: 1, x: 4, y: 7 }, { type: 'K', side: 1, x: 2, y: 5 }, { type: 'P', side: 1, x: 7, y: 6 }] });
	A(!E.inCheck(two, 1) && E.actions({ ...two, side: 0 }).some((a) => a.cap && two.pieces[a.cap].type === 'K'), 'Twin Crowns (boss): with two Kings there is no check, and a King may be taken');
	let tk = E.act(two, E.actions(two).find((a) => a.cap));
	const lastKing = Object.values(tk.pieces).find((p) => p.side === 1 && p.type === 'K');
	const one = E.newMatch({ rules: 'passant', setup: [{ type: 'K', side: 0, x: 4, y: 0 }, { type: 'R', side: 0, x: lastKing.sq % 8, y: 0 }, { type: 'K', side: 1, x: lastKing.sq % 8, y: Math.floor(lastKing.sq / 8) }] });
	A(!tk.result && E.inCheck(one, 1), 'take one and the last King plays by the usual rules: attacked, it is in check');
	let run = R.newRun({ seed: 21 }); run.round = 3; run.offers = null;
	const bossRun = R.runAct({ ...run, phase: 'select', offers: { boss: { kind: 'boss', army: R.army(run, 14, 'boss', { army: (out) => { out[0].type = 'dragonking'; } }), badge: 'dragon', reward: 8 } } }, { k: 'pick', kind: 'boss' });
	A(Object.values(bossRun.match.pieces).some((p) => p.side === 1 && p.type === 'dragonking'), 'Dragon Throne (boss): their King is a Dragon King');
	let h = R.newRun({ seed: 7 }); h = R.runAct(h, { k: 'pick', kind: 'standard' });
	h = { ...h, match: (() => { const mm = structuredClone(h.match); for (const p of Object.values(mm.pieces)) if (p.side === 0 && p.type === 'P') p.mods.mercenary = 1; return mm; })() };
	h = playOut(h);
	const mercs = h.last.lines.find((l) => l[0] === 'Mercenaries');
	A(h.last.won && mercs && mercs[1] < 0, `mercenaries still on the board when you win cost a gold each (${mercs && mercs[1]})`);
}
// ---------- determinism, JSON, replay
{
	const a = R.newRun({ seed: 77 }), b = R.newRun({ seed: 77 }), c = R.newRun({ seed: 78 });
	A(J(a) === J(b) && J(a.offers) !== J(c.offers), 'the same seed, the same run; another seed, other armies');
	let run = a, n = 0;
	while (!['won', 'lost'].includes(run.phase) && n < 1500) {
		if (run.phase === 'match') run = R.runAct(run, { k: 'move', a: AI.choose(run.match, { level: run.match.side === 0 ? 2 : 0, seed: n }) });
		else { const acts = R.runActions(run); run = R.runAct(run, acts.find((x) => x.k === 'pick' && x.kind !== 'skip') || acts.find((x) => x.k === 'buy') || acts.find((x) => x.k === 'pack') || acts.find((x) => x.k === 'next')); }
		n++;
	}
	const back = R.replayRun({ seed: 77, log: run.log });
	A(run.stage >= 2 && J({ ...back, match: null }) === J({ ...run, match: null }), `a whole run (${run.log.length} actions, to stage ${run.stage}, ${run.phase}) replays exactly from its seed and log`);
	A(J(JSON.parse(J({ ...run, match: null }))) === J({ ...run, match: null }), 'a run is plain JSON');
	// (fixed here: a run on a NUMBER seed — a guest's, a practice one — was recorded against its seed read back as text, which
	// hashes to another run: its record did not play)
	let g = R.newRun({ seed: 424242 }), np = 0;
	g = R.runAct(g, { k: 'pick', kind: 'challenging' });
	while (g.phase === 'match' && np < 300) { g = R.runAct(g, { k: 'move', a: AI.choose(g.match, { level: g.match.side === 0 ? 2 : 0, seed: R.aiSeed(g) }) }); np++; }
	if (g.phase === 'shop') g = R.runAct(g, { k: 'next' });
	let rec = null; try { rec = R.encode(g); } catch { rec = null; }
	const gb = rec && R.replayRecord(424242, rec);
	A(rec && J({ ...gb, match: null, log: null }) === J({ ...g, match: null, log: null }) && R.parseReplay(R.replayParam(g)).seed === 424242, `a run on a number seed (${np} plies of a match) records and replays exactly (its replay link too)`);
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
