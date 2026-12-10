// engine.js — Shadow Circuit's rules (owner, 2026-12-09: a single-player auto-battler against "shadow" teams saved from
// other players' runs; its fights are Poketactica battles; then: "Instead of being 8 levels let's have it be 8 sets of 3
// levels. Let's make it so you can go up to 10 pokemon. Let's add trainers as jokers/charms. When u go to the next
// level you should get to pick from 3 opponents."). Pure and deterministic from a seed, the data it is given and the
// teams it is told to fight: no DOM, no clock, no Math.random.
//
// A run is 24 LEVELS in 8 SETS of 3. Before a level you buy monsters and line them up (3 places in set 1, one more each
// set, 10 in set 8) and hire TRAINERS (up to 5: standing rules, as Balatro's jokers are). Then you fight one team: the
// page offers 3 to pick from (other players' shadows at the same level, or house teams) and tells the engine the one
// picked. THE FIGHT IS A POKETACTICA BATTLE (a watched match, the computer on both seats; 6 figurines of a team on the
// board at a time, the rest in reserve). The third level of a set is a BOSS: whoever you pick fights some levels higher,
// and beating it pays more. A lost fight costs 1 of 3 hearts and the level is fought again. Win all 24 to clear the run.
//
//   setData(data, rows, version)  Poketactica's data ({species, abilities, extra, moves, shapes}) and the roster
//   create(seed) -> S             act(S, action) -> {ok, error?, battle?}     view(S) / label(S)
//   fightSetup(mine, foe, o)      the Poketactica setup of a fight       simulate(mine, foe, bseed, o) -> its result
//   fightRecipe(last)             the Poketactica recipe of a fight, for its page to show (?auto=)
//   houseTeam(seed, level, k) / houseTrainers(seed, level, k)   the 3 teams offered when no shadow is on hand (k: 0..2)
//   serialize(S) / restore(o)     replay(seed, actions, upTo?) -> S
//
// An action: {t:'buy', i, at?} {t:'sell', at} {t:'move', a, b} {t:'train', at} {t:'hire', i} {t:'fire', i} {t:'reroll'}
//            {t:'fight', foe:[{r, lv}], ft?:[trainer id], by?}
// A unit is {r: its place in the roster, lv: 1..3}. A run's recipe is its seed and its actions packed as text (S.acts):
// 'b'+offer+slot, 's'+slot, 'm'+a+b, 't'+slot, 'h'+offer, 'x'+trainer, 'r', 'f'+n+(r, r, lv)*n+m+(trainer)*m. The team
// fought and its trainers are part of the recipe, so a replay needs nothing from the server.
import * as B from '../../poketactica/js/engine/battle.js';
import { arenaById, arenaSetup } from '../../poketactica/js/arenas.js';
import { makeFigurine, battleStats } from '../../poketactica/js/figurine.js';
import { recipeOf } from '../../poketactica/js/replay.js';
import { makeRng } from '../../overworld/rules/rng.js';

export const RULES_REV = 3;     // 3: 24 levels in 8 sets, teams of 10, trainers, bosses, a pick of 3 opponents; 2: a fight is a Poketactica battle; 1: a line fight of this file's own
// The Poketactica rules a fight is played by. Poketactica keeps every older revision of its rules playable (a battle
// made at rev N replays by rev N), so this stays put when Poketactica's rules move on: a run's replay stays the same.
// Raising it is a change to THIS game's rules: bump RULES_REV with it.
export const PT_REV = 13;
export const SETS = 8, PER_SET = 3, LEVELS = SETS * PER_SET;   // 24 fights to win
export const HEARTS = 3, SLOTS = 10, OFFERS = 5, TRAINER_OFFERS = 2, MAX_TRAINERS = 5, REROLL = 1, START_COINS = 10, ROUND_COINS = 8, WIN_COINS = 2, BOSS_COINS = 6, MAX_LV = 3, CHOICES = 3;
export const FIG_LEVEL = Object.freeze([0, 20, 32, 45]);   // a unit's level (1 to 3) as a Poketactica figurine's
export const ARENAS = Object.freeze(['duel-hill', 'duel-moat', 'duel-prism']);   // one level on the first, the next on the second...
export const STEPS_MAX = 400;   // (a match is called on HP at Poketactica's round cap, 30 rounds: 60 phases)
export const STARS = Object.freeze({ PER_LEVEL: 2, WIN: 12 });   // 60 for a cleared run, as before
export const starsFor = (S) => S.wins * STARS.PER_LEVEL + (S.phase === 'won' ? STARS.WIN : 0);
export const setOf = (level) => Math.min(SETS, Math.ceil(level / PER_SET));
export const stageOf = (level) => ((level - 1) % PER_SET) + 1;
export const isBoss = (level) => stageOf(level) === PER_SET;
/** How many levels higher a boss's team fights (set 1: 4 ... set 8: 11). */
export const bossBonus = (level) => (isBoss(level) ? 3 + setOf(level) : 0);

