// flatlands/js/marks.js — Flatlands' milestones: what stars are paid for. (Plans/FLATLANDS_PLAN.md section 10:
// "Stars are paid for milestones once per account. Coins are in-world money only.")
//
// Shared by the rules (engine.js notes a milestone in s.marks when a world reaches it), the page (main.js pays its
// stars) and the server (server/mp.mjs keeps which ones an account has been paid for: `fl:<user>:marks`).
// No imports: the server bundles this file alone.
export const MARKS = Object.freeze({
	home: Object.freeze({ name: 'A home with someone in it', stars: 10 }),
	ashen: Object.freeze({ name: 'The Ashen Depths reached', stars: 20 }),
	hart: Object.freeze({ name: 'The Bramble Hart beaten', stars: 40 }),
	blight: Object.freeze({ name: 'The Blight Heart beaten', stars: 40 }),
	wyrm: Object.freeze({ name: 'The Ashen Wyrm slain', stars: 40 }),
	turning: Object.freeze({ name: 'The Turning', stars: 60 }),
	warband: Object.freeze({ name: 'The Raider Warband broken', stars: 30 }),
});
/** A list of milestone keys, checked: only real ones, each once, in order. */
export const cleanMarks = (list) => [...new Set((Array.isArray(list) ? list : []).filter((k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(MARKS, k)))].sort();
/** Folds `mine` into what is `stored`: -> { marks: all of them, added: those that were not there } */
export function addMarks(stored, mine) {
	const have = cleanMarks(stored), added = cleanMarks(mine).filter((k) => !have.includes(k));
	return { marks: [...have, ...added].sort(), added };
}
export const starsFor = (keys) => cleanMarks(keys).reduce((n, k) => n + MARKS[k].stars, 0);
