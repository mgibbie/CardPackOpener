// descent_things_test.mjs — Descent stage 2: everything interacts (descent/js/things.js, through the engine). Node only.
// Hand-made levels, the real engine, real button presses:
//   carry   Down + Swing picks up, the thing rides in your hands, Swing throws (Up: high, Down: sets it down)
//   hurt    a thrown rock stuns a rat and a second one kills it; it never hurts its thrower at once, but a rock thrown
//           straight up comes down on your head; a pot breaks on a wall, on a long fall, under the sword
//   sword   hits what is in front, once a swing; a stunned rat can be carried, a walking one can not
//   bombs   a 2.2 s fuse; rock breaks, the border does not; things are pushed, pots break, you are knocked flat if
//           near; one bomb sets off another; Down sets it at your feet
//   ropes   up to the roof (7 tiles at most) and down over an edge; you climb them; no room, no rope spent
//   fire    lit by a blast; it spreads along a vine, burns it out, and what hung below falls; boards and ladders burn;
//           a rat that walks into it bolts and dies
//   stun    a fall of 8 tiles knocks you flat for 1.2 s (7 does not); flat, you drop what you hold and can do nothing
//   THE CHAIN (the plan's stage 2 test): a bomb's fire burns a rope that drops a pot that stuns a rat
//   and: levels come with things; what you hold comes through the exit with you; it all snapshots and replays exactly
//   node overworld/tests/descent_things_test.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const imp = (f) => import(pathToFileURL(path.resolve(HERE, '../..', f)).href);
const E = await imp('descent/js/engine.js'), MV = await imp('descent/js/move.js'), TL = await imp('descent/js/tiles.js'), TH = await imp('descent/js/things.js'), G = await imp('descent/js/gen.js');
const { Grid } = await imp('site/plat/grid.js');
const { M } = MV, { P } = TH, SUB = 256, TS = 16 * SUB, B = E.B;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify;
const k = (names) => B.pack(Object.fromEntries(String(names || '').split(' ').filter(Boolean).map((n) => [n, true])));
const run = (s, names, n = 1) => { for (let i = 0; i < n; i++) E.step(s, k(names)); };
const tap = (s, names, hold = '') => { run(s, hold); run(s, (hold + ' ' + names).trim()); run(s, hold); };   // released, pressed, released

const CH = { '#': TL.ROCK, 'B': TL.BORDER, 'H': TL.LADDER, 'v': TL.VINE, '=': TL.PLATFORM, 'o': TL.ROPE };
const KIND = { r: 'rock', p: 'pot', s: 'skull', R: 'rat' };
/** A run on a level drawn in text: E the adventurer, X the exit, r rock, p pot, s skull, R rat, q a pot hung from the vine / rope above. */
function world(rows) {
	const w = rows[0].length, h = rows.length, front = new Grid(w, h, { outside: TL.BORDER }), back = new Grid(w, h, { fill: TL.ROCK, outside: TL.BORDER });
	const lv = { w, h, front, back, entrance: { x: 1, y: 1 }, exit: { x: -9, y: -9 }, doors: [], things: [] };
	rows.forEach((r, y) => [...r].forEach((c, x) => {
		front.set(x, y, CH[c] || TL.EMPTY);
		if (c === 'E') lv.entrance = { x, y }; else if (c === 'X') lv.exit = { x, y };
		else if (KIND[c]) lv.things.push({ k: KIND[c], x, y, hang: 0 }); else if (c === 'q') lv.things.push({ k: 'pot', x, y, hang: 1 });
	}));
	return E.runOn(lv, 5);
}
const of = (s, kind) => s.things.filter((t) => t.k === kind);
const tileX = (t) => Math.floor((t.x + TH.KINDS[t.k].w * SUB / 2) / TS), tileY = (t) => Math.floor((t.y + TH.KINDS[t.k].h * SUB - 1) / TS);
const pcol = (s) => Math.floor((s.p.x + M.W / 2) / TS), prow = (s) => Math.floor((s.p.y + MV.height(s.p) - 1) / TS);
const whole = (v) => (typeof v === 'number' ? Number.isSafeInteger(v) : v === null || typeof v !== 'object' ? true : Object.values(v).every(whole));
const wide = (n) => '.'.repeat(n), floor = (n) => '#'.repeat(n);
const centre = (s) => (s.p.x + M.W / 2) / SUB, mid = (t) => (t.x + TH.KINDS[t.k].w * SUB / 2) / SUB;   // pixels
/** Walks (the precise speed) until the adventurer's middle is at px, and stops; then faces a way if asked. */
function stand(s, px, face) {
	const was = s.p.run; s.p.run = 0;
	let n = 0; while (Math.abs(centre(s) - px) > 1.2 && n++ < 3000) run(s, centre(s) < px ? 'right' : 'left');
	run(s, '', 14);
	if (face) { run(s, face > 0 ? 'right' : 'left'); run(s, '', 12); }
	s.p.run = was;
}
/** Walks onto a thing and picks it up (Down + Swing). */
function grab(s, th) { stand(s, mid(th)); tap(s, 'swing', 'down'); run(s, '', 3); return s.p.hold === th.id; }

