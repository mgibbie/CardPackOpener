// b333ps_landmarks_test.mjs — b333ps simulator: the landmarks and monuments, modelled after the real ones. (Owner,
// 2026-12-07: "I want the buildings to look closer to truth ... look up all the landmarks & monuments in these areas so
// you can model them correctly".) Node only: shapes.js (what a model is made of), landmarks.js (the models), the road
// tool's list (where each stands) and citymap.js (the city's plan putting them there). A real browser draws them in
// b333ps_regionspage_test.
//   the shapes     a block, a roof, a drum, a dome, a bar: each is the triangles it should be, where it should be,
//                  facing out, turned with its building
//   the models     every one draws: closed enough, finite, on the ground, inside the block it is given and under its
//                  top; none is a block with a name on it; none costs more than a few hundred triangles
//   the list       every landmark of every region names a model there is, every model is somebody's, each is inside its
//                  region; what the tool would write is what the map files have
//   the plan       each stands near its real place, the things nothing can hit exactly on it, and no house on top of one
//   the bridges    each is in the middle of its water, and as long as that water is wide
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../..');
const imp = (f) => import(pathToFileURL(path.join(ROOT, f)).href);
const SH = await imp('b333ps/js/shapes.js'), LM = await imp('b333ps/js/landmarks.js'), RD = await imp('b333ps/js/roads.js'), CM = await imp('b333ps/js/citymap.js'), TOOL = await imp('tools/b333ps_roads.mjs');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify;

/** scenery.js's drawing kit, keeping what is drawn: tris [{ p: [a, b, c], n (its normal), colour }]. */
function fakeKit() {
	const tris = []; let ref = [0, 0, 0], colour = '';
	const tri = (a, b, c) => {
		let nx = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), ny = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), nz = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
		const l = Math.hypot(nx, ny, nz); if (l < 1e-9) { tris.push({ p: [a, b, c], n: [0, 0, 0], colour, flat: true }); return; }
		nx /= l; ny /= l; nz /= l;
		if (nx * ((a[0] + b[0] + c[0]) / 3 - ref[0]) + ny * ((a[1] + b[1] + c[1]) / 3 - ref[1]) + nz * ((a[2] + b[2] + c[2]) / 3 - ref[2]) < 0) { nx = -nx; ny = -ny; nz = -nz; }
		tris.push({ p: [a, b, c], n: [nx, ny, nz], colour, area: l / 2 });
	};
	return { tris, col: { set(c) { colour = c; } }, tri, quad: (a, b, c, d) => { tri(a, b, c); tri(a, c, d); }, ref: (x, y, z) => { ref = [x, y, z]; } };
}
const boundsOf = (tris) => { const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]; for (const t of tris) for (const p of t.p) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); } return { lo, hi }; };
const near = (a, b, e = 1e-6) => Math.abs(a - b) < e;

