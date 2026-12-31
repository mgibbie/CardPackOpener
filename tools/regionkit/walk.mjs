// walk.mjs: a region as somebody walks it: what shuts a tile and when, what you can start from where, what that sets.
import { STEP, isDoor, k } from './ground.mjs';
import { both, dnf, either, flagIs, not, startOf } from './states.mjs';
import { groundOf } from './units.mjs';
import { gateTiles, partsOf } from './ways.mjs';

export const MOVES = ['CUT', 'ROCK SMASH', 'STRENGTH', 'SURF', 'WATERFALL', 'BIKE', 'ROCK CLIMB'];
export const solid = r => ['person', 'trainer', 'standing', 'berry'].includes(r.kind);
/** The tiles of `at` from which you face (x,y), also over a counter. */
export const near = (g, at, x, y, dirs = Object.keys(STEP)) => dirs.flatMap(d => { const [a, b] = STEP[d]; return [[x + a, y + b], ...(g.at(x + a, y + b) === 0x80 ? [[x + 2 * a, y + 2 * b]] : [])]; }).filter(t => at.has(k(...t)));
const beside = (x, y, dir) => [x + STEP[dir][0], y + STEP[dir][1]];

export class World {
	constructor(ctx) {
		this.ctx = ctx; this.can = new Set(); this.starts = new Map(ctx.units.map(u => [u, new Map()])); this.byMap = new Map(ctx.units.map(u => [u.mapId, u]));
		this.done = new Set(); this.reached = new Map(); this.kept = new Map();
	}
	own(key) { return key.startsWith(`FLAG_${this.ctx.R}_`) || key.startsWith('TRAINER_'); }
	/** Can it come true, with the events of `can`? What is not ours (items, hours, other regions) always can. */
	possible(c, can = this.can) { return dnf(c).some(l => l.every((a, i) => (!a.on || !this.own(a.key) || can.has(a.key)) && !l.some((b, j) => j > i && a.key === b.key && a.on !== b.on))); }
	come(u, x, y) { const m = this.starts.get(u); if (m.has(k(x, y))) return false; m.set(k(x, y), [x, y]); return true; }
	from(u) { return [...this.starts.get(u).values()]; }

	/** The looks of the ground: as it is first, then one for each `state` line with a ground. */
	grounds(u) {
		return this.keep(u, 'grounds', () => [{ g: u.ground, cond: null, node: u.node }, ...(u.states || []).map(s => ({ g: groundOf(this.ctx, s.id), cond: s.cond, node: s.node, id: s.id }))]);
	}
	keep(u, what, make) { let m = this.kept.get(u); if (!m) this.kept.set(u, m = {}); return (m[what] ||= make()); }
	/** Everything that shuts tiles, and when. `ends`: you are sent back from it: tile -> [{ at, flags }]. */
	blockers(u) { return this.keep(u, 'blockers', () => blockers(this.ctx, u)); }

	/** What is shut on a map. o: { can, moves, late: who comes and stays stands there too, but: one blocker left out, force: Set of blockers, shut: more tiles, ground } */
	shut(u, o = {}) {
		const shut = new Set(o.shut), stop = new Set(), moves = new Set(o.moves || MOVES), doors = new Set(u.doors.flatMap(d => d.tiles.map(t => k(...t))));
		for (const e of u.openEnds || []) if (e.door) for (const t of e.tiles) doors.add(k(...t));
		for (const r of u.rows) if (r.kind === 'field' && r.x != null && !moves.has(r.needs)) shut.add(k(r.x, r.y));
		for (const p of u.opens || []) if (p.look !== undefined) for (const t of p.tiles) doors.add(k(...t));
		for (const s of u.switches || []) for (const [A, B] of s.looks) A.forEach((t, i) => { if (!u.ground.closed(...B[i])) doors.add(k(...t)); });
		const active = [];
		for (const b of this.blockers(u)) {
			if (b === o.but || !(o.force?.has(b) || !this.possible(not(b.when), o.can) || (o.late && b.row && this.stays(b.when)))) continue;
			active.push(b); for (const t of b.tiles) (b.ends ? stop : shut).add(t);
		}
		return { shut, stop, moves, doors, active };
	}
	walk(u, from, o = {}) {
		const c = this.shut(u, o), g = o.ground || u.ground, at = g.flood(o.ground ? from.filter(([x, y]) => g.open(x, y) || isDoor(g.at(x, y))) : from, c);
		at.active = c.active; return at;
	}
	/** Comes true at some time and stays so. */
	stays(c) { return dnf(c).some(l => l.some(a => a.on) && l.every(a => (a.on ? !a.pre && !!(a.cond.flag || a.cond.trainer) : this.own(a.key) && !this.can.has(a.key)))); }

