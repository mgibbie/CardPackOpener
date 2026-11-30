// descent_boss_test.mjs — Descent: the Gearmaw (descent/js/boss.js), the boss under the Rootworks. Node only.
//   the hall    after level 4's exit the run is in the Gearmaw's hall; its way out is shut until it breaks
//   the cycle   it prowls toward you, shakes for 40 ticks, charges until the wall, hangs open for 170, and starts again
//   armour      prowling, the sword and thrown things ring off it and a bomb takes 1; open, the sword 1, a stomp 1, a
//               thrown thing 1, a bomb 3. Touching it costs 2 hearts and knocks you flat, except while it hangs open
//   the crash   shakes 3 rocks from the roof, one over you, after 34 ticks of dust; they stay, to be thrown
//   rage        at half health it spits gears while it prowls
//   the end     at 0 its gold spills (3,000), the way out opens, and Door there wins the run
//   A SCRIPTED RUN THAT WINS (the plan's stage 6 test, for the boss): a bot with 4 hearts and the plain kit beats it,
//   and the tape of what it pressed replays to the very same end
//   node overworld/tests/descent_boss_test.mjs
import { E, MV, TL, TH, HM, Run, M, P, H, SUB, TS, J, k, run, tap, of, tileX, tileY, pcol, prow, whole, centre, mid, stand, grab, checker } from './descent_lib.mjs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const BS = await import(pathToFileURL(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../descent/js/boss.js')).href);
const { BOSS, ST } = BS;
const A = checker();
/** A real run, taken to the Gearmaw's hall (levels 1-4 are walked through by hand: this test is about the hall). */
function toBoss(seed) {
	const s = E.newRun(seed);
	for (let lvl = 1; lvl <= E.LEVELS; lvl++) { s.things = []; s.traps = []; Object.assign(s.p, MV.makePlayer(s.lvl.exit.x, s.lvl.exit.y), { mode: 'ground' }); run(s, ''); run(s, 'door'); run(s, '', 2); }
	return s;
}
const maw = (s) => of(s, 'gearmaw')[0];
const bossTile = (s) => Math.floor((maw(s).x + 15 * SUB) / TS);

// ---------- the hall
{
	const s = toBoss(11), b = maw(s);
	A(s.level === E.LEVELS + 1 && s.phase === 'play' && E.place(s) === 'The Gearmaw' && E.label(s) === 'The Gearmaw' && b && b.hp === BOSS.HP && BOSS.HP === 12 && s.boss && s.boss.dead === 0, 'hall: after level 4 the run is in the Gearmaw\'s hall, and it is there: 12 health', J([s.level, E.label(s), b && b.hp]));
	Object.assign(s.p, MV.makePlayer(s.boss.way.x, s.boss.way.y), { mode: 'ground' }); b.cool = 9999; run(s, '', 2);
	A(E.doorAt(s) === null && s.lvl.exit.x < 0, 'hall: the way out is shut while it lives');
	const a = toBoss(11), c = toBoss(999);
	A(a.grids[0].hash() === c.grids[0].hash() && J(a.things.map((t) => [t.k, t.x, t.y])) === J(c.things.map((t) => [t.k, t.x, t.y])), 'hall: it is the same hall every run (a place to learn)');
}

