// pokespire/js/run.js — A POKESPIRE RUN (Plans/POKESPIRE_PLAN.md, stage 3). Pure and deterministic from a seed, like the
// combat engine: newRun({ seed }) makes a run, actRun(R, action) returns the next one (R is plain JSON, never changed),
// legalRun(R) lists what may be done, viewRun(R) is what a page shows. A replay is the seed plus the actions.
//
// The owner's rulings (2026-12-13):
//   - the main game is a series of randomly generated node maps, as in the genre, set in a randomly generated REGION;
//     (the canon regions' story campaigns, with that region's real places and teams, are a separate mode: newRun({ campaign }),
//     pokespire/js/campaigns.js: 8 shorter maps, one per Gym in canon order, then the League; losing ends one too);
//   - a run is 4 maps: 3, each ending at a Gym Leader, then the League (the Elite Four, then the Champion);
//   - you pick your first Pokemon from 3 random ones; a random region may hold any of the game's 1,778 species;
//   - you catch more (up to 3) BOTH after beating a wild Pokemon (instead of a card) AND at tall-grass nodes;
//   - shops take Poke Dollars, which exist only inside a run (stars stay the account's currency);
//   - held items: berries and the classic held items (pokespire/js/items.js);
//   - "Badges & Key Items can be like Relics": kept all run, always on (pokespire/js/relics.js).
import { newCombat, act, legal, view, CARD, typeEff, isBasicAttack } from './combat.js';
import { SPECIES } from './species.js';
import { makeYou, makeFoe, moveWeights, hpFor, otherMoves, starterDeck } from './monsters.js';
import { upKey, isUpKey } from './upgrades.js';
import { SPIRE_OFFERED as SPIRE1_OFFERED, SPIRE_ODDS } from './spirecards.js';
import { SPIRE2_OFFERED, FOE_CARDS } from './spire2cards.js';
/** Every card of the Spire sets a run may be offered, each from the rules its batch says (`since`). The first set first: a run of older rules is offered what it always was. */
const SPIRE_OFFERED = [...SPIRE1_OFFERED, ...SPIRE2_OFFERED];
import { ITEMS, itemOf } from './items.js';
import { badgeOf, KEY_ITEMS, KEY, runFx, ALL_SPIRE_KEYS as SPIRE_KEYS, KEY_ODDS, crestOf } from './relics.js';
import { CAMPAIGNS, DEX, FORMS, STORY, BADGES } from './campaigns.js';
import { REAL, NATIVE, WILD_GROWS, placeAt, placesOf } from './realmap.js';

export const RUN_REV = 34;   // (34: Gravity's 25% more damage and Ground on Flying, and Wonder Room's trade of Vulnerable and Frail, really happen) (33: the first Gyms of Kanto, Johto, Hoenn and Sinnoh have 20% less HP) (32: a campaign's wild Pokemon are those of the real place its floor is in, its trainers have their real teams, and the League has a floor of road before it) (31: XP. A won fight gives XP by its kind, not a level; a level-up gives a card at every 2nd level and a key item at every 10th; evolving gives the crest of its type) (30: Substitute costs its 25% of max HP once, not twice, and is not played for nothing) (29: the chooser: a key item that upgraded, changed, copied or forgot a card at random now asks which) (28: the owner's tuning of the second Spire set: 6 cards cost 1 more, 4 cards and 3 key items have new numbers) (27: givers: elites and Gym Leaders hold a card that gives a status card; three events give the quest cards) (26: the second Spire set's key items, batch 4: the last 45 of that game's Ancients') (25: the second Spire set's key items, batch 3: 45 of that game's Ancients') (24: the second Spire set's key items, batch 2: the Mart's and the events') (23: the second Spire set's key items, batch 1: 55 of them, common to rare) (22: the second Spire set, batch 6: the cards of no character; status, curse and quest cards) (21: the second Spire set, batch 5: the fifth character's 89 cards; the Doll, Hex, Shades) (20: the second Spire set, batch 4: the fourth character's 89 cards; Stars folded into energy, the Sacred Blade) (19: the second Spire set, batch 3: the third character's 44 cards, and the Steel charge) (18: the second Spire set, batch 2: the second character's 43 cards, and Sly) (17: the second Spire set, batch 1: the first character's 50 cards, Plans/POKESPIRE_SPIRE2_PLAN.md) (16: S7, the 20 harder levels) (15: S7, the tuning) (14: the Spire relics of Marts and events: every relic is answered) (13: the boss Spire relics, one of three after each Gym) (12: the rare Spire relics) (11: the uncommon Spire relics) (10: the Spire relics are found, S6) (9: the fifth batch, and curses) (8: the fourth batch) (7: the third batch) (6: the Spire set's second batch is offered) 2: story campaigns; 3: enemy groups match your team (S2); 4: cards can be upgraded at a Pokemon Center (S3); 5: the Spire set is offered (S5)
/** S5: a card that can't be taken out of a deck (some curses), and what losing a card costs (a curse that takes max HP with it). */
const stuck = (R, id) => R.rev >= 9 && !!(CARD.get(id) || {}).stuck;
function lostCard(R, m, id) { const c = CARD.get(id) || {}; if (R.rev >= 9 && c.onRemove && c.onRemove.maxHp) { m.maxHp = Math.max(1, m.maxHp + c.onRemove.maxHp); m.bonusHp = (m.bonusHp || 0) + c.onRemove.maxHp; m.hp = Math.min(m.hp, m.maxHp); say(R, `${m.name} lost ${-c.onRemove.maxHp} max HP with it.`); } }
/**
 * S5: of the cards offered after a fight and at a Mart, this share is a Trainer card (any Pokemon may add one) and this
 * share a new attack of the Pokemon's own type (owner, 2026-12-15: "By type"); the rest are its own moves, as before.
 */
export const SPIRE = { trainer: 0.2, attack: 0.15 };
/** The price step of a card at a Mart: its cost (X counts as 2, more than 3 as 3), one step dearer for a rare card of the Spire set. */
export const priceTier = (id) => { const c = CARD.get(id) || {}, n = c.cost === 'X' ? 2 : Math.max(0, Math.min(3, c.cost | 0)); return Math.min(3, n + (c.r === 'R' ? 1 : 0)); };
/** The oldest rules a run may still be played by: a run begun before a change of rules is finished by the rules it began with. */
export const RUN_REV_MIN = 2;
/**
 * S2 (Plans/POKESPIRE_SPIRE_PLAN.md; owner, 2026-12-15: "way too easy if I catch 2 guys and every enemy encounter stays
 * 1 guy", and the answer "Match my team"): from rules 3 a fight has at least as many enemies as you have Pokemon able to
 * fight. The ones added to make up the number have this share of their rank's health (measured with the test player:
 * at full health a matched group was won 65-80% of the time and at 70% about as often as one against one, 93-98%).
 */
export const GROUP = { max: 3, follower: 0.7 };
export const TEAM_MAX = 3;
/** The 4 maps: levels from the first floor to the last, and how each ends. */
export const ACTS = [
	{ floors: 15, lv: [5, 16], end: 'gym' },
	{ floors: 15, lv: [16, 30], end: 'gym' },
	{ floors: 15, lv: [30, 44], end: 'gym' },
	{ league: true, lv: [46, 52], end: 'champion' },
];
/** A story campaign's 9 maps: 8 of 8 floors, one per Gym, then the League. */
export const CAMPAIGN_ACTS = [...Array.from({ length: 8 }, (_, i) => ({ floors: 8, lv: [5 + 6 * i, 11 + 6 * i], end: 'gym' })), { league: true, lv: [54, 60], end: 'champion' }];
/** The maps of this run (a random region's 4, or a campaign's 9). */
export const actsOf = (R) => (R.campaign ? CAMPAIGN_ACTS : ACTS);
const lastAct = (R) => actsOf(R).length - 1;
export const MAP_W = 7, MAP_PATHS = 6;
/** What a map node can be, and the odds of each on a free floor (the genre's mix). */
export const NODE_ODDS = { fight: 0.45, event: 0.2, elite: 0.1, rest: 0.1, grass: 0.09, shop: 0.06 };
export const MONEY = { start: 99, fight: [10, 20], elite: [25, 35], gym: [90, 110], e4: [40, 50], treasure: [20, 40] };
export const PRICE = { card: [40, 50, 75, 110], remove: 75, removeStep: 25 };
export const REST_HEAL = 0.3, MIN_DECK = 5;
/**
 * S7 (rules 15): THE TUNING. Measured with two test players (pokespire/js/autoplay.js): the plain one and the better one,
 * which looks a turn ahead. `hp`: each enemy's health by its rank, times (1 + hpGrow x how far through the run its map
 * is, 0 to 1). `str`: the Strength every enemy starts a combat with, from the first map to the last. `restHeal`: what a
 * rest at a Pokemon Center heals. A run of older rules is untouched.
 */
export const TUNE = { hp: { normal: 1.1, elite: 1.5, boss: 1.9 }, hpGrow: 0.4, str: [0, 2], restHeal: REST_HEAL };
const tuneOf = (R) => (R.rev >= 15 ? globalThis.__pokespireTune || TUNE : null);   // (the global is a test lever: tools try a tuning without editing this file)
/**
 * S7 (rules 16): THE 20 HARDER LEVELS. A run is begun at a level (0 is the game as it is). Each level adds one thing and
 * keeps every earlier one. Winning a run at a level opens the next on the account (server/starpay.mjs decides; the
 * record carries its level). Stars are the same at every level.
 */
export const LEVELS = Object.freeze([
	'Wild and trainer Pokémon have 10% more HP.',
	'Elite enemies have 15% more HP.',
	'Gym Leaders, the Elite Four\'s aces and the Champion have 15% more HP.',
	'A rest at a Pokémon Center heals 25%, not 30%.',
	'Your first Pokémon starts with a curse in its deck.',
	'Wild and trainer Pokémon start each combat with 1 more Strength.',
	'Elite enemies start each combat with 1 more Strength.',
	'Bosses start each combat with 1 more Strength.',
	'Everything at a Poké Mart costs 15% more.',
	'Fights pay 25% fewer Poké Dollars.',
	'Wild and trainer Pokémon play upgraded cards.',
	'Elite enemies play upgraded cards.',
	'Bosses play upgraded cards.',
	'Card rewards offer 1 fewer card.',
	'A treasure holds a key item only half the time.',
	'You begin with half the Poké Dollars.',
	'Wild and trainer Pokémon have 15% more HP again.',
	'Every enemy starts each combat with 1 more Strength.',
	'A rest at a Pokémon Center heals 20%.',
	'Every Pokémon of the Champion\'s has a boss\'s HP.',
]);
export const MAX_LEVEL = LEVELS.length;
const lv = (R, n) => R.rev >= 16 && (R.level || 0) >= n;
const levelHp = (R, rank) => (rank === 'normal' ? (lv(R, 1) ? 1.1 : 1) * (lv(R, 17) ? 1.15 : 1) : rank === 'elite' ? (lv(R, 2) ? 1.15 : 1) : rank === 'boss' ? (lv(R, 3) ? 1.15 : 1) : 1);
const levelStr = (R, rank) => (lv(R, 18) ? 1 : 0) + (rank === 'normal' ? +lv(R, 6) : rank === 'elite' ? +lv(R, 7) : rank === 'boss' ? +lv(R, 8) : 0);
const levelRest = (R, pct) => (lv(R, 19) ? Math.min(pct, 0.2) : lv(R, 4) ? Math.min(pct, 0.25) : pct);
const progress = (R) => R.act / Math.max(1, actsOf(R).length - 1);
/** The chance an elite also drops a key item (treasure always holds one while any are left). */
export const KEY_FROM_ELITE = 1 / 3;

