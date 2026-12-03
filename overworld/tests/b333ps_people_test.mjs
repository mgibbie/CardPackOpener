// b333ps_people_test.mjs — b333ps simulator: the people who order (b333ps/js/people.js, and what orders.js and day.js
// make of them). Owner, 2026-12-03: 60 orderers named from the commonest first names of 1993 Rhode Island and the
// state's commonest last names; each with an address, restaurants they favour, and a happiness that an on-time order
// raises and a late one lowers, and that makes them tip more. Node only.
//   the 60     thirty men, thirty women, every name from the lists, no two the same; the same on every device
//   at home    each lives in a house of their own on a named street of one map, with three places they like
//   offers     every offer is somebody's; most are from a place that person likes; nobody has two orders out
//   happiness  on time: up, and they tip (more, the happier). Late or cancelled: down, and no tip
//   kept       in the save (cleaned), across the road to another map, and with the day in hand
//   together   another player's phone shows the same person on the same offer
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../..');
const imp = (f) => import(pathToFileURL(path.join(ROOT, f)).href);
const RD = await imp('b333ps/js/roads.js'), CM = await imp('b333ps/js/citymap.js'), OR = await imp('b333ps/js/orders.js'), PE = await imp('b333ps/js/people.js'), DY = await imp('b333ps/js/day.js'), RG = await imp('b333ps/js/regions.js');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify, { PEOPLE, NAMES } = PE;
const R = RD.loadRoads(JSON.parse(fs.readFileSync(path.join(ROOT, 'b333ps/data/pawtucket.json'), 'utf8'))), plan = CM.planCity(R), B = plan.buildings, P = OR.planPlaces(R, plan);

// ---------------------------------------------------------------- the 60
const all = PE.roster();
{
	const men = all.filter((p) => p.sex === 'm'), women = all.filter((p) => p.sex === 'f');
	A(NAMES.male.length === 10 && NAMES.female.length === 10 && NAMES.last.length === 10 && NAMES.male[0] === 'Michael' && NAMES.female[0] === 'Ashley' && NAMES.last[0] === 'Smith' && new Set([...NAMES.male, ...NAMES.female, ...NAMES.last]).size === 30, 'ten first names for men, ten for women, ten last names: Michael, Ashley and Smith lead them');
	A(all.length === 60 && men.length === 30 && women.length === 30 && all.every((p, i) => p.id === i), 'there are 60 of them: thirty men and thirty women');
	A(men.every((p) => NAMES.male.includes(p.first)) && women.every((p) => NAMES.female.includes(p.first)) && all.every((p) => NAMES.last.includes(p.last) && p.name === p.first + ' ' + p.last) && new Set(all.map((p) => p.name)).size === 60, 'every name is a first name from the list with a last name from the list, and no two people share one', J(all.slice(0, 4).map((p) => p.name)));
	A(new Set(all.map((p) => p.first)).size >= 18 && new Set(all.map((p) => p.last)).size === 10 && new Set(all.map((p) => J(p.look))).size === 60 && all.every((p) => PE.STYLES[p.sex].includes(p.look.style)), 'the names are mixed (every last name is somebody\'s), and no two of them look the same');
	const n = {}; for (const p of all) n[p.region] = (n[p.region] || 0) + 1;
	A(J(Object.keys(PEOPLE.LIVE).sort()) === J(Object.keys(RG.REGIONS).sort()) && Object.values(PEOPLE.LIVE).reduce((a, b) => a + b, 0) === 60 && Object.entries(PEOPLE.LIVE).every(([k, v]) => n[k] === v), 'they live across the three maps: ' + J(PEOPLE.LIVE), J(n));
	A(PE.roster() === all && Object.isFrozen(all) && Object.isFrozen(all[0]), 'the same sixty every time, and nothing can change them');
}

// ---------------------------------------------------------------- at home
const here = PE.settle(all, 'pawtucket', plan, P, OR.doorOf);
{
	A(here.length === PEOPLE.LIVE.pawtucket && new Set(here.map((p) => p.b)).size === here.length && here.every((p) => B[p.b].kind === 'decker' && p.b !== P.home.b), here.length + ' of them live in Pawtucket: each in a triple-decker of their own, none in Beeps and Maggie\'s');
	A(here.every((p) => /^\d+ \S/.test(p.address) && p.address === p.number + ' ' + p.street && p.street === B[p.b].street && p.number > 0 && Math.hypot(p.door.x - OR.doorOf(B[p.b]).x, p.door.z - OR.doorOf(B[p.b]).z) < 1e-9), 'each has an address: a number on the street their door is on (' + here[0].name + ', ' + here[0].address + ')');
	A(here.every((p) => p.favs.length === PEOPLE.FAVS && new Set(p.favs).size === PEOPLE.FAVS && p.favs.every((i) => P.restaurants[i])) && new Set(here.map((p) => J(p.favs))).size > 10, 'each has three restaurants they like, and they do not all like the same ones', J(here.slice(0, 3).map((p) => p.favs.map((i) => P.restaurants[i].name))));
	A(J(PE.settle(all, 'pawtucket', plan, P, OR.doorOf)) === J(here), 'the same city gives them the same homes and tastes');
}

