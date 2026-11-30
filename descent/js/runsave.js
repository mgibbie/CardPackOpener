// Descent: the run in progress, kept on the account (plan section 13: `ds:<user>:run`). The page and the server both
// use this file, so they agree on what a saved run is and on which of two is kept.
//
// A kept run is { v: 1, id, seed, total, level, at, save, full }:
//   id      this run's own name (made once, when the run starts): two devices holding the same id hold the same run
//   total   ticks since the run began: of two saves of one run, the one further on
//   save    site/plat/tape.js Run.save(): a keyframe and the tape since. Resuming it lands on the exact tick
//   full    the whole run's tape (for its replay), or null
//
// Which is kept (decide):
//   nothing stored                 -> write
//   the same run, further on       -> write          the same run, not further -> 'same' / 'older' (nothing written)
//   another run                    -> 'other', unless the sender says which run it replaces (`over` = the stored id):
//                                     a player who started a new run on a device that had seen the stored one
// So a device that is behind, or has an old tab open, can not put a run back; and a run is only ever replaced by
// someone who was shown it. The server also keeps the replaced run one step back (the row's `prev`).
// No DOM, no storage: pure rules.

export const RUNSAVE_FORMAT = 1;
export const RUNSAVE_MAX = 400_000;      // characters of JSON, the whole kept run (a Cisterns level's save is ~60,000)
const ID_RE = /^[A-Za-z0-9_-]{3,40}$/;   // (the shortest: "0-0-0", an old save of seed 0)

/** A new run's id. */
export const runId = (seed, now, salt) => (seed >>> 0).toString(36) + '-' + Math.floor(now).toString(36) + '-' + (salt >>> 0).toString(36);

/** Checks a kept run from outside (the account, another device). -> the run (only the fields above) | null */
export function cleanRun(j) {
	if (!j || typeof j !== 'object' || Array.isArray(j) || j.v !== RUNSAVE_FORMAT) return null;
	const int = (n, lo, hi) => Number.isInteger(n) && n >= lo && n <= hi;
	if (typeof j.id !== 'string' || !ID_RE.test(j.id)) return null;
	if (!int(j.seed, 0, 0xffffffff) || !int(j.total, 0, 100_000_000) || !int(j.level, 1, 20) || !int(j.at, 0, Number.MAX_SAFE_INTEGER)) return null;
	const s = j.save;
	if (!s || typeof s !== 'object' || Array.isArray(s) || !Number.isInteger(s.v) || typeof s.key !== 'string' || typeof s.tape !== 'string' || !int(s.t, 0, 100_000_000) || s.total !== j.total) return null;
	if (j.full != null && typeof j.full !== 'string') return null;
	const out = { v: RUNSAVE_FORMAT, id: j.id, seed: j.seed, total: j.total, level: j.level, at: j.at, save: s, full: j.full == null ? null : j.full };
	try { if (JSON.stringify(out).length > RUNSAVE_MAX) return null; } catch (e) { return null; }
	return out;
}

/** What to do with `mine` when `stored` is what the account holds (both clean, stored may be null). -> 'write' | 'same' | 'older' | 'other' */
export function decide(stored, mine, over) {
	if (!stored) return 'write';
	if (stored.id === mine.id) return mine.total > stored.total ? 'write' : mine.total === stored.total ? 'same' : 'older';
	return over === stored.id ? 'write' : 'other';
}

/** What a device does with the account's run when it opens (local may be null; both clean). -> 'take' | 'send' | 'keep' | 'none' */
export function onOpen(local, theirs) {
	if (!theirs) return local ? 'send' : 'none';
	if (!local) return 'take';
	if (local.id !== theirs.id) return 'keep';              // two different runs: this device's stays here, the account's stays there
	return theirs.total > local.total ? 'take' : local.total > theirs.total ? 'send' : 'none';
}
