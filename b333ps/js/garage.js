// b333ps/js/garage.js — what Beeps can ride and carry: the vehicles and the gear, what each costs, the rank that puts
// it in the shop, and what it changes. (Plans/B333PS_SIMULATOR_PLAN.md sections 2 and 4.) No DOM, no three.js.
//
// Owner, 2026-12-02: a new save starts in the tired hatchback; the skateboard, bicycle and moped are cheap side rides;
// better cars come with rank. Reaching a rank puts an item in the shop, and dollars buy it.
//
//   VEHICLES [{ id, name, step (the rank step that unlocks it, day.js rankOf), price, pace, tune {}, look {}, says }]
//     tune     the car's numbers this one changes (car.js TUNE). The hatchback changes none: it is the car as approved.
//     pace     how much longer the app allows an order on it (a skateboard is not held to a car's Speedy time)
//     look     how shell.js draws it: { kind: 'car' | 'moped' | 'bike' | 'board', colour, low?, shape? (a car drawn as
//              itself: owncar.js MODELS. Owner, 2026-12-03: every one a Toyota), and for the open ones, where
//              Beeps shows on it: seat (his height from its middle), back, pose; two (drawn on two wheels), wheelW }
//   GEAR [{ id, name, step, price, says, ... }]      warm: late thresholds stretched; stack: a second order in hand;
//                                                    spill: the share of a tip a crash takes
//   itemOf(id)      shopFor(save) -> [{ item, kind: 'vehicle' | 'gear', state: 'riding' | 'owned' | 'buy' | 'poor' | 'locked', needs (a rank's name) }]
//   buy(save, id) -> { ok, save, why }      use(save, id) -> { ok, save, why }      (the save given is never changed)
//   rideOf(save) -> the vehicle ridden      gearOf(save) -> { warm, stack, spill, pace }     what orders.js is told
//
// Every price, rank and number here is a first guess: nobody has played with any of it.
import { rankOf, RANKS } from './day.js';

const F = Object.freeze;
export const VEHICLES = F([
	F({ id: 'board', name: 'Skateboard', step: 0, price: 20, pace: 2.6, says: 'Slow, and fits anywhere.',
		tune: F({ top: 9, reverseTop: 3, engine: 5200, hx: 0.3, hy: 0.1, hz: 0.5, track: 0.3, base: 0.34, radius: 0.12, rest: 0.16, travel: 0.12, stiffness: 110, compression: 6, relaxation: 8, low: 0.3, steerLow: 30, steerHigh: 14, driftMin: 5, boostKick: 1.2, boostForce: 2500, down: 0 }),
		look: F({ kind: 'board', colour: '#e0b030', seat: 0.03, back: 0, pose: 'stand', wheelW: 0.3 }) }),
	F({ id: 'bike', name: 'Bicycle', step: 1, price: 60, pace: 1.9, says: 'Faster than it looks downhill. Rhode Island has no downhill.',
		tune: F({ top: 14, reverseTop: 3, engine: 6000, hx: 0.32, hy: 0.3, hz: 0.85, track: 0.32, base: 0.6, radius: 0.34, rest: 0.3, travel: 0.2, stiffness: 65, compression: 4.6, relaxation: 6.2, low: 0.4, steerLow: 32, steerHigh: 10, driftMin: 7, boostKick: 1.6, boostForce: 3500, down: 0.2 }),
		look: F({ kind: 'bike', colour: '#c0392b', seat: -0.28, back: -0.3, pose: 'drive', two: true, wheelW: 0.2 }) }),
	F({ id: 'moped', name: 'Moped', step: 3, price: 250, pace: 1.35, says: 'Sounds like an angry bee. Parks on the pavement.',
		tune: F({ top: 23, reverseTop: 5, engine: 7600, hx: 0.36, hy: 0.3, hz: 0.9, track: 0.34, base: 0.65, radius: 0.26, rest: 0.26, travel: 0.2, stiffness: 65, compression: 4.6, relaxation: 6.2, low: 0.45, steerHigh: 7, boostForce: 4500, down: 0.5 }),
		look: F({ kind: 'moped', colour: '#7fb7c9', seat: -0.36, back: -0.3, pose: 'drive', two: true, wheelW: 0.5 }) }),
	F({ id: 'hatch', name: 'Tired Hatchback', step: 0, price: 0, pace: 1, says: 'Yours. 190,000 miles and a check-engine light with tenure.',
		tune: F({}), look: F({ kind: 'car', colour: '#c6cbd1', hood: '#16181b', own: true }) }),   // (owner, 2026-12-02: Beeps's own car is a silver hatchback with a black hood)
	F({ id: 'sedan', name: 'Nana\'s Sedan', step: 6, price: 900, pace: 1, says: 'Garage kept. Smells of butterscotch. Quicker than the hatchback.',
		tune: F({ top: 42, engine: 10800, grip: 2.4, hz: 2.1, base: 1.42 }), look: F({ kind: 'car', colour: '#b9a58a', shape: 'camry' }) }),
	F({ id: 'hot', name: 'Hot Hatch', step: 10, price: 2500, pace: 1, says: 'Turns in hard and charges a drift sooner.',
		tune: F({ top: 46, engine: 12800, steerHigh: 4.2, chargeMax: 1.3, grip: 2.4 }), look: F({ kind: 'car', colour: '#d9432f', shape: 'grcorolla' }) }),
	F({ id: 'muscle', name: 'Cranston Cruiser', step: 15, price: 6000, pace: 1, says: 'All engine. The back end has its own opinions.',
		tune: F({ top: 52, engine: 15500, gripRearDrift: 0.85, boostForce: 7500, hz: 2.2, base: 1.5 }), look: F({ kind: 'car', colour: '#2f3640', shape: 'celica' }) }),
	F({ id: 'super', name: 'The Quahog', step: 20, price: 15000, pace: 1, says: 'Low, wide and the fastest thing on the 401.',
		tune: F({ top: 58, engine: 18500, grip: 2.6, down: 1.1, hx: 0.95, track: 0.9 }), look: F({ kind: 'car', colour: '#f2f2f2', low: true, shape: 'supra' }) }),
]);
export const GEAR = F([
	F({ id: 'hotbag', name: 'Hot Bag', step: 2, price: 80, warm: 1.25, says: 'Food stays warm: an order goes Slow, and is cancelled, a quarter later.' }),
	F({ id: 'mount', name: 'Phone Mount', step: 4, price: 150, stack: true, says: 'Accept a second order while you carry the first.' }),
	F({ id: 'cords', name: 'Bungee Cords', step: 7, price: 300, spill: 0.5, says: 'A crash spills half the tip, not all of it.' }),
]);
const ALL = [...VEHICLES, ...GEAR];
export const itemOf = (id) => ALL.find((i) => i.id === id) || null;
const isGear = (item) => GEAR.includes(item);
const has = (save, item) => (isGear(item) ? save.gear : save.owned).includes(item.id);
export const rankName = (step) => RANKS[Math.floor(step / 3)] + ' ' + (step % 3 + 1);

