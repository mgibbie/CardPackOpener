// descent/js/camp.js — what the camp keeps between runs. (Plans/DESCENT_PLAN.md sections 7 and 13.)
//
//   localStorage 'magepunk_descent_camp_v1' = { v, seen: { <codex id>: 1 }, runs, wins, best: { gold, level },
//                                             chars: [0, ...] who waits at camp (crew.js), char: who you play,
//                                             dig: { gold, pots, open } the digger's work (below) }
//
// THE DIGGER (section 7): the gold of every run that ends goes into the digger's fund. A tunnel opens when the fund
// covers its cost AND an unbroken pot has been carried down into its area (engine.js s.brought). First the tunnel to
// the second area (15,000 gold), then the one to the Vaults (30,000). pots and open are bits: 1 the second area, 2 the third.
//
// Safety (section 13): every write first moves what was there to '..._prev_v1'; a save from a NEWER format is refused
// (it is left exactly as it is, and this visit keeps its camp in memory only); a save that does not parse is moved to
// '..._prev_v1' and never thrown away. Fields a newer version of this file adds are filled with their defaults.
export const CAMP_KEY = 'magepunk_descent_camp_v1', CAMP_PREV = 'magepunk_descent_camp_prev_v1', CAMP_FORMAT = 1;
export const DIG = Object.freeze({ COST: [15000, 30000] });

export const blankCamp = () => ({ v: CAMP_FORMAT, seen: {}, runs: 0, wins: 0, best: { gold: 0, level: 0, short: 0 }, chars: [0], char: 0, dig: { gold: 0, pots: 0, open: 0 } });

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
	const dg = j.dig && typeof j.dig === 'object' ? j.dig : {}, dig = { gold: num(dg.gold), pots: num(dg.pots) & 3, open: num(dg.open) & 3 };
	return { camp: { ...b, chars, char, dig, seen, runs: num(j.runs), wins: num(j.wins), best: { gold: num(j.best && j.best.gold), level: num(j.best && j.best.level), short: num(j.best && j.best.short) } }, frozen: false };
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
	if (r.short) { if (r.gold > camp.best.short) camp.best.short = r.gold; return; }   // a tunnel run has its own best
	if (r.gold > camp.best.gold) camp.best.gold = r.gold;
	if (r.level > camp.best.level) camp.best.level = r.level;
}
/** A run has ended: its gold goes to the digger, and what it carried down is noted. -> the tunnels this opened ([1], [2], [1, 2] or []) */
export function digWith(camp, r) {
	const d = camp.dig, opened = [];
	d.gold += Math.max(0, Math.floor(r.gold || 0)); d.pots |= (r.brought || 0) & 3;
	if (!(d.open & 1) && (d.pots & 1) && d.gold >= DIG.COST[0]) { d.open |= 1; d.gold -= DIG.COST[0]; opened.push(1); }
	if ((d.open & 1) && !(d.open & 2) && (d.pots & 2) && d.gold >= DIG.COST[1]) { d.open |= 2; d.gold -= DIG.COST[1]; opened.push(2); }
	return opened;
}
/** What the digger says about the next tunnel: { n: 1 | 2, gold, cost, pot } | null when both are open. */
export function digNext(camp) {
	const d = camp.dig, n = !(d.open & 1) ? 1 : !(d.open & 2) ? 2 : 0;
	return n ? { n, gold: Math.min(d.gold, DIG.COST[n - 1]), cost: DIG.COST[n - 1], pot: !!(d.pots & n) } : null;
}