// ---------- things fall and rest; carrying and throwing
{
	const s = world([wide(40), '....r' + wide(35), wide(40), wide(40), '.E.' + wide(37), floor(40)]);
	run(s, '', 60);
	const rock = of(s, 'rock')[0];
	A(rock.y + 8 * SUB === 5 * TS && rock.vy === 0 && rock.vx === 0 && whole(E.snapshot(s)), 'things: a rock in the air falls and comes to rest on the floor', J([rock.y, rock.vy]));
	const held = grab(s, rock) && rock.held === 1;
	run(s, 'right', 40); run(s, '', 12);
	const rides = Math.abs(mid(rock) - (centre(s) + 5)) <= 1 && rock.y > s.p.y && rock.y < s.p.y + M.H;
	const x0 = rock.x; tap(s, 'swing'); const thrown = s.p.hold === 0 && rock.held === 0 && rock.vx > 1000;
	run(s, '', 120);
	A(held && rides && thrown && rock.x - x0 > 5 * TS && rock.vx === 0 && tileY(rock) === 4 && s.p.mode !== 'stun', 'carry: Down + Swing picks up what is at your feet, it rides in your hands, Swing throws it 5+ tiles', J([held, rides, thrown, (rock.x - x0) / TS]));
	const again = grab(s, rock);
	let top = rock.y; tap(s, 'swing', 'up'); for (let i = 0; i < 60; i++) { run(s, ''); top = Math.min(top, rock.y); }
	A(again && s.p.y - top > 2.5 * TS, 'carry: Up + Swing throws it high (2.5+ tiles over your head)', J([again, (s.p.y - top) / TS]));
	run(s, '', 60);
	const got = grab(s, rock), px = centre(s);
	run(s, 'down'); run(s, 'down swing'); run(s, 'down', 20); run(s, '', 5);
	A(got && s.p.hold === 0 && Math.abs(mid(rock) - px) < 2 * 16 && rock.vx === 0 && s.things.includes(rock), 'carry: Down + Swing with full hands sets the thing down beside you', J([got, s.p.hold, mid(rock) - px]));
}

