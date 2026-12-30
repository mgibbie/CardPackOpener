// back.mjs: from everywhere you can come to there must be a way back, also after something shut behind you.
//
// Every tile you can stand on is a point; steps, doors, edges, holes and the warps of scripts lead from one to the
// next. Whatever is found walking forwards must also be found walking backwards from where you arrive.
import { STEP, k } from './ground.mjs';
import { dnf } from './states.mjs';

const ALL = { has: () => true };
/** Can `c` be true while `known` is? */
const fits = (c, known) => dnf(c).some(l => l.every(a => !known.has(a.key) || known.get(a.key) === a.on));
/** Is `c` true because of `known` alone? */
const surely = (c, known) => dnf(c).some(l => l.every(a => known.get(a.key) === a.on));

export class Graph {
	/** `known`: flags as they are now; `swap`: { u, g }, another ground for one map. */
	constructor(w, known = new Map(), swap = null) {
		Object.assign(this, { w, known, swap, maps: new Map(), free: new Set() });
		this.force = new Set(w.ctx.units.flatMap(u => w.blockers(u).filter(b => b.when.k !== 'true' && surely(b.when, known))));
		this.base = new Map(); let n = 0; this.list = w.ctx.units.map(u => { const at = n; this.base.set(u, at); n += u.ground.w * u.ground.h * 16; return [at, u]; });
	}
	ground(u) { return this.swap?.u === u ? this.swap.g : u.ground; }
	id(u, x, y, e = this.ground(u).height(x, y)) { return this.base.get(u) + (y * u.ground.w + x) * 16 + e; }
	of(id) {
		let a = 0, b = this.list.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (this.list[m][0] <= id) a = m; else b = m - 1; }
		const [at, u] = this.list[a], n = id - at, t = n >> 4; return { u, x: t % u.ground.w, y: Math.floor(t / u.ground.w), e: n & 15 };
	}
	map(u) {
		let m = this.maps.get(u); if (m) return m;
		const w = this.w, out = new Map(), put = (t, to) => { if (!out.has(t)) out.set(t, []); out.get(t).push(to); };
		m = { ...w.shut(u, { force: this.force }), out, flips: new Set(), holes: new Set(), sets: [] }; this.maps.set(u, m);
		for (const d of u.doors) if (d.oneway) for (const t of d.tiles) m.holes.add(k(...t));
		for (const e of w.exits(u)) for (const t of e.on(ALL)) { const to = e.go(t); if (to) put(k(...t), [...to, e.node]); }
		for (const b of m.active) if (b.ends) for (const [t, ends] of b.ends) for (const e of ends) if (w.usable(e)) put(t, [u, ...e.at, b.node]);
		for (const t of w.things(u)) {
			if (!w.possible(t.cond) || !fits(t.cond, this.known)) continue;
			for (const p of t.on(ALL)) for (const l of w.labels(t, p)) {
				const r = w.run(u, l, this.known), at = k(...p);
				for (const to of r.warps) put(at, [...to, t.node]);
				for (const [f, on] of this.known) if (on ? r.clears.has(f) : r.sets.has(f)) m.flips.add(at);
				m.sets.push({ t, p, r });
			}
		}
		return m;
	}
	next(id) {
		const { u, x, y, e } = this.of(id), m = this.map(u), t = k(x, y), g = this.ground(u);
		const to = (m.out.get(t) || []).filter(o => u.ground.in(x, y) && o[0].ground.in(o[1], o[2])).map(([a, b, c, node]) => [this.id(a, b, c), node]);
		if (!this.free.has(id) && (m.stop.has(t) || m.holes.has(t))) return to;
		for (const d in STEP) { const n = g.step(x, y, e, d, m); if (n) to.push([this.id(u, n.x, n.y, n.e), null]); }
		return to;
	}
	/** Forwards from `starts`; keeps who leads to whom. */
	forward(starts) {
		const from = new Map(), todo = []; const add = id => { if (!from.has(id)) { from.set(id, []); todo.push(id); } };
		for (const s of starts) { this.free.add(s); add(s); }
		while (todo.length) { const id = todo.pop(); for (const [n, node] of this.next(id)) { add(n); from.get(n).push([id, node]); } }
		this.from = from; return from;
	}
	/** The points of `forward` with no way to `home` nor to a thing that changes what is known. */
	stuck(home) {
		const ok = new Set(), todo = [], add = id => { if (this.from.has(id) && !ok.has(id)) { ok.add(id); todo.push(id); } };
		for (const h of home) add(h);
		for (const id of this.from.keys()) { const p = this.of(id); if (this.map(p.u).flips.has(k(p.x, p.y))) add(id); }
		while (todo.length) for (const [p] of this.from.get(todo.pop())) add(p);
		this.ok = ok; return [...this.from.keys()].filter(id => !ok.has(id));
	}
	/** Where you arrive, and every way in from a place not written yet. */
	home() {
		const { ctx } = this.w, at = [];
		if (ctx.arriveUnit) at.push(this.id(ctx.arriveUnit, ...ctx.region.arrive.at));
		if (!ctx.opts.release) for (const u of ctx.units) for (const e of u.openEnds || []) for (const t of e.tiles) at.push(this.id(u, ...t));
		return at;
	}
	/** Somebody may stand on that very tile later; next to it is as good. */
	near(home) { return home.flatMap(h => [h, ...this.next(h).filter(n => !n[1]).map(n => n[0])]); }
	say(id) { const p = this.of(id); return `(${p.x},${p.y}) of ${p.u.path}`; }
}

