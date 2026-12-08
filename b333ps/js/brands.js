// b333ps/js/brands.js — EVERY real name in the game, in one place. (Plans/B333PS_SIMULATOR_PLAN.md section 12)
//
// The owner chose real names (2026-12-01): the delivery app is Uber Eats and the restaurants are real ones. These
// are other companies' trademarks. So that any of them can be swapped for a name of our own in a minute, no real
// name is written anywhere else in the game's code: everything reads it from here. (Two of them, the Modern Diner
// and The Guild, are also landmarks on the map: those two names are in the road tool's landmark list and the map
// data as well.)
// Logos (owner, 2026-12-07: "do the logos"): each place's name board has its mark and its lettering, drawn by hand in
// code after the real one (marks.js); no artwork file is copied. A look's `mark`, `font`, `caps` and `tick` say which.
//
// The lists are the plan's section 14: my draft, written from what I know of the area and not checked against
// today's listings. The owner corrects it on seeing the names in the city.
export const APP = Object.freeze({ name: 'Uber Eats', colour: '#06c167' });

/** look: what its building looks like (fronts.js has the forms) and its name board (marks.js: sign and ink are the
 * board's colours, mark its logo, font its lettering). Drawn by us after the real places.
 * kind: what its order looks like. n: how many of them a region has. */
