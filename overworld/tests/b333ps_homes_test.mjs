// b333ps_homes_test.mjs — b333ps simulator: the ordinary buildings, as each part of each town is really built
// (b333ps/js/homes.js; owner, 2026-12-07: "greater fidelity to actual Rhode Island. I want the buildings to look closer
// to truth"). Node only: the styles, what the city's plan puts where, and what each draws. A real browser draws them
// in b333ps_citypage_test.
//   the styles     every style has a size and draws: on the ground, inside the block a car would hit, with windows,
//                  in a few colours, for no more than a couple of hundred triangles; the same building draws the same
//   the towns      Kent Heights is Capes and ranches; Benefit Street is colonials; Broadway is Victorians; Federal Hill
//                  is three-deckers; the avenues of East Providence are plazas and downtown Providence has its towers
//   the rules      a home is still a home and a shop a shop, whatever it looks like: that is what the game reads
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../..');
const imp = (f) => import(pathToFileURL(path.join(ROOT, f)).href);
const SH = await imp('b333ps/js/shapes.js'), HM = await imp('b333ps/js/homes.js'), RD = await imp('b333ps/js/roads.js'), CM = await imp('b333ps/js/citymap.js'), RG = await imp('b333ps/js/regions.js'), OR = await imp('b333ps/js/orders.js');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify;
function fakeKit() { const tris = []; let colour = ''; const tri = (a, b, c, ua, ub) => { tris.push({ p: [a, b, c], colour, win: !!(ua && ub && (ua[0] !== ub[0] || ua[1] !== ub[1])) }); }; return { tris, col: { set(c) { colour = c; } }, tri, quad: (a, b, c, d, ua, ub, uc, ud) => { tri(a, b, c, ua, ub, uc); tri(a, c, d, ua, uc, ud); }, ref() {} }; }
const seeded = (n) => { let q = n; return () => { q = (q * 16807) % 2147483647; return q / 2147483647; }; };

// ---------------------------------------------------------------- the styles
{
	const bad = [], cost = {};
	for (const style of [...HM.HOMES, ...HM.SHOPS]) for (let tone = 0; tone < 6; tone++) {
		const z = HM.sizeOf(style, seeded(11 + tone * 7), { downtown: true, tall: 6 });
		if (!(z.wide > 5 && z.wide < 40 && z.deep > 5 && z.deep < 20 && z.floors >= 1 && z.gap > 1 && z.back >= 0 && z.back <= 4)) bad.push(style + ' has a size that is not one: ' + J(z));
		const b = { x: 30 + tone * 3, z: -20, yaw: 0, hx: z.wide / 2, hz: z.deep / 2, hy: z.floors * CM.CITY.FLOOR / 2, kind: HM.SHOPS.includes(style) ? 'shop' : 'decker', style, tone };
		const K = fakeKit(), got = HM.drawHome(SH.shaper(K, b), b), K2 = fakeKit(); HM.drawHome(SH.shaper(K2, b), b);
		if (style === 'block') { if (got !== null || K.tris.length) bad.push('a plain block is drawn here (it is the town\'s own to draw)'); continue; }
		if (!got || K.tris.length < 30) { bad.push(style + ' draws nothing'); continue; }
		cost[style] = Math.max(cost[style] || 0, K.tris.length);
		let lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]; for (const t of K.tris) for (const p of t.p) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); }
		const over = Math.max(b.x - b.hx - lo[0], hi[0] - b.x - b.hx, b.z - b.hz - lo[2], hi[2] - b.z - b.hz);
		if (K.tris.some((t) => t.p.some((p) => p.some((v) => !Number.isFinite(v))))) bad.push(style + ' has a point that is not a number');
		if (lo[1] < -0.01) bad.push(style + ' goes under the ground');
		if (over > 1.1) bad.push(style + ' (' + tone + ') is ' + over.toFixed(2) + ' m outside the block a car would hit');
		if (hi[1] < b.hy * 2 - 0.01 || hi[1] > b.hy * 2 + 9) bad.push(style + ' is ' + hi[1].toFixed(1) + ' m high on walls of ' + (b.hy * 2).toFixed(1));
		if (K.tris.length > 240) bad.push(style + ' is ' + K.tris.length + ' triangles');
		if (new Set(K.tris.map((t) => t.colour)).size < 3 || K.tris.some((t) => !/^#[0-9a-f]{6}$/i.test(t.colour))) bad.push(style + ' is not in a few colours');
		if (style !== 'strip' && K.tris.filter((t) => t.win).length < 8) bad.push(style + ' has no windows');
		if (J(K.tris) !== J(K2.tris)) bad.push(style + ' does not draw the same twice');
		if (got.door !== (style === 'strip' || style === 'office' ? 0 : 1)) bad.push(style + ' says the wrong thing about its door');
	}
	A(bad.length === 0, `the ${HM.HOMES.length} kinds of home and ${HM.SHOPS.length} of shop each have a size and draw: on the ground, inside their block, with windows, the same every time (the most: ${Object.entries(cost).sort((a, b) => b[1] - a[1]).slice(0, 3).map((q) => q[0] + ' ' + q[1]).join(', ')} triangles)`, bad.join('\n      '));
	const pal = (style) => { const seen = new Set(); for (let tone = 0; tone < 6; tone++) for (let x = 0; x < 40; x += 3) { const b = { x, z: 5, yaw: 0, hx: 5, hz: 5, hy: 3.3, style, tone }, K = fakeKit(); HM.drawHome(SH.shaper(K, b), b); seen.add(K.tris[0].colour); } return seen.size; };
	A(pal('decker') >= 6 && pal('colonial') >= 6 && pal('victorian') >= 6 && pal('cape') >= 6, 'a street of one kind of house is not all one colour: each kind comes in six or more');
}

