// b333ps_day_test.mjs — b333ps simulator, stage 4: the day's end (b333ps/js/orders.js, day.js). Node only.
//   call it   "Call it a day" stops the offers; what you carry is finished first; then Maggie's order comes, from a
//             restaurant to HOME (owner, 2026-12-01)
//   Maggie    her order is never cancelled; the longer she waits the worse her mood, and her texts say so
//   home      handing it over at home ends the day; her mood sets the day's bonus
//   rank      experience for each delivery; 24 steps (8 ranks of 3)
//   the save  sleeping keeps the money, the experience and the rating, and it is the next day; a bad save is a fresh one
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../..');
const imp = (f) => import(pathToFileURL(path.join(ROOT, f)).href);
const RD = await imp('b333ps/js/roads.js'), CM = await imp('b333ps/js/citymap.js'), OR = await imp('b333ps/js/orders.js'), DY = await imp('b333ps/js/day.js');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify, { ORDER } = OR, { DAY } = DY;
const R = RD.loadRoads(JSON.parse(fs.readFileSync(path.join(ROOT, 'b333ps/data/pawtucket.json'), 'utf8'))), plan = CM.planCity(R), P = OR.planPlaces(R, plan);
const at = (d) => ({ x: d.x, z: d.z }), you = plan.start;
const run = (O, secs) => { const ev = []; for (let k = 0; k < Math.round(secs * 60); k++) { O.tick(you); ev.push(...O.events); } return ev; };
const deliver = (O, secs = 5) => { const n = O.accept(O.offers[0].id, you); O.act(at(n.from.door)); run(O, secs); return O.act(at(n.to.door)); };

