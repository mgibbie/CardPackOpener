// bbprefs.mjs — A PLAYER'S BUBBLEBOP MODS MENU, kept on the account (owner, 2026-12-11: "on your account"): which mods
// are on, whether Pages are on, and the single jokers and consumables switched off inside a mod. Each new run begins
// with these; a run in progress keeps what it began with (its record says).
//   POST { action: 'bubblebop-prefs' }                -> { prefs }          (null: never saved; the page uses its defaults)
//   POST { action: 'bubblebop-prefs', set: {...} }    -> { prefs }          (the whole menu, replaced)
// One row an account, `bbprefs:<user>`: { v: 1, pages, mods: [id], off: { <mod id>: [card key] }, deck, unlimitedEnergy, at }. A choice is no
// secret and earns nothing, so the last save wins. It is cleaned on the way in: nothing here is trusted by a run (a run's
// own record names its mods, and a modded run is practice: server/starpay.mjs).
const ID = /^[a-z0-9_]{1,24}$/, KEY = /^[A-Za-z0-9_]{1,64}$/;
export const MAX_MODS = 40, MAX_OFF = 4000;

/** The menu as it is kept: only what a menu holds, within its sizes. */
export function clean(p) {
	const o = p && typeof p === 'object' ? p : {};
	const mods = [...new Set((Array.isArray(o.mods) ? o.mods : []).filter((m) => typeof m === 'string' && ID.test(m)))].slice(0, MAX_MODS);
	const off = {}; let n = 0;
	for (const [m, keys] of Object.entries(o.off && typeof o.off === 'object' ? o.off : {})) {
		if (!ID.test(m) || !Array.isArray(keys)) continue;
		const ks = [...new Set(keys.filter((k) => typeof k === 'string' && KEY.test(k)))].slice(0, Math.max(0, MAX_OFF - n));
		if (ks.length) { off[m] = ks; n += ks.length; }
	}
	// (the deck new runs are played on; the Red Deck unless one is named. A run's own record names its deck.)
	const deck = typeof o.deck === 'string' && /^b_[a-z0-9_]{1,40}$/.test(o.deck) ? o.deck : 'b_red';
	// (Pokermon's Unlimited Energy for runs with Pokermon on: owner, 2026-12-12. Off unless it is plainly on.)
	return { v: 1, pages: o.pages !== false, mods, off, deck, unlimitedEnergy: o.unlimitedEnergy === true };
}

export async function handleBbprefs({ action, body, store, username, json, now }) {
	if (!username) return json({ error: 'not logged in' }, 401);
	if (action !== 'bubblebop-prefs') return json({ error: 'unknown action' }, 400);
	const key = 'bbprefs:' + username;
	if (body && body.set !== undefined) {
		const row = { ...clean(body.set), at: now };
		await store.setJSON(key, row);
		return json({ prefs: row });
	}
	const cur = await store.get(key);
	return json({ prefs: cur ? { ...clean(cur), at: cur.at || 0 } : null });
}
