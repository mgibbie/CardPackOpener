// descent_trade_test.mjs — Descent stage 4, part 1: gold, chests, keys and lockboxes, the Tollkeepers' Guild. Node only.
//   gold     a nugget is walked into; a vein gives its gold to a bomb; pots hold gold, a gem, or a threadling; a chest
//            opens to Door or the sword; a key carried (or thrown) to its lockbox opens the richest prize
//   guild    at the counter with an item in your hands, Door pays for it (if you can); each item does what it says
//   ROBBERY  (the plan's stage 4 test) take an unpaid item out of the stall, break one, or harm a tollkeeper, and
//            EVERY tollkeeper is hostile; the hostile ones come for you (2 hearts, knocked flat); an enforcer waits at
//            the exit of every level after
//   levels   levels 2 and 4 always have a stall behind a door, with 2 crates and a keeper; gold, veins, chests, keys
//   node overworld/tests/descent_trade_test.mjs
import { E, MV, TL, TH, HM, G, TR, M, P, H, SUB, TS, J, k, run, tap, world, of, tileX, tileY, pcol, prow, whole, wide, floor, centre, mid, stand, grab, checker } from './descent_lib.mjs';

const A = checker(), TD = TR.TD;
const row5 = (extra, n = 30) => [wide(n), wide(n), wide(n), wide(n), extra + wide(n - extra.length), floor(n)];
const settle = (s, n = 40) => run(s, '', n);

// ---------- gold
{
	const s = world(row5('.E...g...'));
	settle(s, 20); s.p.run = 1; run(s, 'right', 60);
	A(s.p.gold === 200 && of(s, 'gold').length === 0 && E.label(s) === 'The Rootworks 1 of 4 · 200 gold', 'gold: a nugget is picked up by walking into it; the score shows in the label', J([s.p.gold, E.label(s)]));
	const v = world(['B' + wide(20) + 'B', 'B' + wide(20) + 'B', 'B' + wide(20) + 'B', 'B' + wide(20) + 'B', 'B.E' + wide(18) + 'B', 'B####$$#############B', 'B' + floor(20) + 'B', 'B' + 'B'.repeat(20) + 'B']);
	settle(v, 20); stand(v, 5 * 16 + 8); tap(v, 'bomb', 'down'); v.p.run = 1; run(v, 'right', 80); run(v, '', P.FUSE);
	const flew = of(v, 'gold').length, worthOut = of(v, 'gold').reduce((a, t) => a + t.val, 0);
	v.p.hp = 4; v.p.run = 0; for (let i = 0; i < 6 && of(v, 'gold').length; i++) { for (const g of of(v, 'gold')) { stand(v, mid(g)); run(v, '', 20); } }
	A(flew >= 2 && worthOut === 2 * TD.VEIN && v.p.gold === 2 * TD.VEIN && v.grids[0].count((t) => t === TL.GOLD) === 0, 'gold: a bomb breaks a vein and its gold flies out (300 a tile)', J([flew, worthOut, v.p.gold]));
	const pots = (loot) => { const w = world(row5('.Ep.....')); const pot = of(w, 'pot')[0]; pot.loot = loot; settle(w, 20); run(w, 'right'); run(w, '', 8); tap(w, 'swing'); run(w, '', 60); return w; };
	const p0 = pots(0), p1 = pots(1), p2 = pots(2), p3 = pots(3);
	A(of(p0, 'gold').length === 0 && of(p1, 'gold').reduce((a, t) => a + t.val, 0) + p1.p.gold === 200 && of(p2, 'gold').reduce((a, t) => a + t.val, 0) + p2.p.gold === 800 && of(p3, 'spider').length === 1, 'pots: broken, one may hold nothing, a nugget, a gem, or a threadling', J([of(p1, 'gold').length, p2.p.gold, of(p3, 'spider').length]));
	const c = world(row5('.E..c....'));
	settle(c, 20); const none = E.doorAt(c); stand(c, mid(of(c, 'chest')[0]));
	const at = E.doorAt(c); tap(c, 'door'); run(c, '', 80);
	const out = c.p.gold + of(c, 'gold').reduce((a, t) => a + t.val, 0);
	const c2 = world(row5('.Ec......')); settle(c2, 20); run(c2, 'right'); run(c2, '', 8); tap(c2, 'swing'); run(c2, '', 30);
	A(none === null && at && at.kind === 'chest' && of(c, 'chest').length === 0 && out === TD.CHEST && of(c2, 'chest').length === 0, 'chest: Door at a chest opens it (900 gold); so does the sword', J([at && at.kind, out, of(c2, 'chest').length]));
}

