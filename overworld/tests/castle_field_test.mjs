// castle_field_test.mjs — the castles' battlefields under the game's own feet: for each, the way castle_puzzles_test.mjs proves
// is walked with the real Player over the real layout (engine.js), key by key, and every key must end where the rules say.
// Then what lies round it: leaving starts a field over, a save goes on where it was, a won field is open, other maps know nothing.
import { readFileSync } from 'node:fs';
import { World, Player } from '../engine.js';
import { PUZZLES, entryOf, puzzleFor, wonFlag } from '../castle_puzzles.js';
import { castleField, hides } from '../castle_field.js';
import { PIECES } from '../castle_pieces.js';
import { GLOWS } from '../castle_glow.js';
import { field, explore, wayOf } from './lib/castle_solver.mjs';

let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };

/** The game round a field, as far as it goes: a map, a player, a clock one turns by hand. */
function game(map, f) {
	const layout = f ? { width: f.w, height: f.h, game: 'emerald', map: Array.from({ length: f.h }, (_, y) => Array.from({ length: f.w }, (_, x) => f.raw(x, y))) } : { width: 12, height: 12, game: 'emerald', map: Array.from({ length: 12 }, () => Array(12).fill(0x3001)) };
	const w = Object.create(World.prototype);
	Object.assign(w, { current: { name: map, map: { id: 'MAP_TEST' }, layout }, connections: [], warps: [], behaviours: f });
	const first = f ? new Map() : null;
	if (f) for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) first.set(f.raw(x, y) & 0x3FF, f.beh(x, y));
	w.behaviorAt = (x, y) => first?.get(w.gridAt(x, y) & 0x3FF) || 0;   // (by the tile, so a tile painted over behaves as what it wears)
	const player = new Player(w), S = { castle: null, loading: false }, said = [], flags = new Set();
	let t = 1000, due = [];
	const host = { world: w, player, S, now: () => t, later: (fn, ms) => due.push([t + ms, fn]), sfx() { }, hud: m => said.push(m), dark: (l, shade) => { host.level = l; host.shade = shade; }, save() { host.saves++; }, saves: 0, taken: () => false, resists: () => false, flag: n => flags.has(n) };
	const c = castleField(host);
	w.dry = c.dry;
	player.blocked = c.blocks; player.stepRefused = c.refuses; player.onBump = c.bump; player.onArrive = c.step; player.canStep = () => !S.loading;
	const run = held => {   // until nothing moves
		for (let i = 0; i < 4000; i++) {
			t += 16;
			for (const d of due.filter(d => d[0] <= t)) { due = due.filter(e => e !== d); d[1](); }
			if (!S.loading) player.update(0.016, i ? null : held);
			if (!S.loading && !player.moving && !player.sweep(null)) return;
		}
	};
	return { w, player, S, said, flags, host, c, run, wait: ms => { t += ms; }, layout };
}

