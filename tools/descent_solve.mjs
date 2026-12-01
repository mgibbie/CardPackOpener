// tools/descent_solve.mjs — finds an input tape that WINS a Descent run (Plans/DESCENT_PLAN.md stage 6: "a scripted
// replay that wins ... becomes a test fixture").
//
//   node tools/descent_solve.mjs --seed 21 [--branch cisterns|forge] [--rev 9] [--budget 60000] [--quiet]
//                                [--keep file]   the presses found so far are kept there after each level, and a later
//                                                call with the same file goes on from them (a long search, in sittings)
//                                [--map]         when a level is given up: what was reached, and the nearest moment
//                                [--secret]      the secret route (the Cisterns' way): the cracked idol is fetched from
//                                                behind its door, washed, and carried to the Vaults' sealed door; then
//                                                the Hidden Archive (and its Seal, if it can be had), then the Gearmaw
//
// It prints the run's replay (descent/js/replay.js pack: the ?replay= value) and what it took. Nothing is written:
// paste the line into overworld/tests/descent_fixtures.mjs.
//
// How: the engine is exact (snapshot / restore, whole numbers), so the solver may try a button hold from any moment it
// has seen and go back. Per level it keeps the best moment found for each (layer, tile, way of moving), and from the
// most promising one tries each of a dozen short holds (run left, jump right, climb, drop through boards ...). A hold
// that costs a heart or kills is thrown away. When a moment stands on the way down, Door is pressed and the level is
// done. The Gearmaw's hall is played by a plan, not a search (the same plan as descent_boss_test's bot).
// The result is only button presses: it is replayed from the seed by the game itself, on any machine.
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const imp = (f) => import(pathToFileURL(path.resolve(HERE, '..', f)).href);
const E = await imp('descent/js/engine.js'), RP = await imp('descent/js/replay.js'), MV = await imp('descent/js/move.js'), TL = await imp('descent/js/tiles.js');
const TH = await imp('descent/js/things.js'), LQ = await imp('descent/js/liquid.js'), { SE } = await imp('descent/js/secret.js');
const { Tape } = await imp('site/plat/tape.js'), { Rng } = await imp('site/plat/rng.js');
const SUB = 256, TS = 16 * SUB, { M } = MV;
const k = (names) => E.B.pack(Object.fromEntries(String(names || '').split(' ').filter(Boolean).map((n) => [n, true])));

// a hold: these buttons, for this many ticks. A hold with Jump or Swing starts with one tick of the rest, so the press is new.
const HOLDS = [['left', 8], ['right', 8], ['left jump', 16], ['right jump', 16], ['left jump', 5], ['right jump', 5], ['jump', 16], ['up', 8], ['down', 8], ['left up', 8], ['right up', 8],
	['left', 2], ['right', 2], ['', 6], ['down jump', 6], ['left down', 8], ['right down', 8], ['up jump', 12],
	['left up', 18], ['right up', 18], ['left jump up', 18], ['right jump up', 18], ['up', 18], ['down', 18],   // (the long ones: across a shaft to a vine, and along it)
	['left swing', 4], ['right swing', 4], ['swing', 4], ['left jump swing', 14], ['right jump swing', 14]];             // (the sword: what stands in the way)
const masksOf = ([names, n]) => { const m = k(names), out = []; if (/jump|swing/.test(names)) out.push(k(names.replace(/ ?(jump|swing)/g, '').trim())); while (out.length < n) out.push(m); return out; };
const HOLD_MASKS = HOLDS.map(masksOf);
const DOOR = k('door'), NONE = 0;

const feet = (s) => ({ x: Math.floor((s.p.x + M.W / 2) / TS), y: Math.floor((s.p.y + MV.height(s.p) - 1) / TS) });
const way = (p) => (p.mode === 'ground' || p.mode === 'crawl' ? 0 : p.mode === 'climb' ? 1 : p.mode === 'hang' || p.mode === 'mantle' ? 2 : p.swim ? 3 : p.vy < 0 ? 4 : 5);

