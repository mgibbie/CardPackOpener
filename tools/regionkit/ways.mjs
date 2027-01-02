// ways.mjs: how one map joins another, and the parts of the floor that open, shut and carry you.
import { Cursor, refuse } from './grammar.mjs';
import { BACK, STEP, isDoor, k } from './ground.mjs';
import { key, norm } from './names.mjs';
import { TRUE, flagIs, plainFlag, readCond } from './states.mjs';
import { memory } from './forms.mjs';
import { readTarget, unitNamed } from './units.mjs';

export const SIDES = { north: 'up', south: 'down', west: 'left', east: 'right' };
const OPPOSITE = { north: 'south', south: 'north', west: 'east', east: 'west' };
const MOVES = new Set(['CUT', 'ROCK SMASH', 'STRENGTH', 'SURF', 'WATERFALL', 'BIKE', 'ROCK CLIMB']);
const mapOf = t => (t ? `${t.unit.path}` : 'nowhere');

/** `closed until COND by NAME "line"`; a door may be locked with nobody at it: `closed until COND "line"` */
function closed(ctx, u, c, way) {
	let at = null;
	if (c.eat('closed at')) { at = u.tiles(c.node, c.spot()); if (!c.eat('until')) c.unknown(); } else if (!c.eat('closed until')) return;
	const bad = at?.find(([x, y]) => !u.ground.open(x, y)); if (bad) c.fail('D8', `nobody can be stopped on the closed tile (${bad})`);
	const g = { node: c.node, way, at, cond: readCondUpTo(ctx, u, c), by: null, line: null };
	says(c, g, !way.side && 'closed'); way.gate = g; u.gates.push(g);
}
/** `by NAME "line"`; without a name where the ground itself shows that it is shut */
function says(c, g, alone) {
	if (c.eat('by')) { g.by = c.words(); if (!g.by) c.unknown(); } else if (!alone) c.fail('T2', 'write: closed until X by NAME "what they say"');
	g.line = c.strs(); if (!g.line.length) c.unknown();
}
// `by` or a speech ends the condition here
function readCondUpTo(ctx, u, c) {
	let n = c.i; while (n < c.toks.length && c.toks[n].t !== 'str' && !(c.toks[n].t === 'w' && c.toks[n].v.toLowerCase() === 'by')) n++;
	const d = new Cursor(c.node, c.toks.slice(0, n), c.i), x = readCond(ctx, u, d); d.done(); c.i = n; return x;
}
/** Does a line `opens @x when ..., open like @y` make a way of this tile, which is drawn solid? */
export const drawnShut = (u, x, y) => u.lines.some(n => {
	if (norm(n.toks[0]?.v) !== 'opens' || !n.toks.some((t, i) => t.v === 'open' && ['like', 'tile'].includes(n.toks[i + 1]?.v))) return false;
	const c = new Cursor(n); c.i = 1; return u.tiles(n, c.spot()).some(([a, b]) => a === x && b === y);
});
function addDoor(ctx, u, node, spot, target, o = {}) {
	const tiles = u.tiles(node, spot), named = spot.name && u.ground.doors[spot.name];
	const [x, y] = tiles[0];
	if (!o.any && !tiles.every(([a, b]) => isDoor(u.ground.at(a, b)) || drawnShut(u, a, b))) refuse(node, 'D5', `${spot.text} is not a door tile`);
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
		if (target.todo) {
			const tiles = u.tiles(node, spot), [x, y] = tiles[0]; (u.openEnds ||= []).push({ node, tiles, door: true });
			closed(ctx, u, c, { node, spot, tiles, from: u.ground.doors[spot.name]?.from || (u.ground.open(x, y + 1) || !u.ground.open(x, y - 1) ? 'up' : 'down') }); c.done(); return;
		}
		// a gate, a log bridge, the open mouth of a gorge: plain floor that leads on
		const any = c.sym(','); if (any && !c.eat('open ground')) c.unknown();
		closed(ctx, u, c, addDoor(ctx, u, node, spot, target, any ? { any } : {})); c.done();
	},
	stairs(ctx, u, c, node) {
		const a = floorSpot(ctx, u, c); c.need('<->'); const b = floorSpot(ctx, u, c); c.done();
		const d = addDoor(ctx, a.unit, node, a.spot, b, { any: true, kind: 'stairs' }), e = addDoor(ctx, b.unit, node, b.spot, a, { any: true, kind: 'stairs' });
		d.mate = e; e.mate = d;
	},
	hole(ctx, u, c, node) { carry(ctx, u, c, node, 'hole'); c.done(); },
	drop(ctx, u, c, node) { carry(ctx, u, c, node, 'drop'); c.done(); },
	warps(ctx, u, c, node) { do carry(ctx, u, c, node, null); while (c.sym(',')); c.done(); },
	/** A row of tiles inside a map on which somebody sends you back. */
	shut(ctx, u, c, node) {
		const at = u.tiles(node, c.spot()), g = { node, way: {}, at, by: null, line: null }, ground = u.ground;
		if (!c.sym(',') || !c.eat('back')) c.unknown(); g.back = c.oneOf(...Object.keys(STEP)); if (!g.back) c.unknown();
		if (!c.sym(',') || !c.eat('until')) c.unknown(); g.cond = readCondUpTo(ctx, u, c); says(c, g, true); c.done();
		for (const [x, y] of at) {
			if (!ground.open(x, y) && !ground.wet(x, y)) refuse(node, 'D8', `nobody can be stopped on the closed tile (${x},${y})`);
			if (!ground.step(x, y, ground.height(x, y), g.back, ground.wet(x, y) ? { moves: new Set(['SURF']) } : { plain: true })) refuse(node, 'D8', `nobody can be sent back ${g.back} from (${x},${y})`);
		}
		u.gates.push(g);
	},
	/** Snow too deep to walk into from outside it, until something has trodden a way. */
	deep(ctx, u, c, node) {
		if (!c.eat('snow')) c.unknown();
		const s = { node, areas: [], tiles: [] };
		do { const at = u.tiles(node, c.spot()), xs = at.map(t => t[0]), ys = at.map(t => t[1]); s.areas.push([Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]); s.tiles.push(...at); } while (c.sym(','));
		if (!c.eat('until')) c.unknown(); s.cond = readCond(ctx, u, c); c.done();
		s.ride = plainFlag(s.cond); if (!s.ride) refuse(node, 'T2', 'deep snow waits for one event of ours: deep snow @a until EVENT');
		if (u.snows?.some(o => o.ride !== s.ride)) refuse(node, 'T2', 'all the deep snow of a map waits for the same event');
		(u.snows ||= []).push(s);
	},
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
		while (c.sym(',')) {
			if (c.eat('stays solid')) { o.solid = true; continue; }             // it only looks different: a lamp that is lit, a seal that burns
			const what = c.oneOf('shut', 'open'); if (!what) c.unknown();
			const g = u.ground, like = c.eat('like'); if (!like && !c.eat('tile')) c.unknown();
			o[what === 'shut' ? 'tile' : 'look'] = like ? g.tile(...u.at(node, c.spot())) : c.num() ?? c.unknown();
		}
		c.done();
		const solid = o.tiles.every(([x, y]) => u.ground.closed(x, y) && !isDoor(u.ground.at(x, y))) && o.tiles[0];
		if (o.solid) { if (!solid || o.look !== undefined || o.tile === undefined) refuse(node, 'G12', 'stays solid: for tiles that are drawn solid, and with the look they have before: , shut tile 9, stays solid'); }
		else if (o.look === undefined) { if (solid) refuse(node, 'G12', `(${solid}) is drawn solid and would stay so; say what it looks like when it is open: , open like @spot`); } else if (solid) o.tile ??= u.ground.tile(...solid);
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
const PART = /^(north|south|west|east)-\d$/;
/** The stretches of a side a way goes over: its own (`south-2 -> X`), or all that no other line names. */
export const partsOf = (u, e) => (e.part ? [e.part] : u.ground.stretches(e.side).filter(n => !u.lines.some(l => PART.test(l.toks[0]?.v) && l.toks[0].v === n)));
for (const word of Object.keys(SIDES).flatMap(s => [s, `${s}-2`, `${s}-3`])) WAYS[word] = (ctx, u, c, node) => {
	const side = word.replace(/-\d$/, ''), part = PART.test(word) ? word : null;
	if (u.room) refuse(node, 'T2', 'a room has doors, not edges');
	c.need('->'); const t = readTarget(ctx, u, c);
	const had = u.edges.find(x => x.side === side && ((part && x.part === part) || (t.unit && x.target === t.unit)));
	if (had) refuse(node, 'D2', `the ${word} edge already leads to ${had.target.path}`);
	const e = { node, side, part, target: t.unit, offset: null };
	if (c.sym(',')) { if (!c.eat('offset')) c.unknown(); const m = c.words(); if (!/^-?\d+$/.test(m)) c.unknown(); e.offset = +m; }
	closed(ctx, u, c, e); c.done();
	if (!u.ground.edges[word]) refuse(node, 'D4', `the ${word} edge of ${u.ground.id} has no opening`);
	if (t.todo) (u.openEnds ||= []).push({ node, tiles: u.ground.edgeTiles(partsOf(u, e)).filter(([x, y]) => u.ground.open(x, y)) }); else u.edges.push(e);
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
		const list = (v, w) => partsOf(v, w).map(n => v.ground.edges[n]), as = list(u, e), bs = list(t, m);
		e.offset ??= m.offset == null ? as[0].from - bs[0].from : -m.offset; e.mate = m;
		if (m.offset != null && m.offset !== -e.offset) refuse(e.node, 'D4', `the two offsets do not fit (${e.offset} and ${m.offset})`);
		if (!as.some(a => bs.some(b => a.from <= b.to + e.offset && b.from + e.offset <= a.to))) refuse(e.node, 'D4', 'the open stretches of the two edges do not meet');
	});
}
export function land(node, u, [x, y]) {
	const g = u.ground, h = g.height(x, y);
	if (!isDoor(g.at(x, y)) && !g.open(x, y) && !drawnShut(u, x, y)) refuse(node, 'D9', `you would come out on a closed tile of ${u.path} (${x},${y})`);
	if (!Object.keys(STEP).some(d => g.step(x, y, h, d, {}))) refuse(node, 'D9', `you would come out at (${x},${y}) of ${u.path} with no way on`);
}
/** Where you can come into a map: [{ x, y, how }]. */
export function entrances(ctx, u) {
	const out = [];
	for (const o of ctx.units) for (const d of o.doors) if (d.target.unit === u) {
		const at = d.oneway ? u.at(d.node, d.target.spot) : d.mate?.tiles[0];
		if (at) out.push({ x: at[0], y: at[1], door: d.mate || null, from: o });
	}
	for (const e of u.edges) if (e.mate) for (const [x, y] of u.ground.edgeTiles(partsOf(u, e))) if (u.ground.open(x, y)) out.push({ x, y, side: e.side, from: e.target });
	if (u.fly) { const [x, y] = u.at(u.fly.node, u.fly.spot); out.push({ x, y, fly: true }); }
	const a = ctx.region.arrive; if (a && u === ctx.arriveUnit) { const [x, y] = u.at(a.node, a.spot); out.push({ x, y, arrive: true }); }
	return out;
}
/** The tiles on which somebody stops you. */
export function gateTiles(u, g) {
	if (g.back) return { tiles: g.at, back: g.back };
	const w = g.way, back = BACK[w.side ? SIDES[w.side] : w.from];
	if (g.at) return { tiles: g.at, back };
	if (!w.side) {
		// the tile before the door, and the ones beside it from which you could step onto its mat
		const [dx, dy] = STEP[back], own = new Set(w.tiles.map(t => k(...t))), g = u.ground;
		const beside = Object.keys(STEP).filter(d => d !== back && d !== BACK[back]).flatMap(d => w.tiles.map(([x, y]) => [x + STEP[d][0], y + STEP[d][1], BACK[d]])).filter(([x, y, d]) => !own.has(k(x, y)) && g.open(x, y) && g.open(x + dx, y + dy) && g.step(x, y, g.height(x, y), d, { moves: MOVES }));
		return { tiles: [...w.tiles.map(([x, y]) => [x + dx, y + dy]).filter(([x, y]) => g.open(x, y)), ...beside.map(([x, y]) => [x, y])], back };
	}
	if (!g.found) {
		const all = u.ground.edgeTiles(partsOf(u, w), 1).filter(([x, y]) => u.ground.open(x, y));
		// the edge may be open where nobody from inside can stand; where the ground itself changes we do not guess
		const at = u.looks.length || u.switches?.length ? null : u.ground.flood([...entrances(u.ctx, u).filter(e => e.side !== w.side).map(e => [e.x, e.y]), ...(u.openEnds || []).flatMap(e => e.tiles)], { moves: MOVES, doors: new Set(u.doors.flatMap(d => d.tiles.map(t => k(...t)))) });
		const some = at ? all.filter(t => at.has(k(...t))) : all; g.found = some.length ? some : all;
	}
	return { tiles: g.found, back };
}
export { TRUE, flagIs, key };
