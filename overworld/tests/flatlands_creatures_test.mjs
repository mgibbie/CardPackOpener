// flatlands_creatures_test.mjs — Flatlands stage 3: creatures and fighting (flatlands/js/creatures.js; Plans/
// FLATLANDS_PLAN.md stage 3: "each creature's rule tested"). Node only.
//   each rule   mossback: slow hops at you          dune skitter: runs, up a 1-tile step, not a 2-tile wall
//               snowmoth / dusk flitter: fly at you through open air          bog hopper: a bigger hop, more often
//               gloamhound: fast, only at night, gone with the morning        deepgrub: slow, a shell that takes 4 off
//               ember mite: magma does not hurt it (it kills the others)      blight crawler: crawls faster than a grub
//   touch       a touch hurts and throws you; one that does not see you wanders; left far behind, it is gone
//   blades      a swing hits what is in reach on the cursor's side, once per swing; a spear reaches further; what
//               dies leaves coins in a pile
//   bows        an arrow flies at the cursor in an arc, is used up, and does the bow's harm plus its own; a wall stops
//               it; a sling wants pebbles; with nothing to shoot, nothing happens
//   where       each region, depth and hour has its own; they come out of sight, never by where you wake, more at night
//   the cursor  with a weapon in hand the smart cursor is on the nearest creature
//   saves       creatures, shots and their stream are in the snapshot; exact resume through a fight
//   node overworld/tests/flatlands_creatures_test.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { E, IT, M, TS, J, Run, hashJSON, game, run, tap, pick, word, feet, checker } from './flatlands_lib.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const { smartAim } = await import(pathToFileURL(path.resolve(HERE, '../../flatlands/js/aim.js')).href);
const A = checker(), { MOBS, C } = E;
const have = (s, k) => IT.count(s.inv, k);
const mx = (m) => Math.floor((m.x + MOBS[m.k].w * 128) / TS), my = (m) => Math.floor((m.y + MOBS[m.k].h * 256 - 1) / TS);
const SKY = Array(10).fill('........................................');
const flat = () => { const s = game([...SKY, '.E......................................', '########################################']); run(s, '', 2); return s; };
/** A flat world with one creature `away` tiles to the right of the body. */
const meet = (k, away = 8) => { const s = flat(), m = E.spawnMob(s, k, 1 + away, 10); return { s, m }; };
/** How a creature moves towards a body it sees, over n ticks (the body is made safe from its touch). */
function watch(k, n = 240, away = 10) {
	const { s, m } = meet(k, away); let hops = 0, wasAir = false, top = 1e9, far = 0; const x0 = m.x;
	for (let i = 0; i < n; i++) { s.safe = 99; run(s, ''); const air = m.vy < -200 && MOBS[k].move !== 'fly'; if (air && !wasAir) hops++; wasAir = air; top = Math.min(top, m.y); far = Math.max(far, x0 - m.x); }
	return { s, m, hops, rise: (10 + 1) * 16 - MOBS[k].h - top / 256, came: far / TS };
}

// ---------- the kinds
{
	const keys = Object.keys(MOBS);
	A(keys.filter((k) => !MOBS[k].boss && !MOBS[k].part).length === 13 && MOBS.hart.boss === 1 && keys.filter((k) => !MOBS[k].boss && !MOBS[k].part).every((k) => { const d = MOBS[k]; return d.name && d.w <= 24 && d.h <= 16 && d.hp > 0 && d.dmg > 0 && ['hop', 'run', 'fly', 'crawl'].includes(d.move) && d.speed > 0 && d.coin[0] <= d.coin[1] && (!d.drop || IT.ITEMS[d.drop[0]]) && (d.move !== 'hop' || (d.jump > 0 && d.every > 0)); }), '13 creatures, each with a body, health, a touch, a way of moving and what it leaves (and one boss, which is flatlands_boss_test)');
}

