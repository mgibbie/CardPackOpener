// b333ps_law_test.mjs — b333ps simulator, stage 7: tickets, weather and events (b333ps/js/law.js, b333ps/js/sky.js, and
// what orders.js, day.js and the car learned for them). Node only.
//   cameras     each region has its own number, on main streets, apart, none where a drive begins, the same every time
//   speeding    past a camera too fast is one fine, more the faster; slowly is none; it is ready again once you are gone
//   a trap      is a camera that comes and goes
//   parking     a car left in a main street's lanes or on the highway is warned, then ticketed once; the kerb and a
//               side street are fine; a skateboard is never ticketed
//   the sky     a day's weather and events are decided by its number; day 1 is dry; nothing overlaps; when a spell is
//               over everything is exactly as it was before; it comes round again
//   orders      bad weather and the rush pay more; the rush brings offers sooner; the app allows more time on bad roads
//   the day     a fine comes off the day's total, crosses to the next region, and is gone in the morning
//   the tyres   hold less in the wet: the same stop takes longer
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../..');
const imp = (f) => import(pathToFileURL(path.join(ROOT, f)).href);
const RD = await imp('b333ps/js/roads.js'), CM = await imp('b333ps/js/citymap.js'), OR = await imp('b333ps/js/orders.js'), RG = await imp('b333ps/js/regions.js'), DY = await imp('b333ps/js/day.js'), LW = await imp('b333ps/js/law.js'), SK = await imp('b333ps/js/sky.js'), C = await imp('b333ps/js/car.js');
const Rapier = (await imp('b333ps/vendor/rapier.mjs')).default; await Rapier.init();
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify, { LAW } = LW, { SKY, CLEAR } = SK;

const W = {};
for (const id of Object.keys(RG.REGIONS)) {
	const R = RD.loadRoads(JSON.parse(fs.readFileSync(path.join(ROOT, 'b333ps/data', id + '.json'), 'utf8'))), plan = CM.planCity(R, 401, RG.REGIONS[id].city), gates = RG.gatesOf(R, id);
	const clear = [plan.start, ...gates.map((g) => g.in)];
	W[id] = { R, plan, gates, cams: LW.planCameras(R, RG.REGIONS[id].cameras, 91, [plan.start]), clear };
}

