// descent_clockfauna_test.mjs — the Clockwork Depths' eight automata (rules 28; descent/js/clockfauna.js). Node.
//   * a cogling runs at you along its row; a spring hopper bounds at you, high
//   * a brass turret turns to you and fires a bolt along its row (a knock-down), not when you are off its row
//   * a roller rolls its floor, faster toward you
//   * a sentry's shield turns the sword from its front; from behind the sword bites; its blow knocks you flat
//   * a copper drone keeps above you and drops sparks that burn
//   * a boiler imp hisses close by, then bursts (a heart and a knock); killed while it hisses, it does not
//   * a magnet bot draws you in along its row
//   * a rules-28 Clockwork level has all eight, always finishable; rules 27's has none, and its works are unmoved
//   node overworld/tests/descent_clockfauna_test.mjs
import { E, MV, TH, SUB, TS, J, run, world, of, checker } from './descent_lib.mjs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const imp = (p) => import(pathToFileURL(path.resolve(path.dirname(fileURLToPath(import.meta.url)), p)).href);
const TL = await imp('../../descent/js/tiles.js'), CF = await imp('../../descent/js/clockfauna.js'), WK = await imp('../../descent/js/works.js'), G = await imp('../../descent/js/gen2.js'), G1 = await imp('../../descent/js/gen.js'), HM = await imp('../../descent/js/harm.js');
const A = checker();
const room = () => { const s = world(['#'.repeat(40), ...Array.from({ length: 8 }, () => '#' + '.'.repeat(38) + '#'), '#E' + '.'.repeat(37) + '#', '#'.repeat(40)]); s.lvl.area = 'clockwork'; s.works = { gates: [], saws: [] }; return s; };
const stand = (s, x, hp = 9) => { Object.assign(s.p, MV.makePlayer(x, 9), { mode: 'ground', hp }); s.p.inv = 0; };
const add = (s, k, tx, more = {}) => TH.addThing(s, k, tx * TS + 8 * SUB, 10 * TS, 0, more);
A(E.RULES_REV >= 28 && E.CLOCKFAUNA_REV === 28, 'rules 28');
{
	const s = room(); stand(s, 30, 99); s.p.inv = 1e6; const c = add(s, 'cogling', 10); c.face = -1; const x0 = c.x; run(s, '', 30);
	const walk = Math.abs(c.x - x0);
	stand(s, Math.floor(c.x / TS) + 4, 99); s.p.inv = 1e6; run(s, '', 2); const x1 = c.x; run(s, '', 15);
	A(walk <= 30 * CF.CF.COG_WALK + 1 && c.x - x1 > 12 * CF.CF.COG_RUN, 'a cogling potters along, and runs at you along its row', [walk / 30, (c.x - x1) / 15]);
	const h = room(); stand(h, 18, 99); h.p.inv = 1e6; const hp = add(h, 'hopper', 12); let top = 0; for (let i = 0; i < 40; i++) { run(h, ''); top = Math.max(top, 10 * TS - (hp.y + 11 * SUB)); }
	A(top > 2 * TS && hp.x > 12 * TS + 8 * SUB, 'a spring hopper bounds at you, high', top / TS);
}
{
	const s = room(); stand(s, 22); const t = add(s, 'turret', 14); t.face = -1;
	let bolt = null, flat = false; for (let i = 0; i < 60 && !flat; i++) { run(s, ''); bolt = bolt || s.things.find((q) => q.k === 'bolt'); if (s.p.mode === 'stun' && s.p.hp < 9) flat = true; }
	A(t.face === 1 && bolt && bolt.vx > 0 && flat, 'a brass turret turns to you and fires a bolt along its row that knocks you flat');
	const o = room(); Object.assign(o.p, MV.makePlayer(22, 5), { mode: 'ground' }); for (let x = 20; x <= 24; x++) o.grids[0].set(x, 6, TL.ROCK); const t2 = add(o, 'turret', 14); t2.cool = 0; run(o, '', 30);
	A(!o.things.some((q) => q.k === 'bolt'), 'not when you are off its row (up on a ledge)');
	A(TH.KINDS.turret.hp === 3 && TH.KINDS.turret.tough && !TH.KINDS.turret.bite, 'three hits, one a stomp; its touch is harmless');
}
{
	const s = room(); stand(s, 35, 99); s.p.inv = 1e6; s.p.y -= 4 * TS; s.p.mode = 'air'; const r = add(s, 'roller', 10); r.face = 1; const x0 = r.x; run(s, '', 10);
	const calm = (r.x - x0) / 10;
	const t = room(); stand(t, 17, 99); t.p.inv = 1e6; const r2 = add(t, 'roller', 10); r2.face = 1; const y0 = r2.x; run(t, '', 10);
	A(calm === CF.CF.ROLL_V && (r2.x - y0) / 10 === CF.CF.ROLL_RUSH, `a roller rolls its floor (${calm}), faster toward you (${(r2.x - y0) / 10})`);
}
{
	// the sentry's shield
	const swingAt = (behind) => {
		const s = room(); const se = add(s, 'sentry', 20); se.face = 1;
		const px = behind ? 19 : 21; Object.assign(s.p, MV.makePlayer(px, 9), { mode: 'ground', face: behind ? 1 : -1, hp: 99 }); s.p.inv = 1e6;
		const hp0 = se.hp; run(s, '', 2); run(s, 'swing'); run(s, '', 12);
		return { hurt: se.hp < hp0, clang: s.fx.some((e) => e.k === 'clang') };
	};
	const front = swingAt(false), back = swingAt(true);
	A(!front.hurt && front.clang, 'the sword glances off a sentry\'s shield, from its front', front);
	A(back.hurt, 'it turns slowly: get behind it and the sword bites', back);
	const k = room(); stand(k, 24); add(k, 'sentry', 20);
	let flat = false; for (let i = 0; i < 300 && !flat; i++) { run(k, ''); if (k.p.mode === 'stun' && k.p.hp < 9) flat = true; }
	A(flat, 'its blow knocks you flat');
}
{
	const s = room(); stand(s, 17); const d = TH.addThing(s, 'drone', 12 * TS, 4 * TS, 0, {});
	let spark = false, burnt = false; for (let i = 0; i < 400 && !burnt; i++) { run(s, ''); if (s.things.some((q) => q.k === 'spark')) spark = true; if (s.p.hp < 9) burnt = true; }
	A(spark && burnt && d.y < s.p.y - 2 * TS, 'a copper drone keeps above you and drops a spark that burns');
}
{
	const s = room(); stand(s, 20); const b = add(s, 'boiler', 14);
	let hissed = false; for (let i = 0; i < 400 && !b.gone; i++) { run(s, ''); if (b.st === 2) hissed = true; }
	A(hissed && b.gone && s.p.hp < 9 && s.fx.some((e) => e.k === 'steam'), 'a boiler imp hisses close by, then bursts: a heart and a knock');
	const k = room(); stand(k, 20); const b2 = add(k, 'boiler', 14);
	for (let i = 0; i < 400 && b2.st !== 2; i++) run(k, '');
	HM.hurtCreature(k, b2, 5, 0, 0); run(k, '', 80);
	A(b2.dead && !k.fx.some((e) => e.k === 'steam') && k.p.hp === 9, 'killed while it hisses, it does not burst');
}
{
	const s = room(); stand(s, 19, 99); s.p.inv = 1e6; const m = add(s, 'magnet', 14); const x0 = s.p.x; run(s, '', 20);
	A(s.p.x < x0 - 10 * CF.CF.MAG_PULL && m.st === 2, 'a magnet bot draws you in along its row', (x0 - s.p.x) / 20);
	const o = room(); for (let x = 20; x <= 24; x++) o.grids[0].set(x, 6, TL.ROCK); Object.assign(o.p, MV.makePlayer(22, 5), { mode: 'ground' }); add(o, 'magnet', 14); const y0 = o.p.x; run(o, '', 20);
	A(o.p.x === y0, 'off its row it can not');
}
{
	let fin = 0; const seen = {};
	for (let seed = 1; seed <= 120; seed++) {
		const a = 1 + (seed % 3), lv = CF.placeClockFauna(WK.worksify(G.makeLevel2(seed, 18 + a, 'clockwork', { areaLevel: a, areaLevels: 3, rev: 13 }), seed, 18 + a), seed, 18 + a);
		const hot = new Set(lv.liquids.filter((q) => q.k === 1).map((q) => q.x + ',' + q.y));
		if (G1.reach(lv.front, lv.entrance.x, lv.entrance.y, hot).on(lv.exit.x, lv.exit.y)) fin++;
		for (const t of lv.things) seen[t.k] = (seen[t.k] || 0) + 1;
	}
	const eight = ['cogling', 'hopper', 'turret', 'roller', 'sentry', 'drone', 'boiler', 'magnet'];
	A(fin === 120 && eight.every((k) => seen[k] > 60), `rules-28 Clockwork levels have all eight (${eight.map((k) => k + ' ' + seen[k]).join(', ')} in 120), always finishable`);
	const through = (s, door = s.lvl.exit) => { s.things = []; s.traps = []; Object.assign(s.p, MV.makePlayer(door.x, door.y), { mode: 'ground' }); run(s, ''); run(s, 'door'); run(s, '', 2); };
	const toClock = (rev) => { const s = E.newRun(11, rev); for (let l = 1; l <= E.LEVELS; l++) through(s); const b = of(s, 'gearmaw')[0]; b.hp = 0; b.dead = 1; s.things = [b]; run(s, '', 3); through(s, s.lvl.exit2); through(s); through(s); through(s); through(s); through(s); through(s); return s; };
	const n = toClock(28), o = toClock(27);
	A(E.whereIs(n).area === 'clockwork' && eight.some((k) => of(n, k).length) && !eight.some((k) => of(o, k).length) && J(n.works) === J(o.works), "a rules-28 run's Clockwork Depths have them; rules 27's have none, and its works are where they were");
}
A.done();
