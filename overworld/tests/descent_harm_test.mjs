// descent_harm_test.mjs — Descent stage 3: creatures, traps, health, death and its recap, the Hollowing. Node only.
// Hand-made levels (descent_lib.mjs), the real engine, real button presses:
//   health     4 hearts; a bite takes 1 and knocks you back; you blink for a second and can not be hit again; at 0 the
//              run is over, frozen, and says how
//   stomp      landing on a creature hurts it (2; a maw toad 1) and you bounce, higher with Jump held
//   creatures  the gloomwing roosts, wakes, bites and climbs away; the threadling drops when you walk under its thread
//              and hops at you; the maw toad lunges (2 hearts, knocked flat), and eats a rat it reaches
//   traps      spikes kill on a landing, not on a walk; an arrow trap shoots once at what crosses its row within
//              6 tiles (a thrown rock will do); a crumbling ledge shakes 0.4 s under you and goes
//   more harm  long falls (1 heart at 8 tiles, 2 at 12), your own blast (2), fire (1)
//   Hollowing  nothing before 3:00; then a shade comes through the rock at half a pixel a tick, grows, kills on touch
//   THE RECAP names the chain: a bomb's fire burns a vine, the pot hung on it drops on you, a rat finishes it:
//              "Knocked flat by a pot that fell from a burning vine, then bitten by a cave rat."
//   levels     come with traps and creatures, placed by rule; a level's way never needs a landing on spikes
//   node overworld/tests/descent_harm_test.mjs
import { E, MV, TL, TH, HM, G, CR, TP, Run, Rng, M, P, H, SUB, TS, J, k, run, tap, world, of, tileX, tileY, pcol, prow, whole, wide, floor, centre, mid, stand, grab, checker } from './descent_lib.mjs';

const A = checker();
const flat5 = (extra) => [wide(30), wide(30), wide(30), wide(30), extra + wide(30 - extra.length), floor(30)];

// ---------- health: a bite, the blink, death
{
	const s = world(flat5('.E..#R#'));   // the rat is penned; the adventurer walks into it
	const rat = of(s, 'rat')[0];
	run(s, '', 20);
	const hp0 = s.p.hp;
	// (jump the stone and land in the pen: no, simpler: take the stone away and let the rat come)
	s.grids[0].set(4, 4, TL.EMPTY);
	let bitten = -1, x0 = 0;
	for (let i = 0; i < 400 && bitten < 0; i++) { x0 = s.p.x; run(s, ''); if (s.p.hp < hp0) bitten = i; }
	const knocked = s.p.vx < 0 && s.p.vy < 0, blink = s.p.inv;
	A(hp0 === 4 && H.HEARTS === 4 && bitten > 0 && s.p.hp === 3 && knocked && blink > 50 && s.p.mode !== 'stun', 'health: 4 hearts; a rat\'s bite takes 1, knocks you back (not flat) and starts the blink', J([hp0, bitten, s.p.hp, knocked, blink]));
	// stay in the rat's way: it can not bite again while you blink, and does after
	let second = -1; const from = s.total;
	for (let i = 0; i < 1500 && second < 0; i++) { run(s, ''); if (s.p.hp < 3) second = s.total - from; }
	A(second >= blink && H.BLINK === 60, 'health: while you blink (a second) nothing can hit you; then the next bite lands', J([second, blink]));
	let n = 0; while (s.phase === 'play' && n++ < 6000) run(s, '');
	const frozen = J(E.snapshot(s));
	run(s, 'right jump bomb', 60);
	A(s.phase === 'dead' && s.p.hp === 0 && s.death && s.death.text === 'Bitten by a cave rat.' && s.death.level === 1 && E.label(s) === 'Died on The Rootworks 1' && J(E.snapshot(s)) === frozen, 'death: at 0 hearts the run is over, says how, and nothing moves any more', J([s.phase, s.death]));
}

