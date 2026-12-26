// flatlands_pets_test.mjs — Flatlands stage 6, part 4: the Summoning style (flatlands/js/pets.js;
// Plans/FLATLANDS_PLAN.md section 4: "rods that call familiars; familiars fight beside you and count against a
// familiar limit"). Node only.
import { E, IT, world, word, run, checker, hashJSON, J, TS } from './flatlands_lib.mjs';

const A = checker(), { ITEMS, RECIPES, PETS, PET, M } = E;
const flat = (rows) => E.newGame(1, { calm: 1, world: world(rows || ['........................................', '........................................', '........................................', '........................................', 'E.......................................', '########################################']) });
const hold = (s, k) => { s.inv[0] = { k, n: 1 }; E.step(s, word(s, '', null, 1)); };
const use = (s) => { E.step(s, word(s, '')); E.step(s, word(s, 'use')); E.step(s, word(s, '')); };
const gap = (s, q) => Math.abs(q.x - s.p.x) / TS;

{
	const rods = Object.values(ITEMS).filter((i) => i.calls);
	A(rods.length === Object.keys(PETS).length && rods.length === 3 && rods.every((i) => PETS[i.calls] && i.mana > 0 && RECIPES.some((r) => r.out === i.key)) && PETS.moonmoth.dmg > PETS.mossling.dmg && PETS.wyrmling.dmg > PETS.moonmoth.dmg, 'three rods, each made, each calling its familiar for mana: ' + rods.map((i) => i.name + ' (' + i.mana + ' mana, ' + PETS[i.calls].dmg + ' a blow)').join(', '));
}
// ---------------------------------------------------------------- calling
{
	const s = flat(); hold(s, 'rod_moss');
	use(s);
	A(s.pets.length === 1 && s.pets[0].k === 'mossling' && s.mana === 20 - ITEMS.rod_moss.mana && IT.count(s.inv, 'rod_moss') === 1 && s.fx.some((e) => /mossling comes/.test(e.text)), 'Use with a rod: its familiar is at your side, the mana is spent, the rod is kept, and it is told');
	use(s);
	A(s.pets.length === PET.LIMIT && s.mana === 20 - 2 * ITEMS.rod_moss.mana, 'called again: still ' + PET.LIMIT + ' (the limit); the older one has gone');
	use(s);
	A(s.pets.length === 1 && s.mana < ITEMS.rod_moss.mana && s.fx.some((e) => e.text === 'No mana'), 'with no mana left, nothing is called');
	// it keeps near you
	s.mana = 0; run(s, 'right', 240); run(s, '', 40);
	A(gap(s, s.pets[0]) < PET.NEAR + 2 && Math.abs((s.pets[0].y + PETS.mossling.h * 256) / TS - 5) < 0.07, 'you walk 240 ticks: the mossling has come along, on the ground (' + gap(s, s.pets[0]).toFixed(1) + ' tiles off)');
	s.p.x = 2 * TS; run(s, '', 2);
	const far = flat(); hold(far, 'rod_moth'); far.mana = 99; far.manaMax = 99; use(far);
	far.pets[0].x = far.p.x + (PET.FAR + 3) * TS; run(far, '', 2);
	A(gap(far, far.pets[0]) < 1, 'left more than ' + PET.FAR + ' tiles behind, it is at your side again');
}
// ---------------------------------------------------------------- fighting
{
	const fight = (rod, mobAt = 9) => {
		const s = flat(); hold(s, rod); s.mana = s.manaMax = 99; use(s);
		const m = E.spawnMob(s, 'deepgrub', mobAt, 4); m.hp = 400;
		let first = -1, blows = 0, last = 400;
		for (let i = 0; i < 600; i++) { m.vx = 0; m.x = mobAt * TS; s.hp = s.hpMax; E.step(s, 0); if (m.hp < last) { blows++; last = m.hp; if (first < 0) first = i; } }
		return { first, blows, each: (400 - m.hp) / Math.max(1, blows), slain0: s.stats.slain, s, m };
	};
	const moss = fight('rod_moss'), moth = fight('rod_moth');
	A(moss.first > 0 && moss.first < 120 && moss.blows >= 10, 'a creature 9 tiles off: the mossling goes for it and strikes within ' + moss.first + ' ticks, then again and again (' + moss.blows + ' blows in 10 s)');
	A(moss.each >= PETS.mossling.dmg - E.MOBS.deepgrub.def && moth.each >= PETS.moonmoth.dmg - E.MOBS.deepgrub.def && moth.each > moss.each, 'each blow is the familiar\'s damage, less the creature\'s hide: ' + moss.each.toFixed(1) + ' for the mossling, ' + moth.each.toFixed(1) + ' for the moonmoth');
	A(moss.blows <= Math.ceil(600 / PET.EVERY) + 1, 'never sooner than ' + PET.EVERY + ' ticks apart');
	// a creature out of sight of you is left alone
	const idle = fight('rod_moss', 30);
	A(idle.blows === 0 && gap(idle.s, idle.s.pets[0]) < PET.NEAR + 2, 'a creature more than ' + PET.SEES + ' tiles from you is left alone: the familiar stays by you');
	// the moth flies to what the mossling can not reach
	const up = (rod) => { const s = flat(); hold(s, rod); s.mana = s.manaMax = 99; use(s); const m = E.spawnMob(s, 'flitter', 11, 0); m.hp = 300; for (let i = 0; i < 400; i++) { m.x = 11 * TS; m.y = 4 * 256; m.vx = 0; m.vy = 0; s.hp = s.hpMax; E.step(s, 0); } return 300 - m.hp; };
	A(up('rod_moth') > 0 && up('rod_moss') === 0, 'a creature in the air four tiles up: the moonmoth flies to it, the mossling can not reach');
	// it kills, and the kill is yours
	const k = flat(); hold(k, 'rod_moth'); k.mana = k.manaMax = 99; use(k); const g = E.spawnMob(k, 'mossback', 6, 4);
	for (let i = 0; i < 600 && k.mobs.length; i++) { g.vx = 0; k.hp = k.hpMax; E.step(k, 0); }
	A(k.mobs.length === 0 && k.stats.slain === 1 && k.drops.some((d) => d.k === 'coin'), 'a creature it brings down counts as slain, and leaves its coins');
}
// ---------------------------------------------------------------- the Wyrm's scales: the wyrmling, the collar, the flail
{
	const need = (k) => RECIPES.find((r) => r.out === k).need, made = ['rod_wyrm', 'wyrm_collar', 'wyrmlash'], scales = made.reduce((n, k) => n + need(k).find(([i]) => i === 'wyrm_scale')[1], 0);
	A(scales <= E.WYRM.SCALES && made.every((k) => need(k).some(([i]) => i === 'dawn_bar')) && need('dawn_bar').some(([i]) => i === 'dawnstone') && !ITEMS.wyrm_scale.later, 'one Wyrm leaves enough scales for all three things made of them (' + scales + ' of ' + E.WYRM.SCALES + '), each with dawnstone bars');
	A(ITEMS.wyrmlash.dmg > Math.max(...Object.values(ITEMS).filter((i) => i.weapon === 'blade' && i.key !== 'wyrmlash').map((i) => i.dmg)), 'the wyrmlash is the hardest blade there is (' + ITEMS.wyrmlash.dmg + ')');
	const s = flat(); s.mana = s.manaMax = 200; hold(s, 'rod_wyrm'); use(s); use(s);
	A(s.pets.length === PET.LIMIT && s.pets[0].k === 'wyrmling', 'without the collar: one wyrmling');
	s.equip[4] = { k: 'wyrm_collar', n: 1 }; use(s); hold(s, 'rod_moss'); use(s); use(s);
	A(s.pets.length === PET.LIMIT + 1 && s.pets.every((q) => q.k === 'mossling'), 'with it on: two at a time, and the oldest goes when a third is called', J(s.pets.map((q) => q.k)));
	const b = E.restore(JSON.parse(J(E.snapshot(s)))); run(s, 'right', 120); run(b, 'right', 120);
	A(b.pets.length === 2 && hashJSON(E.snapshot(s)) === hashJSON(E.snapshot(b)) && Math.abs(s.pets[0].x - s.pets[1].x) > 4 * 256, 'both are kept through a save, and walk a little apart');
	const pair = (n) => { const f = flat(); f.mana = f.manaMax = 200; hold(f, 'rod_wyrm'); if (n > 1) f.equip[3] = { k: 'wyrm_collar', n: 1 }; for (let i = 0; i < n; i++) use(f); const m = E.spawnMob(f, 'deepgrub', 9, 4); m.hp = 5000; for (let i = 0; i < 600; i++) { m.vx = 0; m.x = 9 * TS; f.hp = f.hpMax; E.step(f, 0); } return 5000 - m.hp; };
	const one = pair(1), two = pair(2);
	A(one > 100 && two > one * 1.6, 'two of them strike for more than one does (' + one + ' and ' + two + ' in 10 s)');
	s.equip[4] = null; E.step(s, 0);
	A(s.pets.length === PET.LIMIT, 'taken off, one goes at once');
}
// ---------------------------------------------------------------- it goes when you fall; it is saved
{
	const s = flat(); hold(s, 'rod_moss'); use(s);
	const b = E.restore(JSON.parse(J(E.snapshot(s))));
	run(s, 'right', 200); run(b, 'right', 200);
	A(b.pets.length === 1 && hashJSON(E.snapshot(s)) === hashJSON(E.snapshot(b)), 'a familiar is kept through a save, and plays on the same');
	const old = E.snapshot(s); delete old.pets;
	A(E.restore(old).pets.length === 0, 'a save from before familiars loads');
	E.hurt(s, 9999, 'were tested', 0, true); run(s, '', 2);
	A(s.dead > 0 && s.pets.length === 0, 'when you fall, it goes');
}
A.done();