// ---------- trainers: the standing rules a player hires (their place in this list names them in a recipe: add at the end) ----------
const TYPE_TRAINER = (id, name, types) => ({ id, name, price: 5, types, lv: 6, text: types.join(' and ') + ' monsters fight 6 levels higher' });
export const TRAINERS = Object.freeze([
	TYPE_TRAINER('brock', 'Brock', ['Rock', 'Ground']), TYPE_TRAINER('misty', 'Misty', ['Water']), TYPE_TRAINER('surge', 'Lt. Surge', ['Electric']), TYPE_TRAINER('erika', 'Erika', ['Grass']),
	TYPE_TRAINER('koga', 'Koga', ['Poison']), TYPE_TRAINER('sabrina', 'Sabrina', ['Psychic']), TYPE_TRAINER('blaine', 'Blaine', ['Fire']), TYPE_TRAINER('lance', 'Lance', ['Dragon']),
	TYPE_TRAINER('bruno', 'Bruno', ['Fighting']), TYPE_TRAINER('agatha', 'Agatha', ['Ghost']), TYPE_TRAINER('lorelei', 'Lorelei', ['Ice']), TYPE_TRAINER('falkner', 'Falkner', ['Flying']),
	TYPE_TRAINER('bugsy', 'Bugsy', ['Bug']), TYPE_TRAINER('whitney', 'Whitney', ['Normal']), TYPE_TRAINER('jasmine', 'Jasmine', ['Steel']), TYPE_TRAINER('karen', 'Karen', ['Dark']), TYPE_TRAINER('valerie', 'Valerie', ['Fairy']),
	{ id: 'blue', name: 'Blue', price: 8, text: 'All your monsters fight 2 levels higher' },
	{ id: 'red', name: 'Red', price: 7, text: 'The first monster in your line fights 10 levels higher' },
	{ id: 'giovanni', name: 'Giovanni', price: 7, text: '+3 coins after every fight' },
	{ id: 'oak', name: 'Prof. Oak', price: 6, text: 'The shop shows 7 monsters, not 5' },
	{ id: 'joy', name: 'Nurse Joy', price: 7, text: 'Beating a boss gives back 1 heart (3 at most)' },
	{ id: 'bill', name: 'Bill', price: 5, text: 'The first reroll of every shop is free' },
	{ id: 'daycare', name: 'Day-Care Couple', price: 5, text: 'Training a monster costs 1 coin less' },
].map(Object.freeze));
export const trainer = (id) => TRAINERS.find((t) => t.id === id) || null;
const TRAINER_AT = Object.fromEntries(TRAINERS.map((t, i) => [t.id, i]));
/** A list of trainers as the engine takes it: up to 5 known ones, none twice. null when it is not one. */
export function cleanTrainers(list) {
	if (list == null) return [];
	if (!Array.isArray(list) || list.length > MAX_TRAINERS || new Set(list).size !== list.length || !list.every((id) => typeof id === 'string' && TRAINER_AT[id] != null)) return null;
	return list.slice();
}
/** How many levels higher the unit in place `i` of a line fights, for these trainers (the team ones; the rest change the run, not a fight). */
export function levelBonus(u, i, trainers) {
	const types = ROSTER[u.r].types;
	let n = 0;
	for (const id of trainers) { const t = trainer(id); if (!t) continue; if (t.types && t.types.some((x) => types.includes(x))) n += t.lv; if (id === 'blue') n += 2; if (id === 'red' && i === 0) n += 10; }
	return n;
}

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
/** A team as the engine takes it: 1 to 10 units {r, lv}, each a real monster at level 1 to 3. null when it is not one. */
export function cleanTeam(t) {
	if (!Array.isArray(t) || t.length < 1 || t.length > SLOTS || !ROSTER) return null;
	const out = [];
	for (const u of t) { if (!u || !Number.isInteger(u.r) || u.r < 0 || u.r >= ROSTER.length || !Number.isInteger(u.lv) || u.lv < 1 || u.lv > MAX_LV) return null; out.push({ r: u.r, lv: u.lv }); }
	return out;
}

