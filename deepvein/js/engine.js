// engine.js — Deepvein, for everything that plays it: the page, the watchers, the wiki, the server that pays its stars.
// A run keeps the rules it began with. This file reads the number of its rules from its record and hands the run to the
// file that holds them: rules1.js has numbers 1 and 2, rules3.js the ones from 3 on. What the game is, and how a run is
// written down, is told there. What is exported here by name (DIGS, TARGETS, makeWall...) is of the newest rules.
//
//   create(seed, rev?) -> S     act(S, action) -> {ok, error?, opened?}     view(S) / label(S)
//   serialize(S) / restore(o)     replay(seed, actions, upTo?) -> S     starsFor(S)
//
// A RECORD (S.acts) begins with 'v' and the number of its rules, one A64 character: 'vC' is rules 2. A record with no
// head is of rules 1. Rules 2 are rules 1 with the head, and nothing else. Rules 3: digging on, four layers, shapes.
// Rules 4: boss walls. Rules 5: the tool belt. Rules 6: charms that do something. Rules 7: forty charms, in three rarities.
import * as R1 from './rules1.js';
import * as R3 from './rules3.js';

export const RULES_REV = 8;
export { LEVELS, W, H, TILES, LAMPS, MAX_LAMPS, MAX_CHARMS, OFFERS, REROLL, ENTRANCE, ORES, STARS, NEAR, clues, hash, cleanSeed, fmt } from './rules1.js';
export { DIGS, TARGETS, HAUL, BASE_PAY, LAYERS, LAYOUTS, layerOf, shapeMap, shapeText, oreCount, gasCount, oreMix, makeWall, shows, isDim, BOSSES, BOSS_TARGETS, targetOf, BOSS_REV, BOSS_PAY, BOSS_CHARM, FLOOD_EVERY, CREEP_EVERY, SLEEP, BLAST_NOISE, SEEN, FOOLS, bossFor, halfTarget, BELT, BELT_REV, BELT_OFFERS, DRILL, COFFEE, TOOLS, PAPERS, drillLine, CHARM_REV, MULE, GEO_CHIPS, WIND, VEIN, RUNG, FAITH, PICK, copperBeside, FORTY_REV, COLLECT, BONES, CANDLE, LAST, NIGHT, NIGHT_COST, SHAFT, SHAFT_DIGS, MIRROR, BOOT, FOREMAN, FOREMAN_HAUL, luckOf, geoOf, patienceOf, pickOf, runMult, RARITIES, rarityOf, COPIES, copied, num, makesLine, opposite, nightLeft, TUNED_REV, NEAR_ROD, FIND, piggyOf, piggyHolds, windOf } from './rules3.js';

const A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
/** The rules a run of this number plays by. */
export const rulesOf = (rev = RULES_REV) => (rev >= R3.FIRST_REV ? R3 : R1);
const of = (S) => rulesOf(S.rev);
/** The charms and the goods as a run of this number has them. */
export const charmsOf = R3.charmsOf, goodsOf = R3.goodsOf;
export const CHARMS = charmsOf(RULES_REV), GOODS = goodsOf(RULES_REV);
/** What an ore is worth before Mult, in a run or the view of one. */
export const oreChips = R3.oreChips;
/** What a charm sells for, in a run or the view of one. */
export const sellPrice = R3.sellPrice;
const headOf = (rev) => (rev > 1 ? 'v' + A64[rev] : '');
/** A record, read: its rules and its actions. null when no rules have that number. */
function readRecord(acts) {
	if (typeof acts !== 'string') return null;
	if (acts[0] !== 'v') return { rev: 1, body: acts };
	const rev = A64.indexOf(acts[1]);
	return rev >= 2 && rev <= RULES_REV ? { rev, body: acts.slice(2) } : null;
}
const number = (S, rev) => { if (S) { S.rev = rev; S.acts = headOf(rev) + S.acts; } return S; };

export function create(seed, rev = RULES_REV) { return Number.isInteger(rev) && rev >= 1 && rev <= RULES_REV ? number(rulesOf(rev).create(seed, rev), rev) : null; }
export function replay(seed, acts, upTo = Infinity) { const r = readRecord(acts); return r ? number(rulesOf(r.rev).replay(seed, r.body, upTo, r.rev), r.rev) : null; }
export function restore(o) { const r = o && typeof o === 'object' ? readRecord(o.acts) : null; return r ? number(rulesOf(r.rev).restore({ ...o, acts: r.body }, r.rev), r.rev) : null; }
export function countActions(seed, acts) { const S = replay(seed, acts); return S ? S.steps : null; }
export const act = (S, a) => (S ? of(S).act(S, a) : { ok: false, error: 'no run' });
export const view = (S) => (S ? of(S).view(S) : null);
export const label = (S) => (S ? of(S).label(S) : '');
export const starsFor = (S) => of(S).starsFor(S);
export const digsFor = (S) => of(S).digsFor(S);
export const target = (S) => of(S).target(S);
/** What going up now pays, part by part (rules 3 on: before that a level ended at its target). */
export const payFor = (S) => (of(S).payFor ? of(S).payFor(S) : null);
export const rerollCost = (S) => of(S).rerollCost(S);
export const serialize = (S) => JSON.parse(JSON.stringify(S));