/** Steps from every open tile to the goal tile (4 ways through whatever is not rock): the solver's sense of "nearer". */
function distances(s, goals, layer = 0) {
	const g = s.grids[layer], W = s.lvl.w, H = s.lvl.h, d = new Int32Array(W * H).fill(-1), q = goals.map((c) => c.y * W + c.x);
	for (const c of q) d[c] = 0;
	for (let i = 0; i < q.length; i++) {
		const c = q[i], x = c % W, y = (c - x) / W;
		for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H || d[ny * W + nx] >= 0 || TL.isSolid(g.get(nx, ny))) continue; d[ny * W + nx] = d[c] + 1; q.push(ny * W + nx); }
	}
	return (x, y) => { const v = x < 0 || y < 0 || x >= W || y >= H ? -1 : d[y * W + x]; return v < 0 ? 9999 : v; };
}

// ---------------------------------------------------------------- legs: what is asked of a level, one errand at a time
// A leg: { name, layer, goals: [{x, y}], reached(s) -> the presses that finish it | null, carry: the id of what must stay
// in hand, key(s) / more(s): what else tells two moments apart / how much is still to do }.
const idolOf = (s) => s.things.find((t) => t.k === 'idol' && !t.gone) || null;
const tileOf = (th) => ({ x: Math.floor((th.x + 4 * SUB) / TS), y: Math.floor((th.y + 5 * SUB) / TS) });
const carried = (s) => { const th = idolOf(s); return th && s.p.hold === th.id ? th.id : 0; };

/** The way down (or, on the secret route, the Vaults' sealed door). */
function exitLeg(s0, branch, secret) {
	const level = s0.level, seal = secret && s0.lvl.seal ? s0.lvl.seal : null, to = seal ? 'archive' : s0.lvl.exit2 ? (branch === 'forge' ? 'forge' : 'cisterns') : null;
	const goal = seal || (branch === 'forge' && s0.lvl.exit2 ? s0.lvl.exit2 : s0.lvl.exit);
	return { name: seal ? 'the sealed door' : 'the way down', layer: 0, goals: [goal], carry: secret ? carried(s0) : 0, reached(s) {
		const at = E.doorAt(s);
		if (!(at && at.kind === 'exit' && (to === null || at.to === to) && s.lock === 0)) return null;
		// through: Door, then nothing until the next level stands (or the run is won)
		const extra = [NONE, DOOR];
		E.step(s, NONE); E.step(s, DOOR);
		for (let n = 0; n < 4 * E.DOOR_TICKS && s.level === level && s.phase === 'play'; n++) { E.step(s, NONE); extra.push(NONE); }
		return s.level !== level || s.phase === 'won' ? extra : null;
	} };
}
/** Through one of these doors, to the other layer. */
function doorLeg(s0, doors, name, carry) {
	const from = s0.layer;
	return { name, layer: from, goals: doors.map((d) => ({ x: d.x, y: d.y })), carry, reached(s) {
		const at = E.doorAt(s);
		if (!(at && at.kind === 'layer' && s.lock === 0 && s.layer === from && doors.some((d) => d.x === at.door.x && d.y === at.door.y))) return null;
		const extra = [NONE, DOOR];
		E.step(s, NONE); E.step(s, DOOR);
		while (s.lock > 0 && s.phase === 'play') { E.step(s, NONE); extra.push(NONE); }
		return s.phase === 'play' && s.layer !== from && (!carry || s.p.hold === carry) ? extra : null;
	} };
}
/** To the idol, and it is picked up (Down + Swing). */
function idolLeg(s0) {
	const th = idolOf(s0);
	return { name: 'the idol', layer: th.layer, goals: [tileOf(th)], carry: 0, reached(s) {
		const at = TH.thingToPick(s);
		if (!at || at.k !== 'idol' || s.p.mode === 'stun' || s.p.mode === 'mantle' || s.p.hold) return null;
		const extra = [k('down'), k('down swing')];
		for (const m of extra) E.step(s, m);
		return s.phase === 'play' && s.p.hold === at.id ? extra : null;
	} };
}
/** Into water with the idol, and there until it is washed. -> null where the level has no water (yet) */
function washLeg(s0) {
	const wet = [];
	for (let y = 0; y < s0.lvl.h; y++) for (let x = 0; x < s0.lvl.w; x++) if (LQ.waterAt(s0, 0, x, y)) wet.push({ x, y });
	if (!wet.length) return null;
	const done = (s) => { const th = idolOf(s); return !th ? 0 : th.var ? SE.WASH : th.val; };
	return { name: 'the wash', layer: 0, goals: wet, carry: carried(s0), key: (s) => ':' + Math.floor(done(s) / 15), more: (s) => Math.ceil((SE.WASH - done(s)) / 10), reached: (s) => (done(s) >= SE.WASH ? [] : null) };
}
/** The Seal of the Archive: walked into. */
function relicLeg(s0, th) {
	return { name: 'the Seal', layer: th.layer, goals: [tileOf(th)], carry: 0, reached: (s) => (s.secret >= 4 ? [] : null) };
}
/** What the secret route asks here before the way down: a leg (must: 0 when the run may go on without it), { lost } or null. */
function errand(s, skipped) {
	const idol = idolOf(s), w = E.whereIs(s), has = !!idol && s.p.hold === idol.id;
	const doorsFrom = (c, layer) => { const d = distances(s, [c], layer); return s.lvl.doors.filter((x) => d(x.x, x.y) < 9999); };
	if (!idol) {
		if (s.level > SE.IDOL_LEVEL && !s.archive) return { lost: 'the idol is gone' };
		const relic = w.area === 'archive' && s.secret < 4 && !skipped.has('seal') ? s.things.find((t) => t.k === 'relic' && !t.gone) : null;
		return relic ? { ...relicLeg(s, relic), id: 'seal', must: 0 } : null;
	}
	if (!has) {
		if (s.layer === idol.layer) return { ...idolLeg(s), must: 1 };
		const doors = doorsFrom(tileOf(idol), idol.layer);
		return doors.length ? { ...doorLeg(s, doors, 'the door to the idol', 0), must: 1 } : { lost: 'no door leads to the idol' };
	}
	if (s.layer !== 0) { const doors = doorsFrom(feet(s), s.layer); return doors.length ? { ...doorLeg(s, doors, 'the door back', idol.id), must: 1 } : { lost: 'no door leads back' }; }
	if (idol.var === 0 && w.area === 'cisterns' && !skipped.has('wash' + s.level)) {
		const leg = washLeg(s), last = w.n === w.of;
		if (leg) return { ...leg, id: 'wash' + s.level, must: last ? 1 : 0 };
		if (last) return { wait: 120 };   // (a Cisterns level fills as it goes)
	}
	if (idol.var === 0 && s.lvl.seal) return { lost: 'the idol was never restored' };
	return null;
}

