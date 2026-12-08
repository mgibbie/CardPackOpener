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
//   const O = makeOrders(R, plan, P, seed)   the phone's orders (stage 3)
//     O.offers [{ id, from, to, what, pay, far, miles, life (ticks until it goes to someone else) }]   up to three
//     O.estimate(offer, you) -> seconds        the Speedy time, from where you are
//     O.accept(id, you) -> the order | null    one order in hand at a time (stacking is gear, a later stage)
//     O.refuse(id)                             it goes, and another comes sooner
//     O.now { from, to, got (is the bag in hand), ticks, par, tip, n }
//     O.tick()                                 once a tick: offers age and arrive, the order's clock runs.
//                                              O.events [{ k: 'offer' } | { k: 'gone', id } | { k: 'cancelled', cost, from }]
//     O.phase() -> { name: 'Speedy' | 'Normal' | 'Slow', left (s) }       the countdown: past Slow it is CANCELLED
//     O.target() -> { x, z } | null            the door to go to now
//     O.near(who) -> '' | 'Pick up' | 'Hand over'      what Act would do where Beeps stands
//     O.act(who) -> null | { k: 'picked', ... } | { k: 'delivered', rating, stars, secs, par, pay, tip, ... }
//     O.tip(dollars) -> added                  style, while the bag is in the car      O.spill() -> lost (a crash)
//     O.rating() -> the average of the customers' stars (the last twenty)
//     O.task() -> a line for the dashboard
//   the day's end (stage 4; owner, 2026-12-01: "Call it a day" brings Maggie's order, the day's last):
//     O.callIt() -> bool                       no more offers. When what you carry is done, Maggie's order comes: from a
//                                              restaurant to HOME. It is never cancelled; the longer she waits the worse
//                                              her mood (O.mood()), and her texts say so (events { k: 'text', text })
//     O.act at home with her order -> { k: 'home', mood, secs }      the day is over (O.over)
//     O.newDay()                               the next morning: the day's counts start again; the rating carries on
//     O.log [{ rating, tip }]                  the day's deliveries, for the experience they earn (day.js)
//   gear and the vehicle (stage 5, garage.js gearOf): O.gear { warm, stack, spill, pace }
//     pace     the Speedy time is this many times longer (a skateboard is not held to a car's time)
//     warm     Normal ends, and a Slow order is cancelled, this many times later (the hot bag)
//     stack    with an order in hand, ONE more may be accepted (the phone mount): O.next. Its clock runs from when it
//              is accepted; its Speedy time allows for finishing the first. It becomes O.now when the first is done
//     spill    the share of a tip a crash takes
//     O.canAccept() -> bool
//   the other regions (stage 6, regions.js): makeOrders(R, plan, P, seed, { away })
//     away     { x, z, says, home } when this map is NOT the one home is on: the gate of the road home. Maggie's order,
//              once picked up, goes to that gate (city.js drives through it), and is handed over on the home map
//     O.blocked() -> '' | why the road out cannot be taken now (an order in hand is for this region's doors)
//     O.carry() -> what of the day crosses to the next map       O.resume(carried)   on arriving there
//   tickets and the sky (stage 7, law.js and sky.js):
//     O.clock   the day's ticks so far (the sky runs on it; it crosses to the next region with the day)
//     O.sky     { pay, every, slow }: set by city.js from sky.js. An offer made now pays `pay` times more; the wait for
//               the next is `every` times as long; the Speedy time allows `slow` times the drive
//     O.fine(dollars)     a ticket: out of the day (O.fines, O.tickets), not out of any order
//   played together (stage 8, coop.js): one browser makes a region's offers and the others follow it
//     O.follow = true      this page does not make or age offers: O.offersIn(list) is what it shows
//     O.offersOut() -> [{ id, f (restaurant), b (the door's building), pay, life }]      O.offersIn(list)
//     O.askFor = (id) => ...   set while following: O.accept(id) then only ASKS (returns { asked: true, from }), and
//     O.grant(id, ok, you) -> the order | null      is the answer: the offer is this player's, or someone else's
//     O.pull(id) -> the offer | null                the maker gives an offer away: it leaves the phone
//     Refusing, while following, only takes the offer off THIS phone (O.hidden)
//   who orders (people.js; owner, 2026-12-03): makeOrders(R, plan, P, seed, { people })
//     people   the people who live on this map (people.js settle). With them, every offer is somebody's: offer.to.who
//              (their name, their address, the restaurants they like: they order from one of those most times).
//     O.happy  { person's number: 0..100 }, how happy each one met is (city.js puts the save's here; it crosses to the
//              next map and is kept with the day in hand). O.happyOf(id). An order on time (Speedy, Normal) raises it;
//              a late one (Slow) or a cancelled one lowers it. On time, they add a tip that grows with it:
//              O.act -> { k: 'delivered', ..., who, gift (their tip), happy, was }
//   the day in hand, kept (city.js keeps it in this browser, so a page that is closed or dropped loses nothing):
//     O.keep(home?) -> what O.carry() says, and the order in hand and the one stacked behind it ({ here: { now, next } });
//                      home: what handing Maggie her order returned, when the day is over and not yet slept on
//     O.resume(kept)   takes those up again, each checked against this map; the phone's offers are not kept: new ones come
import { nearest } from './roads.js';
import { parOf } from './citymap.js';
import { rng } from './rig.js';
import { CHAINS, LOCAL, FARE, APP } from './brands.js';
import { same } from './business.js';
import { PEOPLE, after, tipOf, readHappy, moodOf } from './people.js';

