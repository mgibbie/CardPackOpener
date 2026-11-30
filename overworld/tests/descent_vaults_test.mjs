// descent_vaults_test.mjs — Descent stage 6, part 1: the Vaults, the third area. Node only.
//   route     by today's rules a run is the Rootworks (4), the Cisterns or the Forge (3), the Vaults (3), then the
//             Gearmaw: 10 levels and the hall. A run on older rules goes from its second area straight to the Gearmaw
//   rooms     42 Vaults rooms, each keeping its kind's promise on foot; slabs sit in roofs with 3+ open tiles under them
//   levels    300 Vaults levels: the exit reachable, armour and treasure where the rooms mark them, always a key and
//             its lockbox, the crowds thinned; the same every time. The older areas are built as before
//   slabs     a body under one: it shakes for a quarter of a second, then falls: 2 hearts and knocked flat. Walk
//             straight through and it misses. A thrown rock brings it down. It breaks where it lands. Bombed, it is gone
//   armour    a statue until you come within 3 tiles; it lifts its head for half a second, then walks at you and never
//             off its ledge; it strikes for 2 and knocks you flat; struck first, it wakes; 4 hits of the sword end it
//   node overworld/tests/descent_vaults_test.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { E, MV, TL, TH, G, LQ, CR, TP, Grid, Rng, M, SUB, TS, J, run, world, wide, floor, checker } from './descent_lib.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const RM = await import(pathToFileURL(path.resolve(HERE, '../../descent/js/rooms.js')).href), FO = await import(pathToFileURL(path.resolve(HERE, '../../descent/js/forge.js')).href);
const A = checker(), C = CR.C, TRP = TP.TR;
const { RW, RH, VAULT_ROOMS } = RM;
const mirror = (rows) => rows.map((r) => [...r].reverse().join(''));
const at = (s, c) => { s.things = []; s.traps = []; s.drops = LQ.noDrops(); Object.assign(s.p, MV.makePlayer(c.x, c.y), { mode: 'ground', hp: 4 }); run(s, ''); };
const through = (s, c) => { at(s, c); run(s, 'door'); run(s, '', 2); };
const put = (s, x, y) => { Object.assign(s.p, MV.makePlayer(x, y), { mode: 'ground', hp: 4 }); s.p.fy = s.p.y + M.H; };

// ---------- the route
{
	for (const way of ['exit', 'exit2']) {
		const s = E.newRun(21), places = [];
		for (let i = 0; i < 3; i++) through(s, s.lvl.exit);
		through(s, s.lvl[way]);
		for (let i = 0; i < 6; i++) { places.push(E.place(s)); through(s, s.lvl.exit); }
		const mid = way === 'exit' ? 'The Drowned Cisterns' : 'The Ember Forge';
		A(J(places) === J([mid + ' 1 of 3', mid + ' 2 of 3', mid + ' 3 of 3', 'The Vaults 1 of 3', 'The Vaults 2 of 3', 'The Vaults 3 of 3']) && E.place(s) === 'The Gearmaw' && !!s.boss && E.levelsOf(s) === 10 && E.LEVELS === 10 && s.rev === E.RULES_REV,
			'route: after ' + mid + ' come the Vaults (3 levels), then the Gearmaw: 10 levels and the hall', J(places));
	}
	const old = E.newRun(21, 3); for (let i = 0; i < 7; i++) through(old, old.lvl.exit);
	const fresh = E.newRun(21); for (let i = 0; i < 7; i++) through(fresh, fresh.lvl.exit);
	const back = E.restore(JSON.parse(J(E.snapshot(fresh))));
	A(E.place(old) === 'The Gearmaw' && E.levelsOf(old) === 7 && E.place(fresh) === 'The Vaults 1 of 3' && fresh.lvl.area === 'vaults' && J(E.snapshot(back)) === J(E.snapshot(fresh)) && back.lvl.machines.slabs.length === fresh.lvl.machines.slabs.length,
		'route: a run on the rules before the Vaults goes from its second area to the Gearmaw; a Vaults level snapshots and restores exactly', J([E.place(old), E.place(fresh)]));
	const j = JSON.parse(J(E.snapshot(fresh))); delete j.lvl.machines.slabs;
	A(E.restore(j).lvl.machines.slabs.length === 0, 'route: a save from before slabs existed restores (with none)');
}

