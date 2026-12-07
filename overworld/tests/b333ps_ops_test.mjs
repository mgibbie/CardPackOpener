// b333ps_ops_test.mjs — b333ps simulator: the operation (b333ps/js/ops.js), the idle part of the hustle: hired
// growers fill a stash, hired dealers sell from it into a safe, on the real clock. Node only.
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const imp = (f) => import(pathToFileURL(path.resolve(HERE, '../..', f)).href);
const OP = await imp('b333ps/js/ops.js'), DY = await imp('b333ps/js/day.js'), D = await imp('b333ps/js/deals.js'), IT = await imp('b333ps/js/items.js');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify, O = OP.OPS, MIN = 60000, T0 = 1e12;
const made = (lv, more = {}) => { const o = OP.freshOps(); Object.assign(o.lv, lv); return Object.assign(o, { at: T0 }, more); };
const near = (a, b, by = 0.02) => Math.abs(a - b) <= by;

{
	// who may hire: ten sales by hand
	const d = D.freshDeals(); d.cust[3] = 4; d.cust[9] = 5;
	const yet = OP.unlocked(d); d.cust[11] = 1;
	A(O.UNLOCK === 10 && !OP.unlocked(D.freshDeals()) && !OP.unlocked(null) && !yet && OP.salesOf(d) === 10 && OP.unlocked(d), 'nobody works for him until he has made ten sales by hand');
	const best = (step) => IT.STRAINS.filter((s) => s.step <= step).sort((a, b) => b.base - a.base)[0];
	A(OP.strainFor(0).id === best(0).id && OP.strainFor(23).id === best(23).id && OP.strainFor(23).base > OP.strainFor(0).base, 'the growers grow the best strain his rank can: a higher rank, a dearer bag', J([OP.strainFor(0).id, OP.strainFor(23).id]));
}
{
	// the rates: what the growers grow, what the dealers can sell, and which holds the other back
	const none = OP.rates(OP.freshOps(), 0), g = OP.rates(made({ growers: 1 }), 0), both = OP.rates(made({ growers: 1, dealers: 1 }), 0), big = OP.rates(made({ growers: 4, pots: 2, dealers: 1, reach: 2, skill: 2, terms: 5, safe: 3 }), 0);
	A(none.perMin === 0 && none.short === 'growers' && g.grown === 0.5 && g.perMin === 0 && g.short === 'dealers' && both.grown === 0.5 && both.sold === 0.5 && both.short === '' && both.cut === 0.3 && both.perMin === Math.round(0.5 * both.price * 0.7 * 100) / 100 && both.price === D.priceOf(OP.strainFor(0), 0), 'one grower and one dealer are a match: half a bag a minute, the dealer keeps 30%', J(both));
	A(big.grown === 4 && big.sold === 1 && big.short === 'dealers' && near(big.cut, 0.1, 1e-9) && big.price === D.priceOf(OP.strainFor(0), 2) && big.price > both.price && big.safeCap === 2000 && big.stashCap === 160 && near(big.perMin, 1 * big.price * 0.9, 0.011), 'four growers with four pots grow four a minute, but one dealer sells one: the dealers hold it back. Trained growers sell dearer; better terms, a smaller cut', J(big));
}
{
	// time passing, against the same thing worked out a second at a time
	const slow = (ops, step, ms) => { const R = OP.rates(ops, step), each = R.price * (1 - R.cut); let stash = ops.stash, safe = ops.safe; for (let s = 0; s < ms / 1000; s++) { stash = Math.min(R.stashCap, stash + R.grown / 60); const sell = Math.min(R.sold / 60, stash, each > 0 ? Math.max(0, (R.safeCap - safe) / each) : 0); stash -= sell; safe += sell * each; } return { stash, safe }; };
	let ok = true, shown = '';
	for (const [lv, more, mins] of [[{ growers: 1, dealers: 1 }, {}, 30], [{ growers: 3, pots: 2, dealers: 1 }, {}, 45], [{ growers: 1, dealers: 4, reach: 3 }, { stash: 30 }, 50], [{ growers: 2, dealers: 2, safe: 0 }, { safe: 240 }, 600], [{ growers: 5, dealers: 0 }, {}, 500], [{ growers: 0, dealers: 3 }, { stash: 25 }, 90], [{ growers: 6, pots: 6, dealers: 6, reach: 8, safe: 10, skill: 3, terms: 5 }, { stash: 10 }, 700], [{ growers: 2, dealers: 3, safe: 1 }, { stash: 80 }, 200]]) {
		const a = made(lv, more), want = slow(a, 5, mins * MIN), got = OP.advance(a, 5, T0 + mins * MIN);
		if (!near(a.stash, want.stash, 0.6) || !near(a.safe, want.safe, Math.max(0.6, want.safe * 0.005)) || a.at !== T0 + mins * MIN || got.earned < 0) { ok = false; shown += J([lv, more, mins, a.stash, want.stash, a.safe, want.safe]); }
	}
	A(ok, 'a stretch of time comes to the same as living it a second at a time (eight operations: matched, short of dealers, short of growers, a full safe, no dealers, no growers)', shown);
	const full = made({ growers: 2, dealers: 2 }); OP.advance(full, 0, T0 + 24 * 60 * MIN);
	const R = OP.rates(full, 0);
	A(full.safe === R.safeCap && full.stash === R.stashCap, 'left alone for a day, the safe fills and the dealers stop; then the stash fills and the growers stop', J(full));
	const two = made({ growers: 1, dealers: 1 }), one = made({ growers: 1, dealers: 1 }); OP.advance(two, 0, T0 + 10 * MIN); OP.advance(two, 0, T0 + 20 * MIN); OP.advance(one, 0, T0 + 20 * MIN);
	A(near(two.safe, one.safe, 0.02) && near(two.stash, one.stash, 0.01) && one.safe > 0, 'looked at twice or once, the same has been earned', J([two.safe, one.safe]));
	const long = made({ growers: 1, dealers: 1, safe: 10 }), cap = made({ growers: 1, dealers: 1, safe: 10 }); OP.advance(long, 0, T0 + 100 * 3600000); OP.advance(cap, 0, T0 + O.AWAY_MS);
	A(long.safe === cap.safe && long.at === T0 + 100 * 3600000, 'no more than twelve hours is counted in one go');
	const first = OP.freshOps(); first.lv.growers = 1; first.lv.dealers = 1; const f = OP.advance(first, 0, T0), back = made({ growers: 1, dealers: 1 }), b = OP.advance(back, 0, T0 - 5 * MIN), bad = OP.advance(made({ growers: 1, dealers: 1 }), 0, NaN);
	A(f.earned === 0 && first.at === T0 && first.safe === 0 && b.earned === 0 && back.at === T0 - 5 * MIN && back.safe === 0 && bad.earned === 0, 'the first look owes nothing, and nor does a clock that has been put back');
}
{
	// upgrades: each costs more than the last, to a top; the safe is emptied by hand
	const o = made({}), list = OP.upgrades(o), ids = list.map((u) => u.id);
	A(J(ids) === J(['growers', 'pots', 'skill', 'dealers', 'reach', 'terms', 'safe']) && list.every((u) => u.level === 0 && u.cost === O.UP[u.id].cost && u.name && u.says && u.max >= 3), 'seven things to spend on, each at its first price', J(list.map((u) => u.cost)));
	const poor = OP.buy(o, 'growers', 299), got = OP.buy(o, 'growers', 300), next = OP.costOf(o, 'growers'), nope = OP.buy(o, 'nothing', 1e9);
	A(!poor.ok && poor.why === 'Not enough money' && got.ok && got.cost === 300 && o.lv.growers === 1 && next === 510 && !nope.ok, 'the first grower is $300; without it, no; the second is $510');
	let costs = [], last = 0, rising = true; const s = made({}); for (let i = 0; i < 20; i++) { const c = OP.costOf(s, 'skill'); if (c == null) break; if (c <= last) rising = false; last = c; costs.push(c); OP.buy(s, 'skill', 1e9); }
	A(rising && costs.length === 3 && s.lv.skill === 3 && OP.costOf(s, 'skill') === null && OP.buy(s, 'skill', 1e9).why === 'That is as far as it goes' && OP.upgrades(s).find((u) => u.id === 'skill').cost === null, 'training goes three levels, dearer each time, and no further', J(costs));
	const c = made({ growers: 1, dealers: 1 }, { safe: 123.45, total: 10 }), took = OP.collect(c), again = OP.collect(c);
	A(took === 123.45 && c.safe === 0 && c.total === 133.45 && again === 0, 'emptying the safe takes all of it, once');
}
{
	// kept: a save holds it, cleaned
	const o = made({ growers: 3, dealers: 2, safe: 1 }, { stash: 55.5, safe: 400, total: 999.5 }), back = OP.readOps(JSON.parse(J(o)));
	A(J(back) === J(o), 'an operation read back from a save is the same one');
	const dirty = OP.readOps({ lv: { growers: 99, pots: -3, skill: 'x', dealers: 2.9, bogus: 5 }, stash: 1e9, safe: 1e9, at: -4, total: NaN });
	A(dirty.lv.growers === 12 && dirty.lv.pots === 0 && dirty.lv.skill === 0 && dirty.lv.dealers === 2 && dirty.lv.bogus === undefined && dirty.stash === 12 * O.STASH && dirty.safe === O.SAFE && dirty.at === 0 && dirty.total === 0 && J(OP.readOps('x')) === J(OP.freshOps()) && J(OP.readOps(null)) === J(OP.freshOps()), 'and one that does not add up is cleaned: levels to their tops, the stash and the safe to what they hold', J(dirty));
	const s0 = DY.freshSave(), read = DY.loadSave(J({ ...s0, ops: o })), old = DY.loadSave(J((() => { const x = { ...s0 }; delete x.ops; return x; })()));
	const sum = { total: 0, xp: 0 }, slept = DY.sleep(read, sum, [], {}, { inv: [], boot: [], ops: made({ growers: 4 }, { safe: 7 }) }), kept = DY.sleep(read, sum, [], {}, { inv: [], boot: [] });
	A(J(s0.ops) === J(OP.freshOps()) && J(read.ops) === J(o) && J(old.ops) === J(OP.freshOps()) && slept.ops.lv.growers === 4 && slept.ops.safe === 7 && J(kept.ops) === J(o), 'a save keeps the operation (a save from before it has none yet); sleeping keeps the day\'s');
}
{
	// towns: the part with no top. Each makes the whole operation a quarter bigger
	const o = made({ growers: 2, pots: 1, dealers: 3, safe: 2 }), r0 = OP.rates(o, 3), t1 = OP.townOf(o);
	const none = OP.moveIn(made({}), 1e9), poor = OP.moveIn(o, 2999), got = OP.moveIn(o, 3000), r1 = OP.rates(o, 3), t2 = OP.townOf(o);
	A(OP.TOWNS.length === 38 && new Set(OP.TOWNS).size === 38 && !OP.TOWNS.includes('Pawtucket') && t1.name === 'Central Falls' && t1.cost === 3000 && t1.n === 2 && t1.of === 39 && !none.ok && none.why === 'Hire a grower and a dealer first' && !poor.ok && poor.cost === 3000 && got.ok && got.cost === 3000 && got.name === 'Central Falls' && o.towns === 1 && t2.name === 'Providence' && t2.cost === 4200 && J(OP.townsOf(o)) === J(['Pawtucket', 'Central Falls']), 'the first town is Central Falls, for $3000, once he has a grower and a dealer; the next is dearer', J([t1, t2, none, poor]));
	A(near(r1.grown, r0.grown * 1.25, 1e-9) && near(r1.sold, r0.sold * 1.25, 1e-9) && r1.price === r0.price && r1.cut === r0.cut && r1.safeCap === r0.safeCap * 1.25 && r1.stashCap === r0.stashCap * 1.25 && r1.mult === 1.25 && r0.mult === 1 && near(r1.perMin, r0.perMin * 1.25, 0.011), 'a town more: a quarter more grown, sold, stashed and kept; the price and the cut are as they were', J([r0.perMin, r1.perMin]));
	const a = made({ growers: 2, dealers: 2 }), b = made({ growers: 2, dealers: 2 }, { towns: 5 }); OP.advance(a, 0, T0 + 20 * MIN); OP.advance(b, 0, T0 + 20 * MIN);
	A(near(b.safe, a.safe * 1.25 ** 5, 0.05) && a.safe > 0, 'and it earns that much more over a stretch of time', J([a.safe, b.safe]));
	const all = made({ growers: 1, dealers: 1 }); let last = 0, rising = true, n = 0; while (OP.townOf(all) && n < 99) { const c = OP.townOf(all).cost; if (c <= last) rising = false; last = c; OP.moveIn(all, 1e12); n++; }
	A(n === 38 && rising && last < 1e9 && OP.townOf(all) === null && !OP.moveIn(all, 1e12).ok && all.towns === 38 && OP.townsOf(all).length === 39, 'thirty-eight towns, each dearer, the last still under what a save can hold; then the state has run out', J([n, last]));
	const back = OP.readOps(JSON.parse(J(b))), dirty = OP.readOps({ towns: 99, lv: { growers: 1 }, stash: 1e9, safe: 1e9 }), old = OP.readOps({ lv: { growers: 1 } });
	A(back.towns === 5 && J(back) === J(b) && dirty.towns === 38 && dirty.safe === OP.rates(dirty, 0).safeCap && dirty.stash === OP.rates(dirty, 0).stashCap && old.towns === 0, 'a save keeps the towns (one from before them has only Pawtucket)');
}
{
	// the buzz: his own work speeds theirs
	const o = made({ growers: 2, dealers: 2, safe: 6 }), plain = made({ growers: 2, dealers: 2, safe: 6 }), r0 = OP.rates(o, 0, T0);
	const m1 = OP.buzz(o, T0, 'delivery'), m2 = OP.buzz(o, T0, 'sale'), none = OP.buzz(o, T0, 'nothing'), r1 = OP.rates(o, 0, T0), later = OP.rates(o, 0, T0 + 6 * MIN), still = OP.rates(o, 0);
	A(O.BUZZ === 2 && m1 === 3 && m2 === 5 && none === 5 && OP.buzzLeft(o, T0) === 5 * MIN && OP.buzzLeft(o, T0 + 6 * MIN) === 0 && r0.pace === 1 && r1.pace === 2 && r1.grown === r0.grown * 2 && r1.sold === r0.sold * 2 && r1.perMin === r0.perMin * 2 && r1.safeCap === r0.safeCap && r1.stashCap === r0.stashCap && later.pace === 1 && still.pace === 1, 'an order delivered is three minutes of buzz, a sale by hand two more: while it lasts they grow and sell twice as fast (the stash and the safe hold what they did)', J([m1, m2, r1.pace]));
	OP.advance(o, 0, T0 + 20 * MIN); OP.advance(plain, 0, T0 + 20 * MIN);
	A(near(o.safe, plain.safe * 25 / 20, 0.05) && plain.safe > 0, 'twenty minutes with five of buzz at the start earn what twenty-five would', J([o.safe, plain.safe]));
	const a = made({ growers: 2, dealers: 2, safe: 6 }), b = made({ growers: 2, dealers: 2, safe: 6 }); OP.buzz(a, T0, 'delivery'); OP.buzz(b, T0, 'delivery');
	OP.advance(a, 0, T0 + MIN); OP.advance(a, 0, T0 + 2 * MIN); OP.advance(a, 0, T0 + 9 * MIN); OP.advance(b, 0, T0 + 9 * MIN);
	A(near(a.safe, b.safe, 0.03), 'looked at during the buzz or only after, the same has been earned', J([a.safe, b.safe]));
	const cap = made({ growers: 1, dealers: 1 }); let most = 0; for (let i = 0; i < 40; i++) most = OP.buzz(cap, T0, 'delivery');
	const back = OP.readOps(JSON.parse(J(cap))), dirty = OP.readOps({ buzz: -5 }), far = OP.readOps({ buzz: T0 + 1e9 });
	A(most === O.BUZZ_MAX && OP.buzzLeft(cap, T0) === 30 * MIN && back.buzz === cap.buzz && dirty.buzz === 0 && OP.buzzLeft(far, T0) === 30 * MIN && OP.buzz(made({}), NaN, 'sale') === 0, 'no more than half an hour of buzz lies ahead of him, whatever a save says; a save keeps it');
}
{
	// his pocket has a top: the safe keeps what he cannot carry, and sleeping never banks more than a save can hold
	const c = made({ growers: 1, dealers: 1 }, { safe: 200 }), some = OP.collect(c, 150), none = OP.collect(c, 0);
	A(some === 150 && c.safe === 50 && none === 0 && c.total === 150, 'emptying the safe takes no more than he can carry; the rest stays in it');
	const rich = DY.sleep({ ...DY.freshSave(), cash: 999999000 }, { total: 500, xp: 0 }, [], {}, { inv: [], boot: [], made: 5e9 });
	A(rich.cash === DY.DAY.CASH_MAX && DY.readSave(JSON.parse(J(rich))) !== null && DY.readSave({ ...rich, cash: 1e9 + 1 }) === null, 'a day that would bank over a billion banks the most a save can hold: the save still reads', J(rich.cash));
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
