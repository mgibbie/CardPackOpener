// b333ps_business_test.mjs — b333ps simulator: the town's real stores and businesses, each with its name over its
// door (owner, 2026-12-08: "Make sure all the stores & businesses are accurate with proper signage even if they are
// not restaurants"). Node only.
//   the tool    tools/b333ps_shops.mjs on a made-up answer: a shop, a bank, a filling station and a cafe come out,
//               each where it is; a place with no name, an office, one off the map, the same place twice and a name
//               too long for a board do not; the same answer gives the same list
//   the maps    each shipped map has its places, on the map, each of a known kind
//   the names   two names are one place's or not; a chain has its own board, any other place one for its kind
//   the town    a building beside a real place is a shop; most places have a building, the nearest to where they
//               really are, none shared with the game's own; a wide building holds two; a restaurant the map knows
//               the spot of stands there, and is not signed twice
//   the boards  each hangs on the front of its own building, two on one do not overlap; all are painted on one picture
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../..');
const imp = (f) => import(pathToFileURL(path.join(ROOT, f)).href);
const T = await imp('tools/b333ps_shops.mjs'), TR = await imp('tools/b333ps_roads.mjs'), RD = await imp('b333ps/js/roads.js'), CM = await imp('b333ps/js/citymap.js'), RG = await imp('b333ps/js/regions.js'), OR = await imp('b333ps/js/orders.js'), BZ = await imp('b333ps/js/business.js'), BR = await imp('b333ps/js/brands.js');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify;

// ---------------------------------------------------------------- the tool, on a made-up answer
{
	const [lat0, lon0, lat1, lon1] = TR.REGIONS.pawtucket.bbox, latC = (lat0 + lat1) / 2, lonC = (lon0 + lon1) / 2, kx = Math.cos(latC * Math.PI / 180) * 111320, S = TR.REGIONS.pawtucket.scale;
	const g = (x, n) => ({ lat: latC + n / 110540, lon: lonC + x / kx });   // (real metres east and north of the middle of the map)
	const raw = () => ({ elements: [
		{ type: 'node', id: 9, ...g(100, 200), tags: { name: 'Corner Variety', shop: 'convenience' } },
		{ type: 'way', id: 3, center: g(-300, 50), tags: { name: 'First Made-Up Bank', amenity: 'bank' } },
		{ type: 'node', id: 4, ...g(0, 0), tags: { name: 'Pump & Go', amenity: 'fuel' } },
		{ type: 'node', id: 5, ...g(50, -400), tags: { name: 'The Cup', amenity: 'cafe' } },
		{ type: 'node', id: 6, ...g(60, 60), tags: { shop: 'clothes' } },                                             // no name
		{ type: 'node', id: 7, ...g(70, 70), tags: { name: 'A. Person, Attorney', office: 'lawyer' } },              // an office
		{ type: 'node', id: 8, ...g(99999, 0), tags: { name: 'Far Away Mart', shop: 'supermarket' } },               // off the map
		{ type: 'way', id: 10, center: g(105, 203), tags: { name: 'Corner Variety', shop: 'convenience' } },         // the same place, as its building
		{ type: 'node', id: 11, ...g(-80, -80), tags: { name: 'The Longest Name Anybody Ever Put Over A Shop Door', shop: 'gift' } },
		{ type: 'node', id: 12, ...g(-90, 300), tags: { name: 'Empty', shop: 'vacant' } },
		{ type: 'node', id: 13, ...g(200, 300), tags: { name: 'Odd Things', shop: 'something_new' } },
		{ type: 'node', id: 14, ...g(210, -300), tags: { name: 'Sleep Inn-ish', tourism: 'hotel' } },
	] });
	const got = T.measure('pawtucket', raw()), by = Object.fromEntries(got.map((q) => [q[2], q]));
	A(got.length === 6 && by['Corner Variety'][3] === 'grocery' && by['First Made-Up Bank'][3] === 'bank' && by['Pump & Go'][3] === 'gas' && by['The Cup'][3] === 'food' && by['Odd Things'][3] === 'shop' && by['Sleep Inn-ish'][3] === 'hotel',
		'a shop, a bank, a filling station, a cafe, a hotel and a shop of a kind nobody listed come out, each as its kind; a place with no name, an office, one off the map, the same place twice, an empty shop and a name too long do not', J(got));
	A(Math.abs(by['Corner Variety'][0] - 100 * S) < 0.06 && Math.abs(by['Corner Variety'][1] + 200 * S) < 0.06 && by['Pump & Go'][0] === 0 && by['Pump & Go'][1] === 0 && Math.abs(by['First Made-Up Bank'][0] + 300 * S) < 0.06,
		'each is where it is on the map: east is +x, north is -z, and every distance is the map\'s scale of the real one', J([by['Corner Variety'], by['First Made-Up Bank']]));
	A(J(T.measure('pawtucket', raw())) === J(got) && J(got.map((q) => q[2])) === J(['First Made-Up Bank', 'Pump & Go', 'The Cup', 'Corner Variety', 'Odd Things', 'Sleep Inn-ish']), 'the same answer gives the same list, in the order of the places\' ids');
	A(T.kindOf({ name: 'x', amenity: 'school' }) === null && T.kindOf({ shop: 'bakery' }) === null && T.kindOf({ name: 'x', leisure: 'fitness_centre' }) === 'gym' && T.KINDS.every((k) => BZ.TRADE[k]), 'a school is not a business, a place with no name is nothing, a gym is; and every kind the tool gives has a board of its own (' + T.KINDS.length + ' kinds)', J(T.KINDS.filter((k) => !BZ.TRADE[k])));
}

