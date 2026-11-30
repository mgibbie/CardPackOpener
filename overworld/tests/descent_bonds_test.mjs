// descent_bonds_test.mjs — Descent stage 4, part 2: shrines, curses, poison, companions, the mount. Node only.
//   shrine      a dead creature laid on the altar is favour; every 3 is a boon, and AN OFFERING GIVES ITS BOON (the
//               plan's stage 4 test): a curse lifted first, then poison cured, then a heart, then bombs or ropes
//   the bigger  a living companion on the altar: the game asks, once, and waits. No: nothing. Yes: 2 hearts, 3 bombs,
//   offering    3 ropes, and a heavy curse
//   curses      gold is worth half (heavy: a quarter, and the Hollowing comes a minute sooner); you are cursed if your
//               companion dies
//   poison      a threadling's bite: a heart every 12 s, blink or not, until cured
//   companion   it comes to you, can be carried, and A COMPANION GIVES ITS HEART at the exit (the plan's test); left
//               behind it gives nothing; it does not come down with you
//   mount       Door rides the strider: faster, a higher jump, a 2-damage kick, no crawling; it takes the first hit
//               for you; Door or Down + Jump gets off; it comes through the exit with you
//   node overworld/tests/descent_bonds_test.mjs
import { E, MV, TL, TH, HM, G, TR, BO, M, P, H, SUB, TS, J, k, run, tap, world, of, tileX, tileY, pcol, prow, whole, wide, floor, centre, mid, stand, grab, checker } from './descent_lib.mjs';

const A = checker(), BD = BO.BD;
const row5 = (extra, n = 30) => [wide(n), wide(n), wide(n), wide(n), extra + wide(n - extra.length), floor(n)];
/** Carries a thing to the altar and sets it down there. */
function offer(s, th) {
	const a = s.lvl.shrine, ok = grab(s, th);
	stand(s, a.x * 16 + 8 - 6, 1);
	run(s, 'down'); run(s, 'down swing'); run(s, 'down', 6); run(s, '', 50);
	return ok;
}
const dead = (th) => { th.dead = 1; th.hp = 0; th.stun = 0; };

// ---------- the shrine: offerings and boons
{
	const s = world(row5('.E.R.R.R.R.R.R..A...'));
	const rats = of(s, 'rat'); rats.forEach(dead);
	run(s, '', 20); s.p.hp = 2;
	const o1 = offer(s, rats[0]); const f1 = s.favour, gone1 = !s.things.includes(rats[0]);
	offer(s, rats[1]); const f2 = s.favour, hp2 = s.p.hp;
	offer(s, rats[2]);
	A(o1 && gone1 && f1 === 1 && f2 === 2 && hp2 === 2 && s.favour === 0 && s.p.hp === 3 && s.fx.some((e) => e.k === 'boon' && e.it === 'heart'), 'shrine: a dead creature laid on the altar is taken, for 1 favour; the third brings a boon: a heart', J([o1, gone1, f1, f2, s.favour, s.p.hp]));
	// the order of what a boon gives: a curse first, then poison, then a heart, then bombs or ropes
	const give = (set) => { const w = world(row5('.E.M............A...')); const m = of(w, 'maw')[0]; dead(m); run(w, '', 20); set(w.p); grabMaw(w, m); return w; };
	// (a maw toad can not be carried: it is pushed onto the altar by hand here, as a blast or a slope would)
	function grabMaw(w, m) { const a = w.lvl.shrine; m.x = a.x * TS + 2 * SUB; m.vx = 0; m.vy = 0; run(w, '', 30); }
	const cursed = give((p) => { p.curse = 1; p.poison = 1; p.poisonT = 9999; p.hp = 2; });
	const poisoned = give((p) => { p.poison = 1; p.poisonT = 9999; p.hp = 2; });
	const hurt = give((p) => { p.hp = 1; });
	const fine = give(() => {});
	A(cursed.p.curse === 0 && cursed.p.poison === 1 && cursed.p.hp === 2 && poisoned.p.poison === 0 && poisoned.p.hp === 2 && hurt.p.hp === 2 && fine.p.hp === 4 && fine.p.bombs + fine.p.ropes === 10 && cursed.favour === 0, 'shrine: a maw toad is 3 favour, a boon at once; a boon lifts a curse first, else cures poison, else gives a heart, else 2 bombs or 2 ropes', J([cursed.p.curse, poisoned.p.poison, hurt.p.hp, fine.p.bombs, fine.p.ropes]));
	const alive = world(row5('.E.R.........A...')); const r = of(alive, 'rat')[0]; r.stun = 900; run(alive, '', 20); offer(alive, r); r.stun = 900; run(alive, '', 30);
	A(alive.things.includes(r) && alive.favour === 0, 'shrine: it takes the dead, not the stunned');
}

