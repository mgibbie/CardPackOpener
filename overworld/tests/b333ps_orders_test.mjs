// b333ps_orders_test.mjs — b333ps simulator, stage 2 (part 2): the restaurants, home, and an order carried from a
// restaurant's door to a customer's (b333ps/js/orders.js, brands.js). Node only.
//   names     every real name is in brands.js and nowhere else in the game's code (the owner chose real names; one
//             file is what lets any of them be swapped)
//   places    each restaurant has a building of its own, spread about town, with a door outside it and by a road;
//             Beeps and Maggie share one home, a triple-decker; the same city gives the same places
//   an order  pick up at the restaurant's door, hand over at the customer's: only there, only in that order; Speedy,
//             Normal or Slow by the clock; a longer trip pays more; the next order follows
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../..');
const imp = (f) => import(pathToFileURL(path.join(ROOT, f)).href);
const RD = await imp('b333ps/js/roads.js'), CM = await imp('b333ps/js/citymap.js'), OR = await imp('b333ps/js/orders.js'), BR = await imp('b333ps/js/brands.js');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify, { ORDER } = OR;
const R = RD.loadRoads(JSON.parse(fs.readFileSync(path.join(ROOT, 'b333ps/data/pawtucket.json'), 'utf8'))), plan = CM.planCity(R), B = plan.buildings;
const P = OR.planPlaces(R, plan);

