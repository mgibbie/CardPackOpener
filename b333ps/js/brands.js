// b333ps/js/brands.js — EVERY real name in the game, in one place. (Plans/B333PS_SIMULATOR_PLAN.md section 12)
//
// The owner chose real names (2026-12-01): the delivery app is Uber Eats and the restaurants are real ones. These
// are other companies' trademarks. So that any of them can be swapped for a name of our own in a minute, no real
// name is written anywhere else in the game's code: everything reads it from here. (Two of them, the Modern Diner
// and The Guild, are also landmarks on the map: those two names are in the road tool's landmark list and the map
// data as well.) Names are shown as plain text on signs
// drawn in our own style; no company's logo artwork is copied.
//
// The lists are the plan's section 14: my draft, written from what I know of the area and not checked against
// today's listings. The owner corrects it on seeing the names in the city.
export const APP = Object.freeze({ name: 'Uber Eats', colour: '#06c167' });

/** kind: what its sign and its order look like. n: how many of them a region has. */
export const CHAINS = Object.freeze([
	{ name: "Dunkin'", kind: 'coffee', n: 3, colour: '#ff671f' },
	{ name: "McDonald's", kind: 'burgers', n: 1, colour: '#da291c' },
	{ name: "Wendy's", kind: 'burgers', n: 1, colour: '#e2203d' },
	{ name: 'Taco Bell', kind: 'tacos', n: 1, colour: '#702082' },
	{ name: 'Popeyes', kind: 'chicken', n: 1, colour: '#f15c22' },
	{ name: 'Chipotle', kind: 'burritos', n: 1, colour: '#a81612' },
	{ name: "Domino's", kind: 'pizza', n: 1, colour: '#006491' },
	{ name: 'Honey Dew Donuts', kind: 'coffee', n: 1, colour: '#f2a900' },
	{ name: 'Newport Creamery', kind: 'ice cream', n: 1, colour: '#1f5aa6' },
]);
/** The places only this region has. at: a landmark of that name on the map (roads data), else it is given a shop. */
export const LOCAL = Object.freeze({
	pawtucket: [
		{ name: 'Modern Diner', kind: 'diner', colour: '#7a1f2b', at: 'Modern Diner' },
		{ name: 'The Guild', kind: 'brewery', colour: '#5e6a73', at: 'The Guild' },
		{ name: "Stanley's Famous Hamburgers", kind: 'burgers', colour: '#b5121b' },
	],
});
/** What a kind of place sends out (a line for the phone and the dashboard). */
export const FARE = Object.freeze({ coffee: 'an iced coffee and a dozen donuts', burgers: 'two burgers and fries', tacos: 'a box of tacos', chicken: 'a bucket of chicken', burritos: 'a burrito bowl', pizza: 'a large pizza', 'ice cream': 'an Awful Awful', diner: 'a breakfast special', brewery: 'a growler and pretzels' });
