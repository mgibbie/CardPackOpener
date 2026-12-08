// tools/b333ps_roads.mjs — the road tool (Plans/B333PS_SIMULATOR_PLAN.md section 3, stage 1): reads a region's real
// streets from OpenStreetMap once, and writes OUR road map of it: compressed, pruned, and small enough to ship.
//
//   node tools/b333ps_roads.mjs pawtucket --fetch            downloads the raw data (Overpass API) to the temp folder, then builds
//   node tools/b333ps_roads.mjs pawtucket --raw <file.json>  builds from raw data already downloaded
//   node tools/b333ps_roads.mjs pawtucket --landmarks        writes only the landmarks again, into the map there is
//   -> b333ps/data/<region>.json   (see b333ps/js/roads.js for its shape)
//
// What it does to the real map:
//   compresses   every distance is multiplied by REGION.scale (the real area is too far to drive and too much to draw)
//   prunes       highways, main roads and through streets are kept; a side street is kept only if the street it is
//                part of is long enough to matter, and not when it would run too close beside a road already kept
//   joins        a street is cut at its junctions into EDGES between NODES; bends are simplified; stubs are dropped;
//                only the largest connected piece is kept
// The map's licence: © OpenStreetMap contributors, ODbL. The written file says so, the game credits it, and the file
// (a database made from theirs) is offered under the same licence: b333ps/CREDITS.md.
// North is -Z and east is +X (three.js: looking down, X to the right, Z toward you), so the map is not mirrored.
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const REGIONS = {
	pawtucket: {
		name: 'Pawtucket', bbox: [41.862, -71.405, 41.892, -71.365], scale: 0.42,
		// places a player should be able to find: real coordinates, looked up on OpenStreetMap (Nominatim, 2026-12-01).
		// (The falls are at the Main Street bridge beside Slater Mill: placed there by hand, as the search found no entry.)
		landmarks: [
			['Slater Mill', 41.8776039, -71.3824532, 'mill'], ['City Hall', 41.8789566, -71.3821168, 'hall'], ['Pawtucket Falls', 41.8771, -71.3826, 'falls'],
			['McCoy Stadium (the old site)', 41.8729238, -71.3699334, 'stadium'], ['The Library', 41.8785434, -71.3841382, 'library'], ['Memorial Hospital', 41.870295, -71.3762369, 'hospital'],
			['Pawtucket/Central Falls Station', 41.878771, -71.3919972, 'station'], ['The Armory', 41.8800349, -71.3799272, 'armory'], ['Tolman High', 41.880409, -71.3805451, 'school'],
			['Shea High', 41.8652778, -71.3882045, 'school'], ['St. Raphael Academy', 41.8767532, -71.3765414, 'school'], ['Modern Diner', 41.8688469, -71.3869028, 'diner'], ['The Guild', 41.8770647, -71.3892081, 'brewery'],
		],
	},
	// (stage 6. Looked up on OpenStreetMap, Nominatim, 2026-12-02; "by hand" = placed from memory, approximate.)
	providence: {
		name: 'Providence', bbox: [41.8045, -71.437, 41.838, -71.393], scale: 0.42,
		landmarks: [
			['The State House', 41.830896, -71.414959, 'capitol'], ['City Hall', 41.824035, -71.412905, 'hall'], ['Kennedy Plaza', 41.824942, -71.411568, 'plaza'],
			['The Superman Building', 41.8245, -71.411102, 'tower'], ['Providence Station', 41.829093, -71.413289, 'station'], ['The Mall', 41.8275, -71.4165, 'mall'] /* by hand */,
			['Brown University', 41.82664, -71.403, 'college'] /* its main green, by hand */, ['RISD Museum', 41.826516, -71.407696, 'library'], ['Rhode Island Hospital', 41.811074, -71.408999, 'hospital'],
			['The Big Blue Bug', 41.807099, -71.405777, 'bug'], ['The Arch on Federal Hill', 41.82312, -71.42003, 'arch'] /* by hand */, ['Classical High', 41.81722, -71.419881, 'school'], ['Hope High', 41.834939, -71.403434, 'school'],
			['The Convention Center', 41.824466, -71.417018, 'armory'], ['Thayer Street', 41.82426, -71.400189, 'plaza'], ['India Point Park', 41.817465, -71.3945, 'plaza'] /* its west end: the rest is past the map's edge */,
		],
	},
	eastprov: {
		name: 'East Providence', bbox: [41.802, -71.392, 41.834, -71.348], scale: 0.42,
		landmarks: [
			['City Hall', 41.819436, -71.376262, 'hall'], ['East Providence High', 41.819175, -71.353659, 'school'], ['Pierce Field', 41.809973, -71.382257, 'stadium'],
			['Weaver Library', 41.8183, -71.3745, 'library'] /* by hand */, ['Bold Point Park', 41.81535, -71.390448, 'plaza'], ['Six Corners', 41.820137, -71.368033, 'plaza'],
			['The Henderson Bridge', 41.829291, -71.3795, 'plaza'], ['The Washington Bridge', 41.818939, -71.3865, 'plaza'],
		],
	},
};
// (owner, 2026-12-07: "look up all the landmarks & monuments in these areas so you can model them correctly". The rest
// of them, looked up: tools/b333ps_landmarks.mjs, with where each fact came from in Plans/B333PS_LANDMARKS.md.)
import { MORE, MODEL } from './b333ps_landmarks.mjs';
// class: how big a road is. width in metres of game world (not compressed: a car is a car)
export const CLASSES = ['motorway', 'primary', 'secondary', 'tertiary', 'residential', 'link'];
const CLASS_OF = { motorway: 0, trunk: 0, primary: 1, secondary: 2, tertiary: 3, unclassified: 4, residential: 4, motorway_link: 5, trunk_link: 5, primary_link: 5 };
export const WIDTH = [13, 14, 12, 10, 8, 7];
const KEEP_SIDE_STREET = 330;   // metres of game world: a side street shorter than this in all is left out
const TOO_CLOSE = 26;           // a side street's piece nearer than this to a bigger road (and running alongside it) is left out
const STUB = 22, BEND = 1.1;    // a dead end shorter than STUB is dropped; bends are simplified to within BEND metres

