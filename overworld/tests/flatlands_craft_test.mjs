// flatlands_craft_test.mjs — Flatlands stage 2: the recipes (flatlands/js/craft.js, items.js, loot.js; Plans/
// FLATLANDS_PLAN.md stage 2: "a recipe-graph test: everything reachable"). Node only.
//   the graph   starting with a worn pick in a generated world, mining what that pick can break, crafting what can be
//               made, and so on: every item is reached, each station before what is made at it, each better pick
//               before the rock that asks for it. What is NOT reached is named, and is only what later stages bring.
//   the data    every recipe makes a real item from real items; none is listed twice; the list only grows at its end
//   crafting    a recipe needs its makings, its station near and room for what it makes; n at once; by hand anywhere
//   the climb   played through: wood -> workbench -> furnace -> bars -> anvil -> a copperleaf pick, which breaks ironbark
//   loot        a world's chest holds its table's things, the same for the same seed and place; every table's item is real
//   node overworld/tests/flatlands_craft_test.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { E, IT, TL, WD, K, KINDS, J, game, run, pick, word, kindAt, checker } from './flatlands_lib.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const imp = (f) => import(pathToFileURL(path.resolve(HERE, '../..', f)).href);
const { RECIPES, STATIONS } = await imp('flatlands/js/craft.js'), LT = await imp('flatlands/js/loot.js');
const A = checker(), { ITEMS } = IT;
const have = (s, k) => IT.count(s.inv, k), craft = (s, out, n = 1) => { const i = RECIPES.findIndex((r) => r.out === out); E.step(s, E.act(E.OPS.CRAFT, i, n)); return i; };

// ---------- the graph
{
	const w = WD.makeWorld(1), inWorld = new Set(); for (let i = 0; i < w.tiles.length; i++) inWorld.add(w.tiles[i] & 255);
	const got = new Set(['pick_worn', 'hammer_worn']), order = [];
	let tier = 0, grew = true; const firstAt = {};
	const add = (k, why) => { if (ITEMS[k] && !got.has(k)) { got.add(k); order.push(k); firstAt[k] = why; grew = true; } };
	for (const lines of Object.values(LT.TABLES)) for (const [k] of lines) if (!RECIPES.some((r) => r.out === k) && !KINDS.some((kk) => kk.drop === k)) add(k, 'loot');   // (what only chests hold)
	for (const q of E.STOCK) add(q.k, 'bought from the ' + q.who); add('hart_antler', 'left by the Bramble Hart'); add('wyrm_scale', 'left by the Ashen Wyrm'); add('dawnstone', 'mined once the world has turned'); for (const lines of Object.values(E.CATCH)) for (const [k] of lines) add(k, 'fished'); add('glassrock', 'made where water meets magma');
	const moonAt = () => { if (got.has('pick_iron') && got.has('hart_antler')) add('moonsilver', 'mined once the Hart is beaten, with an ironbark pick'); if (got.has('pick_moon')) add('blightsteel', 'left by the Blight Heart (which is not met before moonsilver)'); for (const c of E.COMBOS) if (got.has(c.a) && got.has(c.b)) add(c.out, 'combined by the Tinkerer'); };   // (it shows only then: engine.js layMoonsilver)   // (and what people sell)
	for (const m of Object.values(E.MOBS)) if (m.drop) add(m.drop[0], 'left by a ' + m.name);
	while (grew) {
		grew = false;
		for (const k of KINDS) if (k.id && inWorld.has(k.id) && k.tier <= tier && k.drop && k.key !== 'chest' && k.key !== 'heart') add(k.drop, 'mined with a tier ' + tier + ' pick');
		for (const r of RECIPES) if ((!r.at || got.has(r.at)) && r.need.every(([k]) => got.has(k))) add(r.out, 'crafted' + (r.at ? ' at the ' + r.at : ' by hand'));
		for (const k of got) if (ITEMS[k].tool === 'pick' && ITEMS[k].tier > tier) { tier = ITEMS[k].tier; grew = true; }
		moonAt();
	}
	const missing = Object.keys(ITEMS).filter((k) => !got.has(k)).sort();
	A(J(missing) === J([]), `the graph: from a worn pick, ${got.size} of ${Object.keys(ITEMS).length} items are reached; the rest are only what later stages bring`, J(missing));
	A(tier === 5 && order.indexOf('pick_moon') < order.indexOf('pick_blight') && order.indexOf('pick_moon') < order.indexOf('pick_ember') && order.indexOf('pick_iron') < order.indexOf('moonsilver') && order.indexOf('moonsilver') < order.indexOf('pick_moon') && order.indexOf('workbench') < order.indexOf('furnace') && order.indexOf('furnace') < order.indexOf('copper_bar') && order.indexOf('copper_bar') < order.indexOf('anvil') && order.indexOf('anvil') < order.indexOf('pick_copper') && order.indexOf('pick_copper') < order.indexOf('ironbark') && order.indexOf('ironbark') < order.indexOf('pick_iron') && order.indexOf('pick_iron') < order.indexOf('cinder'), 'the climb is in order: workbench, furnace, copperleaf bars, anvil, the copperleaf pick, ironbark, the ironbark pick, cinderrock; then moonsilver and its pick, then emberite and blightsteel and theirs');
	const unused = Object.keys(ITEMS).filter((k) => !ITEMS[k].later && !ITEMS[k].eat && !ITEMS[k].summon && !ITEMS[k].calls && !ITEMS[k].purify && !ITEMS[k].fish && !ITEMS[k].crate && !ITEMS[k].token && k !== 'bait' && !ITEMS[k].acc && !ITEMS[k].hook && !ITEMS[k].tool && !ITEMS[k].place && !ITEMS[k].wall && !ITEMS[k].weapon && !ITEMS[k].ammo && !ITEMS[k].armour && k !== 'coin' && !RECIPES.some((r) => r.need.some(([n]) => n === k)));
	A(unused.length === 0, 'nothing is carried for no reason: every item is used, set down, worn, shot, eaten, spent, or marked for a later stage', J(unused));
	A(!Object.values(ITEMS).some((i) => i.later) && RECIPES.some((r) => r.need.some(([k]) => k === 'dawnstone')), 'and nothing is left waiting for a later stage: dawnstone and what the Wyrm leaves are made into things');
}

