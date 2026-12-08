// b333ps_plots_test.mjs — b333ps simulator: the ground each building stands on (owner, 2026-12-08: "Continue to
// improve the overall graphics & fidelity of the maps"; b333ps/js/lots.js), the wear on the roads and the shade at the
// foot of whatever stands (scenery.js). Node only.
//   the plots   in each town most houses have a lawn of their own and many a drive; shops have paving and many a car
//               park with marked bays; none of it lies on a roadway, in water, on the railway, on a park or under
//               another building; no two car parks or lawns' backs overlap; the same town gives the same plots
//   the wear    the ground's pictures include cracks and stains, and meet themselves at their edges
//   the foot    a corner of a wall at the ground is drawn darker than one up the wall
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../..');
const imp = (f) => import(pathToFileURL(path.join(ROOT, f)).href);
const RD = await imp('b333ps/js/roads.js'), WT = await imp('b333ps/js/water.js'), CM = await imp('b333ps/js/citymap.js'), RG = await imp('b333ps/js/regions.js'), LD = await imp('b333ps/js/land.js'), LT = await imp('b333ps/js/lots.js'), SC = await imp('b333ps/js/scenery.js');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify;

const inQuad = (q, x, z, room = 0) => { let sign = 0; for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, cr = ((b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0])) / l; if (Math.abs(cr) <= room) continue; if (sign && Math.sign(cr) !== sign) return false; sign = Math.sign(cr); } return true; };
const inBox = (o, x, z, room) => { const c = Math.cos(o.yaw), s = Math.sin(o.yaw), dx = x - o.x, dz = z - o.z; return Math.abs(dx * c - dz * s) < o.hx + room && Math.abs(dx * s + dz * c) < o.hz + room; };
const midOf = (q) => [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2];
/** Points over a quad: its middle, and a little in from each corner. */
const over = (q) => { const m = midOf(q); return [m, ...q.map((p) => [p[0] + (m[0] - p[0]) * 0.08, p[1] + (m[1] - p[1]) * 0.08])]; };

for (const reg of ['pawtucket', 'providence', 'eastprov']) {
	const R = RD.loadRoads(JSON.parse(fs.readFileSync(path.join(ROOT, 'b333ps/data', reg + '.json'), 'utf8'))), plan = CM.planCity(R, 401, RG.REGIONS[reg].city);
	const L = LT.planLots(R, plan, { sidewalk: CM.CITY.SIDEWALK });
	const tall = (b) => b.hy * 2 > LT.LOTS.TALL, houses = plan.buildings.filter((b) => b.kind === 'decker' && !b.model && !tall(b)).length, shops = plan.buildings.filter((b) => !b.model && (b.kind !== 'decker' || tall(b))).length;
	A(L.yards.length > houses * 0.7 && L.drives.length > houses * 0.4 && L.aprons.length >= shops && L.lots.length > shops * 0.35 && L.walks.length > 100,
		`${R.name}: of ${houses} houses ${L.yards.length} have a lawn of their own and ${L.drives.length} a drive, ${L.walks.length} a path from the door; of ${shops} shops and tall blocks every one has paving and ${L.lots.length} a car park`, J([houses, shops, L.yards.length, L.drives.length, L.walks.length, L.aprons.length, L.lots.length]));
	// where it lies: a car park and a drive, all of it; a lawn, the part behind its house (its front runs to the pavement)
	const bad = { road: 0, wet: 0, rail: 0, green: 0, built: 0, out: 0 };
	const check = (pts, own) => { for (const [x, z] of pts) {
		const n = RD.nearest(R, x, z, 30); if (n && n.d < R.edges[n.e].w / 2) bad.road++;
		if (WT.bankDist(R, x, z) < 0.5) bad.wet++; if (LD.railDist(R, x, z) < 2) bad.rail++; if (LD.greenAt(R, x, z)) bad.green++;
		if (Math.abs(x) > R.half[0] || Math.abs(z) > R.half[1]) bad.out++;
		if (plan.buildings.some((b) => b !== own && inBox(b, x, z, 0))) bad.built++;
	} };
	for (const l of L.lots) check(over(l.q)); for (const q of L.drives) check(over(q));
	A(Object.values(bad).every((v) => v === 0), R.name + ': no car park and no drive lies on a roadway, in water, on the railway, on a park, off the map or under a building', J(bad));
	let cross = 0, loose = 0, bays = 0;
	for (let i = 0; i < L.lots.length; i++) {
		const m = midOf(L.lots[i].q); for (let k = 0; k < L.lots.length; k++) if (k !== i && inQuad(L.lots[k].q, m[0], m[1])) cross++;
		for (const [a, b] of L.lots[i].lines) { bays++; if (!inQuad(L.lots[i].q, a[0], a[1], 0.05) || !inQuad(L.lots[i].q, b[0], b[1], 0.05) || Math.hypot(b[0] - a[0], b[1] - a[1]) > LT.LOTS.BAY_LONG + 0.01) loose++; }
	}
	A(cross === 0 && loose === 0 && bays > L.lots.length * 3, `${R.name}: no car park lies over another, and each one's bays (${bays} lines in all) are marked inside it, none longer than a car's bay`, J([cross, loose, bays]));
	// a lawn holds its house; a shop's paving holds the shop
	let off = 0; const homes = plan.buildings.filter((b) => b.kind === 'decker' && !b.model && !tall(b));
	for (const yd of L.yards.slice(0, 300)) if (!homes.some((b) => inQuad(yd.q, b.x, b.z) && yd.tone === b.tone)) off++;
	A(off === 0, R.name + ': each lawn is round its own house', J(off));
	A(J(LT.planLots(R, plan, { sidewalk: CM.CITY.SIDEWALK })) === J(L), R.name + ': the same town gives the same plots');
}

