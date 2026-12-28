// frontier.js — the BATTLE FRONTIER (Battle Tower MVP). A champion-gated post-game
// facility: face generated trainers back-to-back; each win extends your streak and
// earns a Battle Point (BP). A loss ends the run. Pure helpers here (opponent
// generation + BP persistence); main.js drives the battle loop through the engine.
import { safeLoad, safeSave } from './safestore.js';
import { buildMon } from './battle.js';

// the seven facilities, each a variation on the shared streak/BP core:
//  heal   — full-heal between bouts (false = an endurance run, HP carries over)
//  rounds — Infinity for an endless streak, or a fixed count (a tournament/match)
//  rental — battle with a GENERATED team instead of your own party (Factory)
//  bpWin  — BP per victory; bonus — extra BP for completing a fixed run
//  level  — 'party' (match your team), 50 (fixed), or 'party+5' (harder)
//  rooms  — Pike: some steps are a lucky room (free BP, no battle)
//  double — two POKeMON a side at a time; partner — and one of the two beside you is another trainer's (ow_tower.js)
//  about  — what the counter says about it
export const FACILITIES = {
	tower:   { name: 'BATTLE TOWER',   heal: true,  rounds: Infinity, rental: false, bpWin: 1, level: 'party',   size: 3 },
	// the TOWER's other counters. No BRAINS entry (the original's DOUBLES and MULTIS have no Brain either); they pay more a win
	towerdoubles: { name: 'BATTLE TOWER DOUBLES', heal: true, rounds: Infinity, rental: false, bpWin: 2, level: 'party', size: 4, double: true, about: 'DOUBLE BATTLES: two POKeMON at a time, against trainers with four.' },
	towermultis:  { name: 'BATTLE TOWER MULTIS',  heal: true, rounds: Infinity, rental: false, bpWin: 2, level: 'party', size: 4, double: true, partner: true, about: 'MULTI BATTLES: you and a partner bring two POKeMON each, against two trainers.' },
	dome:    { name: 'BATTLE DOME',    heal: true,  rounds: 5,        rental: false, bpWin: 1, bonus: 5, level: 'party', size: 3, unit: 'Round' },
	factory: { name: 'BATTLE FACTORY', heal: true,  rounds: Infinity, rental: true,  bpWin: 1, level: 50,        size: 3 },
	palace:  { name: 'BATTLE PALACE',  heal: false, rounds: Infinity, rental: false, bpWin: 1, level: 'party',   size: 3 },
	arena:   { name: 'BATTLE ARENA',   heal: false, rounds: 3,        rental: false, bpWin: 1, bonus: 3, level: 'party', size: 3, unit: 'Round' },
	pike:    { name: 'BATTLE PIKE',    heal: true,  rounds: Infinity, rental: false, bpWin: 1, level: 'party',   size: 3, rooms: true },
	pyramid: { name: 'BATTLE PYRAMID', heal: false, rounds: Infinity, rental: false, bpWin: 2, level: 'party+5', size: 3 },
	// BATTLE TENTS — the three mid-game warm-ups for the Frontier. Their lobbies
	// were reachable and completely inert: the decomp scripts are hard-blocked
	// (plotBlocked, main.js) and no FACILITY_LOBBIES row pointed at them, so the
	// player walked into three buildings in three towns and nothing happened.
	// Each mirrors the Frontier facility it is a warm-up for, over 3 rounds.
	// Deliberately NOT champion-gated, unlike everything else here — and with no
	// BRAINS entry, so brainTier() never gives their last round to a Brain.
	slateporttent:  { name: 'SLATEPORT BATTLE TENT',  heal: true,  rounds: 3, rental: false, bpWin: 1, bonus: 3, level: 'party', size: 3, unit: 'Round' },
	verdanturftent: { name: 'VERDANTURF BATTLE TENT', heal: false, rounds: 3, rental: false, bpWin: 1, bonus: 3, level: 'party', size: 3, unit: 'Round' },
	fallarbortent:  { name: 'FALLARBOR BATTLE TENT',  heal: true,  rounds: 3, rental: true,  bpWin: 1, bonus: 3, level: 50,      size: 3, unit: 'Round' },
};

// each facility's FRONTIER BRAIN — the boss who challenges you at streak milestones
export const BRAINS = {
	tower:   { name: 'ANABEL',  title: 'Salon Maiden' },
	dome:    { name: 'TUCKER',  title: 'Dome Ace' },
	factory: { name: 'NOLAND',  title: 'Factory Head' },
	palace:  { name: 'SPENSER', title: 'Palace Maven' },
	arena:   { name: 'GRETA',   title: 'Arena Tycoon' },
	pike:    { name: 'LUCY',    title: 'Pike Queen' },
	pyramid: { name: 'BRANDON', title: 'Pyramid King' },
};
/** The symbol a Brain defends in this round, or null when no Brain comes. An endless facility: at streaks 7 (SILVER) and
 *  21 (GOLD). A facility of a few rounds (the Dome, the Arena) never gets that far, so its Brain is the LAST round: for the
 *  SILVER symbol, and for the GOLD one on every run after that (owner, 2026-12-25). */