// ---------- the stomp
{
	const s = world(flat5('.E.#R#'));
	const rat = of(s, 'rat')[0];
	run(s, '', 20);
	let stomped = false, bounce = 0;
	for (let i = 0; i < 120; i++) { run(s, i < 26 ? 'right jump' : i < 50 ? 'right' : ''); if (rat.dead && !stomped) { stomped = true; bounce = s.p.vy; } }
	const hi = world(flat5('.E.#R#')), rat2 = of(hi, 'rat')[0];
	run(hi, '', 20); let bounce2 = 0, done = false;
	for (let i = 0; i < 120; i++) { run(hi, i < 50 ? 'right jump' : 'jump'); if (rat2.dead && !done) { done = true; bounce2 = hi.p.vy; } }
	A(stomped && s.p.hp === 4 && bounce === -CR.C.STOMP_BOUNCE, 'stomp: landing on a rat kills it (2 damage) and you bounce off, unhurt', J([stomped, s.p.hp, bounce]));
	A(done && bounce2 === -M.JUMP && hi.p.hp === 4, 'stomp: with Jump held the bounce is a full jump', J([bounce, bounce2]));
	const m = world(flat5('.E..M'));
	const maw = of(m, 'maw')[0]; maw.cool = 900;   // (resting, so it does not lunge first)
	run(m, '', 20); run(m, 'right jump', 30); for (let i = 0; i < 60; i++) run(m, 'right');
	A(maw.hp === 3 && !maw.dead && m.p.hp === 4, 'stomp: a maw toad is tough: a stomp takes 1 of its 4', J([maw.hp, m.p.hp]));
}

// ---------- the gloomwing
{
	const s = world(['B' + floor(30) + 'B', 'B' + wide(20) + 'W' + wide(9) + 'B', 'B' + wide(30) + 'B', 'B' + wide(30) + 'B', 'B' + wide(30) + 'B', 'B.E' + wide(28) + 'B', 'B' + floor(30) + 'B']);
	const wing = of(s, 'wing')[0];
	run(s, '', 60);
	const y0 = wing.y, x0 = wing.x, asleep = wing.st === 0 && wing.y === 1 * TS;
	stand(s, 10 * 16);   // 11 tiles away: still asleep
	const still = wing.st === 0 && wing.x === x0;
	stand(s, 16 * 16);   // within 6 tiles
	const awake = wing.st === 1;
	let bit = -1, closest = 1e9; for (let i = 0; i < 300 && bit < 0; i++) { run(s, ''); if (s.p.hp < 4) bit = i; }
	const cool = wing.cool; const wy = wing.y; run(s, '', 30);
	A(asleep && still && awake && bit > 0 && s.p.hp === 3 && cool > 0 && wing.y < wy, 'gloomwing: it roosts under a roof, wakes when you come within 6 tiles, flies at you and bites, then climbs away', J([asleep, still, awake, bit, s.p.hp, cool, (wy - wing.y) / SUB]));
	s.p.inv = 0; let killed = false;
	for (let i = 0; i < 600 && !killed; i++) { run(s, i % 30 === 0 ? 'swing' : (wing.x > s.p.x ? 'right' : 'left')); s.p.hp = 4; killed = wing.dead === 1; }
	run(s, '', 60);
	A(killed && tileY(wing) === 5, 'gloomwing: the sword kills it (1 health), and it falls', J([killed, tileY(wing)]));
	const w2 = world(['B' + floor(12) + 'B', 'B.....W......B', 'B' + wide(12) + 'B', 'B' + wide(12) + 'B', 'B' + wide(12) + 'B', 'B' + wide(12) + 'B', 'B' + wide(12) + 'B', 'B' + wide(12) + 'B', 'B' + wide(12) + 'B', 'B.E' + wide(10) + 'B', 'B' + floor(12) + 'B']);
	run(w2, '', 30); const far = of(w2, 'wing')[0].st === 0;   // 8 tiles under it: too far down
	A(far, 'gloomwing: 8 tiles below it you are not noticed');
}

