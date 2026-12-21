// rainbowpets_collection_test.mjs — the cards a painter owns (rainbowpets/js/collection.js). Owner, 2026-12-10: packs of
// 3 cards for 100 stars, each card a Pet in a finish (Plain / Glossy / Rainbow, looks only); a second copy counts up, an extra sells for stars, 3 copies fuse into the next finish; and
// ownership is on the account (the server keeps the one BOOK and is the only one to change it: server/rpcol.mjs).
// Here, the rules of the book alone (no page, no server):
//   * NO PET IS LOCKED BEHIND PACKS (owner, 2026-12-13: "No cards in rainbow pets should be locked behind the packs we
//     should start with all cards"; before, a painter had 6 starters and the other 6 came from packs): a new painter,
//     and a guest, owns a Plain card of every Pet in the game, so any team can be played before a pack is opened;
//   * a pack is 3 cards of Pets in the game; over many packs the finishes come at their odds;
//   * A PACK NEVER PAYS FOR ITSELF: the best pack there can be, sold the best way (fused or not), is worth less than a
//     pack costs; selling keeps the last copy of a card and counts the stars owed; fusing takes 3 and gives 1;
//   * a book is made safe when it is read: only real cards, whole counts, nothing else.
// The server's keeping of it: rainbowpets_col_server_test. On a page: rainbowpets_ui_test.
// Pure: node only.   node overworld/tests/rainbowpets_collection_test.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
const imp = (f) => import(pathToFileURL(path.join(ROOT, f)).href);
const C = await imp('rainbowpets/js/collection.js'), R = await imp('rainbowpets/js/rules.js');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + JSON.stringify(extra).slice(0, 500) : '')); } };
const J = JSON.stringify;
const rng = (seed) => { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
const IDS = R.ROSTER.map((p) => p.id);

// ---------- a new painter
{
	const B = C.empty(), n = C.counts(B);
	A(C.PACK_COST === 100 && C.PACK_SIZE === 3 && C.FINISHES.join() === 'Plain,Foil,Holo,Polychrome' && C.FUSE === 3, 'a pack is 100 stars and 3 cards; the finishes are Plain, Foil, Holo and Polychrome; 3 copies fuse');
	A(J(C.STARTERS) === J(IDS) && IDS.length === R.ROSTER.length && IDS.length >= 12 && J(Object.keys(n).sort()) === J(IDS.map((id) => id + ':0').sort()) && Object.values(n).every((v) => v === 1), 'a new painter owns every Pet in the game, 1 Plain card of each (none is locked behind packs)', n);
	A(C.ownedPets(B).length === IDS.length && IDS.every((id) => C.owns(B, id)) && C.freePack(B) && C.packsOpened(B) === 0, 'that is before any pack is opened; their free pack is waiting');
	const pr = C.progress(B, R.ROSTER);
	// (the roster grows as the maker's cards are built: 12, then 17 from rules rev 10)
	const N = IDS.length;
	A(pr.pets === N && pr.ofPets === N && pr.cards === N && pr.ofCards === N * 4, `the collection is the ${N} Pets of the game and ${N * 4} cards; a new painter has all ${N} Pets and ${N} of the cards (Foil, Holo and Polychrome are what packs are for)`, pr);
	{
		// every team of 6 there is can be played by a painter who has opened nothing: here the 6 that used to come from packs
		const late = ['p11', 'p12', 'p13', 'p18', 'p26', 'p41'];
		A(late.every((id) => IDS.includes(id) && C.owns(B, id)) && R.newMatch({ seed: 'start', seats: [{ pets: late.slice() }, { pets: IDS.slice(0, 6), cpu: 'easy' }] }) !== null, 'the 6 Pets that came only from packs before are a team a new painter can play at once');
	}
	A(J(C.counts(null)) === J(n) && J(C.counts('rubbish')) === J(n) && C.same(C.empty(), {}), 'no book at all (a guest, an account not heard from) is every Pet too');
}
// ---------- packs
{
	const rnd = rng(77);
	let B = C.empty(), bad = 0;
	const packs = 6;
	for (let k = 0; k < packs; k++) {
		const cards = C.rollPack(B, R.ROSTER, rnd);
		if (cards.length !== 3 || cards.some((c) => !IDS.includes(c.id) || !C.FIN_IDS.includes(c.f))) bad++;
		B = C.addPack(B, cards, k === 0);
	}
	A(bad === 0 && C.ownedPets(B).length === IDS.length, 'a pack is 3 cards, each a Pet in the game in a finish; opening packs never changes which Pets can be played (all of them, before and after)');
	A(!C.freePack(B) && C.packsOpened(B) === packs && C.clean(B).paid === packs - 1, 'the free pack is taken once; packs opened and packs paid for are counted apart', C.clean(B));
	const total = Object.values(C.counts(B)).reduce((a, v) => a + v, 0);
	A(total === IDS.length + packs * 3, `every card of every pack is in the book (the ${IDS.length} a painter starts with + 3 a pack)`, total);
	{
		// a book from before 2026-12-13 (its Narbubble came from a pack while she was locked) is read unchanged: nothing is lost
		const old = { g: { 'p11:0': 1, 'p12:1': 1, 'p10:0': 1 }, l: {}, packs: 1, paid: 0, free: true, sold: 0 };
		A(C.count(old, 'p11', 0) === 2 && C.count(old, 'p12', 1) === 1 && C.count(old, 'p12', 0) === 1 && C.count(old, 'p10', 0) === 2 && C.canSell(old, 'p11', 0), 'a book from before the change keeps every card it had: a Pet it got from a pack while she was locked now has 1 more Plain copy (an extra, to sell or fuse)');
	}
	const seen = C.FINISHES.map(() => 0); const pets = new Set(); const r2 = rng(2026);
	for (let i = 0; i < 4000; i++) for (const c of C.rollPack(B, R.ROSTER, r2)) { seen[c.f]++; pets.add(c.id); }
	const pct = seen.map((v) => +(v / 120).toFixed(1));
	A(J(C.FINISHES) === J(['Plain', 'Foil', 'Holo', 'Polychrome']) && J(C.ODDS) === J([75, 17, 6, 2]) && J(C.SELL) === J([3, 10, 20, 40]), "the finishes (the owner, 2026-12-21: Plain, Foil, Holo, Polychrome), their odds (75 / 17 / 6 / 2 in 100) and what an extra sells for (3 / 10 / 20 / 40 stars)");
	A(C.ODDS.reduce((a, v) => a + v, 0) === 100 && Math.abs(pct[0] - C.ODDS[0]) < 2 && Math.abs(pct[1] - C.ODDS[1]) < 2 && Math.abs(pct[2] - C.ODDS[2]) < 1 && Math.abs(pct[3] - C.ODDS[3]) < 1 && pets.size === IDS.length, 'over 4000 packs the finishes come at their odds, and every Pet turns up', pct);
	A(J(C.rollPack(B, R.ROSTER, rng(5))) === J(C.rollPack(B, R.ROSTER, rng(5))) && J(C.rollPack(B, R.ROSTER, () => 0.999999)) === J([{ id: IDS[IDS.length - 1], f: 3 }, { id: IDS[IDS.length - 1], f: 3 }, { id: IDS[IDS.length - 1], f: 3 }]), 'a pack is rolled only from the randomness it is handed (the edge of it too: 3 Polychromes)');
}
// ---------- a pack never pays for itself
{
	const best = [{ id: 'p1', f: 3 }, { id: 'p1', f: 3 }, { id: 'p1', f: 3 }];
	const F = C.FIN_IDS, all = []; for (const a of F) for (const b of F) for (const c of F) all.push([{ id: 'p1', f: a }, { id: 'p1', f: b }, { id: 'p1', f: c }]);
	const top = Math.max(...all.map(C.worth)), pBest = (C.ODDS[3] / 100) ** 3;
	// (the owner's prices, 2026-12-21: 3 Polychromes sell for 120, more than the pack; such a pack is 1 in 125,000)
	A(C.SELL.every((v, i) => v > 0 && (!i || v > C.SELL[i - 1])) && C.worth(best) === 120 && top === 120 && pBest <= 1 / 100000, 'the best pack there can be (3 Polychromes) sells for 120 stars; it is 1 pack in 125,000', { sell: C.SELL, top });
	A(F.slice(1).every((f) => C.SELL[f] <= C.SELL[f - 1] * C.FUSE + 1) && C.worth([{ id: 'p1', f: 0 }]) <= C.SELL[1] / C.FUSE + 0.01, 'fusing does not make stars: 3 copies are worth as much as the 1 card they fuse into, at every step', [C.worth([{ id: 'p1', f: 0 }]), C.worth([{ id: 'p1', f: 1 }])]);
	const ev = C.PACK_SIZE * C.ODDS.reduce((a, o, f) => a + (o / 100) * C.worth([{ id: 'p1', f }]), 0);
	A(ev < C.PACK_COST / 4, 'and the average pack is worth ' + ev.toFixed(1) + ' stars: stars cannot be made by opening packs', ev);
}
// ---------- selling and fusing
{
	let B = C.empty();
	A(C.sell(B, 'p10', 0) === null && !C.canSell(B, 'p10', 0) && C.sell(B, 'p11', 0) === null && C.sell(B, 'p11', 1) === null, 'the last copy of a card is not sold (nor a finish not owned: a Foil Narbubble before one is opened)');
	B = C.addPack(B, [{ id: 'p10', f: 0 }, { id: 'p10', f: 0 }, { id: 'p11', f: 1 }]);
	A(C.count(B, 'p10', 0) === 3 && C.count(B, 'p11', 1) === 1 && C.owns(B, 'p11') && J(C.finishesOf(B, 'p11')) === '[0,1]', 'second copies count up: 3 Plain Sunsets, and Narbubble now has a Foil card beside her Plain one');
	const s = C.sell(B, 'p10', 0);
	A(s && s.stars === C.SELL[0] && C.count(s.book, 'p10', 0) === 2 && s.book.sold === C.SELL[0] && C.count(B, 'p10', 0) === 3 && C.clean(B).sold === 0, 'an extra copy sells for its finish\'s stars, leaves the book, and the stars owed are counted in it (the book handed in is not changed)');
	const s2 = C.sell(s.book, 'p10', 0);
	A(s2.book.sold === 6 && C.sell(s2.book, 'p10', 0) === null, 'a second sale adds to the stars owed; the last copy stays');
	A(C.canFuse(B, 'p10', 0) && !C.canFuse(s.book, 'p10', 0) && C.fuse(s.book, 'p10', 0) === null, '3 copies can be fused; 2 cannot');
	const F = C.fuse(B, 'p10', 0);
	A(F && C.count(F, 'p10', 0) === 0 && C.count(F, 'p10', 1) === 1 && C.owns(F, 'p10') && J(C.finishesOf(F, 'p10')) === '[1]' && F.sold === 0, '3 Plain Sunsets fuse into 1 Foil Sunset (she is still owned, and can still be played); no stars come of it');
	let G = F; for (let i = 0; i < 2; i++) G = C.addPack(G, [{ id: 'p10', f: 1 }, { id: 'p12', f: 0 }, { id: 'p12', f: 0 }]);
	const H = C.fuse(G, 'p10', 1);
	A(H && C.count(H, 'p10', 2) === 1 && C.count(H, 'p10', 1) === 0, '3 Foil fuse into 1 Holo');
	const Hh = C.fuse(C.addPack(H, [{ id: 'p10', f: 2 }, { id: 'p10', f: 2 }, { id: 'p12', f: 0 }]), 'p10', 2);
	A(Hh && C.count(Hh, 'p10', 3) === 1 && C.count(Hh, 'p10', 2) === 0 && !C.canFuse(C.addPack(Hh, [{ id: 'p10', f: 3 }, { id: 'p10', f: 3 }, { id: 'p10', f: 3 }]), 'p10', 3), '3 Holo fuse into 1 Polychrome; a Polychrome is the last finish (it does not fuse)');
}
// ---------- made safe when read
{
	const dirty = C.clean({ g: { 'p10:0': -5, 'p999999:0': 3, 'p11:7': 2, 'p12:1': 2.9, 'p13:2': '4', x: 1 }, l: 'nope', packs: 1e12, paid: -2, free: 'yes', sold: 7.8, pend: 3, extra: 1 });
	A(J(dirty) === J({ fv: 2, g: { 'p12:1': 2, 'p13:3': 4 }, l: {}, packs: 1e6, paid: 0, free: true, sold: 7 }), 'a book is made safe when it is read: bad cards and bad counts are dropped, counts are whole and capped, nothing else is kept (and an old one is read in the 4 finishes)', dirty);
	// THE 4 FINISHES (the owner, 2026-12-21): a book from before (no fv) had Plain, Glossy, Rainbow. Its Glossy is Foil, and
	// its Rainbow is Polychrome (the rarest stays the rarest); a book written since keeps its Holo as Holo
	const old = { g: { 'p1:0': 1, 'p1:1': 2, 'p1:2': 1, 'p3:2': 4 }, l: { 'p3:2': 1 }, packs: 3, paid: 2, free: true, sold: 30 }, up = C.clean(old);
	A(C.count(up, 'p1', 1) === 2 && C.count(up, 'p1', 3) === 1 && C.count(up, 'p1', 2) === 0 && C.count(up, 'p3', 3) === 3 && up.fv === 2 && up.sold === 30, 'an old book: its Glossy cards are Foil, its Rainbows are Polychrome (sold and lost ones too); nothing is lost', up);
	A(J(C.clean(up)) === J(up) && C.count(C.clean({ fv: 2, g: { 'p1:2': 1 } }), 'p1', 2) === 1 && C.count(C.clean({ fv: 2, g: { 'p1:2': 1 } }), 'p1', 3) === 0, 'read again it is the same (Holo stays Holo in a book of the 4 finishes)');
	A(C.count({ l: { 'p10:0': 50 } }, 'p10', 0) === 0 && !C.owns({ l: { 'p10:0': 50 } }, 'p10'), 'a count never goes under 0');
	A(C.same({ g: { 'p11:0': 1 }, packs: 1 }, { packs: 1, g: { 'p11:0': 1 }, l: {} }) && !C.same({ g: { 'p11:0': 1 } }, { g: { 'p11:0': 2 } }), 'two books are told apart by what they hold, not by how they are written');
}
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