// ---------- the bigger offering
{
	const mk = () => { const s = world(row5('.E.C.........A....R')); run(s, '', 20); s.p.hp = 3; return s; };
	const s = mk(), pal = of(s, 'pal')[0], rat = of(s, 'rat')[0];
	const ok = offer(s, pal);
	const asked = s.confirm && s.confirm.kind === 'offer' && s.confirm.id === pal.id;
	const t0 = s.t, total0 = s.total, rx = rat.x; run(s, 'right door bomb', 40); run(s, '', 5);
	const waits = s.t === t0 && s.total === total0 && rat.x === rx && s.p.bombs === 4 && s.confirm !== null;
	tap(s, 'swing');   // No
	const no = s.confirm === null && s.things.includes(pal) && s.p.hp === 3 && s.p.curse === 0;
	run(s, '', 60); const notAgain = s.confirm === null;
	grab(s, pal); run(s, 'down'); run(s, 'down swing'); run(s, 'down', 6); run(s, '', 40);
	A(ok && asked && waits && no && notAgain && s.confirm === null && s.t > t0, 'bigger offering: a living companion on the altar and the game asks, and waits (nothing moves); Swing says no, and it does not ask again', J([ok, asked, waits, no, notAgain]));
	const y = mk(), pal2 = of(y, 'pal')[0];
	offer(y, pal2); const b0 = y.p.bombs, r0 = y.p.ropes;
	tap(y, 'jump');   // Yes
	A(y.confirm === null && !y.things.includes(pal2) && y.p.hp === 5 && y.p.bombs === b0 + 3 && y.p.ropes === r0 + 3 && y.p.curse === 2, 'bigger offering: Jump says yes: the companion is gone; 2 hearts, 3 bombs, 3 ropes, and a heavy curse', J([y.p.hp, y.p.bombs, y.p.ropes, y.p.curse]));
	const snap = E.snapshot(mk()); const w = mk(); offer(w, of(w, 'pal')[0]);
	A(J(E.snapshot(E.restore(JSON.parse(J(E.snapshot(w)))))) === J(E.snapshot(w)) && E.snapshot(w).confirm !== null && snap.confirm === null, 'bigger offering: the question is in the snapshot (a reload asks it again where it stood)');
}

// ---------- curses
{
	const pick = (curse) => { const s = world(row5('.E...g...')); s.p.curse = curse; run(s, '', 20); s.p.run = 1; run(s, 'right', 60); return s.p.gold; };
	A(pick(0) === 200 && pick(1) === 100 && pick(2) === 50, 'curse: gold is worth half to the cursed, a quarter under a heavy curse', J([pick(0), pick(1), pick(2)]));
	const s = world(row5('.E......')); const heavy = world(row5('.E......')); heavy.p.curse = 2;
	A(HM.hollowAt(s) === H.HOLLOW && HM.hollowAt(heavy) === H.HOLLOW - 3600, 'curse: under a heavy curse the Hollowing comes at 2:00, not 3:00');
	heavy.t = H.HOLLOW - 3600 - 1; run(heavy, '', 3); s.t = H.HOLLOW - 3600 - 1; run(s, '', 3);
	A(heavy.shade !== null && s.shade === null, 'curse: and it does');
	const c = world(row5('.E.C....')), pal = of(c, 'pal')[0];
	run(c, '', 20); run(c, 'right'); run(c, '', 8);
	for (let i = 0; i < 4 && !pal.dead; i++) { stand(c, mid(pal) - 14, 1); tap(c, 'swing'); run(c, '', P.SWING_CD + 20); }
	A(pal.dead === 1 && c.p.curse === 1, 'curse: if your companion dies, you are cursed', J([pal.dead, pal.hp, c.p.curse]));
}

