// bubblebop_tarots_test.mjs — BUBBLEBOP'S TAROTS (stage 3 of Plans/BUBBLEBOP_PLAN.md, part 2). Micatro's own 22, sold
// by its shop and in Arcana packs. What is Bubblebop's:
//   - a tarot that changes cards is used on BUBBLES PICKED ON THE BOARD, as many as it says, in the order picked
//     (Death: the 1st becomes a copy of the 2nd); a bubble The Hanged Man destroys leaves the deck and the board settles
//   - an Arcana pack deals a board to pick from (as Balatro draws a hand); the board goes back when the pack closes
//   - Standard packs add a card to the deck
//   - what the tarots make of bubbles plays on the board: Bonus, Mult, Glass, Steel from the ring
//   - the six jokers that needed tarots: 8 Ball, Superposition, Vagabond, Hallucination, Fortune Teller, Cartomancer
//   node overworld/tests/bubblebop_tarots_test.mjs
import * as E from '../../bubblebop/js/solo.js';
import * as Eng from '../../bubblebop/js/engine.js';
import { JOKERS, live } from '../../bubblebop/js/jokers.js';
import { add_joker, create_card, E_MANAGER, P_CENTERS } from '../../micatro/js/engine/core.js';
import { step, nodeHook } from './bubblebop_lib.mjs';

let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + JSON.stringify(extra).slice(0, 700) : '')); } };
const G = () => Eng._G();
const give = (key) => { const c = add_joker(key); E_MANAGER.flush(); return c; };
/** Hand the run a consumable (the test's own: a run's record does not hold it). */
const mk = (key) => { const c = create_card(P_CENTERS[key].set, G().consumeables, null, null, null, null, key); c.add_to_deck(); G().consumeables.emplace(c); E_MANAGER.flush(); return c; };
const blind = (seed = 'tar-1', keys = []) => { const S = E.create(seed); keys.forEach(give); E.act(S, { t: 'blind' }); return S; };
const toShop = (seed, rich = 0, keys = []) => { const S = E.create(seed), H = nodeHook(E, S); keys.forEach(give); for (let i = 0; i < 40 && step(H, 'best') !== 'shop'; i++) { /* the Small Blind */ } if (rich) G().GAME.dollars = rich; return S; };
const at = (S, [x, y]) => E.view(S).board[x][y];
/** Use tarot `key` on `cells` in a fresh blind. -> { S, r, before, after } (the bubbles at those cells) */
const use = (key, cells) => { const S = blind(); mk(key); const before = cells.map((c) => at(S, c)), r = E.act(S, { t: 'use', i: 0, cells }); return { S, r, before, after: cells.map((c) => at(S, c)) }; };
const packAt = (S, re) => E.view(S).packs.findIndex((p) => re.test(p.name));
const count = (S) => { const v = E.view(S); return v.board.flat().filter(Boolean).length + v.deck + v.discard; };

