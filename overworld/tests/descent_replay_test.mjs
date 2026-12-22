// descent_replay_test.mjs — Descent stage 8, the parts with no browser: what a run pays, and a run as a replay. Node only.
//   stars    (plan section 12) 1 a level cleared, 1 per 2,000 gold, 25 for the Gearmaw; an abandoned run pays what it
//            had at its last exit
//   replay   the seed + the tape of every tick, packed URL-safe: it unpacks to the same tape, plays back to the very
//            same end, fits the server's pattern, and a quarter of an hour of busy play still fits a link
//   node overworld/tests/descent_replay_test.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { E, MV, HM, Rng, J, k, run, checker } from './descent_lib.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../..');
const RP = await import(pathToFileURL(path.join(ROOT, 'descent/js/replay.js')).href), { Tape } = await import(pathToFileURL(path.join(ROOT, 'site/plat/tape.js')).href);
const A = checker();
const toExit = (s) => { s.things = []; s.traps = []; Object.assign(s.p, MV.makePlayer(s.lvl.exit.x, s.lvl.exit.y), { mode: 'ground', gold: s.p.gold, hp: 4 }); run(s, ''); run(s, 'door'); run(s, '', 2); };

// ---------- stars
{
	const s = E.newRun(3);
	A(E.stars(s) === 0 && E.starsBanked(s) === 0 && E.progress(s) === 0 && J(E.STARS) === J({ LEVEL: 1, GOLD_PER: 2000, BOSS: 25, ARCHIVE: 15, DEEP: 10, MOTHER: 25 }), 'stars: a run that ends on level 1 with no gold pays nothing');
	s.p.gold = 4100; toExit(s);
	const banked = E.starsBanked(s), prog = E.progress(s);
	s.p.gold = 7900;   // found on level 2, after the exit
	const dead = E.restore(JSON.parse(J(E.snapshot(s)))); HM.hurtPlayer(dead, 99, HM.SRC.spikes, { kill: true });
	A(s.level === 2 && banked === 1 + 2 && prog === 1 && E.stars(dead) === 1 + 3 && E.starsBanked(s) === 3 && dead.bank.levels === 1, 'stars: 1 a level cleared and 1 per 2,000 gold; an abandoned run pays only what it had at its last exit', J([banked, E.stars(dead), s.bank]));
	const w = E.newRun(3); for (let i = 0; i < E.LEVELS; i++) toExit(w);
	const g = w.things.find((t) => t.k === 'gearmaw'); g.hp = 0; g.dead = 1; run(w, '', 3); w.p.gold = 6000; toExit(w);
	A(w.phase === 'won' && E.LEVELS === 10 && E.stars(w) === 11 + 3 + 25 && E.progress(w) === 11, 'stars: a win pays its 11 levels (10, and the hall of the Gearmaw), its gold, and 25 for the Gearmaw', J([w.phase, E.stars(w)]));
	A(J(E.snapshot(E.restore(JSON.parse(J(E.snapshot(s))))).bank) === J(s.bank), 'stars: what is banked is in the snapshot');
}

// ---------- pack / unpack
{
	const r = new Rng(12), tape = new Tape(), masks = [];
	let m = 0; for (let t = 0; t < 6000; t++) { if (r.chance(1, 11)) m = r.int(1024); masks.push(m); tape.push(m); }
	const p = RP.pack(0xfedcba98, tape), u = RP.unpack(p);
	let same = u && u.seed === 0xfedcba98 && u.tape.length === 6000; for (let t = 0; same && t < 6000; t++) if (u.tape.at(t) !== masks[t]) same = false;
	A(same && RP.REPLAY_RE.test(p) && RP.pack(u.seed, u.tape) === p, 'replay: packed, a run is URL-safe text, and unpacks to the same seed and tape', String(p.length));
	const mp = fs.readFileSync(path.join(ROOT, 'server/mp.mjs'), 'utf8'), lib = fs.readFileSync(path.join(ROOT, 'site/replaylib.js'), 'utf8');
	A(mp.includes('descent: ' + String(RP.REPLAY_RE)) && lib.includes('ok: ' + String(RP.REPLAY_RE)) && RP.REPLAY_CAP === 14000, 'replay: the server and the replay library take exactly the pattern the game packs to', String(RP.REPLAY_RE));
	let bad = 0; for (const x of ['', 'short', 'not base64 !!', p.slice(0, 20) + '!' + p.slice(21), 'Z' + p.slice(1), null, 42]) if (RP.unpack(x) === null) bad++;
	const one = new Tape(); one.push(17);
	A(bad === 7 && RP.unpack(RP.pack(5, one)).tape.at(0) === 17 && RP.unpack(RP.pack(5, new Tape())) === null, 'replay: a broken, foreign or wrong-format replay is refused; a run of one tick packs, a run of none is no replay', String(bad));
	// a quarter of an hour of busy play (the buttons change about 5 times a second) still fits a link
	const long = new Tape(); m = 0; for (let t = 0; t < 15 * 60 * 60; t++) { if (r.chance(1, 12)) m = r.int(128) | (r.chance(1, 20) ? 512 : 0); long.push(m); }
	const lp = RP.pack(1, long);
	A(lp.length <= RP.REPLAY_CAP, 'replay: 15 minutes of busy play packs to ' + lp.length + ' characters (a link takes ' + RP.REPLAY_CAP + ')');
}

// ---------- a replay IS the run
{
	let ok = true, deaths = 0, sizes = [];
	for (let seed = 1; seed <= 6; seed++) {
		const s = E.newRun(seed * 613), tape = new Tape(), r = new Rng(seed);
		let m = 0; for (let t = 0; t < 4000 && s.phase === 'play'; t++) { if (r.chance(1, 9)) m = k(MV.BUTTONS.filter(() => r.chance(1, 4)).join(' ')); tape.push(m); E.step(s, m); }
		if (s.phase === 'dead') deaths++;
		const packed = RP.pack(s.seed, tape), u = RP.unpack(packed), again = E.newRun(u.seed);
		for (let t = 0; t < u.tape.length; t++) E.step(again, u.tape.at(t));
		if (J(E.snapshot(again)) !== J(E.snapshot(s))) ok = false;
		sizes.push(packed.length);
	}
	A(ok && deaths >= 2, 'replay: 6 runs under random hands, packed and played back from the seed, end in exactly the same state (' + deaths + ' of them deaths)', J(sizes));
}

A.done();
