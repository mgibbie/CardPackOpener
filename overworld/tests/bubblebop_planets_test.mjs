// bubblebop_planets_test.mjs — BUBBLEBOP'S PLANETS AND BOOSTER PACKS (stage 3 of Plans/BUBBLEBOP_PLAN.md, part 1).
// They are Micatro's own: its shop's card slots may hold a planet, its two pack slots hold Celestial and Buffoon packs
// (Arcana, Spectral and Standard packs come with their cards). This pins the glue:
//   - a planet is bought into your cards (2 slots), used (its poker hand goes up a level by Micatro's table) or sold
//   - a pack is bought and opens: take from it (a planet is used at once, a joker joins yours) or skip
//   - the stage 1 "level up" offers are gone from a run of these rules; a run begun under earlier rules keeps its shop
//   - every action is in the run's record, and replays
//   - the four jokers that needed planets or packs: Constellation, Satellite, Astronomer, Red Card
//   node overworld/tests/bubblebop_planets_test.mjs
import * as E from '../../bubblebop/js/solo.js';
import * as Eng from '../../bubblebop/js/engine.js';
import { JOKERS, live } from '../../bubblebop/js/jokers.js';
import { add_joker, E_MANAGER } from '../../micatro/js/engine/core.js';
import { step, nodeHook } from './bubblebop_lib.mjs';

let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + JSON.stringify(extra).slice(0, 700) : '')); } };
const give = (key) => { const c = add_joker(key); E_MANAGER.flush(); return c; };
/** A run played to its first shop (the Small Blind beaten by the suites' bot). `rich`: the test's own money. */
const toShop = (seed, rich = 0, keys = []) => { const S = E.create(seed), G = nodeHook(E, S); keys.forEach(give); for (let i = 0; i < 40 && step(G, 'best') !== 'shop'; i++) { /* the Small Blind */ } if (rich) Eng._G().GAME.dollars = rich; return S; };
const lv = (S, hand) => E.view(S).handLevels[hand];
/** Reroll (with the test's money) until the shop's cards hold a planet. -> its index */
const findPlanet = (S) => { for (let n = 0; n < 30; n++) { const i = E.view(S).shopJokers.findIndex((j) => j.set === 'Planet'); if (i >= 0) return i; Eng._G().GAME.dollars = 99; if (!E.act(S, { t: 'reroll' }).ok) break; } return -1; };
const packAt = (S, re) => E.view(S).packs.findIndex((p) => re.test(p.name));

