// pokespire/js/record.js — A POKESPIRE RUN'S RECORD, for saves, replays, spectators' links and the server's pay
// (server/starpay.mjs replays it: the owner's "verify or cap"). A run is its seed (the server's signed string, or any
// other: practice), its campaign ('' for a random region) and what was done. Each action is written as its place in
// legalRun(R) at that moment, two base-36 letters, so a record is short and can only ever hold moves the rules took.
//   ?replay=<seed>.<campaign>.<acts>   (campaign '' for a random region: "<seed>..<acts>")
// THE RULES A RECORD WAS PLAYED BY. A run begun before a change of rules must finish, replay and be paid by the rules
// it began with (the owner: no run is ever reset). A record made from rules 3 on therefore BEGINS with a mark, the two
// letters "zz" and then the rules' number in two more ("zz03"); a record with no mark is of rules 2, the last ones
// before the mark existed. The mark is made of the same letters as an action, so every place a record is kept, sent
// or checked (the save, a replay link, the server's pay) takes it as it is. "zz" is never an action: encode stops short of it.
import { newRun, actRun, legalRun, RUN_REV, RUN_REV_MIN, MAX_LEVEL } from './run.js';

export const RULES_MARK = 'zz', RULES_UNMARKED = 2;
/** The start of a new record's letters: the mark of the rules of today. */
// S7 (rules 16): a run of a harder level says so next: "zy" and the level in two letters ("zz0gzy05" is rules 16, level 5).
// "zy" is never an action either. A record without it is of level 0.
export const LEVEL_MARK = 'zy';
export const head = (rev = RUN_REV, level = 0) => RULES_MARK + rev.toString(36).padStart(2, '0') + (level > 0 ? LEVEL_MARK + level.toString(36).padStart(2, '0') : '');
/** The level a record's run was begun at (0 the plain game; null when its mark names a level this game does not have). */
export function levelOf(acts) {
	const s = String(acts || '');
	if (!s.startsWith(RULES_MARK) || s.slice(4, 6) !== LEVEL_MARK) return 0;
	const n = parseInt(s.slice(6, 8), 36), rev = rulesOf(s);
	return s.length >= 8 && rev != null && rev >= 16 && Number.isInteger(n) && n >= 1 && n <= MAX_LEVEL ? n : null;
}
/** The rules a record's letters were played by (null when its mark names rules this game does not have). */
export function rulesOf(acts) {
	const s = String(acts || '');
	if (!s.startsWith(RULES_MARK)) return RULES_UNMARKED;
	const n = parseInt(s.slice(2, 4), 36);
	return s.length >= 4 && Number.isInteger(n) && n >= RUN_REV_MIN && n <= RUN_REV && n > RULES_UNMARKED ? n : null;
}
/**
 * When each set of rules began (ms). The server pays a record of OLDER rules only when its run was begun before the
 * newer ones existed: a run in progress on that day is finished and paid by its own rules, and nobody can begin a new
 * run and claim the old, easier ones for it. (The server's code is tested as one bundled file, which a test cannot
 * reach into: `globalThis.__pokespireRulesSince`, which nothing but that test sets, stands in for this table when it is there.)
 */
export const RULES_SINCE = { 3: Date.UTC(2026, 11, 16), 4: Date.UTC(2026, 11, 17), 5: Date.UTC(2026, 11, 18), 6: Date.UTC(2026, 11, 19), 7: Date.UTC(2026, 11, 20), 8: Date.UTC(2026, 11, 21), 9: Date.UTC(2026, 11, 22), 10: Date.UTC(2026, 11, 23), 11: Date.UTC(2026, 11, 24), 12: Date.UTC(2026, 11, 25), 13: Date.UTC(2026, 11, 26), 14: Date.UTC(2026, 11, 27), 15: Date.UTC(2026, 11, 28), 16: Date.UTC(2026, 11, 29), 17: Date.UTC(2026, 11, 30), 18: Date.UTC(2026, 11, 31), 19: Date.UTC(2027, 0, 1), 20: Date.UTC(2027, 0, 2), 21: Date.UTC(2027, 0, 3), 22: Date.UTC(2027, 0, 4), 23: Date.UTC(2027, 0, 5), 24: Date.UTC(2027, 0, 6), 25: Date.UTC(2027, 0, 7), 26: Date.UTC(2027, 0, 8), 27: Date.UTC(2027, 0, 9), 28: Date.UTC(2027, 0, 10), 29: Date.UTC(2027, 0, 11), 30: Date.UTC(2027, 0, 12), 31: Date.UTC(2027, 0, 13), 32: Date.UTC(2027, 0, 14), 33: Date.UTC(2027, 0, 15), 34: Date.UTC(2027, 0, 16) };
const sinceOf = (r) => ((typeof globalThis !== 'undefined' && globalThis.__pokespireRulesSince) || RULES_SINCE)[r];
/** May a run begun at `began` (ms) be paid as a record of rules `rev`? Not when newer rules already existed then. */
export const rulesInTime = (rev, began) => { for (let r = rev + 1; r <= RUN_REV; r++) if (sinceOf(r) != null && began >= sinceOf(r)) return false; return true; };
/** A record's letters without its mark: the actions alone. */
export const bodyOf = (acts) => { const s = String(acts || ''); return !s.startsWith(RULES_MARK) ? s : s.slice(4, 6) === LEVEL_MARK ? s.slice(8) : s.slice(4); };