// ---------- each rule
{
	const moss = watch('mossback'), bog = watch('boghopper');
	A(moss.hops >= 2 && moss.hops <= 5 && moss.came > 1 && moss.rise > 8 && moss.rise < 40, `mossback: ${moss.hops} slow hops towards you in 4 seconds, each ${Math.round(moss.rise)} px high`, J([moss.hops, moss.came, moss.rise]));
	A(bog.hops > moss.hops && bog.rise > moss.rise * 1.4 && bog.came > moss.came, `bog hopper: a bigger hop (${Math.round(bog.rise)} px), more often (${bog.hops})`, J([bog.hops, bog.rise, bog.came]));
	const skit = watch('skitter', 50, 8), hound = watch('gloamhound', 50, 8), grub = watch('deepgrub', 50, 8), crawl = watch('blightcrawler', 50, 8), mite = watch('embermite', 50, 8);
	A(skit.hops === 0 && skit.came > 3.5 && hound.came > skit.came && skit.came > mite.came && mite.came > crawl.came && grub.came > 0.8 && crawl.came > grub.came * 1.5, 'what runs and crawls keeps to the ground: the gloamhound fastest, then the skitter and the ember mite, the blight crawler, the deepgrub slowest', J([skit.came, hound.came, mite.came, crawl.came, grub.came]));
	// a step and a wall
	const step = game([...SKY.map((r) => r.slice(0, 24)), '.E......................', '######....##############'.replace('....', '####')]);
	const up = game(['........................', '........................', '........................', '........................', '........................', '........................', '........................', '........................', '........................', '......###...............', '.E....###...............', '########################'].map((r, i) => (i === 9 ? '........................' : i === 10 ? '.E....###...............' : r)));
	run(up, '', 2); const a = E.spawnMob(up, 'skitter', 14, 10); for (let i = 0; i < 200; i++) { up.safe = 99; run(up, ''); }
	const wall = game(['........................', '........................', '........................', '........................', '........................', '........................', '........................', '........................', '........................', '......###...............', '.E....###...............', '########################']);
	run(wall, '', 2); const b = E.spawnMob(wall, 'skitter', 14, 10); for (let i = 0; i < 200; i++) { wall.safe = 99; run(wall, ''); }
	A(mx(a) <= 3 && mx(b) === 9 && step, 'dune skitter: it runs up and over a step of one tile, and a wall of two stops it', J([mx(a), my(a), mx(b)]));
	// what flies
	const pit = game(['....................', '....................', '....................', '.E..................', '####..........######', '####..........######', '####..........######', '####################']);
	run(pit, '', 2); const f = E.spawnMob(pit, 'snowmoth', 14, 3), g = E.spawnMob(pit, 'skitter', 14, 3);
	for (let i = 0; i < 160; i++) { pit.safe = 99; run(pit, ''); }
	A(mx(f) <= 3 && my(f) <= 4 && my(g) >= 6 && mx(g) > 3, 'snowmoth: it flies straight at you over a pit that a runner falls into', J([mx(f), my(f), mx(g), my(g)]));
	const cell = game(['....................', '....................', '....................', '.E.....#............', '####################']);
	const hi = game(['.......#............', '.......#............', '.......#............', '.E.....#............', '####################']);
	run(cell, '', 2); run(hi, '', 2); const over = E.spawnMob(cell, 'flitter', 11, 3), stuck = E.spawnMob(hi, 'flitter', 11, 3);
	for (let i = 0; i < 300; i++) { cell.safe = 99; hi.safe = 99; run(cell, ''); run(hi, ''); }
	A(mx(over) < 7 && mx(stuck) > 7, 'dusk flitter: a low wall it flies over; a wall to the roof stops it (open air only)', J([mx(over), mx(stuck)]));
	// the shell
	const { s, m } = meet('deepgrub', 3), { s: s2, m: m2 } = meet('mossback', 3);
	const d1 = E.hitMob(s, m, 10, 1), d2 = E.hitMob(s2, m2, 10, 1), d3 = E.hitMob(s, m, 10, 1);
	A(d1 === 6 && d2 === 10 && d3 === 0 && m.hp === 39, 'deepgrub: its shell takes 4 off every blow; a blow shields any creature from the next for a moment', J([d1, d2, d3]));
	// magma
	const lava = game(['..........', '..........', '.E...mm...', '######mm##', '##########'].map((r, i) => (i === 2 ? '.E........' : i === 3 ? '#####mm###' : r)));
	run(lava, '', 2); const cold = E.spawnMob(lava, 'mossback', 5, 2), hot = E.spawnMob(lava, 'embermite', 6, 2);
	cold.y += TS; hot.y += TS;   // (set down in the magma)
	for (let i = 0; i < 30; i++) { lava.safe = 99; run(lava, ''); }
	A(!lava.mobs.includes(cold) && lava.mobs.includes(hot) && hot.hp === MOBS.embermite.hp, 'ember mite: magma does not hurt it; it kills a mossback');
}