// ---------- the key and the lockbox
{
	const s = world(row5('.Ek.........L..'));
	const key = of(s, 'key')[0], lock = of(s, 'box')[0];
	settle(s, 20);
	const g = grab(s, key); s.p.run = 1; let opened = -1;
	for (let i = 0; i < 300 && opened < 0; i++) { run(s, 'right'); if (lock.gone || !s.things.includes(lock)) opened = i; }
	run(s, '', 60);
	const total = s.p.gold + of(s, 'gold').reduce((a, t) => a + t.val, 0);
	A(g && opened > 0 && s.p.hold === 0 && of(s, 'key').length === 0 && total === TD.LOCKBOX, 'lockbox: carry the key to it and it opens: 2,400 gold, the richest prize of a level', J([g, opened, total]));
	const t = world(row5('.Ek....L..'));
	settle(t, 20); const g2 = grab(t, of(t, 'key')[0]); run(t, 'right'); run(t, '', 8); tap(t, 'swing'); run(t, '', 60);
	A(g2 && of(t, 'box').length === 0, 'lockbox: a key thrown at it opens it too');
}

// ---------- the stall: paying
{
	// the stall is columns 4-14 of this floor; the tollkeeper at its far end
	const stall = (gold) => { const s = world(row5('.E...i.i....K..'), { stall: { x0: 4, x1: 14, y0: 2, y1: 4 } }); s.p.gold = gold; settle(s, 20); return s; };
	const s = stall(1000), crate = of(s, 'item')[0], keeper = of(s, 'keeper')[0];
	const g = grab(s, crate);
	const far = E.doorAt(s);   // 7 tiles from the keeper: not the counter
	stand(s, mid(keeper) - 2 * 16);
	const at = E.doorAt(s); tap(s, 'door'); run(s, '', 5);
	A(g && far === null && at && at.kind === 'buy' && s.p.gold === 1000 && crate.paid === 0 && s.p.bombs === 4 && s.guild.hostile === 0 && s.fx.some((e) => e.k === 'cant'), 'guild: at the counter with a crate in your hands, Door pays for it; without the gold, nothing happens', J([g, far, at && at.kind, s.p.gold, crate.paid]));
	const b = stall(2000), crate2 = of(b, 'item')[0];
	grab(b, crate2); stand(b, mid(of(b, 'keeper')[0]) - 2 * 16); tap(b, 'door'); run(b, '', 5);
	A(b.p.gold === 500 && b.p.bombs === 7 && b.p.hold === 0 && of(b, 'item').length === 1 && b.guild.hostile === 0, 'guild: with the gold, it is paid for and yours at once: 1,500 for bombs, +3', J([b.p.gold, b.p.bombs, b.p.hold]));
	// the keeper at peace does no harm, and what is bought can leave the stall
	stand(b, mid(of(b, 'keeper')[0])); run(b, '', 60);
	A(b.p.hp === 4 && b.guild.hostile === 0, 'guild: a tollkeeper at peace does you no harm');
	// what each item does
	const use = (it, before) => { const w = stall(9999); const th = of(w, 'item')[0]; th.it = it; th.price = 100; before(w); grab(w, th); stand(w, mid(of(w, 'keeper')[0]) - 2 * 16); tap(w, 'door'); run(w, '', 5); return w; };
	const ropes = use('ropes', () => {}), tonic = use('tonic', (w) => { w.p.hp = 4; }), full = use('tonic', (w) => { w.p.hp = 6; }), cure = use('antidote', (w) => { w.p.poison = 1; w.p.poisonT = 999; }), soles = use('soles', () => {});
	const rise = (w) => { stand(w, 2 * 16); const y0 = w.p.y; let top = y0; for (let i = 0; i < 80; i++) { run(w, i < 50 ? 'jump' : ''); top = Math.min(top, w.p.y); } return (y0 - top) / SUB; };
	const plain = rise(stall(0)), sprung = rise(soles);
	A(ropes.p.ropes === 7 && tonic.p.hp === 5 && full.p.hp === 6 && cure.p.poison === 0 && soles.p.soles === 1 && sprung > plain + 5 && sprung < 48, 'guild: ropes +3; a tonic +1 heart (6 at most); an antidote cures poison; spring soles jump higher (' + Math.round(sprung) + ' px, not ' + Math.round(plain) + ')', J([ropes.p.ropes, tonic.p.hp, full.p.hp, cure.p.poison, plain, sprung]));
}

