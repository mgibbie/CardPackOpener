// flatlands_staff_test.mjs — Flatlands stage 6, part 3: the Staff style (Plans/FLATLANDS_PLAN.md section 4:
// "Staff: wands and tomes; costs mana"), and mana coming back. Node only.
import { E, IT, world, word, run, checker, hashJSON, J, TS } from './flatlands_lib.mjs';

const A = checker(), { ITEMS, RECIPES, C, V } = E;
const flat = () => E.newGame(1, { calm: 1, world: world(['..............................................', '..............................................', 'E.............................................', '##############################################']) });
const hold = (s, k, m) => { s.inv[0] = m ? { k, n: 1, m } : { k, n: 1 }; E.step(s, word(s, '', null, 1)); };
const fire = (s, at = { ax: 80, ay: 0 }) => { s.swingCd = 0; E.step(s, word(s, '', at)); E.step(s, word(s, 'use', at)); };

{
	const staffs = Object.values(ITEMS).filter((i) => i.weapon === 'staff');
	A(staffs.length === 3 && staffs.every((i) => i.mana > 0 && i.dmg > 0 && !i.ammo && RECIPES.some((r) => r.out === i.key)) && ITEMS.wand_spark.dmg < ITEMS.staff_crystal.dmg && ITEMS.staff_crystal.dmg < ITEMS.staff_moon.dmg, 'three staffs, each made, each costing mana and needing no ammunition: ' + staffs.map((i) => i.name + ' ' + i.dmg + ' for ' + i.mana).join(', '));
	A(RECIPES.find((r) => r.out === 'wand_spark').at === 'workbench' && RECIPES.find((r) => r.out === 'staff_moon').need.some(([k]) => k === 'moon_bar'), 'the Sparkwand is made at a workbench from wood and glowmoss; the best needs moonsilver');
}
// ---------------------------------------------------------------- a bolt
{
	const s = flat(); hold(s, 'wand_spark');
	const mana0 = s.mana; fire(s);
	const b = s.shots[0];
	A(s.shots.length === 1 && b.bolt === 1 && b.vy === 0 && b.vx === C.BOLT && b.dmg === ITEMS.wand_spark.dmg && s.mana === mana0 - ITEMS.wand_spark.mana, 'Use with a wand: a bolt leaves at the cursor, and ' + ITEMS.wand_spark.mana + ' mana is spent');
	const y0 = b.y; run(s, '', 20);
	A(s.shots.length === 1 && s.shots[0].y === y0 && s.shots[0].vy === 0, 'it flies straight: 20 ticks on it has not dropped');
	run(s, '', C.BOLT_LIFE);
	A(s.shots.length === 0, 'and is spent after ' + C.BOLT_LIFE + ' ticks (about ' + Math.round(C.BOLT * C.BOLT_LIFE / TS) + ' tiles)');
	// aimed up and away
	fire(s, { ax: 60, ay: -60 });
	A(s.shots.length === 1 && s.shots[0].vy < 0 && Math.abs(s.shots[0].vx + s.shots[0].vy) < 4, 'aimed up and across, it goes that way');
	// it hits
	const t = flat(); hold(t, 'staff_crystal'); t.mana = t.manaMax = 100;
	const mob = E.spawnMob(t, 'deepgrub', 8, 2); mob.hp = 1000; mob.vx = 0;
	const aim = { ax: 8 * 16 + 8 - E.bodyCentre(t.p).x, ay: 2 * 16 + 10 - E.bodyCentre(t.p).y };   // (at the creature: it is low to the ground)
	fire(t, aim); let hit = 0; for (let i = 0; i < 40 && !hit; i++) { mob.vx = 0; E.step(t, word(t, '', aim)); hit = 1000 - mob.hp; }
	A((hit === ITEMS.staff_crystal.dmg - E.MOBS.deepgrub.def || hit === ITEMS.staff_crystal.dmg * 2 - E.MOBS.deepgrub.def) && t.shots.length === 0, 'a bolt that meets a creature does the staff\'s damage, less its hide, and is spent (' + hit + ')');
	// a modifier is the staff's
	const u = flat(); hold(u, 'staff_moon', 'sharp'); u.mana = u.manaMax = 100; fire(u);
	A(u.shots[0].dmg === E.dmgOf(ITEMS.staff_moon, 'sharp') && u.shots[0].dmg > ITEMS.staff_moon.dmg, 'a Sharp staff\'s bolt does more (' + u.shots[0].dmg + ' against ' + ITEMS.staff_moon.dmg + ')');
	const sw = flat(); hold(sw, 'wand_spark', 'swift'); sw.mana = 100; sw.manaMax = 100; fire(sw); const cdS = sw.swingCd; const pl = flat(); hold(pl, 'wand_spark'); fire(pl);
	A(cdS < pl.swingCd, 'and a Swift one is ready sooner');
}
// ---------------------------------------------------------------- mana
{
	const s = flat(); hold(s, 'staff_moon'); s.mana = ITEMS.staff_moon.mana - 1; s.manaMax = 20;
	fire(s);
	A(s.shots.length === 0 && s.mana >= ITEMS.staff_moon.mana - 1 && s.fx.some((e) => e.text === 'No mana'), 'short of mana: no bolt, and it is told');
	// six bolts from a fresh character, then dry
	const w = flat(); hold(w, 'wand_spark'); let n = 0;
	for (let i = 0; i < 12; i++) { w.shots = []; fire(w); if (w.shots.length === 1) n++; }
	A(n === 6 || n === 7, 'a fresh character\'s 20 mana is six or seven bolts of the Sparkwand in a row (a little comes back meanwhile): ' + n, String(n));
	// coming back
	const regen = (prep, held) => { const g = flat(); prep(g); g.mana = 0; g.manaMax = 200; run(g, '', 4); const m0 = g.mana, t0 = g.t; run(g, held, 480); return (g.mana - m0) + ' in ' + (g.t - t0); };
	const still = regen(() => {}, ''), moving = regen(() => {}, 'right'), robed = regen((g) => { ['moon_helm', 'moon_chest', 'moon_legs'].forEach((k, i) => { g.equip[i] = { k, n: 1 }; }); }, ''), half = regen((g) => { g.equip[0] = { k: 'moon_helm', n: 1 }; }, '');
	A(still === '60 in 480' && parseInt(moving, 10) >= 24 && parseInt(moving, 10) < 40 && robed === '120 in 480' && half === still, 'mana comes back: a point every ' + V.MANA_EVERY + ' ticks on the move, every ' + V.MANA_STILL + ' standing still, and two at a time in the whole moonsilver set', J([still, moving, robed, half]));
	const full = flat(); run(full, '', 100);
	A(full.mana === full.manaMax, 'it stops at the most you can hold');
	// waking after a fall: full
	const d = flat(); d.mana = 2; d.hp = 1; E.hurt(d, 50, 'were tested', 0, true);
	let k = 0; while (d.dead > 0 && k < 1000) { E.step(d, 0); k++; }
	A(d.dead === 0 && d.mana === d.manaMax, 'you wake with your mana whole');
}
// ---------------------------------------------------------------- saved with a bolt in the air
{
	const a = flat(); hold(a, 'wand_spark'); fire(a); run(a, '', 3);
	const b = E.restore(JSON.parse(J(E.snapshot(a))));
	run(a, 'right', 120); run(b, 'right', 120);
	A(b.shots.length === a.shots.length && hashJSON(E.snapshot(a)) === hashJSON(E.snapshot(b)), 'saved with a bolt in the air, it plays on the same');
}
A.done();