export const rideOf = (save) => VEHICLES.find((v) => v.id === save.ride && save.owned.includes(v.id)) || itemOf('hatch');
export function gearOf(save) {
	const g = { warm: 1, stack: false, spill: 1, pace: rideOf(save).pace };
	for (const item of GEAR) if (save.gear.includes(item.id)) { if (item.warm) g.warm = item.warm; if (item.stack) g.stack = true; if (item.spill != null) g.spill = item.spill; }
	return g;
}
/** The shop's rows, in the order shown: vehicles from slowest to fastest, then gear. */
export function shopFor(save) {
	const step = rankOf(save.xp).step;
	return ALL.map((item) => {
		const kind = isGear(item) ? 'gear' : 'vehicle';
		const state = has(save, item) ? (kind === 'vehicle' && rideOf(save) === item ? 'riding' : 'owned') : step < item.step ? 'locked' : save.cash < item.price ? 'poor' : 'buy';
		return { item, kind, state, needs: state === 'locked' ? rankName(item.step) : '' };
	});
}
export function buy(save, id) {
	const item = itemOf(id);
	if (!item) return { ok: false, save, why: 'No such thing' };
	if (has(save, item)) return { ok: false, save, why: 'You have it' };
	if (rankOf(save.xp).step < item.step) return { ok: false, save, why: 'Needs ' + rankName(item.step) };
	if (save.cash < item.price) return { ok: false, save, why: 'Not enough money' };
	const next = { ...save, cash: save.cash - item.price, owned: save.owned.slice(), gear: save.gear.slice() };
	if (isGear(item)) next.gear.push(id); else { next.owned.push(id); next.ride = id; }   // (a vehicle just bought is the one ridden tomorrow)
	return { ok: true, save: next, why: '' };
}
export function use(save, id) {
	const item = itemOf(id);
	if (!item || isGear(item) || !save.owned.includes(id)) return { ok: false, save, why: 'Not yours' };
	return { ok: true, save: { ...save, ride: id }, why: '' };
}
