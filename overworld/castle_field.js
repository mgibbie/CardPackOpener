// castle_field.js — a castle's battlefield while you are on it: castle_puzzles.js has the rules, this carries them out. It keeps
// the state, answers the player's steps, sets the ground's tiles, and says where every piece is drawn. `host` is the rest of the
// game (ow_castles.js), or a stand-in for it (tests/castle_field_test.mjs). On any other map every function here says no at once.
import { entryOf, puzzleFor, stands, wonFlag } from './castle_puzzles.js';

const META = 16;
const same = (a, b) => JSON.stringify(Object.keys(a)) === JSON.stringify(Object.keys(b));
/** Does that piece, `tall` above the foot of its tile and `wide` from `left`, stand before whoever is at px, py and hide them? */
export const hides = (q, px, py, left, wide, tall) => q.py > py && q.py + 16 - tall < py + 4 && q.px + left < px + 14 && q.px + left + wide > px + 2;
const WAIT = 420;   // (ms between two pushes: a key held down pushes on and on)

export function castleField(host) {
	const { world, player, S } = host;
	const ground = new Map();   // the tiles as the map has them: map -> { 'x,y': the raw cell }. A layout stays as it was changed while it is kept
	let waitTill = 0, moving = null;
	const glide = new Map();    // where each piece that glides was last drawn

	const here = () => {
		const map = world.current?.name, p = puzzleFor(map);
		return p && S.castle?.map === map && !S.castle.won ? { p, s: S.castle.s, map } : null;
	};
	const free = p => (x, y) => world.isPassable(x, y) && (!world.isSurfable(x, y) || !!p.wet?.(x, y)) && !host.taken(x, y);
	const ctx = (p, x, y) => ({ x, y, dir: player.facing, free: free(p), resists: host.resists });

	/** The ground as the state has it: what wore another tile and no longer does gets its own back. */
	function paint(p, s, map) {
		const was = ground.get(map) || {}, now = {}, cell = (x, y) => was[x + ',' + y] ?? world.gridAt(x, y);
		if (p) {
			for (const [x0, y0, x1, y1, a = p.floor[0], b = p.floor[1]] of p.hide || []) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) now[x + ',' + y] = (cell(x, y) & 0xF000) | (cell(a, b) & 0x3FF);
			for (const [x, y, a, b] of p.cells?.(s) || []) now[x + ',' + y] = (cell(x, y) & 0xFC00) | (cell(a, b) & 0x3FF);
		}
		const keep = {};
		for (const k of new Set([...Object.keys(was), ...Object.keys(now)])) {
			const [x, y] = k.split(',').map(Number), own = was[k] ?? world.gridAt(x, y), v = now[k] ?? own;
			if (world.gridAt(x, y) !== v) world.setGridValue(x, y, v);
			keep[k] = own;
		}
		if (Object.keys(keep).length) ground.set(map, keep);
	}
	const refresh = h => { paint(h.p, h.s, h.map); if (h.p.dark) host.dark(h.p.dark(h.s), h.p.shade); };

	/** You are set down somewhere else, with no key answered till you stand there. */
	function carry([x, y], how) {
		const from = [player.px, player.py], to = [x * META, y * META], glides = how === 'drift' || how === 'shove' || how === 'spring' || how === 'blow';
		const ms = how === 'drift' || how === 'shove' ? 180 : 420;
		S.loading = true;
		if (!glides) player.falling = true;
		const t0 = host.now(), map = world.current;
		moving = () => {
			const k = Math.min(1, (host.now() - t0) / ms);
			if (world.current === map && glides) { player.px = from[0] + (to[0] - from[0]) * k; player.py = from[1] + (to[1] - from[1]) * k - (how === 'spring' ? Math.sin(k * Math.PI) * 40 : 0); }
			if (k < 1) return;
			moving = null;
			S.loading = false; player.falling = false;
			if (world.current !== map) return;
			player.setTile(x, y);
			host.save();
		};
		host.later(() => moving?.(), ms + 20);   // (a page in the background draws nothing: the clock sets you down all the same)
	}
	/** What a step, a push or A has brought about. -> were you carried off? */
	function happen(h, list) {
		let to = null;
		for (const e of list) {
			if (e.sfx) host.sfx(e.sfx);
			if (e.hud) host.hud(e.hud);
			if (e.roll !== undefined) glide.set('roll' + e.roll, { at: e.from.map(v => v * META), via: e.via.map(v => v * META) });
			if (e.to) to = e;
		}
		refresh(h);
		if (to) carry(to.to, to.how); else host.save();
		return !!to;
	}

	return {
		here,
		/** A map is entered, or a save goes on there. Leaving a field starts it over. */
		arrive() {
			const map = world.current?.name, p = puzzleFor(map);
			glide.clear(); moving = null;
			if (!p) { S.castle = null; return; }
			if (host.flag(wonFlag(map))) S.castle = { map, won: true };
			else if (S.castle?.map !== map || S.castle.won || !S.castle.s || !same(S.castle.s, p.start())) S.castle = { map, s: p.start() };
			const h = here();
			if (h) refresh(h); else paint(null, null, map);
		},
		/** A saved place on a field. One whose field was never saved, or another field by now, may have no way out: you are at the gate. */
		resume(saved) {
			const map = world.current?.name, p = puzzleFor(map);
			if (!p || saved?.map !== map || host.flag(wonFlag(map))) return;
			const c = saved.castle;
			if (c && c.map === map && c.s && same(c.s, p.start())) S.castle = { map, s: structuredClone(c.s) };
			else { S.castle = null; player.setTile(...entryOf(map)); }
		},
		/** As it is saved. */
		kept: () => here() ? { map: S.castle.map, s: S.castle.s } : null,
		blocks(x, y) { const h = here(); return !!h && stands(h.p, h.s, x, y); },
		/** Water you walk through, or the dry bed of it (engine.js isSurfable, heightBlocked). */
		dry(x, y) { const h = here(); return !!h?.p.wet?.(x, y) && !h.p.solid(h.s, x, y); },
		refuses(x, y) {
			const h = here(), why = h?.p.refuse?.(h.s, [player.tx, player.ty], [x, y]);
			if (why) host.hud(why);
			return !!why;
		},
		/** Each step that ends. -> were you carried off? */
		step() {
			const h = here(); if (!h) return false;
			const list = h.p.step(h.s, ctx(h.p, player.tx, player.ty));
			if (list.length) return happen(h, list);
			if (h.p.cells || h.p.dark) refresh(h);
			return false;
		},
		/** You walk into that tile. -> did anything come of it? */
		bump(x, y) {
			const h = here(); if (!h || !stands(h.p, h.s, x, y)) return false;
			if (host.now() < waitTill) return true;
			waitTill = host.now() + WAIT;
			const list = h.p.bump(h.s, ctx(h.p, x, y));
			if (list.length) happen(h, list); else if (!h.p.solid(h.s, x, y)) host.hud(SHUT);
			return true;
		},
		/** A, facing that tile. */
		press(x, y) {
			const h = here(); if (!h) return false;
			const list = h.p.press(h.s, ctx(h.p, x, y));
			if (list?.length) { happen(h, list); return true; }
			if (stands(h.p, h.s, x, y) && !h.p.solid(h.s, x, y)) { host.hud(SHUT); return true; }
			return false;
		},
		/** What is to be drawn now: { p, px, py, flat, .. }, the places in pixels of the map. */
		pieces() {
			moving?.();
			const h = here(); if (!h) return [];
			if (host.flag(wonFlag(h.map))) { S.castle = { map: h.map, won: true }; paint(null, null, h.map); if (h.p.dark) host.dark(0); return []; }
			const out = h.p.pieces(h.s).map(q => {
				let px = q.x * META, py = q.y * META;
				if (q.id !== undefined) [px, py] = gliding(q.p + q.id, px, py, q.p === 'ball' || q.p === 'boulder' ? glide.get('roll' + q.id) : null, (q.up || 0) * META);
				return { ...q, px, py };
			});
			if (h.p.gate && !h.p.done(h.s)) out.push({ p: 'shut', px: h.p.gate[0] * META, py: h.p.gate[1] * META });
			return out;
		},
	};
	/** A piece on its way: first to where it rolled, then it is where the state has it. */
	function gliding(key, px, py, roll, up) {
		const t = host.now(), g = glide.get(key) || { px, py, t };
		if (roll && !roll.seen) { roll.seen = true; g.px = roll.at[0]; g.py = roll.at[1] + up; g.via = [roll.via[0], roll.via[1] + up]; g.t = t; }
		const aim = g.via || [px, py], step = Math.max(0, t - g.t) * (g.via ? 0.2 : 0.09), dx = aim[0] - g.px, dy = aim[1] - g.py, far = Math.hypot(dx, dy);
		if (far <= step || (!g.via && far > 40)) { [g.px, g.py] = g.via ? aim : [px, py]; g.via = null; }   // (too far for a step: it was set back to its place)
		else { g.px += dx / far * step; g.py += dy / far * step; }
		g.t = t; glide.set(key, g);
		return [Math.round(g.px), Math.round(g.py)];
	}
}
const SHUT = 'The way to the lord is barred. The field must be won first.';