// ---------------------------------------------------------------- names
{
	const real = [BR.APP.name, ...BR.CHAINS.map((c) => c.name), ...Object.values(BR.LOCAL).flat().map((c) => c.name)];
	const dir = path.join(ROOT, 'b333ps/js'), leaks = [];
	for (const f of fs.readdirSync(dir)) { if (f === 'brands.js' || !f.endsWith('.js')) continue; const text = fs.readFileSync(path.join(dir, f), 'utf8'); for (const n of real) if (text.includes(n)) leaks.push(f + ': ' + n); }
	// (two of them are also landmarks on the map: those names are in the road tool's list and the map data too)
	A(real.length >= 12 && leaks.length === 0, `every real name (${real.length} of them) is in brands.js and in no other file of the game's code`, J(leaks));
	A(BR.CHAINS.every((c) => c.name && BR.FARE[c.kind] && /^#[0-9a-f]{6}$/.test(c.colour) && c.n >= 1) && Object.values(BR.LOCAL).flat().every((c) => BR.FARE[c.kind]), 'each has a kind of food it sends out, and a colour for its sign');
}
// ---------------------------------------------------------------- places
{
	const want = BR.CHAINS.reduce((n, c) => n + c.n, 0) + BR.LOCAL.pawtucket.length, rs = P.restaurants;
	A(rs.length === want && new Set(rs.map((q) => q.b)).size === want, `${rs.length} restaurants, each in a building of its own`, J(rs.map((q) => q.name)));
	A(rs.filter((q) => q.name === "Dunkin'").length === 3 && rs.find((q) => q.name === 'Modern Diner') && B[rs.find((q) => q.name === 'Modern Diner').b].name === 'Modern Diner' && B[rs.find((q) => q.name === 'The Guild').b].kind === 'brewery', 'three Dunkin\'s; the Modern Diner and The Guild are in their own landmark buildings');
	A(rs.every((q) => B[q.b].kind === 'shop' || B[q.b].name), 'the rest are each given a shop');
	let close = Infinity; for (let i = 0; i < rs.length; i++) for (let k = i + 1; k < rs.length; k++) close = Math.min(close, Math.hypot(rs[i].door.x - rs[k].door.x, rs[i].door.z - rs[k].door.z));
	A(close > 60, `they are spread about town: no two doors nearer than ${Math.round(close)} m`);
	// a door is outside its building, in no other, and by a road
	const inside = (p, b) => { const dx = p.x - b.x, dz = p.z - b.z, lx = dx * Math.cos(b.yaw) - dz * Math.sin(b.yaw), lz = dx * Math.sin(b.yaw) + dz * Math.cos(b.yaw); return Math.abs(lx) < b.hx && Math.abs(lz) < b.hz; };
	const doors = [...rs.map((q) => q.door), P.home.door, ...P.homes.slice(0, 300).map((i) => OR.doorOf(B[i]))];
	let bad = 0, far = 0; for (const d of doors) { if (B.some((b) => inside(d, b))) bad++; const n = RD.nearest(R, d.x, d.z, 30); if (!n || n.d > R.edges[n.e].w / 2 + 7) far++; }
	A(bad === 0 && far === 0, `a door is just outside its building, inside no other, and a few steps from its road (${doors.length} doors looked at)`, J([bad, far]));
	const hb = B[P.home.b], out = Math.hypot(hb.x, hb.z);
	A(hb.kind === 'decker' && P.home.street && out > ORDER.NEAR_HOME[0] && out < ORDER.NEAR_HOME[1] && !rs.some((q) => q.b === P.home.b), `Beeps and Maggie's home is a triple-decker on ${P.home.street}, ${Math.round(out)} m from the middle of town`);
	A(J(OR.planPlaces(R, plan)) === J(P) && P.homes.length > 800 && P.app === BR.APP.name, 'the same city gives the same places; every triple-decker is a door a customer can come to');
}
// ---------------------------------------------------------------- an order
{
	const O = OR.makeOrders(R, plan, P), n = O.now, at = (d, off = 0) => ({ x: d.x + off, z: d.z });
	A(n && P.restaurants.includes(n.from) && n.to.b !== P.home.b && B[n.to.b].kind === 'decker' && !n.got && n.par > 30 && n.pay >= ORDER.BASE, `the first order: ${n.what} from ${n.from.name} to a door on ${n.to.street || '?'}, $${n.pay.toFixed(2)}, Speedy inside ${Math.round(n.par)} s`);
	A(O.target() === n.from.door && new RegExp('^' + BR.APP.name + ': pick up .* at ').test(O.task()), 'the green mark is the restaurant\'s door, and the dashboard says where to pick up', O.task());
	A(O.near(at(n.from.door, 1)) === 'Pick up' && O.near(at(n.from.door, ORDER.REACH + 1)) === '' && O.near(at(n.to.door)) === '' && O.act(at(n.to.door)) === null && !n.got, 'Act picks up only at the restaurant\'s door: not a few steps away, and not at the customer\'s (there is nothing to hand over yet)');
	for (let t = 0; t < 600; t++) O.tick();
	const got = O.act(at(n.from.door, 1));
	A(got && got.k === 'picked' && got.from === n.from.name && n.got && O.target() === n.to.door && /^Take .* to the door on /.test(O.task()), 'at the restaurant\'s door, Act takes the bag: the mark moves to the customer\'s door', J([got, O.task()]));
	A(O.near(at(n.from.door)) === '' && O.near(at(n.to.door, 1)) === 'Hand over' && O.act(at(n.from.door)) === null, 'now Act hands over, and only at the customer\'s door');
	const res = O.act(at(n.to.door, 1));
	A(res && res.k === 'delivered' && res.rating === 'Speedy' && Math.abs(res.secs - 10) < 0.1 && res.pay === Math.round(n.pay * 1.5 * 4) / 4 && O.done === 1 && O.earned === res.pay, `handed over in 10 s: Speedy, and it pays half as much again ($${res && res.pay.toFixed(2)})`, J(res));
	A(O.now !== n && O.now.n === 2 && !O.now.got && O.target() === O.now.from.door, 'the next order follows at once');
	// by the clock
	const rate = (secsOf) => { const Q = OR.makeOrders(R, plan, P), m = Q.now; Q.act(at(m.from.door)); for (let t = 0; t < Math.round(secsOf(m.par) * 60); t++) Q.tick(); const out = Q.act(at(m.to.door)); return [out.rating, out.pay / m.pay]; };
	const speedy = rate((p) => p * 0.9)[0], normal = rate((p) => p * 1.2)[0], slow = rate((p) => p * 2)[0];
	A(speedy === 'Speedy' && normal === 'Normal' && slow === 'Slow', 'inside par it is Speedy, up to half as long again Normal, later Slow: by the clock alone');
	// pay follows the distance; no order is to Beeps's own door; the same seed, the same orders
	const Q = OR.makeOrders(R, plan, P, 9), seen = [];
	for (let i = 0; i < 40; i++) { const m = Q.now; seen.push({ far: Math.hypot(m.to.door.x - m.from.door.x, m.to.door.z - m.from.door.z), pay: m.pay, to: m.to.b, from: m.from.name }); Q.act(at(m.from.door)); Q.act(at(m.to.door)); }
	const short = seen.reduce((a, b) => (a.far < b.far ? a : b)), long = seen.reduce((a, b) => (a.far > b.far ? a : b));
	A(long.pay > short.pay && seen.every((s) => s.to !== P.home.b && s.far > 150 && s.far < 660) && new Set(seen.map((s) => s.from)).size >= 6, `forty orders: the longest trip (${Math.round(long.far)} m, $${long.pay.toFixed(2)}) pays more than the shortest (${Math.round(short.far)} m, $${short.pay.toFixed(2)}); none is to Beeps's own door; many restaurants send them`);
	const again = OR.makeOrders(R, plan, P, 9);
	A(again.now.from.name === seen[0].from && again.now.to.b === seen[0].to, 'the same seed gives the same orders');
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
