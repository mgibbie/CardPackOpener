// b333ps_regions_test.mjs — b333ps simulator, stage 6: Providence and East Providence (b333ps/js/regions.js, the two new
// maps in b333ps/data, and what orders.js and citymap.js learned for them). Node only.
//   the maps      each of the three is one connected city, credited, inside its bounds, with its landmarks placed
//   the cities    Providence is tall in the middle and has the most streets; each region has its own restaurants
//                 (all named in brands.js), customers' doors, and its own count of potholes, none where a drive begins
//   the roads out every link leaves on a real road of its map and has a way in from each other link; A's road to B
//                 is answered by B's road to A
//   rank          Providence opens at Regular 1 and East Providence at Reliable 1
//   the trip      the day so far crosses; a trip for another day, a closed region or nonsense is refused
//   orders        an order in hand keeps you in the region; the counts and the rating cross; Maggie's order from
//                 another region goes to the road home, cannot be handed over there, and is handed over at home
//   Pawtucket     is laid out exactly as it was before there were regions
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../..');
const imp = (f) => import(pathToFileURL(path.join(ROOT, f)).href);
const RD = await imp('b333ps/js/roads.js'), CM = await imp('b333ps/js/citymap.js'), OR = await imp('b333ps/js/orders.js'), RG = await imp('b333ps/js/regions.js'), BR = await imp('b333ps/js/brands.js'), DY = await imp('b333ps/js/day.js'), TOOL = await imp('tools/b333ps_roads.mjs');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify;

const IDS = Object.keys(RG.REGIONS), W = {};
for (const id of IDS) {
	const json = JSON.parse(fs.readFileSync(path.join(ROOT, 'b333ps/data', id + '.json'), 'utf8')), R = RD.loadRoads(json);
	const plan = CM.planCity(R, 401, RG.REGIONS[id].city), P = OR.planPlaces(R, plan), gates = RG.gatesOf(R, id);
	W[id] = { json, R, plan, P, gates };
}
A(J(IDS) === J(['pawtucket', 'providence', 'eastprov']) && RG.HOME === 'pawtucket' && IDS.every((id) => TOOL.REGIONS[id] && TOOL.REGIONS[id].name === RG.REGIONS[id].name), 'three regions, in the order they open: Pawtucket (home), Providence, East Providence; the road tool knows each', J(IDS));

