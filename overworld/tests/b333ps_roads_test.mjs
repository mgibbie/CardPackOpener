// b333ps_roads_test.mjs — b333ps simulator, stage 1: the road map (tools/b333ps_roads.mjs makes it from
// OpenStreetMap; b333ps/js/roads.js reads it; b333ps/data/pawtucket.json is the first one). Node only.
//   the tool    on a small made-up town: it compresses, keeps the big roads and the long side streets, drops what runs
//               too close beside a bigger road, cuts at junctions, joins what only meets itself, drops stubs and
//               islands, keeps one-way streets one-way, and gives the same map from the same data
//   Pawtucket   the shipped map is one connected city with its real streets, inside its bounds, credited
//   questions   the nearest road to a point, the street's name there, a point along an edge, and a route that obeys
//               the one-way streets
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../..');
const imp = (f) => import(pathToFileURL(path.join(ROOT, f)).href);
const T = await imp('tools/b333ps_roads.mjs'), RD = await imp('b333ps/js/roads.js');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify;

// ---------------------------------------------------------------- the tool, on a made-up town
{
	// a town drawn in the middle of Pawtucket's own box, in metres from its centre (real metres: the tool compresses them)
	const [lat0, lon0, lat1, lon1] = T.REGIONS.pawtucket.bbox, latC = (lat0 + lat1) / 2, lonC = (lon0 + lon1) / 2, kx = Math.cos(latC * Math.PI / 180) * 111320, S = T.REGIONS.pawtucket.scale;
	const elements = []; let id = 1; const nodeAt = new Map();
	const node = (x, n) => { const key = x + ',' + n; if (!nodeAt.has(key)) { nodeAt.set(key, id); elements.push({ type: 'node', id: id++, lat: latC + n / 110540, lon: lonC + x / kx }); } return nodeAt.get(key); };
	const way = (tags, pts) => elements.push({ type: 'way', id: id++, tags, nodes: pts.map(([x, n]) => node(x, n)) });
	way({ highway: 'primary', name: 'Main Street' }, [[-600, 0], [-200, 0], [0, 0], [200, 0], [600, 0]]);                       // west to east, through three junctions
	way({ highway: 'secondary', name: 'Broad Street' }, [[0, -500], [0, -250], [0, 0], [0, 250], [0, 500]]);                               // south to north, crossing it
	way({ highway: 'residential', name: 'Long Lane' }, [[-200, 0], [-200, 300], [-200, 600], [200, 600], [200, 250], [200, 0]]);             // a long side street: a loop off Main Street
	way({ highway: 'residential', name: 'Short Court' }, [[400, 0], [400, 120]]);                                                // a short one: left out
	way({ highway: 'residential', name: 'Hugging Way' }, [[-600, 30], [-250, 30], [-250, 0]]);                                   // long, but it runs right beside Main Street
	way({ highway: 'tertiary', name: 'One Way', oneway: 'yes' }, [[0, 250], [100, 250], [200, 250]]);                           // one-way, east
	way({ highway: 'tertiary', name: 'Other Way', oneway: '-1' }, [[0, -250], [150, -250], [300, -250]]);                       // one-way, written backwards: it runs west
	way({ highway: 'secondary', name: 'Far Island' }, [[-1300, 1300], [-1100, 1300]]);                                           // joined to nothing
	way({ highway: 'residential', name: 'Out of Town' }, [[4000, 0], [5000, 0]]);                                                // outside the box
	way({ waterway: 'river', name: 'The River' }, [[-900, -900], [-900, 900]]);
	way({ highway: 'footway', name: 'A Path' }, [[0, 0], [50, 50]]);
	const raw = { elements }, map = T.build('pawtucket', raw), again = T.build('pawtucket', JSON.parse(J(raw)));
	const names = [...new Set(map.edges.map((e) => e.n))].sort(), R = RD.loadRoads(map);
	A(J(map) === J(again), 'the same data gives the same map, to the byte');
	A(J(names) === J(['Broad Street', 'Long Lane', 'Main Street', 'One Way', 'Other Way']), 'kept: the main roads, the long side street and the one-way streets. Left out: the short court, the street hugging Main Street, the island, the path, and what is out of town', J(names));
	const main = R.edges.filter((e) => e.name === 'Main Street'), total = main.reduce((n, e) => n + e.len, 0);
	A(Math.abs(total - 1200 * S) < 2 && main.length === 4, `Main Street is cut at its junctions into 4 edges, and is ${Math.round(total)} m long (1,200 m of real road, compressed by ${S})`, J([main.length, total]));
	const lane = R.edges.filter((e) => e.name === 'Long Lane');
	A(lane.length === 2 && lane.reduce((n, e) => n + e.pts.length, 0) === 6 && Math.abs(lane.reduce((n, e) => n + e.len, 0) - 1600 * S) < 2, 'the side street is cut only where another street meets it (2 edges); its corners are kept and the spare point along its straight is dropped', J(lane.map((e) => e.pts.length)));
	const one = R.edges.find((e) => e.name === 'One Way'), other = R.edges.find((e) => e.name === 'Other Way');
	A(one.oneway && R.nodes[one.a].x < R.nodes[one.b].x && other.oneway && R.nodes[other.a].x > R.nodes[other.b].x, 'a one-way street keeps its direction (east), and one written backwards is turned round (west)');
	A(R.nodes.every((n) => n.out.length >= 1) && map.rivers.length === 1 && map.rivers[0].length === 4, 'every junction has a road; the river is there as a line');
	// north is -Z, east is +X: the map is not mirrored
	const north = R.edges.find((e) => e.name === 'Broad Street' && e.pts.some((p) => p[1] < -100)), east = main.find((e) => e.pts.some((p) => p[0] > 100));
	A(!!north && !!east && map.landmarks.length === T.landmarksOf('pawtucket').length && map.landmarks.length > T.REGIONS.pawtucket.landmarks.length, 'north is -Z and east is +X (Broad Street runs to -Z going north, Main Street to +X going east)');
	// a route obeys the one-way streets
	const at = (x, n) => RD.nodeNear(R, x * S, -n * S), a = at(0, 250), b = at(200, 250);
	const there = RD.route(R, a, b), back = RD.route(R, b, a), len = (r) => r.reduce((n, s) => n + R.edges[s.e].len, 0);
	A(there.length === 1 && R.edges[there[0].e].name === 'One Way' && back.length > 1 && !back.some((s) => R.edges[s.e].name === 'One Way') && len(back) > len(there) * 2, `a route takes the one-way street with it (${Math.round(len(there))} m) and goes round against it (${Math.round(len(back))} m)`, J([there, back]));
	A(RD.route(R, a, a).length === 0, 'a route from a place to itself is no drive at all');
}