// ---------------------------------------------------------------- the shapes
{
	const K = fakeKit(), S = SH.shaper(K, { x: 0, z: 0, yaw: 0 });
	S.paint('#112233').block(2, 1, 3, 4, 6, 5);
	const B = boundsOf(K.tris), up = K.tris.filter((t) => t.n[1] > 0.99), down = K.tris.filter((t) => t.n[1] < -0.99);
	A(K.tris.length === 10 && J(B.lo) === J([-2, 1, -2]) && J(B.hi) === J([6, 7, 8]) && up.length === 2 && down.length === 0 && K.tris.every((t) => t.colour === '#112233' && !t.flat), 'a block: four sides and a lid (no underside), standing where it was put, in the colour painted', J([K.tris.length, B]));
	A(K.tris.every((t) => { const m = [0, 1, 2].map((k) => (t.p[0][k] + t.p[1][k] + t.p[2][k]) / 3); return (m[0] - 2) * t.n[0] + (m[1] - 4) * t.n[1] + (m[2] - 3) * t.n[2] > 0; }), 'every face of it faces out');
	// turned with its building: a quarter turn puts what was along the street going back from it
	const K2 = fakeKit(), S2 = SH.shaper(K2, { x: 100, z: 50, yaw: Math.PI / 2 }); S2.block(0, 0, 0, 4, 2, 1);
	const B2 = boundsOf(K2.tris);
	A(near(B2.hi[0] - B2.lo[0], 2) && near(B2.hi[2] - B2.lo[2], 8) && near((B2.lo[0] + B2.hi[0]) / 2, 100) && near((B2.lo[2] + B2.hi[2]) / 2, 50), 'a shape is in its building\'s own space: turned with it, and where it stands', J(B2));
	const P = SH.shaper(fakeKit(), { x: 10, z: 20, yaw: 0 }).P(1, 2, -3);
	A(J(P) === J([11, 2, 17]), '(with no turn, x is along the street and -z is toward it)', J(P));
}
{
	const shape = (fn) => { const K = fakeKit(); fn(SH.shaper(K, { x: 0, z: 0, yaw: 0 })); return { n: K.tris.length, B: boundsOf(K.tris), tris: K.tris }; };
	const g = shape((S) => S.gable(0, 5, 0, 4, 3, 2, { over: 0, wall: '#fff' })), gz = shape((S) => S.gable(0, 5, 0, 4, 3, 2, { along: 'z', over: 0 }));
	A(g.n === 6 && near(g.B.hi[1], 7) && near(g.B.lo[1], 5) && g.tris.filter((t) => Math.abs(t.n[0]) > 0.99).length === 2 && gz.n === 4 && gz.tris.every((t) => Math.abs(t.n[2]) < 1e-9), 'a pitched roof: two slopes up to a ridge along the street (or front to back), and the two end walls under it when asked', J([g.n, gz.n]));
	const hip = shape((S) => S.hip(0, 0, 0, 6, 3, 2, 0.5, 0)), point = shape((S) => S.hip(0, 0, 0, 3, 3, 2, 0, 0));
	A(hip.n === 10 && near(hip.B.hi[1], 2) && point.n === 4 && near(point.B.hi[1], 2), 'a hipped roof slopes on all four sides to a ridge, or to a point');
	const cyl = shape((S) => S.cyl(0, 0, 0, 2, 5, 8)), cone = shape((S) => S.cone(0, 0, 0, 2, 5, 8)), dome = shape((S) => S.dome(0, 1, 0, 3, 4, 12, 4));
	A(cyl.n === 8 * 2 + 6 && near(cyl.B.hi[1], 5) && near(cyl.B.hi[0], 2, 0.3) && cone.n === 8 && near(cone.B.hi[1], 5) && dome.n === 12 * 2 * 3 + 12 && near(dome.B.hi[1], 5) && near(dome.B.lo[1], 1) && near(dome.B.hi[2], 3), 'a drum, a spire and a dome: as many sides as asked, as high as asked', J([cyl.n, cone.n, dome.n]));
	A(dome.tris.every((t) => t.flat || t.n[1] > -1e-9), '(no face of a dome looks down)');
	const flatBar = shape((S) => S.beam([0, 2, 0], [10, 2, 0], 1, 0.5)), slope = shape((S) => S.beam([0, 0, 0], [3, 4, 0], 1, 1)), post = shape((S) => S.beam([0, 0, 0], [0, 6, 0], 1, 2));
	A(flatBar.n === 12 && J(flatBar.B.lo) === J([0, 1.75, -0.5]) && J(flatBar.B.hi) === J([10, 2.25, 0.5]) && slope.n === 12 && near(slope.B.hi[1], 4 + 0.3) && near(slope.B.lo[0], -0.4) && post.n === 12 && near(post.B.hi[1], 6) && near(post.B.hi[0], 0.5) && near(post.B.hi[2], 1), 'a bar from one point to another: level, sloping or upright, as wide and as thick as asked, closed at both ends', J([flatBar.B, slope.B, post.B]));
	const arc = shape((S) => S.arc(0, 1, 0, 20, 6, 0.5, 0.5, { n: 10 }));
	A(arc.n === 120 && near(arc.B.hi[1], 7.25, 0.01) && near(arc.B.lo[0], -10, 0.3) && near(arc.B.hi[0], 10, 0.3), 'an arch: its span wide and its rise high, in as many bars as asked', J(arc.B));
	const win = shape((S) => S.block(0, 0, 0, 8, 9.9, 4, true));
	A(win.n === 10, '(a block with windows is the same triangles: the windows are its picture, not more of them)');
}

