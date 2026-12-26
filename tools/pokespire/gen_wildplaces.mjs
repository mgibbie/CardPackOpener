// tools/pokespire/gen_wildplaces.mjs — writes pokespire/js/wildplaces.js: WHERE EACH CAMPAIGN'S ROAD GOES, AND WHAT LIVES THERE
// (Plans/POKESPIRE_REAL_REGIONS.md; owner, 2026-12-26: "Look at what pokemon are actually attainable before vs after the
// gyms of the regions. We want to make it realistic").
//
//   node tools/pokespire/gen_wildplaces.mjs <folder with the source tables> [--show]
//
// The sources (facts only: which species, where, how often) are not in the repo:
//   - PokeAPI's CSV tables (data/v2/csv): encounters, encounter_slots, encounter_methods, location_areas, locations,
//     versions, pokemon, encounter_condition_value_map, encounter_condition_values; every region but Paldea.
//   - Paldea: PKHeX's encounter_wild_paldea.pkl, saved as pk9.pkl (which species each area holds), and the game's own spawn
//     table, pokedata_array.json with pokemon_list.json for its names (each species' share of the lots by area and by
//     ground: grass, forest, river...).
//
// ROADS is the hand-made part: each region's real places in the order its games lead you through them, one list per Gym
// (what you can reach BEFORE that Gym, and not before the one ahead of it), then the way to the League. OPENS says on
// which map each water or tool encounter begins (Surf after its badge, a rod where it is given).
import fs from 'node:fs';
import path from 'node:path';
import { SPECIES } from '../../pokespire/js/species.js';
import { stageOf, isLegendary } from '../../pokespire/js/run.js';

/** A place: its name, the land its picture shows, and the source's areas ('location', or 'location/start of an area', or 'location/' for the location itself only). */
const p = (name, land, where) => ({ name, land, where: where.split(' ') });
const NEVER = 99;

/** The games a region's tables come from. */
const GAMES = { kanto: 'firered leafgreen', johto: 'heartgold soulsilver', hoenn: 'ruby sapphire emerald', sinnoh: 'diamond pearl platinum', unova: 'black white', kalos: 'x y', alola: 'sun moon', galar: 'sword shield' };
/** The map (1 to 9) from which each of these can be used. */
const OPENS = {
	kanto: { 'old-rod': 3, 'good-rod': 5, 'super-rod': 5, surf: 6, 'rock-smash': 8 },
	johto: { 'old-rod': 2, 'good-rod': 5, 'super-rod': NEVER, surf: 5, 'rock-smash': 4, 'headbutt-low': 3, 'headbutt-normal': 3, 'headbutt-high': 3 },
	hoenn: { 'old-rod': 2, 'good-rod': 6, 'super-rod': 7, surf: 6, 'rock-smash': 4, seaweed: 8 },
	sinnoh: { 'old-rod': 2, 'good-rod': 3, 'super-rod': NEVER, surf: 6 },
	unova: { surf: 5, 'surf-spots': 5, 'super-rod': NEVER, 'super-rod-spots': NEVER },
	kalos: { 'old-rod': 2, 'good-rod': 5, 'super-rod': 8, surf: 4, 'rock-smash': 2 },
	alola: { 'super-rod': 3, 'bubbling-spots': 3, 'sos-from-bubbling-spot': 3, surf: 3 },
	galar: { 'overworld-water': 6 },
};
/** The highest level met on each map (Galar and Paldea: their open country also holds far stronger ones). */
const CAPS = { galar: [20, 24, 28, 38, 40, 44, 48, 52, 60], paldea: [15, 20, 26, 32, 37, 43, 46, 50, 58] };