// ---------- thrown things hurt; a thrower is safe from their own throw, for a moment
{
	const s = world([wide(30), wide(30), wide(30), wide(30), '.Er..#' + wide(24), floor(30)]);
	const rock = of(s, 'rock')[0];
	run(s, '', 20);
	const held = grab(s, rock); run(s, 'right'); run(s, '', 10);
	tap(s, 'swing'); let back = false; for (let i = 0; i < 40; i++) { run(s, ''); if (rock.vx < 0) back = true; }
	A(held && back && s.p.mode !== 'stun', 'hurt: a rock thrown at a wall bounces back, too slowly to hurt', J([held, back, s.p.mode]));
	// a fast thing over your head: your own fresh throw passes, anything else knocks you flat
	const drop = (by, age) => { const w = world([wide(8), wide(8), wide(8), wide(8), '.E......', floor(8)]); run(w, '', 20); TH.addThing(w, 'rock', w.p.x + M.W / 2, w.p.y - 2 * SUB, 0, { vy: 1100, by, age }); let flat = false; for (let i = 0; i < 12; i++) { run(w, ''); if (w.p.mode === 'stun') flat = true; } return flat; };
	A(!drop(0, 0) && drop(0, 100) && drop(-1, 0), 'hurt: a fast thing knocks you flat, except your own throw in its first third of a second', J([drop(0, 0), drop(0, 100), drop(-1, 0)]));
	const slow = world([wide(8), wide(8), wide(8), wide(8), '.E......', floor(8)]); run(slow, '', 20); TH.addThing(slow, 'rock', slow.p.x + M.W / 2, slow.p.y - 2 * SUB, 0, { vy: 300 }); run(slow, '', 12);
	A(slow.p.mode !== 'stun', 'hurt: a slow thing does not');
}
{
	const s = world([wide(40), wide(40), wide(40), wide(40), '.Er........R' + wide(28), floor(40)]);
	const rat = of(s, 'rat')[0], rock = of(s, 'rock')[0];
	const still = () => { rat.stun = 900; };   // (held still: a walking rat is hit the same way, only less predictably)
	const throwAt = () => { still(); run(s, '', 30); stand(s, mid(rat) - 3 * 16, 1); still(); tap(s, 'swing'); run(s, '', 30); };
	run(s, '', 20); still();
	const g1 = grab(s, rock); throwAt();
	const first = { hp: rat.hp, stun: rat.stun > 0, dead: rat.dead };
	run(s, '', 60);
	const g2 = grab(s, rock); throwAt();
	A(g1 && g2 && first.hp === 1 && first.stun && !first.dead && rat.dead === 1 && rat.hp === 0, 'hurt: a thrown rock takes 1 health from a rat and stuns it; the second one kills it', J([g1, g2, first, rat.hp, rat.dead]));
	run(s, '', 60);
	A(grab(s, rat) && rat.held === 1, 'carry: a dead rat can be carried');
	const walking = world([wide(20), wide(20), wide(20), wide(20), '.ER......' + wide(11), floor(20)]);
	run(walking, '', 3); tap(walking, 'swing', 'down');
	A(walking.p.hold === 0, 'carry: a rat on its feet can not be picked up');
}
{
	const s = world([wide(20), wide(20), wide(20), wide(20), '.Ep....#' + wide(12), floor(20)]);
	const pot = of(s, 'pot')[0];
	run(s, '', 20);
	const held = grab(s, pot);
	run(s, 'down'); run(s, 'down swing'); run(s, 'down', 10); run(s, '', 30);
	const whole1 = of(s, 'pot').length === 1 && s.p.hold === 0;
	const g2 = grab(s, pot); run(s, 'right'); run(s, '', 10); tap(s, 'swing'); run(s, '', 40);
	A(held && whole1 && g2 && of(s, 'pot').length === 0 && s.fx.length === 0, 'break: a pot set down stays whole; thrown at a wall it breaks', J([held, whole1, g2, of(s, 'pot').length]));
	const f = world([wide(8), '..p..s..', wide(8), wide(8), wide(8), '.E......', floor(8)]);
	run(f, '', 80);
	const low = world([wide(8), wide(8), wide(8), wide(8), '..p..s..', '.E......', floor(8)]);
	run(low, '', 80);
	A(f.things.length === 0 && low.things.length === 2, 'break: a pot or a skull falling 4 tiles breaks; falling 1 tile it does not', J([f.things.length, low.things.length]));
}

// ---------- the sword
{
	const s = world([wide(30), wide(30), wide(30), wide(30), '.p.Ep....r.....R' + wide(14), floor(30)]);
	const rat = of(s, 'rat')[0], rock = of(s, 'rock')[0];
	const still = () => { rat.stun = 900; };
	still(); run(s, '', 20); run(s, 'right'); run(s, '', 10);
	const n0 = s.p.swingN; tap(s, 'swing');
	tap(s, 'swing'); const tooSoon = s.p.swingN === n0 + 1;
	run(s, '', P.SWING_CD);
	const front = of(s, 'pot').length === 1 && tileX(of(s, 'pot')[0]) === 1 && s.p.hold === 0;
	stand(s, mid(rock) - 13, 1); const rx = rock.x; tap(s, 'swing'); run(s, '', P.SWING_CD);
	A(front && tooSoon && rock.x - rx > 16 * SUB && s.p.hold === 0, 'sword: Swing hits what is in front, not behind (and picks nothing up); it knocks a rock away; it needs a moment between swings', J([front, tooSoon, (rock.x - rx) / SUB]));
	still(); stand(s, mid(rat) - 15, 1); still(); tap(s, 'swing'); run(s, '', P.SWING_CD + 20);
	const after1 = { hp: rat.hp, dead: rat.dead };
	still(); stand(s, mid(rat) - 15, 1); still(); tap(s, 'swing'); run(s, '', P.SWING_CD);
	A(after1.hp === 1 && !after1.dead && rat.dead === 1, 'sword: one swing hurts a rat, the second kills it', J([after1, rat.hp, rat.dead]));
}

