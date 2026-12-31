#!/usr/bin/env node
// neck.mjs: the choke points of single maps, before the whole region is laid (flood.mjs wants every layout of the atlas).
//
//   node tools/regions/ALOLA/ground/neck.mjs                         every laid map that has a neck or a road shut for want of a ride
//   node tools/regions/ALOLA/ground/neck.mjs AlolaRoute2 ...         only these
//   ... --ground DIR                                                another folder of atlas.json, chokes.json, plans/, layouts/, tile_behaviours.json
//
// It walks each map alone, by the rules of tools/regions/flood.mjs, from the borders and doors that lie on the player's side.
// Good is: while the step is played nothing of what lies beyond is reached; when it is done all of it is; and each tile of the neck
// is needed. What it cannot see is a way round through a neighbour: that is flood.mjs's work, when all is laid.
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
let bad = 0, seen = 0;

/** one map as a ground of its own */
function alone(a) {
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'neck-'));
	try {
		for (const f of ['chokes.json', 'tile_behaviours.json']) fs.copyFileSync(path.join(DIR, f), path.join(dir, f));
		fs.writeFileSync(path.join(dir, 'atlas.json'), JSON.stringify({ ...ATLAS, maps: [{ ...a, joins: [], doors: [] }] }));
		fs.mkdirSync(path.join(dir, 'layouts')); fs.mkdirSync(path.join(dir, 'plans'));
		for (const f of [a.layout + '.json', a.layout + '.spots.json']) fs.copyFileSync(path.join(DIR, 'layouts', f), path.join(dir, 'layouts', f));
		for (const f of [a.name + '.json']) if (fs.existsSync(path.join(DIR, 'plans', f))) fs.copyFileSync(path.join(DIR, 'plans', f), path.join(dir, 'plans', f));
		return loadGround('ALOLA', dir);
	} finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

