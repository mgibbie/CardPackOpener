// descent_mines2_test.mjs — the Crystal Mines' carts on their rails, and digging gems (rules 25; descent/js/mines.js). Node.
//   * Door gets you in a cart; left and right roll it, faster than a run; it coasts to a stop; it can not leave its rail
//   * Jump gets you out, and the cart stays; at speed it knocks a creature out of its way
//   * a cart does not come down with you to the next level
//   * the sword chips a gem vein: 3 blows and it breaks, a gem falls out; not before rules 25
//   * a rules-25 Mines level has rails and carts, always finishable; rules 24's lasers are where they were
//   node overworld/tests/descent_mines2_test.mjs
import { E, MV, TH, SUB, TS, J, run, world, of, checker } from './descent_lib.mjs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const imp = (p) => import(pathToFileURL(path.resolve(path.dirname(fileURLToPath(import.meta.url)), p)).href);
const TL = await imp('../../descent/js/tiles.js'), MI = await imp('../../descent/js/mines.js'), G = await imp('../../descent/js/gen2.js'), G1 = await imp('../../descent/js/gen.js');
const A = checker();
/** A room with a rail along row 9 from x 3 to x 30, a cart at x 3. */
function yard() {
	const s = world(['#'.repeat(40), ...Array.from({ length: 8 }, () => '#' + '.'.repeat(38) + '#'), '#E' + '.'.repeat(37) + '#', '#'.repeat(40)]);
	s.lvl.area = 'crystal';
	s.mines = { lasers: [], weak: [], rails: [{ y: 9, x0: 3, x1: 30 }] };
	const cart = TH.addThing(s, 'cart', 3 * TS + 8 * SUB, 10 * TS, 0, { var: 0 });
	Object.assign(s.p, MV.makePlayer(3, 9), { mode: 'ground', hp: 9 }); run(s, '', 3);
	return [s, cart];
}
A(E.RULES_REV >= 25 && E.MINES2_REV === 25, 'rules 25');
{
	const [s, cart] = yard();
	run(s, 'door'); run(s, '');
	A(s.p.mount === cart.id, 'Door gets you in the cart');
	let top = 0; for (let i = 0; i < 60; i++) { run(s, 'right'); top = Math.max(top, Math.abs(s.p.vx)); }
	A(top >= MI.MC.CART - 1 && top > MV.M.RUN, `left and right roll it, faster than you run (${top} against ${MV.M.RUN})`);
	run(s, 'right', 200);
	A(s.p.x <= 30 * TS + TS - MV.M.W && s.p.x >= 29 * TS && cart.x >= 29 * TS - 8 * SUB, 'it can not leave its rail: it stops at the end', [s.p.x / TS, cart.x / TS]);
	run(s, 'left', 30); run(s, '', 3); const v0 = Math.abs(s.p.vx), x0 = s.p.x; let n = 0; while (s.p.vx !== 0 && n < 400) { run(s, ''); n++; }
	A(v0 > 300 && n > 30 && s.p.x < x0, 'let go and it coasts to a stop', [v0, n]);
	const cx = cart.x; run(s, 'jump'); run(s, '', 30);
	A(!s.p.mount && Math.abs(cart.x - cx) < TS, 'Jump gets you out, and the cart stays on its rail');
}
{
	const [s, cart] = yard();
	run(s, 'door'); run(s, '');
	const rat = TH.addThing(s, 'rat', 20 * TS, 10 * TS, 0, {}); rat.face = -1;
	for (let i = 0; i < 80; i++) run(s, 'right');
	A(rat.dead || rat.stun > 0 || rat.vy < 0 || Math.abs(rat.x - 20 * TS) > 3 * TS, 'at speed it knocks a creature out of its way', [rat.hp, rat.stun]);
	void cart;
}
{
	// a cart does not come down with you
	const [s, cart] = yard(); run(s, 'door'); run(s, '');
	s.lvl.exit = { x: 3, y: 9 }; const lvl0 = s.level;
	run(s, 'door'); run(s, '', 3);
	A(s.level === lvl0 + 1 && !s.p.mount && !s.things.some((t) => t.k === 'strider') && !(s.p.mount && s.things.find((t) => t.id === s.p.mount && t.k === 'strider')), 'a cart does not come down with you to the next level (no cart, and no strider, on the next level)');
	void cart;
}
{
	// digging a gem vein
	const dig = (rev, blows) => {
		const s = world(['#'.repeat(20), '#E.................#', '#####$##############', '#'.repeat(20)]);
		s.rev = rev; s.lvl.area = 'crystal'; s.mines = { lasers: [], weak: [] };
		s.grids[0].set(6, 1, TL.GOLD);
		Object.assign(s.p, MV.makePlayer(5, 1), { mode: 'ground', face: 1 }); run(s, '', 3);
		for (let b = 0; b < blows; b++) { run(s, 'swing'); run(s, '', 30); }
		return s;
	};
	const two = dig(25, 2), three = dig(25, 3), old = dig(24, 3);
	A(two.grids[0].get(6, 1) === TL.GOLD && two.mines.cracks && two.mines.cracks['6,1'] === 2, 'the sword chips a gem vein: two blows crack it');
	const gem = of(three, 'gold').find((g) => g.val === MI.MC.GEM);
	A(three.grids[0].get(6, 1) === TL.EMPTY && gem, `three blows break it, and a gem (${MI.MC.GEM}) falls out`);
	A(old.grids[0].get(6, 1) === TL.GOLD && !(old.mines.cracks && old.mines.cracks['6,1']), 'not before rules 25');
	const back = E.restore(JSON.parse(J(E.snapshot(two))));
	A(J(back.mines.cracks) === J(two.mines.cracks), 'a save keeps the cracks');
}
{
	let fin = 0, rails = 0, carts = 0, same = 0;
	for (let seed = 1; seed <= 120; seed++) {
		const a = 1 + (seed % 3), base = MI.minify(G.makeLevel2(seed, 15 + a, 'crystal', { areaLevel: a, areaLevels: 3, rev: 13 }), seed, 15 + a), before = J(base.mines.lasers);
		const lv = MI.railify(base, seed, 15 + a);
		if (J(lv.mines.lasers) === before) same++;
		const hot = new Set(lv.liquids.filter((q) => q.k === 1).map((q) => q.x + ',' + q.y));
		if (G1.reach(lv.front, lv.entrance.x, lv.entrance.y, hot).on(lv.exit.x, lv.exit.y)) fin++;
		rails += lv.mines.rails.length; carts += lv.things.filter((t) => t.k === 'cart').length;
	}
	A(fin === 120 && rails > 150 && carts > 120 && same === 120, `rules-25 Mines: rails (${rails}) and carts (${carts}) in 120 levels, always finishable; the lasers where they were on rules 24`);
}
A.done();