// ---------- ROBBERY
{
	const rows = row5('.E...i.i....K....K.', 40);   // two tollkeepers: one at the stall, one further on
	const stall = () => { const s = world(rows, { stall: { x0: 4, x1: 14, y0: 2, y1: 4 } }); settle(s, 20); return s; };
	// 1. carry an unpaid crate out of the stall
	const s = stall(), crate = of(s, 'item')[0], [k1, k2] = of(s, 'keeper');
	const g = grab(s, crate); s.p.run = 1;
	const calm = s.guild.hostile === 0 && k1.x === of(stall(), 'keeper')[0].x;
	let robbed = -1; for (let i = 0; i < 200 && robbed < 0; i++) { run(s, 'left'); if (s.guild.hostile) robbed = pcol(s); }
	A(g && calm && (robbed === 3 || robbed === 4) && s.p.bombs === 7 && s.p.hold === 0 && s.fx.some((e) => e.k === 'alarm'), 'robbery: carry an unpaid crate out of the stall and the guild is your enemy (the crate is yours: +3 bombs)', J([g, calm, robbed, s.p.bombs]));
	const x1 = k1.x, x2 = k2.x; run(s, '', 40);
	A(k1.x < x1 && k2.x < x2, 'robbery: EVERY tollkeeper turns hostile and comes for you, not only the one robbed', J([(x1 - k1.x) / SUB, (x2 - k2.x) / SUB]));
	let hit = -1; for (let i = 0; i < 600 && hit < 0; i++) { run(s, ''); if (s.p.hp < 4) hit = i; }
	A(hit >= 0 && s.p.hp === 2 && s.p.mode === 'stun' && s.hist.some((h) => h.by === 'a tollkeeper'), 'robbery: a hostile tollkeeper strikes for 2 hearts and knocks you flat', J([hit, s.p.hp, s.p.mode]));
	let n = 0; while (s.phase === 'play' && n++ < 4000) run(s, '');
	A(s.phase === 'dead' && /struck down by a tollkeeper\.$/i.test(s.death.text), 'robbery: "...struck down by a tollkeeper."', J(s.death));
	// 2. harm a tollkeeper
	const h = stall(), hk = of(h, 'keeper')[0];
	stand(h, mid(hk) - 14, 1); const peace = h.guild.hostile === 0; tap(h, 'swing'); run(h, '', 12);
	A(peace && h.guild.hostile === 1 && hk.hp === 5, 'robbery: harm a tollkeeper (the sword) and the guild is hostile; it has 6 health', J([peace, h.guild.hostile, hk.hp]));
	// 3. break a crate
	const b = stall(); stand(b, mid(of(b, 'item')[0])); tap(b, 'bomb', 'down'); b.p.run = 1; run(b, 'left', 60); run(b, '', P.FUSE);
	A(b.guild.hostile === 1 && of(b, 'item').length < 2, 'robbery: blow up the goods and the guild is hostile');
	// 4. buying is not robbery, whatever you do with it afterwards
	const ok = stall(); ok.p.gold = 5000; grab(ok, of(ok, 'item')[0]); stand(ok, mid(of(ok, 'keeper')[0]) - 2 * 16); tap(ok, 'door'); ok.p.run = 1; run(ok, 'left', 200);
	A(ok.guild.hostile === 0 && pcol(ok) < 4, 'robbery: what you paid for, you may walk out with');
}

