// encounters.js — wild encounter rolls. Trigger chain mirrors the Lua game:
// finish a step on MB_TALL_GRASS -> rate roll (encounterChance: gen 3 rate/180,
// Crystal rate/100) -> weighted slot ->
// level in [min,max]. The battle scene takes it from there.
//
// DAY/NIGHT: the wild data (data/encounters.json) is served read-only from owdata, so
// it has a single flat table per habitat with no time-of-day split. Time-of-day variation
// therefore lives HERE in code: the slot weights are scaled per Clock phase by a
// nocturnal/diurnal classification, and after dark a fraction of LAND rolls are swapped for
// a night-dweller from NIGHT_POOL so even all-diurnal routes feel different at night.
import { getJSON } from './engine.js';
import * as Clock from './clock.js';
import { DAYNIGHT } from './encounters_daynight.js';
import { FREM_NIGHT } from './encounters_frem_night.js';
import { POSTGAME } from './encounters_postgame.js';
import { SINNOH_POSTGAME } from './encounters_sinnoh_postgame.js';
import { MORE } from './encounters_more.js';
import { isChampion } from './badges.js';
import { outbreakPick } from './sinnoh_outbreak.js';
import { CRYSTAL_RATE_MAPS } from './encounter_games.js';
import { slotsFor } from './species_swaps.js';   // the owner's species swaps, laid over each table

// The chance a step (or a smashed rock) starts an encounter, from a map's stored
// rate. The two source games use different scales:
//   gen 3 (Emerald / FRLG): Random() % 2880 < rate * 16  ->  rate / 180
//   Crystal:                Random() < rate (N percent)   ->  rate / 100
// Everything used to roll rate/100, so Hoenn and Kanto ran at 1.8x vanilla
// (Route 111: 10% a step, not 5.6%). Rates the port authors itself (the JohKanto
// postgame tables) are plain percents.
export function encounterChance(mapId, rate, authored = false) {
	if (!(rate > 0)) return 0;
	const crystalScale = authored || CRYSTAL_RATE_MAPS.has(mapId);
	return Math.min(1, crystalScale ? rate / 100 : rate * 16 / 2880);
}

// JohKanto is the postgame region, and its roster is where every species the
// rest of the game leaves uncatchable lives (tools/gen_postgame_encounters.mjs).
// It wins over DAYNIGHT and the base table: all 23 JohKanto maps with a land
// table are in DAYNIGHT, which would otherwise swallow these whole.
// A few of its maps had no table at all before, so they have no `rate` in the
// base data either — 25% is the gen-2 grass default.
const POSTGAME_RATE = 25;

// species that skew NOCTURNAL (more common at night) — mostly cave/grass night dwellers
const NOCTURNAL = new Set([
	'rattata', 'raticate', 'zubat', 'golbat', 'oddish', 'gloom', 'gastly', 'haunter',
	'hoothoot', 'noctowl', 'murkrow', 'venonat', 'venomoth', 'spinarak', 'ariados',
	'ekans', 'meowth', 'clefairy', 'jigglypuff', 'drowzee', 'koffing', 'grimer',
	'houndour', 'sneasel', 'poochyena', 'mightyena', 'nincada', 'shuppet', 'duskull',
	'sableye', 'kirlia',
]);
// species that skew DIURNAL (more common by day/morning)
const DIURNAL = new Set([
	'pidgey', 'pidgeotto', 'pidgeot', 'spearow', 'fearow', 'doduo', 'ponyta', 'growlithe',
	'sentret', 'furret', 'hoppip', 'sunkern', 'wingull', 'taillow', 'zigzagoon',
	'sandshrew', 'mankey', 'bellsprout', 'starly', 'pikachu',
]);
// injected on LAND after dark (level taken from the base roll) so night walks differ even
// where the base table is all-diurnal — night creatures that suit grass/woods anywhere
const NIGHT_POOL = ['hoothoot', 'zubat', 'oddish', 'venonat', 'murkrow', 'spinarak', 'poochyena', 'gastly'];
const NIGHT_OVERLAY_CHANCE = 0.28;

// THE RARER ONES (encounters_more.js, tools/gen_wilds.mjs): each place's newcomers, beside whatever ordinary table answers.
// A row's w is the percent of the place's rolls it asks for: 5 for most, 3 or 2 for the strong, 2 or 1 for a starter. All
// the rows that fit the hour and the rod get together what they ask for, and never more than MORE_MAX of the rolls, so the
// usual species of a place stay its usual ones and one newcomer alone is met about once in twenty.
export const MORE_MAX = 0.33;
/** the rarer rows of a place that can come now: [] when it has none. tier: the rod, for fishing. */
export function moreRows(mapId, kind, phase, tier = 0) {
	const rows = MORE[mapId]?.[kind];
	if (!rows?.length) return [];
	return slotsFor('more', mapId, kind, null, rows).filter(s => (!s.time || (s.time === 'night') === (phase === 'night')) && (kind !== 'fishing' || s.rod === tier));
}
/** the share of a place's rolls those rows get (0 to MORE_MAX) */
export const moreShare = rows => Math.min(MORE_MAX, rows.reduce((n, s) => n + s.w, 0) / 100);

