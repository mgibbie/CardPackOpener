// descent_secret_test.mjs — Descent stage 6, part 2: the secret route and the Hidden Archive. Node only.
//   idol      the cracked idol lies behind a door on the Rootworks' third level (200 seeds: always there, on a floor,
//             walkable from its door); it can be carried and comes down the exits in your hands
//   restore   washed (2 s under water) or tempered (half a second in a flame vent's fire) it is restored; neither
//             happens by a glance; a restored idol stays restored down the exits
//   door      the sealed door stands on the Vaults' last level only. Without the restored idol it stays shut; with
//             it, it opens on the Hidden Archive, and keeps the idol
//   archive   one more level before the Gearmaw (12 in all); 15 stars for finding it, kept by a run that dies after
//   its own   200 Archive levels: none of the upper cave's creatures, 3 wisps far from the way in, the Seal farthest
//             from it, treasure doubled. A wisp passes through rock, can not be harmed, costs a heart and backs away
//   the Seal  5,000 gold, hearts made whole, and a ward: the next killing blow leaves one heart, once
//   old rules a run on the rules before this has no idol and no sealed door
//   node overworld/tests/descent_secret_test.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { E, MV, TL, TH, HM, G, LQ, CR, M, SUB, TS, J, run, world, wide, floor, checker } from './descent_lib.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SC = await import(pathToFileURL(path.resolve(HERE, '../../descent/js/secret.js')).href), FO = await import(pathToFileURL(path.resolve(HERE, '../../descent/js/forge.js')).href);
const A = checker(), SE = SC.SE, FG = FO.FG;
const keep = (s) => { const held = s.things.find((t) => t.id === s.p.hold); s.things = held ? [held] : []; s.traps = []; s.drops = LQ.noDrops(); };
const at = (s, c) => { keep(s); const hold = s.p.hold, ward = s.p.ward, gold = s.p.gold; Object.assign(s.p, MV.makePlayer(c.x, c.y), { mode: 'ground', hp: 4, hold, ward, gold }); s.p.fy = s.p.y + M.H; run(s, ''); };
const through = (s, c) => { at(s, c); run(s, 'door'); run(s, '', 2); };
const put = (s, x, y) => { const { hold, gold, hp, poison, poisonT } = s.p; Object.assign(s.p, MV.makePlayer(x, y), { mode: 'ground', hold, gold, hp, poison, poisonT }); s.p.fy = s.p.y + M.H; };
const idolOf = (s) => s.things.find((t) => t.k === 'idol' && !t.gone);
const take = (s) => { const th = idolOf(s); s.layer = th.layer; s.p.x = th.x; s.p.y = th.y + 10 * SUB - M.H; s.p.fy = s.p.y + M.H; s.p.mode = 'ground'; run(s, ''); run(s, 'down swing'); run(s, ''); return th; };

// ---------- the idol
{
	let bad = 0, n = 0;
	for (let seed = 1; seed <= 200; seed++) {
		const s = E.newRun(seed * 7919); through(s, s.lvl.exit);
		if (idolOf(s)) bad++;
		through(s, s.lvl.exit);
		const th = idolOf(s); if (!th) { bad++; continue; }
		n++;
		const g = s.grids[1], tx = Math.floor((th.x + 4 * SUB) / TS), ty = Math.floor((th.y + 5 * SUB) / TS), d = s.lvl.doors.find((q) => q.y === ty && Math.abs(q.x - tx) <= 3);
		if (th.layer !== 1 || th.var !== 0 || TL.isSolid(g.get(tx, ty)) || !d) { bad++; continue; }
		for (let x = Math.min(d.x, tx); x <= Math.max(d.x, tx); x++) if (TL.isSolid(g.get(x, ty)) || !(TL.isSolid(g.get(x, ty + 1)) || TL.isLedge(g, x, ty + 1))) { bad++; break; }
		run(s, '', 30); if (Math.floor((th.y + 5 * SUB) / TS) !== ty) bad++;   // it does not fall away
	}
	A(n === 200 && bad === 0, 'idol: over 200 runs it lies behind a door on the Rootworks\' third level (and no other), on a floor you can walk to from that door', J([n, bad]));
	const s = E.newRun(31); through(s, s.lvl.exit); through(s, s.lvl.exit);
	const was = s.secret, th = take(s);
	A(was === 0 && s.p.hold === th.id && s.secret === 1 && TH.KINDS.idol.pick === 1, 'idol: it can be picked up (and the run knows it has been in your hands)', J([was, s.p.hold, th.id, s.secret]));
	s.layer = 0; through(s, s.lvl.exit);
	const down = idolOf(s);
	A(E.place(s) === 'The Rootworks 4 of 4' && !!down && s.p.hold === down.id && down.var === 0, 'idol: it comes down the exit in your hands, still cracked');
	const back = E.restore(JSON.parse(J(E.snapshot(s))));
	A(J(E.snapshot(back)) === J(E.snapshot(s)) && back.secret === 1, 'idol: a run carrying it snapshots and restores exactly');
}

