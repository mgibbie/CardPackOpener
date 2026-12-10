// rainbowpets_collection_test.mjs — the cards a painter owns (rainbowpets/js/collection.js). Owner, 2026-12-10: packs of
// 3 cards for 100 stars, each card a Pet in a finish (Plain / Glossy / Rainbow, looks only); own a Pet to play it (6
// starters and 1 free pack); a second copy counts up, an extra sells for stars, 3 copies fuse into the next finish.
// Here, on the rules alone (no page):
//   * a new painter owns exactly the 6 starters, Plain, and they are a whole team of Pets that are in the game;
//   * a pack is 3 cards of Pets in the game; its first card is a Pet not owned yet while there is one, so every Pet is
//     owned after 6 packs at most; over many packs the finishes come at their odds;
//   * A PACK NEVER PAYS FOR ITSELF: the best pack there can be, sold the best way (fused or not), is worth less than a
//     pack costs; selling keeps the last copy of a card; fusing takes 3 and gives 1 of the next finish;
//   * THE LEDGER LOSES NOTHING: two copies joined (in either order, any number of times) hold everything both did;
//     nothing a stranger writes into it (bad keys, negative counts) is counted.
// On a page (the pack opening, the team picker's locks): rainbowpets_ui_test.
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
	const L = C.empty(), n = C.counts(L);
	A(C.PACK_COST === 100 && C.PACK_SIZE === 3 && C.FINISHES.join() === 'Plain,Glossy,Rainbow' && C.FUSE === 3, 'a pack is 100 stars and 3 cards; the finishes are Plain, Glossy and Rainbow; 3 copies fuse');
	A(C.STARTERS.length === R.TEAM_SIZE && C.STARTERS.every((id) => R.playable(id)) && new Set(C.STARTERS).size === 6 && J(Object.keys(n).sort()) === J(C.STARTERS.map((id) => id + ':0').sort()) && Object.values(n).every((v) => v === 1), 'a new painter owns the 6 starters, 1 Plain card of each: a whole team, all of them Pets in the game', n);
	A(C.ownedPets(L).length === 6 && C.owns(L, 'p10') && !C.owns(L, IDS.find((id) => !C.STARTERS.includes(id))) && C.freePack(L) && C.packsOpened(L) === 0, 'they own no other Pet yet, and their free pack is waiting');
	const pr = C.progress(L, R.ROSTER);
	A(pr.pets === 6 && pr.ofPets === 12 && pr.cards === 6 && pr.ofCards === 36, 'the collection is 12 Pets and 36 cards; a new painter has 6 and 6', pr);
	A(R.newMatch({ seed: 'start', seats: [{ pets: C.STARTERS.slice() }, { pets: C.STARTERS.slice(), cpu: 'easy' }] }) !== null, 'the starters make a team a match can be played with');
}
// ---------- packs
{
	const rnd = rng(77);
	let L = C.empty(), packs = 0, firstNew = 0, bad = 0;
	while (C.ownedPets(L).length < IDS.length && packs < 50) {
		const missing = IDS.filter((id) => !C.owns(L, id)), cards = C.rollPack(L, R.ROSTER, rnd);
		if (cards.length !== 3 || cards.some((c) => !IDS.includes(c.id) || ![0, 1, 2].includes(c.f))) bad++;
		if (missing.includes(cards[0].id)) firstNew++;
		L = C.addPack(L, 'devaaa', cards, packs === 0); packs++;
	}
	A(bad === 0 && packs >= 2 && packs <= 6 && firstNew === packs, 'while a Pet is not owned the first card of a pack is one: all 12 Pets are owned after 6 packs at most (here ' + packs + ')', { packs, firstNew });
	{ let W = C.empty(), k = 0; const worst = () => 0; while (C.ownedPets(W).length < IDS.length && k < 50) { W = C.addPack(W, 'devbbb', C.rollPack(W, R.ROSTER, worst)); k++; } A(k === 6, 'at the worst (the other 2 cards always Pets already owned) it is exactly 6 packs', k); }
	A(!C.freePack(L) && C.packsOpened(L) === packs, 'the free pack is taken once; the packs opened are counted');
	const total = Object.values(C.counts(L)).reduce((a, v) => a + v, 0);
	A(total === 6 + packs * 3, 'every card of every pack is in the collection (the 6 starters + 3 a pack)', total);
	// the odds, over many packs
	const seen = [0, 0, 0]; let pets = new Set(); const r2 = rng(2026);
	for (let i = 0; i < 4000; i++) for (const c of C.rollPack(L, R.ROSTER, r2)) { seen[c.f]++; pets.add(c.id); }
	const pct = seen.map((v) => +(v / 120).toFixed(1));
	A(C.ODDS.reduce((a, v) => a + v, 0) === 100 && Math.abs(pct[0] - C.ODDS[0]) < 2 && Math.abs(pct[1] - C.ODDS[1]) < 2 && Math.abs(pct[2] - C.ODDS[2]) < 1 && pets.size === 12, 'over 4000 packs the finishes come at their odds (80 / 17 / 3 in 100), and every Pet turns up', pct);
	// (the same roll twice is the same pack: the page hands in the randomness)
	A(J(C.rollPack(L, R.ROSTER, rng(5))) === J(C.rollPack(L, R.ROSTER, rng(5))) && J(C.rollPack(L, R.ROSTER, () => 0.999999)) === J([{ id: IDS[11], f: 2 }, { id: IDS[11], f: 2 }, { id: IDS[11], f: 2 }]), 'a pack is rolled only from the randomness it is handed (the edge of it too)');
}
// ---------- a pack never pays for itself
{
	const best = [{ id: 'p1', f: 2 }, { id: 'p1', f: 2 }, { id: 'p1', f: 2 }];
	const all = []; for (const a of [0, 1, 2]) for (const b of [0, 1, 2]) for (const c of [0, 1, 2]) all.push([{ id: 'p1', f: a }, { id: 'p1', f: b }, { id: 'p1', f: c }]);
	const top = Math.max(...all.map(C.worth));
	A(C.SELL.every((v, i) => v > 0 && (!i || v > C.SELL[i - 1])) && C.worth(best) === 90 && top === 90 && top < C.PACK_COST, 'the best pack there can be (3 Rainbows), sold the best way, is worth 90 stars: less than the 100 a pack costs', { sell: C.SELL, top });
	A(C.SELL[1] <= C.SELL[0] * C.FUSE + 1 && C.SELL[2] <= C.SELL[1] * C.FUSE && C.worth([{ id: 'p1', f: 0 }]) <= C.SELL[2] / 9 + 0.01, 'fusing does not make stars: 3 copies are worth as much as the 1 card they fuse into (a Plain is worth at most a ninth of a Rainbow)', [C.worth([{ id: 'p1', f: 0 }]), C.worth([{ id: 'p1', f: 1 }])]);
	// what the average pack is worth, fused the best way
	const ev = C.PACK_SIZE * C.ODDS.reduce((a, o, f) => a + (o / 100) * C.worth([{ id: 'p1', f }]), 0);
	A(ev < C.PACK_COST / 4, 'and the average pack is worth ' + ev.toFixed(1) + ' stars: stars cannot be made by opening packs', ev);
}
// ---------- selling and fusing
{
	let L = C.empty();
	A(C.sell(L, 'devaaa', 'p10', 0) === null && !C.canSell(L, 'p10', 0) && C.sell(L, 'devaaa', 'p11', 0) === null, 'the last copy of a card is not sold; a card not owned is not sold');
	L = C.addPack(L, 'devaaa', [{ id: 'p10', f: 0 }, { id: 'p10', f: 0 }, { id: 'p11', f: 1 }]);
	A(C.count(L, 'p10', 0) === 3 && C.count(L, 'p11', 1) === 1 && C.owns(L, 'p11') && J(C.finishesOf(L, 'p11')) === '[1]', 'second copies count up: 3 Plain Sunsets, and a Glossy Narbubble is a Narbubble owned');
	const s = C.sell(L, 'devaaa', 'p10', 0);
	A(s && s.stars === C.SELL[0] && C.count(s.ledger, 'p10', 0) === 2 && C.count(L, 'p10', 0) === 3, 'an extra copy sells for its finish\'s stars and leaves the collection (the ledger handed in is not changed)');
	A(C.canFuse(L, 'p10', 0) && !C.canFuse(s.ledger, 'p10', 0) && C.fuse(s.ledger, 'devaaa', 'p10', 0) === null, '3 copies can be fused; 2 cannot');
	const F = C.fuse(L, 'devaaa', 'p10', 0);
	A(F && C.count(F, 'p10', 0) === 0 && C.count(F, 'p10', 1) === 1 && C.owns(F, 'p10') && J(C.finishesOf(F, 'p10')) === '[1]', '3 Plain Sunsets fuse into 1 Glossy Sunset (she is still owned, and can still be played)');
	let G = F; for (let i = 0; i < 2; i++) G = C.addPack(G, 'devaaa', [{ id: 'p10', f: 1 }, { id: 'p12', f: 0 }, { id: 'p12', f: 0 }]);
	const H = C.fuse(G, 'devaaa', 'p10', 1);
	A(H && C.count(H, 'p10', 2) === 1 && C.count(H, 'p10', 1) === 0 && !C.canFuse(C.addPack(H, 'devaaa', [{ id: 'p10', f: 2 }, { id: 'p10', f: 2 }, { id: 'p10', f: 2 }]), 'p10', 2), '3 Glossy fuse into 1 Rainbow; a Rainbow is the last finish (it does not fuse)');
}
// ---------- the ledger loses nothing
{
	let phone = C.addPack(C.empty(), 'phone1', [{ id: 'p11', f: 0 }, { id: 'p12', f: 1 }, { id: 'p12', f: 1 }], true);
	let laptop = C.addPack(C.empty(), 'laptop', [{ id: 'p13', f: 2 }, { id: 'p11', f: 0 }, { id: 'p10', f: 0 }]);
	laptop = C.sell(laptop, 'laptop', 'p10', 0).ledger;
	const ab = C.merge(phone, laptop), ba = C.merge(laptop, phone);
	A(C.same(ab, ba) && C.same(C.merge(ab, phone), ab) && C.same(C.merge(ab, ab), ab), 'two copies join the same whichever is first, and joining again changes nothing');
	const n = C.counts(ab);
	A(n['p11:0'] === 2 && n['p12:1'] === 2 && n['p13:2'] === 1 && n['p10:0'] === 1 && C.packsOpened(ab) === 2 && !C.freePack(ab), 'joined, the collection holds what the phone opened and what the laptop opened and sold', n);
	// a later copy of the phone joined with an older copy of itself keeps the later one
	const later = C.addPack(phone, 'phone1', [{ id: 'p18', f: 0 }, { id: 'p18', f: 0 }, { id: 'p18', f: 0 }]);
	A(C.same(C.merge(phone, later), later) && C.count(C.merge(later, phone), 'p18', 0) === 3, 'an old copy of a device\'s ledger joined with its newer one loses nothing (and doubles nothing)');
	// rubbish is not counted
	const dirty = C.clean({ g: { 'BAD DEVICE!': { 'p10:0': 9 }, phone1: { 'p10:0': -5, 'p999999:0': 3, 'p11:7': 2, 'p12:1': 2.9, 'p13:2': '4', x: 1 } }, l: 'nope', p: { phone1: 1e12 }, f: null, extra: 1 });
	A(J(dirty.g) === J({ phone1: { 'p12:1': 2, 'p13:2': 4 } }) && J(dirty.l) === '{}' && dirty.p.phone1 === 1e6 && J(Object.keys(dirty)) === J(['g', 'l', 'p', 'f']), 'a ledger is made safe when it is read: bad devices, bad cards and bad counts are dropped, counts are whole and capped', dirty);
	A(C.count({ l: { phone1: { 'p10:0': 50 } } }, 'p10', 0) === 0 && !C.owns({ l: { phone1: { 'p10:0': 50 } } }, 'p10'), 'a count never goes under 0');
}
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
