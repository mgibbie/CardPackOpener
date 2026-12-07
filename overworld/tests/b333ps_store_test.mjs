// b333ps_store_test.mjs — b333ps simulator: buying from the phone (b333ps/js/store.js). Owner, 2026-12-07: "be able to buy
// anything from my phone and it arrives in a box instantly outside beeps house for him to go pick up. the phone needs to
// be able to access all buying of things". Node only: the shelves, the box, and emptying it.
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const imp = (f) => import(pathToFileURL(path.resolve(HERE, '../..', f)).href);
const ST = await imp('b333ps/js/store.js'), SH = await imp('b333ps/js/shops.js'), IT = await imp('b333ps/js/items.js'), IV = await imp('b333ps/js/inventory.js'), DY = await imp('b333ps/js/day.js'), GA = await imp('b333ps/js/garage.js'), MX = await imp('b333ps/js/mix.js'), T = await imp('b333ps/js/talk.js');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify;

{
	// everything there is to buy is on the phone, at the shop's price
	const save = DY.freshSave(), sh = ST.shelves(save, 1e6), ids = sh.flatMap((s) => s.rows.map((r) => r.id));
	A(J(sh.map((s) => s.id)) === J(['grow', 'pack', 'mix', 'seeds', 'rides', 'gear']) && sh.every((s) => s.title && s.rows.length > 0) && new Set(ids).size === ids.length, 'six shelves: growing gear, bags and jars, things to mix in, seeds, vehicles, delivery gear', J(sh.map((s) => [s.id, s.rows.length])));
	// (what the people in the shops sell: every "buys" choice of every tree, rich, at the top rank)
	const sold = new Map(), st = { cash: 1e9, inv: [] }, ctx = { wallet: () => st.cash, spend: (n) => { st.last = n; return true; }, step: 23, room: () => 99, give: (id, n) => { sold.set(id, [n, st.last]); return n; }, cut: () => 0, next: () => null, crew: () => [], record() {} };
	for (const id of ['hardware', 'seeds']) { const tree = SH.treeFor({ id }); for (const k of Object.keys(tree.nodes)) { const node = tree.nodes[k], list = typeof node.choices === 'function' ? node.choices(ctx) : node.choices; for (const c of list) if (c.does && c.needs) c.does(ctx); } }
	const top = ST.shelves({ ...save, xp: 1e6 }, 1e6).flatMap((s) => s.rows), missing = [...sold.keys()].filter((id) => !top.some((r) => r.id === id)), dearer = top.filter((r) => r.kind === 'item' && sold.has(r.id) && (sold.get(r.id)[0] !== r.n || sold.get(r.id)[1] !== r.price));
	A(sold.size >= 11 + IT.STRAINS.length && missing.length === 0 && dearer.length === 0 && top.filter((r) => r.kind === 'item').every((r) => sold.has(r.id)), 'everything a shop sells is on the phone, in the same lots at the same price (' + sold.size + ' things), and nothing else is', J([missing, dearer.map((r) => r.id)]));
	const garage = top.filter((r) => r.kind === 'garage');
	A(garage.length === GA.VEHICLES.length + GA.GEAR.length && garage.every((r) => GA.itemOf(r.id).price === r.price) && MX.MIXERS.every((m) => top.some((r) => r.id === m.id)), 'and every vehicle and piece of delivery gear, at the garage\'s price');
	// rank and money
	const seeds0 = sh.find((s) => s.id === 'seeds').rows.map((r) => r.id), poor = ST.shelves(save, 5).flatMap((s) => s.rows);
	const rides = sh.find((s) => s.id === 'rides').rows;
	A(J(seeds0) === J(IT.STRAINS.filter((s) => s.step === 0).map((s) => 'seed:' + s.id)) && rides.find((r) => r.id === 'hatch').state === 'owned' && rides.find((r) => r.id === 'board').state === 'buy' && rides.find((r) => r.id === 'moped').state === 'locked' && /Regular/.test(rides.find((r) => r.id === 'moped').needs), 'a new driver sees the seeds his rank has opened; a vehicle his rank has not reached says which rank; the hatchback is his', J([seeds0, rides.map((r) => r.id + ':' + r.state)]));
	A(poor.find((r) => r.id === 'soil').state === 'poor' && poor.find((r) => r.id === 'hotsauce').state === 'buy' && poor.find((r) => r.id === 'baggie').name === '10 Baggies' && poor.find((r) => r.id === 'baggie').price === 5 && ST.rowOf(save, 100, 'soil').state === 'buy' && ST.rowOf(save, 100, 'nothing') === null, 'with five dollars, what costs more cannot be bought; baggies come ten at a time');
}
{
	// the box
	let box = []; const a = ST.orderIn(box, 'soil', 2), b = ST.orderIn(a.box, 'seed:ogkush', 1), bad = ST.orderIn(b.box, 'board', 1), none = ST.orderIn(b.box, 'soil', 0);
	A(a.ok && b.ok && box.length === 0 && J(b.box) === J([{ id: 'soil', n: 2 }, { id: 'seed:ogkush', n: 1 }]) && ST.countIn(b.box) === 3 && !bad.ok && !none.ok && bad.box === b.box, 'what is bought goes into the box (a vehicle is not a thing for a box); the box he had is not changed');
	let full = []; for (let i = 0; i < IV.INV.BOX; i++) full = ST.orderIn(full, 'can', 1).box;
	const over = ST.orderIn(full, 'can', 1);
	A(IV.INV.BOX === 24 && full.length === 24 && !over.ok && over.why === 'The box at home is full. Empty it first' && over.box === full, 'the box holds 24 slots; full, it takes no more (and nothing is paid for: the caller pays after)');
	// emptying it: as much as he can carry
	const got = ST.collect([{ id: 'soil', n: 2 }, { id: 'seed:ogkush', n: 1 }], [{ id: 'soil', n: 4 }], 8);
	A(got.took === 3 && got.left === 0 && got.box.length === 0 && IV.count(got.inv, 'soil') === 6 && IV.count(got.inv, 'seed:ogkush') === 1, 'emptied into his hands: it stacks with what he has');
	const tight = ST.collect([{ id: 'soil', n: 5 }, { id: 'pot', n: 2 }, { id: 'can', n: 1 }], [{ id: 'soil', n: 4 }, { id: 'honey', n: 1 }], 3);
	A(tight.took === 5 && tight.left === 3 && J(tight.box) === J([{ id: 'pot', n: 2 }, { id: 'can', n: 1 }]) && IV.count(tight.inv, 'soil') === 9 && IV.count(tight.inv, 'pot') === 0, 'with no room for it all he takes what fits, and the rest stays in the box', J(tight));
}
{
	// the box is part of the save
	const s = DY.readSave({ ...DY.freshSave(), box: [{ id: 'soil', n: 2 }, { id: 'nothing', n: 1 }, { id: 'bag:ogkush:2:ac', n: 3 }] }), old = DY.readSave((() => { const q = DY.freshSave(); delete q.box; return q; })());
	const slept = DY.sleep(DY.freshSave(), { total: 0, xp: 0, orders: 0 }, [], {}, { inv: [], boot: [], box: [{ id: 'jar', n: 5 }], spent: 0 });
	A(J(s.box) === J([{ id: 'soil', n: 2 }, { id: 'bag:ogkush:2:ac', n: 3 }]) && J(old.box) === '[]' && J(slept.box) === J([{ id: 'jar', n: 5 }]) && J(IV.makeBag(s).out().box) === J(s.box), 'the box is kept with the save, cleaned as his other holds are; a save from before it has an empty one; it is still there in the morning');
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
