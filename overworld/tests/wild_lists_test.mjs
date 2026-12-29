// wild_lists_test.mjs — the owner's rule about the wild: every canon species that is not a legendary can be CAUGHT in
// the first four regions, with at least 350 fakemon; what belongs to a region is caught in that region, where its games
// keep it; fakemon live in every region; and no place with wild POKéMON, on any map of any region, is without a fakemon
// (HOENN2 aside: that copy of HOENN is kept for its own builder). And caught means in a sitting, not after ten thousand steps.
//
// "Caught" means met by walking, surfing, a rod or Rock Smash. Evolving, breeding, gifts, trades and the rift do not
// count. Nothing here reads the tables by itself: every list is what Encounters.pick() and fish() really deal, taken by
// driving them with a stubbed random, so a table the game never reaches does not count either.
//
// A NEW REGION is one row in REGIONS below plus tools/wilds/<REGION>.json (its maps, and its hand-checked natives). The
// fakemon of every map need nothing at all: when that check fails, run node tools/gen_wilds.mjs --write.
//
// Standalone (node only — no browser needed):
//   node overworld/tests/wild_lists_test.mjs
import * as Clock from '../clock.js';
import { crown, isChampion } from '../badges.js';
import { Encounters, MORE_MAX, encounterChance, moreRows, moreShare } from '../encounters.js';
import { MORE } from '../encounters_more.js';
import { BUG_CONTEST, CANON, TREE_DROPS, WILD_MAPS, bat, enc, bst, hasPicture, isFake, isSpecial, region, wildRegion, startLevel, PHASES } from '../../tools/wilds/lib.mjs';

// own: the national numbers that must be caught in that very region; fakemon: the least different ones there;
// first: one of the four regions that hold everything together (the owner's rule)
const REGIONS = {
	KANTO: { own: [1, 151], fakemon: 86, first: true },
	JOHTO: { own: [152, 251], fakemon: 90, first: true },
	HOENN: { own: [252, 386], fakemon: 124, first: true },
	JOHKANTO: { own: [1, 151], fakemon: 90, first: true },
	SINNOH: { own: [387, 493], fakemon: 40 },      // before its Champion; hundreds more after
	UNOVA: { own: [494, 649], fakemon: 40 },
};
const FAKEMON_FIRST_FOUR = 350;