// ---------- poison
{
	const s = world(['B' + floor(16) + 'B', 'B' + wide(16) + 'B', 'B' + wide(7) + 'S' + wide(8) + 'B', 'B' + wide(16) + 'B', 'B' + wide(16) + 'B', 'B.E' + wide(14) + 'B', 'B' + floor(16) + 'B']);
	run(s, '', 30); stand(s, 8 * 16 + 8);
	for (let i = 0; i < 500 && s.p.hp === 4; i++) run(s, '');
	const bit = s.hist.length ? s.hist[0].t : -1;   // (the tick of the bite: it may land while walking under the thread)
	const sp = of(s, 'spider')[0];
	const poisoned = s.p.poison === 1 && s.p.hp === 3;
	s.things = s.things.filter((t) => t !== sp);   // (the threadling is taken away: what follows is the poison alone)
	let drops = []; for (let i = 0; i < 3 * BD.POISON_EVERY + 10 && s.phase === 'play'; i++) { const hp = s.p.hp; run(s, ''); if (s.p.hp < hp) drops.push(s.total - bit); }
	A(poisoned && J(drops) === J([BD.POISON_EVERY - 1, 2 * BD.POISON_EVERY - 1, 3 * BD.POISON_EVERY - 1]) && BD.POISON_EVERY === 720 && s.phase === 'dead' && s.death.text === 'Poisoned by a threadling.', 'poison: a threadling\'s bite poisons: a heart every 12 s until it kills: "Poisoned by a threadling."', J([poisoned, drops, s.death]));
	const c = world(row5('.E......')); c.p.poison = 1; c.p.poisonT = 5; c.p.inv = 60; run(c, '', 10);
	A(c.p.hp === 3 && c.p.poisonT > 700, 'poison: it does not wait for the blink');
	const cured = world(row5('.E.M............A...')); const m = of(cured, 'maw')[0]; dead(m); cured.p.poison = 1; cured.p.poisonT = 600; cured.p.hp = 4;
	run(cured, '', 20); m.x = cured.lvl.shrine.x * TS + 2 * SUB; run(cured, '', 700);
	A(cured.p.poison === 0 && cured.p.hp === 4, 'poison: a boon cures it (so does the guild\'s antidote: descent_trade_test.mjs)');
}

// ---------- companions
{
	const s = world(row5('.E.....C...........X..'));
	const pal = of(s, 'pal')[0];
	run(s, '', 30);
	const waits = Math.abs(mid(pal) - 7 * 16 - 8) < 2;   // 6 tiles off: it has seen you and... no: it stays until you are within 7
	stand(s, 4 * 16); run(s, '', 60);
	const came = mid(pal) < 6 * 16 + 8;
	const g = grab(s, pal); s.p.hp = 3;
	stand(s, s.lvl.exit.x * 16 + 8);
	const at = E.doorAt(s);
	// (this hand-made world has one level only, so the exit is taken by hand: the same call the engine makes)
	const n = BO.companionsHome(s);
	A(came && g && at && at.kind === 'exit' && n === 1 && s.p.hp === 4 && s.saved === 1 && !of(s, 'pal').some((t) => !t.gone), 'companion: it comes to you when you are near; carried to the exit it gives a heart', J([waits, came, g, at && at.kind, n, s.p.hp, s.saved]));
	const left = world(row5('.E.....C...........X..')); run(left, '', 30); left.p.hp = 3;
	A(BO.companionsHome(left) === 0 && left.p.hp === 3, 'companion: left behind, it gives nothing');
	const led = world(row5('.E..............C..X..')); run(led, '', 30); led.p.hp = 4;
	A(BO.companionsHome(led) === 1 && led.p.hp === 5, 'companion: one that followed you to within 3 tiles of the exit counts too; a 5th heart is allowed (6 at most)');
	// in a real run: through the exit with a companion in your arms: +1 heart, and it does not come down with you
	const r = E.newRun(77); r.things = []; r.traps = []; r.p.hp = 2;
	const p2 = TH.addThing(r, 'pal', r.p.x, r.p.y + M.H, 0); TH.pickUp(r, p2);
	Object.assign(r.p, MV.makePlayer(r.lvl.exit.x, r.lvl.exit.y), { mode: 'ground', hp: 2, hold: p2.id }); run(r, ''); run(r, 'door'); run(r, '', 3);
	A(r.level === 2 && r.p.hp === 3 && r.p.hold === 0 && r.saved === 1 && !r.things.some((t) => t.held === 1), 'companion: in a real run, the exit takes it home: +1 heart, empty hands on the next level', J([r.level, r.p.hp, r.p.hold, r.saved]));
	const sp = world([wide(12), '.....C......', wide(12), wide(12), '.E...^......', floor(12)]);
	const hurtPal = of(sp, 'pal')[0]; run(sp, '', 60);
	A(hurtPal.dead === 1 && sp.p.curse === 1, 'companion: it can be hurt: one that falls on spikes dies (and you are cursed)', J([hurtPal.dead, tileX(hurtPal)]));
}