for (const a of ATLAS.maps) {
	const name = short(a.name), necks = STORY.steps.flatMap(s => s.necks.filter(k => k.map === name && k.width).map(k => ({ ...k, step: s })));
	const shut = STORY.shut.filter(s => s.between.includes(name));
	const asked = argv.includes(a.name) || argv.includes(name);
	if (argv.length ? !asked : !(necks.length || shut.length)) continue;
	if (!fs.existsSync(path.join(DIR, 'layouts', a.layout + '.json'))) { if (asked) { bad++; console.log(`FAIL ${name}: not laid yet`); } continue; }
	seen++;
	const g = alone(a), m = g.maps[0], fail = s => { bad++; console.log(`FAIL ${name}: ${s}`); };
	g.groundFaults.filter(f => !f.includes('is no step')).forEach(fail);
	// the ways out of the map: where they lie, and where they lead
	const ends = [];
	for (const j of a.joins) {
		const tiles = [];
		for (let i = j.from; i <= j.to; i++) { const p = j.side === 'up' ? [i, 0] : j.side === 'down' ? [i, m.h - 1] : j.side === 'left' ? [0, i] : [m.w - 1, i]; if (g.open([m, ...p]) || g.water([m, ...p])) tiles.push(p); }
		ends.push({ to: nameOf.get(j.map), tiles, door: false });
	}
	for (const d of a.doors) {
		const tiles = m.L.doors[d.door]?.at;
		if (tiles) ends.push({ to: nameOf.get(d.map), what: d.door, tiles, door: true }); else fail(`no door ${d.door}`);
	}
	const label = e => e.to + (e.what ? ` (${e.what})` : ''), start = l => l.flatMap(e => e.tiles.map(p => [m, ...p]));
	const reached = (f, e) => e.tiles.some(([x, y]) => (e.door ? NEAR : NEAR.slice(0, 1)).some(([u, v]) => x + u >= 0 && y + v >= 0 && x + u < m.w && y + v < m.h && f.tiles[g.cell(m, x + u, y + v)]));
	const first = new Map(); STORY.steps.forEach((s, i) => s.beyond.forEach(b => first.set(b, i + 1)));
	for (const [i, k] of necks.entries()) {
		const n = STORY.steps.indexOf(k.step) + 1, id = 'choke-' + k.step.id, mine = [...new Set([k.spot, ...[...Object.keys(m.L.spots), ...Object.keys(m.L.areas)].filter(s => s === id || s.startsWith(id + '-'))])];
		if (!m.L.spots[k.spot] && !m.L.areas[k.spot]) { fail(`no mark or area ${k.spot} (${k.at})`); continue; }
		const near = ends.filter(e => !(first.get(e.to) >= n)), beyond = ends.filter(e => first.get(e.to) === n), fill = g.steps[n - 1].fill;
		const width = necks.filter(o => o.step === k.step).reduce((s, o) => s + o.width, 0);
		if (necks.findIndex(o => o.step === k.step) < i) continue;          // the step's other necks on this map were looked at with its first
		if (fill.length > width) fail(`${mine.join(', ')}: ${fill.length} tiles, the atlas says ${width}`);
		if (!near.length || !beyond.length) { console.log(`look ${name}: ${k.spot}: both ends of its road do not leave this map; see it with flood.mjs`); continue; }
		const now = g.flood(g.world(n), start(near)), then = g.flood(g.world(n + 1), start(near));
		const round = beyond.filter(e => reached(now, e)), still = beyond.filter(e => !reached(then, e));
		if (round.length) fail(`step ${n}, ${k.spot} is shut and there is a way round to ${round.map(label).join(', ')}`);
		if (still.length) fail(`step ${n} is done and ${still.map(label).join(', ')} cannot be reached`);
		const idle = fill.filter(c => { const w = g.world(n); w.shut.delete(c); const f = g.flood(w, start(near)); if (beyond.some(e => reached(f, e))) return false;
			// two necks of one step in a row on one road: each is asked with the others open
			const cells = s => { const r = m.L.areas[s] ?? [...m.L.spots[s], ...m.L.spots[s]], l = []; for (let y = r[1]; y <= r[3]; y++) for (let x = r[0]; x <= r[2]; x++) l.push(g.cell(m, x, y)); return l; };
			const own = mine.map(cells).find(l => l.includes(c)); if (!own || own.length === fill.length) return true;
			const alone = g.world(n); for (const o of fill) if (!own.includes(o)) alone.shut.delete(o);
			if (beyond.some(e => reached(g.flood(alone, start(near)), e))) return true;
			alone.shut.delete(c); return !beyond.some(e => reached(g.flood(alone, start(near)), e)); });
		if (idle.length && !round.length) fail(`${k.spot}: these tiles shut nothing: ${idle.map(c => g.tileName(c).split(' ')[1]).join(' ')}`);
		if (!round.length && !still.length && !idle.length) console.log(`ok   ${name}: ${mine.join(', ')}, ${fill.length} wide: from ${near.map(label).join(', ')} no way to ${beyond.map(label).join(', ')} before step ${n} is done, and open after`);
	}
	for (const s of shut) {
		const there = s.between.find(b => b !== name), far = ends.filter(e => e.to === there), near = ends.filter(e => e.to !== there && !(first.get(e.to) >= s.open));
		if (!far.length || !near.length) continue;
		const now = g.flood(g.world(s.open), start(near)), then = g.flood(g.world(s.open + 1), start(near));
		const early = far.filter(e => reached(now, e)), still = far.filter(e => !reached(then, e));
		if (early.length) fail(`${early.map(label).join(', ')} is reached before step ${s.open} is done (${s.by})`);
		const last = g.flood(g.world(STORY.steps.length + 1), start(near)), apart = still.filter(e => !reached(last, e));
		if (apart.length) console.log(`look ${name}: ${apart.map(label).join(', ')} opens after step ${s.open}, but on this map no way leads there at all, not even at the end: is it meant so?`);
		if (still.length > apart.length) fail(`${still.filter(e => !apart.includes(e)).map(label).join(', ')} cannot be reached after step ${s.open} (${s.by})`);
		if (!early.length && !still.length) console.log(`ok   ${name}: ${far.map(label).join(', ')} is shut until step ${s.open} is done (${s.by})`);
	}
}
console.log(`${seen} maps looked at, ${bad} faults`);
process.exitCode = bad ? 1 : 0;