// ---------------------------------------------------------------- Pawtucket, as shipped
{
	const json = JSON.parse(fs.readFileSync(path.join(ROOT, 'b333ps/data/pawtucket.json'), 'utf8')), R = RD.loadRoads(json);
	const km = R.edges.reduce((n, e) => n + e.len, 0) / 1000, names = new Set(R.edges.map((e) => e.name).filter(Boolean));
	A(R.name === 'Pawtucket' && R.nodes.length > 200 && R.edges.length > 300 && km > 25 && km < 60 && fs.statSync(path.join(ROOT, 'b333ps/data/pawtucket.json')).size < 120000, `Pawtucket: ${R.nodes.length} junctions, ${R.edges.length} edges, ${km.toFixed(1)} km of road in ${R.half[0] * 2} by ${R.half[1] * 2} m, a small file`);
	const want = ['Main Street', 'Broadway', 'East Avenue', 'Exchange Street', 'Division Street', 'Mineral Spring Avenue', 'Armistice Boulevard', 'I 95'];
	A(want.every((n) => names.has(n)) && names.size > 60, `its real streets are there by name (${names.size} of them: Main Street, Broadway, East Avenue, I-95 ...)`, J(want.filter((n) => !names.has(n))));
	A(/OpenStreetMap contributors/.test(R.source) && /ODbL|Open Database License/.test(R.source), 'the map carries its credit: OpenStreetMap contributors, ODbL');
	A(R.edges.every((e) => e.len > 0.5 && e.pts.length >= 2 && e.pts.every((p) => Math.abs(p[0]) <= R.half[0] + 1 && Math.abs(p[1]) <= R.half[1] + 1) && e.w >= 7), 'every edge has length, a width, and lies inside the region');
	A(R.edges.every((e) => { const a = R.nodes[e.a], b = R.nodes[e.b], p = e.pts[0], q = e.pts[e.pts.length - 1]; return p[0] === a.x && p[1] === a.z && q[0] === b.x && q[1] === b.z; }), 'every edge starts and ends exactly on its junctions');
	// one city: every junction can be reached from every other (as a walker would: ignoring one-way)
	const seen = new Uint8Array(R.nodes.length), stack = [0]; seen[0] = 1; let n = 0;
	while (stack.length) { const x = stack.pop(); n++; for (const i of R.nodes[x].out) { const e = R.edges[i], y = e.a === x ? e.b : e.a; if (!seen[y]) { seen[y] = 1; stack.push(y); } } }
	A(n === R.nodes.length, 'it is one connected city: no island of streets');
	// and a driver can get between its landmarks, obeying the one-way streets
	const street = R.nodes.map((n, i) => i).filter((i) => R.nodes[i].out.some((e) => R.edges[e].cls >= 1 && R.edges[e].cls <= 4)), nearStreet = (l) => street.reduce((best, i) => (Math.hypot(R.nodes[i].x - l.x, R.nodes[i].z - l.z) < Math.hypot(R.nodes[best].x - l.x, R.nodes[best].z - l.z) ? i : best), street[0]);
	const at = R.landmarks.filter((l) => !l.prop).map(nearStreet); let ok = 0, longest = 0;   // (from the junction of streets nearest each: not one out on the highway, which a church beside it is nearer to. And not the bridges' own)
	for (const a of at) for (const b of at) { const r = RD.route(R, a, b); if (r) { ok++; longest = Math.max(longest, r.reduce((m, s) => m + R.edges[s.e].len, 0)); } }
	A(R.landmarks.length >= 40 && ok === at.length * at.length && longest < 3000, `a driver can get from any of its ${R.landmarks.length} landmarks to any other (the longest drive: ${Math.round(longest)} m)`, J([ok, longest]));
	A(R.landmarks.every((l) => Math.abs(l.x) < R.half[0] && Math.abs(l.z) < R.half[1] && RD.nearest(R, l.x, l.z, 120)), 'every landmark is in the region and within 120 m of a road');
	const one = R.edges.filter((e) => e.oneway), mw = R.edges.filter((e) => e.cls === 0);
	A(mw.length > 5 && mw.every((e) => e.oneway) && one.length > mw.length, `the highway's two sides are one-way (${mw.length} edges), and so are ${one.length - mw.length} other stretches`);
	// questions
	const e = R.edges.find((x) => x.name === 'Main Street' && x.len > 30), mid = RD.pointAt(R, e.i, e.len / 2);
	const off = { x: mid.x - mid.dz * 3, z: mid.z + mid.dx * 3 }, near = RD.nearest(R, off.x, off.z, 30);
	A(near && R.edges[near.e].name === 'Main Street' && Math.abs(near.d - 3) < 0.6 && near.side === 1 && RD.streetAt(R, off.x, off.z) === 'Main Street', 'three metres to the right of the middle of Main Street: the nearest road is Main Street, 3 m away, and you are on its right', J(near));
	const start = RD.pointAt(R, e.i, 0), end = RD.pointAt(R, e.i, e.len + 50);
	A(start.x === e.pts[0][0] && Math.abs(end.x - e.pts[e.pts.length - 1][0]) < 1e-6 && Math.abs(Math.hypot(mid.dx, mid.dz) - 1) < 1e-6, 'a point along an edge runs from its first junction to its last, and says which way the road runs');
	A(RD.nearest(R, 5000, 5000, 60) === null && RD.streetAt(R, 5000, 5000) === '', 'far from any road, there is no nearest road and no street name');
	let threw = false; try { RD.loadRoads({ v: 99 }); } catch (err) { threw = true; }
	A(threw, 'a map of a format this does not read is refused');
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