export function brainTier(round, facility) {
	const rounds = FACILITIES[facility]?.rounds;
	if (rounds && !BRAINS[facility]) return null;
	if (Number.isFinite(rounds)) return round === rounds ? (getSymbols()[facility] ? 'gold' : 'silver') : null;
	return round === 21 ? 'gold' : round === 7 ? 'silver' : null;
}

const SYMBOL_KEY = 'magepunk_frontier_symbols';
export function getSymbols() { const s = safeLoad(SYMBOL_KEY, {}); return (s && typeof s === 'object') ? s : {}; }
export function earnSymbol(facility, tier) {
	const s = getSymbols();
	if (s[facility] !== 'gold') { s[facility] = tier; safeSave(SYMBOL_KEY, s); } // gold outranks silver
	return s[facility];
}

// the BP EXCHANGE stock (ids exist in bag.js ITEMS) — spend BP earned in the facilities
export const BP_SHOP = [
	{ id: 'rarecandy',  cost: 48 },
	{ id: 'choiceband', cost: 48 },
	{ id: 'choicespecs',cost: 48 },
	{ id: 'choicescarf',cost: 48 },
	{ id: 'lifeorb',    cost: 48 },
	{ id: 'leftovers',  cost: 48 },
	{ id: 'focussash',  cost: 48 },
	{ id: 'fullrestore',cost: 6 },
	{ id: 'maxrevive',  cost: 12 },
];

const BP_KEY = 'magepunk_bp';
const STREAK_KEY = 'magepunk_frontier_best'; // the best streak in any facility
const STREAKS_KEY = 'magepunk_frontier_streaks'; // { facility: its best streak } (since 2026-12-28)

export function getBP() { return safeLoad(BP_KEY, 0) | 0; }
export function addBP(n) { safeSave(BP_KEY, Math.max(0, getBP() + (n | 0))); return getBP(); }
export function spendBP(n) { if (getBP() < n) return false; safeSave(BP_KEY, getBP() - n); return true; }

export function bestStreak() { return safeLoad(STREAK_KEY, 0) | 0; }
const streaks = () => { const s = safeLoad(STREAKS_KEY, {}); return s && typeof s === 'object' ? s : {}; };
/** The best streak in one facility: what the Ranking Hall's boards show. */
export const bestStreakOf = id => streaks()[id] | 0;
export function recordStreak(s, id) {
	if (s > bestStreak()) safeSave(STREAK_KEY, s | 0);
	if (id && s > bestStreakOf(id)) safeSave(STREAKS_KEY, { ...streaks(), [id]: s | 0 });
}
/** The team a Brain brings for this symbol, as in the original (the FACTORY's rents like everyone else). */
const BRAIN_TEAMS = {
	tower:   { silver: ['alakazam', 'entei', 'snorlax'],        gold: ['raikou', 'latios', 'snorlax'] },
	dome:    { silver: ['swampert', 'salamence', 'charizard'],  gold: ['swampert', 'metagross', 'latias'] },
	palace:  { silver: ['crobat', 'slaking', 'lapras'],         gold: ['arcanine', 'slaking', 'suicune'] },
	arena:   { silver: ['heracross', 'umbreon', 'shedinja'],    gold: ['umbreon', 'gengar', 'breloom'] },
	pike:    { silver: ['seviper', 'shuckle', 'milotic'],       gold: ['seviper', 'steelix', 'gyarados'] },
	pyramid: { silver: ['regirock', 'regice', 'registeel'],     gold: ['articuno', 'zapdos', 'moltres'] },
};
export function brainTeam(data, facility, tier, level) { return (BRAIN_TEAMS[facility]?.[tier] || []).map(id => buildMon(id, level, data)).filter(Boolean); }

// a legal-ish opponent pool: species buildMon can actually assemble with a moveset
let _pool = null;
function pool(data) {
	if (_pool) return _pool;
	_pool = Object.keys(data.species || {}).filter(id => {
		const m = buildMon(id, 50, data);
		return m && m.stats && (m.moves || []).length > 0;
	});
	return _pool;
}

// generate a foe party of `size` distinct mons at `level`. `pick` = () => [0,1) for
// deterministic tests; defaults to Math.random. `ok(mon)` = only such POKeMON.
export function genTeam(data, level, size = 3, pick, ok) {
	const rnd = pick || Math.random;
	const ids = pool(data);
	const team = [], used = new Set();
	let guard = 0;
	while (team.length < size && guard++ < (ok ? 3000 : 500) && ids.length) {
		const id = ids[Math.floor(rnd() * ids.length)];
		if (used.has(id)) continue;
		const m = buildMon(id, level, data);
		if (m && (!ok || ok(m))) { used.add(id); team.push(m); }
	}
	return team;
}