// ---------------------------------------------------------------- the cameras
{
	const n = Object.keys(W).map((id) => W[id].cams.length);
	A(J(n) === J([3, 7, 2]) && Object.keys(W).every((id) => W[id].cams.length === RG.REGIONS[id].cameras), 'each region has its own cameras: Pawtucket 3, Providence 7 (it is Providence), East Providence 2', J(n));
	let onMain = true, apart = true, off = true, far = true;
	for (const id of Object.keys(W)) {
		const { R, cams, plan } = W[id];
		for (const c of cams) {
			const near = RD.nearest(R, c.x, c.z, 5), e = near && R.edges[near.e];
			if (!e || near.d > 0.01 || e.cls < 1 || e.cls > LAW.MAIN || e.name !== c.street) onMain = false;
			const pole = RD.nearest(R, c.px, c.pz, 30); if (!pole || pole.d < R.edges[pole.e].w / 2) off = false;
			if (Math.hypot(c.x - plan.start.x, c.z - plan.start.z) < LAW.APART) far = false;
			if (cams.some((o) => o !== c && Math.hypot(o.x - c.x, o.z - c.z) < LAW.APART)) apart = false;
		}
	}
	A(onMain, 'every camera watches a spot in the middle of a main street, and knows the street\'s name');
	A(off, 'its pole stands off the road');
	A(apart && far, 'no two are close together, and none is where the day begins');
	A(J(LW.planCameras(W.pawtucket.R, 3, 91, [W.pawtucket.plan.start])) === J(W.pawtucket.cams) && J(LW.planCameras(W.pawtucket.R, 3, 92, [W.pawtucket.plan.start])) !== J(W.pawtucket.cams), 'the same city has the same cameras every time');
}
// ---------------------------------------------------------------- the fine
{
	A(LW.fineFor(LAW.OVER) === 0 && LW.fineFor(10) === 0 && LW.fineFor(0) === 0, 'up to about 35 mph a camera lets you go');
	A(LW.fineFor(20) === 8 && LW.mph(20) === 45, '45 in a 25 is $8', String(LW.fineFor(20)));
	A(LW.fineFor(16.1) >= LAW.FINE && LW.fineFor(38) === LAW.FINE_MAX && LW.fineFor(60) === LAW.FINE_MAX && LW.fineFor(-30) === LW.fineFor(30), 'never less than $' + LAW.FINE + ', never more than $' + LAW.FINE_MAX + ', and backwards counts');
	let up = true; for (let v = 16.2; v < 40; v += 0.5) if (LW.fineFor(v + 0.5) < LW.fineFor(v)) up = false;
	A(up, 'the faster, the more');
}
// ---------------------------------------------------------------- speeding past one
{
	const { R, cams } = W.pawtucket, c = cams[0], dx = Math.sin(c.yaw), dz = Math.cos(c.yaw);
	const pass1 = (L, speed) => { const got = []; for (let s = -80; s <= 80; s += speed / 60) { L.step({ x: c.x + dx * s, z: c.z + dz * s, speed, onFoot: false, plate: true }); got.push(...L.events); } return got; };
	const L = LW.makeLaw(R, cams);
	const fast = pass1(L, 25);
	A(fast.length === 1 && fast[0].k === 'camera' && fast[0].mph === 56 && fast[0].limit === 25 && fast[0].fine === LW.fineFor(25) && fast[0].street === c.street, 'past a camera at 56 mph: one flash, one fine, on its street', J(fast));
	A(pass1(L, 12).length === 0, 'past it at 27 mph: nothing');
	A(pass1(L, 30).length === 1, 'and it is ready again the next time');
	L.off = true; A(pass1(L, 30).length === 0, 'switched off (a test of something else), it sees nothing'); L.off = false;
	// stopping under it after the flash, and pulling away fast, is still the one fine
	const L2 = LW.makeLaw(R, cams); let n = 0;
	for (let i = 0; i < 600; i++) { L2.step({ x: c.x + dx * Math.sin(i / 30) * 6, z: c.z + dz * Math.sin(i / 30) * 6, speed: 25, onFoot: false, plate: true }); n += L2.events.length; }
	A(n === 1, 'hanging about under it is still one fine, not one a tick', String(n));
	// a trap
	const spot = LW.planCameras(R, 1, 555, [...cams])[0], L3 = LW.makeLaw(R, cams), tx = Math.sin(spot.yaw), tz = Math.cos(spot.yaw);
	const through = (speed) => { const got = []; for (let s = -80; s <= 80; s += speed / 60) { L3.step({ x: spot.x + tx * s, z: spot.z + tz * s, speed, onFoot: false, plate: true }); got.push(...L3.events); } return got; };
	A(through(28).length === 0, 'where no trap is set, nothing');
	L3.setTrap(spot); const got = through(28);
	A(got.length === 1 && got[0].k === 'trap' && got[0].fine === LW.fineFor(28) && L3.trap === spot, 'a speed trap set there fines like a camera', J(got));
	L3.setTrap(null);
	A(through(28).length === 0 && L3.trap === null, 'and when it has packed up, nothing again');
}
// ---------------------------------------------------------------- parking
{
	const { R } = W.pawtucket, main = R.edges.find((e) => e.cls === 1 && !e.oneway && e.len > 80), side = R.edges.find((e) => e.cls === 4 && e.len > 80), hwy = R.edges.find((e) => e.cls === 0 && e.len > 80);
	const on = (e, off) => { const P = RD.pointAt(R, e.i, e.len / 2); return { x: P.x - P.dz * off, z: P.z + P.dx * off }; };
	const mid = on(main, 0), lane = on(main, main.w / 4), kerb = on(main, main.w / 2 - 1), sideMid = on(side, 0), onHwy = on(hwy, 0);
	A(LW.parkedBadly(R, mid.x, mid.z) === 'in the road' && LW.parkedBadly(R, lane.x, lane.z) === 'in the road', 'the middle of a main street, or its lane, is no place to leave a car');
	A(LW.parkedBadly(R, kerb.x, kerb.z) === '' && LW.parkedBadly(R, sideMid.x, sideMid.z) === '', 'its kerb is fine, and so is anywhere on a side street');
	A(LW.parkedBadly(R, onHwy.x, onHwy.z) === 'on the highway', 'the highway is not');
	const L = LW.makeLaw(R, []), log = [];
	const foot = (at, secs, plate = true) => { for (let i = 0; i < secs * 60; i++) { L.step({ ...at, speed: 0, onFoot: true, plate }); for (const e of L.events) log.push({ ...e, t: i / 60 }); } };
	const drive = (at) => L.step({ ...at, speed: 0, onFoot: false, plate: true });
	foot(lane, LAW.GRACE - 1);
	A(log.length === 1 && log[0].k === 'warn' && log[0].t === 0 && log[0].why === 'in the road' && Math.abs(L.parked - 1) < 0.05, 'getting out there: a warning at once, and the seconds left are counted', J([log, L.parked]));
	foot(lane, 60);
	A(log.length === 2 && log[1].k === 'parking' && log[1].fine === LAW.PARKING && L.parked === null, 'left ' + LAW.GRACE + ' s: one $' + LAW.PARKING + ' ticket, and no second one however long it sits', J(log));
	drive(lane); log.length = 0; foot(lane, LAW.GRACE - 2); drive(lane); foot(lane, LAW.GRACE - 2);
	A(log.filter((e) => e.k === 'parking').length === 0 && log.filter((e) => e.k === 'warn').length === 2, 'back in time, twice: warned twice, ticketed never');
	drive(lane); log.length = 0; foot(kerb, 40); foot(sideMid, 40);
	A(log.length === 0 && L.parked === null, 'at the kerb or on a side street nothing happens');
	drive(lane); log.length = 0; foot(lane, 40, false);
	A(log.length === 0, 'nobody tickets a skateboard or a bicycle');
	drive(onHwy); log.length = 0; foot(onHwy, 20);
	A(log.length === 2 && log[1].k === 'parking' && log[1].why === 'on the highway', 'a car left on the highway is ticketed too');
}
// ---------------------------------------------------------------- the sky
{
	const p1 = SK.planSky(1);
	A(p1.spells.length === 0 && p1.events.length >= 3, 'day 1 has no weather (a first day is for learning the car), and things still happen in it', J([p1.spells.length, p1.events.length]));
	A(J(SK.planSky(9)) === J(SK.planSky(9)) && J(SK.planSky(9)) !== J(SK.planSky(10)), 'a day\'s sky is decided by its number');
	let dry = 0, ok = true, why = ''; const kinds = {}, evs = {};
	const check = (list, len, gap, what, d) => {
		let end = SKY.FIRST * 60;
		for (const s of list) {
			const secs = (s.to - s.from) / 60, wait = (s.from - end) / 60;
			if (!(s.from >= end && s.to <= SKY.LOOP && secs >= len[0] - 0.02 && secs <= len[1] + 0.02 && wait >= gap[0] - 0.02)) { ok = false; why = what + ' on day ' + d + ': ' + J(s); }
			end = s.to;
		}
	};
	for (let d = 2; d <= 301; d++) {
		const p = SK.planSky(d);
		if (!p.spells.length) dry++; else { kinds[p.spells[0].k] = (kinds[p.spells[0].k] || 0) + 1; if (p.spells.some((s) => s.k !== p.spells[0].k)) { ok = false; why = 'two kinds on day ' + d; } }
		for (const e of p.events) evs[e.k] = (evs[e.k] || 0) + 1;
		check(p.spells, SKY.SPELL, SKY.GAP, 'weather', d); check(p.events, SKY.EVENT, SKY.QUIET, 'event', d);
		if (new Set(p.events.map((e) => e.seed)).size !== p.events.length) { ok = false; why = 'two events share a seed on day ' + d; }
	}
	A(ok, 'over 300 days: no two spells of weather overlap, nor two events; each lasts as long as it should, after a clear gap, and nothing begins in a day\'s first ' + SKY.FIRST + ' s', why);
	A(dry > 60 && dry < 120 && kinds.rain > kinds.fog && kinds.rain > kinds.snow && kinds.fog > 20 && kinds.snow > 20, 'about three days in ten are dry; of the rest it mostly rains, and fog and snow each come round', J([dry, kinds]));
	A(evs.rush > evs.trap && evs.trap > 100, 'there are dinner rushes, and fewer speed traps', J(evs));
	// one wet day, read through
	let d = 2; while (!(SK.planSky(d).spells[0] || {}).k || SK.planSky(d).spells[0].k !== 'snow') d++;
	const p = SK.planSky(d), s = p.spells[0], before = SK.skyAt(p, s.from - 1), during = SK.skyAt(p, s.from), last = SK.skyAt(p, s.to - 1), after = SK.skyAt(p, s.to), SN = SKY.WEATHER.snow;
	const quiet = (t) => !p.events.some((e) => t >= e.from && t < e.to);
	A(before.weather === 'clear' && during.weather === 'snow' && last.weather === 'snow' && after.weather === 'clear', 'a spell begins on its tick and is over on its last', J([before.weather, during.weather, last.weather, after.weather]));
	A(during.grip === SN.grip && during.slow === SN.slow && J(during.see) === J(SN.see) && during.fall === 'snow' && (!quiet(s.from) || during.pay === SN.pay), 'in the snow: the tyres hold ' + SN.grip + ' of what they did, you see ' + SN.see[1] + ' m, and orders pay ' + SN.pay + ' times');
	A(after.grip === 1 && after.slow === 1 && J(after.see) === J(CLEAR.see) && after.tint === CLEAR.tint && after.dim === 1 && after.fall === '' && (!quiet(s.to) || after.pay === 1), 'when it is over, everything is exactly as it was before', J(after));
	A(J(SK.skyAt(p, s.from + 100)) === J(SK.skyAt(p, s.from + 100 + p.len)) && J(SK.skyAt(p, 5)) === J(SK.skyAt(p, 5 + 3 * p.len)), 'a very long day comes round again');
	const rush = p1.events.find((e) => e.k === 'rush'), r0 = SK.skyAt(p1, rush.from), r1 = SK.skyAt(p1, rush.to);
	A(r0.event === 'rush' && r0.pay === SKY.EVENTS.rush.pay && r0.every === SKY.EVENTS.rush.every && r0.seed === rush.seed && r1.event !== 'rush' && (r1.event || (r1.pay === 1 && r1.every === 1)), 'a dinner rush: pay times ' + SKY.EVENTS.rush.pay + ' and offers sooner, and then it is over', J([r0, r1]));
	// weather and a rush at once multiply
	let both = null; for (let dd = 2; dd < 400 && !both; dd++) { const q = SK.planSky(dd); for (const e of q.events) if (e.k === 'rush' && q.spells.some((w) => e.from >= w.from && e.from < w.to)) both = { q, t: e.from }; }
	const b = both && SK.skyAt(both.q, both.t);
	A(b && Math.abs(b.pay - SKY.WEATHER[b.weather].pay * SKY.EVENTS.rush.pay) < 1e-9, 'a rush in bad weather pays for both', J(b));
}
// ---------------------------------------------------------------- the orders, the day
{
	const { R, plan } = W.pawtucket, P = OR.planPlaces(R, plan), you = { x: plan.start.x, z: plan.start.z }, { ORDER } = OR;
	const dryO = OR.makeOrders(R, plan, P), wetO = OR.makeOrders(R, plan, P); wetO.sky = { pay: 1.5, every: 1, slow: 1 };
	dryO.newDay(); wetO.newDay();
	const same = dryO.offers.every((o, i) => o.from === wetO.offers[i].from && o.to.b === wetO.offers[i].to.b), ratio = dryO.offers.map((o, i) => wetO.offers[i].pay / o.pay);
	A(same && ratio.every((k) => k > 1.42 && k < 1.58), 'an offer made in the snow pays half as much again', J(ratio));
	const o = dryO.offers[0], e1 = dryO.estimate(o, you); dryO.sky = { pay: 1, every: 1, slow: 1.3 };
	A(Math.abs((dryO.estimate(o, you) - ORDER.WALK) / (e1 - ORDER.WALK) - 1.3) < 1e-9, 'and the app allows more time for the drive (not for the walk)');
	const gap = (every) => { const O = OR.makeOrders(R, plan, P); O.sky = { pay: 1, every, slow: 1 }; let t = 0, first = -1; for (; t < 3000; t++) { O.tick(you); if (O.events.some((e) => e.k === 'offer')) { if (first < 0) { first = t; O.offers.length = 0; } else break; } O.offers.length = Math.min(O.offers.length, 1); } return t - first; };
	A(gap(1) === ORDER.OFFER_EVERY * 60 && gap(0.4) === Math.round(ORDER.OFFER_EVERY * 60 * 0.4), 'in a rush the next offer comes in ' + (ORDER.OFFER_EVERY * 0.4).toFixed(1) + ' s, not ' + ORDER.OFFER_EVERY, J([gap(1), gap(0.4)]));
	// a fine, through a day
	const O = OR.makeOrders(R, plan, P), at = (d) => ({ x: d.x, z: d.z });
	for (let i = 0; i < 90; i++) O.tick(you);
	A(O.clock === 90 && O.fines === 0 && O.tickets === 0, 'the day counts its own ticks');
	const n = O.accept(O.offers[0].id, you); O.act(at(n.from.door)); const got = O.act(at(n.to.door));
	A(O.fine(8) === 8 && O.fine(4.5) === 4.5 && O.fines === 12.5 && O.tickets === 2 && O.earned === got.pay && O.fine(0) === 0 && O.fine(-3) === 0 && O.tickets === 2, 'two tickets: $12.50 of fines, and the order\'s pay is not touched');
	const carried = JSON.parse(J(O.carry())), O2 = OR.makeOrders(R, plan, P, 9); O2.resume(carried);
	A(O2.fines === 12.5 && O2.tickets === 2 && O2.clock === 90 && O2.earned === got.pay, 'the fines and the day\'s clock cross to the next region with the day', J([O2.fines, O2.tickets, O2.clock]));
	const O3 = OR.makeOrders(R, plan, P, 9); O3.resume({ ...carried, fines: -5, tickets: 'x', clock: 1.5 });
	A(O3.fines === 0 && O3.tickets === 0 && O3.clock === 0, 'nonsense for them is nothing');
	O.callIt(); O.tick(you); const m = O.now; O.act(at(m.from.door)); const home = O.act(at(P.home.door)), sum = DY.summarise(O, home);
	A(sum.fines === 12.5 && sum.tickets === 2 && sum.earned === got.pay && sum.total === Math.round((sum.earned + sum.bonus - 12.5) * 4) / 4 && sum.bonus === Math.round(got.pay * DY.DAY.BONUS * 4) / 4, 'the day: fines come off its total; Maggie\'s bonus is on what was earned', J(sum));
	const clockWas = O.clock; O.tick(you); O.tick(you);
	A(O.over && O.clock === clockWas && O.fine(5) === 0, 'home: the clock has stopped, and nothing more is fined');
	const poor = DY.sleep(DY.freshSave(), { ...sum, total: -40 }, O.stars);
	A(poor.cash === 0 && DY.starsFor(-40) === 0, 'a day of nothing but tickets leaves no money, never less than none');
	O.newDay();
	A(O.fines === 0 && O.tickets === 0 && O.clock === 0, 'in the morning the slate is clean');
	A(DY.summarise(OR.makeOrders(R, plan, P), null).fines === 0, 'a day with no ticket has no fines');
}
// ---------------------------------------------------------------- the tyres
{
	const stop = (k) => {
		const tune = C.wetTune(C.TUNE, k), world = C.makeWorld(Rapier, tune); C.makeGround(Rapier, world, 500, false);
		const car = C.makeCar(Rapier, world, { y: 0.9 }, tune), go = (inp) => { car.step(inp); world.step(); };
		for (let i = 0; i < 60; i++) go({}); let n = 0; while (car.speed < 25 && n++ < 1200) go({ gas: 1 });
		const z0 = car.pose().z; let t = 0; while (car.speed > 0.5 && t++ < 900) go({ brake: 1 });
		const stopped = car.pose().z - z0;
		n = 0; while (car.speed < 20 && n++ < 1200) go({ gas: 1 });
		let was = car.heading(), turned = 0; for (let i = 0; i < 120; i++) { go({ gas: 0.6, steer: 1 }); let d = car.heading() - was; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; turned += Math.abs(d); was = car.heading(); }
		const q = car.body.rotation();
		return { stop: stopped, turn: turned / 2, up: 1 - 2 * (q.x * q.x + q.z * q.z) };
	};
	const dry = stop(1), rain = stop(SKY.WEATHER.rain.grip), snow = stop(SKY.WEATHER.snow.grip);
	A(rain.stop > dry.stop * 1.2 && snow.stop > rain.stop * 1.15, `the same stop from 56 mph: ${dry.stop.toFixed(1)} m in the dry, ${rain.stop.toFixed(1)} m in the rain, ${snow.stop.toFixed(1)} m in the snow`, J([dry, rain, snow]));
	A(rain.turn < dry.turn * 0.92 && snow.turn < rain.turn * 0.85 && snow.turn > 0.3, `full lock at 45 mph turns it ${dry.turn.toFixed(2)} rad/s in the dry, ${rain.turn.toFixed(2)} in the rain, ${snow.turn.toFixed(2)} in the snow: wider, and it still turns`);
	A(Math.min(dry.up, rain.up, snow.up) > 0.97, 'and it never rolls');
	A(C.wetTune(C.TUNE, 1) === C.TUNE && C.wetTune(C.TUNE, 0.5).top === C.TUNE.top && C.wetTune(C.TUNE, 0.5).engine === C.TUNE.engine, 'the dry road changes nothing, and the wet changes neither the engine nor the top speed');
	// and retuned back, it is the car it was
	const world = C.makeWorld(Rapier, C.TUNE); C.makeGround(Rapier, world, 500, false); const car = C.makeCar(Rapier, world, { y: 0.9 }, C.TUNE);
	car.retune(C.wetTune(C.TUNE, 0.3)); car.retune(C.wetTune(C.TUNE, 1));
	A(car.tune.grip === C.TUNE.grip && car.tune.gripRearDrift === C.TUNE.gripRearDrift && car.tune.brake === C.TUNE.brake, 'when it is over the tyres are what they were');
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