const ROADS = {
	kanto: [
		[p('Route 1', 'meadow', 'kanto-route-1'), p('Route 22', 'meadow', 'kanto-route-22'), p('Route 2', 'meadow', 'kanto-route-2'), p('Viridian Forest', 'forest', 'viridian-forest')],
		[p('Route 3', 'mountain', 'kanto-route-3'), p('Mt. Moon', 'cave', 'mt-moon'), p('Route 4', 'mountain', 'kanto-route-4'), p('Route 24', 'coast', 'kanto-route-24'), p('Route 25', 'coast', 'kanto-route-25')],
		[p('Route 5', 'meadow', 'kanto-route-5'), p('Route 6', 'meadow', 'kanto-route-6'), p('Route 11', 'coast', 'kanto-route-11'), p('Diglett’s Cave', 'cave', 'digletts-cave')],
		[p('Route 9', 'mountain', 'kanto-route-9'), p('Rock Tunnel', 'cave', 'rock-tunnel'), p('Route 10', 'mountain', 'kanto-route-10'), p('Pokémon Tower', 'graveyard', 'pokemon-tower'), p('Route 8', 'meadow', 'kanto-route-8'), p('Route 7', 'meadow', 'kanto-route-7')],
		[p('Route 12', 'coast', 'kanto-route-12'), p('Route 13', 'coast', 'kanto-route-13'), p('Route 15', 'meadow', 'kanto-route-15'), p('Cycling Road', 'coast', 'kanto-route-17 kanto-route-18'), p('The Safari Zone', 'meadow', 'kanto-safari-zone')],
		[p('Route 14', 'meadow', 'kanto-route-14'), p('Route 19', 'sea', 'kanto-sea-route-19'), p('Route 10', 'coast', 'kanto-route-10'), p('The Power Plant', 'city', 'kanto-power-plant')],
		[p('Route 20', 'sea', 'kanto-sea-route-20'), p('The Seafoam Islands', 'cave', 'seafoam-islands'), p('Cinnabar Island', 'coast', 'cinnabar-island'), p('The Pokémon Mansion', 'castle', 'pokemon-mansion')],
		[p('Route 21', 'sea', 'kanto-sea-route-21'), p('Kindle Road', 'coast', 'kindle-road'), p('Mt. Ember', 'volcano', 'mt-ember'), p('Bond Bridge', 'coast', 'bond-bridge'), p('Berry Forest', 'forest', 'berry-forest')],
		[p('Route 23', 'mountain', 'kanto-route-23'), p('Victory Road', 'cave', 'kanto-victory-road-2')],
	],
	johto: [
		[p('Route 29', 'meadow', 'johto-route-29'), p('Route 30', 'meadow', 'johto-route-30'), p('Route 31', 'meadow', 'johto-route-31'), p('Dark Cave', 'cave', 'dark-cave/violet'), p('Sprout Tower', 'castle', 'sprout-tower')],
		[p('Route 32', 'coast', 'johto-route-32'), p('The Ruins of Alph', 'desert', 'ruins-of-alph'), p('Union Cave', 'cave', 'union-cave/1f union-cave/b1f'), p('Route 33', 'meadow', 'johto-route-33'), p('Slowpoke Well', 'cave', 'slowpoke-well/1f')],
		[p('Ilex Forest', 'forest', 'ilex-forest'), p('Route 34', 'coast', 'johto-route-34'), p('Route 35', 'meadow', 'johto-route-35'), p('The National Park', 'meadow', 'national-park')],
		[p('Route 36', 'meadow', 'johto-route-36'), p('Route 37', 'autumn', 'johto-route-37'), p('The Burned Tower', 'graveyard', 'burned-tower')],
		[p('Route 38', 'meadow', 'johto-route-38'), p('Route 39', 'meadow', 'johto-route-39'), p('Route 40', 'sea', 'johto-sea-route-40'), p('Route 41', 'sea', 'johto-sea-route-41')],
		[p('Route 47', 'coast', 'johto-route-47/'), p('Cliff Cave', 'cave', 'johto-route-47/inside-cave'), p('Route 48', 'meadow', 'johto-route-48'), p('The Safari Zone', 'meadow', 'johto-safari-zone')],
		[p('Route 42', 'autumn', 'johto-route-42'), p('Mt. Mortar', 'cave', 'mt-mortar/1f mt-mortar/lower-cave'), p('Route 43', 'autumn', 'johto-route-43'), p('The Lake of Rage', 'coast', 'lake-of-rage')],
		[p('Route 44', 'meadow', 'johto-route-44'), p('The Ice Path', 'snow', 'ice-path'), p('Route 45', 'mountain', 'johto-route-45'), p('The far side of Dark Cave', 'cave', 'dark-cave/blackthorn')],
		[p('Route 27', 'coast', 'kanto-route-27'), p('Tohjo Falls', 'cave', 'tohjo-falls'), p('Route 26', 'mountain', 'kanto-route-26'), p('Victory Road', 'cave', 'kanto-victory-road-1')],
	],
	hoenn: [
		[p('Route 101', 'meadow', 'hoenn-route-101'), p('Route 103', 'coast', 'hoenn-route-103'), p('Route 102', 'meadow', 'hoenn-route-102'), p('Route 104', 'coast', 'hoenn-route-104'), p('Petalburg Woods', 'forest', 'petalburg-woods')],
		[p('Route 116', 'meadow', 'hoenn-route-116'), p('Rusturf Tunnel', 'cave', 'rusturf-tunnel'), p('Route 106', 'coast', 'hoenn-route-106'), p('Granite Cave', 'cave', 'granite-cave')],
		[p('Route 109', 'coast', 'hoenn-route-109'), p('Route 110', 'meadow', 'hoenn-route-110'), p('Route 117', 'meadow', 'hoenn-route-117')],
		[p('Route 112', 'mountain', 'hoenn-route-112'), p('The Fiery Path', 'volcano', 'fiery-path'), p('Route 113', 'volcano', 'hoenn-route-113'), p('Route 114', 'mountain', 'hoenn-route-114'), p('Meteor Falls', 'cave', 'meteor-falls'), p('The Jagged Pass', 'volcano', 'jagged-pass')],
		[p('The desert on Route 111', 'desert', 'hoenn-route-111'), p('The Mirage Tower', 'desert', 'mirage-tower'), p('Route 102', 'meadow', 'hoenn-route-102')],
		[p('New Mauville', 'city', 'new-mauville'), p('Route 118', 'coast', 'hoenn-route-118'), p('Route 119', 'rainforest', 'hoenn-route-119'), p('Route 120', 'rainforest', 'hoenn-route-120')],
		[p('Route 121', 'meadow', 'hoenn-route-121'), p('The Safari Zone', 'meadow', 'hoenn-safari-zone'), p('Mt. Pyre', 'graveyard', 'mt-pyre'), p('Route 123', 'meadow', 'hoenn-route-123'), p('Route 124', 'sea', 'hoenn-route-124'), p('Shoal Cave', 'snow', 'shoal-cave')],
		[p('Route 126', 'sea', 'hoenn-route-126'), p('Route 128', 'sea', 'hoenn-route-128'), p('The Seafloor Cavern', 'cave', 'seafloor-cavern'), p('The Cave of Origin', 'cave', 'cave-of-origin')],
		[p('Ever Grande City', 'coast', 'ever-grande-city'), p('Victory Road', 'cave', 'hoenn-victory-road')],
	],
	sinnoh: [
		[p('Route 201', 'meadow', 'sinnoh-route-201'), p('Route 202', 'meadow', 'sinnoh-route-202'), p('Route 203', 'meadow', 'sinnoh-route-203'), p('The Oreburgh Gate', 'cave', 'oreburgh-gate/1f'), p('The Oreburgh Mine', 'cave', 'oreburgh-mine')],
		[p('Route 204', 'meadow', 'sinnoh-route-204'), p('The Ravaged Path', 'cave', 'ravaged-path'), p('The Valley Windworks', 'meadow', 'valley-windworks'), p('Route 205', 'meadow', 'sinnoh-route-205'), p('Eterna Forest', 'forest', 'eterna-forest')],
		[p('Route 206', 'mountain', 'sinnoh-route-206'), p('Route 207', 'mountain', 'sinnoh-route-207'), p('Route 208', 'mountain', 'sinnoh-route-208'), p('Route 209', 'meadow', 'sinnoh-route-209'), p('The Lost Tower', 'graveyard', 'lost-tower'), p('Route 215', 'rainforest', 'sinnoh-route-215')],
		[p('Route 214', 'mountain', 'sinnoh-route-214'), p('The Valor Lakefront', 'coast', 'valor-lakefront'), p('Route 213', 'coast', 'sinnoh-route-213'), p('The Great Marsh', 'marsh', 'great-marsh')],
		[p('Route 210', 'mountain', 'sinnoh-route-210'), p('Route 212', 'marsh', 'sinnoh-route-212'), p('The Trophy Garden', 'meadow', 'trophy-garden')],
		[p('Route 218', 'coast', 'sinnoh-route-218'), p('The Fuego Ironworks', 'volcano', 'fuego-ironworks'), p('Route 221', 'coast', 'sinnoh-route-221'), p('Iron Island', 'cave', 'iron-island')],
		[p('Route 211', 'mountain', 'sinnoh-route-211'), p('Route 216', 'snow', 'sinnoh-route-216'), p('Route 217', 'snow', 'sinnoh-route-217'), p('The Acuity Lakefront', 'snow', 'acuity-lakefront')],
		[p('Lake Acuity', 'snow', 'lake-acuity'), p('Mt. Coronet', 'snow', 'mt-coronet'), p('Lake Valor', 'coast', 'lake-valor'), p('Route 222', 'coast', 'sinnoh-route-222')],
		[p('Route 223', 'sea', 'sinnoh-sea-route-223'), p('Victory Road', 'cave', 'sinnoh-victory-road/1f sinnoh-victory-road/2f sinnoh-victory-road/b1f')],
	],
	unova: [
		[p('Route 1', 'meadow', 'unova-route-1'), p('Route 2', 'meadow', 'unova-route-2'), p('The Dreamyard', 'meadow', 'dreamyard')],
		[p('Route 3', 'meadow', 'unova-route-3'), p('Wellspring Cave', 'cave', 'wellspring-cave'), p('The edge of Pinwheel Forest', 'forest', 'pinwheel-forest/outside')],
		[p('Pinwheel Forest', 'forest', 'pinwheel-forest/inside')],
		[p('Route 4', 'desert', 'unova-route-4'), p('The Desert Resort', 'desert', 'desert-resort'), p('The Relic Castle', 'desert', 'relic-castle'), p('Route 16', 'meadow', 'unova-route-16'), p('Lostlorn Forest', 'forest', 'lostlorn-forest')],
		[p('Route 5', 'autumn', 'unova-route-5'), p('The Driftveil Drawbridge', 'coast', 'driftveil-drawbridge'), p('The Cold Storage', 'city', 'cold-storage')],
		[p('Route 6', 'autumn', 'unova-route-6'), p('Chargestone Cave', 'cave', 'chargestone-cave'), p('Mistralton Cave', 'cave', 'mistralton-cave')],
		[p('Route 7', 'mountain', 'unova-route-7'), p('The Celestial Tower', 'graveyard', 'celestial-tower'), p('Twist Mountain', 'snow', 'twist-mountain')],
		[p('Dragonspiral Tower', 'castle', 'dragonspiral-tower'), p('Route 8', 'marsh', 'unova-route-8'), p('The Moor of Icirrus', 'marsh', 'moor-of-icirrus'), p('Route 9', 'meadow', 'unova-route-9')],
		[p('Route 10', 'mountain', 'unova-route-10'), p('Victory Road', 'cave', 'unova-victory-road')],
	],
	kalos: [
		[p('Route 2', 'meadow', 'kalos-route-2'), p('Santalune Forest', 'forest', 'santalune-forest'), p('Route 3', 'meadow', 'kalos-route-3'), p('Route 22', 'meadow', 'kalos-route-22')],
		[p('Route 4', 'meadow', 'kalos-route-4'), p('Route 5', 'meadow', 'kalos-route-5'), p('Route 6', 'castle', 'kalos-route-6'), p('Route 7', 'coast', 'kalos-route-7'), p('Route 8', 'coast', 'kalos-route-8'), p('The Glittering Cave', 'cave', 'glittering-cave')],
		[p('Route 10', 'graveyard', 'kalos-route-10'), p('Route 11', 'mountain', 'kalos-route-11'), p('The Reflection Cave', 'cave', 'reflection-cave')],
		[p('Route 12', 'coast', 'kalos-route-12'), p('Azure Bay', 'sea', 'azure-bay')],
		[p('Route 12', 'coast', 'kalos-route-12'), p('Route 13', 'desert', 'kalos-route-13')],
		[p('Route 14', 'marsh', 'kalos-route-14')],
		[p('Route 15', 'autumn', 'kalos-route-15'), p('The Lost Hotel', 'city', 'lost-hotel'), p('Route 16', 'autumn', 'kalos-route-16'), p('The Frost Cavern', 'snow', 'frost-cavern'), p('Route 17', 'snow', 'kalos-route-17')],
		[p('Route 18', 'mountain', 'kalos-route-18'), p('The Terminus Cave', 'cave', 'terminus-cave'), p('Route 19', 'marsh', 'kalos-route-19'), p('Route 20', 'forest', 'kalos-route-20'), p('The Pokémon Village', 'meadow', 'pokemon-village')],
		[p('Route 21', 'meadow', 'kalos-route-21'), p('Victory Road', 'cave', 'kalos-victory-road')],
	],
	alola: [
		[p('Route 1', 'tropical', 'alola-route-1'), p('Hau’oli City', 'city', 'hauoli-city'), p('Route 2', 'tropical', 'alola-route-2'), p('The Hau’oli Cemetery', 'graveyard', 'hauoli-cemetery'), p('Verdant Cavern', 'cave', 'verdant-cavern')],
		[p('Route 3', 'mountain', 'alola-route-3'), p('Melemele Meadow', 'meadow', 'melemele-meadow'), p('The Seaward Cave', 'cave', 'seaward-cave'), p('Kala’e Bay', 'coast', 'kalae-bay'), p('Ten Carat Hill', 'cave', 'ten-carat-hill')],
		[p('Route 4', 'meadow', 'alola-route-4'), p('Paniola Ranch', 'meadow', 'paniola-ranch'), p('Route 5', 'meadow', 'alola-route-5'), p('Brooklet Hill', 'rainforest', 'brooklet-hill')],
		[p('Route 6', 'tropical', 'alola-route-6'), p('Route 7', 'coast', 'alola-route-7'), p('Wela Volcano Park', 'volcano', 'wela-volcano-park')],
		[p('Route 8', 'tropical', 'alola-route-8'), p('Lush Jungle', 'rainforest', 'lush-jungle')],
		[p('Route 9', 'coast', 'alola-route-9'), p('Diglett’s Tunnel', 'cave', 'digletts-tunnel'), p('Memorial Hill', 'graveyard', 'memorial-hill'), p('The Akala Outskirts', 'tropical', 'akala-outskirts'), p('Hano Beach', 'coast', 'hano-beach')],
		[p('Malie Garden', 'autumn', 'malie-garden'), p('Route 10', 'mountain', 'alola-route-10'), p('Mount Hokulani', 'mountain', 'mount-hokulani')],
		[p('Route 11', 'forest', 'alola-route-11'), p('Route 12', 'volcano', 'alola-route-12'), p('Blush Mountain', 'volcano', 'blush-mountain'), p('Route 14', 'coast', 'alola-route-14'), p('The abandoned Thrifty Megamart', 'graveyard', 'thrifty-megamart')],
		[p('Ula’ula Meadow', 'meadow', 'ulaula-meadow'), p('Vast Poni Canyon', 'mountain', 'vast-poni-canyon'), p('Mount Lanakila', 'snow', 'mount-lanakila')],
	],
	galar: [
		[p('Route 1', 'meadow', 'galar-route-1'), p('Route 2', 'meadow', 'galar-route-2'), p('The Rolling Fields', 'meadow', 'rolling-fields/main'), p('Route 3', 'mountain', 'galar-route-3'), p('The Galar Mine', 'cave', 'galar-mine'), p('Route 4', 'meadow', 'galar-route-4')],
		[p('Route 5', 'meadow', 'galar-route-5'), p('Hulbury', 'coast', 'hulbury')],
		[p('Galar Mine No. 2', 'cave', 'galar-mine-no-2'), p('The Motostoke Outskirts', 'mountain', 'motostoke-outskirts')],
		[p('The Motostoke Riverbank', 'coast', 'motostoke-riverbank/'), p('The Bridge Field', 'meadow', 'bridge-field/'), p('The Stony Wilderness', 'desert', 'stony-wilderness/main'), p('Route 6', 'desert', 'galar-route-6')],
		[p('Glimwood Tangle', 'forest', 'glimwood-tangle')],
		[p('Route 7', 'meadow', 'galar-route-7'), p('Route 8', 'mountain', 'galar-route-8')],
		[p('Route 9', 'coast', 'galar-route-9')],
		[p('The Giant’s Mirror', 'mountain', 'giants-mirror/main'), p('The Dusty Bowl', 'desert', 'dusty-bowl/'), p('The Lake of Outrage', 'coast', 'lake-of-outrage/')],
		[p('Route 10', 'snow', 'galar-route-10')],
	],
	paldea: [
		[p('Poco Path', 'coast', '70'), p('Inlet Grotto', 'cave', '64'), p('South Province, Area One', 'meadow', '6'), p('South Province, Area Two', 'meadow', '12')],
		[p('South Province, Area Three', 'mountain', '20'), p('South Province, Area Five', 'meadow', '18')],
		[p('East Province, Area One', 'forest', '34'), p('East Province, Area Two', 'coast', '36')],
		[p('West Province, Area One', 'mountain', '22'), p('The Asado Desert', 'desert', '24')],
		[p('West Province, Area Two', 'coast', '26'), p('Tagtree Thicket', 'forest', '30'), p('East Province, Area Three', 'mountain', '32')],
		[p('West Province, Area Three', 'mountain', '28'), p('The Dalizapa Passage', 'cave', '69')],
		[p('South Province, Area Four', 'coast', '14'), p('South Province, Area Six', 'mountain', '16'), p('The Alfornada Cavern', 'cave', '67')],
		[p('Casseroya Lake', 'coast', '40'), p('North Province, Area One', 'forest', '46'), p('Glaseado Mountain', 'snow', '38')],
		[p('North Province, Area Three', 'mountain', '44'), p('North Province, Area Two', 'forest', '48'), p('The Socarrat Trail', 'coast', '109')],
	],
};