// ---------------------------------------------------------------- the towns
const W = {};
for (const id of Object.keys(RG.REGIONS)) { const R = RD.loadRoads(JSON.parse(fs.readFileSync(path.join(ROOT, 'b333ps/data', id + '.json'), 'utf8'))), plan = CM.planCity(R, 401, RG.REGIONS[id].city); W[id] = { R, plan }; }
const mix = (id, name, r, kind) => { const { R, plan } = W[id], l = R.landmarks.find((q) => q.name === name), t = {}; let n = 0; for (const b of plan.buildings) { if (b.name || b.kind !== kind || Math.hypot(b.x - l.x, b.z - l.z) > r) continue; t[b.style] = (t[b.style] || 0) + 1; n++; } return { n, share: (...styles) => styles.reduce((s, q) => s + (t[q] || 0), 0) / (n || 1), t }; };
{
	const bad = [];
	for (const id of Object.keys(W)) for (const b of W[id].plan.buildings) { if (b.name) continue; if (!(b.kind === 'shop' ? HM.SHOPS : HM.HOMES).includes(b.style)) bad.push(id + ': a ' + b.kind + ' in the style ' + b.style); }
	A(bad.length === 0 && Object.keys(HM.STOCK).sort().join() === Object.keys(RG.REGIONS).sort().join() && Object.keys(W).every((id) => HM.STOCK[id].zones.every((z) => W[id].R.landmarks.some((l) => l.name === z.at) && z.r > 100)), 'every ordinary building has a style of its own kind (a home\'s for a home, a shop\'s for a shop); every region has its mix, and each of its neighbourhoods is about a landmark there is', bad.slice(0, 5).join('; '));
	const kent = mix('eastprov', 'The Kent Heights water tanks', 400, 'decker'), wat = mix('eastprov', "Oddfellows' Hall", 280, 'decker'), epShops = mix('eastprov', 'East Providence High', 400, 'shop');
	A(kent.n > 40 && kent.share('cape', 'ranch') > 0.9 && wat.n > 40 && wat.share('two', 'cottage', 'bungalow') > 0.7 && wat.share('ranch') === 0 && epShops.n > 5 && epShops.share('strip') > 0.6, `East Providence: Kent Heights is Capes and ranches (${Math.round(kent.share('cape', 'ranch') * 100)}% of ${kent.n}), Watchemoket two-families, cottages and bungalows, and the avenue by the high school is plazas`, J([kent.t, wat.t, epShops.t]));
	const benefit = mix('providence', 'The Old State House', 180, 'decker'), bway = mix('providence', 'Barnaby Castle', 150, 'decker'), hill = mix('providence', 'The Church of the Holy Ghost', 220, 'decker'), down = mix('providence', 'Kennedy Plaza', 260, 'shop'), jewel = mix('providence', 'The Innovation Center', 200, 'shop');
	A(benefit.n > 15 && benefit.share('colonial') > 0.7 && bway.n > 20 && bway.share('victorian') > 0.5 && hill.n > 30 && hill.share('decker', 'two') > 0.8 && down.n > 20 && down.share('office') > 0.3 && jewel.share('loft') > 0.4, `Providence: Benefit Street is colonials (${Math.round(benefit.share('colonial') * 100)}%), Broadway Victorians, Federal Hill three-deckers and two-families, downtown offices, the Jewelry District lofts`, J([benefit.t, bway.t, hill.t, down.t, jewel.t]));
	const quality = mix('pawtucket', 'The Pitcher-Goff House', 200, 'decker'), oak = mix('pawtucket', 'Shea High', 240, 'decker'), all = mix('pawtucket', 'City Hall', 2000, 'decker');
	A(quality.n > 10 && quality.share('victorian', 'colonial') > 0.6 && oak.n > 20 && oak.share('brick', 'colonial', 'bungalow', 'cape') > 0.8 && all.share('decker', 'two') > 0.6 && all.share('ranch') === 0, `Pawtucket: Quality Hill is big old houses, Oak Hill brick and Tudor ones, and the town over all three-deckers and two-families (${Math.round(all.share('decker', 'two') * 100)}%)`, J([quality.t, oak.t, all.t]));
	const offices = W.providence.plan.buildings.filter((b) => b.style === 'office'), kp = W.providence.R.landmarks.find((l) => l.name === 'Kennedy Plaza');
	A(offices.length > 15 && Math.max(...offices.map((b) => b.hy * 2)) > 30 && offices.filter((b) => b.hy * 2 > 20).every((b) => Math.hypot(b.x - kp.x, b.z - kp.z) < 320) && ['pawtucket', 'eastprov'].every((id) => W[id].plan.buildings.every((b) => b.name || b.hy * 2 < 25)), 'the tall offices are downtown Providence\'s; nothing ordinary in the other two towns is over 25 m');
}
// ---------------------------------------------------------------- the rules still read them
{
	const { R, plan } = W.eastprov, P = OR.planPlaces(R, plan), B = plan.buildings;
	const PW = OR.planPlaces(W.pawtucket.R, W.pawtucket.plan), home = W.pawtucket.plan.buildings[PW.home.b];
	A(home.kind === 'decker' && HM.HOMES.includes(home.style) && PW.restaurants.every((q) => W.pawtucket.plan.buildings[q.b].kind === 'shop' || W.pawtucket.plan.buildings[q.b].name) && P.homes.length > 400 && P.homes.every((i) => B[i].kind === 'decker'), `a home is a home whatever it looks like: his own is a ${home.style}, and orders in East Providence go to ${P.homes.length} doors of Capes, ranches and the rest`);
	const backs = B.filter((b) => b.back > 0), far = backs.filter((b) => { const d = OR.doorOf(b), n = RD.nearest(R, d.x, d.z, 30); return !n || n.d > R.edges[n.e].w / 2 + 7; });
	A(backs.length > 300 && far.length === 0, `a house behind its lawn (${backs.length} of them here) still has its door a few steps from the road`, String(far.length));
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
