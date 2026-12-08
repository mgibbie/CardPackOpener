// b333ps_rivers_test.mjs — b333ps simulator: the rivers are as wide as the real ones (owner, 2026-12-07: "greater
// fidelity to actual Rhode Island"). They were all 26 m across, the Seekonk and a brook alike. Node only.
//   the tool    tools/b333ps_rivers.mjs on a made-up river: it finds the middle of the water and half its width at each
//               point, at the map's scale; takes no seam, island or far-off pond for a bank; gives a river with no
//               water drawn the least width; and gives the same rivers from the same data
//   the maps    each shipped map has a width for every point of every river; the Seekonk is wide, the Blackstone at
//               Slater Mill is not, the Woonasquatucket is a few metres; a map with no widths is 13 m either side
//   the water   water.js: how far a point is from the water's edge; out in the Seekonk, far from its middle, is wet
//   the town    nothing is built in the water, in any of the three; every road over it has rails
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../..');
const imp = (f) => import(pathToFileURL(path.join(ROOT, f)).href);
const T = await imp('tools/b333ps_rivers.mjs'), TR = await imp('tools/b333ps_roads.mjs'), RD = await imp('b333ps/js/roads.js'), WT = await imp('b333ps/js/water.js'), CM = await imp('b333ps/js/citymap.js'), RG = await imp('b333ps/js/regions.js');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify, r1 = (v) => Math.round(v * 10) / 10;

// ---------------------------------------------------------------- the tool, on a made-up river
{
	// Pawtucket's box. A river runs north along one line of longitude; its water is 150 m of real ground across, drawn
	// in two pieces that meet at a seam, and lies mostly to the east of the line (50 m west of it, 100 m east).
	const [lat0, lon0, lat1, lon1] = TR.REGIONS.pawtucket.bbox, latC = (lat0 + lat1) / 2, lonC = (lon0 + lon1) / 2, S = TR.REGIONS.pawtucket.scale, perLon = Math.cos(latC * Math.PI / 180) * 111320, perLat = 110540;
	const g = (east, north) => ({ lat: latC + north / perLat, lon: lonC + east / perLon });   // (metres of real ground from the middle of the map)
	const box = (w, e, s, n) => [g(w, s), g(e, s), g(e, n), g(w, n), g(w, s)];
	const lower = box(-50, 100, -900, 0), upper = [g(-50, 0), g(100, 0), g(100, 900), g(-50, 900), g(-50, 0)];
	const raw = (more = []) => ({ elements: [
		{ type: 'way', id: 1, tags: { waterway: 'river', name: 'Made-up River' }, geometry: [g(0, -700), g(0, -200), g(0, 300), g(0, 700)] },
		{ type: 'way', id: 2, tags: { natural: 'water', water: 'river' }, geometry: lower }, { type: 'way', id: 3, tags: { natural: 'water', water: 'river' }, geometry: upper },
		{ type: 'way', id: 4, tags: { waterway: 'river', name: 'Brook with no water drawn' }, geometry: [g(-1200, -500), g(-1200, 500)] },
		...more] });
	const got = T.measure('pawtucket', raw()), xs = [], hs = got.banks[0];
	for (let k = 0; k < got.rivers[0].length; k += 2) xs.push(got.rivers[0][k]);
	A(got.rivers.length === 2 && got.banks.length === 2 && got.banks.every((b, i) => b.length === got.rivers[i].length / 2) && hs.length > 20, 'two rivers come out, each with a width for every point along it (' + hs.length + ' points on the first, ' + T.RIVERS.STEP + ' m apart)');
	A(xs.every((x) => Math.abs(x - 25 * S) < 0.6), 'the line is moved to the middle of its water: 25 m east of where it was drawn, at the map\'s scale (' + r1(25 * S) + ' m)', J([Math.min(...xs), Math.max(...xs)]));
	A(hs.every((h) => Math.abs(h - 75 * S) < 0.8), 'and each point has half the water\'s width: 150 m of real ground is ' + r1(150 * S) + ' m across here, at the seam between the two pieces of water as anywhere', J([Math.min(...hs), Math.max(...hs)]));
	A(got.banks[1].every((h) => h === T.RIVERS.MIN), 'a river with only its line, no water drawn, is the least width: ' + T.RIVERS.MIN * 2 + ' m. It is not measured against some other river\'s banks', J(got.banks[1]));
	// an island in the stream, a rock off the bank and a pond in the next field change nothing
	const hole = box(20, 40, 100, 160), rock = box(10, 22, -400, -388), pond = box(400, 700, -200, 200);
	const busy = T.measure('pawtucket', { elements: [
		{ type: 'way', id: 1, tags: { waterway: 'river' }, geometry: [g(0, -700), g(0, -200), g(0, 300), g(0, 700)] }, { type: 'way', id: 2, tags: { natural: 'water', water: 'river' }, geometry: lower },
		{ type: 'relation', id: 9, tags: { natural: 'water', water: 'river', type: 'multipolygon' }, members: [{ type: 'way', ref: 3, role: 'outer', geometry: upper }, { type: 'way', ref: 5, role: 'inner', geometry: hole }] },
		{ type: 'way', id: 6, tags: { natural: 'coastline' }, geometry: rock }, { type: 'way', id: 7, tags: { natural: 'water', water: 'pond' }, geometry: pond },
		{ type: 'way', id: 4, tags: { waterway: 'river' }, geometry: [g(-1200, -500), g(-1200, 500)] }] });
	A(J(busy) === J(got), 'an island in the river, a rock off its bank and a pond in the next field are no banks: the same rivers come out');
	A(J(T.measure('pawtucket', raw())) === J(got), 'the same data gives the same rivers, to the byte');
	// water that narrows: 150 m across in the south, 40 m in the north
	const funnel = T.measure('pawtucket', { elements: [{ type: 'way', id: 1, tags: { waterway: 'river' }, geometry: [g(0, -700), g(0, 700)] }, { type: 'way', id: 2, tags: { natural: 'water' }, geometry: [g(-75, -900), g(75, -900), g(75, -100), g(20, 100), g(20, 900), g(-20, 900), g(-20, 100), g(-75, -100), g(-75, -900)] }] }).banks[0];
	// (north is -Z: the line was drawn south to north, so its first points are in the wide water)
	A(Math.abs(funnel[2] - 75 * S) < 1 && Math.abs(funnel[funnel.length - 3] - 20 * S) < 1 && funnel.every((h, i) => i === 0 || h <= funnel[i - 1] + 0.5), 'water that narrows is wide where it is wide and narrow where it is narrow: ' + r1(funnel[2] * 2) + ' m down to ' + r1(funnel[funnel.length - 3] * 2) + ' m', J(funnel));
}