// ---------- the data
{
	const outs = RECIPES.map((r) => r.out + '@' + r.at + ':' + J(r.need)), stations = new Set(RECIPES.map((r) => r.at));
	A(RECIPES.length >= 70 && new Set(outs).size === outs.length && RECIPES.every((r) => r.n >= 1 && r.need.length >= 1 && r.need.every(([k, n]) => ITEMS[k] && n >= 1 && k !== r.out) && ITEMS[r.out] && r.n <= ITEMS[r.out].max), `${RECIPES.length} recipes: each makes a real item from real items, none twice, none from itself`);
	A(J([...stations].sort()) === J(['', 'anvil', 'furnace', 'pot', 'workbench']) && STATIONS.every((st) => RECIPES.some((r) => r.out === st) && KINDS[K[st]].station === st) && KINDS[K.pot].station === 'pot' && E.STOCK.some((q) => q.k === 'pot' && q.who === 'herbalist'), 'made by hand, at the workbench, the furnace, the anvil or the brewing pot; each station is itself made (the pot is sold by the Herbalist) and is a tile that says so');
	A(RECIPES[0].out === 'torch' && RECIPES[2].out === 'workbench' && RECIPES[46].out === 'copper_bar', 'the list only grows at its end (a recipe\'s number is in the input tape): the first ones are where they were', J([RECIPES[0].out, RECIPES[2].out, RECIPES[46].out]));
	const armour = Object.values(ITEMS).filter((i) => i.armour), sets = [...new Set(armour.map((i) => i.set))];
	A(armour.length === 18 && sets.length === 6 && sets.every((st) => IT.ARMOUR_SLOTS.every((sl) => armour.some((i) => i.set === st && i.armour === sl)) && IT.SET_BONUS[st] > 0) && ['blade', 'bow'].every((wp) => Object.values(ITEMS).filter((i) => i.weapon === wp).length >= 4) && Object.values(ITEMS).filter((i) => i.weapon === 'bow').every((b) => Object.values(ITEMS).some((am) => am.ammo === b.ammo && am.key !== b.key && !am.weapon)), 'six sets of armour, each helm, chest and legs with a set bonus; blades and bows, and every bow has something to shoot');
}

// ---------- crafting
{
	const s = game(['..........', '..........', '.E........', '##########']);
	run(s, '', 2);
	craft(s, 'torch');
	A(have(s, 'torch') === 10, 'with no wood, no torches are made');
	IT.give(s.inv, 'wood', 30);
	craft(s, 'torch'); craft(s, 'platform', 3);
	A(have(s, 'torch') === 14 && have(s, 'platform') === 26 && have(s, 'wood') === 26 && s.stats.crafted === 10, 'by hand, anywhere: 1 wood makes 4 torches; a recipe is made n times at once');
	craft(s, 'chest');
	A(have(s, 'chest') === 0 && have(s, 'wood') === 26 && E.canCraft(s, RECIPES.findIndex((r) => r.out === 'chest')) === 0, 'a chest wants a workbench near: with none, nothing is made and nothing spent');
	craft(s, 'workbench'); pick(s, 'workbench'); run(s, 'use', 2, { tx: 4, ty: 2 });
	A(kindAt(s, 4, 2) === 'workbench' && E.nearStation(s, 'workbench') && !E.nearStation(s, 'anvil'), 'a workbench is made by hand and set down');
	craft(s, 'chest', 5);
	A(have(s, 'chest') === 2 && have(s, 'wood') === 0, 'asked for 5 chests with wood for 2: 2 are made');
	// no room for what it makes
	const full = game(['..........', '..........', '.E........', '##########']); run(full, '', 2);
	for (let i = 0; i < full.inv.length; i++) full.inv[i] = { k: 'pebble', n: 999 }; full.inv[0] = { k: 'wood', n: 5 };
	craft(full, 'platform');
	A(IT.count(full.inv, 'wood') === 5 && IT.count(full.inv, 'platform') === 0, 'no room in the pack: nothing is made and nothing spent');
	// walking away from the station
	const s2 = game(['....................', '....................', '.E..................', '####################']); run(s2, '', 2);
	IT.give(s2.inv, 'workbench', 1); IT.give(s2.inv, 'wood', 20); pick(s2, 'workbench'); run(s2, 'use', 2, { tx: 2, ty: 2 });
	const near = E.canCraft(s2, RECIPES.findIndex((r) => r.out === 'chair')); run(s2, 'right', 80);
	A(near === 5 && E.canCraft(s2, RECIPES.findIndex((r) => r.out === 'chair')) === 0, 'a station is in reach within 4 tiles, and not from across the room');
}

