// descent_stones_test.mjs — Descent: the Vaults' rolling stones (descent/js/stones.js; rules 8). Node only.
//   rules     rules 8: a Vaults level has 1 or 2 stones; a run on rules 7 has none and is otherwise the same level
//   places    300 Vaults levels: each stone on open floor with 5 tiles of floor beside it, 8 tiles from the way in,
//             10 from the other stone, on nothing else's tile; the same every time
//   wakes     only for the adventurer in its row, within 7 tiles, with nothing between; it shudders half a second first
//   rolls     faster than a run, at 2 hearts and knocked flat; it can be jumped; it crushes what it rolls over, rolls
//             off a ledge and on, and breaks on the first wall; the death recap names it
//   exact     whole numbers; a snapshot in mid-roll restores to the same run; the Codex knows it; replays carry rules 8
//   node overworld/tests/descent_stones_test.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { E, MV, TL, TH, G, LQ, M, SUB, TS, J, run, world, of, tileX, tileY, whole, checker } from './descent_lib.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const imp = (f) => import(pathToFileURL(path.resolve(HERE, '../..', f)).href);
const SN = await imp('descent/js/stones.js'), CX = await imp('descent/js/codex.js'), RP = await imp('descent/js/replay.js'), { Tape } = await imp('site/plat/tape.js');
const A = checker(), ST = SN.ST;
const stone = (s, x, floorRow) => TH.addThing(s, 'stone', x * TS + (TS >> 1), floorRow * TS, 0);
const at = (s, c) => { s.things = []; s.traps = []; s.drops = LQ.noDrops(); Object.assign(s.p, MV.makePlayer(c.x, c.y), { mode: 'ground', hp: 4 }); run(s, ''); };
const through = (s, c) => { at(s, c); run(s, 'door'); run(s, '', 2); };
const HALL = (e, extra = {}) => { const rows = ['########################', '#......................#', '#......................#', '#......................#', '########################'].map((r) => [...r]); rows[3][e] = 'E'; for (const [x, c] of Object.entries(extra)) rows[3][x] = c; return world(rows.map((r) => r.join(''))); };

// ---------- the rules
{
	A(E.RULES_REV >= 8 && ST.REV === 8 && RP.REPLAY_FORMAT >= 8, 'rules: the stones came with rules 8');
	const now = E.newRun(21, 8), old = E.newRun(21, 7);   // (rules 8 against 7: from rules 14 the Vaults are gen2's, a different level)
	for (const s of [now, old]) for (let i = 0; i < 7; i++) through(s, s.lvl.exit);
	const rest = (s) => J(s.things.filter((t) => t.k !== 'stone').map((t) => [t.k, t.x, t.y, t.layer]));
	const n = of(now, 'stone').length;
	A(E.place(now) === 'The Vaults 1 of 3' && n >= 1 && n <= ST.MOST && of(old, 'stone').length === 0 && rest(now) === rest(old) && J(now.grids[0]) === J(old.grids[0]),
		'rules: a Vaults level has 1 or 2 stones; the same run on rules 7 has none, and everything else is where it was', J([n, of(old, 'stone').length]));
	const first = E.newRun(21);
	A(of(first, 'stone').length === 0, 'rules: no stones above the Vaults');
	const again = E.newRun(21, 8); for (let i = 0; i < 7; i++) through(again, again.lvl.exit);
	A(J(E.snapshot(again)) === J(E.snapshot(now)), 'rules: the same seed, the same stones');
	const gen2 = E.newRun(21); for (let i = 0; i < 7; i++) through(gen2, gen2.lvl.exit);
	A(gen2.rev >= 14 && E.place(gen2) === 'The Vaults 1 of 3' && of(gen2, 'stone').length >= 1 && of(gen2, 'stone').length <= ST.MOST, 'rules 14: a Vaults level built by gen2 has its stones too', String(of(gen2, 'stone').length));
}

