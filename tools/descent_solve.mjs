// tools/descent_solve.mjs — finds an input tape that WINS a Descent run (Plans/DESCENT_PLAN.md stage 6: "a scripted
// replay that wins ... becomes a test fixture").
//
//   node tools/descent_solve.mjs --seed 21 [--branch cisterns|forge] [--rev 9] [--budget 60000] [--quiet]
//                                [--keep file]   the presses found so far are kept there after each level, and a later
//                                                call with the same file goes on from them (a long search, in sittings)
//                                [--map]         when a level is given up: what was reached, and the nearest moment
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
function distances(s, goal) {
	const g = s.grids[0], W = s.lvl.w, H = s.lvl.h, d = new Int32Array(W * H).fill(-1), q = [goal.y * W + goal.x];
	d[q[0]] = 0;
	for (let i = 0; i < q.length; i++) {
		const c = q[i], x = c % W, y = (c - x) / W;
		for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H || d[ny * W + nx] >= 0 || TL.isSolid(g.get(nx, ny))) continue; d[ny * W + nx] = d[c] + 1; q.push(ny * W + nx); }
	}
	return (x, y) => { const v = x < 0 || y < 0 || x >= W || y >= H ? -1 : d[y * W + x]; return v < 0 ? 9999 : v; };
}