// ---------- touch, wandering, left behind
{
	const { s, m } = meet('mossback', 0);
	run(s, '', 2);
	A(s.hp === 100 - MOBS.mossback.dmg && s.p.vy < 0 && s.safe > 0 && Math.sign(s.p.vx) === -Math.sign(m.x + 1792 - s.p.x - 1536), 'a touch hurts (a mossback: 8) and throws you away from it', J([s.hp, s.p.vx]));
	const far = meet('skitter', 30), x0 = far.m.x; let moved = 0, turned = new Set();
	for (let i = 0; i < 900; i++) { run(far.s, ''); moved = Math.max(moved, Math.abs(far.m.x - x0)); turned.add(far.m.way); }
	A(far.s.hp === 100 && moved > TS && moved < 20 * TS && turned.size >= 2, 'one that does not see you (30 tiles off) wanders this way and that, slowly', J([moved / TS, [...turned]]));
	const dead = meet('gloamhound', 6); E.hurt(dead.s, 999, 'was tested', 0, true); const dx = dead.m.x; run(dead.s, '', 100);
	A(Math.abs(dead.m.x - dx) < 3 * TS, 'it does not hunt the dead');
	const wide = game([...Array(4).fill('.'.repeat(160)), '.E' + '.'.repeat(158), '#'.repeat(160)]); run(wide, '', 2);
	const near = E.spawnMob(wide, 'deepgrub', 60, 4), gone = E.spawnMob(wide, 'deepgrub', 80, 4); run(wide, '', 3);
	A(wide.mobs.includes(near) && !wide.mobs.includes(gone), `left more than ${C.GONE} tiles behind, a creature is gone`);
}

