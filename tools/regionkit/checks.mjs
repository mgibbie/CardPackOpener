// checks.mjs: what only the whole region can tell: can you come there, and can it ever happen?
//
// The region is walked from `arrive` in rounds (walk.mjs): every script you can start may set events, and those open the
// next ways. What waits for something not set yet is not there yet; who stands there UNTIL something is still there.
import { back } from './back.mjs';
import { STEP, WILD_LAND, isDoor, k, unk } from './ground.mjs';
import { atomsOf, dnf, not, together } from './states.mjs';
import { World, near, solid } from './walk.mjs';
import { drawnShut, entrances, gateTiles, land, partsOf } from './ways.mjs';

const DIR = { UP: 'up', DOWN: 'down', LEFT: 'left', RIGHT: 'right' };

export function check(ctx) {
	const rep = ctx.rep, clean = !rep.errors.length, w = new World(ctx), open = !ctx.opts.release;
	for (const u of ctx.units) for (const v of w.grounds(u)) if (v.g) rep.guard(v.node, () => places(ctx, u, v, clean));
	if (rep.errors.length) return;
	landings(ctx);
	if (rep.errors.length) return;
	// a place not written yet: you may come from it, and what is given there may have been given
	if (ctx.arriveUnit) w.come(ctx.arriveUnit, ...ctx.region.arrive.at);
	if (open) for (const u of ctx.units) for (const e of u.openEnds || []) for (const t of e.tiles) w.come(u, ...t);
	const later = open && ctx.unwritten.size > 0;
	for (const b of ctx.region.badges) {
		if (!b.given && later) { w.can.add(b.flag); rep.warn(ctx.region.node, 'P7', `the ${b.name.toUpperCase()} is not given yet`); }
		else if (!b.given) rep.err(ctx.region.node, 'P7', `the ${b.name.toUpperCase()} is never given`);
		else if (b.given.size > 1) rep.err(b.at, 'P7', `the ${b.name.toUpperCase()} is given ${b.given.size} times`);
	}
	for (const e of ctx.noted || []) if (!e.sets.length) { w.can.add(e.flag); if (e.asked.length) rep.warn(e.noted, 'O3', `"${e.name}" is asked for and not set yet`); }
	for (const e of ctx.events.values()) if (!e.asked.length && !e.noted) rep.warn(e.sets[0], 'O4', `"${e.name}" is set, but nobody asks for it`);
	if (!ctx.units.some(u => w.from(u).length)) return;
	w.rounds();

	// who stands in the way says more than what lies behind him
	const why = new Map(), what = [], nowhere = [];
	for (const u of ctx.units) {
		const from = w.from(u), at = w.reached.get(u);
		if (!at) { nowhere.push([u.node, 'D6', `nobody can ever come to ${u.path}`]); continue; }
		const never = (node, name, met, code, msg) => {
			for (const b of w.blockers(u)) {
				if (!(b.row || b.scene) || w.possible(not(b.when)) || !met(w.walk(u, from, { but: b })).length) continue;
				why.set(b.node, b.row ? ['G5', `${b.name} stands in the only way to ${name}`] : ['S14', `${b.name} throws you back every time, and it is the only way to ${name}`]); return;
			}
			what.push([node, code, msg]);
		};
		for (const g of [...u.gates, ...(u.opens || [])]) if (!w.possible(g.cond)) what.push([g.node, 'O5', 'this can never happen: what it waits for never comes true']);
		for (const t of w.things(u)) {
			if (w.done.has(t.o)) continue;
			if (!w.possible(t.cond)) what.push([t.node, 'O5', `this can never happen: ${t.name} waits for something that never comes true`]);
			else never(t.node, t.name, a => t.on(a), 'G4', `nobody can come to ${t.name}`);
		}
		for (const e of w.exits(u)) if (!w.done.has(e.node)) never(e.node, e.name, a => e.on(a), 'D6', `the way out at ${e.name} is never reached`);
		if (u.fly) { const [x, y] = u.at(u.fly.node, u.fly.spot); if (!at.has(k(x, y))) what.push([u.fly.node, 'D6', `the fly spot (${x},${y}) is never reached`]); }
	}
	if (why.size) for (const [node, e] of why) rep.err(node, ...e);
	else for (const e of what.length ? what : nowhere) rep.err(...e);
	if (rep.errors.length) return;
	for (const u of ctx.units) {
		const from = w.from(u), at = w.reached.get(u);
		// whoever comes in by one way must be kept from something: behind a bar in a thoroughfare the far side has a way in of its own
		const bar = (node, tiles, o) => { const own = new Set(tiles); if (from.every(f => { const shut = w.walk(u, [f], o); return [...at].every(t => own.has(t) || shut.has(t)); })) rep.warn(node, 'D10', `shutting (${tiles[0]}) keeps nobody out: there is a way round`); };
		for (const o of u.opens || []) if (!o.solid) { const own = o.tiles.map(t => k(...t)); bar(o.node, own, { shut: own }); }
		for (const b of w.blockers(u)) if (b.gate?.back) bar(b.node, b.tiles, { force: new Set([b]) });
		shutIn(ctx, w, u, from, at); if (u === ctx.arriveUnit) captain(ctx, w, u, from); wanderers(ctx, w, u, from, at); wild(ctx, u, at); reaches(ctx, w, u); newGround(ctx, w, u, from);
		for (const s of u.scenes) if (s.step) round(ctx, w, u, s);
	}
	if (!rep.errors.length) back(ctx, w);
}

