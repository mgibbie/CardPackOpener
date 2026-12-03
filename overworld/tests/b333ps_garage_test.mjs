// b333ps_garage_test.mjs — b333ps simulator, stage 5: vehicles and gear (b333ps/js/garage.js, and what they change in
// car.js, orders.js and day.js). Node only.
//   the shop   owner, 2026-12-02: a save starts in the tired hatchback; rank puts a thing in the shop, dollars buy it
//   vehicles   each is the same car with other numbers and another size: it sits on its wheels, reaches its own top
//              speed, turns, drifts and stays upright; the hatchback is the car exactly as approved
//   gear       the hot bag (late later), the phone mount (a second order in hand), the bungee cords (half a spill)
//   the save   what is owned, ridden and carried is kept; a save from before the garage owns the hatchback
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../..');
const imp = (f) => import(pathToFileURL(path.join(ROOT, f)).href);
const Rap = (await imp('b333ps/vendor/rapier.mjs')).default; await Rap.init();
const C = await imp('b333ps/js/car.js'), G = await imp('b333ps/js/garage.js'), DY = await imp('b333ps/js/day.js'), RD = await imp('b333ps/js/roads.js'), CM = await imp('b333ps/js/citymap.js'), OR = await imp('b333ps/js/orders.js');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify, { ORDER } = OR;
const xpFor = (step) => { let x = 0; for (let i = 0; i < step; i++) x += DY.stepNeeds(i); return x; };