// ---------------------------------------------------------------- reading the tables
const D = process.argv[2];
if (!D) { console.error('usage: node tools/pokespire/gen_wildplaces.mjs <folder with the source tables> [--show]'); process.exit(1); }
const csv = (f) => {
	const [h, ...rows] = fs.readFileSync(path.join(D, f + '.csv'), 'utf8').trim().split(/\r?\n/), k = h.split(',');
	return rows.map((l) => { const v = l.split(','); return Object.fromEntries(k.map((x, i) => [x, v[i]])); });
};
const by = (rows, v) => new Map(rows.map((r) => [r.id, v ? r[v] : r]));

const BASE = new Map();   // National Dex number -> this game's species
for (const id of Object.keys(SPECIES)) if (!id.includes('_') && SPECIES[id].d > 0 && !BASE.has(SPECIES[id].d)) BASE.set(SPECIES[id].d, id);

const pokemon = by(csv('pokemon'));
/** A source Pokemon as this game's species: its regional form when it is one, else its own form when this game has it. */
function speciesOf(pid) {
	const r = pokemon.get(pid), base = r && BASE.get(+r.species_id);
	if (!base || r.identifier.includes('totem')) return null;
	const home = r.identifier.match(/-(alola|galar|hisui|paldea)\b/);
	if (home) return SPECIES[base + '_' + home[1]] ? base + '_' + home[1] : null;
	const own = r.identifier.replace(/-/g, '_');
	return SPECIES[own] ? own : base;
}