// ---------------------------------------------------------------- calling it
{
	const O = OR.makeOrders(R, plan, P);
	deliver(O);
	const carried = O.accept(O.offers[0].id, you);
	A(O.callIt() === true && O.called && O.offers.length === 0 && O.callIt() === false, 'Call it a day: the offers are gone from the phone, and it cannot be called twice');
	let ev = run(O, 20);
	A(O.now === carried && O.offers.length === 0 && !ev.some((e) => e.k === 'offer' || e.k === 'text') && carried.ticks === 20 * 60, 'no more offers come; the order already in hand is still yours to finish, on its own clock');
	O.act(at(carried.from.door)); const res = O.act(at(carried.to.door));
	A(res.k === 'delivered' && O.done === 2 && O.now === null && /Maggie is ordering/.test(O.task()), 'it is delivered and paid as any other');
	ev = run(O, 1 / 60);
	const m = O.now;
	A(m && m.maggie && P.restaurants.includes(m.from) && m.to.b === P.home.b && m.to.door === P.home.door && m.pay === 0 && m.par > 30 && ev.length === 1 && ev[0].k === 'text' && ev[0].text.includes(m.from.name) && /^Maggie: can you grab me /.test(ev[0].text), 'then Maggie texts: her order, from a restaurant to home', J(ev));
	A(O.target() === m.from.door && /^For Maggie: pick up .* · Maggie is waiting · 2 delivered$/.test(O.task()) && O.accept(1, you) === null && O.mood() === 'Happy', 'the dashboard says it is for Maggie; nothing else can be accepted', O.task());
	A(O.near(at(m.from.door)) === 'Pick up' && O.act(at(m.from.door)).k === 'picked' && O.target() === P.home.door && O.near(at(P.home.door)) === 'Go home' && /^Take Maggie .*: home, /.test(O.task()) && O.tip(3) === 0, 'pick it up, and the green mark is home; there is no tip to earn on her order', O.task());
	const home = O.act(at(P.home.door));
	A(home && home.k === 'home' && home.mood === 'Happy' && O.over && O.now === null && /^Home\. The day is done · 2 delivered$/.test(O.task()), 'handing it over at home ends the day', J(home));
	ev = run(O, 30);
	A(ev.length === 0 && O.offers.length === 0 && O.now === null, 'nothing more happens until the morning');
	// called with nothing in hand: her order comes at once
	const Q = OR.makeOrders(R, plan, P); Q.callIt(); run(Q, 1 / 60);
	A(Q.now && Q.now.maggie, 'called with nothing in hand, her order comes at once');
}
// ---------------------------------------------------------------- Maggie's mood
{
	const moodAfter = (mult) => { const O = OR.makeOrders(R, plan, P); O.callIt(); run(O, 1 / 60); const m = O.now, ev = run(O, m.par * mult); O.act(at(m.from.door)); return { mood: O.mood(), ev: ev.filter((e) => e.k === 'text'), home: O.act(at(P.home.door)), O }; };
	const a = moodAfter(0.8), b = moodAfter(1.2), c = moodAfter(1.8), d = moodAfter(4);
	A(J([a.mood, b.mood, c.mood, d.mood]) === J(['Happy', 'Annoyed', 'Mad', 'Furious']), 'the longer she waits the worse her mood: Happy, Annoyed, Mad, Furious');
	A(a.ev.length === 0 && b.ev.length === 1 && c.ev.length === 2 && d.ev.length === 3 && /where are you/.test(b.ev[0].text) && /cereal/.test(d.ev[2].text) && d.ev.every((e) => /^Maggie: /.test(e.text)), 'she texts once each time it turns ("' + d.ev.map((e) => e.text.slice(8)).join('" / "') + '")');
	A(d.home.k === 'home' && d.home.mood === 'Furious' && d.O.over && d.O.cancelled === 0, 'her order is never cancelled: however late, home ends the day');
}
// ---------------------------------------------------------------- the day's sum, and rank
{
	const day = (mult) => { const O = OR.makeOrders(R, plan, P); deliver(O); deliver(O); O.callIt(); run(O, 1 / 60); const m = O.now; run(O, m.par * mult); O.act(at(m.from.door)); const home = O.act(at(P.home.door)); return { O, home, sum: DY.summarise(O, home) }; };
	const good = day(0.5), bad = day(4), fair = day(1.2);
	A(good.sum.orders === 2 && good.sum.earned === good.O.earned && good.sum.bonus === Math.round(good.sum.earned * DAY.BONUS * 4) / 4 && good.sum.total === good.sum.earned + good.sum.bonus && good.sum.mood === 'Happy', 'a happy Maggie adds a quarter of the day\'s earnings ($' + good.sum.earned.toFixed(2) + ' + $' + good.sum.bonus.toFixed(2) + ')', J(good.sum));
	A(bad.sum.bonus === 0 && bad.sum.total === bad.sum.earned && fair.sum.bonus > 0 && fair.sum.bonus < good.sum.bonus, 'an annoyed one adds less, and a furious one nothing');
	A(DAY.XP_DEAL === 4 && DY.summarise(good.O, null, 3).xp === 2 * DAY.XP.Speedy + 3 * DAY.XP_DEAL && DY.summarise(good.O, null, -2).xp === 2 * DAY.XP.Speedy && DY.summarise(good.O, null, 'x').xp === 2 * DAY.XP.Speedy, 'experience: ' + DAY.XP_DEAL + ' more for each order handed to a customer of his own (and nothing for a count that is not one)');
	A(good.sum.xp === 2 * DAY.XP.Speedy + DAY.XP_HOME && DY.summarise(good.O, null).xp === 2 * DAY.XP.Speedy && DY.summarise(good.O, null).bonus === 0, 'experience: ' + DAY.XP.Speedy + ' for each Speedy delivery and ' + DAY.XP_HOME + ' for getting home');
	{ const O = OR.makeOrders(R, plan, P); const n = O.accept(O.offers[0].id, you); O.act(at(n.from.door)); O.tip(1); run(O, n.par * 1.2); O.act(at(n.to.door)); A(DY.summarise(O, null).xp === DAY.XP.Normal + DAY.XP_TIP, 'a Normal one earns less, and a tip on it a little more'); }
	// rank
	const r0 = DY.rankOf(0), r1 = DY.rankOf(DAY.STEP - 1), r2 = DY.rankOf(DAY.STEP), r3 = DY.rankOf(DY.stepNeeds(0) + DY.stepNeeds(1) + DY.stepNeeds(2));
	A(r0.name === 'New Driver' && r0.tier === 1 && r0.step === 0 && r1.step === 0 && r1.into === DAY.STEP - 1 && r2.step === 1 && r2.tier === 2 && r2.into === 0 && r3.name === 'Regular' && r3.tier === 1, 'rank: New Driver 1 at first; each step takes more than the last; three tiers and it is the next rank (Regular)');
	let all = 0; for (let i = 0; i < 23; i++) all += DY.stepNeeds(i);
	const top = DY.rankOf(all), over = DY.rankOf(all + 99999);
	A(DY.RANKS.length === 8 && top.step === 23 && top.name === 'King of the 401' && top.tier === 3 && top.top && over.step === 23 && !DY.rankOf(all - 1).top, 'twenty-four steps, and the last is King of the 401 3 (' + all + ' experience)');
}
// ---------------------------------------------------------------- the save, and the next day
{
	const O = OR.makeOrders(R, plan, P); deliver(O); { const n = O.accept(O.offers[0].id, you); O.act(at(n.from.door)); run(O, Math.min(200, n.par * 1.2)); O.act(at(n.to.door)); }   /* (a slow one, but not so slow it is cancelled: how long that is depends on how far the town's plan put it) */ O.callIt(); run(O, 1 / 60); const m = O.now; O.act(at(m.from.door)); const home = O.act(at(P.home.door)), sum = DY.summarise(O, home);
	const s0 = DY.freshSave(), s1 = DY.sleep(s0, sum, O.stars);
	A(J(s0) === J({ v: 1, day: 1, cash: 0, xp: 0, delivered: 0, stars: [], owned: ['hatch'], ride: 'hatch', gear: [], people: {}, inv: [], boot: [], box: [], send: [], posted: { id: '', hold: [] }, took: [], grow: { pots: 2, beds: [null, null] }, deal: { cust: {}, open: [], wait: 2700, n: 0 }, ops: { lv: { growers: 0, pots: 0, skill: 0, dealers: 0, reach: 0, terms: 0, safe: 0 }, towns: 0, buzz: 0, stash: 0, safe: 0, at: 0, total: 0 }, cut: 0, songs: [] }) && s1.day === 2 && s1.cash === sum.total && s1.xp === sum.xp && s1.delivered === 2 && J(s1.stars) === J(O.stars) && s0.day === 1, 'sleeping keeps the day\'s money, experience and stars, and it is day 2 (the old save is not touched)', J(s1));
	A(J(DY.loadSave(JSON.stringify(s1))) === J(s1), 'a save read back is the same save');
	const bad = [null, '', 'not json', '{}', '{"v":2,"day":3,"cash":5,"xp":1,"stars":[]}', '{"v":1,"day":0,"cash":5,"xp":1,"stars":[]}', '{"v":1,"day":2,"cash":"lots","xp":1,"stars":[]}', '{"v":1,"day":2,"cash":5,"xp":-4,"stars":[]}', '{"v":1,"day":2,"cash":5,"xp":1}'];
	A(bad.every((t) => J(DY.loadSave(t)) === J(DY.freshSave())), 'a missing or broken save, or one from another version, is a fresh start (nothing throws)');
	A(J(DY.loadSave('{"v":1,"day":2,"cash":5.1,"xp":7.9,"stars":[5,9,"x",3,0]}')) === J({ v: 1, day: 2, cash: 5, xp: 7, delivered: 0, stars: [5, 3], owned: ['hatch'], ride: 'hatch', gear: [], people: {}, inv: [], boot: [], box: [], send: [], posted: { id: '', hold: [] }, took: [], grow: { pots: 2, beds: [null, null] }, deal: { cust: {}, open: [], wait: 2700, n: 0 }, ops: { lv: { growers: 0, pots: 0, skill: 0, dealers: 0, reach: 0, terms: 0, safe: 0 }, towns: 0, buzz: 0, stash: 0, safe: 0, at: 0, total: 0 }, cut: 0, songs: [] }), 'odd values in a save are tidied, not trusted');
	A(DY.sleep({ ...s0, cash: 2 }, { total: -5, xp: 0, orders: 0 }, []).cash === 0, 'a losing day cannot take the money below nothing');
	// the next morning
	const stars = O.stars.slice(); O.newDay();
	A(O.dayNo === 2 && !O.called && !O.over && O.now === null && O.offers.length === 2 && O.done === 0 && O.earned === 0 && O.log.length === 0 && J(O.stars) === J(stars), 'the next morning: two new offers, the day\'s counts at nothing, the rating carried over');
	A(deliver(O).k === 'delivered' && O.done === 1, 'and the day\'s work goes on as before');
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
