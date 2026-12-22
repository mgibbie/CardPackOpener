// descent_frostfauna_test.mjs — the Frost Deeps' creatures, the first four (rules 22; descent/js/frostfauna.js). Node.
//   * a rimewing roosts, wakes when you come near below it, swoops, and its bite chills you
//   * a skate seal slides at you, much faster on ice, and slow to turn (it overshoots)
//   * a snow lurker lies hidden (harmless, unstompable) until you come within 3 tiles, then bursts up and hops at you
//   * a frost brute plods toward you and throws snowballs that hurt and chill
//   * a rules-22 Frost level has them, always finishable; rules 21's has none
//   node overworld/tests/descent_frostfauna_test.mjs
import { E, MV, TH, SUB, TS, run, world, checker } from './descent_lib.mjs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const imp = (p) => import(pathToFileURL(path.resolve(path.dirname(fileURLToPath(import.meta.url)), p)).href);
const TL = await imp('../../descent/js/tiles.js'), FF = await imp('../../descent/js/frostfauna.js'), FR = await imp('../../descent/js/frost.js'), G = await imp('../../descent/js/gen2.js'), G1 = await imp('../../descent/js/gen.js');
const A = checker();
const room = (ice) => { const s = world(['#'.repeat(40), ...Array.from({ length: 8 }, () => '#' + '.'.repeat(38) + '#'), '#E' + '.'.repeat(37) + '#', '#'.repeat(40)]); if (ice) for (let x = 1; x < 39; x++) s.grids[0].set(x, 10, TL.ICE); s.lvl.area = 'frost'; return s; };
const stand = (s, x, hp = 9) => { Object.assign(s.p, MV.makePlayer(x, 9), { mode: 'ground', hp }); s.p.inv = 0; };
const add = (s, k, tx, more = {}) => TH.addThing(s, k, tx * TS + 8 * SUB, 10 * TS, 0, more);
A(E.RULES_REV >= 22 && E.FROSTFAUNA_REV === 22, 'rules 22');
{
	const s = room(false); stand(s, 30); s.grids[0].set(12, 3, TL.ROCK);
	const r = TH.addThing(s, 'rimewing', 12 * TS + 8 * SUB, 4 * TS + 8 * SUB, 0, {}); run(s, '', 20);
	A(r.st === 0, 'a rimewing roosts while you are away');
	stand(s, 13); let bit = false; for (let i = 0; i < 200 && !bit; i++) { run(s, ''); if (s.p.hp < 9) bit = true; }
	A(r.st === 1 && bit && s.p.chill > 0, 'it wakes as you come near below, swoops, and its bite chills you', [r.st, s.p.hp, s.p.chill]);
}
{
	const top = (ice) => { const s = room(ice); stand(s, 14, 99); s.p.inv = 1e6; const sl = add(s, 'seal', 5); let v = 0; for (let i = 0; i < 120; i++) { run(s, ''); v = Math.max(v, Math.abs(sl.ay)); } return v; };
	const iceTop = top(true), rockTop = top(false);
	A(iceTop >= FF.FF.SEAL_MAX_ICE - 1 && rockTop <= FF.FF.SEAL_MAX && iceTop > rockTop * 2, `a skate seal slides at you, far faster on ice (${iceTop}) than on rock (${rockTop})`);
	const s = room(true); stand(s, 13, 99); s.p.inv = 1e6; const sl = add(s, 'seal', 5); run(s, '', 40);
	stand(s, 3, 99); s.p.inv = 1e6; const x0 = sl.x; run(s, '', 15);
	A(sl.x > x0 && sl.ay > 0, 'and slow to turn: you step behind it and it slides on past before it can come back', [(sl.x - x0) / SUB, sl.ay]);
}
{
	const s = room(false); stand(s, 30); const lk = add(s, 'lurker', 10); run(s, '', 30);
	A(lk.st === 0 && lk.vx === 0, 'a snow lurker lies hidden while you are away');
	stand(s, 12); let burst = false, hopped = false; for (let i = 0; i < 80; i++) { run(s, ''); if (lk.st === 1) burst = true; if (lk.st === 1 && lk.vy < 0) hopped = true; }
	A(burst && hopped && s.fx.some((e) => e.k === 'snowburst') !== undefined, 'come within 3 tiles and it bursts up out of the snow, and hops at you');
}
{
	const s = room(false); stand(s, 20); const br = add(s, 'brute', 14); br.face = -1;
	let ball = null; for (let i = 0; i < 10 && !ball; i++) { run(s, ''); ball = s.things.find((t) => t.k === 'snowball' && !t.gone); }
	A(br.face === 1 && ball && ball.vx > 0, 'a frost brute turns to you and throws a snowball');
	let hit = false; for (let i = 0; i < 120 && !hit; i++) { run(s, ''); if (s.p.hp < 9) hit = true; }
	A(hit && s.p.chill > 0, 'a snowball that hits you hurts, and chills you');
	const w = room(false); stand(w, 27, 99); w.p.inv = 1e6; const b2 = add(w, 'brute', 20); b2.cool = 9999; const x0 = b2.x; run(w, '', 60);
	A(b2.x > x0 && (b2.x - x0) / SUB <= 60 * FF.FF.BRUTE_WALK / SUB + 1, 'it plods toward you, slowly');
	A(TH.KINDS.brute.hp === 5 && TH.KINDS.brute.tough, 'five hits, one a stomp');
}
{
	let fin = 0; const seen = {};
	for (let seed = 1; seed <= 120; seed++) { const a = 1 + (seed % 3), lv = FR.frostify(G.makeLevel2(seed, 15 + a, 'frost', { areaLevel: a, areaLevels: 3, rev: 13 }), seed, 15 + a, 22); const hot = new Set(lv.liquids.filter((q) => q.k === 1).map((q) => q.x + ',' + q.y)); if (G1.reach(lv.front, lv.entrance.x, lv.entrance.y, hot).on(lv.exit.x, lv.exit.y)) fin++; for (const t of lv.things) seen[t.k] = (seen[t.k] || 0) + 1; }
	A(fin === 120 && ['rimewing', 'seal', 'lurker', 'brute'].every((k) => seen[k] > 50), `rules-22 Frost levels have the four (${['rimewing', 'seal', 'lurker', 'brute'].map((k) => k + ' ' + seen[k]).join(', ')} in 120), always finishable`);
	const old = FR.frostify(G.makeLevel2(5, 16, 'frost', { areaLevel: 1, areaLevels: 3, rev: 13 }), 5, 16, 21);
	A(!old.things.some((t) => ['rimewing', 'seal', 'lurker', 'brute'].includes(t.k)), "rules 21's Frost levels have none");
}
{
	// (fixed here: a Hollows puff spitter's spore ball reached under 2 tiles though it spits at you from 9. From rules 22 it
	// lobs higher for a far target, and reaches you; on older rules it falls short, as it did)
	const land = (rev) => { const s = room(false); s.rev = rev; stand(s, 21, 99); s.p.inv = 1e6; const sp = add(s, 'spitter', 15); let ball = null; for (let i = 0; i < 200; i++) { run(s, ''); ball = ball || s.things.find((t) => t.k === 'sporeball'); if (ball && ball.gone) break; } return ball ? (ball.x - s.p.x) / TS : null; };
	const now = land(22), then = land(21);
	A(now !== null && Math.abs(now) < 1.5 && then !== null && Math.abs(then) > 2, `a puff spitter's spore ball now reaches you 6 tiles off (lands ${now && now.toFixed(1)} tiles from you; before, ${then && then.toFixed(1)})`);
}
A.done();