// ---------------------------------------------------------------- the seeded random numbers (in the run)
function rnd(R) {
	let t = (R.rng = (R.rng + 0x6d2b79f5) >>> 0);
	t = Math.imul(t ^ (t >>> 15), t | 1);
	t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
	return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const ri = (R, n) => Math.floor(rnd(R) * n);
const pick = (R, a) => (a.length ? a[ri(R, a.length)] : null);
const between = (R, [a, b]) => a + ri(R, b - a + 1);
function shuffle(R, a) { for (let i = a.length - 1; i > 0; i--) { const j = ri(R, i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function weighted(R, list) { const tot = list.reduce((s, x) => s + x.w, 0); let x = rnd(R) * tot; for (const it of list) { x -= it.w; if (x < 0) return it; } return list[list.length - 1]; }

// ---------------------------------------------------------------- species: lines, stages, legendaries
const IDS = Object.keys(SPECIES).sort();
const PRE = new Map();
for (const id of IDS) for (const [t] of SPECIES[id].e || []) if (SPECIES[t] && !PRE.has(t)) PRE.set(t, id);
export function stageOf(id) { let n = 1, x = id; const seen = new Set([x]); while (PRE.has(x) && !seen.has(PRE.get(x))) { x = PRE.get(x); seen.add(x); n++; } return n; }
const rootOf = (id) => { let x = id; const seen = new Set([x]); while (PRE.has(x) && !seen.has(PRE.get(x))) { x = PRE.get(x); seen.add(x); } return x; };
export const isFinal = (id) => !(SPECIES[id].e || []).some(([t]) => SPECIES[t]);
/** A legendary (catch rate 5 or less): never a wild fight, a starter or a catch. */
export const isLegendary = (id) => SPECIES[id].c != null && SPECIES[id].c <= 5;
function lineOf(root) { const out = [], q = [root]; while (q.length) { const x = q.shift(); if (out.includes(x)) continue; out.push(x); for (const [t] of SPECIES[x].e || []) if (SPECIES[t]) q.push(t); } return out; }
const ROOTS = [...new Set(IDS.map(rootOf))].filter((r) => !isLegendary(r)).sort();
const TYPES = ['Normal', 'Fire', 'Water', 'Grass', 'Electric', 'Ice', 'Fighting', 'Poison', 'Ground', 'Flying', 'Psychic', 'Bug', 'Rock', 'Ghost', 'Dragon', 'Dark', 'Steel', 'Fairy'];

// ---------------------------------------------------------------- the random region
const SYL_A = ['Kal', 'Vor', 'Ash', 'Mir', 'Tel', 'Sar', 'Oro', 'Bel', 'Cyn', 'Dra', 'Fen', 'Hal', 'Iri', 'Jun', 'Lum', 'Nev', 'Pal', 'Qua', 'Ros', 'Sil', 'Tor', 'Ula', 'Ver', 'Wyn', 'Zel', 'Ama', 'Bry', 'Cor', 'Del', 'Eld'];
const SYL_B = ['os', 'ara', 'en', 'ia', 'ova', 'ith', 'ane', 'or', 'esh', 'ula', 'ero', 'ani', 'ix', 'umi', 'ada'];
const TOWN = ['Town', 'City', 'Village', 'City', 'Town'];
const FIRST = ['Ari', 'Bram', 'Cass', 'Dov', 'Esme', 'Finn', 'Gale', 'Hugo', 'Isla', 'Juno', 'Kip', 'Lark', 'Mira', 'Nico', 'Odie', 'Pell', 'Quin', 'Rhea', 'Sol', 'Tamsin', 'Uri', 'Vale', 'Wren', 'Xan', 'Yara', 'Zed'];
const nameOf = (R) => pick(R, SYL_A) + pick(R, SYL_B);

function makeRegion(R) {
	const roots = shuffle(R, ROOTS.slice()).slice(0, 60);
	const pool = [...new Set(roots.flatMap(lineOf))].filter((id) => !isLegendary(id)).sort();
	const types = shuffle(R, TYPES.slice());
	const gymTypes = types.slice(0, 3), e4Types = types.slice(3, 7);
	const used = new Set();
	const person = () => { let n; do n = pick(R, FIRST); while (used.has(n) && used.size < FIRST.length); used.add(n); return n; };
	return {
		name: nameOf(R),
		towns: [0, 1, 2].map(() => nameOf(R) + ' ' + pick(R, TOWN)),
		gyms: gymTypes.map((type) => ({ type, leader: person() })),
		e4: e4Types.map((type) => ({ type, name: person() })),
		champion: person(),
		pool,
	};
}

/** Is this species one of this region's own (by its National Dex number, or its regional form)? */
export function fromRegion(id, region) {
	const s = SPECIES[id], [a, b] = DEX[region];
	if (!s || !(s.d > 0)) return false;
	const form = id.match(/_(alola|galar|hisui|paldea)/);
	if (form) return FORMS[region] === '_' + form[1];
	return s.d >= a && s.d <= b;
}
/** A canon region, as a run's region: its Gyms in order, its Elite Four and Champion, and only its own Pokemon. */
function campaignRegion(id, rev) {
	const C = CAMPAIGNS[id], real = rev >= 32 ? REAL[id] : null;   // (rules 32: the real teams)
	return {
		name: C.name, campaign: id,
		towns: C.gyms.map((g) => g.town),
		gyms: C.gyms.map((g, i) => ({ type: g.type, leader: g.name, town: g.town, team: (real ? real.gyms[i] : g.team).slice() })),
		e4: C.e4.map((e, i) => ({ type: e.type, name: e.name, team: (real ? real.e4[i] : e.team).slice() })),
		champion: C.champion.name, championTeam: (real ? real.champion : C.champion.team).slice(),
		rival: C.rival.name, villain: C.villain.name,
		pool: IDS.filter((x) => fromRegion(x, id) && !isLegendary(x)),
	};
}

// ---------------------------------------------------------------- the maps
const crosses = (edges, a, b) => edges.some(([x, y]) => (a < x && b > y) || (a > x && b < y));
function makeMap(R, act) {
	const A = actsOf(R)[act];
	if (A.league) {
		// (rules 32: a campaign's road to the League first: its last place, Kanto's Victory Road, then the doors)
		const plan = [...(realRoads(R) ? [['fight', 'grass']] : []), ['shop', 'rest'], ['e4'], ['rest'], ['e4'], ['rest'], ['e4'], ['rest'], ['e4'], ['rest', 'shop'], ['champion']];
		const rows = plan.map((types, r) => types.map((type, i) => ({ r, c: types.length === 1 ? 3 : 2 + 2 * i, type, next: [] })));
		for (let r = 0; r < rows.length - 1; r++) for (const n of rows[r]) n.next = rows[r + 1].map((x) => x.c);
		let e = 0;
		for (const row of rows) for (const n of row) if (n.type === 'e4') n.e4 = e++;
		return { rows };
	}
	const F = A.floors;
	const edges = Array.from({ length: F }, () => []);
	const on = Array.from({ length: F }, () => new Set());
	const starts = [];
	for (let p = 0; p < MAP_PATHS; p++) {
		let c = p === 1 ? (() => { let x; do x = ri(R, MAP_W); while (x === starts[0]); return x; })() : ri(R, MAP_W);
		starts.push(c);
		on[0].add(c);
		for (let r = 0; r < F - 1; r++) {
			const opts = [c - 1, c, c + 1].filter((x) => x >= 0 && x < MAP_W && !crosses(edges[r], c, x));
			const nc = opts.length ? pick(R, opts) : c;
			if (!edges[r].some(([a, b]) => a === c && b === nc)) edges[r].push([c, nc]);
			on[r + 1].add(nc);
			c = nc;
		}
	}
	const rows = [];
	for (let r = 0; r < F; r++) rows.push([...on[r]].sort((a, b) => a - b).map((c) => ({ r, c, type: null, next: edges[r].filter(([a]) => a === c).map(([, b]) => b).sort((a, b) => a - b) })));
	const parents = (n) => (n.r ? rows[n.r - 1].filter((p) => p.next.includes(n.c)) : []);
	const SOLO = ['elite', 'rest', 'shop', 'grass'];
	// (a 15-floor map: treasure on floor 9, no elite or Center before floor 6; a campaign's 8-floor map: floor 5, floor 4)
	const treasureRow = F >= 15 ? 8 : Math.floor(F / 2), early = Math.min(5, Math.round(F / 3));
	const story = R.campaign ? STORY[act] : null;
	for (let r = 0; r < F; r++) for (const n of rows[r]) {
		if (r === 0) { n.type = 'fight'; continue; }
		if (r === F - 1) { n.type = 'rest'; continue; }
		if (r === treasureRow) { n.type = 'treasure'; continue; }
		if (r === STORY_ROW && story) { n.type = 'story'; continue; }
		let t;
		for (let k = 0; k < 20; k++) {
			t = weighted(R, Object.entries(NODE_ODDS).map(([type, w]) => ({ type, w }))).type;
			if ((t === 'elite' || t === 'rest') && r < early) continue;
			if (t === 'rest' && r === F - 2) continue;
			if (SOLO.includes(t) && parents(n).some((p) => p.type === t)) continue;
			break;
		}
		n.type = t;
	}
	rows.push([{ r: F, c: 3, type: 'gym', next: [] }]);
	for (const n of rows[F - 1]) n.next = [3];
	return { rows };
}
/** The floor a campaign map's story fight (the rival, the villain team) stands on: every path crosses it. */
export const STORY_ROW = 2;
const nodeAt = (R, r, c) => (R.map.rows[r] || []).find((n) => n.c === c) || null;

// ---------------------------------------------------------------- making a run
/** A new run: you pick your first Pokemon from 3 random ones (first stages, not legendary, of 3 different types). */
export function newRun(opts = {}) {
	const R = { rev: Number.isInteger(opts.rev) && opts.rev >= RUN_REV_MIN && opts.rev <= RUN_REV ? opts.rev : RUN_REV, seed: (opts.seed >>> 0) || 1, rng: (opts.seed >>> 0) || 1, phase: 'starter', act: 0, map: null, pos: null,
		team: [], bag: [], relics: [], money: MONEY.start, removals: 0, badges: 0, floor: 0, pending: null, combat: null, node: null, log: [], stats: { fights: 0, caught: 0, wins: 0 } };
	if (R.rev >= 16 && Number.isInteger(opts.level) && opts.level >= 1 && opts.level <= MAX_LEVEL) R.level = opts.level;   // (S7: a harder level)
	if (opts.campaign) {
		if (!CAMPAIGNS[opts.campaign]) throw new Error('no campaign ' + opts.campaign);
		R.campaign = opts.campaign;
		R.region = campaignRegion(opts.campaign, R.rev);
		R.pending = { options: CAMPAIGNS[opts.campaign].starters.slice() };
		return R;
	}
	R.region = makeRegion(R);
	const firsts = IDS.filter((id) => stageOf(id) === 1 && !isFinal(id) && !isLegendary(id));
	const options = [], types = new Set();
	for (let k = 0; options.length < 3 && k < 500; k++) {
		const id = pick(R, firsts);
		if (options.includes(id) || types.has(SPECIES[id].t[0])) continue;
		options.push(id); types.add(SPECIES[id].t[0]);
	}
	R.pending = { options };
	return R;
}

function member(id, level) {
	const u = makeYou(id, level);
	return { species: id, name: u.name, types: u.types, level, hp: u.maxHp, maxHp: u.maxHp, deck: u.deck, ability: u.ability, item: null };
}
const say = (R, s) => { R.log.push(s); if (R.log.length > 40) R.log.shift(); };
const standingTeam = (R) => R.team.filter((m) => m.hp > 0);
/** May this card of a deck be upgraded? (Once only, and only a card that has an upgraded form.) */
export const canUpgrade = (id) => !isUpKey(id) && CARD.has(upKey(id));
/** The level of the enemies on this floor of this map. */
export function levelAt(act, r, R = null) {
	const A = (R ? actsOf(R) : ACTS)[act], F = A.league ? 10 : A.floors;
	if (R && A.league && realRoads(R)) r = Math.max(0, r - 1);   // (the road before the League is a floor more, at its first level)
	return Math.round(A.lv[0] + ((A.lv[1] - A.lv[0]) * Math.min(r, F - 1)) / Math.max(1, F - 1));
}

function startAct(R, act) {
	R.act = act;
	R.map = makeMap(R, act);
	R.pos = null;
	R.phase = 'map';
	R.pending = null;
	say(R, act < lastAct(R) ? `Map ${act + 1}: the road to ${R.region.towns[act]}.` : 'The Pokémon League.');
}

// ---------------------------------------------------------------- the enemies
/** Rules 32: does this run cross the real places of a canon region, and meet its real teams (realmap.js)? */
const realRoads = (R) => R.rev >= 32 && !!R.campaign;
/** The real place this floor of the map is in ({ name, land, wild }), or null in a random region and under older rules. */
export const placeOf = (R, act = R.act, row = R.pos ? R.pos.r : 0) => (realRoads(R) ? placeAt(R.campaign, act, row) : null);
/** What a wild Pokemon of this species is at this level: evolved (by its level evolutions only) once it is `past` levels beyond. */
function grown(id, level, past, region) {
	let x = id;
	// (Alola's Cubone and Galar's Koffing grow into their own region's form)
	const own = (t) => ((region === 'alola' || region === 'galar') && !/_/.test(t) && SPECIES[t + FORMS[region]] ? t + FORMS[region] : t);
	for (let k = 0; k < 3; k++) { const e = (SPECIES[x].e || []).find(([t, how, n]) => how === 'level' && n > 0 && n + past <= level && SPECIES[t]); if (!e) break; x = own(e[0]); }
	return x;
}
const wildOf = (R) => placeOf(R) || placesOf(R.campaign, R.act).slice(-1)[0];
/** One wild Pokemon of the place you are in, by its real odds there; the region's own turn up NATIVE times as often. */
const wildHere = (R, level, place = wildOf(R)) => grown(weighted(R, place.wild.map(([id, w]) => ({ id, w: w * (fromRegion(id, R.campaign) ? NATIVE : 1) }))).id, level, WILD_GROWS, R.campaign);
/** An Ace Trainer's Pokemon: one that lives here, trained (evolved as soon as its level lets it be), a grown one if any is. */
function strongHere(R, level) {
	const all = wildOf(R).wild.map(([id, w]) => ({ id: grown(id, level, 0, R.campaign), w: w * (fromRegion(id, R.campaign) ? NATIVE : 1) }));
	const big = all.filter((x) => stageOf(x.id) >= 2 || isFinal(x.id));
	return weighted(R, big.length ? big : all).id;
}
/** The next of these, each once, in an order the run's dice make; then wild Pokemon of the place. */
function oneEach(R, ids, level) { const left = shuffle(R, ids.slice()); return () => left.shift() || wildHere(R, level); }
/** The k-th partner of a trainer with this team (0 is the ace): their own Pokemon in order, then round again. */
const partner = (team, k) => (team.length > 1 ? team[1 + ((k - 1) % (team.length - 1))] : team[0]);
/** A real team's tokens as this run's species: the rival's starter fully grown, or the third one ($other). */
function realTeam(R, team) {
	const three = CAMPAIGNS[R.campaign].starters, i = Math.max(0, three.indexOf(R.rivalStarter));
	return team.map((x) => (x === '$starter' ? evolveTo(three[i], 3) : x === '$other' ? evolveTo(three[(i + 1) % 3], 3) : x));
}
function wildPool(R, act) {
	const p = R.region.pool, f = act / lastAct(R);
	const ok = act === lastAct(R) ? p.filter(isFinal) : f < 0.25 ? p.filter((id) => stageOf(id) === 1) : f < 0.5 ? p.filter((id) => stageOf(id) <= 2) : p;
	return ok.length ? ok : p;
}
function strongPool(R, act, type) {
	let p = R.region.pool.filter((id) => !type || SPECIES[id].t.includes(type));
	if (p.length < 2 && type && !R.campaign) p = IDS.filter((id) => SPECIES[id].t.includes(type) && !isLegendary(id));
	const ok = act / lastAct(R) < 0.25 ? p.filter((id) => stageOf(id) >= 2 || isFinal(id)) : p.filter(isFinal);
	return ok.length ? ok : p;
}
/** Every attack your team has does nothing to this species (a Ghost against an all-Normal deck): a run's first fights skip it. */
function walledBy(R, id) {
	const atks = standingTeam(R).flatMap((m) => m.deck).map((k) => CARD.get(k)).filter((c) => c && c.kind === 'attack');
	return atks.length > 0 && atks.every((c) => typeEff(c.type, SPECIES[id].t) === 0);
}
function foesFor(R, type, level) {
	const f = foesBase(R, type, level), more = f.more;
	delete f.more;
	if (R.rev >= 10) { const x = fx(R, 'eliteHpMult'); if (x) for (const u of f.foes) if (u.rank === 'elite') u.maxHp = Math.max(1, Math.round(u.maxHp * x)); }
	if (R.rev >= 3) {
		// (as many as you have able to fight; a group that is already larger stays as it is)
		const n = Math.max(1, Math.min(GROUP.max, R.team.filter((m) => m.hp > 0).length));
		while (f.foes.length < n) { const [id, lv, rank = 'normal'] = more(f.foes.length), L = Math.max(1, lv); f.foes.push(makeFoe(id, L, rank, ri(R, 2 ** 31), { maxHp: Math.max(1, Math.round(hpFor(L, rank) * GROUP.follower)) })); }
	}
	// (rules 33; the owner, 2026-12-26: "You can lower it a little": the first Gyms that got harder with their real teams, then the two that always were hard)
	if (R.rev >= 33 && type === 'gym' && R.act === 0 && realRoads(R)) { const k = (globalThis.__FIRST_GYM_HP || FIRST_GYM_HP)[R.campaign]; if (k) for (const u of f.foes) u.maxHp = Math.max(1, Math.round(u.maxHp * k)); }
	const T = tuneOf(R);
	if (T && type === 'champion' && lv(R, 20)) for (const u of f.foes) if (u.rank !== 'boss') u.maxHp = hpFor(u.level, 'boss');   // (level 20: each is an ace)
	if (T) for (const u of f.foes) u.maxHp = Math.max(1, Math.round(u.maxHp * (T.hp[type === 'champion' && lv(R, 20) ? 'boss' : u.rank] || 1) * (1 + T.hpGrow * progress(R)) * levelHp(R, u.rank)));
	// (levels 11 to 13: enemies of a rank play their cards upgraded)
	if (R.rev >= 16) for (const u of f.foes) if (lv(R, u.rank === 'boss' ? 13 : u.rank === 'elite' ? 12 : 11)) u.deck = u.deck.map((id) => (canUpgrade(id) ? upKey(id) : id));
	return f;
}
/** The fight as its kind makes it, and `more(k)`: who would join as its k-th enemy ([species, level, rank]). */
function foesBase(R, type, level) {
	const act = R.act, seed = () => ri(R, 2 ** 31);
	const foe = (id, lv, rank) => makeFoe(id, lv, rank, seed());
	if (realRoads(R)) {
		if (type === 'fight' || type === 'ambush') {
			let a;
			for (let k = 0; k < 12; k++) { a = wildHere(R, level); if (!(act === 0 && R.floor < 4 && walledBy(R, a))) break; }
			return { kind: 'normal', foes: [foe(a, level, 'normal')], more: () => [wildHere(R, level - 1), level - 1] };
		}
		if (type === 'elite') return { kind: 'elite', foes: [foe(strongHere(R, level + 2), level + 2, 'elite')], more: () => [wildHere(R, level), level] };
	}
	if (type === 'fight' || type === 'ambush') {
		const pool = wildPool(R, act);
		let a;
		for (let k = 0; k < 12; k++) { a = pick(R, pool); if (!(act === 0 && R.floor < 4 && walledBy(R, a))) break; }
		const two = R.rev < 3 && act > 0 && rnd(R) < 0.35;   // (rules 2: sometimes a second; from rules 3 the group matches your team)
		return { kind: 'normal', foes: [foe(a, level, 'normal'), ...(two ? [foe(pick(R, pool), Math.max(1, level - 2), 'normal')] : [])], more: () => [pick(R, pool), level - 1] };
	}
	if (type === 'elite') return { kind: 'elite', foes: [foe(pick(R, strongPool(R, act)), level + 2, 'elite')], more: () => [pick(R, wildPool(R, act)), level] };
	if (type === 'gym') {
		const g = R.region.gyms[act], p = strongPool(R, act, g.type), L = actsOf(R)[act].lv[1] + 1;
		if (g.team) {
			// a canon Gym: its leader's own ace, then partners as the badges mount
			const team = [foe(g.team[0], L, 'boss')];
			if (act >= 2 && g.team[1]) team.push(foe(g.team[1], L - 2, act >= 5 ? 'elite' : 'normal'));
			return { kind: 'boss', foes: team, who: `Gym Leader ${g.leader} (${g.type})`, more: (k) => [realRoads(R) ? partner(g.team, k) : g.team[k] || pick(R, p), L - 2] };
		}
		const team = [foe(pick(R, p), L, 'boss')];
		if (act >= 1) team.push(foe(pick(R, p), L - 2, act >= 2 ? 'elite' : 'normal'));
		return { kind: 'boss', foes: team, who: `Gym Leader ${g.leader} (${g.type})`, more: () => [pick(R, p), L - 2] };
	}
	if (type === 'e4') {
		const e = R.region.e4[R.node.e4], p = strongPool(R, act, e.type);
		const [a, b] = e.team || [pick(R, p), pick(R, p)];
		return { kind: 'elite', foes: [foe(a, level + 1, 'elite'), foe(b || a, level, 'elite')], who: `${e.name} of the Elite Four (${e.type})`, more: (k) => [realRoads(R) ? partner(e.team, k) : (e.team && e.team[k]) || pick(R, p), level] };
	}
	if (type === 'champion') {
		const p = R.region.pool.filter(isFinal), L = actsOf(R)[lastAct(R)].lv[1] + 2;
		const t = realRoads(R) ? realTeam(R, R.region.championTeam) : R.region.championTeam || [pick(R, p), pick(R, p)];
		return { kind: 'boss', foes: [foe(t[0], L, 'boss'), foe(t[1] || t[0], L - 1, 'elite')], who: `Champion ${R.region.champion}`, more: (k) => [realRoads(R) ? partner(t, k) : (R.region.championTeam && R.region.championTeam[k]) || pick(R, p), L - 2] };
	}
	if (type === 'story') {
		const C = CAMPAIGNS[R.campaign], what = STORY[act], real = realRoads(R) ? REAL[R.campaign] : null;
		if (what === 'rival') {
			const lead = evolveTo(R.rivalStarter || C.starters[0], act <= 2 ? 1 : act <= 5 ? 2 : 3);
			const mate = real ? oneEach(R, real.rival[act], level - 1) : () => pick(R, C.rival.team);
			return { kind: 'elite', foes: [foe(lead, level + 1, 'elite'), foe(mate(), level - 1, 'normal')], who: `${C.rival.name}, your rival`, more: () => [mate(), level - 1] };
		}
		const grunt = real && what === 'villain' ? oneEach(R, real.villain[act], level) : () => pick(R, C.villain.grunts);
		if (what === 'villain') return { kind: 'elite', foes: [foe(grunt(), level, 'normal'), foe(grunt(), level, 'normal')], who: `${C.villain.name} grunts`, more: () => [grunt(), level] };
		const b = real ? { ...C.villain.boss, team: real.boss } : C.villain.boss;
		return { kind: 'elite', foes: [foe(b.team[0], level + 2, 'elite'), foe(b.team[1] || b.team[0], level, 'normal')], who: `${b.name} of ${C.villain.name}`, more: (k) => [real ? partner(b.team, k) : grunt(), level] };
	}
	throw new Error('no fight for ' + type);
}

/** The species this one becomes by that stage (its first evolution each time), for a rival's growing starter. */
function evolveTo(id, stage) {
	let x = id;
	while (stageOf(x) < stage) { const nx = (SPECIES[x].e || []).map(([t]) => t).find((t) => SPECIES[t]); if (!nx) break; x = nx; }
	return x;
}
/** The relics R holds, as combat.js reads them (a key item by its id, a badge as it is). */
const relicCards = (R) => R.relics.map((r) => { if (r.kind !== 'key') return r; const k = KEY.get(r.id); return k && k.old && R.rev < 28 ? { ...k, ...k.old } : k; }).filter(Boolean);   // (rules 28: a key item that was tuned is what it WAS in a run of earlier rules)
const fx = (R, key) => runFx(relicCards(R), key);
const hasRelic = (R, id) => R.relics.some((r) => r.id === id);
/** A key item R doesn't have yet (null when it has them all). */
function newKey(R) {
	if (R.rev >= 10) {
		// (S6: the Spire relics are found too, the common ones most often)
		const pool = [...KEY_ITEMS, ...SPIRE_KEYS.filter((k) => k.since <= R.rev && KEY_ODDS[k.tier])].filter((k) => !hasRelic(R, k.id)).map((k) => ({ id: k.id, w: KEY_ODDS[k.tier || 'common'] }));
		return pool.length ? weighted(R, pool).id : null;
	}
	const left = KEY_ITEMS.filter((k) => !hasRelic(R, k.id)); return left.length ? pick(R, left).id : null;
}
const newKeyLeft = (R) => [...KEY_ITEMS, ...SPIRE_KEYS.filter((k) => k.since <= R.rev && KEY_ODDS[k.tier])].some((k) => !hasRelic(R, k.id));
/** S6: the card as a Pokemon learns it: upgraded, if a key item says cards of its kind are (rules 11). */
function learned(R, id) {
	const c = CARD.get(id);
	if (R.rev < 11 || !c || !canUpgrade(id)) return id;
	if (R.rev >= 24 && fx(R, 'upgradeBlock') && (c.fx || []).some((f) => f.op === 'block')) return upKey(id);   // (spire 2, batch 8)
	return fx(R, c.kind === 'attack' ? 'upgradeAttack' : c.kind === 'skill' ? 'upgradeSkill' : c.kind === 'power' ? 'upgradePower' : 'none') ? upKey(id) : id;
}
/** S6: give a Pokemon a curse (unless something turns it away). Returns whether it took. */
export function addCurse(R, mi, id) {
	const m = R.team[mi]; if (!m || !CARD.has(id)) return false;
	if (R.curseWards > 0) { R.curseWards--; say(R, 'A curse was turned away.'); return false; }
	m.deck.push(id); say(R, `${m.name} is cursed: ${CARD.get(id).name}.`);
	{ const hp = R.rev >= 11 ? fx(R, 'curseMaxHp') : 0; if (hp) { m.maxHp += hp; m.bonusHp = (m.bonusHp || 0) + hp; if (m.hp > 0) m.hp += hp; } }
	return true;
}
function startCombat(R, type, level) {
	const f = foesFor(R, type, level);
	R.inCombat = R.team.map((m, i) => (m.hp > 0 ? i : -1)).filter((i) => i >= 0);
	const relics = relicCards(R);
	// (S6: energy saved up at a Pokemon Center for the next fight)
	if (R.rev >= 10 && R.restBoost > 0) { relics.push({ id: 'restboost', name: 'Rested', passive: [], triggers: [{ on: 'turnStart', if: { turn: 1 }, fx: [{ op: 'energy', n: R.restBoost }] }] }); R.restBoost = 0; }
	if (R.rev >= 24 && R.teas) {   // (spire 2, batch 8: key items that work for the next combats)
		const t = R.teas;
		if (t.str > 0) { t.str--; relics.push({ id: 'tea-str', name: 'Bulked Up', passive: [], triggers: [{ on: 'turnStart', if: { turn: 1 }, fx: [{ op: 'gain', cond: 'strength', n: 2 }] }] }); }
		if (t.up > 0) { t.up--; relics.push({ id: 'tea-up', name: 'Energized', passive: [], triggers: [{ on: 'handDrawn', if: { turn: 1 }, fx: [{ op: 'upgradeHand' }] }] }); }
		if (t.candle > 0) { t.candle--; relics.push({ id: 'tea-candle', name: 'Lit', passive: [{ mod: 'energyMod', n: 1 }], triggers: [] }); }   // (batch 9)
		if (t.daze > 0) { t.daze--; relics.push({ id: 'tea-daze', name: 'Dizzy', passive: [], triggers: [{ on: 'combatStart', fx: [{ op: 'addCard', id: 'st-daze', n: 2, to: 'draw' }] }] }); }
	}
	if (R.rev >= 12 && R.trained > 0) relics.push({ id: 'trained', name: 'Trained', passive: [], triggers: [{ on: 'combatStart', fx: [{ op: 'gain', cond: 'strength', n: R.trained }] }] });
	if (R.rev >= 25 && fx(R, 'berryRefill')) for (const i of R.inCombat) { const m = R.team[i]; if (!m.item) m.item = itemOf(pick(R, ITEMS.filter((it) => it.berry)).id); }   // (spire 2, batch 9)
	const you = R.inCombat.map((i) => { const m = R.team[i]; return { ...makeYou(m.species, m.level, { deck: m.deck, hp: m.hp, maxHp: m.maxHp, ability: m.ability, item: m.item }), relics, ...(R.rev >= 7 && m.grown ? { grown: { ...m.grown } } : {}), ...(R.rev >= 11 && m.bottled ? { bottled: m.bottled.slice() } : {}) }; });
	// (rules 31; the owner, 2026-12-17: "Keep it, make enemies stronger": with XP a team holds about twice the key items, so from
	//  the second map on the enemies have more HP)
	if (R.rev >= 31) { const k = (globalThis.__XP_FOE_HP || XP_FOE_HP)[Math.min(R.act, XP_FOE_HP.length - 1)] || 1; if (k !== 1) for (const u of f.foes) u.maxHp = Math.max(1, Math.round(u.maxHp * k)); }
	R.combat = newCombat({ seed: ri(R, 2 ** 31), kind: f.kind, you, foe: f.foes, rules: R.rev });
	{ const T = tuneOf(R), n = T ? Math.round(T.str[0] + (T.str[1] - T.str[0]) * progress(R)) : 0; for (const u of R.combat.units) if (u.side === 'foe') { const s = n + levelStr(R, u.rank || 'normal'); if (s > 0) u.c.strength = (u.c.strength || 0) + s; } }
	// (rules 27; owner, 2026-12-17: "Elites and Gym Leaders only": the leader of an elite fight holds 1 card that gives a status card, a Gym Leader 2)
	if (R.rev >= 27 && (type === 'elite' || type === 'gym')) { const lead = R.combat.units.find((u) => u.side === 'foe'), pool = FOE_CARDS.filter((c) => type === 'gym' || !c.gymOnly); if (lead) for (let i = 0; i < (type === 'gym' ? 2 : 1); i++) lead.draw.splice(ri(R, lead.draw.length + 1), 0, { k: ++R.combat.k, id: pick(R, pool).id }); }
	if (R.rev >= 14 && R.weakFoes > 0) { R.weakFoes--; for (const u of R.combat.units) if (u.side === 'foe') u.hp = 1; }   // (S6)
	R.fight = { type, kind: f.kind, who: f.who || null, foes: f.foes.map((u) => ({ species: u.species, level: u.level })) };
	R.phase = 'combat';
	R.stats.fights++;
	if (f.who) say(R, `${f.who} challenges you!`);
	// BUG FIXED (2026-12-15, from rules 16): a fight that was over as it began (every enemy knocked out by what happens
	// at the start of a combat: a key item's damage, an ability) left the run in a fight with nothing to do, for good.
	// Found with frail enemies in a test; in the game it needed an enemy of very few HP, so it was rare, not impossible.
	if (R.rev >= 16 && R.combat.phase !== 'player') endCombat(R);
}

/** After a fight: HP, items and Sketch's deck changes go back to the team. */
/** Spire 2, batch 6: QUEST cards (unplayable; they turn into something after a rest, some events, or at the next chapter) and curses that fade. */
/** (for the tests) what the key items R holds do on the road, of one kind. */
export const runFxOf = (R, key) => fx(R, key);
export function questTick(R, on) {
	if (R.rev < 22) return;
	for (const m of R.team) for (let k = 0; k < m.deck.length; k++) {
		const id = m.deck[k], q = (CARD.get(id) || {}).quest;
		if (!q || q.on !== on) continue;
		m.quest = m.quest || {}; m.quest[id] = (m.quest[id] || 0) + 1;
		if (m.quest[id] < (q.n || 1)) continue;
		delete m.quest[id];
		const name = CARD.get(id).name;
		if (q.into && CARD.has(q.into)) { m.deck[k] = q.into; say(R, `${m.name}'s ${name} became ${CARD.get(q.into).name}.`); } else { m.deck.splice(k, 1); k--; say(R, `${m.name}'s ${name} is used up.`); }
		if (q.money) R.money += q.money;
		if (q.key) { const key = newKey(R); if (key) gainKey(R, key); }
	}
}
function afterCombat(R) {
	const S = R.combat;
	const yours = S.units.filter((u) => u.side === 'you');
	R.inCombat.forEach((ti, k) => {
		const m = R.team[ti], u = yours[k];
		if (!u) return;
		// (S5: a card that upgrades a random card of the deck for the run)
		if (R.rev >= 8) for (let i = 0; i < (u.runUpgrade || 0); i++) { const can = m.deck.map((id, k) => (canUpgrade(id) ? k : -1)).filter((k) => k >= 0); if (!can.length) break; const k = can[ri(R, can.length)]; say(R, `${m.name}'s ${CARD.get(m.deck[k]).name} was upgraded.`); m.deck[k] = upKey(m.deck[k]); }
		if (R.rev >= 7 && u.grown) m.grown = { ...u.grown };   // (S5: a card that grows each time it is played, for the run)
		if (R.rev >= 22 && u.maxHpAdd < 0) { m.maxHp = Math.max(1, m.maxHp + u.maxHpAdd); m.bonusHp = (m.bonusHp || 0) + u.maxHpAdd; }   // (spire 2, batch 6: a card that costs max HP)
		if (R.rev >= 5 && u.maxHpAdd > 0) { m.maxHp += u.maxHpAdd; m.bonusHp = (m.bonusHp || 0) + u.maxHpAdd; }   // (S5: a card that raises max HP for the run)
		m.hp = Math.max(0, u.fainted ? 0 : u.hp);
		const had = m.item;
		if (had && !had.berry) {
			// an item knocked off or flung comes back; one stolen from an enemy goes to the bag
			if (u.item && u.item.id !== had.id) R.bag.push(u.item.id);
		} else if (!(had && had.berry && !u.item && fx(R, 'keepBerries'))) m.item = u.item ? structuredClone(u.item) : null;
		for (const id of u.runDeckCut || []) { const i = m.deck.indexOf(id); if (i >= 0 && m.deck.length > MIN_DECK && !stuck(R, id)) { lostCard(R, m, id); m.deck.splice(i, 1); say(R, `${m.name}'s ${CARD.get(id).name} was removed.`); } }   // (spire 2, batch 5)
		for (const id of u.runDeckRemove || []) { const i = m.deck.indexOf(id); if (i >= 0) m.deck.splice(i, 1); }
		for (const id of u.runDeckAdd || []) if (CARD.has(id)) m.deck.push(id);
	});
	// (spire 2, batch 6: a curse that fades after so many combats)
	if (R.rev >= 22) for (const m of R.team) for (const id of [...new Set(m.deck)]) { const n = (CARD.get(id) || {}).fades; if (!n) continue; m.fade = m.fade || {}; m.fade[id] = (m.fade[id] || 0) + 1; if (m.fade[id] >= n) { delete m.fade[id]; m.deck.splice(m.deck.indexOf(id), 1); say(R, `${m.name}'s ${CARD.get(id).name} has faded.`); } }
}

/** One level (capped at the map's last level; an event's levels may pass it by up to 3). */
/** RULES 31: XP (owner, 2026-12-17: "there needs to be XP & leveling up can give new cards for the deck or relics. evolving should
 *  also give a relic"). The owner's picks: XP by the fight's kind (each Pokemon that fought gets it in full; a level needs more the
 *  higher it is; a run ends near the levels it did); a card at every 2nd level (1 of 3 of its own moves, or none) and a key item
 *  at every 10th; the card after a won fight stays; evolving gives a new key item of its own type (relics.js CRESTS). */
export const XP = Object.freeze({ kind: { fight: 1, ambush: 1, story: 1.5, elite: 1.5, gym: 2, e4: 2, champion: 2 }, cardEvery: 2, keyEvery: 10, offers: 3 });
/** The XP level L needs to become L + 1. */
/** Enemy HP from rules 31, by the map (the first map is as it was). Found by the auto-player: see the test's numbers. */
/** RULES 33: what the first Gym's HP is multiplied by, in the four regions where it stopped the most runs. */
export const FIRST_GYM_HP = Object.freeze({ kanto: 0.8, johto: 0.8, hoenn: 0.8, sinnoh: 0.8 });   // (150 runs of the auto-player each, past map 1 under rules 31 / 32 / with this: Johto 83 / 56 / 79, Sinnoh 73 / 41 / 63, Kanto 52 / 49 / 62, Hoenn 64 / 72 / 81)
export const XP_FOE_HP = Object.freeze([1, 1.25, 1.45, 1.65]);   // (40 runs by the auto-player: 14 won under rules 30; 15 under rules 31 with these; 23 with x1.2, x1.35, x1.5)
export const xpNeed = (level) => 10 + 2 * Math.max(1, level | 0);
/** The XP a won fight of this kind, at this level, gives each Pokemon that fought: a wild fight at its own level is one level's worth. */
export const xpFor = (type, level) => Math.round((XP.kind[type] || 1) * xpNeed(level));
/** What reaching this level gives Pokemon mi: a key item at every 10th level, else a choice of cards at every 2nd. */
function levelReward(R, mi) {
	const m = R.team[mi], L = m.level;
	if (L % XP.keyEvery === 0) { const k = newKey(R); if (k) { say(R, `${m.name} reached level ${L}!`); gainKey(R, k); } return; }
	if (L % XP.cardEvery !== 0) return;
	const w = moveWeights(m.species, m.level).filter((x) => CARD.has(x.id) && !isBasicAttack(CARD.get(x.id)) && !isBasicBlock(CARD.get(x.id))), cards = [];
	while (cards.length < XP.offers && w.length) { const x = weighted(R, w); w.splice(w.indexOf(x), 1); cards.push(x.id); }
	if (cards.length) (R.levelOffers = R.levelOffers || []).push({ m: mi, level: L, cards, took: false });
}
/** Pokemon mi gains XP: as many levels as it pays for (the map's cap holds; XP over a level is kept, and at the cap the bar stays full). */
function gainXp(R, mi, n, fainted) {
	const m = R.team[mi]; if (!m || (m.hp <= 0 && !fainted) || !(n > 0)) return;
	m.xp = (m.xp || 0) + n;
	for (let g = 0; g < 20 && m.xp >= xpNeed(m.level); g++) {
		const was = m.level, need = xpNeed(was);
		levelUp(R, m, 0, fainted);
		if (m.level === was) { m.xp = need; break; }   // (at the map's cap)
		m.xp -= need;
		levelReward(R, mi);
	}
}
/** A Pokemon that has just evolved gives the crest of its type (its second type's if you have the first; else a key item as a treasure would). */
function evolveKey(R, m) {
	const mine = (m.types || []).map((t) => crestOf(t)).filter((k) => k && !hasRelic(R, k.id))[0];
	const id = mine ? mine.id : newKey(R);
	if (id) gainKey(R, id);
}
function levelUp(R, m, over = 0, fainted = false) {
	const cap = actsOf(R)[R.act].lv[1] + (R.act === lastAct(R) ? 3 : 0) + over;
	if ((m.hp <= 0 && !fainted) || m.level >= cap) return;
	m.level++;
	const nm = hpFor(m.level, 'you') + (m.bonusHp || 0);   // (S5: max HP a card raised is kept through its levels)
	if (m.hp > 0) m.hp += nm - m.maxHp;
	m.maxHp = nm;
	const ev = (SPECIES[m.species].e || []).find(([t, how, p]) => SPECIES[t] && how === 'level' && p != null && m.level >= p);
	if (ev) {
		const [t] = ev, old = SPECIES[m.species], nw = SPECIES[t];
		const ai = (old.a || []).indexOf(m.ability);
		say(R, `${m.name} evolved into ${nw.n}!`);
		m.species = t; m.name = nw.n; m.types = nw.t.slice();
		m.ability = (nw.a || [])[ai >= 0 ? ai : 0] || (nw.a || [])[0] || m.ability;
		if (R.rev >= 31) evolveKey(R, m);
	}
}

// ---------------------------------------------------------------- rewards
function cardOffer(R, n, bias) {
	const out = [], team = standingTeam(R).length ? standingTeam(R) : R.team;
	for (let k = 0; k < n * 4 && out.length < n; k++) {
		const mi = R.team.indexOf(team[k % team.length]);
		const m = R.team[mi];
		if (R.rev >= 5) {
			// (S5: sometimes a Trainer card, sometimes a new attack of this Pokemon's type; otherwise one of its own moves)
			const roll = rnd(R), what = roll < SPIRE.trainer ? 'trainer' : roll < SPIRE.trainer + SPIRE.attack ? 'attack' : null;
			const types = (SPECIES[m.species] || { t: [] }).t;
			const pool = !what ? [] : SPIRE_OFFERED.filter((c) => (c.since || 5) <= R.rev && (what === 'trainer' ? !!c.trainer : !c.trainer && (types.includes(c.type) || (R.rev >= 14 && !!fx(R, 'anyType')))) && !out.some((o) => o.id === c.id)).map((c) => ({ id: c.id, w: (SPIRE_ODDS[c.r] || 1) * (c.r === 'R' && R.rev >= 14 ? fx(R, 'rareMult') || 1 : 1) }));
			if (pool.length) { out.push({ id: weighted(R, pool).id, m: mi }); continue; }
		}
		const w = moveWeights(m.species, m.level).map((x) => ({ ...x, w: x.w * (bias ? (1 + CARD.get(x.id).cost) ** bias : 1) }))
			.filter((x) => !out.some((o) => o.id === x.id));
		if (!w.length) continue;
		out.push({ id: weighted(R, w).id, m: mi });
	}
	return out;
}
function itemDrop(R, tiers, found) {
	const tier = weighted(R, Object.entries(tiers).map(([t, w]) => ({ t, w }))).t;
	const id = pick(R, ITEMS.filter((it) => it.tier === tier)).id;
	if (found && R.rev >= 13 && fx(R, 'noBerries') && ITEMS.find((it) => it.id === id).berry) return null;   // (S6: no more berries are FOUND: after a fight, in treasure. A Mart's stock is not touched.)
	return id;
}
/** S6 (rules 13): the boss key items offered after a Gym: up to 3 the run does not have. */
function bossKeys(R, n) { const left = SPIRE_KEYS.filter((k) => (k.tier === 'boss' || (R.rev >= 25 && k.tier === 'ancient')) && k.since <= R.rev && !hasRelic(R, k.id)).map((k) => k.id), out = []; while (out.length < n && left.length) out.push(left.splice(ri(R, left.length), 1)[0]); return out; }
export const CURSES = (R) => [...CARD.values()].filter((c) => c.kind === 'curse' && /^cu-/.test(c.id) && !isUpKey(c.id) && ((c.since || 0) < 17 || R.rev >= c.since)).map((c) => c.id);   // (a curse of the second set: only from the rules of its batch)
const isBasicBlock = (c) => !!c && c.kind === 'skill' && c.cost === 1 && (c.fx || []).length === 1 && c.fx[0].op === 'block';
/** S6: another move of this Pokemon's own (not a plain one), or null. */
function otherMove(R, m) { const w = moveWeights(m.species, m.level).filter((x) => !isBasicAttack(CARD.get(x.id)) && !isBasicBlock(CARD.get(x.id))); return w.length ? weighted(R, w).id : null; }
/** Spire 2, batch 7: one more card for a reward, of a kind a key item names (a Trainer card: any Pokemon may learn it). */
function extraOffer(R, cards, ok) {
	const pool = SPIRE_OFFERED.filter((c) => c.trainer && (c.since || 5) <= R.rev && ok(c) && !cards.some((o) => o.id === c.id));
	const team = standingTeam(R).length ? standingTeam(R) : R.team;
	return pool.length ? { id: pick(R, pool).id, m: R.team.indexOf(pick(R, team)) } : null;
}
/** Spire 2, batch 7: a Pokemon of yours learned a card (a key item heals the team for every 5). */
function cardAdded(R) {
	const h = R.rev >= 23 ? fx(R, 'cardHeal') : 0; if (!h) return;
	R.cardsAdded = (R.cardsAdded || 0) + 1;
	if (R.cardsAdded % 5 === 0) { for (const m of R.team) if (m.hp > 0) m.hp = Math.min(m.maxHp, m.hp + h); say(R, 'Your team feels better for what it has learned.'); }
}
function makeReward(R) {
	const t = R.fight.type, S = R.combat;
	const mult = (S.reward && S.reward.mult) || 1, extra = (S.reward && S.reward.choices) || 0;
	const rw = { money: 0, cards: [], item: null, key: null, catch: [], took: false, tookItem: false, tookKey: false };
	const n = Math.max(1, 3 + extra + (fx(R, 'extraCards') || 0) - (lv(R, 14) ? 1 : 0));
	if (t === 'fight' || t === 'ambush') {
		rw.money = between(R, MONEY.fight) * (t === 'ambush' ? 1.5 : 1);
		rw.cards = cardOffer(R, n, 0);
		if (R.rev >= 23 && fx(R, 'powerOffer') && R.stats.wins % 2 === 0) { const x = extraOffer(R, rw.cards, (c) => c.kind === 'power'); if (x) rw.cards.push(x); }   // (spire 2, batch 7)
		if (R.rev >= 12 && t === 'fight' && fx(R, 'secondCard')) rw.second = true;
		rw.catch = S.units.filter((u) => u.side === 'foe').map((u, i) => (u.gone ? null : R.fight.foes[i])).filter(Boolean);
	} else if (t === 'elite' || t === 'story') {
		rw.money = between(R, MONEY.elite); rw.cards = cardOffer(R, n, 1); rw.item = itemDrop(R, { common: 5, uncommon: 4, rare: 1 }, true);
		if (R.rev >= 23 && fx(R, 'eliteRare')) { const x = extraOffer(R, rw.cards, (c) => c.r === 'R'); if (x) rw.cards.push(x); }   // (spire 2, batch 7)
		if (R.rev >= 10 ? true : rnd(R) < KEY_FROM_ELITE) rw.key = newKey(R);   // (S6, rules 10: an elite always drops one)
		if (R.rev >= 13 && rw.key && fx(R, 'eliteKeys')) { gainKey(R, rw.key); rw.key = newKey(R); }   // (two: the first is taken at once)
	} else if (t === 'gym') {
		rw.money = between(R, MONEY.gym); rw.cards = cardOffer(R, n, 2); rw.item = itemDrop(R, { uncommon: 2, rare: 1 }, true);
		if (R.rev >= 13) { rw.boss = bossKeys(R, 3); rw.tookBoss = false; }   // (S6: one of three boss key items)
	} else if (t === 'e4') {
		rw.money = between(R, MONEY.e4); rw.cards = cardOffer(R, n, 2);
	}
	rw.money = Math.round(rw.money * mult * (fx(R, 'moneyMult') || 1) * (lv(R, 10) ? 0.75 : 1)) + (R.rev >= 8 && S.reward && S.reward.bonus > 0 ? S.reward.bonus : 0);
	if (R.rev >= 26 && rw.cards.length && (fx(R, 'rewardUpgradeAll') || R.rewardUp > 0)) { if (!fx(R, 'rewardUpgradeAll')) R.rewardUp--; for (const c of rw.cards) if (canUpgrade(c.id)) c.id = upKey(c.id); }   // (spire 2, batch 10)
	if (R.rev >= 24) {   // (spire 2, batch 8)
		if (rw.cards.length && fx(R, 'trainerOffer')) { const x = extraOffer(R, rw.cards, () => true); if (x) rw.cards.push(x); }
		if (rw.cards.length && fx(R, 'flawlessUpgrade') && S.units.filter((u) => u.side === 'you').every((u) => !(u.ctr.hpLost > 0))) for (const c of rw.cards) if (canUpgrade(c.id)) c.id = upKey(c.id);
		if (rw.cards.length && fx(R, 'rewardUpgrade')) { const can = rw.cards.filter((c) => canUpgrade(c.id)); if (can.length) { const c = pick(R, can); c.id = upKey(c.id); } }
		if (rw.money > 0 && fx(R, 'goldMaxHp')) { const hp = fx(R, 'goldMaxHp'); for (const m of R.team) { m.maxHp += hp; m.bonusHp = (m.bonusHp || 0) + hp; if (m.hp > 0) m.hp += hp; } }
	}
	if (R.rev >= 23) rw.money += fx(R, 'fightGold') || 0;   // (spire 2, batch 7)
	if (R.rev >= 22 && S.reward && S.reward.debt > 0) rw.money = Math.max(0, rw.money - S.reward.debt);   // (spire 2, batch 6: a curse that makes a fight pay less)   // (S5: money a card found in the fight)
	R.money += rw.money;
	return rw;
}

function endCombat(R) {
	const S = R.combat;
	afterCombat(R);
	if (S.phase === 'lost') { R.phase = 'lost'; R.pending = null; say(R, 'Your team fainted. The run is over.'); return; }
	const type = R.fight.type;
	if (S.phase === 'fled') { R.combat = null; R.phase = 'map'; say(R, 'Got away safely.'); return; }
	R.stats.wins++;
	if (R.rev >= 24) for (const r of R.relics.slice()) {   // (spire 2, batch 8)
		const e = r.kind === 'key' && KEY.get(r.id) && KEY.get(r.id).evolve;
		if (!e || (e.elites && type !== 'elite')) continue;
		R.evolve = R.evolve || {}; if (R.evolve[r.id] === 'done') continue;
		R.evolve[r.id] = (R.evolve[r.id] || 0) + 1; if (R.evolve[r.id] < (e.elites || e.wins)) continue;
		R.evolve[r.id] = 'done';
		if (e.into) { const was = KEY.get(r.id).name; if (hasRelic(R, e.into)) R.relics.splice(R.relics.indexOf(r), 1); else r.id = e.into; say(R, `The ${was} became the ${KEY.get(e.into).name}!`); }
		for (let i = 0; i < (e.keys || 0); i++) { const k = newKey(R); if (k) gainKey(R, k); }
	}
	if (R.rev >= 26) {   // (spire 2, batch 10)
		if (R.stash && R.stash.length) { const [mi, cid] = R.stash.shift(), m = R.team[mi] || R.team[0], up = canUpgrade(cid) ? upKey(cid) : cid; m.deck.push(up); say(R, `${m.name} remembers ${CARD.get(up).name}.`); }
		if (R.wax && R.wax.length) { R.waxWins = (R.waxWins || 0) + 1; if (R.waxWins % 3 === 0) { const id = R.wax.shift(), i = R.relics.findIndex((r) => r.id === id); if (i >= 0) { R.relics.splice(i, 1); say(R, `The ${KEY.get(id).name} is gone.`); } } }
		if (type === 'fight') { const n = fx(R, 'fightUpgrade'); if (n) { R.fightWins = (R.fightWins || 0) + 1; if (R.fightWins % n === 0) upgradeRandom(R, 1); } }
		if (type === 'elite') upgradeRandom(R, fx(R, 'eliteUpgrade') || 0);
		if (type === 'gym' && R.gymBonus > 0) { const n = R.gymBonus; R.gymBonus = 0; for (let i = 0; i < n; i++) { const k = newKey(R); if (k) gainKey(R, k); } }
	}
	if (type === 'e4') R.stats.e4 = (R.stats.e4 || 0) + 1;   // (stars: 10 an Elite Four member, pokespire/js/record.js)
	if (R.rev >= 31) { R.levelOffers = []; const xp = xpFor(type, levelAt(R.act, R.floor, R)); R.xpGain = { n: xp, who: R.inCombat.slice(), from: R.inCombat.map((i) => R.team[i].level) }; for (const i of R.inCombat) gainXp(R, i, xp, !!fx(R, 'faintedLevel')); }
	else for (const i of R.inCombat) levelUp(R, R.team[i], 0, !!fx(R, 'faintedLevel'));
	{ const hp = R.rev >= 14 ? fx(R, 'winMaxHp') : 0; if (hp) for (const m of R.team) { m.maxHp += hp; m.bonusHp = (m.bonusHp || 0) + hp; if (m.hp > 0) m.hp += hp; } }
	const every = R.rev >= 13 && fx(R, 'noBerries') ? 0 : R.rev >= 11 && fx(R, 'berryEachWin') ? 1 : fx(R, 'itemfinder');
	if (every && R.stats.wins % every === 0) { const b = pick(R, ITEMS.filter((it) => it.berry)).id; R.bag.push(b); say(R, `The Itemfinder found a ${ITEMS.find((x) => x.id === b).name}.`); }
	if (type === 'champion') { R.combat = null; R.phase = 'won'; R.badges++; say(R, `You beat Champion ${R.region.champion}! You are the Champion of ${R.region.name}.`); return; }
	if (type === 'gym') { R.badges++; const b = badgeOf(R.region.gyms[R.act].type); if (R.campaign && BADGES[R.campaign] && BADGES[R.campaign][R.act]) b.name = BADGES[R.campaign][R.act];   // (a canon region's own badge: the Boulder Badge)
		R.relics.push(b); say(R, `You beat Gym Leader ${R.region.gyms[R.act].leader} and earned the ${b.name}.`); }
	R.pending = { reward: makeReward(R) };
	if (S.reward && S.reward.none) R.pending.reward.cards = [];
	if (R.rev >= 31) { R.pending.reward.levels = R.levelOffers || []; R.pending.reward.xp = R.xpGain || null; delete R.levelOffers; delete R.xpGain; }   // (the cards its level-ups offer, and what it gained, for the reward screen)
	R.combat = null;
	R.phase = 'reward';
}

// ---------------------------------------------------------------- events (Pokespire's own)
export const EVENTS = {
	tutor: { text: 'A Move Tutor offers to teach one of your Pokémon a move.' },
	stranger: { text: 'A stranger by the road holds out something odd.', since: 14 },   // (S6: the only way to the event key items)
	daycare: { text: 'The Day Care couple offer to train one of your Pokémon: it gains 2 levels.' },
	berrytree: { text: 'A berry tree, heavy with fruit.' },
	hotspring: { text: 'A hot spring steams by the path.' },
	ambush: { text: 'Something rustles in the long grass.' },
	lostitem: { text: 'A trainer ahead dropped something and hasn\'t noticed.' },
	rarecandy: { text: 'A Rare Candy lies on the path.' },
	// (rules 27: the quest cards of the second Spire set have their givers)
	nest: { text: 'A nest by the road, with one warm egg in it and no bird in sight.', since: 27 },
	oldmap: { text: 'A torn map is nailed to a signpost. Something is marked on the next region.', since: 27 },
	lantern: { text: 'A lantern burns on a stone, with nobody near. It is warm, and it does not go out.', since: 27 },
	divining: { text: 'An old man with a forked stick says there is treasure about, if one keeps looking.', since: 27 },
};
/** Rules 27: the events that give a quest card: [the card, what the choice says of it]. */
const QUEST_EVENT = {
	nest: ['qu-flyingegg', 'it can\'t be played; at your next rest it hatches into Swooping Dive'],
	oldmap: ['qu-hiddenmap', 'it can\'t be played; at the next chapter it is 600 Poké Dollars'],
	lantern: ['qu-lanternlight', 'it can\'t be played; at the next chapter it is a key item'],
	divining: ['qu-hiddentreasure', 'it can\'t be played; after 5 more events it is a Lucky Bounty'],
};
function makeEvent(R, want) {
	const id = want || pick(R, Object.keys(EVENTS).sort().filter((e) => (EVENTS[e].since || 0) <= R.rev && !(e === 'stranger' && !eventKeys(R).length) && !(R.rev >= 10 && e === 'ambush' && fx(R, 'noAmbush'))));
	const opts = [];
	const team = R.team.map((m, i) => [m, i]).filter(([m]) => m.hp > 0);
	if (id === 'stranger') {
		const left = eventKeys(R), k = left[ri(R, left.length)];
		opts.push({ label: `Take the ${KEY.get(k).name}: ${KEY.get(k).text}`, do: 'key', key: k });
	} else if (id === 'tutor') {
		const [m, i] = pick(R, team) || [R.team[0], 0];
		const pool = otherMoves(m.species).filter((x) => CARD.has(x));
		for (const x of shuffle(R, pool.slice()).slice(0, 3)) opts.push({ label: `Teach ${m.name} ${CARD.get(x).name}`, do: 'learn', m: i, card: x });
	} else if (id === 'daycare') {
		for (const [m, i] of team) opts.push({ label: `Train ${m.name}`, do: 'levels', m: i, n: 2 });
	} else if (id === 'berrytree') {
		const berries = ITEMS.filter((it) => it.berry).map((it) => it.id);
		opts.push({ label: 'Pick a berry', do: 'items', items: [pick(R, berries)] });
		opts.push({ label: 'Shake the tree hard: 2 berries, but your lead Pokémon loses 6 HP', do: 'items', items: [pick(R, berries), pick(R, berries)], hurt: 6 });
	} else if (id === 'hotspring') {
		opts.push({ label: 'Rest in the spring: every Pokémon heals 20%', do: 'heal', pct: 0.2 });
	} else if (id === 'ambush') {
		opts.push({ label: 'Look (a wild fight, for more money)', do: 'fight' });
		opts.push({ label: 'Sneak past: your lead Pokémon loses 4 HP', do: 'hurt', n: 4 });
	} else if (id === 'lostitem') {
		opts.push({ label: 'Keep it', do: 'items', items: [itemDrop(R, { common: 1 })] });
		opts.push({ label: 'Give it back: they pay you $40', do: 'money', n: 40 });
	} else if (id === 'rarecandy') {
		for (const [m, i] of team) opts.push({ label: `Give it to ${m.name} (+1 level)`, do: 'levels', m: i, n: 1 });
	}
	if (QUEST_EVENT[id]) { const [m, i] = pick(R, team) || [R.team[0], 0], [card, what] = QUEST_EVENT[id]; opts.push({ label: `${m.name} takes it: ${CARD.get(card).name} (${what})`, do: 'learn', m: i, card }); }
	opts.push({ label: 'Leave', do: 'leave' });
	return { event: id, text: EVENTS[id].text, options: opts };
}

const eventKeys = (R) => SPIRE_KEYS.filter((k) => k.tier === 'event' && k.since <= R.rev && !hasRelic(R, k.id)).map((k) => k.id);
function makeShop(R) {
	const m = (fx(R, 'shopMult') || 1) * (lv(R, 9) ? 1.15 : 1), p = (n) => Math.round(n * m);
	const cards = cardOffer(R, 5, 1).map((c) => ({ ...c, kind: 'card', price: p(PRICE.card[R.rev >= 5 ? priceTier(c.id) : CARD.get(c.id).cost]) }));
	const items = [0, 1, 2].map(() => itemDrop(R, { common: 5, uncommon: 3, rare: 1 })).map((id) => ({ kind: 'item', id, price: p(ITEMS.find((x) => x.id === id).price) }));
	const k = newKey(R);
	const keys = k ? [{ kind: 'key', id: k, price: p(KEY.get(k).price) }] : [];
	// (S6, rules 14: and one key item that only a Mart sells)
	if (R.rev >= 14) { const own = SPIRE_KEYS.filter((x) => x.tier === 'shop' && x.since <= R.rev && !hasRelic(R, x.id)); if (own.length) { const x = own[ri(R, own.length)]; keys.push({ kind: 'key', id: x.id, price: p(x.price) }); } }
	return { shop: { stock: [...cards, ...items, ...keys].map((x) => ({ ...x, sold: false })), removeUsed: false, removePrice: R.rev >= 10 && fx(R, 'removePrice') ? fx(R, 'removePrice') : p(PRICE.remove + PRICE.removeStep * R.removals) } };
}

function enter(R, n) {
	R.pos = { r: n.r, c: n.c };
	R.floor = n.r;
	R.node = { type: n.type, e4: n.e4 };
	if (R.rev >= 10) {
		// (S6: what key items do on the road)
		const bank = fx(R, 'bank'); if (bank && !R.bankSpent) R.money += bank;
		if (n.type === 'rest') { const e = fx(R, 'afterRestEnergy'); if (e) R.restBoost = e; const dh = R.rev >= 11 ? fx(R, 'restDeckHeal') : 0; if (dh) for (const m of R.team) if (m.hp > 0) m.hp = Math.min(m.maxHp, m.hp + dh * Math.floor(m.deck.length / 5)); }
		if (n.type === 'shop') { const h = fx(R, 'shopHeal'); if (h) for (const m of R.team) if (m.hp > 0) m.hp = Math.min(m.maxHp, m.hp + h); }
		if (n.type === 'event' && R.rev >= 14) R.money += fx(R, 'eventGold') || 0;
		if (n.type === 'event' && R.rev >= 23) { const h = fx(R, 'eventHeal'); if (h) for (const m of R.team) if (m.hp > 0) m.hp = Math.min(m.maxHp, m.hp + h); }   // (spire 2, batch 7)
		if (n.type === 'event') questTick(R, 'event');   // (spire 2, batch 6)
		if (n.type === 'event') { R.eventsSeen = (R.eventsSeen || 0) + 1; const every = fx(R, 'eventTreasure'); if (every && R.eventsSeen % every === 0) { const money = between(R, MONEY.treasure); R.money += money; say(R, `There was treasure by the road: $${money}.`); } }
	}
	const L = levelAt(R.act, n.r, R);
	switch (n.type) {
		case 'fight': case 'elite': case 'gym': case 'e4': case 'champion': case 'story': startCombat(R, n.type, L); return;
		case 'rest': R.phase = 'rest'; R.pending = { rest: true }; return;
		case 'shop': R.phase = 'shop'; R.pending = makeShop(R);
			if (R.rev >= 26 && fx(R, 'shopAll')) { for (const x of R.pending.shop.stock) { if (x.sold) continue; x.sold = true; if (x.kind === 'card') { R.team[x.m].deck.push(learned(R, x.id)); cardAdded(R); } else if (x.kind === 'key') gainKey(R, x.id); else R.bag.push(x.id); } say(R, 'The Poké Mart gives you everything it has.'); }   // (spire 2, batch 10)
			return;
		case 'event': R.phase = 'event'; R.pending = makeEvent(R); return;
		case 'treasure': {
			R.phase = 'reward';
			const money = between(R, MONEY.treasure);
			R.money += money;
			if (R.rev >= 13 && fx(R, 'chestCurse')) addCurse(R, ri(R, R.team.length), pick(R, CURSES(R)));   // (S6)
			if (R.rev >= 14 && R.emptyChests > 0) { R.emptyChests--; say(R, 'The treasure was empty.'); R.pending = { reward: { money, cards: [], item: null, key: null, catch: [], took: true, tookItem: false, tookKey: false } }; return; }
			const key = lv(R, 15) && rnd(R) < 0.5 ? null : newKey(R);
			if (R.rev >= 11 && R.doubleChests > 0 && key) { R.doubleChests--; gainKey(R, key); R.pending = { reward: { money, cards: [], item: null, key: newKey(R), catch: [], took: true, tookItem: false, tookKey: false } }; return; }   // (S6: this treasure holds two; the first is taken at once)
			R.pending = { reward: { money, cards: [], item: key ? null : itemDrop(R, { common: 4, uncommon: 4, rare: 2 }, true), key, catch: [], took: true, tookItem: false, tookKey: false } };
			return;
		}
		case 'grass': {
			const here = realRoads(R) ? placesOf(R.campaign, R.act) : null, pool = here ? null : wildPool(R, R.act), opts = [];
			const want = 3 + (fx(R, 'extraGrass') || 0);
			for (let k = 0; k < 40 && opts.length < want; k++) {
				// (rules 32: of this place; where it has fewer kinds than that, of any place of this map)
				const id = here ? wildHere(R, Math.max(2, L - 1), k < 30 ? undefined : pick(R, here)) : pick(R, pool); if (!opts.some((o) => o.species === id)) opts.push({ species: id, level: Math.max(2, L - 1) });
			}
			R.phase = 'grass'; R.pending = { grass: opts };
			return;
		}
	}
	throw new Error('no such node ' + n.type);
}

// ---------------------------------------------------------------- the actions
const nextNodes = (R) => (R.pos ? nodeAt(R, R.pos.r, R.pos.c).next.map((c) => nodeAt(R, R.pos.r + 1, c)) : R.map.rows[0]).filter(Boolean);
/** S6 (rules 12): the stops of the next row no path leads to, while the key item for it has uses left. */
const flyNodes = (R) => (R.rev >= 12 && R.wings > 0 && R.pos && R.map.rows[R.pos.r + 1] ? R.map.rows[R.pos.r + 1].filter((n) => n && !nextNodes(R).includes(n)) : []);
const releases = (R) => (R.team.length >= TEAM_MAX ? R.team.map((_, j) => j) : [null]);
const bagActs = (R) => {
	const out = [];
	R.bag.forEach((_, b) => R.team.forEach((__, m) => out.push({ t: 'equip', b, m })));
	R.team.forEach((m, i) => { if (m.item) out.push({ t: 'unequip', m: i }); });
	return out;
};
/** Everything that may be done now. */
export function legalRun(R) {
	if (choosing(R)) return choiceCards(R, R.choices[0]).map(([m, k]) => ({ t: 'pickCard', m, k }));   // (rules 29: a key item asks which card)
	const P = R.pending;
	switch (R.phase) {
		case 'starter': return P.options.map((_, i) => ({ t: 'pick', i }));
		case 'map': return [...nextNodes(R).map((n) => ({ t: 'go', c: n.c })), ...flyNodes(R).map((n) => ({ t: 'go', c: n.c })), ...bagActs(R)];
		case 'combat': return legal(R.combat).map((a) => ({ t: 'fight', a }));
		case 'reward': {
			const rw = P.reward, out = [];
			if (!rw.took && R.rev >= 11 && rw.cards.length && fx(R, 'hpForCard')) out.push({ t: 'hpForCard' });
			if (!rw.took) { rw.cards.forEach((_, i) => out.push({ t: 'take', i })); rw.catch.forEach((_, i) => releases(R).forEach((rel) => out.push({ t: 'catch', i, ...(rel != null ? { release: rel } : {}) }))); }
			if (rw.item && !rw.tookItem) out.push({ t: 'takeItem' });
			if (rw.key && !rw.tookKey) out.push({ t: 'takeKey' });
			if (rw.boss && !rw.tookBoss) rw.boss.forEach((_, i) => out.push({ t: 'takeBoss', i }));
			if (rw.levels) rw.levels.forEach((o, i) => { if (!o.took) o.cards.forEach((_, k) => out.push({ t: 'learn', i, k })); });   // (rules 31)
			return [...out, ...bagActs(R), { t: 'done' }];
		}
		case 'rest': {
			const out = R.rev >= 13 && fx(R, 'noRest') ? [] : [{ t: 'heal' }];
			if (R.rev >= 12 && (R.trained || 0) < (fx(R, 'restTrain') || 0)) out.push({ t: 'train' });
			if (R.rev >= 12 && fx(R, 'restDig') && newKeyLeft(R)) out.push({ t: 'dig' });
			if (!(P.rest && P.rest.forgot)) R.team.forEach((m, i) => { if (m.deck.length > MIN_DECK) m.deck.forEach((id, k) => { if (!stuck(R, id)) out.push({ t: 'forget', m: i, k }); }); });
			// (S3, rules 4: or upgrade one card of one Pokemon instead of resting)
			if (R.rev >= 4 && !(R.rev >= 13 && fx(R, 'noUpgrade'))) R.team.forEach((m, i) => m.deck.forEach((id, k) => { if (canUpgrade(id)) out.push({ t: 'upgrade', m: i, k }); }));
			return [...out, ...bagActs(R), { t: 'leave' }];
		}
		case 'shop': {
			const out = [];
			P.shop.stock.forEach((x, i) => { if (!x.sold && R.money >= x.price) out.push({ t: 'buy', i }); });
			const rp = P.shop.removePrice;
			if (!P.shop.removeUsed && R.money >= rp) R.team.forEach((m, i) => { if (m.deck.length > MIN_DECK) m.deck.forEach((id, k) => { if (!stuck(R, id)) out.push({ t: 'remove', m: i, k }); }); });
			return [...out, ...bagActs(R), { t: 'leave' }];
		}
		case 'event': return P.options.map((_, i) => ({ t: 'choose', i }));
		case 'grass': {
			const out = [];
			P.grass.forEach((_, i) => releases(R).forEach((rel) => out.push({ t: 'catch', i, ...(rel != null ? { release: rel } : {}) })));
			return [...out, ...bagActs(R), { t: 'leave' }];
		}
		default: return [];
	}
}

function catchOne(R, sp, level, release) {
	if (R.team.length >= TEAM_MAX) {
		if (release == null || !R.team[release]) throw new Error('your team is full: choose a Pokémon to release');
		const out = R.team.splice(release, 1)[0];
		if (out.item) R.bag.push(out.item.id);
		say(R, `${out.name} was released.`);
	}
	const m = member(sp, level);
	R.team.push(m);
	R.stats.caught++;
	say(R, `You caught ${m.name}!`);
}
// ---------------------------------------------------------------- rules 29: THE CHOOSER (owner, 2026-12-17: "Build a chooser")
// A key item that upgraded, changed, copied, kept ready or forgot a RANDOM card now asks which. What it asks waits in
// R.choices; while anything waits there, the only moves are { t: 'pickCard', m, k } (a Pokemon and a card of its deck),
// whatever the run was doing. A record holds them as it holds any move (the place in legalRun).
const CHOICE_TITLE = { upgrade: 'Upgrade a card', forget: 'Forget a card', stash: 'Put a card aside (it comes back upgraded)', transform: 'Change a card into another move', into: 'Change a plain card into a card of the Ancients', become: 'Turn a card into', copy: 'Copy a card', bottle: 'Keep a card ready' };
const plainCard = (cid) => { const c = CARD.get(cid); return isBasicAttack(c) || isBasicBlock(c); };
const hasOther = (m) => moveWeights(m.species, m.level).some((x) => !plainCard(x.id));
function choiceCards(R, c) {
	const each = (test) => R.team.flatMap((m, mi) => m.deck.map((cid, k) => (test(m, cid) ? [mi, k] : null)).filter(Boolean));
	switch (c.kind) {
		case 'upgrade': { const all = each((m, cid) => canUpgrade(cid) && (!c.cardKind || CARD.get(cid).kind === c.cardKind)), plain = c.plain ? all.filter(([mi, k]) => plainCard(R.team[mi].deck[k])) : []; return plain.length ? plain : all; }
		case 'forget': case 'stash': return each((m, cid) => !stuck(R, cid) && m.deck.length > MIN_DECK);
		case 'transform': return each((m, cid) => !stuck(R, cid) && (!c.plain || plainCard(cid)) && hasOther(m));
		case 'into': return each((m, cid) => !stuck(R, cid) && plainCard(cid));
		case 'become': return each((m, cid) => !stuck(R, cid) && cid !== c.id);
		case 'copy': return each((m, cid) => !stuck(R, cid) && (CARD.get(cid) || {}).kind !== 'curse');
		case 'bottle': return each((m, cid) => (CARD.get(cid) || {}).kind === c.cardKind && !(m.bottled || []).includes(cid));
		default: return [];
	}
}
/** What is asked and can't be answered (no card left for it) is dropped. */
function settleChoices(R) { while (R.choices && R.choices.length && (R.choices[0].n <= 0 || !choiceCards(R, R.choices[0]).length)) R.choices.shift(); if (R.choices && !R.choices.length) delete R.choices; }
function askCards(R, c) { if (!(c.n > 0)) return; R.choices = [...(R.choices || []), c]; settleChoices(R); }
/** The parts of a key item's `gain` that pick a card are asked; what is left is returned, to happen as it always did. */
function askFor(R, g, by) {
	const rest = { ...g }, ask = (c) => askCards(R, { ...c, by });
	if (g.upgrade) { ask({ kind: 'upgrade', n: g.upgrade.n, cardKind: g.upgrade.kind }); delete rest.upgrade; }
	if (g.upgradeAny) { ask({ kind: 'upgrade', n: g.upgradeAny }); delete rest.upgradeAny; }
	if (g.upgradePlain) { ask({ kind: 'upgrade', n: g.upgradePlain, plain: true }); delete rest.upgradePlain; }
	if (g.removeBasics) { ask({ kind: 'forget', n: g.removeBasics }); delete rest.removeBasics; }
	if (g.stash) { ask({ kind: 'stash', n: g.stash }); delete rest.stash; }
	if (g.transform) { ask({ kind: 'transform', n: g.transform }); delete rest.transform; }
	if (g.transformPlain) { ask({ kind: 'transform', n: g.transformPlain, plain: true }); delete rest.transformPlain; }
	if (g.basicInto) { ask({ kind: 'into', n: 1, ids: g.basicInto.filter((cid) => CARD.has(cid)) }); delete rest.basicInto; }
	if (g.become && CARD.has(g.become.id)) { ask({ kind: 'become', n: g.become.n, id: g.become.id }); delete rest.become; }
	if (g.copyCard) { ask({ kind: 'copy', n: 1 }); delete rest.copyCard; }
	if (g.bottle) { ask({ kind: 'bottle', n: 1, cardKind: g.bottle }); delete rest.bottle; }
	return rest;
}
function pickCard(R, mi, k) {
	const c = R.choices && R.choices[0];
	if (!c || !choiceCards(R, c).some(([m, kk]) => m === mi && kk === k)) throw new Error('not a card to choose');
	const m = R.team[mi], cid = m.deck[k], name = CARD.get(cid).name;
	if (c.kind === 'upgrade') { m.deck[k] = upKey(cid); say(R, `${m.name}'s ${name} was upgraded.`); }
	else if (c.kind === 'forget') { say(R, `${m.name} forgot ${name}.`); lostCard(R, m, cid); m.deck.splice(k, 1); }
	else if (c.kind === 'stash') { R.stash = [...(R.stash || []), [mi, cid]]; m.deck.splice(k, 1); say(R, `${m.name} put ${name} aside.`); }
	else if (c.kind === 'transform') { const to = otherMove(R, m); if (to) { lostCard(R, m, cid); m.deck[k] = canUpgrade(to) ? upKey(to) : to; say(R, `${m.name}'s ${name} became ${CARD.get(m.deck[k]).name}.`); } }
	else if (c.kind === 'into') { const to = pick(R, c.ids); m.deck[k] = to; say(R, `${m.name}'s ${name} became ${CARD.get(to).name}.`); }
	else if (c.kind === 'become') { m.deck[k] = c.id; say(R, `${m.name}'s ${name} became ${CARD.get(c.id).name}.`); }
	else if (c.kind === 'copy') { m.deck.push(cid); say(R, `${m.name} has another ${name}.`); }
	else if (c.kind === 'bottle') { m.bottled = [...(m.bottled || []), cid]; say(R, `${m.name} keeps ${name} ready.`); }
	c.n--; settleChoices(R);
}
const choosing = (R) => R.rev >= 29 && !!(R.choices && R.choices.length) && R.phase !== 'won' && R.phase !== 'lost';
/** Spire 2, batch 9: the team forgets n cards: a plain 1-cost one first, never a card that is stuck, never below the smallest deck. */
function forgetCards(R, n) {
	for (let i = 0; i < n; i++) {
		const all = R.team.flatMap((m, mi) => (m.deck.length > MIN_DECK ? m.deck.map((cid, k) => (stuck(R, cid) ? null : [mi, k])).filter(Boolean) : []));
		const plain = all.filter(([mi, k]) => { const c = CARD.get(R.team[mi].deck[k]); return isBasicAttack(c) || isBasicBlock(c); }), can = plain.length ? plain : all;
		if (!can.length) break;
		const [mi, k] = can[ri(R, can.length)], m = R.team[mi]; say(R, `${m.name} forgot ${CARD.get(m.deck[k]).name}.`); lostCard(R, m, m.deck[k]); m.deck.splice(k, 1);
	}
}
/** Spire 2, batch 8: n random cards of the team are upgraded for the run. */
function upgradeRandom(R, n) {
	for (let i = 0; i < n; i++) { const can = R.team.flatMap((m, mi) => m.deck.map((cid, k) => (canUpgrade(cid) ? [mi, k] : null)).filter(Boolean)); if (!can.length) break; const [mi, k] = can[ri(R, can.length)]; say(R, `${R.team[mi].name}'s ${CARD.get(R.team[mi].deck[k]).name} was upgraded.`); R.team[mi].deck[k] = upKey(R.team[mi].deck[k]); }
}
export function gainKey(R, id) {
	if (hasRelic(R, id)) return;
	R.relics.push({ kind: 'key', id });
	say(R, `You got the ${KEY.get(id).name}!`);
	// (S6: what happens once, on picking it up)
	let g = R.rev >= 10 ? KEY.get(id).gain : null;
	if (g && R.rev >= 29) g = askFor(R, g, KEY.get(id).name);   // (rules 29: what it did to a random card, it now asks about; the rest happens as before)
	if (g && g.maxHp) for (const m of R.team) { m.maxHp += g.maxHp; m.bonusHp = (m.bonusHp || 0) + g.maxHp; if (m.hp > 0) m.hp += g.maxHp; }
	if (g && g.curseWards) R.curseWards = (R.curseWards || 0) + g.curseWards;
	if (g && g.doubleChests) R.doubleChests = (R.doubleChests || 0) + g.doubleChests;
	if (g && g.money) R.money += g.money;
	// (rules 14, the Mart's and the events' key items)
	if (g && g.berries) for (let i = 0; i < g.berries; i++) R.bag.push(pick(R, ITEMS.filter((it) => it.berry)).id);
	if (g && g.copyCard) { const can = R.team.flatMap((m, mi) => m.deck.filter((cid) => !stuck(R, cid) && (CARD.get(cid) || {}).kind !== 'curse').map((cid) => [mi, cid])); if (can.length) { const [mi, cid] = can[ri(R, can.length)]; R.team[mi].deck.push(cid); say(R, `${R.team[mi].name} has another ${CARD.get(cid).name}.`); } }
	if (g && g.healAll) for (const m of R.team) if (m.hp > 0) m.hp = m.maxHp;
	if (g && g.cards) for (const c of cardOffer(R, g.cards, 1)) R.team[c.m].deck.push(learned(R, c.id));
	if (g && g.curse) addCurse(R, ri(R, R.team.length), pick(R, CURSES(R)));
	if (g && g.emptyChests) R.emptyChests = (R.emptyChests || 0) + g.emptyChests;
	if (g && g.weakFoes) R.weakFoes = (R.weakFoes || 0) + g.weakFoes;
	// (rules 13, the boss key items)
	const anyCards = () => R.team.flatMap((m, mi) => m.deck.map((cid, k) => (stuck(R, cid) ? null : [mi, k])).filter(Boolean));
	if (g && g.transform) for (let i = 0; i < g.transform; i++) { const can = anyCards(); if (!can.length) break; const [mi, k] = can[ri(R, can.length)], m = R.team[mi], to = otherMove(R, m); if (!to) continue; lostCard(R, m, m.deck[k]); m.deck[k] = canUpgrade(to) ? upKey(to) : to; }
	if (g && g.transformBasics) for (const m of R.team) m.deck.forEach((cid, k) => { const c = CARD.get(cid); if (!(isBasicAttack(c) || isBasicBlock(c))) return; const to = otherMove(R, m); if (to) m.deck[k] = to; });
	if (g && g.removeCards) for (let i = 0; i < g.removeCards; i++) { const can = anyCards().filter(([mi]) => R.team[mi].deck.length > MIN_DECK); if (!can.length) break; const [mi, k] = can[ri(R, can.length)], m = R.team[mi]; say(R, `${m.name} forgot ${CARD.get(m.deck[k]).name}.`); lostCard(R, m, m.deck[k]); m.deck.splice(k, 1); }
	if (g && g.bell) { addCurse(R, ri(R, R.team.length), pick(R, CURSES(R))); for (let i = 0; i < g.bell; i++) { const k = newKey(R); if (k) gainKey(R, k); } }
	if (g && g.house) {
		R.bag.push(pick(R, ITEMS.filter((it) => it.berry)).id); R.money += 50;
		for (const m of R.team) { m.maxHp += 5; m.bonusHp = (m.bonusHp || 0) + 5; if (m.hp > 0) m.hp += 5; }
		const c = cardOffer(R, 1, 0)[0]; if (c) R.team[c.m].deck.push(c.id);
		const ups = R.team.flatMap((m, mi) => m.deck.map((cid, k) => (canUpgrade(cid) ? [mi, k] : null)).filter(Boolean)); if (ups.length) { const [mi, k] = ups[ri(R, ups.length)]; R.team[mi].deck[k] = upKey(R.team[mi].deck[k]); }
	}
	// (spire 2, batch 8)
	if (g && g.card) for (const cid of [].concat(g.card)) if (CARD.has(cid)) { const m = pick(R, R.team); m.deck.push(cid); say(R, `${m.name} learned ${CARD.get(cid).name}.`); }
	// (spire 2, batch 9)
	if (g && g.curseId && CARD.has(g.curseId)) addCurse(R, ri(R, R.team.length), g.curseId);
	if (g && g.removeBasics) forgetCards(R, g.removeBasics);
	for (let i = 0; i < ((g && g.keys) || 0); i++) { const k = newKey(R); if (k) gainKey(R, k); }
	// (spire 2, batch 10)
	if (g) {
		const plainAt = () => R.team.flatMap((m, mi) => m.deck.map((cid, k) => { const c = CARD.get(cid); return !stuck(R, cid) && (isBasicAttack(c) || isBasicBlock(c)) ? [mi, k] : null; }).filter(Boolean));
		const anyAt = () => R.team.flatMap((m, mi) => m.deck.map((cid, k) => (stuck(R, cid) ? null : [mi, k])).filter(Boolean));
		const learn = (m, cid) => { m.deck.push(cid); say(R, `${m.name} learned ${CARD.get(cid).name}.`); };
		for (let i = 0; i < (g.rareCards || 0); i++) { const x = extraOffer(R, [], (c) => c.r === 'R'); if (x) learn(R.team[x.m], x.id); }
		for (let i = 0; i < (g.trainerCards || 0); i++) { const x = extraOffer(R, [], () => true); if (x) learn(R.team[x.m], x.id); }
		if (g.cardOf) { const ids = g.cardOf.filter((cid) => CARD.has(cid)); if (ids.length) learn(pick(R, R.team), pick(R, ids)); }
		if (g.basicInto) { const can = plainAt(), ids = g.basicInto.filter((cid) => CARD.has(cid)); if (can.length && ids.length) { const [mi, k] = can[ri(R, can.length)], to = pick(R, ids); say(R, `${R.team[mi].name}'s ${CARD.get(R.team[mi].deck[k]).name} became ${CARD.get(to).name}.`); R.team[mi].deck[k] = to; } }
		if (g.become && CARD.has(g.become.id)) for (let i = 0; i < g.become.n; i++) { const can = (plainAt().length ? plainAt() : anyAt()).filter(([mi, k]) => R.team[mi].deck[k] !== g.become.id); if (!can.length) break; const [mi, k] = can[ri(R, can.length)]; R.team[mi].deck[k] = g.become.id; }
		for (let i = 0; i < (g.curses || 0); i++) addCurse(R, ri(R, R.team.length), pick(R, CURSES(R)));
		if (g.basics) { const m = pick(R, R.team); for (const test of [isBasicAttack, isBasicBlock]) { const cid = m.deck.find((x) => test(CARD.get(x))); if (cid) m.deck.push(cid); } }
		for (let i = 0; i < (g.transformPlain || 0); i++) { const can = plainAt(); if (!can.length) break; const [mi, k] = can[ri(R, can.length)], m = R.team[mi], to = otherMove(R, m); if (to) m.deck[k] = canUpgrade(to) ? upKey(to) : to; }
		if (g.loseMaxHp) for (const m of R.team) { const n = Math.min(g.loseMaxHp, m.maxHp - 1); m.maxHp -= n; m.bonusHp = (m.bonusHp || 0) - n; m.hp = Math.min(m.hp, m.maxHp); }
		for (let i = 0; i < (g.upgradePlain || 0); i++) { const can = plainAt().filter(([mi, k]) => canUpgrade(R.team[mi].deck[k])); if (!can.length) { upgradeRandom(R, 1); continue; } const [mi, k] = can[ri(R, can.length)]; R.team[mi].deck[k] = upKey(R.team[mi].deck[k]); }
		if (g.upgradeBasics) for (const m of R.team) m.deck.forEach((cid, k) => { const c = CARD.get(cid); if ((g.upgradeBasics === 'attack' ? isBasicAttack(c) : isBasicBlock(c)) && canUpgrade(cid)) m.deck[k] = upKey(cid); });
		if (g.stash) { R.stash = R.stash || []; for (let i = 0; i < g.stash; i++) { const all = anyAt().filter(([mi]) => R.team[mi].deck.length > MIN_DECK), plain = plainAt().filter(([mi]) => R.team[mi].deck.length > MIN_DECK), can = plain.length ? plain : all; if (!can.length) break; const [mi, k] = can[ri(R, can.length)]; R.stash.push([mi, R.team[mi].deck[k]]); R.team[mi].deck.splice(k, 1); } }
		if (g.loseMoney) R.money = 0;
		if (g.rewardUp) R.rewardUp = (R.rewardUp || 0) + g.rewardUp;
		for (let i = 0; i < (g.rareKey || 0); i++) { const left = SPIRE_KEYS.filter((k) => k.tier === 'rare' && k.since <= R.rev && !hasRelic(R, k.id)); if (left.length) gainKey(R, pick(R, left).id); }
		if (g.wax) { R.wax = R.wax || []; for (let i = 0; i < g.wax; i++) { const k = newKey(R); if (k) { gainKey(R, k); R.wax.push(k); } } }
		if (g.gymBonus) R.gymBonus = (R.gymBonus || 0) + g.gymBonus;
	}
	if (g && g.loseHp) for (const m of R.team) if (m.hp > 0) m.hp = Math.max(1, m.hp - g.loseHp);
	if (g && g.healPct) for (const m of R.team) if (m.hp > 0) m.hp = Math.min(m.maxHp, m.hp + Math.ceil(m.maxHp * g.healPct));
	if (g && g.upgradeAny) upgradeRandom(R, g.upgradeAny);
	if (g && g.tea) { R.teas = R.teas || {}; for (const [k, n] of Object.entries(g.tea)) R.teas[k] = (R.teas[k] || 0) + n; }
	if (g && g.wings) R.wings = (R.wings || 0) + g.wings;
	// (a card kept ready: a random card of that kind, of a random Pokemon that has one)
	if (g && g.bottle) { const can = R.team.flatMap((m, mi) => [...new Set(m.deck)].filter((cid) => (CARD.get(cid) || {}).kind === g.bottle && !(m.bottled || []).includes(cid)).map((cid) => [mi, cid])); if (can.length) { const [mi, cid] = can[ri(R, can.length)]; R.team[mi].bottled = [...(R.team[mi].bottled || []), cid]; say(R, `${R.team[mi].name} keeps ${CARD.get(cid).name} ready.`); } }
	if (g && g.upgrade) for (let i = 0; i < g.upgrade.n; i++) { const can = R.team.flatMap((m, mi) => m.deck.map((cid, k) => (canUpgrade(cid) && CARD.get(cid).kind === g.upgrade.kind ? [mi, k] : null)).filter(Boolean)); if (!can.length) break; const [mi, k] = can[ri(R, can.length)]; say(R, `${R.team[mi].name}'s ${CARD.get(R.team[mi].deck[k]).name} was upgraded.`); R.team[mi].deck[k] = upKey(R.team[mi].deck[k]); }
}
function toMap(R) {
	R.pending = null;
	if (R.node && (R.node.type === 'gym')) {
		// after a Gym: the whole team is healed (a Pokemon Center in the next town), and the next map begins
		for (const m of R.team) m.hp = m.maxHp;
		startAct(R, R.act + 1); questTick(R, 'act');
		return;
	}
	R.phase = 'map';
}

/** The next run after an action (R itself is not changed). Throws on an illegal action. */
export function actRun(R0, a) {
	const R = actRun0(R0, a);
	if (R.rev >= 13 && R.money > R0.money && fx(R, 'noMoney')) R.money = R0.money;   // (S6: a key item that lets no Poke Dollars in)
	if (R.rev >= 14) {
		// (a key item that lets no healing in: outside a fight too. A Pokemon whose max HP grew keeps what it gained.)
		if (fx(R, 'noHeal') && R.team.length === R0.team.length) R.team.forEach((m, i) => { const was = R0.team[i]; if (was.species === m.species && was.level === m.level && m.maxHp === was.maxHp && m.hp > was.hp && !R.combat) m.hp = was.hp; });
		const gh = R.money > R0.money ? fx(R, 'goldHeal') : 0; if (gh) for (const m of R.team) if (m.hp > 0) m.hp = Math.min(m.maxHp, m.hp + gh);
	}
	return R;
}
function actRun0(R0, a) {
	const R = structuredClone(R0);
	const P = R.pending;
	if (choosing(R)) { if (a.t !== 'pickCard') throw new Error('choose a card first'); pickCard(R, a.m, a.k); return R; }   // (rules 29)
	if (a.t === 'equip') {
		if (R.phase === 'combat' || R.phase === 'starter' || !R.bag[a.b] || !R.team[a.m]) throw new Error('can\'t equip now');
		const m = R.team[a.m], id = R.bag.splice(a.b, 1)[0];
		if (m.item) R.bag.push(m.item.id);
		m.item = itemOf(id);
		return R;
	}
	if (a.t === 'unequip') {
		if (R.phase === 'combat' || !R.team[a.m] || !R.team[a.m].item) throw new Error('nothing to take off');
		R.bag.push(R.team[a.m].item.id); R.team[a.m].item = null;
		return R;
	}
	switch (R.phase) {
		case 'starter': {
			const id = P.options[a.i];
			if (a.t !== 'pick' || !id) throw new Error('pick one of the 3');
			R.team.push(member(id, actsOf(R)[0].lv[0]));
			if (lv(R, 5)) addCurse(R, 0, pick(R, CURSES(R)));
			if (lv(R, 16)) R.money = Math.floor(R.money / 2);
			if (R.campaign) R.rivalStarter = CAMPAIGNS[R.campaign].starters[(a.i + 1) % 3];
			say(R, `You chose ${SPECIES[id].n}!`);
			startAct(R, 0);
			return R;
		}
		case 'map': {
			let n = a.t === 'go' && nextNodes(R).find((x) => x.c === a.c);
			if (!n && a.t === 'go') { n = flyNodes(R).find((x) => x.c === a.c); if (n) { R.wings--; say(R, 'You went off the path.'); } }
			if (!n) throw new Error('you can\'t go there');
			enter(R, n);
			return R;
		}
		case 'combat': {
			if (a.t !== 'fight') throw new Error('you are in a fight');
			R.combat = act(R.combat, a.a);
			if (R.combat.phase !== 'player') endCombat(R);
			return R;
		}
		case 'reward': {
			const rw = P.reward;
			if (a.t === 'hpForCard') { const hp = R.rev >= 11 && !rw.took && rw.cards.length ? fx(R, 'hpForCard') : 0; if (!hp) throw new Error('no cards to give up'); for (const m of R.team) { m.maxHp += hp; m.bonusHp = (m.bonusHp || 0) + hp; if (m.hp > 0) m.hp += hp; } rw.took = true; say(R, `The cards were given up: each Pokémon gained ${hp} max HP.`); return R; }
			if (a.t === 'take') { const c = !rw.took && rw.cards[a.i]; if (!c) throw new Error('no such card'); R.team[c.m].deck.push(learned(R, c.id)); if (R.rev >= 24 && fx(R, 'cardCopy')) R.team[c.m].deck.push(learned(R, c.id)); rw.took = true; if (R.rev >= 12 && rw.second) { rw.second = false; rw.cards = cardOffer(R, rw.cards.length, 0); rw.catch = []; rw.took = false; } if (R.rev >= 10) R.money += fx(R, 'cardGold') || 0; cardAdded(R); say(R, `${R.team[c.m].name} learned ${CARD.get(c.id).name}.`); return R; }
			if (a.t === 'catch') { const w = !rw.took && rw.catch[a.i]; if (!w) throw new Error('nothing to catch'); catchOne(R, w.species, w.level, a.release); rw.took = true; return R; }
			if (a.t === 'takeBoss') { const id = rw.boss && !rw.tookBoss && rw.boss[a.i]; if (!id) throw new Error('no such key item'); rw.tookBoss = true; gainKey(R, id); return R; }
			if (a.t === 'takeKey') { if (!rw.key || rw.tookKey) throw new Error('no key item'); gainKey(R, rw.key); rw.tookKey = true; return R; }
			if (a.t === 'takeItem') { if (!rw.item || rw.tookItem) throw new Error('no item'); R.bag.push(rw.item); rw.tookItem = true; return R; }
			if (a.t === 'learn') { const o = rw.levels && rw.levels[a.i], id = o && !o.took && o.cards[a.k]; if (!id) throw new Error('no such card to learn'); const m = R.team[o.m]; m.deck.push(learned(R, id)); cardAdded(R); o.took = true; say(R, `${m.name} learned ${CARD.get(id).name}.`); return R; }   // (rules 31)
			if (a.t === 'done') { if (R.rev >= 26 && rw.cards.length && !rw.took && fx(R, 'skipKey')) { R.skips = (R.skips || 0) + 1; if (R.skips % fx(R, 'skipKey') === 0) { const k = newKey(R); if (k) gainKey(R, k); } } toMap(R); return R; }   // (batch 10: a key item for card rewards left)
			throw new Error('unknown action ' + a.t);
		}
		case 'rest': {
			if (a.t === 'heal' && R.rev >= 13 && fx(R, 'noRest')) throw new Error('you can\'t rest');
			if (a.t === 'upgrade' && R.rev >= 13 && fx(R, 'noUpgrade')) throw new Error('you can\'t upgrade');
			if (a.t === 'heal' && R.rev >= 23) { const b = fx(R, 'restBerries') || 0; for (let i = 0; i < b; i++) R.bag.push(pick(R, ITEMS.filter((it) => it.berry)).id); if (b) say(R, `You found ${b} berries at the Pokémon Center.`); }   // (spire 2, batch 7)
			if (a.t === 'heal' && R.rev >= 26) {   // (spire 2, batch 10)
				const hp = fx(R, 'restMaxHp'); if (hp) for (const m of R.team) { m.maxHp += hp; m.bonusHp = (m.bonusHp || 0) + hp; if (m.hp > 0) m.hp += hp; }
				const cook = fx(R, 'restForget'); if (cook) { const can = R.team.flatMap((m, mi) => (m.deck.length > MIN_DECK ? m.deck.map((cid, k) => { const c = CARD.get(cid); return !stuck(R, cid) && (isBasicAttack(c) || isBasicBlock(c)) ? [mi, k] : null; }).filter(Boolean) : [])); if (can.length) { const [mi, k] = can[ri(R, can.length)], m = R.team[mi]; say(R, `${m.name} forgot ${CARD.get(m.deck[k]).name} and feels stronger.`); lostCard(R, m, m.deck[k]); m.deck.splice(k, 1); m.maxHp += cook; m.bonusHp = (m.bonusHp || 0) + cook; if (m.hp > 0) m.hp += cook; } }
			}
			if (a.t === 'heal' && R.rev >= 24) upgradeRandom(R, fx(R, 'restUpgrade') || 0);   // (spire 2, batch 8)
			if (a.t === 'heal' && R.rev >= 25) for (const r of R.relics) { const k = r.kind === 'key' && KEY.get(r.id); if (k && k.restTea) { R.teas = R.teas || {}; Object.assign(R.teas, k.restTea); } }   // (spire 2, batch 9: a rest lights it again)
			if (a.t === 'heal') questTick(R, 'rest');   // (spire 2, batch 6)
			if (a.t === 'heal') { const pct = levelRest(R, fx(R, 'restHeal') || (tuneOf(R) || { restHeal: REST_HEAL }).restHeal); for (const m of R.team) m.hp = Math.min(m.maxHp, m.hp + Math.round(m.maxHp * pct)); say(R, 'Your Pokémon rested at the Pokémon Center.');
				// (S6: with the key item for it, a rest also offers a card)
				if (R.rev >= 10 && fx(R, 'restCards')) { R.phase = 'reward'; R.pending = { reward: { money: 0, cards: cardOffer(R, 3, 0), item: null, key: null, catch: [], took: false, tookItem: false, tookKey: false } }; return R; }
				toMap(R); return R; }
			if (a.t === 'forget') { const m = R.team[a.m]; if (!m || m.deck.length <= MIN_DECK || !m.deck[a.k] || stuck(R, m.deck[a.k])) throw new Error('can\'t forget that'); say(R, `${m.name} forgot ${CARD.get(m.deck[a.k]).name}.`); lostCard(R, m, m.deck[a.k]); m.deck.splice(a.k, 1); if (R.rev >= 12 && fx(R, 'forgetFree') && !(P.rest && P.rest.forgot)) { R.pending = { rest: { forgot: true } }; return R; } toMap(R); return R; }
			if (a.t === 'train') { if (!(R.rev >= 12 && (R.trained || 0) < (fx(R, 'restTrain') || 0))) throw new Error('can\'t train'); R.trained = (R.trained || 0) + 1; say(R, 'Your Pokémon trained: 1 more Strength at the start of each combat.'); toMap(R); return R; }
			if (a.t === 'dig') { if (!(R.rev >= 12 && fx(R, 'restDig') && newKeyLeft(R))) throw new Error('nothing to find'); gainKey(R, newKey(R)); toMap(R); return R; }
			if (a.t === 'upgrade') { const m = R.team[a.m], id = m && m.deck[a.k]; if (R.rev < 4 || !id || !canUpgrade(id)) throw new Error('can\'t upgrade that'); m.deck[a.k] = upKey(id); R.stats.upgrades = (R.stats.upgrades || 0) + 1; say(R, `${m.name}'s ${CARD.get(id).name} became ${CARD.get(upKey(id)).name}.`); toMap(R); return R; }
			if (a.t === 'leave') { toMap(R); return R; }
			throw new Error('unknown action ' + a.t);
		}
		case 'shop': {
			const sh = P.shop;
			if (a.t === 'buy') {
				const x = sh.stock[a.i];
				if (!x || x.sold || R.money < x.price) throw new Error('can\'t buy that');
				R.money -= x.price; x.sold = true;
				if (R.rev >= 10) { R.bankSpent = true; if (x.kind === 'card') { R.money += fx(R, 'cardGold') || 0; cardAdded(R); } }
				if (x.kind === 'card') R.team[x.m].deck.push(learned(R, x.id)); else if (x.kind === 'key') gainKey(R, x.id); else R.bag.push(x.id);
				return R;
			}
			if (a.t === 'remove') {
				const m = R.team[a.m], price = sh.removePrice;
				if (sh.removeUsed || !m || m.deck.length <= MIN_DECK || !m.deck[a.k] || R.money < price || stuck(R, m.deck[a.k])) throw new Error('can\'t remove that');
				R.money -= price; sh.removeUsed = true; R.removals++; lostCard(R, m, m.deck[a.k]); m.deck.splice(a.k, 1);
				return R;
			}
			if (a.t === 'leave') { toMap(R); return R; }
			throw new Error('unknown action ' + a.t);
		}
		case 'event': {
			const o = a.t === 'choose' && P.options[a.i];
			if (!o) throw new Error('choose an option');
			const lead = standingTeam(R)[0];
			if (o.do === 'learn') R.team[o.m].deck.push(o.card);
			else if (o.do === 'levels') for (let k = 0; k < o.n; k++) { const m = R.team[o.m]; const L = m.level; levelUp(R, m, 3); if (m.level === L) break; }
			else if (o.do === 'items') { R.bag.push(...o.items); if (o.hurt && lead) lead.hp = Math.max(1, lead.hp - o.hurt); }
			else if (o.do === 'heal') { for (const m of R.team) if (m.hp > 0) m.hp = Math.min(m.maxHp, m.hp + Math.round(m.maxHp * o.pct)); }
			// BUG FIXED (2026-12-15, from rules 14): the three choices below never did anything. The line above had no braces,
			// so these `else`s belonged to its inner `if (m.hp > 0)` and were only ever looked at for a choice that heals.
			// "Give it back: they pay you $40" paid nothing, "Sneak past" cost no HP and "Look" started no fight. A run of
			// older rules keeps that, so that its record still plays to the same end.
			else if (R.rev < 14) { /* (nothing, as it was) */ }
			else if (o.do === 'hurt') { if (lead) lead.hp = Math.max(1, lead.hp - o.n); }
			else if (o.do === 'money') R.money += o.n;
			else if (o.do === 'key') gainKey(R, o.key);
			else if (o.do === 'fight') { R.node = { type: 'ambush' }; startCombat(R, 'ambush', levelAt(R.act, R.floor, R)); return R; }
			toMap(R);
			return R;
		}
		case 'grass': {
			if (a.t === 'catch') { const w = P.grass[a.i]; if (!w) throw new Error('nothing there'); catchOne(R, w.species, w.level, a.release); toMap(R); return R; }
			if (a.t === 'leave') { toMap(R); return R; }
			throw new Error('unknown action ' + a.t);
		}
	}
	throw new Error('the run is over');
}
// ---------------------------------------------------------------- what a page shows
/** A real place, for a page: its name, its land, and (with a level) who lives there as you would meet them, the commonest first. */
const seen = (p, R = null, level = 0) => (p ? { name: p.name, land: p.land, ...(R ? { wild: [...new Set(p.wild.slice().sort((a, b) => b[1] - a[1]).map(([id]) => grown(id, level, WILD_GROWS, R.campaign)))] } : {}) } : null);
export function viewRun(R) {
	return {
		phase: R.phase, act: R.act, region: { name: R.region.name, towns: R.region.towns, gyms: R.region.gyms, e4: R.region.e4, champion: R.region.champion },
		level: R.level || 0, wings: R.wings || 0, counts: { wings: R.wings || 0, weakFoes: R.weakFoes || 0, doubleChests: R.doubleChests || 0, curseWards: R.curseWards || 0 }, badges: R.badges, relics: relicCards(R).map((r) => ({ id: r.id, name: r.name, kind: r.kind, text: r.text })), money: R.money, bag: R.bag.slice(), floor: R.floor, pos: R.pos,
		map: R.map && R.map.rows.map((row) => row.map((n) => ({ r: n.r, c: n.c, type: n.type, next: n.next }))),
		next: R.phase === 'map' ? nextNodes(R).map((n) => n.c) : [],
		team: R.team.map((m) => ({ species: m.species, name: m.name, types: m.types, level: m.level, hp: m.hp, maxHp: m.maxHp, deck: m.deck.slice(), ability: m.ability, item: m.item && m.item.id, ...(R.rev >= 31 ? { xp: m.xp || 0, xpNeed: xpNeed(m.level) } : {}) })),
		pending: R.pending, fight: R.phase === 'combat' ? R.fight : null, combat: R.combat ? view(R.combat) : null, log: R.log.slice(-8),
		starters: R.phase === 'starter' ? R.pending.options.map((id) => ({ species: id, name: SPECIES[id].n, types: SPECIES[id].t, deck: starterDeck(id, actsOf(R)[0].lv[0]) })) : null,
		campaign: R.campaign || null, acts: actsOf(R).length,
		// (rules 32: the real place you are in, and the one each floor of this map is in; null where a map has no real places)
		...(realRoads(R) ? { place: seen(placeOf(R)), places: R.map ? R.map.rows.map((_, r) => seen(placeOf(R, R.act, r), R, levelAt(R.act, r, R))) : null } : {}),
		// (rules 29: what a key item is asking: which kind of choice, how many more, and by whom)
		choice: choosing(R) ? { kind: R.choices[0].kind, title: CHOICE_TITLE[R.choices[0].kind] + (R.choices[0].kind === 'become' ? ' ' + CARD.get(R.choices[0].id).name : ''), left: R.choices[0].n, by: R.choices[0].by || null, more: R.choices.length - 1 } : null,
	};
}

// ---------------------------------------------------------------- for the tests (overworld/tests/pokespire_relics_test.mjs)
// The run's own steps, made reachable so that a test can stand a run in a place without playing its way there. They
// change the run they are given, exactly as the run would; the page never calls them.
export const arriveForTest = (R, n) => { enter(R, n); return R; };
// (rules 29: what the key item asks is answered here by the run's own dice, so that a test of what it GIVES need not play the chooser)
export const gainKeyForTest = (R, id) => { gainKey(R, id); while (choosing(R)) { const L = choiceCards(R, R.choices[0]), [m, k] = L[ri(R, L.length)]; pickCard(R, m, k); } return R; };
export const levelUpForTest = (R, mi) => { levelUp(R, R.team[mi], 99); return R; };
export const hpForTest = (level) => hpFor(level, 'you');
export const eventIdForTest = (R) => makeEvent(R).event;
export const newKeyForTest = (R) => newKey(R);   // (rules 31: what a treasure would hold next)
export const eventForTest = (R, id) => { R.phase = 'event'; R.pending = makeEvent(R, id); return R; };   // (polish 2, stage 6: a run put at a named event)