// ---------------------------------------------------------------- the models
const ids = Object.keys(LM.MODELS);
{
	let bad = [], most = ['', 0], total = 0;
	for (const id of ids) {
		const M = LM.MODELS[id], K = fakeKit();
		try { M.draw(SH.shaper(K, { x: 0, z: 0, yaw: 0 }, M.shrink || 1), { x: 0, z: 0, yaw: 0, hx: M.size[0], hy: M.size[1], hz: M.size[2], model: id }); } catch (e) { bad.push(id + ' throws: ' + e.message); continue; }
		const T = K.tris, B = boundsOf(T), real = T.filter((t) => !t.flat), colours = new Set(T.map((t) => t.colour));
		total += T.length; if (T.length > most[1]) most = [id, T.length];
		if (!Array.isArray(M.size) || M.size.length !== 3 || !M.size.every((v) => v > 0) || !(M.top > 0)) bad.push(id + ' has no size or top');
		if (real.length < 20) bad.push(id + ' draws almost nothing (' + real.length + ')');
		if (T.length > 1400) bad.push(id + ' is ' + T.length + ' triangles');
		if (T.some((t) => t.p.some((p) => p.some((v) => !Number.isFinite(v))))) bad.push(id + ' has a point that is not a number');
		if (T.some((t) => !/^#[0-9a-f]{6}$/i.test(t.colour))) bad.push(id + ' draws something before it paints');
		if (B.lo[1] < -0.06) bad.push(id + ' goes under the ground (' + B.lo[1].toFixed(2) + ')');
		if (B.hi[1] > M.top + 0.5 || B.hi[1] < M.top - 2.5) bad.push(id + ' says its top is ' + M.top + ' and it is ' + B.hi[1].toFixed(1));
		// (it stays inside the block it is given: a car that hits air, or drives through a wall, would give it away. An
		// eave or a step may be a little over)
		const over = Math.max(-B.lo[0] - M.size[0], B.hi[0] - M.size[0], -B.lo[2] - M.size[2], B.hi[2] - M.size[2]);
		if (over > 1.3 && !M.loose) bad.push(id + ' is ' + over.toFixed(1) + ' m outside its block');
		if (M.size[0] - Math.max(-B.lo[0], B.hi[0]) > 0.5 || M.size[2] - Math.max(-B.lo[2], B.hi[2]) > 0.5) bad.push(id + ' is much smaller than its block ' + J([B.lo, B.hi]));
		if (colours.size < 2) bad.push(id + ' is all one colour');
		if (M.size[1] * 2 > B.hi[1] + 0.5) bad.push(id + ' is lower than the block a car would hit');
	}
	A(ids.length >= 60 && bad.length === 0, `${ids.length} models, and every one draws: on the ground, inside its block, under its top, in more than one colour (${total} triangles in all; the most is ${most[0]} with ${most[1]})`, bad.join('\n      '));
}

// ---------------------------------------------------------------- the list, and the plan
{
	const used = new Set(), bad = [], spans = [], WT = await imp('b333ps/js/water.js');
	for (const region of Object.keys(TOOL.REGIONS)) {
		const json = JSON.parse(fs.readFileSync(path.join(ROOT, 'b333ps/data', region + '.json'), 'utf8')), want = TOOL.landmarksOf(region);
		if (J(json.landmarks) !== J(want)) bad.push(region + ': the map file\'s landmarks are not what the tool would write (node tools/b333ps_roads.mjs ' + region + ' --landmarks)');
		const R = RD.loadRoads(json), names = new Set();
		for (const l of R.landmarks) {
			if (names.has(l.name)) bad.push(region + ': two called ' + l.name); names.add(l.name);
			if (!(Math.abs(l.x) < R.half[0]) || !(Math.abs(l.z) < R.half[1])) bad.push(region + ': ' + l.name + ' is off the map');
			if (l.m) { used.add(l.m); if (!LM.MODELS[l.m]) bad.push(region + ': ' + l.name + ' names a model there is not: ' + l.m); }
			else if (!['plaza', 'falls', 'diner', 'brewery'].includes(l.kind)) bad.push(region + ': ' + l.name + ' has no model');
		}
		const plan = CM.planCity(R, 401, (await imp('b333ps/js/regions.js')).REGIONS[region].city);
		const solid = R.landmarks.filter((l) => l.m && !l.prop), props = R.landmarks.filter((l) => l.prop);
		let far = ['', 0], missing = [];
		for (const l of solid) { const b = plan.buildings.find((q) => q.name === l.name); if (!b) { missing.push(l.name); continue; } const d = Math.hypot(b.x - l.x, b.z - l.z); if (d > far[1]) far = [l.name, Math.round(d)]; if (b.model !== l.m) bad.push(region + ': ' + l.name + ' was not given its model'); }
		if (missing.length) bad.push(region + ': no room was found for ' + missing.join(', '));
		if (far[1] > 110) bad.push(region + ': ' + far[0] + ' stands ' + far[1] + ' m from its real place');
		if (plan.props.length !== props.length || !props.every((l) => plan.props.some((p) => p.name === l.name && p.model === l.m && (l.along || l.beside != null || LM.MODELS[l.m].span ? Math.hypot(p.x - l.x, p.z - l.z) < 60 : p.x === l.x && p.z === l.z)))) bad.push(region + ': a thing nothing can hit is not where it really is');
		let hits = 0; for (const p of plan.props) for (const b of plan.buildings) if (!LM.MODELS[p.model].over && CM.overlaps(p, b)) hits++;
		if (hits) bad.push(region + ': ' + hits + ' buildings stand in one');
		// a bridge reaches from bank to bank (owner, 2026-12-08: the rivers were made as wide as the real ones, and the
		// bridges were left as long as they had been: the Crook Point trestle stood 47 m long in 160 m of water). Its middle
		// is in the middle of its water, both its ends are at the water's edge, and it is drawn at least that long
		for (const p of plan.props) {
			const M = LM.MODELS[p.model]; if (!M.span) continue;
			const c = Math.cos(p.yaw), s = Math.sin(p.yaw), at = (t) => WT.bankDist(R, p.x + t * c, p.z - t * s), K = fakeKit();
			M.draw(SH.shaper(K, { x: 0, z: 0, yaw: 0 }, 1), { ...p, x: 0, z: 0, yaw: 0 }); const B = boundsOf(K.tris), drawn = Math.min(-B.lo[0], B.hi[0]);
			spans.push(`${p.name} ${Math.round(((p.span || 2) - 2) * 2)} m`);
			if (!(p.span > 2)) { bad.push(region + ': ' + p.name + ' was not fitted to its water'); continue; }
			if (!(at(0) < 0 && at(p.span - 4) < 0 && at(-(p.span - 4)) < 0)) bad.push(region + ': ' + p.name + ' is not over its water from end to end');
			if (!(at(p.span + 2) > -2 && at(-(p.span + 2)) > -2)) bad.push(region + ': ' + p.name + ' is not in the middle of its water ' + J([at(p.span + 2), at(-(p.span + 2))]));
			if (drawn < p.span - 2.6) bad.push(region + ': ' + p.name + ' is drawn ' + Math.round(drawn * 2) + ' m long over ' + Math.round((p.span - 2) * 2) + ' m of water');
		}
		console.log(`      ${R.name}: ${R.landmarks.length} landmarks (${solid.length} built, ${props.length} that nothing can hit, the furthest from its place ${far[0]} at ${far[1]} m)`);
	}
	A(spans.length >= 16 && bad.every((b) => !/water/.test(b)), `${spans.length} bridges, each in the middle of its own water and reaching from bank to bank (${spans.join('; ')})`, bad.filter((b) => /water/.test(b)).join('\n      '));
	const orphans = ids.filter((id) => !used.has(id));
	A(bad.length === 0, 'every landmark names a model there is, is on its map and stands near its real place; the map files are what the tool writes', bad.join('\n      '));
	A(orphans.length === 0, 'every model is some landmark\'s', orphans.join(', '));
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