export function back(ctx, w) {
	const rep = ctx.rep, all = new Graph(w), home = all.home(), said = new Set();
	all.forward(home);
	for (const id of all.stuck(all.near(home))) for (const [p, node] of all.from.get(id)) {
		if (!all.ok.has(p)) continue;
		const q = all.of(id), m = all.map(q.u), t = k(q.x, q.y), hole = !node && m.holes.has(t) && m.out.get(t)?.[0], at = node || hole?.[3] || q.u.node; if (said.has(at)) continue;
		said.add(at); rep.err(at, 'D11', `you can get to ${all.say(hole ? all.id(hole[0], hole[1], hole[2]) : id)}, but never back from there`);
	}
	if (rep.errors.length) return;
	for (const u of ctx.units) {
		for (const v of w.grounds(u)) if (v.cond) for (const l of dnf(v.cond)) {
			const g = new Graph(w, new Map(l.filter(a => w.own(a.key)).map(a => [a.key, a.on])), { u, g: v.g }), h = g.home(); g.forward(h);
			const bad = g.stuck(g.near(h)).find(id => g.of(id).u === u); if (bad !== undefined) { rep.err(v.node, 'D11', `on ${v.id} you can get to ${g.say(bad)}, but never back from there`); break; }
		}
		for (const b of w.blockers(u)) if (b.when.k !== 'true') for (const l of dnf(b.when)) {
			if (!l.every(a => w.own(a.key) && (!a.on || w.can.has(a.key)))) continue;
			const known = new Map(l.map(a => [a.key, a.on])), g = new Graph(w, known); if (!splits(g, u, b)) continue;
			const h = g.home(), start = [...h];
			// where you stand when it shuts
			for (const a of l) if (a.on) {
				const was = new Graph(w, new Map(known).set(a.key, false)); was.forward(was.home());
				for (const id of was.from.keys()) { const p = was.of(id); for (const s of was.map(p.u).sets) if (s.p[0] === p.x && s.p[1] === p.y && s.r.sets.has(a.key)) start.push(...after(g, p.u, s)); }
			}
			g.forward(start);
			const bad = g.stuck(g.near(h))[0]; if (bad !== undefined) { rep.err(b.node, 'D11', `${b.name} can shut you in: there is no way back from ${g.say(bad)} then`); break; }
		}
	}
}
/** Does it part the ground round it? */
function splits(g, u, b) {
	const own = new Set(b.tiles), m = g.map(u), round = [...new Set(b.tiles.flatMap(t => { const [x, y] = t.split(',').map(Number); return Object.values(STEP).map(([dx, dy]) => k(x + dx, y + dy)); }))].filter(t => !own.has(t) && !m.shut.has(t)).map(t => t.split(',').map(Number)).filter(([x, y]) => u.ground.in(x, y) && (u.ground.open(x, y) || m.doors.has(k(x, y))));
	const o = { ...m, shut: new Set([...m.shut, ...own]) };
	return round.length > 1 && round.some(p => { const f = u.ground.flood([p], o); return round.some(q => !f.has(k(...q))); });
}
/** Where a script leaves you. */
function after(g, u, { t, p, r }) {
	const s = t.scene, ends = s ? (s.ends || []).filter(e => !e.from || k(...e.from) === k(...p)).map(e => [u, ...(e.you || p)]) : [];
	return [...ends, ...r.warps, ...(ends.length || r.warps.length ? [] : [[u, ...p]])].map(q => g.id(...q));
}
