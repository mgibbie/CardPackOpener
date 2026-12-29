// ways.mjs: how one map joins another, and the parts of the floor that open, shut and carry you.
import { Cursor, refuse } from './grammar.mjs';
import { BACK, STEP, isDoor, k } from './ground.mjs';
import { key, norm } from './names.mjs';
import { TRUE, flagIs, readCond } from './states.mjs';
import { memory } from './forms.mjs';
import { readTarget, unitNamed } from './units.mjs';

export const SIDES = { north: 'up', south: 'down', west: 'left', east: 'right' };
const OPPOSITE = { north: 'south', south: 'north', west: 'east', east: 'west' };
const MOVES = new Set(['CUT', 'ROCK SMASH', 'STRENGTH', 'SURF', 'WATERFALL', 'BIKE', 'ROCK CLIMB']);
const mapOf = t => (t ? `${t.unit.path}` : 'nowhere');

/** `closed until COND by NAME "line"` */
function closed(ctx, u, c, way) {
	let at = null;
	if (c.eat('closed at')) { at = u.tiles(c.node, c.spot()); if (!c.eat('until')) c.unknown(); } else if (!c.eat('closed until')) return;
	const bad = at?.find(([x, y]) => !u.ground.open(x, y)); if (bad) c.fail('D8', `nobody can be stopped on the closed tile (${bad})`);
	const g = { node: c.node, way, at, cond: readCondUpTo(ctx, u, c), by: null, line: null };
	if (!c.eat('by')) c.fail('T2', 'write: closed until X by NAME "what they say"');
	g.by = c.words(); g.line = c.strs();
	if (!g.by || !g.line.length) c.unknown();
	way.gate = g; u.gates.push(g);
}
// `by` ends the condition here, though no other word would
function readCondUpTo(ctx, u, c) {
	let n = c.i; while (n < c.toks.length && !(c.toks[n].t === 'w' && c.toks[n].v.toLowerCase() === 'by')) n++;
	const d = new Cursor(c.node, c.toks.slice(0, n), c.i), x = readCond(ctx, u, d); d.done(); c.i = n; return x;
}
function addDoor(ctx, u, node, spot, target, o = {}) {
	const tiles = u.tiles(node, spot), named = spot.name && u.ground.doors[spot.name];
	const [x, y] = tiles[0];
	if (!o.any && !tiles.every(([a, b]) => isDoor(u.ground.at(a, b)))) refuse(node, 'D5', `${spot.text} is not a door tile`);
	const d = { node, spot, tiles, from: named?.from || (u.ground.open(x, y + 1) || !u.ground.open(x, y - 1) ? 'up' : 'down'), target, ...o };
	const had = u.doors.find(e => e.tiles.some(([a, b]) => tiles.some(([p, q]) => p === a && q === b)));
	if (had) refuse(node, 'D2', `${spot.text} already leads to ${mapOf(had.target)}`);
	u.doors.push(d); return d;
}
/** `[1F]@up`: a spot, perhaps on another floor of this place. */
function floorSpot(ctx, u, c) {
	const w = c.words(), spot = c.spot(), t = unitNamed(ctx, u, w);
	if (!t) c.fail('W6', `no floor "${w}" in ${u.place}`);
	return { unit: t, spot };
}
function carry(ctx, u, c, node, kind) {
	const a = floorSpot(ctx, u, c), two = c.sym('<->'); if (!two) c.need('->');
	const b = floorSpot(ctx, u, c);
	if (two && kind) c.fail('T2', `a ${kind} goes one way; write ->`);
	const any = kind !== 'stairs' && !two ? true : !!(u.ground && kind !== 'stairs');
	const d = addDoor(ctx, a.unit, node, a.spot, b, { any, oneway: !two, kind: kind || 'warp' });
	if (two) { const e = addDoor(ctx, b.unit, node, b.spot, a, { any, kind: kind || 'warp' }); d.mate = e; e.mate = d; }
}

