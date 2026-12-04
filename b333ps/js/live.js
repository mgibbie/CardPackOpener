// b333ps/js/live.js — watched live: what the player's page says of itself, and how a watcher's page plays it back.
// (Plans/B333PS_SIMULATOR_PLAN.md section 8: "a friend watches live through your camera, on the site's existing watch
// lines... positions published about once a second and smoothed".) No DOM, no three.js, no network: net.js is the
// wire, city.js draws; a node test plays one against the other.
//
// The site's live channel carries one view about every 1.2 s while someone watches. So a view holds the last second
// and a half of where the vehicle was, a place every LIVE.STEP ticks; each place has a number, so views that overlap
// are joined without a place played twice. The watcher plays the places back in order, a little behind: fast enough
// to keep up, never jumping unless it has fallen far behind. There are no replays (owner): nothing here is kept.
//
//   const T = makeTrail()                 the player's side
//     T.tick(x, z, yaw)                   once a tick
//     T.view() -> { n (the number of its last place), t: [[x, z, yaw] ...] }
//   const P = makePlayback()              the watcher's side
//     P.take(view) -> places added        a view heard
//     P.advance(dt s) -> { x, z, yaw, v } | null      where to draw now (null: nothing heard yet)
//   cleanView(v) -> a view as a watcher may trust it, or null      (everything a watcher draws passes through here)
export const LIVE = Object.freeze({
	STEP: 9,            // ticks between places kept (0.15 s)
	KEEP: 12,           // places in a view (1.8 s: more than the 1.2 s between views)
	LEAD: 4,            // places the watcher likes to have ahead of it: fewer and it slows, more and it hurries
	FAR: 40,            // places ahead at which it stops hurrying and jumps
	TASK_MAX: 200,
});
const fin = (n) => typeof n === 'number' && Number.isFinite(n);
const r2 = (v) => Math.round(v * 100) / 100;

export function makeTrail() {
	const t = []; let n = 0, k = 0;
	return {
		tick(x, z, yaw) { if (k++ % LIVE.STEP) return; t.push([r2(x), r2(z), r2(yaw)]); if (t.length > LIVE.KEEP) t.shift(); n++; },
		view() { return { n, t: t.map((p) => p.slice()) }; },
	};
}

export function makePlayback() {
	let q = [], last = 0, at = 0, here = null;   // q: places still to come; last: the number of the newest heard; at: 0..1 between here and q[0]
	const turn = (a, b, k) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return a + d * k; };
	return {
		get ahead() { return q.length; },
		take(v) {
			if (!v || !Number.isInteger(v.n) || !Array.isArray(v.t)) return 0;
			if (v.n < last - 1000 || v.n > last + 100000) { q = []; here = null; last = 0; }   // (another drive altogether: start again)
			let added = 0;
			v.t.forEach((p, i) => { const num = v.n - (v.t.length - 1 - i); if (num > last && Array.isArray(p) && p.length === 3 && p.every(fin)) { q.push({ x: p[0], z: p[1], yaw: p[2] }); last = num; added++; } });
			if (!here && q.length) { here = q.shift(); at = 0; }
			if (q.length > LIVE.FAR) { here = q[q.length - 2]; q = q.slice(-1); at = 0; }   // (far behind: a tab that slept. Jump)
			return added;
		},
		advance(dt) {
			if (!here) return null;
			const step = LIVE.STEP / 60, pace = q.length > LIVE.LEAD + 2 ? 1.3 : q.length < 2 ? 0.75 : 1;
			at += dt / step * pace;
			while (at >= 1 && q.length > 1) { here = q.shift(); at -= 1; }
			if (!q.length) { at = 0; return { ...here, v: 0 }; }   // (nothing more heard: wait where the last place was)
			const k = Math.min(1, at), b = q[0];
			if (at >= 1) { at = 1; }                                  // (the last place heard: hold there until more comes)
			return { x: here.x + (b.x - here.x) * k, z: here.z + (b.z - here.z) * k, yaw: turn(here.yaw, b.yaw, k), v: k < 1 ? Math.hypot(b.x - here.x, b.z - here.z) / step : 0 };
		},
	};
}

/** What a watcher takes from the wire: only what it knows how to draw, each thing checked. */
export function cleanView(v, regions, kinds = ['car', 'moped', 'bike', 'board']) {
	if (!v || typeof v !== 'object' || v.v !== 1 || !regions.includes(v.r) || !Number.isInteger(v.n) || !Array.isArray(v.t)) return null;
	const t = v.t.slice(-LIVE.KEEP).filter((p) => Array.isArray(p) && p.length === 3 && p.every(fin) && Math.abs(p[0]) < 1e5 && Math.abs(p[1]) < 1e5);
	return {
		v: 1, r: v.r, n: v.n, t,
		ride: typeof v.ride === 'string' ? v.ride.slice(0, 24) : 'hatch', kind: kinds.includes(v.k) ? v.k : 'car', colour: /^#[0-9a-f]{6}$/i.test(v.c) ? v.c : '#c6cbd1',
		foot: Array.isArray(v.f) && v.f.length === 3 && v.f.every(fin) ? { x: v.f[0], z: v.f[1], yaw: v.f[2] } : null,
		task: typeof v.task === 'string' ? v.task.slice(0, LIVE.TASK_MAX) : '', cash: fin(v.cash) && v.cash >= 0 ? v.cash : 0,
		day: Number.isInteger(v.day) && v.day > 0 ? v.day : 1, clock: Number.isInteger(v.clock) && v.clock >= 0 ? v.clock : 0, eve: v.e === 1,
		mark: Array.isArray(v.m) && v.m.length === 2 && v.m.every(fin) ? { x: v.m[0], z: v.m[1] } : null,
	};
}