// ---------- the mount
{
	const mk = (extra) => { const s = world(row5('.E..T' + (extra || ''), 60)); const t = of(s, 'strider')[0]; t.cool = 9999; run(s, '', 20); return [s, t]; };   // (held still until ridden)
	const [s, st] = mk();
	const before = E.doorAt(s);
	stand(s, mid(st));
	const at = E.doorAt(s); tap(s, 'door'); run(s, '', 3);
	const riding = s.p.mount === st.id && st.held === 2;
	s.p.run = 1; run(s, 'right', 40); const speed = s.p.vx;
	const under = Math.abs(mid(st) - centre(s)) < 2 && st.y + 13 * SUB === s.p.y + M.H;
	run(s, 'down right', 20); const noCrawl = s.p.mode === 'ground';
	run(s, '', 20); const y0 = s.p.y; let top = y0; for (let i = 0; i < 90; i++) { run(s, i < 60 ? 'jump' : ''); top = Math.min(top, s.p.y); }
	const rise = (y0 - top) / SUB;
	A(before === null && at && at.kind === 'ride' && riding && speed === M.RUN_RIDE && under && noCrawl && rise > 46 && rise < 56, 'mount: Door at the strider rides it: it runs at ' + (M.RUN_RIDE / 256).toFixed(1) + ' px a tick, jumps ' + Math.round(rise) + ' px (3 tiles), and does not crawl', J([at && at.kind, riding, speed, under, noCrawl, rise]));
	const off = E.doorAt(s); tap(s, 'door'); run(s, '', 3);
	const down = s.p.mount === 0 && st.held === 0;
	stand(s, mid(st)); tap(s, 'door'); run(s, '', 3); const again = s.p.mount === st.id;
	run(s, 'down'); const y1 = s.p.y; run(s, 'down jump'); run(s, '', 3);
	A(off && off.kind === 'off' && down && again && s.p.mount === 0 && s.p.y >= y1 && s.p.vy >= 0, 'mount: Door gets off, and on again; Down + Jump gets off too (and is not a jump)', J([off && off.kind, down, again, s.p.mount]));
	// the kick, and the hit it takes for you
	const [kx, kst] = mk('....R'); const rat = of(kx, 'rat')[0]; rat.stun = 900;
	stand(kx, mid(kst)); tap(kx, 'door'); run(kx, '', 3); stand(kx, mid(rat) - 14, 1); rat.stun = 900; tap(kx, 'swing'); run(kx, '', 12);
	A(kx.p.mount === kst.id && rat.dead === 1, 'mount: from the saddle the sword is a kick: 2 damage (a rat in one)', J([kx.p.mount, rat.hp]));
	const [h, hst] = mk('....R'); const biter = of(h, 'rat')[0]; biter.face = -1;
	stand(h, mid(hst)); tap(h, 'door'); run(h, '', 3);
	let took = -1; for (let i = 0; i < 600 && took < 0; i++) { run(h, ''); if (hst.dead) took = i; }
	A(took >= 0 && h.p.hp === 4 && h.p.mount === 0 && h.p.inv > 0 && biter.dead === 0, 'mount: it takes the first hit for you: the strider dies, you are unhurt and on your feet', J([took, h.p.hp, h.p.mount]));
	// through the exit in the saddle
	const r = E.newRun(88); r.things = []; r.traps = [];
	const rs = TH.addThing(r, 'strider', r.lvl.exit.x * TS + TS / 2, (r.lvl.exit.y + 1) * TS, 0);
	Object.assign(r.p, MV.makePlayer(r.lvl.exit.x, r.lvl.exit.y), { mode: 'ground' }); BO.ride(r, rs); run(r, '', 2);   // (in the saddle, at the exit)
	const mounted = r.p.mount === rs.id && E.doorAt(r).kind === 'exit'; tap(r, 'door'); run(r, '', 3);
	const rode = r.things.find((t) => t.id === r.p.mount);
	A(mounted && r.level === 2 && rode && rode.k === 'strider' && rode.held === 2, 'mount: at the exit, Door goes down (not off), and the strider comes with you', J([mounted, r.level, !!rode]));
}

// ---------- it all replays
{
	let same = true, wholeOk = true;
	for (let seed = 1; seed <= 6; seed++) {
		const play = () => { const s = E.newRun(seed * 977); const names = MV.BUTTONS; let m = 0, x = seed; for (let t = 0; t < 4000; t++) { x = (x * 1103515245 + 12345) >>> 0; if (x % 10 === 0) m = k(names.filter((_, i) => (x >>> (8 + i)) % 4 === 0).join(' ')); if (s.phase !== 'play') { s.phase = 'play'; s.p.hp = 4; s.death = null; } E.step(s, m); } return s; };
		const a = play(), b = play();
		if (J(E.snapshot(a)) !== J(E.snapshot(b)) || J(E.snapshot(E.restore(JSON.parse(J(E.snapshot(a)))))) !== J(E.snapshot(a))) same = false;
		if (!whole(E.snapshot(a))) wholeOk = false;
	}
	A(same && wholeOk, 'replay: 6 runs of 4,000 random ticks with everything in them: the same twice, whole numbers, and a snapshot restores exactly');
}

A.done();