// ---------------------------------------------------------------- the shop
{
	const s0 = DY.freshSave();
	A(J(s0.owned) === J(['hatch']) && s0.ride === 'hatch' && s0.gear.length === 0 && G.rideOf(s0).id === 'hatch' && J(G.itemOf('hatch').tune) === '{}' && G.itemOf('hatch').price === 0, 'a new save starts in the tired hatchback, which changes none of the car\'s numbers');
	const ids = G.VEHICLES.map((v) => v.id), cars = G.VEHICLES.filter((v) => v.look.kind === 'car');
	A(J(ids) === J(['board', 'bike', 'moped', 'hatch', 'sedan', 'hot', 'muscle', 'super']) && cars.every((v, i) => !i || ((v.tune.top || C.TUNE.top) > (cars[i - 1].tune.top || C.TUNE.top) && v.price > cars[i - 1].price && v.step > cars[i - 1].step)), 'eight vehicles; each car after the hatchback is faster, dearer and at a higher rank than the last');
	A(['board', 'bike', 'moped'].every((id) => { const v = G.itemOf(id); return v.price < 300 && v.tune.top < C.TUNE.top && v.pace > 1 && v.look.seat != null; }), 'the skateboard, bicycle and moped are cheap, slower than the car, and given longer by the app');
	const rows = G.shopFor(s0), st = (r, id) => r.find((x) => x.item.id === id).state;
	A(rows.length === 11 && st(rows, 'hatch') === 'riding' && st(rows, 'board') === 'poor' && st(rows, 'bike') === 'locked' && rows.find((x) => x.item.id === 'bike').needs === 'New Driver 2' && rows.find((x) => x.item.id === 'super').needs === 'Local Legend 3', 'the shop of a new save: the hatchback ridden, the skateboard too dear, the rest waiting on a rank (the bicycle at New Driver 2)', J(rows.map((r) => r.state)));
	// rank unlocks, dollars buy
	const poor = G.buy(s0, 'board'), low = G.buy({ ...s0, cash: 5000 }, 'sedan');
	A(!poor.ok && poor.why === 'Not enough money' && poor.save === s0 && !low.ok && low.why === 'Needs Reliable 1', 'no money, no skateboard; all the money and no rank, no sedan ("' + low.why + '")');
	const rich = { ...s0, cash: 100, xp: xpFor(1) }, got = G.buy(rich, 'bike');
	A(got.ok && got.save.cash === 40 && J(got.save.owned) === J(['hatch', 'bike']) && got.save.ride === 'bike' && J(rich.owned) === J(['hatch']) && rich.cash === 100, 'with the rank and the money it is bought: $60 gone, and it is what he rides (the save given is not touched)', J(got.save));
	A(!G.buy(got.save, 'bike').ok && G.buy(got.save, 'bike').why === 'You have it' && !G.buy(got.save, 'nothing').ok, 'a thing is bought once');
	const back = G.use(got.save, 'hatch');
	A(back.ok && back.save.ride === 'hatch' && got.save.ride === 'bike' && !G.use(got.save, 'sedan').ok && !G.use(got.save, 'hotbag').ok && G.shopFor(back.save).find((x) => x.item.id === 'bike').state === 'owned', 'he can go back to the hatchback, and cannot ride what he does not own');
	A(G.rideOf({ ...s0, ride: 'super' }).id === 'hatch', 'a save that names a vehicle it does not own rides the hatchback');
	// gear
	const g0 = G.gearOf(s0), geared = G.buy(G.buy(G.buy({ ...s0, cash: 1000, xp: xpFor(7) }, 'hotbag').save, 'mount').save, 'cords');
	A(J(g0) === J({ warm: 1, stack: false, spill: 1, pace: 1 }) && geared.ok && geared.save.cash === 1000 - 80 - 150 - 300 && J(G.gearOf(geared.save)) === J({ warm: 1.25, stack: true, spill: 0.5, pace: 1 }) && geared.save.ride === 'hatch', 'gear: the hot bag, the phone mount and the bungee cords, each bought once and all worn at once', J(G.gearOf(geared.save)));
	A(G.gearOf(got.save).pace === 1.9 && G.shopFor(geared.save).filter((r) => r.kind === 'gear').every((r) => r.state === 'owned'), 'the vehicle ridden sets the pace the app allows');
}
// ---------------------------------------------------------------- the save
{
	const s0 = DY.freshSave(), old = DY.loadSave('{"v":1,"day":4,"cash":120,"xp":90,"delivered":9,"stars":[5,4]}');
	A(old.day === 4 && old.cash === 120 && J(old.owned) === J(['hatch']) && old.ride === 'hatch' && J(old.gear) === '[]', 'a save from before the garage is read as it was, owning the hatchback');
	const mine = { ...s0, cash: 50, owned: ['hatch', 'bike'], ride: 'bike', gear: ['hotbag'] };
	A(J(DY.loadSave(J(mine))) === J(mine) && J(DY.sleep(mine, { total: 10, xp: 3, orders: 1 }, [5]).owned) === J(['hatch', 'bike']) && DY.sleep(mine, { total: 10, xp: 3, orders: 1 }, [5]).ride === 'bike' && J(DY.sleep(mine, { total: 10, xp: 3, orders: 1 }, [5]).gear) === J(['hotbag']), 'what is owned, ridden and carried is saved, and kept through the night');
	const odd = DY.loadSave('{"v":1,"day":2,"cash":5,"xp":1,"stars":[],"owned":["bike",7,"bike"],"ride":"super","gear":"lots"}');
	A(J(odd.owned) === J(['hatch', 'bike']) && odd.ride === 'hatch' && J(odd.gear) === '[]', 'odd values there are tidied: the hatchback is always owned, and a vehicle not owned is not ridden', J(odd));
	A(DY.DAY.STAR_DOLLARS === 10 && DY.starsFor(64.75) === 6 && DY.starsFor(9.75) === 0 && DY.starsFor(-5) === 0, 'the owner\'s rate: $10 of the day is one star (a $64.75 day would bank 6)');
}
// ---------------------------------------------------------------- each vehicle, driven
{
	const upOf = (car) => { const q = car.body.rotation(); return 1 - 2 * (q.x * q.x + q.z * q.z); };
	{   // every car he can buy is drawn as itself, and no two as the same one (owner, 2026-12-03: "only toyotas")
		const OC = await imp('b333ps/js/owncar.js'), bought = G.VEHICLES.filter((v) => v.look.kind === 'car' && v.price > 0), shapes = bought.map((v) => v.look.shape);
		A(bought.length === 4 && shapes.every((sh) => OC.MODELS[sh] && sh !== 'yaris') && new Set(shapes).size === 4 && Object.values(OC.MODELS).every((m) => /Yaris|Camry|Corolla|Celica|Supra|Prius|RAV4|Tacoma/.test(m.says)), 'each of the four cars he can buy has its own shape, and every shape is a Toyota: ' + shapes.map((sh) => OC.MODELS[sh] && OC.MODELS[sh].says).join(', '), J(shapes));
		// (the car's length is the model's: where its body ends is where the thing that is solid ends, within a hand)
		A(bought.every((v) => { const m = OC.MODELS[v.look.shape], hz = v.tune.hz || C.TUNE.hz; return Math.abs(m.TOP[m.TOP.length - 1][0] - hz) < 0.11 && Math.abs(m.TOP[0][0] + hz) < 0.11; }), 'each is as long as the car that is solid', J(bought.map((v) => [v.id, v.tune.hz || C.TUNE.hz])));
	}
	for (const v of G.VEHICLES) {
		// (as the page does it: the car is made as the hatchback, then becomes the vehicle)
		const world = C.makeWorld(Rap, C.TUNE); C.makeGround(Rap, world, 4000, false);
		const car = C.makeCar(Rap, world, { y: 0.9 }, C.TUNE), T = { ...C.TUNE, ...v.tune };
		const run = (n, inp, each) => { for (let i = 0; i < n; i++) { car.step(inp); world.step(); if (each) each(); } };
		run(60, {}); car.retune(T); car.place(0, 0.9, 0, 0); run(120, {});
		const y = car.pose().y, clear = y - T.hy, sat = car.st.grounded === 4 && Math.abs(car.speed) < 0.05 && upOf(car) > 0.999 && clear > 0.05;
		run(900, { gas: 1 }); const top = car.speed, drift = Math.abs(car.pose().x);
		let minUp = 1, was = car.heading(), turned = 0; const ev = [];
		run(120, { gas: 1, steer: 1 }, () => { minUp = Math.min(minUp, upOf(car)); let d = car.heading() - was; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; turned -= d; was = car.heading(); });
		run(110, { gas: 1, steer: -1, drift: true }, () => { minUp = Math.min(minUp, upOf(car)); ev.push(...car.events.map((e) => e.k)); });
		run(20, { gas: 1 }, () => ev.push(...car.events.map((e) => e.k)));
		let n = 0; while (car.speed > 0.5 && n < 900) { run(1, { brake: 1 }); n++; }
		run(240, { brake: 1 }); const rev = car.speed;
		A(sat && top > T.top * 0.94 && top <= T.top * 1.03 && drift < 0.5 && turned > 1 && minUp > 0.95 && ev.includes('drift') && ev.includes('boost') && n < 400 && rev < -T.reverseTop * 0.8 && car.st.grounded === 4,
			`${v.name}: sits on its wheels (${clear.toFixed(2)} m clear), ${Math.round(top * 2.237)} mph flat out, turns, drifts and boosts, stops and backs up, and stays upright`, J({ y, clear, top, want: T.top, drift, turned, minUp, ev: [...new Set(ev)], n, rev }));
	}
	// the hatchback is the car as it was
	const world = C.makeWorld(Rap, C.TUNE); C.makeGround(Rap, world, 500, false);
	const a = C.makeCar(Rap, world, { y: 0.9 }, C.TUNE), hullWas = a.hull;
	a.retune({ ...C.TUNE, ...G.itemOf('hatch').tune });
	A(a.hull === hullWas && J(a.tune) === J({ ...C.TUNE }), 'riding the hatchback changes nothing about the car: its numbers are the ones the owner approved');
	a.retune({ ...C.TUNE, ...G.itemOf('board').tune });
	A(a.hull !== hullWas && a.tune.hx === 0.3 && Math.abs(a.ctl.wheelChassisConnectionPointCs(0).x - 0.3) < 1e-6 && Math.abs(a.ctl.wheelChassisConnectionPointCs(0).z - 0.34) < 1e-6, 'another vehicle is another size: its shell is made again and its wheels are at its own corners');
}
// ---------------------------------------------------------------- what gear does to an order
{
	const R = RD.loadRoads(JSON.parse(fs.readFileSync(path.join(ROOT, 'b333ps/data/pawtucket.json'), 'utf8'))), plan = CM.planCity(R), P = OR.planPlaces(R, plan);
	const at = (d) => ({ x: d.x, z: d.z }), you = plan.start;
	const run = (O, secs) => { const ev = []; for (let k = 0; k < Math.round(secs * 60); k++) { O.tick(you); ev.push(...O.events); } return ev; };
	// pace
	{
		const O = OR.makeOrders(R, plan, P), o = O.offers[0], car = O.estimate(o, you);
		O.gear = { warm: 1, stack: false, spill: 1, pace: 2.6 };
		A(Math.abs(O.estimate(o, you) - ((car - ORDER.WALK) * 2.6 + ORDER.WALK)) < 1e-6, 'on a skateboard the Speedy time is the drive 2.6 times over (the walk to the door is the same)');
	}
	// the hot bag
	{
		const late = (warm) => { const O = OR.makeOrders(R, plan, P); O.gear = { warm, stack: false, spill: 1, pace: 1 }; const n = O.accept(O.offers[0].id, you); O.act(at(n.from.door)); run(O, n.par * 1.7); const ph = O.phase().name; const ev = run(O, n.par * 0.7); return { ph, cancelled: ev.some((e) => e.k === 'cancelled') }; };
		const cold = late(1), warm = late(1.25);
		A(cold.ph === 'Slow' && cold.cancelled && warm.ph === 'Normal' && !warm.cancelled, 'the hot bag: at 1.7 times the Speedy time the order is still Normal (it was Slow), and at 2.4 it is not cancelled (it was)', J([cold, warm]));
		const O = OR.makeOrders(R, plan, P); O.gear = { warm: 1.25, stack: false, spill: 1, pace: 1 }; const n = O.accept(O.offers[0].id, you); run(O, n.par * 0.5);
		A(O.phase().name === 'Speedy' && Math.abs(O.phase().left - n.par * 0.5) < 0.05, 'it does not make Speedy any longer');
	}
	// the bungee cords
	{
		const spill = (share) => { const O = OR.makeOrders(R, plan, P); O.gear = { warm: 1, stack: false, spill: share, pace: 1 }; const n = O.accept(O.offers[0].id, you); O.act(at(n.from.door)); O.tip(4); return [O.spill(), O.now.tip]; };
		A(J(spill(1)) === J([4, 0]) && J(spill(0.5)) === J([2, 2]), 'the bungee cords: a crash spills half a $4 tip, not all of it');
	}
	// the phone mount: a second order in hand
	{
		const O = OR.makeOrders(R, plan, P);
		run(O, 10);
		const first = O.accept(O.offers[0].id, you);
		A(first && !O.canAccept() && O.accept(O.offers[0].id, you) === null && O.next === null, 'without the mount: one order in hand, as before');
		O.gear = { warm: 1, stack: true, spill: 1, pace: 1 };
		const offer = O.offers[0], alone = O.estimate(offer, first.to.door), second = O.accept(offer.id, you);
		A(second && O.next === second && O.now === first && !O.canAccept() && O.accept((O.offers[0] || {}).id, you) === null && Math.abs(second.par - (first.par - first.ticks / 60 + alone)) < 1e-6, 'with it: a second is accepted and waits its turn; its Speedy time allows for finishing the first; there is no third');
		A(O.target() === first.from.door && / · then /.test(O.task()) && O.task().includes(second.from.name), 'the dashboard still points at the first, and names what is next', O.task());
		run(O, 5); O.act(at(first.from.door)); O.tip(2);
		const res = O.act(at(first.to.door));
		A(res.k === 'delivered' && res.tip === 2 && O.now === second && O.next === null && second.ticks === 5 * 60 && second.n === 2 && !second.got && O.target() === second.from.door && O.canAccept(), 'the first delivered, the second is the order in hand: its clock has been running since it was accepted');
		O.act(at(second.from.door)); const res2 = O.act(at(second.to.door));
		A(res2.k === 'delivered' && O.done === 2 && O.now === null, 'and it is delivered as any other');
		// a stacked order left too long is cancelled where it waits, at no cost
		const a = O.accept(O.offers[0].id, you) || (run(O, 10), O.accept(O.offers[0].id, you)); if (!O.offers.length) run(O, 10);
		const b = O.accept(O.offers[0].id, you);
		b.par = 1; const ev = run(O, 3).filter((e) => e.k === 'cancelled');
		A(a && b && ev.length === 1 && ev[0].cost === 0 && O.next === null && O.now === a && O.cancelled === 1, 'a waiting order left too long is cancelled where it waits, and costs nothing (no bag was taken)', J(ev));
		// the day called with two in hand: both are finished, then Maggie
		if (!O.offers.length) run(O, 10);
		const c = O.accept(O.offers[0].id, you); O.callIt();
		O.act(at(a.from.door)); O.act(at(a.to.door));
		A(c && O.now === c && !O.now.maggie, 'the day called with two in hand: the second is still to do');
		O.act(at(c.from.door)); O.act(at(c.to.door)); run(O, 1 / 60);
		A(O.now && O.now.maggie && !O.canAccept(), 'then Maggie\'s order, and nothing stacks on hers');
	}
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
