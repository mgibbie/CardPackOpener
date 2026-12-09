// engine.js — Shadow Circuit's rules (owner, 2026-12-09: a single-player auto-battler against "shadow" teams saved from
// other players' runs, watched live, replayed, in the Balatro look; then, the same day: "needs to have its auto battling
// happen in a more poketactica setting"). Pure and deterministic from a seed, the data it is given and the teams it is
// told to fight: no DOM, no clock, no Math.random.
//
// A run: you buy monsters for coins and line up to 5 of them. Then you fight a team another player fielded at the same
// point of their own run (or, when there is none, a house team). THE FIGHT IS A POKETACTICA BATTLE: both teams are
// Poketactica figurines on one of its duel arenas, its own engine plays it (poketactica/js/engine/battle.js, a "watched
// match": the computer on both seats, setup.pvp.step), and whoever its rules say won, won. Win 8 fights before you lose 3
// and the run is cleared.
//
//   setData(data, rows, version)  Poketactica's data ({species, abilities, extra, moves, shapes}) and the roster
//                                 (shadowcircuit/data/roster_v<version>.json); a run records the roster's version
//   create(seed) -> S             act(S, action) -> {ok, error?, battle?}     view(S) / label(S)
//   fightSetup(mine, foe, round)  the Poketactica setup of a fight       simulate(mine, foe, bseed, round) -> its result
//   fightRecipe(last)             the Poketactica recipe of a fight, for its page to show (?auto=)
//   houseTeam(seed, round)        the team met when no shadow is on hand
//   serialize(S) / restore(o)     replay(seed, actions, upTo?) -> S
//
// An action: {t:'buy', i, at?} {t:'sell', at} {t:'move', a, b} {t:'train', at} {t:'reroll'} {t:'fight', foe:[{r, lv}], by?}
// A unit is {r: its place in the roster, lv: 1..3}. A run's recipe is its seed and its actions packed as text (S.acts):
// 'b'+offer+slot, 's'+slot, 'm'+a+b, 't'+slot, 'r', 'f'+n+(r, r, lv)*n. The team fought is part of the recipe, so a
// replay needs nothing from the server.
import * as B from '../../poketactica/js/engine/battle.js';
import { arenaById, arenaSetup } from '../../poketactica/js/arenas.js';
import { makeFigurine, battleStats } from '../../poketactica/js/figurine.js';
import { recipeOf } from '../../poketactica/js/replay.js';
import { makeRng } from '../../overworld/rules/rng.js';

export const RULES_REV = 2;     // 2: a fight is a Poketactica battle (1: a line fight of this file's own, live for a few hours)
// The Poketactica rules a fight is played by. Poketactica keeps every older revision of its rules playable (a battle
// made at rev N replays by rev N), so this stays put when Poketactica's rules move on: a run's replay stays the same.
// Raising it is a change to THIS game's rules: bump RULES_REV with it.
export const PT_REV = 13;
export const LEVELS = 8;        // fights to win
export const HEARTS = 3, SLOTS = 5, OFFERS = 5, REROLL = 1, START_COINS = 10, ROUND_COINS = 8, WIN_COINS = 2, MAX_LV = 3;
export const FIG_LEVEL = Object.freeze([0, 20, 32, 45]);   // a unit's level (1 to 3) as a Poketactica figurine's
export const ARENAS = Object.freeze(['duel-hill', 'duel-moat', 'duel-prism']);   // round 1 on the first, round 2 on the next...
export const STEPS_MAX = 400;   // (a match is called on HP at Poketactica's round cap, 30 rounds: 60 phases)
export const STARS = Object.freeze({ PER_LEVEL: 5, WIN: 20 });
export const starsFor = (S) => S.wins * STARS.PER_LEVEL + (S.phase === 'won' ? STARS.WIN : 0);