const lost = (w, u, at) => a => [...w.exits(u), ...w.things(u)].filter(t => t.on(at).length && !t.on(a).length);
/** Somebody who comes later and stays for good. */
function shutIn(ctx, w, u, from, at) {
	const late = w.blockers(u).filter(b => b.row && w.stays(b.when)); if (!late.length) return;
	const miss = lost(w, u, at), all = miss(w.walk(u, from, { late: true })); if (!all.length) return;
	for (const b of late) { const rest = miss(w.walk(u, from, { late: true, but: b })); if (rest.length < all.length) { const m = all.find(x => !rest.includes(x)); ctx.rep.err(b.node, 'G5', `${b.name} stands in the only way to ${m.name}`); return; } }
}
function wanderers(ctx, w, u, from, at) {
	const g = u.ground, miss = lost(w, u, at);
	for (const r of u.rows) {
		if (!r.wander) continue;
		const tiles = [];
		for (let y = r.y - (r.ry ? r.wander : 0); y <= r.y + (r.ry ? r.wander : 0); y++) for (let x = r.x - (r.rx ? r.wander : 0); x <= r.x + (r.rx ? r.wander : 0); x++) if (g.open(x, y)) tiles.push(k(x, y));
		for (const t of tiles) {
			const m = miss(w.walk(u, from.filter(p => k(...p) !== t), { shut: [t] })).find(x => x.o !== r && !(x.o && near(g, new Set([t]), x.o.x ?? -9, x.o.y ?? -9).length));
			if (m) { ctx.rep.err(r.node, 'G6', `${r.name} wanders in a passage one tile wide and can shut the way to ${m.name} (at ${t})`); break; }
		}
	}
}
function reaches(ctx, w, u) {
	const g = u.ground, rep = ctx.rep;
	for (const r of u.reaches) rep.guard(r.node, () => {
		const a = u.at(r.node, r.from), b = u.at(r.node, r.to), hit = s => s.has(k(...b)) || ((g.closed(...b) || u.rows.some(x => x.x === b[0] && x.y === b[1])) && near(g, s, ...b).length > 0);
		const needs = r.needs || [], keys = r.cond ? atomsOf(r.cond).filter(x => x.on).map(x => x.key) : [], less = new Set([...w.can].filter(x => !keys.includes(x)));
		const say = needs.concat(r.cond ? ['the condition'] : []).join(' and ');
		if (!hit(w.walk(u, [a], { moves: needs }))) rep.err(r.node, 'D7', `there is no way from (${a}) to (${b})${say ? ` with ${say}` : ''}`);
		else if (needs.length) { for (const n of needs) if (hit(w.walk(u, [a], { moves: needs.filter(x => x !== n) }))) rep.err(r.node, 'D7', `there is a way from (${a}) to (${b}) without ${n}`); }
		if (r.cond && hit(w.walk(u, [a], { can: less, moves: needs }))) rep.err(r.node, 'D7', `there is a way from (${a}) to (${b}) before that is true`);
	});
}
function round(ctx, w, u, s) {
	const ins = entrances(ctx, u).map(e => [e.x, e.y]); if (ins.length < 2) return;
	const mine = w.blockers(u).find(b => b.scene === s), cut = w.walk(u, [ins[0]], { shut: s.step.map(t => k(...t)) }), all = w.walk(u, [ins[0]], { but: mine });
	const other = p => all.has(k(...p)) && k(...ins[0]) !== k(...p);
	const far = s.step.flatMap(([x, y]) => Object.values(STEP).map(([a, b]) => k(x + a, y + b))).filter(t => all.has(t) && !s.step.some(q => k(...q) === t));
	if (ins.some(other) && far.every(t => cut.has(t))) ctx.rep.warn(s.node, 'S7', `you can walk round (${s.step[0]}), ${s.step.length} wide; name the whole width: @a..@b`);
}
/** Once a new ground is there for good, everything must still be within reach on it. */
function newGround(ctx, w, u, from) {
	for (const v of w.grounds(u)) {
		if (!v.cond || !w.stays(v.cond)) continue;
		const at = w.walk(u, from, { ground: v.g });
		const m = [...w.exits(u), ...w.things(u)].find(t => !(t.cond && !together(t.cond, v.cond)) && !t.on(at).length);
		if (m) ctx.rep.err(v.node, 'G4', `nobody can come to ${m.name} any more on ${v.id}`);
	}
}