// ---------- where they are put
{
	const bad = [], n = [0, 0, 0];
	for (let seed = 1; seed <= 300; seed++) {
		const level = 8 + seed % 3, sd = seed * 2654435761 >>> 0, lv = G.makeLevel(sd, level, 'vaults'), g = lv.front, id = 'seed' + seed;
		const s = { seed: sd, things: [], nextId: 1 }, got = SN.placeStones(s, lv, level);
		n[got]++;
		if (got > ST.MOST || got !== s.things.length) bad.push(id + ' count ' + got);
		const cells = s.things.map((t) => ({ x: tileX(t), y: tileY(t) }));
		for (const c of cells) {
			const open = (x) => g.get(x, c.y) === TL.EMPTY && TL.isSolid(g.get(x, c.y + 1));
			let l = 0, r = 0; while (open(c.x - l - 1)) l++; while (open(c.x + r + 1)) r++;
			if (!open(c.x)) bad.push(id + ' not on open floor');
			if (Math.max(l, r) < ST.RUN) bad.push(id + ' no room to roll ' + l + '/' + r);
			if (Math.abs(c.x - lv.entrance.x) + Math.abs(c.y - lv.entrance.y) < ST.AWAY) bad.push(id + ' at the way in');
			if (lv.things.some((t) => !t.layer && t.x === c.x && t.y === c.y)) bad.push(id + ' on a thing');
		}
		if (cells.length === 2 && Math.abs(cells[0].x - cells[1].x) + Math.abs(cells[0].y - cells[1].y) < ST.APART) bad.push(id + ' two together');
		const s2 = { seed: sd, things: [], nextId: 1 }; SN.placeStones(s2, lv, level);
		if (J(s2.things) !== J(s.things)) bad.push(id + ' not the same twice');
		if (!s.things.every(whole)) bad.push(id + ' not whole numbers');
	}
	A(!bad.length, 'places: 300 Vaults levels: every stone on open floor with room to roll, away from the way in and from each other', bad.slice(0, 6).join(' ; '));
	A(n[0] <= 15 && n[1] >= 60 && n[2] >= 60, 'places: nearly every level has one or two (none only where no floor is long enough)', J(n));
}

// ---------- what wakes it
{
	const far = HALL(2); const a = stone(far, 14, 4); run(far, '', 120);
	A(a.st === 0 && a.vx === 0 && far.p.hp === 4, 'wakes: 12 tiles away it sleeps');
	const near = HALL(8); const b = stone(near, 14, 4); run(near, '', 2);
	const woke = b.st, faced = b.face, still = b.vx; run(near, '', ST.RUMBLE - 3);
	const before = [b.st, b.vx]; run(near, '', 3);
	A(woke === 1 && faced === -1 && still === 0 && before[0] === 1 && before[1] === 0 && b.st === 2 && b.vx < 0 && ST.RUMBLE === 30 && ST.SEES === 7,
		'wakes: within 7 tiles in its row it shudders for half a second, facing you, and only then rolls', J([woke, faced, before, b.st, b.vx]));
	const walled = HALL(8, { 11: '#' }); const c = stone(walled, 14, 4); run(walled, '', 120);
	A(c.st === 0, 'wakes: not through a wall');
	const up = world(['################', '#..............#', '#E.............#', '#####..........#', '#..............#', '#..............#', '################']);
	const d = stone(up, 5, 6); run(up, '', 120);
	A(d.st === 0, 'wakes: not for someone on the ledge above its row');
	const rat = world(['################', '#..............#', '#E.............#', '####...........#', '#..............#', '#....R.........#', '################']);
	const e = stone(rat, 10, 6); run(rat, '', 200);
	A(e.st === 0 && of(rat, 'rat').length === 1, 'wakes: a creature in its row does not start it');
}