// ---------- the enforcer, in a real run
{
	// (creatures are cleared before each exit, the enforcer too: this is about who is waiting on the NEXT level)
	const next = (s) => { s.things = s.things.filter((t) => !TH.KINDS[t.k].creature); s.traps = []; Object.assign(s.p, MV.makePlayer(s.lvl.exit.x, s.lvl.exit.y), { mode: 'ground', hp: 4, gold: s.p.gold, bombs: s.p.bombs, ropes: s.p.ropes }); run(s, ''); run(s, 'door'); run(s, '', 2); };
	const honest = E.newRun(606); next(honest);
	const noGuard = honest.level === 2 && !honest.things.some((t) => t.k === 'keeper' && t.layer === 0);
	const thief = E.newRun(606); thief.guild.hostile = 1; next(thief);
	const guard = thief.things.find((t) => t.k === 'keeper' && t.layer === 0);
	const atExit = guard && tileX(guard) === thief.lvl.exit.x && tileY(guard) === thief.lvl.exit.y;
	next(thief);
	const again = thief.level === 3 && thief.things.some((t) => t.k === 'keeper' && t.layer === 0 && tileX(t) === thief.lvl.exit.x) && thief.guild.hostile === 1;
	A(noGuard && atExit && again && J(E.snapshot(E.restore(JSON.parse(J(E.snapshot(thief)))))) === J(E.snapshot(thief)), 'enforcer: after a robbery a tollkeeper waits at the exit of every later level (none for the honest); the guild\'s memory is in the snapshot', J([noGuard, atExit, again]));
}

