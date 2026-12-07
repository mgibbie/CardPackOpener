// b333ps/js/day.js — the day's end: what it came to, the rank it earned, and the save. (Plans/B333PS_SIMULATOR_PLAN.md
// sections 2 and 6: "Home ends the day: you sleep, rank is awarded and the game saves.") No DOM, no three.js.
//
//   summarise(O, home, sold) -> { orders, cancelled, earned, bonus, fines, tickets, total, xp, mood, rating }      the day, for its screen
//       (tickets, stage 7: fines come off the day's total; Maggie's bonus is on what was earned, not on what was left)
//   rankOf(xp) -> { step (0 .. 23), name, tier (1 .. 3), into, need, top }                   24 steps: 8 ranks of 3
//   loadSave(text) -> a save (a fresh one if the text is missing or not one of ours)
//   readSave(object) -> a save, or null if it is not one of ours      furtherSave(a, b) -> is a further on than b
//       (stage 9: the account keeps the career too. server/mp.mjs reads a save with readSave, and keeps the further)
//   sleep(save, summary, stars, people, bag) -> the next save (the old one is not touched). bag { inv, boot }: what he
//       has at the day's end (inventory.js); without one, what the save had
//
// The save holds dollars, and what Beeps owns (garage.js: owned vehicles, the one ridden, gear). Banking the day as
// stars: the owner set the rate on 2026-12-02 ($10 of the day is one star: starsFor). Crediting them to the account is
// stage 9; nothing here touches the site's stars.
export const RANKS = Object.freeze(['New Driver', 'Regular', 'Reliable', 'Hustler', 'Pro', 'Top Dasher', 'Local Legend', 'King of the 401']);
import { readHappy } from './people.js';
import { INV, readHold } from './inventory.js';
import { readGrow, freshGrow } from './grow.js';
import { readDeals, freshDeals } from './deals.js';
import { readOps, freshOps } from './ops.js';
import { readSongs } from './songs.js';   // (the songs he has recorded, by which they are: stage 17)   // (his customers and their orders: stage 14)   // (the pots at home, and what is in them: stage 13)   // (what he carries and what is in the boot: Plans/B333PS_HUSTLE_PLAN.md stage 11)

export const DAY = Object.freeze({
	XP: Object.freeze({ Speedy: 10, Normal: 6, Slow: 3 }), XP_TIP: 2, XP_HOME: 5, XP_DEAL: 4,      // experience for an order; more with a tip on it; for getting home
	STEP: 40, STEP_MORE: 15,                                                           // experience the first step needs, and how much more each later one does
	BONUS: 0.25,                                                                       // the share of the day's earnings Maggie's mood can add
	MOOD: Object.freeze({ Happy: 1, Annoyed: 0.6, Mad: 0.3, Furious: 0 }),
	CASH_MAX: 999999999,   // the most a save may hold: readSave turns away anything over a billion, so sleeping never banks more
	STAR_DOLLARS: 10,                                                                  // owner, 2026-12-02: $10 of the day banks one star
	VERSION: 1, KEY: 'b333ps_save_v1',
});
const quarter = (n) => Math.round(n * 4) / 4;
export const MOODS = Object.freeze(Object.keys(DAY.MOOD));

