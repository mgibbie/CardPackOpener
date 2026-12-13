// pokespire/js/record.js — A POKESPIRE RUN'S RECORD, for saves, replays, spectators' links and the server's pay
// (server/starpay.mjs replays it: the owner's "verify or cap"). A run is its seed (the server's signed string, or any
// other: practice), its campaign ('' for a random region) and what was done. Each action is written as its place in
// legalRun(R) at that moment, two base-36 letters, so a record is short and can only ever hold moves the rules took.
//   ?replay=<seed>.<campaign>.<acts>   (campaign '' for a random region: "<seed>..<acts>")
import { newRun, actRun, legalRun } from './run.js';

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
export const startRun = (seed, campaign = '') => newRun({ seed: seedNum(seed), ...(campaign ? { campaign } : {}) });

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
/** The letters for action a in R (throws if the rules don't take it). */
export function encode(R, a) {
	const i = legalRun(R).findIndex((x) => same(x, a));
	if (i < 0 || i >= 36 * 36) throw new Error('not a move the rules take now');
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
	let R = startRun(seed, campaign);
	let n = 0;
	for (let k = 0; k + 2 <= acts.length && n < upto; k += 2) {
		const a = decode(R, acts.slice(k, k + 2));
		if (!a) return { R, n, done: false };
		R = actRun(R, a);
		n++;
	}
	return { R, n, done: true };
}
export const count = (acts) => Math.floor(String(acts || '').length / 2);

// ---------------------------------------------------------------- stars (the owner, 2026-12-13: about 100 a full run)
export const STARS = Object.freeze({ win: 2, gym: 10, e4: 10, champion: 30, firstChampion: 100 });
/** What a run has earned so far: 2 a fight won, 10 a Gym, 10 an Elite Four member, 30 the Champion. */
export function starsFor(R) {
	const st = R.stats || {};
	const gyms = (R.relics || []).filter((r) => r.kind === 'badge').length;
	return STARS.win * (st.wins || 0) + STARS.gym * gyms + STARS.e4 * (st.e4 || 0) + (R.phase === 'won' ? STARS.champion : 0);
}
/** The once-an-account prize a run has earned: a campaign won is that region's first Championship ('pokespire:champ:kanto'). */
export const onceFor = (R) => (R.phase === 'won' && R.campaign ? ['pokespire:champ:' + R.campaign] : []);