// ---------- the threadling
{
	const s = world(['B' + floor(24) + 'B', 'B' + wide(24) + 'B', 'B' + wide(11) + 'S' + wide(12) + 'B', 'B' + wide(24) + 'B', 'B' + wide(24) + 'B', 'B' + wide(24) + 'B', 'B.E' + wide(22) + 'B', 'B' + floor(24) + 'B']);
	const sp = of(s, 'spider')[0];
	run(s, '', 60);
	const hung = sp.st === 0 && sp.vy === 0 && sp.ax === 12 && sp.ay === 0 && sp.y > 2 * TS;
	stand(s, 8 * 16);
	const waits = sp.st === 0;
	let dropped = -1; s.p.run = 1;
	for (let i = 0; i < 200 && dropped < 0; i++) { run(s, 'right'); if (sp.st === 1) dropped = pcol(s); }
	let bit = -1; for (let i = 0; i < 400 && bit < 0; i++) { run(s, ''); if (s.p.hp < 4) bit = i; }
	A(hung && waits && dropped >= 11 && dropped <= 13 && bit >= 0 && s.p.hp === 3, 'threadling: it hangs on its thread until you walk under it, then drops, and hops at you and bites', J([hung, waits, dropped, bit, s.p.hp]));
	const b = world(['B' + floor(24) + 'B', 'B' + wide(24) + 'B', 'B' + wide(11) + 'S' + wide(12) + 'B', 'B' + wide(24) + 'B', 'B' + wide(24) + 'B', 'B' + wide(24) + 'B', 'B.E' + wide(22) + 'B', 'B' + floor(24) + 'B']);
	const sp2 = of(b, 'spider')[0];
	run(b, '', 30); b.grids[0].set(12, 0, TL.EMPTY); run(b, '', 60);
	A(sp2.st === 1 && tileY(sp2) === 6, 'threadling: when the rock its thread hangs from is gone, it falls', J([sp2.st, tileY(sp2)]));
}

// ---------- the maw toad
{
	const s = world(flat5('.E.......M'));
	const maw = of(s, 'maw')[0];
	run(s, '', 20);
	stand(s, mid(maw) - 5 * 16); const calm = s.p.hp === 4;
	let hit = -1; s.p.run = 1; for (let i = 0; i < 300 && hit < 0; i++) { run(s, Math.abs(mid(maw) - centre(s)) > 30 ? (mid(maw) > centre(s) ? 'right' : 'left') : ''); if (s.p.hp < 4) hit = i; }
	A(calm && hit >= 0 && s.p.hp === 2 && s.p.mode === 'stun' && maw.cool > 0 && s.hist.some((h) => h.e === 'flat' && h.by === 'a maw toad'), 'maw toad: within 3 tiles it lunges: 2 hearts, and you are knocked flat', J([calm, hit, s.p.hp, s.p.mode]));
	const e = world(flat5('.E.....#R.M#'));
	const m2 = of(e, 'maw')[0];
	let ate = -1; for (let i = 0; i < 400 && ate < 0; i++) { run(e, ''); if (of(e, 'rat').length === 0) ate = i; }
	const chewing = m2.cool > 0; const mx = m2.x; run(e, '', 30);
	A(ate > 0 && chewing && m2.x === mx && e.fx.length >= 0, 'maw toad: it eats a rat it reaches, and stands chewing afterwards', J([ate, chewing]));
}

// ---------- a thrown creature hurts the one it hits
{
	const s = world(flat5('.ER.......R'));
	const [a, b] = of(s, 'rat');
	a.dead = 1; a.hp = 0; b.stun = 900;
	run(s, '', 20);
	const g = grab(s, a); stand(s, mid(b) - 3 * 16, 1); b.stun = 900; tap(s, 'swing'); run(s, '', 30);
	A(g && b.hp === 1 && s.p.hp === 4, 'creatures: a thrown rat hurts the rat it hits', J([g, b.hp]));
}

