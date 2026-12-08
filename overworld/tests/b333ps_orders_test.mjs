// b333ps_orders_test.mjs — b333ps simulator, stage 2 (part 2): the restaurants, home, and an order carried from a
// restaurant's door to a customer's (b333ps/js/orders.js, brands.js). Node only.
//   names     every real name is in brands.js and nowhere else in the game's code (the owner chose real names; one
//             file is what lets any of them be swapped)
//   places    each restaurant has a building of its own, spread about town, with a door outside it and by a road;
//             Beeps and Maggie share one home, a triple-decker; the same city gives the same places
//   offers    (stage 3) up to three on the phone; they come, wait a while and go; accept one (one in hand at a
//             time) or refuse
//   an order  pick up at the restaurant's door, hand over at the customer's: only there, only in that order
//   the clock Speedy, Normal, Slow, then cancelled (you eat the bag); the customers' stars are your rating
//   tips      style with the bag in the car adds to the tip; a crash spills it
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
	let close = Infinity; for (let i = 0; i < rs.length; i++) for (let k = i + 1; k < rs.length; k++) if (rs[i].spot == null && rs[k].spot == null) close = Math.min(close, Math.hypot(rs[i].door.x - rs[k].door.x, rs[i].door.z - rs[k].door.z));
	A(close > 60, `the ones the map has no real spot for are spread about town (the others stand where the real ones do, business.js): no two doors nearer than ${Math.round(close)} m`);
	// a door is outside its building, in no other, and by a road
	const inside = (p, b) => { const dx = p.x - b.x, dz = p.z - b.z, lx = dx * Math.cos(b.yaw) - dz * Math.sin(b.yaw), lz = dx * Math.sin(b.yaw) + dz * Math.cos(b.yaw); return Math.abs(lx) < b.hx && Math.abs(lz) < b.hz; };
	const doors = [...rs.map((q) => q.door), P.home.door, ...P.homes.slice(0, 300).map((i) => OR.doorOf(B[i]))];
	let bad = 0, far = 0; for (const d of doors) { if (B.some((b) => inside(d, b))) bad++; const n = RD.nearest(R, d.x, d.z, 30); if (!n || n.d > R.edges[n.e].w / 2 + 7) far++; }
	A(bad === 0 && far === 0, `a door is just outside its building, inside no other, and a few steps from its road (${doors.length} doors looked at)`, J([bad, far]));
	const hb = B[P.home.b], out = Math.hypot(hb.x, hb.z);
	A(hb.kind === 'decker' && P.home.street && out > ORDER.NEAR_HOME[0] && out < ORDER.NEAR_HOME[1] && !rs.some((q) => q.b === P.home.b), `Beeps and Maggie's home is a triple-decker on ${P.home.street}, ${Math.round(out)} m from the middle of town`);
	A(J(OR.planPlaces(R, plan)) === J(P) && P.homes.length > 800 && P.app === BR.APP.name, 'the same city gives the same places; every triple-decker is a door a customer can come to');
}
// ---------------------------------------------------------------- the phone's offers
const at = (d, off = 0) => ({ x: d.x + off, z: d.z });
{
	const O = OR.makeOrders(R, plan, P);
	A(O.now === null && O.offers.length === 2 && O.target() === null && /^No order in hand · 2 on your phone/.test(O.task()), 'the day starts with no order in hand and two offers on the phone', O.task());
	A(O.offers.every((o) => P.restaurants.includes(o.from) && o.to.b !== P.home.b && B[o.to.b].kind === 'decker' && o.pay >= ORDER.BASE && o.miles > 0.1 && o.miles < 1.5 && o.life >= ORDER.LIFE[0] * 60) && O.offers[0].from !== O.offers[1].from, 'an offer names a restaurant, a customer\'s door, the pay and the miles (real ones: the map is compressed); two offers are never from the same place');
	let came = 0; for (let k = 0; k < ORDER.OFFER_EVERY * 60 + 2; k++) { O.tick(); came += O.events.filter((e) => e.k === 'offer').length; }
	A(came === 1 && O.offers.length === 3, 'a third comes in a few seconds, and the phone says so');
	for (let k = 0; k < ORDER.OFFER_EVERY * 60 * 2; k++) O.tick();
	A(O.offers.length === ORDER.OFFERS, 'never more than three at once');
	// an offer does not wait for ever
	const first = O.offers[0].id; let gone = 0; for (let k = 0; k < ORDER.LIFE[1] * 60; k++) { O.tick(); gone += O.events.filter((e) => e.k === 'gone' && e.id === first).length; }
	A(gone === 1 && !O.offers.some((o) => o.id === first) && O.offers.length >= 2, 'an offer left alone goes to someone else, and others keep coming');
	// refuse
	const no = O.offers[0].id, n0 = O.offers.length;
	A(O.refuse(no) === true && O.offers.length === n0 - 1 && O.refuse(no) === false, 'refusing takes it off the phone');
	let back = 0; for (let k = 0; k < 125; k++) { O.tick(); back += O.events.filter((e) => e.k === 'offer').length; }
	A(back === 1, 'and another comes sooner for it (inside two seconds)');
	// accept: one at a time
	const a = O.offers[0], b = O.offers[1], est = O.estimate(a, plan.start), got = O.accept(a.id, plan.start);
	A(got && O.now === got && got.from === a.from && !got.got && got.tip === 0 && got.par === est && est > 40 && !O.offers.includes(a) && O.target() === a.from.door, 'accepting makes it the order in hand: its clock starts, with the Speedy time reckoned from where you are (' + Math.round(est) + ' s)');
	A(O.accept(b.id, plan.start) === null && O.offers.includes(b) && O.accept(9999, plan.start) === null, 'one order in hand at a time: a second cannot be accepted until it is done');
	A(new RegExp('^' + BR.APP.name + ': pick up .* at .* · Speedy for \\d+ s more · 0 delivered$').test(O.task()), 'the dashboard says where to pick up, and how long it stays Speedy', O.task());
}
// ---------------------------------------------------------------- an order in hand
const fresh = (seed) => { const O = OR.makeOrders(R, plan, P, seed); const n = O.accept(O.offers[0].id, plan.start); return [O, n]; };
const run = (O, secs) => { const ev = []; for (let k = 0; k < Math.round(secs * 60); k++) { O.tick(); ev.push(...O.events.filter((e) => e.k === 'cancelled')); } return ev; };
{
	const [O, n] = fresh();
	A(O.near(at(n.from.door, 1)) === 'Pick up' && O.near(at(n.from.door, ORDER.REACH + 1)) === '' && O.near(at(n.to.door)) === '' && O.act(at(n.to.door)) === null && !n.got, 'Act picks up only at the restaurant\'s door: not a few steps away, and not at the customer\'s');
	A(O.tip(2) === 0 && n.tip === 0, 'there is no tip for style before the bag is in the car');
	run(O, 10);
	const got = O.act(at(n.from.door, 1));
	A(got && got.k === 'picked' && got.from === n.from.name && n.got && O.target() === n.to.door && /^Take .* to the door on /.test(O.task()), 'at the restaurant\'s door, Act takes the bag: the mark moves to the customer\'s door', J([got, O.task()]));
	A(O.near(at(n.from.door)) === '' && O.near(at(n.to.door, 1)) === 'Hand over' && O.act(at(n.from.door)) === null, 'now Act hands over, and only at the customer\'s door');
	// tips: style adds, to a limit; a crash spills
	A(O.tip(0.5) === 0.5 && O.tip(1) === 1 && n.tip === 1.5 && / · tip \$1\.50 · /.test(O.task()), 'with the bag in the car, style adds to the tip, and the dashboard shows it', O.task());
	A(O.spill() === 1.5 && n.tip === 0 && O.spill() === 0, 'a crash spills the whole tip');
	for (let k = 0; k < 30; k++) O.tip(1);
	A(n.tip === ORDER.TIP_MAX, 'style can add no more than $' + ORDER.TIP_MAX + ' to one tip');
	O.spill(); O.tip(2);
	const res = O.act(at(n.to.door, 1));
	A(res && res.k === 'delivered' && res.rating === 'Speedy' && res.stars === 5 && Math.abs(res.secs - 10) < 0.1 && res.tip === 2 && res.pay === Math.round(n.pay * 1.5 * 4) / 4 + 2 && O.done === 1 && O.earned === res.pay, 'handed over in 10 s: Speedy, five stars, half as much again, and the tip on top ($' + (res && res.pay.toFixed(2)) + ')', J(res));
	A(O.now === null && O.target() === null && /^No order in hand/.test(O.task()) && O.rating() === 5, 'then there is no order in hand until another is accepted');
}
// ---------------------------------------------------------------- the countdown
{
	const rate = (mult, tip) => { const [O, n] = fresh(); O.act(at(n.from.door)); O.tip(tip || 0); run(O, n.par * mult); const ph = O.phase(), out = O.act(at(n.to.door)); return { ...out, ph, base: n.pay, O }; };
	const sp = rate(0.9), no = rate(1.2), sl = rate(2, 3);
	A(sp.rating === 'Speedy' && no.rating === 'Normal' && sl.rating === 'Slow' && J([sp.stars, no.stars, sl.stars]) === J([5, 4, 2]), 'inside the Speedy time it is Speedy (5 stars), up to half as long again Normal (4), later Slow (2): by the clock alone');
	A(sp.pay === Math.round(sp.base * 1.5 * 4) / 4 && no.pay === no.base && sl.pay === Math.round(sl.base * 0.6 * 4) / 4 + 1.5 && sl.tip === 1.5, 'Speedy pays half as much again, Normal the fare, Slow six tenths of it and half the tip');
	A(sp.ph.name === 'Speedy' && no.ph.name === 'Normal' && sl.ph.name === 'Slow' && sl.ph.left > 0 && /Late: cancelled in \d+ s/.test((() => { const [O, n] = fresh(); run(O, n.par * 2); return O.task(); })()), 'the dashboard counts each stage down, and a Slow order says when it will be cancelled');
	A(sl.O.rating() === 2 && no.O.rating() === 4, 'the customers\' stars are your rating');
	// cancelled: carrying the bag, you eat it and pay for it; not yet picked up, it only costs the star
	{ const [O, n] = fresh(); O.act(at(n.from.door)); const ev = run(O, n.par * ORDER.CANCEL + 1);
		A(ev.length === 1 && ev[0].cost === Math.round(n.pay * ORDER.EAT * 4) / 4 && ev[0].got && O.now === null && O.cancelled === 1 && O.earned === -ev[0].cost && O.rating() === 1 && O.done === 0, 'past ' + ORDER.CANCEL + ' times the Speedy time the customer cancels: with the bag in hand you eat it and pay half its fare ($' + (ev[0] && ev[0].cost.toFixed(2)) + '), and it is one star', J(ev)); }
	{ const [O, n] = fresh(); const ev = run(O, n.par * ORDER.CANCEL + 1);
		A(ev.length === 1 && ev[0].cost === 0 && !ev[0].got && O.earned === 0 && O.rating() === 1 && O.now === null, 'cancelled before it was picked up: no cost, but still the one star'); }
	// the rating is the last twenty
	{ const O = OR.makeOrders(R, plan, P); O.stars.push(1, ...Array(20).fill(5)); A(O.rating() === 5 && (O.stars.push(4), Math.abs(O.rating() - 4.95) < 1e-9), 'the rating is the average of the last twenty customers'); }
}
// ---------------------------------------------------------------- many orders
{
	const O = OR.makeOrders(R, plan, P, 9), seen = [];
	for (let i = 0; i < 40; i++) { while (!O.offers.length) O.tick(); const m = O.accept(O.offers[0].id, plan.start); seen.push({ far: m.far, pay: m.pay, to: m.to.b, from: m.from.name, n: m.n }); O.act(at(m.from.door)); O.act(at(m.to.door)); for (let k = 0; k < 200; k++) O.tick(); }
	const short = seen.reduce((a, b) => (a.far < b.far ? a : b)), long = seen.reduce((a, b) => (a.far > b.far ? a : b));
	A(long.pay > short.pay && seen.every((s, i) => s.to !== P.home.b && s.far > 150 && s.far < 660 && s.n === i + 1) && new Set(seen.map((s) => s.from)).size >= 6 && O.done === 40, 'forty orders: the longest trip (' + Math.round(long.far) + ' m, $' + long.pay.toFixed(2) + ') pays more than the shortest (' + Math.round(short.far) + ' m, $' + short.pay.toFixed(2) + '); none is to Beeps\'s own door; many restaurants send them');
	const again = OR.makeOrders(R, plan, P, 9);
	A(again.offers[0].from.name === seen[0].from && again.offers[0].to.b === seen[0].to, 'the same seed gives the same offers');
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
