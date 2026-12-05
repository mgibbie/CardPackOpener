// b333ps/js/coop.js — played together: 2 to 4 players, one city. (Plans/B333PS_SIMULATOR_PLAN.md section 8.)
// No DOM, no three.js, no socket: coopmode.js opens the room and the wire, city.js draws the others; a node test
// plays two of these against each other.
//
// Each browser runs its OWN vehicle and says where it is about 15 times a second; the others' are smoothed between
// what was heard. Nothing is simulated twice, so nothing has to be identical on two machines.
// What is shared has one browser that decides it:
//   a region's offers   the lowest seat in that region who has not called the day MAKES them (orders.js); the others
//                       there follow, and ASK for one; the maker says whose it is. So no order is taken twice.
//   the sky             the lowest seat here (the host): everyone has the host's day number and clock, so it rains on
//                       everyone at once.
// Each player has their own money, rating, rank and save, and ends their own day.
//
//   const C = makeCoop({ seat, name, send(d), now() -> ms })      send: one object to every other member (the relay's `say`)
//   C.lobby(who)                  who is here: [{ seat, name }] (the relay's lobby message)
//   C.tick(me)                    once a tick. me: { region, x, z, yaw, v, foot: null | { x, z, yaw }, called, day, clock, kind, colour }
//   C.receive(from, d) -> [events]     { k: 'offers', list } | { k: 'ask', from, id } | { k: 'grant', id, ok } | { k: 'hello', seat, name }
//   C.peers -> [{ seat, name, region, called, kind, colour }]      everyone else heard from lately
//   C.seen(seat) -> { x, z, yaw, v, foot, under (metres down in the river, if it went in) } | null                 where to draw them now (smoothed)
//   C.maker(region) -> seat (-1: nobody)      C.host() -> seat      C.sky() -> { day, clock } | null (null: it is mine)
//   C.offers(region, list)        the maker says what is on offer      C.ask(region, id)      C.grant(region, to, id, ok)
export const COOP = Object.freeze({
	SEND_EVERY: 4,      // ticks between saying where I am (15 a second)
	LAG: 120,           // ms behind what was last heard that the others are drawn: there is always a later place to move toward
	STALE: 5000,        // ms of silence after which a player is not shown
	SEATS: 4,
});
const fin = (n) => typeof n === 'number' && Number.isFinite(n);
const str = (s, n) => (typeof s === 'string' ? s.slice(0, n) : '');
const KINDS = ['car', 'moped', 'bike', 'board'];