// ---------- spikes
{
	const walk = world(flat5('.E...^^'));
	run(walk, '', 20); walk.p.run = 1; run(walk, 'right', 120);
	A(walk.phase === 'play' && walk.p.hp === 4 && pcol(walk) > 7, 'spikes: walking through them does not hurt');
	const jump = world(flat5('.E...^^'));
	run(jump, '', 20); stand(jump, 3 * 16 + 8, 1); run(jump, 'right jump', 60);
	A(jump.phase === 'dead' && jump.death.text === 'Fell on spikes.', 'spikes: landing on them from a jump kills: "Fell on spikes."', J([jump.phase, jump.death]));
	const step = world([wide(12), wide(12), wide(12), '.E..........', '####^.......', floor(12)]);
	run(step, '', 20); step.p.run = 0; run(step, 'right', 120);
	A(step.phase === 'dead', 'spikes: stepping off a 1-tile ledge onto them kills too');
	const rat = world([wide(12), '.....R......', wide(12), wide(12), '.E...^......', floor(12)]);
	run(rat, '', 60);
	A(of(rat, 'rat')[0].dead === 1, 'spikes: a rat that falls on them dies');
	const blown = world(['B' + wide(20) + 'B', 'B' + wide(20) + 'B', 'B' + wide(20) + 'B', 'B' + wide(20) + 'B', 'B.E......^^^^^^^^^^^B', 'B' + floor(20) + 'B', 'B' + floor(20) + 'B', 'B' + floor(20) + 'B', 'B' + 'B'.repeat(20) + 'B']);
	run(blown, '', 20); stand(blown, 6 * 16 + 8); run(blown, 'left'); run(blown, '', 6);
	tap(blown, 'bomb', 'down'); stand(blown, 7 * 16 + 12); run(blown, '', P.FUSE + 120);
	A(blown.phase === 'dead' && /^Knocked flat by the blast of your own bomb, then fell on spikes\.$|^Caught in the blast of your own bomb\.$/.test(blown.death.text), 'spikes: thrown onto them by a blast, you die there (the recap says which killed you)', J(blown.death));
	const CHG = { '#': TL.ROCK, '.': TL.EMPTY, '^': TL.SPIKES };
	const can = (rows, from, to) => { const g = new (rat.grids[0].constructor)(rows[0].length, rows.length, { outside: TL.BORDER }); rows.forEach((r, y) => [...r].forEach((c, x) => g.set(x, y, CHG[c]))); return G.reach(g, from[0], from[1]).on(to[0], to[1]); };
	const pit = ['.......', '.......', '.......', '###.###', '###^###', '#######'];
	A(can(['......', '......', '..^...', '######'], [0, 2], [5, 2]) && !can(pit, [2, 2], [3, 4]) && can(pit, [2, 2], [4, 2]) && !can(['.....', '.....', '.....', '##...', '##^^^', '#####'], [1, 2], [4, 4]), 'spikes: the level checker walks through spikes but never lands on them (not by a fall, not by a jump)');
}

// ---------- arrow traps
{
	const row = (inner) => ['B' + wide(20) + 'B', 'B' + wide(20) + 'B', 'B' + wide(20) + 'B', 'B' + inner + 'B', 'B' + floor(20) + 'B'];
	const s = world(row('.E...........>......'.replace('>', '<')));   // the trap at column 14 shoots left
	run(s, '', 20);
	stand(s, 6 * 16);   // 8 tiles from it: out of its sight
	const quietFar = of(s, 'arrow').length === 0 && s.traps[0].armed === 1;
	s.p.run = 1; let shot = -1; for (let i = 0; i < 200 && shot < 0; i++) { run(s, 'right'); if (s.traps[0].armed === 0) shot = pcol(s); }
	let hurt = false; for (let i = 0; i < 40; i++) { run(s, ''); if (s.p.hp < 4) hurt = true; }
	A(quietFar && shot >= 7 && shot <= 8 && hurt && s.p.hp === 2 && s.hist.some((h) => h.by === 'an arrow from a trap' && h.e === 'flat'), 'arrow trap: it sees 6 tiles along its row; step into that and it shoots: 2 hearts, knocked flat', J([quietFar, shot, s.p.hp, s.hist.map((h) => h.e + ':' + h.by)]));
	run(s, '', 200); s.p.inv = 0; s.p.hp = 4; stand(s, 11 * 16);
	A(of(s, 'arrow').length === 0 && s.p.hp === 4 && s.traps[0].armed === 0, 'arrow trap: it has one arrow; after that its row is safe');
	const t = world(row('.Er..........<......'));
	run(t, '', 20);
	const g = grab(t, of(t, 'rock')[0]); stand(t, 5 * 16, 1); tap(t, 'swing'); run(t, '', 60);
	A(g && t.traps[0].armed === 0 && t.p.hp === 4, 'arrow trap: a rock thrown past it sets it off instead of you', J([g, t.traps[0].armed, t.p.hp]));
	const r = world(row('.E.....#R....<......'));
	const rat = of(r, 'rat')[0];
	run(r, '', 120);
	A(r.traps[0].armed === 0 && rat.dead === 1, 'arrow trap: a rat walking its row sets it off, and the arrow (2 damage) kills the rat', J([r.traps[0].armed, rat.hp]));
	const blocked = world(row('.E.......#...<......'));
	run(blocked, '', 20); blocked.p.run = 1; run(blocked, 'right', 60);
	A(blocked.traps[0].armed === 1, 'arrow trap: it does not see through rock');
	const bombed = world(row('.E...........<......')); bombed.grids[0].set(14, 3, TL.EMPTY); run(bombed, '', 5);
	A(bombed.traps[0].armed === 0 && of(bombed, 'arrow').length === 0, 'arrow trap: with its block gone (a bomb) it is finished');
}