// ---------------------------------------------------------------- the maps
for (const id of ['providence', 'eastprov']) {
	const { json, R, plan } = W[id], name = RG.REGIONS[id].name;
	// one connected piece (roads both ways for this: a one-way street still joins its ends)
	const seen = new Set([0]), stack = [0];
	while (stack.length) { const n = stack.pop(); for (const i of R.nodes[n].out) { const e = R.edges[i], o = e.a === n ? e.b : e.a; if (!seen.has(o)) { seen.add(o); stack.push(o); } } }
	const out = R.edges.filter((e) => e.pts.some(([x, z]) => Math.abs(x) > R.half[0] + 1 || Math.abs(z) > R.half[1] + 1)).length;
	A(json.v === 1 && json.region === id && R.name === name && seen.size === R.nodes.length && out === 0 && /OpenStreetMap/.test(R.source) && /ODbL/.test(R.source) && R.half[0] < 900 && R.half[1] < 900, name + ': one connected map, inside its bounds, about a mile and a half across, credited to OpenStreetMap', J([seen.size, R.nodes.length, out, R.half]));
	const want = R.landmarks.filter((l) => !['plaza', 'arch', 'falls'].includes(l.kind) && !l.prop), placed = want.filter((l) => plan.buildings.some((b) => b.name === l.name && Math.hypot(b.x - l.x, b.z - l.z) < 110));
	A(want.length >= 4 && placed.length === want.length, name + ': every landmark that is a building stands within 110 m of its real place (' + placed.length + ' of ' + want.length + ')', J(want.filter((l) => !placed.includes(l)).map((l) => l.name)));
	const hit = plan.buildings.filter((b) => { const n = RD.nearest(R, b.x, b.z, 30); return n && n.d < R.edges[n.e].w / 2; }).length;
	A(plan.buildings.length > 1400 && hit === 0, name + ': ' + plan.buildings.length + ' buildings, none standing in a road', String(hit));
	// (and no part of one: a big landmark's corners can all be clear of a street that runs through its middle)
	const across = plan.buildings.filter((b) => { const c = Math.cos(b.yaw), s = Math.sin(b.yaw); for (let u = -b.hx; u <= b.hx; u += 1) for (let v = -b.hz; v <= b.hz; v += 1) { const n = RD.nearest(R, b.x + u * c + v * s, b.z - u * s + v * c, 30); if (n && n.d < R.edges[n.e].w / 2) return true; } return false; }).map((b) => b.name || b.style);
	A(across.length === 0, name + ': no building lies across a street, however big it is', J(across));
}
{
	const names = (id) => new Set(W[id].R.edges.map((e) => e.name));
	const pv = names('providence'), ep = names('eastprov');
	A(['Atwells Avenue', 'Thayer Street', 'Westminster Street', 'Broad Street', 'Hope Street', 'I 95'].every((n) => pv.has(n)), 'Providence has its streets: Atwells Avenue, Thayer, Westminster, Broad, Hope, and I-95', J(['Atwells Avenue', 'Thayer Street', 'Westminster Street', 'Broad Street', 'Hope Street', 'I 95'].filter((n) => !pv.has(n))));
	A(['Waterman Avenue', 'Taunton Avenue', 'Pawtucket Avenue', 'Warren Avenue', 'Veterans Memorial Parkway'].every((n) => ep.has(n)), 'East Providence has its streets: Waterman, Taunton, Pawtucket and Warren Avenues, and the Parkway', J(['Waterman Avenue', 'Taunton Avenue', 'Pawtucket Avenue', 'Warren Avenue', 'Veterans Memorial Parkway'].filter((n) => !ep.has(n))));
	const lm = (id) => W[id].R.landmarks.map((l) => l.name);
	A(['The State House', 'The Superman Building', 'The Big Blue Bug', 'The Arch on Federal Hill', 'Brown University', 'Kennedy Plaza'].every((n) => lm('providence').includes(n)) && ['City Hall', 'The Washington Bridge', 'The Henderson Bridge', 'Pierce Field'].every((n) => lm('eastprov').includes(n)), 'the landmarks of each: the State House, the Superman Building, the Big Blue Bug, the arch; the two bridges, Pierce Field');
	const arch = W.providence.R.landmarks.find((l) => l.kind === 'arch'), n = RD.nearest(W.providence.R, arch.x, arch.z, 120);
	A(n && W.providence.R.edges[n.e].name === 'Atwells Avenue', 'the arch is over Atwells Avenue', n && W.providence.R.edges[n.e].name);
}

