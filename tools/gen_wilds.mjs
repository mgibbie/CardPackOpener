// gen_wilds.mjs — writes overworld/encounters_more.js: the RARER POKeMON of each place, laid beside its ordinary tables.
//
// The owner: every canon species that is not a legendary can be caught in KANTO, JOHTO, HOENN or JOHKANTO, each
// region's own species in that region and where its games keep them, at least 350 fakemon there, and fakemon in every
// region. The ordinary tables (data/encounters.json, the day/night, night and postgame tables) stay as they are and stay
// the COMMON part of a place; encounters.js gives a share of the rolls to these rows (moreShare there).
//
//   node tools/gen_wilds.mjs            what it would write
//   node tools/gen_wilds.mjs --write    write it
//   node tools/gen_wilds.mjs --check    exit 1 if the committed file differs
//
// What it places, in order:
//   a. the NATIVES, as written by hand in tools/wilds/<REGION>.json (each with the game it was read from);
//   b. every canon species that then still has no wild place in the four regions, on one or two maps, by the land
//      (tools/wilds/<REGION>.json tags each map), with HOME below for those whose home is obvious;
//   c. fakemon: whole lines into one region, and SINNOH's own before its Champion;
//      (then a few small guests where the first grass and the first caves of KANTO have next to nothing new)
//   d. a fakemon EVERYWHERE: every way to catch on every map there is (the regions still being built and the
//      limited places too, but not HOENN2, which is kept for its own builder) lists at least one that can be met at any
//      hour. A new region needs nothing for this one.
// An evolved form lives where the wild levels reach the level it evolves at (30 for a stone, a trade or friendship), and
// nothing with base stats over 500 below level 30. A row: { id, min, max, w, rod?, time? } — w is the percent of the map's
// rolls it asks for, rod the one rod that finds it, time 'day' (morning too) or 'night'.
// No place is asked for more than MOST percent of its rolls at any hour or on any rod: a list over that would thin every
// row on it. What lives under rocks lives somewhere else too, what flies is not on a rod, and the sea's own stay in the sea.
//
// Which species lives where in the games was looked up in PokeAPI's tables (github.com/PokeAPI/pokeapi, BSD-3-Clause).
//
// It reads no table that is made from this one, and gen_postgame_encounters.mjs / gen_sinnoh_postgame.mjs never read
// encounters_more.js: they answer "what is in no wild table", and this file would change their answer.
import fs from 'fs';
import path from 'path';
import { ROOT, bat, CANON, isFake, isSpecial, bst, parent, children, startLevel, legendaryGrade, hasPicture, clean, ids, ordinaryRows as rowsNow, region, wildRegion, counts, PHASES, SINNOH_POSTGAME, WILD_MAPS, EXTRA_REGIONS, rollChance, TREE_DROPS, BUG_CONTEST } from './wilds/lib.mjs';
import { POSTGAME } from '../overworld/encounters_postgame.js';

// The road through JOHKANTO was given one order of gyms on 2026-12-29, after everything here had its place, and the wild levels
// of its postgame tables moved with it (STRETCHES in gen_postgame_encounters.mjs): by this much. A place is still chosen by the
// levels as they were, so no species moves house over it, and the rows are written with the levels as they are.
const ROAD = {
	VERMILION_CITY: -6, ROUTE_6: -6, ROUTE_8: -12, ROUTE_11: -3, ROUTE_13: -9, ROUTE_14: -9, ROUTE_15: -9, FUCHSIA_CITY: -9, ROUTE_18: -6,
	ROUTE_5: -3, CERULEAN_CITY: 9, ROUTE_24: 9, ROUTE_25: 9, ROUTE_4: 9, ROUTE_9: 9, ROUTE_10_NORTH: 6, ROCK_TUNNEL_1F: 12, ROCK_TUNNEL_B1F: 12,
	ROUTE_3: 12, ROUTE_2: 12, VIRIDIAN_CITY: -9, ROUTE_1: -9, ROUTE_22: -9, POWER_PLANT: 9, ROUTE_19: 2, ROUTE_20: 2, ROUTE_21: 2,
	CINNABAR_ISLAND: 2,
};
const moved = (map, kind) => POSTGAME[map]?.[kind] ? ROAD[map.replace('MAP_JOHKANTO_', '')] || 0 : 0;
const ordinaryRows = (map, champion) => rowsNow(map, champion).map(s => { const d = moved(map, s.kind); return d ? { ...s, min: s.min - d, max: s.max - d } : s; });

const OUT = path.join(ROOT, 'overworld/encounters_more.js');
const FIRST_FOUR = ['KANTO', 'JOHTO', 'HOENN', 'JOHKANTO'];
const REGIONS = Object.fromEntries([...FIRST_FOUR, 'SINNOH', ...EXTRA_REGIONS].map(r => [r, region(r)]));   // (one past Sinnoh once tools/wilds has its file)

// ---------- how many ----------
const FAKEMON_WANTED = { JOHTO: 108, JOHKANTO: 104, KANTO: 50, HOENN: 50 };   // newcomers, beside those already there
const SINNOH_EARLY = 44;                                                     // met before the Champion
const MOST = 33;                                                             // percent of a place's rolls: MORE_MAX in encounters.js
const FULL = { land: 33, water: 33, fishing: 25, rock_smash: 20 };           // what this file fills by itself (JOHKANTO, few maps and the high levels: MOST)
const FOR_A_FAKEMON = 5;                                                     // kept free by the canon species of step b
const WILD_FIRST_PARTNERS = new Set([1, 4, 7, 152, 155, 158, 252, 255, 258, 387, 390, 393, 495, 498, 501, 650, 653, 656, 722, 725, 728, 810, 813, 816, 906, 909, 912].flatMap(n => [n, n + 1, n + 2]));
const FIRST_STEPS = new Set(['MAP_ROUTE101']);                                // the first grass of a game: its starters are all but never met