export const SEED_RE = /^[A-Za-z0-9_-]{1,40}$/;
export const ACTS_RE = /^(?:[0-9a-z]{2})*$/;
export const MAX_ACTS = 9000;   // (letters: 4,500 actions, more than a long campaign takes)
export const CAMPAIGN_RE = /^[a-z]{0,12}$/;

/** A seed string (the server's "lxy4k2p-1a2b3c4d5e6f", or a link's) as the number the run's RNG starts from. */
export function seedNum(seed) {
	let h = 2166136261;
	for (const ch of String(seed)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
	return (h >>> 0) || 1;
}
/** A new run from a record's seed and campaign. */
export const startRun = (seed, campaign = '', rev = RUN_REV, level = 0) => newRun({ seed: seedNum(seed), rev, ...(campaign ? { campaign } : {}), ...(level ? { level } : {}) });

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
/** The letters for action a in R (throws if the rules don't take it). */
export function encode(R, a) {
	const i = legalRun(R).findIndex((x) => same(x, a));
	if (i < 0 || i >= 36 * 36 - 2) throw new Error('not a move the rules take now');   // ("zz" and "zy" are marks, never actions)
	return i.toString(36).padStart(2, '0');
}
/** The action two letters stand for in R (null if they stand for nothing). */
export function decode(R, two) {
	const i = parseInt(two, 36);
	const L = legalRun(R);
	return Number.isInteger(i) && i >= 0 && i < L.length ? L[i] : null;
}
/**
 * Play a record again: -> { R, n, done } with R the run after its first `upto` actions (all by default), n the actions
 * played, and done false when a letter pair stood for no move (the record stops there).
 */
export function replay(seed, campaign, acts, upto = Infinity) {
	if (!SEED_RE.test(String(seed)) || !CAMPAIGN_RE.test(String(campaign || '')) || !ACTS_RE.test(String(acts)) || acts.length > MAX_ACTS) return null;
	const rev = rulesOf(acts), level = levelOf(acts);
	if (rev == null || level == null) return null;
	acts = bodyOf(acts);
	let R = startRun(seed, campaign, rev, level);
	let n = 0;
	for (let k = 0; k + 2 <= acts.length && n < upto; k += 2) {
		const a = decode(R, acts.slice(k, k + 2));
		if (!a) return { R, n, done: false };
		R = actRun(R, a);
		n++;
	}
	return { R, n, done: true };
}
export const count = (acts) => Math.floor(bodyOf(acts).length / 2);

// ---------------------------------------------------------------- stars (the owner, 2026-12-13: about 100 a full run)
export const STARS = Object.freeze({ win: 2, gym: 10, e4: 10, champion: 30, firstChampion: 100 });
/** What a run has earned so far: 2 a fight won, 10 a Gym, 10 an Elite Four member, 30 the Champion. */
export function starsFor(R) {
	const st = R.stats || {};
	const gyms = (R.relics || []).filter((r) => r.kind === 'badge').length;
	return STARS.win * (st.wins || 0) + STARS.gym * gyms + STARS.e4 * (st.e4 || 0) + (R.phase === 'won' ? STARS.champion : 0);
}
/** The once-an-account prize a run has earned: a campaign won is that region's first Championship ('pokespire:champ:kanto'). */
/** S7: the level a won run opens on the account (null when it opens none): the one above its own. */
export const opensLevel = (R) => (R.phase === 'won' && R.rev >= 16 && (R.level || 0) < MAX_LEVEL ? (R.level || 0) + 1 : null);
export { MAX_LEVEL };
export const LEVEL_KEY = (n) => 'pokespire:level:' + n;
export const onceFor = (R) => (R.phase === 'won' && R.campaign ? ['pokespire:champ:' + R.campaign] : []);
