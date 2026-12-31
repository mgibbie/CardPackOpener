// alola_ground_test.mjs: the ground of Alola (tools/regions/ALOLA/ground), before it is served: 345 places on 306 maps laid from plans.
//
// Runs in node alone and reads only committed files, so it needs neither overworld/data nor a browser nor Python:
//   - every place of the atlas has a layout of its size, a plan and its names, and nothing lies about that no place uses
//   - what the plans name stands where the layouts have it (a plan changed without laying it again shows here), and no plan names a
//     tile of a second set by its number: those numbers change whenever a set is built again
//   - every join and every door is there from both sides, the roads meet, open and level
//   - every neck the story speaks of is on its map, as wide as it says; boats, lifts and holes leave from marks that are there
//   - the choke points hold: tools/regions/flood.mjs walks the whole region step by step. While a step is played its goal can be
//     reached and what lies beyond cannot; when it is done, that can; and each single tile of its shut road is needed
//   - in the end every map can be reached, and none keeps you
// Changed the ground?   python -B tools/mapkit region ALOLA     (tools/mapkit/README.md, "A whole region")
// A road leaks?         node tools/regions/flood.mjs ALOLA --why <step>
//
//   node overworld/tests/alola_ground_test.mjs [another ground folder]
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { loadGround, faults } from '../../tools/regions/flood.mjs';

const GROUND = path.resolve(process.argv[2] || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../tools/regions/ALOLA/ground'));
const json = f => JSON.parse(fs.readFileSync(path.join(GROUND, f), 'utf8'));
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra ? '  ' + extra : '')); } };
const none = (list, m) => A(!list.length, m, list.slice(0, 6).join('; ') + (list.length > 6 ? ` (+${list.length - 6})` : ''));

// ---------- the atlas and its files ----------
const atlas = json('atlas.json'), places = atlas.maps;
const layoutFiles = fs.readdirSync(path.join(GROUND, 'layouts')), planFiles = fs.readdirSync(path.join(GROUND, 'plans'));
const wanted = new Set(places.map(m => m.layout));
A(places.length === 345 && wanted.size === 306, 'the atlas has its 345 places on 306 layouts', `${places.length} places, ${wanted.size} layouts`);
none(places.filter(m => !layoutFiles.includes(m.layout + '.json') || !layoutFiles.includes(m.layout + '.spots.json')).map(m => m.name), 'every one of the places has a layout and its names');
none(layoutFiles.filter(f => !wanted.has(f.replace(/(\.spots)?\.json$/, ''))), 'no layout that no place uses');
A(new Set(places.map(m => m.name)).size === places.length && new Set(places.map(m => m.id)).size === places.length, 'names and ids are given once');
A(planFiles.length === wanted.size, 'one plan for each layout', `${planFiles.length} plans, ${wanted.size} layouts`);
if (fail) { console.log(`\n${pass} passed, ${fail} failed`); process.exit(1); }          // the rest cannot be read

const ground = loadGround('ALOLA', GROUND), { maps, placeOfId } = ground;
none(ground.groundFaults, 'every tile is in its tilesets, every join, door and link has its far end, every choke mark is a step');
none(maps.filter(m => m.w !== m.atlas.size[0] || m.h !== m.atlas.size[1]).map(m => m.name), 'every layout has the size the atlas gives');
none(maps.filter(m => !m.plan).map(m => m.name), 'every place has its plan');
const strayed = [];
for (const m of new Map(maps.map(m => [m.L, m])).values()) if (m.plan) {
	if (m.plan.plan.length !== m.h || m.plan.plan.some(r => [...r].length !== m.w)) strayed.push(m.name + ': its size');
	for (const [plan, laid] of [[m.plan.marks, m.L.spots], [m.plan.areas, m.L.areas]]) for (const [n, at] of Object.entries(plan || {})) if (String(laid[n]) !== String(at)) strayed.push(`${m.name}: ${n}`);
}
none(strayed, 'the plans agree with what is laid: sizes, marks and areas');

// Tiles from 512 on are a second set's own, and get new numbers whenever it is built anew. These two rooms stand on sets of Kalos,
// which are not built with Alola's.
const FIXED = { AlolaHauoliCity_ShoppingDistrict_CityHall: 'gTileset_KalosOffice', AlolaHauoliCity_ShoppingDistrict_Mall_BattleBuffet: 'gTileset_KalosCafe' };
const biggest = v => typeof v === 'number' ? v : v && typeof v === 'object' ? Math.max(0, ...Object.values(v).map(biggest)) : 0;
none(planFiles.map(f => json('plans/' + f)).filter(p => biggest(p) >= 512 && !(p.name in FIXED)).map(p => p.name), 'no plan names a tile of a second set by its number');
none(places.filter(m => FIXED[m.name] && json(`layouts/${m.layout}.json`).secondary_tileset !== FIXED[m.name]).map(m => m.name), 'but two, on sets that stay as they are');