// ---------- rolling
{
	const s = HALL(8), a = stone(s, 14, 4);
	let hitAt = -1, x0 = a.x, speed = 0;
	for (let t = 0; t < 200 && !a.gone; t++) { const x = a.x; run(s, ''); if (a.st === 2 && !a.gone && s.p.hp === 4) speed = Math.max(speed, x - a.x); if (hitAt < 0 && s.p.hp < 4) hitAt = t; }
	A(hitAt > ST.RUMBLE && s.p.hp === 2 && speed === TH.P.HURT && speed > 2 * M.WALK && speed > M.RUN, 'rolls: it reaches you at 3.5 pixels a tick (a run is 1.75) and costs 2 hearts', J([hitAt, s.p.hp, speed]));
	A(a.gone === 1 && of(s, 'stone').length === 0 && a.x < x0, 'rolls: it rolls on over you and breaks on the wall behind');
	const flat = HALL(8), b = stone(flat, 14, 4); let stunned = false;
	for (let t = 0; t < 90; t++) { run(flat, ''); if (flat.p.mode === 'stun') stunned = true; }
	A(stunned, 'rolls: it knocks you flat');
	// it can be jumped: some moment to leave the ground clears it
	const clears = [];
	for (let j = 30; j <= 60; j += 2) { const w = HALL(8), c = stone(w, 14, 4); run(w, '', j); run(w, 'jump', 22); for (let t = 0; t < 140 && !c.gone; t++) run(w, ''); if (w.p.hp === 4 && c.gone) clears.push(j); }
	A(clears.length >= 3, 'rolls: it can be jumped (several moments to leave the ground clear it)', J(clears));
	// what it rolls over
	const crowd = HALL(6, { 9: 'R' }), d = stone(crowd, 12, 4); let ratDead = -1, stoneThere = false;
	for (let t = 0; t < 200 && !d.gone; t++) { run(crowd, ''); if (ratDead < 0 && !crowd.things.some((x) => x.k === 'rat' && !x.dead && !x.gone)) { ratDead = t; stoneThere = !d.gone && d.st === 2; } }
	A(ratDead > 0 && stoneThere && crowd.p.hp === 2, 'rolls: it crushes a rat in its way and rolls on to you', J([ratDead, stoneThere, crowd.p.hp]));
	// off a ledge
	const drop = world(['################', '#..............#', '#.........E....#', '####......###..#', '#..............#', '################']);
	const f = stone(drop, 3, 3); let landed = false, rolledBelow = false;
	for (let t = 0; t < 300 && !f.gone; t++) { run(drop, ''); if (tileY(f) === 4 && f.vy === 0) { landed = true; if (f.vx > 0 && tileX(f) >= 6) rolledBelow = true; } }
	A(f.st !== 0 && landed && rolledBelow && f.gone === 1 && drop.p.hp === 4, 'rolls: off its ledge, it lands and keeps rolling the same way, and breaks on the wall below you', J([landed, rolledBelow, f.gone, drop.p.hp]));
	// the recap names it
	const last = HALL(8), g = stone(last, 14, 4); last.p.hp = 2; run(last, '', 120); void g;
	A(last.phase === 'dead' && /rolling stone/.test(last.death.text), 'rolls: the recap names it', last.death ? last.death.text : last.phase);
	A(!TH.KINDS.stone.pick && !TH.KINDS.stone.creature && !TH.KINDS.stone.fragile && TH.KINDS.stone.dmg === 2, 'rolls: a stone is not carried, not alive and not broken by a blow');
}

// ---------- exact
{
	const s = HALL(8), a = stone(s, 14, 4); run(s, '', ST.RUMBLE + 8);
	const snap = JSON.parse(J(E.snapshot(s))), t = E.restore(snap);
	A(a.st === 2 && whole(E.snapshot(s)), 'exact: whole numbers in mid-roll');
	run(s, '', 60); run(t, '', 60);
	A(J(E.snapshot(s)) === J(E.snapshot(t)) && s.p.hp === 2, 'exact: a snapshot in mid-roll restores to the same run');
	const seen = {}, w = HALL(8); stone(w, 12, 4);
	A(CX.BY_ID.stone && CX.BY_ID.stone.name === 'Rolling stone' && CX.observe(w, seen).includes('stone') && seen.stone === 1, 'exact: the Codex knows a rolling stone when it sees one');
	const tape = new Tape(); for (let i = 0; i < 40; i++) tape.push(i % 3);
	const packed = RP.pack(77, tape, 8), back = RP.unpack(packed), old = RP.unpack(RP.pack(77, tape, 7));
	A(back && back.rev === 8 && back.seed === 77 && old && old.rev === 7, 'exact: a replay carries rules 8; one of rules 7 is still read as rules 7', J([back && back.rev, old && old.rev]));
}

A.done();
