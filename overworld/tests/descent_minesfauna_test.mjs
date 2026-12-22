// descent_minesfauna_test.mjs — the Crystal Mines' eight creatures (rules 26; descent/js/minesfauna.js). Node.
//   * a rock mole tunnels through rock toward you (never by a door, never the border)
//   * a crystal golem rears up, then slams its floor: on that floor, close, you are knocked flat; off it, not
//   * a kobold sapper lobs lit bombs at you (three at most) and runs after each
//   * glint flies dart at you and bite, then draw off; a lost miner drifts through rock, takes your gold without hurting you,
//     flees, and drops it when killed; a tunnel worm lunges out of its wall when you come near along its floor, then
//     draws back; a quartz ram paws, charges, and is dazed by a wall; a geode slime hops at you and splits in two (once)
//   * (fixed here) a hit taken in a mine cart is yours: on rules 25 the cart took it, as a strider does, and broke
//   * a rules-26 Mines level has all eight, always finishable; rules 25's has none, and its lasers and rails are unmoved
//   node overworld/tests/descent_minesfauna_test.mjs
import { E, MV, TH, SUB, TS, J, run, world, of, checker } from './descent_lib.mjs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const imp = (p) => import(pathToFileURL(path.resolve(path.dirname(fileURLToPath(import.meta.url)), p)).href);
const TL = await imp('../../descent/js/tiles.js'), MF = await imp('../../descent/js/minesfauna.js'), MI = await imp('../../descent/js/mines.js'), G = await imp('../../descent/js/gen2.js'), G1 = await imp('../../descent/js/gen.js'), HM = await imp('../../descent/js/harm.js');
const A = checker();
const room = () => { const s = world(['#'.repeat(40), ...Array.from({ length: 8 }, () => '#' + '.'.repeat(38) + '#'), '#E' + '.'.repeat(37) + '#', '#'.repeat(40)]); s.lvl.area = 'crystal'; return s; };
const stand = (s, x, hp = 9) => { Object.assign(s.p, MV.makePlayer(x, 9), { mode: 'ground', hp }); s.p.inv = 0; };
const add = (s, k, tx, more = {}) => TH.addThing(s, k, tx * TS + 8 * SUB, 10 * TS, 0, more);
const hurtCreature = HM.hurtCreature;
A(E.RULES_REV >= 26 && E.MINESFAUNA_REV === 26, 'rules 26');
{
	const s = room(); for (let x = 12; x <= 17; x++) for (let y = 7; y <= 9; y++) s.grids[0].set(x, y, TL.ROCK);
	stand(s, 19, 99); s.p.inv = 1e6; const m = add(s, 'mole', 10); const x0 = m.x;
	run(s, '', 300);
	let dug = 0; for (let x = 12; x <= 17; x++) if (s.grids[0].get(x, 9) === TL.EMPTY) dug++;
	A(dug >= 5 && m.x > x0 + 6 * TS, `a rock mole tunnels through rock toward you (${dug} tiles dug)`);
	let border = true; for (let x = 0; x < 40; x++) if (s.grids[0].get(x, 11) !== TL.ROCK && s.grids[0].get(x, 11) !== TL.BORDER) border = false;
	const d = room(); for (let x = 12; x <= 17; x++) for (let y = 7; y <= 9; y++) d.grids[0].set(x, y, TL.ROCK);
	d.lvl.exit = { x: 15, y: 6 }; stand(d, 19, 99); d.p.inv = 1e6; add(d, 'mole', 10); run(d, '', 300);
	A(border && d.grids[0].get(15, 7) === TL.ROCK && d.grids[0].get(15, 8) === TL.ROCK, 'never next to a door, and never the floor under the level');
}
{
	const s = room(); stand(s, 20); const gm = add(s, 'golem', 16);
	let reared = false, flat = false; for (let i = 0; i < 120 && !flat; i++) { run(s, ''); if (gm.st === 2) reared = true; if (s.p.mode === 'stun') flat = true; }
	A(reared && flat && s.p.hp < 9 && s.fx.some((e) => e.k === 'slam'), 'a crystal golem rears up, then slams its floor: close by on it, you are knocked flat');
	const o = room(); o.grids[0].set(19, 9, TL.ROCK); o.grids[0].set(20, 9, TL.ROCK); Object.assign(o.p, MV.makePlayer(19, 8), { mode: 'ground', hp: 9 }); o.p.inv = 0;
	const g2 = add(o, 'golem', 16); let slammed = false; for (let i = 0; i < 120; i++) { run(o, ''); if (o.fx.some((e) => e.k === 'slam')) slammed = true; }
	A(slammed && o.p.mode !== 'stun' && o.p.hp === 9, 'off its floor (up on a ledge), the slam does not reach you', [g2.st, o.p.hp]);
	A(TH.KINDS.golem.hp === 6 && TH.KINDS.golem.tough, 'six hits, one a stomp');
}
{
	const s = room(); stand(s, 23, 99); s.p.inv = 1e6; const sp = add(s, 'sapper', 15);
	let bomb = null; for (let i = 0; i < 20 && !bomb; i++) { run(s, ''); bomb = s.things.find((t) => t.k === 'bomb' && t.by === sp.id); }
	const x1 = sp.x; run(s, '', 20);
	A(bomb && bomb.vx > 0 && bomb.fuse > 0 && sp.x < x1, 'a kobold sapper lobs a lit bomb at you, and runs');
	const t = room(); stand(t, 20, 99); t.p.inv = 1e6; const s3 = add(t, 'sapper', 15, { val: 3 }); const x2 = s3.x; run(t, '', 30);
	A(!t.things.some((q) => q.k === 'bomb') && s3.x < x2, 'with its three thrown it has no more, and runs from you');
}
{
	const s = room(); stand(s, 20); for (const x of [8, 9, 10]) TH.addThing(s, 'glint', x * TS + 8 * SUB, 6 * TS, 0, {});
	let bit = false, off = false; for (let i = 0; i < 300 && !bit; i++) { run(s, ''); if (s.p.hp < 9) bit = true; }
	off = of(s, 'glint').some((g) => g.cool > 0);
	A(bit && off, 'glint flies dart at you and bite, then draw off a moment');
}
{
	const s = room(); for (let y = 3; y <= 9; y++) s.grids[0].set(15, y, TL.ROCK);
	stand(s, 20); s.p.gold = 500; const mn = TH.addThing(s, 'miner', 9 * TS, 10 * TS, 0, {});
	let took = false, through = false; for (let i = 0; i < 1500 && !took; i++) { run(s, ''); if (TL.isSolid(s.grids[0].get(Math.floor((mn.x + 5 * SUB) / TS), Math.floor((mn.y + 7 * SUB) / TS)))) through = true; if (s.p.gold < 500) took = true; }
	A(took && through && s.p.gold === 350 && mn.val === 150 && s.p.hp === 9, 'a lost miner drifts through rock to you, and its touch takes 150 gold, not a heart', [s.p.gold, mn.val, through]);
	const d0 = Math.abs(mn.x - s.p.x); run(s, '', 40);
	A(Math.abs(mn.x - s.p.x) > d0, 'then it flees with it');
	hurtCreature(s, mn, 5, 0, 0); run(s, '', 2);
	A(of(s, 'gold').some((g) => g.val === 150) && mn.val === 0, 'kill it and it drops what it took');
}
{
	const s = room(); s.grids[0].set(10, 9, TL.ROCK); stand(s, 22); const wm = TH.addThing(s, 'worm', 11 * TS + 8 * SUB, 10 * TS, 0, { var: 1 });
	run(s, '', 10); const home = wm.x;
	A(home === 10 * TS && TL.isSolid(s.grids[0].get(Math.floor((wm.x + 8 * SUB) / TS), 9)), 'a tunnel worm lies in its wall');
	run(s, '', 40);
	A(wm.x === home && s.p.hp === 9, 'and stays there while you are away along its floor');
	stand(s, 12); let out = false, bit = false; for (let i = 0; i < 30; i++) { run(s, ''); if (wm.x > home + TS) out = true; if (s.p.hp < 9) bit = true; }
	A(out && bit, 'come within 3 tiles and it lunges out of the rock and bites');
	stand(s, 30); run(s, '', 80);
	A(wm.x === home, 'then it draws back');
}
{
	const s = room(); stand(s, 20); const rm = add(s, 'ram', 12); rm.face = 1;
	let pawed = false, charged = false, hit = false; for (let i = 0; i < 120 && !hit; i++) { run(s, ''); if (rm.st === 2) pawed = true; if (rm.st === 3) charged = true; if (s.p.hp < 9) hit = true; }
	A(pawed && charged && hit && s.p.mode === 'stun', 'a quartz ram paws the ground, then charges, and knocks you flat');
	const w = room(); stand(w, 28, 99); w.p.inv = 1e6; const r2 = add(w, 'ram', 20); let dazed = false; for (let i = 0; i < 200 && !dazed; i++) { run(w, ''); if (r2.stun > 0) dazed = true; }
	A(dazed, 'a charge into a wall leaves it dazed');
}
{
	const s = room(); stand(s, 18, 99); s.p.inv = 1e6; const sl = add(s, 'slime', 12);
	let hop = false; for (let i = 0; i < 80; i++) { run(s, ''); if (sl.vy < 0) hop = true; }
	A(hop, 'a geode slime hops at you');
	hurtCreature(s, sl, 5, 0, 0); run(s, '', 2);
	const lets = of(s, 'slimelet');
	A(sl.gone && lets.length === 2, 'kill it and it splits into two small ones');
	hurtCreature(s, lets[0], 5, 0, 0); run(s, '', 2);
	A(of(s, 'slimelet').length === 2 && !s.things.some((t) => t.k === 'slimelet' && !t.gone && t !== lets[0] && t !== lets[1]), 'once: a small one does not split again');
}
{
	// (fixed here) a hit in a mine cart: from rules 26 it is yours, and the cart rolls on
	const cartHit = (rev) => {
		const s = room(); s.rev = rev; s.mines = { lasers: [], weak: [], rails: [{ y: 9, x0: 3, x1: 30 }] };
		const cart = TH.addThing(s, 'cart', 3 * TS + 8 * SUB, 10 * TS, 0, { var: 0 }); Object.assign(s.p, MV.makePlayer(3, 9), { mode: 'ground', hp: 5 }); s.p.inv = 0; run(s, '', 3);
		run(s, 'door'); run(s, ''); const inside = s.p.mount === cart.id;
		HM.hurtPlayer(s, 1, { by: 'a test', verb: 'hit by a test' });
		return { inside, hp: s.p.hp, mounted: s.p.mount === cart.id, broke: !!cart.dead };
	};
	const now = cartHit(26), then = cartHit(25);
	A(now.inside && now.hp === 4 && now.mounted && !now.broke, 'a hit taken in a mine cart is yours, and the cart is unharmed', now);
	A(then.inside && then.hp === 5 && then.broke, '(on rules 25 the cart took it, as a strider does, and broke: replays of it are kept)', then);
}
{
	let fin = 0; const seen = {};
	for (let seed = 1; seed <= 120; seed++) {
		const a = 1 + (seed % 3), lv = MF.placeMinesFauna(MI.railify(MI.minify(G.makeLevel2(seed, 15 + a, 'crystal', { areaLevel: a, areaLevels: 3, rev: 13 }), seed, 15 + a), seed, 15 + a), seed, 15 + a);
		const hot = new Set(lv.liquids.filter((q) => q.k === 1).map((q) => q.x + ',' + q.y));
		if (G1.reach(lv.front, lv.entrance.x, lv.entrance.y, hot).on(lv.exit.x, lv.exit.y)) fin++;
		for (const t of lv.things) seen[t.k] = (seen[t.k] || 0) + 1;
	}
	const eight = ['mole', 'golem', 'sapper', 'glint', 'miner', 'worm', 'ram', 'slime'];
	A(fin === 120 && eight.every((k) => seen[k] > 60), `rules-26 Mines levels have all eight (${eight.map((k) => k + ' ' + seen[k]).join(', ')} in 120), always finishable`);
	const through = (s, door = s.lvl.exit) => { s.things = []; s.traps = []; Object.assign(s.p, MV.makePlayer(door.x, door.y), { mode: 'ground' }); run(s, ''); run(s, 'door'); run(s, '', 2); };
	const toMines = (rev) => { const s = E.newRun(11, rev); for (let l = 1; l <= E.LEVELS; l++) through(s); const b = of(s, 'gearmaw')[0]; b.hp = 0; b.dead = 1; s.things = [b]; run(s, '', 3); through(s, s.lvl.exit2); through(s); through(s); through(s, s.lvl.exit2); return s; };
	const n = toMines(26), o = toMines(25);
	A(n.lvl.area === 'crystal' && eight.some((k) => of(n, k).length) && !eight.some((k) => of(o, k).length) && J(n.mines.lasers) === J(o.mines.lasers) && J(n.mines.rails) === J(o.mines.rails), "a rules-26 run's Mines have them; rules 25's have none, and its lasers and rails are where they were");
}
A.done();