// ---------- crumbling ledges
{
	const rows = ['B' + wide(14) + 'B', 'B' + wide(14) + 'B', 'B.E' + wide(12) + 'B', 'B###~~~~###....B', 'B' + wide(14) + 'B', 'B' + wide(14) + 'B', 'B' + wide(14) + 'B', 'B' + floor(14) + 'B'];
	const s = world(rows);
	run(s, '', 20); s.p.run = 0;
	let started = -1, gone = -1;
	for (let i = 0; i < 400 && gone < 0; i++) { run(s, started < 0 || i < started + 14 ? 'right' : ''); if (started < 0 && s.crumbles.length) started = i; if (started >= 0 && s.grids[0].get(4, 3) === TL.EMPTY) gone = i - started; }
	const before = started > 0;
	run(s, '', 80);
	A(before && gone === TP.TR.CRUMBLE_TICKS - 1 && TP.TR.CRUMBLE_TICKS === 24 && prow(s) === 6 && s.p.hp === 4, 'crumbling ledge: stand on it and it shakes for 0.4 s, then falls away under you', J([before, gone, prow(s)]));
	const quick = world(rows);
	run(quick, '', 20); quick.p.run = 1; run(quick, 'right', 60); run(quick, '', 40);
	A(prow(quick) === 2 && pcol(quick) >= 8 && quick.grids[0].count((v) => v === TL.CRUMBLE) === 0, 'crumbling ledge: at a run you are across before it goes (and it goes behind you)', J([prow(quick), pcol(quick)]));
	const untouched = world(rows); run(untouched, '', 200);
	A(untouched.grids[0].count((v) => v === TL.CRUMBLE) === 4 && untouched.crumbles.length === 0, 'crumbling ledge: left alone it stays');
}

// ---------- long falls, your own blast, fire
{
	const shaft = (n) => world(['B' + wide(8) + 'B', 'B.E' + wide(6) + 'B', 'B###' + wide(5) + 'B', ...Array(n - 1).fill('B###' + wide(5) + 'B'), 'B' + floor(8) + 'B']);
	const fall = (n, hp) => { const s = shaft(n); s.p.hp = hp; run(s, '', 10); run(s, 'right', 60); run(s, '', 200); return s; };
	const f7 = fall(7, 4), f8 = fall(8, 4), f12 = fall(12, 4), f16 = fall(16, 4), dead = fall(9, 1);
	A(f7.p.hp === 4 && f8.p.hp === 3 && f12.p.hp === 2 && f16.p.hp === 1 && dead.phase === 'dead' && dead.death.text === 'Killed by a long fall.', 'falls: 8 tiles costs a heart, and every 4 more another; "Killed by a long fall."', J([f7.p.hp, f8.p.hp, f12.p.hp, f16.p.hp, dead.death]));
	const b = world(['B' + wide(20) + 'B', 'B' + wide(20) + 'B', 'B' + wide(20) + 'B', 'B' + wide(20) + 'B', 'B.E' + wide(18) + 'B', 'B' + floor(20) + 'B', 'B' + floor(20) + 'B', 'B' + floor(20) + 'B', 'B' + 'B'.repeat(20) + 'B']);
	run(b, '', 20); tap(b, 'bomb', 'down'); run(b, '', P.FUSE + 20);
	const one = b.p.hp;
	b.p.hp = 2; b.p.inv = 0; run(b, '', 200); tap(b, 'bomb', 'down'); run(b, '', P.FUSE + 20);
	A(one === 2 && b.phase === 'dead' && b.death.text === 'Caught in the blast of your own bomb.', 'blast: your own bomb at your feet costs 2 hearts; "Caught in the blast of your own bomb."', J([one, b.death]));
	const f = world(['B' + floor(10) + 'B', 'B....v.....B', 'B....v.....B', 'B.E..v.....B', 'B' + floor(10) + 'B']);
	run(f, '', 20); stand(f, 5 * 16 + 8); TH.ignite(f, 0, 5, 3); run(f, '', 10);
	const burnt = f.p.hp; run(f, '', 20);
	A(burnt === 3 && f.p.hp === 3 && f.hist[0].by === 'fire', 'fire: standing in a burning tile costs a heart (then you blink)', J([burnt, f.p.hp]));
}