/** How much an encounter of each kind counts beside the grass (or the cave floor) of the same place. A kind not here (gifts, trades, raids, the honey tree) is left out. */
const KIND = {
	walk: 1, 'dark-grass': 0.3, 'grass-spots': 0.1, 'cave-spots': 0.1, 'bridge-spots': 1, 'yellow-flowers': 0.6, 'purple-flowers': 0.6, 'red-flowers': 0.6, 'rough-terrain': 1,
	horde: 0.2, 'trash-can-ambush': 0.1, 'rustling-bush-ambush': 0.5, 'ceiling-ambush': 0.1, 'ground-ambush': 0.5, 'sky-ambush': 0.1, 'berry-trees': 0.1, 'bubbling-spots': 0.1,
	sos: 0.08, 'sos-from-bubbling-spot': 0.02, overworld: 1, 'overworld-flying': 0.2, 'overworld-special': 0.2, 'overworld-dirt': 0.2, wanderer: 0.2,
	surf: 0.35, 'surf-spots': 0.05, 'old-rod': 0.1, 'good-rod': 0.15, 'super-rod': 0.2, 'super-rod-spots': 0.05, 'overworld-water': 0.25, seaweed: 0.4, 'rock-smash': 0.1,
	'headbutt-low': 0.05, 'headbutt-normal': 0.1, 'headbutt-high': 0.05,
};
/** Ultra Beasts: met only after the story's end. (isLegendary goes by catch rate and does not know them.) */
const beast = (id) => { const d = SPECIES[id].d; return (d >= 793 && d <= 799) || (d >= 803 && d <= 806); };
/** What needs nothing special: the hour, the season, the weather, and every "no swarm, no radar" of the tables. (The Rolling Fields' before-the-Hall-of-Fame rows are labelled 'max-den-rarity-special' at the source.) */
const USUAL = /^(time|season|weather|berry-tree-type|trash-can-type|headbutt-tree)-|^(swarm-no|radar-off|radio-off|bug-catching-contest-no|johto-safari-blocks-inactive|story-progress-before-national-dex|story-progress-before-hall-of-fame|max-den-rarity-special)$|-none$/;

