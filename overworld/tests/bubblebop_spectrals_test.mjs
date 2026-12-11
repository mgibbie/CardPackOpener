// bubblebop_spectrals_test.mjs — BUBBLEBOP'S SPECTRALS (stage 3 of Plans/BUBBLEBOP_PLAN.md, part 3). Micatro's own 18,
// from Spectral packs (and The Soul and Black Hole from the other packs). What is Bubblebop's:
//   - the ones that pick a card (Talisman, Deja Vu, Trance, Medium, Aura, Cryptid) take 1 bubble picked on the board
//   - the ones that act on "the cards in your hand" (Familiar, Grim, Incantation, Sigil, Ouija, Immolate) act on a
//     random 3 x 3 of the board; the cards they make join the deck (and drop in, during a blind)
//   - Ouija's and Ectoplasm's -1 hand size is -1 chain length (never under 4)
//   - a Spectral pack deals a board to act on, as an Arcana pack does
//   - the three jokers that needed them: Sixth Sense, Seance, Perkeo
//   node overworld/tests/bubblebop_spectrals_test.mjs
import * as E from '../../bubblebop/js/solo.js';
import * as Eng from '../../bubblebop/js/engine.js';
import { JOKERS, live } from '../../bubblebop/js/jokers.js';
import { add_joker, create_card, E_MANAGER, P_CENTERS } from '../../micatro/js/engine/core.js';
import { step, nodeHook } from './bubblebop_lib.mjs';

let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + JSON.stringify(extra).slice(0, 700) : '')); } };
const G = () => Eng._G();
const give = (key) => { const c = add_joker(key); E_MANAGER.flush(); return c; };
const mk = (key) => { const c = create_card(P_CENTERS[key].set, G().consumeables, null, null, null, null, key); c.add_to_deck(); G().consumeables.emplace(c); E_MANAGER.flush(); return c; };
const blind = (keys = [], seed = 'sp-1') => { const S = E.create(seed); keys.forEach(give); E.act(S, { t: 'blind' }); return S; };
const toShop = (seed, rich = 0, keys = []) => { const S = E.create(seed), H = nodeHook(E, S); keys.forEach(give); for (let i = 0; i < 40 && step(H, 'best') !== 'shop'; i++) { /* the Small Blind */ } if (rich) G().GAME.dollars = rich; return S; };
const bubbles = (S) => E.view(S).board.flat().filter(Boolean);
const count = (S) => { const v = E.view(S); return bubbles(S).length + v.deck + v.discard; };
/** Use spectral `key` in a fresh blind (on `cells`, if it takes any). */
const use = (key, cells, keys = []) => { const S = blind(keys); mk(key); const item = E.view(S).cards[0], v0 = E.view(S), r = E.act(S, { t: 'use', i: 0, ...(cells ? { cells } : {}) }); return { S, r, item, v0, v: E.view(S), ev: (r.events || []).find((e) => e.t === 'changed') }; };