// ---------- blades
{
	const s = flat(); IT.give(s.inv, 'sword_copper', 1); IT.give(s.inv, 'spear_copper', 1); pick(s, 'sword_copper');
	const front = E.spawnMob(s, 'deepgrub', 3, 10), behind = E.spawnMob(s, 'deepgrub', 0, 10), far = E.spawnMob(s, 'deepgrub', 4, 10);
	for (const m of [front, behind, far]) m.cd = 999;
	front.x = s.p.x + 20 * 256; behind.x = s.p.x - 22 * 256; far.x = s.p.x + 40 * 256;
	s.safe = 999; E.step(s, word(s, 'use', { ax: 40, ay: 0 }));
	const first = [front.hp, behind.hp, far.hp];
	for (let i = 0; i < 10; i++) { s.safe = 999; E.step(s, word(s, 'use', { ax: 40, ay: 0 })); }
	A(J(first) === J([45 - 7, 45, 45]) && front.hp === 38 && s.swingCd > 0 && s.p.face === 1, 'a copperleaf sword (11) takes 7 off a deepgrub in reach on the cursor\'s side; not the one behind, not the one too far; one blow a swing', J([first, front.hp]));
	front.x = s.p.x + 20 * 256; behind.x = s.p.x - 22 * 256; far.x = s.p.x + 40 * 256;
	run(s, '', C.SWING_CD); s.safe = 999; E.step(s, word(s, 'use', { ax: -40, ay: 0 }));
	A(behind.hp === 38 && s.p.face === -1, 'the cursor on the other side: the swing goes that way');
	pick(s, 'spear_copper'); far.x = s.p.x + 34 * 256; front.x = s.p.x + 300 * 256; behind.x = s.p.x - 300 * 256; run(s, '', C.SWING_CD); s.safe = 999; E.step(s, word(s, 'use', { ax: 40, ay: 0 }));
	A(far.hp === 45 - 6, 'a spear reaches the one a sword could not', String(far.hp));
	// to the death
	const k = flat(); IT.give(k.inv, 'sword_iron', 1); pick(k, 'sword_iron'); const prey = E.spawnMob(k, 'mossback', 3, 10); prey.cd = 999; prey.x = k.p.x + 18 * 256;
	let swings = 0; while (k.mobs.length && swings < 10) { k.safe = 999; E.step(k, word(k, 'use', { ax: 30, ay: 0 })); for (let i = 0; i < C.SWING_CD + 12; i++) { k.safe = 999; if (k.mobs.length) { prey.x = k.p.x + 18 * 256; prey.vx = 0; } run(k, ''); } swings++; }
	const pile = k.drops.find((d) => d.k === 'coin');
	A(swings === 2 && k.mobs.length === 0 && k.stats.slain === 1 && pile && pile.n >= 1 && pile.n <= 3, 'an ironbark sword (15) kills a mossback (20) in 2 blows; it leaves 1 to 3 coins in a pile', J([swings, k.drops]));
	while (feet(k).x < pile.x) run(k, 'right'); run(k, '', 5);
	A(have(k, 'coin') === pile.n && k.drops.every((d) => d.k !== 'coin'), 'walked over, the pile is yours');
}

// ---------- bows
{
	const s = flat(); IT.give(s.inv, 'bow_copper', 1); IT.give(s.inv, 'sling', 1); pick(s, 'bow_copper');
	const t = E.spawnMob(s, 'deepgrub', 12, 10); t.cd = 999;
	E.step(s, word(s, 'use', { ax: 160, ay: -6 }));
	A(s.shots.length === 0 && t.hp === 45 && s.fx.some((e) => /No arrows/.test(e.text)), 'with no arrows a bow does nothing, and says so');
	IT.give(s.inv, 'arrow', 5); run(s, '', 2);
	E.step(s, word(s, 'use', { ax: 160, ay: -6 }));
	const shot = s.shots[0] && { ...s.shots[0] };
	let peak = 1e9; for (let i = 0; i < 80 && t.hp === 45; i++) { s.safe = 999; t.vx = 0; run(s, ''); if (s.shots[0]) peak = Math.min(peak, s.shots[0].y); }
	A(shot && shot.vx > 1000 && have(s, 'arrow') === 4 && t.hp === 45 - (8 + 4 - 4) && s.shots.length === 0 && peak < shot.y, 'an arrow flies at the cursor in an arc, is used up, and does the bow\'s 8 and its own 4 (less the shell\'s 4)', J([shot, have(s, 'arrow'), t.hp]));
	const w = game([...SKY.map((r) => r.slice(0, 24)), '.E....#.................', '########################']); run(w, '', 2);
	IT.give(w.inv, 'bow_wood', 1); IT.give(w.inv, 'arrow_iron', 3); pick(w, 'bow_wood'); const safe = E.spawnMob(w, 'deepgrub', 12, 10); safe.cd = 999;
	E.step(w, word(w, 'use', { ax: 160, ay: 0 })); for (let i = 0; i < 60; i++) { w.safe = 999; safe.vx = 0; run(w, ''); }
	A(safe.hp === 45 && w.shots.length === 0 && have(w, 'arrow_iron') === 2, 'a wall stops an arrow');
	pick(s, 'sling'); run(s, '', C.BOW_CD); E.step(s, word(s, 'use', { ax: 160, ay: -6 })); const none = s.shots.length;
	IT.give(s.inv, 'pebble', 3); run(s, '', 2); E.step(s, word(s, 'use', { ax: 160, ay: -6 }));
	A(none === 0 && s.shots.length === 1 && have(s, 'pebble') === 2 && have(s, 'arrow') === 4 && s.shots[0].dmg === 4 + 2, 'a sling wants pebbles, not arrows');
	const held = flat(); IT.give(held.inv, 'bow_wood', 1); IT.give(held.inv, 'arrow', 50); pick(held, 'bow_wood'); run(held, 'use', 120, { ax: 100, ay: -200 });
	A(have(held, 'arrow') === 50 - Math.ceil(120 / C.BOW_CD), 'Use held shoots again and again, as fast as the bow allows', String(have(held, 'arrow')));
}