// ---------------------------------------------------------------- the cities
{
	const tall = (id) => Math.max(...W[id].plan.buildings.filter((b) => id === 'providence' || !b.model).map((b) => b.hy * 2));   // (the other two: their ordinary buildings. A landmark may stand over them: Pawtucket's City Hall has a tower)
	const kp = W.providence.R.landmarks.find((l) => l.name === 'Kennedy Plaza');
	const high = W.providence.plan.buildings.filter((b) => b.kind === 'shop' && b.hy * 2 > 20), near = high.filter((b) => Math.hypot(b.x - kp.x, b.z - kp.z) < 320);
	A(tall('providence') >= 60 && tall('pawtucket') < 25 && tall('eastprov') < 20 && high.length > 15 && near.length === high.length, 'Providence is tall in the middle (the tower is ' + tall('providence').toFixed(0) + ' m; ' + high.length + ' buildings over 20 m, all downtown); the other two are low', J([tall('pawtucket'), tall('eastprov'), high.length, near.length]));
	for (const id of IDS) {
		const { P, plan } = W[id], local = BR.LOCAL[id], chains = BR.CHAINS.reduce((n, c) => n + c.n, 0);
		const got = local.filter((b) => P.restaurants.some((q) => q.name === b.name)), doors = new Set(P.restaurants.map((q) => q.b));
		A(got.length === local.length && P.restaurants.length === local.length + chains && doors.size === P.restaurants.length && P.homes.length > 400, RG.REGIONS[id].name + ': its own ' + local.length + ' restaurants and the chains, each in a building of its own; ' + P.homes.length + ' doors for customers', J([got.length, P.restaurants.length, doors.size, plan.buildings.length]));
	}
	const fancy = W.providence.P.restaurants.find((q) => q.kind === 'fancy'), O = OR.makeOrders(W.providence.R, W.providence.plan, { ...W.providence.P, restaurants: [fancy] }, 3);
	const o = O.offers[0], plain = Math.round((OR.ORDER.BASE + o.far / 100 * OR.ORDER.PER_100M) * 4) / 4;
	A(fancy.pay === 2.5 && o.from === fancy && o.pay > plain * 2.3 && BR.FARE.fancy && Object.values(BR.LOCAL).flat().every((b) => BR.FARE[b.kind]), 'the fancy restaurant pays two and a half times the usual; every kind of place has its fare', J([o.pay, plain]));
	const holes = (id) => CM.planPotholes(W[id].R, RG.REGIONS[id].potholes, 77, [W[id].plan.start, ...W[id].gates.map((g) => g.in)]);
	const h = Object.fromEntries(IDS.map((id) => [id, holes(id)]));
	const onRoad = IDS.every((id) => h[id].every((p) => { const n = RD.nearest(W[id].R, p.x, p.z, 20); return n && n.d < W[id].R.edges[n.e].w / 2; }));
	const clear = IDS.every((id) => h[id].every((p) => [W[id].plan.start, ...W[id].gates.map((g) => g.in)].every((c) => Math.hypot(c.x - p.x, c.z - p.z) >= 120)));
	A(h.eastprov.length === 46 && h.pawtucket.length === 10 && h.providence.length === 8 && onRoad && clear && J(holes('eastprov')) === J(h.eastprov), 'potholes: East Providence has 46, Pawtucket 10, Providence 8; each in a street, none within 120 m of where a drive begins; the same every time', J([h.eastprov.length, h.pawtucket.length, h.providence.length, onRoad, clear]));
	A(RG.REGIONS.providence.traffic > RG.REGIONS.pawtucket.traffic && RG.REGIONS.pawtucket.traffic > RG.REGIONS.eastprov.traffic && RG.REGIONS.providence.peds > RG.REGIONS.eastprov.peds && RG.REGIONS.providence.traffic <= 40 && RG.REGIONS.providence.peds <= 32, 'Providence is the busiest (cars and people), East Providence the quietest; none has more than the page can draw');
}

