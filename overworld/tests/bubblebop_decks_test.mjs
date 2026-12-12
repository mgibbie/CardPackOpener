// bubblebop_decks_test.mjs — THE DECKS (rules revision 15; owner, 2026-12-11: "add a deck picker"; Balatro's decks earn
// stars; all are open from the start; the default is the Red Deck and there is no plain deck).
//   node overworld/tests/bubblebop_decks_test.mjs
//   - the list is Balatro's fifteen, in a fixed order, each in the board's words
//   - a run with no deck named is played on the Red Deck (2 Bombs); a run of an older revision has no deck (1 Bomb)
//   - each deck does on the board what it says: Bombs, chains, chain length, money, cards, vouchers, slots
//   - a record's head names its deck, and replays to it; a deck that is not one, or a mod's whose mod is not on, is refused
//   - a mod's deck may be played only with its mod on (so it is practice); Balatro's decks are not practice
//   - a whole run by the bot on every deck replays to the same end
import * as E from '../../bubblebop/js/solo.js';
import * as Eng from '../../bubblebop/js/engine.js';
import '../../bubblebop/js/modsource.js';
import { step, nodeHook } from './bubblebop_lib.mjs';
// (the record head's letter for the rules now in force: a new revision moves it)
const REV = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[E.RULES_REV];

let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + JSON.stringify(extra).slice(0, 900) : '')); } };
const G = () => Eng._G();
const items = (S) => E.view(S).items.map((i) => i.id + i.left).join();
const begin = (deck, seed = 'deck-1', more = {}) => { const S = E.create(seed, undefined, { deck, ...more }); const before = E.view(S); E.act(S, { t: 'blind' }); return { S, before, v: E.view(S) }; };
/** A whole run by the bot: '' if it ended, kept its cards and replays; else what went wrong. */
function wholeRun(seed, opts) {
	const S = E.create(seed, undefined, opts), H = nodeHook(E, S);
	for (let g = 0; g < 2500 && S.phase !== 'lost' && S.phase !== 'won'; g++) {
		if (S.phase === 'shop') { for (let i = 0; i < (E.view(S).shopJokers || []).length; i++) { const c = E.view(S).shopJokers[i]; if (c.cost <= E.view(S).dollars) E.act(S, { t: 'joker', i }); } for (let i = E.view(S).cards.length - 1; i >= 0; i--) E.act(S, { t: 'use', i }); E.act(S, { t: 'next' }); continue; }
		if (S.phase === 'play') { const w = E.view(S); if (w.board.flat().filter(Boolean).length + w.deck + w.discard !== G().playing_cards.length) return 'cards out of place'; }
		const b = S.acts.length, ph = S.phase; step(H, 'best'); if (S.acts.length === b && S.phase === ph) return 'stuck in ' + ph;
	}
	const R = E.replay(S.seed, S.acts);
	return R && R.phase === S.phase && R.level === S.level && E.view(R).dollars === E.view(S).dollars && E.view(R).runDeck.key === E.view(S).runDeck.key ? '' : 'the replay differs';
}