export const CHAINS = Object.freeze([
	{ name: "Dunkin'", look: { form: 'box', wall: '#f4efe6', trim: '#ff671f', stripe: '#e11383', awning: ['#ff671f', '#e11383'], sign: '#ffffff', ink: '#ff671f', post: '#6b4a32', font: 'round', caps: true, tick: '#e11383' }, kind: 'coffee', n: 3, colour: '#ff671f' },
	{ name: "McDonald's", look: { form: 'mansard', wall: '#b08f6e', trim: '#ffc72c', roof: '#da291c', stripe: '#ffc72c', sign: '#da291c', post: '#f4efe6', mark: 'arches', font: 'plain', ink: '#ffffff' }, kind: 'burgers', n: 1, colour: '#da291c' },
	{ name: "Wendy's", look: { form: 'tower', wall: '#4a4f57', trim: '#6b7079', blade: '#e2203d', stripe: '#e2203d', sign: '#e2203d', post: '#d8dce2', mark: 'pigtails', font: 'script' }, kind: 'burgers', n: 1, colour: '#e2203d' },
	{ name: 'Taco Bell', look: { form: 'mission', wall: '#d9c3a0', roof: '#a8502f', stripe: '#702082', awning: '#702082', sign: '#702082', mark: 'bell', font: 'heavy', caps: true }, kind: 'tacos', n: 1, colour: '#702082' },
	{ name: 'Popeyes', look: { form: 'mission', wall: '#f1e3c6', roof: '#c2451e', stripe: '#f15c22', awning: '#f15c22', shutters: '#1f6e5a', sign: '#f15c22', font: 'heavy', caps: true }, kind: 'chicken', n: 1, colour: '#f15c22' },
	{ name: 'Chipotle', look: { form: 'front', wall: '#8b9096', trim: '#a81612', awning: '', mark: 'pepper', font: 'tall', caps: true, sign: '#f4efe6', ink: '#451400' }, kind: 'burritos', n: 1, colour: '#a81612' },
	{ name: "Domino's", look: { form: 'front', wall: '#f2f4f6', trim: '#e31837', awning: ['#006491', '#e31837'], sign: '#006491', mark: 'tile', font: 'plain' }, kind: 'pizza', n: 1, colour: '#006491' },
	{ name: 'Honey Dew Donuts', look: { form: 'gable', wall: '#f6ecd0', trim: '#f2a900', roof: '#6b4423', awning: ['#f2a900', '#6b4423'], sign: '#f2a900', ink: '#4a2f17', mark: 'donut', frost: '#6b4423', font: 'round' }, kind: 'coffee', n: 1, colour: '#f2a900' },
	{ name: 'Newport Creamery', look: { form: 'gable', cupola: true, wall: '#f4f6f8', trim: '#1f5aa6', roof: '#3d4650', awning: ['#1f5aa6', '#f4f6f8'], sign: '#1f5aa6', mark: 'cone', font: 'serif' }, kind: 'ice cream', n: 1, colour: '#1f5aa6' },
]);
/** The places only this region has. at: a landmark of that name on the map (roads data), else it is given a shop. */
export const LOCAL = Object.freeze({
	pawtucket: [
		{ name: 'Modern Diner', look: { form: 'diner', wall: '#efe2c0', trim: '#7a1f2b', stripe: '#efe2c0', roof: '#cfc6ae', sign: '#7a1f2b', ink: '#efe2c0', font: 'script' }, kind: 'diner', colour: '#7a1f2b', at: 'Modern Diner' },
		{ name: 'The Guild', look: { form: 'mill', body: '#9a4b35', wall: '#2f3338', trim: '#5e6a73', awning: '', sign: '#2f3338', mark: 'mug', font: 'slab', caps: true }, kind: 'brewery', colour: '#5e6a73', at: 'The Guild' },
		{ name: "Stanley's Famous Hamburgers", look: { form: 'box', wall: '#f4f4f0', trim: '#b5121b', stripe: '#f4f4f0', awning: ['#b5121b', '#f4f4f0'], sign: '#b5121b', mark: 'burger', font: 'script' }, kind: 'burgers', colour: '#b5121b' },
	],
	// (stage 6. pay: this place's orders pay that many times the usual: the fancy order with the big tip)
	providence: [
		{ name: 'Olneyville New York System', look: { form: 'front', wall: '#c8102e', trim: '#f4f4f0', awning: '', sign: '#f4f4f0', ink: '#c8102e', font: 'heavy', caps: true }, kind: 'wieners', colour: '#c8102e' },
		{ name: 'Haven Brothers', look: { form: 'diner', wall: '#c9ced4', trim: '#9aa3ad', stripe: '#b3261e', roof: '#dfe3e8', sign: '#9aa3ad', ink: '#1d2024', font: 'slab', caps: true }, kind: 'diner', colour: '#9aa3ad' },
		{ name: 'Caserta Pizzeria', look: { form: 'front', wall: '#f4f1e8', trim: '#1f6e43', awning: ['#1f6e43', '#f4f1e8', '#b3261e'], sign: '#1f6e43', mark: 'slice', font: 'serif' }, kind: 'pizza', colour: '#1f6e43' },
		{ name: "Angelo's", look: { form: 'front', wall: '#6b2a22', trim: '#d9b25a', awning: '#8a1c1c', sign: '#8a1c1c', ink: '#f0d9a8', font: 'script' }, kind: 'italian', colour: '#8a1c1c' },
		{ name: "Antonio's Pizza", look: { form: 'front', wall: '#b3261e', trim: '#f4f1e8', awning: ['#b3261e', '#f4f1e8'], sign: '#b3261e', mark: 'slice', font: 'round' }, kind: 'pizza', colour: '#b3261e' },
		{ name: 'East Side Pockets', look: { form: 'front', wall: '#e9e2cf', trim: '#2a7f62', awning: '#2a7f62', sign: '#2a7f62', font: 'round' }, kind: 'falafel', colour: '#2a7f62' },
		{ name: "Baja's", look: { form: 'front', wall: '#f2c14e', trim: '#e07b00', awning: ['#e07b00', '#2a9d8f'], sign: '#e07b00', font: 'heavy' }, kind: 'tacos', colour: '#e07b00' },
		{ name: "Harry's Bar & Burger", look: { form: 'front', wall: '#22262b', trim: '#d9a53a', awning: '#22262b', sign: '#22262b', ink: '#f0d9a8', mark: 'burger', font: 'slab' }, kind: 'burgers', colour: '#22262b' },
		{ name: 'PVDonuts', look: { form: 'front', wall: '#fbe3ec', trim: '#e75480', awning: ['#e75480', '#ffffff'], sign: '#e75480', mark: 'donut', frost: '#ff8fb3', font: 'round' }, kind: 'donuts', colour: '#e75480' },
		{ name: 'Knead Doughnuts', look: { form: 'front', wall: '#f2f0ea', trim: '#3d3d3d', awning: '', sign: '#3d3d3d', mark: 'donut', frost: '#f2f0ea', font: 'plain', caps: true }, kind: 'donuts', colour: '#3d3d3d' },
		{ name: 'Seven Stars Bakery', look: { form: 'front', wall: '#6b4a2b', trim: '#e9dcc0', awning: '#e9dcc0', sign: '#6b4a2b', ink: '#f0e6cf', mark: 'star', font: 'serif' }, kind: 'bakery', colour: '#6b4a2b' },
		{ name: 'Den Den Korean Fried Chicken', look: { form: 'front', wall: '#2b2b2b', trim: '#d6452b', awning: '#d6452b', sign: '#d6452b', mark: 'drum', font: 'heavy' }, kind: 'chicken', colour: '#d6452b' },
		{ name: 'Kabob and Curry', look: { form: 'front', wall: '#e7c98a', trim: '#b5651d', awning: ['#b5651d', '#7a1f2b'], sign: '#b5651d', mark: 'flame', font: 'serif' }, kind: 'curry', colour: '#b5651d' },
		{ name: "Wes' Rib House", look: { form: 'gable', wall: '#7a4a2a', trim: '#e9dcc0', roof: '#3b2a1e', awning: '', sign: '#5a2d0c', ink: '#f0d9a8', font: 'slab', caps: true }, kind: 'ribs', colour: '#5a2d0c' },
		{ name: 'Al Forno', look: { form: 'mill', body: '#7d4636', wall: '#2b2b2b', trim: '#b8a67a', awning: '', sign: '#2b2b2b', ink: '#e9dcc0', mark: 'flame', font: 'serif' }, kind: 'fancy', colour: '#2b2b2b', pay: 2.5 },
	],
	eastprov: [
		{ name: 'Madeira', look: { form: 'mission', wall: '#f4f1e8', roof: '#b5482a', stripe: '#006a4e', awning: '#006a4e', shutters: '#006a4e', sign: '#006a4e', font: 'serif', caps: true }, kind: 'portuguese', colour: '#006a4e' },
		{ name: 'O Dinis', look: { form: 'mission', wall: '#f7f3e6', roof: '#a4161a', stripe: '#1d3557', awning: '', shutters: '#1d3557', sign: '#a4161a', font: 'serif' }, kind: 'portuguese', colour: '#a4161a' },
		{ name: "Uncle Tony's Pizza", look: { form: 'gable', wall: '#f4f1e8', trim: '#c1121f', roof: '#2f5d3a', awning: ['#c1121f', '#f4f1e8', '#2f5d3a'], sign: '#c1121f', mark: 'slice', font: 'script' }, kind: 'pizza', colour: '#c1121f' },
		{ name: "Miller's Roast Beef", look: { form: 'box', wall: '#e9dcc0', trim: '#7f4f24', stripe: '#f2a900', awning: ['#7f4f24', '#f2a900'], sign: '#7f4f24', ink: '#ffe9a8', font: 'slab' }, kind: 'roast beef', colour: '#7f4f24' },
		{ name: "Chelo's", look: { form: 'gable', cupola: true, wall: '#eef0f2', trim: '#1d3557', roof: '#1d3557', awning: '#1d3557', sign: '#1d3557', font: 'script' }, kind: 'diner', colour: '#1d3557' },
		{ name: 'Avenue N', look: { form: 'mill', body: '#8c4a3a', wall: '#343a40', trim: '#c9a15a', awning: '', sign: '#343a40', font: 'serif', caps: true }, kind: 'fancy', colour: '#343a40', pay: 2 },
	],
});
/** What a kind of place sends out (a line for the phone and the dashboard). */
export const FARE = Object.freeze({ coffee: 'an iced coffee and a dozen donuts', burgers: 'two burgers and fries', tacos: 'a box of tacos', chicken: 'a bucket of chicken', burritos: 'a burrito bowl', pizza: 'a large pizza', 'ice cream': 'an Awful Awful', diner: 'a breakfast special', brewery: 'a growler and pretzels',
	wieners: 'three all the way and a coffee milk', italian: 'a tray of baked ziti', falafel: 'two falafel pockets', donuts: 'a box of fancy doughnuts', bakery: 'a loaf and six croissants', curry: 'a chicken tikka masala', ribs: 'a rack of ribs', fancy: 'a grilled pizza and a baked pasta, on real plates somehow', portuguese: 'a shrimp Mozambique', 'roast beef': 'a large roast beef with sauce' });

