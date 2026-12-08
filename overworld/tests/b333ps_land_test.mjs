// b333ps_land_test.mjs — b333ps simulator: the ponds and the greens (owner, 2026-12-08: "Draw those missing ponds &
// continue to improve & add detail to the environment"), and the railway, the paths, the side streets' poles and the
// hydrants (owner, 2026-12-08: "Let's make some more improvements"). Node only.
//   the tool    tools/b333ps_land.mjs on a made-up town: a pond comes out and a puddle does not, nor the water a river
//               of the map runs through; a park, a cemetery, a wood and a playing field with its sport; an outline in
//               two pieces is joined; one that leaves the map is cut off at its edge; the same data gives the same land
//   the maps    each shipped map has its land inside its bounds; East Providence has its ponds
//   the game    a pond is water (a car goes in, nothing is built or planted in it); no house or shop stands in a
//               park, a cemetery, a field or a wood; what stands on the land stands where it should; an outline cut
//               into triangles covers the same ground; a field is marked out inside itself
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../..');
const imp = (f) => import(pathToFileURL(path.join(ROOT, f)).href);
const T = await imp('tools/b333ps_land.mjs'), TR = await imp('tools/b333ps_roads.mjs'), RD = await imp('b333ps/js/roads.js'), WT = await imp('b333ps/js/water.js'), CM = await imp('b333ps/js/citymap.js'), SC = await imp('b333ps/js/scenery.js'), RG = await imp('b333ps/js/regions.js'), L = await imp('b333ps/js/land.js');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify;

