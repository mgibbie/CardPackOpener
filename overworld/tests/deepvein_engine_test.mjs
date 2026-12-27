// deepvein_engine_test.mjs — Deepvein's newest rules (deepvein/js/rules3.js, Plans/DEEPVEIN_PLAN.md stages 2, 4, 5, 6 and 7), through the
// engine every page uses. The walls and their twelve shapes; pillars, hard rock and the single number; digging on past the
// target, the haul and going up; how a level and a run end; the charms and the shop; the eleven bosses; the tool belt; every charm, played; replays and kept runs; and that a
// view tells nothing a player should not know. The first rules: deepvein_rules1_test.mjs.
//   node overworld/tests/deepvein_engine_test.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as E from '../../deepvein/js/engine.js';
import { PICS, COLS, ROWS } from '../../deepvein/js/art.js';
import { ORE_PIC, THING } from '../../deepvein/js/draw.js';
import { runAt, bossRun, clearLevel } from './deepvein_lib.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + JSON.stringify(extra).slice(0, 500) : '')); } };
const J = JSON.stringify, isOre = (c) => 'csgm'.includes(c), LV = [1, 2, 3, 4, 5, 6, 7, 8];
const cov = (S, f) => [...S.wall].map((c, i) => (S.open[i] === '0' && f(c, i) ? i : -1)).filter((i) => i >= 0);
const ores = (S) => cov(S, (c, i) => isOre(c) && S.hard[i] === '0'), gases = (S) => cov(S, (c, i) => c === '*' && S.hard[i] === '0'), rocks = (S) => cov(S, (c, i) => c === '.' && S.hard[i] === '0');
const lone = (S) => rocks(S).find((i) => { const c = E.clues(S.wall, S.open, i); return c.gas + c.ore > 0; });
const dig = (S, at) => E.act(S, { t: 'dig', at }), up = (S) => E.act(S, { t: 'up' });
/** A run set down on a wall of one's own: rows of '.', '*', 'csgm', '#', all closed but for the way in. */
function on(rows, o = {}) {
	const S = E.create('own-wall'), wall = rows.join('');
	Object.assign(S, { level: 1, wall, hard: '0'.repeat(63), open: [...wall].map((c) => (c === '#' ? '1' : '0')).join(''), lit: '0'.repeat(63), digs: 20, belt: ['dynamite', 'dynamite'], peek: '0'.repeat(63), bags: '0'.repeat(63), rows: '0'.repeat(7), cols: '0'.repeat(9), seen: [] }, o);
	return S;
}
const at = (x, y) => y * 9 + x;
const PLAIN = ['.........', '.*......c', '..cs..*..', '*..g.c...', '...*.m.s.', '.c...*..c', '*..s...*.'];

