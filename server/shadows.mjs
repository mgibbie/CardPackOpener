// SHADOW CIRCUIT's shadows (server/mp.mjs routes every `shadows-*` action here).
//
// Shadow Circuit (/shadowcircuit/) is a single-player auto-battler: at each level a player picks 1 of 3 teams to fight,
// teams other players fielded at the same level of their own runs. This keeps those teams.
//
//   (a unit may hold an item: { r, lv, it }, stored [r, lv, it])
//   shadows-fight { v, w, team: [{ r, lv }], tr: [n], tn: [n] }  ->  { foes: [{ team: [{ r, lv }], tr: [n], tn: [n], by: username }] }
//     v: the game's format (its roster and rules: a unit is a place in a roster and a trainer a place in a list, so teams
//        of different formats never meet); w: the levels the caller has won so far (0..23); team: the 1 to 10 monsters
//        they are about to field; tr: their trainers (up to 5, each its place in the game's list); tn: the number each
//        trainer carries into the fight (0 to 63, one per trainer: a count its rule reads. None given: all 0).
//     The caller is handed up to 3 teams OTHER players fielded at the same level (fewer, or none, when there are not
//     that many yet: the page fills the choice with its own house teams), and their own team is kept for the players
//     who come after.
//
// Rows (one per (v, w), an exact key, a compare-and-set on `rev`, retried):
//   shadows:<v>:<w>   { rev, list: [{ u: username, team: [[r, lv]], tr: [n], tn: [n], at }] }   the last SHADOWS.KEEP teams, one per player
// Swept 120 days after its last write (GC_TABLE in mp.mjs). A team is only numbers. The page checks them against its own
// roster and trainer list (shadowcircuit/js/engine.js cleanTeam, cleanTrainers) before a fight, so a row can never make
// a page fight something that is not a team.
export const SHADOWS = Object.freeze({ KEEP: 24, GIVE: 3, MAX_W: 23, MAX_TEAM: 10, MAX_R: 4095, MAX_LV: 3, MAX_V: 99, MAX_TR: 5, MAX_TR_ID: 63 });
const int = (x, lo, hi) => Number.isInteger(x) && x >= lo && x <= hi;
/** [{r, lv, it?}] -> [[r, lv]] ([r, lv, it] for a unit that holds an item: its place in the game's list, 0 to 31) when it is 1 to 10 units in range, else null. */
export function packTeam(t) {
	if (!Array.isArray(t) || t.length < 1 || t.length > SHADOWS.MAX_TEAM) return null;
	const out = [];
	for (const u of t) { if (!u || !int(u.r, 0, SHADOWS.MAX_R) || !int(u.lv, 1, SHADOWS.MAX_LV) || (u.it != null && !int(u.it, 0, 31))) return null; out.push(u.it != null ? [u.r, u.lv, u.it] : [u.r, u.lv]); }
	return out;
}
/** A list of trainers: up to 5 numbers in range, none twice (nothing given: none). null when it is not one. */
export function packTrainers(t) {
	if (t == null) return [];
	if (!Array.isArray(t) || t.length > SHADOWS.MAX_TR || !t.every((n) => int(n, 0, SHADOWS.MAX_TR_ID)) || new Set(t).size !== t.length) return null;
	return t.slice();
}
/** Those trainers' numbers: one from 0 to 63 for each (nothing given: all 0). null when they are not that. */
export function packNums(t, count) {
	if (t == null) return Array(count).fill(0);
	if (!Array.isArray(t) || t.length !== count || !t.every((n) => int(n, 0, 63))) return null;
	return t.slice();
}
const unpack = (t) => (Array.isArray(t) && t.length >= 1 && t.length <= SHADOWS.MAX_TEAM && t.every((u) => Array.isArray(u) && int(u[0], 0, SHADOWS.MAX_R) && int(u[1], 1, SHADOWS.MAX_LV) && (u[2] == null || int(u[2], 0, 31))) ? t.map((u) => (u[2] != null ? { r: u[0], lv: u[1], it: u[2] } : { r: u[0], lv: u[1] })) : null);

export async function handleShadows({ action, body, store, username, json, now, rnd }) {
	if (action !== 'shadows-fight') return json({ error: 'unknown action' }, 400);
	if (!username) return json({ error: 'not logged in' }, 401);
	const v = body.v, w = body.w, team = packTeam(body.team), tr = packTrainers(body.tr), tn = tr ? packNums(body.tn, tr.length) : null;
	if (!int(v, 1, SHADOWS.MAX_V)) return json({ error: 'no such format' }, 400);
	if (!int(w, 0, SHADOWS.MAX_W)) return json({ error: 'no such level' }, 400);
	if (!team || !tr || !tn) return json({ error: 'that is not a team' }, 400);
	const key = 'shadows:' + v + ':' + w;
	let foes = [];
	for (let tries = 0; tries < 4; tries++) {
		const row = await store.get(key);
		const list = row && Array.isArray(row.list) ? row.list.filter((g) => g && typeof g.u === 'string' && unpack(g.team) && packTrainers(g.tr)) : [];
		if (!tries) {   // (the opponents are chosen once: a retry only re-files the caller's own team)
			const others = list.filter((g) => g.u !== username);
			for (let i = 0; i < SHADOWS.GIVE && others.length; i++) { const g = others.splice(Math.floor(rnd() * others.length), 1)[0]; const gtr = packTrainers(g.tr); foes.push({ team: unpack(g.team), tr: gtr, tn: packNums(g.tn, gtr.length) || Array(gtr.length).fill(0), by: g.u }); }
		}
		const next = list.filter((g) => g.u !== username);
		next.push({ u: username, team, tr, tn, at: now });
		const rev = (row && row.rev) | 0;
		if (await store.setIfRev(key, { rev: rev + 1, list: next.slice(-SHADOWS.KEEP) }, rev)) break;
	}
	return json({ ok: true, foes });
}