// ---------- restoring it
{
	const pool = ['B' + wide(12) + 'B', 'B.E' + wide(10) + 'B', 'B###wwwwww###B', 'B###wwwwww###B', 'B' + floor(12) + 'B'];
	const w = world(pool); w.rev = E.RULES_REV; run(w, '', 120);
	const th = TH.addThing(w, 'idol', 7 * TS, 2 * TS, 0); let t = 0; while (th.var === 0 && t < 600) { run(w, ''); t++; }
	A(th.var === 1 && t >= SE.WASH && t < SE.WASH + 90 && w.secret === 2, 'restore: dropped in a pool, it is washed whole after 2 seconds under water', J([th.var, t, w.secret]));
	const dry = world(pool); dry.rev = E.RULES_REV; const d = TH.addThing(dry, 'idol', 2 * TS, 2 * TS, 0); run(dry, '', 400);
	A(d.var === 0, 'restore: beside the pool, nothing happens');
	const rows = ['B' + wide(12) + 'B', 'B' + wide(12) + 'B', 'B' + wide(12) + 'B', 'B.E..........B', 'B' + floor(12) + 'B'];
	const mk = () => { const s = world(rows); s.rev = E.RULES_REV; s.grids[0].set(7, 4, TL.VENT); s.lvl.machines = FO.findMachines(s.grids[0]); return s; };
	const f = mk(), fi = TH.addThing(f, 'idol', 7 * TS + 8 * SUB, 4 * TS, 0); let when = '', ticks = 0; while (fi.var === 0 && ticks < FG.VENT_CYCLE * 2) { run(f, ''); ticks++; if (fi.var === 1) when = FO.ventPhase(f, f.lvl.machines.vents[0]); }
	A(fi.var === 1 && when === 'on' && f.secret === 2, 'restore: set down on a flame vent, it is tempered whole when the vent fires', J([fi.var, when, ticks]));
	const off = mk(), oi = TH.addThing(off, 'idol', 4 * TS, 4 * TS, 0); run(off, '', FG.VENT_CYCLE * 2);
	A(oi.var === 0, 'restore: beside the vent, nothing happens');
	const old = mk(); old.rev = 4; const o2 = TH.addThing(old, 'idol', 7 * TS + 8 * SUB, 4 * TS, 0); run(old, '', FG.VENT_CYCLE * 2);
	A(o2.var === 0 && old.secret === 0, 'restore: (a run on the rules before the secret route: nothing)');
}

