// lib.mjs — the facts gen_wilds.mjs places by, and overworld/tests/wild_lists_test.mjs counts by:
// who may be wild, from which level, and which rows a map's ordinary tables really deal.
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const J = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const imp = f => import(pathToFileURL(path.join(ROOT, f)).href);

export const bat = J('overworld/data/species_battle.json');
export const enc = J('overworld/data/encounters.json');
const ext = J('overworld/data/species_extra.json'), ab = J('overworld/data/species_abilities.json');
const { FAKEMON_EVOS } = await imp('overworld/fakemon_evos.js');
const { DAYNIGHT } = await imp('overworld/encounters_daynight.js');
const { FREM_NIGHT } = await imp('overworld/encounters_frem_night.js');
const { POSTGAME } = await imp('overworld/encounters_postgame.js');
export const { SINNOH_POSTGAME } = await imp('overworld/encounters_sinnoh_postgame.js');
const { HEADBUTT_MAPS, HEADBUTT_SETS } = await imp('overworld/headbutt_data.js');
const { CRYSTAL_RATE_MAPS } = await imp('overworld/encounter_games.js');
const { MYTHICAL, LEGENDARY, ULTRA_BEAST_OR_PARADOX } = await imp('site/values.js');

// ---------- species ----------
const SPECIAL = new Set([...MYTHICAL, ...LEGENDARY, ...ULTRA_BEAST_OR_PARADOX]);
export const ids = Object.keys(bat).filter(id => !id.startsWith('_'));
export const isFake = id => !!bat[id] && !(bat[id].num > 0);
export const bst = id => Object.values(bat[id].baseStats || {}).reduce((a, b) => a + b, 0);
/** The canon species that must be wild somewhere: one plain id for each dex number, less the legendaries, the
 *  mythicals, the Ultra Beasts and the Paradox species (they have ways of their own into the game). */
export const CANON = ids.filter(id => bat[id].num > 0 && !id.includes('_') && !SPECIAL.has(bat[id].num)).sort((a, b) => bat[a].num - bat[b].num);
/** Out of the wild lists altogether. */
export const isSpecial = id => bat[id].num > 0 && SPECIAL.has(bat[id].num);

export const parent = {}, children = {};
for (const id of ids) for (const e of [...(ext[id]?.evos || []), ...(FAKEMON_EVOS[id] || [])]) {
	if (!bat[e.target] || e.target === id) continue;
	(children[id] ||= []).push(e.target);
	// a form's own line (sandshrew_alola) must not become a plain species' parent
	if (!parent[e.target] || (parent[e.target].from.includes('_') && !id.includes('_'))) parent[e.target] = { from: id, type: e.type, param: e.param };
}
// the babies came later than what they grow into: that one is wild at any level, as it always was
const BABIES = new Set([172, 173, 174, 236, 238, 239, 240, 298, 360, 406, 433, 438, 439, 440, 446, 458]);
/** The level a species starts at: what it evolves at, 30 for a stone, a trade or friendship, 1 for a line's first. */
export function startLevel(id, guard = 0) {
	const p = parent[id];
	if (!p || guard > 5 || BABIES.has(bat[p.from].num)) return 1;
	return Math.max(p.type === 'level' ? p.param : 30, startLevel(p.from, guard + 1));
}
/** A fakemon that is plainly its games' legendary: it stands alone and its base stats are 570 or more. */
export const legendaryGrade = id => isFake(id) && !parent[id] && !children[id] && bst(id) >= 570;
export const hasPicture = id => !!bat[id]?.sprite && fs.existsSync(path.join(ROOT, 'overworld/data/pokemon', bat[id].sprite));
// the "clean" fakemon of gen_frem_night.mjs: a learnset of its own and an ability that fits its type
const sig = id => (bat[id].learnset || []).map(m => m[1]).join(',');
const sigs = {}; for (const id of ids) sigs[sig(id)] = (sigs[sig(id)] || 0) + 1;
const STARTER_ABILITY = { torrent: 'Water', blaze: 'Fire', overgrow: 'Grass' };
export const clean = id => sigs[sig(id)] === 1 && !(ab[id] || []).some(a => { const t = STARTER_ABILITY[a.toLowerCase()]; return t && !bat[id].types.includes(t); });

// ---------- the ordinary tables ----------
export const PHASES = ['morning', 'day', 'night'];
export const ROD_SLOTS = { 1: [0, 1], 2: [2, 4], 3: [5, 9] };
/** Every row a map's ordinary tables can deal, as Encounters.pick() and fish() choose between them:
 *  { kind, phase (null: any), rod (fishing), id, min, max, w }. `champion`: SINNOH after its Champion. */
