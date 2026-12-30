// kalos_ground_test.mjs: the ground of Kalos (tools/regions/KALOS/ground), before it is served: 324 maps laid from plans.
//
// Runs in node alone and reads only committed files, so it needs neither overworld/data nor a browser nor Python:
//   - every place of the atlas has a layout of its size, a plan and its names, and nothing lies about that no place uses
//   - what the plans name stands where the layouts have it (a plan changed without laying it again shows here)
//   - every join and every door is there from both sides, the roads meet, open and level
//   - the choke points of the story hold: tools/regions/flood.mjs walks the whole region step by step. While a step is played its
//     goal can be reached and what lies beyond cannot; when it is done, that can; and each single tile of its shut road is needed
//   - in the end every map can be reached, and none keeps you
// Changed the ground?   python -B tools/mapkit region KALOS --so-far     (its README, "A whole region")
// A road leaks?         node tools/regions/flood.mjs KALOS --why <step>
//
//   node overworld/tests/kalos_ground_test.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { loadGround, faults } from '../../tools/regions/flood.mjs';

const GROUND = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../tools/regions/KALOS/ground');
const json = f => JSON.parse(fs.readFileSync(path.join(GROUND, f), 'utf8'));
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra ? '  ' + extra : '')); } };
const none = (list, m) => A(!list.length, m, list.slice(0, 6).join('; ') + (list.length > 6 ? ` (+${list.length - 6})` : ''));

// ---------- the atlas and its files ----------
const atlas = json('atlas.json'), places = atlas.maps;
const layoutFiles = fs.readdirSync(path.join(GROUND, 'layouts')), planFiles = fs.readdirSync(path.join(GROUND, 'plans'));
const wanted = new Set(places.map(m => m.layout));
none(places.filter(m => !layoutFiles.includes(m.layout + '.json') || !layoutFiles.includes(m.layout + '.spots.json')).map(m => m.name), `every one of the ${places.length} places has a layout and its names`);
none(layoutFiles.filter(f => !wanted.has(f.replace(/(\.spots)?\.json$/, ''))), `no layout that no place uses (${wanted.size} layouts)`);
A(new Set(places.map(m => m.name)).size === places.length && new Set(places.map(m => m.id)).size === places.length, 'names and ids are given once');
A(planFiles.length === wanted.size, 'one plan for each layout', `${planFiles.length} plans, ${wanted.size} layouts`);
if (fail) { console.log(`\n${pass} passed, ${fail} failed`); process.exit(1); }          // the rest cannot be read

const ground = loadGround('KALOS'), { maps, placeOfId } = ground;
none(ground.groundFaults, 'every tile is in its tilesets, every join and door has its far end, every choke mark is a step');
none(maps.filter(m => m.w !== m.atlas.size[0] || m.h !== m.atlas.size[1]).map(m => m.name), 'every layout has the size the atlas gives');
none(maps.filter(m => !m.plan).map(m => m.name), 'every place has its plan');
const strayed = [];
for (const m of new Map(maps.map(m => [m.L, m])).values()) if (m.plan) {
	if (m.plan.plan.length !== m.h || m.plan.plan.some(r => [...r].length !== m.w)) strayed.push(m.name + ': its size');
	for (const [plan, laid] of [[m.plan.marks, m.L.spots], [m.plan.areas, m.L.areas]]) for (const [n, at] of Object.entries(plan || {})) if (String(laid[n]) !== String(at)) strayed.push(`${m.name}: ${n}`);
}
none(strayed, 'the plans agree with what is laid: sizes, marks and areas');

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
		if (!there || there[0] !== o || !ground.open(here) || !ground.open(there) || ground.water(here) !== ground.water(there) || !level(ground.height(here), ground.height(there))) shut.push(`${m.name} ${j.side} at ${i}`);
	}
}
none(oneSided, `every join is there from both sides, at the same offset and opening (${joins})`);
none(shut, 'at every join the road goes on over the border, open and level');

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

// ---------- the story's shut roads ----------
const result = ground.check();
A(result.rows.length === 23, 'the story has its 23 choke points', String(result.rows.length));
for (const s of result.rows) {
	const wrong = [[s.goalNotReached, 'its goal cannot be reached'], [s.leaks, 'there is a way round to'], [s.staysShut, 'still out of reach when done'], [s.needless, 'shuts nothing']].filter(([l]) => l.length).map(([l, what]) => `${what}: ${l.join(', ')}`);
	A(s.fill > 0 && !wrong.length, `step ${s.n} ${s.id}: shut by ${s.fill} tile${s.fill > 1 ? 's' : ''}, each of them needed, and open when done`, wrong.join('; ') || 'no choke mark on any map');
}
none(result.never, `once all is open, every one of the ${maps.length} places is reached`);
none(result.opens.map(o => `${o.map} after ${o.is}, not ${o.want}`), 'the side places come into reach after the step the story says');
none(faults(ground, result).filter(f => /no way back|letsOut/.test(f)), 'nobody is shut in, but where a script lets you out');

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