try {
	// ---- one bubble picked
	{
		const bad = [];
		for (const [key, seal] of [['c_talisman', 'Gold'], ['c_deja_vu', 'Red'], ['c_trance', 'Blue'], ['c_medium', 'Purple']]) { const u = use(key, [[3, 3]]); if (!(u.r.ok && JSON.stringify(u.item.pick) === '{"min":1,"max":1}' && u.v.board[3][3].seal === seal && u.v.board[3][3].id === u.v0.board[3][3].id && /picked bubble$/.test(u.item.text) && !use(key).r.ok && !use(key, [[3, 3], [4, 4]]).r.ok)) bad.push([key, u.item.text]); }
		A(bad.length === 0, 'Talisman, Deja Vu, Trance and Medium put a Gold, Red, Blue and Purple Seal on 1 picked bubble (not on none, not on 2)', bad);
		const a = use('c_aura', [[3, 3]]);
		A(a.r.ok && a.item.pick.max === 1 && ['foil', 'holo', 'polychrome'].includes(a.v.board[3][3].edition) && !use('c_aura').r.ok, 'Aura gives 1 picked bubble an edition (' + a.v.board[3][3].edition + ')', a.item);
		const c = use('c_cryptid', [[3, 3]]), key = c.v0.board[3][3].key;
		A(c.r.ok && G().playing_cards.length === 54 && G().playing_cards.filter((x) => x.config.card.key === key).length === 3 && c.v.deck === 5 && bubbles(c.S).length === 49 && count(c.S) === 54 && c.item.text === 'Create 2 copies of 1 picked bubble in your deck', 'Cryptid makes 2 copies of 1 picked bubble: they join the deck (54 cards; the board is full, so they wait on top of the draw pile)', [G().playing_cards.length, c.v.deck]);
		E.act(c.S, { t: 'pop', path: [[0, 0], [1, 0]] });
		A(bubbles(c.S).filter((b) => b.key === key).length === 3 && E.view(c.S).deck === 3, 'they are the next bubbles to drop in (after a chain of 2, all three of that card are on the board)');
	}

	// ---- a random 3 x 3 of the board
	{
		const f = use('c_familiar'), g = use('c_grim'), n = use('c_incantation');
		const fOk = f.r.ok && (() => { use('c_familiar'); return G().playing_cards.length === 54; })();
		A(fOk && f.ev.lost.length === 1 && f.ev.cells.length === 9 && /random 3 x 3 of the board/.test(f.item.text) && f.item.area === true && !f.item.pick, 'Familiar destroys 1 random bubble of a random 3 x 3 and adds 3 Enhanced face cards to the deck (54 cards); it takes no picking', [f.ev, f.item]);
		use('c_grim'); const gN = G().playing_cards.length, gAces = G().playing_cards.filter((c) => c.base.value === 'Ace' && c.ability.name !== 'Default Base').length;
		use('c_incantation'); const iN = G().playing_cards.length;
		A(g.r.ok && gN === 53 && gAces === 2 && n.r.ok && iN === 55, 'Grim: 1 destroyed, 2 Enhanced Aces added (53). Incantation: 1 destroyed, 4 Enhanced numbered cards added (55)', [gN, gAces, iN]);
		const one = use('c_familiar'), gap = one.ev.lost[0];
		A(bubbles(one.S).length === 49 && one.v.deck === 5 && !!gap, 'during a blind the gap it leaves is filled at once from the top of the draw pile (one of the new cards drops in)', [one.v.deck]);
		const s = use('c_sigil'), cellsS = s.ev.cells.map(([x, y]) => s.v.board[x][y]);
		A(s.r.ok && s.ev.cells.length === 9 && new Set(cellsS.map((c) => c.suit)).size === 1 && cellsS.every((c, i) => c.rank === s.v0.board[s.ev.cells[i][0]][s.ev.cells[i][1]].rank) && count(s.S) === 52, 'Sigil turns the 9 bubbles of a random 3 x 3 into one suit (' + cellsS[0].suit + '); their ranks stay', s.ev.cells);
		const o = use('c_ouija'), cellsO = o.ev.cells.map(([x, y]) => o.v.board[x][y]);
		A(o.r.ok && new Set(cellsO.map((c) => c.rank)).size === 1 && o.v0.chainMax === 5 && o.v.chainMax === 4, 'Ouija turns them into one rank (' + cellsO[0].rank + 's), and the longest chain is one shorter (4)', [o.v.chainMax]);
		const o2 = use('c_ouija'); mk('c_ouija'); E.act(o2.S, { t: 'use', i: 0 });
		A(E.view(o2.S).chainMax === 4, 'a second Ouija does not take the longest chain under 4');
		const im = use('c_immolate');
		A(im.r.ok && im.ev.lost.length === 5 && im.v.dollars === im.v0.dollars + 20 && G().playing_cards.length === 47 && count(im.S) === 47 && bubbles(im.S).length === 47 && im.v.deck === 0, 'Immolate destroys 5 random bubbles of a random 3 x 3 and pays $20 (47 cards; the draw pile fills what it can)', [im.ev.lost.length, im.v.dollars - im.v0.dollars]);
		const same = use('c_sigil');
		A(JSON.stringify(same.ev.cells) === JSON.stringify(s.ev.cells), 'which 3 x 3 is the run\'s seed\'s to say: the same run, the same place');
		const shop = toShop('sp-1'); mk('c_sigil'); const no = E.act(shop, { t: 'use', i: 0 });
		A(!no.ok && /during a blind/.test(no.error), 'in the shop there is no board: these wait for a blind', no);
	}

	// ---- the ones that act on jokers, money and hands
	{
		const ank = use('c_ankh', null, ['j_joker', 'j_half', 'j_banner']), hex = use('c_hex', null, ['j_joker', 'j_half']);
		A(ank.v.jokers.length === 2 && ank.v.jokers[0].key === ank.v.jokers[1].key && hex.v.jokers.length === 1 && hex.v.jokers[0].edition === 'polychrome', 'Ankh copies a random joker and destroys the others; Hex makes one Polychrome and destroys the others', [ank.v.jokers.map((j) => j.key), hex.v.jokers]);
		const wr = use('c_wraith'), soul = use('c_soul'), bh = use('c_black_hole'), ec = use('c_ectoplasm', null, ['j_joker']);
		A(wr.v.jokers.length === 1 && wr.v.jokers[0].rarity === 3 && live(wr.v.jokers[0].key) && wr.v.dollars === 0, 'Wraith makes a Rare joker of the game and sets money to $0', wr.v.jokers);
		A(soul.v.jokers.length === 1 && soul.v.jokers[0].rarity === 4 && live(soul.v.jokers[0].key), 'The Soul makes a Legendary joker of the game: ' + (soul.v.jokers[0] && soul.v.jokers[0].name));
		A(Object.values(bh.v.handLevels).every((h) => h.level === 2), 'Black Hole levels every poker hand up');
		A(ec.v.jokers[0].edition === 'negative' && ec.v.jokerSlots === 6 && ec.v.chainMax === 4 && ec.item.text === 'Add Negative to a random Joker; -1 chain length', 'Ectoplasm makes a joker Negative (a 6th joker slot) and the longest chain one shorter', [ec.v.jokers, ec.v.jokerSlots, ec.v.chainMax]);
	}

	// ---- Spectral packs
	{
		const kinds = new Set(); let T = null;
		for (let k = 0; k < 60; k++) { const U = toShop('sp-' + k, 99); E.view(U).packs.forEach((p) => kinds.add(p.name.replace(/^(Jumbo|Mega) /, ''))); if (!T && E.view(U).packs.some((p) => /Spectral/.test(p.name))) { T = U; break; } }
		A(!!T, 'Spectral packs are in the shop (within 60 first shops)', [...kinds]);
		const pi = E.view(T).packs.findIndex((p) => /Spectral/.test(p.name));
		E.act(T, { t: 'pack', i: pi });
		let v = E.view(T);
		A(T.phase === 'pack' && bubbles(T).length === 7 && E.view(T).board.every((col) => col[0] && col.slice(1).every((c) => !c)) && v.pack.cards.length >= 2 && v.pack.cards.every((c) => c.set === 'Spectral'), 'a Spectral pack opens on spectrals and deals one row of 7 bubbles to act on', v.pack && v.pack.cards.map((c) => c.name));
		const i = v.pack.cards.findIndex((c) => c.pick || c.area), c = v.pack.cards[i >= 0 ? i : 0];
		const r = E.act(T, { t: 'take', i: i >= 0 ? i : 0, ...(c.pick ? { cells: [[3, 0]] } : {}) });
		if (T.phase === 'pack') E.act(T, { t: 'skip' });
		v = E.view(T);
		A(r.ok && T.phase === 'shop' && bubbles(T).length === 0 && v.deck === G().playing_cards.length, c.name + ' is taken; with the pack closed its board is back in the deck (' + v.deck + ' cards)', [r, v.deck]);
		E.act(T, { t: 'next' }); E.act(T, { t: 'blind' });
		A(count(T) === G().playing_cards.length && bubbles(T).length === Math.min(49, G().playing_cards.length), 'the next blind deals from the deck as it now is');
	}

	{
		// in a pack, "the cards in your hand" is the row the pack dealt: Sigil (put in the pack by the test) turns all 7 into one suit
		let T = null; for (let k = 0; k < 60 && !T; k++) { const U = toShop('sp-' + k, 99); if (E.view(U).packs.some((p) => /Spectral/.test(p.name))) T = U; }
		E.act(T, { t: 'pack', i: E.view(T).packs.findIndex((p) => /Spectral/.test(p.name)) });
		const sg = create_card('Spectral', G().pack_cards, null, null, null, null, 'c_sigil'); G().pack_cards.emplace(sg); E_MANAGER.flush();
		const at = E.view(T).pack.cards.findIndex((c) => c.key === 'c_sigil'), ids = E.view(T).board.map((col) => col[0].id);
		const r = E.act(T, { t: 'take', i: at }), suits = new Set(G().playing_cards.filter((c) => ids.includes(c.sort_id)).map((c) => c.base.suit));
		const ev = (r.events || []).find((e) => e.t === 'changed');
		A(r.ok && ev && ev.cells.length === 7 && ev.cells.every((c) => c[1] === 0) && suits.size === 1, 'a spectral that acts on "the cards in your hand", taken from a pack, acts on the whole row the pack dealt (Sigil: all 7 are one suit)', [ev && ev.cells.length, [...suits]]);
		while (T.phase === 'pack') E.act(T, { t: 'skip' });
	}

	// ---- a run begun under the earlier rules has no Spectral packs
	{
		const kinds = new Set();
		for (let k = 0; k < 30; k++) { Eng.newGame('sp-' + k, 6); const H = { S: { get phase() { return Eng.view().phase; } }, view: () => ({ ...Eng.view(), handLevels: Eng.view().levels }), act: (a) => Eng.act(a) }; for (let i = 0; i < 40 && step(H, 'best') !== 'shop'; i++) { /* the Small Blind */ } Eng.view().packs.forEach((p) => kinds.add(p.name.replace(/^(Jumbo|Mega) /, ''))); }
		A(!kinds.has('Spectral Pack') && kinds.has('Arcana Pack'), 'a run of revision 6: Arcana packs, no Spectral packs, over 30 first shops', [...kinds]);
	}

	// ---- the three jokers that came with spectrals
	{
		A(['j_sixth_sense', 'j_seance', 'j_perkeo'].every((k) => live(k) && JOKERS[k].batch === 6), 'Sixth Sense, Seance and Perkeo are live (batch 6)');
		const S = blind(['j_sixth_sense']), v = E.view(S); let six = null;
		for (let x = 0; x < 7 && !six; x++) for (let y = 0; y < 7 && !six; y++) if (v.board[x][y].rank === '6') six = [x, y];
		E.act(S, { t: 'pop', path: [six] });
		A(E.view(S).cards.length === 1 && E.view(S).cards[0].set === 'Spectral' && G().playing_cards.length === 51 && count(S) === 51, 'Sixth Sense: the first chain of a round being a single 6, the 6 is destroyed (51 cards) and a spectral is made', E.view(S).cards);
		const P = toShop('sp-1', 0, ['j_perkeo']); mk('c_pluto'); E.act(P, { t: 'next' });
		const cs = E.view(P).cards;
		A(cs.length === 2 && cs.every((c) => c.key === 'c_pluto') && cs.some((c) => c.edition === 'negative'), 'Perkeo: leaving the shop, a Negative copy of a card you hold is made', cs);
		// Seance: a Straight Flush makes a spectral (the test lays one out)
		const Q = blind(['j_seance']), R = Eng._R(), want = ['S_9', 'S_T', 'S_J', 'S_Q', 'S_K'], on = want.filter((k) => [...R.byId.values()].some((c) => c.config.card.key === k));
		if (on.length === 5) {
			want.forEach((k, i) => { let from = null; for (let x = 0; x < 7 && !from; x++) for (let y = 0; y < 7 && !from; y++) if (R.byId.get(R.board[x][y]).config.card.key === k) from = [x, y]; const a = R.board[i][0]; R.board[i][0] = R.board[from[0]][from[1]]; R.board[from[0]][from[1]] = a; });
			E.act(Q, { t: 'pop', path: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]] });
			A(E.view(Q).last.hand === 'Straight Flush' && E.view(Q).cards.length === 1 && E.view(Q).cards[0].set === 'Spectral', 'Seance: a Straight Flush makes a spectral');
		} else A(true, 'Seance: (this seed keeps a card of the test\'s Straight Flush in the draw pile; its rule is Micatro\'s own, played in bubblebop_jokers_test)');
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