// ---------- which land suits a type (0-4) ----------
const SUITS = {
	Normal: { field: 3, meadow: 3, safari: 2, city: 1, forest: 1 },
	Fire: { volcano: 4, desert: 2, ruins: 1, mountain: 1, field: 0.5 },
	Water: { sea: 3, lake: 3, river: 3, beach: 3, underwater: 3, swamp: 3 },
	Electric: { powerplant: 4, factory: 3, field: 1, city: 1, mountain: 1 },
	Grass: { forest: 4, meadow: 3, field: 2, safari: 2, swamp: 2 },
	Ice: { ice: 4, snow: 4 },
	Fighting: { mountain: 3, cave: 2, city: 1, field: 0.5 },
	Poison: { swamp: 3, forest: 2, factory: 2, city: 2, powerplant: 1, cave: 1, field: 0.5 },
	Ground: { desert: 4, cave: 3, mountain: 2, field: 0.5 },
	Flying: { sky: 4, mountain: 2, field: 2, beach: 1.5, forest: 1, tower: 1.5 },
	Psychic: { ruins: 3, tower: 2, city: 1.5, ghost: 1, meadow: 0.5, cave: 0.5 },
	Bug: { forest: 4, meadow: 3, safari: 2, field: 1 },
	Rock: { mountain: 3, cave: 3, ruins: 2, desert: 2, beach: 0.5 },
	Ghost: { ghost: 4, ruins: 2, tower: 2, forest: 0.5 },
	Dragon: { cave: 2, mountain: 2, sky: 2, ruins: 2, lake: 1, field: 0.5 },
	Dark: { ghost: 2, forest: 1.5, city: 1.5, ruins: 1, cave: 1, field: 0.5 },
	Steel: { factory: 4, powerplant: 3, mountain: 2, cave: 2 },
	Fairy: { meadow: 3, forest: 2, ruins: 1, field: 1, city: 0.5 },
};
// ...and where a type is never met, whatever its other type says
const NEVER = {
	Fire: ['ice', 'snow', 'sea', 'underwater'], Ice: ['volcano', 'desert', 'forest', 'meadow', 'field', 'powerplant', 'beach', 'ruins'],
	Grass: ['cave', 'volcano', 'ice', 'tower', 'powerplant'], Bug: ['volcano', 'ice', 'underwater', 'tower'], Fairy: ['volcano', 'underwater'],
	Normal: ['underwater', 'ice'], Flying: ['underwater'], Electric: ['ice', 'ghost'], Ground: ['underwater', 'sky'], Fighting: ['underwater'], Rock: ['meadow'],
};
// the sea's own, never in a pond or a river; and the pond's, never in the open sea
const SEA = new Set('titanice glaslug glavinug sharfin sharkaic thrashark sandray corsoreef frynai saidine daikatuna starphin dolphure moreel selkid syrentide naviathan tubjaw tubareel ripwreck sealord finneon lumineon mantyke clauncher clawitzer skrelp dragalge frillish jellicent mareanie toxapex wimpod golisopod pyukumuku bruxish finizen palafin wiglett wugtrio arrokuda barraskewda binacle barbaracle dondozo tatsugiri veluza cramorant wattrel kilowattrel wingull pelipper'.split(' '));
const POND = new Set('fortog folerog blubelrog bubbalo swirlpool coribalis snaelstrom mistiger privatyke sponee sponaree ducklett swanna dewpider araquanid tympole palpitoad seismitoad bidoof bibarel froakie frogadier greninja chewtle drednaw'.split(' '));
const SALT = ['sea', 'beach', 'underwater'], FRESH = ['lake', 'river', 'swamp', 'safari'];
// birds and beavers do not take a hook (GYARADOS, MANTINE and the like do)
const TAKES_A_HOOK = new Set(['gyarados', 'mantyke', 'mantine', 'dragonite']), NO_HOOK = new Set(['bibarel', 'bidoof']);
/** what a species can never do, whatever else speaks for the place */
function wrongPlace(id, t) {
	const types = bat[id].types, wet = t.kind === 'water' || t.kind === 'fishing', has = l => l.some(x => t.tags.includes(x));
	if (t.kind === 'fishing' && (NO_HOOK.has(id) || (types.includes('Flying') && !TAKES_A_HOOK.has(id)))) return true;
	if (wet && SEA.has(id) && !has(SALT)) return true;
	if (wet && POND.has(id) && has(SALT) && !has(FRESH)) return true;
	if (wet && types.includes('Ice') && !has(['ice', 'snow', 'sea'])) return true;
	return (HOME[id] || '').split(' ').some(w => w[0] === '!' && (w[1] === '@' ? t.map.includes(w.slice(2)) : t.tags.includes(w.slice(1))));
}
// species whose home is plain from what they are: the tags to look for, '@' a part of a map's name, '~' it is met on the
// water, '!' never there
const HOME = {
	// fossils: old ground, or the sea they come from
	bastiodon: 'ruins cave', rampardos: 'ruins mountain !@CAVE_OF_ORIGIN', archeops: 'ruins mountain', carracosta: '~sea ~underwater', aurorus: 'ice', tyrantrum: 'ruins mountain desert',
	// the snow and the ice
	abomasnow: 'ice @SILVER_CAVE', weavile: 'ice @SILVER_CAVE', glaceon: 'ice', froslass: 'ice', frosmoth: 'ice', vanillish: 'ice', vanilluxe: 'ice', beartic: 'ice', avalugg: 'ice', cetitan: 'ice', arctibax: 'ice', baxcalibur: 'ice', crabominable: 'ice mountain',
	// the deep, the shore, the ponds
	lumineon: '~underwater ~sea', dragalge: '~underwater ~sea', clawitzer: '~underwater ~sea', jellicent: '~sea', golisopod: '~underwater ~sea', toxapex: '~underwater ~sea', palafin: '~sea', barraskewda: '~sea', wugtrio: '~beach', barbaracle: '~beach ~sea', gastrodon: '~beach', kilowattrel: '~sea beach sea', wattrel: '~sea beach sea', cramorant: '~sea beach sea',
	bibarel: '~river ~lake river lake', ducklett: '~lake lake ~river river !cave', floatzel: '~river', swanna: '~lake lake ~river river !cave', araquanid: '~lake', drednaw: '~lake ~river', palpitoad: '~lake ~river', seismitoad: '~lake ~river', empoleon: '~sea', prinplup: '~sea', primarina: '~sea', brionne: '~sea', greninja: '~river ~lake !city', frogadier: '~river ~lake',
	// the works
	magnezone: 'powerplant', electivire: 'powerplant', eelektrik: 'powerplant cave', eelektross: 'powerplant cave', klang: 'factory powerplant', klinklang: 'factory powerplant', charjabug: 'powerplant forest', vikavolt: 'powerplant forest', porygonz: '@ROUTE_7 powerplant factory', garbodor: 'factory city', revavroom: 'factory city', toxtricity: 'powerplant city', archaludon: 'factory powerplant mountain', copperajah: 'mountain field', heliolisk: 'desert field', bellibolt: 'lake river powerplant',
	// fire's mountains
	magmortar: 'volcano', volcarona: 'volcano mountain', salazzle: 'volcano', skeledirge: 'volcano', centiskorch: 'volcano', coalossal: 'volcano mountain', carkol: 'volcano mountain', darmanitan: 'desert volcano', armarouge: 'volcano ruins', ceruledge: 'volcano ruins ghost', scovillain: 'desert volcano field',
	// the desert
	hippowdon: '@SEVAULT desert', krokorok: 'desert @SEVAULT !ice', sandile: 'desert mountain !ice', espathra: '@SEVAULT @RUIN_VALLEY desert ruins !ice', krookodile: 'desert mountain', sandaconda: 'desert mountain', palossand: 'beach desert', mudsdale: 'desert field',
	// towers, ruins, graves
	chingling: 'tower @MT_PYRE', bronzong: 'ruins tower mountain', cofagrigus: 'ruins', golurk: 'ruins tower', beheeyem: 'ruins', polteageist: 'ruins', sinistcha: 'ruins forest', doublade: 'ruins tower ghost', aegislash: 'ruins tower ghost', gothitelle: 'city tower', gothorita: 'city tower', duosion: 'city ruins', reuniclus: 'city ruins', meowstic: 'city field', musharna: 'ruins field', drifblim: 'ghost sky', mismagius: 'ghost', dusknoir: 'ghost', lampent: 'ghost ruins', chandelure: 'ghost ruins', houndstone: 'ghost', gourgeist: 'ghost forest', trevenant: 'forest ghost', drakloak: 'ghost', dragapult: 'ghost', honchkrow: 'forest field', zoroark: 'forest',
	// the woods
	leafeon: 'forest', shiinotic: 'forest', amoonguss: 'forest', leavanny: 'forest', swadloon: 'forest', serperior: 'forest', servine: 'forest', decidueye: 'forest', dartrix: 'forest', rillaboom: 'forest', thwackey: 'forest', toedscruel: 'forest', grimmsnarl: 'forest', morgrem: 'forest', pangoro: 'forest mountain', grafaiai: 'forest', drapion: 'forest cave desert', toxicroak: 'swamp forest cave', orbeetle: 'forest field', galvantula: 'forest powerplant @UNION_CAVE @ROCK_TUNNEL', liepard: 'field city', hattrem: 'forest', hatterene: 'forest',
	// open country
	mabosstiff: 'city field', skuntank: 'field forest city', thievul: 'field forest city', diggersby: 'field meadow', greedent: 'forest field', bewear: 'forest', purugly: 'city field', watchog: 'field safari', gumshoos: 'field city',
	happiny: '@NATIONAL_PARK safari meadow', munchlax: '@ROUTE_38 @ROUTE16 field', lopunny: 'forest meadow', vivillon: 'meadow forest', vespiquen: 'meadow forest', florges: 'meadow', lilligant: 'meadow forest', cherrim: 'meadow field', ribombee: 'meadow', dachsbun: 'field city', maushold: 'field city', oinkologne: 'field meadow', dubwool: 'meadow field', gogoat: 'mountain field', sawsbuck: 'meadow forest', luxray: 'field mountain', luxio: 'field', herdier: 'field city', stoutland: 'field city', togekiss: 'field meadow sky', eldegoss: 'meadow field', dipplin: 'forest meadow', appletun: 'forest meadow', flapple: 'forest meadow',
	// the peaks and the caves
	gabite: 'cave mountain !ice !volcano', garchomp: 'cave mountain', gliscor: 'mountain cave', lucario: 'mountain cave', noivern: 'cave', swoobat: 'cave', hakamoo: 'mountain cave', kommoo: 'mountain cave', haxorus: 'cave mountain', fraxure: 'cave mountain', zweilous: 'cave', hydreigon: 'cave mountain', goodra: '@DRAGONS_DEN river lake', sliggoo: 'river lake', excadrill: 'cave', rhyperior: 'cave mountain', gigalith: 'cave mountain', boldore: 'cave mountain', naclstack: 'cave', garganacl: 'cave mountain', glimmora: 'cave', lycanroc: 'mountain', corviknight: 'mountain sky', corvisquire: 'field mountain', braviary: 'mountain field', mandibuzz: 'mountain desert', talonflame: 'mountain field volcano', mienshao: 'mountain', bisharp: '@ROUTE_22 @ROUTE_3 mountain', ferrothorn: 'cave !volcano !ice', tinkaton: 'mountain ruins', tinkatuff: 'mountain ruins', accelgor: 'forest meadow', escavalier: 'forest meadow', infernape: 'mountain volcano', conkeldurr: 'mountain cave', gurdurr: 'mountain cave', gallade: 'mountain field city',
};
// species met by night in the open; those of the caves and towers are there at any hour
const NIGHT_TYPES = new Set(['Ghost', 'Dark']);
const INDOORS = ['cave', 'tower', 'ruins', 'powerplant', 'underwater'];
const NOT_WANTED = new Set(['missingno']);   // not a creature of any land

