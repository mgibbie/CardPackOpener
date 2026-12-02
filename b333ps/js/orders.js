// b333ps/js/orders.js — the places an order goes between, and the order itself. (Plans/B333PS_SIMULATOR_PLAN.md
// section 2: "drive to the restaurant, walk in and take the bag, drive to the customer, and walk it to their door".)
// No DOM, no three.js: city.js draws what this says and a node test walks it.
//
//   const P = planPlaces(R, plan, seed)      which buildings are restaurants (brands.js), where Beeps and Maggie
//                                            live, and every door a customer can come to. Pure: the same city gives
//                                            the same places.
//     P.restaurants [{ name, kind, colour, b (index into plan.buildings), door { x, z }, street }]
//     P.home { b, door { x, z }, street }     the triple-decker they share (owner, 2026-12-01)
//     P.homes [b ...]                         every triple-decker: a customer's door is one of these
//   doorOf(building)                          where its front door is: just outside the middle of its front
//
//   const O = makeOrders(R, plan, P, seed)   one order at a time, for now (the phone, and choosing, are stage 3)
//     O.now { from (a restaurant), to { b, door, street }, got (is the bag in hand), ticks, par, n }
//     O.tick()                                once a tick while it runs: the clock
//     O.target() -> { x, z }                  the door to go to now
//     O.near(who) -> '' | 'Pick up' | 'Hand over'      what Act would do where Beeps stands
//     O.act(who) -> null | { k: 'picked', ... } | { k: 'delivered', rating, secs, par, pay, ... }
//     O.task() -> a line for the dashboard
import { nearest } from './roads.js';
import { parOf } from './citymap.js';
import { rng } from './rig.js';
import { CHAINS, LOCAL, FARE, APP } from './brands.js';

export const ORDER = Object.freeze({ REACH: 2.8, WALK: 22, BASE: 3, PER_100M: 0.9, SPREAD: 150, NEAR_HOME: [200, 480] });

/** A building's front door: just outside the middle of its front (its front is at its own -Z). */
export const doorOf = (b) => ({ x: b.x - Math.sin(b.yaw) * (b.hz + 0.9), z: b.z - Math.cos(b.yaw) * (b.hz + 0.9) });

export function planPlaces(R, plan, seed = 1027) {
	const r = rng(seed), B = plan.buildings, restaurants = [];
	const streetOf = (b) => b.street || ((nearest(R, doorOf(b).x, doorOf(b).z, 40) || {}).e != null ? R.edges[nearest(R, doorOf(b).x, doorOf(b).z, 40).e].name : '');
	const take = (brand, i) => { const b = B[i]; restaurants.push({ name: brand.name, kind: brand.kind, colour: brand.colour, b: i, door: doorOf(b), street: streetOf(b) }); };
	// the places that are a landmark of their own first; then the rest, each given a shop of its own, spread about town
	const want = [];
	for (const brand of LOCAL[R.region] || []) { const i = brand.at ? B.findIndex((b) => b.name === brand.at) : -1; if (i >= 0) take(brand, i); else want.push(brand); }
	for (const brand of CHAINS) for (let k = 0; k < brand.n; k++) want.push(brand);
	const shops = B.map((b, i) => i).filter((i) => B[i].kind === 'shop');
	for (const brand of want) {
		for (let tries = 0, spread = ORDER.SPREAD; tries < 400; tries++) {
			if (tries && tries % 60 === 0) spread *= 0.8;
			const i = shops[Math.floor(r() * shops.length)], d = doorOf(B[i]);
			if (restaurants.some((q) => q.b === i || Math.hypot(q.door.x - d.x, q.door.z - d.z) < spread)) continue;
			take(brand, i); break;
		}
	}
	const homes = B.map((b, i) => i).filter((i) => B[i].kind === 'decker');
	// where Beeps and Maggie live: a triple-decker on a named side street, a few minutes out of the middle of town
	const [lo, hi] = ORDER.NEAR_HOME, fits = homes.filter((i) => { const d = Math.hypot(B[i].x, B[i].z); return d > lo && d < hi && B[i].street; });
	const hb = (fits.length ? fits : homes)[Math.floor(r() * (fits.length ? fits : homes).length)];
	return { restaurants, homes, home: { b: hb, door: doorOf(B[hb]), street: streetOf(B[hb]) }, app: APP.name };
}

export function makeOrders(R, plan, P, seed = 5) {
	const r = rng(seed), B = plan.buildings;
	const O = {
		now: null, done: 0, earned: 0,
		/** A new order: a restaurant, and a customer's door a fair drive from it (never Beeps's own). */
		next(from) {
			const rest = P.restaurants[Math.floor(r() * P.restaurants.length)];
			let b = P.homes[0];
			for (let tries = 0; tries < 200; tries++) { b = P.homes[Math.floor(r() * P.homes.length)]; const d = Math.hypot(B[b].x - rest.door.x, B[b].z - rest.door.z); if (b !== P.home.b && d > 160 && d < 650) break; }
			const to = { b, door: doorOf(B[b]), street: B[b].street || '' };
			const far = Math.hypot(to.door.x - rest.door.x, to.door.z - rest.door.z);
			O.now = { from: rest, to, got: false, ticks: 0, n: O.done + 1, what: FARE[rest.kind] || 'an order',
				par: (from ? parOf(R, from, rest.door) : 20) + parOf(R, rest.door, to.door) + ORDER.WALK,
				pay: Math.round((ORDER.BASE + far / 100 * ORDER.PER_100M) * 4) / 4 };
			return O.now;
		},
		tick() { if (O.now) O.now.ticks++; },
		target() { return O.now ? (O.now.got ? O.now.to.door : O.now.from.door) : null; },
		near(who) { const t = O.target(); return t && Math.hypot(who.x - t.x, who.z - t.z) < ORDER.REACH ? (O.now.got ? 'Hand over' : 'Pick up') : ''; },
		act(who) {
			const n = O.now, what = O.near(who);
			if (!what) return null;
			if (what === 'Pick up') { n.got = true; return { k: 'picked', from: n.from.name, what: n.what }; }
			const secs = n.ticks / 60, rating = secs <= n.par ? 'Speedy' : secs <= n.par * 1.5 ? 'Normal' : 'Slow', pay = Math.round(n.pay * (rating === 'Speedy' ? 1.5 : rating === 'Normal' ? 1 : 0.6) * 4) / 4;
			O.done++; O.earned += pay;
			const out = { k: 'delivered', rating, secs, par: n.par, pay, from: n.from.name, street: n.to.street };
			O.next(n.to.door);
			return out;
		},
		task() {
			const n = O.now; if (!n) return '';
			const left = Math.max(0, n.par - n.ticks / 60);
			return (n.got ? 'Take ' + n.what + ' to the door on ' + (n.to.street || 'the green mark') : P.app + ': pick up ' + n.what + ' at ' + n.from.name + (n.from.street ? ', ' + n.from.street : '')) + ' · ' + (left > 0 ? 'Speedy for ' + Math.ceil(left) + ' s more' : 'running late') + ' · ' + O.done + ' delivered';
		},
	};
	O.next(plan.start);
	return O;
}
