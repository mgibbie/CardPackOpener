// descent_fauna_test.mjs — the Fungal Hollows' creatures, the first four (rules 18; descent/js/fauna.js). Node.
//   * a sporeling hops at you; killed, it bursts into spores; spores do not put it to sleep
//   * a glowmoth hovers off you, then swoops in and bites
//   * a mould slug creeps slowly, does no harm, and leaves creeping mould, up to a limit
//   * a puff spitter faces you and spits a spore ball that bursts where it lands; its own spores do not stop it
//   * the rules-18 Hollows have them; rules 16-17's do not; levels are always finishable
//   node overworld/tests/descent_fauna_test.mjs
import { E, MV, TH, SUB, TS, J, run, world, checker } from './descent_lib.mjs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const imp = (p) => import(pathToFileURL(path.resolve(path.dirname(fileURLToPath(import.meta.url)), p)).href);
const FA = await imp('../../descent/js/fauna.js'), HO = await imp('../../descent/js/hollows.js'), HM = await imp('../../descent/js/harm.js'), G = await imp('../../descent/js/gen2.js'), G1 = await imp('../../descent/js/gen.js');
const A = checker();
const room = () => world(['#'.repeat(40), ...Array.from({ length: 8 }, () => '#' + '.'.repeat(38) + '#'), '#E' + '.'.repeat(37) + '#', '#'.repeat(40)]);
const stand = (s, x) => { Object.assign(s.p, MV.makePlayer(x, 9), { mode: 'ground', hp: 99 }); };
const add = (s, k, tx, more = {}) => TH.addThing(s, k, tx * TS + 8 * SUB, 10 * TS, 0, more);
A(E.RULES_REV >= 18 && E.FAUNA_REV === 18, 'rules 18');
{
	const s = room(); stand(s, 20); const sp = add(s, 'sporeling', 15);
	let hopped = false, x0 = sp.x; for (let i = 0; i < 40; i++) { run(s, ''); if (sp.vy < 0) hopped = true; }
	A(hopped && sp.x > x0, 'a sporeling hops at you', [x0, sp.x]);
	HM.hurtCreature(s, sp, 9, 0, 0); run(s, '');
	A(sp.dead && s.spores && s.spores.length === 1, 'killed, it bursts into spores');
	run(s, '', 2);
	const live = add(s, 'sporeling', 30); HO.burst(s, live.x + 5 * SUB, live.y + 5 * SUB, 0); run(s, '', 5);
	A(live.stun === 0, 'spores do not put a sporeling to sleep (it is a fungus)', live.stun);
}
{
	const s = room(); stand(s, 20); s.p.inv = 0; const m = TH.addThing(s, 'moth', 12 * TS, 5 * TS, 0, {});
	let near = Infinity, hp0 = s.p.hp, bit = false, hovered = false;
	for (let i = 0; i < 400 && !bit; i++) {
		run(s, '');
		const d = Math.abs(m.x - s.p.x) / SUB;
		if (m.st === 1 && d > 25 && d < 60) hovered = true;
		near = Math.min(near, d);
		if (s.p.hp < hp0) bit = true;
	}
	A(hovered, 'a glowmoth hovers a few tiles off you');
	A(bit, 'then swoops in and bites');
	const lone = room(); stand(lone, 38); const m2 = TH.addThing(lone, 'moth', 5 * TS, 3 * TS, 0, {}); const y0 = m2.y; run(lone, '', 120);
	A(Math.abs(m2.y - y0) < 2 * TS && m2.y < 6 * TS, 'and it flies: with no one near, it hangs in the air (it does not fall)', [y0 / TS, m2.y / TS]);
}
{
	const s = room(); stand(s, 35); s.p.inv = 0; const sl = add(s, 'slug', 5); sl.face = 1; const hp0 = s.p.hp;
	const x0 = sl.x; run(s, '', 360);
	const moved = (sl.x - x0) / SUB;
	A(moved > 0 && moved <= 360 * FA.FA.SLUG_SPEED / SUB + 1, `a mould slug creeps slowly (${moved.toFixed(0)} px in 6 s)`);
	A(s.mould && s.mould.at.length >= 3, `and leaves creeping mould behind it (${s.mould && s.mould.at.length} patches)`);
	const T2 = room(); stand(T2, 10); T2.p.inv = 0; const sl2 = add(T2, 'slug', 10); run(T2, '', 30);
	A(T2.p.hp === 99, 'touching it does no harm');
	const L = room(); stand(L, 38); const sl3 = add(L, 'slug', 2); sl3.face = 1; run(L, '', 4000);
	A(L.mould.trail <= FA.FA.SLUG_MOULD && L.mould.at.length <= FA.FA.SLUG_MOULD + 5, `its trail has a limit (${L.mould.trail})`);
	void hp0; void sl2;
}
{
	const s = room(); stand(s, 22); s.p.inv = 9999; const sp = add(s, 'spitter', 15); sp.face = -1;
	let ball = null; for (let i = 0; i < 10 && !ball; i++) { run(s, ''); ball = s.things.find((t) => t.k === 'sporeball' && !t.gone); }
	A(sp.face === 1 && ball && ball.vx > 0 && ball.vy < 0, 'a puff spitter turns to face you and spits a spore ball', ball && [ball.vx, ball.vy]);
	let burstAt = null; for (let i = 0; i < 200 && !burstAt; i++) { run(s, ''); if (ball.gone && s.spores) burstAt = s.spores[0]; }
	A(burstAt && Math.abs(burstAt.x - (s.p.x + 5 * SUB)) < 4 * TS, 'it bursts into spores where it lands, near you', burstAt && [(burstAt.x - s.p.x) / SUB]);
	const cool = sp.cool;
	A(cool > 0 && sp.stun === 0, 'and the spitter waits before the next (its own spores do not stop it)');
	// out of range: nothing
	const far = room(); stand(far, 38); const sp2 = add(far, 'spitter', 3); run(far, '', 60);
	A(!far.things.some((t) => t.k === 'sporeball'), 'out of its sight it does not spit');
	void sp2;
}
{
	const B = TH.KINDS;
	A(['sporeling', 'moth', 'slug', 'spitter'].every((k) => B[k] && B[k].creature) && B.sporeling.fungus && B.spitter.fungus && !B.moth.fungus, 'the four are creatures; the sporeling and the spitter are fungi');
	let fin = 0, n = 0; const seen = {};
	for (let seed = 1; seed <= 150; seed++) {
		const a = 1 + (seed % 3), lv = G.makeLevel2(seed, 12 + a, 'hollows3', { areaLevel: a, areaLevels: 3, rev: 13 });
		const hot = new Set(lv.liquids.filter((q) => q.k === 1).map((q) => q.x + ',' + q.y));
		n++; if (G1.reach(lv.front, lv.entrance.x, lv.entrance.y, hot).on(lv.exit.x, lv.exit.y)) fin++;
		for (const t of lv.things) seen[t.k] = (seen[t.k] || 0) + 1;
	}
	A(fin === n && ['sporeling', 'moth', 'slug', 'spitter'].every((k) => seen[k] > 10), `the rules-18 Hollows have them (${['sporeling', 'moth', 'slug', 'spitter'].map((k) => k + ' ' + seen[k]).join(', ')} in ${n} levels), always finishable`);
	const old = G.makeLevel2(7, 13, 'hollows2', { areaLevel: 1, areaLevels: 3, rev: 13 });
	A(!old.things.some((t) => ['sporeling', 'moth', 'slug', 'spitter'].includes(t.k)), 'rules 16-17 Hollows do not');
}
// ---------- the second four (rules 19)
{
	A(E.RULES_REV >= 19 && E.FAUNA2_REV === 19, 'rules 19');
	// the shambler: slow, tough; a hit on it puffs spores
	const s = room(); stand(s, 38); const sh = add(s, 'shambler', 5); sh.face = 1; const x0 = sh.x; run(s, '', 60);
	A(sh.x > x0 && (sh.x - x0) / SUB <= 60 * FA.FB.SHAMBLE / SUB + 1, 'a shroom shambler walks slowly');
	HM.hurtCreature(s, sh, 1, 0, 0); run(s, '');
	A(!sh.dead && sh.hp === 3 && s.spores && s.spores.length === 1, 'a hit on it puffs spores around it (and it takes 4 hits)');
	// the mycelid: drops when you pass under, tangles you
	const m = room(); stand(m, 30); m.p.inv = 0; m.grids[0].set(12, 3, 1); const my = TH.addThing(m, 'mycelid', 12 * TS + 8 * SUB, 4 * TS + 10 * SUB, 0, {});   // (just under a roof 5 tiles up: it watches 7 tiles down)
	run(m, '', 10);
	A(my.st === 0 && my.y === 4 * TS, 'a mycelid hangs from its roof while you are not under it', [my.st]);
	stand(m, 12); m.p.inv = 0; const hp0 = m.p.hp; let tangled = false;
	for (let i = 0; i < 120 && !tangled; i++) { run(m, ''); if (m.p.mode === 'stun' && m.fx.some((e) => e.k === 'tangle')) tangled = true; }
	A(my.st === 1 && tangled && m.p.hp === hp0 - 1, 'it drops when you pass under, and its touch tangles you (held, a heart)');
	// the beetle: curls and rolls at you; a wall dazes it
	const b = room(); stand(b, 20); b.p.inv = 9999; const be = add(b, 'beetle', 14); be.face = -1;
	let rolled = 0, st1 = false; for (let i = 0; i < 40; i++) { const bx = be.x; run(b, ''); if (be.st === 1) st1 = true; if (be.st === 2) rolled = Math.max(rolled, Math.abs(be.x - bx)); }
	A(st1 && rolled >= FA.FB.BEETLE_ROLL, 'a hollow beetle seeing you on its row curls up, then rolls at you fast', [rolled]);
	const w2 = room(); stand(w2, 3); w2.p.inv = 9999; const be2 = add(w2, 'beetle', 12); be2.face = -1; be2.st = 2; Object.assign(w2.p, MV.makePlayer(3, 5), { mode: 'air' });
	let dazed = false; for (let i = 0; i < 200 && !dazed; i++) { run(w2, ''); if (be2.cool > 0 && be2.st === 0) dazed = true; }
	A(dazed, 'rolling into a wall dazes it');
	// the toad: leaps at you; off a cap, higher
	const leap = (cap) => { const t = room(); stand(t, 20); t.p.inv = 9999; const td = add(t, 'toad', 14); if (cap) t.grids[0].set(14, 10, 15); run(t, '', 2); let top = td.y; for (let i = 0; i < 80; i++) { run(t, ''); top = Math.min(top, td.y); } return [(10 * TS - top) / TS, td.x]; };
	const [plain, px] = leap(false), [capped] = leap(true);
	A(plain > 1.5 && px > 14 * TS && capped > plain + 1, `a cap toad leaps at you (${plain.toFixed(1)} tiles high), and off a cap higher (${capped.toFixed(1)})`);
}
{
	// (rules 16's spores, fixed here: a death soon after falling asleep was told "knocked flat by undefined")
	const s = room(); stand(s, 20); HO.burst(s, s.p.x + 5 * SUB, s.p.y + 10 * SUB, 0); run(s, '', 50);
	HM.hurtPlayer(s, 99, { by: 'a sporeling', verb: 'bitten by a sporeling' }, { kill: true });
	const told = HM.recap(s);
	A(/the spores/.test(told) && !/undefined/.test(told), 'a death after the spores is told plainly ("knocked flat by the spores, then ...")', told);
}
{
	let fin = 0, n = 0; const seen = {};
	for (let seed = 1; seed <= 150; seed++) {
		const a = 1 + (seed % 3), lv = G.makeLevel2(seed, 12 + a, 'hollows4', { areaLevel: a, areaLevels: 3, rev: 13 });
		const hot = new Set(lv.liquids.filter((q) => q.k === 1).map((q) => q.x + ',' + q.y));
		n++; if (G1.reach(lv.front, lv.entrance.x, lv.entrance.y, hot).on(lv.exit.x, lv.exit.y)) fin++;
		for (const t of lv.things) seen[t.k] = (seen[t.k] || 0) + 1;
	}
	const eight = ['sporeling', 'moth', 'slug', 'spitter', 'shambler', 'mycelid', 'beetle', 'toad'];
	A(fin === n && eight.every((k) => seen[k] > 20), `the rules-19 Hollows have all eight of their creatures (${eight.map((k) => k + ' ' + seen[k]).join(', ')} in ${n} levels), always finishable`);
	const r18 = G.makeLevel2(7, 13, 'hollows3', { areaLevel: 1, areaLevels: 3, rev: 13 });
	A(!r18.things.some((t) => ['shambler', 'mycelid', 'beetle', 'toad'].includes(t.k)), "rules 18's Hollows do not have the second four");
}
A.done();