// weight multiplier for a species at the given Clock phase ('day' | 'night' | 'morning')
function phaseFactor(id, phase) {
	if (phase === 'night') return NOCTURNAL.has(id) ? 3 : DIURNAL.has(id) ? 0.25 : 1;
	if (phase === 'morning') return DIURNAL.has(id) ? 1.6 : NOCTURNAL.has(id) ? 0.5 : 1;
	return DIURNAL.has(id) ? 1.5 : NOCTURNAL.has(id) ? 0.3 : 1; // day
}

export class Encounters {
	constructor() {
		this.data = null;
		this.species = null;
	}

	async init() {
		[this.data, this.species] = await Promise.all([
			getJSON('data/encounters.json'),
			getJSON('data/species_index.json'),
		]);
	}

	// roll for an encounter; returns { id, level } or null
	// repelLevel: while a REPEL is burning, anything weaker than your lead keeps
	// away (the gen-3 rule). 0 disables the check.
	roll(mapId, world, tx, ty, surfing, repelLevel = 0) {
		// Land encounters used to require MB_TALL_GRASS, which no cave tile has —
		// so 222 maps carried a land table that could never fire (Mt. Moon, Rock
		// Tunnel, Victory Road, Cerulean Cave...) and 25 species were uncatchable.
		// On a map with NO grass at all, the floor is the encounter tile, which is
		// what gen 3 does. Routes keep the grass-only rule, because they have grass.
		// FRLG maps say per tile (the metatile's encounter type), so they follow the
		// decomp exactly: Route 17's road (no grass behavior anywhere on the map)
		// used to fall through to the no-grass rule and roll on every tile. Hoenn's and
		// Sinnoh's go by the behavior's encounter flag, and a diver meets the WATER table
		// in the seaweed.
		const enc = world.encounterTypeAt ? world.encounterTypeAt(tx, ty) : null;
		const kind = enc === 'underwater' || (surfing && enc !== 'calm' && world.isSurfable(tx, ty)) ? 'water'
			: enc != null ? (!surfing && enc === 'land' ? 'land' : null)
			: world.isTallGrass(tx, ty) ? 'land'
			: (!surfing && !world.hasTallGrass()) ? 'land'
			: null;
		if (!kind) return null;
		const grp = this.data[mapId]?.[kind];
		const pg = POSTGAME[mapId]?.[kind];
		if (!grp && !pg) return null;
		if (grp?.raw && world.behaviorAt?.(tx, ty) === 0x23) return null;   // (UNOVA: nothing is met on ice)
		if (Math.random() >= encounterChance(mapId, grp?.rate ?? POSTGAME_RATE, !grp || !!grp.raw)) return null;
		const pick = outbreakPick(mapId, kind) || this.pick(mapId, kind);
		// REPEL turns away anything weaker than your lead. Rolling first and then
		// discarding is deliberate: it keeps the encounter RATE honest, so a repel
		// thins out the low-level noise rather than making a route feel empty.
		if (pick && repelLevel > 0 && pick.level < repelLevel) return null;
		return pick;
	}

	// a table pick, time-of-day aware. `phase` defaults to the live Clock phase; pass it
	// explicitly (e.g. for tests) to force a time of day. Used for wild rolls AND the
	// double-battle partner pick. A share of the picks comes from the place's rarer rows; the rest is its ordinary table.
	pick(mapId, kind = 'land', phase = Clock.phase()) {
		return this.rarer(mapId, kind, phase) || this.usual(mapId, kind, phase);
	}

	// one of the place's rarer POKéMON, or null when this roll is an ordinary one
	rarer(mapId, kind, phase, tier = 0) {
		const rows = moreRows(mapId, kind, phase, tier);
		return rows.length && Math.random() < moreShare(rows) ? this.weightedPick(rows, phase, true) : null;
	}

