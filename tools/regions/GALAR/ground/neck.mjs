#!/usr/bin/env node
// neck.mjs: single maps on foot, before the whole region is laid (flood.mjs wants every layout of the atlas).
//
//   node tools/regions/GALAR/ground/neck.mjs                         every map that is laid
//   node tools/regions/GALAR/ground/neck.mjs GalarPostwick Route1    only these
//   ... --ground DIR                                                another folder of atlas.json, chokes.json, plans/, layouts/, tile_behaviours.json
//
// It walks each map alone, by the rules of tools/regions/flood.mjs, from its borders and doors.
//   foot   everything open and nobody on the water: from each way in, every other way out can be walked to
//   neck   while the spot of a choke point is shut, what lies behind it is not reached from the ways the player has by then, by land or
//          (once the bicycle floats) by water; when the step is done it is reached; and each tile of the spot is needed
//   shut   roads that wait for the bicycle that floats
// Spots called choke-<id> open for good with their step. Spots called again-<id> were open before; they are walked the same way.
// What it cannot see is a way round through a neighbour: that is flood.mjs's work, when all is laid.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadGround } from '../../flood.mjs';

const argv = process.argv.slice(2), at = argv.indexOf('--ground');
const DIR = at < 0 ? path.dirname(fileURLToPath(import.meta.url)) : path.resolve(argv.splice(at, 2)[1]);
const json = f => JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));
const ATLAS = json('atlas.json'), STORY = json('chokes.json'), short = n => n.startsWith(STORY.prefix) ? n.slice(STORY.prefix.length) : n;
const nameOf = new Map(ATLAS.maps.map(m => [m.id, short(m.name)])), NEAR = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]];
const SIDES = 'up|down|left|right', opens = n => STORY.opens[n] ?? 0;
let bad = 0, seen = 0, looks = 0;

/** one map as a ground of its own */
function alone(a) {
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'neck-'));
	try {
		for (const f of ['chokes.json', 'tile_behaviours.json']) fs.copyFileSync(path.join(DIR, f), path.join(dir, f));
		fs.writeFileSync(path.join(dir, 'atlas.json'), JSON.stringify({ ...ATLAS, maps: [{ ...a, joins: [], doors: [] }] }));
		fs.mkdirSync(path.join(dir, 'layouts')); fs.mkdirSync(path.join(dir, 'plans'));
		for (const f of [a.layout + '.json', a.layout + '.spots.json']) fs.copyFileSync(path.join(DIR, 'layouts', f), path.join(dir, 'layouts', f));
		if (fs.existsSync(path.join(DIR, 'plans', a.name + '.json'))) fs.copyFileSync(path.join(DIR, 'plans', a.name + '.json'), path.join(dir, 'plans', a.name + '.json'));
		return loadGround('GALAR', dir);
	} finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

