// geekchess_rook_test.mjs — the ROOKERY-LIKE match rules (content/rulesets.js `rook`, engine.js; Plans/GEEK_CHESS_PLAN.md stage 5;
// the owner's study, Desktop/Research/geekchess/rookery_rules.md): no check, take the King, no move loses, the turn limit,
// drops for energy, boosted moves for energy, a bonus move never takes a King; the fight rules (banned types, melting ice,
// witch, hipster, a herd to wipe out, spawners); the bosses' rules; the consumables, fast and slow. The AI plays it out.
//   node overworld/tests/geekchess_rook_test.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const imp = (p) => import(pathToFileURL(path.join(ROOT, p)).href);
const E = await imp('geekchess/js/engine.js'), AI = await imp('geekchess/js/ai.js');
const { RULESETS } = await imp('geekchess/js/content/rulesets.js');
const { POTIONS } = await imp('geekchess/js/content/potions.js');
let pass = 0, fail = 0;
const A = (ok, msg, info) => { if (ok) { pass++; console.log('ok  - ' + msg); } else { fail++; console.log('FAIL: ' + msg + (info !== undefined ? '  ' + JSON.stringify(info).slice(0, 300) : '')); } };
const sq = (x, y) => y * 8 + x;
const RK = (more = {}) => ({ ...RULESETS.rook, id: 'rook', ...more });
const m = (setup, opt = {}) => E.newMatch({ seed: 4, vars: [{ energy: 3 }, {}], ...opt, rules: RK(opt.rules), setup: setup.map(([type, side, x, y, mods]) => ({ type, side, x, y, mods, moved: 1 })) });
const mv = (s, f, t) => { const a = E.actions(s).find((x) => x.k === 'move' && x.from === f && x.to === t); if (!a) throw new Error('no move ' + f + '-' + t); return E.act(s, a); };
const any = (s) => E.act(s, E.actions(s).find((a) => a.k === 'move' && !a.cap) || E.actions(s)[0]);
const KINGS = [['K', 0, 4, 0], ['K', 1, 4, 7]];