// ---------- the data and the roster ----------
let DATA = null, ROSTER = null, ROSTER_V = 0, BY_TIER = null;
const FIGS = new Map(), FIGHTS = new Map();
/** data: Poketactica's; rows: [species key, tier] */
export function setData(data, rows, version) {
	DATA = data;
	ROSTER = rows.map((r, i) => { const s = data.species[r[0]]; return s ? Object.freeze({ i, key: r[0], name: s.name, sprite: s.sprite, types: Object.freeze(s.types.slice()), tier: r[1], price: r[1] + 1 }) : null; });
	if (ROSTER.some((m) => !m)) { ROSTER = null; throw new Error('the roster names a species the data does not have'); }
	ROSTER_V = version | 0;
	BY_TIER = [[], [], [], [], [], []]; for (const m of ROSTER) BY_TIER[m.tier].push(m.i);
	FIGS.clear(); FIGHTS.clear();
}
export const rosterVersion = () => ROSTER_V;
export const ROSTER_VERSION = 2;   // the file this build ships: shadowcircuit/data/roster_v2.json
export const mon = (r) => (ROSTER && ROSTER[r]) || null;
export const rosterSize = () => (ROSTER ? ROSTER.length : 0);
export const dataOf = () => DATA;

// ---------- numbers ----------
export function hash(str) { let h = 2166136261 >>> 0; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } h ^= h >>> 15; h = Math.imul(h, 2246822507) >>> 0; h ^= h >>> 13; return h >>> 0; }
function next(state) { const a = (state + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return [a, ((t ^ (t >>> 14)) >>> 0) / 4294967296]; }
function roll(S) { const [a, v] = next(S.rs); S.rs = a; return v; }
const rngFrom = (seed) => { let s = seed >>> 0; return () => { const [a, v] = next(s); s = a; return v; }; };
export const cleanSeed = (s) => { const t = String(s == null ? '' : s).trim(); return /^[A-Za-z0-9_-]{1,24}$/.test(t) ? t : null; };
const A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
export const fmt = (n) => String(Math.floor(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
/** A team as the engine takes it: 1 to 5 units {r, lv}, each a real monster at level 1 to 3. null when it is not one. */
export function cleanTeam(t) {
	if (!Array.isArray(t) || t.length < 1 || t.length > SLOTS || !ROSTER) return null;
	const out = [];
	for (const u of t) { if (!u || !Number.isInteger(u.r) || u.r < 0 || u.r >= ROSTER.length || !Number.isInteger(u.lv) || u.lv < 1 || u.lv > MAX_LV) return null; out.push({ r: u.r, lv: u.lv }); }
	return out;
}

// ---------- a fight: a Poketactica battle ----------
/**
 * A unit as a Poketactica figurine. The same monster at the same level is the same figurine for everybody (its ability
 * and moves come from its species and level alone), so a shadow fights exactly as its owner's team did.
 */
export function figurine(u) {
	const k = u.r + ':' + u.lv;
	if (!FIGS.has(k)) FIGS.set(k, makeFigurine(ROSTER[u.r].key, FIG_LEVEL[u.lv], makeRng('shadowcircuit:' + ROSTER[u.r].key + ':' + u.lv), DATA, { id: 'sc-' + ROSTER[u.r].key + '-' + u.lv, shinyRate: 0 }));
	return FIGS.get(k);
}
/** A figurine's numbers in a battle (Poketactica's own): {maxHP, atk, def, spa, spd, spe, move, jump, sp, types}. */
export const statsOf = (u) => battleStats(figurine(u), DATA);
export const arenaFor = (round) => ARENAS[(Math.max(1, round) - 1) % ARENAS.length];
/** The Poketactica setup of a fight: seat a is `mine`, seat b is `foe`, each in the order it is lined up (the first deploys first). */
export function fightSetup(mine, foe, round) {
	const team = (t, side) => t.map((u, i) => ({ ...JSON.parse(JSON.stringify(figurine(u))), id: side + i + '-' + ROSTER[u.r].key }));   // (its own copy: a battle may write on a figurine)
	const setup = { ...arenaSetup(arenaById(arenaFor(round)), [{ team: team(mine, 'a'), cpu: true }, { team: team(foe, 'b'), cpu: true }]), rev: PT_REV };
	setup.pvp.step = true;
	return setup;
}
/**
 * A whole fight, by Poketactica's rules. bseed: the fight's own seed (text). -> {win, winner: 'a' | 'b', steps, turns}
 * steps: how many computer phases were played ({t:'cpu'} actions): with the seed and the setup, the battle's recipe.
 */
export function simulate(mine, foe, bseed, round) {
	const key = bseed + '|' + round + '|' + mine.map((u) => u.r + ':' + u.lv).join(',') + '|' + foe.map((u) => u.r + ':' + u.lv).join(',');
	if (FIGHTS.has(key)) return { ...FIGHTS.get(key) };
	const S = B.newBattle(bseed, fightSetup(mine, foe, round), DATA);
	let steps = 0;
	while (!S.over && steps < STEPS_MAX) { if (!B.act(S, { t: 'cpu' }, DATA).ok) break; steps++; }
	const winner = S.pvp.winner === 'a' ? 'a' : 'b';   // (a match that somehow has no winner is not a win)
	const res = { win: winner === 'a' && !!S.over, winner, steps, turns: S.turn };
	if (FIGHTS.size > 400) FIGHTS.clear();
	FIGHTS.set(key, res);
	return { ...res };
}
/** The Poketactica recipe of a fight a view holds (last: {mine, foe, bseed, round, steps, by?}), for its page to play (?auto=). */
export function fightRecipe(last) {
	const setup = fightSetup(last.mine, last.foe, last.round);
	return recipeOf(last.bseed, setup, Array.from({ length: last.steps }, () => ({ t: 'cpu' })), { label: 'Round ' + last.round + ' · you (blue base) against ' + (last.by ? last.by + "'s shadow" : 'the house team') });
}

// ---------- a run ----------
const TIER_ODDS = [[70, 25, 5, 0, 0], [45, 33, 17, 5, 0], [30, 30, 25, 12, 3], [20, 25, 28, 19, 8], [12, 20, 30, 25, 13]];
const oddsFor = (round) => TIER_ODDS[Math.min(4, (round - 1) >> 1)];
export const capFor = (round) => Math.min(SLOTS, 3 + ((round - 1) >> 1));   // 3 places, then 4 from round 3, 5 from round 5
const pickTier = (rnd, round) => { const w = oddsFor(round); let x = rnd() * 100; for (let t = 0; t < 5; t++) { x -= w[t]; if (x < 0) return t + 1; } return 1; };
const pickMon = (rnd, round) => { const pool = BY_TIER[pickTier(rnd, round)]; return pool[Math.floor(rnd() * pool.length)]; };
function makeOffers(S) { const out = []; for (let i = 0; i < OFFERS; i++) { const r = pickMon(() => roll(S), S.round); out.push({ r, price: ROSTER[r].price }); } return out; }
/** The team met in a round when no shadow is on hand: the same for the same seed and round, and worth what a player could field by then. */
export function houseTeam(seed, round) {
	const rnd = rngFrom(hash('house:' + seed + ':' + round));
	let budget = 2 + 5.5 * round;
	const team = [], cap = capFor(round);
	for (let n = 0; n < 40 && team.length < cap; n++) { const r = pickMon(rnd, round); if (ROSTER[r].price <= budget && !team.some((u) => u.r === r)) { team.push({ r, lv: 1 }); budget -= ROSTER[r].price; } }
	if (!team.length) team.push({ r: BY_TIER[1][Math.floor(rnd() * BY_TIER[1].length)], lv: 1 });
	for (let n = 0; n < 20; n++) { const u = team[Math.floor(rnd() * team.length)], cost = ROSTER[u.r].price * u.lv; if (u.lv < MAX_LV && cost <= budget) { u.lv++; budget -= cost; } }
	return team;
}
export function create(seed) {
	const s = cleanSeed(seed);
	if (!s || !ROSTER) return null;
	const S = { v: 1, rev: RULES_REV, roster: ROSTER_V, seed: s, level: 1, phase: 'shop', round: 1, wins: 0, losses: 0, hearts: HEARTS, coins: START_COINS, team: Array(SLOTS).fill(null),
		offers: [], rerolls: 0, total: 0, n: 0, rs: hash('shadowcircuit:' + s), acts: '', last: null };
	S.offers = makeOffers(S);
	return S;
}
/** The seed of the fight a run would have now (its round's). */
export const fightSeed = (S) => 'sc-' + hash('fight:' + S.seed + ':' + S.round).toString(36);
export const teamOf = (S) => S.team.filter(Boolean).map((u) => ({ r: u.r, lv: u.lv }));
export const trainCost = (u) => (u.lv >= MAX_LV ? null : ROSTER[u.r].price * u.lv);
export const sellValue = (u) => Math.floor(u.spent / 2);

export function act(S, a) {
	const no = (error) => ({ ok: false, error });
	if (!S || !a) return no('no run');
	if (S.phase !== 'shop') return no('not now');
	const cap = capFor(S.round), slot = (x) => Number.isInteger(x) && x >= 0 && x < cap;
	if (a.t === 'buy') {
		const i = a.i, o = S.offers[i];
		if (!Number.isInteger(i) || !o) return no('nothing there');
		const at = a.at == null ? S.team.findIndex((u, k) => !u && k < cap) : a.at;
		if (!slot(at)) return no(a.at == null ? 'your team is full: sell a monster first' : 'no such place on your team');
		if (S.team[at]) return no('that place is taken');
		if (S.coins < o.price) return no('not enough coins');
		S.coins -= o.price; S.team[at] = { r: o.r, lv: 1, spent: o.price }; S.offers[i] = null; S.acts += 'b' + A64[i] + A64[at];
		return { ok: true, at };
	}
	if (a.t === 'sell') {
		if (!slot(a.at) || !S.team[a.at]) return no('nothing there');
		S.coins += sellValue(S.team[a.at]); S.team[a.at] = null; S.acts += 's' + A64[a.at];
		return { ok: true };
	}
	if (a.t === 'move') {
		if (!slot(a.a) || !slot(a.b) || a.a === a.b) return no('no such place on your team');
		if (!S.team[a.a] && !S.team[a.b]) return no('nothing there');
		[S.team[a.a], S.team[a.b]] = [S.team[a.b], S.team[a.a]]; S.acts += 'm' + A64[a.a] + A64[a.b];
		return { ok: true };
	}
	if (a.t === 'train') {
		const u = slot(a.at) ? S.team[a.at] : null;
		if (!u) return no('nothing there');
		const cost = trainCost(u);
		if (cost == null) return no('it is at its top level');
		if (S.coins < cost) return no('not enough coins');
		S.coins -= cost; u.spent += cost; u.lv++; S.acts += 't' + A64[a.at];
		return { ok: true };
	}
	if (a.t === 'reroll') {
		if (S.coins < REROLL) return no('not enough coins');
		S.coins -= REROLL; S.rerolls++; S.offers = makeOffers(S); S.acts += 'r';
		return { ok: true };
	}
	if (a.t === 'fight') {
		const mine = teamOf(S), foe = cleanTeam(a.foe);
		if (!mine.length) return no('put a monster on your team first');
		if (!foe) return no('that is not a team');
		const bseed = fightSeed(S);
		const b = simulate(mine, foe, bseed, S.round);
		S.n++;
		S.acts += 'f' + A64[foe.length] + foe.map((u) => A64[u.r >> 6] + A64[u.r & 63] + A64[u.lv]).join('');
		const by = typeof a.by === 'string' && /^[A-Za-z0-9_]{1,24}$/.test(a.by) ? a.by : '';
		if (b.win) { S.wins++; S.total = S.wins; } else { S.losses++; S.hearts--; }
		S.level = S.wins + 1;
		S.last = { n: S.n, round: S.round, mine, foe, bseed, steps: b.steps, turns: b.turns, arena: arenaFor(S.round), win: b.win, by, wins: S.wins, hearts: S.hearts };
		if (S.wins >= LEVELS) S.phase = 'won';
		else if (S.hearts <= 0) S.phase = 'lost';
		else { S.round++; S.coins += ROUND_COINS + (b.win ? WIN_COINS : 0); S.rerolls = 0; S.offers = makeOffers(S); }
		return { ok: true, battle: b };
	}
	return no('unknown action');
}

/** What the table shows (and what a spectator is sent): not the seed, nor the shops to come. A fight is shown by Poketactica's page from fightRecipe(last). */
export function view(S) {
	if (!S) return null;
	return { v: S.v, rev: S.rev, roster: S.roster, run: hash('run:' + S.seed).toString(36), level: S.level, levels: LEVELS, phase: S.phase, round: S.round, wins: S.wins, losses: S.losses, hearts: S.hearts,
		coins: S.coins, cap: capFor(S.round), team: S.team.map((u) => (u ? { ...u } : null)), offers: S.offers.map((o) => (o ? { ...o } : null)), reroll: REROLL, total: S.total, n: S.n,
		last: S.last ? { ...S.last, mine: S.last.mine.map((u) => ({ ...u })), foe: S.last.foe.map((u) => ({ ...u })) } : null, stars: starsFor(S) };
}
export function label(S) {
	if (!S) return '';
	if (S.phase === 'won') return 'Cleared all ' + LEVELS + ' levels';
	return 'Level ' + S.level + '/' + LEVELS + ' · round ' + S.round + ' · ' + S.hearts + (S.hearts === 1 ? ' heart' : ' hearts');
}
export const serialize = (S) => JSON.parse(JSON.stringify(S));
export function restore(o) {
	if (!o || typeof o !== 'object' || o.v !== 1 || o.rev !== RULES_REV || !cleanSeed(o.seed) || typeof o.acts !== 'string' || o.roster !== ROSTER_V) return null;
	const S = replay(o.seed, o.acts);   // a save is trusted only as far as its recipe replays
	if (!S || S.phase !== o.phase || S.level !== o.level || S.round !== o.round || S.coins !== o.coins) return null;
	if (S.last && o.last && typeof o.last.by === 'string' && /^[A-Za-z0-9_]{1,24}$/.test(o.last.by)) S.last.by = o.last.by;   // (whose shadow it was is not in the recipe)
	return S;
}
export function replay(seed, acts, upTo = Infinity) {
	const S = create(seed);
	if (!S || typeof acts !== 'string' || !/^[A-Za-z0-9_-]*$/.test(acts)) return null;
	let k = 0, n = 0;
	const idx = () => A64.indexOf(acts[k++]);
	while (k < acts.length && n < upTo) {
		const c = acts[k++];
		let a = null;
		if (c === 'b') a = { t: 'buy', i: idx(), at: idx() };
		else if (c === 's') a = { t: 'sell', at: idx() };
		else if (c === 'm') a = { t: 'move', a: idx(), b: idx() };
		else if (c === 't') a = { t: 'train', at: idx() };
		else if (c === 'r') a = { t: 'reroll' };
		else if (c === 'f') { const cnt = idx(), foe = []; for (let i = 0; i < cnt; i++) { const hi = idx(), lo = idx(), lv = idx(); foe.push({ r: hi * 64 + lo, lv }); } a = { t: 'fight', foe }; }
		else return null;
		if (!act(S, a).ok) return null;
		n++;
	}
	S.steps = n;
	return S;
}
export function countActions(seed, acts) { const S = replay(seed, acts); return S ? S.steps : null; }