/** Where something puts you down must be free. */
function landings(ctx) {
	const a = ctx.region.arrive, port = ctx.arriveUnit, his = (u, x, y) => u === port && a.captainAt[0] === x && a.captainAt[1] === y;
	const free = (node, u, [x, y], flags) => {
		land(node, u, [x, y]);
		if (his(u, x, y)) ctx.rep.err(node, 'D9', `you would come out on (${x},${y}) of ${u.path}, where the captain of the S.S. ANNE stands`);
		const r = u.rows.find(o => o.x === x && o.y === y && o.kind !== 'cast' && dnf(o.cond).some(l => l.every(a => !flags?.has(a.key) || flags.get(a.key) === a.on)));
		if (r) ctx.rep.err(node, 'D9', `you would come out on (${x},${y}) of ${u.path}, where ${r.name} may stand`);
	};
	for (const u of ctx.units) {
		for (const t of u.warpsTo || []) ctx.rep.guard(t.node, () => free(t.node, t.unit, [t.x, t.y], t.flags));
		for (const d of u.doors) if (d.oneway) ctx.rep.guard(d.node, () => free(d.node, d.target.unit, d.target.unit.at(d.node, d.target.spot)));
		if (u.fly) ctx.rep.guard(u.fly.node, () => free(u.fly.node, u, u.at(u.fly.node, u.fly.spot)));
	}
	if (!port) return;
	ctx.rep.guard(a.node, () => free(a.node, port, a.at));
	const [x, y] = a.captainAt, r = port.rows.find(o => o.x === x && o.y === y && o.kind !== 'cast'), n = port.ground.nearest(x, y);
	if (!port.ground.open(x, y)) ctx.rep.err(a.node, 'G1', `the captain of the S.S. ANNE stands on a closed tile (${x},${y})${n ? `; the nearest open tile is @${n[0]},${n[1]}` : ''}`);
	else if (r) ctx.rep.err(a.node, 'G3', `the captain of the S.S. ANNE and ${r.name} stand on one tile (${x},${y})`);
}
/** The captain of the S.S. ANNE never moves (services.js puts him there). */
/** He never moves, so he may cut nothing off, wherever you come in: a door you came out of is no way to that door. */
function captain(ctx, w, u, from) {
	const { node, captainAt } = ctx.region.arrive, t = k(...captainAt), m = from.filter(p => k(...p) !== t).flatMap(p => lost(w, u, w.walk(u, [p]))(w.walk(u, [p], { shut: [t] })))[0];
	if (m) ctx.rep.err(node, 'G5', `the captain of the S.S. ANNE stands in the only way to ${m.name}`);
}