	/** Everything on a map that you should be able to come to. `on`: the tiles of `at` from which it works. */
	things(u) {
		return this.keep(u, 'things', () => {
			const g = u.ground;
			const here = (at, x, y) => (at.has(k(x, y)) ? [[x, y]] : []);
			return [
				...u.rows.filter(r => r.kind !== 'cast').map(r => ({ o: r, name: r.name, node: r.node, cond: r.cond, label: r.label, on: at => [...near(g, at, r.x, r.y), ...(r.kind === 'item' ? here(at, r.x, r.y) : [])] })),
				...u.signs.map(s => ({ o: s, name: s.name, node: s.node, cond: s.cond, label: s.label, on: at => [...near(g, at, s.x, s.y, s.facing === 'up' ? ['down'] : undefined), ...here(at, s.x, s.y)] })),
				...u.hiddens.map(h => ({ o: h, name: h.name, node: h.node, cond: h.cond, on: at => [...here(at, h.x, h.y), ...near(g, at, h.x, h.y)] })),
				...u.scenes.filter(s => !s.talk).map(s => ({ o: s, scene: s, name: `the start of scene ${s.title}`, node: s.node, cond: s.cond, at: s.at, label: s.label, on: at => s.starts.filter(t => at.has(k(...t)) || at.touch?.has(k(...t))) })),
			];
		});
	}
	labels(t, tile) { return t.at ? t.at.filter(a => !tile || k(...a.p) === k(...tile)).map(a => a.label) : t.label ? [t.label] : []; }
	/** The ways out: `on` as above; `go(tile)`: where that tile leads, or null. */
	exits(u) {
		return this.keep(u, 'exits', () => [
			...u.doors.map(d => ({ node: d.node, name: d.spot.text, on: at => d.tiles.filter(t => at.has(k(...t))), go: () => [d.target.unit, ...(d.mate ? d.mate.tiles[0] : d.target.unit.at(d.node, d.target.spot))] })),
			...u.edges.map(e => ({
				node: e.node, name: `the ${e.part || e.side} edge`, on: at => u.ground.edgeTiles(partsOf(u, e)).filter(t => at.has(k(...t))),
				go([x, y]) { const g = e.target.ground, t = e.side === 'north' ? [x - e.offset, g.h - 1] : e.side === 'south' ? [x - e.offset, 0] : e.side === 'west' ? [g.w - 1, y - e.offset] : [0, y - e.offset]; return g.closed(...t) ? null : [e.target, ...t]; },
			})),
		]);
	}
	/** What a script can do from this label on. `known`: answers that are fixed; `can`: what may have happened. */
	run(u, label, known = null) {
		const seen = new Set(), todo = [label], out = { sets: new Set(), clears: new Set(), warps: [] };
		while (todo.length) {
			const l = todo.pop(); if (!l || seen.has(l)) continue; seen.add(l);
			for (const op of u.scripts[l] || []) {
				if (op.op === 'setflag') out.sets.add(op.flag); else if (op.op === 'clearflag') out.clears.add(op.flag);
				if (op.op === 'trainerbattle') out.sets.add(op.args[0]);
				if (op.op === 'battle2') { out.sets.add(op.a); out.sets.add(op.b); }
				if (op.op === 'warp') { const t = this.byMap.get(op.map); if (t) out.warps.push([t, op.x, op.y]); }
				if (op.op === 'call') todo.push(op.label);
				if (op.op === 'goto') { todo.push(op.label); break; }
				if (op.op === 'end' || op.op === 'return') break;
				if (op.op === 'branch') {
					const c = op.cond, key = c.flag || c.trainer, is = key && known?.has(key) ? known.get(key) : key && this.own(key) && !this.can.has(key) && !out.sets.has(key) ? false : null;
					if (is === null || is === c.state) todo.push(op.label);
					if (is === c.state) break;
				}
			}
		}
		return out;
	}