/** One leg of a level (by default all of it: from this moment to the next level). -> { masks } | null. `spare`: hearts it may cost. */
function solveLevel(s0, opts) {
	const level = s0.level, hp0 = s0.p.hp, rng = new Rng((s0.seed ^ (level * 2654435761) ^ (opts.salt * 40503)) >>> 0);
	const leg = opts.leg || exitLeg(s0, opts.branch), goal = leg.goals[0], dist = distances(s0, leg.goals, leg.layer);
	const holds = leg.carry ? HOLDS.map((_, i) => i).filter((i) => !HOLDS[i][0].includes('swing')) : null;   // (Swing would throw what is carried)
	const nodes = [], seen = new Map();
	const add = (s, parent, hold) => {
		// one moment is kept per place and way of moving. In the air the place is finer and the motion counts (which way,
		// rising or how fast falling): whether a vine can be caught across a shaft is decided by exactly that.
		const f = feet(s), p = s.p, w = way(p), air = w >= 4;
		const fine = air ? ':' + Math.floor((p.x + M.W / 2) / (TS / 2)) + ':' + Math.sign(p.vx) + ':' + Math.min(3, Math.floor(Math.abs(p.vy) / 350)) : '';
		const key = s.layer + ':' + f.x + ':' + f.y + ':' + w + ':' + p.hp + fine + (leg.key ? leg.key(s) : '');
		if (seen.has(key)) return null;
		// (a fall of 8 tiles costs a heart: a moment already 6 tiles into one is nearly lost, and is looked at last)
		const doomed = air && p.vy > 0 && !p.swim && (p.y + MV.height(p)) - p.fy >= 6 * TS;
		const node = { snap: E.snapshot(s), parent, hold, h: dist(f.x, f.y) + (s.layer !== leg.layer ? 6 : 0) + (doomed ? 200 : 0) + (leg.more ? leg.more(s) : 0), picks: 0 };
		seen.set(key, node); nodes.push(node);
		return node;
	};
	const tapeOf = (node, extra) => { const parts = []; for (let n = node; n && n.parent; n = n.parent) parts.push(HOLD_MASKS[n.hold]); return parts.reverse().flat().concat(extra); };
	add(s0, null, -1);
	for (let n = 0; n < opts.budget; n++) {
		// the most promising moment (near the way down, not yet worn out), or now and then any moment at all
		let pick = null;
		if (rng.chance(1, 6)) pick = nodes[rng.int(nodes.length)];
		else { let best = Infinity; const from = Math.max(0, nodes.length - 4000); for (let i = from; i < nodes.length; i++) { const c = nodes[i], v = c.h + c.picks * 3; if (v < best) { best = v; pick = c; } } }
		pick.picks++;
		const order = rng.shuffle(holds ? holds.slice() : HOLDS.map((_, i) => i));
		for (const hi of order.slice(0, 7)) {
			const s = E.restore(pick.snap);
			let ok = true;
			for (const m of HOLD_MASKS[hi]) { E.step(s, m); if (s.phase !== 'play' || s.level !== level || s.p.hp < hp0 - opts.spare || s.p.poison || (leg.carry && s.p.hold !== leg.carry)) { ok = false; break; } }   // (poison is never worth it: it takes a heart every 12 s, to the end)
			if (!ok) continue;
			const node = add(s, pick, hi);
			if (!node) continue;
			const extra = leg.reached(s);   // (it may play s on: s is thrown away)
			if (extra) return { masks: tapeOf(node, extra), tried: n, moments: nodes.length };
		}
	}
	if (opts.map) {   // the moment nearest the way down, and what is around it
		let best = nodes[0]; for (const c of nodes) if (c.h < best.h) best = c;
		const b = E.restore(best.snap), f = feet(b);
		for (let hi = 0; hi < HOLDS.length; hi++) {   // what each hold does from there
			const t = E.restore(best.snap); let why = '';
			for (const m of HOLD_MASKS[hi]) { E.step(t, m); if (t.phase !== 'play') { why = 'dead: ' + (t.death && t.death.text); break; } if (t.p.hp < b.p.hp) { why = 'costs a heart'; break; } if (t.p.poison && !b.p.poison) { why = 'poisoned'; break; } }
			const g = feet(t); console.error('  ' + (HOLDS[hi][0] || 'nothing') + ' x' + HOLDS[hi][1] + ' -> ' + g.x + ',' + g.y + ' ' + t.p.mode + ' ' + why);
		}
		console.error('nearest: ' + JSON.stringify({ place: E.place(b), feet: f, goal, h: best.h, mode: b.p.mode, hp: b.p.hp, poison: b.p.poison, confirm: b.confirm, lock: b.lock, layer: b.layer, picks: best.picks, moments: nodes.length,
			leg: leg.name, near: b.things.filter((t) => !t.gone && t.layer === b.layer && Math.abs(t.x / TS - f.x) < 8 && Math.abs(t.y / TS - f.y) < 5).map((t) => [t.k, Math.floor(t.x / TS), Math.floor(t.y / TS), t.st]), traps: b.traps.filter((t) => Math.abs(t.x - f.x) < 12 && Math.abs(t.y - f.y) < 4) }));
	}
	if (opts.map) {   // what was reached: # rock, = boards, H ladder, v vine, . open, o reached, E the way in, X the way down
		const g = s0.grids[leg.layer], got = new Set([...seen.keys()].filter((key) => key.startsWith(leg.layer + ':')).map((key) => key.split(':').slice(1, 3).join(',')));
		for (let y = 0; y < s0.lvl.h; y++) { let row = ''; for (let x = 0; x < s0.lvl.w; x++) { const v = g.get(x, y); row += x === goal.x && y === goal.y ? 'X' : x === s0.lvl.entrance.x && y === s0.lvl.entrance.y ? 'E' : got.has(x + ',' + y) ? 'o' : TL.isSolid(v) ? '#' : v === TL.PLATFORM ? '=' : v === TL.LADDER ? 'H' : v === TL.VINE ? 'v' : v === TL.SPIKES ? '^' : v === TL.EMPTY ? '.' : '?'; } console.error(row); }
	}
	return null;
}