try {
	// ---- the shop of these rules
	{
		const kinds = new Set(), sets = new Set();
		for (let k = 0; k < 14; k++) { const S = toShop('pl-' + k), v = E.view(S); v.packs.forEach((p) => kinds.add(p.name.replace(/^(Jumbo|Mega) /, ''))); v.shopJokers.forEach((j) => sets.add(j.set)); if (k === 0) A(v.shop.map((o) => o.k).join() === 'hand,once,keep' && v.packs.length === 2 && v.packs.every((p) => p.cost >= 4 && /Choose/.test(p.text)) && v.cardSlots === 2 && v.cards.length === 0, 'the shop: 2 cards, 2 booster packs (each with what it holds and its price), the +1 hand offer and two item offers; the stage 1 level-ups are gone; you hold up to 2 cards', [v.shop, v.packs]); }
		A(kinds.has('Buffoon Pack') && kinds.has('Celestial Pack') && sets.has('Joker') && [...sets].every((s) => ['Joker', 'Planet', 'Tarot'].includes(s)), 'over 14 first shops there are Celestial and Buffoon packs among the packs, and the cards are jokers, planets and tarots', [[...kinds], [...sets]]);
	}

	// ---- a planet: bought, used, sold
	{
		const S = toShop('pl-0', 99), i = findPlanet(S), v0 = E.view(S), p = v0.shopJokers[i];
		const hand = Object.keys(v0.handLevels).find((h) => p.text.includes('Level up ' + h + ' ')), before = lv(S, hand), d0 = v0.dollars;
		A(i >= 0 && hand && /^\(lvl\.1\) Level up /.test(p.text) && p.cost === 3, 'a planet in the shop says which poker hand it levels up and by how much (' + (p && p.name) + ': ' + (p && p.text) + ')', p);
		const r = E.act(S, { t: 'joker', i }); let v = E.view(S);
		A(r.ok && v.cards.length === 1 && v.cards[0].key === p.key && v.dollars === d0 - 3 && lv(S, hand).level === before.level, 'bought, it is one of your cards (nothing is levelled yet)');
		const u = E.act(S, { t: 'use', i: 0 }); v = E.view(S);
		A(u.ok && v.cards.length === 0 && lv(S, hand).level === before.level + 1 && lv(S, hand).chips > before.chips && lv(S, hand).mult > before.mult, 'used, its hand goes up a level: ' + hand + ' from ' + before.chips + ' x ' + before.mult + ' to ' + lv(S, hand).chips + ' x ' + lv(S, hand).mult, [before, lv(S, hand)]);
		// two held: no room for a third; one sold
		for (let n = 0; n < 2; n++) { const j = findPlanet(S); Eng._G().GAME.dollars = 99; E.act(S, { t: 'joker', i: j }); }
		const j3 = findPlanet(S), full = E.act(S, { t: 'joker', i: j3 }); v = E.view(S);
		const d1 = v.dollars, sell = v.cards[0].sell, s = E.act(S, { t: 'sellc', i: 0 });
		A(v.cards.length === 2 && !full.ok && /no room/.test(full.error) && s.ok && E.view(S).cards.length === 1 && E.view(S).dollars === d1 + sell, 'you hold 2 cards at the most (a third is refused); one is sold for its sell price', [v.cards.length, full, sell]);
		// a planet may be used during a blind as well
		E.act(S, { t: 'next' }); E.act(S, { t: 'blind' });
		const c = E.view(S).cards[0], h2 = Object.keys(E.view(S).handLevels).find((h) => c.text.includes('Level up ' + h + ' ')), b2 = lv(S, h2).level;
		A(E.act(S, { t: 'use', i: 0 }).ok && lv(S, h2).level === b2 + 1 && !E.act(S, { t: 'use', i: 0 }).ok, 'a planet is used during a blind too');
	}

	// ---- Buy & Use, one action (owner, 2026-12-26): the card never takes a slot, so it works with them full
	{
		const S = toShop('pl-0', 99, ['j_constellation']), con = Eng._G().jokers.cards[0];
		for (let n = 0; n < 2; n++) { const j = findPlanet(S); Eng._G().GAME.dollars = 99; E.act(S, { t: 'joker', i: j }); }
		const i = findPlanet(S); Eng._G().GAME.dollars = 99;
		const v0 = E.view(S), p = v0.shopJokers[i], hand = Object.keys(v0.handLevels).find((h) => p.text.includes('Level up ' + h + ' ')), held = v0.cards.map((c) => c.key).join();
		Eng._G().GAME.dollars = 0; const poor = E.act(S, { t: 'joker', i, use: true }), d1 = E.view(S).dollars; Eng._G().GAME.dollars = 99;
		const jk = v0.shopJokers.findIndex((c) => c.set === 'Joker'), joker = jk >= 0 ? E.act(S, { t: 'joker', i: jk, use: true }) : null;
		A(!poor.ok && d1 === 0 && joker && !joker.ok && /not a card to use/.test(joker.error) && E.view(S).shopJokers.length === v0.shopJokers.length, 'Buy & Use is refused without the money, and for a joker', [poor, joker]);
		const no = E.act(S, { t: 'joker', i }), r = E.act(S, { t: 'joker', i, use: true }), v = E.view(S);
		A(v0.cards.length === 2 && !no.ok && r.ok && v.cards.map((c) => c.key).join() === held && lv(S, hand).level === v0.handLevels[hand].level + 1 && v.dollars === 99 - p.cost && v.shopJokers.length === v0.shopJokers.length - 1 && Math.abs(con.ability.x_mult - 1.1) < 1e-9, 'Buy & Use with both card slots full: the planet is paid for and used (Constellation sees it), and the 2 cards held stay', [no, r, held, v.cards.map((c) => c.key), v.dollars]);
	}
	{
		// a card used on bubbles is not bought by it
		let S = null, i = -1; for (let k = 0; k < 14 && i < 0; k++) { S = toShop('pl-' + k, 99); for (let n = 0; n < 8 && i < 0; n++) { i = E.view(S).shopJokers.findIndex((c) => c.pick); if (i < 0) { Eng._G().GAME.dollars = 99; E.act(S, { t: 'reroll' }); } } }
		const d0 = E.view(S).dollars, r = E.act(S, { t: 'joker', i, use: true }), v = E.view(S);
		A(i >= 0 && !r.ok && /used on bubbles/.test(r.error) && v.dollars === d0 && v.cards.length === 0 && v.shopJokers[i].pick, 'Buy & Use on a card that is used on bubbles is refused, and nothing is bought', [i, r, d0, v.dollars]);
	}
	{
		// in the record: a run played with the money it has, and one begun before rules 20
		let S = null, i = -1; for (let k = 0; k < 40 && i < 0; k++) { S = toShop('bu-' + k); const v = E.view(S); i = v.shopJokers.findIndex((j) => j.set === 'Planet' && j.cost <= v.dollars); }
		const r = E.act(S, { t: 'joker', i, use: true }); E.act(S, { t: 'next' }); E.act(S, { t: 'blind' });
		const R = E.replay(S.seed, S.acts), a = E.view(S), b = R && E.view(R);
		A(r.ok && /J[A-H]An?B$/.test(S.acts) && b && JSON.stringify([b.handLevels, b.dollars, b.cards]) === JSON.stringify([a.handLevels, a.dollars, a.cards]) && Object.values(a.handLevels).some((h) => h.level > 1), 'Buy & Use is one action of the record, and replays to the same hand levels and money', [r, S.acts]);
		Eng.newGame(S.seed, 19); const H = { S: { get phase() { return Eng.view().phase; } }, view: () => ({ ...Eng.view(), handLevels: Eng.view().levels }), act: (x) => Eng.act(x) };
		for (let n = 0; n < 40 && step(H, 'best') !== 'shop'; n++) { /* the Small Blind */ }
		const old = Eng.act({ t: 'joker', i, use: true }), two = Eng.act({ t: 'joker', i }).ok && Eng.act({ t: 'use', i: 0 }).ok, acts = Eng.view().recipe || Eng._R().acts;
		A(!old.ok && two && /j[A-H]u[A-H]AA$/.test(acts) && Eng.decode(acts).rev === 19 && Eng.decode(acts.replace(/j([A-H])u.*$/, 'J$1A')) === null, 'a run begun under rules 19 has no such action: it buys, then uses, and its record says so', [old, two, acts]);
	}

	// ---- packs
	{
		const S = toShop('pl-1', 99); let pi = packAt(S, /Celestial/);
		const T = pi >= 0 ? S : (() => { for (let k = 2; k < 14; k++) { const U = toShop('pl-' + k, 99); if (packAt(U, /Celestial/) >= 0) return U; } return null; })();
		pi = packAt(T, /Celestial/);
		const pk = E.view(T).packs[pi], d0 = E.view(T).dollars, levels0 = JSON.stringify(E.view(T).handLevels);
		const o = E.act(T, { t: 'pack', i: pi }); let v = E.view(T);
		const size = +pk.text.match(/up to (\d)/)[1], picks = +pk.text.match(/Choose (\d)/)[1];
		A(o.ok && T.phase === 'pack' && v.pack.cards.length === size && v.pack.picks === picks && v.pack.cards.every((c) => c.set === 'Planet') && v.dollars === d0 - pk.cost && v.packs === null, 'a ' + pk.name + ' is bought and opens: ' + size + ' planets, choose ' + picks, v.pack);
		A(!E.act(T, { t: 'next' }).ok && !E.act(T, { t: 'joker', i: 0 }).ok && !E.act(T, { t: 'reroll' }).ok && !E.act(T, { t: 'take', i: 9 }).ok, 'while a pack is open the shop waits: nothing else is bought, and the shop is not left');
		const c = v.pack.cards[0], hand = Object.keys(v.handLevels).find((h) => c.text.includes('Level up ' + h + ' ')), b = lv(T, hand).level;
		const t = E.act(T, { t: 'take', i: 0 }); v = E.view(T);
		A(t.ok && lv(T, hand).level === b + 1 && v.cards.length === 0 && (picks === 1 ? T.phase === 'shop' && v.pack === null : T.phase === 'pack' && v.pack.picks === picks - 1), 'a planet taken from the pack is used at once (' + hand + ' goes up a level); the pack closes when its picks are taken', [T.phase, lv(T, hand)]);
		if (T.phase === 'pack') E.act(T, { t: 'skip' });
		A(T.phase === 'shop' && JSON.stringify(E.view(T).handLevels) !== levels0 && E.view(T).packs.length === 1, 'back in the shop, that pack is gone from its shelf');
		// skipping
		const k2 = E.view(T).packs[0], o2 = E.act(T, { t: 'pack', i: 0 }), lv2 = JSON.stringify(E.view(T).handLevels), nj = E.view(T).jokers.length;
		const sk = E.act(T, { t: 'skip' });
		A(o2.ok && sk.ok && T.phase === 'shop' && JSON.stringify(E.view(T).handLevels) === lv2 && E.view(T).jokers.length === nj && E.view(T).packs.length === 0 && !E.act(T, { t: 'skip' }).ok, 'a pack (' + k2.name + ') may be skipped: nothing is taken, the money is spent');
	}
	{
		// a Buffoon pack: choose a joker; no room, no joker
		let T = null; for (let k = 0; k < 14 && !T; k++) { const U = toShop('pl-' + k, 99); if (packAt(U, /Buffoon/) >= 0) T = U; }
		const pi = packAt(T, /Buffoon/); E.act(T, { t: 'pack', i: pi });
		let v = E.view(T);
		A(T.phase === 'pack' && v.pack.cards.length >= 2 && v.pack.cards.every((c) => c.set === 'Joker' && live(c.key) && c.text.length > 8), 'a Buffoon Pack opens on jokers of the game, each with what it does', v.pack);
		const c = v.pack.cards[1], t = E.act(T, { t: 'take', i: 1 }); v = E.view(T);
		A(t.ok && v.jokers.length === 1 && v.jokers[0].key === c.key && (T.phase === 'shop' || v.pack.picks >= 1), 'the joker chosen joins yours');
		if (T.phase === 'pack') E.act(T, { t: 'skip' });
		let U = null; for (let k = 0; k < 14 && !U; k++) { const W = toShop('pl-' + k, 99, ['j_joker', 'j_joker', 'j_joker', 'j_joker', 'j_joker']); if (packAt(W, /Buffoon/) >= 0) U = W; }
		E.act(U, { t: 'pack', i: packAt(U, /Buffoon/) });
		const no = E.act(U, { t: 'take', i: 0 });
		A(U.phase === 'pack' && !no.ok && /no room/.test(no.error) && E.act(U, { t: 'skip' }).ok && E.view(U).jokers.length === 5, 'with 5 jokers held a joker cannot be taken from a pack (it can be skipped)', no);
	}

	// ---- the record, with the run's own money
	{
		let found = null;
		for (let k = 0; k < 30 && !found; k++) { const S = toShop('plrec-' + k), v = E.view(S), pi = v.packs.findIndex((p) => /Celestial/.test(p.name) && p.cost <= v.dollars); if (pi >= 0) found = { S, pi }; }
		const { S, pi } = found;
		E.act(S, { t: 'pack', i: pi }); E.act(S, { t: 'take', i: 1 }); if (S.phase === 'pack') E.act(S, { t: 'skip' });
		const pl = E.view(S).shopJokers.findIndex((j) => j.set === 'Planet' && j.cost <= E.view(S).dollars);
		if (pl >= 0) { E.act(S, { t: 'joker', i: pl }); E.act(S, { t: 'use', i: 0 }); }
		E.act(S, { t: 'next' }); E.act(S, { t: 'blind' });
		const R = E.replay(S.seed, S.acts), a = E.view(S), b = R && E.view(R);
		A(b && JSON.stringify(b.handLevels) === JSON.stringify(a.handLevels) && b.dollars === a.dollars && /k.t./.test(S.acts) && Object.values(a.handLevels).some((h) => h.level > 1), 'a run that opened a pack and took a planet replays from its record to the same hand levels and money', S.acts);
		const half = E.replay(S.seed, S.acts, E.countActions(S.seed, S.acts) - 3);
		A(half && ['pack', 'shop'].includes(half.phase), 'replayed part of the way, it stands in the shop or in the open pack');
	}

	// ---- a run begun under the earlier rules keeps its shop
	{
		Eng.newGame('pl-0', 4); const H = { S: { get phase() { return Eng.view().phase; } }, view: () => ({ ...Eng.view(), handLevels: Eng.view().levels }), act: (a) => Eng.act(a) };
		for (let i = 0; i < 40 && step(H, 'best') !== 'shop'; i++) { /* the Small Blind */ }
		const v = Eng.view(), sets = new Set(v.shopJokers.map((j) => j.set));
		for (let n = 0; n < 8; n++) { Eng._G().GAME.dollars = 99; Eng.act({ t: 'reroll' }); Eng.view().shopJokers.forEach((j) => sets.add(j.set)); }
		A(v.rev === 4 && v.shop.filter((o) => o.k === 'level').length === 3 && v.packs === null && [...sets].join() === 'Joker' && !Eng.act({ t: 'pack', i: 0 }).ok, 'a run of revision 4 still has the stage 1 shop: 3 level-ups, jokers only reroll after reroll, no packs to open');
	}

	// ---- the four jokers that came with planets and packs
	{
		A(['j_constellation', 'j_satellite', 'j_astronomer', 'j_red_card'].every((k) => live(k) && JOKERS[k].batch === 4), 'Constellation, Satellite, Astronomer and Red Card are live (batch 4)');
		let S = toShop('pl-0', 99, ['j_constellation', 'j_satellite']), i = findPlanet(S);
		const [con, sat] = Eng._G().jokers.cards;
		E.act(S, { t: 'joker', i }); E.act(S, { t: 'use', i: 0 });
		A(Math.abs(con.ability.x_mult - 1.1) < 1e-9 && /Currently \$1\b/.test(E.view(S).jokers[1].text), 'Constellation gains X0.1 Mult for a planet used; Satellite counts it ($1 at the end of the round for each different planet used)', [con.ability.x_mult, E.view(S).jokers[1].text]);
		S = toShop('pl-0', 99, ['j_astronomer']); i = findPlanet(S);
		const v = E.view(S), cel = v.packs.filter((p) => /Celestial/.test(p.name)), buf = v.packs.filter((p) => /Buffoon/.test(p.name));
		A(v.shopJokers[i].cost === 0 && cel.every((p) => p.cost === 0) && buf.every((p) => p.cost > 0) && v.shopJokers.filter((j) => j.set === 'Joker').every((j) => j.cost > 0), 'Astronomer: planets and Celestial packs in the shop cost $0 (jokers and Buffoon packs keep their prices)', [v.shopJokers.map((j) => j.set + j.cost), v.packs.map((p) => p.name + p.cost)]);
		S = toShop('pl-0', 99, ['j_red_card']);
		const red = Eng._G().jokers.cards[0]; E.act(S, { t: 'pack', i: 0 }); E.act(S, { t: 'skip' });
		A(red.ability.mult === 3 && /Currently \+3 Mult/.test(E.view(S).jokers[0].text), 'Red Card: +3 Mult when a booster pack is skipped', [red.ability.mult, E.view(S).jokers[0].text]);
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