// ---------------------------------------------------------------- the tool, on a made-up town
{
	const [lat0, lon0, lat1, lon1] = TR.REGIONS.pawtucket.bbox, latC = (lat0 + lat1) / 2, lonC = (lon0 + lon1) / 2, kx = Math.cos(latC * Math.PI / 180) * 111320, S = TR.REGIONS.pawtucket.scale;
	// (real metres east and north of the middle of the map: the tool compresses them)
	const g = (x, n) => ({ lat: latC + n / 110540, lon: lonC + x / kx }), box = (x0, n0, x1, n1) => [g(x0, n0), g(x1, n0), g(x1, n1), g(x0, n1), g(x0, n0)];
	const raw = () => ({ elements: [
		{ type: 'way', id: 1, tags: { natural: 'water', name: 'The Pond' }, geometry: box(100, 100, 200, 160) },
		{ type: 'way', id: 2, tags: { natural: 'water' }, geometry: box(400, 100, 404, 104) },                       // a puddle
		{ type: 'way', id: 3, tags: { natural: 'water' }, geometry: box(-600, -900, -500, 900) },                    // the river's own water
		{ type: 'way', id: 4, tags: { natural: 'water', water: 'river' }, geometry: box(-900, 500, -800, 600) },     // said to be river
		{ type: 'way', id: 5, tags: { leisure: 'park', name: 'Brand Name Bank Park' }, geometry: box(0, 0, 300, 300) },
		{ type: 'way', id: 6, tags: { leisure: 'pitch', sport: 'soccer;rugby' }, geometry: box(20, 20, 90, 70) },
		{ type: 'way', id: 7, tags: { landuse: 'cemetery' }, geometry: box(-300, 0, -100, 150) },
		{ type: 'relation', id: 8, tags: { natural: 'wood' }, members: [
			{ type: 'way', role: 'outer', geometry: [g(500, 0), g(700, 0), g(700, 200)] },
			{ type: 'way', role: 'outer', geometry: [g(500, 0), g(500, 200), g(700, 200)] },                          // (written the other way round)
			{ type: 'way', role: 'inner', geometry: box(550, 50, 600, 100) } ] },
		{ type: 'way', id: 9, tags: { leisure: 'park' }, geometry: box(1000, 0, 99999, 400) },                        // runs off the map
		{ type: 'way', id: 10, tags: { leisure: 'park' }, geometry: box(900, 900, 910, 910) },                        // too small to be a park
		{ type: 'way', id: 11, tags: { highway: 'residential' }, geometry: [g(0, 0), g(10, 0)] },
		// the railway: a main line under wires with a second track beside it, a branch, a yard track, a tunnel, and a line that leaves the map
		{ type: 'way', id: 20, tags: { railway: 'rail', electrified: 'contact_line' }, geometry: [g(-1200, -1200), g(0, -1100), g(1200, -1200)] },
		{ type: 'way', id: 21, tags: { railway: 'rail' }, geometry: [g(-1100, -1195), g(0, -1104), g(1000, -1190)] },
		{ type: 'way', id: 22, tags: { railway: 'rail' }, geometry: [g(0, -1100), g(0, -700)] },
		{ type: 'way', id: 23, tags: { railway: 'rail', service: 'yard' }, geometry: [g(300, -1000), g(600, -1000)] },
		{ type: 'way', id: 24, tags: { railway: 'rail', tunnel: 'yes' }, geometry: [g(300, -900), g(600, -900)] },
		{ type: 'way', id: 25, tags: { railway: 'rail' }, geometry: [g(1200, 1300), g(99999, 1300)] },
		// the paths: one across the park, a pavement, a path along a street (not on a green), a cycle path, a stub
		{ type: 'way', id: 30, tags: { highway: 'footway' }, geometry: [g(120, 200), g(200, 250), g(290, 280)] },
		{ type: 'way', id: 31, tags: { highway: 'footway', footway: 'sidewalk' }, geometry: [g(10, 290), g(290, 290)] },
		{ type: 'way', id: 32, tags: { highway: 'footway' }, geometry: [g(-900, -300), g(-700, -300)] },
		{ type: 'way', id: 33, tags: { highway: 'cycleway' }, geometry: [g(-900, -400), g(-700, -400)] },
		{ type: 'way', id: 34, tags: { highway: 'path' }, geometry: [g(150, 180), g(160, 185)] },
	] });
	const river = [[-550 * S, 800 * S, -550 * S, -800 * S]], got = T.measure('pawtucket', raw(), river);
	const pts = (p) => { const o = []; for (let i = 0; i < p.length; i += 2) o.push([p[i], p[i + 1]]); return o; }, near = (a, b, tol) => Math.abs(a - b) <= tol;
	A(got.ponds.length === 1 && near(T.areaOf(pts(got.ponds[0])), 100 * 60 * S * S, 2), 'one pond comes out, at the map\'s scale: not the puddle, nor the water the river runs through, nor water said to be river', J(got.ponds.map((p) => p.length)));
	const kinds = got.greens.map((q) => q.k);
	A(J(kinds) === J(['park', 'park', 'wood', 'grave', 'pitch']) && got.greens[4].s === 'soccer', 'the greens: the parks, the wood and the cemetery, the biggest first, and the playing field last with its first sport', J(kinds));
	A(got.greens.every((q) => J(Object.keys(q).sort()) === J(q.k === 'pitch' ? ['k', 'p', 's'] : ['k', 'p'])), 'no green keeps its name (a park can be named for a business)');
	const wood = got.greens.find((q) => q.k === 'wood');
	A(near(T.areaOf(pts(wood.p)), 200 * 200 * S * S, 2), 'an outline in two pieces is joined into one, whichever way each piece was written (its hole is not cut out)', T.areaOf(pts(wood.p)));
	const big = got.greens[0], half = RD.loadRoads(JSON.parse(fs.readFileSync(path.join(ROOT, 'b333ps/data/pawtucket.json'), 'utf8'))).half;
	A(big.k === 'park' && pts(big.p).every((p) => Math.abs(p[0]) <= half[0] && Math.abs(p[1]) <= half[1]) && Math.max(...pts(big.p).map((p) => p[0])) > half[0] - 2, 'a park that runs off the map is cut off at the map\'s edge');
	A([...got.ponds.map(pts), ...got.greens.map((q) => pts(q.p))].every((o) => T.areaOf(o) > 0), 'every outline goes the same way round');
	A(J(T.measure('pawtucket', raw(), river)) === J(got), 'the same data gives the same land, to the byte');
	const len = (p) => { let s = 0; for (let i = 2; i < p.length; i += 2) s += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); return s; };
	A(got.rails.length === 3 && got.rails[0].n === 2 && got.rails[0].e === 1 && got.rails.slice(1).every((q) => q.n === 1 && !q.e) && got.rails.some((q) => near(len(q.p), 400 * S, 2)) && got.rails.some((q) => Math.max(...pts(q.p).map((p) => p[0])) > half[0] - 2), 'the railway: the main line with its second track as one bed under its wires, the branch, and the line that leaves the map; not the yard, nor the tunnel', J(got.rails.map((q) => [q.n, q.e, Math.round(len(q.p))])));
	A(got.rails.every((q) => pts(q.p).every((p) => Math.abs(p[0]) <= half[0] && Math.abs(p[1]) <= half[1])), 'a line that leaves the map is cut off at its edge');
	A(got.paths.length === 2 && near(len(got.paths[1]), (Math.hypot(80, 50) + Math.hypot(90, 30)) * S, 2) && near(len(got.paths[0]), 200 * S, 2), 'the paths: the one across the park and the cycle path; not the pavement, nor a footway off the greens, nor a stub', J(got.paths.map((p) => Math.round(len(p)))));
	A(T.measure('pawtucket', raw(), []).ponds.length === 2, 'with no river on the map, the river\'s own water is a pond like any other');
}

