// descent_mothercap_test.mjs — Mother Cap, act 2's boss (rules 29; descent/js/mothercap.js). Node.
//   * out of the Clockwork Depths' last level: her grotto (the way out shut); rules 28 is won there, as before
//   * her cap turns the sword (a clang) and a bomb gets through for 1
//   * she rests, heaves a volley of spore balls, then breathes, gills open: then the sword bites and she can not
//   * then the floor rumbles under you and her roots burst up: 2 hearts, knocked flat; moved away, you are spared
//   * she buds sporelings, two at most; below half, five spore balls and three roots
//   * she falls: gold, her brood withers, the way out opens; out of it, the run is won with her stars
//   * a save keeps the fight
//   node overworld/tests/descent_mothercap_test.mjs
import { E, MV, TH, SUB, TS, J, run, of, checker } from './descent_lib.mjs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const imp = (p) => import(pathToFileURL(path.resolve(path.dirname(fileURLToPath(import.meta.url)), p)).href);
const MO = await imp('../../descent/js/mothercap.js'), HM = await imp('../../descent/js/harm.js');
const A = checker();
const through = (s, door = s.lvl.exit) => { s.things = []; s.traps = []; Object.assign(s.p, MV.makePlayer(door.x, door.y), { mode: 'ground' }); run(s, ''); run(s, 'door'); run(s, '', 2); };
function toClockEnd(rev) {
	const s = E.newRun(11, rev);
	for (let l = 1; l <= E.LEVELS; l++) through(s);
	const b = of(s, 'gearmaw')[0]; b.hp = 0; b.dead = 1; s.things = [b]; run(s, '', 3);
	through(s, s.lvl.exit2); through(s); through(s); through(s); through(s); through(s); through(s); through(s); through(s);
	return s;
}
const toGrotto = () => { const s = toClockEnd(29); through(s); return s; };
const mother = (s) => s.things.find((t) => t.k === 'mothercap');
const standAt = (s, x, hp = 9) => { Object.assign(s.p, MV.makePlayer(x, 10), { mode: 'ground', hp }); s.p.inv = 0; };
A(E.RULES_REV >= 29 && E.MOTHER_REV === 29 && E.STARS.MOTHER === MO.MC.STARS, 'rules 29');
{
	const s = toClockEnd(29);
	A(E.place(s) === 'The Clockwork Depths 3 of 3', 'a rules-29 run, on the Clockwork Depths\' last level', E.place(s));
	through(s);
	const m = mother(s);
	A(s.phase === 'play' && E.place(s) === E.MOTHER_NAME && m && s.boss && s.lvl.exit.x < 0, "out of it: Mother Cap's grotto, and its way out shut", [s.phase, E.place(s)]);
	const o = toClockEnd(28); through(o);
	A(o.phase === 'won' && !o.things.some((t) => t.k === 'mothercap'), 'rules 28: won out of the Clockwork Depths, as before');
}
{
	const s = toGrotto(), m = mother(s); s.things = s.things.filter((t) => t === m); m.st = MO.MS.REST; m.cool = 1e6;
	standAt(s, 15, 99); s.p.inv = 1e6; s.p.face = 1; const hp0 = m.hp;
	run(s, '', 2); run(s, 'swing'); let rang = false; for (let i = 0; i < 15; i++) { run(s, ''); if (s.fx.some((e) => e.k === 'clang')) rang = true; }
	A(m.hp === hp0 && rang, 'her cap turns the sword');
	HM.hurtCreature(s, m, 3, 0, 0);
	A(m.hp === hp0 - 1, 'a bomb gets through, for 1');
}
{
	const s = toGrotto(), m = mother(s); s.things = s.things.filter((t) => t === m); standAt(s, 5, 99); s.p.inv = 1e6;
	m.cool = 3; m.ay = 0; let balls = 0, seen = new Set();
	for (let i = 0; i < 80 && m.st !== MO.MS.BREATHE; i++) { run(s, ''); for (const t of s.things) if (t.k === 'sporeball' && !seen.has(t.id)) { seen.add(t.id); balls++; } }
	A(balls === MO.MC.VOLLEY && m.st === MO.MS.BREATHE, `she heaves a volley of ${balls} spore balls, then breathes, her gills open`);
	standAt(s, 15, 99); s.p.inv = 1e6; s.p.face = 1; const hp0 = m.hp; run(s, 'swing'); run(s, '', 15);
	A(m.hp === hp0 - 1, 'breathing, the sword bites');
	const t = toGrotto(), m2 = mother(t); t.things = t.things.filter((q) => q === m2); m2.st = MO.MS.BREATHE; m2.cool = 1e6; standAt(t, 16, 9); run(t, '', 10);
	const u = toGrotto(), m3 = mother(u); u.things = u.things.filter((q) => q === m3); m3.cool = 1e6; standAt(u, 16, 9); run(u, '', 10);
	A(t.p.hp === 9 && u.p.hp === 7, 'breathing she can not bite; resting, her touch is 2 hearts', [t.p.hp, u.p.hp]);
}
{
	const roots = (moveAway) => {
		const s = toGrotto(), m = mother(s); s.things = s.things.filter((t) => t === m); standAt(s, 6, 9);
		m.st = MO.MS.BREATHE; m.cool = 1; run(s, '');
		const warned = m.st === MO.MS.ROOTS && s.fx.some((e) => e.k === 'rumble');
		if (moveAway) { standAt(s, 10, 9); }
		let flat = false; for (let i = 0; i < MO.MC.ROOT_WARN + MO.MC.ROOT_UP + 5; i++) { run(s, ''); if (s.p.mode === 'stun') flat = true; }
		return { warned, hp: s.p.hp, flat, up: s.fx.length >= 0 };
	};
	const stay = roots(false), away = roots(true);
	A(stay.warned && stay.hp === 7 && stay.flat, 'the floor rumbles under you, then her roots burst up: 2 hearts, knocked flat', stay);
	A(away.warned && away.hp === 9 && !away.flat, 'move away in time and you are spared', away);
}
{
	const s = toGrotto(), m = mother(s); s.things = s.things.filter((t) => t === m); standAt(s, 5, 99); s.p.inv = 1e6; m.cool = 1e6; m.ay = 0;
	run(s, '', MO.MC.BUD_EVERY * 4 + 5);
	A(of(s, 'sporeling').filter((t) => !t.dead).length === MO.MC.BUDS, 'she buds sporelings, two at most');
	const r = toGrotto(), q = mother(r); r.things = r.things.filter((t) => t === q); standAt(r, 5, 99); r.p.inv = 1e6; q.hp = MO.MC.RAGE_AT; q.cool = 2;
	let balls = 0; const seen = new Set(); for (let i = 0; i < 120 && q.st !== MO.MS.BREATHE; i++) { run(r, ''); for (const t of r.things) if (t.k === 'sporeball' && !seen.has(t.id)) { seen.add(t.id); balls++; } }
	q.cool = 1; run(r, '');
	const rumbles = r.fx.filter((e) => e.k === 'rumble').length;
	A(balls === MO.MC.VOLLEY_RAGE && rumbles === 3, `below half: ${balls} spore balls, and roots in ${rumbles} places`);
}
{
	const s = toGrotto(), m = mother(s); standAt(s, 5, 9); run(s, '', 2);
	const back = E.restore(JSON.parse(J(E.snapshot(s))));
	A(J(back.boss) === J(s.boss) && mother(back) && mother(back).hp === m.hp && E.place(back) === E.MOTHER_NAME, 'a save keeps the fight');
	const buds = TH.addThing(s, 'sporeling', 8 * TS, 11 * TS, 0, {});
	m.st = MO.MS.BREATHE; HM.hurtCreature(s, m, 99, 0, 0); run(s, '', 3);
	A(m.gone && s.lvl.exit.x === s.boss.way.x && of(s, 'gold').length > 0 && buds.dead, 'she falls: her gold spills, her brood withers, the way out opens');
	s.things = s.things.filter((t) => t.k !== 'gold'); Object.assign(s.p, MV.makePlayer(s.lvl.exit.x, s.lvl.exit.y), { mode: 'ground' }); run(s, ''); run(s, 'door'); run(s, '', 2);
	A(s.phase === 'won' && E.label(s).startsWith(E.MOTHER_NAME + ' is beaten') && E.stars(s) >= E.STARS.BOSS + E.STARS.DEEP + E.STARS.MOTHER, `out of it, the run is won with her stars: "${E.label(s)}", ${E.stars(s)} stars`);
}
A.done();