try {
	// ---- the list
	{
		const list = E.decksFor();
		A(list.length === 15 && list.map((d) => d.key).join() === E.DECKS.join() && E.DECKS[0] === 'b_red' && E.DEFAULT_DECK === 'b_red' && E.DECKS[14] === 'b_erratic', 'the decks are Balatro\'s fifteen, Red first, in a fixed order', list.map((d) => d.key));
		const by = Object.fromEntries(list.map((d) => [d.key, d]));
		A(by.b_red.name === 'Red Deck' && by.b_red.text === '+1 Bomb every round' && /^\+2 chain length/.test(by.b_painted.text) && /\$1 per Bombs? left/.test(by.b_green.text) && list.every((d) => d.name && d.text && !/[{}]/.test(d.text) && !/discard|hand size/i.test(d.text)), 'each reads in the board\'s words (Red Deck: +1 Bomb every round; Painted Deck: +2 chain length)', list.map((d) => d.text));
	}
	// ---- the default, and the revisions before
	{
		const { S, v } = begin(undefined);
		A(v.runDeck && v.runDeck.key === 'b_red' && items(S) === 'bomb2,magnet2' && new RegExp('^v' + REV + '[AB]B$').test(S.acts), 'a run with no deck named is played on the Red Deck: 2 Bombs, 2 Magnets; its record\'s head names no deck (' + S.acts + ')', [v.runDeck, items(S), S.acts]);
		const O = E.create('deck-1', 14); E.act(O, { t: 'blind' });
		A(E.view(O).runDeck === null && items(O) === 'bomb1,magnet2', 'a run of revision 14 has no deck: 1 Bomb, as it was');
		const bad = E.create('deck-1', undefined, { deck: 'j_joker' }), bad2 = E.view(bad).runDeck.key; await E.loadMods(['mikas']); const modless = E.create('deck-1', undefined, { deck: 'b_mmc_prime' });
		A(bad2 === 'b_red' && E.view(modless).runDeck.key === 'b_red', 'a deck that is not one, or a mod\'s deck with its mod off, is not played: the Red Deck is');
	}
	// ---- what each does on the board
	{
		const base = begin('b_yellow');   // (a deck that touches none of the counts below)
		A(items(base.S) === 'bomb1,magnet2' && base.v.hands === 4 && base.v.chainMax === 5 && base.before.dollars === 14, 'Yellow Deck: $10 more to start (and 1 Bomb, 4 chains, a chain of 5: what the other decks change)', [items(base.S), base.v.hands, base.v.chainMax, base.before.dollars]);
		const blue = begin('b_blue'), black = begin('b_black'), painted = begin('b_painted');
		A(blue.v.hands === 5 && items(blue.S) === 'bomb1,magnet2', 'Blue Deck: 5 chains a round');
		A(black.v.hands === 3 && black.v.jokerSlots === 6, 'Black Deck: 3 chains a round, 6 joker slots', [black.v.hands, black.v.jokerSlots]);
		A(painted.v.chainMax === 7 && painted.v.jokerSlots === 4, 'Painted Deck: a chain of up to 7, 4 joker slots', [painted.v.chainMax, painted.v.jokerSlots]);
		const ab = begin('b_abandoned');
		A(G().playing_cards.length === 40 && G().playing_cards.every((c) => !['Jack', 'Queen', 'King'].includes(c.base.value)) && ab.v.board.flat().filter(Boolean).length === 40 && ab.v.deck === 0, 'Abandoned Deck: 40 cards and no face card; the board is dealt with 9 gaps and nothing waits in the draw pile', [G().playing_cards.length, ab.v.deck]);
		begin('b_checkered');
		A(G().playing_cards.filter((c) => c.base.suit === 'Spades').length === 26 && G().playing_cards.filter((c) => c.base.suit === 'Hearts').length === 26, 'Checkered Deck: 26 Spades and 26 Hearts');
		const magic = begin('b_magic'), zodiac = begin('b_zodiac');
		A(magic.before.cards.map((c) => c.name).join() === 'The Fool,The Fool' && magic.before.owned.some((x) => x.key === 'v_crystal_ball'), 'Magic Deck: two Fools in the card slots and the Crystal Ball voucher', [magic.before.cards.map((c) => c.name), magic.before.owned]);
		A(['v_tarot_merchant', 'v_planet_merchant', 'v_overstock_norm'].every((k) => zodiac.before.owned.some((x) => x.key === k)), 'Zodiac Deck: Tarot Merchant, Planet Merchant and Overstock', zodiac.before.owned);
		const plasma = begin('b_plasma'), red = begin('b_red');
		A(plasma.v.blind.chips === red.v.blind.chips * 2 && red.v.blind.chips > 0, 'Plasma Deck: the blind\'s target is doubled', [plasma.v.blind.chips, red.v.blind.chips]);
		const p0 = E.view(plasma.S).score; E.act(plasma.S, { t: 'pop', path: [[3, 3]] }); const r0 = E.view(red.S).score; E.act(red.S, { t: 'pop', path: [[3, 3]] });
		A(E.view(plasma.S).score - p0 > E.view(red.S).score - r0, 'and its Chips and Mult are balanced when a chain scores (the same bubble scores more than on the Red Deck)', [E.view(plasma.S).score - p0, E.view(red.S).score - r0]);
	}
	// ---- the record
	{
		const { S } = begin('b_painted', 'deck-3', { pages: true });
		A(new RegExp('^v' + REV + 'FAL').test(S.acts), 'a record\'s head names a deck that is not the Red Deck (Pages on, Painted Deck: ' + S.acts.slice(0, 5) + ')', S.acts);
		const R = E.replay('deck-3', S.acts);
		A(R && E.view(R).runDeck.key === 'b_painted' && E.view(R).chainMax === 7 && E.view(R).opts.pages === true, 'and replays to it');
		A(E.replay('deck-3', 'vPEAZB') === null && E.replay('deck-3', 'vPEBAB') === null && E.replay('deck-3', 'vOEALB') === null, 'a head naming a deck that is not in the list, a mod\'s deck with no mod in the run, or a deck under revision 14, is no record');
		A(!E.practiceRun(S.acts) && !E.practiceRun('vPAB'), 'a run on one of Balatro\'s decks is not practice');
	}
	// ---- a mod's decks
	{
		const list = E.decksFor(['mikas']).filter((d) => d.mod === 'mikas');
		A(list.length === 7 && list.every((d) => d.name && d.text) && E.decksFor().length === 15, 'with Mika\'s on, its 7 decks join the list (and not without it)', list.map((d) => d.name));
		const { S, v } = begin('b_mmc_prime', 'deck-4', { mods: ['mikas'] });
		A(v.runDeck.key === 'b_mmc_prime' && v.jokers.some((j) => /Prime Time/.test(j.name)) && G().playing_cards.every((c) => ['2', '3', '5', '7', 'Ace'].includes(c.base.value)), 'Prime Deck (Mika\'s): only prime cards, and the Prime Time joker', [v.jokers.map((j) => j.name), [...new Set(G().playing_cards.map((c) => c.base.value))]]);
		const R = E.replay('deck-4', S.acts);
		A(R && E.view(R).runDeck.key === 'b_mmc_prime' && !!E.practiceRun(S.acts), 'its record names the deck by its mod and replays; the run is practice (its mod is on)', S.acts);
	}
	// ---- whole runs
	{
		const bad = [];
		for (const deck of E.DECKS) { const why = wholeRun('deckrun-' + deck.slice(2), { deck, pages: deck.length % 2 === 0 }); if (why) bad.push(deck + ': ' + why); }
		A(bad.length === 0, 'a whole run by the bot on each of the 15 decks: none stuck, every card in one place, each replays to the same end on the same deck', bad);
		await E.loadMods(['sylviesilly', 'omertadeck']);
		const mbad = []; let mcount = 0;
		for (const d of E.decksFor(['mikas', 'sylviesilly', 'omertadeck']).filter((x) => x.mod)) { mcount++; let why = ''; try { why = wholeRun('mdeckrun-' + d.key.slice(-6), { deck: d.key, mods: [d.mod] }); } catch (e) { why = String(e && e.stack).split('\n').slice(0, 2).join(' | '); } if (why) mbad.push(d.key + ': ' + why); }
		A(mbad.length === 0 && mcount === 12, 'and on each of the 12 decks of Mika\'s, Sylvie\'s and Omerta Deck', [mcount, mbad]);
	}
	// ---- bubbles are never Negative (owner, 2026-12-11: "only jokers can be negative")
	{
		const S = E.create('neg-1'); E.act(S, { t: 'blind' });
		const R = Eng._R(), bub = R.byId.get(R.board[2][2]), card = G().playing_cards.find((c) => c.area === G().deck) || G().playing_cards[0];
		bub.set_edition({ negative: true }, true, true); card.set_edition({ negative: true }, true, true);
		const { add_joker, E_MANAGER } = await import('../../micatro/js/engine/core.js');
		const j = add_joker('j_joker'); E_MANAGER.flush(); j.set_edition({ negative: true }, true, true);
		E.act(S, { t: 'magnet', a: [0, 0], b: [1, 1] });
		A(!bub.edition && !card.edition && !!(j.edition && j.edition.negative) && E.view(S).board[2][2].edition === undefined, 'a bubble (or a card of the deck) made Negative, by whatever means, is not Negative after the next action; a joker keeps its Negative');
		const O = E.create('neg-1', 14); E.act(O, { t: 'blind' }); const ob = Eng._R().byId.get(Eng._R().board[2][2]); ob.set_edition({ negative: true }, true, true); E.act(O, { t: 'magnet', a: [0, 0], b: [1, 1] });
		A(!!(ob.edition && ob.edition.negative), '(a run of revision 14 plays as it was)');
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