// ---------- the rooms
{
	const kinds = Object.keys(VAULT_ROOMS), all = kinds.flatMap((kd) => VAULT_ROOMS[kd].map((rows, n) => ({ kd, n, rows })));
	const bad = [];
	for (const { kd, n, rows } of all) {
		const id = kd + n;
		if (rows.length !== RH || rows.some((r) => r.length !== RW)) { bad.push(id + ' size'); continue; }
		if (rows.some((r) => /[^#.H=?1SAg]/.test(r))) bad.push(id + ' mark');
		if (kd !== 'side' && !(rows[6][0] === '.' && rows[7][0] === '.' && rows[6][RW - 1] === '.' && rows[7][RW - 1] === '.' && rows[8][0] === '#' && rows[8][RW - 1] === '#')) bad.push(id + ' sides');
		if ((kd === 'drop' || kd === 'shaft') && !/^[^#]{2}$/.test(rows[8].slice(5, 7))) bad.push(id + ' hole');
		if ((kd === 'land' || kd === 'shaft') && rows[0].slice(4, 8) !== '....') bad.push(id + ' roof');
		rows.forEach((r, y) => [...r].forEach((c, x) => {
			if (c === 'S' && !(y > 0 && /[#S]/.test(rows[y - 1][x]) && [1, 2, 3].every((d) => rows[y + d] && /[.gA]/.test(rows[y + d][x])))) bad.push(id + ' slab not in a roof with 3 open tiles under it');
			if ((c === 'A' || c === 'g') && !(rows[y + 1] && /[#=]/.test(rows[y + 1][x]))) bad.push(id + ' ' + c + ' without a floor');
			if (c === 'A') for (let d = 1; d <= 6 && rows[y - d]; d++) { if (rows[y - d][x] === 'S') bad.push(id + ' armour under a slab'); if (rows[y - d][x] === '#') break; }
		}));
	}
	const mine = new Set(all.map((t) => t.rows.join('\n'))), other = new Set([...Object.values(RM.ROOMS).flat(), ...Object.values(RM.CISTERN_ROOMS).flat(), ...Object.values(RM.FORGE_ROOMS).flat()].map((r) => r.join('\n')));
	const shared = [...mine].filter((t) => other.has(t)).length;
	A(!bad.length && all.length === 42 && mine.size === 42 && shared <= 2, 'rooms: 42 Vaults rooms, well formed: slabs in roofs with 3 open tiles under them, armour and treasure on floors', J([[...new Set(bad)].slice(0, 6), all.length, mine.size, shared]));
	const BOX = ['############', '#..........#', '#..........#', '#..........#', '#..........#', '#..........#', '#..........#', '#..........#', '############'];
	const HALL = BOX.map((r, y) => (y === 6 || y === 7 ? '............' : r)), ABOVE = BOX.map((r, y) => (y === 8 ? '#####..#####' : r)), BELOW = BOX.map((r, y) => (y === 0 ? '####....####' : r));
	const rng = new Rng(89), broke = [];
	let tried = 0;
	for (const kd of ['corridor', 'drop', 'land', 'shaft']) VAULT_ROOMS[kd].forEach((tpl, n) => {
		for (const flip of [false, true]) for (let roll = 0; roll < 12; roll++) {
			tried++;
			const g = new Grid(RW * 3, RH * 3, { fill: TL.ROCK, outside: TL.BORDER }), x0 = RW, y0 = RH;
			G.stamp(g, G.fillRoom(flip ? mirror(tpl) : tpl, rng), x0, y0, []); G.stamp(g, HALL, 0, y0); G.stamp(g, HALL, 2 * RW, y0);
			const top = kd === 'land' || kd === 'shaft', bottom = kd === 'drop' || kd === 'shaft';
			if (top) G.stamp(g, ABOVE, x0, 0);
			if (bottom) G.stamp(g, BELOW, x0, 2 * RH);
			const Lc = [x0 - 1, y0 + 7], Rc = [x0 + RW, y0 + 7], under = (r) => { for (let x = x0; x < x0 + RW; x++) if (r.on(x, 2 * RH + 7)) return true; return false; };
			const id = kd + n + (flip ? 'm' : ''), fromL = G.reach(g, Lc[0], Lc[1]), fromR = G.reach(g, Rc[0], Rc[1]);
			if (!fromL.on(Rc[0], Rc[1])) broke.push(id + ' L>R'); if (!fromR.on(Lc[0], Lc[1])) broke.push(id + ' R>L');
			if (bottom && !(under(fromL) && under(fromR))) broke.push(id + ' >hole');
			if (top) for (const col of [4, 7]) { const fromT = G.reach(g, x0 + col, RH - 2); if (!(fromT.on(Lc[0], Lc[1]) && fromT.on(Rc[0], Rc[1]))) broke.push(id + ' T>sides'); if (bottom && !under(fromT)) broke.push(id + ' T>hole'); }
		}
	});
	A(!broke.length, `rooms: all ${tried} variants can be crossed both ways, and reach their hole / are reached from their roof`, [...new Set(broke)].slice(0, 8).join(' | '));
}

// ---------- 300 levels
{
	const bad = [], n = { armour: 0, gold: 0, slabs: 0, first: 0, wings: 0 }, hashes = new Set();
	for (let seed = 1; seed <= 300; seed++) {
		const level = 8 + seed % 3, lv = G.makeLevel(seed * 2654435761 >>> 0, level, 'vaults'), f = lv.front, id = 'seed' + seed;
		if (!G.reach(f, lv.entrance.x, lv.entrance.y).on(lv.exit.x, lv.exit.y)) bad.push(id + ' exit unreachable');
		if (lv.liquids.length) bad.push(id + ' liquid');
		if (lv.things.some((t) => t.k === 'strider' || t.k === 'maw')) bad.push(id + ' a maw toad or a strider');
		const count = (kk) => lv.things.filter((t) => t.k === kk).length;
		if (count('key') !== 1 || count('box') !== 1) bad.push(id + ' key/box ' + count('key') + '/' + count('box'));
		if (count('wing') > 4 || count('spider') > 3 || count('rat') > 2 || count('armour') > 4) bad.push(id + ' crowd');
		for (const t of lv.things) if ((t.k === 'armour' || (t.k === 'gold' && t.more && t.more.val >= 500)) && !(f.get(t.x, t.y) === TL.EMPTY && (TL.isSolid(f.get(t.x, t.y + 1)) || TL.isLedge(f, t.x, t.y + 1)))) bad.push(id + ' ' + t.k + ' not on a floor');
		if (lv.things.some((t) => t.k === 'armour' && Math.abs(t.x - lv.entrance.x) + Math.abs(t.y - lv.entrance.y) <= 6)) bad.push(id + ' armour at the entrance');
		n.armour += count('armour'); n.gold += lv.things.filter((t) => t.k === 'gold' && t.more.val >= 500).length; n.slabs += FO.findMachines(f).slabs.length; n.wings += count('wing'); if (!lv.attempt) n.first++; hashes.add(f.hash());
		if (seed <= 30) { const again = G.makeLevel(seed * 2654435761 >>> 0, level, 'vaults'); if (again.front.hash() !== f.hash() || J(again.things) !== J(lv.things)) bad.push(id + ' not the same twice'); }
	}
	A(!bad.length && hashes.size >= 299, 'levels: 300 Vaults levels: the exit reachable, one key and one lockbox, the crowds thinned, armour and treasure on floors; the same every time', J([bad.slice(0, 6), hashes.size]));
	A(n.armour >= 450 && n.gold >= 600 && n.slabs >= 600 && n.first >= 240, 'levels: armour, treasure and slabs throughout; ' + n.first + ' of 300 built on the first try', J(n));
	const PINNED = [[1, 1, 2870845847, 854770101, 25, 3, 35], [99, 4, 2858876230, 287391612, 29, 29, 35], [31337, 4, 3804471687, 205359303, 36, 11, 35]];
	const now = PINNED.map(([seed, level]) => { const lv = G.makeLevel(seed, level); return [seed, level, lv.front.hash(), lv.back.hash(), lv.things.length, lv.exit.x, lv.exit.y]; });
	const sig = (area, lvl) => { const lv = G.makeLevel(4242, lvl, area); return [lv.front.hash(), lv.things.length, lv.liquids.length]; };
	A(J(now) === J(PINNED), 'levels: the Rootworks is still built exactly as before');
	A(J([sig('cisterns', 5), sig('forge', 6)]) === J(PIN2()), 'levels: so are the Cisterns and the Forge', J([sig('cisterns', 5), sig('forge', 6)]));
}
function PIN2() { return [[4064846097, 33, 62], [2738482793, 33, 8]]; }   // (as the code before the Vaults built them)

// ---------- slabs
{
	const rows = ['B' + floor(12) + 'B', 'B' + floor(12) + 'B', 'B' + wide(12) + 'B', 'B' + wide(12) + 'B', 'B' + wide(12) + 'B', 'B.E..........B', 'B' + floor(12) + 'B'];
	const mk = () => { const s = world(rows); s.grids[0].set(7, 1, TL.SLAB); s.lvl.machines = FO.findMachines(s.grids[0]); return s; };
	const s = mk(); put(s, 7, 5);
	run(s, ''); const shaking = s.crumbles.length === 1 && s.grids[0].get(7, 1) === TL.SLAB;
	let fellAt = -1, hurtAt = -1; for (let i = 0; i < 120 && hurtAt < 0; i++) { run(s, ''); if (fellAt < 0 && s.grids[0].get(7, 1) !== TL.SLAB) fellAt = i; if (s.p.hp < 4) hurtAt = i; }
	A(s.lvl.machines.slabs.length === 1 && shaking && fellAt >= TRP.SLAB_TICKS - 3 && fellAt <= TRP.SLAB_TICKS && hurtAt > fellAt && s.p.hp === 2 && s.p.mode === 'stun' && s.hist[0].by === 'a slab that fell', 'slab: stand under one and it shakes for a quarter of a second, then falls: 2 hearts and knocked flat ("a slab that fell")', J([shaking, fellAt, hurtAt, s.p.hp, s.p.mode, s.hist[0]]));
	run(s, '', 60);
	A(!s.things.some((t) => t.k === 'slab' && !t.gone), 'slab: it breaks where it lands');
	const still = mk(); run(still, '', 200);
	A(still.grids[0].get(7, 1) === TL.SLAB && !still.crumbles.length, 'slab: with nobody under it, it stays');
	const w = mk(); put(w, 4, 5); let through2 = 0; for (let i = 0; i < 200; i++) { run(w, 'right'); if (w.p.x > 10 * TS) { through2 = 1; break; } }
	run(w, '', 80);
	A(through2 && w.p.hp === 4 && w.grids[0].get(7, 1) !== TL.SLAB, 'slab: walk straight through and it comes down behind you', J([through2, w.p.hp]));
	const r = mk(); TH.addThing(r, 'rock', 5 * TS, 4 * TS, 0, { vx: 700, vy: -300, by: 0 }); run(r, '', 90);
	A(r.grids[0].get(7, 1) !== TL.SLAB && r.p.hp === 4, 'slab: a rock thrown under it brings it down');
	const rat = mk(); const rt = TH.addThing(rat, 'rat', 7 * TS + 8 * SUB, 6 * TS, 0, { stun: 9999 }); for (let i = 0; i < 90; i++) { rt.stun = 999; run(rat, ''); }
	A(rt.hp < 2 || rt.dead === 1, 'slab: it hurts a creature under it too', J([rt.hp, rt.dead]));
	const gone = mk(); gone.grids[0].set(7, 1, TL.EMPTY); put(gone, 7, 5); run(gone, '', 90);
	A(gone.p.hp === 4 && TL.isBreakable(TL.SLAB) && TL.isSolid(TL.SLAB), 'slab: bombed out of the roof, it is gone');
}

// ---------- armour
{
	const rows = ['B' + wide(22) + 'B', 'B' + wide(22) + 'B', 'B' + wide(22) + 'B', 'B.E' + wide(20) + 'B', 'B' + floor(18) + '....B', 'B' + floor(22) + 'B'];
	const mk = () => { const s = world(rows); const a = TH.addThing(s, 'armour', 12 * TS + 8 * SUB, 4 * TS, 0); return { s, a }; };
	const { s, a } = mk(); run(s, '', 200);
	A(a.st === 0 && a.x === 12 * TS + 8 * SUB - 6 * SUB && s.p.hp === 4, 'armour: far off, it is a statue', J([a.st, a.x]));
	put(s, 12, 3); s.p.x = a.x; run(s, '', 5);
	const woke = a.st === 1 && a.ax > 0, hpThen = s.p.hp; run(s, '', 10);
	A(woke && hpThen === 4 && s.p.hp === 4, 'armour: come within 3 tiles and it lifts its head; for that half second it does not strike, even touched', J([a.st, a.ax, s.p.hp]));
	const b = mk(); put(b.s, 10, 3); const x0 = b.a.x; let hit = -1; for (let i = 0; i < 300 && hit < 0; i++) { run(b.s, ''); if (b.s.p.hp < 4) hit = i; }
	A(hit > C.ARMOUR_RISE && b.a.x < x0 && b.s.p.hp === 2 && b.s.p.mode === 'stun' && b.s.hist[0].by === 'a suit of armour', 'armour: then it walks at you and strikes: 2 hearts and knocked flat', J([hit, b.s.p.hp, b.s.p.mode, b.s.hist[0]]));
	const e = mk(); e.a.x = 17 * TS; put(e.s, 19, 3); e.s.p.y += TS; e.s.p.fy += TS; run(e.s, '', 300);   // the adventurer down in the pit to its right
	A(e.a.st === 1 && e.a.x + 12 * SUB <= 19 * TS && e.a.y === 4 * TS - 20 * SUB, 'armour: it never steps off its ledge', J([e.a.st, e.a.x / TS, e.a.y / TS]));
	const h = mk(), HMm = h.s; TH.addThing(HMm, 'rock', 10 * TS, 3 * TS + 8 * SUB, 0, { vx: 1400, vy: 0, by: 0, age: 30 }); run(HMm, '', 12);
	A(h.a.st === 1 && h.a.hp === 3, 'armour: struck from afar, it wakes (a thrown rock: 1 of its 4)', J([h.a.st, h.a.hp]));
	const st = mk(); put(st.s, 12, 1); st.s.p.x = st.a.x; st.s.p.mode = 'air'; st.s.p.vy = 300; st.s.p.inv = 0; let bounced = false; for (let i = 0; i < 60 && !bounced; i++) { run(st.s, ''); if (st.a.hp < 4) bounced = true; }
	A(bounced && st.a.hp === 3 && st.s.p.hp === 4, 'armour: a stomp takes 1 of its 4 (it is tough)', J([st.a.hp, st.s.p.hp]));
	A(TH.KINDS.armour.hp === 4 && TH.KINDS.armour.bite === 2 && !TH.KINDS.armour.pick, 'armour: 4 health, strikes for 2, can not be carried');
}

A.done();