// ---------- bombs
{
	const rows = ['B' + wide(28) + 'B', 'B' + wide(28) + 'B', 'B' + wide(28) + 'B', 'B' + wide(28) + 'B', 'B.E....p..r' + wide(18) + 'B', 'B' + floor(28) + 'B', 'B' + floor(28) + 'B', 'B' + floor(28) + 'B', 'B' + 'B'.repeat(28) + 'B'];
	const s = world(rows);
	run(s, '', 20); run(s, 'right'); run(s, '', 2);
	tap(s, 'bomb');
	const bomb = of(s, 'bomb')[0];
	const lit = s.p.bombs === 3 && bomb && bomb.fuse > P.FUSE - 5 && bomb.vx > 0;
	run(s, 'left', 30);   // back off
	let boomAt = -1; for (let i = 0; i < P.FUSE + 5 && boomAt < 0; i++) { run(s, ''); if (s.fx.some((e) => e.k === 'boom')) boomAt = i; }
	const boom = s.fx.find((e) => e.k === 'boom'), bx = Math.floor(boom.x / TS), by = Math.floor(boom.y / TS);
	const gone = [], kept = [];
	for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const v = s.grids[0].get(bx + dx, by + dy), was = rows[by + dy] && rows[by + dy][bx + dx]; if (was === '#') (v === TL.EMPTY ? gone : kept).push(dx * dx + dy * dy); }
	const border = s.grids[0].count((v) => v === TL.BORDER) === 2 * 30 + 2 * 9 - 4 + 28 - 28;
	A(lit && boomAt > 60 && of(s, 'bomb').length === 0, 'bombs: Bomb lights and throws one (4 -> 3); it goes off when its 2.2 s fuse ends', J([lit, boomAt]));
	A(gone.length > 5 && gone.every((d) => d <= P.BLAST) && kept.every((d) => d > P.BLAST) && s.grids[0].count((v) => v === TL.BORDER) === rows.join('').split('B').length - 1, 'bombs: rock within 2.2 tiles of the blast is gone, rock further off is not, and the border is whole', J([gone.length, Math.max(...gone), Math.min(...kept)]));
	A(of(s, 'pot').length === 0 && s.p.mode !== 'stun', 'bombs: the pot near it broke; you, well back, were not knocked flat', J([of(s, 'pot').length, s.p.mode]));
	// close up: knocked flat and thrown; a second bomb beside the first goes off with it; the rock is pushed
	const c = world(rows); c.p.hp = 99;   // (many blasts at your own feet: health is stage 3's test, not this one's)
	run(c, '', 20); run(c, 'right', 40); run(c, '', 12);
	const rock = of(c, 'rock')[0];
	tap(c, 'bomb', 'down');
	const atFeet = of(c, 'bomb')[0], placed = atFeet.vx === 0 && Math.abs(atFeet.x - c.p.x) < TS;
	run(c, 'right', 20); run(c, '', 10); tap(c, 'bomb', 'down');   // a second one, 2 tiles on
	const two = of(c, 'bomb').length === 2, fuses = of(c, 'bomb').map((b) => b.fuse);
	const rx = rock.x, px = c.p.x;
	let booms = [], flat = false;
	for (let i = 0; i < P.FUSE + 10; i++) { run(c, ''); for (const e of c.fx) if (e.k === 'boom' && e.t === 25) booms.push(i); if (c.p.mode === 'stun') flat = true; }
	A(placed && two && fuses[1] - fuses[0] > 20 && booms.length === 2 && booms[1] - booms[0] <= 5, 'bombs: Down + Bomb sets one at your feet; a bomb beside a blast goes off within a few ticks, whatever was left of its fuse', J([placed, two, fuses, booms]));
	A(flat && Math.abs(c.p.x - px) > TS && rock.x !== rx && c.p.bombs === 2, 'bombs: beside the blast you are knocked flat and thrown, and the rock is pushed', J([flat, (c.p.x - px) / TS, (rock.x - rx) / TS]));
	run(c, '', 200);
	for (let i = 0; i < 4; i++) { c.p.inv = 0; tap(c, 'bomb', 'down'); run(c, 'left', 60); run(c, '', P.FUSE + 80); }
	const n = of(c, 'bomb').length; tap(c, 'bomb');
	A(c.p.bombs === 0 && of(c, 'bomb').length === n && !MV.boxSolid(c.grids[0], c.p.x, c.p.y, M.W, MV.height(c.p)), 'bombs: when they are gone, Bomb does nothing (and all those blasts never left you inside rock)', J([c.p.bombs, n]));
}