// ---------- a fight: a Poketactica battle ----------
/**
 * A unit as a Poketactica figurine, `bonus` levels higher (its trainers', a boss's). The same monster at the same level
 * is the same figurine for everybody (its ability and moves come from its species and level alone), so a shadow fights
 * exactly as its owner's team did.
 */
export function figurine(u, bonus = 0) {
	const level = FIG_LEVEL[u.lv] + (bonus | 0), k = u.r + ':' + level;
	if (!FIGS.has(k)) FIGS.set(k, makeFigurine(ROSTER[u.r].key, level, makeRng('shadowcircuit:' + ROSTER[u.r].key + ':' + level), DATA, { id: 'sc-' + ROSTER[u.r].key + '-' + level, shinyRate: 0 }));
	return FIGS.get(k);
}
/** A figurine's numbers in a battle (Poketactica's own): {maxHP, atk, def, spa, spd, spe, move, jump, sp, types}. */
export const statsOf = (u, bonus = 0) => battleStats(figurine(u, bonus), DATA);
export const arenaFor = (round) => ARENAS[(Math.max(1, round) - 1) % ARENAS.length];
const fightOpts = (o) => ({ round: Math.max(1, o.round | 0), mt: o.mt || [], ft: o.ft || [], boss: o.boss | 0 });
/**
 * The Poketactica setup of a fight. o: {round, mt: my trainers, ft: the foe's, boss: the levels a boss adds to the foe}.
 * Seat a is `mine`, seat b is `foe`, each in the order it is lined up (the first deploys first; past 6 they wait in reserve).
 */
export function fightSetup(mine, foe, o) {
	const { round, mt, ft, boss } = fightOpts(o);
	const team = (t, side, tr, extra) => t.map((u, i) => ({ ...JSON.parse(JSON.stringify(figurine(u, levelBonus(u, i, tr) + extra))), id: side + i + '-' + ROSTER[u.r].key }));   // (its own copy: a battle may write on a figurine)
	const setup = { ...arenaSetup(arenaById(arenaFor(round)), [{ team: team(mine, 'a', mt, 0), cpu: true }, { team: team(foe, 'b', ft, boss), cpu: true }]), rev: PT_REV };
	setup.pvp.step = true;
	return setup;
}
/**
 * A whole fight, by Poketactica's rules. bseed: the fight's own seed (text). -> {win, winner: 'a' | 'b', steps, turns}
 * steps: how many computer phases were played ({t:'cpu'} actions): with the seed and the setup, the battle's recipe.
 */
export function simulate(mine, foe, bseed, o) {
	const O = fightOpts(o), line = (t) => t.map((u) => u.r + ':' + u.lv).join(',');
	const key = [bseed, O.round, O.boss, O.mt.join('+'), O.ft.join('+'), line(mine), line(foe)].join('|');
	if (FIGHTS.has(key)) return JSON.parse(JSON.stringify(FIGHTS.get(key)));
	const S = B.newBattle(bseed, fightSetup(mine, foe, O), DATA);
	let steps = 0;
	while (!S.over && steps < STEPS_MAX) { if (!B.act(S, { t: 'cpu' }, DATA).ok) break; steps++; }
	const winner = S.pvp.winner === 'a' ? 'a' : 'b';   // (a match that somehow has no winner is not a win)
	const res = { win: winner === 'a' && !!S.over, winner, steps, turns: S.turn, report: reportOf(S) };
	if (FIGHTS.size > 400) FIGHTS.clear();
	FIGHTS.set(key, res);
	return JSON.parse(JSON.stringify(res));
}
/**
 * What each figurine did in a finished battle, read from its log: {a: [[damage dealt, foes knocked out, 1 if it was still
 * standing, 1 if it ever took the field]...], b: [...]}, each side in the order it was lined up.
 */