// ---------------------------------------------------------------- offers
const fresh = (seed = 5) => OR.makeOrders(R, plan, P, seed, { people: here });
{
	const O = fresh(), you = { x: 0, z: 0 }; let seen = 0, fav = 0, twice = 0, lost = 0; const who = new Set();
	const look = () => { const ids = O.offers.map((o) => o.to.who && o.to.who.id); if (new Set(ids).size !== ids.length) twice++; for (const o of O.offers) { if (!o.to.who || o.to.who.b !== o.to.b || o.to.address !== o.to.who.address) lost++; } };
	const count = new Set();
	for (let t = 0; t < 60 * 60 * 30; t++) { O.tick(you); look(); for (const o of O.offers) if (!count.has(o.id)) { count.add(o.id); seen++; who.add(o.to.who.id); if (o.to.who.favs.includes(P.restaurants.indexOf(o.from))) fav++; } }
	A(seen > 60 && lost === 0 && twice === 0, 'every offer is somebody\'s, to their own door, and nobody has two orders on the phone at once (' + seen + ' offers)', J([seen, lost, twice]));
	A(fav / seen > 0.6 && fav / seen < 0.98 && who.size > 20, 'most are from a place that person likes (' + Math.round(100 * fav / seen) + '%), now and then from somewhere else; most of the town orders in time (' + who.size + ' people)', J([fav, seen, who.size]));
	A(OR.makeOrders(R, plan, P).offers.every((o) => o.to.who === null), 'with nobody given, an order is to a door, as it was');
}

// ---------------------------------------------------------------- happiness
/** Accept the first offer and carry it: `late` times its Speedy time has gone when it is handed over. */
function deliver(O, late = 0.5) {
	const o = O.offers[0], n = O.accept(o.id, { x: 0, z: 0 });
	O.act(n.from.door); n.ticks = Math.round(n.par * late * 60);
	return { n, got: O.act(n.to.door) };
}
{
	const O = fresh(), a = deliver(O), id = a.n.to.who.id;
	A(a.got.k === 'delivered' && a.got.rating === 'Speedy' && a.got.who === a.n.to.who.name && a.got.was === PEOPLE.START && a.got.happy === PEOPLE.START + PEOPLE.AFTER.Speedy && O.happyOf(id) === a.got.happy, 'a Speedy order makes them happier (' + a.got.was + ' to ' + a.got.happy + ')', J(a.got));
	A(a.got.gift === PE.tipOf(a.n.pay, PEOPLE.START) && a.got.gift > 0 && a.got.pay === Math.round(a.n.pay * OR.ORDER.MULT.Speedy * 4) / 4 + a.got.gift && O.earned === a.got.pay && O.log[0].tip === a.got.gift, 'and they tip: $' + a.got.gift.toFixed(2) + ' on a $' + a.n.pay.toFixed(2) + ' order, paid with it');
	// the same order to the same person, at every happiness: the tip only ever grows
	const tips = [0, 25, 50, 75, 100].map((h) => { const Q = fresh(); Q.happy[Q.offers[0].to.who.id] = h; return deliver(Q).got.gift; });
	A(tips[0] === 0 && tips.every((t, i) => !i || t >= tips[i - 1]) && tips[4] > tips[2] && tips[2] > tips[0] && Math.abs(tips[4] - PE.tipOf(fresh().offers[0].pay, 100)) < 1e-9, 'the happier they are the more they tip: ' + tips.map((t) => '$' + t.toFixed(2)).join(', ') + ' at 0, 25, 50, 75, 100', J(tips));
	const N = fresh(), b = deliver(N, 1.2);
	A(b.got.rating === 'Normal' && b.got.happy === PEOPLE.START + PEOPLE.AFTER.Normal && b.got.gift > 0, 'a Normal order is on time too: a little happier, and a tip', J(b.got));
	const S = fresh(), c = deliver(S, 1.8);
	A(c.got.rating === 'Slow' && c.got.happy === PEOPLE.START + PEOPLE.AFTER.Slow && c.got.happy < PEOPLE.START && c.got.gift === 0, 'a late order makes them less happy (' + c.got.was + ' to ' + c.got.happy + '), and they do not tip', J(c.got));
	const C = fresh(), o = C.offers[0], n = C.accept(o.id, { x: 0, z: 0 }); n.ticks = Math.round(n.par * OR.ORDER.CANCEL * 60); C.tick({ x: 0, z: 0 });
	const ev = C.events.find((e) => e.k === 'cancelled');
	A(!!ev && ev.felt && ev.felt.who === o.to.who.name && ev.felt.happy === PEOPLE.START + PEOPLE.AFTER.Cancelled && C.happyOf(o.to.who.id) === ev.felt.happy && PEOPLE.AFTER.Cancelled < PEOPLE.AFTER.Slow, 'an order that is cancelled costs the most (' + PEOPLE.START + ' to ' + (ev && ev.felt && ev.felt.happy) + ')', J(ev));
	A(PE.after(98, 'Speedy') === 100 && PE.after(4, 'Cancelled') === 0 && PE.after(undefined, 'Speedy') === PEOPLE.START + PEOPLE.AFTER.Speedy, 'happiness stays between 0 and 100');
	A(J([0, 19, 20, 50, 79, 80, 100].map(PE.moodOf)) === J(['Fed up', 'Fed up', 'Unhappy', 'Fine', 'Happy', 'Delighted', 'Delighted']), 'and has a word: Fed up, Unhappy, Fine, Happy, Delighted');
	// one person, order after order on time: happier each time, and a bigger tip each time, up to the top
	const L = fresh(); let last = -1, lastTip = -1, up = true; const one = here[0];
	for (let i = 0; i < 9; i++) { L.offers.length = 0; L.offersIn([{ id: 100 + i, f: one.favs[0], b: one.b, c: one.id, pay: 8, life: 600 }]); const g = deliver(L).got; if (g.happy < last || g.gift < lastTip) up = false; last = g.happy; lastTip = g.gift; }
	A(up && last === 100 && lastTip === PE.tipOf(8, 100), 'the same person, on time nine times running, ends Delighted and tipping $' + lastTip.toFixed(2) + ' on $8.00', J([last, lastTip]));
}