// ---------- the Hollowing
{
	const s = world(['B' + wide(40) + 'B', 'B' + wide(40) + 'B', 'B' + wide(40) + 'B', 'B' + wide(19) + '##' + wide(19) + 'B', 'B.E' + wide(17) + '##' + wide(19) + 'B', 'B' + floor(40) + 'B']);
	run(s, '', 30);
	s.t = H.WARN - 2;   // (the test turns the level's clock forward; nothing else is touched)
	run(s, '', 100);
	const noShadeYet = s.shade === null && s.t > H.WARN;
	s.t = H.HOLLOW - 1; run(s, '', 2);
	const sh0 = s.shade && { ...s.shade };
	run(s, '', 100);
	const moved = sh0 && Math.hypot(s.shade.x - sh0.x, s.shade.y - sh0.y) / 100;
	run(s, '', 2000);
	const through = s.shade.x < 19 * TS;   // it started beyond the stone wall at columns 20-21 and is past it
	const grown = s.shade.r;
	let n = 0; while (s.phase === 'play' && n++ < 20000) run(s, '');
	A(noShadeYet && sh0 && sh0.x === 42 * TS - 2 * H.SHADE_SPEED && sh0.r === H.SHADE_R && Math.abs(moved - H.SHADE_SPEED) < 2 && through && grown > H.SHADE_R, 'Hollowing: nothing before 3:00; then a shade enters from the far edge, drifts at half a pixel a tick straight through rock, and grows', J([noShadeYet, sh0, moved, through, grown]));
	A(s.phase === 'dead' && s.death.text === 'Taken by the Hollowing.' && H.WARN === 9000 && H.HOLLOW === 10800, 'Hollowing: it kills on touch: "Taken by the Hollowing." (warning at 2:30, the shade at 3:00)', J(s.death));
	const runner = world(['B' + wide(40) + 'B', 'B' + wide(40) + 'B', 'B' + wide(40) + 'B', 'B' + wide(40) + 'B', 'B.E' + wide(38) + 'B', 'B' + floor(40) + 'B']);
	runner.t = H.HOLLOW - 1; run(runner, '', 3);
	const next = E.snapshot(runner).shade !== null;
	const lv2 = E.newRun(9); lv2.t = H.HOLLOW + 50; run(lv2, '', 2); const had = !!lv2.shade;
	lv2.things = []; lv2.traps = []; Object.assign(lv2.p, MV.makePlayer(lv2.lvl.exit.x, lv2.lvl.exit.y), { mode: 'ground' }); run(lv2, ''); run(lv2, 'door'); run(lv2, '', 2);
	A(next && had && lv2.level === 2 && lv2.shade === null && lv2.t < 10, 'Hollowing: it is in the snapshot; the next level starts without it, its clock at 0');
}