// ---------- the cycle
{
	const s = toBoss(5), b = maw(s);
	s.p.hp = 99;
	stand(s, 3 * 16 + 8); run(s, 'up', 70);   // up the ladder by the entrance, clear of the floor, and watch
	const x0 = b.x; run(s, 'up', 50);
	const prowls = b.st === ST.PROWL && b.x === x0 - 50 * BOSS.PROWL && b.face === -1;
	while (b.st === ST.PROWL && s.t < 3000) run(s, 'up');
	const warnAt = s.t, xw = b.x; while (b.st === ST.WARN && s.t < 3000) run(s, 'up');
	const chargeAt = s.t, still = b.x === xw; run(s, 'up'); const speed = xw - b.x;
	while (b.st === ST.CHARGE && s.t < 3000) run(s, 'up');
	const crashed = b.st === ST.OPEN && b.x === TS && b.cool === BOSS.OPEN, openAt = s.t;
	while (b.st === ST.OPEN && s.t < 3000) run(s, 'up');
	const open = s.t - openAt;
	A(prowls && warnAt === BOSS.PROWL_TICKS && chargeAt - warnAt === BOSS.WARN && still && speed === BOSS.CHARGE && crashed && open === BOSS.OPEN && b.st === ST.PROWL, 'cycle: it prowls toward you for 210 ticks, shakes for 40, charges at 3.6 px a tick until the wall, hangs open for 170, and prowls again', J([prowls, warnAt, chargeAt - warnAt, still, speed, crashed, open]));
}

// ---------- armour, and what gets through
{
	const near = (st) => { const s = toBoss(7), b = maw(s); s.things = [b]; b.st = st; b.cool = 99999; b.x = 20 * TS; s.p.hp = 99; run(s, '', 2); return [s, b]; };   // (the hall's rocks and pots are put away: one thing at a time)
	// the sword
	const sword = (st) => { const [s, b] = near(st); Object.assign(s.p, MV.makePlayer(12, 10), { mode: 'ground', hp: 99 }); s.p.x = b.x - M.W - 8 * SUB; s.p.inv = 9999; run(s, 'right'); run(s, '', 4); tap(s, 'swing'); run(s, '', 14); return [b.hp, s.fx.some((e) => e.k === 'clang') || s.total]; };
	const rock = (st) => { const [s, b] = near(st); TH.addThing(s, 'rock', b.x - 20 * SUB, b.y + 20 * SUB, 0, { vx: 1300, by: 0, age: 0 }); run(s, '', 12); return b.hp; };
	const bomb = (st) => { const [s, b] = near(st); Object.assign(s.p, MV.makePlayer(3, 10), { mode: 'ground', hp: 99 }); TH.addThing(s, 'bomb', b.x - 6 * SUB, b.y + 28 * SUB, 0, { fuse: 3, by: 0 }); run(s, '', 8); return b.hp; };
	const stomp = (st) => { const [s, b] = near(st); Object.assign(s.p, MV.makePlayer(20, 6), { hp: 99 }); s.p.x = b.x + 10 * SUB; s.p.inv = st === ST.OPEN ? 0 : 9999; for (let i = 0; i < 60 && b.hp === 12; i++) run(s, ''); return [b.hp, s.p.hp]; };   // (to the first bounce)
	const sp = sword(ST.PROWL), so = sword(ST.OPEN);
	A(sp[0] === 12 && rock(ST.PROWL) === 12 && stomp(ST.PROWL)[0] === 12 && bomb(ST.PROWL) === 11, 'armour: prowling, the sword, a stomp and a thrown rock do nothing to it; a bomb takes 1', J([sp, rock(ST.PROWL), stomp(ST.PROWL), bomb(ST.PROWL)]));
	A(so[0] === 11 && rock(ST.OPEN) === 11 && stomp(ST.OPEN)[0] === 11 && bomb(ST.OPEN) === 9, 'armour: hanging open, the sword takes 1, a thrown rock 1, a stomp 1, a bomb 3', J([so, rock(ST.OPEN), stomp(ST.OPEN), bomb(ST.OPEN)]));
	// touching it
	const touch = (st) => { const [s, b] = near(st); Object.assign(s.p, MV.makePlayer(13, 10), { mode: 'ground', hp: 4 }); s.p.x = b.x - 4 * SUB; run(s, '', 3); return [s.p.hp, s.p.mode]; };
	const tp = touch(ST.PROWL), to = touch(ST.OPEN);
	A(tp[0] === 2 && tp[1] === 'stun' && to[0] === 4 && stomp(ST.OPEN)[1] === 99, 'touch: it costs 2 hearts and knocks you flat; while it hangs open it can not hurt you', J([tp, to]));
}

