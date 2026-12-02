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
	// (stage 6. pay: this place's orders pay that many times the usual: the fancy order with the big tip)
	providence: [
		{ name: 'Olneyville New York System', kind: 'wieners', colour: '#c8102e' },
		{ name: 'Haven Brothers', kind: 'diner', colour: '#9aa3ad' },
		{ name: 'Caserta Pizzeria', kind: 'pizza', colour: '#1f6e43' },
		{ name: "Angelo's", kind: 'italian', colour: '#8a1c1c' },
		{ name: "Antonio's Pizza", kind: 'pizza', colour: '#b3261e' },
		{ name: 'East Side Pockets', kind: 'falafel', colour: '#2a7f62' },
		{ name: "Baja's", kind: 'tacos', colour: '#e07b00' },
		{ name: "Harry's Bar & Burger", kind: 'burgers', colour: '#22262b' },
		{ name: 'PVDonuts', kind: 'donuts', colour: '#e75480' },
		{ name: 'Knead Doughnuts', kind: 'donuts', colour: '#3d3d3d' },
		{ name: 'Seven Stars Bakery', kind: 'bakery', colour: '#6b4a2b' },
		{ name: 'Den Den Korean Fried Chicken', kind: 'chicken', colour: '#d6452b' },
		{ name: 'Kabob and Curry', kind: 'curry', colour: '#b5651d' },
		{ name: "Wes' Rib House", kind: 'ribs', colour: '#5a2d0c' },
		{ name: 'Al Forno', kind: 'fancy', colour: '#2b2b2b', pay: 2.5 },
	],
	eastprov: [
		{ name: 'Madeira', kind: 'portuguese', colour: '#006a4e' },
		{ name: 'O Dinis', kind: 'portuguese', colour: '#a4161a' },
		{ name: "Uncle Tony's Pizza", kind: 'pizza', colour: '#c1121f' },
		{ name: "Miller's Roast Beef", kind: 'roast beef', colour: '#7f4f24' },
		{ name: "Chelo's", kind: 'diner', colour: '#1d3557' },
		{ name: 'Avenue N', kind: 'fancy', colour: '#343a40', pay: 2 },
	],
});
/** What a kind of place sends out (a line for the phone and the dashboard). */
export const FARE = Object.freeze({ coffee: 'an iced coffee and a dozen donuts', burgers: 'two burgers and fries', tacos: 'a box of tacos', chicken: 'a bucket of chicken', burritos: 'a burrito bowl', pizza: 'a large pizza', 'ice cream': 'an Awful Awful', diner: 'a breakfast special', brewery: 'a growler and pretzels',
	wieners: 'three all the way and a coffee milk', italian: 'a tray of baked ziti', falafel: 'two falafel pockets', donuts: 'a box of fancy doughnuts', bakery: 'a loaf and six croissants', curry: 'a chicken tikka masala', ribs: 'a rack of ribs', fancy: 'a grilled pizza and a baked pasta, on real plates somehow', portuguese: 'a shrimp Mozambique', 'roast beef': 'a large roast beef with sauce' });