for (const map of Object.keys(PUZZLES)) {
	const k = map.slice(6, -12), p = PUZZLES[map], f = field(k), way = wayOf(k);
	const g = game(map, f), before = JSON.stringify(g.layout.map);
	ok(f.ways.some(([x, y]) => x === entryOf(map)[0] && y === entryOf(map)[1] + 1) && f.open(...entryOf(map)), `${k}: the place at the gate is inside it`);
	g.player.setTile(way[0].x, way[0].y);
	g.c.arrive();
	let lost = null, half = null;
	way.slice(1).forEach((n, i) => {
		if (lost) return;
		const [act, dir] = n.how.includes(' ') ? n.how.split(' ') : ['walk', n.how];
		g.wait(1000);
		if (act === 'press') { const [dx, dy] = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[dir]; g.player.facing = dir; g.c.press(g.player.tx + dx, g.player.ty + dy); g.run(null); }
		else g.run(dir);
		if (g.player.tx !== n.x || g.player.ty !== n.y || JSON.stringify(g.c.here().s) !== JSON.stringify(n.s) && k !== 'Yaksha') lost = `key ${i + 1} (${n.how}): at ${g.player.tx},${g.player.ty} ${JSON.stringify(g.c.here().s)}, and the rules say ${n.x},${n.y} ${JSON.stringify(n.s)}`;
		if (i === way.length >> 1) half = JSON.stringify({ map, x: g.player.tx, y: g.player.ty, castle: g.c.kept() });
		if (g.player.surfing) lost = `key ${i + 1}: SURFING at ${n.x},${n.y}`;
		if (g.c.pieces().some(q => !Number.isFinite(q.px + q.py))) lost = `key ${i + 1}: a piece with no place`;
	});
	ok(!lost, `${k}: the real player walks it: ${lost}`);
	ok(g.player.tx === f.goal[0] && g.player.ty === f.goal[1], `${k}: and stands before the lord's door`);

	const plain = [...new Set(explore(p, f, { limit: 3000 }).nodes.concat(way).flatMap(n => p.pieces(n.s).map(q => q.p)))].filter(q => !PIECES[q] && !GLOWS[q] && q !== 'wrestler');
	ok(!plain.length, `${k}: every piece has a picture: ${plain}`);

	// a save half-way goes on as it was
	const g2 = game(map, f), saved = JSON.parse(half);
	g2.player.setTile(saved.x, saved.y); g2.c.resume(saved); g2.c.arrive();
	ok(JSON.stringify(g2.c.kept()) === JSON.stringify(saved.castle) && g2.player.tx === saved.x && g2.player.ty === saved.y, `${k}: a saved game goes on where it was`);
	// one with no field in it, or the field of an older game: at the gate, started over
	for (const castle of [undefined, null, { map, s: { old: 1 } }, { map: 'RanseiOtherCastle_Field', s: p.start() }]) {
		const g3 = game(map, f); g3.player.setTile(saved.x, saved.y); g3.c.resume({ ...saved, castle }); g3.c.arrive();
		ok(g3.player.tx === entryOf(map)[0] && g3.player.ty === entryOf(map)[1] && JSON.stringify(g3.c.kept().s) === JSON.stringify(p.start()), `${k}: a place saved with ${JSON.stringify(castle)} is at the gate`);
	}
	// leaving starts it over, and a won field is as the map draws it
	g.w.current = { ...g.w.current, name: 'RanseiIgnis', layout: game('x').layout }; g.c.arrive();
	ok(g.S.castle === null && !g.c.pieces().length && !g.c.blocks(...f.goal), `${k}: outside there is nothing of it`);
	g.w.current = { name: map, map: {}, layout: g.layout }; g.c.arrive();
	ok(JSON.stringify(g.c.kept().s) === JSON.stringify(p.start()), `${k}: and coming back it starts over`);
	g.flags.add(wonFlag(map));
	ok(!g.c.pieces().length && JSON.stringify(g.layout.map) === before && !g.c.here() && g.c.kept() === null, `${k}: once won, the ground is its own again`);
	g.c.arrive();
	ok(!g.c.blocks(...f.goal) && !g.c.step() && !g.c.press(1, 1), `${k}: and nothing is in the way`);
}

// SPECTRA: behind a statue you are still seen; beside it or before it, it is whole
{
	const [, , w, , left, up] = PIECES.statue, at = (dx, dy) => hides({ px: 160, py: 160 }, 160 + dx * 16, 160 + dy * 16, left, w, 16 - up);
	ok(at(0, -1) && at(0, -2) && !at(0, 1) && !at(0, -4) && !at(2, -1) && !at(-2, -1) && !at(1, 0), 'a statue before you is seen through, and only then');
}
// YAKSHA: its dark is lighter than a cave's, and a cave's is as it was
{
	const g = game('RanseiYakshaCastle_Field', field('Yaksha')), src = readFileSync(new URL('../ow_render.js', import.meta.url), 'utf8');
	g.c.arrive();
	ok(g.host.level === 6 && g.host.shade === .7, `the hall is dark, and not black (${g.host.shade})`);
	ok(/const SHADE = 0\.94;/.test(src) && /setFlashLevel\(level, shade = SHADE\)/.test(src) && /mapIsUnlit\(\) \? SHADE : flash\.shade/.test(src), 'every other dark place keeps its own');
}
ok(PIECES.shut, 'the barred door has a picture');
// every other map: nothing at all, and not a tile touched
for (const map of ['PewterCity_Gym', 'RanseiAuroraCastle_Field', 'SootopolisCity_Gym_1F', undefined]) {
	const g = game(map), before = JSON.stringify(g.layout.map);
	g.player.setTile(5, 5); g.c.resume({ map, x: 5, y: 5 }); g.c.arrive();
	ok(puzzleFor(map) === null && g.c.kept() === null && !g.c.blocks(5, 4) && !g.c.dry(5, 4) && !g.c.refuses(5, 4) && !g.c.step() && !g.c.bump(5, 4) && !g.c.press(5, 4) && !g.c.pieces().length, `${map}: no field here`);
	ok(JSON.stringify(g.layout.map) === before && !g.host.saves && !g.said.length && g.player.tx === 5 && g.player.ty === 5, `${map}: and nothing changed`);
}
console.log(`castle field: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