/** The Gearmaw's hall, by a plan: wait on the ledge by the way in; when it crashes into the wall below, drop, cut it, and be back up. */
function bossMasks(s, wait = 0) {
	const maw = () => s.things.find((t) => t.k === 'gearmaw' && !t.gone), centre = () => (s.p.x + M.W / 2) / SUB, prow = () => feet(s).y;
	const bot = () => {
		const b = maw(), p = s.p, onLedge = prow() === 5 && p.mode === 'ground', px = centre();
		if (!b) return px < s.boss.way.x * 16 + 7 ? 'right' : px > s.boss.way.x * 16 + 9 ? 'left' : E.doorAt(s) ? 'door' : '';
		const openHere = b.st === 3 && b.x < 3 * TS;
		if (p.mode === 'stun') return '';
		if (openHere && b.cool > 78) {
			if (prow() < 10) return p.mode === 'climb' ? 'down' : p.mode === 'air' ? 'left' : (px < 5 * 16 ? 'right' : 'down jump');
			const reach = b.x + 30 * SUB + (M.W >> 1) + 9 * SUB;
			if (p.x + (M.W >> 1) > reach + 2 * SUB) return 'left';
			return s.total % 2 ? 'swing' : '';
		}
		if (!onLedge) { const lx = 3 * 16 + 8; if (p.mode === 'climb') return 'up'; return px < lx - 1.5 ? 'right up' : px > lx + 1.5 ? 'left up' : 'up'; }
		const dust = s.quakes.find((q) => q.x >= 3 && q.x <= 6), spot = dust ? (dust.x >= 5 ? 3 * 16 + 10 : 6 * 16 + 6) : 5 * 16 + 8;
		return px < spot - 3 ? 'right' : px > spot + 3 ? 'left' : '';
	};
	const masks = []; let prev = '';
	for (let n = 0; n < wait && s.phase === 'play'; n++) { masks.push(NONE); E.step(s, NONE); }   // (standing at the way in a while first: the fight then falls out differently)
	for (let n = 0; s.phase === 'play' && n < 60 * 60 * 4; n++) { let keys = bot(); if (keys === prev && /swing|door|jump/.test(keys)) keys = keys.replace(/ ?(swing|door|jump)/g, ''); prev = keys; const m = k(keys); masks.push(m); E.step(s, m); }
	return s.phase === 'won' ? masks : null;
}