// a steady number for a name, so ties fall the same way on every run
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0) / 4294967296; };

// ---------- the tables that can take a newcomer ----------
// one per map + kind (+ rod), with the levels its ordinary rows have
const MORE = {};
const tables = [];
const moreTaken = {};                                  // map|kind|rod -> { day, night } percent of its rolls asked for so far
const great = {};                                     // region + place -> the strong ones and the grown first partners it has
const living = {};                                    // region -> the species that have a place there
for (const [r, R] of Object.entries(REGIONS)) {
	living[r] = new Set();
	for (const [map, m] of Object.entries(R.maps)) {
		const groups = {};
		for (const row of ordinaryRows(map)) {
			(groups[row.kind + '|' + (row.rod || '')] ||= []).push(row);
			if (counts(R.maps, map, row.kind)) living[r].add(row.id);
		}
		for (const [k, rows] of Object.entries(groups)) {
			const [kind, rod] = k.split('|');
			if (!counts(R.maps, map, kind)) continue;
			tables.push({ region: r, map, kind, rod: +rod || 0, tags: m.tags, lo: Math.min(...rows.map(x => x.min)), hi: Math.max(...rows.map(x => x.max)), key: `${map}|${kind}|${rod}` });
		}
	}
}
const weight = (id, map) => WILD_FIRST_PARTNERS.has(bat[id].num) ? (FIRST_STEPS.has(map) ? 1 : 2) : bst(id) >= 570 ? 2 : bst(id) >= 500 ? 3 : 5;
// the rooms of one cave, the floors of one tower
const stem = map => map.replace(/_(B?\d+F|ROOMS?|ROOM\d+|\d+R|ENTRANCE|INSIDE|OUTSIDE|EXTERIOR|INNER|OUTER|SUMMIT|[A-Z]+_CHAMBER|(NORTH|SOUTH)?(EAST|WEST)?)(?=_|$).*$/, '');
const stage = id => { let n = 0; while (parent[id] && n < 5) { id = parent[id].from; n++; } return n; };
const grownPartner = id => WILD_FIRST_PARTNERS.has(bat[id].num) && stage(id) === 2;
const isGreat = id => bst(id) > 500 || grownPartner(id);
function put(r, map, kind, id, min, max, rod, time, w = weight(id, map)) {
	if (!hasPicture(id)) throw new Error('no picture: ' + id);
	const row = { id, min, max, w }; if (rod) row.rod = rod; if (time) row.time = time;
	((MORE[map] ||= {})[kind] ||= []).push(row);
	const o = moreTaken[`${map}|${kind}|${rod || ''}`] ||= { day: 0, night: 0 };
	if (time !== 'night') o.day += w; if (time !== 'day') o.night += w;
	if (o.day > MOST || o.night > MOST) throw new Error(`${map} ${kind}${rod || ''} is asked for more than ${MOST} in 100 (${o.day} by day, ${o.night} by night) with ${id}: give one of its own fewer places`);
	if (isGreat(id)) (great[r + stem(map)] ||= new Set()).add(id);
	if (REGIONS[r] && counts(REGIONS[r].maps, map, kind)) living[r].add(id);
}