const tables = new Map();   // region -> [{ where, v, kind, id, rarity, lo }]
{
	const area = by(csv('location_areas')), loc = by(csv('locations'), 'identifier'), slot = by(csv('encounter_slots')), method = by(csv('encounter_methods'), 'identifier'), version = by(csv('versions'), 'identifier'), value = by(csv('encounter_condition_values'), 'identifier');
	const odd = new Set();
	for (const r of csv('encounter_condition_value_map')) if (!USUAL.test(value.get(r.encounter_condition_value_id))) odd.add(r.encounter_id);
	const regionOf = new Map(Object.entries(GAMES).flatMap(([r, vs]) => vs.split(' ').map((v) => [v, r])));
	for (const e of csv('encounters')) {
		const v = version.get(e.version_id), region = regionOf.get(v);
		if (!region || odd.has(e.id)) continue;
		const a = area.get(e.location_area_id), s = slot.get(e.encounter_slot_id), id = speciesOf(e.pokemon_id);
		if (!id || isLegendary(id) || beast(id)) continue;
		if (!tables.has(region)) tables.set(region, []);
		tables.get(region).push({ where: loc.get(a.location_id) + '/' + (a.identifier || ''), v, kind: method.get(s.encounter_method_id), id, rarity: +s.rarity || 1, lo: +e.min_level });
	}
}
{
	const b = fs.readFileSync(path.join(D, 'pk9.pkl')), n = b.readUInt16LE(2), rows = [];
	const FORM = { '194-1': 'wooper_paldea', '128-1': 'tauros_paldea_combat', '128-2': 'tauros_paldea_blaze', '128-3': 'tauros_paldea_aqua', '550-1': 'basculin_blue_striped' };
	for (let i = 0; i < n; i++) {
		const at = b.readUInt32LE(4 + 4 * i), end = b.readUInt32LE(8 + 4 * i);
		if (b[at + 2]) continue;   // (one that strays over the border from the area beside it)
		for (let q = at + 4; q + 8 <= end; q += 8) {
			const d = b.readUInt16LE(q), form = FORM[d + '-' + b[q + 2]], id = form && SPECIES[form] ? form : BASE.get(d);
			if (id && !isLegendary(id)) rows.push({ where: b[at] + '/', v: 'sv', kind: 'walk', id, rarity: 0, lo: b[q + 4] });
		}
	}
	tables.set('paldea', rows);
}