const query = (b) => `[out:json][timeout:60];(way["highway"~"^(motorway|motorway_link|trunk|trunk_link|primary|primary_link|secondary|tertiary|unclassified|residential)$"](${b.join(',')});way["waterway"="river"](${b.join(',')}););out body; >; out skel qt;`;
async function fetchRaw(region, file) {
	const r = await fetch('https://overpass-api.de/api/interpreter', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded', 'user-agent': 'b333ps-road-tool/0.1' }, body: 'data=' + encodeURIComponent(query(REGIONS[region].bbox)) });
	if (!r.ok) throw new Error('Overpass answered ' + r.status);
	fs.writeFileSync(file, await r.text());
}

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const lengthOf = (pts) => { let n = 0; for (let i = 1; i < pts.length; i++) n += dist(pts[i - 1], pts[i]); return n; };
/** Douglas-Peucker: the fewest points that stay within `tol` of the line. */
function simplify(pts, tol) {
	if (pts.length < 3) return pts.slice();
	const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
	const stack = [[0, pts.length - 1]];
	while (stack.length) {
		const [a, b] = stack.pop(), A = pts[a], B = pts[b], dx = B[0] - A[0], dz = B[1] - A[1], len = Math.hypot(dx, dz) || 1;
		let far = 0, at = -1;
		for (let i = a + 1; i < b; i++) { const d = Math.abs((pts[i][0] - A[0]) * dz - (pts[i][1] - A[1]) * dx) / len; if (d > far) { far = d; at = i; } }
		if (far > tol) { keep[at] = 1; stack.push([a, at], [at, b]); }
	}
	return pts.filter((p, i) => keep[i]);
}
/** How far a point is from a polyline, and which way the line runs there. */
function nearLine(p, pts) {
	let best = Infinity, dir = [1, 0];
	for (let i = 1; i < pts.length; i++) {
		const A = pts[i - 1], B = pts[i], dx = B[0] - A[0], dz = B[1] - A[1], l2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((p[0] - A[0]) * dx + (p[1] - A[1]) * dz) / l2));
		const d = Math.hypot(p[0] - (A[0] + dx * t), p[1] - (A[1] + dz * t));
		if (d < best) { best = d; const l = Math.sqrt(l2); dir = [dx / l, dz / l]; }
	}
	return { d: best, dir };
}