export const ORDER = Object.freeze({
	REAL: 90,   // (a restaurant stands in the shop nearest its real spot, if one is within this many metres)
	REACH: 2.8, WALK: 22, AWAY: 75, BASE: 3, PER_100M: 0.9, SPREAD: 150, NEAR_HOME: [200, 480],
	OFFERS: 3, OFFER_EVERY: 8, LIFE: [35, 55],          // offers on the phone at once; seconds between new ones; seconds one stays
	NORMAL: 1.5, CANCEL: 2.2,                           // times the Speedy time at which Normal ends, and at which a Slow order is cancelled
	MULT: Object.freeze({ Speedy: 1.5, Normal: 1, Slow: 0.6 }), STARS: Object.freeze({ Speedy: 5, Normal: 4, Slow: 2, Cancelled: 1 }),
	MAGGIE: Object.freeze({ Annoyed: 1, Mad: 1.5, Furious: 2.2 }),   // times the Speedy time at which Maggie's mood turns
	TIP_MAX: 10, EAT: 0.5, RATING_OVER: 20,             // the most style can add to one tip; the share of an order's pay a cancelled bag costs you
});
const quarter = (n) => Math.round(n * 4) / 4;
const MAGGIE_SAYS = Object.freeze({ Annoyed: 'where are you??', Mad: 'it\'s fine. (it is not fine.)', Furious: 'don\'t bother. I had cereal.' });
const MAGGIE_IS = Object.freeze({ Happy: 'waiting', Annoyed: 'getting annoyed', Mad: 'mad', Furious: 'furious' });

/** A building's front door: just outside the middle of its front (its front is at its own -Z). */
export const doorOf = (b) => ({ x: b.x - Math.sin(b.yaw) * (b.hz + 0.9), z: b.z - Math.cos(b.yaw) * (b.hz + 0.9) });