for (const name of argv) if (!ATLAS.maps.some(a => a.name === name || short(a.name) === name)) { bad++; console.log(`FAIL ${name}: no such map in the atlas`); }
for (const a of ATLAS.maps) {
	const name = short(a.name), asked = argv.includes(a.name) || argv.includes(name);
	if (argv.length && !asked) continue;
	if (!fs.existsSync(path.join(DIR, 'layouts', a.layout + '.json'))) { if (asked) { bad++; console.log(`FAIL ${name}: not laid yet`); } continue; }
	seen++;
	const g = alone(a), m = g.maps[0], fail = s => { bad++; console.log(`FAIL ${name}: ${s}`); }, look = s => { looks++; console.log(`look ${name}: ${s}`); };
	g.groundFaults.filter(f => !f.includes('is no step')).forEach(fail);
	const tilesOf = spot => { const p = m.L.spots[spot], r = m.L.areas[spot], out = []; if (p) out.push(p); if (r) for (let y = r[1]; y <= r[3]; y++) for (let x = r[0]; x <= r[2]; x++) out.push([x, y]); return out; };
	// the ways out of the map: where they lie, and where they lead
	const ends = [];
	for (const j of a.joins) {
		const tiles = [];
		for (let i = j.from; i <= j.to; i++) { const p = j.side === 'up' ? [i, 0] : j.side === 'down' ? [i, m.h - 1] : j.side === 'left' ? [0, i] : [m.w - 1, i]; if (g.open([m, ...p]) || g.water([m, ...p])) tiles.push(p); }
		if (!tiles.length) fail(`the way ${j.side} to ${nameOf.get(j.map)} is shut on its whole width`);
		ends.push({ to: nameOf.get(j.map), side: j.side, tiles, wet: tiles.length && tiles.every(p => g.water([m, ...p])) });
	}
	for (const d of a.doors) {
		const tiles = m.L.doors[d.door]?.at;
		if (tiles) ends.push({ to: nameOf.get(d.map), door: d.door, tiles }); else fail(`no door ${d.door}`);
	}
	for (const l of STORY.links) for (const [here, there] of [[l.from, l.to], [l.to, l.from]]) {      // trains, ships: from a mark, by a script
		const [mn, mark] = here.split(' '), old = ends.find(e => e.mark === mark);
		if (mn !== name) continue;
		if (old) { old.open = Math.min(old.open, l.open); continue; }
		if (!m.L.spots[mark] && !m.L.areas[mark]) fail(`no mark ${mark}, where the ${l.kind} stops`);
		else ends.push({ to: there.split(' ')[0], mark, kind: l.kind, open: l.open, tiles: tilesOf(mark) });
	}
	const label = e => e.side ? `${e.to} (${e.side})` : `${e.to} (${e.door || e.mark})`, start = l => l.flatMap(e => e.tiles.map(p => [m, ...p]));
	const reached = (f, e) => e.tiles.some(([x, y]) => (e.door ? NEAR : NEAR.slice(0, 1)).some(([u, v]) => x + u >= 0 && y + v >= 0 && x + u < m.w && y + v < m.h && f.tiles[g.cell(m, x + u, y + v)]));

	// ---- on foot between all ways ----
	const oneway = [...STORY.oneway, ...STORY.apart || []].filter(o => o.map === name || o.to === name), dry = ends.filter(e => e.tiles.length && !e.wet), lost = [];
	for (const e of dry) { const f = g.flood({ shut: new Set(), moves: new Set() }, start([e])); for (const o of dry) if (o !== e && !reached(f, o)) lost.push([e, o]); }
	for (const [e, o] of lost) (oneway.some(w => [e.door, o.door].includes(w.door) || w.to === name) ? look : fail)(`nobody can walk from ${label(e)} to ${label(o)}`);
	for (const e of ends) if (e.wet) look(`the way to ${label(e)} lies in the water`);
	if (dry.length && !lost.length) console.log(`ok   ${name}: on foot between all ${dry.length} ways: ${dry.map(label).join(', ')}`);

	// ---- the necks ----
	const necks = STORY.steps.flatMap((s, i) => s.necks.filter(k => k.map === name && k.width).map(k => ({ ...k, id: s.id, n: i + 1, tiles: tilesOf(k.spot) })));
	for (const k of necks) {
		if (!k.tiles.length) { fail(`no mark or area ${k.spot} (${k.at})`); continue; }
		if (k.tiles.length !== k.width) fail(`${k.spot}: ${k.tiles.length} tiles, the atlas says ${k.width}`);
		const way = k.at.match(new RegExp(`^the way (${SIDES}) to (\\w+)$`)), door = k.at.match(/^the door (\S+)$/), link = k.at.match(/^the gate to the (\w+)$/);
		let far = [];
		if (way) far = ends.filter(e => e.side === way[1] && e.to === short(way[2]));
		else if (door) far = ends.filter(e => e.door === door[1]);
		else if (link) {      // the platform that opens with this step; if trains have stopped at it before, the player gets down on the hall's side, and the train stands behind the gate
			far = ends.filter(e => e.kind === link[1] && e.open === k.n);
			if (!far.length && tilesOf(k.spot === 'choke-letters' ? 'platform-gate' : '').length) far = [{ to: 'the train', mark: 'platform-gate', tiles: tilesOf('platform-gate') }];
		}
		if (!far.length) { fail(`${k.spot}: cannot find ${k.at}${link ? ' (its mark behind the gate is missing: the platform that opens now, or platform-gate)' : ''}`); continue; }
		if (!k.again && !link) far.push(...ends.filter(e => !far.includes(e) && far.some(f => f.to === e.to) && opens(e.to) === k.n));
		const mates = necks.filter(o => o.id === k.id && o !== k), other = e => mates.some(o => o.at === `the way ${e.side} to ${STORY.prefix}${e.to}` || o.at === `the door ${e.door}`);
		const near = ends.filter(e => !far.includes(e) && (e.open ?? opens(e.to)) < k.n && !other(e) && e.tiles.length);
		// a part of the map that only this door reaches (atlas: apart) cannot be judged by one map alone
		const all = g.flood({ shut: new Set(), moves: new Set() }, start(near)), apart = far.filter(e => !reached(all, e) && oneway.some(w => w.door && w.door === e.door));
		if (near.length && apart.length) {
			far = far.filter(e => !apart.includes(e));
			if (!far.length || door && apart.some(e => e.door === door[1])) { look(`${k.spot}: ${apart.map(label).join(', ')} touches the rest of this map nowhere; see it with flood.mjs`); continue; }
		}
		if (!near.length) { look(`${k.spot}: no other way of this map is open by then; see it with flood.mjs`); continue; }
		const mine = k.tiles.map(p => g.cell(m, ...p)), world = (n, spot) => { const w = g.world(n); for (const c of spot) w.shut.add(c); return w; };
		const now = g.flood(world(k.n, mine), start(near)), then = g.flood(g.world(k.n + 1), start(near));
		const round = far.filter(e => reached(now, e)), still = far.filter(e => !reached(then, e));
		if (round.length) fail(`step ${k.n}, ${k.spot} is shut and there is a way round to ${round.map(label).join(', ')}`);
		if (still.length) fail(`step ${k.n} is done and ${still.map(label).join(', ')} cannot be reached`);
		const idle = round.length ? [] : mine.filter(c => { const w = world(k.n, mine); w.shut.delete(c); const f = g.flood(w, start(near)); return !far.some(e => reached(f, e)); });
		if (idle.length) fail(`${k.spot}: these tiles shut nothing: ${idle.map(c => g.tileName(c).split(' ')[1]).join(' ')}`);
		if (!round.length && !still.length && !idle.length) console.log(`ok   ${name}: ${k.spot}, ${mine.length} wide: from ${near.map(label).join(', ')} no way to ${far.map(label).join(', ')} before step ${k.n} (${k.id}) is done, and open after${k.again ? `; open once before, until step ${k.again}` : ''}`);
	}
	// ---- the necks' companions: ropes over a river, fences that go when the road grows wide ----
	for (const r of [...STORY.rivers, ...STORY.widens]) if (r.map === name && r.spot && !tilesOf(r.spot).length) fail(`no mark or area ${r.spot} (${r.what})`);

	// ---- roads that wait for the bicycle that floats, or for another reason ----
	for (const s of STORY.shut) {
		if (!s.between.includes(name)) continue;
		const there = s.between.find(b => b !== name), far = ends.filter(e => e.to === there || e.door === there), near = ends.filter(e => !far.includes(e) && !(e.wet && /BIKE/.test(s.by)) && (e.open ?? opens(e.to)) < s.open && e.tiles.length);      // nobody starts on the water before the bicycle floats
		if (!far.length || !near.length) continue;
		const now = g.flood(g.world(s.open), start(near)), then = g.flood(g.world(s.open + 1), start(near));
		const early = far.filter(e => reached(now, e)), still = far.filter(e => !reached(then, e)), wet = /BIKE/.test(s.by);
		if (early.length) (wet ? fail : look)(`${early.map(label).join(', ')} is reached on this map before step ${s.open} is done; it is shut because: ${s.by}`);
		if (still.length) fail(`${still.map(label).join(', ')} cannot be reached after step ${s.open} (${s.by})`);
		if (!early.length && !still.length) console.log(`ok   ${name}: ${far.map(label).join(', ')} is shut until step ${s.open} is done (${s.by})`);
	}
}
console.log(`${seen} maps looked at, ${looks} to look at, ${bad} faults`);
process.exitCode = bad ? 1 : 0;
