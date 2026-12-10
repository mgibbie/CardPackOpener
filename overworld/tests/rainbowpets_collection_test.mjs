// rainbowpets_collection_test.mjs — the cards a painter owns (rainbowpets/js/collection.js). Owner, 2026-12-10: packs of
// 3 cards for 100 stars, each card a Pet in a finish (Plain / Glossy / Rainbow, looks only); own a Pet to play it (6
// starters and 1 free pack); a second copy counts up, an extra sells for stars, 3 copies fuse into the next finish; and
// ownership is on the account (the server keeps the one BOOK and is the only one to change it: server/rpcol.mjs).
// Here, the rules of the book alone (no page, no server):
//   * a new painter owns exactly the 6 starters, Plain, and they are a whole team of Pets that are in the game;
//   * a pack is 3 cards of Pets in the game; its first card is a Pet not owned yet while there is one, so every Pet is
//     owned after 6 packs at most; over many packs the finishes come at their odds;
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
	A(C.PACK_COST === 100 && C.PACK_SIZE === 3 && C.FINISHES.join() === 'Plain,Glossy,Rainbow' && C.FUSE === 3, 'a pack is 100 stars and 3 cards; the finishes are Plain, Glossy and Rainbow; 3 copies fuse');
	A(C.STARTERS.length === R.TEAM_SIZE && C.STARTERS.every((id) => R.playable(id)) && new Set(C.STARTERS).size === 6 && J(Object.keys(n).sort()) === J(C.STARTERS.map((id) => id + ':0').sort()) && Object.values(n).every((v) => v === 1), 'a new painter owns the 6 starters, 1 Plain card of each: a whole team, all of them Pets in the game', n);
	A(C.ownedPets(B).length === 6 && C.owns(B, 'p10') && !C.owns(B, IDS.find((id) => !C.STARTERS.includes(id))) && C.freePack(B) && C.packsOpened(B) === 0, 'they own no other Pet yet, and their free pack is waiting');
	const pr = C.progress(B, R.ROSTER);
	A(pr.pets === 6 && pr.ofPets === 12 && pr.cards === 6 && pr.ofCards === 36, 'the collection is 12 Pets and 36 cards; a new painter has 6 and 6', pr);
	A(R.newMatch({ seed: 'start', seats: [{ pets: C.STARTERS.slice() }, { pets: C.STARTERS.slice(), cpu: 'easy' }] }) !== null, 'the starters make a team a match can be played with');
	A(J(C.counts(null)) === J(n) && J(C.counts('rubbish')) === J(n) && C.same(C.empty(), {}), 'no book at all (a guest, an account not heard from) is the starters');
}
// ---------- packs
{
	const rnd = rng(77);
	let B = C.empty(), packs = 0, firstNew = 0, bad = 0;
	while (C.ownedPets(B).length < IDS.length && packs < 50) {
		const missing = IDS.filter((id) => !C.owns(B, id)), cards = C.rollPack(B, R.ROSTER, rnd);
		if (cards.length !== 3 || cards.some((c) => !IDS.includes(c.id) || ![0, 1, 2].includes(c.f))) bad++;
		if (missing.includes(cards[0].id)) firstNew++;
		B = C.addPack(B, cards, packs === 0); packs++;
	}
	A(bad === 0 && packs >= 2 && packs <= 6 && firstNew === packs, 'while a Pet is not owned the first card of a pack is one: all 12 Pets are owned after 6 packs at most (here ' + packs + ')', { packs, firstNew });
	{ let W = C.empty(), k = 0; const worst = () => 0; while (C.ownedPets(W).length < IDS.length && k < 50) { W = C.addPack(W, C.rollPack(W, R.ROSTER, worst)); k++; } A(k === 6, 'at the worst (the other 2 cards always Pets already owned) it is exactly 6 packs', k); }
	A(!C.freePack(B) && C.packsOpened(B) === packs && C.clean(B).paid === packs - 1, 'the free pack is taken once; packs opened and packs paid for are counted apart', C.clean(B));
	const total = Object.values(C.counts(B)).reduce((a, v) => a + v, 0);
	A(total === 6 + packs * 3, 'every card of every pack is in the book (the 6 starters + 3 a pack)', total);
	const seen = [0, 0, 0]; const pets = new Set(); const r2 = rng(2026);
	for (let i = 0; i < 4000; i++) for (const c of C.rollPack(B, R.ROSTER, r2)) { seen[c.f]++; pets.add(c.id); }
	const pct = seen.map((v) => +(v / 120).toFixed(1));
	A(C.ODDS.reduce((a, v) => a + v, 0) === 100 && Math.abs(pct[0] - C.ODDS[0]) < 2 && Math.abs(pct[1] - C.ODDS[1]) < 2 && Math.abs(pct[2] - C.ODDS[2]) < 1 && pets.size === 12, 'over 4000 packs the finishes come at their odds (80 / 17 / 3 in 100), and every Pet turns up', pct);
	A(J(C.rollPack(B, R.ROSTER, rng(5))) === J(C.rollPack(B, R.ROSTER, rng(5))) && J(C.rollPack(B, R.ROSTER, () => 0.999999)) === J([{ id: IDS[11], f: 2 }, { id: IDS[11], f: 2 }, { id: IDS[11], f: 2 }]), 'a pack is rolled only from the randomness it is handed (the edge of it too)');
}
// ---------- a pack never pays for itself
{
	const best = [{ id: 'p1', f: 2 }, { id: 'p1', f: 2 }, { id: 'p1', f: 2 }];
	const all = []; for (const a of [0, 1, 2]) for (const b of [0, 1, 2]) for (const c of [0, 1, 2]) all.push([{ id: 'p1', f: a }, { id: 'p1', f: b }, { id: 'p1', f: c }]);
	const top = Math.max(...all.map(C.worth));
	A(C.SELL.every((v, i) => v > 0 && (!i || v > C.SELL[i - 1])) && C.worth(best) === 90 && top === 90 && top < C.PACK_COST, 'the best pack there can be (3 Rainbows), sold the best way, is worth 90 stars: less than the 100 a pack costs', { sell: C.SELL, top });
	A(C.SELL[1] <= C.SELL[0] * C.FUSE + 1 && C.SELL[2] <= C.SELL[1] * C.FUSE && C.worth([{ id: 'p1', f: 0 }]) <= C.SELL[2] / 9 + 0.01, 'fusing does not make stars: 3 copies are worth as much as the 1 card they fuse into (a Plain is worth at most a ninth of a Rainbow)', [C.worth([{ id: 'p1', f: 0 }]), C.worth([{ id: 'p1', f: 1 }])]);
	const ev = C.PACK_SIZE * C.ODDS.reduce((a, o, f) => a + (o / 100) * C.worth([{ id: 'p1', f }]), 0);
	A(ev < C.PACK_COST / 4, 'and the average pack is worth ' + ev.toFixed(1) + ' stars: stars cannot be made by opening packs', ev);
}
// ---------- selling and fusing
{
	let B = C.empty();
	A(C.sell(B, 'p10', 0) === null && !C.canSell(B, 'p10', 0) && C.sell(B, 'p11', 0) === null, 'the last copy of a card is not sold; a card not owned is not sold');
	B = C.addPack(B, [{ id: 'p10', f: 0 }, { id: 'p10', f: 0 }, { id: 'p11', f: 1 }]);
	A(C.count(B, 'p10', 0) === 3 && C.count(B, 'p11', 1) === 1 && C.owns(B, 'p11') && J(C.finishesOf(B, 'p11')) === '[1]', 'second copies count up: 3 Plain Sunsets, and a Glossy Narbubble is a Narbubble owned');
	const s = C.sell(B, 'p10', 0);
	A(s && s.stars === C.SELL[0] && C.count(s.book, 'p10', 0) === 2 && s.book.sold === C.SELL[0] && C.count(B, 'p10', 0) === 3 && C.clean(B).sold === 0, 'an extra copy sells for its finish\'s stars, leaves the book, and the stars owed are counted in it (the book handed in is not changed)');
	const s2 = C.sell(s.book, 'p10', 0);
	A(s2.book.sold === 6 && C.sell(s2.book, 'p10', 0) === null, 'a second sale adds to the stars owed; the last copy stays');
	A(C.canFuse(B, 'p10', 0) && !C.canFuse(s.book, 'p10', 0) && C.fuse(s.book, 'p10', 0) === null, '3 copies can be fused; 2 cannot');
	const F = C.fuse(B, 'p10', 0);
	A(F && C.count(F, 'p10', 0) === 0 && C.count(F, 'p10', 1) === 1 && C.owns(F, 'p10') && J(C.finishesOf(F, 'p10')) === '[1]' && F.sold === 0, '3 Plain Sunsets fuse into 1 Glossy Sunset (she is still owned, and can still be played); no stars come of it');
	let G = F; for (let i = 0; i < 2; i++) G = C.addPack(G, [{ id: 'p10', f: 1 }, { id: 'p12', f: 0 }, { id: 'p12', f: 0 }]);
	const H = C.fuse(G, 'p10', 1);
	A(H && C.count(H, 'p10', 2) === 1 && C.count(H, 'p10', 1) === 0 && !C.canFuse(C.addPack(H, [{ id: 'p10', f: 2 }, { id: 'p10', f: 2 }, { id: 'p10', f: 2 }]), 'p10', 2), '3 Glossy fuse into 1 Rainbow; a Rainbow is the last finish (it does not fuse)');
}
// ---------- made safe when read
{
	const dirty = C.clean({ g: { 'p10:0': -5, 'p999999:0': 3, 'p11:7': 2, 'p12:1': 2.9, 'p13:2': '4', x: 1 }, l: 'nope', packs: 1e12, paid: -2, free: 'yes', sold: 7.8, pend: 3, extra: 1 });
	A(J(dirty) === J({ g: { 'p12:1': 2, 'p13:2': 4 }, l: {}, packs: 1e6, paid: 0, free: true, sold: 7 }), 'a book is made safe when it is read: bad cards and bad counts are dropped, counts are whole and capped, nothing else is kept', dirty);
	A(C.count({ l: { 'p10:0': 50 } }, 'p10', 0) === 0 && !C.owns({ l: { 'p10:0': 50 } }, 'p10'), 'a count never goes under 0');
	A(C.same({ g: { 'p11:0': 1 }, packs: 1 }, { packs: 1, g: { 'p11:0': 1 }, l: {} }) && !C.same({ g: { 'p11:0': 1 } }, { g: { 'p11:0': 2 } }), 'two books are told apart by what they hold, not by how they are written');
}
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