// ---------- a. the natives ----------
for (const [r, R] of Object.entries(REGIONS)) for (const n of R.natives) {
	if (!bat[n.id] || isSpecial(n.id)) throw new Error(`${r}: ${n.id} is no species of the lists`);
	for (const p of n.places) put(r, p.map, p.kind, n.id, p.min, p.max, p.rod, p.time, p.w);
}

// ---------- how well a table suits a species ----------
const homeOf = id => (HOME[id] || '').split(' ').filter(Boolean);
function homeScore(id, t) {
	const wants = homeOf(id).filter(w => w[0] !== '!'); if (!wants.length) return null;
	let best = 0;
	wants.forEach((w, i) => {
		const wet = w[0] === '~', what = wet ? w.slice(1) : w;
		const hit = what[0] === '@' ? t.map.includes(what.slice(1)) : t.tags.includes(what);
		if (hit && wet === (t.kind === 'water' || t.kind === 'fishing')) best = Math.max(best, what[0] === '@' ? 7 : 5 - i * 0.5);
	});
	return best;
}
function landScore(id, t) {
	const types = bat[id].types, wet = t.kind === 'water' || t.kind === 'fishing', water = types.includes('Water');
	if (wrongPlace(id, t)) return 0;
	if (wet !== water) return 0;                                         // the water's own in the water, the rest on land
	for (const ty of types) if ((NEVER[ty] || []).some(tag => t.tags.includes(tag)) && !(ty === 'Fairy' && wet)) return 0;
	const each = types.map(ty => ty === 'Water' ? 3 : Math.max(0, ...t.tags.map(tag => SUITS[ty][tag] || 0)));
	if (wet) return 3 + (each.length > 1 ? Math.max(0, ...each.slice(types.indexOf('Water') === 0 ? 1 : 0)) * 0.25 : 0);
	const top = Math.max(...each); if (top < 1.5) return 0;
	return top * 0.7 + (each.reduce((a, b) => a + b, 0) / each.length) * 0.5;
}
// the levels it has there: [min, max], or null where the place is too low for it
function levelsAt(id, t) {
	const start = startLevel(id), strong = bst(id) > 500;
	if (start > t.hi + 3 || (strong && t.hi < 30)) return null;
	const wide = t.hi - t.lo > 12, own = Math.max(5, (bst(id) - 200) / 9);
	let min = Math.max(t.lo, Math.min(t.hi, start), strong ? 30 : 1);
	if (wide) min = Math.min(t.hi, Math.max(min, Math.min(t.hi - 6, Math.round(own))));
	const max = Math.min(t.hi, wide ? min + 8 : t.hi);
	return [min, Math.max(min, max)];
}
const timeAt = (id, t) => t.kind !== 'land' || t.tags.some(x => INDOORS.includes(x)) ? null : bat[id].types.some(x => NIGHT_TYPES.has(x)) ? 'night' : null;
const takenAt = (t, time) => { const o = moreTaken[t.key] || { day: 0, night: 0 }; return time === 'day' ? o.day : time === 'night' ? o.night : Math.max(o.day, o.night); };
// how long it would take to meet: a table few steps answer, or a small share of one, is a long walk
const longWalk = (id, t) => t.kind === 'fishing' || t.kind === 'rock_smash' ? 0 : Math.min(4, Math.max(0, 100 / (rollChance(t.map, t.kind) * weight(id, t.map)) - 1000) / 600);
/** the tables a species could live in, best first. keep: percent of the rolls to leave free there */
function options(id, where, time = timeAt, strict = true, keep = 0) {
	const out = [];
	for (const t of tables) {
		if (!where.includes(t.region)) continue;
		const lv = levelsAt(id, t); if (!lv) continue;
		if (wrongPlace(id, t) || MORE[t.map]?.[t.kind]?.some(x => x.id === id && (x.rod || 0) === t.rod)) continue;
		if (t.kind === 'rock_smash' && !bat[id].types.includes('Rock')) continue;   // what hides under a rock is of rock
		const home = homeScore(id, t), land = landScore(id, t);
		if (strict && home !== null ? !home : !land) continue;           // one with a HOME lives there and nowhere else...
		const tm = time(id, t), taken = takenAt(t, tm), full = t.region === 'JOHKANTO' ? MOST : FULL[t.kind];
		if (taken + weight(id, t.map) > full - keep) continue;
		const others = great[t.region + stem(t.map)] || new Set();
		if (strict && grownPartner(id) && [...others].filter(grownPartner).length >= 2) continue;   // two grown first partners to a cave
		const ideal = Math.max(startLevel(id) + 2, Math.min((bst(id) - 200) / 7, children[id] ? 45 : 70)), off = Math.abs((lv[0] + lv[1]) / 2 - ideal);
		const kin = parent[id] && living[t.region].has(parent[id].from) ? 1.2 : 0;
		const score = (home ?? 0) + land + kin - Math.min(8, off / 7) - 4 * (taken / full) ** 1.5 - longWalk(id, t) - (isGreat(id) && !others.has(id) ? 0.6 * others.size : 0) - (t.rod === 1 ? 0.6 : 0) + hash(id + t.key) * 0.6;
		out.push({ t, lv, tm, score });
	}
	if (!out.length && strict && HOME[id]) return options(id, where, time, false, keep);   // ...unless every such place is full or too low
	return out.sort((a, b) => b.score - a.score || (a.t.key < b.t.key ? -1 : 1));
}
const settle = (id, o) => put(o.t.region, o.t.map, o.t.kind, id, o.lv[0], o.lv[1], o.t.rod, o.tm);

