// flatlands/js/worldsave.js — the world, kept on the account. (Plans/FLATLANDS_PLAN.md section 11: `fl:<user>:world`.)
// The page and the server both use this file, so they agree on what a kept world is and on which of two is kept.
//
// A kept world is { v: 1, id, seed, total, at, save }:
//   id      this world's own name (made once, when the world is made): two devices holding the same id hold the same world
//   total   the world's age in ticks (the engine's s.t): of two saves of one world, the one further on
//   save    site/plat/tape.js Run.save() without its guard: a keyframe and the tape since. Resuming lands on the exact tick
//
// Which is kept on the account (decide):
//   nothing stored                   -> write
//   the same world, further on       -> write          the same world, not further -> 'same' / 'older' (nothing written)
//   another world                    -> 'other', unless the sender says which world it replaces (`over` = the stored id):
//                                       a player who chose it, on a device that had been shown the stored one
// What a device does when it opens (onOpen): it takes the account's world if it has none of its own, or the same one
// less far on, or only a world that has hardly been played (FRESH: a new device makes one before it can ask). A
// played world that is not the account's stays on the device ('keep') until the player says which of the two to keep.
// A world is only ever replaced by someone who was shown it, and the server keeps the replaced one a step back (`prev`).
// No DOM, no storage: pure rules.
export const WORLDSAVE_FORMAT = 1;
export const WORLDSAVE_MAX = 600_000;    // characters of JSON, the whole kept world
export const FRESH = 30 * 60;            // ticks: a world younger than this has not been played to speak of
const ID_RE = /^[A-Za-z0-9_-]{3,40}$/;

/** A new world's id. */
export const worldId = (seed, now, salt) => (seed >>> 0).toString(36) + '-' + Math.floor(now).toString(36) + '-' + (salt >>> 0).toString(36);

/** Checks a kept world from outside (the account, another device). -> the world (only the fields above) | null */
export function cleanWorld(j) {
	if (!j || typeof j !== 'object' || Array.isArray(j) || j.v !== WORLDSAVE_FORMAT) return null;
	const int = (n, lo, hi) => Number.isInteger(n) && n >= lo && n <= hi;
	if (typeof j.id !== 'string' || !ID_RE.test(j.id)) return null;
	if (!int(j.seed, 0, 0xffffffff) || !int(j.total, 0, 2_000_000_000) || !int(j.at, 0, Number.MAX_SAFE_INTEGER)) return null;
	const s = j.save;
	if (!s || typeof s !== 'object' || Array.isArray(s) || !Number.isInteger(s.v) || typeof s.key !== 'string' || typeof s.tape !== 'string' || !int(s.t, 0, 100_000_000) || !int(s.total, 0, 2_000_000_000)) return null;
	const out = { v: WORLDSAVE_FORMAT, id: j.id, seed: j.seed, total: j.total, at: j.at, save: { v: s.v, key: s.key, tape: s.tape, t: s.t, total: s.total, guard: null, guardEvery: int(s.guardEvery, 1, 100000) ? s.guardEvery : 600 } };
	try { if (JSON.stringify(out).length > WORLDSAVE_MAX) return null; } catch (e) { return null; }
	return out;
}

/** What to do with `mine` when `stored` is what the account holds (both clean, stored may be null). -> 'write' | 'same' | 'older' | 'other' */
export function decide(stored, mine, over) {
	if (!stored) return 'write';
	if (stored.id === mine.id) return mine.total > stored.total ? 'write' : mine.total === stored.total ? 'same' : 'older';
	return over === stored.id ? 'write' : 'other';
}

/** What a device does with the account's world when it opens (local may be null; both clean). -> 'take' | 'send' | 'keep' | 'none' */
export function onOpen(local, theirs) {
	if (!theirs) return local ? 'send' : 'none';
	if (!local) return 'take';
	if (local.id !== theirs.id) return local.total < FRESH ? 'take' : 'keep';
	return theirs.total > local.total ? 'take' : local.total > theirs.total ? 'send' : 'none';
}
