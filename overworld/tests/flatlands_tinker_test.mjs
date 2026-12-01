// flatlands_tinker_test.mjs — Flatlands' loose ends from stages 5 and 6 (owner, 2026-12-01): the Tinkerer, who
// makes one accessory of two (flatlands/js/tinker.js; Plans/FLATLANDS_PLAN.md sections 4 and 5), and the magma
// charm (section 3: emberite needs magma resistance to mine). Node only.
import { E, TL, IT, MV, world, word, run, checker, hashJSON, J, TS } from './flatlands_lib.mjs';

const A = checker(), K = TL.K, { ITEMS, COMBOS, TINKER, RECIPES } = E;
const have = (s, k) => IT.count(s.inv, k);
const flat = (rows) => E.newGame(1, { calm: 1, world: world(rows || ['..............................', '..............................', 'E.............................', '##############################']) });
const withTinkerer = () => { const s = flat(); s.folk.push({ k: 'tinkerer', hx: -1, hy: -1, x: s.p.x + TS, y: s.p.y, vy: 0, face: 1, hp: 100, safe: 0, away: 0, rest: 0 }, { k: 'trader', hx: -1, hy: -1, x: s.p.x + 2 * TS, y: s.p.y, vy: 0, face: 1, hp: 100, safe: 0, away: 0, rest: 0 }); s.talk = 0; return s; };