export function ordinaryRows(map, champion = false) {
	const out = [];
	const add = (kind, phase, slots) => { for (const s of slots) out.push({ kind, phase, id: s.id, min: s.min, max: s.max, w: s.w }); };
	for (const kind of ['land', 'water', 'rock_smash']) {
		const sn = SINNOH_POSTGAME[map]?.[kind], base = enc[map]?.[kind]?.slots, pg = POSTGAME[map]?.[kind];
		if (champion && sn?.length) { add(kind, null, sn); continue; }
		for (const phase of kind === 'land' ? PHASES : [null]) {
			const night = phase === 'night' ? FREM_NIGHT[map]?.land?.night : null;
			const own = [kind === 'land' ? pg?.[phase] : pg, DAYNIGHT[map]?.[kind]?.[phase], night, base].find(t => t?.length);
			if (own) add(kind, phase, own);
		}
	}
	const pf = POSTGAME[map]?.fishing, fish = pf?.length ? pf : enc[map]?.fishing?.slots;
	if (fish?.length) for (const [rod, [lo, hi]] of Object.entries(ROD_SLOTS))
		for (const s of fish.slice(lo, hi + 1)) out.push({ kind: 'fishing', phase: null, rod: +rod, id: s.id, min: s.min, max: s.max, w: s.w });
	return out;
}

/** How often a step here (a cast, a smashed rock) brings a wild POKéMON at all: encounterChance() of encounters.js. */
export function rollChance(map, kind) {
	if (kind === 'fishing') return 0.6;
	const g = enc[map]?.[kind];
	return !g ? 0.25 : Math.min(1, CRYSTAL_RATE_MAPS.has(map) || g.raw ? g.rate / 100 : g.rate / 180);
}

// ---------- every place there is ----------
/** The region of each map (the map editor's table, which has the copies and the regions still being built too). */
export const WILD_REGIONS = Object.fromEntries(Object.entries(J('overworld/map_regions.json')).flatMap(([r, l]) => l.map(m => [m.id, r])));
const LOOSE = { MAP_MOUNT_MOON: 'JOHKANTO', MAP_VERMILION_PORT: 'JOHKANTO', MAP_DIGLETTS_CAVE: 'JOHKANTO' };   // CRYSTAL's KANTO, not in the editor's table or under another name
/** The regions past Sinnoh (overworld/regions_extra.json) whose wild lists are written: tools/wilds/<REGION>.json. */
const TABLE = J('overworld/regions_extra.json').map(r => r.region);
export const EXTRA_REGIONS = TABLE.filter(r => fs.existsSync(path.join(ROOT, `tools/wilds/${r}.json`)));
const PREFIX = new RegExp(`^MAP_(${['JOHKANTO', 'SINNOH', 'HOENN2', ...TABLE].join('|')})_`);
export const wildRegion = map => LOOSE[map] || WILD_REGIONS[map] || PREFIX.exec(map)?.[1] || 'OTHER';
/** Every map with a wild table of any kind, but for HOENN2: that copy of HOENN is kept for its own builder. */
export const WILD_MAPS = [...new Set([...Object.keys(enc), ...Object.keys(POSTGAME)])].filter(map => !map.startsWith('MAP_HOENN2_')).sort();
/** The trees that answer a HEADBUTT, by map id: { common, rare } rows of [weight, species, level] (ow_fieldmoves.js). */
export const TREE_DROPS = Object.fromEntries(Object.entries(J('overworld/data/map_index.json')).filter(([, name]) => HEADBUTT_SETS[HEADBUTT_MAPS[name]]).map(([id, name]) => [id, HEADBUTT_SETS[HEADBUTT_MAPS[name]]]));
/** The Bug-Catching Contest has a table of its own (ow_venues.js BUG_TABLE): bugs of these levels. */
export const BUG_CONTEST = { map: 'MAP_NATIONAL_PARK', lo: 7, hi: 18 };

// ---------- the regions ----------
/** tools/wilds/<REGION>.json: { maps: { id: { tags, limited?, closed?: { kind: why } } }, natives: [{ id, places, src }] }.
 *  A place: { map, kind, min, max, rod?, time?, w? } — w only where the usual weight (gen_wilds.mjs) does not suit. */
export const region = r => J(`tools/wilds/${r}.json`);
/** Does a row of this kind on this map count as a place a species LIVES? Not on a map a player can miss for good
 *  (limited), nor where that kind hardly ever comes up (closed). */
export const counts = (maps, map, kind) => !!maps[map] && !maps[map].limited && !maps[map].closed?.[kind];
