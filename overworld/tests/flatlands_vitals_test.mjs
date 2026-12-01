// flatlands_vitals_test.mjs — Flatlands stage 3: health, harm, death and the day (flatlands/js/vitals.js; Plans/
// FLATLANDS_PLAN.md sections 3, 4, 6 and 7). Node only.
//   falls      nothing for 25 tiles, 10 for each tile more; a fall into water costs nothing
//   harm       armour takes half its defence off a blow, never below 1; after a blow nothing hurts for 40 ticks, and
//              you are thrown; magma burns again and again; a cactus pricks
//   health     it comes back once nothing has hurt you for 5 seconds; a life shard raises the most by 20 up to 300, a
//              mana star mana by 20 up to 200; a healing draught gives 50, then none for 30 seconds
//   death      half your coins stay in a pile where you fell and everything else stays with you; 3 seconds later you
//              wake where the world began, or at your bed, on half health; the pile gives the coins back
//   the day    a new game starts at 8; night is 20:00 to 5:00; a bed slept in at night makes it 6 in the morning
//   saves      all of it is in the snapshot; a save from before stage 3 wakes in full health; exact resume through a death
//   node overworld/tests/flatlands_vitals_test.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { E, IT, M, TS, J, Run, hashJSON, game, run, tap, pick, word, feet, kindAt, checker } from './flatlands_lib.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const VT = await import(pathToFileURL(path.resolve(HERE, '../../flatlands/js/vitals.js')).href);
const A = checker(), { V } = VT;
const have = (s, k) => IT.count(s.inv, k);
/** A shaft: a ledge at the top, `drop` tiles of air, then the floor (or water over it). */
const shaft = (drop, wet = 0) => game(['......', '.E....', '##....', ...Array(drop - 1 - wet).fill('#.....'), ...Array(wet).fill('#wwwww'), '######']);
const fall = (drop, wet) => { const s = shaft(drop, wet); run(s, '', 2); for (let i = 0; i < 900 && !(feet(s).y > drop && (s.p.mode === 'ground' || s.p.swim) && feet(s).x > 1); i++) run(s, feet(s).x < 3 ? 'right' : ''); run(s, '', 3); return s; };

// ---------- falls
{
	const a = fall(25), b = fall(26), c = fall(30), d = fall(40, 3);
	A(a.hp === 100 && b.hp === 90 && c.hp === 50, 'a fall of 25 tiles costs nothing; 26 costs 10, 30 costs 50', J([a.hp, b.hp, c.hp]));
	A(d.hp === 100 && d.p.swim > 0, 'a fall of 40 tiles into water costs nothing', J([d.hp, d.p.swim]));
	const e = fall(36);
	A(e.hp === 0 && e.dead > 0 && e.why === 'fell too far' && e.deaths === 1, 'a fall of 36 tiles is the end of 100 health: "fell too far"', J([e.hp, e.dead, e.why]));
}

// ---------- harm
{
	const s = game(['..........', '..........', '.E........', '##########']); run(s, '', 2);
	const d1 = E.hurt(s, 12, 'was tested', 1), again = E.hurt(s, 12, 'was tested', 1), thrown = s.p.vx > 0 && s.p.vy < 0;
	run(s, '', V.SAFE);
	const d2 = E.hurt(s, 12, 'was tested', 0);
	A(d1 === 12 && again === 0 && thrown && d2 === 12 && s.hp === 76, 'a blow of 12 takes 12, throws you, and for 40 ticks nothing else hurts', J([d1, again, thrown, d2, s.hp]));
	for (const k of ['iron_helm', 'iron_chest', 'iron_legs']) IT.give(s.inv, k, 1);
	['iron_helm', 'iron_chest', 'iron_legs'].forEach((k, i) => E.step(s, E.act(E.OPS.MOVE, s.inv.findIndex((x) => x && x.k === k), E.SLOT.EQUIP + i)));
	run(s, '', V.SAFE);
	const def = E.defence(s), d3 = E.hurt(s, 12, 'was tested', 0); run(s, '', V.SAFE); const d4 = E.hurt(s, 3, 'was tested', 0);
	A(def === 13 && d3 === 6 && d4 === 1, 'the ironbark set (13 defence) takes 6 off a blow of 12, and a small blow still takes 1', J([def, d3, d4]));
	// magma, a cactus
	const m = game(['.........', '.E.......', '###mmm###', '#########']); run(m, '', 2);
	while (feet(m).x < 4) run(m, 'right'); run(m, '', 80);
	A(m.hp <= 100 - 2 * V.MAGMA && m.p.swim === 0, `magma burns ${V.MAGMA} every half second, again and again`, String(m.hp));
	const c = game(['.........', '....C....', '.E..C....', '#########']); run(c, '', 2); run(c, 'right', 40);
	A(c.hp === 100 - V.CACTUS && c.p.vx <= 0, 'a cactus pricks and throws you back', J([c.hp, c.p.vx]));
}