// ---------- ropes
{
	const s = world(['B' + floor(14) + 'B', 'B' + wide(14) + 'B', 'B' + wide(14) + 'B', 'B' + wide(14) + 'B', 'B' + wide(14) + 'B', 'B' + wide(14) + 'B', 'B.E' + wide(12) + 'B', 'B' + floor(14) + 'B']);
	run(s, '', 20); tap(s, 'rope');
	const col = pcol(s), rope = []; for (let y = 0; y < 8; y++) if (s.grids[0].get(col, y) === TL.ROPE) rope.push(y);
	run(s, 'up', 200);
	A(s.p.ropes === 3 && J(rope) === J([1, 2, 3, 4, 5, 6]) && s.p.mode === 'climb' && s.p.y === 1 * TS, 'ropes: Rope throws one up to the roof and it hangs back down to you; you climb it to the top', J([s.p.ropes, rope, s.p.mode, s.p.y / TS]));
	const tall = world(['B' + wide(6) + 'B', ...Array(12).fill('B' + wide(6) + 'B'), 'B.E....B', 'B' + floor(6) + 'B']);
	run(tall, '', 20); tap(tall, 'rope');
	const r2 = []; for (let y = 0; y < 15; y++) if (tall.grids[0].get(pcol(tall), y) === TL.ROPE) r2.push(y);
	A(r2.length === 7 && r2[0] === 6 && r2[6] === 12, 'ropes: with no roof it catches 7 tiles up and hangs 7 tiles from there', J(r2));
	const edge = world(['B' + wide(10) + 'B', 'B' + wide(10) + 'B', 'B.E' + wide(8) + 'B', 'B###' + wide(7) + 'B', ...Array(9).fill('B###' + wide(7) + 'B'), 'B' + floor(10) + 'B']);
	run(edge, '', 20); stand(edge, 2 * 16 + 8, 1);
	const before = edge.p.ropes; tap(edge, 'rope', 'down'); run(edge, '', 12);
	const far = edge.p.ropes === before;   // a tile back from the edge: there is floor in front of you
	stand(edge, 3 * 16 + 8, 1);
	tap(edge, 'rope', 'down'); run(edge, '', 12);
	const r3 = []; for (let y = 0; y < 14; y++) if (edge.grids[0].get(4, y) === TL.ROPE) r3.push(y);
	run(edge, 'right up', 30); const onIt = edge.p.mode === 'climb'; run(edge, 'down', 300); run(edge, '', 30);
	A(far && onIt && pcol(edge) === 4 && edge.p.ropes === 3 && r3.length === 7 && r3[0] === 2 && prow(edge) === 12 && edge.p.mode !== 'stun', 'ropes: Down + Rope hangs one over the edge you face (away from an edge: nothing, and no rope spent); you climb down it', J([far, edge.p.ropes, r3, prow(edge), edge.p.mode]));
}