// ---------- levels
{
	const bad = [], n = { stalls: 0, gold: 0, veins: 0, chest: 0, key: 0, pal: 0, strider: 0, shrine: 0 }, goods = new Set();
	for (let seed = 1; seed <= 200; seed++) {
		const level = 1 + seed % 4, lv = G.makeLevel(seed * 15485863, level), id = 'seed' + seed, b = lv.back;
		if ((level === 2 || level === 4) && !lv.shop) bad.push(id + ' no stall on level ' + level);
		if (lv.shop) {
			n.stalls++;
			const d = lv.doors[lv.doors.length - 1], sh = lv.shop;
			if (d.kind !== 'stall' || d.x < sh.x0 || d.x > sh.x1 || d.y !== sh.y1) bad.push(id + ' stall door');
			for (let x = sh.x0; x <= sh.x1; x++) { for (let y = sh.y0; y <= sh.y1; y++) if (TL.isSolid(b.get(x, y))) bad.push(id + ' stall not open'); if (!TL.isSolid(b.get(x, sh.y1 + 1))) bad.push(id + ' stall has no floor'); }
			const crates = lv.things.filter((t) => t.k === 'item'), keepers = lv.things.filter((t) => t.k === 'keeper');
			if (crates.length !== 2 || keepers.length !== 1 || crates.some((c) => c.layer !== 1 || c.x < sh.x0 || c.x > sh.x1 || !c.more.shop || c.more.price < 800) || keepers[0].layer !== 1 || keepers[0].x < sh.x0 || keepers[0].x > sh.x1) bad.push(id + ' stall goods');
			if (crates[0] && crates[1] && crates[0].more.it === crates[1].more.it) bad.push(id + ' two crates alike');
			crates.forEach((c) => goods.add(c.more.it));
			if (lv.tunnel && lv.tunnel.some((i) => lv.doors[i] === d)) bad.push(id + ' a tunnel into the stall');
			if (!G.reach(b, d.x, d.y).on(keepers[0].x - sh.dir, d.y)) bad.push(id + ' the counter can not be reached from the door');
		}
		n.gold += lv.things.filter((t) => t.k === 'gold').length; n.veins += lv.front.count((v) => v === TL.GOLD);
		n.chest += lv.things.filter((t) => t.k === 'chest').length; n.pal += lv.things.filter((t) => t.k === 'pal').length; n.strider += lv.things.filter((t) => t.k === 'strider').length;
		if (lv.shrine) { n.shrine++; if (lv.front.get(lv.shrine.x, lv.shrine.y) !== TL.EMPTY || !TL.isSolid(lv.front.get(lv.shrine.x, lv.shrine.y + 1))) bad.push(id + ' shrine not on a floor'); }
		if (level === 3 && !lv.shrine) bad.push(id + ' no shrine on level 3');
		const key = lv.things.find((t) => t.k === 'key'), lock = lv.things.find((t) => t.k === 'box');
		if (!!key !== !!lock) bad.push(id + ' a key without its lockbox'); else if (key) { n.key++; if (Math.abs(key.x - lock.x) + Math.abs(key.y - lock.y) < 6) bad.push(id + ' key beside its lockbox'); }
		for (const t of lv.things.filter((t) => t.k === 'pal' && t.layer === 1)) if (TL.isSolid(b.get(t.x, t.y)) || !TL.isSolid(b.get(t.x, t.y + 1))) bad.push(id + ' companion in rock');
		if (lv.things.filter((t) => t.k === 'pot').some((t) => !t.more || t.more.loot === undefined)) bad.push(id + ' a pot with no roll');
		const again = G.makeLevel(seed * 15485863, level);
		if (J(again.things) !== J(lv.things) || J(again.shop) !== J(lv.shop) || J(again.shrine) !== J(lv.shrine) || again.front.hash() !== lv.front.hash() || again.back.hash() !== lv.back.hash()) bad.push(id + ' not the same twice');
	}
	A(!bad.length && n.stalls >= 100 && goods.size === 5, 'levels: levels 2 and 4 always have a stall behind a door (open, floored, 2 different crates, a keeper, reachable counter, no tunnel into it)', J([bad.slice(0, 5), n.stalls, [...goods]]));
	A(n.gold > 600 && n.veins > 800 && n.chest > 60 && n.key > 30 && n.pal > 100 && n.shrine > 100, 'levels: gold on floors and in veins, chests, keys with far-off lockboxes, companions, shrines (always on level 3); the same every time', J(n));
	let striders = 0; for (let seed = 1; seed <= 40; seed++) { let c = 0; for (let level = 1; level <= 4; level++) c += G.makeLevel(seed, level).things.filter((t) => t.k === 'strider').length; if (c === 1) striders++; }
	A(striders >= 38, 'levels: the cave strider is met once a run (on level 2 or 3)', String(striders));
	// a real stall: go behind its door, take a crate to the counter and buy it; then walk out with the other
	const s = E.newRun(15485863 * 2);   // seed 2 -> level 3; so make level 2 of another seed
	// (gen.js's stall, behind a layer door: rules 9. From rules 10 the Rootworks' shop is gen2's, a room of its own in the front
	// layer: descent_gen2_rev_test and descent_gen2_test)
	let run2 = null; for (let seed = 1; seed < 40 && !run2; seed++) { const r = E.newRun(seed, 9); r.things = []; r.traps = []; Object.assign(r.p, MV.makePlayer(r.lvl.exit.x, r.lvl.exit.y), { mode: 'ground' }); run(r, ''); run(r, 'door'); run(r, '', 2); if (r.level === 2 && r.shop) run2 = r; }
	const r = run2; r.things = r.things.filter((t) => !TH.KINDS[t.k].creature || t.k === 'keeper'); r.traps = []; r.p.gold = 9000;
	const d = r.lvl.doors.find((x) => x.kind === 'stall');
	Object.assign(r.p, MV.makePlayer(d.x, d.y), { mode: 'ground', gold: 9000, bombs: r.p.bombs, ropes: r.p.ropes, hp: 4 }); run(r, ''); tap(r, 'door'); run(r, '', E.DOOR_TICKS + 4);
	const inside = r.layer === 1; const [c1, c2] = of(r, 'item'), keeper = of(r, 'keeper')[0], before = { bombs: r.p.bombs, ropes: r.p.ropes, hp: r.p.hp, soles: r.p.soles };
	const g1 = grab(r, c1); stand(r, mid(keeper) + (mid(keeper) > centre(r) ? -24 : 24)); const kind = E.doorAt(r) && E.doorAt(r).kind; tap(r, 'door'); run(r, '', 5);
	const bought = r.p.gold === 9000 - c1.price && r.guild.hostile === 0 && r.p.hold === 0;
	const g2 = grab(r, c2); stand(r, d.x * 16 + 8); tap(r, 'door'); run(r, '', E.DOOR_TICKS + 4);
	A(s && inside && g1 && kind === 'buy' && bought && g2 && r.layer === 0 && r.guild.hostile === 1, 'levels: in a generated stall you can buy one crate at the counter, and stepping out through the door with the other is robbery', J([inside, g1, kind, bought, g2, r.layer, r.guild.hostile]));
}

A.done();