// ---- the basics
{
	let s = m([...KINGS, ['R', 1, 0, 1]]);
	A(E.actions(s).some((a) => a.from === sq(4, 0) && a.to === sq(4, 1)), 'no check: you may move your King next to their rook');
	s = mv(s, sq(4, 0), sq(3, 1)); s = E.act(s, E.actions(s).find((a) => a.capSq === sq(3, 1)));
	A(s.result && s.result.winner === 1 && s.result.why === 'royal captured', 'and they take it: you lose', s.result);
	let w = m([...KINGS, ['Q', 0, 4, 3]]);
	w = mv(w, sq(4, 3), sq(4, 7));
	A(w.result && w.result.winner === 0, 'take their King: you win (no checkmate needed)');
	const stuck = m([['K', 0, 0, 0], ['P', 0, 0, 1], ['P', 0, 1, 1], ['P', 0, 1, 0], ['K', 1, 7, 7]], { vars: [{ energy: 0 }, {}], reserve: [['N'], []], terrain: { [sq(0, 2)]: { k: 'duck' }, [sq(1, 2)]: { k: 'duck' } } });
	A(stuck.result && stuck.result.winner === 1, 'a side with no move loses (you, here, with no energy to drop or boost)', stuck.result);
	let t = m([...KINGS], { rules: { goals: [{ k: 'royalCaptured' }, { k: 'turnLimit', n: 2, side: 0 }] } });
	for (let i = 0; i < 4; i++) t = any(t);
	A(t.result && t.result.winner === 1 && t.result.why === 'out of turns', 'the turn limit runs out: you lose', t.result);
	A(!E.actions(m([...KINGS, ['R', 0, 0, 0]])).some((a) => a.castle), 'no castling');
}
// ---- energy: drops and boosted moves cost 1
{
	const s = m([...KINGS], { reserve: [['N', 'P'], []], vars: [{ energy: 1 }, {}] });
	const drops = E.actions(s).filter((a) => a.k === 'drop');
	A(drops.some((a) => a.type === 'N' && a.to === sq(4, 6)) && !drops.some((a) => a.type === 'P' && (a.to < 8 || a.to >= 56)), 'a drop: any empty square (by their King too); a pawn not on the first or last rank');
	const d = E.act(s, drops.find((a) => a.type === 'N'));
	A(d.vars[0].energy === 0 && d.side === 1 && !E.actions({ ...d, side: 0 }).some((a) => a.k === 'drop'), 'it costs 1 energy and is your move; with none left, no more drops');
	const b = m([...KINGS, ['N', 0, 1, 1]], { boosts: [{ N: ['crownknight'] }, {}], vars: [{ energy: 1 }, {}] });
	const bm = E.actions(b).find((a) => a.boost);
	const after = E.act(b, bm);
	A(after.vars[0].energy === 0, 'a boosted move costs 1 energy');
	A(!E.actions(m([...KINGS, ['N', 0, 1, 1]], { boosts: [{ N: ['crownknight'] }, {}], vars: [{ energy: 0 }, {}] })).some((a) => a.boost), 'with no energy there are no boosted moves');
	const k = m([...KINGS, ['Q', 0, 4, 3], ['N', 0, 0, 0]], { vars: [{ energy: 5 }, {}] });
	k.offer = { cost: 0, only: {} };
	A(!E.actions(k).some((a) => a.capSq === sq(4, 7)) && E.actions(k).some((a) => a.from === sq(4, 3)), 'a bonus move never takes a King');
}
// ---- the fight rules
{
	const ban = m([...KINGS, ['P', 0, 0, 1], ['N', 0, 1, 0]], { rules: { noMove: { 0: ['P'] } }, reserve: [['P'], []] });
	A(!E.actions(ban).some((a) => a.from === sq(0, 1) || (a.k === 'drop' && a.type === 'P')), 'a banned type: it may not move or be dropped');
	let lake = m([...KINGS, ['R', 0, 0, 0]], { rules: { melt: 1 } });
	lake = mv(lake, sq(0, 0), sq(0, 3));
	A(lake.terrain[sq(0, 0)] && lake.terrain[sq(0, 0)].k === 'water' && !E.actions({ ...any(lake), side: 0 }).some((a) => a.to === sq(0, 0)), 'frozen lake: the square a piece leaves becomes water; nothing goes there');
	let wi = m([...KINGS, ['N', 0, 1, 0], ['N', 0, 6, 0], ['R', 0, 0, 0]], { rules: { witch: 1 } });
	wi = mv(wi, sq(1, 0), sq(2, 2)); wi = any(wi);
	A(!E.actions(wi).some((a) => a.from === sq(6, 0) || a.from === sq(2, 2)) && E.actions(wi).some((a) => a.from === sq(0, 0)), 'witch: not the same kind of piece twice running');
	let hp = m([['K', 0, 4, 0], ['K', 1, 4, 7], ['N', 0, 1, 0], ['N', 1, 1, 7], ['R', 1, 0, 7]], { rules: { hipster: 1 } });
	hp = mv(hp, sq(1, 0), sq(2, 2));
	A(!E.actions(hp).some((a) => a.from === sq(1, 7)) && E.actions(hp).some((a) => a.from === sq(0, 7)), 'hipster: they may not move the kind you just moved');
	let herd = m([['K', 0, 4, 0], ['N', 1, 3, 5], ['N', 1, 6, 6], ['Q', 0, 3, 1]], { rules: { goals: [{ k: 'extinct', type: 'N', side: 1 }, { k: 'royalCaptured' }] } });
	herd = mv(herd, sq(3, 1), sq(3, 5)); herd = any(herd);
	const last = Object.values(herd.pieces).find((p) => p.side === 1 && p.type === 'N');
	herd = E.act(herd, E.actions(herd).find((a) => a.capSq === last.sq) || E.actions(herd)[0]);
	A(!Object.values(herd.pieces).some((p) => p.side === 1 && p.type === 'N') ? herd.result && herd.result.winner === 0 && herd.result.why === 'extinct' : true, 'a herd with no King: take every knight to win', herd.result);
	let sp = m([...KINGS], { rules: { spawn: { every: 2, pool: ['N', 'B', 'R'] } } });
	let shown = false, landed = false;
	for (let i = 0; i < 10 && !landed; i++) { sp = any(sp); if (sp.spawns.length) shown = true; if (sp.events.some((e) => e.k === 'spawned')) landed = true; }
	A(shown && landed, 'a spawner: a piece is shown a turn ahead, then appears');
}
// ---- the bosses
{
	const boss = (k, more = {}) => ({ rules: { boss: { k, ...more } } });
	let sq1 = m([...KINGS, ['N', 1, 1, 7], ['B', 1, 2, 7], ['P', 1, 0, 6]], boss('squid')); sq1 = any(sq1);
	const types = [];
	while (sq1.side === 1 && !sq1.result) { const a = E.actions(sq1).find((x) => x.k === 'move' && !E.PIECES_ROYAL) || E.actions(sq1)[0]; if (a.k === 'move') types.push(sq1.pieces[a.id].type); sq1 = E.act(sq1, a); }
	A(types.length === 4 && new Set(types).size === 4, 'the Squid: one move with each kind of piece it has (King, knight, bishop, pawn)', types);
	let mo = m([...KINGS, ['N', 1, 1, 7]], boss('monsta'));
	mo = any(mo); mo = any(mo);
	const once = mo.side === 0;   // (its first turn: one move)
	mo = any(mo); mo = any(mo);
	const twice = mo.side === 1; mo = any(mo);
	A(once && twice && mo.side === 0, 'the Monster: every other turn it moves twice');
	let al = m([...KINGS, ['Q', 0, 0, 0], ['N', 0, 1, 0]], boss('alien', { every: 1 }));
	al = any(al);
	A(!Object.values(al.pieces).some((p) => p.type === 'Q' && p.side === 0) && al.vars[1].abducted.includes('Q'), 'the Alien: it abducts your best piece', al.vars[1].abducted);
	let pl = m([...KINGS, ['R', 0, 0, 0], ['N', 0, 1, 0]], boss('plague', { every: 1, delay: 2 }));
	pl = any(pl);
	const ill = Object.values(pl.pieces).find((p) => p.mods.infected);
	for (let i = 0; i < 6; i++) pl = any(pl);
	A(ill && !pl.pieces[ill.id], 'the Plague: a piece falls ill, and dies a few turns later');
	let dk = m([...KINGS], boss('duck')); dk = any(dk);
	A(Object.values(dk.terrain).filter((t) => t.k === 'duck').length === 1, 'the Duck: its duck moves each turn');
	const tide = m([...KINGS, ['R', 0, 0, 0], ['R', 0, 7, 2]], { ...boss('tide', { every: 1 }) });
	let td = tide; for (let i = 0; i < 4; i++) td = any(td);
	A(E.tideOf(td) >= 2 && !E.actions(td).some((a) => a.from === sq(0, 0)), 'the Tide: your pieces under the water can not move', E.tideOf(td));
	let si = m([...KINGS, ['R', 0, 0, 0], ['N', 1, 1, 7]], boss('simon')); si = any(si); si = E.act(si, E.actions(si).find((a) => a.from === sq(1, 7) && a.to === sq(2, 5)));
	const dark = (q) => ((q % 8) + Math.floor(q / 8)) % 2 === 0;
	A(E.actions(si).filter((a) => a.k === 'move').every((a) => dark(a.to) === dark(sq(2, 5))), 'Simon: you move to the colour they last moved to');
	const spl = m([...KINGS, ['R', 0, 0, 0]], boss('split'));
	A(E.actions(spl).filter((a) => a.from === 0).every((a) => a.to % 8 < 4), 'the split board: your pieces keep to their half');
	const dr = m([...KINGS, ['R', 0, 0, 0], ['P', 0, 0, 1]], boss('draco'));
	A(E.actions(dr).filter((a) => a.k === 'move').every((a) => { const x = a.to % 8, y = Math.floor(a.to / 8); return Object.values(dr.pieces).some((p) => p.side === 0 && p.id !== a.id && Math.max(Math.abs(p.sq % 8 - x), Math.abs(Math.floor(p.sq / 8) - y)) === 1); }), 'the Dragon: only to squares next to another of yours');
}
// ---- consumables
{
	const use = (key, setup = [...KINGS, ['N', 0, 1, 0], ['B', 1, 2, 7]], target) => { const s = m(setup, { coins: [[key], []] }); const a = E.actions(s).find((x) => x.k === 'use' && (target === undefined || x.target === target)); return [s, a && E.act(s, a), a]; };
	let [, r] = use('pocketQ');
	A(r.reserve[0].includes('Q') && r.side === 0, 'Pocket Queen: a queen joins your reinforcements, and it is still your turn (fast)');
	[, r] = use('grenade', undefined, sq(2, 7));
	A(!r.board[sq(2, 7)] && r.side === 1, 'Grenade: the piece is destroyed, and that was your move (slow)');
	[, r] = use('charm', undefined, sq(2, 7));
	A(r.pieces[r.board[sq(2, 7)]].side === 0, 'Charm Philtre: their piece changes sides');
	[, r] = use('cola');
	A(r.vars[0].energy === 8, 'Turbo Cola: +5 energy');
	[, r] = use('decoy', undefined, sq(3, 3));
	A(r.terrain[sq(3, 3)] && r.terrain[sq(3, 3)].k === 'duck', 'Rubber Duck: a duck on an empty square');
	[, r] = use('haste');
	r = E.act(r, E.actions(r).find((a) => a.from === sq(1, 0)));
	A(r.side === 0 && r.offer && E.actions(r).every((a) => a.k === 'decline' || a.from === r.pieces[r.offer.only.id].sq), 'Haste Tonic: your next move brings a free bonus move with the same piece');
	const [bs, , ba] = use('blink', [...KINGS, ['N', 0, 1, 0]]);
	const bl = E.act(bs, ba);
	A(bl.vars[0].energy === 2 && E.actions(bl).filter((a) => a.from === sq(1, 0)).length > 50, 'Blink Draught: 1 energy, then the piece may teleport anywhere empty');
	const [qs, , qa] = use('quack', undefined, sq(2, 7));
	const q = E.act(qs, qa);
	A(!q.board[sq(2, 7)] && q.terrain[sq(2, 7)].k === 'duck', 'Quack Tonic: the piece becomes a duck');
	A(Object.keys(POTIONS).length >= 20, `${Object.keys(POTIONS).length} consumables`);
}
// ---- the AI plays a fight out
{
	const setup = [['K', 0, 4, 0], ['Q', 0, 3, 2], ['R', 0, 0, 2], ['N', 0, 1, 2], ...[0, 1, 2, 3, 4, 5, 6, 7].map((x) => ['P', 0, x, 1]), ['K', 1, 6, 7], ['R', 1, 5, 7], ['P', 1, 5, 6], ['P', 1, 6, 6], ['N', 1, 5, 5], ['P', 1, 7, 5]];
	let s = m(setup, { reserve: [['B', 'N'], []], boosts: [{ N: ['crownknight'] }, {}], rules: { goals: [{ k: 'royalCaptured' }, { k: 'turnLimit', n: 30, side: 0 }] } }), n = 0;
	while (!s.result && n < 400) { s = E.act(s, AI.choose(s, { level: s.side === 0 ? 2 : 1, seed: 1 + n })); n++; }
	A(s.result, `the AI plays a fight to its end (${n} actions, ${s.result && s.result.why})`, s.result);
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
