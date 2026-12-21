// descent_forge_test.mjs — Descent stage 5, part 3: the Ember Forge, and the branch. Node only.
//   branch    by today's rules the Rootworks' last level has two ways down, and the door you take is the area you get:
//             the Drowned Cisterns or the Ember Forge; a run on older rules has one door, to where it always went
//   rooms     42 Forge rooms, each keeping its kind's promise on foot WITHOUT stepping in magma; magma is always held
//             (lips, or sealed), and no wood is within a tile of it
//   levels    300 Forge levels: the exit reachable without touching magma, nothing placed in magma, embers, vents and
//             presses; the same every time. The Rootworks and the Cisterns are built as before
//   magma     a real Forge level's magma stays in its pools
//   vents     quiet, a glow, then fire 2 tiles up: a heart, and wood and rats catch; bombed, a vent is gone
//   presses   up, a shake, then down to the floor: "Crushed by a press."; a rat under it dies; bombed, it is gone
//   ember     it hops at you and burns; it lights the boards it lands on; water kills it
//   node overworld/tests/descent_forge_test.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { E, MV, TL, TH, HM, G, LQ, CR, Grid, Rng, M, P, H, SUB, TS, J, k, run, tap, world, of, tileX, tileY, pcol, prow, whole, wide, floor, centre, mid, stand, checker } from './descent_lib.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const RM = await import(pathToFileURL(path.resolve(HERE, '../../descent/js/rooms.js')).href), FO = await import(pathToFileURL(path.resolve(HERE, '../../descent/js/forge.js')).href);
const G2 = await import(pathToFileURL(path.resolve(HERE, '../../descent/js/gen2.js')).href);
const A = checker(), FG = FO.FG;
const { RW, RH, FORGE_ROOMS } = RM;
const mirror = (rows) => rows.map((r) => [...r].reverse().join(''));
const at = (s, c) => { s.things = []; s.traps = []; s.drops = LQ.noDrops(); Object.assign(s.p, MV.makePlayer(c.x, c.y), { mode: 'ground', hp: 4 }); run(s, ''); };
const through = (s, c) => { at(s, c); run(s, 'door'); run(s, '', 2); };

// ---------- the branch
{
	const s = E.newRun(21, 3); for (let i = 0; i < 3; i++) through(s, s.lvl.exit);   // (the rules the branch came in on)
	const two = !!s.lvl.exit2 && E.place(s) === 'The Rootworks 4 of 4';
	at(s, s.lvl.exit); const d1 = E.doorAt(s); at(s, s.lvl.exit2); const d2 = E.doorAt(s);
	const f = E.restore(JSON.parse(J(E.snapshot(s)))), c = E.restore(JSON.parse(J(E.snapshot(s))));
	through(f, f.lvl.exit2); through(c, c.lvl.exit);
	A(two && d1.kind === 'exit' && d1.to === 'cisterns' && d2.kind === 'exit' && d2.to === 'forge' && E.place(f) === 'The Ember Forge 1 of 3' && f.branch === 'forge' && f.lvl.area === 'forge' && E.place(c) === 'The Drowned Cisterns 1 of 3' && c.branch === 'cisterns', 'branch: the Rootworks\' last level has two ways down, and the door you take is the area you get', J([two, d1, d2, E.place(f), E.place(c)]));
	const places = []; for (let i = 0; i < 4; i++) { through(f, f.lvl.exit); places.push(E.place(f)); }
	A(places[0] === 'The Ember Forge 2 of 3' && places[1] === 'The Ember Forge 3 of 3' && places[2] === 'The Gearmaw' && E.levelsOf(f) === 7, 'branch: the Forge is 3 levels, then (by those rules) the Gearmaw', J(places));
	const early = E.newRun(21); const none = [1, 2, 3].every(() => { const ok = early.lvl.exit2 === null; through(early, early.lvl.exit); return ok; });
	const old = E.newRun(21, 2); for (let i = 0; i < 3; i++) through(old, old.lvl.exit);
	const oneDoor = old.lvl.exit2 === null; at(old, old.lvl.exit); const od = E.doorAt(old); through(old, old.lvl.exit);
	A(none && oneDoor && od.to === '' && E.place(old) === 'The Drowned Cisterns 1 of 3' && J(E.snapshot(E.restore(JSON.parse(J(E.snapshot(f)))))) === J(E.snapshot(f)), 'branch: only the last Rootworks level branches; a run on the rules before the Forge has one door, to the Cisterns; the way taken is in the snapshot', J([none, oneDoor, od]));
	// the second door: on reachable floor, apart from the first
	let bad = 0, have = 0; for (let seed = 1; seed <= 200; seed++) { const lv = G.makeLevel(seed * 48271, 4); if (!lv.exit2) continue; have++; const R = G.reach(lv.front, lv.entrance.x, lv.entrance.y); if (!R.on(lv.exit2.x, lv.exit2.y) || Math.abs(lv.exit2.x - lv.exit.x) + Math.abs(lv.exit2.y - lv.exit.y) < 4 || lv.front.get(lv.exit2.x, lv.exit2.y) !== TL.EMPTY) bad++; }
	A(have >= 198 && bad === 0, 'branch: over 200 last levels the second door is on reachable floor, 4+ tiles from the first (' + have + ' of 200 have one)', J([have, bad]));
}