// ---------- health
{
	const s = game(['..........', '..........', '.E........', '##########']); run(s, '', 2);
	E.hurt(s, 30, 'was tested', 0);
	run(s, '', V.REGEN_AFTER - 2); const waiting = s.hp; run(s, '', 302);
	A(waiting === 70 && s.hp === 80, 'health comes back once nothing has hurt you for 5 seconds: a point every half second', J([waiting, s.hp]));
	IT.give(s.inv, 'shard', 12); IT.give(s.inv, 'star', 11); IT.give(s.inv, 'draught', 3);
	pick(s, 'shard'); tap(s, 'use', '', { tx: 5, ty: 0 });
	A(s.hpMax === 120 && s.hp === 100 && have(s, 'shard') === 11, 'a life shard used from the hand: the most health is 120, and 20 comes with it');
	for (let i = 0; i < 14; i++) tap(s, 'use', '', { tx: 5, ty: 0 });
	A(s.hpMax === V.HP_CAP && have(s, 'shard') === 2, 'ten shards bring it to 300, and no more are used up after that', J([s.hpMax, have(s, 'shard')]));
	pick(s, 'star'); for (let i = 0; i < 12; i++) tap(s, 'use', '', { tx: 5, ty: 0 });
	A(s.manaMax === V.MANA_CAP && s.mana === 200 && have(s, 'star') === 2, 'nine mana stars bring mana to 200');
	run(s, '', V.SAFE); E.hurt(s, 200, 'was tested', 0, true); const low = s.hp;
	tap(s, 'heal'); const up = s.hp; tap(s, 'heal'); const sick = s.hp === up && have(s, 'draught') === 2;
	run(s, '', V.SICK); const before = s.hp; tap(s, 'heal');
	A(up === low + V.DRAUGHT && sick && s.hp === Math.min(300, before + V.DRAUGHT) && have(s, 'draught') === 1, 'Heal drinks a draught: 50 health, and no other for 30 seconds', J([low, up, sick, before, s.hp]));
	const full = game(['....', '.E..', '####']); run(full, '', 2); IT.give(full.inv, 'draught', 1); tap(full, 'heal');
	A(have(full, 'draught') === 1, 'in full health none is drunk');
}

// ---------- death
{
	const s = game(['....................', '....................', '.E..................', '####################']); run(s, '', 2);
	IT.give(s.inv, 'coin', 75); IT.give(s.inv, 'stone', 20);
	run(s, 'right', 120); run(s, '', 30);
	const at = feet(s), t0 = s.t;
	E.hurt(s, 999, 'was tested', 0, true);
	const pile = J(s.drops);
	run(s, 'right jump use', 60);
	A(s.dead > 0 && s.hp === 0 && have(s, 'coin') === 38 && have(s, 'stone') === 20 && pile === J([{ x: at.x, y: at.y, k: 'coin', n: 37 }]) && feet(s).x === at.x && s.why === 'was tested', 'death: half the coins stay in a pile where you fell, the rest of the pack stays, and the body does nothing', J([s.dead, have(s, 'coin'), pile]));
	run(s, '', V.DEAD - 60);
	A(s.dead === 0 && s.t === t0 + V.DEAD && feet(s).x === 1 && s.hp === 50 && s.deaths === 1 && s.safe > 0, '3 seconds later you wake where the world began, on half health, safe for a moment', J([s.dead, feet(s), s.hp]));
	run(s, 'right', 400);
	A(s.drops.length === 0 && have(s, 'coin') === 75, 'walking over the pile gives the coins back');
	// a bed
	IT.give(s.inv, 'bed', 1); const bx = feet(s).x - 1; pick(s, 'bed'); run(s, '', 8); run(s, 'use', 2, { tx: bx, ty: 2 });
	pick(s, 'pick_worn'); run(s, '', 2); tap(s, 'use', '', { tx: bx, ty: 2 });
	const set = s.bed === 2 * s.w + bx && kindAt(s, bx, 2) === 'bed';
	run(s, 'left', 200); E.hurt(s, 999, 'was tested', 0, true); run(s, '', V.DEAD);
	const woke = feet(s).x;
	pick(s, 'hammer_worn'); tap(s, 'use', '', { tx: bx, ty: 2 }); run(s, 'left', 120); run(s, '', V.SAFE * 3);
	E.hurt(s, 999, 'was tested', 0, true); run(s, '', V.DEAD);
	A(set && woke === bx && kindAt(s, bx, 2) === 'air' && feet(s).x === 1 && s.bed === -1, 'Use on a bed makes it where you wake; with the bed taken up, you wake where the world began again', J([set, woke, feet(s), s.bed]));
}

