// flatlands_aim_test.mjs — Flatlands stage 1: the smart cursor (flatlands/js/aim.js; Plans/FLATLANDS_PLAN.md section 7:
// "A smart cursor picks the right tile"). It is what makes the game playable with keys alone, a controller's left hand
// or a thumb. Node only.
//   pick      facing a wall: the tile at the feet's row, then the head's, so a tunnel a body fits is dug by holding Use
//             and walking; pushing Down: the tiles under the body, both columns; pushing Up: over the head
//             nothing in the way: the ground ahead (a stair down), and where that is gone, the row under it
//   blocks    the gap in the floor ahead (a bridge is built by walking and holding Use); never a tile in mid-air
//   hammer    the block ahead
//   reach     it never answers a tile the hands can not reach
//   node overworld/tests/flatlands_aim_test.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { E, IT, T, J, game, run, pick, feet, kindAt, checker } from './flatlands_lib.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const { smartAim } = await import(pathToFileURL(path.resolve(HERE, '../../flatlands/js/aim.js')).href);
const A = checker();
const tileOf = (s, a) => { const c = E.bodyCentre(s.p); return { x: Math.floor((c.x + a.ax) / T), y: Math.floor((c.y + a.ay) / T) }; };
const aim = (s, x, y) => tileOf(s, smartAim(s, { x, y }));
/** Holds Use (and these directions) with the smart cursor, as the page does. */
const work = (s, names, n) => { for (let i = 0; i < n; i++) { const h = Object.fromEntries(names.split(' ').filter(Boolean).map((k) => [k, true])), a = smartAim(s, { x: (h.right ? 1 : 0) - (h.left ? 1 : 0), y: (h.down ? 1 : 0) - (h.up ? 1 : 0) }); E.step(s, E.IN.pack({ held: { ...h, use: true }, ax: a.ax, ay: a.ay })); } };

// ---------- pick
{
	const s = game(['##########', '##########', '..d#######', '.Ed#######', '##########', '##########', '##########']);
	run(s, '', 2); pick(s, 'pick_worn');
	const first = aim(s, 0, 0);
	A(first.x === 2 && first.y === 3, 'pick: facing a wall, the tile at the feet\'s row', J(first));
	s.p.face = -1; const none = aim(s, 0, 0); s.p.face = 1;
	A(none.x === 0 && none.y === 4, 'facing the other way, with nothing in the way: the ground ahead', J(none));
	work(s, 'right', 400);
	A(feet(s).x >= 6 && feet(s).y === 3 && [2, 3, 4, 5].every((x) => kindAt(s, x, 3) === 'air' && kindAt(s, x, 2) === 'air') && kindAt(s, 4, 1) === 'stone' && kindAt(s, 4, 4) === 'stone', 'holding Use and walking digs a tunnel a body fits: two rows, the roof and the floor left alone', J(feet(s)));
	const up = aim(s, 0, -1), f = feet(s);
	A(up.y === f.y - 2 && Math.abs(up.x - f.x) <= 1, 'pushing Up: the tile over the head', J([up, f]));
	const y0 = feet(s).y; work(s, 'down', 200);
	A(feet(s).y >= y0 + 2 && s.p.mode !== 'climb', 'pushing Down digs under the body, both columns it stands on, and it sinks', J([y0, feet(s)]));
}
{
	const s = game(['........', '........', '.E......', '###.....', '########', '########']);
	run(s, '', 2); pick(s, 'pick_worn'); while (feet(s).x < 2) run(s, 'right'); run(s, '', 30);
	const a = aim(s, 0, 0), ok = kindAt(s, a.x, a.y) !== 'air';
	A(ok && a.y >= 3, 'nothing ahead and the ground falling away: it still finds rock to dig (the row under)', J([a, feet(s)]));
}

// ---------- blocks
{
	const s = game(['..........', '..........', '.E........', '####...###', '..........', '##########']);
	run(s, '', 2); IT.give(s.inv, 'dirt', 9); pick(s, 'dirt');
	while (feet(s).x < 3) run(s, 'right'); run(s, '', 30);
	const a = aim(s, 0, 0);
	A(a.y === 3 && (a.x === 4 || a.x === 5) && kindAt(s, a.x, a.y) === 'air', 'blocks: the gap in the floor ahead', J(a));
	work(s, 'right', 260);
	A(feet(s).x >= 7 && feet(s).y === 2 && [4, 5, 6].every((x) => kindAt(s, x, 3) === 'dirt') && IT.count(s.inv, 'dirt') === 6, 'holding Use and walking builds the bridge and crosses it: 3 blocks, none wasted', J([feet(s), IT.count(s.inv, 'dirt')]));
	const sky = game(['......', '......', '......', '.E....', '######']); run(sky, '', 2); IT.give(sky.inv, 'dirt', 3); pick(sky, 'dirt');
	work(sky, 'up', 60);
	A(IT.count(sky.inv, 'dirt') === 3, 'never a block in mid-air: with nothing to build against, nothing is put down');
}

// ---------- hammer, reach
{
	const s = game(['........', '........', '.E.#....', '########']);
	run(s, '', 2); pick(s, 'hammer_worn');
	const a = aim(s, 0, 0);
	A(a.x === 3 && a.y === 2, 'hammer: the block ahead', J(a));
	let far = 0; const r = E.R.REACH;
	for (const it of ['pick_worn', 'hammer_worn', 'torch']) { pick(s, it); for (const [x, y] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const v = smartAim(s, { x, y }), t = tileOf(s, v), c = E.bodyCentre(s.p), dx = t.x * T + 8 - c.x, dy = t.y * T + 8 - c.y; if (dx * dx + dy * dy > r * r) far++; if (!Number.isSafeInteger(v.ax) || !Number.isSafeInteger(v.ay)) far += 100; } }
	A(far === 0, 'whatever is held and whichever way is pushed, the answer is a tile the hands can reach, in whole pixels', String(far));
}

// ---------- a chest, a door
{
	const s = game(['........', '........', '........', '.E......', '########']);
	run(s, '', 2); IT.give(s.inv, 'chest', 1); IT.give(s.inv, 'door', 1); IT.give(s.inv, 'dirt', 5);
	pick(s, 'chest'); run(s, '', 8); run(s, 'use', 2, { tx: 3, ty: 3 });
	pick(s, 'dirt');
	const a = aim(s, 0, 0);
	work(s, '', 1); const opened = s.open;
	A(a.x === 3 && a.y === 3 && opened === 3 * s.w + 3 && IT.count(s.inv, 'dirt') === 5, 'a chest just ahead comes first, whatever is in hand: Use opens it and no block is put down', J([a, opened]));
	E.step(s, E.act(E.OPS.CLOSE)); run(s, '', 2);
	s.p.face = -1; const away = aim(s, 0, 0); s.p.face = 1;
	A(away.x < 1 || kindAt(s, away.x, away.y) !== 'chest', 'facing away from it, it is left alone');
}

A.done();
