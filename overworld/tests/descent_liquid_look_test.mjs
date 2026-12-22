// descent_liquid_look_test.mjs — how water and magma look (descent/js/draw.js liquidBodies; Plans/DESCENT_2_PLAN.md stage
// B: "vibrant liquids"). A pool is drawn as a BODY from the drops counted in each tile, not as a cloud of squares:
//   * every pooled tile is covered (water as water, magma as magma), and their drops are not drawn again one by one
//   * a pool's surface lies level across it, even where the drops have piled against a wall
//   * a lone drop or a thin spill is not a pool (it stays a square); nothing is drawn with no liquid at all
//   * drawing changes nothing in the game (its snapshot is the same before and after)
//   node overworld/tests/descent_liquid_look_test.mjs
import { checker, J, world, E } from './descent_lib.mjs';
globalThis.document = globalThis.document || { createElement: () => ({ getContext: () => null }) };
const D = await import('../../descent/js/draw.js');
const A = checker();
const rows = [
	'##############################',
	'#............................#',
	'#.E..........................#',
	'#######......................#',
	'#.....#......................#',
	'#wwwww#mmmmm.................#',
	'#wwwww#mmmmm#................#',
	'#wwwww#mmmmm#................#',
	'#wwwww#mmmmm#................#',
	'##############################',
];
const s = world(rows);
for (let i = 0; i < 240; i++) E.step(s, 0);
const K = 3, rects = [];
const ctx = new Proxy({}, { get: (t, k) => (k in t ? t[k] : k === 'fillRect' ? (x, y, w, h) => rects.push({ x, y, w, h, c: t.fillStyle }) : k === 'createLinearGradient' ? () => ({ addColorStop: () => {}, tag: 'grad' }) : typeof k === 'string' && /^[a-z]/.test(k) ? () => {} : undefined), set: (t, k, v) => { t[k] = v; return true; } });
const before = J(E.snapshot(s));
const map = D.liquidBodiesForTest(ctx, s, K, 0, 0, 1234, 1200, 700);
A(J(E.snapshot(s)) === before, 'drawing the pools changes nothing in the game');
{
	const W = s.lvl.w, pooled = (kind) => [...map].map((v, i) => [v, i]).filter(([v]) => v === kind + 1).map(([, i]) => [i % W, Math.floor(i / W)]);
	const water = pooled(0), magma = pooled(1), wetTiles = [...s.wetW].filter((n) => n >= 5).length, hotTiles = [...s.wetM].filter((n) => n >= 5).length;
	A(water.length === wetTiles && magma.length === hotTiles && water.length >= 12 && magma.length >= 12, `every pooled tile is drawn as its pool's body (${water.length} of water, ${magma.length} of magma)`);
	A(water.every(([x]) => x >= 1 && x <= 5) && magma.every(([x]) => x >= 7 && x <= 12), 'water where the water is, magma where the magma is');
}
{
	// the bodies: one fill a column, from the surface down; the surfaces of one pool all at the same height
	const bodies = rects.filter((r) => r.c && r.c.tag === 'grad');
	const tk = 16 * K, side = (lo, hi) => bodies.filter((r) => r.x >= lo * tk && r.x < hi * tk);
	const wt = [...new Set(side(1, 6).map((r) => r.y.toFixed(2)))], mt = [...new Set(side(7, 13).map((r) => r.y.toFixed(2)))];
	A(side(1, 6).length === 5 && side(7, 13).length >= 5, 'each pool is drawn a column at a time, from its surface down', [side(1, 6).length, side(7, 13).length]);
	A(wt.length === 1 && mt.length === 1, 'each pool\'s surface lies level across it (even where drops piled against a wall)', [wt, mt]);
	A(side(1, 6).every((r) => r.y + r.h === 9 * tk), 'down to the floor of the pool');
}
{
	// not a pool: a few drops spilled on the floor, or none
	const t = world(['########', '#E.....#', '#......#', '########']), r0 = [];
	const c2 = new Proxy({}, { get: (o, k) => (k in o ? o[k] : k === 'fillRect' ? () => r0.push(1) : typeof k === 'string' && /^[a-z]/.test(k) ? () => {} : undefined), set: (o, k, v) => { o[k] = v; return true; } });
	A(D.liquidBodiesForTest(c2, t, K, 0, 0, 0, 1200, 700) === null && !r0.length, 'no liquid: nothing drawn');
	const LQ = await import('../../descent/js/liquid.js');
	LQ.addDrops(t, 48, 44, 60, 48, 0); LQ.recount(t);   // (3 drops, in pixels)
	A(t.drops.x.length > 0 && t.drops.x.length < 5 && D.liquidBodiesForTest(c2, t, K, 0, 0, 0, 1200, 700) === null, 'a few drops spilled are not a pool: they stay drops', t.drops.x.length);
}
A.done();