	// a pick from the ordinary table of this place and hour
	usual(mapId, kind, phase) {
		// SINNOH after its Champion: the source's own post-game table with the fakemon that live on this map
		// (tools/gen_sinnoh_postgame.mjs). Before the crown the map's ordinary table stands, below.
		const sn = SINNOH_POSTGAME[mapId]?.[kind];
		if (sn?.length && isChampion('SINNOH')) return this.weightedPick(slotsFor('snpg', mapId, kind, null, sn), phase, true);
		// JohKanto's postgame roster first — it is authored per phase, so raw weights.
		const pg = POSTGAME[mapId]?.[kind];
		const pgSlots = kind === 'land' ? pg?.[phase] : pg;
		if (pgSlots?.length) return this.weightedPick(slotsFor('pg', mapId, kind, kind === 'land' ? phase : null, pgSlots), phase, true);
		// AUTHENTIC per-map day/night table (Johto grass, from pokecrystal) takes precedence —
		// it's already time-specific, so pick from it raw (no reweighting, no overlay).
		const dn = DAYNIGHT[mapId]?.[kind]?.[phase];
		if (dn && dn.length) return this.weightedPick(slotsFor('dn', mapId, kind, phase, dn), phase, true);
		// FireRed Kanto / Emerald Hoenn NIGHT list: a biome-matched fakemon table (Gen-3 has
		// no vanilla day/night). Night + land only — day/morning fall through to the base table.
		if (phase === 'night' && kind === 'land') {
			const fn = FREM_NIGHT[mapId]?.land?.night;
			if (fn && fn.length) return this.weightedPick(slotsFor('night', mapId, 'land', 'night', fn), phase, true);
		}
		// else the base owdata table + the code reweighting/overlay (day/morning on Gen-3, and
		// any map without a code night table — time-of-day is synthesized here)
		const grp = this.data[mapId]?.[kind];
		if (!grp || !grp.slots?.length) return null;
		if (grp.raw) return this.weightedPick(slotsFor('base', mapId, kind, null, grp.slots), phase, true);   // (UNOVA's: the source has one list for every hour)
		const base = this.weightedPick(slotsFor('base', mapId, kind, null, grp.slots), phase);
		if (!base) return null;
		// NIGHT overlay: after dark, some LAND encounters are night dwellers not on the base
		// table — keep the level from the base roll, swap the species.
		if (kind === 'land' && phase === 'night' && Math.random() < NIGHT_OVERLAY_CHANCE) {
			return { id: NIGHT_POOL[Math.floor(Math.random() * NIGHT_POOL.length)], level: base.level };
		}
		return base;
	}

	// FISHING: pick from the rod tier's band of the 10-slot fishing table (FRLG layout —
	// Old rod slots [0,1], Good [2,4], Super [5,9]). Returns { id, level } or null when the
	// map has no fishing table. The bite chance itself is handled by the caller (castRod).
	fish(mapId, tier) {
		// the postgame roster keeps each fishing table a full 10 slots precisely so
		// these rod bands still mean what they say
		const pg = POSTGAME[mapId]?.fishing;
		const grp = this.data[mapId]?.fishing;
		const own = pg?.length ? pg : grp?.slots;
		if (!own?.length) return null;
		const all = slotsFor(pg?.length ? 'pg' : 'base', mapId, 'fishing', null, own);
		const [lo, hi] = ({ 1: [0, 1], 2: [2, 4], 3: [5, 9] })[tier] || [0, 1];
		const slots = all.slice(lo, hi + 1);
		if (!slots.length) return null;
		const more = this.rarer(mapId, 'fishing', Clock.phase(), tier);
		if (more) return more;
		const total = slots.reduce((s, x) => s + x.w, 0);
		let r = Math.random() * total, slot = slots[0];
		for (const s of slots) { r -= s.w; if (r <= 0) { slot = s; break; } }
		return { id: slot.id, level: slot.min + Math.floor(Math.random() * (slot.max - slot.min + 1)) };
	}

	// HEADBUTT: what a slammed tree of this map drops. table: rows of [weight, species, level] (headbutt_data.js), with the
	// map's rarer ones beside them like everywhere else.
	headbutt(mapId, table) {
		return this.rarer(mapId, 'headbutt', Clock.phase()) || this.weightedPick(table.map(([w, id, level]) => ({ id, min: level, max: level, w })), null, true);
	}

	// weighted slot pick. `raw` uses the slots' own weights (an authentic time-specific
	// table); otherwise the per-phase nocturnal/diurnal multipliers are applied.
	weightedPick(slots, phase, raw = false) {
		let total = 0;
		const weighted = slots.map(s => { const w = raw ? s.w : s.w * phaseFactor(s.id, phase); total += w; return { s, w }; });
		let chosen;
		if (total <= 0) { chosen = slots[Math.floor(Math.random() * slots.length)]; } // safety: flat pick
		else {
			let r = Math.random() * total; chosen = weighted[0].s;
			for (const x of weighted) { r -= x.w; if (r <= 0) { chosen = x.s; break; } }
		}
		return { id: chosen.id, level: chosen.min + Math.floor(Math.random() * (chosen.max - chosen.min + 1)) };
	}
}