// ---------- the sealed door, and the Archive
{
	const toVaults3 = (s) => { while (!(E.whereIs(s).area === 'vaults' && E.whereIs(s).n === 3)) through(s, s.lvl.exit); };
	const s = E.newRun(31); through(s, s.lvl.exit); through(s, s.lvl.exit);
	const th = take(s); s.layer = 0;
	let seals = 0; while (!(E.whereIs(s).area === 'vaults' && E.whereIs(s).n === 3)) { if (s.lvl.seal) seals++; through(s, s.lvl.exit); }
	const idol = idolOf(s);
	A(seals === 0 && !!s.lvl.seal && E.place(s) === 'The Vaults 3 of 3' && s.p.hold === idol.id && idol.var === 0 && th.k === 'idol', 'door: the sealed door stands on the Vaults\' last level, and nowhere before', J([seals, s.lvl.seal, E.place(s)]));
	at(s, s.lvl.seal); const shut = E.doorAt(s); run(s, 'door'); run(s, '', 3);
	A(shut.kind === 'sealed' && E.place(s) === 'The Vaults 3 of 3' && s.archive === 0 && s.lock === 0, 'door: to a cracked idol it stays shut', J(shut));
	const none = E.restore(JSON.parse(J(E.snapshot(s)))); none.things = []; none.p.hold = 0; at(none, none.lvl.seal);
	A(E.doorAt(none).kind === 'sealed', 'door: and to empty hands');
	idolOf(s).var = 1; at(s, s.lvl.seal); const open = E.doorAt(s), bankBefore = E.starsBanked(s);
	run(s, 'door'); run(s, '', 2);
	A(open.kind === 'exit' && open.to === 'archive' && E.place(s) === 'The Hidden Archive' && s.lvl.area === 'archive' && s.archive === 1 && s.secret === 3 && s.level === 11 && E.levelsOf(s) === 11 && s.p.hold === 0 && !idolOf(s),
		'door: to the restored idol it opens on the Hidden Archive (level 11 of 11), and keeps the idol', J([open, E.place(s), s.level, E.levelsOf(s), s.p.hold]));
	A(E.starsBanked(s) === bankBefore + 1 + E.STARS.ARCHIVE && E.STARS.ARCHIVE === 15 && E.progress(s) === 10, 'archive: finding it pays 15 stars, banked at once (with the level cleared)', J([bankBefore, E.starsBanked(s)]));
	const dead = E.restore(JSON.parse(J(E.snapshot(s)))); HM.hurtPlayer(dead, 99, HM.SRC.spikes, { kill: true });
	A(dead.phase === 'dead' && E.stars(dead) === 10 + 15 + Math.floor(dead.p.gold / 2000) && /^Died on The Hidden Archive( ·|$)/.test(E.label(dead)), 'archive: a run that dies there still has its 15 stars', J([E.stars(dead), E.label(dead)]));
	const snap = E.restore(JSON.parse(J(E.snapshot(s))));
	A(J(E.snapshot(snap)) === J(E.snapshot(s)) && snap.archive === 1, 'archive: it snapshots and restores exactly');
	through(s, s.lvl.exit);
	const boss = E.place(s) === 'The Gearmaw' && !!s.boss && s.level === 12;
	const g = s.things.find((t) => t.k === 'gearmaw'); g.hp = 0; g.dead = 1; run(s, '', 3); s.p.gold = 0; at(s, s.lvl.exit); s.p.gold = 0; run(s, 'door'); run(s, '', 2);
	A(boss && s.phase === 'won' && E.stars(s) === 12 + 25 + 15 && E.progress(s) === 12, 'archive: its exit leads to the Gearmaw; such a win pays 12 levels, 25 and 15', J([boss, s.phase, E.stars(s)]));
	// the plain way still works, and older rules have none of this
	const plain = E.newRun(31); toVaults3(plain); through(plain, plain.lvl.exit);
	const old = E.newRun(31, 4); through(old, old.lvl.exit); through(old, old.lvl.exit); const oldIdol = idolOf(old); toVaults3(old);
	A(E.place(plain) === 'The Gearmaw' && plain.archive === 0 && E.levelsOf(plain) === 10 && !oldIdol && old.lvl.seal === null, 'door: the plain exit still goes to the Gearmaw; a run on the rules before this has no idol and no sealed door');
}

