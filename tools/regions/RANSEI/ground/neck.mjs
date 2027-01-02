#!/usr/bin/env node
// neck.mjs: single maps of RANSEI on foot, before the whole region is laid (flood.mjs wants every layout of the atlas).
//
//   node tools/regions/RANSEI/ground/neck.mjs                                   every map that is laid
//   node tools/regions/RANSEI/ground/neck.mjs RanseiPreludeBeach HorseshoePlains  only these
//   ... --ground DIR                                                          another folder of atlas.json, chokes.json, plans/, layouts/, tile_behaviours.json
//   FLOOD=/path/to/flood.mjs node ...                                         another flood.mjs than the one of this tree. An older one knows no links:
//                                                                             then the faces that ROCK CLIMB climbs cannot be walked, and are told as "look"
//
// It walks each map alone, by the rules of flood.mjs, from its borders and doors.
//   foot   nothing shut: from each way in, every other way out can be walked to. Where it takes a ride (water, a cliff), one of the two
//          must open no earlier than that ride
//   neck   while the spot of a choke point is shut, what lies behind it is not reached from the ways the player has by then, by land or, once
//          SURF swims, by water; when the step is done it is reached; and each tile of the spot is needed
//   shut   water and cliffs hold until their ride has come, and not after it
//   river  water that is barred for good at a border is never swum to
// What it cannot see is a way round through a neighbour: that is flood.mjs's work, when all is laid.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const { loadGround } = await import(process.env.FLOOD ? pathToFileURL(path.resolve(process.env.FLOOD)) : new URL('../../flood.mjs', import.meta.url));
const argv = process.argv.slice(2), at = argv.indexOf('--ground');
const DIR = at < 0 ? path.dirname(fileURLToPath(import.meta.url)) : path.resolve(argv.splice(at, 2)[1]);
const json = f => JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));
const ATLAS = json('atlas.json'), STORY = json('chokes.json'), short = n => n.startsWith(STORY.prefix) ? n.slice(STORY.prefix.length) : n;
const nameOf = new Map(ATLAS.maps.map(m => [m.id, short(m.name)])), NEAR = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]];
const LAST = STORY.steps.length + 1, stepOf = id => STORY.steps.findIndex(s => s.id === id) + 1, opens = n => STORY.opens[n] ?? 0;
const CLIMBS = STORY.links.filter(l => l.kind === 'climb'), CLIFF = Math.max(0, ...CLIMBS.map(l => l.open)), WET = STORY.moves.SURF;
const pair = (a, b) => STORY.shut.find(s => s.between.includes(a) && s.between.includes(b));
const forGood = (a, b) => STORY.rivers.find(r => r.never && (r.map === a && r.to_map === b || r.map === b && r.to_map === a));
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
		return loadGround('RANSEI', dir);
	} finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