	/** Walks until nothing new opens. */
	rounds() {
		for (let more = true, round = 0; more && round < 200; round++) {
			more = false;
			const mark = (set, x) => { if (!set.has(x)) { set.add(x); more = true; } }, come = (...a) => { if (this.come(...a)) more = true; };
			for (const u of this.ctx.units) for (const v of this.grounds(u)) {
				const from = this.from(u); if (!from.length || (v.cond && !this.possible(v.cond))) continue;
				const at = this.walk(u, from, v.cond ? { ground: v.g } : {}); if (!v.cond) this.reached.set(u, at);
				for (const t of this.things(u)) {
					const on = this.possible(v.cond ? both(t.cond, v.cond) : t.cond) ? t.on(at) : []; if (!on.length) continue;
					mark(this.done, t.o);
					for (const l of this.labels(t)) { const r = this.run(u, l); for (const f of r.sets) mark(this.can, f); for (const w of r.warps) come(...w); }
				}
				for (const b of at.active) if (b.ends) for (const t of b.tiles) if (at.touch.has(t)) for (const e of b.ends.get(t)) if (this.usable(e)) come(u, ...e.at);
				for (const e of this.exits(u)) for (const t of e.on(at)) { mark(this.done, e.node); const to = e.go(t); if (to) come(...to); }
			}
		}
	}
	usable(e) { return [...(e.flags || [])].every(([f, on]) => !on || !this.own(f) || this.can.has(f)); }
}

function blockers(ctx, u) {
	const out = [], at = new Map();
	for (const r of u.rows) if (solid(r) && r.x != null && !r.wander) out.push({ row: r, node: r.node, name: r.name, when: r.cond, tiles: [k(r.x, r.y)] });
	for (const p of u.opens || []) out.push({ node: p.node, name: p.name, when: not(p.cond), tiles: p.tiles.map(t => k(...t)) });
	for (const s of u.snows || []) out.push({ node: s.node, name: 'the deep snow', when: not(s.cond), tiles: s.tiles.map(t => k(...t)) });
	for (const s of u.switches || []) {
		const pick = shut => s.looks.flatMap(([A, B]) => A.filter((t, i) => u.ground.closed(...B[i]) === shut && u.ground.closed(...t) !== shut)).map(t => k(...t));
		for (const [on, tiles] of [[true, pick(true)], [false, pick(false)]]) if (tiles.length) out.push({ node: s.node, name: 'the switch', when: flagIs(s.flag, on), tiles });
	}
	for (const g of u.gates) {
		const { tiles, back } = gateTiles(u, g);
		out.push({ gate: g, node: g.node, name: g.by || 'the lock', when: not(g.cond), tiles: tiles.map(t => k(...t)), ends: new Map(tiles.map(t => [k(...t), [{ at: beside(...t, back) }]])) });
	}
	// a scene that always walks you off its tiles again
	for (const s of u.scenes) if (s.step && s.at) for (const { p } of s.at) {
		const t = k(...p), ends = (s.ends || []).filter(e => !e.from || k(...e.from) === t);
		if (!at.has(t)) at.set(t, []);
		at.get(t).push({ s, off: ends.every(e => e.you && !s.step.some(q => k(...q) === k(...e.you))), ends: ends.filter(e => e.you).map(e => ({ at: e.you, flags: e.flags })) });
	}
	const one = new Map();
	for (const [t, list] of at) {
		const l = list.filter(x => x.off); if (!l.length) continue;
		const id = l.map(x => x.s.title).join('|');
		if (!one.has(id)) { const b = { scene: l[0].s, node: l[0].s.node, name: `scene ${l[0].s.title}`, when: either(...l.map(x => startOf(x.s))), tiles: [], ends: new Map() }; one.set(id, b); out.push(b); }
		one.get(id).tiles.push(t); one.get(id).ends.set(t, l.flatMap(x => x.ends));
	}
	return out;
}