function reportOf(S) {
	const at = {}, out = { a: [], b: [] };
	for (const u of S.units) if (out[u.side]) { at[u.uid] = [u.side, out[u.side].length]; out[u.side].push([0, 0, u.hp > 0 ? 1 : 0, u.x != null || u.hp <= 0 ? 1 : 0]); }
	for (const e of S.log) {
		if (e.t === 'hit' && at[e.uid] && e.dmg > 0) out[at[e.uid][0]][at[e.uid][1]][0] += e.dmg;
		else if (e.t === 'ko' && at[e.by]) out[at[e.by][0]][at[e.by][1]][1]++;
		if ((e.t === 'deploy' || e.t === 'move') && at[e.uid]) out[at[e.uid][0]][at[e.uid][1]][3] = 1;
	}
	return out;
}
/** The Poketactica recipe of a fight a view holds (last: {mine, foe, mt, ft, boss, bseed, round, steps, by?}), for its page to play (?auto=). */
export function fightRecipe(last) {
	const setup = fightSetup(last.mine, last.foe, last);
	return recipeOf(last.bseed, setup, Array.from({ length: last.steps }, () => ({ t: 'cpu' })), { label: 'Level ' + last.level + (last.boss ? ' · BOSS' : '') + ' · you (blue) against ' + (last.by ? last.by + "'s shadow" : 'the house team'), names: { a: 'Your team', b: last.by ? last.by + "'s team" : 'The house team' } });
}

// ---------- a run ----------
const TIER_ODDS = [[70, 25, 5, 0, 0], [50, 32, 15, 3, 0], [38, 32, 21, 8, 1], [28, 30, 25, 13, 4], [20, 27, 27, 18, 8], [15, 23, 28, 22, 12], [10, 20, 29, 25, 16], [8, 16, 28, 28, 20]];
const oddsFor = (level) => TIER_ODDS[setOf(level) - 1];
export const capFor = (level) => Math.min(SLOTS, 2 + setOf(level));   // 3 places in set 1, one more each set, 10 in set 8
const pickTier = (rnd, level) => { const w = oddsFor(level); let x = rnd() * 100; for (let t = 0; t < 5; t++) { x -= w[t]; if (x < 0) return t + 1; } return 1; };
const pickMon = (rnd, level) => { const pool = BY_TIER[pickTier(rnd, level)]; return pool[Math.floor(rnd() * pool.length)]; };
const has = (S, id) => S.trainers.includes(id);
export const offersFor = (S) => OFFERS + (has(S, 'oak') ? 2 : 0);
function makeOffers(S) {
	const out = []; for (let i = 0; i < offersFor(S); i++) { const r = pickMon(() => roll(S), S.level); out.push({ r, price: ROSTER[r].price }); }
	S.offers = out;
	const free = TRAINERS.filter((t) => !S.trainers.includes(t.id)), hire = [];
	for (let i = 0; i < TRAINER_OFFERS && free.length; i++) { const t = free.splice(Math.floor(roll(S) * free.length), 1)[0]; hire.push({ id: t.id, price: t.price }); }
	S.hire = hire;
}
/**
 * One of the 3 teams offered at a level when no shadow is on hand (k: 0, 1, 2): the same for the same seed, level and k,
 * and worth about what a player could field by then.
 */