// ---------------------------------------------------------------- kept
{
	const s = DY.readSave({ v: 1, day: 3, cash: 10, xp: 5, stars: [], people: { 4: 77.6, 59: 140, 60: 50, '-1': 3, x: 9, 7: 'no', 8: -4 } });
	A(J(s.people) === J({ 4: 78, 8: 0, 59: 100 }) && J(DY.freshSave().people) === '{}' && J(DY.readSave({ v: 1, day: 3, cash: 10, xp: 5, stars: [] }).people) === '{}', 'the save keeps how happy each one is, cleaned (whole numbers 0 to 100, only the sixty); a save from before them has none', J(s.people));
	const O = fresh(), a = deliver(O), sum = DY.summarise(O, null), next = DY.sleep({ ...DY.freshSave(), people: { 59: 12 } }, sum, O.stars, O.happy);
	A(next.people[a.n.to.who.id] === a.got.happy && next.people[59] === 12 && Object.keys(next.people).length === 2, 'sleeping keeps today\'s with the ones from before', J(next.people));
	const carried = O.carry(), far = OR.makeOrders(R, plan, P, 9, { people: here }); far.happy = { 59: 12 }; far.resume(JSON.parse(J(carried)));
	A(far.happyOf(a.n.to.who.id) === a.got.happy && far.happyOf(59) === 12, 'and it crosses to the next map with the day');
	const K = fresh(), o = K.offers[0], n = K.accept(o.id, { x: 0, z: 0 }), kept = JSON.parse(J(K.keep())), back = fresh(11); back.resume(kept);
	A(back.now && back.now.to.who && back.now.to.who.id === o.to.who.id && back.now.to.address === o.to.address && n.to.who.id === o.to.who.id, 'a page closed with an order in hand opens with it still ' + o.to.who.name + '\'s');
}

// ---------------------------------------------------------------- together
{
	const maker = fresh(), other = fresh(77); other.follow = true;
	other.offersIn(JSON.parse(J(maker.offersOut())));
	A(other.offers.length === maker.offers.length && other.offers.every((o, i) => o.to.who && o.to.who.id === maker.offers[i].to.who.id && o.to.b === maker.offers[i].to.b), 'played together, the other phone shows the same person on each offer');
	const out = maker.offersOut(), wrong = here.find((p) => p.id !== out[0].c);
	other.offersIn([{ ...out[0], c: wrong.id }, { ...out[1], c: 999 }]);
	A(other.offers.length === 2 && other.offers.every((o) => o.to.who === null), 'an offer that names someone who does not live at that door is shown as a plain door');
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
