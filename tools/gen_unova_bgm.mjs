// gen_unova_bgm.mjs - which of the tracks we already have plays on each UNOVA map.
// UNOVA's source names a track for every map (MUSIC_UNOVA_...), and none of those is among our files. So each name is
// given one we do have: the same kind of place in another region, and for a town one no other town of UNOVA uses.
//   node tools/gen_unova_bgm.mjs --out=FILE      the whole music_map.json with UNOVA's rows added (never written in place)
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const arg = (k) => process.argv.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3);
const DATA = arg('data') || path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'overworld', 'data');
const out = arg('out');

const C = 'crystal_MUSIC_', F = 'firered_MUS_', E = 'emerald_MUS_', S = 'sinnoh_MUS_DPP_';
const TRACK = {
	// towns
	HUMILAU_CITY: E + 'DEWFORD', LACUNOSA_TOWN: E + 'VERDANTURF', LENTIMAS_TOWN: E + 'FALLARBOR',
	NIMBASA_CITY: S + 'VEILSTONE', CASTELIA_CITY: S + 'JUBILIFE', ASPERTIA_CITY: S + 'TWINLEAF',
	FLOCCESY_TOWN: S + 'FLOAROMA', VIRBANK_CITY: S + 'OREBURGH', STRIATON_CITY: S + 'ETERNA',
	ACCUMULA_TOWN: E + 'OLDALE', NUVEMA_TOWN: E + 'LITTLEROOT', DRIFTVEIL_CITY: S + 'CANALAVE',
	MISTRALTON_CITY: E + 'FORTREE', ICIRRUS_CITY: S + 'SNOWPOINT', OPELUCID_CITY: C + 'ECRUTEAK_CITY',
	// roads
	R_3: S + 'ROUTE201', R_4: S + 'ROUTE228', R_6: S + 'ROUTE205', R_14: E + 'ROUTE119', R_17: S + 'ROUTE213',
	R_22: S + 'ROUTE210', SKYARROW: S + 'ROUTE206', DESERT_RESORT: S + 'ROUTE225',
	// the wild and the deep
	UNOVA_CAVE: S + 'MT_CORONET', FOREST: S + 'ETERNA_FOREST', SEWERS: F + 'POKE_MANSION', UNOVA_TOWER: C + 'TIN_TOWER',
	STRANGE_HOUSE: S + 'OLD_CHATEAU', VICTORY_ROAD: S + 'VICTORY_ROAD', PKMN_LEAGUE: S + 'LEAGUE_INSIDE',
	// houses of a kind
	POKEMON_CENTER: S + 'POKECENTER', MART: E + 'POKE_MART', GYM: E + 'GYM', GAME_CORNER: C + 'GAME_CORNER',
	P2_LAB: S + 'LAB', MAGNET_TRAIN: C + 'SS_AQUA',
	// the CHAMPION's room is silent in the source until the fight; a map needs a track here, so it keeps the League's
	NONE: S + 'LEAGUE_INSIDE',
};
const kind = (m) => String(m || 'NONE').replace(/^MUSIC_/, '').replace(/^UNOVA_/, '');

const files = new Set(fs.readdirSync(path.join(DATA, 'sounds', 'bgm')).filter((f) => f.endsWith('.ogg')).map((f) => f.slice(0, -4)));
const gone = Object.values(TRACK).filter((t) => !files.has(t));
if (gone.length) throw new Error('no such track: ' + gone.join(', '));

const map = JSON.parse(fs.readFileSync(path.join(DATA, 'music_map.json'), 'utf8'));
const unknown = new Set(), used = {};
let n = 0;
for (const f of fs.readdirSync(path.join(DATA, 'maps')).filter((x) => /^Unova.*_map\.json$/.test(x))) {
	const m = JSON.parse(fs.readFileSync(path.join(DATA, 'maps', f), 'utf8'));
	const k = kind(m.music), t = TRACK[k];
	if (!t) { unknown.add(k); continue; }
	map[m.id] = t; n++; used[k] = (used[k] || 0) + 1;
}
if (unknown.size) throw new Error('music with no track chosen: ' + [...unknown].join(', '));
const spare = Object.keys(TRACK).filter((k) => !used[k]);
console.log(`${n} UNOVA maps, ${new Set(Object.keys(used).map((k) => TRACK[k])).size} tracks, ${Object.keys(map).length} rows in all${spare.length ? '; not used: ' + spare.join(', ') : ''}`);
if (out) { fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, JSON.stringify(map)); console.log('wrote ' + out); }