// ---------- the walls ----------
{
	const w = E.makeWall('wall-1', 1);
	A(w.wall.length === 63 && J(w) === J(E.makeWall('wall-1', 1)) && w.wall !== E.makeWall('wall-1', 2).wall && w.wall !== E.makeWall('wall-2', 1).wall, 'a wall is 9 x 7 tiles, the same for the same seed and level');
	const seen = {}, bad = [];
	for (const lv of LV) for (let g = 0; g < 60; g++) {
		const m = E.makeWall('w' + g, lv), map = E.shapeMap(m), n = (f) => [...m.wall].filter(f).length;
		seen[m.layout + (m.flip ? '<' : '>')] = 1;
		if (E.LAYOUTS[m.layout].layer !== E.layerOf(lv) || n((c) => c === '*') !== E.gasCount(lv) || [...m.wall].filter(isOre).sort().join('') !== [...E.oreMix(lv)].sort().join('')
			|| [...map].some((c, i) => (c === '#') !== (m.wall[i] === '#') || (c === 'h') !== (m.hard[i] === '1')) || [E.ENTRANCE, ...E.NEAR[E.ENTRANCE]].some((i) => m.wall[i] !== '.' || m.hard[i] !== '0')) bad.push([lv, g]);
	}
	A(!bad.length, 'every wall is of its layer, holds what its level says, and has nothing at the way in or beside it', bad);
	A(Object.keys(E.LAYOUTS).length === 12 && Object.keys(seen).length === 24, 'all 12 shapes come up, both ways round', Object.keys(seen).length);
	A([1, 2, 3, 4].every((l) => Object.values(E.LAYOUTS).filter((x) => x.layer === l).length === 3) && E.LAYERS.map((l) => l.n).join() === '1,2,3,4' && LV.map(E.layerOf).join() === '1,1,2,2,3,3,4,4', 'four layers of two levels, 3 shapes each');
	const lost = Object.keys(E.LAYOUTS).filter((k) => { const n = (c) => E.LAYOUTS[k].map.join('').split(c).length - 1, num = (E.LAYOUTS[k].text.match(/^\d+/) || [])[0]; return num && +num !== n('#') + n('h'); });
	A(!lost.length && E.shapeText({ layout: 'stairs', flip: false }) === '7 pillars step down to the right' && E.shapeText({ layout: 'stairs', flip: true }) === '7 pillars step down to the left', 'a shape says how many pillars or hard tiles it has, and which way it goes', lost);
	// ore is 3 times as likely where the shape says so
	let inn = 0, out = 0; for (let g = 0; g < 1500; g++) { const m = E.makeWall('r' + g, 1); if (m.layout !== 'richfloor') continue; [...m.wall].forEach((c, i) => { if (isOre(c)) i >= 45 ? inn++ : out++; }); }
	const per = (inn / 18) / (out / 39);
	A(per > 2 && per < 3.2, 'Rich Floor: a tile in the bottom two rows has far more ore than one above', per);
	const worth = (lv) => [...E.oreMix(lv)].reduce((n, c) => n + E.ORES[c].chips, 0);
	A(LV.every((l) => l === 1 || worth(l) > worth(l - 1)) && [1, 3, 5, 7].every((l) => l === 1 || E.TARGETS[l - 1] > E.TARGETS[l - 3]) && E.TARGETS.length === 8 && E.DIGS.length === 8, 'the ore is richer on every level, and the target higher on every normal wall');
	A([...Array(40)].every((_, g) => LV.every((l) => { const S = runAt(E, 'open' + g, l); return S.level === l && S.score === 0 && S.digs === E.DIGS[l - 1]; })), 'every level can be reached and cleared by one who knows where the ore is');
}
// ---------- a level ----------
{
	const S = E.create('engine-1');
	A(S.rev === 8 && S.level === 1 && S.phase === 'play' && S.digs === E.DIGS[0] && S.lamps === E.LAMPS && S.belt.join() === 'dynamite' && E.view(S).dynamite === 1 && !S.reached && [E.ENTRANCE, ...E.NEAR[E.ENTRANCE]].every((j) => S.open[j] === '1') && E.create('bad seed!') === null, 'a new run: level 1, 3 lamps, 1 dynamite, the way in open');
	const v = E.view(S);
	A(v.cells.every((c, i) => (S.open[i] === '1') === !!c) && !J(v).includes(S.wall) && v.seed === undefined && v.rs === undefined && v.wall === undefined && v.lit === undefined && !J(v).includes(S.seed), 'the view: a covered tile tells nothing; not the wall, not the seed');
	A(v.cells.every((c, i) => !c || (c.gas === E.NEAR[i].filter((j) => S.wall[j] === '*').length && c.ore === E.NEAR[i].filter((j) => isOre(S.wall[j])).length)), 'Topsoil: an open tile shows the gas and the ore beside it');
	A(v.layer === 1 && v.layout === S.layout && v.pay === null && v.haul === 0 && v.reached === false && [...v.hard].every((c) => c === '.'), 'it says the layer and the shape, and that the target is not reached');
	const [o1, o2, o3] = ores(S);
	A(dig(S, o1).gained === E.ORES[S.wall[o1]].chips && dig(S, o2).ok && dig(S, o3).gained === 3 * E.ORES[S.wall[o3]].chips && S.streak === 3 && S.digs === E.DIGS[0] - 3, 'ore in a row: x1, x2, x3');
	dig(S, lone(S)); A(S.streak === 0, 'an empty dig ends the row');
	A(!dig(S, E.ENTRANCE).ok && !dig(S, 63).ok && !dig(S, 1.5).ok && !E.act(S, { t: 'next' }).ok && !E.act(S, { t: 'dance' }).ok, 'what cannot be done is refused');
}
// ---------- digging on ----------
{
	const S = on(PLAIN, { score: E.TARGETS[0] - 1, lamps: 3 });
	const before = J(S);
	A(!up(S).ok && J(S) === before, 'under the target there is no going up');
	dig(S, at(2, 2));
	A(S.reached && S.phase === 'play' && S.haul === 0 && S.last.haul === 0 && E.view(S).reached, 'the target reached: the level goes on, and that ore is not in the haul');
	dig(S, at(3, 2)); A(S.haul === 1 && S.last.haul === 1, 'digging on: silver, 1 coin to the haul');
	dig(S, at(3, 3)); A(S.haul === 3, 'gold: 2');
	dig(S, at(5, 4)); A(S.haul === 7, 'a Gem: 4');
	dig(S, at(5, 3)); A(S.haul === 8, 'copper: 1');
	dig(S, at(4, 2)); A(S.haul === 8 && S.phase === 'play', 'an empty dig leaves the haul');
	E.act(S, { t: 'blast', at: at(7, 4) }); A(S.haul === 10 && S.last.haul === 2, 'ore blasted out counts too');
	const p = E.view(S).pay, coins = S.coins, digs = S.digs;
	A(p.base === E.BASE_PAY && p.digs === Math.floor(digs / 2) && p.haul === 10 && p.piggy === 0 && p.all === p.base + p.digs + p.haul, 'the view says what going up would pay, part by part', p);
	const G = { ...S, last: { ...S.last }, charms: [] };
	dig(G, at(6, 2)); A(G.last.hit && G.haul === 0 && G.lamps === 2 && G.reached && E.view(G).pay.haul === 0, 'gas: a lamp goes out and the haul is gone, but the target stays reached');
	A(up(S).ok && S.phase === 'shop' && S.coins === coins + p.all && S.last.t === 'up' && S.last.pay === p.all && S.offers.length === E.BELT_OFFERS, 'going up pays it, and opens the shop');
	A(!up(S).ok && !dig(S, at(1, 5)).ok, '(once)');
	E.act(S, { t: 'next' }); A(S.level === 2 && S.haul === 0 && !S.reached && S.score === 0, 'the next level begins with no haul');
}
{
	const L = on(PLAIN, { reached: true, score: 999, lamps: 1, haul: 5 });
	dig(L, at(1, 1)); A(L.phase === 'lost' && L.last.why === 'lamps' && E.starsFor(L) === 0, 'the last lamp lost digging on ends the run, target or not');
	const D = on(PLAIN, { reached: true, score: 999, digs: 1, coins: 0 });
	dig(D, at(3, 3)); A(D.phase === 'shop' && D.coins === 4 + 2 && D.last.pay === 6, 'the last dig past the target: up by itself, the haul paid');
	const N = on(PLAIN, { digs: 1, belt: [] }); dig(N, at(4, 2)); A(N.phase === 'lost' && N.last.why === 'digs', 'out of digs under the target: lost');
	const one = ['.........', '.........', '.........', '.........', '.........', '.........', 'c........'];
	const Q = on(one, { score: 0 }); dig(Q, at(0, 6)); A(Q.phase === 'lost' && Q.last.why === 'wall', 'no ore left under the target: lost, not stuck');
	const W = on(one, { score: 500 }); dig(W, at(0, 6)); A(W.phase === 'shop', 'no ore left past the target: up');
	const V = runAt(E, 'engine-win', 9);
	A(V.phase === 'won' && V.level === 8 && V.last.t === 'dig' && E.starsFor(V) === 60 && E.label(V) === 'Cleared all 8 levels' && E.view(V).cells.every((c) => c), 'level 8 ends at its target: the run is won, 60 stars, the wall shown');
}
// ---------- pillars ----------
{
	const S = on(['.........', '.........', '.........', '#########', '.........', '..*......', '.........'], { level: 3 });
	const r = dig(S, at(4, 0));
	A(r.opened.length === 27 && S.open.slice(36) === '0'.repeat(27), 'a free pocket stops at the pillars');
	A(!dig(S, at(4, 3)).ok && E.view(S).cells[at(4, 3)].k === '#' && S.digs === 19, 'a pillar cannot be dug, and costs nothing to try');
	const P = on(['.........', '.........', '....#....', '...*c....', '.........', '.........', '.........'], { level: 3 });
	P.open = [...P.open].map((c, i) => ([at(3, 2), at(2, 2)].includes(i) ? '1' : c)).join('');
	const v = E.view(P);
	A(J(v.cells[at(3, 2)]) === J({ k: '.', sum: 2 }) && J(v.cells[at(2, 2)]) === J({ k: '.', gas: 1, ore: 0 }), 'an open tile beside a pillar shows one number, gas and ore together; the next one along shows both', [v.cells[at(3, 2)], v.cells[at(2, 2)]]);
	const B = on(['.........', '.........', '....#....', '...*c....', '.........', '.........', '.........'], { level: 3 });
	E.act(B, { t: 'blast', at: at(4, 2) }); A(B.wall[at(4, 2)] === '#' && B.last.gained === 20, 'dynamite leaves a pillar standing');
}
// ---------- hard rock ----------
{
	const hard = [...Array(63)].map((_, i) => ([at(2, 2), at(1, 1), at(4, 2)].includes(i) ? '1' : '0')).join('');
	const S = on(PLAIN, { level: 5, hard, streak: 2 });
	A(E.view(S).hard[at(2, 2)] === 'h' && E.view(S).cells[at(2, 2)] === null, 'hard rock can be seen, not what is in it');
	const r = dig(S, at(2, 2));
	A(r.ok && r.opened.length === 0 && r.gained === 0 && S.last.cracked && S.last.found === '' && S.streak === 2 && S.digs === 19 && E.view(S).hard[at(2, 2)] === 'r', 'the first dig cracks it: a dig spent, the row of ore kept, and it is known to be safe (not what it holds)');
	A(!J(E.view(S)).includes('"found":"c"'), '(the view does not say there is ore)');
	A(dig(S, at(2, 2)).gained === 20 * 3 && S.open[at(2, 2)] === '1' && E.view(S).hard[at(2, 2)] === '.', 'the second opens it');
	dig(S, at(1, 1)); A(E.view(S).hard[at(1, 1)] === 'g' && S.lamps === 3 && S.streak === 3, 'gas inside: the crack shows it, and no lamp is lost');
	dig(S, at(1, 1)); A(S.lamps === 2, '(dug all the same, it goes off)');
	E.act(S, { t: 'blast', at: at(4, 2) }); A(S.open[at(4, 2)] === '1', 'dynamite opens hard rock at once');
}
// ---------- the dark ----------
{
	const S = on(PLAIN, { level: 7 });
	dig(S, at(4, 0));
	const v = E.view(S), a = v.cells[at(4, 0)], b = v.cells[at(2, 1)];
	A(a.gas === 0 && a.sum === undefined && b.gas === 1 && b.ore === 2, 'a free pocket is lit, and so are the tiles beside it: both numbers', [a, b]);
	dig(S, at(7, 5)); const d = E.view(S).cells[at(7, 5)];
	A(d.sum === 3 && d.gas === undefined && d.ore === undefined, 'elsewhere an open tile shows one number', d);
	const T = runAt(E, 'dark', 7), w = E.view(T);
	A([E.ENTRANCE, ...E.NEAR[E.ENTRANCE]].every((i) => w.cells[i].sum === undefined), 'the tiles by the way in are always lit');
}
// ---------- dynamite, the charms, the shop ----------
{
	const S = on(PLAIN, { streak: 2 }), r = E.act(S, { t: 'blast', at: at(2, 2) });
	A(r.gained === 20 + 40 + 80 && S.lamps === 3 && S.digs === 20 && S.belt.join() === 'dynamite' && S.streak === 2, 'dynamite: the ore at x1, no lamp, no dig, the row of ore left as it is', r.gained);
	const g = (charms, x, y, o = {}) => dig(on(PLAIN, { charms, ...o }), at(x, y)).gained;
	A(g(['lucky'], 2, 2) === 40 && g(['lastdig'], 2, 2, { digs: 1 }) === 60 && g(['prospector'], 2, 2, { streak: 1 }) === 40 && g(['prospector'], 2, 2, { streak: 2 }) === 80 && g([], 2, 2, { streak: 2 }) === 60, 'Lucky Strike x2, Last Light x3, and the Prospector from the third ore on');
	const C = on(PLAIN, { charms: ['canary', 'steady'], streak: 2 }); dig(C, at(4, 2)); const kept = C.streak; dig(C, at(1, 1));
	A(kept === 2 && C.lamps === 3 && C.last.saved && C.streak === 0, 'Steady Hands and Canary: as before');
	C.reached = true; C.haul = 4; C.gasHits = 0; dig(C, at(6, 2)); A(C.lamps === 3 && C.haul === 0, 'the canary saves the lamp, not the haul');
	const P = on(PLAIN, { belt: [], reached: true, score: 999, coins: 23, pack: 1 });
	A(E.payFor(P).piggy === 0 && E.payFor(P).all === 4 + 10 && up(P).ok && P.coins === 37 && E.act(P, { t: 'next' }).ok && P.digs === E.DIGS[1] + 1 && !P.belt.length, 'going up pays 4 and half the digs left; Bigger Pack +1 dig');
	const B = runAt(E, 'engine-shop', 1); while (B.phase === 'play') B.reached ? up(B) : dig(B, ores(B)[0]);
	B.coins = 40; B.lamps = 2; B.offers = [{ t: 'charm', id: 'pack', price: 6 }, { t: 'good', id: 'dynamite', price: 4 }, { t: 'good', id: 'oil', price: 3 }];
	A([0, 1, 2].every((i) => E.act(B, { t: 'buy', i }).ok) && B.charms.join() === 'pack' && B.belt.join() === 'dynamite,dynamite' && B.lamps === 3 && B.coins === 27, 'the shop sells what it shows');
	A(E.act(B, { t: 'reroll' }).ok && B.coins === 25 && E.act(B, { t: 'sell', i: 0 }).ok && B.coins === 28 && !B.charms.length && !up(B).ok, 'a reroll costs 2; a charm sells for half');
}
// ---------- the bosses: which, when, for how much ----------
const BOSS = Object.keys(E.BOSSES);
{
	const bad = [], at = {};
	for (let g = 0; g < 600; g++) {
		const l = LV.map((n) => E.bossFor('b' + g, n)), met = l.filter(Boolean);
		if (l.some((b, i) => !!b !== (i % 2 === 1)) || new Set(met).size !== 4 || l.some((b, i) => b && (E.BOSSES[b].from > i + 1 || (E.BOSSES[b].from === 8) !== (i === 7))) || l.join() !== LV.map((n) => E.bossFor('b' + g, n)).join()) bad.push([g, l]);
		l.forEach((b, i) => { if (b) (at[i + 1] ??= new Set()).add(b); });
	}
	A(!bad.length, 'every second level is a boss wall: four in a run, none twice, each no sooner than it may come, and the last level has one of its own', bad);
	A(BOSS.length === 11 && [2, 4, 6, 8].map((l) => at[l].size).join() === '4,7,8,3', 'every boss comes up on every level it can be on', Object.values(at).map((s) => s.size));
	A(J(Object.fromEntries(BOSS.map((b) => [b, [2, 4, 6, 8].filter((l) => at[l].has(b)).map((l) => E.targetOf(l, b))]))) === J({ seam: [160, 180, 1060], store: [160, 160, 960], fools: [160, 160, 1000], flood: [160, 180, 1060], cavein: [180, 1060], blackout: [160, 960], fault: [160, 960], creep: [1060], sleeper: [980], longdark: [1420], heart: [1080] }) && E.targetOf(6, 'seam', 7) === 1080 && E.targetOf(8, 'heart', 7) === 1120 && E.targetOf(4, 'store', 7) === 180 && E.targetOf(2, 'store', 6) === 200 && E.targetOf(8, 'sleeper', 6) === 1000 && E.targetOf(4, 'seam', 5) === 280 && E.targetOf(8, 'heart', 5) === 1180 && E.targetOf(6, 'seam', 5) === 1160, 'each boss wall has the target it was measured with (and before rules 6, 7 and 8, the one it had)', Object.fromEntries(BOSS.map((b) => [b, [2, 4, 6, 8].map((l) => E.targetOf(l, b))])));
	A(LV.every((l) => E.targetOf(l, '') === E.TARGETS[l - 1]) && E.create('engine-1', 3).rev === 3 && E.view(E.create('engine-1', 3)).boss === undefined, 'a level with no boss has the target it had, and a run of rules 3 never meets one');
	const O = E.create('no-boss', 3); O.level = 1; O.phase = 'shop'; E.act(O, { t: 'next' }); A(O.level === 2 && O.boss === '' && E.target(O) === E.targetOf(2, '', 3), '(its second level is a wall like any other)');
}
{
	// seen from the start of the layer, paid for, and the shop after it
	const S = E.create('ahead'), v = E.view(S);
	A(v.boss === '' && v.ahead === 2 && v.comes === E.bossFor('ahead', 2), 'the first level of a layer says which boss comes next');
	let dear = 0, plain = 0, again = 0, paid = 0;
	for (let g = 0; g < 80; g++) {
		const R = runAt(E, 'paid' + g, 2), pay = R.boss && (R.reached = true) && E.view(R).pay; if (pay.boss === E.BOSS_PAY && pay.all === pay.base + pay.digs + pay.haul + pay.piggy + E.BOSS_PAY) paid++;
		const c = R.coins; up(R); if (R.coins !== c + pay.all) paid = -99;
		const has = (X) => X.offers.some((o) => o.t === 'charm' && E.CHARMS[o.id].price >= 6);
		if (has(R)) dear++; if (E.view(R).comes !== E.bossFor(R.seed, 4) || E.view(R).ahead !== 4) paid = -99;
		R.coins = 99; E.act(R, { t: 'reroll' }); if (has(R)) again++;
		const Q = runAt(E, 'paid' + g, 1); Q.reached = true; up(Q); if (has(Q)) plain++;
	}
	A(paid === 80, 'a boss wall pays 5 coins more, and the shop after it says which boss is next', paid);
	A(dear === 80 && plain < 75 && again < 75, 'the shop after a boss always has a charm of 6 coins or more; another shop, or a reroll of it, may not', [dear, plain, again]);
	A([...Array(20)].every((_, g) => { const R = runAt(E, 'full' + g, 2); R.charms = Object.keys(E.CHARMS).slice(0, 5); R.reached = true; up(R); return R.offers[0].t === 'charm' && E.CHARMS[R.offers[0].id].price >= 6 && !R.charms.includes(R.offers[0].id); }), '(even with 5 charms held)');
}
// ---------- the bosses: what each does ----------
{
	const boss = (id, o = {}, rows = PLAIN) => on(rows, { boss: id, level: E.BOSSES[id].from, ...o }), openAt = (S, ...l) => { S.open = [...S.open].map((c, i) => (l.includes(i) ? '1' : c)).join(''); return S; };
	const lostIn = (S) => [...S.wall].map((c, i) => (c === '~' ? i : -1)).filter((i) => i >= 0);
	// the Narrow Seam
	{
		const S = openAt(boss('seam'), at(4, 0)), was = J(S);
		A(!dig(S, at(2, 2)).ok && J(S) === was && dig(S, at(3, 1)).ok, 'the Narrow Seam: only a tile that touches an open one can be dug, and a refused dig costs nothing');
		A(!dig(S, at(6, 2)).ok && E.act(S, { t: 'blast', at: at(7, 4) }).ok && dig(S, at(6, 2)).ok && !dig(S, at(2, 4)).ok, '(dynamite goes anywhere, and opens a new place to dig from)');
		const P = boss('seam', { level: 4 }, ['.........', '.........', '....#....', '...*c....', '.........', '.........', '.........']);
		A(!dig(P, at(3, 1)).ok, '(a pillar is no open tile)');
	}
	// the Company Store
	{
		const S = boss('store', { coins: 1 });
		dig(S, at(2, 2)); A(S.coins === 0 && S.digs === 19, 'the Company Store: a dig costs a coin');
		dig(S, at(3, 2)); A(S.coins === 0 && S.digs === 17, 'with none, it costs 2 digs');
		const L = boss('store', { coins: 0, digs: 1, belt: [], charms: ['lastdig'] }); A(dig(L, at(2, 2)).gained === 60 && L.digs === 0 && L.last.why === 'digs', '(with 1 dig left that one is dug, and is the last)');
		const B = boss('store', { coins: 3 }); E.act(B, { t: 'blast', at: at(7, 4) }); A(B.coins === 3, '(dynamite costs nothing)');
	}
	// Fool's Gold
	{
		const S = boss('fools', { streak: 2, charms: ['steady'] }, ['.........', '.*......c', '..fs..*..', '*..g.c...', '...*.m.s.', '.c...*..c', '*..s...*.']);
		const n = E.clues(S.wall, S.open, at(2, 1)), left = E.view(S).oresLeft;
		dig(S, at(1, 2)); const c = E.view(S).cells[at(1, 2)];
		A(c.ore === 1 && E.view(S).fools === 1 && left === ores(S).length, 'Fool’s Gold counts as ore in the numbers, but not in the ore left', [c, n, left]);
		S.streak = 2; dig(S, at(2, 2)); A(S.score === 0 && S.streak === 0 && S.lamps === 3 && E.view(S).fools === 0, 'dug, it is worth nothing and ends the run of ore, Steady Hands or not');
		A([...Array(30)].every((_, g) => { const m = E.makeWall('ff' + g, 2, 'fools'); return [...m.wall].filter((x) => x === 'f').length === E.FOOLS && [...m.wall].filter(isOre).length === E.oreCount(2); }), '4 of them in a wall, besides its ore');
	}
	// the Flood
	{
		const S = boss('flood'), row = [...Array(9)].map((_, x) => at(x, 6));
		[at(2, 2), at(3, 2), at(3, 3)].forEach((i) => dig(S, i)); E.act(S, { t: 'blast', at: at(7, 1) });
		A(!lostIn(S).length && E.view(S).turn === 1, 'the Flood: nothing for 3 digs, and dynamite is no dig');
		dig(S, at(5, 3)); A(lostIn(S).join() === row.join() && S.last.boss.t === 'flood' && S.last.boss.tiles.length === 9 && E.view(S).water === 1 && E.view(S).turn === 4, 'the 4th puts the lowest row under water');
		A(!dig(S, at(3, 6)).ok && E.view(S).cells[at(3, 6)].k === '~' && !J(E.view(S)).includes('"found":"s"') && E.view(S).oresLeft === ores(S).length, 'what was in it is lost: it cannot be dug, is not told, and counts for nothing');
		const N = boss('flood', { dug: 3 }, ['.........', '.........', '.........', '.........', '.........', '..c......', 'c...s....']);
		dig(N, at(2, 5)); A(N.phase === 'lost' && N.last.why === 'wall', 'the last of the ore under water: lost, not stuck');
	}
	// the Cave-In
	{
		const S = boss('cavein'); dig(S, at(2, 2)); A(!lostIn(S).length, 'the Cave-In: ore brings nothing down');
		dig(S, at(4, 2)); const l = lostIn(S); A(l.length === 1 && E.NEAR[at(4, 2)].includes(l[0]) && S.last.boss.tiles.join() === l.join(), 'an empty dig buries one closed tile beside it');
		dig(S, at(1, 1)); A(lostIn(S).length === 2 && S.lamps === 2, 'and so does gas');
	}
	// the Blackout
	{
		const S = boss('blackout', { level: 2 }), order = [at(1, 2), at(3, 1), at(5, 2), at(1, 4), at(4, 4), at(7, 5), at(6, 1)];
		order.slice(0, 6).forEach((i) => dig(S, i)); const all = order.slice(0, 6).every((i) => E.view(S).cells[i].gas != null);
		dig(S, order[6]); const c = E.view(S).cells;
		A(all && J(c[order[0]]) === '{"k":"."}' && order.slice(1).every((i) => c[i].gas != null), 'the Blackout: only the 6 newest numbers can be read', c[order[0]]);
		const F = boss('blackout', { level: 2 }, ['.........', '.........', '.........', '.........', '.........', '.......*.', '........c']); dig(F, 0);
		A(F.seen.length && F.seen.every((i) => { const n = E.clues(F.wall, F.open, i); return n.gas + n.ore; }), 'a tile with nothing beside it takes up none of the 6');
	}
	// the Fault Line
	{
		const S = boss('fault'), half = E.halfTarget(S);
		A(half * 2 === E.target(S) && E.view(S).half === half, 'the Fault Line: each half has a target of its own');
		S.halves = [half - 1, 0]; S.score = 9999; dig(S, at(2, 2)); A(S.halves[0] >= half && S.halves[1] === 0 && !S.reached && !up(S).ok, 'ore on the left counts there only, and one half is not enough');
		dig(S, at(5, 4)); dig(S, at(7, 4)); while (S.halves[1] < half) S.halves[1] += 50; dig(S, at(5, 3)); A(S.reached && S.phase === 'play', 'both, and the target is reached', S.halves);
		const M = boss('fault', {}, ['.........', '.........', '..c...c..', '....g....', '.........', '.........', '.........']); dig(M, at(4, 3)); A(M.halves[0] === M.halves[1] && M.halves[0] === M.score, 'the middle column counts for both');
		const D = boss('fault', { halves: [0, 9999] }, ['.........', '.........', '..c...c..', '......c..', '.........', '.........', '.........']); dig(D, at(2, 2)); A(D.phase === 'lost' && D.last.why === 'wall', 'no ore left on the half that is short: lost, not stuck');
		A([...Array(40)].every((_, g) => { const w = E.makeWall('fl' + g, 4, 'fault').wall, n = [0, 0]; [...w].forEach((c, i) => { if (isOre(c)) { if (i % 9 <= 4) n[0]++; if (i % 9 >= 4) n[1]++; } }); return n[0] >= 6 && n[1] >= 6; }), 'the ore is shared out between them');
	}
	// the Creeping Gas
	{
		const S = boss('creep', { level: 2 }), gas = (X) => [...X.wall].map((c, i) => (c === '*' ? i : -1)).filter((i) => i >= 0);
		[at(2, 2), at(3, 2), at(3, 3)].forEach((i) => dig(S, i)); const was = gas(S), ore = ores(S).length; dig(S, at(5, 3)); const is = gas(S), left = was.filter((i) => !is.includes(i)), came = is.filter((i) => !was.includes(i));
		A(is.length === was.length && left.length === 1 && came.length === 1 && E.NEAR[left[0]].includes(came[0]) && ores(S).length === ore - 1, 'the Creeping Gas: at the 4th dig one gas moves to a tile beside it', [left, came]);
		A(J(S.last.boss) === '{"t":"creep","tiles":[]}' && E.view(S).turn === 4, '(the view says that it did, not which)');
	}
	// the Sleeper
	{
		const S = boss('sleeper', { level: 2 }); openAt(S, at(0, 6), at(1, 5));
		E.act(S, { t: 'blast', at: at(3, 2) }); A(S.noise === 3 && E.view(S).noise === 3, 'the Sleeper: dynamite makes 3 noise');
		dig(S, at(7, 4)); A(S.noise === 4 && !lostIn(S).length, 'a dig 1');
		const full = [...Array(7)].map((_, y) => [...S.open.slice(y * 9, y * 9 + 9)].filter((c) => c === '0').length), most = full.lastIndexOf(Math.max(...full));
		dig(S, at(8, 1)); A(S.noise === 0 && lostIn(S).length && lostIn(S).every((i) => (i / 9 | 0) === most) && S.last.boss.t === 'sleeper', 'at 5 it wakes, swallows the row with the most closed tiles, and sleeps again', [full, most, lostIn(S)]);
	}
	// the Long Dark
	{
		const S = boss('longdark'); dig(S, at(2, 1)); dig(S, at(7, 0)); const c = E.view(S).cells;
		A(J(c[at(2, 1)]) === J({ k: '.', gas: 1, some: true }) && c[at(7, 0)].some === true && c[at(7, 0)].gas === 0, 'the Long Dark: how much gas, but of ore only that there is some', [c[at(2, 1)], c[at(7, 0)]]);
	}
	// the Heart
	{
		const rows = PLAIN.slice(); rows[6] = '*..s...*H';
		const S = boss('heart', { level: 2 }, rows); dig(S, at(4, 2));
		A(E.view(S).cells[at(4, 2)].far === 4 && !J(E.view(S)).includes('"k":"H"'), 'the Heart: an open tile says how many steps away it is');
		S.score = 9999; dig(S, at(2, 2)); A(!S.reached && !up(S).ok && S.phase === 'play', 'the target is not enough');
		const st = S.streak; dig(S, at(8, 6)); A(S.heart && S.reached && S.streak === st && up(S).ok, 'the Heart found: it is, and the run of ore goes on');
		A(E.view(boss('heart', { level: 2, heart: true, open: '1' + '0'.repeat(62) }, rows)).cells[0].far === undefined, 'once it is found the steps are gone');
		// (a free pocket opened the Heart by itself: the level was half won with nobody having found it)
		const F = boss('heart', { level: 2, score: 9999 }, ['.........', '.........', '.........', '.........', 'c........', '.........', '........H']); dig(F, at(8, 0));
		A(F.open[at(8, 6)] === '0' && F.open[at(7, 5)] === '1' && !F.heart && !F.reached && F.phase === 'play', 'a free pocket stops at the Heart: it has to be dug', [F.open[at(8, 6)], F.phase]);
		const B = boss('heart', { level: 2, score: 9999 }, rows); E.act(B, { t: 'blast', at: at(8, 5) }); A(B.heart && B.reached, 'dynamite finds it too');
		const N = boss('heart', { level: 2, digs: 1, belt: [], score: 9999 }, rows); dig(N, at(2, 2)); A(N.phase === 'lost' && N.last.why === 'digs', 'never found: the run is over, whatever the score');
		A([...Array(40)].every((_, g) => { const m = E.makeWall('hh' + g, 8, 'heart').wall, i = m.indexOf('H'); return i >= 0 && Math.max(Math.abs(i % 9 - 4), i / 9 | 0) >= 4 && m.indexOf('H', i + 1) < 0; }), 'there is one, never near the way in');
	}
	// each, met in a run and beaten
	for (const id of BOSS) {
		const at = bossRun(E, id), S = at && clearLevel(E, at.S), R = S && E.replay(S.seed, S.acts);
		A(S && (S.phase === 'shop' || S.phase === 'won') && J(E.view(R)) === J(E.view(S)), E.BOSSES[id].name + ' can be met, beaten and replayed', at && at.seed);
	}
}
// ---------- the tool belt ----------
{
	const use = (S, id, x, y) => E.act(S, x == null ? { t: 'tool', id } : { t: 'tool', id, at: at(x, y) });
	const held = (belt, o = {}, rows = PLAIN) => on(rows, { belt, ...o });
	const says = (S, id, x, y) => { const was = J(S), r = use(S, id, x, y); return !r.ok && J(S) === was; };
	A(Object.keys(E.TOOLS).join() === 'dynamite,flare,drill,sandbag,timber,sifter,coffee', 'the tools keep the order a record knows them by');
	{
		const S = held(['flare', 'flare']), r = use(S, 'flare', 1, 1), v = E.view(S);
		A(r.ok && S.belt.join() === 'flare' && S.digs === 20 && S.open[at(1, 1)] === '0' && v.peek[at(1, 1)] === '*' && v.peek.replace(/ /g, '') === '*' && v.cells[at(1, 1)] === null && S.last.tool === 'flare', 'a Flare shows what one tile holds, for no dig, and leaves it closed', v.peek);
		A(says(S, 'flare', 1, 1) && says(S, 'drill', 1, 1) && says(held(['flare'], { open: '1'.repeat(63) }), 'flare', 1, 1), 'a tool that is not on the belt, or would do nothing, is refused and kept');
		use(S, 'flare', 2, 2); dig(S, at(2, 2)); A(E.view(S).peek[at(2, 2)] === ' ', '(once the tile is open there is nothing more to tell)');
		const C = on(PLAIN, { boss: 'creep', level: 2, belt: ['flare'], dug: 3 }); C.peek = [...C.wall].map((c) => (c === '*' ? '1' : '0')).join('');
		const was = C.wall; dig(C, at(2, 2)); A(C.wall === was && !C.last.boss, 'the Creeping Gas does not move what a flare has shown');
	}
	{
		const S = held(['drill'], { streak: 1 }), r = use(S, 'drill', 3, 2);
		A(r.ok && S.digs === 20 && S.open[at(3, 2)] === '1' && S.open[at(3, 3)] === '1' && S.open[at(3, 4)] === '0' && r.gained === 40 * 2 + 80 * 3 && S.streak === 3 && S.lamps === 3 && E.view(S).peek[at(3, 4)] === '*' && S.last.stop === at(3, 4), 'a Drill digs down with the run of ore, and stops at gas: no lamp lost, the gas shown', [r.gained, S.last]);
		const T = held(['drill']); use(T, 'drill', 5, 1); A(T.last.through.map((i) => (i / 9) | 0).join() === '1,2,3,4' && T.streak === 2 && T.score === 20 + 160 * 2, 'it goes 4 tiles deep; an empty one breaks the run as a dig does', [T.last.through, T.score]);
		const H = held(['drill'], { hard: '1'.repeat(63), level: 5 }); use(H, 'drill', 3, 2); A(H.open[at(3, 3)] === '1', 'hard rock too');
		const P = held(['drill', 'drill'], { level: 3 }, ['.........', '.........', '..c......', '..#......', '..c......', '.........', '.........']); use(P, 'drill', 2, 2); A(P.last.through.join() === String(at(2, 2)) && says(P, 'drill', 2, 3), 'a pillar stops it, and it cannot start on one');
		const N = held(['drill', 'drill'], { boss: 'seam', level: 2 }); N.open = '1' + '0'.repeat(62); A(says(N, 'drill', 5, 4) && use(N, 'drill', 1, 0).ok, 'in the Narrow Seam it starts beside an open tile');
		const Z = held(['drill'], { boss: 'sleeper', level: 2 }); use(Z, 'drill', 3, 2); A(Z.noise === 3, 'for the Sleeper it makes 3 noise');
		const W = held(['drill'], { boss: 'flood', level: 2, dug: 3 }); use(W, 'drill', 3, 2); A(W.water === 0 && W.dug === 3, 'for the Flood it is no dig');
		const D = held(['drill'], { reached: true, score: 999 }); use(D, 'drill', 3, 2); A(D.haul === 3 && D.phase === 'play', 'past the target its ore goes to the haul');
		const F = held(['drill'], { boss: 'fault', level: 4 }); use(F, 'drill', 3, 2); A(F.halves[0] === F.score && F.halves[1] === 0 && F.score > 0, 'on the Fault Line it counts for its half');
		const E1 = held(['drill'], { boss: 'heart', level: 2 }, ['.........', '.........', '.........', '.........', '.....c...', '.........', '........H']); use(E1, 'drill', 8, 4); A(E1.heart, 'it can find the Heart');
	}
	{
		const S = held(['sandbag', 'sandbag'], { streak: 2, haul: 3, reached: true }); use(S, 'sandbag', 2, 2);
		A(S.digs === 20 && [...E.view(S).bags].filter((b) => b === '1').length === 9 && says(S, 'sandbag', 2, 2), 'Sandbags cover a tile and all that touch it');
		dig(S, at(1, 1)); A(S.lamps === 3 && S.streak === 2 && S.haul === 3 && S.last.held && S.open[at(1, 1)] === '1' && S.digs === 19, 'gas under them: no lamp, and the run of ore and the haul are kept');
		dig(S, at(6, 2)); A(S.lamps === 2 && S.streak === 0, '(not elsewhere)');
	}
	{
		const S = held(['timber', 'timber'], { streak: 2 }); use(S, 'timber'); dig(S, at(4, 2)); A(S.streak === 2 && S.timber === 0 && S.last.timber, 'Timber: the next empty dig leaves the run of ore');
		dig(S, at(2, 1)); A(S.streak === 0, '(the one after does not)');
		use(S, 'timber'); dig(S, at(0, 4)); A(S.timber === 1 && says(held(['timber'], { charms: ['steady'] }), 'timber'), 'it waits while there is no run to keep, and is no use with Steady Hands', S.timber);
	}
	{
		const S = held(['sifter', 'sifter']); use(S, 'sifter', 3, 2); const v = E.view(S);
		A(v.rows.join() === ',,2,,,,' && v.cols.join() === ',,,3,,,,,' && !J(v).includes('"found":"s"'), 'a Sifter counts the ore hidden in a row and a column', [v.rows, v.cols]);
		dig(S, at(3, 3)); A(E.view(S).cols[3] === 2 && says(S, 'sifter', 3, 2), 'and goes on counting');
		const F = held(['sifter'], { boss: 'fools', level: 2 }, ['.........', '.........', '..f.c....', '.........', '.........', '.........', '.........']); use(F, 'sifter', 0, 2); A(E.view(F).rows[2] === 2, '(Fool’s Gold counts as ore)');
	}
	{
		const S = held(['coffee', 'flare'], { digs: 1 }); dig(S, at(4, 2)); A(S.phase === 'play' && S.digs === 0 && !dig(S, at(2, 2)).ok, 'out of digs with a coffee on the belt: not lost, but no dig is left');
		use(S, 'coffee'); A(S.digs === E.COFFEE && dig(S, at(2, 2)).ok, 'Coffee: 3 more');
		S.digs = 1; dig(S, at(0, 5)); A(S.phase === 'lost' && S.last.why === 'digs', 'with only a flare left it is lost');
		const D = held(['dynamite'], { digs: 1 }); dig(D, at(4, 2)); const still = D.phase; E.act(D, { t: 'blast', at: at(0, 0) }); A(still === 'play' && D.phase === 'lost' && D.last.why === 'digs', 'the last dynamite too can be thrown first', [still, D.phase, D.last.why]);
		const D2 = held(['dynamite'], { digs: 1 }); dig(D2, at(4, 2)); E.act(D2, { t: 'blast', at: at(2, 2) }); A(D2.phase === 'shop' && D2.score === 140, '(and it can still win the level)');
		const K = held(['drill'], { digs: 1 }, ['.........', '.........', '.........', '.........', '.........', '........*', 'c........']); K.open = [...K.wall].map((c) => (c === '.' ? '1' : '0')).join(''); K.peek = [...K.wall].map((c) => (c === '*' ? '1' : '0')).join(''); K.wall = 'c' + K.wall.slice(1); K.open = '0' + K.open.slice(1); dig(K, 0); A(K.phase === 'play', 'a drill with a tile to start on keeps the run alive');
		dig(K, at(0, 6)); K.phase = 'play'; use(K, 'drill', 0, 6); A(K.phase !== 'play', '(and it ends once the drill is spent)');
		// a run with a tool that has nowhere to go must end, not stick
		const G = held(['drill'], { digs: 1, boss: 'seam', level: 2 }, ['c.#......', '..#......', '###......', '.........', '.........', '.........', '........c']); G.open = '01' + '1'.repeat(1) + G.open.slice(3, 9) + '111' + G.open.slice(12, 18) + '111' + G.open.slice(21); dig(G, 0); A(G.phase === 'lost', 'a drill with no tile it may start on does not: lost, not stuck', G.phase);
	}
	{
		const S = held(['flare', 'drill', 'coffee', 'timber'], { phase: 'shop', coins: 50 });
		S.offers = [{ t: 'good', id: 'dynamite', price: 4 }, { t: 'good', id: 'assay_c', price: 4 }, { t: 'good', id: 'assay_m', price: 4 }, null];
		A(!E.act(S, { t: 'buy', i: 0 }).ok && S.coins === 50 && E.act(S, { t: 'drop', i: 1 }).ok && S.belt.join() === 'flare,coffee,timber' && S.coins === 52 && E.act(S, { t: 'buy', i: 0 }).ok && S.belt[3] === 'dynamite', 'a full belt buys no tool; one sells for half');
		A(E.act(S, { t: 'buy', i: 1 }).ok && E.act(S, { t: 'buy', i: 2 }).ok && S.assay.c === 10 && S.assay.m === 40, 'Assay Papers are bought');
		const g = (x, y, o) => dig(on(PLAIN, { assay: { c: 10, s: 0, g: 25, m: 40 }, ...o }), at(x, y)).gained;
		A(g(2, 2) === 30 && g(5, 4) === 200 && g(3, 2) === 40 && g(2, 2, { charms: ['copper', 'geologist'] }) === 40 && g(3, 3, { streak: 1 }) === 210, 'they add to the ore itself');
		A(!E.act(S, { t: 'drop', i: 4 }).ok && !E.act(S, { t: 'tool', id: 'flare', at: 3 }).ok, 'no tool is used in the shop');
	}
	{
		const seen = {}; let bad = 0, n = 0;
		for (let g = 0; g < 700; g++) { const S = on(PLAIN, { seed: 'sh' + g, rs: E.hash('sh' + g), reached: true, level: 1, charms: Object.keys(E.CHARMS).slice(0, g % 6) }); up(S); const ids = S.offers.map((o) => o.id); if (ids.length !== 4 || new Set(ids).size !== 4 || ids.some((i) => S.charms.includes(i))) bad++; ids.forEach((i) => { n++; seen[i] = (seen[i] || 0) + 1; }); }
		const share = (f) => Object.keys(seen).filter(f).reduce((t, k) => t + seen[k], 0) / n;
		A(!bad && Object.keys({ ...E.CHARMS, ...E.GOODS }).every((k) => seen[k]), 'the shop shows 4 different things, and in time everything', [bad, seen]);
		A(Math.abs(share((k) => E.CHARMS[k]) - 0.42) < 0.05 && share((k) => E.TOOLS[k]) > 0.27 && share((k) => E.PAPERS[k]) > 0.08, '(about 4 in 10 are charms, 3 in 10 tools)', [share((k) => E.CHARMS[k]), share((k) => E.TOOLS[k]), share((k) => E.PAPERS[k])]);
	}
	A(E.charmsOf(4).blaster.text === '+1 dynamite at the start of every level' && E.charmsOf(5).blaster.text !== E.charmsOf(4).blaster.text && Object.keys(E.goodsOf(4)).join() === 'dynamite,oil,bigpack' && E.view(E.create('old', 4)).belt === undefined && E.create('old', 4).dynamite === 1, 'a run of rules 4 has its dynamite, its three goods and its words as they were');
	A(!E.act(E.create('old', 4), { t: 'tool', id: 'flare', at: 40 }).ok && E.replay('old', 'vEtBo') === null && E.replay('old', 'vFtA') === null && E.replay('old', 'vFtBA') === null, 'and no belt: such a record does not replay');
}
// ---------- the charms of rules 6, each played ----------
{
	const ch = (charms, o = {}, kit = {}, rows = PLAIN) => { const S = on(rows, { charms, level: 6, ...o }); Object.assign(S.kit, kit); return S; };
	const digs = (S, ...xy) => xy.map(([x, y]) => dig(S, at(x, y)).gained), dry = (S) => !S.reached && S.phase === 'play';
	const ROW = ['cccc.....', '.........', '.........', '.........', '.........', '.........', 'c........'];
	const next = (S) => { S.reached = true; up(S); return E.act(S, { t: 'next' }).ok; };
	A(Object.keys(E.CHARMS).length === 40 && Object.keys(E.charmsOf(6)).length === 24 && Object.values(E.CHARMS).every((c) => c.price >= 4 && c.price <= 9 && c.text), '40 charms of 4 to 9 coins (24 before)');
	{	// the six that were a bonus
		const G = ch(['geologist']); A(digs(G, [2, 2])[0] === 30 && digs(ch(['geologist']), [5, 4])[0] === 170 && digs(ch(['geologist']), [8, 1])[0] === 20, 'Geologist: 10 Chips for each gas touching the ore, none where there is none');
		const F = ch(['geologist']); digs(F, [1, 1]); A(digs(F, [2, 2])[0] === 30, '(gas already found counts too)');
		A(J(digs(ch(['copper'], {}, {}, ROW), [0, 0], [1, 0], [2, 0], [0, 6])) === J([20, 80, 180, 80]) && J(digs(ch([], {}, {}, ROW), [0, 0], [1, 0], [2, 0])) === J([20, 40, 60]), 'Copper Top: copper scores the open copper it is connected to, near or far along it');
		const C = ch(['cutter']); const g1 = digs(C, [3, 3], [2, 2]), more = C.last.more, s1 = C.score; digs(C, [5, 4]);
		A(J(g1) === J([80, 40]) && more === 80 && s1 === 200 && C.last.gained === 480 && C.last.more === 80 && C.score === 760 && C.total === 760 && E.view(C).kit.aside === 240 && E.view(C).kit.top === 3, 'Gem Cutter: gold and gems are worth the best Mult of the wall, before it or after', [g1, more, s1, C.last, C.score]);
		const C2 = ch(['cutter'], { streak: 4 }); digs(C2, [2, 2], [1, 1]); A(C2.streak === 0 && digs(C2, [5, 4])[0] === 800, '(also when the run has broken)');
		const C3 = ch(['cutter'], { streak: 2, belt: ['dynamite'] }); digs(C3, [8, 1]); E.act(C3, { t: 'blast', at: at(3, 3) }); A(C3.last.gained === 20 + 40 + 80 * 3, '(and gold a blast opens)', C3.last.gained);
		const C4 = ch(['cutter'], { boss: 'fault' }); digs(C4, [3, 3], [8, 1]); A(C4.halves[0] === 160 && C4.halves[1] === 40 && C4.score === 200, '(on the Fault Line, for the half the gold lies in)', C4.halves);
		const B = ch(['blaster'], { streak: 2 }); E.act(B, { t: 'blast', at: at(2, 2) });
		A(B.last.gained === 20 * 3 + 40 * 4 + 80 * 5 && B.streak === 5 && B.last.got.length === 3 && B.last.got.reduce((n, g) => n + g[1], 0) === B.last.gained, 'Blaster: ore in a blast scores with the run, and adds to it', B.last);
		const buy = (belt) => { const S = ch([], { phase: 'shop', coins: 20, belt }); S.offers = [{ t: 'charm', id: 'blaster', price: 6 }, null, null, null]; E.act(S, { t: 'buy', i: 0 }); return S.charms.join() + ':' + S.belt.join(); };
		A(buy(['flare']) === 'blaster:flare,dynamite' && buy(['flare', 'flare', 'flare', 'flare']) === 'blaster:flare,flare,flare,flare', '(it comes with a dynamite, if the belt has room)', buy(['flare']));
		const M = ch(['pack'], { digs: 3, level: 1 }), M2 = ch(['pack'], { digs: 9, level: 1 }), M3 = ch([], { digs: 9, level: 1 }); [M, M2, M3].forEach(next);
		A(M.digs === E.DIGS[1] + 3 && M2.digs === E.DIGS[1] + E.MULE && M3.digs === E.DIGS[1], 'Mule: the digs left come along, 4 at most', [M.digs, M2.digs, M3.digs]);
		const P = ch(['piggy'], { level: 1, coins: 10 }); up(P); P.reached = true; up(P); const c0 = P.coins; E.act(P, { t: 'next' }); const c1 = P.coins; P.reached = true; up(P); const c2 = P.coins, price = E.sellPrice(P, 'piggy'), vp = E.sellPrice(E.view(P), 'piggy');
		A(c1 === c0 - 1 && P.kit.took === 1 && P.kit.bosses === 1 && price === 2 + 3 + 2 && vp === price && E.act(P, { t: 'sell', i: 0 }).ok && P.coins === c2 + price && !P.kit.took && !P.kit.bosses, 'Piggy Bank: takes a coin a wall; sold, gives back triple, and 2 for each boss', [c0, c1, price, vp]);
		const Q = ch(['piggy'], { level: 1, coins: 0 }); Q.reached = true; up(Q); Q.coins = 0; E.act(Q, { t: 'next' }); A(Q.coins === 0 && Q.kit.took === 0, '(it takes none you do not have)');
	}
	{	// reading the wall
		let good = 0; const where = new Set();
		for (let g = 0; g < 60; g++) { const S = runAt(E, 'map' + g, 1); S.charms = ['oldmap']; next(S); const v = E.view(S), r = v.rows.map((n, y) => [n, y]).filter((x) => x[0] != null), c = v.cols.map((n, x) => [n, x]).filter((x) => x[0] != null); const n = (f) => cov(S, (k, i) => (isOre(k) || k === 'f') && f(i)).length; if (r.length === 1 && c.length === 1 && r[0][0] === n((i) => ((i / 9) | 0) === r[0][1]) && c[0][0] === n((i) => i % 9 === c[0][1])) good++; where.add(r[0][1] + '/' + c[0][1]); }
		A(good === 60 && where.size > 25, 'Old Map: one row and one column are counted as a wall begins, others on another wall', [good, where.size]);
		const L = ch(['loupe'], { level: 1 }); digs(L, [4, 0], [4, 2], [7, 6], [0, 0]); const v = E.view(L), best = (x, y) => v.cells[at(x, y)].best;
		A(best(4, 2) === 'g' && best(4, 1) === 's' && best(7, 6) === 'c' && best(0, 0) === undefined && E.view(ch([], { level: 1, open: L.open })).cells[at(4, 2)].best === undefined, 'Loupe: a tile shows the best ore still hidden beside it', [best(4, 2), best(4, 1), best(7, 6), best(0, 0)]);
		digs(L, [3, 3]); A(E.view(L).cells[at(4, 2)].best === 's', '(the next best, once that is dug)');
		const D = ch(['rod']); digs(D, [4, 0]); const no = [E.act(D, { t: 'rod', at: at(5, 4) }).ok, E.act(ch([]), { t: 'rod', at: 4 }).ok], n0 = D.digs, ok = E.act(D, { t: 'rod', at: at(4, 0) }).ok;
		A(!no[0] && !no[1] && ok && D.last.far === 3 && J(E.view(D).kit.rod) === J({ at: at(4, 0), far: 3 }) && !D.last.shown && !E.view(D).peek.trim() && D.digs === n0 && !E.act(D, { t: 'rod', at: at(4, 0) }).ok, 'Dowsing Rod: once a wall, from an open tile, the steps to the nearest gold or gem', D.last);
		D.kit.rod = null; D.open = [...D.open].map((c, i) => (i === at(4, 2) ? '1' : c)).join(''); E.act(D, { t: 'rod', at: at(4, 2) }); const pr = E.view(D).peek; A(D.last.far === 1 && D.last.shown.join() === [at(3, 3), at(5, 4)].join() && pr[at(3, 3)] === 'g' && pr[at(5, 4)] === 'm' && pr.trim().replace(/ /g, '') === 'gm', '(and it shows the ones within 2 steps, no copper and no gas)', [D.last, pr]);
		digs(D, [3, 3], [5, 4]); D.kit.rod = null; E.act(D, { t: 'rod', at: at(4, 0) }); A(D.last.far === 0, '(0: none is left)');
		A(next(D) && D.kit.rod === null, '(and again on the next wall)');
		const O = ch(['echo']); digs(O, [4, 0]); const pk = E.view(O).peek.replace(/ /g, ''); A(isOre(pk) && pk.length === 1 && O.last.shown.length === 1 && O.wall[O.last.shown[0]] === pk, 'Echo: a free pocket shows one hidden ore', pk);
		const O2 = ch(['echo']); digs(O2, [0, 0], [2, 2]); A(!E.view(O2).peek.trim() && !O2.last.shown, '(a dig that opens no pocket shows none)');
		let one = 0; for (let g = 0; g < 40; g++) { const S = runAt(E, 'ec' + g, 1); S.charms = g < 30 ? ['echo'] : ['echo', 'apprentice']; next(S); const p = [...E.view(S).peek].map((c, i) => [c, i]).filter((x) => x[0] !== ' '); if (p.length === (g < 30 ? 1 : 2) && p.every(([c, i]) => isOre(c) && S.wall[i] === c && S.open[i] === '0') && (next(S), !E.view(S).peek.trim())) one++; }
		A(one === 40, 'Echo: and a boss wall begins with one shown (two with the Apprentice), a normal wall with none', one);
		const T = ch(['moth'], { streak: 2 }); digs(T, [5, 6]); const pt = E.view(T).peek; A(pt[at(5, 5)] === '*' && pt.replace(/ /g, '') === '*' && T.streak === 0 && T.last.shown.join() === '' + at(5, 5), 'Moth: an empty dig shows every gas touching it', [pt.replace(/ /g, '_'), T.last.shown]);
		const Y = ch(['surveyor'], {}, { survey: true }), gas = (S) => [...S.wall].filter((c) => c === '*').length, before = gas(Y), lit = E.view(Y).kit.survey, y1 = E.act(Y, { t: 'survey', at: at(1, 1) });
		A(lit && y1.ok && Y.open[at(1, 1)] === '1' && Y.wall[at(1, 1)] !== '*' && gas(Y) === before && Y.lamps === 3 && Y.digs === 20 && !E.view(Y).kit.survey && !E.act(Y, { t: 'survey', at: at(8, 8 - 2) }).ok, 'Surveyor: opens a tile for free, and gas there is somewhere else', y1);
		const Y2 = ch(['surveyor'], {}, { survey: true }); A(E.act(Y2, { t: 'survey', at: at(5, 4) }).gained === 160 && Y2.streak === 1 && Y2.score === 160, '(ore there is dug, and begins a run)');
		const Y3 = ch(['surveyor'], {}, { survey: true }); digs(Y3, [2, 2]); A(!E.act(Y3, { t: 'survey', at: at(5, 4) }).ok && !E.view(Y3).kit.survey, '(only before the first dig)');
		A(next(Y3) && E.view(Y3).kit.survey, '(and again on the next wall)');
		// gas the surveyor moves never changes a number already read, but for the tile's own neighbours
		let moved = 0, off = 0; for (let g = 0; g < 40; g++) { const S = runAt(E, 'sv' + g, 1), i = gases(S)[0]; S.charms = ['surveyor']; S.kit.survey = true; const was = E.view(S).cells; E.act(S, { t: 'survey', at: i }); moved++; E.view(S).cells.forEach((c, j) => { if (was[j] && !E.NEAR[i].includes(j) && !S.last.opened.includes(j) && !S.last.opened.some((o) => E.NEAR[o].includes(j)) && c.gas !== was[j].gas) off++; }); }
		A(moved === 40 && !off, '(the gas goes where no number told of it)', off);
	}
	{	// the run of ore
		const W = ch(['wind'], { streak: 5 }); digs(W, [0, 0]); const m = E.view(W).mult; A(W.streak === 0 && m === 3 && digs(W, [2, 2])[0] === 60 && W.streak === 3 && W.kit.wind === 0, 'Second Wind: a run of 5 breaks, 2 of it stay: the next ore is the third', [m, W.streak]);
		const W2 = ch(['wind'], { streak: 8 }); digs(W2, [1, 1]); A(digs(W2, [2, 2])[0] === 100, '(gas breaks it too: 4 of 8 stay)');
		const W3 = ch(['wind'], { streak: 2 }), W4 = ch(['wind'], { streak: 1 }); digs(W3, [0, 0]); digs(W4, [0, 0]); A(digs(W3, [2, 2])[0] === 40 && digs(W4, [2, 2])[0] === 20, '(1 of 2 stays; a run of 1 is too short)');
		const X = ch(['strongbox'], { streak: 5, level: 1 }, { run: 5 }), X2 = ch([], { streak: 5, level: 1 }); next(X); next(X2); const xm = E.view(X).mult; A(X.streak === 0 && X.kit.box === 2 && xm === 3 && X2.kit.box === 0 && E.view(X2).mult === 1, 'Strongbox: half the run waits in it on the next wall', [X.streak, X.kit.box, xm]);
		const X3 = ch(['strongbox'], {}, { box: 3 }); digs(X3, [0, 0]); A(E.view(X3).kit.box === 3 && J(digs(X3, [2, 2], [5, 3])) === J([80, 40]) && X3.streak === 2 && X3.kit.box === 0, '(an empty dig leaves it there; the first ore scores with it, the second does not)', [X3.score, X3.streak]);
		const V = ch(['vein']); A(J(digs(V, [2, 2], [3, 2], [8, 1])) === J([20, 120, 80]) && V.streak === 4, 'Follow the Vein: an ore touching the last one counts as 2', V.streak);
		const R = ch(['ladder']); A(J(digs(R, [2, 2], [3, 2], [7, 4], [3, 3], [5, 3], [1, 5])) === J([20, 40 * 4, 40 * 3, 80 * 6, 20 * 5, 20 * 6]), 'Ladder: +2 Mult a step up, gone with any other ore', R.score);
		const I = ch(['faith']); A(J(digs(I, [5, 4], [5, 3])) === J([640, 100]) && I.streak === 5, 'Blind Faith: an ore with no open tile beside it counts as 4');
		const I2 = ch(['faith'], {}, {}, ['.#c......', ...PLAIN.slice(1)]); A(digs(I2, [2, 0])[0] === 80, '(a pillar is no open tile)');
		const K = ch(['echopick']); A(J(digs(K, [2, 2], [5, 3], [8, 1], [8, 5], [1, 5])) === J([20, 40, 120, 80, 100]) && K.kit.run === 5, 'Echoing Pick: the third ore of a run scores twice');
		const K2 = ch(['echopick']); digs(K2, [2, 2], [0, 0], [5, 3], [8, 1]); A(digs(K2, [8, 5])[0] === 120, '(counted from where the run began)');
		const N = ch(['patience'], { streak: 2 }); digs(N, [0, 0], [0, 2]); const nm = E.view(N).mult; A(nm === 2 && digs(N, [2, 2])[0] === 40 && N.streak === 2 && N.kit.stored === 0, 'Patience: after empty digs, one or two, the next ore counts 2', [nm, N.streak]);
		const N2 = ch(['patience', 'steady'], { streak: 2 }); digs(N2, [0, 0]); A(digs(N2, [2, 2])[0] === 80, '(with Steady Hands the run is kept as well)');
	}
	{	// an old record knows none of it, and a drill plays by the same charms
		A(E.replay('old', 'vFwE') === null && E.replay('old', 'vFyA') === null && E.replay('old', 'vGwE') === null && E.replay('old', 'vGyA') === null, 'no charm, no such action');
		const Z = ch(['ladder', 'moth', 'vein'], { belt: ['drill'] }, {}, ['..c......', '..s......', '*.g......', '..m......', '.........', '.........', '.........']); E.act(Z, { t: 'tool', id: 'drill', at: at(2, 0) });
		A(J(Z.last.got.map((g) => g[1])) === J([20, 40 * 5, 80 * 9, 160 * 13]) && Z.streak === 7, 'a drill down copper, silver, gold and gem, with Ladder and Follow the Vein', Z.last.got);
		const v = E.view(ch(['cutter', 'echo'])), k = Object.keys(v.kit); A(!k.includes('rs') && typeof v.kit.aside === 'number', 'the view keeps Echo’s rolls to itself', k);
	}
}
// ---------- the sixteen charms of rules 7, each played ----------
{
	const ch = (charms, o = {}, kit = {}, rows = PLAIN) => { const S = on(rows, { charms, level: 6, ...o }); Object.assign(S.kit, kit); return S; };
	const digs = (S, ...xy) => xy.map(([x, y]) => dig(S, at(x, y)).gained);
	const next = (S) => { S.reached = true; up(S); return E.act(S, { t: 'next' }).ok; };
	const NONE = ['.........', '.........', '.........', '.........', '.........', '.........', '........c'];
	{
		const S = ch(['twin']); A(J(digs(S, [2, 2], [5, 3], [8, 1], [3, 2])) === J([20, 40 * 2, 40 * 3, 40 * 4]), 'Twin Lodes: an ore of the kind before it scores the Chips of both; the next one does not add them up', S.score);
		A(digs(ch(['twin', 'apprentice']), [2, 2], [5, 3])[1] === 60 * 2, '(and with the Apprentice, those of before twice)');
	}
	{
		const S = ch(['magpie']); A(J(digs(S, [3, 2], [7, 4], [3, 3], [2, 2], [5, 4])) === J([40, 80, (80 + 80) * 3, 20 * 4, (160 + 80) * 5]), 'Magpie: gold and gems also score the silver found', S.score);
	}
	{
		const S = ch(['collector'], { belt: ['dynamite'], coins: 2 }); digs(S, [2, 2], [3, 2], [3, 3]); const c = S.coins, left = E.view(S).kit.left; digs(S, [5, 4]);
		A(c === 2 && left === 'm' && S.coins === 7 && S.last.set === 5 && S.belt.join() === 'dynamite,flare' && E.view(S).kit.left === '', 'Collector: the last kind of ore found pays 5 coins and a Flare', [c, left, S.coins, S.belt]);
		digs(S, [5, 3]); A(S.coins === 7 && !S.last.set, '(once a wall)');
		const F = ch(['collector'], { belt: ['flare', 'flare', 'flare', 'flare'], coins: 0 }); digs(F, [2, 2], [3, 2], [3, 3], [5, 4]); A(F.coins === 5 && F.belt.length === 4, '(with a full belt the coins alone)');
	}
	{
		const S = ch(['fossil'], {}, { fossil: at(0, 4) }); const told = J(E.view(S).kit).includes('fossil'); digs(S, [4, 2]); const none = S.kit.bones, purse = S.coins; digs(S, [0, 5]);
		A(!told && !none && S.kit.bones === 1 && S.coins === purse + 2 && S.last.paid === 2 && S.last.bone === at(0, 4) && E.view(S).kit.bone === at(0, 4) && S.open[at(0, 4)] === '0', 'Fossil Hunter: a tile opened beside the fossil finds it; before, the view does not say that there is one to see');
		let good = 0; for (let g = 0; g < 40; g++) { const W = runAt(E, 'fo' + g, 1); W.charms = ['fossil']; next(W); if (W.kit.fossil >= 0 && W.wall[W.kit.fossil] === '.' && W.open[W.kit.fossil] === '0') good++; }
		A(good === 40, '(each wall has one, under rock with nothing in it)', good);
		const B = ch(['fossil'], { level: 1, coins: 0 }, { bones: 2 }); B.reached = true; up(B); const o = { ...B.offers[0] };
		A(o.gift && o.price === 0 && E.CHARMS[o.id].rarity === 'rare' && B.offers.length === 4 && B.kit.bones === 0, 'two fossils: the next shop has a Rare charm for nothing', B.offers);
		B.coins = 9; E.act(B, { t: 'reroll' }); A(J(B.offers[0]) === J(o) && E.act(B, { t: 'buy', i: 0 }).ok && B.coins === 7 && B.charms[1] === o.id, '(it stays there when the rest is rolled again)');
		const N = ch(['fossil'], { level: 1 }, { bones: 1 }); N.reached = true; up(N); A(!N.offers.some((x) => x.gift) && N.kit.bones === 1, '(one fossil waits for the second)');
	}
	{
		const S = ch(['bottle'], { belt: [] }); digs(S, [1, 1]); A(S.lamps === 2 && S.belt.join() === 'dynamite' && S.last.bottled, 'Bottled Gas: the first gas costs its lamp and becomes a Dynamite');
		digs(S, [6, 2]); A(S.lamps === 1 && S.belt.length === 1, '(the second does not)');
		const F = ch(['bottle'], { belt: ['flare', 'flare', 'flare', 'flare'] }); digs(F, [1, 1]); A(F.belt.join() === 'flare,flare,flare,flare' && !F.last.bottled, '(nor with a full belt)');
	}
	{
		const S = ch(['candle']); digs(S, [1, 1]); A(S.lamps === 3 && S.digs === 18 && S.last.burnt === 1 && S.last.hit, 'Candle: gas takes one more dig, not a lamp', [S.lamps, S.digs]);
		const D = ch(['candle'], { digs: 1 }); digs(D, [1, 1]); A(D.lamps === 2 && D.digs === 0, '(with no dig left to give, the lamp)');
	}
	{
		const S = ch(['lastlamp'], { lamps: 1 }), m = E.view(S).mult; A(m === 3 && J(digs(S, [2, 2], [5, 3])) === J([60, 120]) && S.streak === 6 && digs(ch(['lastlamp'], { lamps: 2 }), [2, 2])[0] === 20, 'Last Lamp: on the last one every ore counts 3 in the run', [m, S.streak]);
	}
	{
		const rows = ['.........', '.........', '.........', '.........', '.****....', '.....c...', '.........'], S = ch(['firedamp'], {}, {}, rows), P = ch([], {}, {}, rows);
		[S, P].forEach((X) => E.act(X, { t: 'blast', at: at(0, 4) }));
		A(S.last.gained === 20 && S.last.chain.length === 4 && S.lamps === 3 && S.open[at(5, 5)] === '1' && P.open[at(2, 4)] === '0' && !P.last.chain, 'Firedamp: gas in a blast sets off the gas beside it, down the line, and no lamp goes out', S.last);
	}
	{
		const S = ch(['pony'], { streak: 2 }); digs(S, [1, 1]);
		A(S.lamps === 3 && S.streak === 0 && S.digs === 19 && S.open[at(1, 1)] === '0' && E.view(S).peek[at(1, 1)] === '*' && S.last.stopped && !S.last.hit, 'Pit Pony: it stops before the gas: shown, still closed, no lamp, the run of ore over');
		digs(S, [6, 2]); A(S.lamps === 2, '(once a wall)'); A(next(S) && S.kit.pony === 0, '(and again on the next)');
		const K = ch(['pony']); K.peek = [...K.wall].map((c) => (c === '*' ? '1' : '0')).join(''); digs(K, [1, 1]); A(K.lamps === 2 && K.kit.pony === 0, '(it does not stop you from digging gas you were shown)');
	}
	{
		const S = ch(['night'], { digs: 1, belt: [], coins: 9 }), early = E.act(S, { t: 'night' }).ok; dig(S, at(4, 2)); const was = [S.phase, S.digs]; let n = 0;
		for (const i of [at(0, 5), at(2, 5), at(6, 5), at(7, 3)]) { if (!E.act(S, { t: 'night' }).ok) break; n++; dig(S, i); }
		A(!early && was.join() === 'play,0' && n === 3 && S.coins === 3 && S.phase === 'lost' && S.last.why === 'digs', 'Night Shift: out of digs, three more at 2 coins each, then the level is lost', [early, was, n, S.coins, S.phase]);
		const P = ch(['night'], { digs: 1, belt: [], coins: 1 }); dig(P, at(4, 2)); A(P.phase === 'lost', '(with 1 coin there is none to buy: lost, not stuck)');
		const O = ch([], { digs: 0, coins: 9 }); A(!E.act(O, { t: 'night' }).ok && E.replay('old', 'vIz') === null && E.replay('old', 'vHz') === null && E.replay('old', 'vGz') === null, '(and none without the charm)');
	}
	{
		const S = ch(['shaft'], {}, {}, ['.........', 'c........', 'c........', 'c....c...', 'c........', '.........', '........c']); digs(S, [0, 1]); const one = S.digs; digs(S, [0, 3]); const two = S.digs, free = S.last.free; digs(S, [0, 2], [0, 4]); const four = S.digs; digs(S, [5, 3], [8, 6]);
		A(one === 19 && two === 19 && free && four === 19 && S.digs === 17, 'Straight Shaft: the second ore of a column gives back its dig, touching or not, and so does each after it; a second in a row does not', [one, two, four, S.digs]);
	}
	{
		const S = ch(['mirror'], { dug: 4 }); digs(S, [3, 3]);
		A(S.open[at(5, 3)] === '1' && J(S.last.mirror) === J([at(5, 3), 40]) && S.score === 120 && S.streak === 2 && S.digs === 19, 'Mirror: the fifth dig digs the opposite tile too, and its ore scores', [S.last.mirror, S.score]);
		const G = ch(['mirror'], { dug: 4 }); digs(G, [2, 2]); A(G.open[at(6, 2)] === '1' && G.lamps === 3 && G.streak === 1, '(gas over there does nothing)');
		const N = ch(['mirror'], { dug: 3 }); digs(N, [3, 3]); A(N.open[at(5, 3)] === '0', '(not the fourth)');
	}
	{
		const S = ch(['tinker'], { belt: ['flare', 'flare'] }); E.act(S, { t: 'tool', id: 'flare', at: at(1, 1) }); const kept = S.belt.length, k = S.last.kept; E.act(S, { t: 'tool', id: 'flare', at: at(6, 2) });
		A(kept === 2 && k && S.belt.length === 1 && !S.last.kept, 'Tinker: the first tool of a wall is not used up, the second is'); A(next(S) && S.kit.tinker === 0, '(and again on the next)');
		const D = ch(['tinker'], { belt: ['dynamite'] }); E.act(D, { t: 'blast', at: at(2, 2) }); A(D.belt.join() === 'dynamite', '(dynamite too)');
	}
	{
		const S = ch(['boot'], { level: 1 }), p0 = E.sellPrice(S, 'boot'); next(S); const p1 = E.sellPrice(E.view(S), 'boot'); S.reached = true; up(S); const p2 = E.sellPrice(S, 'boot'), c = S.coins; E.act(S, { t: 'sell', i: 0 });
		A(p0 === 2 && p1 === 5 && p2 === 8 && S.coins === c + 8 && S.kit.boot === 0, 'Old Boot: 3 coins more for every wall', [p0, p1, p2]);
	}
	{
		const S = ch(['foreman'], { reached: true, score: 999 }); digs(S, [3, 2]); const h = S.haul; digs(S, [1, 1]); A(h === 3 && S.haul === 0 && S.lamps === 1 && S.last.dark === 2, 'Foreman: silver pays 3 to the haul, and gas costs 2 lamps while digging on', [h, S.lamps]);
		const T = ch(['foreman']); digs(T, [1, 1]); A(T.lamps === 2, '(1 before the target)');
	}
	{
		A(digs(ch(['lucky', 'apprentice']), [2, 2])[0] === 80 && digs(ch(['apprentice', 'lucky']), [2, 2])[0] === 40 && digs(ch(['lucky', 'moth', 'apprentice']), [2, 2])[0] === 40, 'Apprentice: does again what the charm right above it does');
		const S = ch(['lucky', 'moth', 'apprentice'], { phase: 'shop' }), l = [0, 1, 2].map(() => { E.act(S, { t: 'shift' }); return S.charms.join(); });
		A(J(l) === J(['lucky,apprentice,moth', 'apprentice,lucky,moth', 'lucky,moth,apprentice']) && !E.act(ch(['apprentice'], { phase: 'shop' }), { t: 'shift' }).ok && !E.act(ch(['apprentice', 'lucky']), { t: 'shift' }).ok, 'in the shop it moves up one, and from the top to the end', l);
		// each charm it can copy does something twice, and none breaks with it below
		const bad = Object.keys(E.CHARMS).filter((id) => id !== 'apprentice' && E.num(ch([id, 'apprentice']), id) !== (E.COPIES.includes(id) ? 2 : 1));
		A(!bad.length && E.COPIES.every((id) => E.CHARMS[id]), '(the ones with nothing to do twice, once)', bad);
	}
	// how often each rarity comes, in the first shop, which no boss was before
	{
		const n = { common: 0, uncommon: 0, rare: 0 }; let all = 0, plain = 0;
		for (let g = 0; g < 3000; g++) { const S = on(PLAIN, { seed: 'ra' + g, rs: E.hash('ra' + g), reached: true, level: 1 }); up(S); S.offers.forEach((o) => { if (o.t === 'charm') { all++; n[E.CHARMS[o.id].rarity]++; } }); }
		for (let g = 0; g < 300; g++) { const S = on(PLAIN, { seed: 'rb' + g, rs: E.hash('rb' + g), reached: true, level: 2, boss: 'store' }); up(S); if (S.offers[0].t !== 'charm' || E.CHARMS[S.offers[0].id].rarity === 'common') plain++; }
		A(Object.keys(n).every((k) => Math.abs(n[k] / all - E.RARITIES[k].odds / 100) < 0.03) && !plain, 'of the charms in a shop half are Common, 38 in 100 Uncommon and 12 Rare; after a boss the first is never Common', [n, all, plain]);
		A(Object.values(E.CHARMS).every((c) => c.rarity === (c.price < 6 ? 'common' : c.price < 8 ? 'uncommon' : 'rare')), '(the price says which)');
	}
	// any five charms on any boss wall, played at random: every wall ends, and a run set down and taken up goes on the same
	{
		let rnd = 5; const r = () => { rnd = (Math.imul(rnd, 1103515245) + 12345) >>> 0; return rnd / 4294967296; }, pick = (l) => l[Math.floor(r() * l.length)];
		const bad = [], ids = Object.keys(E.CHARMS), held = new Set();
		for (const id of BOSS) {
			const from = J(bossRun(E, id).S);
			for (let g = 0; g < 60; g++) {
				const S = JSON.parse(from), mine = ids.slice(); S.charms = Array.from({ length: 5 }, () => mine.splice(Math.floor(r() * mine.length), 1)[0]); S.charms.forEach((c) => held.add(c));
				S.coins = Math.floor(r() * 12); S.lamps = 1 + Math.floor(r() * 5); S.belt = Array.from({ length: Math.floor(r() * 5) }, () => pick(Object.keys(E.TOOLS))); if (S.charms.includes('surveyor')) S.kit.survey = true;
				let k = 0; const T = JSON.parse(J(S));
				for (; k < 300 && S.phase === 'play'; k++) {
					const shut = cov(S, () => true), t = pick(shut), tries = [{ t: 'dig', at: t }, { t: 'tool', id: pick(S.belt.length ? S.belt : ['flare']), at: t }, { t: 'rod', at: E.ENTRANCE }, { t: 'survey', at: t }, { t: 'up' }, { t: 'night' }];
					let a = pick(tries); if (r() < 0.7) a = tries[0];
					if (a.t === 'tool' && a.id === 'dynamite') a = { t: 'blast', at: t };
					let ok = E.act(S, a).ok;
					if (!ok) for (const b of [...shut.map((at) => ({ t: 'dig', at })), { t: 'night' }, ...shut.map((at) => ({ t: 'blast', at })), { t: 'tool', id: 'coffee' }, ...shut.map((at) => ({ t: 'tool', id: 'drill', at }))]) if (E.act(S, a = b).ok) { ok = true; break; }
					if (!ok) { bad.push(['stuck', id, S.charms.join(), S.digs, S.belt.join()]); break; }
					E.act(T, a);
					if (J(E.view(T)) !== J(E.view(S)) || S.lamps < 0 || S.digs < 0 || S.coins < 0 || S.belt.length > 4 || !Number.isInteger(S.score) || JSON.parse(J(S)).score !== S.score) { bad.push(['off', id, S.charms.join(), a]); break; }
				}
				if (k >= 300) bad.push(['endless', id, S.charms.join()]);
			}
		}
		A(!bad.length && held.size === 40, 'any five charms on any boss wall, 660 walls played at random: every one ends, and nothing goes below nothing', [bad.slice(0, 4), held.size]);
	}
}
// ---------- replays ----------
{
	let rnd = 11; const r = () => { rnd = (Math.imul(rnd, 1103515245) + 12345) >>> 0; return rnd / 4294967296; };
	let checked = 0; const met = new Set(), did = { up: 0, cracked: 0, haul: 0, lost: 0, blast: 0, shop: 0, tool: 0, drop: 0, out: 0, rod: 0, survey: 0, night: 0, shift: 0 }, deep = new Set(), held = new Set();
	for (let g = 0; g < 240; g++) {
		// (it peeks, so that it gets down to every layer, but not always; every third run digs rock until its digs are gone)
		const S = runAt(E, 'rp' + g, 1 + (g % 8));
		for (let k = 0; k < 400 && (S.phase === 'play' || S.phase === 'shop'); k++) {
			deep.add(S.level); if (S.phase === 'play' && S.boss) met.add(S.boss);
			if (S.phase === 'shop') { did.shop++; S.offers.map((o, i) => [o, i]).sort((a, b) => (b[0].t === 'charm' && !held.has(b[0].id)) - (a[0].t === 'charm' && !held.has(a[0].id))).forEach(([o, i]) => { if (S.coins >= o.price) E.act(S, { t: 'buy', i }); }); S.charms.forEach((c) => held.add(c)); if (r() < 0.4) E.act(S, { t: 'reroll' }); if (E.act(S, { t: 'shift' }).ok) did.shift++; if (S.charms.length && r() < 0.2) E.act(S, { t: 'sell', i: 0 }); if (S.belt.length && r() < 0.2 && E.act(S, { t: 'drop', i: 0 }).ok) did.drop++; E.act(S, { t: 'next' }); continue; }
			const c = cov(S, () => true), o = cov(S, isOre), any = c[Math.floor(r() * c.length)], poor = g % 3 === 0 && cov(S, (k) => k === '.')[0], tool = S.belt[Math.floor(r() * S.belt.length)];
			if (S.digs <= 0) did.out++;
			if (E.act(S, { t: 'night' }).ok) { did.night++; continue; }
			if (S.kit.survey && any != null && E.act(S, { t: 'survey', at: any }).ok) { did.survey++; continue; }
			if (S.charms.includes('rod') && E.act(S, { t: 'rod', at: E.ENTRANCE }).ok) { did.rod++; continue; }
			if (tool && ((!poor && r() < 0.25) || S.digs <= 0)) { if (E.act(S, { t: 'tool', id: tool, at: any }).ok) did[tool === 'dynamite' ? 'blast' : 'tool']++; continue; }
			if (S.reached && r() < 0.4) { up(S); did.up++; } else if (!dig(S, poor || (r() < 0.8 && o.length ? o[0] : any)).ok) dig(S, c.find((i) => E.NEAR[i].some((j) => S.open[j] === '1' && S.wall[j] !== '#')));   // (the Narrow Seam)
			if (S.last.cracked) did.cracked++; if (S.last.haul) did.haul++;
		}
		if (S.phase === 'lost') did.lost++;
		const R = E.replay(S.seed, S.acts), K = E.restore(JSON.parse(J(E.serialize(S))));
		if (R && J(E.view(R)) === J(E.view(S)) && K && J(E.view(K)) === J(E.view(S)) && /^vI[A-Za-z0-9_-]+$/.test(S.acts) && S.acts.length < 6000 && (S.phase === 'won' || S.phase === 'lost')) checked++;
	}
	A(checked === 240 && deep.size === 8 && met.size === 11 && held.size === 40 && Object.values(did).every((n) => n > 5), '240 runs through every layer and past every boss, with every charm bought in one or another, all end, and replay and are restored to the same end from seed + actions', [checked, deep.size, met.size, held.size, did]);
	const S = runAt(E, 'half', 4), n = E.countActions(S.seed, S.acts), H = E.replay(S.seed, S.acts, n >> 1), o = E.serialize(H);
	A(H.steps === n >> 1 && S.acts.startsWith(H.acts) && J(E.view(E.restore(o))) === J(E.view(H)), 'a replay can stop at any action, and a run kept there is restored');
	A(E.restore({ ...o, score: o.score + 5000 }) === null && E.restore({ ...o, acts: o.acts + 'zz' }) === null && E.replay('rp1', 'vDu') === null && E.replay('rp1', 'vDdE') === null && E.replay('rp1', 'u') === null, 'a record that breaks a rule does not replay (going up too soon; going up under rules 1)');
}
{
	const dir = path.join(ROOT, 'deepvein/js'), src = fs.readdirSync(dir).filter((f) => f === 'engine.js' || /^rules/.test(f)).map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join(' ;\n').replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
	A(!/Math\.random|Date\.|performance\.|document\.|window\./.test(src), 'the engine uses no clock, no Math.random and no page (a run replays the same everywhere)');
}
{
	// everything the shop sells and the rock hides has a picture of its own (tools/deepvein_art.py draws them)
	const need = [...Object.keys(E.CHARMS), ...Object.keys(E.GOODS), ...Object.keys(E.ORES).map((k) => ORE_PIC[k]), ...Object.keys(E.BOSSES).map((k) => 'boss_' + k), ...Object.values(THING)], none = need.filter((n) => !PICS[n] || !fs.existsSync(path.join(ROOT, 'deepvein/art/icons', n + '.png')));
	const at = Object.values(PICS).map(([x, y]) => (x < COLS && y < ROWS ? x + ',' + y : 'off'));
	A(need.length >= 18 && !none.length && !at.includes('off') && new Set(at).size === at.length, 'every charm, supply, ore and boss has a picture of its own', none);
}
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
