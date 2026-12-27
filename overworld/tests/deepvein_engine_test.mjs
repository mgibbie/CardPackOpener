// deepvein_engine_test.mjs — Deepvein's newest rules (deepvein/js/rules3.js, Plans/DEEPVEIN_PLAN.md stage 2), through the
// engine every page uses. The walls and their twelve shapes; pillars, hard rock and the single number; digging on past the
// target, the haul and going up; how a level and a run end; the charms and the shop; replays and kept runs; and that a
// view tells nothing a player should not know. The first rules: deepvein_rules1_test.mjs.
//   node overworld/tests/deepvein_engine_test.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as E from '../../deepvein/js/engine.js';
import { PICS, COLS, ROWS } from '../../deepvein/js/art.js';
import { ORE_PIC } from '../../deepvein/js/draw.js';
import { runAt } from './deepvein_lib.mjs';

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
	Object.assign(S, { level: 1, wall, hard: '0'.repeat(63), open: [...wall].map((c) => (c === '#' ? '1' : '0')).join(''), lit: '0'.repeat(63), digs: 20, dynamite: 2 }, o);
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
	A(LV.every((l) => l === 1 || worth(l) > worth(l - 1)) && E.TARGETS.every((t, i, a) => !i || t > a[i - 1]) && E.TARGETS.length === 8 && E.DIGS.length === 8, 'the ore is richer and the target higher on every level');
	A([...Array(40)].every((_, g) => LV.every((l) => { const S = runAt(E, 'open' + g, l); return S.level === l && S.score === 0 && S.digs === E.DIGS[l - 1]; })), 'every level can be reached and cleared by one who knows where the ore is');
}
// ---------- a level ----------
{
	const S = E.create('engine-1');
	A(S.rev === 3 && S.level === 1 && S.phase === 'play' && S.digs === E.DIGS[0] && S.lamps === E.LAMPS && S.dynamite === 1 && !S.reached && [E.ENTRANCE, ...E.NEAR[E.ENTRANCE]].every((j) => S.open[j] === '1') && E.create('bad seed!') === null, 'a new run: level 1, 3 lamps, 1 dynamite, the way in open');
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
	A(up(S).ok && S.phase === 'shop' && S.coins === coins + p.all && S.last.t === 'up' && S.last.pay === p.all && S.offers.length === E.OFFERS, 'going up pays it, and opens the shop');
	A(!up(S).ok && !dig(S, at(1, 5)).ok, '(once)');
	E.act(S, { t: 'next' }); A(S.level === 2 && S.haul === 0 && !S.reached && S.score === 0, 'the next level begins with no haul');
}
{
	const L = on(PLAIN, { reached: true, score: 999, lamps: 1, haul: 5 });
	dig(L, at(1, 1)); A(L.phase === 'lost' && L.last.why === 'lamps' && E.starsFor(L) === 0, 'the last lamp lost digging on ends the run, target or not');
	const D = on(PLAIN, { reached: true, score: 999, digs: 1, coins: 0 });
	dig(D, at(3, 3)); A(D.phase === 'shop' && D.coins === 4 + 2 && D.last.pay === 6, 'the last dig past the target: up by itself, the haul paid');
	const N = on(PLAIN, { digs: 1 }); dig(N, at(4, 2)); A(N.phase === 'lost' && N.last.why === 'digs', 'out of digs under the target: lost');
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
	A(r.gained === 20 + 40 + 80 && S.lamps === 3 && S.digs === 20 && S.dynamite === 1 && S.streak === 2, 'dynamite: the ore at x1, no lamp, no dig, the row of ore left as it is', r.gained);
	const g = (charms, x, y, o = {}) => dig(on(PLAIN, { charms, ...o }), at(x, y)).gained;
	A(g(['geologist'], 2, 2) === 35 && g(['copper'], 2, 2) === 40 && g(['lucky'], 2, 2) === 60 && g(['cutter'], 5, 4) === 320 && g(['lastdig'], 2, 2, { digs: 1 }) === 60 && g(['prospector'], 2, 2, { streak: 1 }) === 60 && g([], 2, 2, { streak: 1 }) === 40, 'Geologist, Copper Top, Lucky Strike, Gem Cutter, Last Light, Prospector: as before');
	const C = on(PLAIN, { charms: ['canary', 'steady'], streak: 2 }); dig(C, at(4, 2)); const kept = C.streak; dig(C, at(1, 1));
	A(kept === 2 && C.lamps === 3 && C.last.saved && C.streak === 0, 'Steady Hands and Canary: as before');
	C.reached = true; C.haul = 4; C.gasHits = 0; dig(C, at(6, 2)); A(C.lamps === 3 && C.haul === 0, 'the canary saves the lamp, not the haul');
	const P = on(PLAIN, { charms: ['piggy', 'pack', 'blaster'], reached: true, score: 999, coins: 23, pack: 1 });
	A(E.payFor(P).piggy === 4 && E.payFor(P).all === 4 + 10 + 4 && up(P).ok && P.coins === 41, 'Piggy Bank pays when you go up');
	const dy = P.dynamite; E.act(P, { t: 'next' }); A(P.digs === E.DIGS[1] + 3 + 1 && P.dynamite === dy + 1, 'Mule +3 digs, Bigger Pack +1, Blaster +1 dynamite');
	const B = runAt(E, 'engine-shop', 1); while (B.phase === 'play') B.reached ? up(B) : dig(B, ores(B)[0]);
	B.coins = 40; B.lamps = 2; B.offers = [{ t: 'charm', id: 'pack', price: 6 }, { t: 'good', id: 'dynamite', price: 4 }, { t: 'good', id: 'oil', price: 3 }];
	A([0, 1, 2].every((i) => E.act(B, { t: 'buy', i }).ok) && B.charms.join() === 'pack' && B.dynamite === 2 && B.lamps === 3 && B.coins === 27, 'the shop sells what it shows');
	A(E.act(B, { t: 'reroll' }).ok && B.coins === 25 && E.act(B, { t: 'sell', i: 0 }).ok && B.coins === 28 && !B.charms.length && !up(B).ok, 'a reroll costs 2; a charm sells for half');
}
// ---------- replays ----------
{
	let rnd = 11; const r = () => { rnd = (Math.imul(rnd, 1103515245) + 12345) >>> 0; return rnd / 4294967296; };
	let checked = 0; const did = { up: 0, cracked: 0, haul: 0, lost: 0, blast: 0, shop: 0 }, deep = new Set();
	for (let g = 0; g < 60; g++) {
		// (it peeks, so that it gets down to every layer, but not always)
		const S = runAt(E, 'rp' + g, 1 + (g % 8));
		for (let k = 0; k < 400 && (S.phase === 'play' || S.phase === 'shop'); k++) {
			deep.add(S.level);
			if (S.phase === 'shop') { did.shop++; S.offers.forEach((o, i) => { if (o && S.coins >= o.price) E.act(S, { t: 'buy', i }); }); if (r() < 0.4) E.act(S, { t: 'reroll' }); if (S.charms.length && r() < 0.2) E.act(S, { t: 'sell', i: 0 }); E.act(S, { t: 'next' }); continue; }
			const c = cov(S, () => true), o = cov(S, isOre), any = c[Math.floor(r() * c.length)];
			if (S.reached && r() < 0.4) { up(S); did.up++; } else if (S.dynamite && r() < 0.1) { if (E.act(S, { t: 'blast', at: any }).ok) did.blast++; } else dig(S, r() < 0.8 && o.length ? o[0] : any);
			if (S.last.cracked) did.cracked++; if (S.last.haul) did.haul++;
		}
		if (S.phase === 'lost') did.lost++;
		const R = E.replay(S.seed, S.acts), K = E.restore(JSON.parse(J(E.serialize(S))));
		if (R && J(E.view(R)) === J(E.view(S)) && K && J(E.view(K)) === J(E.view(S)) && /^vD[A-Za-z0-9_-]+$/.test(S.acts) && S.acts.length < 6000 && (S.phase === 'won' || S.phase === 'lost')) checked++;
	}
	A(checked === 60 && deep.size === 8 && Object.values(did).every((n) => n > 5), '60 runs through every layer all end, and replay and are restored to the same end from seed + actions', [checked, deep.size, did]);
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
	const need = [...Object.keys(E.CHARMS), ...Object.keys(E.GOODS), ...Object.keys(E.ORES).map((k) => ORE_PIC[k])], none = need.filter((n) => !PICS[n] || !fs.existsSync(path.join(ROOT, 'deepvein/art/icons', n + '.png')));
	const at = Object.values(PICS).map(([x, y]) => (x < COLS && y < ROWS ? x + ',' + y : 'off'));
	A(need.length >= 18 && !none.length && !at.includes('off') && new Set(at).size === at.length, 'every charm, supply and ore has a picture of its own', none);
}
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