// faithful places, from the games themselves (region: species -> map, kind if it is not the grass or the floor, rod)
const PINNED = {
	KANTO: 'pikachu VIRIDIAN_FOREST, clefairy MT_MOON_1F, zubat MT_MOON_1F, bellsprout ROUTE24, sandshrew ROUTE4, vulpix ROUTE7, farfetchd ROUTE12, diglett DIGLETTS_CAVE_B1F, cubone POKEMON_TOWER_4F, pinsir SAFARI_ZONE_CENTER, tauros SAFARI_ZONE_WEST, chansey SAFARI_ZONE_CENTER, electabuzz POWER_PLANT, voltorb POWER_PLANT, slowpoke SEAFOAM_ISLANDS_1F, grimer POKEMON_MANSION_1F, magmar MT_EMBER_EXTERIOR, dratini SAFARI_ZONE_CENTER fishing 3',
	JOHTO: 'sudowoodo ROUTE_36, mareep ROUTE_32, qwilfish ROUTE_32 fishing 2, remoraid ROUTE_44 fishing 2, girafarig ROUTE_43, heracross ROUTE_44, aipom ROUTE_33, pineco ILEX_FOREST, corsola CIANWOOD_CITY fishing 3, gligar ROUTE_45, phanpy ROUTE_45, skarmory ROUTE_45, houndour ROUTE_45, smeargle RUINS_OF_ALPH_OUTSIDE, dunsparce DARK_CAVE_VIOLET_ENTRANCE, shuckle DARK_CAVE_VIOLET_ENTRANCE, miltank ROUTE_39, yanma ROUTE_35, swinub ICE_PATH_1F, mantine ROUTE_41 water',
	HOENN: 'feebas ROUTE119 fishing 1, ralts ROUTE102, surskit ROUTE102, lotad ROUTE102, sableye GRANITE_CAVE_B1F, absol ROUTE120, zangoose ROUTE114, seviper ROUTE114, lunatone METEOR_FALLS_1F_1R, solrock METEOR_FALLS_1F_1R, bagon METEOR_FALLS_B1F_2R, trapinch ROUTE111, roselia ROUTE117, meditite MT_PYRE_EXTERIOR, shuppet MT_PYRE_1F, spoink JAGGED_PASS, tropius ROUTE119, snorunt SHOAL_CAVE_LOW_TIDE_ICE_ROOM, relicanth UNDERWATER_ROUTE124 water, clamperl UNDERWATER_ROUTE126 water',
	JOHKANTO: 'farfetchd JOHKANTO_ROUTE_13, chansey JOHKANTO_ROUTE_15, kangaskhan JOHKANTO_ROCK_TUNNEL_B1F, electabuzz JOHKANTO_ROUTE_10_NORTH, growlithe JOHKANTO_ROUTE_8, ponyta JOHKANTO_ROUTE_22, snorlax JOHKANTO_ROUTE_11, diglett DIGLETTS_CAVE, zubat MOUNT_MOON, clefairy JOHKANTO_ROUTE_3, gastly JOHKANTO_ROUTE_8, pikachu JOHKANTO_ROUTE_2',
	SINNOH: 'carnivine SINNOH_GREAT_MARSH, skorupi SINNOH_GREAT_MARSH, croagunk SINNOH_ROUTE212_SOUTH, spiritomb SINNOH_ROUTE209, drifloon SINNOH_VALLEY_WINDWORKS, riolu SINNOH_IRON_ISLAND_B2F_LEFT, rotom SINNOH_OLD_CHATEAU_2F, gible SINNOH_WAYWARD_CAVE_B1F, burmy SINNOH_ETERNA_FOREST, combee SINNOH_ROUTE208, happiny SINNOH_TROPHY_GARDEN, glameow SINNOH_ROUTE218, froslass SINNOH_ROUTE216, snover SINNOH_ROUTE216, turtwig SINNOH_LAKE_VERITY',
	UNOVA: 'klink UNOVA_CHARGESTONE_CAVE_1F, tynamo UNOVA_CHARGESTONE_CAVE_B1F, litwick UNOVA_CELESTIAL_TOWER, elgyem UNOVA_CELESTIAL_TOWER, sandile UNOVA_DESERT_RESORT, yamask UNOVA_RELIC_CASTLE_1F, volcarona UNOVA_RELIC_CASTLE_B4F, munna UNOVA_DREAMYARD, pansage UNOVA_LOSTLORN_FOREST, zorua UNOVA_LOSTLORN_FOREST, petilil UNOVA_PINWHEEL_FOREST, trubbish UNOVA_CASTELIA_SEWERS, axew UNOVA_MISTRALTON_CAVE_1F, druddigon UNOVA_DRAGONSPIRAL_TOWER_1F, golurk UNOVA_DRAGONSPIRAL_TOWER_2F, alomomola UNOVA_ROUTE_17 water, bouffalant UNOVA_ROUTE_18, minccino UNOVA_ROUTE_5, cryogonal UNOVA_TWIST_MOUNTAIN_1F, stunfisk UNOVA_MOOR_OF_ICIRRUS, braviary UNOVA_ROUTE_11, deino UNOVA_VICTORY_ROAD_CAVE_1F',
};
// a species under its own rule, with the reason
const STRONG_BUT_SLOW = new Set(['shuckle']);   // base stats of 505, all of them defence: DARK CAVE at Lv4, as in HEARTGOLD

// the open sea's own fakemon, and the birds that do take a hook
const OF_THE_SEA = new Set('titanice glaslug glavinug sharfin sharkaic thrashark sandray corsoreef frynai saidine daikatuna starphin dolphure moreel selkid syrentide naviathan tubjaw tubareel ripwreck sealord'.split(' '));
const ON_A_HOOK = new Set(['gyarados', 'mantyke', 'mantine', 'dragonite']);
// how long anyone may have to look for one, at its best place and hour: a region's own species, and everybody else's best in the four
const LOOK = { land: 1000, water: 1000, fishing: 100, rock_smash: 40 }, LOOK_ELSEWHERE = { land: 1500, water: 1500, fishing: 170 };

let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); } };