// ---------- the day
{
	const s = game(['..........', '..........', '.E.b......'.replace('b', '.'), '##########']); run(s, '', 2);
	A(E.hour(s) === 8 && !E.isNight(s) && E.DAY === 86400, 'a new game starts at 8 in the morning; a day and a night are 24 minutes');
	s.t += 12 * 3600 - 10; const dusk = [E.hour(s), E.isNight(s)]; s.t += 20;
	const night = [E.hour(s), E.isNight(s)];
	A(J(dusk) === J([19, false]) && J(night) === J([20, true]), 'night falls at 20:00', J([dusk, night]));
	IT.give(s.inv, 'bed', 1); pick(s, 'bed'); run(s, '', 8); run(s, 'use', 2, { tx: 3, ty: 2 });
	pick(s, 'pick_worn'); run(s, '', 2); const t0 = s.t; tap(s, 'use', '', { tx: 3, ty: 2 });
	A(E.hour(s) === 6 && !E.isNight(s) && s.t === t0 + 3 && s.skip > 9 * 3600 && s.skip < 10 * 3600, 'a bed slept in at night: it is 6 in the morning (the clock skips, the tick count does not)', J([E.hour(s), s.skip]));
	const skip = s.skip; tap(s, 'use', '', { tx: 3, ty: 2 });
	A(s.skip === skip && E.hour(s) === 6, 'by day a bed is only where you wake');
	s.t += 23 * 3600; const before = E.hour(s);
	A(before === 5 && !E.isNight(s), 'night ends at 5:00', String(before));
}

// ---------- saves
{
	const s = game(['....................', '....................', '.E..................', '####################']); run(s, '', 2);
	IT.give(s.inv, 'coin', 40); IT.give(s.inv, 'shard', 1); pick(s, 'shard'); tap(s, 'use'); run(s, 'right', 50);
	E.hurt(s, 999, 'was tested', 0, true); run(s, '', 10);
	const snap = E.snapshot(s), back = E.restore(JSON.parse(J(snap)));
	run(s, '', 400); run(back, '', 400);
	A(J(E.snapshot(E.restore(JSON.parse(J(snap))))) === J(snap) && snap.dead > 0 && snap.drops.length === 1 && snap.hpMax === 120 && hashJSON(E.snapshot(s)) === hashJSON(E.snapshot(back)) && back.hp === 60, 'health, the pile and a death in progress are in the snapshot: restored mid-death, it wakes the same', J([snap.dead, snap.hpMax, back.hp]));
	const old = JSON.parse(J(snap)); for (const k of VT.VITAL_KEYS) delete old[k];
	const from = E.restore(old);
	A(from.hp === 100 && from.hpMax === 100 && from.dead === 0 && from.bed === -1 && J(from.drops) === '[]' && E.hour(from) === E.hour({ ...from, skip: 0 }), 'a save from before stage 3 wakes in full health');
	const g = shaft(36), r = new Run(E.ENGINE, g);
	for (let i = 0; i < 900; i++) r.tick(word(g, i < 200 ? 'right' : i % 50 < 25 ? 'left' : 'right jump'));
	const res = Run.resume(E.ENGINE, JSON.parse(J(r.save())));
	A(!res.drift && g.deaths >= 1 && hashJSON(E.snapshot(res.run.state)) === hashJSON(E.snapshot(g)), 'exact resume through a fall, a death and a waking', J([g.deaths, g.hp]));
	let whole = true; JSON.stringify(E.snapshot(g), (k, v) => { if (typeof v === 'number' && !Number.isSafeInteger(v)) whole = false; return v; });
	A(whole, 'every number in the state is whole');
}

A.done();