// ---------------------------------------------------------------- the names and their boards
{
	A(BZ.same("Dunkin'", "Dunkin' Donuts") && BZ.same('Stop & Shop', 'Stop and Shop') && BZ.same('CVS', 'cvs') && !BZ.same('Shell', "Shaw's") && !BZ.same('Sub', 'Subway') && !BZ.same('', 'x') && !BZ.same("Angelo's", 'Angel Nails'),
		'two names are one place\'s when they are the same letters, or one begins with the other and is five letters or more');
	const cvs = BZ.lookOf('CVS Pharmacy', 'pharmacy'), dd = BZ.lookOf("Dunkin'", 'food'), a = BZ.lookOf('Some Corner Store', 'grocery'), b = BZ.lookOf('Some Corner Store', 'grocery'), metro = BZ.lookOf('Metro by T-Mobile', 'phone'), tm = BZ.lookOf('T-Mobile', 'phone');
	A(cvs === BR.SIGNS.find((s) => s.is.includes('cvs')).look && dd === BR.CHAINS.find((c) => c.name === "Dunkin'").look && a === b && BZ.TRADE.grocery.includes(a) && BZ.TRADE.shop.includes(BZ.lookOf('Whatever', 'no such kind')) && metro !== tm && metro.sign === '#46196e',
		'a chain has its own board (brands.js), a restaurant of the game its own with its logo, any other place one of its kind\'s, the same each time; of two chains whose names begin alike the longer name wins');
	const seen = new Set(), twice = []; for (const s of BR.SIGNS) for (const is of s.is) { if (seen.has(is) || is !== BZ.norm(is)) twice.push(is); seen.add(is); }
	A(BR.SIGNS.length >= 40 && twice.length === 0 && BR.SIGNS.every((s) => /^#[0-9a-f]{6}$/.test(s.look.sign) && /^#[0-9a-f]{6}$/.test(s.look.ink) && s.look.sign !== s.look.ink), BR.SIGNS.length + ' chains have a board: each named once, in small letters, its lettering a different colour from its board', J(twice));
}

// ---------------------------------------------------------------- the maps, and the town
const WANT = { pawtucket: [30, 0.75], providence: [380, 0.8], eastprov: [95, 0.85] };
for (const reg of ['pawtucket', 'providence', 'eastprov']) {
	const R = RD.loadRoads(JSON.parse(fs.readFileSync(path.join(ROOT, 'b333ps/data', reg + '.json'), 'utf8'))), plan = CM.planCity(R, 401, RG.REGIONS[reg].city), B = plan.buildings;
	A(R.shops.length >= 40 && R.shops.every((s) => Math.abs(s.x) <= R.half[0] && Math.abs(s.z) <= R.half[1] && s.name && s.name.length <= T.SHOPS.NAME && T.KINDS.includes(s.kind)), `${R.name}: the map has ${R.shops.length} real places, each on the map, named, and of a known kind`);
	const P = OR.planPlaces(R, plan), taken = [P.home.b, ...P.restaurants.map((q) => q.b)], biz = BZ.planBusinesses(R, plan, taken, P.restaurants);
	// a building beside a real place is a shop (citymap.js)
	const [least, share] = WANT[reg];
	A(biz.length >= least && biz.length >= R.shops.length * share, `${R.name}: ${biz.length} of the ${R.shops.length} places have a building to be in (the town is built with shops where the real ones are)`, J([biz.length, R.shops.length]));
	const bad = { kind: 0, taken: 0, far: 0, full: 0, twice: 0, name: 0 }, per = new Map(), spots = new Set();
	for (const q of biz) {
		const b = B[q.b], s = R.shops[q.spot];
		if (b.kind !== 'shop' || b.name || b.model) bad.kind++; if (taken.includes(q.b)) bad.taken++;
		if (Math.hypot(b.x - Math.sin(b.yaw) * b.hz - s.x, b.z - Math.cos(b.yaw) * b.hz - s.z) > BZ.BIZ.REACH) bad.far++;
		if (q.name !== s.name || q.kind !== s.kind || !q.look) bad.name++; if (spots.has(q.spot)) bad.twice++; spots.add(q.spot);
		per.set(q.b, (per.get(q.b) || 0) + 1); const h = BZ.holds(b); if (per.get(q.b) > h.cols * h.rows || q.slot >= q.of || q.of > h.cols || q.row >= h.rows) bad.full++;
	}
	A(Object.values(bad).every((v) => v === 0), R.name + ': each is in a shop building within ' + BZ.BIZ.REACH + ' m of where it really is, under its own name, none in a building the game has its own use for, none twice, and no building holds more than it has room for', J(bad));
	// a building holds one for every PER metres of its front (three at most), and as many again upstairs if it has one
	const rowsOf = new Map(); for (const q of biz) { const k = q.b + ':' + q.row; rowsOf.set(k, [...(rowsOf.get(k) || []), q]); }
	const alone = biz.filter((q) => per.get(q.b) === 1), rows = [...rowsOf.values()], shared = rows.filter((g) => g.length > 1);
	const wrong = rows.filter((g) => g.some((q) => q.of !== g.length) || new Set(g.map((q) => q.slot)).size !== g.length), early = biz.filter((q) => q.row === 1 && (rowsOf.get(q.b + ':0') || []).length < BZ.holds(B[q.b]).cols);
	A(alone.every((q) => q.of === 1 && q.row === 0) && wrong.length === 0 && early.length === 0 && shared.length > 2, `${R.name}: ${shared.length} fronts hold two or three side by side, each row spread over the whole front; a place alone in its building has the middle of it; nobody is upstairs while the street floor has room`, J([alone.filter((q) => q.of !== 1).length, wrong.length, early.length, shared.length]));
	if (reg === 'providence') {
		const up = biz.filter((q) => q.row === 1), three = rows.filter((g) => g.length === 3);
		A(up.length > 20 && three.length > 10 && up.every((q) => B[q.b].hy * 2 >= BZ.BIZ.TALL), `${R.name}: ${three.length} fronts hold three, and ${up.length} places are upstairs, each in a building with an upstairs (the centre of a town has more places than doors)`, J([up.length, three.length]));
		const low = B.findIndex((b) => b.hy * 2 < BZ.BIZ.TALL && b.hx * 2 >= BZ.BIZ.PER * 2 && b.hx * 2 < BZ.BIZ.PER * 3), big = B.findIndex((b) => b.hy * 2 >= BZ.BIZ.TALL && b.hx * 2 >= BZ.BIZ.PER * 4), thin = { hx: BZ.BIZ.PER / 2 - 0.2, hy: 2 };
		A(J(BZ.holds(B[low])) === J({ cols: 2, rows: 1 }) && J(BZ.holds(B[big])) === J({ cols: BZ.BIZ.COLS, rows: 2 }) && J(BZ.holds(thin)) === J({ cols: 1, rows: 1 }), 'a low building two fronts wide holds two, a tall wide one holds ' + BZ.BIZ.COLS * 2 + ', the thinnest holds one');
	}
	// the restaurants the map knows the real spot of
	const real = P.restaurants.filter((q) => q.spot != null), off = real.filter((q) => !BZ.same(q.name, R.shops[q.spot].name) || Math.hypot(q.door.x - R.shops[q.spot].x, q.door.z - R.shops[q.spot].z) > OR.ORDER.REAL || B[q.b].kind !== 'shop');
	const doubled = biz.filter((q) => real.some((e) => e.spot === q.spot) || P.restaurants.some((e) => BZ.same(e.name, q.name) && Math.hypot(B[e.b].x - R.shops[q.spot].x, B[e.b].z - R.shops[q.spot].z) < BZ.BIZ.SAME));
	A(real.length >= 3 && off.length === 0 && doubled.length === 0 && new Set(P.restaurants.map((q) => q.b)).size === P.restaurants.length, `${R.name}: ${real.length} of the ${P.restaurants.length} restaurants stand where the real one is (${[...new Set(real.map((q) => q.name))].slice(0, 6).join(', ')}${real.length > 6 ? ' ...' : ''}), each in a building of its own, and none has a second board near by`, J([real.length, off.map((q) => q.name), doubled.map((q) => q.name)]));
	A(J(BZ.planBusinesses(R, plan, taken, P.restaurants)) === J(biz) && J(OR.planPlaces(R, plan).restaurants.map((q) => q.b)) === J(P.restaurants.map((q) => q.b)), R.name + ': the same town gives the same places');
	// the boards
	let loose = 0, lapped = 0;
	for (const q of biz) {
		const b = B[q.b], at = BZ.signBox(b, q), c = Math.cos(b.yaw), s = Math.sin(b.yaw), dx = at.x - b.x, dz = at.z - b.z, lx = dx * c - dz * s, lz = dx * s + dz * c;
		if (Math.abs(lz + b.hz + BZ.BIZ.OUT) > 1e-6 || Math.abs(lx) + at.w / 2 > b.hx + 1e-6 || at.y - at.h / 2 < 2 || at.w <= 1 || at.y + at.h / 2 > b.hy * 2 || Math.abs(at.h / at.w - BZ.BIZ.CELL[1] / BZ.BIZ.CELL[0]) > 1e-9) loose++;
		for (const o of biz) { if (o === q || o.b !== q.b) continue; const ot = BZ.signBox(b, o); if (Math.hypot(ot.x - at.x, ot.z - at.z) < (at.w + ot.w) / 2 - 1e-6 && Math.abs(ot.y - at.y) < (at.h + ot.h) / 2 - 1e-6) lapped++; }
	}
	A(loose === 0 && lapped === 0 && biz.length <= BZ.roomFor(), R.name + ': each board hangs flat on the front of its own building, inside its width and over head height, the shape of its picture; no two on one building overlap, side by side or one over the other; and the picture has room for them all (' + BZ.roomFor() + ')', J([loose, lapped]));
	if (reg === 'providence') {
		const calls = [], ctx = new Proxy({}, { get: (t, k) => (k in t ? t[k] : k === 'measureText' ? (x) => ({ width: String(x).length * 9 }) : (...a) => { calls.push([k, ...a]); }), set: (t, k, v) => { t[k] = v; return true; } });
		const cv = BZ.paintSheet({ createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) }, biz), cells = calls.filter((c) => c[0] === 'translate').map((c) => c[1] + ',' + c[2]);
		A(cv.width === BZ.BIZ.SHEET && cv.height === BZ.BIZ.SHEET && cells.length === biz.length && new Set(cells).size === biz.length && calls.filter((c) => c[0] === 'clip').length === biz.length && cells.every((c) => { const [x, y] = c.split(',').map(Number); return x % BZ.BIZ.CELL[0] === 0 && y % BZ.BIZ.CELL[1] === 0 && x + BZ.BIZ.CELL[0] <= BZ.BIZ.SHEET && y + BZ.BIZ.CELL[1] <= BZ.BIZ.SHEET; }),
			'all ' + biz.length + ' boards are painted on one picture, each in a cell of its own and kept inside it', J([cells.length, new Set(cells).size]));
	}
}

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