// ---------- what the game deals ----------
const E = new Encounters(); E.data = enc;
const realRandom = Math.random;
const withRandom = (fn, body) => { Math.random = fn; try { return body(); } finally { Math.random = realRandom; } };
let dealt = null;                                    // the rows weightedPick was handed
const weighted = E.weightedPick;
E.weightedPick = function (slots, ...rest) { dealt = slots; return weighted.call(this, slots, ...rest); };
const KINDS = ['land', 'water', 'fishing', 'rock_smash'];
/** the ordinary and the rarer rows of one place, hour and rod */
function deals(map, kind, phase, rod) {
	const more = moreRows(map, kind, phase, rod);
	let usual;
	if (kind === 'fishing') {                          // (fish() picks inside its own band: walk the band)
		const at = {};
		for (let r = 0; r < 200; r++) { let first = more.length > 0; const hit = withRandom(() => { if (first) { first = false; return 0.9999; } return r / 200; }, () => E.fish(map, rod)); if (hit) { const o = at[hit.id] ||= { id: hit.id, min: 100, max: 0 }; o.min = Math.min(o.min, hit.level); o.max = Math.max(o.max, hit.level); } }
		usual = Object.values(at);
	} else { dealt = null; const hit = withRandom(() => 0.9999, () => E.pick(map, kind, phase)); usual = hit && dealt ? dealt : []; }
	return { more, usual };
}

const places = {};                                   // region -> id -> [{ map, kind, rod, phase, min, max, rare, sure }]
const mapsOf = {};
const crowded = [], noTable = [], silent = [], greedy = [];
const quickest = {};                                 // region -> id -> kind -> steps (or casts, or rocks) for one, on average
for (const r of Object.keys(REGIONS)) {
	const R = region(r); mapsOf[r] = R.maps; places[r] = {};
	for (const map of Object.keys(R.maps)) for (const kind of KINDS) for (const phase of PHASES) for (const rod of kind === 'fishing' ? [1, 2, 3] : [0]) {
		if (kind === 'fishing' && phase !== 'day') continue;
		const { more, usual } = deals(map, kind, phase, rod), sure = !R.maps[map].limited && !R.maps[map].closed?.[kind];
		if (more.length && !usual.length) noTable.push(`${map} ${kind}${rod || ''}`);
		if (more.length) {
			// the first roll under the share brings a rarer one, and the game deals exactly these rows
			const got = withRandom(() => 0, () => kind === 'fishing' ? E.fish(map, rod) : E.pick(map, kind, phase));
			if (!got || got.id !== more[0].id) silent.push(`${map} ${kind}${rod || ''} ${phase}`);
			const asked = more.reduce((n, s) => n + s.w, 0); if (asked > MORE_MAX * 100 + 1e-9) greedy.push(`${map} ${kind}${rod || ''} ${phase} ${asked}`);
			if (more.length > 15) crowded.push(`${map} ${kind} ${more.length}`);
		}
		if (sure) {                                        // (fish() rows come without weights: a rod's usual ones are no trouble to find)
			const g = enc[map]?.[kind], any = kind === 'fishing' ? 0.6 : encounterChance(map, g?.rate ?? 25, !g || !!g.raw), share = more.length ? moreShare(more) : 0;
			const q = quickest[r] ||= {}, odds = {};         // (one that is on both lists has both chances)
			for (const [l, part] of [[usual, 1 - share], [more, share]]) { const all = l.reduce((n, s) => n + (s.w ?? 1), 0); for (const s of l) odds[s.id] = (odds[s.id] || 0) + part * (s.w ?? 1) / all; }
			for (const [id, p] of Object.entries(odds)) if (p > 0) { const o = q[id] ||= {}; o[kind] = Math.min(o[kind] ?? Infinity, 1 / (any * p)); }
		}
		for (const [rows, rare] of [[usual, false], [more, true]]) for (const s of rows) (places[r][s.id] ||= []).push({ map, kind, rod, phase, min: s.min, max: s.max, rare, sure });
	}
}
const caught = (r, id) => (places[r][id] || []).some(p => p.sure);
const firstFour = Object.keys(REGIONS).filter(r => REGIONS[r].first);
const inFirst = id => firstFour.some(r => caught(r, id));

