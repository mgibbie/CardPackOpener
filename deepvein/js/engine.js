// engine.js — Deepvein, for everything that plays it: the page, the watchers, the wiki, the server that pays its stars.
// A run keeps the rules it began with. This file reads the number of its rules from its record and hands the run to the
// file that holds them (rules1.js today; what the game is, and how a run is written down, is told there).
//
//   create(seed, rev?) -> S     act(S, action) -> {ok, error?, opened?}     view(S) / label(S)
//   serialize(S) / restore(o)     replay(seed, actions, upTo?) -> S     starsFor(S)
//
// A RECORD (S.acts) begins with 'v' and the number of its rules, one A64 character: 'vC' is rules 2. A record with no
// head is of rules 1. Rules 2 are rules 1 with the head, and nothing else.
import * as R1 from './rules1.js';

export const RULES_REV = 2;
export { LEVELS, W, H, TILES, DIGS, LAMPS, MAX_LAMPS, MAX_CHARMS, OFFERS, REROLL, ENTRANCE, TARGETS, ORES, CHARMS, GOODS, STARS, NEAR,
	oreCount, gasCount, makeWall, clues, hash, cleanSeed, fmt } from './rules1.js';

const A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
/** The rules a run of this number plays by. */
export const rulesOf = () => R1;
const of = (S) => rulesOf(S.rev);
const headOf = (rev) => (rev > 1 ? 'v' + A64[rev] : '');
/** A record, read: its rules and its actions. null when no rules have that number. */
function readRecord(acts) {
	if (typeof acts !== 'string') return null;
	if (acts[0] !== 'v') return { rev: 1, body: acts };
	const rev = A64.indexOf(acts[1]);
	return rev >= 2 && rev <= RULES_REV ? { rev, body: acts.slice(2) } : null;
}
const number = (S, rev) => { if (S) { S.rev = rev; S.acts = headOf(rev) + S.acts; } return S; };

export function create(seed, rev = RULES_REV) { return Number.isInteger(rev) && rev >= 1 && rev <= RULES_REV ? number(rulesOf(rev).create(seed), rev) : null; }
export function replay(seed, acts, upTo = Infinity) { const r = readRecord(acts); return r ? number(rulesOf(r.rev).replay(seed, r.body, upTo), r.rev) : null; }
export function restore(o) { const r = o && typeof o === 'object' ? readRecord(o.acts) : null; return r ? number(rulesOf(r.rev).restore({ ...o, acts: r.body }), r.rev) : null; }
export function countActions(seed, acts) { const S = replay(seed, acts); return S ? S.steps : null; }
export const act = (S, a) => (S ? of(S).act(S, a) : { ok: false, error: 'no run' });
export const view = (S) => (S ? of(S).view(S) : null);
export const label = (S) => (S ? of(S).label(S) : '');
export const starsFor = (S) => of(S).starsFor(S);
export const digsFor = (S) => of(S).digsFor(S);
export const target = (S) => of(S).target(S);
export const rerollCost = (S) => of(S).rerollCost(S);
export const serialize = (S) => JSON.parse(JSON.stringify(S));