// ---------------------------------------------------------------- the roads out
for (const id of IDS) {
	const { R, gates } = W[id], name = RG.REGIONS[id].name;
	const others = IDS.filter((x) => x !== id);
	A(gates.length === 2 && others.every((o) => gates.some((g) => g.to === o && g.name === RG.REGIONS[o].name && g.says)), name + ' has a road to each of the other two, with a sign', J(gates.map((g) => g.to + ': ' + g.says)));
	let ok = true; const notes = [];
	for (const g of gates) {
		const o = RD.nearest(R, g.out.x, g.out.z, 20), i = RD.nearest(R, g.in.x, g.in.z, 20);
		const edge = (n) => R.edges[n.e], inside = (p) => Math.abs(p.x) < R.half[0] - 3 && Math.abs(p.z) < R.half[1] - 3;
		// on the road; inside the map's wall; the arriving car faces along the road and into the map; arriving does not put you on a way out
		const facing = Math.abs(Math.sin(g.in.yaw) * i.dx + Math.cos(g.in.yaw) * i.dz), ahead = { x: g.in.x + Math.sin(g.in.yaw) * 20, z: g.in.z + Math.cos(g.in.yaw) * 20 }, deeper = Math.max(Math.abs(ahead.x) / R.half[0], Math.abs(ahead.z) / R.half[1]) < Math.max(Math.abs(g.in.x) / R.half[0], Math.abs(g.in.z) / R.half[1]) || (id === 'providence' && g.to === 'eastprov');
		const apart = gates.every((h) => Math.hypot(h.out.x - g.in.x, h.out.z - g.in.z) > RG.TRIP.GATE + 6);
		if (!(o && o.d < edge(o).w / 2 && i && i.d < edge(i).w / 2 && inside(g.out) && inside(g.in) && facing > 0.9 && deeper && apart)) { ok = false; notes.push(J([g.to, o && o.d, i && i.d, inside(g.out), inside(g.in), facing, deeper, apart])); }
		// from where you arrive, every road out can be reached by the streets (one-way streets obeyed)
		for (const h of gates) {
			const E = edge(i), X = edge(RD.nearest(R, h.out.x, h.out.z, 20)), way = RD.route(R, E.oneway ? E.b : RD.nodeNear(R, g.in.x, g.in.z), X.oneway ? X.a : RD.nodeNear(R, h.out.x, h.out.z));
			if (!way) { ok = false; notes.push('no way from in(' + g.to + ') to out(' + h.to + ')'); }
		}
		// and to a restaurant and back out: the first restaurant's street
		const q = W[id].P.restaurants[0], E = edge(i), way = RD.route(R, E.oneway ? E.b : RD.nodeNear(R, g.in.x, g.in.z), RD.nodeNear(R, q.door.x, q.door.z));
		if (!way) { ok = false; notes.push('no way from in(' + g.to + ') to ' + q.name); }
	}
	A(ok, name + ': each road out is on a street inside the map; you arrive on the street facing into town, clear of every way out, and can drive from there to any road out and to a restaurant', notes.join(' '));
}
A(IDS.every((a) => W[a].gates.every((g) => W[g.to].gates.some((h) => h.to === a))), 'every road is answered: A to B and B to A');
{
	const pk = W.pawtucket.gates.find((g) => g.to === 'providence'), pv = W.providence.gates.find((g) => g.to === 'pawtucket'), ep = W.eastprov.gates.find((g) => g.to === 'providence');
	A(pk.says === 'I-95 South' && pk.out.z > 600 && pv.says === 'I-95 North' && pv.out.z < -600 && ep.says === 'I-195 West' && ep.out.x < -600, 'I-95 South leaves Pawtucket at its south edge; I-95 North leaves Providence at its north; I-195 West leaves East Providence at its west', J([pk.out, pv.out, ep.out]));
	let threw = ''; try { RG.gatesOf({ ...W.pawtucket.R, nodes: W.pawtucket.R.nodes.map((n) => ({ ...n, out: [0, 1] })) }, 'pawtucket'); } catch (e) { threw = e.message; }
	A(/no road "I 95"/.test(threw), 'a map without the road a link names is refused, by name', threw);
}

// ---------------------------------------------------------------- rank
{
	const xpFor = (step) => { let n = 0; for (let i = 0; i < step; i++) n += DY.stepNeeds(i); return n; };
	const s = (xp) => ({ ...DY.freshSave(), xp });
	A(RG.regionOpen(s(0), 'pawtucket') && !RG.regionOpen(s(0), 'providence') && !RG.regionOpen(s(xpFor(3) - 1), 'providence') && RG.regionOpen(s(xpFor(3)), 'providence') && !RG.regionOpen(s(xpFor(6) - 1), 'eastprov') && RG.regionOpen(s(xpFor(6)), 'eastprov') && !RG.regionOpen(s(1e6), 'nowhere'), 'Pawtucket is open from the start; Providence opens at step 3 and East Providence at step 6, not a point sooner');
	A(RG.neededFor('providence') === 'Regular 1' && RG.neededFor('eastprov') === 'Reliable 1', 'the sign says which rank: Regular 1, Reliable 1', J([RG.neededFor('providence'), RG.neededFor('eastprov')]));

	// ------------------------------------------------------------ the trip
	const save = { ...s(xpFor(3)), day: 4 }, carried = { done: 2, cancelled: 0, earned: 21.5, stars: [5, 4], log: [{ rating: 'Speedy', tip: 1 }], called: false, maggie: null };
	const text = J(RG.makeTrip('pawtucket', 'providence', 4, 133.25, carried)), t = RG.readTrip(text, save);
	A(t && t.to === 'providence' && t.from === 'pawtucket' && t.cash === 133.25 && J(t.carried) === J(carried), 'a trip is read back as it was written');
	const bad = [null, '', 'nope', '{}', J({ ...JSON.parse(text), v: 2 }), J({ ...JSON.parse(text), to: 'cranston' }), J({ ...JSON.parse(text), to: 'pawtucket' }), J({ ...JSON.parse(text), cash: -5 }), J({ ...JSON.parse(text), cash: '9' }), J({ ...JSON.parse(text), carried: null })];
	A(bad.every((b) => RG.readTrip(b, save) === null) && RG.readTrip(text, { ...save, day: 5 }) === null && RG.readTrip(text, { ...save, xp: 0 }) === null && RG.readTrip(J(RG.makeTrip('pawtucket', 'eastprov', 4, 1, carried)), save) === null, 'refused: nonsense, another version, an unknown region, a trip to where you are, bad money, another day\'s trip, and a region the rank has not opened');
}