// ---------- the owner's counts ----------
console.log(`# ${CANON.length} canon species are neither legendary, mythical, Ultra Beast nor Paradox`);
const missing = CANON.filter(id => !inFirst(id));
A(missing.length === 0, `all ${CANON.length} of them are caught in ${firstFour.join(', ')} (${CANON.length - missing.length})`, `${missing.length} missing: ${missing.slice(0, 40).join(' ')}`);
const fakes = Object.keys(bat).filter(id => !id.startsWith('_') && isFake(id) && inFirst(id));
A(fakes.length >= FAKEMON_FIRST_FOUR, `at least ${FAKEMON_FIRST_FOUR} different fakemon there (${fakes.length})`, String(fakes.length));
for (const [r, want] of Object.entries(REGIONS)) {
	const own = CANON.filter(id => bat[id].num >= want.own[0] && bat[id].num <= want.own[1]), away = own.filter(id => !caught(r, id));
	const all = Object.keys(places[r]).filter(id => caught(r, id));
	A(away.length === 0, `${r}: its own species are all caught there (${own.length - away.length} of ${own.length}; ${all.filter(id => !isFake(id)).length} canon species in all)`, `${away.length}: ${away.slice(0, 30).join(' ')}`);
	const here = all.filter(isFake).length;
	A(here >= want.fakemon, `${r}: at least ${want.fakemon} fakemon live there (${here})`, String(here));
}

// ---------- and found in a reasonable time ----------
const within = (o, most) => !!o && Object.entries(o).some(([k, n]) => n <= (most[k] ?? 0) + 0.5), sayLook = o => Object.entries(o || {}).map(([k, n]) => `${Math.round(n)} ${k}`).join(' / ');
for (const [r, want] of Object.entries(REGIONS)) {
	const slow = CANON.filter(id => bat[id].num >= want.own[0] && bat[id].num <= want.own[1] && !within(quickest[r]?.[id], LOOK));
	A(!slow.length, `${r}: each of its own is met within ${LOOK.land} steps, ${LOOK.fishing} casts or ${LOOK.rock_smash} rocks, on average`, slow.map(id => `${id} ${sayLook(quickest[r]?.[id])}`));
}
{
	const slow = CANON.filter(id => !firstFour.some(r => within(quickest[r]?.[id], LOOK_ELSEWHERE)) && !firstFour.some(r => bat[id].num >= REGIONS[r].own[0] && bat[id].num <= REGIONS[r].own[1]));
	A(!slow.length, `everyone else somewhere in the four within ${LOOK_ELSEWHERE.land} steps or ${LOOK_ELSEWHERE.fishing} casts, and never only under a rock`, slow.map(id => id + ' ' + firstFour.map(r => sayLook(quickest[r]?.[id])).filter(Boolean).join(' | ')));
}

// ---------- the places the games gave them ----------
let pins = 0; const astray = [];
for (const [r, list] of Object.entries(PINNED)) for (const p of list.split(', ')) {
	const [id, map, kind = 'land', rod] = p.split(' '); pins++;
	if (!(places[r][id] || []).some(x => x.map === 'MAP_' + map && x.kind === kind && (!rod || x.rod === +rod))) astray.push(`${r}: ${p}`);
}
A(pins >= 60 && !astray.length, `${pins} species are where their games keep them`, astray);

