// b333ps_resume_test.mjs — b333ps simulator: the day in hand is kept (b333ps/js/orders.js keep / resume, regions.js
// STAY). Node only. Before this a day was only kept by sleeping: a page that was reloaded, or dropped by a phone,
// began the day again with nothing.
//   the order   the order in hand comes back as it was: the same restaurant and door, its pay, its clock, the bag, the
//               tip; so does the one stacked behind it; so do the day's counts, fines and clock
//   Maggie      her order comes back, picked up or not, with her mood as it was; a day that is over comes back over
//   checked     what is kept is read as a stranger's: an order this map could not have made is not taken up
//   the stay    readStay takes a kept day only for this save's day, in a region the save has opened, at a real place
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../..');
const imp = (f) => import(pathToFileURL(path.join(ROOT, f)).href);
const RD = await imp('b333ps/js/roads.js'), CM = await imp('b333ps/js/citymap.js'), OR = await imp('b333ps/js/orders.js'), RG = await imp('b333ps/js/regions.js'), DY = await imp('b333ps/js/day.js');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify;
const R = RD.loadRoads(JSON.parse(fs.readFileSync(path.join(ROOT, 'b333ps/data/pawtucket.json'), 'utf8'))), plan = CM.planCity(R), P = OR.planPlaces(R, plan);
const you = { x: plan.start.x, z: plan.start.z };
const wire = (v) => JSON.parse(JSON.stringify(v));   // (as it is kept: text)
const fresh = (seed) => OR.makeOrders(R, plan, P, seed);
const deliver = (O) => { const n = O.accept(O.offers[0].id, you); O.act(n.from.door); return O.act(n.to.door); };
const offer = (O) => { for (let i = 0; i < 4000 && !O.offers.length; i++) O.tick(you); return O.offers[0]; };