export const WAYS = {
	door(ctx, u, c, node) {
		const spot = c.spot(); c.need('->');
		const target = readTarget(ctx, u, c);
		if (target.todo) { (u.openEnds ||= []).push({ node, tiles: u.tiles(node, spot), door: true }); return; }
		closed(ctx, u, c, addDoor(ctx, u, node, spot, target)); c.done();
	},
	stairs(ctx, u, c, node) {
		const a = floorSpot(ctx, u, c); c.need('<->'); const b = floorSpot(ctx, u, c); c.done();
		const d = addDoor(ctx, a.unit, node, a.spot, b, { any: true, kind: 'stairs' }), e = addDoor(ctx, b.unit, node, b.spot, a, { any: true, kind: 'stairs' });
		d.mate = e; e.mate = d;
	},
	hole(ctx, u, c, node) { carry(ctx, u, c, node, 'hole'); c.done(); },
	drop(ctx, u, c, node) { carry(ctx, u, c, node, 'drop'); c.done(); },
	warps(ctx, u, c, node) { do carry(ctx, u, c, node, null); while (c.sym(',')); c.done(); },
	reach(ctx, u, c, node) {
		const r = { node, to: c.spot() }; if (!c.eat('from')) c.unknown(); r.from = c.spot();
		if (c.eat('needs')) {
			r.needs = [];
			do { const m = c.oneOf('cut', 'rock smash', 'strength', 'surf', 'waterfall', 'rock climb'); if (m) r.needs.push(m.toUpperCase()); else r.cond = readCond(ctx, u, c); } while (c.eat('and') || c.sym(','));
		}
		c.done(); u.reaches.push(r);
	},
	opens(ctx, u, c, node) {
		const spot = c.spot(), o = { node, tiles: u.tiles(node, spot), name: spot.text.slice(1) };
		if (!c.eat('when')) c.unknown();
		if (c.eat('all beaten')) o.all = true; else o.cond = readCond(ctx, u, c);
		if (c.sym(',')) { if (c.eat('shut like')) { const [x, y] = u.at(node, c.spot()); o.tile = u.ground.tile(x, y); } else if (c.eat('shut tile')) o.tile = c.num() ?? c.unknown(); else c.unknown(); }
		c.done();
		if (o.tile === undefined) {
			const near = o.tiles.flatMap(([x, y]) => Object.values(STEP).map(([a, b]) => [x + a, y + b])).find(([x, y]) => u.ground.in(x, y) && u.ground.closed(x, y));
			if (!near) refuse(node, 'T2', 'what does it look like when it is shut? add: , shut like @spot');
			o.tile = u.ground.tile(...near);
		}
		(u.opens ||= []).push(o);
	},
	switch(ctx, u, c, node) {
		const spot = c.spot(), [x, y] = u.at(node, spot), ask = c.strs(), s = { node, x, y, ask, spot, looks: [] };
		if (!ask.length) c.unknown();
		while (!c.end) {
			if (c.sym(',')) continue;
			if (c.eat('changes')) { const a = u.tiles(node, c.spot()); if (!c.eat('to')) c.unknown(); const b = u.tiles(node, c.spot()); if (a.length !== b.length) refuse(node, 'T2', 'both pieces of ground must have the same size'); s.looks.push([a, b]); }
			else if (c.eat('sets')) { const w = c.words('changes'); s.flag = ctx.events.get(norm(w)).flag; }
			else c.unknown();
		}
		if (node.kids.some(n => /^reset$/i.test(n.toks[0]?.v))) s.flag = ctx.N.temp(u.path, 'switch', spot.text);
		s.flag ||= memory(ctx, node, ctx.N.flag('SWITCH', u.path, spot.text));
		(u.switches ||= []).push(s);
	},
	quiz(ctx, u, c, node) {
		const spot = c.spot(), [x, y] = u.at(node, spot), q = { node, x, y, spot, ask: c.strs(), options: [], right: -1, kids: node.kids };
		if (!q.ask.length) c.unknown();
		do { if (c.sym('*')) q.right = q.options.length; q.options.push(c.words()); } while (c.sym(','));
		c.done(); if (q.right < 0) refuse(node, 'T2', 'put a * before the right answer');
		(u.quizzes ||= []).push(q);
	},
	order(ctx, u, c, node) {
		const at = []; do { const s = c.spot(); at.push([s, u.at(node, s)]); } while (c.sym(',')); c.done();
		(u.orders ||= []).push({ node, at, kids: node.kids });
	},
	lift(ctx, u, c, node) {
		const spot = c.spot(), [x, y] = u.at(node, spot), stops = [], more = node.kids.length ? node.kids.map(n => new Cursor(n)) : [c];
		if (more[0] !== c) c.done();
		for (const d of more) do { const w = d.words(), s = d.spot(), t = unitNamed(ctx, u, w); if (!t) d.fail('W6', `no floor "${w}" in ${u.place}`); stops.push({ name: w, unit: t, spot: s }); } while (d.sym(','));
		more.forEach(d => d.done()); (u.lifts ||= []).push({ node, x, y, spot, stops });
	},
};
for (const side in SIDES) WAYS[side] = (ctx, u, c, node) => {
	if (u.room) refuse(node, 'T2', 'a room has doors, not edges');
	c.need('->'); const t = readTarget(ctx, u, c);
	if (t.todo) { (u.openEnds ||= []).push({ node, tiles: u.ground.edgeTiles(side).filter(([x, y]) => u.ground.open(x, y)) }); return; }
	if (u.edges.some(x => x.side === side && x.target === t.unit)) refuse(node, 'D2', `the ${side} edge already leads to ${t.unit.path}`);
	const e = { node, side, target: t.unit, offset: null };
	if (c.sym(',')) { if (!c.eat('offset')) c.unknown(); const m = c.words(); if (!/^-?\d+$/.test(m)) c.unknown(); e.offset = +m; }
	closed(ctx, u, c, e); c.done();
	if (!u.ground.edges[side]) refuse(node, 'D4', `the ${side} edge of ${u.ground.id} has no opening`);
	u.edges.push(e);
};