// ---------------------------------------------------------------- the shipped maps
const maps = {};
for (const region of ['pawtucket', 'providence', 'eastprov']) { const json = JSON.parse(fs.readFileSync(path.join(ROOT, 'b333ps/data', region + '.json'), 'utf8')); maps[region] = { json, R: RD.loadRoads(json) }; }
{
	for (const [region, { json, R }] of Object.entries(maps)) {
		const all = json.banks.flat();
		A(json.banks.length === json.rivers.length && json.banks.every((b, i) => b.length === json.rivers[i].length / 2) && all.every((h) => h >= T.RIVERS.MIN && h <= T.RIVERS.MAX) && R.rivers.every((l, i) => l.every((p, k) => p[2] === json.banks[i][k])), `${json.name}: every point of every river has a width (${all.length} points, ${r1(Math.min(...all) * 2)} to ${r1(Math.max(...all) * 2)} m across), and roads.js reads it`);
	}
	const at = (region, name) => { const { R } = maps[region], l = R.landmarks.find((q) => q.name === name); return l ? WT.bankDist(R, l.x, l.z) : NaN; };
	/** How wide the water is where the nearest river passes a landmark. */
	const wideAt = (region, name) => { const { R } = maps[region], l = R.landmarks.find((q) => q.name === name); let best = Infinity, w = 0; for (const line of R.rivers) for (const p of line) { const d = Math.hypot(p[0] - l.x, p[1] - l.z); if (d < best) { best = d; w = p[2] * 2; } } return w; };
	const seekonk = wideAt('eastprov', 'The Henderson Bridge'), blackstone = wideAt('pawtucket', 'Slater Mill'), woon = wideAt('providence', 'The Mall'), harbour = wideAt('providence', 'India Point Park');
	// (the real ones: the Seekonk is about 330 m across at the Henderson Bridge, the Blackstone about 50 m at Slater
	// Mill, the Woonasquatucket about 12 m at the mall; the maps are at 0.42 of real size)
	A(seekonk > 90 && seekonk < 190, 'the Seekonk at the Henderson Bridge is ' + r1(seekonk) + ' m across: a wide tidal river, not a 26 m canal', seekonk);
	A(blackstone > 12 && blackstone < 40, 'the Blackstone at Slater Mill is ' + r1(blackstone) + ' m across', blackstone);
	A(woon >= T.RIVERS.MIN * 2 && woon < 16, 'the Woonasquatucket by the mall is ' + r1(woon) + ' m across: a small river in a stone channel', woon);
	A(harbour > 120, 'the harbour off India Point is ' + r1(harbour) + ' m across', harbour);
	A(at('eastprov', 'The Crook Point Bascule Bridge') < -20 && at('eastprov', 'The Henderson Bridge') < 0, 'the stuck-up railway bridge stands well out in the water, and the Henderson Bridge is over it', J([at('eastprov', 'The Crook Point Bascule Bridge'), at('eastprov', 'The Henderson Bridge')]));
	// a map with no widths (one made afresh by the roads tool, before the rivers are measured): 13 m either side
	const plain = RD.loadRoads({ ...maps.pawtucket.json, banks: undefined });
	A(plain.rivers.every((l) => l.every((p) => p[2] === RD.RIVER_HALF)) && RD.RIVER_HALF === 13, 'a map with no widths has every river 13 m either side of its line, as they all once were');
}