// ---------- b. every canon species still without a place ----------
const inFour = id => FIRST_FOUR.some(r => living[r].has(id));
// one the ordinary tables hold at such odds that hardly anyone would ever see it counts as homeless too
const OUT_OF_REACH = 1500;                             // steps, for the easiest of its places at the best hour
function reach(id) {
	let best = Infinity;
	for (const r of FIRST_FOUR) for (const map of Object.keys(REGIONS[r].maps)) {
		if (MORE[map] && Object.values(MORE[map]).flat().some(x => x.id === id)) return 0;
		const all = ordinaryRows(map); if (!all.some(x => x.id === id)) continue;
		for (const x of all) if (x.id === id && counts(REGIONS[r].maps, map, x.kind)) {
			if (x.kind === 'fishing' || x.kind === 'rock_smash') return 0;
			for (const p of x.phase ? [x.phase] : PHASES) {
				const beside = all.filter(y => y.kind === x.kind && (!y.phase || y.phase === p)), sum = l => l.reduce((n, y) => n + y.w, 0);
				best = Math.min(best, sum(beside) / (sum(beside.filter(y => y.id === id)) * rollChance(map, x.kind)));
			}
		}
	}
	return best;
}
const homeless = CANON.filter(id => !inFour(id) || reach(id) > OUT_OF_REACH);
// whole lines, the hardest to house first; a line's first forms before what they grow into
const lineRootOf = id => { let n = 0; while (parent[id] && n++ < 5) id = parent[id].from; return id; };
const linesOf = list => { const by = {}; for (const id of list) (by[lineRootOf(id)] ||= []).push(id); return Object.values(by).map(l => l.sort((a, b) => stage(a) - stage(b) || (a < b ? -1 : 1))); };
const placedCanon = [];
// a rock is a place to find one, never the only place
function offTheRocks(id, all) { const o = all.find(x => x.t.kind !== 'rock_smash'); if (!o) throw new Error(id + ' has only rocks to live under'); settle(id, o); }
{
	const lines = linesOf(homeless).map(line => ({ line, tight: Math.min(...line.map(id => options(id, FIRST_FOUR, timeAt, true, FOR_A_FAKEMON).length)) })).sort((a, b) => a.tight - b.tight || (a.line[0] < b.line[0] ? -1 : 1));
	for (const { line } of lines) for (const id of line) {
		const all = options(id, FIRST_FOUR, timeAt, true, FOR_A_FAKEMON), best = all[0];
		if (!best) throw new Error('no home for ' + id);
		settle(id, best); placedCanon.push(id);
		if (best.t.kind === 'rock_smash') offTheRocks(id, all);
	}
	// a second home where another map suits it well and still has room
	for (const id of placedCanon) {
		const first = tables.filter(t => MORE[t.map]?.[t.kind]?.some(x => x.id === id)).map(t => t.map);
		const next = options(id, FIRST_FOUR, timeAt, true, 12).find(o => !first.includes(o.t.map) && o.score >= 2.5 && (!isGreat(id) || (great[o.t.region + stem(o.t.map)]?.size || 0) < 3));
		if (next) settle(id, next);
	}
}

