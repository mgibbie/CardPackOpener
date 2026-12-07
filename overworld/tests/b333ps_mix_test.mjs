// b333ps_mix_test.mjs — b333ps simulator: effects and mixing (b333ps/js/mix.js; Plans/B333PS_HUSTLE_PLAN.md stage 15).
// Things from a kitchen are stirred into a bag one at a time; each adds an effect and turns some into others, so the
// order matters; a customer pays more for a mixed bag, and more again for an effect they like. Node only.
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const imp = (f) => import(pathToFileURL(path.resolve(HERE, '../..', f)).href);
const MX = await imp('b333ps/js/mix.js'), IT = await imp('b333ps/js/items.js'), IV = await imp('b333ps/js/inventory.js'), DL = await imp('b333ps/js/deals.js'), SH = await imp('b333ps/js/shops.js'), T = await imp('b333ps/js/talk.js');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify, quarter = (n) => Math.round(n * 4) / 4;

{
	// the effects: twelve of ours, and none of them a name from the game this is after (owner: "none of its names")
	const THEIRS = ['Anti-Gravity', 'Athletic', 'Balding', 'Bright-Eyed', 'Calming', 'Calorie-Dense', 'Cyclopean', 'Disorienting', 'Electrifying', 'Energizing', 'Euphoric', 'Explosive', 'Focused', 'Foggy', 'Gingeritis', 'Glowing', 'Jennerising', 'Laxative', 'Long Faced', 'Munchies', 'Paranoia', 'Refreshing', 'Schizophrenic', 'Sedating', 'Seizure-Inducing', 'Shrinking', 'Slippery', 'Smelly', 'Sneaky', 'Spicy', 'Thought-Provoking', 'Toxic', 'Tropic Thunder', 'Zombifying'].map((s) => s.toLowerCase());
	const E = IT.EFFECTS;
	A(E.length === 12 && E.map((e) => e.id).join('') === 'abcdefghijkl' && new Set(E.map((e) => e.name)).size === 12 && E.every((e) => e.worth >= 0.05 && e.worth <= 0.3 && IT.effectOf(e.id) === e) && IT.effectOf('z') === null && !E.some((e) => THEIRS.includes(e.name.toLowerCase())), 'twelve effects of our own, each with a letter, a name and what it is worth', J(E.map((e) => e.name)));
	// the things to mix in: six, each a thing he can carry and Gus sells; what each does is pinned here
	const table = MX.MIXERS.map((m) => m.id + ':+' + IT.effectOf(m.adds).name + ' ' + Object.entries(m.turns).map(([a, b]) => IT.effectOf(a).name + '>' + IT.effectOf(b).name).join(' '));
	A(J(table) === J(['syrup:+Wired Sleepy>Locked In Mellow>Chatty Cozy>Dreamy', 'hotsauce:+Bold Hungry>Zooted Zesty>Giggly Mellow>Wired', 'clamcake:+Hungry Bold>Cozy Wired>Sleepy Giggly>Chatty', 'lemonade:+Zesty Chatty>Giggly Hungry>Mellow Sleepy>Dreamy', 'honey:+Mellow Wired>Locked In Bold>Dreamy Zesty>Cozy', 'johnny:+Cozy Hungry>Sleepy Chatty>Mellow Locked In>Zooted']), 'the table: what each of the six adds, and what it turns into what', J(table));
	const THEIR_MIXERS = ['cuke', 'banana', 'paracetamol', 'donut', 'viagra', 'mouth wash', 'flu medicine', 'gasoline', 'energy drink', 'motor oil', 'mega bean', 'chili', 'battery', 'iodine', 'addy', 'horse semen'];
	A(MX.MIXERS.every((m) => { const it = IT.itemOf(m.id); return it && it.kind === 'mixer' && it.stack === 10 && SH.SHOP.PRICE[m.id] > 0 && !THEIR_MIXERS.includes(it.name.toLowerCase()) && !Object.keys(m.turns).includes(m.adds) && MX.mixerOf(m.id) === m; }) && MX.mixerOf('soil') === null, 'each is a thing he can carry (ten to a slot) with a price, and none is the other game\'s ingredient');
	const gus = SH.treeFor({ id: 'hardware' }), st = { cash: 100, inv: [] }, ctx = { wallet: () => st.cash, spend: (n) => (st.cash >= n ? ((st.cash -= n), true) : false), step: 0, room: (id) => IV.room(st.inv, IV.INV.SLOTS, id), give: (id, n) => { const g = IV.add(st.inv, IV.INV.SLOTS, id, n); st.inv = g.hold; return n - g.left; } };
	const talk = T.makeTalk(gus, ctx); talk.pick(talk.choices().findIndex((c) => c.text === 'The snack shelf'));
	const shelf = talk.choices().map((c) => c.text); talk.pick(0);
	A(shelf.length === 7 && shelf[0] === 'Coffee syrup · $4' && shelf[6] === 'Something else' && IV.count(st.inv, 'syrup') === 1 && st.cash === 96 && T.checkTree(gus, ctx).length === 0, 'Gus has a snack shelf: the six, one at a time', J([shelf, st]));
}
{
	// a mixed bag is a thing: its effects are in its id, in order, each once, four at most
	const it = IT.itemOf('bag:ogkush:2:ac'), plain = IT.itemOf('bag:ogkush:2');
	A(it && it.kind === 'product' && it.fx === 'ac' && it.strain === 'ogkush' && it.quality === 2 && it.name === 'OG Kush, a bag (Good) · Mellow, Locked In' && plain.fx === '' && plain.name === 'OG Kush, a bag (Good)', 'a mixed bag says what is in it; an unmixed one is as it was', J([it, plain]));
	const bad = ['bag:ogkush:2:ca', 'bag:ogkush:2:aa', 'bag:ogkush:2:abcde', 'bag:ogkush:2:', 'bag:ogkush:2:z', 'bag:ogkush:2:A', 'jar:ogkush:2:a', 'bud:ogkush:2:a', 'seed:ogkush:a', 'bag:ogkush:2:a:b'].filter((id) => IT.itemOf(id) !== null);
	A(bad.length === 0 && J(IV.readHold([{ id: 'bag:ogkush:2:ac', n: 3 }, { id: 'bag:ogkush:2:ca', n: 3 }, { id: 'honey', n: 99 }], 8)) === J([{ id: 'bag:ogkush:2:ac', n: 3 }, { id: 'honey', n: 10 }]), 'effects out of order, twice, too many, or on a jar are no thing at all; a save keeps a mixed bag and what is to mix in', J(bad));
}
{
	// one thing mixed in
	A(J(IT.STRAINS.slice(0, 7).map((s) => IT.effectOf(MX.baseOf(s.id)).name)) === J(['Giggly', 'Zooted', 'Bold', 'Sleepy', 'Zesty', 'Locked In', 'Wired']) && IT.STRAINS.every((s) => IT.effectOf(MX.baseOf(s.id))) && MX.baseOf('nothing') === '' && J(MX.effectsOf('bag:ogkush:2')) === J(['h']) && J(MX.effectsOf('bag:ogkush:2:ac')) === J(['a', 'c']) && MX.effectsOf('jar:ogkush:2').length === 0 && MX.effectsOf('soil').length === 0, 'every strain has an effect of its own in it; a mixed bag has what its id says');
	A(MX.mixOne('bag:bucket:2', 'hotsauce') === 'bag:bucket:2:bl' && MX.mixOne('bag:gdp:1', 'honey') === 'bag:gdp:1:ak' && MX.mixOne('bag:ogkush:2', 'honey') === 'bag:ogkush:2:ac', 'a thing mixed in adds its effect to the strain\'s own, and turns what it turns (honey makes Wired Locked In)');
	const ab = MX.mixOne(MX.mixOne('bag:ogkush:2', 'honey'), 'syrup'), ba = MX.mixOne(MX.mixOne('bag:ogkush:2', 'syrup'), 'honey');
	A(ab === 'bag:ogkush:2:cfh' && ba === 'bag:ogkush:2:ac' && MX.sayFx(MX.effectsOf(ab)) === 'Locked In, Chatty, Wired', 'the order matters: honey then syrup is not syrup then honey', J([ab, ba]));
	const full = 'bag:bucket:2:bhkl';
	A(MX.mixOne(full, 'johnny') === null && MX.mixOne(full, 'honey') === 'bag:bucket:2:abck' && MX.mixOne('bag:bucket:2', 'soil') === null && MX.mixOne('jar:bucket:2', 'honey') === null && MX.mixOne('soil', 'honey') === null && MX.mixOne('bag:ogkush:2:h', 'syrup') === null, 'four effects is a full bag: a thing that turns nothing in it is not wasted on it, one that does still works (and two that turn to the same leave room)', J([MX.mixOne(full, 'johnny'), MX.mixOne(full, 'honey')]));
	// everything that can be made is a thing
	const seen = new Set(); let stack = IT.STRAINS.map((s) => 'bag:' + s.id + ':3'), worst = '';
	while (stack.length) { const id = stack.pop(); if (seen.has(id)) continue; seen.add(id); if (!IT.itemOf(id) || id.length > 40 || MX.effectsOf(id).length > MX.MIX.MOST) worst = id; for (const m of MX.MIXERS) { const to = MX.mixOne(id, m.id); if (to && !seen.has(to)) stack.push(to); } }
	const best = Math.max(...[...seen].map((id) => MX.worthOf(id)));
	A(worst === '' && seen.size > 500 && best > 0.8 && best <= 1.2, 'every bag that mixing can reach (' + seen.size + ') is a thing with four effects at most; the best of them sells for ' + Math.round(best * 100) + '% more', J([worst, seen.size, best]));
}
{
	// in his hands: as many as he has of both
	const hold = [{ id: 'bag:gdp:2', n: 3 }, { id: 'honey', n: 2 }, { id: 'soil', n: 1 }], was = J(hold), got = MX.mixIn(hold, 8, 'bag:gdp:2', 'honey');
	A(got.ok && got.made === 2 && got.said === 'Mixed 2: Mellow, Dreamy' && IV.count(got.hold, 'bag:gdp:2') === 1 && IV.count(got.hold, 'bag:gdp:2:ak') === 2 && IV.count(got.hold, 'honey') === 0 && J(hold) === was, 'three bags and two of honey: two are mixed, one bag is left, and the hold he had is not changed', J(got));
	const one = MX.mixIn(hold, 8, 'bag:gdp:2', 'honey', 1), none = MX.mixIn(hold, 8, 'bag:gdp:2', 'syrup'), notBag = MX.mixIn(hold, 8, 'soil', 'honey'), noBag = MX.mixIn(hold, 8, 'bag:ogkush:2', 'honey'), tight = MX.mixIn([{ id: 'bag:gdp:2', n: 20 }, { id: 'honey', n: 2 }], 2, 'bag:gdp:2', 'honey', 1);
	A(one.ok && one.made === 1 && IV.count(one.hold, 'honey') === 1 && !none.ok && none.why === 'You have no coffee syrup' && none.hold === hold && !notBag.ok && !noBag.ok && noBag.why === 'You have none of it' && !tight.ok && tight.why === 'No room for it', 'one at a time if asked; with nothing to mix in, nothing to mix, or no room for what it makes, nothing happens', J([one.made, none.why, notBag.why, noBag.why, tight.why]));
}
{
	// what it is worth, and to whom
	A(MX.worthOf('bag:gdp:2') === 0 && MX.worthOf('bag:gdp:2:ak') === 0.36 && MX.worthOf('bag:gdp:2:ak', ['k']) === 0.62 && MX.worthOf('bag:gdp:2:ak', ['a', 'k']) === 0.72 && MX.worthOf('jar:gdp:2') === 0 && MX.worthOf('soil') === 0, 'an unmixed bag is worth what it was; a mixed one, the sum of what is in it, and an effect the buyer likes counts twice');
	const tastes = Array.from({ length: 60 }, (_, id) => DL.tasteOf({ id }));
	A(tastes.every((t) => t.fx.length === 2 && t.fx[0] !== t.fx[1] && t.fx.every((e) => IT.effectOf(e))) && new Set(tastes.map((t) => t.fx.join(''))).size > 20 && J(DL.tasteOf({ id: 7 })) === J(DL.tasteOf({ id: 7 })), 'everyone likes two effects, the same two every time');
	// at the door: the agreed money, and the mix on top
	const who = tastes.findIndex((t) => t.prospect), likes = tastes[who].fx, mk = () => ({ cust: { [who]: 1 }, open: [{ id: 1, who, strain: 'gdp', n: 2, min: 0, pay: 80, left: 999, on: true, countered: false }], wait: 1, n: 1 });
	const plain = DL.handOver(mk(), { id: 1 }, [{ id: 'bag:gdp:2', n: 2 }]), mixed = DL.handOver(mk(), { id: 1 }, [{ id: 'bag:gdp:2:ak', n: 2 }]), lovedId = 'bag:gdp:2:' + [likes[0], 'k'].filter((e, i, l) => l.indexOf(e) === i).sort().join(''), loved = DL.handOver(mk(), { id: 1 }, [{ id: lovedId, n: 2 }]);
	const price = DL.priceOf('gdp', 2);
	A(plain.ok && plain.pay === 80 && plain.extra === 0 && plain.loved.length === 0 && mixed.ok && mixed.extra === quarter(price * MX.worthOf('bag:gdp:2:ak', likes) * 2) && mixed.pay === 80 + mixed.extra && mixed.extra >= quarter(price * 0.36 * 2) && mixed.hold.length === 0, 'unmixed bags pay what was agreed; mixed ones pay that and what the mix is worth, for each bag', J([plain.pay, mixed.pay, mixed.extra]));
	A(loved.ok && loved.loved.includes(IT.effectOf(likes[0]).name) && loved.extra === quarter(price * MX.worthOf(lovedId, likes) * 2) && MX.worthOf(lovedId, likes) > MX.worthOf(lovedId), 'an effect they like in it pays twice, and they say which', J([lovedId, loved.extra, loved.loved]));
	const both = DL.fits({ strain: 'gdp', n: 2, min: 0 }, [{ id: 'bag:gdp:2', n: 2 }, { id: 'bag:gdp:2:ak', n: 1 }, { id: 'bag:gdp:2:k', n: 1 }]);
	A(J(both) === J([{ id: 'bag:gdp:2:ak', n: 1 }, { id: 'bag:gdp:2:k', n: 1 }]), 'of bags alike, the better mixed are handed over first (the mixing is what is paid for)', J(both));
	// a sample with something in it they like is taken a grade worse
	const picky = tastes.findIndex((t) => t.prospect && t.standard >= 1), t = tastes[picky], low = t.standard - 1, d1 = { cust: {}, open: [], wait: 1, n: 0 }, d2 = { cust: {}, open: [], wait: 1, n: 0 };
	const no = DL.sample(d1, { id: picky }, 'bag:ogkush:' + low), yes = DL.sample(d2, { id: picky }, 'bag:ogkush:' + low + ':' + t.fx[0]);
	A(no.ok && !no.won && yes.ok && yes.won && /^Ooh\. /.test(yes.said) && yes.said.includes(IT.effectOf(t.fx[0]).name) && d2.cust[picky] === 0, 'a sample a grade under their standard is turned down, unless something they like is mixed into it', J([no.said, yes.said]));
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