/** The spawn table's own number for each of Paldea's areas (PKHeX's place number -> the number, or numbers, in 'area'). */
const AREA_NO = { 70: [1], 64: [1], 6: [1], 12: [4], 20: [8], 18: [7], 34: [15], 36: [16], 22: [9], 24: [10], 26: [11], 30: [13], 32: [14], 28: [12], 69: [14, 17], 14: [5], 16: [6], 67: [6], 40: [18], 46: [21], 38: [17, 19], 44: [20], 48: [22], 109: [18] };
const spawns = JSON.parse(fs.readFileSync(path.join(D, 'pokedata_array.json'), 'utf8')).values;
const devs = new Map(Object.values(JSON.parse(fs.readFileSync(path.join(D, 'pokemon_list.json'), 'utf8').replace(/^﻿/, ''))).map((x) => [x.devName, x.dexId]));
const PALDEA_FORM = { '194-1': 'wooper_paldea', '128-1': 'tauros_paldea_combat', '128-2': 'tauros_paldea_blaze', '128-3': 'tauros_paldea_aqua', '550-1': 'basculin_blue_striped' };
const WET = ['LAKE', 'RIVER', 'SWAMP', 'BEACH', 'OSEAN'];
/** How much of a Paldean place each ground is (the table does not say): most of a desert is desert, a coast's waters count in full, any other place's for less than half. */
const OWN = { desert: ['DESERT', 'ROCKY'], snow: ['SNOW'], forest: ['FOREST', 'BAMBOO'], mountain: ['MOUNTAIN', 'ROCKY'], meadow: ['GRASS', 'FLOWER', 'OLIVE'], coast: WET };
const ground = (land, g) => ((OWN[land] || []).includes(g) ? 3 : WET.includes(g) ? 0.4 : 1);
/** Each species' share of a Paldean place's lots: the shares on each kind of ground there, together (underground, only the cave's); a species the table names for this very area counts twice. */
function paldeaLots(place, here, cap) {
	const nos = AREA_NO[place.where[0]].map(String), grounds = new Map(), out = new Map(), cave = place.land === 'cave';
	for (const e of spawns) {
		const d = devs.get(e.devid), id = PALDEA_FORM[d + '-' + e.formno] || BASE.get(d);
		if (!id || !here.has(id) || e.minlevel > cap) continue;
		if (e.area && !e.area.split(',').some((a) => nos.includes(a))) continue;
		const water = !e.enabletable.land && !e.enabletable.air1 && !e.enabletable.air2;
		for (const k of [1, 2, 3, 4]) {
			const g = e['biome' + k], lot = e['lotvalue' + k];
			if (g === 'NONE' || g === 'TOWN' || !lot || cave !== (g === 'CAVE' || g === 'UNDERGROUND' || g === 'MINE')) continue;
			const key = g + (water ? '~' : '');
			if (!grounds.has(key)) grounds.set(key, []);
			grounds.get(key).push([id, lot * (e.area ? 2 : 1)]);
		}
	}
	for (const [g, xs] of grounds) { const sum = xs.reduce((a, [, x]) => a + x, 0); for (const [id, x] of xs) out.set(id, (out.get(id) || 0) + (x / Math.max(sum, 100)) * ground(place.land, g.replace('~', '')) * (g.endsWith('~') ? 0.35 : 1)); }
	return out;
}
const inPlace = (row, w) => (w.endsWith('/') ? row === w : w.includes('/') ? row.startsWith(w) : row.startsWith(w + '/'));
/** One place's species on that map: [species, odds in hundredths], the likeliest first. */
function tableOf(region, place, map) {
	const cap = CAPS[region] ? CAPS[region][map - 1] : 999, opens = OPENS[region] || {};
	const rows = tables.get(region).filter((r) => r.lo <= cap && (opens[r.kind] || 0) <= map && KIND[r.kind] && place.where.some((w) => inPlace(r.where, w)));
	const out = new Map(), add = (id, x) => out.set(id, (out.get(id) || 0) + x);
	if (region === 'paldea') for (const [id, x] of paldeaLots(place, new Set(rows.map((r) => r.id)), cap)) add(id, x);
	else {
		// (each game, area and kind of encounter is a table of its own: its shares first, then the kinds together)
		const parts = new Map(), count = new Map();
		for (const r of rows) { const k = [r.kind, r.v, r.where].join('|'); if (!parts.has(k)) { parts.set(k, []); count.set(r.kind, (count.get(r.kind) || 0) + 1); } parts.get(k).push(r); }
		for (const rs of parts.values()) { const kind = rs[0].kind, sum = Math.max(100, rs.reduce((a, r) => a + r.rarity, 0)); for (const r of rs) add(r.id, (r.rarity / sum) * (KIND[kind] / count.get(kind))); }
	}
	const sum = [...out.values()].reduce((a, x) => a + x, 0);
	return [...out].map(([id, x]) => [id, Math.round((x / sum) * 100)]).filter(([, w]) => w > 0).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
}

