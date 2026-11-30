// descent/js/camp.js — what the camp keeps between runs. (Plans/DESCENT_PLAN.md sections 7 and 13.)
//
//   localStorage 'magepunk_descent_camp_v1' = { v, seen: { <codex id>: 1 }, runs, wins, best: { gold, level },
//                                             chars: [0, ...] who waits at camp (crew.js), char: who you play }
//
// Safety (section 13): every write first moves what was there to '..._prev_v1'; a save from a NEWER format is refused
// (it is left exactly as it is, and this visit keeps its camp in memory only); a save that does not parse is moved to
// '..._prev_v1' and never thrown away. Fields a newer version of this file adds are filled with their defaults.
export const CAMP_KEY = 'magepunk_descent_camp_v1', CAMP_PREV = 'magepunk_descent_camp_prev_v1', CAMP_FORMAT = 1;

export const blankCamp = () => ({ v: CAMP_FORMAT, seen: {}, runs: 0, wins: 0, best: { gold: 0, level: 0 }, chars: [0], char: 0 });

/** store: { get(key), set(key, text) }. -> { camp, frozen }   frozen: this camp must not be written (a newer save is there) */
export function loadCamp(store) {
	const raw = store.get(CAMP_KEY);
	if (!raw) return { camp: blankCamp(), frozen: false };
	let j = null;
	try { j = JSON.parse(raw); } catch (e) { j = null; }
	if (!j || typeof j !== 'object' || typeof j.v !== 'number') { store.set(CAMP_PREV, raw); return { camp: blankCamp(), frozen: false }; }
	if (j.v > CAMP_FORMAT) return { camp: blankCamp(), frozen: true };
	const b = blankCamp(), seen = {};
	if (j.seen && typeof j.seen === 'object') for (const k of Object.keys(j.seen)) if (j.seen[k]) seen[k] = 1;
	const num = (v) => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
	const chars = [0];
	if (Array.isArray(j.chars)) for (const c of j.chars) if (Number.isInteger(c) && c >= 1 && c <= 3 && !chars.includes(c)) chars.push(c);
	const char = chars.includes(j.char) ? j.char : 0;
	return { camp: { ...b, chars, char, seen, runs: num(j.runs), wins: num(j.wins), best: { gold: num(j.best && j.best.gold), level: num(j.best && j.best.level) } }, frozen: false };
}
export function saveCamp(store, camp) {
	const text = JSON.stringify(camp), old = store.get(CAMP_KEY);
	if (old === text) return true;
	if (old) store.set(CAMP_PREV, old);
	return store.set(CAMP_KEY, text);
}
/** A run has ended (finished or abandoned): the camp's tallies. */
export function countRun(camp, r) {
	camp.runs++;
	if (r.won) camp.wins++;
	if (r.gold > camp.best.gold) camp.best.gold = r.gold;
	if (r.level > camp.best.level) camp.best.level = r.level;
}