// ---------- c. fakemon ----------
// the Gen-3 regions have a night list of fakemon already (gen_frem_night.mjs): theirs come by day
const fakeTime = (id, t) => (t.region === 'KANTO' || t.region === 'HOENN') && t.kind === 'land' ? 'day' : timeAt(id, t);
const fakemon = ids.filter(id => isFake(id) && clean(id) && hasPicture(id) && !legendaryGrade(id) && !NOT_WANTED.has(id));
const newcomers = { KANTO: 0, JOHTO: 0, HOENN: 0, JOHKANTO: 0 };
{
	const pool = fakemon.filter(id => !inFour(id));
	const lines = linesOf(pool).map(line => ({ line, kin: rootKin(line), tie: hash(line[0]) }))
		.sort((a, b) => (b.kin ? 1 : 0) - (a.kin ? 1 : 0) || b.line.length - a.line.length || a.tie - b.tie);
	function rootKin(line) {                              // a line that is half here already is finished where it lives
		const root = lineRootOf(line[0]);
		return ['KANTO', 'HOENN', 'JOHTO', 'JOHKANTO'].find(r => [...living[r]].some(x => isFake(x) && lineRootOf(x) === root)) || null;
	}
	for (const { line, kin } of lines) {
		const open = kin ? [kin] : FIRST_FOUR.filter(r => newcomers[r] < FAKEMON_WANTED[r]);
		let best = null;
		for (const r of open) {
			let score = 0, homes = 0;
			for (const id of line) { const [o] = options(id, [r], fakeTime); if (o) { score += o.score; homes++; } }
			score = score / line.length - 9 * newcomers[r] / FAKEMON_WANTED[r] - (homes < line.length ? 1.5 : 0);
			if (homes && (!best || score > best.score)) best = { r, score };
		}
		if (!best) continue;
		for (const id of line) {
			// too grown for the region's levels: JOHKANTO, three years on, has room for it
			const all = [options(id, [best.r], fakeTime), options(id, ['JOHKANTO'], fakeTime), options(id, FIRST_FOUR, fakeTime)].find(x => x.some(o => o.t.kind !== 'rock_smash'));
			if (all) { settle(id, all[0]); newcomers[all[0].t.region]++; if (all[0].t.kind === 'rock_smash') offTheRocks(id, all); }
		}
	}
}
// KANTO's first grass and first caves have nothing new so far, their levels being too low for most: three small guests each,
// one of them of the night
let guests = 0;
{
	const FIRST_PLACES = /^MAP_(ROUTE(1|2|3|22)|MT_MOON_(1F|B1F|B2F)|POKEMON_TOWER_[3-7]F)$/;
	const tallest = id => Math.max(bst(id), ...(children[id] || []).map(x => tallest(x)));
	const NIGHT_FOLK = new Set(['Ghost', 'Dark']), small = CANON.filter(id => stage(id) === 0 && children[id] && bst(id) <= 360 && bat[id].num > 151 && !WILD_FIRST_PARTNERS.has(bat[id].num) && tallest(id) < 600);   // (no LARVITAR or DREEPY this early)
	const NIGHT_BIRDS = new Set(['hoothoot', 'spinarak', 'nincada', 'noibat', 'shinx', 'blipbug', 'cutiefly', 'nickit']);
	const uses = {}; for (const k of Object.values(MORE)) for (const s of Object.values(k).flat()) uses[s.id] = (uses[s.id] || 0) + 1;
	const byNight = id => NIGHT_BIRDS.has(id) || bat[id].types.some(x => NIGHT_FOLK.has(x));
	const here = tables.filter(t => t.kind === 'land' && FIRST_PLACES.test(t.map)).sort((a, b) => (a.map < b.map ? -1 : 1));
	const rowsAt = (t, night) => (MORE[t.map]?.land || []).filter(x => !x.time || (x.time === 'night') === night).length;
	const bring = (t, who, time) => {
		const best = small.filter(who).map(id => ({ id, o: options(id, ['KANTO'], () => time, true, FOR_A_FAKEMON).find(o => o.t === t) })).filter(x => x.o)
			.map(x => ({ ...x, score: x.o.score - 1.5 * (uses[x.id] || 0) - (here.some(q => q !== t && stem(q.map) === stem(t.map) && MORE[q.map]?.land?.some(y => y.id === x.id)) ? 2 : 0) })).sort((a, b) => b.score - a.score || (a.id < b.id ? -1 : 1))[0];
		if (!best) return false;
		settle(best.id, best.o); uses[best.id] = (uses[best.id] || 0) + 1; guests++; return true;
	};
	for (const t of here) {
		const dark = t.tags.some(x => INDOORS.includes(x));
		if (!dark && !(MORE[t.map]?.land || []).some(x => x.time === 'night')) bring(t, byNight, 'night');
		while (rowsAt(t, false) < 3 && bring(t, id => dark || !byNight(id), dark ? null : 'day'));
		while (rowsAt(t, true) < 3 && bring(t, byNight, dark ? null : 'night'));
	}
}
// SINNOH holds its fakemon back until its Champion (encounters_sinnoh_postgame.js). Some are met before that, each on the
// very map it lives on afterwards, one to a map. Not on the maps only a Champion reaches.
const AFTER_THE_CROWN = /ROUTE22[4-9]|ROUTE230|STARK_MOUNTAIN|RESORT_AREA|SNOWPOINT_TEMPLE|TURNBACK|SENDOFF|ARTISAN|SINNOH_VICTORY_ROAD_(1F_ROOM|B1F)/;
let early = 0;
{
	const seen = new Set(), used = new Set(), offers = [];
	for (const t of tables) {
		if (t.region !== 'SINNOH' || AFTER_THE_CROWN.test(t.map)) continue;
		for (const s of SINNOH_POSTGAME[t.map]?.[t.kind] || []) {
			if (!fakemon.includes(s.id) || wrongPlace(s.id, t)) continue;
			const lv = levelsAt(s.id, t); if (!lv || lv[0] < startLevel(s.id)) continue;
			offers.push({ t, lv, tm: null, id: s.id, score: Math.abs((lv[0] + lv[1]) / 2 - Math.max(startLevel(s.id), Math.min((bst(s.id) - 200) / 7, 45))) + hash(s.id + t.key) * 4 });
		}
	}
	offers.sort((a, b) => a.score - b.score || (a.t.key + a.id < b.t.key + b.id ? -1 : 1));
	for (const o of offers) {
		if (early >= SINNOH_EARLY) break;
		if (seen.has(o.id) || used.has(o.t.map)) continue;
		seen.add(o.id); used.add(o.t.map); settle(o.id, o); early++;
	}
}

