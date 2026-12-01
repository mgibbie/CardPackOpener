// flatlands_liquid_test.mjs — Flatlands' liquids (flatlands/js/liquid.js; Plans/FLATLANDS_PLAN.md stage 4: "flow,
// settle, glassrock; a 10-minute soak test that stays within its frame budget").
// Node only. The budget here is counted, not timed (a runner's clock says nothing): cells looked at in a tick.
import { E, TL, game, world, run, checker, kindAt, hashJSON, J } from './flatlands_lib.mjs';

const A = checker();
const { WATER, MAGMA, HONEYSAP, liquid, liquidKind, liquidLevel } = TL, K = TL.K;
const lv = (s, x, y) => liquidLevel(s.liquid.get(x, y)), kd = (s, x, y) => liquidKind(s.liquid.get(x, y));
const still = (s, max = 4000) => { let n = 0; while (s.flow.size && n < max) { E.step(s, 0); n++; } return n; };
const row = (s, y) => { let r = ''; for (let x = 0; x < s.w; x++) r += lv(s, x, y); return r; };

// ---------------------------------------------------------------- a pool nobody touches
{
	const s = game(['........', 'E.......', '###ww###', '###ww###', '########']);
	run(s, '', 60);
	A(s.flow.size === 0 && row(s, 2) === '00088000' && !s.looked, 'a pool nobody touches is asleep: no cell is looked at');
}
// ---------------------------------------------------------------- falling, and evening out
{
	const s = game(['..........', 'E.........', '###w######', '###.######', '###.######', '#........#', '##########']);
	A(s.flow.size === 0, 'a made world starts asleep');
	E.stir(s, 3, 2);
	const n = still(s), v = E.volume(s);
	A(v[WATER] === 8 && lv(s, 3, 2) === 0 && [...row(s, 5)].every((c) => +c <= 2) && row(s, 5).replace(/0/g, '').length >= 5, 'water falls down a shaft and spreads thin over the floor: 8 eighths, none deeper than 2', row(s, 5));
	A(n > 0 && n < 400 && s.flow.size === 0, 'and then it is still (' + n + ' ticks)');
}
{
	const s = game(['........', 'E.......', '#w....##', '#w....##', '########']);
	E.stir(s, 1, 2); E.stir(s, 1, 3);
	still(s);
	const r = row(s, 3);
	A(E.volume(s)[WATER] === 16 && row(s, 2) === '00000000' && [...r.slice(1, 6)].every((c) => +c >= 2 && +c <= 4), 'a column let go evens out along a trough (16 eighths over 5 tiles: 2 to 4 in each, none above)', r);
}
{
	// mined from under: the real thing, through the hands
	const s = game(['.........', '.........', '.Eww.....', '.####....', '.#.......', '.#.......', '#########']);
	E.breakTile(s, 3, 3);
	still(s);
	A(lv(s, 2, 2) + lv(s, 3, 2) === 0 && E.volume(s)[WATER] === 16 && row(s, 5).replace(/0/g, '').length >= 6, 'a tile mined from under a pool: all of it runs out and down', row(s, 5));
}
{
	// a film at an edge
	const s = game(['.......', 'E......', '.......', '####...', '####...', '#######']);
	E.setLiquid(s, 3, 2, liquid(WATER, 1));
	still(s);
	A(lv(s, 3, 2) === 0 && E.volume(s)[WATER] === 1 && row(s, 4).slice(4).includes('1'), 'the last film slides off an edge and drops', row(s, 4));
	E.setLiquid(s, 1, 2, liquid(WATER, 1));
	still(s);
	A(lv(s, 1, 2) === 1, 'a film on flat ground stays where it is');
}
// ---------------------------------------------------------------- what holds it
{
	const s = game(['........', 'E.......', '#ww.....', '#ww.....', '########']);
	E.setTile(s, 3, 2, K.door); E.setTile(s, 3, 3, K.door);
	E.stir(s, 2, 2); still(s);
	A(row(s, 3) === '08800000' && row(s, 2) === '08800000', 'a shut door holds water');
	E.setTile(s, 3, 2, K.door_open); E.setTile(s, 3, 3, K.door_open);
	still(s);
	A(lv(s, 5, 3) > 0 && E.volume(s)[WATER] === 32, 'opened, it lets the water through', row(s, 3));
	const p = game(['........', 'E.......', '..ww....', '..==....', '........', '########']);
	E.stir(p, 2, 2); still(p);
	A(row(p, 2) === '00000000' && E.volume(p)[WATER] === 16 && row(p, 4).replace(/0/g, '').length > 2, 'boards hold nothing: water runs through a platform', row(p, 4));
}
{
	const s = game(['...s....', 'E..s....', '........', '#..w...#', '########']);
	E.breakTile(s, 3, 1); E.setTile(s, 3, 1, K.sand);   // (wakes nothing by itself: set it falling as a placed block would)
	s.falling = [1 * s.w + 3, 0 * s.w + 3].sort((a, b) => a - b);
	run(s, '', 60);
	A(kindAt(s, 3, 3) === 'sand' && s.liquid.get(3, 3) === 0, 'sand that falls into water takes its place');
}
// ---------------------------------------------------------------- glassrock
{
	const s = game(['.......', 'E..w...', '...#...', '.......', '#mmmmm#', '#######']);
	E.breakTile(s, 3, 2);
	still(s);
	A([1, 2, 3, 4, 5].every((x) => kindAt(s, x, 4) === 'glassrock') && s.stats.quenched === 5 && E.volume(s)[MAGMA] === 0, 'water falling on a magma pool spreads over it: every tile of it is glassrock', J(E.volume(s)));
	A(E.volume(s)[WATER] === 3, 'and the water is an eighth less for each tile it made (8 to 3)');
}
{
	const s = game(['........', 'E.......', '#ww#mm.#', '########']);
	E.breakTile(s, 3, 2);
	still(s);
	const glass = [1, 2, 3, 4, 5, 6].filter((x) => kindAt(s, x, 2) === 'glassrock').length;
	A(glass >= 1 && s.stats.quenched === glass, 'water and magma meeting side by side make glassrock between them (' + glass + ')');
	A([1, 2, 3, 4, 5, 6].every((x) => !(kd(s, x, 2) === WATER && kd(s, x + 1, 2) === MAGMA) && !(kd(s, x, 2) === MAGMA && kd(s, x + 1, 2) === WATER)), 'none is left touching');
	const m = game(['........', 'E..m....', '...#....', '#..w...#', '########']);
	E.breakTile(m, 3, 2); still(m);
	A(kindAt(m, 3, 2) === 'glassrock' && E.volume(m)[MAGMA] === 0, 'magma falling on water sets where it is');
	const t = game(['........', 'E..w....', '...#....', '#..t...#', '########'].map((r) => r));
	t.liquid.set(3, 3, liquid(MAGMA));
	E.breakTile(t, 3, 2); still(t);
	A(kindAt(t, 3, 3) === 'torch' && E.volume(t)[MAGMA] === 0, 'where something stands, the magma is quenched and the thing stays');
}
// ---------------------------------------------------------------- honeysap
{
	const s = game(['.........', 'E........', '#ww#yy..#', '#########']);
	E.breakTile(s, 3, 2); still(s);
	const v = E.volume(s);
	A(v[WATER] === 16 && v[HONEYSAP] === 16 && !s.stats.quenched, 'honeysap and water lie side by side: neither mixes, nothing is lost');
	const timeDown = (ch) => { const g = game(['....', 'E...', '.' + ch + '..', '.#..', '....', '....', '....', '....', '....', '....', '####']); E.breakTile(g, 1, 3); let n = 0; while (!g.liquid.get(1, 9) && n < 2000) { E.step(g, 0); n++; } return n; };
	const w = timeDown('w'), m = timeDown('m'), y = timeDown('y');
	A(w < m && m < y, 'water runs fastest, magma slower, honeysap slowest (' + [w, m, y].join(', ') + ' ticks down 7 tiles)');
}
{
	const s = game(['......', '......', '......', '#yEy.#', '#yyy.#', '######'].map((r) => r));
	s.liquid.set(2, 3, liquid(HONEYSAP)); s.liquid.set(2, 2, liquid(HONEYSAP)); s.liquid.set(1, 2, liquid(HONEYSAP)); s.liquid.set(3, 2, liquid(HONEYSAP));
	s.hp = 40; s.unhurt = 0;
	run(s, '', 200);
	A(s.p.swim === HONEYSAP && s.hp >= 48, 'standing in honeysap heals (40 to ' + s.hp + ' in 200 ticks, before health comes back by itself)');
}
{
	const s = game(['......', '......', 'E.....', '######']);
	for (let x = 0; x < 6; x++) s.liquid.set(x, 2, liquid(WATER, 2));
	run(s, '', 30);
	A(s.p.swim === 0, 'a film on the floor is walked through, not swum in');
	for (let x = 0; x < 6; x++) { s.liquid.set(x, 2, liquid(WATER)); s.liquid.set(x, 1, liquid(WATER)); }
	run(s, '', 5);
	A(s.p.swim === WATER, 'deep water is swum in');
}
// ---------------------------------------------------------------- saved in the middle of a flood
{
	const rows = ['..............', 'E.............', '#wwww#........', '#wwww#........', '#wwww#...mm...', '##############'];
	const a = game(rows); E.breakTile(a, 5, 4); run(a, '', 12);
	A(a.flow.size > 0, 'a flood under way');
	const b = E.restore(JSON.parse(J(E.snapshot(a))));
	let same = true;
	for (let i = 0; i < 600; i++) { E.step(a, 0); E.step(b, 0); if (i % 50 === 0 && hashJSON(E.snapshot(a)) !== hashJSON(E.snapshot(b))) same = false; }
	A(same && hashJSON(E.snapshot(a)) === hashJSON(E.snapshot(b)) && a.flow.size === 0, 'saved and loaded mid-flood, it ends the same, tick for tick');
	const old = E.snapshot(a); delete old.flow;
	A(E.restore(old).flow.size === 0, 'a save from before liquids flowed loads, with every pool asleep');
}
// ---------------------------------------------------------------- any ground at all: it comes to rest, and nothing is lost
{
	let r = 99; const rnd = (n) => { r = (Math.imul(r, 1103515245) + 12345) >>> 0; return (r >>> 8) % n; };
	let bad = '', worst = 0, stairs = 0;
	for (let n = 0; n < 300 && !bad; n++) {
		const W = 24, H = 16, tiles = new Uint16Array(W * H), liq = new Uint8Array(W * H);
		for (let x = 0; x < W; x++) { tiles[(H - 1) * W + x] = K.stone; tiles[x] = 0; }
		for (let y = 0; y < H; y++) { tiles[y * W] = K.stone; tiles[y * W + W - 1] = K.stone; }
		for (let i = 0; i < 70; i++) tiles[(3 + rnd(H - 4)) * W + 1 + rnd(W - 2)] = K.stone;
		const kind = n % 3 === 2 ? HONEYSAP : WATER;
		for (let i = 0; i < 40; i++) { const c = (1 + rnd(H - 3)) * W + 1 + rnd(W - 2); if (!tiles[c]) liq[c] = liquid(kind, 1 + rnd(8)); }
		const s = E.newGame(1, { calm: 1, world: { w: W, h: H, tiles, walls: new Uint8Array(W * H), liquid: liq, spawn: { x: 1, y: 1 }, gen: 0 } }), v0 = J(E.volume(s));
		for (let c = 0; c < W * H; c++) if (liq[c]) s.flow.add(c);
		const t = still(s, 6000); worst = Math.max(worst, t);
		if (s.flow.size) bad = 'ground ' + n + ' is still moving after 6000 ticks';
		else if (J(E.volume(s)) !== v0) bad = 'ground ' + n + ': ' + v0 + ' became ' + J(E.volume(s));
		// (at rest, no liquid hangs over room below it)
		for (let y = 0; y < H - 1 && !bad; y++) for (let x = 0; x < W; x++) { const v = s.liquid.get(x, y), u = s.liquid.get(x, y + 1); if (v && !TL.isSolid(s.tiles.get(x, y + 1)) && lv(s, x, y + 1) < 8) bad = 'ground ' + n + ': liquid hangs at ' + x + ',' + y; if (v && x + 2 < W && lv(s, x, y) - lv(s, x + 1, y) >= 2 && !TL.isSolid(s.tiles.get(x + 1, y))) stairs++; void u; }
	}
	A(!bad, '300 random grounds with liquid thrown in: each comes to rest with nothing lost and nothing left hanging (slowest: ' + worst + ' ticks)', bad);
	A(stairs === 0, 'and no cell at rest stands 2 above an open cell beside it');
}
// ---------------------------------------------------------------- the seed's own world
{
	const s = E.newGame(1, { calm: 1 }), v0 = E.volume(s), ch = s.liquid.changes;
	A(s.flow.size === 0, 'a new world starts with every pool asleep');
	for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (s.liquid.get(x, y)) s.flow.add(y * s.w + x);
	const n = still(s);
	A(s.liquid.changes === ch && J(E.volume(s)) === J(v0) && n < 60, 'woken all at once, the world\'s pools hold: nothing leaks (' + (v0[1] + v0[2] + v0[3]) / 8 + ' tiles of liquid, asleep again in ' + n + ' ticks)');
}
// ---------------------------------------------------------------- the soak: ten minutes of a reservoir let go into caves
{
	const W = 240, H = 150, tiles = new Uint16Array(W * H).fill(K.stone), walls = new Uint8Array(W * H), liq = new Uint8Array(W * H);
	const at = (x, y) => y * W + x;
	for (let y = 0; y < 12; y++) for (let x = 0; x < W; x++) tiles[at(x, y)] = 0;                       // sky
	for (let y = 14; y < 44; y++) for (let x = 60; x < 180; x++) { tiles[at(x, y)] = 0; liq[at(x, y)] = liquid(WATER); }   // the reservoir: 3600 tiles
	let r = 12345; const rnd = (n) => { r = (Math.imul(r, 1103515245) + 12345) >>> 0; return (r >>> 8) % n; };
	for (let i = 0; i < 260; i++) { const cx = 6 + rnd(W - 12), cy = 52 + rnd(H - 60), rw = 3 + rnd(9), rh = 2 + rnd(4); for (let y = cy - rh; y <= cy + rh; y++) for (let x = cx - rw; x <= cx + rw; x++) if (x > 1 && x < W - 2 && y > 46 && y < H - 2) tiles[at(x, y)] = 0; }   // caves
	for (let y = H - 14; y < H - 3; y++) for (let x = 20; x < 100; x++) if (!tiles[at(x, y)]) liq[at(x, y)] = liquid(MAGMA);
	const s = E.newGame(1, { calm: 1, world: { w: W, h: H, tiles, walls, liquid: liq, spawn: { x: 5, y: 11 }, gen: 0 } });
	const v0 = E.volume(s);
	for (const x of [70, 120, 170]) for (let y = 44; y < 60; y++) E.setTile(s, x, y, 0);   // three shafts through its floor
	const t0 = Date.now(), TICKS = 36000;
	let max = 0, work = 0, busy = 0, stillAt = -1;
	for (let i = 0; i < TICKS; i++) { s.looked = 0; E.step(s, 0); max = Math.max(max, s.looked); work += s.looked; if (s.looked) busy++; if (!s.flow.size && stillAt < 0) stillAt = i; }
	const ms = Date.now() - t0, v1 = E.volume(s), q = s.stats.quenched || 0;
	console.log(`    soak: ${TICKS} ticks in ${ms} ms (${(ms / TICKS).toFixed(3)} ms a tick); most cells in a tick ${max}; ticks with any flow ${busy}; still at tick ${stillAt}; glassrock ${q}`);
	A(max <= E.L.CAP, 'ten minutes of a 3,600-tile reservoir let go into caves: never more than ' + E.L.CAP + ' cells looked at in a tick (most: ' + max + ')');
	A(v1[WATER] + q === v0[WATER] && v1[MAGMA] <= v0[MAGMA] - q && v1[MAGMA] >= v0[MAGMA] - q * 8, 'nothing made or lost but by glassrock (water ' + v0[WATER] + ' to ' + v1[WATER] + ', ' + q + ' quenched)');
	A(stillAt > 0 && s.flow.size === 0, 'and it comes to rest (tick ' + stillAt + ')');
	A(lv(s, 120, 20) === 0, 'the reservoir has run out');
}
A.done();