export function makeCoop({ seat, name, send, now }) {
	const peers = new Map();   // seat -> { seat, name, region, called, day, clock, heard, kind, colour, was: [the last few places heard, oldest first] }
	const names = new Map();
	let me = { region: '', called: false, day: 1, clock: 0 }, n = 0;
	const live = (p) => now() - p.heard < COOP.STALE;
	const turn = (a, b, t) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return a + d * t; };
	const mix = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, yaw: turn(a.yaw, b.yaw, t) });
	const C = {
		seat, name,
		get peers() { return [...peers.values()].filter(live).sort((a, b) => a.seat - b.seat).map((p) => ({ seat: p.seat, name: p.name, region: p.region, called: p.called, kind: p.kind, colour: p.colour, shape: p.shape || '' })); },
		lobby(who) {
			const here = new Set();
			for (const w of Array.isArray(who) ? who : []) if (w && Number.isInteger(w.seat)) { here.add(w.seat); names.set(w.seat, str(w.name, 40)); }
			for (const s of [...peers.keys()]) if (!here.has(s)) peers.delete(s);   // (their wire closed: gone at once, not after the silence)
		},
		tick(m) {
			me = { region: m.region, called: !!m.called, day: m.day, clock: m.clock };
			if (n++ % COOP.SEND_EVERY) return;
			const r2 = (v) => Math.round(v * 100) / 100;
			send({ t: 'p', r: m.region, x: r2(m.x), z: r2(m.z), y: r2(m.yaw), v: r2(m.v || 0), f: m.foot ? [r2(m.foot.x), r2(m.foot.z), r2(m.foot.yaw)] : 0, c: m.called ? 1 : 0, d: m.day, k: m.clock, l: m.kind || 'car', o: m.colour || '#c6cbd1', s: m.shape || '', w: m.under > 0 ? r2(Math.min(4, m.under)) : 0, n: name });   // (w: how far under the water it is: it went into the river, water.js)
		},
		receive(from, d) {
			if (!Number.isInteger(from) || from < 0 || from >= COOP.SEATS || from === seat || !d || typeof d !== 'object') return [];
			if (d.t === 'p') {
				if (![d.x, d.z, d.y].every(fin) || Math.abs(d.x) > 1e5 || Math.abs(d.z) > 1e5) return [];
				const t = now(), foot = Array.isArray(d.f) && d.f.length === 3 && d.f.every(fin) ? { x: d.f[0], z: d.f[1], yaw: d.f[2] } : null;
				const at = { t, x: d.x, z: d.z, yaw: d.y, v: fin(d.v) ? d.v : 0, foot, under: fin(d.w) && d.w > 0 ? Math.min(4, d.w) : 0 };
				let p = peers.get(from); const isNew = !p, region = str(d.r, 24);
				if (!p || p.region !== region) p = { seat: from, was: [at] };   // (a new map: nothing to glide from)
				else { p.was.push(at); if (p.was.length > 5) p.was.shift(); }
				Object.assign(p, { name: str(d.n, 40) || names.get(from) || 'P' + (from + 1), region, called: !!d.c, day: Number.isInteger(d.d) && d.d > 0 ? d.d : 1, clock: Number.isInteger(d.k) && d.k >= 0 ? d.k : 0, heard: t, kind: KINDS.includes(d.l) ? d.l : 'car', colour: /^#[0-9a-f]{6}$/i.test(d.o) ? d.o : '#c6cbd1', shape: typeof d.s === 'string' && /^[a-z0-9]{2,16}$/.test(d.s) ? d.s : '' });   // (shape: which car it is drawn as, owncar.js; one this page does not know is drawn as the hatchback)
				peers.set(from, p);
				return isNew ? [{ k: 'hello', seat: from, name: p.name }] : [];
			}
			if (str(d.r, 24) !== me.region) return [];   // (another region's orders are nothing to me)
			if (d.t === 'o') return from === C.maker(me.region) && Array.isArray(d.list) ? [{ k: 'offers', list: d.list }] : [];
			if (d.t === 'q') return Number.isInteger(d.id) && C.maker(me.region) === seat ? [{ k: 'ask', from, id: d.id }] : [];
			if (d.t === 'g') return d.to === seat && Number.isInteger(d.id) ? [{ k: 'grant', id: d.id, ok: !!d.ok }] : [];
			return [];
		},
		seen(s) {
			const p = peers.get(s); if (!p || !live(p)) return null;
			// the two places heard on either side of a moment ago; past the last, carry on a little (the next is late)
			const t = now() - COOP.LAG, w = p.was; let i = w.length - 1; while (i > 1 && w[i - 1].t > t) i--;
			const a = w[Math.max(0, i - 1)], b = w[i], span = b.t - a.t;
			const k = span > 0 ? Math.max(0, Math.min(1.5, (t - a.t) / span)) : 1, at = mix(a, b, k);
			return { ...at, v: b.v, under: (a.under || 0) + ((b.under || 0) - (a.under || 0)) * Math.min(1, k), foot: b.foot ? (a.foot ? mix(a.foot, b.foot, Math.min(1, k)) : { ...b.foot }) : null };
		},
		/** Who makes a region's offers: the lowest seat in it who is still taking orders. */
		maker(region) {
			let best = me.region === region && !me.called ? seat : COOP.SEATS;
			for (const p of peers.values()) if (live(p) && p.region === region && !p.called && p.seat < best) best = p.seat;
			return best === COOP.SEATS ? -1 : best;
		},
		host() { let best = seat; for (const p of peers.values()) if (live(p) && p.seat < best) best = p.seat; return best; },
		sky() {
			const h = C.host(); if (h === seat) return null;
			const p = peers.get(h); return { day: p.day, clock: p.clock + Math.round((now() - p.heard) * 0.06) };   // (their clock, and the ticks since they said it)
		},
		offers(region, list) { send({ t: 'o', r: region, list }); },
		ask(region, id) { send({ t: 'q', r: region, id }); },
		grant(region, to, id, ok) { send({ t: 'g', r: region, to, id, ok: ok ? 1 : 0 }); },
	};
	return C;
}
