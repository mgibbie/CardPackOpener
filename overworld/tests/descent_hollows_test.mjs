// descent_hollows_test.mjs — the Fungal Hollows' own mechanics (rules 16; the owner's pick 2026-12-21: "spores that put you to
// sleep, bounce mushrooms ..."): descent/js/hollows.js, tiles.js CAP, move.js, things.js, levels/hollows2.js. Node.
//   * a bounce cap springs you up when you land on it (higher holding Jump); held Down, you land and stand on it
//   * a jump off a cap goes higher than a jump off rock; a thing that lands hard on one bounces up
//   * a puffball that breaks bursts into spores; breathe them and you fall asleep; a creature in them sleeps; they thin away
//   * a save keeps the clouds; rules 15 has none of it (its Hollows are as they were)
//   * the rules-16 Hollows: caps and puffballs in them, always finishable
//   node overworld/tests/descent_hollows_test.mjs
import { E, MV, TH, SUB, TS, J, run, world, checker } from './descent_lib.mjs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const imp = (p) => import(pathToFileURL(path.resolve(path.dirname(fileURLToPath(import.meta.url)), p)).href);
const TL = await imp('../../descent/js/tiles.js'), HO = await imp('../../descent/js/hollows.js'), G = await imp('../../descent/js/gen2.js'), G1 = await imp('../../descent/js/gen.js');
const A = checker();
const room = () => world(['#'.repeat(30), ...Array.from({ length: 12 }, () => '#' + '.'.repeat(28) + '#'), '#E' + '.'.repeat(27) + '#', '#'.repeat(30)]);
/** The adventurer dropped from `rows` tiles above the floor onto column `col`. */
function dropOnto(s, col, rows) { Object.assign(s.p, MV.makePlayer(col, 13 - rows), { mode: 'air', vy: 0 }); s.things = []; }
const top = (s, ticks, keys = '') => { let min = s.p.y; for (let i = 0; i < ticks; i++) { run(s, keys); min = Math.min(min, s.p.y); } return min; };
{
	const s = room(); s.grids[0].set(10, 14, TL.CAP);
	A(s.rev >= 16 && TL.isSolid(TL.CAP), 'rules 16 on; a bounce cap is solid floor');
	dropOnto(s, 10, 3);
	const y0 = s.p.y, peak = top(s, 120);
	const rose = (13 * TS - peak) / TS;
	A(rose > 3.2, `landing on a cap springs you up (${rose.toFixed(1)} tiles above the floor)`);
	const h = room(); h.grids[0].set(10, 14, TL.CAP); dropOnto(h, 10, 3);
	const peakJ = top(h, 120, 'jump'), roseJ = (13 * TS - peakJ) / TS;
	A(roseJ > rose + 0.8, `holding Jump, higher (${roseJ.toFixed(1)} tiles)`);
	const d = room(); d.grids[0].set(10, 14, TL.CAP); dropOnto(d, 10, 3);
	run(d, 'down', 60);
	A(d.p.mode === 'crawl' || d.p.mode === 'ground', 'holding Down, you land and stay on it', d.p.mode);
	void y0;
}
{
	// a jump off a cap, against a jump off rock
	const jumpFrom = (cap) => { const s = room(); if (cap) s.grids[0].set(10, 14, TL.CAP); Object.assign(s.p, MV.makePlayer(10, 13), { mode: 'ground' }); run(s, '', 3); const y = s.p.y; let min = y; run(s, 'jump'); for (let i = 0; i < 80; i++) { run(s, 'jump'); min = Math.min(min, s.p.y); } return (y - min) / TS; };
	const off = jumpFrom(true), plain = jumpFrom(false);
	A(off > plain * 1.6, `a jump off a cap goes higher (${off.toFixed(1)} tiles) than off rock (${plain.toFixed(1)})`);
}
{
	// a thing that lands hard on one bounces up
	const s = room(); s.grids[0].set(10, 14, TL.CAP); Object.assign(s.p, MV.makePlayer(3, 13), { mode: 'ground' });
	const r = TH.addThing(s, 'rock', 10 * TS + 4 * SUB, 6 * TS, 0, { vy: 900 });
	let up = 0; for (let i = 0; i < 60; i++) { run(s, ''); if (r.vy < -1000) up = r.vy; }
	const plain = room(); Object.assign(plain.p, MV.makePlayer(3, 13), { mode: 'ground' }); const r2 = TH.addThing(plain, 'rock', 10 * TS + 4 * SUB, 6 * TS, 0, { vy: 900 });
	let up2 = 0; for (let i = 0; i < 60; i++) { run(plain, ''); up2 = Math.min(up2, r2.vy); }
	A(up < -1000 && up2 > -600, 'a rock that lands on a cap springs up; on rock it only rattles', [up, up2]);
}
// ---------- puffballs and spores
{
	const s = room(); Object.assign(s.p, MV.makePlayer(10, 13), { mode: 'ground' }); run(s, '', 2);
	const pf = TH.addThing(s, 'puff', 10 * TS + 4 * SUB, 13 * TS + 7 * SUB, 0, {});
	TH.breakThing(s, pf);
	A(s.spores && s.spores.length === 1 && s.spores[0].t === HO.SP.TICKS, 'a puffball that breaks bursts into a cloud of spores', s.spores);
	const back = E.restore(JSON.parse(J(E.snapshot(s))));
	A(J(back.spores) === J(s.spores), 'a save keeps the cloud');
	let slept = -1; for (let i = 0; i < 80 && slept < 0; i++) { run(s, ''); if (s.p.mode === 'stun') slept = i; }
	A(slept >= HO.SP.DROWSE - 3 && slept <= HO.SP.DROWSE + 3 && s.p.stun >= HO.SP.SLEEP - 5 && s.fx.some((e) => e.k === 'zzz'), `standing in it you fall asleep after ${slept} ticks (3/4 of a second), for 2.5 seconds`);
	run(s, '', HO.SP.TICKS);
	A(!s.spores, 'the cloud thins away');
	A(!E.snapshot(s).spores, '(and a save without clouds has none written)');
}
{
	// a creature in the cloud sleeps; out of the cloud, you do not
	const s = room(); Object.assign(s.p, MV.makePlayer(24, 13), { mode: 'ground' });
	const rat = TH.addThing(s, 'rat', 8 * TS, 13 * TS + 8 * SUB, 0, {});
	HO.burst(s, 8 * TS + 6 * SUB, 13 * TS + 4 * SUB, 0); run(s, '', 5);
	A(rat.stun >= HO.SP.CREATURE_SLEEP - 5 && s.p.mode !== 'stun' && !s.p.drowse, 'a rat in the cloud sleeps; the adventurer far from it does not', [rat.stun, s.p.mode]);
}
{
	// rules 15: a puffball has no spores (there are none in its levels anyway)
	const s = world(['#'.repeat(10), '#E.......#', '#'.repeat(10)]); s.rev = 15;
	const pf = TH.addThing(s, 'puff', 4 * TS, 1 * TS, 0, {}); TH.breakThing(s, pf);
	A(!s.spores, 'on rules 15 a broken puffball has no spores');
}
// ---------- the rules-16 Hollows
{
	let fin = 0, puffs = 0, caps = 0;
	for (let seed = 1; seed <= 200; seed++) {
		const a = 1 + (seed % 3), lv = G.makeLevel2(seed, 12 + a, 'hollows2', { areaLevel: a, areaLevels: 3, rev: 13 });
		const hot = new Set(lv.liquids.filter((q) => q.k === 1).map((q) => q.x + ',' + q.y));
		if (G1.reach(lv.front, lv.entrance.x, lv.entrance.y, hot).on(lv.exit.x, lv.exit.y)) fin++;
		puffs += lv.things.filter((t) => t.k === 'puff').length;
		for (let y = 0; y < lv.h; y++) for (let x = 0; x < lv.w; x++) if (lv.front.get(x, y) === TL.CAP) caps++;
	}
	A(fin === 200 && puffs > 300 && caps > 600, `the rules-16 Hollows: always finishable without bouncing (${fin} of 200), with puffballs (${(puffs / 200).toFixed(1)} a level) and caps (${(caps / 200).toFixed(1)})`);
	const old = G.makeLevel2(5, 13, 'hollows', { areaLevel: 1, areaLevels: 3, rev: 13 });
	let oldCaps = 0; for (let y = 0; y < old.h; y++) for (let x = 0; x < old.w; x++) if (old.front.get(x, y) === TL.CAP) oldCaps++;
	A(oldCaps === 0 && !old.things.some((t) => t.k === 'puff'), "rules 15's Hollows are as they were: no caps, no puffballs");
	// a run on rules 16 that goes deeper builds its Hollows from the new templates, and calls the area the Hollows
	const s = E.newRun(11); s.level = E.levelsOf(s) + 2; s.act = 2;
	A(E.whereIs(s).area === 'hollows', 'a rules-16 run deeper is in the Fungal Hollows');
}
// ---------- CREEPING MOULD (rules 17)
{
	/** A real run, walked through the Gearmaw and deeper, into the Hollows. */
	const deeper = (rev) => {
		const s = E.newRun(11, rev);
		for (let lvl = 1; lvl <= E.LEVELS; lvl++) { s.things = []; s.traps = []; Object.assign(s.p, MV.makePlayer(s.lvl.exit.x, s.lvl.exit.y), { mode: 'ground' }); run(s, ''); run(s, 'door'); run(s, '', 2); }
		const b = s.things.find((t) => t.k === 'gearmaw'); b.hp = 0; b.dead = 1; s.things = [b]; run(s, '', 3);
		s.things = []; Object.assign(s.p, MV.makePlayer(s.lvl.exit2.x, s.lvl.exit2.y), { mode: 'ground' }); run(s, ''); run(s, 'door'); run(s, '', 2);
		return s;
	};
	const s = deeper(17);
	A(s.rev === 17 && E.MOULD_REV === 17 && s.lvl.area === 'hollows' && s.mould && s.mould.at.length >= 3 && s.mould.at.length <= HO.MO.SEEDS && s.mould.max === s.mould.at.length * HO.MO.CAP, `entering the Hollows on rules 17: ${s.mould && s.mould.at.length} patches of mould on its floors`, s.mould);
	const again = deeper(17);
	A(J(again.mould) === J(s.mould), 'placed from the level\'s seed: the same run has the same mould');
	const old = deeper(16);
	A(old.lvl.area === 'hollows' && !old.mould && !E.snapshot(old).mould, 'rules 16: no mould (its levels as they were)');
	// sticky
	const g = s.grids[0], [mx, my] = s.mould.at[0].split(',').map(Number);
	s.things = []; Object.assign(s.p, MV.makePlayer(mx, my), { mode: 'ground', run: 1 }); s.p.x = mx * TS + 3 * SUB;
	let fast = 0; for (let i = 0; i < 12; i++) { run(s, 'right'); if (HO.onMould(s, s.p)) fast = Math.max(fast, Math.abs(s.p.vx)); }
	A(fast > 0 && fast <= HO.MO.SPEED && HO.MO.SPEED * 2 <= MV.M.WALK + 1, `on mould you go no faster than half a walk (${fast} of a walk's ${MV.M.WALK})`);
	// a save keeps it
	const back = E.restore(JSON.parse(J(E.snapshot(s))));
	A(J(back.mould) === J(s.mould), 'a save keeps the mould');
	// it creeps, but no further than its cap
	const c = E.restore(JSON.parse(J(E.snapshot(s)))); c.things = []; c.p.inv = 1e6; c.p.hp = 99;
	const n0 = c.mould.at.length; for (let i = 0; i < HO.MO.EVERY * 40; i++) { if (c.phase !== 'play') break; run(c, ''); }
	A(c.mould && c.mould.at.length > n0 && c.mould.at.length <= c.mould.max, `left alone it creeps (${n0} -> ${c.mould && c.mould.at.length} patches, at most ${c.mould && c.mould.max})`);
	A(c.mould.at.every((k) => { const [x, y] = k.split(',').map(Number); return !TL.isSolid(g.get(x, y)) && TL.isSolid(g.get(x, y + 1)); }), 'it creeps only along floors');
	// fire and blasts
	const f = E.restore(JSON.parse(J(E.snapshot(s)))), [fx0, fy0] = f.mould.at[0].split(',').map(Number);
	f.grids[0].set(fx0, fy0 - 1, TL.VINE); f.fires.push({ x: fx0, y: fy0 - 1, l: 0, t: 60 }); run(f, '');   // (a vine over it, alight)
	A(!HO.mouldAt(f, fx0, fy0) && f.mould.at.length === s.mould.at.length - 1, 'fire beside it burns it away (the rest is left)');
	const bl = E.restore(JSON.parse(J(E.snapshot(s)))), [bx0, by0] = bl.mould.at[1].split(',').map(Number);
	bl.fx.push({ k: 'boom', x: bx0 * TS + 8 * SUB, y: by0 * TS + 8 * SUB, layer: 0, t: 26 }); run(bl, '');
	A(!HO.mouldAt(bl, bx0, by0), 'a blast clears it');
}
A.done();
