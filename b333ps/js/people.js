// b333ps/js/people.js — the people who order. (Owner, 2026-12-03: "generic character models to be the orderers ... the
// 10 most common male and female names for people born in 1993 in Rhode Island ... the top 10 most common last names
// in Rhode Island. Use random combinations to make 60 different orderers. They should have a specific address &
// favored restaurants they order from & they should also have a happiness meter that makes them tip more. Each on
// time order increases happiness while late ones lose it.") No DOM, no three.js: orders.js asks this who is ordering,
// city.js draws them (person.js), the phone shows them, and the save keeps how happy each one is (day.js).
//
// THE NAMES. First names: the ten most given to boys, and to girls, born in Rhode Island in 1993, in order (the Social
// Security Administration's names by state; its own "top 5 by state, 1993" page agrees on the first five of each).
// Last names: the ten most common in Rhode Island at the 2010 Census, in order, as usasymbol.com lists them (one
// secondary source: the Census Bureau publishes surnames for the country, not by state).
//
//   roster() -> the 60, the same on every device: [{ id 0..59, first, last, name, sex 'm' | 'f', look, region }]
//       look { skin, hair, style, top, legs, tall, wide, glasses }     how person.js draws them
//       30 men and 30 women; no two share a whole name. They live across the three maps (PEOPLE.LIVE).
//   settle(people, region, plan, P, doorOf) -> the ones who live on this map, each given a home and their favourites:
//       [{ ...person, b (their building), door { x, z }, street, number, address '128 Cross Street', favs [restaurant index ...] }]
//       Nobody lives in Beeps and Maggie's building, and no two in one building.
//   HAPPINESS, 0 to 100 (PEOPLE.START to begin with): moodOf(happy) -> its word; after(happy, rating) -> what it is
//       after an order that came 'Speedy' | 'Normal' (on time: up) or 'Slow' | 'Cancelled' (late: down);
//       tipOf(pay, happy) -> the tip they add to an order that was on time (nothing at 0, PEOPLE.TIP of the pay at 100)
//   readHappy(j) -> { id: happy } cleaned (what a save holds: only the people met, by their number)
//
// Every number here is a first guess: nobody has played with any of it.
import { rng } from './rig.js';

const F = Object.freeze;
export const NAMES = F({
	male: F(['Michael', 'Nicholas', 'Matthew', 'Christopher', 'Ryan', 'Joshua', 'Zachary', 'John', 'Alexander', 'Joseph']),
	female: F(['Ashley', 'Samantha', 'Jessica', 'Sarah', 'Stephanie', 'Emily', 'Nicole', 'Amanda', 'Kayla', 'Victoria']),
	last: F(['Smith', 'Brown', 'Johnson', 'Silva', 'Medeiros', 'Martin', 'Sullivan', 'Williams', 'Anderson', 'Costa']),
});
export const PEOPLE = F({
	N: 60, SEED: 1993,
	LIVE: F({ pawtucket: 30, providence: 18, eastprov: 12 }),   // how many of the 60 live on each map
	FAVS: 3, FAV_ODDS: 0.8,                                     // each has this many favourite restaurants, and orders from one of them this often
	START: 50, MAX: 100,
	AFTER: F({ Speedy: 8, Normal: 3, Slow: -10, Cancelled: -18 }),   // what an order does to their happiness
	TIP: 0.3,                                                   // the share of the order's pay the happiest of them tips
	MOODS: F([[20, 'Fed up'], [40, 'Unhappy'], [60, 'Fine'], [80, 'Happy'], [101, 'Delighted']]),
});
const SKIN = ['#f4d3b3', '#e8bd96', '#d2a074', '#a9744c', '#7d5638', '#5b3d28'], HAIR = ['#2a1d14', '#4a3526', '#7a5a35', '#b88a4a', '#d9c07a', '#a2472b', '#17171a'];
const TOPS = ['#c9584a', '#4a8fc9', '#5aa86a', '#d9a53a', '#8a5ac9', '#e07a9a', '#e8e4da', '#2f3640', '#3d8f8a', '#b9a58a'], LEGS = ['#3b4a63', '#2a2f38', '#6b7280', '#7a5a35', '#40543d'];
export const STYLES = F({ m: F(['short', 'buzz', 'side', 'cap', 'curly']), f: F(['long', 'bob', 'tail', 'bun', 'curly']) });
const quarter = (n) => Math.round(n * 4) / 4;