// ---------- fire
{
	// a vine from the roof with a pot hung on it; a ladder and boards further off; the bomb is set 3 tiles from the vine's top
	const rows = ['B' + floor(22) + 'B', 'B..........v...........B', 'B.E........v...........B', 'B##########v...........B', 'B##########v...........B', 'B##########v...H..==...B', 'B##########q...H.......B', 'B##########....H.......B', 'B##########............B', 'B##########............B', 'B' + floor(22) + 'B'];
	const s = world(rows);
	run(s, '', 20); stand(s, 8 * 16 + 8);
	const at = pcol(s);
	tap(s, 'bomb', 'down'); run(s, 'left', 70);
	let boom = -1, lit = -1, spread = -1, out = -1, fell = -1;
	for (let t = 0; t < 600; t++) {
		run(s, '');
		if (boom < 0 && s.fx.some((e) => e.k === 'boom')) boom = t;
		if (lit < 0 && TH.burning(s, 0, 11, 1)) lit = t;
		if (spread < 0 && TH.burning(s, 0, 11, 4)) spread = t;   // (the blast lit rows 1 to 3; row 4 catches from row 3)
		if (out < 0 && lit >= 0 && s.grids[0].get(11, 1) === TL.EMPTY) out = t;
		if (fell < 0 && !of(s, 'pot').some((p) => p.hang)) fell = t;
	}
	const vinesLeft = s.grids[0].count((v) => v === TL.VINE);
	A(at === 8 && boom > 0 && lit === boom && spread === lit + P.SPREAD - 1 && out === lit + P.FIRE_TILE - 1 && s.p.mode !== 'stun', 'fire: a blast lights the vine near it; the fire spreads to the next tile after 22 ticks and a tile burns out after 80', J([at, boom, lit, spread, out]));
	A(vinesLeft === 0 && fell >= out && fell <= out + 1 && of(s, 'pot').length === 0, 'fire: when the top of the vine is gone the rest falls with it, and the pot that hung on it drops and breaks', J([vinesLeft, fell, out, of(s, 'pot').length]));
	A(s.fires.length === 0 && s.grids[0].count((v) => v === TL.LADDER) === 3 && s.grids[0].count((v) => v === TL.PLATFORM) === 2, 'fire: it did not jump the gap to the ladder and the boards; when nothing is left to burn it is out', J(s.fires.length));
	// wood burns too: a blast beside the ladder and the boards
	const w = world(['B' + floor(12) + 'B', 'B' + wide(12) + 'B', 'B.E..H==....B', 'B....H......B', 'B....H......B', 'B' + floor(12) + 'B']);
	TH.ignite(w, 0, 5, 4);
	const lad0 = w.fires.length; TH.ignite(w, 0, 5, 4); TH.ignite(w, 0, 1, 5);
	const once = w.fires.length === 1 && lad0 === 1;
	run(w, '', 400);
	A(once && w.grids[0].count((v) => v === TL.LADDER || v === TL.PLATFORM) === 0 && w.fires.length === 0 && w.grids[0].get(1, 5) === TL.ROCK, 'fire: a tile is lit once; it climbs the ladder and crosses to the boards beside it; rock does not burn');
	// a rat sees fire ahead and turns away; one the fire reaches catches, bolts, and dies when it burns out
	const r = world(['B' + floor(16) + 'B', 'B' + wide(16) + 'B', 'B.E' + wide(14) + 'B', 'B' + wide(16) + 'B', 'B....R....=.....B', 'B' + floor(16) + 'B']);
	const rat = of(r, 'rat')[0]; rat.face = 1;
	TH.ignite(r, 0, 10, 4);
	let turned = -1, nearest = 99;
	for (let i = 0; i < 70; i++) { run(r, ''); if (turned < 0 && rat.face < 0) turned = i; nearest = Math.min(nearest, 10 - tileX(rat)); }
	A(turned > 0 && nearest >= 2 && rat.fire === 0, 'fire: a rat that sees fire within 3 tiles ahead turns away from it', J([turned, nearest, rat.fire]));
	const pen = world(['B' + floor(16) + 'B', 'B....v' + wide(11) + 'B', 'B.E..v' + wide(11) + 'B', 'B....v' + wide(11) + 'B', 'B...#R#.........B', 'B' + floor(16) + 'B']);
	const penned = of(pen, 'rat')[0];
	TH.ignite(pen, 0, 5, 1);
	let caught = -1; for (let i = 0; i < 500; i++) { run(pen, ''); if (caught < 0 && penned.fire > 0) caught = i; }
	const open = world(['B' + floor(26) + 'B', 'B' + wide(26) + 'B', 'B.E' + wide(24) + 'B', 'B' + wide(26) + 'B', 'B......R' + wide(19) + 'B', 'B' + floor(26) + 'B']);
	const alight = of(open, 'rat')[0]; alight.fire = P.FIRE_THING;
	let fastest = 0, x1 = alight.x; for (let i = 0; i < 20; i++) { run(open, ''); fastest = Math.max(fastest, Math.abs(alight.x - x1)); x1 = alight.x; }
	A(caught > 0 && penned.dead === 1 && fastest === TH.KINDS.rat.speed * 3, 'fire: a rat the fire reaches catches fire and dies when it burns out; a burning rat bolts at 3 times its speed', J([caught, penned.dead, fastest]));
}