/** Each thing for itself: does it stand where it can stand? `v`: which look of the ground. */
function places(ctx, u, v, clean) {
	const g = v.g, rep = ctx.rep, on = v.cond ? ` on ${v.id}` : '', where = n => (v.cond ? v.node : n), now = r => !v.cond || together(r.cond, v.cond);
	if (g.w !== u.ground.w || g.h !== u.ground.h) { rep.err(v.node, 'G11', `${v.id} is ${g.w}x${g.h}, but this map is ${u.ground.w}x${u.ground.h}`); return; }
	const rows = u.rows.filter(r => r.kind !== 'cast' && r.x != null && now(r)), signs = u.signs.filter(s => now(s));
	const free = (x, y) => { const n = g.nearest(x, y); return n ? `; the nearest open tile is @${n[0]},${n[1]}` : ''; };
	for (const r of rows) rep.guard(where(r.node), () => {
		const { x, y } = r, err = (code, msg) => rep.err(where(r.node), code, msg + on);
		if (isDoor(g.at(x, y)) || u.doors.some(d => d.tiles.some(t => t[0] === x && t[1] === y))) return err('G7', `${r.name} stands on a door`);
		const swims = g.wet(x, y) && !g.closed(x, y) && /_WATER$/.test(r.gfx);   // a SWIMMER drawn in the water
		if (r.kind !== 'berry' && !swims && !g.open(x, y)) return err('G1', `${r.name} stands on a closed tile (${x},${y})${free(x, y)}`);
		if ((r.kind === 'trainer' || r.second) && r.sight && !r.allRound) for (const w of r.move.replace('FACE_', '').split('_AND_')) if (DIR[w]) {
			const s = g.sight(x, y, DIR[w]);
			if (s.n < r.sight) err(s.edge ? 'G9' : 'G8', s.edge ? `${r.name} sees ${r.sight} ${DIR[w]}, past the edge of the map (${s.n})` : `${r.name} sees ${r.sight} ${DIR[w]}, but the way is shut after ${s.n}${s.n ? `; write: sees ${s.n}` : free(x, y)}`);
		}
	});
	if (v.cond) {
		for (const d of u.doors) if (d.tiles.some(([x, y]) => (isDoor(u.ground.at(x, y)) ? !isDoor(g.at(x, y)) : !g.open(x, y)) && !drawnShut(u, x, y))) rep.err(v.node, 'D5', `${d.spot.text} is not a door tile${on}`);
		for (const e of u.edges) if (!u.ground.edgeTiles(partsOf(u, e)).some(([x, y]) => u.ground.open(x, y) && g.open(x, y))) rep.err(v.node, 'D4', `the ${e.side} edge has no opening${on}`);
		return;
	}
	rows.forEach((a, i) => { for (const b of rows.slice(i + 1)) if (a.x === b.x && a.y === b.y && together(a.cond, b.cond)) rep.err(b.node, 'G3', `${a.name} and ${b.name} stand on one tile (${a.x},${a.y})`); });
	for (const s of signs) { const o = rows.find(r => r.x === s.x && r.y === s.y && r.kind !== 'item' && together(r.cond, s.cond)); if (o) rep.err(s.node, 'G3', `${o.name} and ${s.name} stand on one tile (${s.x},${s.y})`); }
	signs.forEach((a, i) => { for (const b of signs.slice(i + 1)) if (a.x === b.x && a.y === b.y && together(a.cond, b.cond)) rep.err(b.node, 'G3', `two things to read on one tile (${a.x},${a.y})`); });
	for (const w of u.gates) {
		if (!w.by) continue;
		const who = rows.find(r => r.name && r.name.toLowerCase() === w.by.toLowerCase() && dnf(r.cond).length);
		if (!who) { if (clean) rep.err(w.node, 'W10', `nobody called ${w.by} here; add a person line`); continue; }
		for (const [x, y] of gateTiles(u, w).tiles) if (Math.abs(who.x - x) > 9 || Math.abs(who.y - y) > 7) { rep.err(w.node, 'D8', `${who.name}, who shuts the way, is not in sight from (${x},${y})${w.at ? '' : '; or say which tiles: closed at @a..@b until ...'}`); break; }
	}
}
function wild(ctx, u, at) {
	const g = u.ground, tiles = [...at].map(unk);
	for (const w of u.wild) {
		const ok = w.word === 'floor' ? !u.outdoor && tiles.length > 0
			: w.group === 'land' ? tiles.some(([x, y]) => WILD_LAND.has(g.at(x, y)))
				: w.group === 'rock_smash' ? u.rows.some(r => r.needs === 'ROCK SMASH')
					: w.group === 'water' ? tiles.some(([x, y]) => g.in(x, y) && g.wet(x, y)) : tiles.some(([x, y]) => Object.values(STEP).some(([a, b]) => g.in(x + a, y + b) && g.wet(x + a, y + b)));
		if (!ok) ctx.rep.err(w.node, 'G10', `a list for ${w.word}, but ${w.word === 'floor' ? 'this map is no cave' : `no ${w.word} can be reached here`}`);
	}
}