export function houseTeam(seed, level, k = 0) {
	const rnd = rngFrom(hash('house:' + seed + ':' + level + ':' + k));
	let budget = 1 + 4.5 * level;
	const team = [], cap = capFor(level);
	for (let n = 0; n < 60 && team.length < cap; n++) { const r = pickMon(rnd, level); if (ROSTER[r].price <= budget * 0.6 + 2 && ROSTER[r].price <= budget && !team.some((u) => u.r === r)) { team.push({ r, lv: 1 }); budget -= ROSTER[r].price; } }
	if (!team.length) team.push({ r: BY_TIER[1][Math.floor(rnd() * BY_TIER[1].length)], lv: 1 });
	for (let n = 0; n < 40; n++) { const u = team[Math.floor(rnd() * team.length)], cost = ROSTER[u.r].price * u.lv; if (u.lv < MAX_LV && cost <= budget) { u.lv++; budget -= cost; } }
	return team;
}
/** That house team's trainers: none in the first 2 sets, then 1, then 2 (type trainers that suit its monsters when there are any). */
export function houseTrainers(seed, level, k = 0) {
	const n = Math.min(2, Math.floor((setOf(level) - 1) / 2)), out = [];
	if (!n) return out;
	const rnd = rngFrom(hash('housetr:' + seed + ':' + level + ':' + k)), team = houseTeam(seed, level, k);
	const fit = TRAINERS.filter((t) => t.types && team.some((u) => ROSTER[u.r].types.some((x) => t.types.includes(x))));
	const pool = fit.length ? fit : TRAINERS.filter((t) => t.types);
	for (let i = 0; i < n && pool.length; i++) out.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0].id);
	return out;
}
export function create(seed) {
	const s = cleanSeed(seed);
	if (!s || !ROSTER) return null;
	const S = { v: 1, rev: RULES_REV, roster: ROSTER_V, seed: s, level: 1, phase: 'shop', round: 1, wins: 0, losses: 0, hearts: HEARTS, coins: START_COINS, team: Array(SLOTS).fill(null), trainers: [],
		offers: [], hire: [], rerolls: 0, total: 0, n: 0, rs: hash('shadowcircuit:' + s), acts: '', last: null };
	makeOffers(S);
	return S;
}
/** The seed of the fight a run would have now (its round's). */
export const fightSeed = (S) => 'sc-' + hash('fight:' + S.seed + ':' + S.round).toString(36);
/** A rough measure of a line's strength with these trainers (and a boss's levels): the sum of its figurines' numbers, over 10. For the choice of 3 teams. */
export function power(team, trainers = [], extra = 0) {
	let n = 0;
	team.forEach((u, i) => { const s = statsOf(u, levelBonus(u, i, trainers) + extra); n += s.maxHP + s.atk + s.def + s.spa + s.spd + s.spe; });
	return Math.round(n / 10);
}
export const teamOf = (S) => S.team.filter(Boolean).map((u) => ({ r: u.r, lv: u.lv }));
export const trainCost = (u, S) => (u.lv >= MAX_LV ? null : Math.max(1, ROSTER[u.r].price * u.lv - (S && has(S, 'daycare') ? 1 : 0)));
export const sellValue = (u) => Math.floor(u.spent / 2);
export const rerollCost = (S) => (has(S, 'bill') && S.rerolls === 0 ? 0 : REROLL);
/** What the fight a run is about to have would be given: {round, mt, boss} (the foe's trainers come with the foe). */
export const fightOf = (S) => ({ round: S.round, mt: S.trainers.slice(), boss: bossBonus(S.level) });