// ---------- THE RECAP names the chain
{
	// up on a ledge: a long vine over the drop, a pot hung on its end (out of the blast's reach). The adventurer sets a
	// bomb by the vine's top, jumps down, and stands under the pot.
	const rows = ['B' + floor(14) + 'B', 'B........v....B', 'B.E......v....B', 'B######..v....B', 'B######..v....B', 'B######..v....B', 'B######..q....B', 'B######.......B', 'B######.......B', 'B######....R.#B', 'B' + floor(14) + 'B', 'B' + floor(14) + 'B', 'B' + 'B'.repeat(14) + 'B'];
	const s = world(rows);
	const rat = of(s, 'rat')[0], pot = of(s, 'pot')[0];
	const hold = () => { rat.stun = 900; };   // (the test's hand on the rat until the pot has landed)
	hold(); run(s, '', 20);
	s.p.hp = 2;   // already hurt
	stand(s, 6 * 16 + 8); const bombCol = pcol(s);
	tap(s, 'bomb', 'down');
	s.p.run = 1; run(s, 'right', 40); hold();   // off the ledge, down 7 tiles (no harm from that)
	run(s, '', 30); const landed = s.p.hp === 2 && prow(s) === 9;
	stand(s, 9 * 16 + 8); hold();
	const ev = { boom: -1, drop: -1, flat: -1, bite: -1 };
	for (let t = 0; t < 900 && s.phase === 'play'; t++) {
		if (ev.flat < 0) hold(); else if (rat.stun > 100) { rat.stun = 0; rat.face = s.p.x < rat.x ? -1 : 1; }
		run(s, '');
		if (ev.boom < 0 && s.fx.some((e) => e.k === 'boom')) ev.boom = t;
		if (ev.drop < 0 && pot.hang === 0) ev.drop = t;
		if (ev.flat < 0 && s.p.mode === 'stun') ev.flat = t;
		if (s.phase === 'dead') ev.bite = t;
	}
	A(bombCol === 6 && landed && ev.boom >= 0 && ev.drop > ev.boom && ev.flat > ev.drop && ev.bite > ev.flat, 'recap: the chain happens in order: the bomb, the vine burns through, the pot drops and knocks you flat, the rat bites', J([bombCol, landed, ev]));
	A(s.phase === 'dead' && s.death.text === 'Knocked flat by a pot that fell from a burning vine, then bitten by a cave rat.', 'recap: it names the chain: "Knocked flat by a pot that fell from a burning vine, then bitten by a cave rat."', J(s.death));
	// recap() itself, on logs written by hand
	const tell = (hist) => HM.recap({ hist });
	const bite = { by: 'a cave rat', verb: 'bitten by a cave rat' }, rock = { by: 'a rock that you threw', verb: 'struck by a rock that you threw' };
	A(tell([{ t: 500, e: 'dead', ...bite }]) === 'Bitten by a cave rat.' && tell([{ t: 100, e: 'flat', ...rock }, { t: 300, e: 'dead', ...bite }]) === 'Knocked flat by a rock that you threw, then bitten by a cave rat.', 'recap: one blow is one sentence; a knock-down in the 4 s before it is told first');
	A(tell([{ t: 100, e: 'flat', ...rock }, { t: 100, e: 'dead', ...rock }]) === 'Struck by a rock that you threw.' && tell([{ t: 10, e: 'flat', ...rock }, { t: 300, e: 'dead', ...bite }]) === 'Bitten by a cave rat.' && tell([]) === '', 'recap: the same thing is not told twice; an old knock-down is left out');
}