// ---------- where they live, and how they come
{
	const s = E.newGame(4242), w = s.world, at = (key) => { const r = w.regions.find((q) => q.key === key); let x = Math.floor((r.x0 + r.x1) / 2); while (x >= w.wither.x0 - 2 && x <= w.wither.x1 + 2) x += 70; return x; };
	const kinds = (x, y) => new Set([0, 1, 2, 3, 4, 5].map((p) => E.kindFor(s, x, y, p)));
	const day = Object.fromEntries(['greenreach', 'saltdunes', 'frostmere', 'mirewood'].map((r) => [r, [...kinds(at(r), w.surface[at(r)] - 1)].join('/')]));
	const gx = at('greenreach'), deep = kinds(gx, 300), ash = kinds(gx, 470), cave = kinds(gx, w.surface[gx] + 20), wither = kinds(w.wither.cx, w.surface[w.wither.cx] - 1), sky = kinds(gx, 20);
	s.t += 13 * 3600;
	const night = Object.fromEntries(['greenreach', 'saltdunes', 'mirewood'].map((r) => [r, [...kinds(at(r), w.surface[at(r)] - 1)].sort().join('/')]));
	A(J(day) === J({ greenreach: 'mossback', saltdunes: 'skitter', frostmere: 'snowmoth', mirewood: 'boghopper' }) && J([...deep].sort()) === J(['deepgrub', 'flitter']) && J([...ash]) === J(['embermite']) && J([...cave]) === J(['flitter']) && J([...wither]) === J(['blightcrawler']) && J([...sky]) === J(['']), 'by day each region has its own on the surface; flitters in the caves, grubs too in the Underdeep, mites in the Ashen Depths, crawlers in the Withering, nothing in the sky', J([day, [...deep], [...ash], [...cave], [...wither]]));
	A(night.greenreach === 'gloamhound' && night.saltdunes === 'gloamhound/skitter' && night.mirewood === 'boghopper', 'at night gloamhounds come to the surface (the Mirewood keeps to its own)', J(night));
	// how they come: stand still far from home through an evening and a night
	const g = E.newGame(4242), home = g.spawn.x, there = home + 80;
	g.p.x = there * TS; g.p.y = (g.world.surface[there] - 3) * TS; g.p.top = g.p.y + M.H; g.p.vy = 0;
	let seen = new Set(), most = 0, close = 0, dayMost = 0, born = 0;
	for (let i = 0; i < 16 * 3600; i++) {
		g.safe = 99; const before = g.mobId; E.step(g, 0);
		if (g.mobId !== before) { born++; const m = g.mobs[g.mobs.length - 1], d = Math.abs(mx(m) - feet(g).x); if (d < C.NEAR - 1 || d > C.FAR + 1) close++; seen.add(m.k); }
		most = Math.max(most, g.mobs.length); if (!E.isNight(g)) dayMost = Math.max(dayMost, g.mobs.length);
	}
	A(born >= 10 && close === 0 && most <= C.CAP_NIGHT && dayMost <= C.CAP && seen.has('mossback') && seen.has('gloamhound'), `standing in the Greenreach from 8 in the morning to midnight: ${born} come, each ${C.NEAR} to ${C.FAR} tiles off (out of sight), never more than ${C.CAP} by day or ${C.CAP_NIGHT} by night: mossbacks, then gloamhounds`, J([born, close, most, dayMost, [...seen]]));
	const h = E.newGame(4242); let nearHome = 0;
	for (let i = 0; i < 6 * 3600; i++) { h.safe = 99; const before = h.mobId; E.step(h, 0); if (h.mobId !== before) { const m = h.mobs[h.mobs.length - 1]; if (Math.abs(mx(m) - h.spawn.x) < C.HOME) nearHome++; } }
	A(nearHome === 0, `none ever appears within ${C.HOME} tiles of where you wake`);
}