/** A whole run. -> { replay, ticks, levels: [...] } | { failed } */
export function solve(seed, opts = {}) {
	const rev = opts.rev || E.RULES_REV, branch = opts.branch || 'cisterns', budget = opts.budget || 60000, say = opts.quiet ? () => {} : (m) => console.error(m);
	const s = opts.into || E.newRun(seed, rev), tape = new Tape(), levels = [], skipped = new Set();   // (opts.into / opts.stopAt: a caller that wants to stand at the start of a level)
	// (kept presses from an earlier sitting: played again, exactly)
	if (opts.keep && fs.existsSync(opts.keep)) {
		const j = JSON.parse(fs.readFileSync(opts.keep, 'utf8'));
		if (j.seed === seed && j.rev === rev && j.branch === branch && !!j.secret === !!opts.secret) { for (let i = 0; i < j.runs.length; i += 2) for (let n = 0; n < j.runs[i + 1]; n++) { tape.push(j.runs[i]); E.step(s, j.runs[i]); } say('kept: ' + tape.length + ' ticks, at ' + E.place(s) + ', hp ' + s.p.hp); }
	}
	const keep = () => { if (opts.keep) fs.writeFileSync(opts.keep, JSON.stringify({ seed, rev, branch, secret: opts.secret ? 1 : 0, at: E.place(s), runs: tape.runs })); };
	while (s.phase === 'play') {
		if (opts.stopAt && s.level >= opts.stopAt) return { stopped: E.place(s), levels };
		const place = E.place(s);
		if (s.boss) {
			// (the plan does not win every fight: it is tried after waits of 0, 0.25 s, 0.5 s ... and the first win is kept)
			let masks = null, wait = 0;
			for (; wait <= 15 * 80 && !masks; wait += 15) masks = bossMasks(E.restore(E.snapshot(s)), wait);
			if (!masks) return { failed: place };
			say(place + ': ' + masks.length + ' ticks, after a wait of ' + (wait - 15) + ' ticks');
			for (const m of masks) { tape.push(m); E.step(s, m); }
			levels.push({ place, ticks: masks.length });
			break;
		}
		// (two quick tries that keep every heart, each a different shuffle; then longer ones that may spend one, then two)
		const TRIES = [[0.25, 0], [0.25, 0], [0.6, 1], [0.6, 1], [1, 2]];
		const walk = (leg, tries) => {
			let got = null;
			for (let attempt = 0; attempt < tries && !got; attempt++) { if (s.p.hp - TRIES[attempt][1] < 1) break; got = solveLevel(E.restore(E.snapshot(s)), { branch, leg, budget: Math.round(budget * TRIES[attempt][0]), salt: attempt, spare: TRIES[attempt][1], map: opts.map && attempt === 0 }); }
			if (!got) return null;
			for (const m of got.masks) { tape.push(m); E.step(s, m); }
			return got;
		};
		// (the secret route's errands on this level, one at a time, each from where the last one left the run)
		let lost = '', waited = 0;
		for (let leg; opts.secret && !lost && (leg = errand(s, skipped));) {
			if (leg.lost) { lost = leg.lost; break; }
			if (leg.wait) { if (++waited > 40) { lost = 'no water came'; break; } const hp = s.p.hp; for (let n = 0; n < leg.wait; n++) { tape.push(NONE); E.step(s, NONE); } if (s.phase !== 'play' || s.p.hp < hp) lost = 'hurt while waiting for water'; continue; }
			const got = walk(leg, leg.must ? TRIES.length : 3);
			if (got) { say(place + ', ' + leg.name + ': ' + got.masks.length + ' ticks (' + got.tried + ' picks), hp ' + s.p.hp); keep(); }
			else if (leg.must) lost = leg.name;
			else { skipped.add(leg.id); say(place + ', ' + leg.name + ': not this time'); }
		}
		if (lost) return { failed: place + ' (' + lost + ')' };
		const got = walk(opts.secret ? exitLeg(s, branch, true) : undefined, TRIES.length);
		if (!got) return { failed: place };
		levels.push({ place, ticks: got.masks.length, tried: got.tried, moments: got.moments });
		say(place + ': ' + got.masks.length + ' ticks (' + got.tried + ' picks, ' + got.moments + ' moments), hp ' + s.p.hp);
		keep();
	}
	if (s.phase !== 'won') return { failed: 'the end: ' + s.phase };
	return { replay: RP.pack(seed, tape, rev, { char: 0, crypt: 0 }), ticks: tape.length, hp: s.p.hp, gold: s.p.gold, levels, rev, seed, branch, secret: s.secret };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
	const t0 = Date.now(), out = solve(Number(arg('seed', 21)) >>> 0, { branch: arg('branch', 'cisterns'), rev: Number(arg('rev', 0)) || undefined, budget: Number(arg('budget', 0)) || undefined, quiet: process.argv.includes('--quiet'), keep: arg('keep', ''), map: process.argv.includes('--map'), secret: process.argv.includes('--secret') });
	if (out.failed) { console.error('no way found: ' + out.failed + ' (' + Math.round((Date.now() - t0) / 1000) + ' s)'); process.exit(1); }
	console.error('won: ' + out.ticks + ' ticks, ' + out.hp + ' hearts, ' + out.gold + ' gold, ' + out.replay.length + ' characters, ' + Math.round((Date.now() - t0) / 1000) + ' s');
	console.log(JSON.stringify({ seed: out.seed, rev: out.rev, branch: out.branch, secret: out.secret, ticks: out.ticks, hp: out.hp, gold: out.gold, replay: out.replay }));
}
