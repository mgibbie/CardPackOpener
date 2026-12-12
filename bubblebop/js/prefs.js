// prefs.js — THE PLAYER'S MODS MENU (Plans/BUBBLEBOP_MODS_PLAN.md): which mods are on, whether Pages are on, and the
// single jokers and consumables switched off inside a mod. Kept on the account (server/bbprefs.mjs); a guest's, and a
// copy for a quick start, on the device. Each NEW run begins with these; a run in progress keeps what it began with.
//   get()            the menu as it stands: { pages, mods: [id], off: { <mod id>: [card key] }, deck }
//                    (deck: the deck new runs are played on, picked on the menu; the Red Deck until one is picked)
//                    (unlimitedEnergy: Pokermon's Unlimited Energy, for runs with Pokermon on: owner, 2026-12-12)
//   set(patch)       change it (saved on the device at once, and on the account when signed in)
//   load()           fetch the account's (once, at the page's start): the account's wins over the device's
//   runOpts()        what a new run is begun with (engine.js newGame opts)
import * as MP from '/battlecards/mpmode.js';

const KEY = 'magepunk_bubblebop_mods_v1';
export const DEFAULTS = Object.freeze({ pages: true, mods: [], off: {}, deck: 'b_red', unlimitedEnergy: false });   // (owner, 2026-12-11: Pages are on by default)
const clean = (o) => ({ pages: !o || o.pages !== false, mods: Array.isArray(o && o.mods) ? o.mods.filter((m) => typeof m === 'string') : [], off: o && o.off && typeof o.off === 'object' ? Object.fromEntries(Object.entries(o.off).filter(([, v]) => Array.isArray(v))) : {}, deck: o && typeof o.deck === 'string' && /^b_[a-z0-9_]{1,40}$/.test(o.deck) ? o.deck : 'b_red', unlimitedEnergy: !!(o && o.unlimitedEnergy === true) });
let cur = null;
function local() { try { const s = localStorage.getItem(KEY); return s ? clean(JSON.parse(s)) : null; } catch (e) { return null; } }
function keep() { try { localStorage.setItem(KEY, JSON.stringify(cur)); } catch (e) { /* a private window: the choice lasts the visit */ } }

export function get() { if (!cur) cur = local() || clean(DEFAULTS); return cur; }
export function set(patch) {
	cur = clean({ ...get(), ...patch }); keep();
	if (MP.hasToken()) MP.call('bubblebop-prefs', { set: cur }).catch(() => { /* kept on the device; saved to the account at the next change */ });
	return cur;
}
export async function load() {
	get();
	if (!MP.hasToken()) return cur;
	try { const r = await MP.call('bubblebop-prefs', {}); if (r && r.prefs) { cur = clean(r.prefs); keep(); } else if (r && r.prefs === null && local()) MP.call('bubblebop-prefs', { set: cur }).catch(() => {}); } catch (e) { /* offline: the device's copy */ }
	return cur;
}
/** What a new run is begun with: Pages, and the mods that are on and loaded here (`loaded`), with the cards switched off in each. */
export const runOpts = (loaded = []) => { const p = get(), mods = p.mods.filter((id) => loaded.includes(id)); return { pages: p.pages, mods, off: Object.fromEntries(mods.filter((id) => (p.off[id] || []).length).map((id) => [id, p.off[id].slice()])), deck: p.deck, ...(p.unlimitedEnergy && mods.includes('pokermon') ? { unlimitedEnergy: true } : {}) }; };   // (a deck the run may not be played on, a mod's whose mod is off, is the Red Deck: engine.js)
