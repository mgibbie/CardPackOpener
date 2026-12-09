// save.js — this device's Marblefall save (as Pair of Pears' save.js): the run in progress and a few lifetime stats in
// ONE localStorage row, on the magepunk_ prefix so site/account_silo.js keeps each signed-in account's save its own.
//
//   magepunk_marblefall_v1          {v, ts, run: <engine.serialize()> | null, stats: {runs, wins, bestLevel, bestDrop}, ...}
//   magepunk_marblefall_prev_v1     the save as this page found it, copied BEFORE a write whenever the stored save is not
//                                   the one this page last wrote; rollback() puts it back
//   magepunk_marblefall_bad_v1      a save that would not parse, kept as it was (never overwritten blind)
//   magepunk_marblefall_replays_v1  the last 10 finished runs [{seed, actions, level, won, total, stars, when}]
//                                   (a replay is the run's recipe; shared as ?replay=<seed>.<actions>)
// Writes keep every field they don't know, so a save is never wiped or migrated: a run that can't be restored is
// simply not offered.
export const SAVE_KEY = 'magepunk_marblefall_v1', PREV_KEY = 'magepunk_marblefall_prev_v1', BAD_KEY = 'magepunk_marblefall_bad_v1', REPLAYS_KEY = 'magepunk_marblefall_replays_v1';
export const SAVE_VERSION = 1;
const MAX_REPLAYS = 10;
const SEED_RE = /^[A-Za-z0-9_-]{1,24}$/, ACTS_RE = /^[A-Za-z0-9_-]{1,6000}$/;   // (the server's cap: SOLO_REPLAY_RE.marblefall)
const raw = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const put = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };

let lastWritten = null;
export function readSave() {
	const r = raw(SAVE_KEY);
	if (r == null) return {};
	try { const o = JSON.parse(r); if (o && typeof o === 'object' && !Array.isArray(o)) return o; } catch (e) { /* below */ }
	if (raw(BAD_KEY) !== r) put(BAD_KEY, r);
	return {};
}
function write(patch) {
	const r = raw(SAVE_KEY);
	if (r != null && r !== lastWritten) put(PREV_KEY, r);   // not ours: it is the rollback point
	const cur = readSave();
	const next = JSON.stringify({ ...cur, ...patch, v: Math.max(SAVE_VERSION, +cur.v || 0), ts: Date.now() });
	const ok = put(SAVE_KEY, next);
	if (ok) lastWritten = next;
	return ok;
}
export function loadRun() { const s = readSave(); return s.run && typeof s.run === 'object' ? s.run : null; }
export const saveRun = (serialized) => write({ run: serialized || null });
export const clearRun = () => write({ run: null });
export function stats() { const s = readSave().stats || {}; return { runs: +s.runs || 0, wins: +s.wins || 0, bestLevel: +s.bestLevel || 0, bestDrop: +s.bestDrop || 0 }; }
export function recordRun(level, won, bestDrop) {
	const s = stats();
	return write({ stats: { runs: s.runs + 1, wins: s.wins + (won ? 1 : 0), bestLevel: Math.max(s.bestLevel, level | 0), bestDrop: Math.max(s.bestDrop, Math.floor(+bestDrop) || 0) } });
}
export function rollback() { const p = raw(PREV_KEY); return p == null ? false : put(SAVE_KEY, p); }

export function listReplays() {
	let l = null;
	try { l = JSON.parse(raw(REPLAYS_KEY) || 'null'); } catch (e) { l = null; }
	return Array.isArray(l) ? l.filter((x) => x && SEED_RE.test(String(x.seed)) && ACTS_RE.test(String(x.actions))) : [];
}
export function addReplay(r) {
	if (!r || !SEED_RE.test(String(r.seed)) || !ACTS_RE.test(String(r.actions))) return false;
	const list = listReplays().filter((x) => !(x.seed === r.seed && x.actions === r.actions));
	list.unshift({ seed: r.seed, actions: r.actions, level: r.level | 0, won: !!r.won, total: +r.total || 0, stars: +r.stars || 0, when: Date.now() });
	return put(REPLAYS_KEY, JSON.stringify(list.slice(0, MAX_REPLAYS)));
}
export const replayParam = (seed, actions) => String(seed) + '.' + String(actions || '');
export function parseReplayParam(p) {
	const m = /^([A-Za-z0-9_-]{1,24})\.([A-Za-z0-9_-]{1,6000})$/.exec(String(p || '').trim());
	return m ? { seed: m[1], actions: m[2] } : null;
}