// ---------- levels come with traps and creatures; a real run stays whole
{
	const bad = [], n = { spikes: 0, arrows: 0, crumble: 0, wing: 0, spider: 0, maw: 0 }, l1 = { spikes: 0, arrows: 0, maw: 0, levels: 0 };
	for (let seed = 1; seed <= 200; seed++) {
		const level = 1 + seed % 4, lv = G.makeLevel(seed * 104729, level), f = lv.front, id = 'seed' + seed;
		let spikes = 0;
		for (let y = 0; y < lv.h; y++) for (let x = 0; x < lv.w; x++) {
			const v = f.get(x, y);
			if (v === TL.SPIKES) { spikes++; if (!TL.isSolid(f.get(x, y + 1)) || TL.isSolid(f.get(x, y - 1))) bad.push(id + ' spikes not on a floor'); if (Math.abs(x - lv.entrance.x) + Math.abs(y - lv.entrance.y) <= 5) bad.push(id + ' spikes at the entrance'); }
			if (v === TL.CRUMBLE) { n.crumble++; if (TL.isSolid(f.get(x, y + 1)) || TL.isSolid(f.get(x, y - 1))) bad.push(id + ' crumble not a thin ledge'); }
			if ((v === TL.ARROW_L || v === TL.ARROW_R) && !lv.traps.some((t) => t.x === x && t.y === y && t.dir === (v === TL.ARROW_R ? 1 : -1))) bad.push(id + ' an arrow block with no trap');
		}
		for (const t of lv.traps) { for (let i = 1; i <= 4; i++) if (f.get(t.x + t.dir * i, t.y) !== TL.EMPTY && f.get(t.x + t.dir * i, t.y) !== TL.SPIKES) bad.push(id + ' trap without a clear run'); if (f.get(t.x, t.y) !== (t.dir > 0 ? TL.ARROW_R : TL.ARROW_L)) bad.push(id + ' trap without its block'); }
		n.spikes += spikes; n.arrows += lv.traps.length;
		if (level === 1) { l1.levels++; l1.spikes += spikes; l1.arrows += lv.traps.length; l1.maw += lv.things.filter((t) => t.k === 'maw').length; if (spikes > 6 || lv.traps.length > 1) bad.push(id + ' level 1 too hard'); }
		else if (lv.things.filter((t) => t.k === 'maw').length !== 1) bad.push(id + ' no maw toad');
		for (const t of lv.things) {
			if (t.k === 'wing') { n.wing++; if (!TL.isSolid(f.get(t.x, t.y - 1)) || f.get(t.x, t.y) !== TL.EMPTY) bad.push(id + ' wing not under a roof'); }
			if (t.k === 'spider') { n.spider++; if (!TL.isSolid(f.get(t.x, t.y - 2)) || f.get(t.x, t.y) !== TL.EMPTY || f.get(t.x, t.y - 1) !== TL.EMPTY) bad.push(id + ' spider not on a thread'); }
			if (t.k === 'maw') n.maw++;
		}
		const R = G.reach(f, lv.entrance.x, lv.entrance.y);
		if (!R.on(lv.exit.x, lv.exit.y) || f.get(lv.exit.x, lv.exit.y) !== TL.EMPTY || f.get(lv.entrance.x, lv.entrance.y) !== TL.EMPTY) bad.push(id + ' exit');
		const again = G.makeLevel(seed * 104729, level);
		if (again.front.hash() !== f.hash() || J(again.traps) !== J(lv.traps) || J(again.things) !== J(lv.things)) bad.push(id + ' not the same twice');
	}
	A(!bad.length && n.spikes > 300 && n.arrows > 60 && n.crumble > 100 && n.wing > 150 && n.spider > 100 && n.maw > 150, 'levels: spikes on floors (never by the entrance), arrow traps facing a clear run, thin crumbling ledges, gloomwings under roofs, threadlings on threads, a maw toad from level 2; the exit never needs a landing on spikes; the same every time', J([bad.slice(0, 5), n]));
	A(l1.levels === 50 && l1.spikes / 50 < n.spikes / 200 && l1.maw < 30, 'levels: level 1 is the gentlest (fewer spikes, at most 1 arrow trap, a maw toad only sometimes)', J(l1));
	// whole runs under random hands: whole numbers, never in rock, the same twice, and frozen once dead
	let rock = 0, frac = 0, same = true, deaths = 0, frozen = true; const texts = new Set();
	for (let seed = 1; seed <= 8; seed++) {
		const play = () => {
			const s = E.newRun(seed * 31), r = new Rng(seed), names = MV.BUTTONS; let m = 0, deadAt = null;
			for (let t = 0; t < 5000; t++) {
				if (r.chance(1, 10)) m = k(names.filter(() => r.chance(1, 4)).join(' '));
				E.step(s, m);
				if (s.phase === 'play' && MV.boxSolid(s.grids[s.layer], s.p.x, s.p.y, M.W, MV.height(s.p))) rock++;
				if (s.phase === 'dead' && deadAt === null) deadAt = J(E.snapshot(s));
			}
			if (!whole(E.snapshot(s))) frac++;
			if (deadAt !== null && J(E.snapshot(s)) !== deadAt) frozen = false;
			return s;
		};
		const a = play(), b = play();
		if (J(E.snapshot(a)) !== J(E.snapshot(b))) same = false;
		if (a.phase === 'dead') { deaths++; texts.add(a.death.text); }
		if (J(E.snapshot(E.restore(JSON.parse(J(E.snapshot(a)))))) !== J(E.snapshot(a))) same = false;
	}
	A(rock === 0 && frac === 0 && same && frozen && deaths >= 3 && [...texts].every((t) => /^[A-Z].*\.$/.test(t)), 'runs: 8 seeds under random hands for 5,000 ticks: never in rock, whole numbers, the same twice, frozen once dead; the deaths all have a recap', J([rock, frac, same, frozen, deaths, [...texts]]));
}

A.done();