// ---------- the climb, played
{
	const s = game(['..............', '..............', '.E............', 'ccccccccccIIII', 'cccccccccc####', '##############']);
	run(s, '', 2);
	IT.give(s.inv, 'wood', 60); IT.give(s.inv, 'stone', 30);
	const put = (k, tx) => { pick(s, k); run(s, '', E.R.PLACE_EVERY); run(s, 'use', 2, { tx, ty: 2 }); };
	craft(s, 'workbench'); put('workbench', 3); craft(s, 'furnace'); put('furnace', 4);
	pick(s, 'pick_worn');
	const mine = (tx, ty) => { let n = 0; while (s.tiles.get(tx, ty) !== 0 && n < 400) { E.step(s, word(s, 'use', { tx, ty })); n++; } return n < 400; };
	while (E.bodyCentre(s.p).x < 8 * 16) run(s, 'right'); run(s, '', 30);
	const noIron = !mine(10, 3) && kindAt(s, 10, 3) === 'ironbark';
	while (E.bodyCentre(s.p).x > 3 * 16) run(s, 'left'); run(s, '', 30);
	IT.give(s.inv, 'copperleaf', 45);   // (30 for the pick's 10 bars, 15 for the anvil's 5)
	craft(s, 'copper_bar', 15); craft(s, 'anvil'); put('anvil', 5);
	const anvil = E.nearStation(s, 'anvil');
	craft(s, 'pick_copper');
	A(noIron && anvil && have(s, 'pick_copper') === 1 && have(s, 'copper_bar') === 0, 'the climb, played: a workbench, a furnace, 15 copperleaf bars, an anvil, the copperleaf pick', J([noIron, anvil, have(s, 'pick_copper'), have(s, 'copper_bar')]));
	pick(s, 'pick_copper'); while (E.bodyCentre(s.p).x < 8 * 16) run(s, 'right'); run(s, '', 30);
	A(mine(10, 3) && have(s, 'ironbark') === 1, 'and that pick breaks the ironbark the worn one could not');
}

// ---------- loot
{
	const a = LT.rollChest(77, 1234, 'cave'), b = LT.rollChest(77, 1234, 'cave'), c = LT.rollChest(77, 1235, 'cave'), d = LT.rollChest(78, 1234, 'cave');
	A(J(a) === J(b) && J(a) !== J(c) && J(a) !== J(d) && a.length === IT.CHEST_SLOTS && IT.count(a, 'coin') >= 10, 'loot: a chest\'s contents come from the seed and its place: the same each time, another chest another');
	const seen = {}; let bad = 0;
	for (const [name, lines] of Object.entries(LT.TABLES)) for (let i = 0; i < 300; i++) { const slots = LT.rollChest(5, i * 7 + 1, name); for (const st of slots) if (st) { seen[name] = seen[name] || new Set(); seen[name].add(st.k); const line = lines.find((l) => l[0] === st.k); if (!line || st.n < line[1] || st.n > line[2] || !ITEMS[st.k]) bad++; } }
	A(bad === 0 && Object.entries(LT.TABLES).every(([name, lines]) => lines.every(([k]) => seen[name].has(k))) && J(Object.keys(LT.TABLES).sort()) === J(['ash', 'cave', 'deep', 'ruin', 'sky', 'tower']), 'every table gives each of its things, in its own numbers; there is a table for every kind of chest the world places');
	// a chest of the world, opened
	const s = E.newGame(4242), ch = s.world.chests.find((q) => q.table === 'cave'), cell = ch.y * s.w + ch.x;
	const slots = E.chestAt(s, cell);
	A(J(slots) === J(LT.rollChest(4242, cell, 'cave')) && slots.some((st) => st), 'a chest the generator placed holds its table\'s roll');
}

A.done();