/** Ties both sides of every way together. After all places are read. */
export function link(ctx) {
	for (const u of ctx.units) for (const d of u.doors.slice()) ctx.rep.guard(d.node, () => {
		if (d.oneway) { land(d.node, d.target.unit, d.target.unit.at(d.node, d.target.spot)); return; }
		if (d.mate) return;
		const t = d.target.unit, s = d.target.spot, want = s && t.at(d.node, s);
		const on = e => !want || e.tiles.some(([x, y]) => x === want[0] && y === want[1]);
		const back = t.doors.filter(e => !e.oneway && e.target.unit === u && !e.mate && e !== d && on(e) && (!e.target.spot || d.tiles.some(([x, y]) => k(...u.at(e.node, e.target.spot)) === k(x, y))));
		if (back.length > 1) refuse(d.node, 'D2', `several doors of ${t.path} lead here; write ${t.path}@the-door`);
		if (back.length) { d.mate = back[0]; back[0].mate = d; return; }
		const there = want ? t.doors.find(on) : t.ground.doors.mat && t.doors.find(e => e.tiles.some(([x, y]) => k(x, y) === k(...t.ground.doors.mat.at[0])));
		if (there) refuse(d.node, 'D2', `the other side of ${d.spot.text} leads to ${mapOf(there.target)}, not here`);
		const spot = s || (t.ground.doors.mat ? { name: 'mat', dx: 0, dy: 0, text: '@mat' } : null);
		if (t.place !== u.place || !t.room || !spot) refuse(d.node, 'D1', `the door at ${d.spot.text} leads to ${t.path}, but nothing there leads back`);
		const e = addDoor(ctx, t, d.node, spot, { unit: u, spot: null }, { made: true }); d.mate = e; e.mate = d;
	});
	for (const u of ctx.units) for (const d of u.doors) if (d.mate && !d.checked) { d.checked = true; ctx.rep.guard(d.node, () => land(d.node, d.mate.owner || d.target.unit, d.mate.tiles[0])); }
	for (const u of ctx.units) for (const e of u.edges) ctx.rep.guard(e.node, () => {
		const t = e.target, side = OPPOSITE[e.side], m = t.edges.find(x => x.side === side && x.target === u);
		if (!t.ground) return; // refused already
		if (!m) refuse(e.node, 'D3', `${e.side} joins ${t.path}, but ${t.path} does not say ${side} -> ${u.path}`);
		const a = u.ground.edges[e.side], b = t.ground.edges[side];
		e.offset ??= m.offset == null ? a.from - b.from : -m.offset; e.mate = m;
		if (m.offset != null && m.offset !== -e.offset) refuse(e.node, 'D4', `the two offsets do not fit (${e.offset} and ${m.offset})`);
		if (a.from > b.to + e.offset || b.from + e.offset > a.to) refuse(e.node, 'D4', 'the open stretches of the two edges do not meet');
	});
}
export function land(node, u, [x, y]) {
	const g = u.ground, h = g.height(x, y);
	if (!isDoor(g.at(x, y)) && !g.open(x, y)) refuse(node, 'D9', `you would come out on a closed tile of ${u.path} (${x},${y})`);
	if (!Object.keys(STEP).some(d => g.step(x, y, h, d, {}))) refuse(node, 'D9', `you would come out at (${x},${y}) of ${u.path} with no way on`);
}
/** Where you can come into a map: [{ x, y, how }]. */
export function entrances(ctx, u) {
	const out = [];
	for (const o of ctx.units) for (const d of o.doors) if (d.target.unit === u) {
		const at = d.oneway ? u.at(d.node, d.target.spot) : d.mate?.tiles[0];
		if (at) out.push({ x: at[0], y: at[1], door: d.mate || null, from: o });
	}
	for (const e of u.edges) if (e.mate) for (const [x, y] of u.ground.edgeTiles(e.side)) if (u.ground.open(x, y)) out.push({ x, y, side: e.side, from: e.target });
	if (u.fly) { const [x, y] = u.at(u.fly.node, u.fly.spot); out.push({ x, y, fly: true }); }
	const a = ctx.region.arrive; if (a && u === ctx.arriveUnit) { const [x, y] = u.at(a.node, a.spot); out.push({ x, y, arrive: true }); }
	return out;
}
/** The tiles on which somebody stops you. */
export function gateTiles(u, g) {
	const w = g.way, back = BACK[w.side ? SIDES[w.side] : w.from];
	if (g.at) return { tiles: g.at, back };
	if (!w.side) { const [dx, dy] = STEP[back]; return { tiles: w.tiles.map(([x, y]) => [x + dx, y + dy]).filter(([x, y]) => u.ground.open(x, y)), back }; }
	if (!g.found) {
		const all = u.ground.edgeTiles(w.side, 1).filter(([x, y]) => u.ground.open(x, y));
		// the edge may be open where nobody from inside can stand; where the ground itself changes we do not guess
		const at = u.looks.length || u.switches?.length ? null : u.ground.flood([...entrances(u.ctx, u).filter(e => e.side !== w.side).map(e => [e.x, e.y]), ...(u.openEnds || []).flatMap(e => e.tiles)], { moves: MOVES, doors: new Set(u.doors.flatMap(d => d.tiles.map(t => k(...t)))) });
		const some = at ? all.filter(t => at.has(k(...t))) : all; g.found = some.length ? some : all;
	}
	return { tiles: g.found, back };
}
export { TRUE, flagIs, key };