/**
 * The name boards of the stores and businesses that are not places to order from (owner, 2026-12-08: "Make sure all
 * the stores & businesses are accurate with proper signage even if they are not restaurants"). Where each one stands
 * and what it is called comes from the map (tools/b333ps_shops.mjs, from OpenStreetMap); this says what the board of
 * a known chain looks like: its colours and its lettering, after the real one, no logo copied. is: the start of its
 * name, in small letters with nothing but letters and digits. Any other place has a board by the kind of place it
 * is (business.js).
 */
const S = (is, sign, ink, font = 'plain', caps = false, tick = '') => Object.freeze({ is: Object.freeze([].concat(is)), look: Object.freeze({ sign, ink, font, caps, ...(tick ? { tick } : {}) }) });
export const SIGNS = Object.freeze([
	S('walgreens', '#ffffff', '#e31837', 'script'), S('cvs', '#cc0000', '#ffffff', 'heavy'), S('riteaid', '#003b7a', '#ffffff', 'heavy', true),
	S('shell', '#fbce07', '#dd1d21', 'heavy'), S('sunoco', '#0054a6', '#ffd200', 'heavy', true), S('gulf', '#f26522', '#0b2a6f', 'heavy'), S('mobil', '#ffffff', '#0c479d', 'heavy'), S('marathon', '#ffffff', '#c8102e', 'heavy', true), S('speedway', '#e4002b', '#ffffff', 'heavy'), S('cumberlandfarms', '#00704a', '#ffffff', 'plain'), S('neon', '#1d1d1f', '#39ff88', 'round'),
	S('citizens', '#00875a', '#ffffff', 'plain'), S('tdbank', '#2a8a2a', '#ffffff', 'heavy'), S('chase', '#117aca', '#ffffff', 'plain', true), S('bankofamerica', '#012169', '#ffffff', 'plain'), S('santander', '#ec0000', '#ffffff', 'plain'), S(['banknewport', 'bankri', 'washingtontrust', 'harborone', 'centreville'], '#12305c', '#ffffff', 'serif'), S(['navigant', 'pawtucketcredit', 'rhodeislandcredit', 'coastal1'], '#0b5c8a', '#ffffff', 'plain'),
	S('starbucks', '#00704a', '#ffffff', 'plain', true), S('burgerking', '#f5ebdc', '#d62300', 'round'), S('littlecaesars', '#ff6000', '#ffffff', 'heavy'), S('kfc', '#a3080c', '#ffffff', 'heavy'), S('subway', '#008c15', '#ffc600', 'heavy', true), S('papagino', '#c8102e', '#ffffff', 'script'), S('fiveguys', '#ffffff', '#da291c', 'heavy', true), S('panera', '#5a6f2c', '#ffffff', 'serif'),
	S('stopandshop', '#5a2d82', '#ffffff', 'heavy'), S('shaws', '#e4002b', '#ffffff', 'heavy'), S('aldi', '#00205b', '#ffffff', 'heavy', true), S('traderjoe', '#ba2228', '#ffffff', 'serif', true), S('wholefoods', '#00674b', '#ffffff', 'serif', true), S('pricerite', '#e31837', '#ffe600', 'heavy'), S('seasons', '#1f6e43', '#ffffff', 'serif'), S('7eleven', '#ffffff', '#008163', 'heavy', true, '#f4811f'),
	S('familydollar', '#e8452c', '#ffffff', 'heavy', true), S('dollartree', '#3a8f3a', '#ffffff', 'heavy', true), S('fivebelow', '#0033a0', '#ffffff', 'round'), S('marshalls', '#002f87', '#ffffff', 'serif'), S('macys', '#ffffff', '#1d1d1f', 'plain'), S('boscov', '#7a1f2b', '#ffffff', 'serif'), S('westelm', '#ffffff', '#1d1d1f', 'plain'),
	S('autozone', '#d52b1e', '#ffffff', 'heavy'), S('advanceauto', '#1d1d1f', '#ffd200', 'heavy'), S('oreilly', '#00843d', '#ffffff', 'heavy'), S('monro', '#ffd200', '#1d1d1f', 'heavy', true), S('harleydavidson', '#1d1d1f', '#f26522', 'slab', true), S('uhaul', '#f26522', '#ffffff', 'heavy', true), S('avis', '#d4002a', '#ffffff', 'heavy', true), S('grieco', '#1d1d1f', '#ffffff', 'plain', true),
	S('tmobile', '#e20074', '#ffffff', 'plain'), S('metrobytmobile', '#46196e', '#ffffff', 'plain'), S('verizon', '#ffffff', '#1d1d1f', 'plain', false, '#cd040b'), S('att', '#00a8e0', '#ffffff', 'plain'), S('boostmobile', '#f47b20', '#ffffff', 'heavy'),
	S('snipes', '#1d1d1f', '#ffffff', 'heavy', true), S('comfortinn', '#f7a800', '#1d1d1f', 'plain'), S(['hilton', 'marriott', 'omni', 'courtyard', 'residenceinn', 'homewood', 'aloft', 'graduate'], '#23272e', '#e9dcc0', 'serif', true),
]);