// ---------- the cursor
{
	const s = flat(); IT.give(s.inv, 'bow_wood', 1); pick(s, 'bow_wood');
	const none = smartAim(s, { x: 0, y: 0 });
	const a = E.spawnMob(s, 'snowmoth', 9, 6), b = E.spawnMob(s, 'mossback', 5, 10);
	const near = smartAim(s, { x: 0, y: 0 }), c = E.bodyCentre(s.p);
	A(none.ax === 40 && none.ay === 0 && Math.abs(c.x + near.ax - (b.x / 256 + 7)) < 2 && Math.abs(c.y + near.ay - (b.y / 256 + 6)) < 2 && a.hp > 0, 'with a weapon in hand the smart cursor is on the nearest creature; with none near, it is ahead', J([none, near]));
}

// ---------- saves
{
	const s = flat(); IT.give(s.inv, 'bow_wood', 1); IT.give(s.inv, 'arrow', 30); pick(s, 'bow_wood');
	E.spawnMob(s, 'mossback', 12, 10); E.spawnMob(s, 'snowmoth', 20, 6); E.spawnMob(s, 'skitter', 30, 10);
	run(s, 'use', 20, { ax: 120, ay: -30 });
	const snap = E.snapshot(s), back = E.restore(JSON.parse(J(snap)));
	for (const g of [s, back]) for (let i = 0; i < 500; i++) E.step(g, word(g, i % 90 < 45 ? 'use right' : 'use left jump', { ax: i % 2 ? 100 : -100, ay: -20 }));
	A(snap.mobs.length === 3 && snap.shots.length === 1 && J(E.snapshot(E.restore(JSON.parse(J(snap))))) === J(snap) && hashJSON(E.snapshot(s)) === hashJSON(E.snapshot(back)), 'creatures, a shot in flight and the stream they come from are in the snapshot: restored mid-fight, the fight goes the same');
	const g = E.newGame(99), r = new Run(E.ENGINE, g); g.t += 12 * 3600; r.keyframe();
	IT.give(g.inv, 'sword_wood', 1); r.keyframe();
	for (let i = 0; i < 4000; i++) r.tick(E.IN.pack({ held: { right: i % 300 < 200, jump: i % 70 === 0, use: i % 5 < 3 }, slot: i === 5 ? 6 : 0, ax: 40, ay: 0 }));
	const res = Run.resume(E.ENGINE, JSON.parse(J(r.save())));
	let whole = true; JSON.stringify(E.snapshot(g), (k, v) => { if (typeof v === 'number' && !Number.isSafeInteger(v)) whole = false; return v; });
	A(!res.drift && hashJSON(E.snapshot(res.run.state)) === hashJSON(E.snapshot(g)) && whole && g.mobId > 0, `exact resume through a walk in the dark (${g.mobId} creatures came, ${g.stats.slain} slain, ${g.deaths} deaths); every number whole`);
}

A.done();