// ---------------------------------------------------------------- the water
{
	const R = { rivers: [[[0, 0, 10], [100, 0, 30]], [[0, 500, 5], [0, 600, 5]]] };
	const d = (x, z) => r1(WT.bankDist(R, x, z));
	A(d(0, 0) === -10 && d(100, 0) === -30 && d(50, 0) === -20 && d(50, 20) === 0 && d(50, 45) === 25 && d(50, -19) === -1, 'how far from the water\'s edge: a river 20 m across at one end and 60 m at the other is 40 m across half way; its middle is 20 m in, 20 m out from the line is the edge, 45 m out is 25 m up the bank');
	A(d(0, 550) === -5 && d(8, 550) === 3 && WT.bankDist(R, 0, 2000) > 60, 'the nearest river counts; one far away is far away');
	// out in the Seekonk, 45 m from the middle of the water: in it. (All 26 m wide, it was a field. This fails with the widths taken out.)
	const E = maps.eastprov.R, river = WT.makeWater(E), l = E.landmarks.find((q) => q.name === 'The Henderson Bridge');
	let mid = null, best = Infinity; for (const line of E.rivers) for (let k = 1; k < line.length - 1; k++) { const p = line[k], dd = Math.hypot(p[0] - l.x, p[1] - l.z), n = RD.nearest(E, p[0], p[1], 80); if (dd > 80 && dd < best && !n) { best = dd; mid = { p, a: line[k - 1], b: line[k + 1] }; } }
	const len = Math.hypot(mid.b[0] - mid.a[0], mid.b[1] - mid.a[1]), out = { x: mid.p[0] - (mid.b[1] - mid.a[1]) / len * 45, z: mid.p[1] + (mid.b[0] - mid.a[0]) / len * 45 };
	A(river.wet(out.x, out.z) && !river.dryLand(out.x, out.z) && river.edge(out.x, out.z) < -5 && Math.abs(river.dist(out.x, out.z) - 45) < 3, 'out in the Seekonk, 45 m from the middle of the water, a car is in the river', J([out, river.edge(out.x, out.z), river.dist(out.x, out.z)]));
	const up = { x: mid.p[0] - (mid.b[1] - mid.a[1]) / len * (mid.p[2] + 12), z: mid.p[1] + (mid.b[0] - mid.a[0]) / len * (mid.p[2] + 12) };
	A(!river.wet(up.x, up.z) && river.dryLand(up.x, up.z), 'and 12 m up its bank it is on dry land, where a car fished out can be put', J([up, river.edge(up.x, up.z)]));
}

// ---------------------------------------------------------------- the town
for (const [region, { json, R }] of Object.entries(maps)) {
	const plan = CM.planCity(R, 401, RG.REGIONS[region].city), river = WT.makeWater(R);
	const corners = (b) => { const s = Math.sin(b.yaw), c = Math.cos(b.yaw); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, k]) => [b.x + i * b.hx * c + k * b.hz * s, b.z - i * b.hx * s + k * b.hz * c]); };
	const wetOnes = plan.buildings.filter((b) => [[b.x, b.z], ...corners(b)].some(([x, z]) => WT.bankDist(R, x, z) < 1));
	let bare = 0, over = 0; for (const e of R.edges) for (let s = 3; s < e.len - 3; s += 6) { const P = RD.pointAt(R, e.i, s); if (WT.bankDist(R, P.x, P.z) > -3) continue; over++; if (!plan.walls.some((w) => Math.hypot(w.x - P.x, w.z - P.z) < e.w + 14)) bare++; }
	A(wetOnes.length === 0 && !river.wet(plan.start.x, plan.start.z) && plan.marks.every((m) => !river.wet(m.x, m.z)), `${json.name}: none of its ${plan.buildings.length} buildings stands in the water or within a metre of it; nor does the day begin there`, J(wetOnes.slice(0, 3).map((b) => [b.name || b.kind, r1(b.x), r1(b.z)])));
	A(over > 10 && bare === 0, `${json.name}: every stretch of road over the water has a rail near it (${over} places looked at)`, J([over, bare]));
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