export function planPlaces(R, plan, seed = 1027) {
	const r = rng(seed), B = plan.buildings, restaurants = [];
	const streetOf = (b) => b.street || ((nearest(R, doorOf(b).x, doorOf(b).z, 40) || {}).e != null ? R.edges[nearest(R, doorOf(b).x, doorOf(b).z, 40).e].name : '');
	const take = (brand, i) => { const b = B[i]; restaurants.push({ name: brand.name, kind: brand.kind, colour: brand.colour, look: brand.look || null, pay: brand.pay || 1, b: i, door: doorOf(b), street: streetOf(b) }); };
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
	// a place the map knows the real spot of (R.shops: tools/b333ps_shops.mjs) stands there, in the shop nearest it, not
	// where it was dealt (owner, 2026-12-08: "Make sure all the stores & businesses are accurate"). One with no real
	// spot on this map, or no shop near its spot, stays where it was dealt. (Done after the dealing: who lives where,
	// and where the others were dealt, is as it was)
	{
		const spots = R.shops || [], gone = new Set(), at = new Set(restaurants.map((q) => q.b));
		for (const q of restaurants) {
			if (B[q.b].name) continue;   // (a landmark of its own: it is where it is)
			for (let s = 0; s < spots.length; s++) {
				if (gone.has(s) || !same(spots[s].name, q.name)) continue;
				let best = -1, far = ORDER.REAL;
				for (const i of shops) { if (B[i].name || (at.has(i) && i !== q.b)) continue; const d = Math.hypot(doorOf(B[i]).x - spots[s].x, doorOf(B[i]).z - spots[s].z); if (d < far) { far = d; best = i; } }
				if (best < 0) continue;
				at.delete(q.b); at.add(best); gone.add(s); q.b = best; q.door = doorOf(B[best]); q.street = streetOf(B[best]); q.spot = s; break;
			}
		}
	}
	const homes = B.map((b, i) => i).filter((i) => B[i].kind === 'decker');
	// where Beeps and Maggie live: a triple-decker on a named side street, a few minutes out of the middle of town
	const [lo, hi] = ORDER.NEAR_HOME, fits = homes.filter((i) => { const d = Math.hypot(B[i].x, B[i].z); return d > lo && d < hi && B[i].street; });
	const hb = (fits.length ? fits : homes)[Math.floor(r() * (fits.length ? fits : homes).length)];
	return { restaurants, homes, home: { b: hb, door: doorOf(B[hb]), street: streetOf(B[hb]) }, app: APP.name };
}