for (const name of argv) if (!ATLAS.maps.some(a => a.name === name || short(a.name) === name)) { bad++; console.log(`FAIL ${name}: no such map in the atlas`); }
for (const a of ATLAS.maps) {
	const name = short(a.name), asked = argv.includes(a.name) || argv.includes(name);
	if (argv.length && !asked) continue;
	if (!fs.existsSync(path.join(DIR, 'layouts', a.layout + '.json'))) { if (asked) { bad++; console.log(`FAIL ${name}: not laid yet`); } continue; }
	seen++;
	const fail = s => { bad++; console.log(`FAIL ${name}: ${s}`); }, look = s => { looks++; console.log(`look ${name}: ${s}`); }, ok = s => console.log(`ok   ${name}: ${s}`);
	const g = alone(a), m = g.maps[0], knows = !!g.world(LAST).links;          // does this flood.mjs know links at all?
	g.groundFaults.filter(f => !f.includes('is no step')).forEach(fail);
	const tilesOf = spot => { const p = m.L.spots[spot], r = m.L.areas[spot], out = []; if (p) out.push(p); if (r) for (let y = r[1]; y <= r[3]; y++) for (let x = r[0]; x <= r[2]; x++) out.push([x, y]); return out; };
	const isWet = p => g.water([m, ...p]), border = (side, from, to) => { const out = []; for (let i = from; i <= to; i++) out.push(side === 'up' ? [i, 0] : side === 'down' ? [i, m.h - 1] : side === 'left' ? [0, i] : [m.w - 1, i]); return out; };

	// ---- the ways out of the map: where they lie, and where they lead ----
	const ends = [], barred = [];
	for (const j of a.joins) {
		const to = nameOf.get(j.map), tiles = border(j.side, j.from, j.to).filter(p => g.open([m, ...p]) || isWet(p));
		if (!tiles.length) fail(`the way ${j.side} to ${to} is shut on its whole width`);
		const leap = (x, y) => STORY.oneway.some(o => o.map === x && o.to === y);
		ends.push({ to, side: j.side, tiles, wet: tiles.length > 0 && tiles.every(isWet), down: leap(to, name), off: leap(name, to) });     // down: one comes in there and never goes out
	}
	for (const r of STORY.waiting) if (r.map === name) {          // ways into land that has no maps yet
		const tiles = border(r.side, r.from, r.to).filter(p => g.open([m, ...p]) || isWet(p));
		if (!tiles.length) fail(`the way ${r.side} to ${r.beyond} (${r.key}) is shut on its whole width`);
		ends.push({ to: r.key, side: r.side, tiles, wet: tiles.length > 0 && tiles.every(isWet), open: stepOf(r.step) });
	}
	for (const r of a.rivers || []) {
		const to = nameOf.get(r.map), tiles = border(r.side, r.from, r.to).filter(isWet), e = { to, side: r.side, river: true, tiles, wet: true, open: Math.max(opens(to), r.step ? stepOf(r.step) : 0) };
		if (!tiles.length) look(`no water on the ${r.side} border from ${r.from} to ${r.to}, where a river runs over to ${to} (${r.what})`);
		(forGood(name, to) ? barred : ends).push(e);
	}
	for (const d of a.doors) {
		const tiles = m.L.doors[d.door]?.at;
		if (tiles) ends.push({ to: nameOf.get(d.map), door: d.door, tiles }); else fail(`no door ${d.door}`);
	}
	for (const l of STORY.links) if (l.kind !== 'climb') for (const [here, there] of [[l.from, l.to], [l.to, l.from]]) {          // ships: from a mark, by a script
		const [mn, mark] = here.split(' ');
		if (mn !== name) continue;
		if (!tilesOf(mark).length) fail(`no mark ${mark}, where the ${l.kind} waits`);
		else ends.push({ to: there.split(' ')[0], mark, open: l.open, tiles: tilesOf(mark) });
	}
	const faces = CLIMBS.filter(l => l.from.split(' ')[0] === name).map(l => ({ foot: l.from.split(' ')[1], top: l.to.split(' ')[1] }));
	for (const f of faces) for (const mark of [f.foot, f.top]) { const p = m.L.spots[mark]; if (p && !g.open([m, ...p])) fail(`${mark} stands on a tile nobody can stand on`); }
	if (faces.length && !knows) look(`this flood.mjs knows no links: the faces ${faces.map(f => f.foot.replace(/-foot$/, '')).join(', ')} cannot be climbed here. Set FLOOD to a newer one`);

	const label = e => `${e.to} (${e.river ? 'the river ' + e.side : e.side || e.door || e.mark})`, names = l => l.map(label).join(', '), start = l => l.flatMap(e => e.tiles.map(p => [m, ...p]));
	const cellOf = p => g.cell(m, ...p), due = e => Math.max(e.open ?? opens(e.to), pair(name, e.to)?.open ?? 0, opens(name));
	// a door counts as reached from the tile beside it (it may be solid), but not when the spot of a choke lies on the door itself
	const reached = (f, e, w) => e.tiles.some(([x, y]) => !w?.shut.has(cellOf([x, y])) && (e.door ? NEAR : NEAR.slice(0, 1)).some(([u, v]) => x + u >= 0 && y + v >= 0 && x + u < m.w && y + v < m.h && f.tiles[cellOf([x + u, y + v])]));
	// from which ends can the player come while step n is played? Nobody starts on the water before SURF swims
	const from = (n, far) => ends.filter(e => !far.includes(e) && e.tiles.length && (e.open ?? opens(e.to)) < n && !(e.wet && n <= WET));

	// ---- between all ways, nothing shut ----
	const nothing = n => ({ ...g.world(n), shut: new Set() }), dry = ends.filter(e => e.tiles.length && !e.wet), split = [];
	let lost = 0;
	for (const e of dry) {
		const f = g.flood({ shut: new Set(), moves: new Set() }, start([e])), miss = dry.filter(o => o !== e && !reached(f, o));
		if (!miss.length) continue;
		const rides = [WET, CLIFF].map(n => [n, g.flood(nothing(n + 1), start([e]))]);
		for (const o of miss) {
			if (e.off) { look(`${label(e)} is over ledges: one only jumps off there, so nobody comes from it to ${label(o)}`); continue; }
			if (o.down) { look(`${label(o)} is over ledges: one only comes down there, and nobody goes up from ${label(e)}`); continue; }
			const ride = rides.find(([, r]) => reached(r, o))?.[0];
			if (!ride && faces.length && !knows) { look(`nobody can walk from ${label(e)} to ${label(o)}; a face may lie between them, and this flood.mjs cannot climb`); lost++; }
			else if (!ride) { fail(`nobody can get from ${label(e)} to ${label(o)}, not even with the rides`); lost++; }
			else if (Math.max(due(e), due(o)) < ride) { fail(`from ${label(e)} to ${label(o)} only with the ride of step ${ride}, but both ways are open before`); lost++; }
			else split.push(`${label(e)} to ${label(o)} (step ${ride})`);
		}
	}
	for (const e of ends) if (e.wet && !e.river) look(`the way to ${label(e)} lies in the water`);
	if (dry.length > 1 && !lost) ok(`between all ${dry.length} ways: ${names(dry)}${split.length ? `; with a ride: ${split.join(', ')}` : ', on foot'}`);

	// ---- the necks ----
	const necks = STORY.steps.flatMap((s, i) => s.necks.filter(k => k.map === name).map(k => ({ ...k, id: s.id, n: i + 1, tiles: tilesOf(k.spot) })));
	for (const k of necks) {
		const place = k.at === 'door' ? `the door ${k.to}` : k.at === 'river' ? `the river to ${k.to}` : `the way to ${k.to}`;
		if (!k.tiles.length) { fail(`no mark or area ${k.spot} (${place})`); continue; }
		if (k.tiles.length !== k.width) fail(`${k.spot}: ${k.tiles.length} tiles, the atlas says ${k.width}`);
		const own = (o, e) => o.at === 'door' ? e.door === o.to : e.to === o.to && !e.door && !!e.river === (o.at === 'river');
		const far = ends.filter(e => own(k, e));
		if (!far.length || !far.some(e => e.tiles.length)) { fail(`${k.spot}: cannot find ${place}`); continue; }
		far.push(...ends.filter(e => !far.includes(e) && e.tiles.length && far.some(f => f.to === e.to) && due(e) === k.n));          // path and river side by side: the same land behind both
		const mates = necks.filter(o => o.id === k.id && o !== k), near = from(k.n, far).filter(e => !mates.some(o => own(o, e)));
		if (!near.length) { look(`${k.spot}: no other way of this map is open by then; see it with flood.mjs`); continue; }
		const mine = k.tiles.map(cellOf), world = n => { const w = g.world(n); for (const c of mine) w.shut.add(c); return w; };
		const w = world(k.n), now = g.flood(w, start(near)), after = g.world(k.n + 1), then = g.flood(after, start(near)), swim = k.at === 'river';
		const round = far.filter(e => reached(now, e, w)), still = far.filter(e => e.tiles.length && !reached(then, e, after));
		if (round.length) fail(`step ${k.n}, ${k.spot} is shut and there is a way round to ${names(round)}`);
		if (still.length) fail(`step ${k.n} is done and ${names(still)} cannot be reached`);
		const idle = round.length ? [] : mine.filter(c => { const o = world(k.n); o.shut.delete(c); const f = g.flood(o, start(near)); return !far.some(e => reached(f, e, o)); });
		if (idle.length) fail(`${k.spot}: these tiles shut nothing: ${idle.map(c => g.tileName(c).split(' ')[1]).join(' ')}`);
		if (!round.length && !still.length && !idle.length) ok(`${k.spot}, ${mine.length} wide${swim ? ', on the water' : ''}: from ${names(near)} no way to ${names(far)} before step ${k.n} (${k.id}) is done, and open after`);
	}

	// ---- water and cliffs that wait for a ride ----
	for (const s of STORY.shut) {
		if (!s.between.includes(name) || s.kind === 'cliff' && s.between[0] !== name) continue;          // the face stands wholly on the first of the two maps
		if (s.kind === 'cliff' && !knows) continue;
		const there = s.between.find(b => b !== name), far = ends.filter(e => e.to === there && e.tiles.length);
		// the land behind a cliff that the story opens earlier by another road (a cavern): what must hold is that the cliff itself is no way before that road is
		const first = s.kind === 'cliff' && opens(there) ? Math.min(s.open, opens(there)) : s.open, near = from(first, far);
		if (!far.length) continue;
		if (!near.length) { look(`${names(far)} waits for step ${s.open}, but no other way of this map is open by then; see it with flood.mjs`); continue; }
		const w = g.world(first), now = g.flood(w, start(near)), after = g.world(s.open + 1), then = g.flood(after, start(near));
		const early = far.filter(e => reached(now, e, w)), still = far.filter(e => !reached(then, e, after));
		if (early.length) fail(`${names(early)} is reached before step ${s.open} is done; it is to be shut by: ${s.by}`);
		if (still.length) fail(`${names(still)} cannot be reached after step ${s.open} (${s.by})`);
		if (!early.length && !still.length) ok(`${names(far)} is shut until step ${s.open} is done (${s.by})`);
	}
	// ---- water barred for good: on the map that has the bar ----
	for (const e of barred) {
		const r = forGood(name, e.to);
		if (r.map !== name || !e.tiles.length) continue;
		if (reached(g.flood(g.world(LAST), start(ends.filter(o => o.tiles.length))), e)) fail(`${label(e)} is swum to at the end of the story, but should be barred: ${r.what}`);
		else ok(`${label(e)} is never swum to (${r.what})`);
	}
}
console.log(`${seen} maps looked at, ${looks} to look at, ${bad} faults`);
process.exitCode = bad ? 1 : 0;