// ---------------------------------------------------------------- the shipped maps, and the game on them
const count = {};
for (const region of ['pawtucket', 'providence', 'eastprov']) {
	const json = JSON.parse(fs.readFileSync(path.join(ROOT, 'b333ps/data', region + '.json'), 'utf8')), R = RD.loadRoads(json), plan = CM.planCity(R, 401, RG.REGIONS[region].city), W = WT.makeWater(R, CM.CITY.SIDEWALK);
	const n = (k) => R.greens.filter((q) => q.k === k).length; count[region] = { ponds: R.ponds.length, park: n('park'), grave: n('grave'), pitch: n('pitch'), wood: n('wood'), rails: R.rails.length, wired: R.rails.filter((q) => q.e).length, paths: R.paths.length };
	const all = [...R.ponds, ...R.greens.map((q) => q.pts)];
	A([...R.rails.map((q) => q.pts), ...R.paths].every((o) => o.length >= 2 && o.every((p) => Math.abs(p[0]) <= R.half[0] && Math.abs(p[1]) <= R.half[1])) && R.paths.length <= T.LAND.PATHS, R.name + ': its railway and its paths are inside the map');
	A(all.length > 30 && all.every((o) => o.length >= 3 && o.every((p) => Math.abs(p[0]) <= R.half[0] && Math.abs(p[1]) <= R.half[1])) && fs.statSync(path.join(ROOT, 'b333ps/data', region + '.json')).size < 140000, R.name + ': ' + J(count[region]) + ', every outline inside the map, and the map still a small file');
	// an outline cut into triangles covers the same ground, and a pond's are small
	let off = 0, long = 0;
	for (const o of all) { const tris = L.triangles(o), sum = tris.reduce((s, t) => s + L.areaOf(t), 0); if (Math.abs(sum - L.areaOf(o)) > 0.02 * L.areaOf(o) + 1) off++; }
	for (const o of R.ponds) for (const [a, b, c] of L.finer(L.triangles(o), 11)) long = Math.max(long, Math.hypot(b[0] - a[0], b[1] - a[1]), Math.hypot(c[0] - b[0], c[1] - b[1]), Math.hypot(a[0] - c[0], a[1] - c[1]));
	A(off === 0 && long <= 11.001, R.name + ': each outline\'s triangles cover what the outline does, and no side of a pond\'s is over 11 m', J([off, long]));
	// a pond is water
	const deep = R.ponds.map((o) => { let best = null; const B = [Math.min(...o.map((p) => p[0])), Math.min(...o.map((p) => p[1])), Math.max(...o.map((p) => p[0])), Math.max(...o.map((p) => p[1]))]; for (let i = 0; i < 400; i++) { const x = B[0] + (B[2] - B[0]) * ((i * 0.618) % 1), z = B[1] + (B[3] - B[1]) * ((i * 0.381) % 1), d = L.edgeDist(o, x, z); if (!best || d < best.d) best = { x, z, d }; } return best; });
	const dryRoad = (q) => { const road = RD.nearest(R, q.x, q.z, 30); return !!road && road.d < R.edges[road.e].w / 2 + CM.CITY.SIDEWALK + 0.3; };
	A(deep.every((q) => q.d < 0 && WT.bankDist(R, q.x, q.z) <= q.d + 1e-9 && (W.wet(q.x, q.z) || q.d > -WT.WATER.SHORE || dryRoad(q)) && !W.dryLand(q.x, q.z)), R.name + ': the middle of each of its ' + R.ponds.length + ' ponds is water: a car driven there goes in, and none is put back there');
	A(WT.bankDist({ rivers: [], ponds: [] }, 5, 5) === Infinity && WT.bankDist({ rivers: [] }, 5, 5) === Infinity, 'a map with no water at all has none anywhere');
	// nothing ordinary is built on a green or in a pond; a landmark may stand in a park
	const cornersOf = (b) => { const s = Math.sin(b.yaw), c = Math.cos(b.yaw); return [[0, 0], [-b.hx, -b.hz], [b.hx, -b.hz], [b.hx, b.hz], [-b.hx, b.hz]].map(([lx, lz]) => [b.x + lx * c + lz * s, b.z - lx * s + lz * c]); };
	const homes = plan.buildings.filter((b) => !b.name), onGreen = homes.filter((b) => cornersOf(b).some((p) => L.greenAt(R, p[0], p[1]))), inPond = plan.buildings.filter((b) => cornersOf(b).some((p) => L.pondDist(R, p[0], p[1]) < 3));
	A(homes.length > 1200 && onGreen.length === 0 && inPond.length === 0, R.name + ': none of its ' + homes.length + ' houses and shops stands in a park, a cemetery, a field or a wood, and nothing is built in a pond', J([onGreen.length, inPond.length]));
	// nothing ordinary is built on the railway, and it is the stone of its bed all the way along
	const onRail = homes.filter((b) => cornersOf(b).some((p) => L.railDist(R, p[0], p[1]) < 2));
	A(onRail.length === 0 && R.rails.every((q) => q.pts.every((p) => L.railDist(R, p[0], p[1]) <= -L.bedOf(q) + 1e-9)) && L.railDist({ rails: [] }, 0, 0) === Infinity && L.railDist({}, 0, 0) === Infinity, R.name + ': no house or shop stands on the railway (' + R.rails.length + ' lines)', J(onRail.length));
	// what grows and stands on the land
	const P = SC.plantTown(R, plan, RD.nearest, { sidewalk: CM.CITY.SIDEWALK }), by = (k) => P.bits.filter((q) => q.k === k), green = (q) => L.greenAt(R, q.x, q.z);
	const wetTrees = P.trees.filter((t) => WT.bankDist(R, t.x, t.z) < 2.4), pitchTrees = P.trees.filter((t) => (green(t) || {}).k === 'pitch'), inWood = P.trees.filter((t) => (green(t) || {}).k === 'wood').length;
	A(wetTrees.length === 0 && pitchTrees.length === 0 && P.trees.length < 3200 && (n('wood') === 0 || inWood > n('wood')), R.name + ': ' + P.trees.length + ' trees, ' + inWood + ' of them in its woods, none in the water and none on a playing field', J([wetTrees.length, pitchTrees.length]));
	const masts = by('mast'), poles = by('pole'), hydrants = by('hydrant'), wiredLines = R.rails.filter((q) => q.e);
	A(P.trees.every((t) => L.railDist(R, t.x, t.z) >= 2.3) && masts.every((q) => wiredLines.some((w) => Math.abs(L.railDist({ rails: [w] }, q.x, q.z) - 0.7) < 0.05)) && (masts.length > 0) === (wiredLines.length > 0) && masts.length <= L.LAND.MOST.mast + wiredLines.length && masts.filter((q) => q.to).length >= masts.length * 0.7, R.name + ': no tree grows on the railway; ' + masts.length + ' masts stand beside the lines that have wires, and nowhere else, most with the wire going on to the next');
	A(poles.length > 50 && poles.length <= SC.STREET.POLES + 400 && poles.every((q) => { const o = RD.nearest(R, q.x, q.z, 12); return o && R.edges[o.e].cls === 4 ? o.d > R.edges[o.e].w / 2 + 0.5 && o.d < R.edges[o.e].w / 2 + 3.01 : !!o; }) && poles.filter((q) => q.to).every((q) => Math.hypot(q.to[0] - q.x, q.to[1] - q.z) < 90) && poles.filter((q) => q.to).length > poles.length * 0.4 && hydrants.length > 20 && hydrants.length <= SC.STREET.HYDRANTS, R.name + ': ' + poles.length + ' poles stand on the pavements of its side streets, their wires going on to the next, and ' + hydrants.length + ' hydrants at the kerb');
	const stones = by('stone'), fences = by('fence'), reeds = by('reed'), rocks = by('rock'), ducks = by('duck'), benches = by('bench');
	A(stones.every((q) => (green(q) || {}).k === 'grave') && (n('grave') === 0) === (stones.length === 0) && stones.length <= L.LAND.MOST.stone && fences.length <= L.LAND.MOST.fence, R.name + ': ' + stones.length + ' headstones, every one in a cemetery, and ' + fences.length + ' lengths of fence round them');
	A(reeds.every((q) => WT.bankDist(R, q.x, q.z) < 0.01 && WT.bankDist(R, q.x, q.z) > -2.7) && rocks.every((q) => WT.bankDist(R, q.x, q.z) > 0) && reeds.length + rocks.length > 30, R.name + ': ' + reeds.length + ' clumps of reeds stand in the shallows and ' + rocks.length + ' rocks on the bank');
	A(ducks.every((q) => L.pondDist(R, q.x, q.z) < -2.9) && ducks.length <= L.LAND.MOST.duck && (ducks.length > 0 || !R.ponds.some((o) => L.areaOf(o) > 3000)), R.name + ': ' + ducks.length + ' ducks, each well out on a pond');
	A(benches.every((q) => (green(q) || {}).k === 'park') && benches.length > 10, R.name + ': ' + benches.length + ' benches, each in a park');
	const taken = (q, room) => { const road = RD.nearest(R, q.x, q.z, 40); return (!!road && road.d < R.edges[road.e].w / 2 + CM.CITY.SIDEWALK + room) || plan.buildings.some((b) => { const c = Math.cos(b.yaw), s = Math.sin(b.yaw), dx = q.x - b.x, dz = q.z - b.z; return Math.abs(dx * c - dz * s) < b.hx + room && Math.abs(dx * s + dz * c) < b.hz + room; }); };
	A([...masts, ...poles, ...hydrants].every((q) => !taken({ x: q.x, z: q.z }, -2.6) && WT.bankDist(R, q.x, q.z) > 0.4), R.name + ': none of those stands in a roadway, in a building or in the water');
	A([...stones, ...benches, ...fences, ...reeds, ...rocks].every((q) => !taken(q, 0.3)), R.name + ': none of them stands in a street, on a pavement or in a building');
	// each playing field is marked out inside itself, and has what its sport needs
	const fields = R.greens.filter((q) => q.k === 'pitch'), marks = fields.map((q) => ({ q, m: L.marksOf(q) })), out = marks.filter(({ q, m }) => m.lines.flat().some((p) => L.edgeDist(q.pts, p[0], p[1]) > 12));
	const posts = (s) => marks.filter(({ q }) => q.s === s).map(({ m }) => m.posts.map((p) => p.k).join());
	A(out.length === 0 && marks.every(({ m }) => /^#[0-9a-f]{6}$/.test(m.turf)) && posts('baseball').every((p) => p === 'stop') && marks.filter(({ q }) => q.s === 'baseball').every(({ m }) => m.dirt && m.dirt.length === 4 && m.bases.length === 4) && posts('american_football').every((p) => p === 'uprights,uprights') && posts('soccer').every((p) => p === '' || p === 'goal,goal'), R.name + ': its ' + fields.length + ' playing fields are marked out inside themselves: a diamond has its infield and backstop, a football field its uprights, a soccer field its goals', J([out.length, posts('soccer')]));
	A(P.bits.filter((q) => ['goal', 'uprights', 'stop', 'hoop', 'net'].includes(q.k)).length === marks.reduce((s, { m }) => s + m.posts.length, 0), R.name + ': and every goal, backstop and hoop is stood on its field');
	A(J(SC.plantTown(R, plan, RD.nearest, { sidewalk: CM.CITY.SIDEWALK })) === J(P), R.name + ': the same town gives the same land, to the byte');
}
A(count.eastprov.ponds >= 10 && count.pawtucket.ponds >= 1 && count.pawtucket.grave >= 4 && count.providence.park >= 40, 'East Providence has its ponds, Pawtucket its cemeteries and Providence its parks', J(count));
A(count.pawtucket.wired >= 1 && count.providence.wired >= 1 && count.eastprov.rails >= 1 && count.eastprov.wired === 0 && count.providence.paths > 40 && count.eastprov.paths > 20, 'the main line runs under its wires through Pawtucket and Providence; East Providence has a line with none; the parks have their paths', J(count));

// ---------------------------------------------------------------- the geometry
{
	const sq = [[0, 0], [10, 0], [10, 10], [0, 10]], ell = [[0, 0], [10, 0], [10, 4], [4, 4], [4, 10], [0, 10]];
	A(L.inside(sq, 5, 5) && !L.inside(sq, 11, 5) && L.inside(ell, 2, 8) && !L.inside(ell, 8, 8), 'inside: in a square, in the arm of an L, and not in its notch');
	A(L.edgeDist(sq, 5, 5) === -5 && L.edgeDist(sq, 13, 5) === 3 && Math.abs(L.edgeDist(ell, 7, 7) - 3) < 1e-9, 'edgeDist: 5 m inside, 3 m outside, 3 m out in the notch');
	A(L.triangles(ell).length === 4 && Math.abs(L.triangles(ell).reduce((s, t) => s + L.areaOf(t), 0) - 64) < 1e-9 && L.triangles(ell.slice().reverse()).length === 4, 'an L of six corners is four triangles, 64 square metres of them, whichever way round it is written');
	const F = L.fieldOf([[0, 0], [30, 30], [20, 40], [-10, 10]]);
	A(Math.abs(F.hl - Math.hypot(30, 30) / 2) < 1e-6 && Math.abs(F.hw - Math.hypot(10, 10) / 2) < 1e-6 && Math.abs(Math.abs(F.u[0]) - Math.SQRT1_2) < 1e-6 && Math.abs(F.c[0] - 10) < 1e-6 && Math.abs(F.c[1] - 20) < 1e-6, 'fieldOf: a field lying on the slant is found long the way it lies', J(F));
	const R = { greens: [{ k: 'park', pts: [[0, 0], [100, 0], [100, 100], [0, 100]] }, { k: 'pitch', s: 'soccer', pts: [[10, 10], [60, 10], [60, 40], [10, 40]] }], ponds: [[[70, 70], [90, 70], [90, 90], [70, 90]]] };
	A(L.greenAt(R, 20, 20).k === 'pitch' && L.greenAt(R, 80, 20).k === 'park' && L.greenAt(R, 200, 20) === null && L.pondDist(R, 80, 80) === -10 && L.pondDist(R, 60, 80) === 10 && L.pondDist({}, 0, 0) === Infinity, 'greenAt: a field before the park it lies in; pondDist: in the pond and beside it');
}

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
