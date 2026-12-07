// b333ps_deals_test.mjs — b333ps simulator, stage 14: selling (b333ps/js/deals.js), what is said at a door (knock.js),
// and that a save keeps his customers (day.js). Node only.
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const imp = (f) => import(pathToFileURL(path.resolve(HERE, '../..', f)).href);
const D = await imp('b333ps/js/deals.js'), K = await imp('b333ps/js/knock.js'), T = await imp('b333ps/js/talk.js'), IV = await imp('b333ps/js/inventory.js'), IT = await imp('b333ps/js/items.js'), PP = await imp('b333ps/js/people.js'), DY = await imp('b333ps/js/day.js'), RG = await imp('b333ps/js/rig.js');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify, S = IV.INV.SLOTS, people = PP.roster(), kitOf = (...list) => list.reduce((h, [id, n]) => IV.add(h, S, id, n).hold, []);
const tastes = people.map((p) => D.tasteOf(p)), buyer = people.find((p, i) => tastes[i].prospect && tastes[i].standard <= 1), picky = people.find((p, i) => tastes[i].prospect && tastes[i].standard === 2), never = people.find((p, i) => !tastes[i].prospect);

{
	const n = tastes.filter((t) => t.prospect).length;
	A(n > 35 && n < 55 && tastes.every((t) => t.standard >= 0 && t.standard <= 2 && t.budget >= 0.85 && t.budget <= 1.25 && t.likes.length === 2 && t.likes[0] !== t.likes[1] && t.likes.every((id) => IT.strainOf(id))) && J(D.tasteOf(people[7])) === J(tastes[7]), n + ' of the sixty would ever buy; each has a standard, a budget and two strains they like, the same every time');
	A(buyer && picky && never && [0, 1, 2].every((s) => tastes.some((t) => t.prospect && t.standard === s)), 'there are easy customers, picky ones, and people who will never buy');
	A(D.priceOf('ogkush', 2) === 30 && D.priceOf('ogkush', 0) === 21 && D.priceOf('ogkush', 3) === 37.5 && D.priceOf('gg4', 2) === 72 && D.priceOf('nope', 2) === 0, 'a bag sells for its strain\'s price, less if it is poor and more if it is top');
}
{
	// a sample: good enough for a prospect makes a customer; anything else does not
	const d = D.freshDeals();
	const notBag = D.sample(d, buyer, 'bud:ogkush:2'), jar = D.sample(d, buyer, 'jar:ogkush:2'), won = D.sample(d, buyer, 'bag:ogkush:' + Math.max(1, D.tasteOf(buyer).standard)), again = D.sample(d, buyer, 'bag:ogkush:2');
	A(!notBag.ok && !jar.ok && won.ok && won.won && d.cust[buyer.id] === 0 && /I'll text you/.test(won.said) && !again.ok, 'a bag given at the door wins a prospect (loose buds and a jar are not a sample; a customer needs no second one)', J([won, again.said]));
	const poor = D.sample(d, picky, 'bag:ogkush:1'), good = D.sample(d, picky, 'bag:ogkush:2'), no = D.sample(d, never, 'bag:gg4:3');
	A(poor.ok && !poor.won && /something better/.test(poor.said) && d.cust[picky.id] === 0 && good.won && no.ok && !no.won && d.cust[never.id] === undefined, 'someone picky wants better than OK (the bag is gone all the same); someone who will never buy takes it and does not', J([poor.said, no.said]));
	const fav = D.freshDeals(), f = D.sample(fav, buyer, 'bag:' + D.tasteOf(buyer).likes[0] + ':2');
	A(f.won && /my favourite/.test(f.said), 'a strain they like is noticed');
}
{
	// texts: only from customers who live here, one at a time each, three waiting at most
	const d = D.freshDeals(), r = RG.rng(5), here = people.filter((p) => p.region === 'pawtucket'), custs = here.filter((p) => D.tasteOf(p).prospect).slice(0, 6);
	let ev = D.tick(d, here, 0, r, D.DEAL.EVERY[1] * 3);
	A(ev.length === 0 && d.open.length === 0, 'with no customers, nobody texts');
	for (const p of custs) d.cust[p.id] = 0;
	const texts = []; for (let i = 0; i < 400; i++) for (const e of D.tick(d, here, 0, r, 600)) if (e.k === 'text') texts.push(e.order);
	const open0 = IT.STRAINS.filter((s) => s.step === 0).map((s) => s.id);
	A(texts.length > 5 && texts.every((o) => custs.some((p) => p.id === o.who) && o.n >= 1 && o.n <= 3 && o.pay > 0 && (o.strain === '' || open0.includes(o.strain)) && o.min === D.tasteOf(people[o.who]).standard), 'customers text orders: one to three bags, of a strain he can grow or of anything, at their standard, for money', J(texts.slice(0, 2)));
	const d2 = D.freshDeals(); for (const p of custs) d2.cust[p.id] = 0; let most = 0, dup = 0; for (let i = 0; i < 300; i++) { D.tick(d2, here, 0, r, 200); for (const o of d2.open) o.left = 1e6; most = Math.max(most, d2.open.length); if (new Set(d2.open.map((o) => o.who)).size !== d2.open.length) dup++; }
	A(most === D.DEAL.OPEN && dup === 0, 'three orders wait at most, and nobody has two at once');
	const away = D.freshDeals(); away.cust[custs[0].id] = 0; let got = 0; for (let i = 0; i < 100; i++) got += D.tick(away, people.filter((p) => p.region === 'providence'), 0, r, 3000).length;
	A(got === 0, 'given only another map\'s people, a customer who lives here does not text');
	// (owner's list, 2026-12-07: customers text wherever he is. Given everyone, with where he is: an order from another map is marked, and has twice as long)
	const far = D.freshDeals(); far.cust[custs[0].id] = 0; let order = null; for (let i = 0; i < 100 && !order; i++) for (const e of D.tick(far, people, 0, r, 3000, 'providence')) if (e.k === 'text') order = e.order;
	const near = D.freshDeals(); near.cust[custs[0].id] = 0; let order2 = null; for (let i = 0; i < 100 && !order2; i++) for (const e of D.tick(near, people, 0, r, 3000, 'pawtucket')) if (e.k === 'text') order2 = e.order;
	const yes = order && D.answer(far, order.id, 'yes', () => 0.5), yes2 = order2 && D.answer(near, order2.id, 'yes', () => 0.5), mid = (D.DEAL.WINDOW[0] + D.DEAL.WINDOW[1]) / 2;
	A(D.DEAL.AWAY === 2 && order && order.away === true && order.who === custs[0].id && order2 && order2.away === undefined && yes.ok && order.left === Math.round(mid * 2) && yes2.ok && order2.left === Math.round(mid) && D.readDeals(JSON.parse(J(far))).open[0].away === true && D.readDeals(JSON.parse(J(far))).open[0].left === order.left && D.readDeals(JSON.parse(J(near))).open[0].away === undefined, 'in Providence, a Pawtucket customer still texts: the order is marked away and has twice as long to deliver (and a save keeps both)', J([order, order2]));
	const say = D.sayOrder({ n: 2, strain: 'ogkush', min: 1 }), any = D.sayOrder({ n: 1, strain: '', min: 0 });
	A(say === '2 bags of OG Kush (OK or better)' && any === '1 bag of anything', 'an order reads as a text does');
}
{
	// answering: yes starts the clock; no drops it; a counter asks for a fifth more, once
	const mk = () => { const d = D.freshDeals(); d.cust[buyer.id] = 0; d.open.push({ id: 1, who: buyer.id, strain: 'ogkush', n: 2, min: 1, pay: 50, left: D.DEAL.ASK, on: false, countered: false }); d.n = 1; return d; };
	const d = mk(), yes = D.answer(d, 1, 'yes', () => 0.5);
	A(yes.ok && d.open[0].on && d.open[0].left >= D.DEAL.WINDOW[0] && d.open[0].left <= D.DEAL.WINDOW[1] && !D.answer(d, 1, 'no', () => 0).ok && !D.answer(d, 9, 'yes', () => 0).ok, 'yes: it is on, with a few minutes to deliver; an order that is on cannot be answered again');
	const d2 = mk(), no = D.answer(d2, 1, 'no', () => 0);
	const d3 = mk(), up = D.answer(d3, 1, 'counter', () => 0.1), twice = D.answer(d3, 1, 'counter', () => 0.1), d4 = mk(), flat = D.answer(d4, 1, 'counter', () => 0.99);
	A(no.ok && d2.open.length === 0 && up.ok && d3.open[0].pay === 60 && !twice.ok && d3.open[0].pay === 60 && flat.ok && d4.open[0].pay === 50 && d4.open[0].countered && D.answer(d4, 1, 'yes', () => 0).ok, 'no drops it; a counter-offer is taken ($60) or not ($50 still), asked once, and it can still be accepted', J([up.said, flat.said]));
	// unanswered, it goes; accepted and late, it goes
	const d5 = mk(), g1 = D.tick(d5, [], 0, () => 0.5, D.DEAL.ASK + 1), d6 = mk(); D.answer(d6, 1, 'yes', () => 0.5); const g2 = D.tick(d6, [], 0, () => 0.5, D.DEAL.WINDOW[1] + 1);
	A(g1.length === 1 && g1[0].k === 'gone' && !g1[0].order.on && d5.open.length === 0 && g2.length === 1 && g2[0].order.on && d6.open.length === 0, 'a text nobody answers goes; so does an order not delivered in time');
}
{
	// handing over: the least good that is good enough, of the strain asked (or the cheapest of anything)
	const d = D.freshDeals(); d.cust[buyer.id] = 0; const o = { id: 1, who: buyer.id, strain: 'ogkush', n: 2, min: 1, pay: 50, left: 999, on: true, countered: false }; d.open.push(o);
	const hold = kitOf(['bag:ogkush:0', 5], ['bag:ogkush:3', 2], ['bag:ogkush:1', 1], ['bag:gdp:2', 4], ['jar:ogkush:2', 1], ['bud:ogkush:2', 3]);
	const f = D.fits(o, hold), got = D.handOver(d, o, hold);
	A(J(f) === J([{ id: 'bag:ogkush:1', n: 1 }, { id: 'bag:ogkush:3', n: 1 }]) && got.ok && got.pay === 50 && IV.count(got.hold, 'bag:ogkush:1') === 0 && IV.count(got.hold, 'bag:ogkush:3') === 1 && IV.count(got.hold, 'bag:ogkush:0') === 5 && IV.count(got.hold, 'bag:gdp:2') === 4 && d.open.length === 0 && d.cust[buyer.id] === 1 && IV.count(hold, 'bag:ogkush:1') === 1, 'two bags of OG Kush, OK or better: the OK one and one Top go (not the Poor ones, not another strain, not the jar), he is paid, and they have bought once', J(f));
	const d2 = D.freshDeals(); d2.cust[buyer.id] = 0; const any = { id: 1, who: buyer.id, strain: '', n: 3, min: 0, pay: 70, left: 999, on: true, countered: false }; d2.open.push(any);
	A(J(D.fits(any, hold)) === J([{ id: 'bag:ogkush:0', n: 3 }]) && D.fits({ ...any, n: 20 }, hold) === null && !D.handOver(d2, { ...any, id: 7 }, hold).ok && !D.handOver(D.freshDeals(), any, hold).ok, '"anything" takes the cheapest he has; an order he cannot fill is not filled, and nor is one that is not on');
	const short = D.handOver(d2, any, kitOf(['bag:ogkush:0', 2]));
	A(!short.ok && short.why === 'You do not have what they asked for' && d2.open.length === 1, 'two bags do not fill an order for three');
}
{
	// at the door (knock.js): a stranger is offered a sample; a customer with an order on is handed it
	const mk = (hold) => { const st = { hold, paid: 0, felt: 0, d: D.freshDeals() }; return { st, ctx: { app: 'Uber Eats', deals: st.d, hold: () => st.hold, took: (h) => { st.hold = h; }, paid: (n) => { st.paid += n; }, feels: (p, by) => { st.felt += by; } } }; };
	const a = mk(kitOf(['bag:ogkush:2', 3])), tree = K.knockTree(buyer, a.ctx), t = T.makeTalk(tree, {});
	A(T.checkTree(tree, {}).length === 0 && /Uber Eats kid/.test(t.says()) && J(t.choices().map((c) => c.text)) === J(['A free sample: OG Kush, a bag (Good)', 'Sorry, wrong door']), 'a stranger\'s door: he can offer a bag he has as a free sample, or go', J(t.choices()));
	const s = t.pick(0);
	A(s.ok && s.told === buyer.first + ' is a customer now' && a.st.d.cust[buyer.id] === 0 && IV.count(a.st.hold, 'bag:ogkush:2') === 2 && a.st.felt === D.DEAL.HAPPY.sample && /I'll text you/.test(t.says()), 'the sample is given: one bag gone, a customer won, and they are a little happier', t.says());
	const e = mk([]), te = T.makeTalk(K.knockTree(buyer, e.ctx), {});
	A(!te.choices()[0].ok && te.choices()[0].why === 'You have nothing bagged' && te.choices()[1].ok && T.checkTree(K.knockTree(buyer, e.ctx), {}).length === 0, 'with nothing bagged there is nothing to offer, and he can still walk away');
	a.st.d.open.push({ id: 1, who: buyer.id, strain: 'ogkush', n: 2, min: 0, pay: 55, left: 999, on: true, countered: false });
	const t2 = T.makeTalk(K.knockTree(buyer, a.ctx), {}), line = t2.says(), opt = t2.choices()[0], sold = t2.pick(0);
	A(/You got my stuff\? 2 bags of OG Kush/.test(line) && opt.text === 'Hand over 2 bags of OG Kush · $55.00' && sold.ok && sold.told === 'Sold: +$55.00' && a.st.paid === 55 && a.st.hold.length === 0 && a.st.d.cust[buyer.id] === 1 && a.st.felt === D.DEAL.HAPPY.sample + D.DEAL.HAPPY.done && /Pleasure/.test(t2.says()), 'a customer with an order on: he hands it over, is paid $55, and they are happier', J([line, sold]));
	const t3 = T.makeTalk(K.knockTree(buyer, a.ctx), {});
	A(/Nothing today/.test(t3.says()) && t3.choices().length === 1, 'with nothing on order, a customer says so');
	a.st.d.open.push({ id: 2, who: buyer.id, strain: 'gdp', n: 1, min: 0, pay: 40, left: 999, on: true, countered: false });
	const t4 = T.makeTalk(K.knockTree(buyer, a.ctx), {});
	A(!t4.choices()[0].ok && t4.choices()[0].why === 'You do not have it on you' && !t4.pick(0).ok && a.st.paid === 55, 'without the goods, there is no sale');
}
{
	// reading back, and the save
	const raw = { cust: { 3: 2, 99: 1, x: 1, 5: -1, 7: 1.5 }, open: [{ id: 4, who: 3, strain: 'ogkush', n: 99, min: 9, pay: 30, left: 1e12, on: 1 }, { id: 5, who: 8, strain: 'ogkush', n: 1, min: 0, pay: 30, left: 5 }, { id: 6, who: 3, strain: 'nope', n: 1, min: 0, pay: 30, left: 5 }, { id: 7, who: 3, strain: '', n: 1, min: 0, pay: -5, left: 5 }, 'x'], wait: -9, n: 12 };
	const d = D.readDeals(raw);
	A(J(d.cust) === J({ 3: 2 }) && d.open.length === 1 && J(d.open[0]) === J({ id: 4, who: 3, strain: 'ogkush', n: 5, min: 3, pay: 30, left: D.DEAL.WINDOW[1], on: true, countered: false }) && d.wait === 0 && d.n === 12 && J(D.readDeals('x')) === J(D.freshDeals()), 'deals read back are cleaned: real people, real strains, an order only from a customer, numbers in range', J(d));
	const old = { v: 1, day: 3, cash: 100, xp: 40, delivered: 6, stars: [5], owned: ['hatch'], ride: 'hatch', gear: [] }, read = DY.readSave(old), sum = { total: 20, xp: 0, orders: 0 };
	const next = DY.sleep(read, sum, [], {}, { inv: [], boot: [], spent: 10, made: 55, deal: d });
	A(J(read.deal) === J(D.freshDeals()) && next.cash === 165 && J(next.deal) === J(d) && J(DY.loadSave(J(next)).deal) === J(d) && DY.sleep(read, sum, [], {}, { inv: [], boot: [], made: -99 }).cash === 120, 'a save from before has no customers; sleeping adds what the hustle made ($100 + $20 - $10 + $55) and saves his customers');
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