/** Where a region's coordinates fall on its map: [x, z] in metres of game world. */
function placer(region) {
	const R = REGIONS[region], [lat0, lon0, lat1, lon1] = R.bbox, latC = (lat0 + lat1) / 2, lonC = (lon0 + lon1) / 2, S = R.scale;
	return (lat, lon) => [(lon - lonC) * Math.cos(latC * Math.PI / 180) * 111320 * S, -(lat - latC) * 110540 * S];
}
/** A region's landmarks, as the map file has them: { name, kind, x, z } and whatever else its row says (m: its model,
 * landmarks.js; face: the way its front faces, a compass bearing; prop / along: citymap.js). */
export function landmarksOf(region) {
	const place = placer(region), r1 = (v) => Math.round(v * 10) / 10;
	return [...REGIONS[region].landmarks, ...(MORE[region] || [])].map(([name, lat, lon, kind, more]) => { const p = place(lat, lon); return { name, kind, x: r1(p[0]), z: r1(p[1]), ...(more || {}), ...((MODEL[region] || {})[name] || {}) }; });
}

/** Raw OpenStreetMap JSON -> our map of the region. Pure: the same raw data gives the same map. */
export function build(region, raw) {
	const R = REGIONS[region], [lat0, lon0, lat1, lon1] = R.bbox, latC = (lat0 + lat1) / 2, lonC = (lon0 + lon1) / 2, S = R.scale;
	const kx = Math.cos(latC * Math.PI / 180) * 111320 * S, kz = 110540 * S;
	const place = (lat, lon) => [(lon - lonC) * kx, -(lat - latC) * kz];
	const half = [(lon1 - lonC) * kx, (lat1 - latC) * kz];
	const inside = (p) => Math.abs(p[0]) <= half[0] && Math.abs(p[1]) <= half[1];
	const at = new Map(); for (const e of raw.elements) if (e.type === 'node') at.set(e.id, place(e.lat, e.lon));
	const ways = raw.elements.filter((e) => e.type === 'way' && e.tags && e.nodes && e.nodes.length > 1);
	const rivers = ways.filter((w) => w.tags.waterway === 'river').map((w) => simplify(w.nodes.map((n) => at.get(n)).filter((p) => p && inside(p)), 2)).filter((p) => p.length > 1);

	// ---- which streets are kept: every road of class tertiary or bigger, and the side streets long enough to matter
	let roads = ways.filter((w) => w.tags.highway in CLASS_OF).map((w) => ({ id: w.id, cls: CLASS_OF[w.tags.highway], name: w.tags.name || w.tags.ref || '', oneway: w.tags.oneway === 'yes' || w.tags.highway === 'motorway' || w.tags.junction === 'roundabout' ? 1 : w.tags.oneway === '-1' ? -1 : 0, bridge: w.tags.bridge && w.tags.bridge !== 'no' ? 1 : 0, nodes: w.nodes.filter((n) => at.has(n) && inside(at.get(n))) })).filter((w) => w.nodes.length > 1);
	for (const w of roads) if (w.oneway < 0) { w.nodes.reverse(); w.oneway = 1; }
	const streetLen = new Map();
	for (const w of roads) if (w.cls === 4) streetLen.set(w.name, (streetLen.get(w.name) || 0) + lengthOf(w.nodes.map((n) => at.get(n))));
	roads = roads.filter((w) => w.cls !== 4 || (w.name && streetLen.get(w.name) >= KEEP_SIDE_STREET));
	// (a side street's way that hugs a bigger road, running the same way, is left out: there would be no room between them)
	const big = roads.filter((w) => w.cls < 4).map((w) => w.nodes.map((n) => at.get(n)));
	roads = roads.filter((w) => {
		if (w.cls !== 4) return true;
		const pts = w.nodes.map((n) => at.get(n)); let close = 0, n = 0;
		for (let i = 1; i < pts.length; i++) {
			const mid = [(pts[i - 1][0] + pts[i][0]) / 2, (pts[i - 1][1] + pts[i][1]) / 2], l = dist(pts[i - 1], pts[i]) || 1, dir = [(pts[i][0] - pts[i - 1][0]) / l, (pts[i][1] - pts[i - 1][1]) / l];
			n++;
			for (const b of big) { const q = nearLine(mid, b); if (q.d < TOO_CLOSE && Math.abs(q.dir[0] * dir[0] + q.dir[1] * dir[1]) > 0.8) { close++; break; } }
		}
		return close < n * 0.6;
	});

	// ---- cut at the junctions into edges
	const uses = new Map();
	for (const w of roads) w.nodes.forEach((n, i) => uses.set(n, (uses.get(n) || 0) + (i === 0 || i === w.nodes.length - 1 ? 2 : 1)));
	let edges = [];
	for (const w of roads) {
		let from = 0;
		for (let i = 1; i < w.nodes.length; i++) if (uses.get(w.nodes[i]) > 1 || i === w.nodes.length - 1) { edges.push({ a: w.nodes[from], b: w.nodes[i], pts: w.nodes.slice(from, i + 1).map((n) => at.get(n)), name: w.name, cls: w.cls, oneway: w.oneway, bridge: w.bridge }); from = i; }
	}
	edges = edges.filter((e) => e.a !== e.b);
	// ---- stubs go (twice: taking one away can leave another), then two edges that only meet each other become one
	const degree = () => { const d = new Map(); for (const e of edges) { d.set(e.a, (d.get(e.a) || 0) + 1); d.set(e.b, (d.get(e.b) || 0) + 1); } return d; };
	for (let pass = 0; pass < 3; pass++) { const d = degree(); edges = edges.filter((e) => !((d.get(e.a) === 1 || d.get(e.b) === 1) && lengthOf(e.pts) < STUB)); }
	for (let merged = true; merged;) {
		merged = false;
		const d = degree(), by = new Map();
		for (const e of edges) { for (const n of [e.a, e.b]) { if (!by.has(n)) by.set(n, []); by.get(n).push(e); } }
		for (const [n, list] of by) {
			if (d.get(n) !== 2 || list.length !== 2 || list[0] === list[1]) continue;
			let [p, q] = list;
			if (p.name !== q.name || p.cls !== q.cls || p.oneway !== q.oneway) continue;
			// (lined up so p ends at n and q starts there; a one-way pair that does not line up is left alone)
			if (p.a === n && q.b === n) [p, q] = [q, p];
			if (p.b !== n && !p.oneway) { p.pts.reverse(); [p.a, p.b] = [p.b, p.a]; }
			if (q.a !== n && !q.oneway) { q.pts.reverse(); [q.a, q.b] = [q.b, q.a]; }
			if (p.b !== n || q.a !== n || p.a === q.b) continue;
			p.pts = p.pts.concat(q.pts.slice(1)); p.b = q.b; p.bridge = p.bridge || q.bridge;
			edges.splice(edges.indexOf(q), 1); merged = true; break;
		}
	}
	// ---- only the largest connected piece
	{
		const adj = new Map(); for (const e of edges) { for (const [x, y] of [[e.a, e.b], [e.b, e.a]]) { if (!adj.has(x)) adj.set(x, []); adj.get(x).push(y); } }
		const seen = new Map(); let bestId = -1, bestN = 0, id = 0;
		for (const start of adj.keys()) { if (seen.has(start)) continue; let n = 0; const stack = [start]; seen.set(start, id); while (stack.length) { const x = stack.pop(); n++; for (const y of adj.get(x)) if (!seen.has(y)) { seen.set(y, id); stack.push(y); } } if (n > bestN) { bestN = n; bestId = id; } id++; }
		edges = edges.filter((e) => seen.get(e.a) === bestId);
	}
	// ---- numbered nodes, simplified bends, whole decimetres
	const ids = new Map(), nodes = [], r1 = (v) => Math.round(v * 10) / 10;
	const nodeOf = (n) => { if (!ids.has(n)) { ids.set(n, nodes.length); const p = at.get(n); nodes.push([r1(p[0]), r1(p[1])]); } return ids.get(n); };
	edges.sort((x, y) => x.cls - y.cls || x.name.localeCompare(y.name) || x.pts[0][0] - y.pts[0][0] || x.pts[0][1] - y.pts[0][1]);
	const out = edges.map((e) => { const a = nodeOf(e.a), b = nodeOf(e.b), pts = simplify(e.pts, BEND).map((p) => [r1(p[0]), r1(p[1])]); pts[0] = nodes[a].slice(); pts[pts.length - 1] = nodes[b].slice(); return { a, b, n: e.name, c: e.cls, ...(e.oneway ? { o: 1 } : {}), ...(e.bridge ? { br: 1 } : {}), p: pts.flat() }; });
	return {
		v: 1, region, name: R.name, scale: S, half: [Math.round(half[0]), Math.round(half[1])],
		source: '© OpenStreetMap contributors. Made from OpenStreetMap data, available under the Open Database License (ODbL): openstreetmap.org/copyright',
		classes: CLASSES, width: WIDTH, nodes, edges: out,
		rivers: rivers.map((p) => p.map((q) => [r1(q[0]), r1(q[1])]).flat()),
		landmarks: landmarksOf(region),
	};
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	const region = process.argv[2];
	// --landmarks: only the landmarks are written again (the streets in the file are left exactly as they are)
	if (REGIONS[region] && process.argv.includes('--landmarks')) { const f = path.join(ROOT, 'b333ps/data', region + '.json'), map = JSON.parse(fs.readFileSync(f, 'utf8')); map.landmarks = landmarksOf(region); fs.writeFileSync(f, JSON.stringify(map)); console.log(map.name + ': ' + map.landmarks.length + ' landmarks -> ' + path.relative(ROOT, f)); process.exit(0); }
	if (!REGIONS[region]) { console.error('usage: node tools/b333ps_roads.mjs <' + Object.keys(REGIONS).join('|') + '> --fetch | --raw <file> | --landmarks'); process.exit(2); }
	const rawAt = process.argv.indexOf('--raw'), file = rawAt > 0 ? process.argv[rawAt + 1] : path.join(os.tmpdir(), 'b333ps-osm-' + region + '.json');
	if (process.argv.includes('--fetch')) await fetchRaw(region, file);
	const map = build(region, JSON.parse(fs.readFileSync(file, 'utf8')));
	const outFile = path.join(ROOT, 'b333ps/data', region + '.json');
	fs.mkdirSync(path.dirname(outFile), { recursive: true });
	fs.writeFileSync(outFile, JSON.stringify(map));
	const km = map.edges.reduce((n, e) => { let l = 0; for (let i = 2; i < e.p.length; i += 2) l += Math.hypot(e.p[i] - e.p[i - 2], e.p[i + 1] - e.p[i - 1]); return n + l; }, 0) / 1000;
	const names = new Set(map.edges.map((e) => e.n).filter(Boolean));
	console.log(`${map.name}: ${map.nodes.length} junctions, ${map.edges.length} edges, ${km.toFixed(1)} km of road, ${names.size} named streets, ${map.half[0] * 2} x ${map.half[1] * 2} m, ${fs.statSync(outFile).size} bytes -> ${path.relative(ROOT, outFile)}`);
	console.log('by class:', CLASSES.map((c, i) => c + ' ' + map.edges.filter((e) => e.c === i).length).join(', '));
}