// ---------- stun: long falls
{
	const shaft = (n) => world(['B' + wide(8) + 'B', 'B.E' + wide(6) + 'B', 'B###' + wide(5) + 'B', ...Array(n - 1).fill('B###' + wide(5) + 'B'), 'B' + floor(8) + 'B']);
	const fall = (n, carry) => {
		const s = shaft(n);
		if (carry) TH.pickUp(s, TH.addThing(s, 'rock', s.p.x, s.p.y, 0));
		let flat = 0;
		run(s, '', 10);
		for (let i = 0; i < 400; i++) { run(s, i < 60 ? 'right' : ''); if (s.p.mode === 'stun') flat++; }
		return { flat, hold: s.p.hold, row: prow(s), n, mode: s.p.mode };
	};
	const f7 = fall(7), f8 = fall(8), f12 = fall(12, true);
	A(f7.flat === 0 && f7.row === 8 && f8.flat >= P.STUN - 2 && f8.flat < P.STUN + 30 && f8.mode === 'ground', 'stun: a fall of 8 tiles knocks you flat for 1.2 s, then you get up; 7 tiles does not', J([f7, f8]));
	A(f12.flat >= P.STUN - 2 && f12.hold === 0, 'stun: knocked flat, you drop what you hold', J(f12));
	// flat, the buttons do nothing: no bomb, no rope, no jump
	const s = shaft(9); run(s, '', 10); run(s, 'right', 60);
	let acted = false; while (s.p.mode !== 'stun') run(s, '');
	const b0 = s.p.bombs, r0 = s.p.ropes, n0 = s.p.swingN;
	for (let i = 0; i < 40; i++) { run(s, i % 2 ? 'jump swing bomb rope up' : ''); if (s.p.mode !== 'stun') acted = true; }
	A(!acted && s.p.bombs === b0 && s.p.ropes === r0 && s.p.swingN === n0 && s.p.vy >= 0, 'stun: while flat, no button does anything');
}

// ---------- THE CHAIN: a bomb's fire burns a rope that drops a pot that stuns a rat
{
	// the adventurer hangs a rope down a shaft; a pot is hung on its end; at the bottom, a rat with no room to walk
	const W = 'B########.#######B';
	const rows = ['B' + floor(16) + 'B', 'B' + wide(16) + 'B', 'B' + wide(16) + 'B', 'B.E' + wide(14) + 'B', W, W, W, W, W, W, W, W, W, 'B########R#######B', 'B' + floor(16) + 'B'];
	const s = world(rows);
	const rat = of(s, 'rat')[0];
	run(s, '', 20); stand(s, 8 * 16 + 8, 1);
	const col = pcol(s);
	tap(s, 'rope', 'down'); run(s, '', 12);
	const rope = []; for (let y = 0; y < 15; y++) if (s.grids[0].get(9, y) === TL.ROPE) rope.push(y);
	// hang a pot on the rope's end (a test's hand: the level generator hangs pots on vines the same way)
	const end = rope[rope.length - 1];
	const pot = TH.addThing(s, 'pot', 9 * TS + TS / 2, (end + 1) * TS + TH.KINDS.pot.h * SUB, 0, { hang: 1 });
	run(s, '', 30);
	const hangs = pot.hang === 1 && pot.vy === 0 && pot.y === (end + 1) * TS;
	// the bomb: set down 3 tiles from the rope's top, then get clear
	stand(s, 6 * 16 + 8);
	const bombCol = pcol(s);
	tap(s, 'bomb', 'down');
	run(s, 'left', 70);
	const ev = { boom: -1, rope: -1, drop: -1, stun: -1 };
	let ratHurtByBlast = false, potAlive = true;
	for (let t = 0; t < 700; t++) {
		run(s, '');
		if (ev.boom < 0 && s.fx.some((e) => e.k === 'boom')) { ev.boom = t; ratHurtByBlast = rat.stun > 0 || rat.hp < 2; }
		if (ev.rope < 0 && s.fires.some((f) => s.grids[0].get(f.x, f.y) === TL.ROPE)) ev.rope = t;
		if (ev.drop < 0 && pot.hang === 0) ev.drop = t;
		if (ev.stun < 0 && rat.stun > 0) ev.stun = t;
		potAlive = s.things.includes(pot);
	}
	A(col === 8 && rope.length === 7 && rope[0] === 3 && hangs && bombCol === 6 && s.p.mode !== 'stun', 'chain: set up: a rope hung down the shaft, a pot hung on its end, a bomb set 3 tiles from the rope\'s top; you, clear of the blast', J([col, rope, hangs, bombCol]));
	A(ev.boom > 0 && !ratHurtByBlast && ev.rope >= ev.boom && ev.drop > ev.rope && ev.stun > ev.drop, 'chain: the bomb goes off (the rat is too far to feel it); its fire takes the rope; the rope burns through and the pot drops; the pot lands on the rat', J(ev));
	A(rat.hp === 1 && !rat.dead && !potAlive && s.grids[0].count((v) => v === TL.ROPE) === 0, 'chain: the rat is stunned and has lost 1 health, the pot broke on it, and the rope is gone', J([rat.hp, rat.dead, potAlive]));
}