// ---------------------------------------------------------------- the Tinkerer comes
{
	const s = flat();
	A(E.FOLK.tinkerer && !E.FOLK.tinkerer.when(s), 'the Tinkerer does not come to one who has not been to the sunken tower');
	IT.give(s.inv, 'old_gear', 1);
	A(E.FOLK.tinkerer.when(s) && ITEMS.old_gear.token === 1, 'carry an old gear and the Tinkerer will come looking for a home');
	const LT = await import('../../flatlands/js/loot.js');
	A(LT.TABLES.tower.some(([k, lo, hi, chance]) => k === 'old_gear' && lo >= 1 && chance === 100), 'the sunken tower\'s chest always holds one');
}
// ---------------------------------------------------------------- two made one
{
	A(COMBOS.length === 3 && COMBOS.every((c) => ITEMS[c.a].acc && ITEMS[c.b].acc && ITEMS[c.out].acc === ITEMS[c.a].acc + '+' + ITEMS[c.b].acc && J(ITEMS[c.out].of) === J([c.a, c.b])), 'three combinations, each an accessory that names what both of its parts do: ' + COMBOS.map((c) => ITEMS[c.out].name).join(', '));
	A(COMBOS[0].out === 'stormstriders' && E.comboOf('dash_boots', 'swift_boots') === 0 && E.comboOf('swift_boots', 'dash_boots') === 0 && E.comboOf('swift_boots', 'cloud_jar') === -1, 'dash boots and swift boots make stormstriders, in either order (the list only grows at its end)');
	const s = withTinkerer(); s.inv[20] = { k: 'swift_boots', n: 1 }; s.inv[21] = { k: 'dash_boots', n: 1 }; s.inv[22] = { k: 'cloud_jar', n: 1 };
	A(J(E.combosIn(s)) === J([{ i: 0, slotA: 20, slotB: 21 }]), 'what the pack holds can make one of them');
	E.step(s, E.act(E.OPS.COMBINE, 20, 21));
	A(s.inv[20].k === 'swift_boots' && have(s, 'stormstriders') === 0, 'without ' + TINKER.COST + ' coins nothing is made');
	IT.give(s.inv, 'coin', TINKER.COST * 2);
	s.talk = 1; E.step(s, E.act(E.OPS.COMBINE, 20, 21));
	A(have(s, 'stormstriders') === 0 && have(s, 'coin') === TINKER.COST * 2, 'the Trader does not do it');
	s.talk = 0; E.step(s, E.act(E.OPS.COMBINE, 20, 22));
	A(have(s, 'coin') === TINKER.COST * 2 && s.inv[22].k === 'cloud_jar', 'two that do not go together are left alone');
	E.step(s, E.act(E.OPS.COMBINE, 21, 20));
	A(s.inv[21] && s.inv[21].k === 'stormstriders' && s.inv[20] === null && have(s, 'coin') === TINKER.COST && s.stats.combined === 1, 'the Tinkerer makes stormstriders of the two, for ' + TINKER.COST + ' coins: one thing where there were two');
	E.step(s, E.act(E.OPS.COMBINE, 21, 21)); E.step(s, E.act(E.OPS.COMBINE, 21, 45)); E.step(s, E.act(E.OPS.COMBINE, E.SLOT.EQUIP + 3, 21));
	A(have(s, 'coin') === TINKER.COST && have(s, 'stormstriders') === 1, 'a thing with itself, with an empty slot, or with what is worn: nothing');
	// worn, it does what both did, in one slot
	E.step(s, E.act(E.OPS.MOVE, 21, E.SLOT.EQUIP + 3));
	const g = E.gearOf(s);
	A(s.equip[3] && s.equip[3].k === 'stormstriders' && g.swift === 1 && g.dash === 1 && !g.jump2, 'worn in one slot, stormstriders are swift boots and dash boots both');
	const speed = (kit) => { const q = flat(); kit.forEach((k, i) => { q.equip[3 + i] = { k, n: 1 }; }); run(q, 'right', 90); return q.p.vx; };
	A(speed(['stormstriders']) === speed(['swift_boots', 'dash_boots']) && speed(['stormstriders']) > speed([]), 'you run as fast in them as in the two they were made of');
	const sky = (kit) => { const q = E.newGame(1, { calm: 1, world: world(Array.from({ length: 30 }, (_, y) => (y === 29 ? '#'.repeat(10) : y === 28 ? '....E.....' : '..........'))) }); kit.forEach((k, i) => { q.equip[3 + i] = { k, n: 1 }; }); run(q, '', 5); const y0 = q.p.y; let top = y0; for (let i = 0; i < 200; i++) { E.step(q, word(q, i % 40 < 20 ? 'jump' : '')); top = Math.min(top, q.p.y); } return y0 - top; };
	A(sky(['skyhoppers']) === sky(['cloud_jar', 'spring_anklet']) && sky(['skyhoppers']) > sky(['spring_anklet']), 'skyhoppers jump as a cloud in a jar and a spring anklet together');
	// the tape
	const a = withTinkerer(); a.inv[20] = { k: 'floaty_cape', n: 1 }; a.inv[21] = { k: 'lantern_pendant', n: 1 }; IT.give(a.inv, 'coin', 100);
	const b = E.restore(JSON.parse(J(E.snapshot(a))));
	for (const w of [E.act(E.OPS.COMBINE, 20, 21), 0]) { E.step(a, w); E.step(b, w); }
	A(have(a, 'glowcape') === 1 && hashJSON(E.snapshot(a)) === hashJSON(E.snapshot(b)), 'combining is in the tape: after a load the same words give the same glowcape');
}
// ---------------------------------------------------------------- the magma charm
{
	const r = RECIPES.find((q) => q.out === 'magma_charm');
	A(r && r.at === 'anvil' && r.need.some(([k]) => k === 'glassrock') && ITEMS.magma_charm.acc === 'magma', 'a magma charm is made at the anvil (' + r.need.map(([k, n]) => n + ' ' + k).join(', ') + '): glassrock is what water makes of magma');
	const burn = (charm) => { const s = flat(['......', '......', 'E.....', '#mmmm#', '######']); if (charm) s.equip[3] = { k: 'magma_charm', n: 1 }; s.hp = s.hpMax = 300; s.p.x = 2 * TS; s.p.y = 3 * TS - MV.M.H + 8 * 256; run(s, '', E.V.MAGMA_EVERY * 4); return 300 - s.hp; };
	const bare = burn(false), charmed = burn(true);
	A(bare > 0 && charmed > 0 && charmed * 4 <= bare + 3 && charmed * 4 >= bare - 20, 'standing in magma: ' + bare + ' health lost without the charm, ' + charmed + ' with it (a quarter)', J([bare, charmed]));
	const mine = (charm) => { const s = flat(); E.setTile(s, 1, 2, K.emberite); s.inv[0] = { k: 'pick_moon', n: 1 }; E.step(s, word(s, '', null, 1)); if (charm) s.equip[3] = { k: 'magma_charm', n: 1 }; run(s, 'use', 200, { tx: 1, ty: 2 }); return { got: have(s, 'emberite'), told: s.fx.some((e) => /Too hot to mine/.test(e.text)), there: (s.tiles.get(1, 2) & 255) === K.emberite }; };
	const no = mine(false), yes = mine(true);
	A(no.got === 0 && no.there && yes.got === 1 && !yes.there, 'emberite is too hot to mine without it, and is mined with it');
	const s = flat(); E.setTile(s, 1, 2, K.emberite); s.inv[0] = { k: 'pick_moon', n: 1 }; E.step(s, word(s, '', null, 1)); E.step(s, word(s, '', { tx: 1, ty: 2 })); E.step(s, word(s, 'use', { tx: 1, ty: 2 }));
	A(s.fx.some((e) => /Too hot to mine without a magma charm/.test(e.text)), 'and it says why');
	const iron = flat(); E.setTile(iron, 1, 2, K.ironbark); iron.inv[0] = { k: 'pick_moon', n: 1 }; E.step(iron, word(iron, '', null, 1)); run(iron, 'use', 120, { tx: 1, ty: 2 });
	A(have(iron, 'ironbark') === 1, 'other ore is mined as before');
}
A.done();