// ---------------------------------------------------------------- writing it
let bad = 0;
const text = [];
for (const [region, maps] of Object.entries(ROADS)) {
	text.push(`\t${region}: [`);
	maps.forEach((places, i) => {
		text.push('\t\t[');
		for (const place of places) {
			const t = tableOf(region, place, i + 1);
			if (!t.length) { bad++; console.error('no Pokemon at', region, i + 1, place.name); }
			if (process.argv[3] === '--show') console.log(region, i + 1, place.name, t.length, '|', t.map(([id, w]) => id + ' ' + w).join(', '));
			text.push(`\t\t\tP(${JSON.stringify(place.name)}, '${place.land}', '${t.map(([id, w]) => id + (w > 1 ? ':' + w : '')).join(' ')}'),`);
		}
		text.push('\t\t],');
	});
	text.push('\t],');
}
if (bad) process.exit(1);
fs.writeFileSync('pokespire/js/wildplaces.js', `// pokespire/js/wildplaces.js — GENERATED by tools/pokespire/gen_wildplaces.mjs (do not edit by hand): the real places on each
// campaign's road, one list for each Gym and one for the way to the League, with the Pokemon that live there and their
// odds (Plans/POKESPIRE_REAL_REGIONS.md). A place holds only what can be met there by that Gym: Surf, the rods and the
// rest begin on the map where the region's own games give them.
const P = (name, land, wild) => ({ name, land, wild: wild.split(' ').map((x) => { const [id, w] = x.split(':'); return [id, +w || 1]; }) });

/** { region: [map 1's places, ... map 8's, the way to the League's] }, a place { name, land, wild: [[species, odds], ...] }. */
export const PLACES = {
${text.join('\n')}
};
`);
console.log('wrote pokespire/js/wildplaces.js,', Math.round(fs.statSync('pokespire/js/wildplaces.js').size / 1024) + ' KB');