// ---------- the crash: rocks from the roof
{
	const s = toBoss(21), b = maw(s);
	s.p.hp = 4; stand(s, 3 * 16 + 8); run(s, 'up', 70);   // on the ladder, clear of the floor
	const rocks0 = of(s, 'rock').length;
	let t = 0; while (b.st !== ST.OPEN && t++ < 2000) run(s, 'up');
	const col = pcol(s), quakes = s.quakes.map((q) => q.x), dust = s.quakes.every((q) => q.t === BOSS.QUAKE - 1);
	run(s, 'up', BOSS.QUAKE - 2); const notYet = of(s, 'rock').length === rocks0;
	run(s, 'up', 2); const fell = of(s, 'rock').length - rocks0;
	A(quakes.length === BOSS.ROCKS && quakes[0] === col && dust && notYet && fell === 3, 'crash: 3 places in the roof shake for 34 ticks, one right over you; then a rock drops from each', J([quakes, col, dust, notYet, fell]));
	run(s, '', 200);
	const lying = of(s, 'rock').filter((r) => r.vx === 0 && r.vy === 0).length;
	A(lying >= rocks0 + 2, 'crash: what fell stays in the hall (more to throw)', String(lying));
	// one that lands on you
	const h = toBoss(21); h.p.hp = 1; maw(h).cool = 99999; maw(h).x = 26 * TS;
	Object.assign(h.p, MV.makePlayer(8, 10), { mode: 'ground', hp: 1 }); h.quakes.push({ x: 8, t: 2 }); run(h, '', 60);
	A(h.phase === 'dead' && h.death.text === 'Struck by a rock shaken loose by the Gearmaw.', 'crash: "Struck by a rock shaken loose by the Gearmaw."', J(h.death));
}

// ---------- rage
{
	const s = toBoss(31), b = maw(s);
	s.p.hp = 99; Object.assign(s.p, MV.makePlayer(4, 10), { mode: 'ground', hp: 99 }); b.x = 12 * TS; b.cool = 99999;
	run(s, '', 150); const calm = of(s, 'gear').length === 0 && !s.hist.some((x) => /gear/.test(x.by)); b.x = 12 * TS;
	b.hp = BOSS.RAGE_AT; let spat = 0, hit = false;
	for (let i = 0; i < 400; i++) { const n = of(s, 'gear').length; s.p.inv = 0; run(s, ''); if (of(s, 'gear').length > n) spat++; if (s.hist.some((x) => x.by === 'a gear spat by the Gearmaw')) hit = true; }
	A(calm && spat >= 2 && hit, 'rage: at half health it spits gears at you as it prowls (a hit: 1 heart, knocked flat)', J([calm, spat, hit]));
}

// ---------- the end
{
	const s = toBoss(41), b = maw(s);
	b.st = ST.OPEN; b.cool = 9999; b.hp = 1; b.x = 14 * TS; s.p.hp = 4;
	Object.assign(s.p, MV.makePlayer(12, 10), { mode: 'ground', hp: 4 }); s.p.x = b.x - M.W - 8 * SUB; run(s, 'right'); run(s, '', 4); tap(s, 'swing'); run(s, '', 20);
	const gold = of(s, 'gold').reduce((a, t) => a + t.val, 0) + s.p.gold;
	A(s.boss.dead === 1 && of(s, 'gearmaw').length === 0 && gold === BOSS.GOLD && s.lvl.exit.x === s.boss.way.x && s.phase === 'play', 'end: at 0 health it breaks: 3,000 gold spills and the way out opens', J([s.boss.dead, gold, s.lvl.exit]));
	run(s, '', 120); stand(s, s.boss.way.x * 16 + 8);
	const at = E.doorAt(s); tap(s, 'door');
	const frozen = J(E.snapshot(s)); run(s, 'right jump bomb', 40);
	A(at && at.kind === 'exit' && s.phase === 'won' && E.label(s).startsWith('The Gearmaw is beaten') && J(E.snapshot(s)) === frozen && s.p.gold > 0, 'end: Door at the way out wins the run; then nothing moves', J([at && at.kind, s.phase, E.label(s)]));
	const mid2 = toBoss(41); run(mid2, 'right', 300);
	A(whole(E.snapshot(mid2)) && J(E.snapshot(E.restore(JSON.parse(J(E.snapshot(mid2)))))) === J(E.snapshot(mid2)), 'end: the fight is whole numbers and snapshots exactly');
}

