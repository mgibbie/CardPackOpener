// save.js — this device's Pokespire save (as Pair of Pears' js/save.js): the run in progress as its record (seed,
// campaign, what was done: pokespire/js/record.js), resumed on the exact step after a reload, and the last finished runs'
// replays, in localStorage rows on the magepunk_ prefix (site/account_silo.js keeps each signed-in account's own).
//
//   magepunk_pokespire_v1          {v, ts, run: {seed, campaign, acts, paid} | null, stats: {runs, wins}}
//   magepunk_pokespire_prev_v1     the save as this page found it, copied BEFORE a write whenever the stored save is not the
//                                  one this page last wrote (another tab / build wrote it): the rollback point
//   magepunk_pokespire_bad_v1      a save that would not parse, kept as it was (never overwritten blind)
//   magepunk_pokespire_replays_v1  the last 10 finished runs [{seed, campaign, acts, won, badges, region, when}]
// A write keeps every field it doesn't know, so a save is never wiped or migrated: a run that can't be replayed is
// simply not offered.
import { SEED_RE, ACTS_RE, CAMPAIGN_RE, MAX_ACTS } from './record.js';

export const SAVE_KEY = 'magepunk_pokespire_v1';
export const PREV_KEY = 'magepunk_pokespire_prev_v1';
export const BAD_KEY = 'magepunk_pokespire_bad_v1';
export const REPLAYS_KEY = 'magepunk_pokespire_replays_v1';
export const SAVE_VERSION = 1;
const MAX_REPLAYS = 10;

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
	if (r != null && r !== lastWritten) put(PREV_KEY, r);
	const cur = readSave();
	const next = JSON.stringify({ ...cur, ...patch, v: Math.max(SAVE_VERSION, +cur.v || 0), ts: Date.now() });
	const ok = put(SAVE_KEY, next);
	if (ok) lastWritten = next;
	return ok;
}
/** Put back the save this page found (the rollback). */
export function rollback() { const p = raw(PREV_KEY); if (p == null) return false; lastWritten = null; return put(SAVE_KEY, p); }

const okRecord = (r) => !!r && SEED_RE.test(String(r.seed)) && CAMPAIGN_RE.test(String(r.campaign || '')) && ACTS_RE.test(String(r.acts)) && String(r.acts).length <= MAX_ACTS;
/** The saved run's record, or null. */
export function loadRun() { const s = readSave(); return okRecord(s.run) ? s.run : null; }
export const saveRun = (rec) => write({ run: rec ? { seed: rec.seed, campaign: rec.campaign || '', acts: rec.acts, paid: !!rec.paid, ...(rec.ms > 0 ? { ms: Math.round(rec.ms) } : {}) }   /* (ms: how long it has been played, kept beside the record: polish 2, stage 7) */ : null });
export const clearRun = () => write({ run: null });

export function stats() { const s = readSave().stats || {}; return { runs: +s.runs || 0, wins: +s.wins || 0 }; }
export function recordRun(won) { const s = stats(); write({ stats: { ...(readSave().stats || {}), runs: s.runs + 1, wins: s.wins + (won ? 1 : 0) } }); }

// ---------------------------------------------------------------- replays
/** The ?replay= param for a record: <seed>.<campaign>.<acts>. */
export const replayParam = (seed, campaign, acts) => `${seed}.${campaign || ''}.${acts}`;
export function parseReplayParam(p) {
	const m = /^([A-Za-z0-9_-]{1,40})\.([a-z]{0,12})\.((?:[0-9a-z]{2})*)$/.exec(String(p || ''));
	if (!m || m[3].length > MAX_ACTS) return null;
	return { seed: m[1], campaign: m[2], acts: m[3] };
}
export function replays() {
	try { const a = JSON.parse(raw(REPLAYS_KEY) || '[]'); return Array.isArray(a) ? a.filter(okRecord) : []; } catch (e) { return []; }
}
export function addReplay(r) {
	if (!okRecord(r)) return false;
	const list = replays().filter((x) => !(x.seed === r.seed && x.campaign === r.campaign));
	list.unshift({ seed: r.seed, campaign: r.campaign || '', acts: r.acts, won: !!r.won, badges: +r.badges || 0, region: String(r.region || '').slice(0, 30), when: Date.now() });
	return put(REPLAYS_KEY, JSON.stringify(list.slice(0, MAX_REPLAYS)));
}