// ---------------------------------------------------------------- the wear, and the foot of a wall
{
	// (a canvas that keeps what is drawn on it is more than this needs: one that records the calls is enough)
	const calls = [], ctx = () => new Proxy({}, { get: (t, k) => (k in t ? t[k] : k === 'createImageData' ? (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : (...a) => { calls.push([k, ...a]); }), set: (t, k, v) => { t[k] = v; calls.push(['=' + String(k), v]); return true; } });
	const doc = { createElement: () => { const c = ctx(); return { width: 0, height: 0, getContext: () => c }; } };
	const sheets = SC.groundSheets(doc), strokes = calls.filter((c) => c[0] === 'stroke').length, reds = calls.filter((c) => c[0] === '=strokeStyle' && c[1] === '#ff0000').length, shifts = calls.filter((c) => c[0] === 'translate');
	A(sheets.wear && sheets.grain && sheets.slab && strokes >= 9 * 9 && reds === strokes && shifts.some((c) => c[1] === -128) && shifts.some((c) => c[2] === 128) && SC.GROUND.CRACK > 8 && SC.GROUND.STAIN > SC.GROUND.CRACK,
		'the ground has a picture of its wear: cracks (in red) and stains, each drawn nine times over so the picture meets itself at its edges', J([strokes, reds, shifts.length]));
	A(SC.FOOT.SHADE > 0.6 && SC.FOOT.SHADE < 0.9 && SC.FOOT.UNDER > 0 && SC.FOOT.UNDER < 1, 'what stands on the ground is darker at its foot, by a little (' + SC.FOOT.SHADE + ')');
	// the town's own drawing, with a stand-in for three.js: one plain building, and the colours of its corners
	class Attr { constructor(a, n) { this.array = a; this.itemSize = n; this.count = a.length / n; } }
	const THREE = {
		Color: class { constructor() { this.r = this.g = this.b = 1; } set(h) { const v = parseInt(String(h).slice(1), 16); this.r = (v >> 16) / 255; this.g = ((v >> 8) & 255) / 255; this.b = (v & 255) / 255; return this; } setScalar() {} },
		CanvasTexture: class {}, RepeatWrapping: 1, SRGBColorSpace: 's', DoubleSide: 2, NotEqualStencilFunc: 1, ReplaceStencilOp: 1,
		MeshLambertMaterial: class { constructor() { this.emissive = { setScalar() {} }; } }, MeshBasicMaterial: class {},
		Float32BufferAttribute: Attr, BufferGeometry: class { constructor() { this.attributes = {}; } setAttribute(k, v) { this.attributes[k] = v; } computeBoundingSphere() { this.boundingSphere = { center: { x: 0, z: 0 }, radius: 10 }; } },
		Mesh: class { constructor(g, m) { this.geometry = g; this.material = m; } }, Group: class { add() {} },
	};
	const b = { x: 0, z: 0, yaw: 0, hx: 5, hy: 5, hz: 5, kind: 'shop', tone: 1, name: null };
	const town = SC.buildTown(THREE, { buildings: [b], half: [100, 100], floor: 3.3, sun: { x: 60, y: 120, z: 30 }, look: { body: () => '#808080', front: () => '#808080', roof: () => '#808080', wall: () => '#808080' } }, doc);
	const g = town.squares[0].solid.geometry.attributes, low = [], high = [];
	for (let i = 0; i < g.position.count; i++) (g.position.array[i * 3 + 1] < SC.FOOT.UNDER ? low : high).push(g.color.array[i * 3]);
	const grey = 128 / 255, near = (v, w) => Math.abs(v - w) < 1e-4;
	A(low.length > 8 && high.length > 8 && low.every((v) => near(v, grey * SC.FOOT.SHADE)) && high.every((v) => near(v, grey)), 'a grey building is drawn darker at each corner on the ground (' + low.length + ' of them) and its own grey above (' + high.length + ')', J([low.slice(0, 3), high.slice(0, 3)]));
}

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