// ---------- levels come with things; your hands come through the exit; it all replays exactly
{
	let bad = [], counts = { rock: 0, pot: 0, skull: 0, rat: 0, hang: 0 };
	for (let seed = 1; seed <= 60; seed++) {
		const lv = G.makeLevel(seed * 7919, 1 + seed % 4), f = lv.front;
		const items = lv.things.filter((t) => !t.hang && ['rock', 'pot', 'skull'].includes(t.k)), rats = lv.things.filter((t) => t.k === 'rat');
		if (items.length < 8 || items.length > 14 || rats.length < 2 || rats.length > 4) bad.push('seed' + seed + ' counts ' + items.length + '/' + rats.length);
		for (const t of lv.things) {
			if (t.roof || t.layer === 1) continue;   // (under roofs: descent_harm_test.mjs; behind a door: descent_trade_test.mjs)
			counts[t.hang ? 'hang' : t.k] = (counts[t.hang ? 'hang' : t.k] || 0) + 1;
			if (t.hang ? !(f.get(t.x, t.y - 1) === TL.VINE && f.get(t.x, t.y) === TL.EMPTY) : !(f.get(t.x, t.y) === TL.EMPTY && f.get(t.x, t.y + 1) === TL.ROCK)) bad.push('seed' + seed + ' ' + t.k + ' badly placed');
		}
		if (new Set(lv.things.filter((t) => !t.hang && !t.roof).map((t) => (t.layer || 0) + ':' + t.x + ',' + t.y)).size !== lv.things.filter((t) => !t.hang && !t.roof).length) bad.push('seed' + seed + ' two things in one tile');
		if (J(G.makeLevel(seed * 7919, 1 + seed % 4).things) !== J(lv.things)) bad.push('seed' + seed + ' not the same twice');
	}
	A(!bad.length && counts.rock > 60 && counts.pot > 60 && counts.skull > 20 && counts.hang > 20, 'levels: each comes with 8-14 rocks, pots and skulls on its floors, 2-4 cave rats, and pots hung from vines; the same every time for a seed', J([bad.slice(0, 4), counts]));
	const s = E.newRun(321);
	run(s, '', 30); s.p.hp = 99;
	const settled = s.things.every((t) => t.hang || TH.KINDS[t.k].creature || (t.vx === 0 && t.vy === 0)) && s.things.length >= 10 && s.things.every((t) => !MV.boxSolid(s.grids[0], t.x, t.y, TH.KINDS[t.k].w * SUB, TH.KINDS[t.k].h * SUB));
	A(settled, 'levels: in a real level every thing rests on a floor (or hangs), none inside rock', String(s.things.length));
	const rock = TH.addThing(s, 'rock', s.p.x, s.p.y, 0); TH.pickUp(s, rock); s.p.bombs = 2;
	Object.assign(s.p, MV.makePlayer(s.lvl.exit.x, s.lvl.exit.y), { hold: rock.id, bombs: 2, ropes: 4, mode: 'ground' });
	run(s, ''); run(s, 'door'); run(s, '', 3);
	const held = TH.thingById(s, s.p.hold);
	A(s.level === 2 && held && held.k === 'rock' && held.held === 1 && s.p.bombs === 2 && s.things.filter((t) => t.k === 'rock' && t.held).length === 1, 'exit: what you hold, and your bombs and ropes, come down to the next level with you', J([s.level, held && held.k, s.p.bombs]));
	const snap1 = J(E.snapshot(s)), copy = E.restore(JSON.parse(snap1));
	const keys = ['right jump', 'swing', 'left', 'bomb', 'down swing', 'right', 'rope', 'up', 'left jump', ''];
	for (let i = 0; i < 1500; i++) { const m = keys[Math.floor(i / 23) % keys.length]; s.p.hp = copy.p.hp = 99; run(s, m); run(copy, m); }
	A(J(E.snapshot(copy)) === J(E.snapshot(s)) && whole(E.snapshot(s)) && J(E.snapshot(E.restore(JSON.parse(snap1)))) === snap1, 'snapshot: things, fires and fuses are all in it: a restored state plays 1,500 busy ticks exactly as the original, in whole numbers');
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