export function makeOrders(R, plan, P, seed = 5, opts = {}) {
	const away = opts.away || null;   // (the gate of the road home, on a map home is not on)
	const people = opts.people || [], whoIs = (id, b) => people.find((p) => p.id === id && p.b === b) || null;
	const homeTo = () => (away ? { b: -1, door: { x: away.x, z: away.z }, street: '', away: true } : { b: P.home.b, door: P.home.door, street: P.home.street });
	const r = rng(seed), B = plan.buildings, metresPerMile = 1609 * (R.scale || 0.42);   // (the map is compressed: a mile on the phone is a real one)
	let nextId = 1, wait = 0;
	/** A new offer: a restaurant not already on the phone, and a customer's door a fair drive from it (never Beeps's own). */
	function make() {
		// who is ordering: someone with no order out already. Most times it is from a place they like
		const busy = new Set([...O.offers, O.now, O.next].filter((o) => o && o.to.who).map((o) => o.to.who.id)), free = people.filter((p) => !busy.has(p.id)), who = free.length ? free[Math.floor(r() * free.length)] : null;
		const any = () => P.restaurants[Math.floor(r() * P.restaurants.length)], theirs = () => (who && who.favs.length && r() < PEOPLE.FAV_ODDS ? P.restaurants[who.favs[Math.floor(r() * who.favs.length)]] : any());
		let rest = theirs();
		for (let tries = 0; tries < 12 && O.offers.some((o) => o.from === rest); tries++) rest = theirs();
		let b = who ? who.b : P.homes[0];
		for (let tries = 0; tries < 200 && !who; tries++) { b = P.homes[Math.floor(r() * P.homes.length)]; const d = Math.hypot(B[b].x - rest.door.x, B[b].z - rest.door.z); if (b !== P.home.b && d > 160 && d < 650) break; }
		const far = Math.hypot(doorOf(B[b]).x - rest.door.x, doorOf(B[b]).z - rest.door.z);
		return offerOf(nextId++, rest, b, quarter((ORDER.BASE + far / 100 * ORDER.PER_100M) * (rest.pay || 1) * O.sky.pay), Math.round((ORDER.LIFE[0] + r() * (ORDER.LIFE[1] - ORDER.LIFE[0])) * 60), who);
	}
	/** An offer, from what says which it is: the restaurant, the door's building, the pay and how long it stays. */
	function offerOf(id, rest, b, pay, life, who = null) {
		const to = { b, door: doorOf(B[b]), street: B[b].street || '', who, address: who ? who.address : '' }, far = Math.hypot(to.door.x - rest.door.x, to.door.z - rest.door.z);
		return { id, from: rest, to, what: FARE[rest.kind] || 'an order', far, miles: far / metresPerMile, pay, life };
	}
	const O = {
		placeIndex: (rest) => P.restaurants.indexOf(rest), placeName: (i) => (P.restaurants[i] ? P.restaurants[i].name : ''),
		people, happy: {}, happyOf: (id) => (Number.isFinite(O.happy[id]) ? O.happy[id] : PEOPLE.START),
		/** A late or a cancelled order's cost to whoever ordered it; an on-time one's gain. -> { who, was, happy } | null */
		feels(order, rating) { const who = order && order.to && order.to.who; if (!who) return null; const was = O.happyOf(who.id), happy = after(was, rating); O.happy[who.id] = happy; return { who: who.name, was, happy }; },
		now: null, next: null, follow: false, askFor: null, asked: null, hidden: new Set(), gear: { warm: 1, stack: false, spill: 1, pace: 1 }, sky: { pay: 1, every: 1, slow: 1 }, clock: 0, fines: 0, tickets: 0, offers: [], events: [], done: 0, cancelled: 0, earned: 0, stars: [], log: [], called: false, over: false, dayNo: 1,
		rating() { const s = O.stars.slice(-ORDER.RATING_OVER); return s.length ? s.reduce((a, b) => a + b, 0) / s.length : 5; },
		estimate(offer, you) { return ((you ? parOf(R, you, offer.from.door) : 20) + parOf(R, offer.from.door, offer.to.door)) * O.gear.pace * O.sky.slow + ORDER.WALK; },
		canAccept() { return !O.called && (!O.now || (O.gear.stack && !O.next && !O.now.maggie)); },
		accept(id, you) {
			const i = O.offers.findIndex((o) => o.id === id);
			if (i < 0 || !O.canAccept()) return null;
			if (O.follow && O.askFor) { if (O.asked) return null; O.asked = { ...O.offers[i] }; O.askFor(id); return { asked: true, from: O.asked.from }; }   // (another browser makes these offers: it is asked)
			const [o] = O.offers.splice(i, 1);
			return O.take(o, you);
		},
		/** An offer becomes the order in hand (or the one stacked behind it). */
		take(o, you) {
			if (O.now) {   // the second of a stack: it waits its turn, with the first order's remaining time allowed for
				const n = O.now, left = Math.max(0, n.par - n.ticks / 60);
				O.next = { ...o, got: false, ticks: 0, tip: 0, n: 0, par: left + O.estimate(o, n.to.door) };
				return O.next;
			}
			O.now = { ...o, got: false, ticks: 0, tip: 0, n: O.done + O.cancelled + 1, par: O.estimate(o, you) };
			return O.now;
		},
		// ---- played together
		offersOut() { return O.offers.map((o) => ({ id: o.id, f: P.restaurants.indexOf(o.from), b: o.to.b, c: o.to.who ? o.to.who.id : -1, pay: o.pay, life: o.life })); },
		offersIn(list) {
			if (!Array.isArray(list)) return;
			const out = [];
			for (const q of list.slice(0, 12)) {
				if (out.length >= ORDER.OFFERS) break;
				if (q && O.hidden.has(q.id)) continue;   // (refused here: it stays on the others' phones, not on this one)
				if (!q || !Number.isInteger(q.id) || q.id < 1 || !P.restaurants[q.f] || !Number.isInteger(q.b) || !B[q.b] || B[q.b].kind !== 'decker' || !(q.pay >= 0) || !(q.pay < 1000) || !(q.life > 0)) continue;
				out.push(offerOf(q.id, P.restaurants[q.f], q.b, quarter(q.pay), Math.round(q.life), whoIs(q.c, q.b))); nextId = Math.max(nextId, q.id + 1);
			}
			O.offers.length = 0; O.offers.push(...out);
		},
		pull(id) { const i = O.offers.findIndex((o) => o.id === id); return i < 0 ? null : O.offers.splice(i, 1)[0]; },
		grant(id, ok, you) {
			const o = O.asked; if (!o || o.id !== id) return null;
			O.asked = null; O.pull(id);
			return ok && O.canAccept() ? O.take(o, you) : null;
		},
		refuse(id) { const i = O.offers.findIndex((o) => o.id === id); if (i < 0) return false; O.offers.splice(i, 1); if (O.follow) { O.hidden.add(id); return true; } wait = Math.min(wait, 120); return true; },
		tick(you) {
			O.events = [];
			if (O.over) return;
			O.clock++;
			if (O.called) return O.tickMaggie(you);
			if (O.follow) return O.runClock();   // (the offers are another browser's to make and to age)
			for (const o of [...O.offers]) if (--o.life <= 0) { O.offers.splice(O.offers.indexOf(o), 1); O.events.push({ k: 'gone', id: o.id }); }
			if (O.offers.length < ORDER.OFFERS && --wait <= 0) { O.offers.push(make()); O.events.push({ k: 'offer' }); wait = Math.round(ORDER.OFFER_EVERY * 60 * O.sky.every); }
			O.runClock();
		},
		runClock() {
			const n = O.now, late = ORDER.CANCEL * O.gear.warm;
			if (O.next && ++O.next.ticks / 60 > O.next.par * late) { const q = O.next; O.next = null; O.cancelled++; O.stars.push(ORDER.STARS.Cancelled); O.events.push({ k: 'cancelled', cost: 0, from: q.from.name, got: false, felt: O.feels(q, 'Cancelled') }); }
			if (n && ++n.ticks / 60 > n.par * late) {   // too late: the customer cancels. A bag already picked up is yours to eat, and to pay for
				const cost = n.got ? quarter(n.pay * ORDER.EAT) : 0;
				O.cancelled++; O.earned -= cost; O.stars.push(ORDER.STARS.Cancelled); O.now = null; O.promote();
				O.events.push({ k: 'cancelled', cost, from: n.from.name, got: n.got, felt: O.feels(n, 'Cancelled') });
			}
		},
		/** The stacked order's turn. */
		promote() { if (!O.now && O.next) { O.now = O.next; O.next = null; O.now.n = O.done + O.cancelled + 1; } },
		// ---- the day's end
		callIt() { if (O.called || O.over) return false; O.called = true; O.offers.length = 0; return true; },
		/** After the day is called: finish what is carried (its clock still runs); then Maggie's order, which only her mood times. */
		tickMaggie(you) {
			const n = O.now;
			if (n && !n.maggie) return O.runClock();
			if (!n) {
				const rest = P.restaurants[Math.floor(r() * P.restaurants.length)], to = homeTo();
				const o = { id: nextId++, from: rest, to, what: FARE[rest.kind] || 'an order', far: Math.hypot(to.door.x - rest.door.x, to.door.z - rest.door.z), pay: 0, miles: 0, life: 0 };
				O.now = { ...o, maggie: true, got: false, ticks: 0, tip: 0, n: O.done + O.cancelled + 1, par: O.estimate(o, you) + (away ? ORDER.AWAY * O.gear.pace : 0), said: 'Happy' };   // (from another region: the road home is allowed for)
				O.events.push({ k: 'text', text: 'Maggie: can you grab me ' + o.what + ' from ' + rest.name + ' on your way home?' });
				return;
			}
			n.ticks++;
			const mood = O.mood();
			if (mood !== n.said) { n.said = mood; O.events.push({ k: 'text', mood, text: 'Maggie: ' + MAGGIE_SAYS[mood] }); }
		},
		mood() { const n = O.now; if (!n || !n.maggie) return null; const k = n.ticks / 60 / n.par; return k <= ORDER.MAGGIE.Annoyed ? 'Happy' : k <= ORDER.MAGGIE.Mad ? 'Annoyed' : k <= ORDER.MAGGIE.Furious ? 'Mad' : 'Furious'; },
		newDay() { O.now = null; O.next = null; O.offers.length = 0; O.done = 0; O.cancelled = 0; O.earned = 0; O.log = []; O.called = false; O.over = false; O.clock = 0; O.fines = 0; O.tickets = 0; O.dayNo++; O.offers.push(make(), make()); wait = ORDER.OFFER_EVERY * 60; },
		phase() {
			const n = O.now; if (!n) return null;
			const s = n.ticks / 60;
			if (n.maggie) { const m = O.mood(), next = m === 'Happy' ? ORDER.MAGGIE.Annoyed : m === 'Annoyed' ? ORDER.MAGGIE.Mad : ORDER.MAGGIE.Furious; return { name: m, left: Math.max(0, n.par * next - s), maggie: true }; }
			const w = O.gear.warm;
			return s <= n.par ? { name: 'Speedy', left: n.par - s } : s <= n.par * ORDER.NORMAL * w ? { name: 'Normal', left: n.par * ORDER.NORMAL * w - s } : { name: 'Slow', left: Math.max(0, n.par * ORDER.CANCEL * w - s) };
		},
		target() { return O.now ? (O.now.got ? O.now.to.door : O.now.from.door) : null; },
		near(who) { const t = O.target(); if (O.now && O.now.got && O.now.to.away) return ''; return t && Math.hypot(who.x - t.x, who.z - t.z) < ORDER.REACH ? (O.now.got ? (O.now.maggie ? 'Go home' : 'Hand over') : 'Pick up') : ''; },
		act(who) {
			const n = O.now, what = O.near(who);
			if (!what) return null;
			if (what === 'Pick up') { n.got = true; return { k: 'picked', from: n.from.name, what: n.what }; }
			if (n.maggie) { const mood = O.mood(); O.now = null; O.over = true; return { k: 'home', mood, secs: n.ticks / 60, par: n.par, from: n.from.name }; }
			// (on time, whoever ordered adds a tip of their own: the happier they are with him, the more. Then how they feel changes)
			const secs = n.ticks / 60, rating = O.phase().name, tip = rating === 'Slow' ? quarter(n.tip / 2) : n.tip, them = n.to.who, gift = them && rating !== 'Slow' ? tipOf(n.pay, O.happyOf(them.id)) : 0, pay = quarter(n.pay * ORDER.MULT[rating]) + tip + gift, stars = ORDER.STARS[rating];
			const felt = O.feels(n, rating);
			O.done++; O.earned += pay; O.stars.push(stars); O.log.push({ rating, tip: tip + gift }); O.now = null; O.promote();
			return { k: 'delivered', rating, stars, secs, par: n.par, pay, tip, gift, from: n.from.name, street: n.to.street, who: them ? them.name : '', was: felt ? felt.was : null, happy: felt ? felt.happy : null };
		},
		// ---- from one region's map to the next
		blocked() { const n = O.now; return !n ? '' : n.maggie ? (n.got ? '' : 'Pick up Maggie\'s order first') : 'Finish your order first'; },
		carry() { const n = O.now && O.now.maggie && O.now.got ? O.now : null; return { happy: { ...O.happy }, done: O.done, cancelled: O.cancelled, earned: O.earned, stars: O.stars.slice(-ORDER.RATING_OVER), log: O.log.slice(), called: O.called, clock: O.clock, fines: O.fines, tickets: O.tickets, maggie: n ? { name: n.from.name, kind: n.from.kind, what: n.what, ticks: n.ticks, par: n.par, said: n.said } : null }; },
		keep(home) {
			const pack = (n) => (!n ? null : n.maggie ? (n.got ? null : { m: 1, f: P.restaurants.indexOf(n.from), ticks: n.ticks, par: n.par, said: n.said }) : { f: P.restaurants.indexOf(n.from), b: n.to.b, c: n.to.who ? n.to.who.id : -1, pay: n.pay, got: n.got ? 1 : 0, ticks: n.ticks, par: n.par, tip: n.tip });
			return { ...O.carry(), here: { now: pack(O.now), next: pack(O.next) }, home: O.over && home ? { mood: home.mood } : null };
		},
		resume(c) {
			if (!c) return;
			const int = (v) => (Number.isInteger(v) && v >= 0 ? v : 0);
			O.done = int(c.done); O.cancelled = int(c.cancelled); O.earned = Number.isFinite(c.earned) ? c.earned : 0; O.called = !!c.called; O.clock = int(c.clock); O.tickets = int(c.tickets); O.fines = Number.isFinite(c.fines) && c.fines >= 0 ? quarter(c.fines) : 0;
			if (c.happy) O.happy = { ...O.happy, ...readHappy(c.happy) };   // (how the people met today feel: it came along)
			if (Array.isArray(c.stars)) O.stars = c.stars.filter((s) => Number.isInteger(s) && s >= 1 && s <= 5);
			O.log = Array.isArray(c.log) ? c.log.filter((d) => d && ORDER.MULT[d.rating]).map((d) => ({ rating: d.rating, tip: +d.tip || 0 })) : [];
			O.now = null; O.next = null; if (O.called) O.offers.length = 0;
			const m = c.maggie;
			// (the order in hand when the page was closed, and the one behind it: each must be an order this map could have made)
			const open = (q, n) => {
				const rest = q && P.restaurants[q.f]; if (!rest || !Number.isFinite(q.ticks) || q.ticks < 0 || !(q.par > 0) || !(q.par < 1e5)) return null;
				if (q.m) { if (!O.called) return null; const to = homeTo(); return { id: nextId++, from: rest, to, what: FARE[rest.kind] || 'an order', far: Math.hypot(to.door.x - rest.door.x, to.door.z - rest.door.z), pay: 0, miles: 0, life: 0, maggie: true, got: false, ticks: Math.floor(q.ticks), tip: 0, n, par: q.par, said: MAGGIE_SAYS[q.said] ? q.said : 'Happy' }; }
				if (!Number.isInteger(q.b) || !B[q.b] || B[q.b].kind !== 'decker' || !(q.pay >= 0) || !(q.pay < 1000)) return null;
				return { ...offerOf(nextId++, rest, q.b, quarter(q.pay), 0, whoIs(q.c, q.b)), got: !!q.got, ticks: Math.floor(q.ticks), tip: Math.max(0, Math.min(ORDER.TIP_MAX, quarter(+q.tip || 0))), n, par: q.par };
			};
			if (c.here) { O.now = open(c.here.now, O.done + O.cancelled + 1); if (O.now && !O.now.maggie && !O.called) O.next = open(c.here.next, 0); if (O.next && O.next.maggie) O.next = null; }
			if (O.called && m && Number.isFinite(m.ticks) && m.par > 0) O.now = { id: nextId++, from: { name: String(m.name), kind: m.kind, door: null, street: '' }, to: homeTo(), what: String(m.what), far: 0, pay: 0, miles: 0, life: 0, maggie: true, got: true, ticks: m.ticks, tip: 0, n: O.done + O.cancelled + 1, par: m.par, said: MAGGIE_SAYS[m.said] ? m.said : 'Happy' };
		},
		/** A ticket: it comes out of the day, whatever is or is not in hand. */
		fine(dollars) { if (!(dollars > 0) || O.over) return 0; O.fines = quarter(O.fines + dollars); O.tickets++; return dollars; },
		/** Style while the bag is in the car adds to its tip; a crash spills it. */
		tip(dollars) { const n = O.now; if (!n || !n.got || n.maggie) return 0; const was = n.tip; n.tip = Math.min(ORDER.TIP_MAX, quarter(n.tip + dollars)); return n.tip - was; },
		/** A pothole: up to `dollars` of the tip is shaken out of the bag. */
		jolt(dollars) { const n = O.now; if (!n || !n.tip) return 0; const lost = Math.min(n.tip, dollars); n.tip = quarter(n.tip - lost); return lost; },
		spill() { const n = O.now; if (!n || !n.tip) return 0; const lost = quarter(n.tip * O.gear.spill); n.tip = quarter(n.tip - lost); return lost; },
		task() {
			const n = O.now;
			if (O.over) return 'Home. The day is done · ' + O.done + ' delivered';
			if (!n) return 'No order in hand · ' + (O.called ? 'Maggie is ordering' : O.offers.length ? O.offers.length + ' on your phone' : 'waiting for one') + ' · ' + O.done + ' delivered';
			if (n.maggie) return (n.got ? 'Take Maggie ' + n.what + ': home, ' + (n.to.away ? away.says + ' to ' + away.home : n.to.street || 'the green mark') : 'For Maggie: pick up ' + n.what + ' at ' + n.from.name + (n.from.street ? ', ' + n.from.street : '')) + ' · Maggie is ' + MAGGIE_IS[O.mood()] + ' · ' + O.done + ' delivered';
			const ph = O.phase(), clock = ph.name === 'Slow' ? 'Late: cancelled in ' + Math.ceil(ph.left) + ' s' : ph.name + ' for ' + Math.ceil(ph.left) + ' s more';
			return (n.got ? 'Take ' + n.what + ' to ' + (n.to.who ? n.to.who.name + ', ' + n.to.address : 'the door on ' + (n.to.street || 'the green mark')) : P.app + ': pick up ' + n.what + ' at ' + n.from.name + (n.from.street ? ', ' + n.from.street : '')) + ' · ' + clock + (n.tip ? ' · tip $' + n.tip.toFixed(2) : '') + (O.next ? ' · then ' + O.next.from.name : '') + ' · ' + O.done + ' delivered';
		},
	};
	O.offers.push(make(), make());   // two are waiting when the day starts
	wait = ORDER.OFFER_EVERY * 60;
	return O;
}