// ---------------------------------------------------------------- the order in hand
{
	const O = fresh(5);
	deliver(O); O.fine(4); offer(O);
	const n = O.accept(O.offers[0].id, you); O.act(n.from.door); O.tip(1.5);
	for (let i = 0; i < 300; i++) O.tick(you);
	const kept = wire(O.keep()), O2 = fresh(77); O2.resume(kept);
	const a = O.now, b = O2.now;
	A(b && b.from === a.from && b.to.b === a.to.b && b.to.door.x === a.to.door.x && b.pay === a.pay && b.got === true && b.ticks === a.ticks && b.par === a.par && b.tip === 1.5 && b.what === a.what, 'the order in hand comes back: the same restaurant and door, pay, clock, bag and tip', J([kept.here, b && { pay: b.pay, ticks: b.ticks, tip: b.tip }]));
	A(O2.done === 1 && O2.earned === O.earned && O2.fines === 4 && O2.tickets === 1 && O2.clock === O.clock && O2.log.length === 1, 'and the day so far: delivered, earned, the ticket and the clock', J([O2.done, O2.earned, O2.fines, O2.clock]));
	A(J(O2.phase()) === J(O.phase()) && O2.task() === O.task(), 'the countdown and the dashboard line read the same ("' + O2.task() + '")', J([O.task(), O2.task()]));
	const got = O2.act(b.to.door);
	A(got && got.k === 'delivered' && got.tip === 1.5 && O2.done === 2, 'handed over at its door, it pays, tip and all', J(got));
	// not yet picked up
	const O3 = fresh(5); const m = O3.accept(O3.offers[0].id, you); for (let i = 0; i < 90; i++) O3.tick(you);
	const O4 = fresh(9); O4.resume(wire(O3.keep()));
	A(O4.now && O4.now.got === false && O4.now.from === m.from && O4.near(m.from.door) === 'Pick up' && O4.now.ticks === 90, 'an order not yet picked up comes back still to pick up');
	A(O4.offers.length === 2, 'the phone\'s offers are not kept: the new page has its own');
}
// ---------------------------------------------------------------- the one stacked behind
{
	const O = fresh(5); O.gear = { ...O.gear, stack: true };
	const a = O.accept(O.offers[0].id, you); offer(O); const b = O.accept(O.offers[0].id, you);
	A(O.next === b, '(with the phone mount, a second order waits behind the first)');
	const O2 = fresh(31); O2.gear = { ...O2.gear, stack: true }; O2.resume(wire(O.keep()));
	A(O2.now && O2.next && O2.now.from === a.from && O2.next.from === b.from && O2.next.to.b === b.to.b && O2.next.par === b.par, 'the stacked order comes back behind it');
	O2.act(O2.now.from.door); O2.act(O2.now.to.door);
	A(O2.now && O2.now.from === b.from && O2.now.n === 2, 'and takes its turn when the first is done');
}
// ---------------------------------------------------------------- Maggie
{
	const O = fresh(5); deliver(O); O.callIt(); for (let i = 0; i < 5 && !O.now; i++) O.tick(you);
	const mg = O.now; for (let i = 0; i < 200; i++) O.tick(you);
	const O2 = fresh(8); O2.resume(wire(O.keep()));
	A(O2.called && O2.now && O2.now.maggie && O2.now.got === false && O2.now.from === mg.from && O2.now.ticks === mg.ticks && O2.mood() === O.mood() && O2.offers.length === 0, 'the day called, Maggie\'s order not yet picked up: it comes back, and no offers with it', J(O2.now && { t: O2.now.ticks, got: O2.now.got }));
	O.act(mg.from.door); for (let i = 0; i < 100; i++) O.tick(you);
	const O3 = fresh(8); O3.resume(wire(O.keep()));
	A(O3.now && O3.now.maggie && O3.now.got === true && O3.now.ticks === O.now.ticks && O3.near(P.home.door) === 'Go home', 'picked up: it comes back in hand, to take home');
	const home = O.act(P.home.door), kept = wire(O.keep(home));
	A(O.over && kept.home && kept.home.mood === home.mood && !kept.here.now, 'home: the kept day says it is over, and how Maggie took it', J(kept.home));
	const O4 = fresh(8); O4.resume(kept);
	A(O4.called && !O4.now && O4.done === 1 && J(DY.summarise(Object.assign(O4, { over: true }), kept.home)) === J(DY.summarise(O, home)), 'the day\'s screen adds up the same from the kept day');
	A(wire(fresh(5).keep({ mood: 'Happy' })).home === null, 'a day that is not over is never kept as over');
}
// ---------------------------------------------------------------- checked
{
	const base = () => { const O = fresh(5); const n = O.accept(O.offers[0].id, you); O.act(n.from.door); return wire(O.keep()); };
	const shop = plan.buildings.findIndex((b) => b.kind === 'shop');
	const bad = [['no such restaurant', (k) => { k.here.now.f = 999; }], ['a door that is a shop', (k) => { k.here.now.b = shop; }], ['a door off the map', (k) => { k.here.now.b = 1e7; }], ['pay of a million', (k) => { k.here.now.pay = 1e6; }], ['a negative clock', (k) => { k.here.now.ticks = -5; }], ['no Speedy time', (k) => { k.here.now.par = 0; }], ['a Maggie order on a day not called', (k) => { k.here.now = { m: 1, f: 0, ticks: 0, par: 60 }; }], ['nonsense', (k) => { k.here = { now: 'x', next: 7 }; }]];
	const taken = bad.filter(([, f]) => { const k = base(); f(k); const O = fresh(3); O.resume(k); return !!O.now; }).map((b) => b[0]);
	A(taken.length === 0, 'an order this map could not have made is not taken up (' + bad.length + ' kinds tried)', J(taken));
	const k = base(); k.here.now.tip = 500; const O = fresh(3); O.resume(k);
	A(O.now && O.now.tip === OR.ORDER.TIP_MAX, 'a kept tip is never more than a tip can be');
	const k2 = base(); k2.here.next = { m: 1, f: 0, ticks: 0, par: 60 }; const O2 = fresh(3); O2.resume(k2);
	A(O2.now && !O2.next, 'nothing but a customer\'s order waits behind another');
}
// ---------------------------------------------------------------- the stay
{
	const save = { ...DY.freshSave(), day: 3 }, O = fresh(5); deliver(O);
	const text = J(RG.makeStay('pawtucket', 3, 12.5, { x: 10.123, z: -20.456, yaw: 1.2345 }, O.keep()));
	const s = RG.readStay(text, save);
	A(s && s.region === 'pawtucket' && s.cash === 12.5 && s.at.x === 10.12 && s.at.z === -20.46 && s.at.yaw === 1.23 && s.carried.done === 1, 'a kept day is read back: the region, the money, where the vehicle was, the day so far', J(s));
	A(RG.readStay(text, { ...save, day: 4 }) === null, 'it is for the day it was kept on: after sleeping, or with a save from another device, it is dropped');
	const far = Object.keys(RG.REGIONS).find((r) => r !== RG.HOME && !RG.regionOpen(save, r));
	A(far && RG.readStay(text.replace('"pawtucket"', '"' + far + '"'), save) === null, 'not in a region the save has not opened (' + far + ')');
	const broken = ['', 'null', '{', J({ v: 9 }), text.replace('12.5', '-1'), text.replace('[10.12,', '["a",'), text.replace('"carried":{', '"carried":0,"x":{')];
	A(broken.every((t) => RG.readStay(t, save) === null), 'anything else is not a kept day');
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
