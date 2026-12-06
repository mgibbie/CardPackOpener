// b333ps_inventory_test.mjs — b333ps simulator, stage 11: what there is to carry (b333ps/js/items.js), the rules of
// carrying it (inventory.js), and that a save keeps it (day.js). Node only.
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const imp = (f) => import(pathToFileURL(path.resolve(HERE, '../..', f)).href);
const IT = await imp('b333ps/js/items.js'), IV = await imp('b333ps/js/inventory.js'), DY = await imp('b333ps/js/day.js');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify;

{
	const S = IT.STRAINS, ids = new Set(S.map((s) => s.id)), names = new Set(S.map((s) => s.name));
	A(S.length >= 20 && ids.size === S.length && names.size === S.length && S.every((s) => s.local !== s.classic && s.base >= 30 && s.step >= 0 && s.step <= 23 && /^[a-z0-9]{2,12}$/.test(s.id)), S.length + ' strains, each its own, each one of ours or a classic, each opening at a rank there is');
	A(S.filter((s) => s.local).length === 6 && ['OG Kush', 'Sour Diesel', 'Green Crack', 'Granddaddy Purple', 'Blue Dream', 'Northern Lights'].every((n) => names.has(n)) && ['Bucket Haze', 'Quahog Purple', 'Coffee Milk'].every((n) => names.has(n)), 'six of Rhode Island\'s own, and the classics by their real names (owner, 2026-12-06)');
	A(S.filter((s) => s.step === 0).length >= 2 && S.some((s) => s.step === 0 && s.local) && S.some((s) => s.step === 0 && s.classic), 'a new save can grow one of ours and one classic from the start');
}
{
	const soil = IT.itemOf('soil'), seed = IT.itemOf('seed:ogkush'), bud = IT.itemOf('bud:quahog:2'), jar = IT.itemOf('jar:gg4:3'), empty = IT.itemOf('jar');
	A(soil.name === 'Bag of soil' && soil.stack === 5 && seed.name === 'OG Kush seed' && seed.stack === 10 && seed.strain === 'ogkush' && bud.name === 'Quahog Purple buds (Good)' && bud.quality === 2 && jar.name === 'GG4, a jar (Top)' && jar.kind === 'product' && empty.name === 'Jars' && empty.kind === 'pack', 'things have names: gear, a seed of a strain, buds of a quality, a packed jar; and an empty jar is not a full one', J([seed, bud, jar, empty]));
	const bad = ['', 'x', 'seed', 'seed:', 'seed:nope', 'seed:ogkush:1', 'bud:ogkush', 'bud:ogkush:4', 'bud:ogkush:-1', 'bag:ogkush:1:1', 'jar:gg4', '__proto__', 'constructor', 'toString:ogkush:1', null, 5, {}, 'a'.repeat(60)];
	A(bad.every((id) => IT.itemOf(id) === null), 'what is not a thing is nothing (a made-up id, a strain there is not, a quality there is not)', J(bad.filter((id) => IT.itemOf(id) !== null)));
}
{
	// carrying: stacks fill before a new slot is taken; what does not fit is left over; nothing is changed in place
	const none = [], a = IV.add(none, 8, 'seed:ogkush', 23);
	A(none.length === 0 && J(a.hold) === J([{ id: 'seed:ogkush', n: 10 }, { id: 'seed:ogkush', n: 10 }, { id: 'seed:ogkush', n: 3 }]) && a.left === 0 && IV.count(a.hold, 'seed:ogkush') === 23, '23 seeds are two stacks of ten and one of three', J(a));
	const b = IV.add(a.hold, 8, 'seed:ogkush', 5), full = IV.add([], 2, 'can', 5);
	A(J(b.hold.map((s) => s.n)) === '[10,10,8]' && J(a.hold.map((s) => s.n)) === '[10,10,3]' && full.hold.length === 2 && full.left === 3, 'more of it tops up the stack with room; with no slot left, the rest is left over (' + full.left + ' watering cans)');
	A(IV.room(a.hold, 8, 'seed:ogkush') === 7 + 5 * 10 && IV.room(a.hold, 3, 'soil') === 0 && IV.room([], 8, 'nope') === 0 && IV.add([], 8, 'nope', 3).left === 3 && IV.add([], 8, 'soil', -2).left === 0, 'room is what the stacks and the empty slots would take; a thing there is not fits nowhere');
	const t = IV.take(a.hold, 'seed:ogkush', 12), all = IV.take(a.hold, 'seed:ogkush', 99);
	A(t.got === 12 && J(t.hold.map((s) => s.n)) === '[10,1]' && all.got === 23 && all.hold.length === 0 && IV.take(a.hold, 'soil', 1).got === 0, 'taking comes off the last stack first, and an emptied slot is free again', J(t));
}
{
	// between him and the boot
	const inv = [{ id: 'soil', n: 5 }, { id: 'seed:gdp', n: 4 }], boot = [{ id: 'seed:gdp', n: 8 }];
	const m = IV.move(inv, boot, 12, 1);
	A(m.moved === 4 && J(m.from) === J([{ id: 'soil', n: 5 }]) && J(m.to) === J([{ id: 'seed:gdp', n: 10 }, { id: 'seed:gdp', n: 2 }]) && inv.length === 2 && boot[0].n === 8, 'a stack moved to the boot joins what is there');
	const tight = IV.move(inv, [{ id: 'seed:gdp', n: 8 }], 1, 1), none = IV.move(inv, [{ id: 'can', n: 1 }], 1, 0), some = IV.move(inv, [], 12, 0, 2), off = IV.move(inv, boot, 12, 7);
	A(tight.moved === 2 && tight.from[1].n === 2 && none.moved === 0 && none.from.length === 2 && some.moved === 2 && some.from[0].n === 3 && off.moved === 0, 'only what fits moves, and the rest stays where it was; a full boot takes nothing');
	const d = IV.drop(inv, 0);
	A(J(d.dropped) === J({ id: 'soil', n: 5 }) && d.hold.length === 1 && inv.length === 2 && IV.drop(inv, 9).dropped === null, 'what is dropped is gone from the hold');
}
{
	// reading a hold back: only real things, a stack at most in a slot, no more slots than there are
	const raw = [{ id: 'seed:ogkush', n: 99 }, { id: 'nope', n: 1 }, { id: 'soil', n: 0 }, { id: 'soil', n: 1.5 }, null, 'x', { id: 'jar', n: 2 }, ...Array.from({ length: 20 }, () => ({ id: 'can', n: 1 }))];
	const h = IV.readHold(raw, 8);
	A(h.length === 8 && J(h[0]) === J({ id: 'seed:ogkush', n: 10 }) && J(h[1]) === J({ id: 'jar', n: 2 }) && h.slice(2).every((s) => s.id === 'can' && s.n === 1) && IV.readHold('x', 8).length === 0 && IV.readHold(null, 8).length === 0, 'a hold read back is cleaned: no made-up things, no overfull stacks, no more than its slots', J(h));
}
{
	// the save: an old one has an empty backpack and boot; a new one keeps them; sleeping keeps what he has at the day's end
	const old = { v: 1, day: 3, cash: 12.5, xp: 40, delivered: 6, stars: [5, 4], owned: ['hatch'], ride: 'hatch', gear: [] }, read = DY.readSave(old);
	A(read && read.day === 3 && read.cash === 12.5 && J(read.inv) === '[]' && J(read.boot) === '[]' && J(DY.freshSave().inv) === '[]', 'a save from before the backpack is read as it was, with nothing in the backpack or the boot');
	const kept = DY.loadSave(J({ ...old, inv: [{ id: 'seed:bucket', n: 3 }, { id: 'hax', n: 9 }], boot: Array.from({ length: 30 }, () => ({ id: 'soil', n: 5 })) }));
	A(J(kept.inv) === J([{ id: 'seed:bucket', n: 3 }]) && kept.boot.length === IV.INV.BOOT && IV.INV.SLOTS === 8 && IV.INV.BOOT === 12, 'a save keeps what he carries (8 slots) and what is in the boot (12), cleaned as it is read');
	const sum = { total: 10, xp: 5, orders: 1 }, bag = IV.makeBag(kept); bag.inv = IV.add(bag.inv, 8, 'baggie', 4).hold;
	const next = DY.sleep(kept, sum, [5], {}, bag.out()), same = DY.sleep(kept, sum, [5], {});
	A(next.day === 4 && J(next.inv) === J([{ id: 'seed:bucket', n: 3 }, { id: 'baggie', n: 4 }]) && next.boot.length === 12 && J(same.inv) === J(kept.inv) && J(kept.inv) === J([{ id: 'seed:bucket', n: 3 }]), 'sleeping saves what he has at the day\'s end, and the save before it is not touched', J(next.inv));
	const G = await imp('b333ps/js/garage.js'), rich = { ...kept, cash: 5000, xp: 1e5 }, bought = G.buy(rich, G.ALL ? G.ALL[0].id : 'board');
	A(bought.ok && J(bought.save.inv) === J(kept.inv) && bought.save.boot.length === 12, 'buying in the garage leaves the backpack and the boot alone');
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