let made = null;
export function roster() {
	if (made) return made;
	const r = rng(PEOPLE.SEED), pick = (list) => list[Math.floor(r() * list.length)], used = new Set(), out = [];
	// which map each lives on: the first 30 numbers are not all Pawtucket's; the maps are dealt through the list
	const maps = []; for (const [id, n] of Object.entries(PEOPLE.LIVE)) for (let i = 0; i < n; i++) maps.push(id);
	for (let i = maps.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [maps[i], maps[j]] = [maps[j], maps[i]]; }
	for (let id = 0; id < PEOPLE.N; id++) {
		const sex = id % 2 ? 'f' : 'm';
		let first = '', last = '';
		do { first = pick(sex === 'm' ? NAMES.male : NAMES.female); last = pick(NAMES.last); } while (used.has(first + ' ' + last));
		used.add(first + ' ' + last);
		const look = F({ skin: pick(SKIN), hair: pick(HAIR), style: pick(STYLES[sex]), top: pick(TOPS), legs: pick(LEGS), tall: 0.93 + r() * 0.14, wide: 0.9 + r() * 0.28, glasses: r() < 0.15, skirt: sex === 'f' && r() < 0.3 });
		out.push(F({ id, first, last, name: first + ' ' + last, sex, look, region: maps[id] }));
	}
	made = F(out);
	return made;
}

/** The people of this map, each in a home of their own, with the restaurants they like. */
export function settle(people, region, plan, P, doorOf) {
	const B = plan.buildings, r = rng(PEOPLE.SEED + 7 * region.length + region.charCodeAt(0)), mine = people.filter((p) => p.region === region), taken = new Set([P.home.b]), out = [];
	const homes = P.homes.filter((b) => B[b].street);
	for (const p of mine) {
		let b = -1;
		for (let tries = 0; tries < 400 && b < 0; tries++) { const c = homes[Math.floor(r() * homes.length)]; if (c != null && !taken.has(c)) b = c; }
		if (b < 0) b = P.homes.find((c) => !taken.has(c));
		if (b == null || b < 0) break;
		taken.add(b);
		const door = doorOf(B[b]), street = B[b].street || 'a side street';
		// a number on the street: by how far along the map the house is, so neighbours' numbers run in order; odd one side
		const number = 2 * Math.floor((Math.abs(B[b].x * 0.37 + B[b].z * 0.61) % 240) + 4) + (Math.sin(B[b].yaw) + Math.cos(B[b].yaw) > 0 ? 1 : 0);
		// favourites: a fair drive away (as an order is), the nearest of those first in line, picked with some chance
		const far = (q) => Math.hypot(q.door.x - door.x, q.door.z - door.z), fair = P.restaurants.map((q, i) => i).filter((i) => far(P.restaurants[i]) > 160 && far(P.restaurants[i]) < 650);
		const pool = (fair.length >= PEOPLE.FAVS ? fair : P.restaurants.map((q, i) => i)).slice(), favs = [];
		while (favs.length < PEOPLE.FAVS && pool.length) favs.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
		out.push(F({ ...p, b, door, street, number, address: number + ' ' + street, favs: F(favs) }));
	}
	return out;
}

export const moodOf = (happy) => PEOPLE.MOODS.find(([under]) => happy < under)[1];
export const after = (happy, rating) => Math.max(0, Math.min(PEOPLE.MAX, Math.round((Number.isFinite(happy) ? happy : PEOPLE.START) + (PEOPLE.AFTER[rating] || 0))));
export const tipOf = (pay, happy) => quarter(Math.max(0, pay) * PEOPLE.TIP * Math.max(0, Math.min(PEOPLE.MAX, happy)) / PEOPLE.MAX);
export function readHappy(j) {
	const out = {};
	if (!j || typeof j !== 'object' || Array.isArray(j)) return out;
	for (const k of Object.keys(j).slice(0, 200)) { const id = Number(k), v = j[k]; if (Number.isInteger(id) && id >= 0 && id < PEOPLE.N && String(id) === k && Number.isFinite(v)) out[id] = Math.max(0, Math.min(PEOPLE.MAX, Math.round(v))); }
	return out;
}