// ---------- the rarer rows are well made ----------
const rows = Object.entries(MORE).flatMap(([map, t]) => Object.entries(t).flatMap(([kind, l]) => l.map(s => ({ map, kind, ...s }))));
const say = l => l.map(s => `${s.map} ${s.kind} ${s.id} ${s.min}-${s.max}`);
const known = new Set(Object.values(mapsOf).flatMap(m => Object.keys(m))), wild = new Set(WILD_MAPS);
const real = s => KINDS.includes(s.kind) ? wild.has(s.map) : s.kind === 'headbutt' ? !!TREE_DROPS[s.map] : s.kind === 'bug_contest' && s.map === BUG_CONTEST.map;
A(rows.length > 0 && rows.every(real), `every one of the ${rows.length} rarer rows is on a map with wild POKéMON of that kind`, say(rows.filter(s => !real(s))));
A(!noTable.length, 'each stands beside an ordinary table of its map, its kind and its rod', noTable);
A(!silent.length, 'and the game deals it (pick and fish)', silent);
A(rows.every(s => s.min >= 1 && s.min <= s.max && s.w > 0 && s.w <= 5 && (s.kind === 'fishing') === !!s.rod && [undefined, 'day', 'night'].includes(s.time)), 'levels, weights, rods and hours are sound', say(rows.filter(s => !(s.min >= 1 && s.min <= s.max && s.w > 0 && s.w <= 5 && (s.kind === 'fishing') === !!s.rod))));
const twice = rows.filter((s, i) => rows.findIndex(q => q.map === s.map && q.kind === s.kind && q.id === s.id && q.rod === s.rod && q.time === s.time) !== i);
A(!twice.length, 'none is written twice', say(twice));
const bare = rows.filter(s => !bat[s.id] || !hasPicture(s.id));
A(!bare.length, 'each has a picture', say(bare));
const grand = rows.filter(s => bat[s.id] && isSpecial(s.id));
A(!grand.length, 'no legendary, mythical, Ultra Beast or Paradox species is among them', say(grand));
const young = rows.filter(s => bat[s.id] && s.min < startLevel(s.id) - 3);
A(!young.length, 'no evolved form is met more than three levels before it evolves', say(young));
const strong = rows.filter(s => bat[s.id] && bst(s.id) > 500 && s.min < 30 && !STRONG_BUT_SLOW.has(s.id));
A(!strong.length, 'nothing with base stats over 500 is met below Lv30', say(strong));
const tagsAt = map => Object.values(mapsOf).find(m => m[map])?.[map].tags;
const dry = rows.filter(s => OF_THE_SEA.has(s.id) && s.kind !== 'land' && tagsAt(s.map) && !['sea', 'beach', 'underwater'].some(t => tagsAt(s.map).includes(t)));
A(!dry.length, "the sea's own are met at sea, not in ponds or rivers", say(dry));
const hooked = rows.filter(s => s.kind === 'fishing' && bat[s.id].types.includes('Flying') && !ON_A_HOOK.has(s.id));
A(!hooked.length, 'no bird hangs on a rod', say(hooked));
const kept = rows.filter(s => s.map.startsWith('MAP_HOENN2_'));
// (HOENN2 is no region of this test: it is reserved for another person to build, so nothing is put there)
A(!kept.length, 'HOENN2 is left to its own builder', say(kept));
// a flooded lake, a cave that shuts: never the one place a species has
const onlyLimited = [], elsewhere = new Set(rows.filter(s => !known.has(s.map)).map(s => s.id));
for (const id of new Set(rows.map(s => s.id))) if (!elsewhere.has(id)) if (!Object.keys(REGIONS).some(r => caught(r, id))) onlyLimited.push(id);
A(!onlyLimited.length, 'no species has only a place that shuts', onlyLimited);

// ---------- the usual ones stay usual ----------
A(!crowded.length, 'no place has more than fifteen rarer ones at once', crowded);
A(!greedy.length, `no place is asked for more than its ${Math.round(MORE_MAX * 100)}%, which would thin every one of them`, greedy);
let worst = 0, alone = 0; const loud = [];
for (const map of Object.keys(MORE)) for (const kind of Object.keys(MORE[map])) for (const phase of PHASES) for (const rod of kind === 'fishing' ? [1, 2, 3] : [0]) {
	const l = moreRows(map, kind, phase, rod); if (!l.length) continue;
	const share = moreShare(l), total = l.reduce((n, s) => n + s.w, 0); worst = Math.max(worst, share);
	for (const s of l) { const own = share * s.w / total; alone = Math.max(alone, own); if (own > 0.0501) loud.push(`${map} ${s.id} ${own}`); }
}
A(MORE_MAX <= 0.34 && worst <= MORE_MAX, `the rarer ones never take more than ${Math.round(MORE_MAX * 100)}% of the rolls (at most ${Math.round(worst * 100)}%)`, String(worst));
A(!loud.length && alone > 0, `and none of them more than one roll in twenty (at most ${(alone * 100).toFixed(1)}%)`, loud);
// ...counted on live rolls, with a steady random of its own
{
	let seed = 7; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
	const off = [];
	for (const [map, kind, phase] of [['MAP_ROUTE1', 'land', 'day'], ['MAP_VIRIDIAN_FOREST', 'land', 'day'], ['MAP_ROUTE_36', 'land', 'morning'], ['MAP_ROUTE119', 'land', 'night'], ['MAP_JOHKANTO_ROUTE_2', 'land', 'day'], ['MAP_SINNOH_LAKE_VERITY', 'land', 'day']]) {
		const want = moreShare(moreRows(map, kind, phase)); let n = 0;
		withRandom(rnd, () => { for (let i = 0; i < 20000; i++) { let rare = false; const r = E.rarer; E.rarer = function (...a) { const x = r.apply(this, a); rare = !!x; return x; }; E.pick(map, kind, phase); delete E.rarer; if (rare) n++; } });
		if (Math.abs(n / 20000 - want) > 0.012) off.push(`${map}: ${n / 20000} for ${want}`);
	}
	A(!off.length, 'twenty thousand rolls on six maps give that share', off);
}