// ---------- d. a fakemon everywhere ----------
// Whatever is still without one gets one, by the same land, types and levels; the same fakemon may live in many places, and
// neighbouring rooms like to share theirs.
const bareFilled = {};                                // region -> rows added here
{
	// a map no region file describes goes by its name
	const NAMED = [[/CAVE|TUNNEL|MOUNT|MOON|CHASM|PASSAGE|SEWERS/, 'cave'], [/MOUNTAIN|VICTORY_ROAD/, 'mountain'], [/FOREST|GROVE|WOODS|LOSTLORN/, 'forest'], [/DESERT|RELIC/, 'desert'], [/RUINS|CASTLE|RELIC/, 'ruins'], [/TOWER/, 'tower'], [/REVERSAL|VOLCANO/, 'volcano'], [/HOUSE|CELESTIAL|DREAMYARD/, 'ghost'], [/CHARGESTONE|P2_LAB|COMPLEX/, 'powerplant'], [/CITY|TOWN|PORT|FERRY|BRIDGE|TUBE/, 'city'], [/MOOR/, 'swamp'], [/PARK|RANCH/, 'meadow'], [/ROUTE|OUTSKIRT|OUTSIDE/, 'field']];
	const home = map => Object.values(REGIONS).find(R => R.maps[map])?.maps[map].tags;
	const tagsOf = map => { const t = home(map) || NAMED.filter(([re]) => re.test(map)).map(([, tag]) => tag); return t.length ? t : ['field']; };
	const fits = {                                    // what is met in each way
		land: (id, t) => landScore(id, t),
		water: (id, t) => landScore(id, t), fishing: (id, t) => landScore(id, t),
		rock_smash: id => bat[id].types.includes('Rock') ? 4 : bat[id].types.some(x => x === 'Ground' || x === 'Fighting') ? 3 : 0,
		headbutt: id => bat[id].types.includes('Water') ? 0 : bat[id].types.some(x => x === 'Bug' || x === 'Grass') ? 4 : bat[id].types.includes('Flying') ? 3 : 0,
		bug_contest: id => bat[id].types.includes('Bug') ? 4 : 0,
	};
	const dealtRows = Object.fromEntries(WILD_MAPS.map(m => [m, [ordinaryRows(m, false), ordinaryRows(m, true)]]));
	const has = (map, kind, phase) => (dealtRows[map] || []).every(rows => rows.some(x => x.kind === kind && isFake(x.id) && (!x.phase || x.phase === phase)))
		&& dealtRows[map] || (MORE[map]?.[kind] || []).some(x => isFake(x.id) && (!x.time || (x.time === 'night') === (phase === 'night')));
	const places = [];
	for (const map of [...new Set([...WILD_MAPS, ...Object.keys(TREE_DROPS), BUG_CONTEST.map])].sort()) {
		const at = {};                                  // way -> the tables it can stand in (a rod each)
		for (const x of (dealtRows[map] || []).flat()) { const k = x.kind + '|' + (x.rod || 0), t = (at[x.kind] ||= {})[k] ||= { map, kind: x.kind, rod: x.rod || 0, lo: 100, hi: 0 }; t.lo = Math.min(t.lo, x.min); t.hi = Math.max(t.hi, x.max); }
		// SINNOH's levels climb after its Champion: a newcomer keeps to those of before
		for (const l of Object.values(at)) for (const t of Object.values(l)) { const now = dealtRows[map][0].filter(x => x.kind === t.kind && (x.rod || 0) === t.rod); if (now.length) { t.lo = Math.min(...now.map(x => x.min)); t.hi = Math.max(...now.map(x => x.max)); } }
		const trees = TREE_DROPS[map] && [...TREE_DROPS[map].common, ...TREE_DROPS[map].rare].map(x => x[2]);
		if (trees) at.headbutt = [{ map, kind: 'headbutt', rod: 0, lo: Math.min(...trees), hi: Math.max(...trees) }];
		if (map === BUG_CONTEST.map) at.bug_contest = [{ map, kind: 'bug_contest', rod: 0, lo: BUG_CONTEST.lo, hi: BUG_CONTEST.hi }];
		const r = Object.keys(REGIONS).find(q => REGIONS[q].maps[map]) || wildRegion(map), tags = tagsOf(map);
		for (const [kind, l] of Object.entries(at)) places.push({ r, map, kind, tables: Object.values(l).map(t => ({ ...t, region: r, tags, key: `${map}|${kind}|${t.rod || ''}` })) });
	}
	const uses = {}, lives = {};
	const note = (r, map, id) => { const u = uses[r] ||= {}; u[id] = (u[id] || 0) + 1; ((lives[r + stem(map)] ||= new Set())).add(id); };
	for (const [map, k] of Object.entries(MORE)) for (const s of Object.values(k).flat()) if (isFake(s.id)) note(places.find(p => p.map === map).r, map, s.id);
	const pool = fakemon.filter(id => !isSpecial(id));
	for (const { r, map, kind, tables: here } of places) {
		const bare = PHASES.filter(p => !has(map, kind, p)); if (!bare.length) continue;
		const time = kind !== 'land' || bare.length === 3 ? null : bare.length === 1 && bare[0] === 'night' ? 'night' : bare.includes('night') ? null : 'day';
		let best = null;
		for (const loose of [false, true]) {              // (loose: no type here suits the land, so any that may be there)
			for (const t of here) for (const id of pool) {
				const lv = levelsAt(id, t); if (!lv || wrongPlace(id, t) || (MORE[map]?.[kind] || []).some(x => x.id === id) || takenAt(t, time) + weight(id, map) > MOST) continue;
				let score = fits[kind](id, t);
				if (!score && loose) score = kind === 'land' && !bat[id].types.includes('Water') && !bat[id].types.some(ty => (NEVER[ty] || []).some(tag => t.tags.includes(tag))) ? 0.5 : 0;
				if (!score) continue;
				const ideal = Math.max(startLevel(id) + 2, Math.min((bst(id) - 200) / 7, children[id] ? 45 : 70)), off = Math.abs((lv[0] + lv[1]) / 2 - ideal);
				score += (lives[r + stem(map)]?.has(id) ? 2 : 0) + (living[r]?.has(id) ? 1 : 0)
					+ (SINNOH_POSTGAME[map]?.[kind]?.some(x => x.id === id) ? 3 : 0) - Math.min(8, off / 7) - 0.6 * (uses[r]?.[id] || 0) - (t.rod === 1 ? 0.6 : 0) + hash(id + t.key) * 0.6;
				if (!best || score > best.score || (score === best.score && id < best.id)) best = { id, t, lv, score };
			}
			if (best) break;
		}
		if (!best) throw new Error(`no fakemon for ${map} ${kind}`);
		put(r, map, kind, best.id, best.lv[0], best.lv[1], best.t.rod, time); note(r, map, best.id);
		bareFilled[r] = (bareFilled[r] || 0) + 1;
	}
}