export function act(S, a) {
	const no = (error) => ({ ok: false, error });
	if (!S || !a) return no('no run');
	if (S.phase !== 'shop') return no('not now');
	const cap = capFor(S.level), slot = (x) => Number.isInteger(x) && x >= 0 && x < cap;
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
		const cost = trainCost(u, S);
		if (cost == null) return no('it is at its top level');
		if (S.coins < cost) return no('not enough coins');
		S.coins -= cost; u.spent += cost; u.lv++; S.acts += 't' + A64[a.at];
		return { ok: true };
	}
	if (a.t === 'hire') {
		const i = a.i, o = S.hire[i];
		if (!Number.isInteger(i) || !o) return no('nobody there');
		if (S.trainers.length >= MAX_TRAINERS) return no('you have ' + MAX_TRAINERS + ' trainers: let one go first');
		if (S.coins < o.price) return no('not enough coins');
		S.coins -= o.price; S.trainers.push(o.id); S.hire[i] = null; S.acts += 'h' + A64[i];
		return { ok: true };
	}
	if (a.t === 'fire') {
		const i = a.i, id = Number.isInteger(i) ? S.trainers[i] : null;
		if (!id) return no('nobody there');
		S.trainers.splice(i, 1); S.coins += Math.floor(trainer(id).price / 2); S.acts += 'x' + A64[i];
		return { ok: true };
	}
	if (a.t === 'reroll') {
		const cost = rerollCost(S);
		if (S.coins < cost) return no('not enough coins');
		S.coins -= cost; S.rerolls++; makeOffers(S); S.acts += 'r';
		return { ok: true };
	}
	if (a.t === 'fight') {
		const mine = teamOf(S), foe = cleanTeam(a.foe), ft = cleanTrainers(a.ft);
		if (!mine.length) return no('put a monster on your team first');
		if (!foe || !ft) return no('that is not a team');
		const bseed = fightSeed(S), level = S.level, boss = bossBonus(level), o = { round: S.round, mt: S.trainers.slice(), ft, boss };
		const b = simulate(mine, foe, bseed, o);
		S.n++;
		S.acts += 'f' + A64[foe.length] + foe.map((u) => A64[u.r >> 6] + A64[u.r & 63] + A64[u.lv]).join('') + A64[ft.length] + ft.map((id) => A64[TRAINER_AT[id]]).join('');
		const by = typeof a.by === 'string' && /^[A-Za-z0-9_]{1,24}$/.test(a.by) ? a.by : '';
		let coins = ROUND_COINS + (has(S, 'giovanni') ? 3 : 0), healed = 0;
		if (b.win) { S.wins++; S.total = S.wins; coins += WIN_COINS + (boss ? BOSS_COINS : 0); if (boss && has(S, 'joy') && S.hearts < HEARTS) { S.hearts++; healed = 1; } }
		else { S.losses++; S.hearts--; }
		S.level = Math.min(LEVELS, S.wins + 1);
		S.last = { n: S.n, round: S.round, level, set: setOf(level), stage: stageOf(level), boss, mine, foe, mt: o.mt, ft, bseed, steps: b.steps, turns: b.turns, report: b.report, arena: arenaFor(S.round), win: b.win, by, coins, healed, wins: S.wins, hearts: S.hearts };
		if (S.wins >= LEVELS) S.phase = 'won';
		else if (S.hearts <= 0) S.phase = 'lost';
		else { S.round++; S.coins += coins; S.rerolls = 0; makeOffers(S); }
		return { ok: true, battle: b };
	}
	return no('unknown action');
}

/** What the table shows (and what a spectator is sent): not the seed, nor the shops to come. A fight is shown by Poketactica's page from fightRecipe(last). */
export function view(S) {
	if (!S) return null;
	return { v: S.v, rev: S.rev, roster: S.roster, run: hash('run:' + S.seed).toString(36), level: S.level, levels: LEVELS, phase: S.phase, round: S.round, wins: S.wins, losses: S.losses, hearts: S.hearts,
		set: setOf(S.level), stage: stageOf(S.level), boss: bossBonus(S.level), coins: S.coins, cap: capFor(S.level), team: S.team.map((u) => (u ? { ...u } : null)), trainers: S.trainers.slice(),
		offers: S.offers.map((o) => (o ? { ...o } : null)), hire: S.hire.map((o) => (o ? { ...o } : null)), reroll: rerollCost(S), total: S.total, n: S.n,
		last: S.last ? { ...S.last, mine: S.last.mine.map((u) => ({ ...u })), foe: S.last.foe.map((u) => ({ ...u })), mt: S.last.mt.slice(), ft: S.last.ft.slice(), report: S.last.report ? JSON.parse(JSON.stringify(S.last.report)) : null } : null, stars: starsFor(S) };
}
export function label(S) {
	if (!S) return '';
	if (S.phase === 'won') return 'Cleared all ' + LEVELS + ' levels';
	return 'Level ' + S.level + '/' + LEVELS + ' · set ' + setOf(S.level) + (isBoss(S.level) ? ' boss' : '') + ' · ' + S.hearts + (S.hearts === 1 ? ' heart' : ' hearts');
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
		else if (c === 'h') a = { t: 'hire', i: idx() };
		else if (c === 'x') a = { t: 'fire', i: idx() };
		else if (c === 'r') a = { t: 'reroll' };
		else if (c === 'f') {
			const cnt = idx(), foe = []; for (let i = 0; i < cnt; i++) { const hi = idx(), lo = idx(), lv = idx(); foe.push({ r: hi * 64 + lo, lv }); }
			const m = idx(), ft = []; for (let i = 0; i < m; i++) { const t = TRAINERS[idx()]; ft.push(t ? t.id : '?'); }
			a = { t: 'fight', foe, ft };
		}
		else return null;
		if (!act(S, a).ok) return null;
		n++;
	}
	S.steps = n;
	return S;
}
export function countActions(seed, acts) { const S = replay(seed, acts); return S ? S.steps : null; }
