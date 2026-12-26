// bubblebop/js/solo.js — Bubblebop's rules in the shape the site's run-game shell asks for (site/solorun.js), and the
// server's check of a run's stars (server/starpay.mjs SOLO_RUNS).
//
// engine.js plays ONE run at a time (it drives Micatro's engine, which is one game object). The shell and the server
// hold a run as a value S, and may hold more than one (a saved run looked at from the menu, a replay stepped back). So
// an S here is a small handle { seed, acts, phase, level, total }: before the engine is asked anything about an S that
// is not the run it is on, that run is rebuilt from its record (seed + actions), which is exact.
//
//   create(seed) -> S     act(S, a) -> { ok, error?, events? }     view(S)     label(S)     starsFor(S)
//   serialize(S) / restore(o)     replay(seed, acts, upTo?) -> S | null     countActions(seed, acts)     cleanSeed(s)
import * as G from './engine.js';

export const LEVELS = G.BLINDS;                                           // a "level" is a blind: 24 in a run
export const STARS = Object.freeze({ PER_LEVEL: G.STARS.BLIND, WIN: G.STARS.WIN });
export const RULES_REV = G.RULES_REV, REV_BUYUSE = G.REV_BUYUSE;
export const ACTS_MAX = 6000;                                             // (characters: the shell's replay links hold this many)
export const cleanSeed = (s) => String(s || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 24);
export const fmt = (n) => Math.round(+n || 0).toLocaleString('en-US');

let cur = null;   // the handle the engine is on now
const hash = (s) => { let a = 2166136261; for (const ch of String(s)) { a ^= ch.charCodeAt(0); a = Math.imul(a, 16777619); } return (a >>> 0).toString(36); };
function sync(S) {
	const r = G.recipe(), v = G.view();
	S.acts = r.acts; S.phase = v.phase; S.level = Math.min(LEVELS, v.beaten + (v.passed | 0) + 1);   // (the blind the run is on: those beaten and those skipped are behind it) S.total = v.score; S.beaten = v.beaten;
	return S;
}
/** Put the engine on this run (rebuilt from its record if it is on another). false if the record does not play. */
function on(S) {
	if (!S) return false;
	if (cur === S) return true;
	if (!G.replay(S.seed, S.acts)) return false;
	cur = S; return true;
}
/** A new run. (`rev`: the rules it is begun under, for the tests of earlier rules; a run is begun under the newest.) */
/** `opts`: the run's switches ({ pages }): what the player's Mods menu says. None given: none on. */
/** Load the mods a run needs before it is begun or replayed (their code and data come on demand). */
export const loadMods = (ids) => G.loadMods(ids);
/** A loaded mod's cards, for the Mods menu. (The engine reads them from a throwaway run: the run in hand is rebuilt from its record when next used.) */
export function modCatalog(id) { const out = G.modCatalog(id); cur = null; return out; }
export const DECKS = G.DECKS, DEFAULT_DECK = G.DEFAULT_DECK, decksFor = (mods) => G.decksFor(mods);
export const modList = () => G.modList(), modsLoaded = () => G.modsLoaded(), modCards = (id) => G.modCards(id);
/**
 * A RUN WITH A MOD ON IS PRACTICE (owner, 2026-12-11): it pays no stars. -> why, or '' for a run that may be paid. The
 * server asks this of a record before it replays it (server/starpay.mjs).
 */
export const practiceRun = (acts) => (modsOf(acts).length ? 'a run with mods on is practice: it pays no stars' : '');
/** The mods a record names (to load before it is replayed). */
export const modsOf = (acts) => { const l = G.decode(acts); return (l && l.opts && l.opts.mods) || []; };
export function create(seed, rev, opts) {
	const s = cleanSeed(seed) || 'bubblebop';
	G.newGame(s, rev || RULES_REV, opts || null);
	cur = sync({ seed: s, acts: '', phase: 'blind', level: 1, total: 0, beaten: 0, run: 'bb' + hash(s) });
	return cur;
}
export function act(S, a) {
	if (!on(S)) return { ok: false, error: 'that run cannot be continued' };
	if (S.acts.length > ACTS_MAX - 24) return { ok: false, error: 'the run is too long' };
	const r = G.act(a);
	sync(S);
	return r;
}
/** The run as it is seen: the engine's view, with what the shell reads (its level and how many there are, a name for the run). */
export function view(S) {
	if (!on(S)) return null;
	const v = G.view();
	// (the shell reads `level` / `levels` as where the run is and how long it is: a level is a blind. The poker hands' own
	// levels are `handLevels`.)
	return { ...v, handLevels: v.levels, run: S.run, level: S.level, levels: LEVELS, total: v.score };
}
/** One line for a watch list: the blind the run is on of the 24 (the shell and the live list read "Level N/24"), then the engine's own line. */
export function label(S) { return on(S) ? 'Level ' + S.level + '/' + LEVELS + ' · ' + G.label() : 'Bubblebop'; }
export function preview(S, path) { return on(S) ? G.preview(path) : null; }
export function starsFor(S) { return on(S) ? G.starsFor() : 0; }
export const serialize = (S) => ({ v: 1, rev: (G.decode(S.acts) || {}).rev || RULES_REV, seed: S.seed, acts: S.acts });
/** A run kept under other rules is not taken up again (its record may not play the same way now). */
export function restore(o) { return o && typeof o.seed === 'string' && typeof o.acts === 'string' && (o.rev == null || (o.rev >= G.REV_MIN && o.rev <= RULES_REV)) ? replay(o.seed, o.acts) : null; }
/** How many actions a record holds (the replay viewer steps through them). */
/** null if that seed and record are not a run that plays (the shell then says the link is broken). */
export function countActions(seed, acts) { const l = G.decode(acts); return l && replay(seed, acts) ? l.length : null; }
/** A run from its record, after its first `upTo` actions. -> S, or null if it does not play. */
export function replay(seed, acts, upTo = Infinity) {
	const s = cleanSeed(seed);
	if (!s || s !== String(seed) || typeof acts !== 'string' || acts.length > ACTS_MAX) return null;
	const list = G.decode(acts); if (!list) return null;
	try { G.newGame(s, list.rev, list.opts); } catch (e) { return null; }   // (the rules and the switches the run was begun under: its record says; a mod of it that is not loaded here: it does not replay)
	const S = { seed: s, acts: '', phase: 'blind', level: 1, total: 0, beaten: 0, run: 'bb' + hash(s) };
	cur = S;
	for (let i = 0; i < list.length && i < upTo; i++) if (!G.act(list[i]).ok) { cur = null; return null; }
	return sync(S);
}
export { W, H } from './board.js';
export const chainMax = (S) => (on(S) ? G.chainMax() : 5);
