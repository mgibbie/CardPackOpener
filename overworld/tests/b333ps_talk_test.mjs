// b333ps_talk_test.mjs — b333ps simulator, stage 12: talking (b333ps/js/talk.js), and the two people Beeps buys from
// (shops.js): where they stand, and that every line of their trees can be reached and left. Node only.
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../..');
const imp = (f) => import(pathToFileURL(path.join(ROOT, f)).href);
const T = await imp('b333ps/js/talk.js'), SH = await imp('b333ps/js/shops.js'), IT = await imp('b333ps/js/items.js'), IV = await imp('b333ps/js/inventory.js'), DY = await imp('b333ps/js/day.js');
const RD = await imp('b333ps/js/roads.js'), CM = await imp('b333ps/js/citymap.js'), OR = await imp('b333ps/js/orders.js');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify;

// ---------------------------------------------------------------- the engine
{
	const log = [], tree = { who: 'Test', start: 'a', nodes: {
		a: { says: (c) => 'You have ' + c.n, choices: [{ text: 'More', to: 'a', does: (c) => { c.n++; log.push('more'); return 'One more'; } }, { text: 'Rich only', to: 'b', needs: (c) => (c.n >= 3 ? true : 'Need 3') }, { text: 'Bye' }] },
		b: { says: 'The back room.', choices: (c) => [{ text: 'Out', to: 'a' }, ...(c.n > 3 ? [{ text: 'Secret', to: 'c' }] : [])] },
		c: { says: 'The end of it.' },
	} };
	const ctx = { n: 1 }, t = T.makeTalk(tree, ctx);
	A(t.who === 'Test' && t.says() === 'You have 1' && J(t.choices()) === J([{ text: 'More', ok: true, why: '' }, { text: 'Rich only', ok: false, why: 'Need 3' }, { text: 'Bye', ok: true, why: '' }]), 'a talk says its line, and lists what can be said back: what needs something says what it needs');
	const no = t.pick(1), odd = t.pick(9);
	A(!no.ok && no.told === 'Need 3' && !no.done && t.at === 'a' && !odd.ok && ctx.n === 1, 'what cannot be picked is not, and says why; nothing happens');
	const m1 = t.pick(0), m2 = t.pick(0);
	A(m1.ok && m1.told === 'One more' && !m1.done && m2.ok && ctx.n === 3 && t.says() === 'You have 3' && t.choices()[1].ok && log.length === 2, 'a choice does its thing, tells of it, and the line is said afresh');
	const in1 = t.pick(1);
	A(in1.ok && t.at === 'b' && t.says() === 'The back room.' && t.choices().length === 1, 'a choice leads to its node; a node may make its choices as it goes');
	t.pick(0); t.pick(0); t.pick(1);
	A(t.at === 'b' && t.choices().length === 2 && t.pick(1).ok && t.at === 'c' && !t.done && t.choices().length === 0 && t.says() === 'The end of it.', 'a node with nothing to say back is its last word');
	t.end(); const bye = T.makeTalk(tree, { n: 1 }), left = bye.pick(2);
	A(t.done && t.says() === '' && !t.pick(0).ok && left.ok && left.done && bye.done && bye.choices().length === 0, 'a choice that leads nowhere ends the talk, and an ended talk says no more');
	A(T.checkTree(tree, { n: 9 }).length === 0, 'that tree is sound');
	const bad = { start: 'a', nodes: { a: { says: 'x', choices: [{ text: 'go', to: 'nope' }, { text: '', to: 'a' }] }, lost: { says: 'y' }, mute: { choices: [] } } }, probs = T.checkTree(bad, {});
	A(probs.some((p) => /nope/.test(p)) && probs.some((p) => /no words/.test(p)) && probs.some((p) => /^lost: nothing leads here/.test(p)) && J(T.checkTree({ start: 'z', nodes: {} })) === '["no start"]', 'a tree with a way to nowhere, a choice with no words or a node nothing leads to is caught', J(probs));
	const stuck = T.checkTree({ start: 'a', nodes: { a: { says: 'x', choices: [{ text: 'pay', to: 'a', needs: () => 'no' }] } } }, {});
	A(stuck.some((p) => /stuck/.test(p)), 'and so is a node he could be stuck at: every way on needs something');
}
// ---------------------------------------------------------------- where they stand
const R = RD.loadRoads(JSON.parse(fs.readFileSync(path.join(ROOT, 'b333ps/data/pawtucket.json'), 'utf8'))), plan = CM.planCity(R), P = OR.planPlaces(R, plan);
const shops = SH.planShops(plan, P);
{
	const far = (s) => Math.hypot(s.door.x - P.home.door.x, s.door.z - P.home.door.z), hw = shops.find((s) => s.id === 'hardware'), sd = shops.find((s) => s.id === 'seeds');
	A(shops.length === 3 && shops.some((s) => s.id === 'studio' && s.who === 'Sokin' && plan.buildings[s.b].kind === 'shop' && s.b !== hw.b) && hw && sd && hw.who === 'Gus' && sd.who === 'Ray-Ray' && hw.b !== sd.b && plan.buildings[hw.b].kind === 'shop' && plan.buildings[sd.b].kind === 'decker', 'two people to buy from: Gus at a shop, Ray-Ray on a triple-decker\'s steps');
	{ const sk = shops.find((s) => s.id === 'studio'); A(sk.sex === 'm' && sk.look.style === 'curls' && sk.look.eyes && sk.look.word && /^#[ef]/.test(sk.look.top) && sk.title === 'The Booth', 'the studio’s engineer is Sokin, made from the owner’s pictures of him (2026-12-08): long curls, a white top with a line of lettering on it', JSON.stringify(sk.look)); }
	A(shops.every((s) => far(s) >= SH.SHOP.NEAR[0] && far(s) <= SH.SHOP.NEAR[1] && s.b !== P.home.b && !P.restaurants.some((q) => q.b === s.b) && !plan.buildings[s.b].name), 'both a walk from home, and neither at home, at a restaurant or at a landmark', J(shops.map((s) => [s.id, Math.round(far(s))])));
	const again = SH.planShops(plan, P), moved = SH.planShops(plan, P, [hw.b, sd.b]);
	A(J(again.map((s) => s.b)) === J(shops.map((s) => s.b)) && moved.every((s) => s.b !== hw.b && s.b !== sd.b), 'the same every time; and never in a building someone lives in');
	const real = (await imp('b333ps/js/brands.js')), names = JSON.stringify(real);
	A(!names.includes('Bucket Hardware') && !names.includes('Ray-Ray'), 'the shop and both people are made up: neither is one of the real names');
}
// ---------------------------------------------------------------- their trees, and buying
{
	const mk = (cash, step) => { const st = { cash, inv: [], spent: 0 }; return { st, ctx: { wallet: () => st.cash - st.spent, step, spend(n) { if (st.cash - st.spent < n) return false; st.spent += n; return true; }, room: (id) => IV.room(st.inv, IV.INV.SLOTS, id), give(id, n) { const g = IV.add(st.inv, IV.INV.SLOTS, id, n); st.inv = g.hold; return n - g.left; } } }; };
	for (const s of shops) { const p = T.checkTree(SH.treeFor(s), mk(1e6, 23).ctx), p0 = T.checkTree(SH.treeFor(s), mk(0, 0).ctx); A(p.length === 0 && p0.length === 0, s.who + '\'s tree is sound, rich or broke: every line can be reached and left', J([p, p0])); }
	A(SH.treeFor(null) === null && SH.treeFor({ id: 'nope' }) === null, 'nobody else has a tree yet');
	// Gus: soil, a pot and a can; then bags
	const g = mk(40, 0), t = T.makeTalk(SH.treeFor(shops.find((s) => s.id === 'hardware')), g.ctx);
	t.pick(0); const said = t.says(), menu = t.choices().map((c) => c.text);
	A(/You have \$40/.test(said) && J(menu) === J(['Bag of soil · $6', 'Plant pot · $15', 'Watering can · $12', 'Something else']), 'Gus says what he has in the till and lists his growing gear with prices', J([said, menu]));
	const b1 = t.pick(0), b2 = t.pick(1), b3 = t.pick(2), b4 = t.pick(1);
	A(b1.told === 'Bought: Bag of soil' && b2.ok && b3.ok && g.st.spent === 33 && J(g.st.inv) === J([{ id: 'soil', n: 1 }, { id: 'pot', n: 1 }, { id: 'can', n: 1 }]) && !b4.ok && b4.told === 'Not enough money' && g.st.spent === 33 && t.at === 'grow', 'buying takes the money and gives the thing, and he stays at the counter; with $7 left a $15 pot is refused', J([g.st, b4]));
	t.pick(3); t.pick(1); const bags = t.pick(0);
	A(bags.ok && bags.told === 'Bought: 10 Baggies' && g.st.spent === 38 && IV.count(g.st.inv, 'baggie') === 10, 'baggies come ten at a time');
	// no room
	const full = mk(1000, 0); full.st.inv = Array.from({ length: 8 }, () => ({ id: 'can', n: 1 })); const tf = T.makeTalk(SH.treeFor(shops[0]), full.ctx); tf.pick(0);
	A(!tf.choices()[0].ok && tf.choices()[0].why === 'No room for it' && !tf.pick(0).ok && full.st.spent === 0, 'with his hands full nothing is sold, and nothing is paid');
	// Ray-Ray: only the strains his rank has opened
	const lo = mk(500, 0), hi = mk(500, 23), tl = T.makeTalk(SH.treeFor(shops.find((s) => s.id === 'seeds')), lo.ctx), th = T.makeTalk(SH.treeFor(shops.find((s) => s.id === 'seeds')), hi.ctx);
	tl.pick(0); th.pick(0);
	const open0 = IT.STRAINS.filter((s) => s.step === 0), listed = tl.choices().map((c) => c.text);
	A(listed.length === open0.length + 1 && open0.every((s) => listed.includes(s.name + ' seed · $' + SH.seedPrice(s))) && th.choices().length === IT.STRAINS.length + 1 && listed[listed.length - 1] === 'That\'s all', 'a new driver is offered the ' + open0.length + ' strains open to him; the top rank, all ' + IT.STRAINS.length, J(listed));
	const s1 = tl.pick(0);
	A(s1.ok && lo.st.inv.length === 1 && IT.itemOf(lo.st.inv[0].id).kind === 'seed' && lo.st.spent === SH.seedPrice(open0[0]) && SH.seedPrice(open0[0]) === Math.round(open0[0].base * 0.4), 'a seed is bought, at four tenths of what a bag of it sells for');
	tl.pick(listed.length - 1); tl.pick(1); const more = tl.says(); th.pick(th.choices().length - 1); th.pick(1);
	A(/Make .+ \d and we'll talk about /.test(more) && /whole menu/.test(th.says()), 'asked when he gets more, Ray-Ray names the next strain and the rank it wants; at the top there is no more', more);
}
// ---------------------------------------------------------------- what is spent comes off the day when he sleeps
{
	const save = { ...DY.freshSave(), cash: 100 }, sum = { total: 20, xp: 0, orders: 0 };
	A(DY.sleep(save, sum, [], {}, { inv: [], boot: [], spent: 33 }).cash === 87 && DY.sleep(save, sum, [], {}, { inv: [], boot: [] }).cash === 120 && DY.sleep(save, sum, [], {}, { inv: [], boot: [], spent: 999 }).cash === 0 && DY.sleep(save, sum, [], {}, { inv: [], boot: [], spent: -50 }).cash === 120, 'sleeping takes the day\'s shopping off his money (never below nothing, and a negative bill is not believed)');
}
{
	// the shops spread over each map (owner, 2026-12-07: "a bunch of shops spread out over the map")
	const ST = await imp('b333ps/js/store.js'), ctxOf = (cash) => ({ wallet: () => cash, step: cash ? 23 : 0, spend: (n) => cash >= n, room: () => (cash ? 99 : 0), give: (id, n) => n });
	for (const region of ['pawtucket', 'providence', 'eastprov']) {
		const R2 = RD.loadRoads(JSON.parse(fs.readFileSync(path.join(ROOT, 'b333ps/data/' + region + '.json'), 'utf8'))), plan2 = CM.planCity(R2), P2 = OR.planPlaces(R2, plan2), first = region === 'pawtucket' ? SH.planShops(plan2, P2) : [];
		const st = SH.planStores(plan2, P2, first.map((q) => q.b), region, first.map((q) => q.door)), again = SH.planStores(plan2, P2, first.map((q) => q.b), region, first.map((q) => q.door));
		const apart = Math.min(...st.flatMap((a, i) => [...st.filter((b, k) => k !== i), ...first, { door: P2.home.door }].map((b) => Math.hypot(a.door.x - b.door.x, a.door.z - b.door.z))));
		A(st.length === 5 && J(st.map((q) => q.kind)) === J(['variety', 'garden', 'hardware', 'variety', 'seeds']) && new Set(st.map((q) => q.b)).size === 5 && new Set(st.map((q) => q.title)).size === 5 && st.every((q) => q.id.startsWith('store:' + region + ':') && plan2.buildings[q.b].kind === (q.kind === 'seeds' ? 'decker' : 'shop') && !plan2.buildings[q.b].name && q.b !== P2.home.b && !P2.restaurants.some((x) => x.b === q.b) && !first.some((x) => x.b === q.b)) && apart > 250 && J(again.map((q) => q.b)) === J(st.map((q) => q.b)), region + ': five more shops (two variety stores, a garden supply, a hardware store, a seed seller), each in a building of its own and ' + Math.round(apart) + ' m or more from every other, the same every time', J(st.map((q) => [q.title, q.b])));
		// what each sells is what the phone sells on those shelves, at the same price; every line can be reached and left
		let ok = true, shown = '';
		for (const q of st) {
			const bought = new Map(), g = {}, ctx = { wallet: () => 1e6, spend: (n) => { g.last = n; return true; }, step: 23, room: () => 99, give: (id, n) => { bought.set(id, [n, g.last]); return n; } }, tree = SH.treeFor(q);
			for (const k of Object.keys(tree.nodes)) { const node = tree.nodes[k], list = typeof node.choices === 'function' ? node.choices(ctx) : node.choices; for (const c of list) if (c.does) c.does(ctx); }
			const want = ST.shelves({ ...DY.freshSave(), xp: 1e6 }, 1e6).filter((sh) => q.stock.includes(sh.id)).flatMap((sh) => sh.rows);
			if (T.checkTree(tree, ctxOf(1e6)).length || T.checkTree(tree, ctxOf(0)).length || bought.size !== want.length || want.some((r) => !bought.has(r.id) || bought.get(r.id)[0] !== r.n || bought.get(r.id)[1] !== r.price) || SH.treeFor(q) !== tree) { ok = false; shown += J([q.title, bought.size, want.length]); }
		}
		A(ok, region + ': each sells what the phone has on those shelves, in the same lots at the same price; every line of each can be reached and left', shown);
	}
	A(SH.planStores(plan, P, [], 'nowhere').length === 0, 'a map with no list has none');
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