// ---------- a fakemon in every place ----------
// Rolled, not read: each way to catch on each map there is, at each hour (and SINNOH on both sides of its Champion), until a
// fakemon comes. One newcomer has at least 2 rolls in 100, so 3000 without any means there is none.
{
	let seed = 11; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
	const meets = roll => { for (let i = 0; i < 3000; i++) { const hit = roll(); if (hit && isFake(hit.id)) return true; } return false; };
	const HOURS = { morning: 8, day: 14, night: 23 }, tables = {}, lacking = {}, bareMaps = {};
	const check = (map, kind, roll) => {
		const r = wildRegion(map), key = `${map} ${kind}`; (tables[r] ||= new Set()).add(key);
		for (const phase of PHASES) { Clock.setHour(HOURS[phase]); if (!meets(() => roll(phase))) ((lacking[r] ||= {})[key] ||= []).push(phase); }
	};
	const everywhere = maps => withRandom(rnd, () => {
		for (const map of maps) {
			for (const kind of ['land', 'water', 'rock_smash']) if (PHASES.some(p => E.usual(map, kind, p))) check(map, kind, p => E.pick(map, kind, p));
			const rods = [1, 2, 3].filter(rod => E.fish(map, rod)); let n = 0;
			if (rods.length) check(map, 'fishing', () => E.fish(map, rods[n++ % rods.length]));
		}
	});
	A(Object.entries(HOURS).every(([p, h]) => { Clock.setHour(h); return Clock.phase() === p; }), 'the clock can be set to each part of the day');
	everywhere(WILD_MAPS);
	withRandom(rnd, () => {
		for (const [map, t] of Object.entries(TREE_DROPS)) for (const half of ['common', 'rare']) check(map, 'headbutt ' + half, () => E.headbutt(map, t[half]));
		check(BUG_CONTEST.map, 'bug_contest', p => E.rarer(BUG_CONTEST.map, 'bug_contest', p));   // (bugContestRoll asks for these first)
	});
	const store = {}; globalThis.localStorage ||= { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
	A(!isChampion('SINNOH') && (crown('SINNOH'), isChampion('SINNOH')), 'SINNOH is rolled before its Champion and after');
	everywhere(WILD_MAPS.filter(m => wildRegion(m) === 'SINNOH'));
	Clock.clearOverride();
	for (const r of Object.keys(tables).sort()) {
		const gone = Object.keys(lacking[r] || {}), of = {}; for (const k of tables[r]) { const m = k.split(' ')[0]; (of[m] ||= []).push(k); }
		bareMaps[r] = Object.keys(of).filter(m => of[m].every(k => lacking[r]?.[k]?.length === PHASES.length));
		A(!bareMaps[r].length, `${r}: every one of its ${Object.keys(of).length} maps with wild POKéMON has a fakemon`, `${bareMaps[r].length} have none (run node tools/gen_wilds.mjs --write): ${bareMaps[r].slice(0, 12).join(', ')}`);
		A(!gone.length, `${r}: so has each of the ${tables[r].size} ways to catch there, at any hour`, `${gone.length} have none (run node tools/gen_wilds.mjs --write): ${gone.slice(0, 12).map(k => `${k} (${lacking[r][k].join(', ')})`).join('; ')}`);
	}
	A(['KANTO', 'JOHTO', 'HOENN', 'JOHKANTO', 'SINNOH', 'UNOVA'].every(r => tables[r]?.size > 30), 'no region was passed over', Object.fromEntries(Object.entries(tables).map(([r, t]) => [r, t.size])));
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