/** One level: from this moment to the next level. -> { masks } | null. `spare`: hearts the level may cost. */
function solveLevel(s0, opts) {
	const level = s0.level, hp0 = s0.p.hp, rng = new Rng((s0.seed ^ (level * 2654435761) ^ (opts.salt * 40503)) >>> 0);
	const goal = opts.branch === 'forge' && s0.lvl.exit2 ? s0.lvl.exit2 : s0.lvl.exit, dist = distances(s0, goal);
	const nodes = [], seen = new Map();
	const add = (s, parent, hold) => {
		// one moment is kept per place and way of moving. In the air the place is finer and the motion counts (which way,
		// rising or how fast falling): whether a vine can be caught across a shaft is decided by exactly that.
		const f = feet(s), p = s.p, w = way(p), air = w >= 4;
		const fine = air ? ':' + Math.floor((p.x + M.W / 2) / (TS / 2)) + ':' + Math.sign(p.vx) + ':' + Math.min(3, Math.floor(Math.abs(p.vy) / 350)) : '';
		const key = s.layer + ':' + f.x + ':' + f.y + ':' + w + ':' + p.hp + fine;
		if (seen.has(key)) return null;
		// (a fall of 8 tiles costs a heart: a moment already 6 tiles into one is nearly lost, and is looked at last)
		const doomed = air && p.vy > 0 && !p.swim && (p.y + MV.height(p)) - p.fy >= 6 * TS;
		const node = { snap: E.snapshot(s), parent, hold, h: dist(f.x, f.y) + (s.layer ? 6 : 0) + (doomed ? 200 : 0), picks: 0 };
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
		const order = rng.shuffle(HOLDS.map((_, i) => i));
		for (const hi of order.slice(0, 7)) {
			const s = E.restore(pick.snap);
			let ok = true;
			for (const m of HOLD_MASKS[hi]) { E.step(s, m); if (s.phase !== 'play' || s.level !== level || s.p.hp < hp0 - opts.spare || s.p.poison) { ok = false; break; } }   // (poison is never worth it: it takes a heart every 12 s, to the end)
			if (!ok) continue;
			const node = add(s, pick, hi);
			if (!node) continue;
			const at = E.doorAt(s);
			if (at && at.kind === 'exit' && (!s.lvl.exit2 || at.to === (opts.branch === 'forge' ? 'forge' : 'cisterns')) && s.lock === 0) {
				// through: Door, then nothing until the next level stands (or the run is won)
				const extra = [NONE, DOOR];
				E.step(s, NONE); E.step(s, DOOR);
				for (let t = 0; t < 4 * E.DOOR_TICKS && s.level === level && s.phase === 'play'; t++) { E.step(s, NONE); extra.push(NONE); }
				if (s.level !== level || s.phase === 'won') return { masks: tapeOf(node, extra), tried: n, moments: nodes.length };
			}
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
			near: b.things.filter((t) => !t.gone && t.layer === b.layer && Math.abs(t.x / TS - f.x) < 8 && Math.abs(t.y / TS - f.y) < 5).map((t) => [t.k, Math.floor(t.x / TS), Math.floor(t.y / TS), t.st]), traps: b.traps.filter((t) => Math.abs(t.x - f.x) < 12 && Math.abs(t.y - f.y) < 4) }));
	}
	if (opts.map) {   // what was reached: # rock, = boards, H ladder, v vine, . open, o reached, E the way in, X the way down
		const g = s0.grids[0], got = new Set([...seen.keys()].filter((key) => key.startsWith('0:')).map((key) => key.split(':').slice(1, 3).join(',')));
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
	const s = opts.into || E.newRun(seed, rev), tape = new Tape(), levels = [];   // (opts.into / opts.stopAt: a caller that wants to stand at the start of a level)
	// (kept presses from an earlier sitting: played again, exactly)
	if (opts.keep && fs.existsSync(opts.keep)) {
		const j = JSON.parse(fs.readFileSync(opts.keep, 'utf8'));
		if (j.seed === seed && j.rev === rev && j.branch === branch) { for (let i = 0; i < j.runs.length; i += 2) for (let n = 0; n < j.runs[i + 1]; n++) { tape.push(j.runs[i]); E.step(s, j.runs[i]); } say('kept: ' + tape.length + ' ticks, at ' + E.place(s) + ', hp ' + s.p.hp); }
	}
	const keep = () => { if (opts.keep) fs.writeFileSync(opts.keep, JSON.stringify({ seed, rev, branch, at: E.place(s), runs: tape.runs })); };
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
		let got = null;
		// (two quick tries that keep every heart, each a different shuffle; then longer ones that may spend one, then two)
		const TRIES = [[0.25, 0], [0.25, 0], [0.6, 1], [0.6, 1], [1, 2]];
		for (let attempt = 0; attempt < TRIES.length && !got; attempt++) { if (s.p.hp - TRIES[attempt][1] < 1) break; got = solveLevel(E.restore(E.snapshot(s)), { branch, budget: Math.round(budget * TRIES[attempt][0]), salt: attempt, spare: TRIES[attempt][1], map: opts.map && attempt === 0 }); }
		if (!got) return { failed: place };
		for (const m of got.masks) { tape.push(m); E.step(s, m); }
		levels.push({ place, ticks: got.masks.length, tried: got.tried, moments: got.moments });
		say(place + ': ' + got.masks.length + ' ticks (' + got.tried + ' picks, ' + got.moments + ' moments), hp ' + s.p.hp);
		keep();
	}
	if (s.phase !== 'won') return { failed: 'the end: ' + s.phase };
	return { replay: RP.pack(seed, tape, rev, { char: 0, crypt: 0 }), ticks: tape.length, hp: s.p.hp, gold: s.p.gold, levels, rev, seed, branch };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
	const t0 = Date.now(), out = solve(Number(arg('seed', 21)) >>> 0, { branch: arg('branch', 'cisterns'), rev: Number(arg('rev', 0)) || undefined, budget: Number(arg('budget', 0)) || undefined, quiet: process.argv.includes('--quiet'), keep: arg('keep', ''), map: process.argv.includes('--map') });
	if (out.failed) { console.error('no way found: ' + out.failed + ' (' + Math.round((Date.now() - t0) / 1000) + ' s)'); process.exit(1); }
	console.error('won: ' + out.ticks + ' ticks, ' + out.hp + ' hearts, ' + out.gold + ' gold, ' + out.replay.length + ' characters, ' + Math.round((Date.now() - t0) / 1000) + ' s');
	console.log(JSON.stringify({ seed: out.seed, rev: out.rev, branch: out.branch, ticks: out.ticks, replay: out.replay }));
}
