// SHADOW CIRCUIT's shadows (server/mp.mjs routes every `shadows-*` action here).
//
// Shadow Circuit (/shadowcircuit/) is a single-player auto-battler: each round a player fights the team another player
// fielded at the same point of their own run. This keeps those teams.
//
//   shadows-fight { v, w, l, team: [{ r, lv }] }  ->  { foe: [{ r, lv }] | null, by: username | '' }
//     v: the roster the page plays with (a unit is a place in that roster, so teams of different rosters never meet)
//     w, l: the fights the caller has won and lost so far (0..7, 0..2); team: the 1 to 5 monsters they are about to
//     field. The caller is handed a team someone ELSE fielded at the same (w, l) (null when there is none yet: the page
//     then fights its own house team), and their own team is kept for the players who come after.
//
// Rows (one per (w, l), an exact key, a compare-and-set on `rev`, retried):
//   shadows:<v>:<w>:<l>   { rev, list: [{ u: username, team: [[r, lv]], at }] }   the last SHADOWS.KEEP teams, one per player
// Swept 120 days after its last write (GC_TABLE in mp.mjs). A team is only numbers: a monster's place in the game's
// roster and its level. The page checks them against its own roster (shadowcircuit/js/engine.js cleanTeam) before a
// fight, so a row can never make a page fight something that is not a team.
export const SHADOWS = Object.freeze({ KEEP: 24, MAX_W: 7, MAX_L: 2, MAX_TEAM: 5, MAX_R: 4095, MAX_LV: 3, MAX_V: 99 });
const int = (x, lo, hi) => Number.isInteger(x) && x >= lo && x <= hi;
/** [{r, lv}] -> [[r, lv]] when it is 1 to 5 units in range, else null. */
export function packTeam(t) {
	if (!Array.isArray(t) || t.length < 1 || t.length > SHADOWS.MAX_TEAM) return null;
	const out = [];
	for (const u of t) { if (!u || !int(u.r, 0, SHADOWS.MAX_R) || !int(u.lv, 1, SHADOWS.MAX_LV)) return null; out.push([u.r, u.lv]); }
	return out;
}
const unpack = (t) => (Array.isArray(t) && t.length >= 1 && t.length <= SHADOWS.MAX_TEAM && t.every((u) => Array.isArray(u) && int(u[0], 0, SHADOWS.MAX_R) && int(u[1], 1, SHADOWS.MAX_LV)) ? t.map((u) => ({ r: u[0], lv: u[1] })) : null);

export async function handleShadows({ action, body, store, username, json, now, rnd }) {
	if (action !== 'shadows-fight') return json({ error: 'unknown action' }, 400);
	if (!username) return json({ error: 'not logged in' }, 401);
	const v = body.v, w = body.w, l = body.l, team = packTeam(body.team);
	if (!int(v, 1, SHADOWS.MAX_V)) return json({ error: 'no such roster' }, 400);
	if (!int(w, 0, SHADOWS.MAX_W) || !int(l, 0, SHADOWS.MAX_L)) return json({ error: 'no such point of a run' }, 400);
	if (!team) return json({ error: 'that is not a team' }, 400);
	const key = 'shadows:' + v + ':' + w + ':' + l;
	let foe = null, by = '';
	for (let tries = 0; tries < 4; tries++) {
		const row = await store.get(key);
		const list = row && Array.isArray(row.list) ? row.list.filter((g) => g && typeof g.u === 'string' && unpack(g.team)) : [];
		if (!tries) {   // (the opponent is chosen once: a retry only re-files the caller's own team)
			const others = list.filter((g) => g.u !== username);
			if (others.length) { const g = others[Math.floor(rnd() * others.length)]; foe = unpack(g.team); by = g.u; }
		}
		const next = list.filter((g) => g.u !== username);
		next.push({ u: username, team, at: now });
		const rev = (row && row.rev) | 0;
		if (await store.setIfRev(key, { rev: rev + 1, list: next.slice(-SHADOWS.KEEP) }, rev)) break;
	}
	return json({ ok: true, foe, by });
}