// ---------------------------------------------------------------- orders across the regions
{
	const here = W.providence, home = W.pawtucket, gate = here.gates.find((g) => g.to === 'pawtucket');
	const away = { x: gate.out.x, z: gate.out.z, says: gate.says, home: 'Pawtucket' };
	const O = OR.makeOrders(here.R, here.plan, here.P, 9, { away }), you = { x: gate.in.x, z: gate.in.z };
	A(O.blocked() === '' && O.offers.length === 2 && O.offers.every((o) => here.P.restaurants.includes(o.from) && here.P.homes.includes(o.to.b)), 'in Providence the phone offers Providence\'s orders; with none in hand the road out is free');
	O.accept(O.offers[0].id, you);
	A(O.blocked() === 'Finish your order first', 'an order in hand keeps you in its region: "Finish your order first"', O.blocked());
	const n = O.now; O.act(n.from.door); const got = O.act(n.to.door);
	A(got && got.k === 'delivered' && O.done === 1 && O.blocked() === '', 'delivered: the road out is free again');
	const c = O.carry();
	A(c.done === 1 && c.earned === got.pay && J(c.stars) === J([5]) && c.log.length === 1 && c.called === false && c.maggie === null && J(JSON.parse(J(c))) === J(c), 'what crosses: the count, the money earned, the rating and the day\'s log (it survives being written down)', J(c));
	// arriving at home with it
	const H = OR.makeOrders(home.R, home.plan, home.P, 5); H.resume(JSON.parse(J(c)));
	A(H.done === 1 && H.earned === got.pay && J(H.stars) === J([5]) && H.log.length === 1 && !H.called && !H.now && H.offers.length === 2, 'on the next map the day carries on: 1 delivered, the same money and rating, and that map\'s own offers', J([H.done, H.earned, H.stars]));
	const sum = DY.summarise(H, { mood: 'Happy' });
	A(sum.orders === 1 && sum.earned === got.pay && sum.xp === DY.DAY.XP.Speedy + DY.DAY.XP_HOME, 'the day\'s end adds up an order delivered in another region', J(sum));

	// Maggie's order, called in Providence
	O.callIt(); O.tick(you);
	const m = O.now, plainPar = O.estimate(m, you);
	A(m && m.maggie && here.P.restaurants.includes(m.from) && m.to.away && m.to.door.x === gate.out.x && Math.abs(m.par - (plainPar + OR.ORDER.AWAY)) < 1e-9 && O.blocked() === 'Pick up Maggie\'s order first', 'called in Providence: Maggie\'s order is from a Providence restaurant, its time allows ' + OR.ORDER.AWAY + ' s more for the road home, and it must be picked up before leaving', J([m && m.to, O.blocked()]));
	O.act(m.from.door);
	A(m.got && O.blocked() === '' && J(O.target()) === J({ x: gate.out.x, z: gate.out.z }) && O.near({ x: gate.out.x, z: gate.out.z }) === '' && O.act({ x: gate.out.x, z: gate.out.z }) === null && /home, I-95 North to Pawtucket/.test(O.task()), 'picked up: the mark is the road home, the dashboard says "I-95 North to Pawtucket", and it cannot be handed over at the gate', O.task());
	for (let i = 0; i < 600; i++) O.tick(you);
	const mc = O.carry();
	A(mc.called && mc.maggie && mc.maggie.name === m.from.name && mc.maggie.ticks === 600 && mc.maggie.par === m.par && mc.maggie.said === 'Happy', 'her order crosses with its clock still running', J(mc.maggie));
	const H2 = OR.makeOrders(home.R, home.plan, home.P, 5); H2.resume(JSON.parse(J(mc)));
	const hm = H2.now;
	A(hm && hm.maggie && hm.got && hm.ticks === 600 && hm.par === m.par && hm.to.b === home.P.home.b && J(H2.target()) === J(home.P.home.door) && H2.offers.length === 0 && H2.mood() === 'Happy' && /Take Maggie .*: home, /.test(H2.task()), 'in Pawtucket it is in hand, bound for home, the clock where it was, and no more offers come', H2.task());
	H2.tick(home.P.home.door);
	const end = H2.act(home.P.home.door);
	A(hm.ticks === 601 && end && end.k === 'home' && end.mood === 'Happy' && end.from === m.from.name && H2.over, 'handing it to her at home ends the day, and names the Providence restaurant it came from', J(end));
	// a third map on the way (not needed, every region has a road home; but nothing breaks)
	const E = OR.makeOrders(W.eastprov.R, W.eastprov.plan, W.eastprov.P, 5, { away: { x: 1, z: 2, says: 'Route 114 North', home: 'Pawtucket' } }); E.resume(JSON.parse(J(mc)));
	A(E.now && E.now.to.away && J(E.target()) === J({ x: 1, z: 2 }) && E.blocked() === '', 'carried into a third region, her order still points at the road home');
	// called, but she has not ordered yet: she orders on the next map
	const O3 = OR.makeOrders(here.R, here.plan, here.P, 9, { away }); O3.callIt(); const c3 = O3.carry();
	const H3 = OR.makeOrders(home.R, home.plan, home.P, 5); H3.resume(c3); H3.tick(home.P.home.door);
	A(c3.called && c3.maggie === null && H3.now && H3.now.maggie && !H3.now.got && H3.now.to.b === home.P.home.b && !H3.now.to.away, 'the day called just before the road: she orders on the next map');
	// nonsense is not taken as a day
	const H4 = OR.makeOrders(home.R, home.plan, home.P, 5); H4.resume({ done: -3, cancelled: 'x', earned: NaN, stars: [9, 5, 'a'], log: [{ rating: 'Perfect' }, { rating: 'Slow', tip: '1' }], called: 0, maggie: { name: 'x', ticks: 1, par: 5 } });
	A(H4.done === 0 && H4.cancelled === 0 && H4.earned === 0 && J(H4.stars) === J([5]) && J(H4.log) === J([{ rating: 'Slow', tip: 1 }]) && !H4.now, 'a trip with nonsense in it gives no day: bad counts are zero, bad stars and log entries are dropped, and her order is not conjured without the day called', J([H4.done, H4.stars, H4.log]));
	// a pothole
	const O5 = OR.makeOrders(home.R, home.plan, home.P, 5); O5.accept(O5.offers[0].id, home.plan.start); O5.act(O5.now.from.door); O5.tip(0.75);
	A(O5.jolt(0.5) === 0.5 && O5.now.tip === 0.25 && O5.jolt(0.5) === 0.25 && O5.now.tip === 0 && O5.jolt(0.5) === 0, 'a pothole shakes up to 50 cents of the tip out of the bag, and no more than is there');
}

// ---------------------------------------------------------------- Pawtucket is as it was
{
	const { R, plan, P } = W.pawtucket, old = CM.planCity(R), oldP = OR.planPlaces(R, old);
	A(J(old.buildings) === J(plan.buildings) && J(old.start) === J(plan.start) && J(oldP.home) === J(P.home) && plan.buildings.length === 1912 && P.restaurants.length === 14, 'Pawtucket: the same 1,912 buildings, the same start, the same home and the same 14 restaurants whether or not it is told about the regions');
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