try {
	// ---- the shop of these rules
	{
		const kinds = new Set(), sets = new Set();
		for (let k = 0; k < 24; k++) { const S = toShop('ta-' + k, 99), v = E.view(S); v.packs.forEach((p) => kinds.add(p.name.replace(/^(Jumbo|Mega) /, ''))); for (let n = 0; n < 4; n++) { E.view(S).shopJokers.forEach((j) => sets.add(j.set)); G().GAME.dollars = 99; E.act(S, { t: 'reroll' }); } }
		A(kinds.has('Arcana Pack') && kinds.has('Standard Pack') && [...kinds].every((k) => ['Arcana Pack', 'Standard Pack', 'Celestial Pack', 'Buffoon Pack', 'Spectral Pack'].includes(k)) && sets.has('Tarot') && [...sets].every((s) => ['Joker', 'Planet', 'Tarot'].includes(s)), 'the shop holds tarots, and Arcana and Standard packs', [[...kinds], [...sets]]);
	}

	// ---- the tarots that change cards: on bubbles picked on the board
	{
		const S = blind(); mk('c_magician'); mk('c_death');
		const v = E.view(S);
		A(JSON.stringify(v.cards[0].pick) === '{"min":1,"max":2}' && JSON.stringify(v.cards[1].pick) === '{"min":2,"max":2}' && /picked bubbles to Lucky bubbles/.test(v.cards[0].text) && v.cards[1].text === 'Pick 2 bubbles: the 1st becomes a copy of the 2nd' && v.cards.every((c) => c.set === 'Tarot' && !/card|Drag/i.test(c.text)), 'a tarot that changes cards says how many bubbles it takes, and speaks of bubbles (The Magician: ' + v.cards[0].text + ')', v.cards);
		A(!E.act(S, { t: 'use', i: 0 }).ok && !E.act(S, { t: 'use', i: 0, cells: [[0, 0], [1, 0], [2, 0]] }).ok && !E.act(S, { t: 'use', i: 0, cells: [[0, 0], [0, 0]] }).ok && !E.act(S, { t: 'use', i: 1, cells: [[0, 0]] }).ok && E.view(S).cards.length === 2, 'it is not used on no bubbles, on more than it takes, on the same bubble twice, or (Death) on fewer than 2');
	}
	{
		const ENH = [['c_magician', 'Lucky Card', 2], ['c_empress', 'Mult', 2], ['c_heirophant', 'Bonus', 2], ['c_lovers', 'Wild Card', 1], ['c_chariot', 'Steel Card', 1], ['c_justice', 'Glass Card', 1], ['c_devil', 'Gold Card', 1], ['c_tower', 'Stone Card', 1]];
		const bad = [];
		for (const [key, enh, n] of ENH) { const cells = [[1, 1], [5, 4]].slice(0, n), u = use(key, cells); if (!(u.r.ok && u.after.every((c, i) => c.enh === enh && c.id === u.before[i].id) && E.view(u.S).cards.length === 0 && count(u.S) === 52)) bad.push(key); }
		A(bad.length === 0, 'the eight enhancers make the picked bubbles Lucky, Mult, Bonus (2 each), Wild, Steel, Glass, Gold and Stone (1 each): bubbles that need not touch', bad);
		const SUITS = [['c_star', 'Diamonds'], ['c_moon', 'Clubs'], ['c_sun', 'Hearts'], ['c_world', 'Spades']], bad2 = [];
		for (const [key, suit] of SUITS) { const u = use(key, [[0, 0], [3, 3], [6, 6]]); if (!(u.r.ok && u.after.every((c, i) => c.suit === suit && c.rank === u.before[i].rank))) bad2.push(key); }
		A(bad2.length === 0, 'the four suit tarots turn up to 3 picked bubbles into Diamonds, Clubs, Hearts and Spades (their ranks stay)', bad2);
		const st = use('c_strength', [[2, 2], [4, 4]]), up = (r) => ({ 2: '3', 3: '4', 4: '5', 5: '6', 6: '7', 7: '8', 8: '9', 9: '10', 10: 'Jack', Jack: 'Queen', Queen: 'King', King: 'Ace', Ace: '2' }[r]);
		A(st.r.ok && st.after.every((c, i) => c.rank === up(st.before[i].rank) && c.suit === st.before[i].suit), 'Strength raises 2 picked bubbles by a rank', [st.before.map((c) => c.rank), st.after.map((c) => c.rank)]);
		const d = use('c_death', [[2, 0], [5, 5]]), d2 = use('c_death', [[5, 5], [2, 0]]);
		A(d.r.ok && d.after[0].key === d.before[1].key && d.after[1].key === d.before[1].key && d2.after[0].key === d2.before[1].key && d2.after[0].key !== d.after[0].key, 'Death: the 1st bubble picked becomes a copy of the 2nd (picked the other way round, it is the other one that changes)', [d.before.map((c) => c.key), d.after.map((c) => c.key), d2.after.map((c) => c.key)]);
		const hm = use('c_hanged_man', [[0, 1], [6, 3]]), v = E.view(hm.S);
		A(hm.r.ok && G().playing_cards.length === 50 && v.board.flat().filter(Boolean).length === 49 && v.deck === 1 && v.discard === 0 && !v.board.flat().some((c) => c.id === hm.before[0].id || c.id === hm.before[1].id), 'The Hanged Man destroys 2 picked bubbles: they leave the deck (50 cards), what was above them falls and the draw pile fills the gaps', [G().playing_cards.length, v.deck]);
	}
	{
		// a tarot that changes cards needs a board: not in the shop
		const S = toShop('ta-0'); mk('c_magician');
		const r = E.act(S, { t: 'use', i: 0, cells: [[0, 0]] });
		A(!r.ok && /during a blind/.test(r.error) && E.view(S).cards.length === 1, 'in the shop there is no board: a tarot that changes cards waits for a blind', r);
	}

	// ---- the tarots that take no bubbles
	{
		let S = blind(); mk('c_hermit'); const d0 = E.view(S).dollars; E.act(S, { t: 'use', i: 0 });
		A(E.view(S).dollars === d0 * 2, 'The Hermit doubles your money (up to $20 more)', [d0, E.view(S).dollars]);
		S = blind(); mk('c_emperor'); E.act(S, { t: 'use', i: 0 });
		A(E.view(S).cards.length === 2 && E.view(S).cards.every((c) => c.set === 'Tarot'), 'The Emperor makes 2 tarots (your cards are full)');
		S = blind(); mk('c_high_priestess'); E.act(S, { t: 'use', i: 0 });
		A(E.view(S).cards.length === 2 && E.view(S).cards.every((c) => c.set === 'Planet'), 'The High Priestess makes 2 planets');
		S = blind(); mk('c_empress'); E.act(S, { t: 'use', i: 0, cells: [[0, 0]] }); mk('c_fool'); E.act(S, { t: 'use', i: 0 });
		A(E.view(S).cards.length === 1 && E.view(S).cards[0].key === 'c_empress', 'The Fool makes the last tarot or planet used (The Empress)', E.view(S).cards);
		S = blind('tar-1', ['j_joker']); mk('c_judgement'); E.act(S, { t: 'use', i: 0 });
		A(E.view(S).jokers.length === 2 && live(E.view(S).jokers[1].key), 'Judgement makes a joker of the game');
		S = blind('tar-1', ['j_joker', 'j_joker']); mk('c_temperance'); const t0 = E.view(S).dollars; E.act(S, { t: 'use', i: 0 });
		A(E.view(S).dollars === t0 + 2, 'Temperance pays the sell value of your jokers ($1 each for two Jokers)', [t0, E.view(S).dollars]);
		S = blind('tar-1', ['j_joker']); mk('c_wheel_of_fortune'); G().GAME.probabilities.normal = 4; E.act(S, { t: 'use', i: 0 });
		A(['foil', 'holo', 'polychrome'].includes(E.view(S).jokers[0].edition), 'The Wheel of Fortune (its 1 in 4 made certain for the test) gives a joker an edition: ' + E.view(S).jokers[0].edition);
	}

	// ---- what the tarots make plays on the board
	{
		const score = (key, cell, path) => { const S = blind(); if (key) { mk(key); E.act(S, { t: 'use', i: 0, cells: [cell] }); } const s0 = E.view(S).score; E.act(S, { t: 'pop', path }); return E.view(S).score - s0; };
		const base = score(null, null, [[3, 3]]);
		A(score('c_heirophant', [3, 3], [[3, 3]]) === base + 30 && score('c_empress', [3, 3], [[3, 3]]) === base * 5 && score('c_justice', [3, 3], [[3, 3]]) === base * 2, 'a Bonus bubble scores +30 Chips, a Mult bubble +4 Mult, a Glass bubble X2 Mult', [base, score('c_heirophant', [3, 3], [[3, 3]]), score('c_empress', [3, 3], [[3, 3]])]);
		A(score('c_chariot', [4, 4], [[3, 3]]) === Math.floor(base * 1.5) && score('c_chariot', [5, 5], [[3, 3]]) === base, 'a Steel bubble gives X1.5 Mult from the ring (touching the chain), and nothing from further off', [base, score('c_chariot', [4, 4], [[3, 3]])]);
		A(score('c_tower', [3, 3], [[3, 3]]) === 5 + 50, 'a Stone bubble scores its 50 Chips');
	}

	// ---- packs
	{
		let T = null; for (let k = 0; k < 40 && !T; k++) { const U = toShop('ta-' + k, 99); if (packAt(U, /Arcana/) >= 0) T = U; }
		const pk = E.view(T).packs[packAt(T, /Arcana/)];
		E.act(T, { t: 'pack', i: packAt(T, /Arcana/) });
		let v = E.view(T);
		A(T.phase === 'pack' && v.board.flat().filter(Boolean).length === 7 && v.deck === 45 && v.board.every((col) => col[0] && !col[0].down && col.slice(1).every((c) => !c)) && v.pack.cards.every((c) => c.set === 'Tarot' || c.set === 'Spectral'), 'an ' + pk.name + ' opens on tarots and deals one row of 7 bubbles to pick from (face up: no blind is on; the other 45 cards stay in the deck)', [T.phase, v.pack]);
		const ti = v.pack.cards.findIndex((c) => c.pick), tc = v.pack.cards[ti], cells = [[1, 0], [3, 0], [5, 0]].slice(0, tc.pick.min === 2 ? 2 : Math.min(tc.pick.max, 3)), before = cells.map((c) => v.board[c[0]][c[1]]);
		A(ti >= 0 && !E.act(T, { t: 'take', i: ti }).ok && !E.act(T, { t: 'pop', path: [[0, 0]] }).ok && !E.act(T, { t: 'bomb', at: [3, 3] }).ok, 'a tarot of the pack that changes cards is not taken without bubbles; the pack\'s board is for picking only (no chain, no tool)');
		const r = E.act(T, { t: 'take', i: ti, cells }); v = E.view(T);
		A(r.ok && (T.phase === 'shop' ? v.board.flat().filter(Boolean).length === 0 && v.deck === G().playing_cards.length : v.pack.picks >= 1), tc.name + ' is taken on the bubbles picked; when the pack closes its board goes back into the deck', [T.phase, v.deck]);
		if (T.phase === 'pack') { E.act(T, { t: 'skip' }); v = E.view(T); }
		A(T.phase === 'shop' && v.board.flat().filter(Boolean).length === 0 && v.deck === G().playing_cards.length, 'back in the shop: no board, every card in the deck');
		const changed = G().playing_cards.filter((c) => before.some((b) => b.id === c.sort_id));
		A(tc.key === 'c_hanged_man' ? changed.length === 0 : changed.length === before.length, 'the bubbles it changed are cards of your deck for the blinds to come');
		// skipped
		let U = null; for (let k = 0; k < 40 && !U; k++) { const W = toShop('ta-' + k, 99); if (packAt(W, /Arcana/) >= 0) U = W; }
		E.act(U, { t: 'pack', i: packAt(U, /Arcana/) }); E.act(U, { t: 'skip' });
		A(U.phase === 'shop' && E.view(U).board.flat().filter(Boolean).length === 0 && E.view(U).deck === 52 && E.act(U, { t: 'next' }).ok && E.act(U, { t: 'blind' }).ok && count(U) === 52 && E.view(U).board.flat().filter(Boolean).length === 49, 'an Arcana pack skipped: its board goes back, and the next blind deals as ever');
	}
	{
		let T = null; for (let k = 0; k < 40 && !T; k++) { const U = toShop('ta-' + k, 99); if (packAt(U, /Standard/) >= 0) T = U; }
		E.act(T, { t: 'pack', i: packAt(T, /Standard/) });
		const v = E.view(T), c = v.pack.cards[0];
		A(T.phase === 'pack' && v.pack.cards.length >= 3 && v.pack.cards.every((x) => x.set === 'Card' && x.face && x.face.rank && x.face.suit && x.name) && v.board.flat().filter(Boolean).length === 0, 'a Standard Pack opens on playing cards (no board is dealt for it)', v.pack.cards.slice(0, 2));
		E.act(T, { t: 'take', i: 0 }); if (T.phase === 'pack') E.act(T, { t: 'skip' });
		A(G().playing_cards.length === 53 && G().playing_cards.some((x) => x.sort_id === c.id) && E.view(T).deck === 53, 'the card chosen joins your deck (53 cards)');
	}

	// ---- the record, with the run's own money: an Arcana pack and the bubbles picked
	{
		let done = null;
		for (let k = 0; k < 80 && !done; k++) {
			const S = toShop('tarec-' + k), v = E.view(S), pi = v.packs.findIndex((p) => /Arcana/.test(p.name) && p.cost <= v.dollars);
			if (pi < 0) continue;
			E.act(S, { t: 'pack', i: pi });
			const ti = E.view(S).pack.cards.findIndex((c) => c.pick && c.key !== 'c_hanged_man'); if (ti < 0) continue;
			const need = E.view(S).pack.cards[ti].pick;
			if (!E.act(S, { t: 'take', i: ti, cells: [[2, 0], [4, 0]].slice(0, Math.max(need.min, Math.min(2, need.max))) }).ok) continue;
			if (S.phase === 'pack') E.act(S, { t: 'skip' });
			E.act(S, { t: 'next' }); E.act(S, { t: 'blind' }); done = S;
		}
		const R = done && E.replay(done.seed, done.acts);
		A(R && JSON.stringify(E.view(R).board) === JSON.stringify(E.view(done).board) && /k.t.[BC]/.test(done.acts), 'a run that opened an Arcana pack and used a tarot on picked bubbles replays from its record to the same board', done && done.acts);
	}

	// ---- a run begun under the earlier rules
	{
		Eng.newGame('ta-0', 5); const H = { S: { get phase() { return Eng.view().phase; } }, view: () => ({ ...Eng.view(), handLevels: Eng.view().levels }), act: (a) => Eng.act(a) };
		for (let i = 0; i < 40 && step(H, 'best') !== 'shop'; i++) { /* the Small Blind */ }
		const sets = new Set(), kinds = new Set();
		for (let n = 0; n < 10; n++) { Eng.view().shopJokers.forEach((j) => sets.add(j.set)); Eng.view().packs.forEach((p) => kinds.add(p.name.replace(/^(Jumbo|Mega) /, ''))); G().GAME.dollars = 99; Eng.act({ t: 'reroll' }); }
		A(Eng.view().rev === 5 && !sets.has('Tarot') && !kinds.has('Arcana Pack') && !kinds.has('Standard Pack') && Eng.decode('vFBuAkBtA') && Eng.decode('vFBuAkBtA').length === 4 && Eng.decode('vGBuAAkBtBBI').length === 4 && Eng.decode('vGBuAAkBtBBI')[3].cells.length === 1, 'a run of revision 5 has no tarots and no Arcana or Standard packs; its record\'s "use" and "take" name no bubbles, a newer record\'s do');
	}

	// ---- the six jokers that came with tarots
	{
		A(['j_8_ball', 'j_superposition', 'j_vagabond', 'j_hallucination', 'j_fortune_teller', 'j_cartomancer'].every((k) => live(k) && JOKERS[k].batch === 5), '8 Ball, Superposition, Vagabond, Hallucination, Fortune Teller and Cartomancer are live (batch 5)');
		let S = E.create('tar-1'); give('j_cartomancer'); E.act(S, { t: 'blind' });
		A(E.view(S).cards.length === 1 && E.view(S).cards[0].set === 'Tarot', 'Cartomancer makes a tarot when a blind is taken');
		S = blind('tar-1', ['j_fortune_teller']); mk('c_hermit'); E.act(S, { t: 'use', i: 0 }); mk('c_hermit'); E.act(S, { t: 'use', i: 0 });
		A(/Currently \+2\b/.test(E.view(S).jokers[0].text), 'Fortune Teller: +1 Mult for each tarot used this run', E.view(S).jokers[0].text);
		S = blind('tar-1', ['j_vagabond']); G().GAME.dollars = 3; E.act(S, { t: 'pop', path: [[0, 0]] });
		A(E.view(S).cards.length === 1 && E.view(S).cards[0].set === 'Tarot', 'Vagabond makes a tarot when a chain is popped with $4 or less');
		S = toShop('ta-0', 99, ['j_hallucination']); G().GAME.probabilities.normal = 2; E.act(S, { t: 'pack', i: 0 });
		A(E.view(S).cards.length === 1 && E.view(S).cards[0].set === 'Tarot', 'Hallucination (its 1 in 2 made certain) makes a tarot when a booster pack is opened');
		S = blind('tar-1', ['j_8_ball']); G().GAME.probabilities.normal = 4;
		{ const v = E.view(S); let c8 = null; for (let x = 0; x < 7 && !c8; x++) for (let y = 0; y < 7 && !c8; y++) if (v.board[x][y].rank === '8') c8 = [x, y]; E.act(S, { t: 'pop', path: [c8] }); }
		A(E.view(S).cards.length === 1 && E.view(S).cards[0].set === 'Tarot', '8 Ball (its 1 in 4 made certain) makes a tarot when an 8 is scored');
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