/** Experience needed to finish step i (0-based). */
export const stepNeeds = (i) => DAY.STEP + DAY.STEP_MORE * i;
export function rankOf(xp) {
	let step = 0, left = Math.max(0, Math.floor(xp || 0));
	const last = RANKS.length * 3 - 1;
	while (step < last && left >= stepNeeds(step)) { left -= stepNeeds(step); step++; }
	return { step, name: RANKS[Math.floor(step / 3)], tier: step % 3 + 1, into: left, need: stepNeeds(step), top: step === last };
}
/** The day, added up. home: what handing Maggie her order returned ({ mood }), or null if the day is not over. */
export function summarise(O, home, sold = 0) {
	const mood = home ? home.mood : null, earned = O.earned;
	const bonus = mood && earned > 0 ? quarter(earned * DAY.BONUS * DAY.MOOD[mood]) : 0;
	let xp = (home ? DAY.XP_HOME : 0) + DAY.XP_DEAL * (Number.isInteger(sold) && sold > 0 ? Math.min(sold, 999) : 0);   // (sold: the orders he handed to his own customers today, deals.js: they count toward his rank too)
	for (const d of O.log) xp += DAY.XP[d.rating] + (d.tip > 0 ? DAY.XP_TIP : 0);
	const fines = O.fines || 0;
	return { orders: O.done, cancelled: O.cancelled, earned, bonus, fines, tickets: O.tickets || 0, total: quarter(earned + bonus - fines), xp, mood, rating: O.rating() };
}
/** The stars a day's total would bank. */
export const starsFor = (total) => Math.max(0, Math.floor((total || 0) / DAY.STAR_DOLLARS));
const ids = (list) => (Array.isArray(list) ? [...new Set(list.filter((s) => typeof s === 'string' && s.length < 24))].slice(0, 40) : []);
export const freshSave = () => ({ v: DAY.VERSION, day: 1, cash: 0, xp: 0, delivered: 0, stars: [], owned: ['hatch'], ride: 'hatch', gear: [], people: {}, inv: [], boot: [], box: [], send: [], posted: { id: '', hold: [] }, took: [], grow: freshGrow(), deal: freshDeals(), ops: freshOps(), cut: 0, songs: [] });
const PARCEL = /^[A-Za-z0-9]{8,24}$/;
export const readPosted = (p) => { const hold = readHold(p && typeof p === 'object' ? p.hold : null, INV.SEND), id = p && typeof p === 'object' && typeof p.id === 'string' && PARCEL.test(p.id) ? p.id : ''; return id && hold.length ? { id, hold } : { id: '', hold: [] }; };
export const readTook = (l) => (Array.isArray(l) ? [...new Set(l.filter((s) => typeof s === 'string' && PARCEL.test(s)))].slice(-40) : []);
/** The parcels as a day slept on leaves them: what he was filling is posted (under `postId`), unless one is still on its way. */
export function parcels(bag, save) {
	const src = bag || save || {}, send = readHold(src.send, INV.SEND), posted = readPosted(src.posted), took = readTook(src.took);
	if (!posted.id && send.length && typeof src.postId === 'string' && PARCEL.test(src.postId)) return { send: [], posted: { id: src.postId, hold: send }, took };
	return { send, posted, took };
}
export function readSave(j) {
	try {
		if (!j || typeof j !== 'object' || j.v !== DAY.VERSION || !Number.isInteger(j.day) || j.day < 1 || j.day > 1e6 || !Number.isFinite(j.cash) || j.cash < 0 || j.cash > 1e9 || !Number.isFinite(j.xp) || j.xp < 0 || j.xp > 1e9 || !Array.isArray(j.stars)) return null;
		return { v: DAY.VERSION, day: j.day, cash: quarter(j.cash), xp: Math.floor(j.xp), delivered: Number.isInteger(j.delivered) && j.delivered >= 0 ? j.delivered : 0, stars: j.stars.filter((s) => Number.isInteger(s) && s >= 1 && s <= 5).slice(-20),
			// (a save from before the garage has none of these: it owns the hatchback, as every save does)
			owned: [...new Set(['hatch', ...ids(j.owned)])], ride: typeof j.ride === 'string' && ids(j.owned).includes(j.ride) ? j.ride : 'hatch', gear: ids(j.gear),
			// (how happy each person he has delivered to is, people.js: a save from before them has none, and they start level)
			people: readHappy(j.people),
			// (the backpack and the boot, inventory.js: a save from before them has neither, and both are empty)
			inv: readHold(j.inv, INV.SLOTS), boot: readHold(j.boot, INV.BOOT), box: readHold(j.box, INV.BOX),   /* (the box at his door, store.js: a save from before it has an empty one) */
			// (his Inventory on the account, server/b3locker.mjs: `send` is the parcel he is still filling; `posted` the one that left
			// with a day slept on, until the account says it has it; `took` the parcels from the account that are in his box)
			send: readHold(j.send, INV.SEND), posted: readPosted(j.posted), took: readTook(j.took),
			// (the pots at home, grow.js: a save from before them has two empty pots)
			grow: readGrow(j.grow),
			// (his customers and what they have asked for, deals.js: a save from before them has none)
			deal: readDeals(j.deal), ops: readOps(j.ops),   /* (the operation, ops.js: a save from before it has none yet) */
			// (songs recorded in the studio, booth.js: a save from before it has none)
			cut: Number.isInteger(j.cut) && j.cut > 0 ? Math.min(9999, j.cut) : 0,
			// (and which songs, songs.js. The count above is from the first days of the studio, when a song was only counted)
			songs: readSongs(j.songs) };
	} catch (e) { return null; }
}
export function loadSave(text) { let j = null; try { j = JSON.parse(text || 'null'); } catch (e) { j = null; } return readSave(j) || freshSave(); }
/** Is save a further on than save b? More experience; then a later day; then more delivered. (Money can go down: it is not asked.) */
export function furtherSave(a, b) { if (!a) return false; if (!b) return true; return a.xp !== b.xp ? a.xp > b.xp : a.day !== b.day ? a.day > b.day : a.delivered > b.delivered; }
/** Sleeping: the day's money and experience are kept, and it is the next day. */
export function sleep(save, sum, stars, people, bag) {
	return { v: DAY.VERSION, day: save.day + 1, cash: quarter(Math.min(DAY.CASH_MAX, Math.max(0, save.cash + sum.total - Math.max(0, (bag && bag.spent) || 0) + Math.max(0, (bag && bag.made) || 0)))),   /* (spent: what he paid in the shops today, shops.js) */ xp: save.xp + sum.xp, delivered: save.delivered + sum.orders, stars: (stars || []).slice(-20), owned: (save.owned || ['hatch']).slice(), ride: save.ride || 'hatch', gear: (save.gear || []).slice(), people: readHappy({ ...(save.people || {}), ...(people || {}) }), inv: readHold((bag || save).inv, INV.SLOTS), boot: readHold((bag || save).boot, INV.BOOT), box: readHold((bag || save).box, INV.BOX), ...parcels(bag, save), grow: readGrow((bag && bag.grow) || save.grow), deal: readDeals((bag && bag.deal) || save.deal), ops: readOps((bag && bag.ops) || save.ops), cut: Math.max(save.cut || 0, bag && Number.isInteger(bag.cut) && bag.cut > 0 ? Math.min(9999, bag.cut) : 0), songs: readSongs([...(save.songs || []), ...((bag && bag.songs) || [])]) };
}