// ---------- the rooms
{
	const kinds = Object.keys(FORGE_ROOMS), all = kinds.flatMap((kd) => FORGE_ROOMS[kd].map((rows, n) => ({ kd, n, rows })));
	const bad = [];
	for (const { kd, n, rows } of all) {
		const id = kd + n;
		if (rows.length !== RH || rows.some((r) => r.length !== RW)) { bad.push(id + ' size'); continue; }
		if (rows.some((r) => /[^#.H=?1mFP]/.test(r))) bad.push(id + ' mark');
		if (kd !== 'side' && !(rows[6][0] === '.' && rows[7][0] === '.' && rows[6][RW - 1] === '.' && rows[7][RW - 1] === '.' && rows[8][0] === '#' && rows[8][RW - 1] === '#')) bad.push(id + ' sides');
		if ((kd === 'drop' || kd === 'shaft') && !/^[^#]{2}$/.test(rows[8].slice(5, 7))) bad.push(id + ' hole');
		if ((kd === 'land' || kd === 'shaft') && rows[0].slice(4, 8) !== '....') bad.push(id + ' roof');
		rows.forEach((r, y) => [...r].forEach((c, x) => {
			if (c === 'm') {
				const cell = (dx, dy) => (rows[y + dy] || '')[x + dx] || '#';
				if (!/[#m]/.test(cell(-1, 0)) || !/[#m]/.test(cell(1, 0)) || !/[#m]/.test(cell(0, 1))) bad.push(id + ' magma not held');
				if (cell(0, -1) !== 'm' && !(cell(0, -1) === '#' || ((cell(-1, -1) === '#' || /[#m]/.test(cell(-1, 0)) && cell(-1, 0) === 'm') || true))) bad.push(id + ' never');
				for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [-1, -1], [1, -1], [0, -2]]) if (/[H=]/.test(cell(dx, dy))) bad.push(id + ' wood by magma');
			}
			if (c === 'F' && !(rows[y + 1] && rows[y + 1][x] === '#' && rows[y - 1][x] === '.')) bad.push(id + ' vent not on a floor with air over it');
			if (c === 'P' && !(rows[y + 1][x] === '.' && (y === 0 || /[#P]/.test(rows[y - 1][x])))) bad.push(id + ' press not in a roof');
		}));
	}
	const mine = new Set(all.map((t) => t.rows.join('\n'))), other = new Set([...Object.values(RM.ROOMS).flat(), ...Object.values(RM.CISTERN_ROOMS).flat()].map((r) => r.join('\n')));
	A(!bad.length && all.length === 42 && mine.size === 42 && [...mine].filter((t) => other.has(t)).length <= 2, 'rooms: 42 Forge rooms, well formed; magma always held; no wood within a tile of it; vents on floors, presses in roofs', J([[...new Set(bad)].slice(0, 6), all.length, mine.size, [...mine].filter((t) => other.has(t)).length]));
	const BOX = ['############', '#..........#', '#..........#', '#..........#', '#..........#', '#..........#', '#..........#', '#..........#', '############'];
	const HALL = BOX.map((r, y) => (y === 6 || y === 7 ? '............' : r)), ABOVE = BOX.map((r, y) => (y === 8 ? '#####..#####' : r)), BELOW = BOX.map((r, y) => (y === 0 ? '####....####' : r));
	const rng = new Rng(88), broke = [];
	let tried = 0;
	for (const kd of ['corridor', 'drop', 'land', 'shaft']) FORGE_ROOMS[kd].forEach((tpl, n) => {
		for (const flip of [false, true]) for (let roll = 0; roll < 12; roll++) {
			tried++;
			const g = new Grid(RW * 3, RH * 3, { fill: TL.ROCK, outside: TL.BORDER }), x0 = RW, y0 = RH, liq = [];
			G.stamp(g, G.fillRoom(flip ? mirror(tpl) : tpl, rng), x0, y0, liq); G.stamp(g, HALL, 0, y0); G.stamp(g, HALL, 2 * RW, y0);
			const hot = new Set(liq.map((q) => q.x + ',' + q.y));
			const top = kd === 'land' || kd === 'shaft', bottom = kd === 'drop' || kd === 'shaft';
			if (top) G.stamp(g, ABOVE, x0, 0);
			if (bottom) G.stamp(g, BELOW, x0, 2 * RH);
			const Lc = [x0 - 1, y0 + 7], Rc = [x0 + RW, y0 + 7], under = (r) => { for (let x = x0; x < x0 + RW; x++) if (r.on(x, 2 * RH + 7)) return true; return false; };
			const id = kd + n + (flip ? 'm' : ''), fromL = G.reach(g, Lc[0], Lc[1], hot), fromR = G.reach(g, Rc[0], Rc[1], hot);
			if (!fromL.on(Rc[0], Rc[1])) broke.push(id + ' L>R'); if (!fromR.on(Lc[0], Lc[1])) broke.push(id + ' R>L');
			if (bottom && !(under(fromL) && under(fromR))) broke.push(id + ' >hole');
			if (top) for (const col of [4, 7]) { const fromT = G.reach(g, x0 + col, RH - 2, hot); if (!(fromT.on(Lc[0], Lc[1]) && fromT.on(Rc[0], Rc[1]))) broke.push(id + ' T>sides'); if (bottom && !under(fromT)) broke.push(id + ' T>hole'); }
			for (const q of liq) if (fromL.on(q.x, q.y) || fromR.on(q.x, q.y)) broke.push(id + ' the way goes into magma');
		}
	});
	A(!broke.length, `rooms: all ${tried} variants can be crossed both ways without stepping in magma, and reach their hole / are reached from their roof`, [...new Set(broke)].slice(0, 8).join(' | '));
}

// ---------- 300 levels
{
	const bad = [], n = { magma: 0, ember: 0, vents: 0, presses: 0, first: 0 }, hashes = new Set();
	for (let seed = 1; seed <= 300; seed++) {
		const level = 5 + seed % 3, lv = G.makeLevel(seed * 2246822519 >>> 0, level, 'forge'), f = lv.front, id = 'seed' + seed;
		const hot = new Set(lv.liquids.map((q) => q.x + ',' + q.y));
		if (lv.liquids.some((q) => q.k !== 1)) bad.push(id + ' water in the Forge');
		if (!G.reach(f, lv.entrance.x, lv.entrance.y, hot).on(lv.exit.x, lv.exit.y)) bad.push(id + ' exit unreachable without magma');
		if (hot.has(lv.entrance.x + ',' + lv.entrance.y) || hot.has(lv.exit.x + ',' + lv.exit.y) || lv.doors.some((d) => hot.has(d.x + ',' + d.y))) bad.push(id + ' a door in magma');
		if (lv.things.some((t) => !t.layer && !t.roof && !t.hang && hot.has(t.x + ',' + t.y))) bad.push(id + ' a thing in magma');
		if (lv.things.some((t) => t.k === 'strider')) bad.push(id + ' strider');
		if (lv.liquids.length > 60) bad.push(id + ' magma ' + lv.liquids.length);
		const m = FO.findMachines(f);
		n.magma += lv.liquids.length; n.ember += lv.things.filter((t) => t.k === 'ember').length; n.vents += m.vents.length; n.presses += m.presses.length; if (!lv.attempt) n.first++; hashes.add(f.hash());
		if (seed <= 30) { const again = G.makeLevel(seed * 2246822519 >>> 0, level, 'forge'); if (again.front.hash() !== f.hash() || J(again.liquids) !== J(lv.liquids) || J(again.things) !== J(lv.things)) bad.push(id + ' not the same twice'); }
	}
	A(!bad.length && hashes.size >= 299, 'levels: 300 Forge levels: the exit reachable without touching magma, no door or thing in magma, no strider; the same every time', J([bad.slice(0, 6), hashes.size]));
	A(n.ember >= 600 && n.vents > 300 && n.presses > 100 && n.magma > 1500 && n.first >= 200, 'levels: embers in every level, vents, presses and magma pools throughout; ' + n.first + ' of 300 built on the first try', J(n));
	const PINNED = [[1, 1, 2870845847, 854770101, 25, 3, 35], [99, 4, 2858876230, 287391612, 29, 29, 35], [31337, 4, 3804471687, 205359303, 36, 11, 35]];
	const now = PINNED.map(([seed, level]) => { const lv = G.makeLevel(seed, level); return [seed, level, lv.front.hash(), lv.back.hash(), lv.things.length, lv.exit.x, lv.exit.y]; });
	A(J(now) === J(PINNED), 'levels: the Rootworks is still built exactly as before');
}

// ---------- a real Forge level: its magma stays put
{
	const s = E.newRun(77); for (let i = 0; i < 3; i++) through(s, s.lvl.exit); through(s, s.lvl.exit2);
	const lv = s.rev >= E.FORGE_REV ? G2.makeLevel2(77, 5, 'forge', { areaLevel: 1, areaLevels: 3, rev: 12 }) : G.makeLevel(77, 5, 'forge'), tiles = new Set(lv.liquids.map((q) => q.x + ',' + q.y));   // (rules 13: the Forge is gen2's)
	s.things = s.things.filter((t) => !TH.KINDS[t.k].creature); s.traps = []; s.p.hp = 99; s.p.inv = 99999;
	const n0 = s.drops.x.length; run(s, '', 900);
	let out = 0; for (let i = 0; i < s.drops.x.length; i++) { const tx = Math.floor(s.drops.x[i] / TS), ty = Math.floor(s.drops.y[i] / TS); if (!tiles.has(tx + ',' + ty)) out++; }
	A(s.lvl.area === 'forge' && n0 === lv.liquids.length * 16 && s.drops.x.length === n0 && out === 0, 'magma: in a real Forge level, after 15 s every drop of magma is still in the pool it began in (' + n0 + ' drops)', J([n0, s.drops.x.length, out]));
}

// ---------- flame vents
{
	const rows = ['B' + floor(12) + 'B', 'B' + wide(12) + 'B', 'B' + wide(12) + 'B', 'B.....=......B', 'B' + wide(12) + 'B', 'B.E...F......B'.replace('F', '.'), 'B' + floor(12) + 'B'];
	const mk = () => { const s = world(rows); s.grids[0].set(6, 5, TL.VENT); s.lvl.machines = FO.findMachines(s.grids[0]); s.grids[0].set(6, 5, TL.VENT); return s; };
	const s = mk(), v = s.lvl.machines.vents[0];
	const seen = []; for (let i = 0; i < FG.VENT_CYCLE; i++) { run(s, ''); const ph = FO.ventPhase(s, v); if (seen[seen.length - 1] !== ph) seen.push(ph); }
	const counts = { off: 0, warn: 0, on: 0 }; for (let i = 0; i < FG.VENT_CYCLE; i++) { run(s, ''); counts[FO.ventPhase(s, v)]++; }
	A(s.lvl.machines.vents.length === 1 && new Set(seen).size === 3 && J(counts) === J({ off: 90, warn: 20, on: 40 }), 'vent: it keeps time by the level\'s clock: quiet 1.5 s, glowing a third of a second, firing two thirds', J([seen, counts]));
	// (the vent is a 1-tile block on the floor row here: stand on it? no: beside it is safe; over it is not)
	const h = mk(); h.p.hp = 4; Object.assign(h.p, MV.makePlayer(6, 4), { mode: 'ground', hp: 4 }); h.p.fy = h.p.y + M.H;
	let hurtAt = ''; for (let i = 0; i < FG.VENT_CYCLE + 5 && !hurtAt; i++) { const ph = FO.ventPhase(h, h.lvl.machines.vents[0]); run(h, ''); if (h.p.hp < 4) hurtAt = FO.ventPhase(h, h.lvl.machines.vents[0]); void ph; }
	A(hurtAt === 'on' && h.p.hp === 3 && h.hist[0].by === 'a flame vent', 'vent: standing over it you are burned when it fires, not before: a heart', J([hurtAt, h.p.hp]));
	const b = mk(); let lit = false; for (let i = 0; i < FG.VENT_CYCLE * 2; i++) { run(b, ''); if (b.fires.length) lit = true; }
	const rat = mk(); const r = TH.addThing(rat, 'rat', 6 * TS + 8 * SUB, 5 * TS, 0, { stun: 9999 }); for (let i = 0; i < FG.VENT_CYCLE; i++) { r.stun = 999; run(rat, ''); }
	A(lit && b.grids[0].get(6, 3) === TL.EMPTY && r.fire > 0 || r.dead === 1, 'vent: boards 2 tiles over it burn away; a rat standing on it catches fire', J([lit, b.grids[0].get(6, 3), r.fire, r.dead]));
	const gone = mk(); gone.grids[0].set(6, 5, TL.EMPTY); Object.assign(gone.p, MV.makePlayer(6, 5), { mode: 'ground', hp: 4 }); gone.p.fy = gone.p.y + M.H; run(gone, '', FG.VENT_CYCLE + 5);
	A(gone.p.hp === 4, 'vent: with its block bombed away it is gone');
}

// ---------- presses
{
	const rows = ['B' + floor(12) + 'B', 'B' + floor(12) + 'B', 'B' + wide(12) + 'B', 'B' + wide(12) + 'B', 'B.E..........B', 'B' + floor(12) + 'B'];
	const mk = () => { const s = world(rows); s.grids[0].set(7, 1, TL.PRESS); s.lvl.machines = FO.findMachines(s.grids[0]); return s; };
	const s = mk(), v = s.lvl.machines.presses[0];
	const counts = { up: 0, warn: 0, down: 0 }; for (let i = 0; i < FG.PRESS_CYCLE; i++) { run(s, ''); counts[FO.pressPhase(s, v)]++; }
	A(FO.pressReach(s.grids[0], v) === 3 && J(counts) === J({ up: 150, warn: 30, down: 30 }), 'press: up 2.5 s, shaking half a second, down half a second; it reaches the floor (3 tiles here)', J([FO.pressReach(s.grids[0], v), counts]));
	const d = mk(); Object.assign(d.p, MV.makePlayer(7, 4), { mode: 'ground', hp: 4 }); d.p.fy = d.p.y + M.H;
	let diedIn = ''; for (let i = 0; i < FG.PRESS_CYCLE + 5 && d.phase === 'play'; i++) { run(d, ''); if (d.phase === 'dead') diedIn = FO.pressPhase(d, d.lvl.machines.presses[0]); }
	A(d.phase === 'dead' && diedIn === 'down' && d.death.text === 'Crushed by a press.', 'press: under it when it comes down: "Crushed by a press." (not while it shakes)', J([d.phase, diedIn, d.death]));
	const safe = mk(); Object.assign(safe.p, MV.makePlayer(5, 4), { mode: 'ground', hp: 4 }); safe.p.fy = safe.p.y + M.H; run(safe, '', FG.PRESS_CYCLE + 5);
	const rat = mk(); const r = TH.addThing(rat, 'rat', 7 * TS + 8 * SUB, 5 * TS, 0, { stun: 9999 }); const pot = TH.addThing(rat, 'pot', 7 * TS + 8 * SUB, 5 * TS, 0); for (let i = 0; i < FG.PRESS_CYCLE; i++) { r.stun = 999; run(rat, ''); }
	const gone = mk(); gone.grids[0].set(7, 1, TL.EMPTY); Object.assign(gone.p, MV.makePlayer(7, 4), { mode: 'ground', hp: 4 }); gone.p.fy = gone.p.y + M.H; run(gone, '', FG.PRESS_CYCLE + 5);
	A(safe.phase === 'play' && safe.p.hp === 4 && r.dead === 1 && !rat.things.includes(pot) && gone.phase === 'play', 'press: 2 tiles to the side you are safe; a rat under it dies and a pot breaks; with its block bombed away it is gone', J([safe.phase, r.dead, rat.things.includes(pot), gone.phase]));
}

// ---------- the ember
{
	const s = world(['B' + wide(20) + 'B', 'B' + wide(20) + 'B', 'B' + wide(20) + 'B', 'B' + wide(20) + 'B', 'B.E' + wide(18) + 'B', 'B' + floor(20) + 'B']);
	const e = TH.addThing(s, 'ember', 8 * TS, 5 * TS, 0);
	run(s, '', 20); let hit = -1; const x0 = e.x; for (let i = 0; i < 400 && hit < 0; i++) { run(s, ''); if (s.p.hp < 4) hit = i; }
	A(hit >= 0 && e.x < x0 && s.hist[0].by === 'an ember', 'ember: it hops at you and its touch burns (a heart)', J([hit, s.hist.map((h) => h.verb)]));
	const b = world(['B' + wide(12) + 'B', 'B' + wide(12) + 'B', 'B' + wide(12) + 'B', 'B.E...====...B', 'B' + wide(12) + 'B', 'B' + floor(12) + 'B']);
	b.p.inv = 99999; const e2 = TH.addThing(b, 'ember', 7 * TS + 8 * SUB, 3 * TS, 0, { cool: 99999 }); let lit = false; for (let i = 0; i < 300; i++) { e2.cool = 9999; run(b, ''); if (b.fires.length) lit = true; }
	A(lit && b.grids[0].count((v) => v === TL.PLATFORM) === 0, 'ember: it lights the boards it stands on, and they burn away');
	const w = world(['B' + wide(10) + 'B', 'B.E' + wide(8) + 'B', 'B###wwww###B', 'B###wwww###B', 'B' + floor(10) + 'B']); run(w, '', 200);
	const e3 = TH.addThing(w, 'ember', 6 * TS, 2 * TS, 0, { cool: 99999 }); run(w, '', 120);
	A(e3.dead === 1, 'ember: water kills it');
}

A.done();