// ---------- the Archive's own rules
{
	const bad = [], n = { wisps: 0, first: 0 };
	for (let seed = 1; seed <= 200; seed++) {
		const lv = G.makeLevel(seed * 40503, 11, 'archive'), id = 'seed' + seed, count = (kk) => lv.things.filter((t) => t.k === kk).length;
		if (!G.reach(lv.front, lv.entrance.x, lv.entrance.y).on(lv.exit.x, lv.exit.y)) bad.push(id + ' exit');
		if (lv.things.some((t) => ['rat', 'maw', 'wing', 'spider', 'strider', 'armour', 'ember', 'eel'].includes(t.k))) bad.push(id + ' an upper creature');
		if (count('relic') !== 1) { bad.push(id + ' seals ' + count('relic')); continue; }
		const seal = lv.things.find((t) => t.k === 'relic'), dist = (t) => Math.abs(t.x - lv.entrance.x) + Math.abs(t.y - lv.entrance.y);
		if (dist(seal) < 20 || !G.reach(lv.front, lv.entrance.x, lv.entrance.y).on(seal.x, seal.y)) bad.push(id + ' the Seal is near or unreachable ' + dist(seal));
		if (lv.things.some((t) => t.k === 'wisp' && dist(t) <= 12)) bad.push(id + ' a wisp at the entrance');
		if (lv.things.some((t) => t.k === 'gold' && t.more.val < 400)) bad.push(id + ' small gold');
		n.wisps += count('wisp'); if (!lv.attempt) n.first++;
	}
	A(!bad.length && n.wisps >= 590, 'its own: 200 Archive levels: no creature of the upper cave, 3 wisps far from the way in, one Seal far off and reachable, treasure doubled', J([bad.slice(0, 5), n]));
	const rows = ['B' + wide(20) + 'B', 'B' + wide(20) + 'B', 'B.E.....###' + wide(11) + 'B', 'B.......###' + wide(11) + 'B', 'B' + floor(20) + 'B'];
	const s = world(rows); const wsp = TH.addThing(s, 'wisp', 16 * TS, 4 * TS, 0);
	const x0 = wsp.x; let hit = -1, inRock = false; for (let i = 0; i < 900 && hit < 0; i++) { run(s, ''); const tx = Math.floor((wsp.x + 5 * SUB) / TS), ty = Math.floor((wsp.y + 5 * SUB) / TS); if (TL.isSolid(s.grids[0].get(tx, ty))) inRock = true; if (s.p.hp < 4) hit = i; }
	A(hit > 0 && inRock && wsp.x < x0 && s.p.hp === 3 && s.hist[0].verb === 'chilled by a wisp', 'its own: a wisp drifts at you through the rock itself; its touch costs a heart', J([hit, inRock, s.p.hp, s.hist[0]]));
	const xHit = wsp.x; run(s, '', 60);
	A(wsp.cool > 0 && Math.abs(wsp.x - s.p.x) > Math.abs(xHit - s.p.x), 'its own: then that wisp backs away for 3 seconds', J([wsp.cool, wsp.x - s.p.x, xHit - s.p.x]));
	HM.hurtCreature(s, wsp, 99, 0, 0); TH.explode(s, wsp.x, wsp.y, 0, null);
	A(!wsp.dead && wsp.hp === 1 && !wsp.gone, 'its own: nothing harms a wisp (a blow, a bomb)');
}

// ---------- the Seal
{
	const rows = ['B' + wide(12) + 'B', 'B' + wide(12) + 'B', 'B.E..........B', 'B' + floor(12) + 'B'];
	const s = world(rows); s.rev = E.RULES_REV; s.p.hp = 2; s.p.gold = 100; s.p.poison = 1; s.p.poisonT = 500;
	const seal = TH.addThing(s, 'relic', 6 * TS, 3 * TS, 0); run(s, '', 20);
	const far = s.p.ward === 0 || s.p.ward === undefined; put(s, 6, 2); run(s, '', 3);
	A(far && seal.gone === 1 && s.p.gold === 100 + SE.SEAL_GOLD && s.p.hp === 4 && s.p.ward === 1 && s.p.poison === 0 && s.secret === 4, 'the Seal: walked into: 5,000 gold, hearts made whole (and poison gone), and a ward', J([far, seal.gone, s.p.gold, s.p.hp, s.p.ward]));
	s.p.inv = 0; HM.hurtPlayer(s, 99, HM.SRC.spikes, { kill: true });
	A(s.phase === 'play' && s.p.hp === 1 && s.p.ward === 0, 'the Seal: the next blow that would kill leaves one heart instead', J([s.phase, s.p.hp, s.p.ward]));
	s.p.inv = 0; HM.hurtPlayer(s, 99, HM.SRC.spikes, { kill: true });
	A(s.phase === 'dead', 'the Seal: once');
	const c = world(rows); c.rev = E.RULES_REV; c.p.ward = 1; const back = E.restore(JSON.parse(J(E.snapshot(c))));
	const j = JSON.parse(J(E.snapshot(c))); delete j.p.ward; delete j.secret; delete j.archive; delete j.lvl.seal;
	const older = E.restore(j);
	A(back.p.ward === 1 && older.p.ward === 0 && older.secret === 0 && older.archive === 0 && older.lvl.seal === null, 'the Seal: the ward is in the snapshot; a save from before it restores without one');
}

A.done();
