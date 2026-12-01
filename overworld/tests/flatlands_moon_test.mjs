// flatlands_moon_test.mjs — Flatlands stage 6, part 1: what beating the Bramble Hart opens (Plans/FLATLANDS_PLAN.md
// section 3: "the Smith moves in; moonsilver shows up in the Underdeep"), and the moonsilver tier of gear.
// Node only.
import { E, TL, IT, WD, world, word, run, pick, checker, hashJSON, J, TS, KINDS } from './flatlands_lib.mjs';

const A = checker(), K = TL.K, { HART, M, N, RECIPES, ITEMS } = E;
const have = (s, k) => IT.count(s.inv, k);
const countKind = (s, k) => { let n = 0; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if ((s.tiles.get(x, y) & 255) === k) n++; return n; };

// ---------------------------------------------------------------- where it shows
{
	const w = WD.makeWorld(1), cells = E.moonsilverCells(w), again = E.moonsilverCells(WD.makeWorld(1));
	A(cells.length >= 600 && J([...cells]) === J([...again]), 'the seed says where moonsilver will show: ' + cells.length + ' cells, the same every time');
	A([...cells].every((c) => { const x = c % w.w, y = (c - x) / w.w; return w.tiles[c] === K.stone && WD.layerAt(w, x, y) === 'underdeep'; }), 'all of it in the Underdeep\'s stone');
	let inBase = 0; for (let i = 0; i < w.tiles.length; i++) if ((w.tiles[i] & 255) === K.moonsilver) inBase++;
	A(inBase === 0 && J([...E.moonsilverCells(WD.makeWorld(2))]) !== J([...cells]), 'none of it is in the world as it is made, and another seed has it elsewhere');
}
// ---------------------------------------------------------------- the Hart beaten: it is there
{
	const s = E.newGame(1, { calm: 1 }), cells = E.moonsilverCells(s.world);
	run(s, '', 30);
	// (a stone of one vein is mined out before the day comes, and the chunk of another is changed)
	const c0 = cells[0], x0 = c0 % s.w, y0 = (c0 - x0) / s.w, c1 = cells[cells.length - 1], x1 = c1 % s.w, y1 = (c1 - x1) / s.w;
	E.setTile(s, x0, y0, 0); E.setTile(s, x1 + 1, y1, K.plank);
	const size0 = J(E.snapshot(s)).length;
	A(countKind(s, K.moonsilver) === 0 && s.moon === 0, 'before the Hart is beaten there is none');
	s.beaten.hart = 1; run(s, '', 1);
	const n = countKind(s, K.moonsilver);
	A(s.moon === 1 && n === cells.length - 1 && s.tiles.get(x0, y0) === 0 && (s.tiles.get(x1, y1) & 255) === K.moonsilver && s.fx.some((e) => /Moonsilver glints/.test(e.text)), 'the Hart beaten, moonsilver shows in every cell of it that is still stone (' + n + '), and it is told', J([n, cells.length]));
	const size1 = J(E.snapshot(s)).length;
	A(size1 < size0 + 400, 'and the save is no bigger for it: ' + size0 + ' to ' + size1 + ' characters (it is laid over the seed\'s world again on a load)');
	// saved and loaded: the same world, cell for cell
	const b = E.restore(JSON.parse(J(E.snapshot(s))));
	A(b.tiles.hash() === s.tiles.hash() && countKind(b, K.moonsilver) === n && b.tiles.get(x0, y0) === 0, 'saved and loaded, the world is the same cell for cell (the mined cell stays mined)');
	run(s, 'right', 300); run(b, 'right', 300);
	A(hashJSON(E.snapshot(s)) === hashJSON(E.snapshot(b)), 'and plays on the same');
	// mining a vein, then a save: still the same
	E.breakTile(s, x1, y1);
	const c = E.restore(JSON.parse(J(E.snapshot(s))));
	A(have(s, 'moonsilver') === 1 && c.tiles.get(x1, y1) === 0 && c.tiles.hash() === s.tiles.hash(), 'a vein mined stays mined through a save');
	// a save from before this was built: the Hart already beaten
	const old = E.snapshot(E.newGame(1, { calm: 1 })); old.beaten = { hart: 1 }; delete old.moon;
	const o = E.restore(old); run(o, '', 1);
	A(o.moon === 1 && countKind(o, K.moonsilver) === cells.length, 'a save made before this, with the Hart beaten, gets its moonsilver on the first tick');
	const custom = E.newGame(1, { calm: 1, world: world(['....', 'E...', '####']) }); custom.beaten.hart = 1; run(custom, '', 2);
	A(custom.moon === 1 && countKind(custom, K.moonsilver) === 0, 'a hand-made world has none to show, and nothing breaks');
}
// ---------------------------------------------------------------- the tier: what mines it, and what it makes
{
	const mine = (tool) => { const s = E.newGame(1, { calm: 1, world: world(['.....', 'E....', '#####']) }); E.setTile(s, 1, 1, K.moonsilver); IT.give(s.inv, tool, 1); pick(s, tool); run(s, 'use', 120, { tx: 1, ty: 1 }); return have(s, 'moonsilver'); };
	A(mine('pick_copper') === 0 && mine('pick_iron') === 1, 'a copperleaf pick does not break moonsilver; an ironbark pick does');
	A(ITEMS.pick_moon.tier === 3 && KINDS[K.emberite].tier === 3 && ITEMS.pick_moon.power > ITEMS.pick_iron.power, 'the moonsilver pick breaks emberite, and works faster');
	const made = (k) => RECIPES.find((r) => r.out === k);
	A(['moon_bar', 'pick_moon', 'sword_moon', 'spear_moon', 'thornlash', 'bow_moon', 'arrow_moon', 'moon_helm', 'moon_chest', 'moon_legs'].every((k) => made(k)) && made('moon_bar').at === 'furnace' && made('thornlash').need.some(([k]) => k === 'hart_antler') && made('bow_moon').need.some(([k]) => k === 'hart_antler'), 'ten things are made of it: bars at the furnace, the rest at the anvil; the Hart\'s antlers go into the thornlash and the bow');
	A(ITEMS.sword_moon.dmg > ITEMS.sword_iron.dmg && ITEMS.bow_moon.dmg > ITEMS.bow_iron.dmg && ITEMS.arrow_moon.dmg > ITEMS.arrow_iron.dmg && ITEMS.thornlash.dmg > ITEMS.sword_moon.dmg, 'each is better than its ironbark kind; the thornlash hits hardest');
	const s = E.newGame(1, { calm: 1, world: world(['.....', 'E....', '#####']) });
	['moon_helm', 'moon_chest', 'moon_legs'].forEach((k, i) => { s.equip[i] = { k, n: 1 }; });
	A(E.defence(s) === 4 + 6 + 4 + IT.SET_BONUS.moon && E.defence(s) > 13, 'the moonsilver set worn whole: ' + E.defence(s) + ' defence (ironbark is 13)');
	// from ore to a sword, through the pack's words
	E.setTile(s, 2, 1, K.furnace); E.setTile(s, 3, 1, K.anvil); IT.give(s.inv, 'moonsilver', 32);
	E.step(s, E.act(E.OPS.CRAFT, RECIPES.indexOf(made('moon_bar')), 8)); E.step(s, E.act(E.OPS.CRAFT, RECIPES.indexOf(made('sword_moon')), 1));
	A(have(s, 'sword_moon') === 1 && have(s, 'moon_bar') === 0 && have(s, 'moonsilver') === 0, '32 ore make 8 bars at the furnace, and 8 bars a sword at the anvil');
}
// ---------------------------------------------------------------- the Smith
{
	// two furnished houses side by side (as flatlands_npc_test's town)
	const rows = []; for (let y = 0; y < 10; y++) { let r = ''; for (let i = 0; i < 2; i++) r += y < 2 ? '..............' : y === 2 || y === 9 ? '.############.' : '.#' + (y === 8 && i === 0 ? 'E' : '+') + '+++++++++#.'; rows.push(r); }
	const s = E.newGame(1, { world: world(rows), calm: 1 });
	E.setWall(s, 2, 8, TL.WL.stone);
	for (let i = 0; i < 2; i++) { const x = 14 * i; E.setTile(s, x + 1, 7, K.door); E.setTile(s, x + 1, 8, K.door); E.setTile(s, x + 5, 4, K.torch); E.setTile(s, x + 4, 8, K.table); E.setTile(s, x + 6, 8, K.chair); }
	run(s, '', N.LOOK * 3);
	A(s.folk.map((f) => f.k).join() === 'wayfarer' && !s.met.smith, 'while the Hart stands the Smith does not come, a free home or not');
	s.beaten.hart = 1;
	run(s, '', N.LOOK);
	const smith = s.folk.find((f) => f.k === 'smith');
	A(smith && Math.floor(smith.x / TS / 14) === 1 && s.fx.some((e) => /The Smith has moved in/.test(e.text)), 'the Hart beaten, the Smith moves into the free home, and it is told');
	const stock = E.STOCK.filter((q) => q.who === 'smith');
	A(J(stock.map((q) => q.k)) === J(['arrow_copper', 'arrow_iron', 'pebble', 'chain']) && E.trades('smith') && stock.every((q) => q.price > E.WORTH[q.k]), 'the Smith sells arrows, pebbles and chain, each for more than it sells back for');
	s.talk = s.folk.indexOf(smith); IT.give(s.inv, 'coin', 40);
	E.step(s, E.act(E.OPS.BUY, E.STOCK.findIndex((q) => q.who === 'smith' && q.k === 'arrow_iron'), 5));
	A(have(s, 'arrow_iron') === 5 && have(s, 'coin') === 0, 'talking to the Smith: 5 ironbark arrows for 40 coins');
	s.stats.crafted = 5; IT.give(s.inv, 'pick_iron', 1); s.met.trader = 1; for (const k of ['a', 'b', 'c', 'd', 'e']) s.herbs[k] = 1;
	A(/moonsilver/.test(E.tip(s)), 'and the Wayfarer, to one who has an ironbark pick and has met the others, speaks of moonsilver', E.tip(s));
}
// ---------------------------------------------------------------- with the right gear it wins sooner
{
	function fight(sword, armour, hpMax) {
		const rows = []; for (let y = 0; y < 24; y++) rows.push(y < 20 ? '#' + (y === 19 ? '.'.repeat(49) + 'E' + '.'.repeat(48) : '.'.repeat(98)) + '#' : '#'.repeat(100));
		const s = E.newGame(1, { world: world(rows), calm: 1 });
		IT.give(s.inv, sword, 1); pick(s, sword);
		armour.forEach((k, i) => { s.equip[i] = { k, n: 1 }; });
		s.hpMax = hpMax; s.hp = hpMax;
		const m = E.callHart(s, E.spawnMob);
		let t = 0;
		for (; t < 60 * 60 * 6 && E.hartOf(s) && s.dead === 0; t++) {
			const dx = (m.x + HART.W * 128) - (s.p.x + M.W / 2), near = Math.abs(dx) < 46 * 256, side = dx < 0 ? -1 : 1, names = [];
			if (m.st === 'charge' || (m.st === 'wind' && m.cd < 8)) { if (Math.abs(dx) < 9 * TS) names.push('jump'); }
			else if (m.st === 'stun' || m.st === 'volley' || m.st === 'wind') { if (!near) names.push(side > 0 ? 'right' : 'left'); }
			else if (near) names.push(side > 0 ? 'left' : 'right');
			if (near || Math.abs(dx) < 60 * 256) names.push('use');
			E.step(s, word(s, names.join(' '), { ax: side * 30, ay: 0 }));
		}
		return { won: !E.hartOf(s) && s.dead === 0, secs: Math.round(t / 60), hp: s.hp };
	}
	const iron = fight('sword_iron', ['iron_helm', 'iron_chest', 'iron_legs'], 200), moon = fight('thornlash', ['moon_helm', 'moon_chest', 'moon_legs'], 200);
	console.log('    the same plain fighter against the Hart: ironbark ' + J(iron) + '; moonsilver and the thornlash ' + J(moon));
	A(iron.won && moon.won && moon.secs < iron.secs, 'in moonsilver, with the thornlash, the Hart falls sooner (' + moon.secs + ' s against ' + iron.secs + ' s)');
}
A.done();