// ---------- write ----------
// (moved down, an evolved form still starts where it evolves)
const low = (s, d) => d < 0 ? Math.min(s.max + d, Math.max(s.min + d, startLevel(s.id))) : s.min + d;
const row = (s, d) => `{id:'${s.id}',min:${low(s, d)},max:${s.max + d},w:${s.w}${s.rod ? `,rod:${s.rod}` : ''}${s.time ? `,time:'${s.time}'` : ''}}`;
const KINDS = ['land', 'water', 'fishing', 'rock_smash', 'headbutt', 'bug_contest'];
const body = Object.keys(MORE).sort().map(map => `\t'${map}': {\n${KINDS.filter(k => MORE[map][k]).map(k => `\t\t${k}: [${MORE[map][k].map(s => row(s, moved(map, k))).join(',')}],`).join('\n')}\n\t},`).join('\n');
const text = `// encounters_more.js — GENERATED by tools/gen_wilds.mjs from tools/wilds/*.json and the game's tables; do not edit by hand.
//
// The rarer POKeMON of each place, beside its ordinary tables: the region's own species those tables leave out, every
// other canon species that is not a legendary, and fakemon, at least one in every place. encounters.js
// gives a share of a place's rolls to the rows that fit the hour (time: 'day' is morning too) and the rod (moreShare there); the ordinary tables keep the rest.
// w is the percent of the place's rolls a row asks for. The list is kept honest by tests/wild_lists_test.mjs.
export const MORE = {
${body}
};
`;
const rows = Object.values(MORE).flatMap(k => Object.values(k).flat());
console.log(`encounters_more: ${Object.keys(MORE).length} maps, ${rows.length} rows; canon homed by the land: ${homeless.length}; new fakemon ${JSON.stringify(newcomers)}, SINNOH before its Champion ${early}; small guests ${guests}`);
console.log(`the first four: canon ${CANON.filter(inFour).length} of ${CANON.length}, fakemon ${ids.filter(id => isFake(id) && inFour(id)).length}; ` + Object.entries(living).map(([r, s]) => `${r} ${[...s].filter(id => !isFake(id)).length}+${[...s].filter(isFake).length}`).join(', '));
console.log('a fakemon where a place had none: ' + Object.entries(bareFilled).map(([r, n]) => `${r} ${n}`).join(', '));
if (process.argv.includes('--detail')) for (const id of [...placedCanon, ...fakemon]) {
	const at = Object.entries(MORE).flatMap(([m, k]) => Object.entries(k).flatMap(([kind, l]) => l.filter(x => x.id === id).map(x => `${m.replace('MAP_', '')}/${kind}${x.rod || ''} ${x.min}-${x.max}${x.time ? ' ' + x.time : ''}`)));
	if (at.length) console.log(`  ${id} (${bat[id].types.join('/')} ${bst(id)} from ${startLevel(id)}): ${at.join(', ')}`);
}
const now = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8').replace(/\r\n/g, '\n') : '';
if (process.argv.includes('--check')) {
	console.log(now === text ? 'overworld/encounters_more.js is up to date' : 'overworld/encounters_more.js is OUT OF DATE: run node tools/gen_wilds.mjs --write');
	process.exit(now === text ? 0 : 1);
}
if (process.argv.includes('--write')) { fs.writeFileSync(OUT, text); console.log('wrote overworld/encounters_more.js'); }
else console.log('(dry run: pass --write)');