// ---------- joins ----------
const OPPOSITE = { up: 'down', down: 'up', left: 'right', right: 'left' }, oneSided = [], shut = [];
let joins = 0;
for (const m of maps) for (const j of m.atlas.joins) {
	const o = placeOfId.get(j.map), back = o?.atlas.joins.find(b => b.map === m.id && b.side === OPPOSITE[j.side]), along = j.side === 'up' || j.side === 'down';
	joins++;
	if (!back || back.offset !== -j.offset || back.from !== j.from - j.offset || back.to !== j.to - j.offset) { oneSided.push(`${m.name} ${j.side}`); continue; }
	for (let i = j.from; i <= j.to; i++) {
		const here = along ? [m, i, j.side === 'up' ? 0 : m.h - 1] : [m, j.side === 'left' ? 0 : m.w - 1, i];
		const there = ground.at(m, ...{ up: [i, -1], down: [i, m.h], left: [-1, i], right: [m.w, i] }[j.side]);
		const level = (a, b) => a === b || [0, 15].includes(a) || [0, 15].includes(b);
		const pass = p => ground.open(p) || ground.water(p);          // the seas join too
		if (!there || there[0] !== o || !pass(here) || !pass(there) || ground.water(here) !== ground.water(there) || !level(ground.height(here), ground.height(there))) shut.push(`${m.name} ${j.side} at ${i}`);
	}
}
none(oneSided, `every join is there from both sides, at the same offset and opening (${joins})`);
none(shut, 'at every join the road or the sea goes on over the border, open and level');

// ---------- doors ----------
const lost = [], twice = [];
let doors = 0;
for (const m of maps) {
	const tiles = m.atlas.doors.flatMap(d => m.L.doors[d.door]?.at.map(String) || []);
	if (new Set(tiles).size !== tiles.length || new Set(m.atlas.doors.map(d => d.door)).size !== m.atlas.doors.length) twice.push(m.name);
	for (const d of m.atlas.doors) {
		const back = placeOfId.get(d.map)?.atlas.doors.find(b => b.door === d.to); doors++;
		if (!back || back.map !== m.id || back.to !== d.door) lost.push(`${m.name} ${d.door}`);
	}
}
none(lost, `every door leads to a door that leads back to it (${doors})`);
none(twice, 'no tile is two doors');
// A door tile may be shut only if it is a door you walk into (behaviour 96 or 105). Route 5 North's gate stood on mountain edge, shut.
const walled = maps.flatMap(m => Object.entries(m.L.doors).flatMap(([door, d]) => d.at.filter(([x, y]) => { const i = y * m.w + x; return m.L.sol[i] && ![96, 105].includes(m.L.beh[i]); }).map(at => `${m.name} ${door} ${at}`)));
none(walled, 'no way out of a map is laid on a wall');

// ---------- where FLY sets you down ----------
// before the CENTER's door, straight under it: beside it you walk into its wall
const beside = [];
let landings = 0;
for (const m of maps.filter(m => m.atlas.fly)) {
	const land = m.L.spots['fly-landing'], center = m.atlas.doors.find(d => /pokemon-center-door$/.test(d.door)); landings++;
	if (!land || !ground.open([m, ...land])) { beside.push(`${m.name}: ${land ? 'a wall' : 'no mark'}`); continue; }
	if (!center) continue;
	const [x, y] = m.L.doors[center.door].at[0];
	if (land[0] !== x || land[1] !== y + 1) beside.push(`${m.name}: door ${x},${y}, landing ${land}`);
}
none(beside, `FLY sets you down on open ground, and right before the CENTER's door where there is one (${landings} places)`);
A(landings === 17, 'there are 17 places to fly to', String(landings));

// ---------- the necks and the links the story names ----------
const story = ground.story, astray = [], unmarked = [];
let necks = 0;
for (const s of story.steps) {
	const marked = new Map();          // by map: the tiles its marks of this step hold, and the widths the story gives them
	for (const k of s.necks || []) {
		const m = ground.map(k.map), spot = m.L.spots[k.spot], area = m.L.areas[k.spot]; necks++;
		if (!spot && !area) { astray.push(`${s.id}: no ${k.spot} on ${k.map}`); continue; }
		if (k.kind === 'list') continue;          // the list of a ticket desk shuts it, no tile
		const w = marked.get(m) || marked.set(m, { is: 0, want: 0 }).get(m);
		w.want += k.width; w.is = ground.steps.find(g => g.id === s.id).fill.filter(c => c >= m.off && c < m.off + m.w * m.h).length;
	}
	for (const [m, { is, want }] of marked) if (is !== want) astray.push(`${s.id}: ${is} tiles on ${ground.short(m)}, not ${want}`);
	if (!s.open && !(s.necks || []).length) astray.push(`${s.id}: neither a neck nor open`);
}
none(astray, `every neck stands on its map, as wide as the story says (${necks})`);
for (const l of story.links) for (const end of [l.from, l.to]) {
	const [n, mark] = end.split(' '), m = maps.find(m => m.name === story.prefix + n);
	if (m && !m.L.spots[mark] && !m.L.doors[mark]) unmarked.push(end);
	if (!m && n !== n.toUpperCase()) unmarked.push(end);          // another region is written in capitals
}
none(unmarked, `boats, lifts and holes leave from marks and land on marks (${story.links.length})`);

// ---------- the story's shut roads ----------
const result = ground.check(), words = faults(ground, result);
A(result.rows.length === 57, 'the story has its 57 steps', String(result.rows.length));
for (const s of result.rows) {
	const wrong = words.filter(w => w.startsWith(`step ${s.n} `));
	A(!wrong.length, s.fill ? `step ${s.n} ${s.id}: shut by ${s.fill} tile${s.fill > 1 ? 's' : ''}, each of them needed, and open when done` : `step ${s.n} ${s.id}: shuts no road, and its goal can be reached`, wrong.join('; '));
}
A(result.rows.filter(s => s.fill).length === 43, '43 of the steps shut a road', String(result.rows.filter(s => s.fill).length));
none(result.never, `once all is open, every one of the ${maps.length} places is reached`);
none(result.opens.map(o => `${o.map} after ${o.is}, not ${o.want}`), 'the side places come into reach after the step the story says');
none(words.filter(f => /no way back|letsOut/.test(f)), 'nobody is shut in');

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