// ---------- A SCRIPTED RUN THAT WINS
{
	// The bot's plan, as a player would say it: wait on the ledge by the entrance; when it crashes into the wall under
	// you, drop down, cut it three times, and be back up the ladder before it closes.
	function bot(s) {
		const b = maw(s), p = s.p, onLedge = prow(s) === 5 && p.mode === 'ground', px = centre(s);
		if (!b) return px < s.boss.way.x * 16 + 7 ? 'right' : px > s.boss.way.x * 16 + 9 ? 'left' : E.doorAt(s) ? 'door' : '';   // it is broken: to the way out
		const openHere = b.st === ST.OPEN && b.x < 3 * TS;
		if (p.mode === 'stun') return '';
		if (openHere && b.cool > 78) {   // down, and at it
			if (prow(s) < 10) return p.mode === 'climb' ? 'down' : p.mode === 'air' ? 'left' : (px < 5 * 16 ? 'right' : 'down jump');   // off the ledge: through the boards at column 5
			const reach = b.x + 30 * SUB + (M.W >> 1) + 9 * SUB;   // an arm's length from its side
			if (p.x + (M.W >> 1) > reach + 2 * SUB) return 'left';
			return s.total % 2 ? 'swing' : '';   // stand there (facing it) and cut
		}
		// up, and stay up: the ladder at column 3, then stand at column 5
		if (!onLedge) { const lx = 3 * 16 + 8; if (p.mode === 'climb') return 'up'; return px < lx - 1.5 ? 'right up' : px > lx + 1.5 ? 'left up' : 'up'; }
		// a crash far off still shakes a rock loose over you: step aside while the dust falls
		const dust = s.quakes.find((q) => q.x >= 3 && q.x <= 6);
		const spot = dust ? (dust.x >= 5 ? 3 * 16 + 10 : 6 * 16 + 6) : 5 * 16 + 8;   // the other end of the ledge until it has fallen
		return px < spot - 3 ? 'right' : px > spot + 3 ? 'left' : '';
	}
	const s = toBoss(4242);
	const r = new Run(E.ENGINE, s), tape0 = J(E.snapshot(s));
	let n = 0, prev = '';
	while (s.phase === 'play' && n++ < 60 * 60 * 3) { let keys = bot(s); if (keys === prev && /swing|door|jump/.test(keys)) keys = keys.replace(/ ?(swing|door|jump)/g, ''); prev = keys; r.tick(k(keys)); }
	A(s.phase === 'won' && s.p.hp > 0 && s.boss.dead === 1, `scripted run: the bot beats the Gearmaw with ${s.p.hp} of 4 hearts left, in ${Math.round(n / 60)} s, and walks out`, J([s.phase, s.p.hp, n, maw(s) && maw(s).hp, s.death]));
	// the tape of what it pressed IS the run: played again from the hall's first tick, it ends the same
	const again = E.restore(JSON.parse(tape0)), tape = r.tape;
	for (let t = 0; t < tape.length; t++) E.step(again, tape.at(t));
	A(J(E.snapshot(again)) === J(E.snapshot(s)) && tape.encode().length < 20000, 'scripted run: its tape replays to exactly the same end (' + tape.encode().length + ' bytes)');
}

A.done();
