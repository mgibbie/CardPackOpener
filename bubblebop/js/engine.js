// bubblebop/js/engine.js — Bubblebop's rules. Plans/BUBBLEBOP_PLAN.md.
//
// A RUN IS A MICATRO RUN (micatro/js/engine: the port of Balatro's own rules) played on a board. Micatro keeps the
// antes and blinds, the score and the scoring, the money, the hands and the discards; this file keeps what is
// Bubblebop's own (board.js): which card is in which cell, the fall and the refill, the Magnet and the Bomb, and the
// stage 1 shop. Nothing of Micatro's is copied: a chain is handed to it as a played hand.
//
//   a chain            the bubbles of the path go to Micatro's hand in path order (the "played cards"), the ring's bubbles
//                      after them (the "cards held in hand"), the path is highlighted and played. Micatro scores it.
//   tool charges       are Micatro's discards. A Bomb IS a discard of the bubbles it clears. A Magnet spends one.
//   chain length       is Micatro's hand size, less the 3 a Balatro hand holds beyond the 5 it plays (8 -> 5).
//   the draw           Micatro never draws a hand here (the hook below): the board is dealt from its deck by this file,
//                      and what is left of the deck (3 cards) drops in from the top. What is popped or bombed is gone
//                      for the blind: the discard pile is not dealt back, and the board is allowed to have gaps.
//
// DETERMINISTIC from the seed: every shuffle is Micatro's seeded one. A run is its seed and its actions (`recipe()`,
// `replay()`), which is what a replay, a spectator's resume and the server's check of a run's stars all use.
// One run at a time (Micatro's engine is one game object): `newGame` starts over.
//
//   newGame(seed) -> view     act(action) -> { ok, error?, events? }     view() / label() / recipe()
//   replay(seed, acts, upTo?) -> view (the run after those actions)       starsFor() -> the stars the run is worth
// Actions:  { t: 'blind' }                       take the blind on offer (the board is dealt)
//           { t: 'pop', path: [[x, y], ...] }    play a chain
//           { t: 'magnet', a: [x, y], b: [x, y] }   swap two touching bubbles (a tool charge)
//           { t: 'bomb', at: [x, y] }            clear a 3 x 3 (a tool charge)
//           { t: 'cash' }                        after a blind is beaten: take the money, go to the shop
//           { t: 'buy', i }                      buy shop offer i          { t: 'next' }   leave the shop
//           { t: 'joker', i }                    buy the shop's joker i    { t: 'reroll' } new jokers in the shop, for money
//           { t: 'joker', i, use: true }         buy the shop's card i and use it at once (no card slot needed; `joker` as below)
//           { t: 'sell', i }                     sell your joker i         { t: 'move', i, to }  put your joker i at place `to`
//           { t: 'use', i, cells? }              use your consumable i (a planet levels its hand up; a tarot that changes
//                                                cards is used on the bubbles of `cells`, in the order picked)
//           { t: 'sellc', i }                    sell your consumable i
//           { t: 'pack', i }                     buy and open the shop's booster pack i
//           { t: 'pass' }                        skip the Small or Big Blind on offer, for its tag
//           { t: 'page', i }                     pick Page i of the 3 offered (the blind then begins)
//           { t: 'keep', i }                     keep card i of the open pack in your card slots (a mod's packs)
//           (`use` and `take` may name a joker to act on: { ..., joker: its place })
//           { t: 'cut', i }                      a Page's prize: remove card i of your deck
//           { t: 'voucher', i }                  buy the shop's voucher i       { t: 'boss' }   reroll the boss (a voucher's)
//           { t: 'take', i, cells? }             take card i of the open pack (a tarot: on `cells`)   { t: 'skip' }   leave the pack
import { newRun, act as mAct, G, STATES, pokerInfo, calculate_context } from '../../micatro/js/engine/run.js';
import { CardArea, LOC, ease_dollars, level_up_hand, pseudoseed, pseudorandom, localize, P_CENTERS, P_TAGS, P_BLINDS, card_eval_status_text, E_MANAGER } from '../../micatro/js/engine/core.js';
import { registerMod, callHook } from '../../micatro/js/mods/registry.js';
import * as BD from './board.js';
import { describe, describeTag, describeBlind } from '../../micatro/js/engine/describe.js';
import { describePage } from '../../micatro/js/engine/pages.js';
import { JOKERS, liveAt } from './jokers.js';
import { describeCenter } from '../../micatro/js/engine/describe.js';
import { glossary } from './glossary.js';
import { toView } from '../../micatro/js/engine/view.js';

// A RUN KEEPS THE RULES IT WAS BEGUN UNDER. From revision 3 a record begins with 'v' and its revision; a record with no
// such head is of revision 2. What a revision changes is which jokers the shop may hold (jokers.js REV_BATCH): a run
// begun before a new batch still replays, resumes and is paid as it was played.
//   3: the mapped jokers are in the shop
//   4: the jokers reworked for the grid are in the shop
//   5: PLANETS and booster packs (stage 3, part 1): the shop's card slots may hold a planet, its two pack slots hold
//      Celestial and Buffoon packs, and the stage 1 "level up" offers are gone (planets are how a hand is levelled)
//   6: TAROTS (stage 3, part 2): the shop's card slots may hold a tarot, its pack slots Arcana and Standard packs too. A
//      tarot that changes cards is used on bubbles picked on the board; an Arcana pack deals a board to pick from.
//   7: SPECTRALS (stage 3, part 3): Spectral packs are in the shop's pack slots
//   8: THE INVENTORY: each item has its own stock, refilled every blind (1 Bomb, 2 Magnets to start); the Bomb alone is
//      the "discard"; the shop sells an item for one blind or for the run
//   9: VOUCHERS (stage 4, part 1): the shop's voucher is for sale; Director's Cut and Retcon reroll the boss; with
//      Magic Trick the shop's card slots may hold a playing card
export const RULES_REV = 20, REV_MIN = 2, REV_PLANETS = 5, REV_TAROTS = 6, REV_SPECTRALS = 7, REV_ITEMS = 8, REV_VOUCHERS = 9, REV_TAGS = 10, REV_ROW = 11, REV_NO_HOUSE = 12, REV_PAGES = 13, REV_MODS = 14, REV_DECKS = 15, REV_FORESIGHT = 16, REV_ENERGY = 17, REV_AUDIT = 18, REV_BELL = 19, REV_BUYUSE = 20;
//  20: BUY & USE IS ONE ACTION (owner, 2026-12-26), Micatro's own: the card is never in your card slots, so it can be
//      bought and used with them full. Before, the page bought the card into a slot and then used it.
//  19: CERULEAN BELL (owner, 2026-12-25: "Chain must include it"): one bubble of the board rings, drawn at random, and every
//      chain has to pass through it, anywhere along its path. After each chain another bubble rings. A Bomb and a Magnet work
//      anywhere (a Bomb that clears the ringing bubble makes another ring). Before, the blind had no rule on the board.
//  18: THE JOKER AUDIT'S RULINGS (owner, 2026-12-12; tools/bubblebop_joker_audit.mjs, Plans/BUBBLEBOP_JOKER_AUDIT.md):
//      - THE FIRST DEAL: the jokers that read the round's first deal (Castform's forecast, the weather and terrain readers, the
//        Paradox Pokemon that pay in them) read the board's BOTTOM ROW of 7, dealt at the blind's start, as the hand dealt (the
//        owner, on the odds: the whole board would always forecast Sunny, red being half the deck; 7 bubbles give Micatro's odds).
//        It is sent as a deal of no cards drawn, so the opening deal is still no "cards drawn" to the jokers that count draws.
//      - MAGMAR: the round's first Bomb destroys its centre bubble for good and Magmar gains its Mult (Micatro: a first
//        discard of exactly 1 card, which a Bomb never is).
//      - SEVIPER: popping a chain of exactly 3, or dropping a Bomb in a corner, gives +1 chain length this round (Micatro: a
//        played or discarded hand of exactly 3).
//      - SHEDINJA (Pokermon+): its Wonder Guard and its money read only the bubbles beside the chain, side by side (not the
//        whole ring: about a hand's worth).
//  17: UNLIMITED ENERGY (owner, 2026-12-12: "Add the setting"): a run with Pokermon on may be begun with Pokermon's own
//      Unlimited Energy option (Micatro's: no joker's Energy has a limit, and the two vouchers that raise the limit, Energy
//      Search and Energy Research, are never offered). The record's switches say so (bit 8).
//  16: FORESIGHT READS ON INTO THE POPPED CARDS (owner, 2026-12-12: "Popped cards return", for Foresight only). Pokermon's
//      Foreseen cards are the top of the draw pile, which on the board is 3 cards at most and empty after the first chain;
//      past its end they are now the popped cards, in an order fixed by the seed (foresightOn below). The board never
//      refills from them.
//  14: MODS (Plans/BUBBLEBOP_MODS_PLAN.md, stage 2): a run may be begun with Micatro's mods. Its record's head names
//      them and the cards switched off in each. A card may be used on a joker, or on bubbles picked; a pack card kept.
//  13: A RUN CARRIES ITS SWITCHES (Plans/BUBBLEBOP_MODS_PLAN.md): after its revision, the head of a record has one
//      character of switches. The first: PAGES, Micatro's rule (after a blind is taken, 1 of 3 Pages must be picked: a
//      kind of card gets an effect for that round, the blind's target shifts, and there may be a prize).
export const PAGES_ENGINE_REV = 5;   // (the revision of Micatro's own rules a run with Pages plays on: pinned here)
//  12: The House is not rolled (owner, 2026-12-11: "get rid of the house")
//  11: a pack of tarots or spectrals deals ONE ROW of bubbles to use its cards on, not a whole board (owner, 2026-12-11:
//      "49 is way too many"); a spectral that acts on "the cards in your hand" acts on that whole row
//  10: TAGS (stage 4, part 2): a Small or Big Blind may be skipped for its tag   // (2: The Serpent is not rolled; bosses that turn cards face-down do so on the board; chains never shorter than 4)
export const STARS = Object.freeze({ BLIND: 3, WIN: 28 });          // owner, 2026-12-11: 3 a blind, 100 for a whole run
export const ANTES = 8, BLINDS = ANTES * 3;
export const SHOP = Object.freeze({ LEVELS: 3, LEVEL_PRICE: 3, HAND_PRICE: 4, TOOL_PRICE: 3 });   // stage 1's shop: tools, hands, level-ups
// THE INVENTORY (owner, 2026-12-11: "an inventory, not just a bomb and magnet button ... so I can add more single use
// items over time ... however many bombs or magnets you have should be replenished each blind"). An ITEM is used once;
// what you OWN of it comes back at every blind. A run starts with `start` of each. The shop sells a copy for the next
// blind only (`once`) or one to keep for the run (`keep`).
//   cells   how many bubbles are picked to use it; `touch`: each must touch the one before
//   TO ADD AN ITEM: an entry here, its action in the engine (how it changes the board, and its letter in a record), and
//   its picture in the page's ITEM_ART. The page's slots, the picking, the shop's offers and the stock are from this table.
// THE BOMB IS THE DISCARD (owner, 2026-12-11): the bubbles it clears are the cards discarded, and Bombs in stock are
// Balatro's discards left (a joker's "+1 discard each round" is +1 Bomb each blind; The Water leaves none). Its stock
// is therefore Micatro's own count. No other item is a discard.
export const ITEMS = Object.freeze({
	bomb: Object.freeze({ name: 'Bomb', start: 1, cells: 1, once: 1, keep: 5, text: 'Clears a bubble and the 8 around it. They score nothing and are gone for the blind.' }),
	magnet: Object.freeze({ name: 'Magnet', start: 2, cells: 2, touch: true, once: 1, keep: 5, text: 'Swaps two bubbles that touch.' }),
});
export const ITEM_OFFERS = 2;   // (how many item offers a shop has: one for a blind, one to keep)
export const ACTS_MAX = 4000;
const MOD = 'bubblebop';

// Micatro's blind descriptions come out of the data as {} where Lua had an empty table (its own tests do the same).
for (const d of Object.values((LOC.descriptions && LOC.descriptions.Blind) || {})) if (d.text && !Array.isArray(d.text)) d.text = Object.values(d.text);

registerMod({
	id: MOD, name: 'Bubblebop', hidden: true,   // (engine-internal: the board's rules)
	hooks: {
		// Micatro never draws a hand: the board is dealt and refilled here
		draw_hand_space: () => 0,
		// a Bomb is a discard of up to 9 bubbles (Micatro's own limit is 5 cards a discard)
		// (and with Splash a whole chain longer than 5 is played: see doPop)
		selection_limit: (n, what) => (what === 'discard' ? Math.max(n, (2 * BD.BOMB_R + 1) ** 2) : what === 'play' && R && R.pop && R.pop.five ? Math.max(n, R.pop.all) : n),
		// SPLASH ON A CHAIN LONGER THAN 5 (owner, 2026-12-11: "spares score in full"). Every bubble of the chain is played, so
		// each scores as a played card does (its chips, its seal and enhancement, the jokers that act on scored cards). The
		// poker hand is still the one its best 5 make: Micatro is handed those five when it asks what hand was played.
		poker_hand_cards: (cards) => (R && R.pop && R.pop.five && cards.length > R.pop.five.length && R.pop.five.every((c) => cards.includes(c)) ? R.pop.five : cards),
		// THE JOKERS REWORKED FOR THE GRID that Micatro's own rule cannot serve (the plan's table, batch 3). While a chain is
		// played (R.pop) or a Bomb goes off (R.bomb), these four answer here instead; anything else falls through to Micatro.
		//   Blue Joker     +2 Chips for each bubble on the board (Balatro: each card left in the deck)
		//   Blackboard     X3 Mult if no Heart or Diamond touches the chain side by side (Balatro: every card held in hand)
		//   Burnt Joker    the first Bomb of a round levels up the best poker hand among the bubbles it clears
		//   Trading Card   if the first tool of a round is a Bomb, its centre bubble is destroyed and $3 is earned
		calculate_joker: (card, context) => {
			if (!R || card.debuff || !(R.pop || R.bomb)) return undefined;
			const name = card.ability && card.ability.name;
			if (context.joker_main && R.pop) {
				if (name === 'Blue Joker') { const chips = card.ability.extra * R.pop.onBoard; return chips > 0 ? { message: localize({ type: 'variable', key: 'a_chips', vars: [chips] }), chip_mod: chips } : null; }
				if (name === 'Blackboard') return R.pop.black ? { message: localize({ type: 'variable', key: 'a_xmult', vars: [card.ability.extra] }), Xmult_mod: card.ability.extra } : null;
			}
			if (R.bomb && name === 'Burnt Joker' && context.pre_discard) {
				if (G.GAME.current_round.discards_used <= 0 && !context.hook && R.bomb.best) level_up_hand(context.blueprint_card || card, R.bomb.best, null, 1);
				return null;
			}
			// (from revision 18: the joker audit's rulings, Plans/BUBBLEBOP_JOKER_AUDIT.md)
			const key = card.config.center.key;
			if (R.rev >= REV_AUDIT && R.bomb && key === 'j_poke_magmar' && context.discard) {
				// MAGMAR: the round's first Bomb destroys its centre bubble for good, and Magmar gains its Mult
				if (context.blueprint || G.GAME.current_round.discards_used > 0 || context.other_card !== R.bomb.centre) return null;
				card.ability.extra.mult += card.ability.extra.mult_mod;
				card_eval_status_text(card, 'extra', null, null, null, { message: localize('k_upgrade_ex') });
				return { remove: true };
			}
			if (R.rev >= REV_AUDIT && R.bomb && key === 'j_poke_seviper' && context.pre_discard) {
				// SEVIPER: a Bomb dropped in a corner is the board's discard of 3 (a chain of exactly 3 is Micatro's own rule)
				if (!R.bomb.corner) return null;
				card_eval_status_text(context.blueprint_card || card, 'extra', null, null, null, { message: localize({ type: 'variable', key: 'a_handsize', vars: [card.ability.extra.h_size] }) });
				G.hand.change_size(card.ability.extra.h_size);
				G.GAME.round_resets.temp_handsize = (G.GAME.round_resets.temp_handsize || 0) + card.ability.extra.h_size;
				return null;
			}
			if (R.rev >= REV_AUDIT && R.pop && key === 'j_sonfive_shedinja' && !context.blueprint) {
				// SHEDINJA: only the bubbles beside the chain, side by side, are held for its Wonder Guard and its money
				if (context.individual && !context.end_of_round && context.cardarea === G.hand && !R.pop.beside.includes(context.other_card)) return null;
				if (context.cardarea === G.jokers && context.scoring_hand) {
					const ranks = new Set(R.pop.beside.map((c) => c.get_id()));
					card.ability.extra.money = card.ability.extra.money_mod * ranks.size;
					return null;
				}
			}
			if (R.bomb && name === 'Trading Card' && context.discard) {
				if (context.blueprint || G.GAME.current_round.discards_used > 0 || context.other_card !== R.bomb.centre) return null;
				ease_dollars(card.ability.extra);
				return { message: localize('$') + card.ability.extra, remove: true, card };
			}
			return undefined;
		},
	},
});

// ---------------------------------------------------------------- the run's own state (beside Micatro's G)
let R = null;   // { seed, board, area, acts, beaten, phase, shop, last, bonus: { hands, tools }, events }
const cardOf = (id) => (R && R.byId.get(id)) || null;
const cell = (p) => ({ x: p[0] | 0, y: p[1] | 0 });
const fail = (error) => ({ ok: false, error });
const evt = (e) => { if (R) R.events.push(e); };

/** The longest chain allowed: Micatro's hand size less the 3 cards a Balatro hand holds beyond those it plays. */
export const CHAIN_FLOOR = 4;   // (owner, 2026-12-11: whatever cuts the hand size, a chain may always be 4 long)
/** How many times a path may step over one bubble in a straight line: once with Shortcut (its rework for the grid). */
export const jumps = () => (G.jokers && G.jokers.cards.some((j) => j.ability.name === 'Shortcut' && !j.debuff) ? 1 : 0);
const held = (name) => G.jokers.cards.filter((j) => j.ability.name === name && !j.debuff);
/**
 * THE OWNER'S RULING ON "DRAWS 1 EXTRA CARD" (2026-12-11): +1 chain length instead. Cottonee ("the first hand drawn each
 * round draws 1 extra card"): for the first chain of each round. Minccino ("each discard draws 1 extra card (+1 hand size until your next
 * hand is played)"): the mod's own +1 hand size on a Bomb is that +1 chain length already; nothing is added here.
 */
const extraChain = () => (!R || !R.opts.mods.length || phaseNow() !== 'play' ? 0 : (G.GAME.current_round.hands_played === 0 ? G.jokers.cards.filter((j) => j.config.center.key === 'j_poke_cottonee' && !j.debuff).length : 0));
export const chainMax = () => Math.max(CHAIN_FLOOR, G.hand.config.card_limit - 3) + extraChain();
const toolsLeft = () => G.GAME.current_round.discards_left;
/** How many of an item are left this blind. (Before revision 8 the items shared one pool of charges: the discards.) */
const itemLeft = (id) => (R.rev < REV_ITEMS || id === 'bomb' ? G.GAME.current_round.discards_left | 0 : R.left[id] | 0);
/** How many of an item come back every blind. */
const itemOwn = (id) => (R.rev < REV_ITEMS || id === 'bomb' ? G.GAME.round_resets.discards | 0 : R.stock[id] | 0);
const handsLeft = () => G.GAME.current_round.hands_left;

const PACKS = [STATES.TAROT_PACK, STATES.PLANET_PACK, STATES.SPECTRAL_PACK, STATES.STANDARD_PACK, STATES.BUFFOON_PACK, STATES.MOD_PACK, STATES.MOD_PACK_HAND];   // (the last two: a mod's own packs, without and with a hand)
/** The packs whose cards act on cards: Balatro draws a hand for them; here a row of bubbles is dealt. */
const ROW_PACKS = [STATES.TAROT_PACK, STATES.SPECTRAL_PACK, STATES.MOD_PACK_HAND];
function phaseNow() {
	if (!R) return 'none';
	if (G.GAME.won) return 'won';
	if (G.STATE === STATES.GAME_OVER || G.GAME.over) return 'lost';
	if (G.STATE === STATES.BLIND_SELECT) return 'blind';
	if (G.STATE === STATES.SELECTING_HAND) return 'play';
	if (G.STATE === STATES.ROUND_EVAL) return 'eval';
	if (G.STATE === STATES.SHOP) return 'shop';
	if (PACKS.includes(G.STATE)) return 'pack';   // (a booster pack is open: take from it, or skip)
	if (G.STATE === STATES.PAGES) return 'pages';   // (a blind was taken: one of its 3 Pages must be picked)
	if (G.STATE === STATES.PAGE_REMOVE) return 'cut';   // (a Page's prize: a card of the deck is removed)
	return 'busy';
}
/** Move a card to one of Micatro's areas (from wherever it is). */
function moveTo(card, area) { if (card.area === area) return; if (card.area) card.area.remove_card(card); area.emplace(card); }
// WHAT IS POPPED OR BOMBED IS GONE FOR THE BLIND (owner, 2026-12-11: "I don't want anything dealt back from the top if it
// gets destroyed it is gone for the round it is ok for the board to not be full"). The discard pile is NOT shuffled back
// in: the few cards of the draw pile (3, from a 52-card deck on 49 cells) drop in from the top while they last, and
// after that the board has gaps. Every card is back for the next blind.
/** The top card of Micatro's deck, or null when the draw pile is empty. */
function drawOne() { return G.deck.cards.length ? G.deck.cards[G.deck.cards.length - 1] : null; }
// MICATRO ENDS A ROUND WHEN ITS HAND AND ITS DECK ARE BOTH EMPTY (in Balatro: no cards left to play). Here the cards are
// on the board and the draw pile is soon empty, so that is an ordinary moment. While Micatro plays a chain or a Bomb,
// one bubble of the board that is neither in it nor in its ring is left in Micatro's hand (the ANCHOR), so its hand is
// never empty while the board has bubbles. During a chain the anchor is debuffed for that moment, so it is not a "card
// held in hand" to anything; it goes back to its cell as it was. With no bubble left on the board and none in the
// draw pile, Micatro's rule is the right one: the blind ends.
function anchorFor(busy) { return R.area.cards.find((c) => !busy.includes(c)) || null; }
/** Fill the board's gaps from the deck, new bubbles from the top (board.js refillOrder). */
// FACE-DOWN BUBBLES (owner, 2026-12-11). The bosses that draw cards face-down in Balatro do it to the bubbles that drop
// onto the board: The House to the whole first board, The Mark to every face card, The Wheel to 1 in 7, The Fish to the
// ones that drop in after a chain. Micatro's blind is asked, card by card, as it is for a card drawn to hand. A face-down
// bubble can be put in a path, swapped and bombed like any other; what it is shows when it is popped. Nothing that is
// sent out of here (the view, the events) says what a face-down bubble is: it goes by a number of its own.
const blindOn = () => !!(G.GAME.blind && !G.GAME.blind.disabled && phaseNow() === 'play');
const isDown = (id) => R.down.has(id) && blindOn();
const pid = (id) => (isDown(id) ? R.alias.get(id) : id);
/** The ringing bubble's rule is in force: Cerulean Bell, and nothing has switched it off (Chicot, Luchador). */
const bellOn = () => R.rev >= REV_BELL && blindOn() && G.GAME.blind.name === 'Cerulean Bell';
/** The bubble that rings (R.bell, a card's id): another after a chain (`anew`), or when it has left the board. */
function ringBell(anew) {
	if (!bellOn()) { R.bell = null; return; }
	if (!anew && R.bell != null && R.board.some((col) => col.includes(R.bell))) return;
	const ids = R.board.flat().filter((id) => id != null);
	R.bell = ids.length ? ids[Math.floor(pseudorandom(pseudoseed('bb_bell')) * ids.length)] : null;
}
/** Where the ringing bubble is ([x, y], null if none rings). */
function bellAt() {
	if (!bellOn() || R.bell == null) return null;
	for (let x = 0; x < BD.W; x++) { const y = R.board[x].indexOf(R.bell); if (y >= 0) return [x, y]; }
	return null;
}
/** Why these cells cannot be popped as a chain ('' if they can): the board's rules, then the bell's. */
function chainError(path) {
	const err = BD.pathError(R.board, path, chainMax(), jumps());
	if (err) return err;
	const b = bellAt();
	return b && !path.some((c) => c.x === b[0] && c.y === b[1]) ? 'the chain must include the ringing bubble' : '';
}
function staysDown(c, why) {
	if (why === 'pack') return false;   // (a board dealt to pick from while a pack is open: no blind is on)
	const b = G.GAME.blind; if (!b || b.disabled) return false;
	const fish = b.name === 'The Fish', was = b.prepped;
	if (fish) b.prepped = why === 'pop' ? true : undefined;
	try { return !!b.stay_flipped(G.hand, c); } finally { if (fish) b.prepped = was; }
}
/** A bubble has left the board. */
const gone = (id) => { R.byId.delete(id); R.down.delete(id); };
function refill(why) {
	// A card Micatro itself drew to its hand (The Serpent draws 3 after every play or discard) is not on the board: on the
	// board, cards come in as bubbles from the top. It goes back on top of the draw pile, to drop in first.
	// (also a card a joker made and put in the hand: Certificate's sealed card, DNA's copy. Micatro adds to the BOTTOM of its
	// deck; the top, where bubbles are drawn from, is the end of the list.)
	sweepHand();
	// THE OWNER'S RULING ON BEARTIC (2026-12-11): the bubble it froze at the end of the last round is dealt onto the next
	// board for certain (in Micatro it stays in your hand). It goes to the top of the draw pile before the deal.
	if (why === 'deal' && R.opts.mods.length) { const fz = G.deck.cards.filter((c) => c.ability && c.ability.poke_frozen !== undefined); if (fz.length) G.deck.cards = G.deck.cards.filter((c) => !fz.includes(c)).concat(fz); }
	const order = BD.refillOrder(R.board), ids = [];
	for (let i = 0; i < order.length; i++) {
		const c = drawOne(); if (!c) break;
		moveTo(c, R.area); R.byId.set(c.sort_id, c); ids.push(c.sort_id);
		if (staysDown(c, why)) { R.down.add(c.sort_id); R.alias.set(c.sort_id, -(++R.aliasN)); }
	}
	const drops = BD.refill(R.board, ids);
	if (drops.length) evt({ t: 'drop', drops: drops.map((d) => ({ ...d, id: pid(d.id) })) });
	// THE OWNER'S RULING ON "CARDS DRAWN" (2026-12-11, Plans/BUBBLEBOP_MODS_PLAN.md): a card is drawn only when its bubble
	// DROPS IN after the deal (the opening deal of a blind does not count). The mods' jokers that count draws (Lugia, Klink,
	// Taillow, ...) are told of the bubbles that dropped in, as Micatro tells them of a hand drawn.
	if (R.opts.mods.length && (why === 'pop' || why === 'tool') && ids.length) { try { calculate_context({ hand_drawn: ids.map(cardOf).filter(Boolean) }); } catch (e) { /* a mod's own counter: never the board's undoing */ } }
}
/** Every card still on the board goes back to Micatro's deck (a blind is over). */
function clearBoard() {
	for (const c of R.area.cards.slice()) moveTo(c, G.deck);
	R.board = BD.emptyBoard(); R.byId = new Map(); R.down = new Set();
}
/** After a chain or a tool: what is left falls, and the gaps fill, unless the blind is over. */
function settle(why) {
	const moves = BD.fall(R.board);
	if (moves.length) evt({ t: 'fall', moves: moves.map((m) => ({ ...m, id: pid(m.id) })) });
	if (phaseNow() === 'play') refill(why); else clearBoard();
}
/** The stage 1 shop's offers, from the seed: level-ups of 3 poker hands, a hand for the next blind, a tool charge for it. */
function makeShop() {
	const hands = G.handlist.filter((h) => G.GAME.hands[h] && G.GAME.hands[h].visible !== false), pick = [];
	const key = 'bb_shop' + G.GAME.round_resets.ante + ':' + R.beaten;
	const pool = hands.slice();
	for (let i = 0; i < SHOP.LEVELS && pool.length; i++) pick.push(pool.splice(Math.floor(pseudorandom(pseudoseed(key + ':' + i)) * pool.length), 1)[0]);
	const levels = R.rev >= REV_PLANETS ? [] : pick.map((hand) => ({ k: 'level', hand, price: SHOP.LEVEL_PRICE, sold: false }));   // (planets level hands up now)
	if (R.rev < REV_ITEMS) return [...levels, { k: 'hand', price: SHOP.HAND_PRICE, sold: false }, { k: 'tool', price: SHOP.TOOL_PRICE, sold: false }];
	// (the inventory: an item for the next blind only, and an item to keep, each of a kind the seed picks)
	const ids = Object.keys(ITEMS), roll = (tag) => ids[Math.floor(pseudorandom(pseudoseed(key + ':' + tag)) * ids.length)], a = roll('once'), b = roll('keep');
	return [{ k: 'hand', price: SHOP.HAND_PRICE, sold: false }, { k: 'once', item: a, price: ITEMS[a].once, sold: false }, { k: 'keep', item: b, price: ITEMS[b].keep, sold: false }];
}

// ---------------------------------------------------------------- a new run
/** The mods a run may have: Micatro's own (its internal ones aside), by id. A mod's code and data load on demand. */
// (THE LIST IS FIXED, AND ONLY EVER ADDED TO AT ITS END: a record's head names a mod by its place here. The loader itself,
// Micatro's mods/index.js, is NOT imported by this file: the server bundles the engine to replay runs for stars, and a
// modded run is practice, so the server must not carry every mod's code. The page hands the loader in: modsource.js.)
export const MOD_IDS = Object.freeze(['pokermon', 'nacho', 'pokermonplus', 'riskofjesters', 'sylviesilly', 'milatro', 'mikas', 'olympus', 'inscrybed', 'tagteam', 'smirkeo', 'altavista', 'omertadeck', 'morefluff', 'betmma', 'bunco', 'reverie', 'autumnmood', 'autumncircus']);
let AVAILABLE = [];
/** Hand in Micatro's list of mods and their loaders (mods/index.js AVAILABLE). Without it no mod can be loaded. */
export function setModSource(list) { AVAILABLE = (list || []).filter((m) => MOD_IDS.includes(m.id)); }
const loaded = new Set();
/** Load these mods (and the ones they need). A run can only be begun, or replayed, with mods that are loaded. */
export async function loadMods(ids) {
	const want = []; const visit = (id) => { const m = AVAILABLE.find((x) => x.id === id); if (!m || want.includes(id)) return; (m.requires || []).forEach(visit); want.push(id); };
	(ids || []).filter((id) => MOD_IDS.includes(id)).forEach(visit);
	for (const id of want) if (!loaded.has(id)) { await AVAILABLE.find((x) => x.id === id).load(); loaded.add(id); }
	return want;
}
export const modsLoaded = () => [...loaded];
/** The mods the Mods menu lists: id, name, who made it, what it adds, how much it downloads, what it needs. */
export const modList = () => AVAILABLE.map((m) => ({ id: m.id, name: m.name, by: m.by || '', description: m.description || '', size: m.size || '', requires: (m.requires || []).slice() }));
/**
 * A loaded mod's cards for the Mods menu: [{ key, name, set, text }], its jokers and consumables in modCards' order,
 * in the board's words. (It begins a throwaway run to read them: the caller's run must be put back by its record.)
 */
export function modCatalog(id) {
	if (!loaded.has(id)) return [];
	const need = []; const visit = (x) => { const m = AVAILABLE.find((y) => y.id === x); if (!m || need.includes(x)) return; (m.requires || []).forEach(visit); need.push(x); }; visit(id);
	newGame('catalog', RULES_REV, { mods: need });
	const out = modCards(id).map((key) => { let d = null; try { d = describeCenter(key); } catch (e) { d = null; } const c = P_CENTERS[key]; return { key, name: (d && d.name) || c.name || key, set: c.set, text: ownText(key, c.config && c.config.extra) || glossary(plain((d && d.lines) || [])).text }; });
	R = null;
	return out;
}
/**
 * THE DECKS (owner, 2026-12-11: "add a deck picker"; Balatro's decks earn stars; all are open from the start; the default
 * is the Red Deck and there is no plain deck). From revision 15 a run is played on a deck: one of Balatro's fifteen, or a
 * deck of a mod that is on in the run. Micatro's own Back applies it (its hands, its money, its vouchers, its cards); on
 * the board "+1 discard" is +1 Bomb and "+1 hand size" is +1 chain length, as everywhere.
 * THE LIST IS FIXED AND ONLY EVER ADDED TO AT ITS END: a record's head names a deck by its place here.
 */
export const DECKS = Object.freeze(['b_red', 'b_blue', 'b_yellow', 'b_green', 'b_black', 'b_magic', 'b_nebula', 'b_ghost', 'b_abandoned', 'b_checkered', 'b_zodiac', 'b_painted', 'b_anaglyph', 'b_plasma', 'b_erratic']);
export const DEFAULT_DECK = 'b_red';
/** A loaded mod's decks, in a fixed order (by key). */
export const modDecks = (id) => Object.keys(P_CENTERS).filter((k) => P_CENTERS[k].set === 'Back' && P_CENTERS[k].mod === id).sort();
/** May a run with these mods be played on this deck? */
const deckOk = (key, mods) => DECKS.includes(key) || (!!P_CENTERS[key] && P_CENTERS[key].set === 'Back' && mods.includes(P_CENTERS[key].mod));
function deckOf(key) { let d = null; try { d = describeCenter(key); } catch (e) { d = null; } const c = P_CENTERS[key] || {}; return { key, name: (d && d.name) || c.name || key, text: glossary(plain((d && d.lines) || [])).text, ...(c.mod ? { mod: c.mod } : {}) }; }
/** The decks a run with these (loaded) mods may be played on: Balatro's, then each mod's. { key, name, text, mod? } */
export function decksFor(mods = []) { return [...DECKS, ...mods.filter((id) => loaded.has(id)).flatMap(modDecks)].map(deckOf); }
/** A mod's cards that the Mods menu can switch: its jokers and its consumables, in a fixed order (by key). */
export const modCards = (id) => Object.keys(P_CENTERS).filter((k) => { const c = P_CENTERS[k]; return c.mod === id && (c.set === 'Joker' || !!c.consumeable); }).sort();
const two64 = (n) => A64[n >> 6] + A64[n & 63];
/** The part of a record's head that names its mods and the cards switched off in each. */
function headMods(mods, off) {
	if (!mods.length) return '';
	let s = A64[mods.length] + mods.map((id) => A64[MOD_IDS.indexOf(id)]).join('');
	for (const id of mods) { const list = modCards(id), at = (off[id] || []).map((k) => list.indexOf(k)).filter((x) => x >= 0).sort((a, b) => a - b); s += two64(at.length) + at.map(two64).join(''); }
	return s;
}
/** The part of a record's head that names its deck, if it is not the Red Deck: where it is from (0 Balatro's, else a mod's place in MOD_IDS + 1) and its place in that list. */
function headDeck(deck) {
	if (!deck || deck === DEFAULT_DECK) return '';
	const i = DECKS.indexOf(deck); if (i >= 0) return A64[0] + A64[i];
	const id = P_CENTERS[deck].mod; return A64[MOD_IDS.indexOf(id) + 1] + A64[modDecks(id).indexOf(deck)];
}
// (TOOLS ONLY: tools/bubblebop_sim.mjs tries a multiple of every blind's target. Never set by the game or the server: a
// run's record does not hold it.)
let SIM_SCALE = 1;
export function _simScale(x) { SIM_SCALE = +x > 0 ? +x : 1; }
/**
 * `opts`: the run's switches (from revision 13; they are in its record). { pages: true } turns Pages on. With none given a
 * run has none on: the page asks for what the player's Mods menu says (Pages are on there by default).
 */
export function newGame(seed, rev = RULES_REV, opts = null) {
	seed = String(seed || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 24) || 'bubblebop';
	const pages = rev >= REV_PAGES && !!(opts && opts.pages);
	// THE RUN'S MODS (Plans/BUBBLEBOP_MODS_PLAN.md): Micatro's own, which must be loaded first (loadMods), and inside each the
	// cards the player switched off (Micatro's per-card switch, `content:<key>`).
	if (opts && (opts.mods || []).some((id) => !loaded.has(id))) throw new Error('a mod of this run is not loaded: ' + opts.mods.filter((id) => !loaded.has(id)).join(', '));
	const mods = rev >= REV_MODS ? ((opts && opts.mods) || []).filter((id) => MOD_IDS.includes(id)) : [];
	// (the cards switched off: by key from the Mods menu, by place from a record)
	const off = { ...((opts && opts.off) || {}) };
	for (const [id, at] of Object.entries((opts && opts.offAt) || {})) { const list = modCards(id); off[id] = at.map((x) => list[x]).filter(Boolean); }
	const modOptions = Object.fromEntries(mods.map((id) => [id, Object.fromEntries((off[id] || []).map((k) => ['content:' + k, false]))]));
	// (from revision 17: Pokermon's Unlimited Energy, Micatro's own option of the mod, when the player turned it on)
	const ue = rev >= REV_ENERGY && mods.includes('pokermon') && !!(opts && opts.unlimitedEnergy);
	if (ue) modOptions.pokermon.unlimited_energy = true;
	// THE RUN'S DECK (from revision 15): by key from the page, by place from a record; one that this run may not be played on
	// (not a deck, or a mod's whose mod is not on) is the Red Deck. Before revision 15 a run had no deck (Micatro's bare one).
	let deck = null;
	if (rev >= REV_DECKS) {
		deck = (opts && opts.deck) || DEFAULT_DECK;
		if (opts && opts.deckAt) { const [src, i] = opts.deckAt; deck = src === 0 ? DECKS[i] : modDecks(MOD_IDS[src - 1])[i]; if (!deck || !deckOk(deck, mods)) throw new Error('the deck of this run is not known here'); }
		if (!deckOk(deck, mods)) deck = DEFAULT_DECK;
	}
	newRun({ seed, back: deck || 'b_challenge', mods: [MOD, ...mods], modOptions, ...(pages || mods.length ? { engineRev: PAGES_ENGINE_REV } : {}) });
	if (mods.length && !pages) G.GAME.pages_on = false;   // (a modded run plays on the newer rules; its Pages are still its own switch)
	if (SIM_SCALE !== 1) G.GAME.starting_params.ante_scaling = SIM_SCALE;
	// (the inventory: Bombs are the discards, and a run starts with 1)
	// (a deck's "+1 discard" is +1 Bomb: what the deck did to Micatro's 3 discards is done to the Bombs)
	if (rev >= REV_ITEMS) { const n = Math.max(0, ITEMS.bomb.start + (deck ? G.GAME.starting_params.discards - 3 : 0)); G.GAME.round_resets.discards = n; G.GAME.current_round.discards_left = n; }
	// (owner, 2026-12-11: The Serpent, which draws 3 cards after every play, is left out of Bubblebop. It is first rolled at
	// ante 5, so banning it here, after the run's first boss is rolled, loses nothing.)
	G.GAME.banned_keys = G.GAME.banned_keys || {}; G.GAME.banned_keys.bl_serpent = true;
	// (owner, 2026-12-11: "get rid of the house". The House, which turns the whole first board face-down, is left out too.
	// It is first rolled for ante 2, after this. A run begun before revision 12 may still meet it.)
	if (rev >= REV_NO_HOUSE) G.GAME.banned_keys.bl_house = true;
	// THE JOKERS (stage 2). Micatro's own shop sells them: its two card slots hold jokers only (no tarot or planet cards
	// until stage 3), and only the jokers that are in the game yet (jokers.js: the batches).
	if (rev < REV_TAROTS) G.GAME.tarot_rate = 0;
	if (rev < REV_PLANETS) G.GAME.planet_rate = 0;
	// (the booster packs: Celestial and Buffoon for now; Arcana, Spectral and Standard packs come with their cards)
	if (rev >= REV_PLANETS) for (const [k, c] of Object.entries(P_CENTERS)) if (c.set === 'Booster' && !c.mod && (rev >= REV_SPECTRALS ? [] : rev >= REV_TAROTS ? ['Spectral'] : ['Arcana', 'Spectral', 'Standard']).includes(c.kind)) G.GAME.banned_keys[k] = true;
	for (const k of Object.keys(JOKERS)) if (!liveAt(k, rev)) G.GAME.banned_keys[k] = true;
	R = { seed, board: BD.emptyBoard(), area: new CardArea('bb_board', { card_limit: BD.W * BD.H, type: 'board' }), rev, byId: new Map(), down: new Set(), alias: new Map(), aliasN: 0, opts: { pages, mods, off: Object.fromEntries(mods.filter((id) => (off[id] || []).length).map((id) => [id, off[id].slice()])), ...(deck ? { deck } : {}), ...(ue ? { unlimitedEnergy: true } : {}) }, acts: rev >= 3 ? 'v' + A64[rev] + (rev >= REV_PAGES ? A64[(pages ? 1 : 0) + (mods.length ? 2 : 0) + (deck && deck !== DEFAULT_DECK ? 4 : 0) + (ue ? 8 : 0)] + headMods(mods, off) + headDeck(deck) : '') : '', stock: Object.fromEntries(Object.keys(ITEMS).map((id) => [id, ITEMS[id].start])), left: {}, once: {}, n: 0, beaten: 0, shop: null, last: null, bonus: { hands: 0, tools: 0 }, events: [] };
	if (rev >= REV_FORESIGHT) foresightOn();
	return view();
}

// FORESIGHT ON THE BOARD (owner, 2026-12-12). Pokermon's "+N Foresight" shows the top N cards of the draw pile (Micatro's
// G.scry_view, mods/pokermon/systems/scry.js), and they are scored like cards held in hand. With 49 of a 52-card deck on
// the board that pile holds 3 cards at most, and none once a chain has dropped them in: every Foresight joker went quiet.
// The owner's ruling: popped cards "return", for Foresight only. From revision 16, once the draw pile runs short, the
// Foreseen cards go on into the discard pile (the popped and bombed cards), in an order fixed by the run's seed and each
// card's own number (no random draw is taken: nothing else in the run moves). The board still never refills from them.
const fsKey = (c) => { let h = 2166136261; const s = R.seed + ':' + c.sort_id; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
/** The N Foreseen cards: the top of the draw pile, then the discard pile in the seed's order. */
function foreseen(n) {
	const out = [];
	for (let i = G.deck.cards.length - 1; i >= 0 && out.length < n; i--) out.push(G.deck.cards[i]);
	if (out.length < n && G.discard) for (const c of G.discard.cards.slice().sort((a, b) => fsKey(a) - fsKey(b) || a.sort_id - b.sort_id)) { if (out.length >= n) break; out.push(c); }
	return out;
}
/** Pokermon's scry view reads Bubblebop's Foreseen cards in a run of revision 16 or later (its own rule in older runs). */
let fsPatched = null;
function foresightOn() {
	const sv = G.scry_view; if (!sv || fsPatched === sv) return;
	const d = Object.getOwnPropertyDescriptor(sv, 'cards'); if (!d || !d.get || !d.configurable) return;
	Object.defineProperty(sv, 'cards', { configurable: true, enumerable: true, get() { const n = (G.GAME && G.GAME.scry_amount) || 0; if (!R || R.rev < REV_FORESIGHT) return d.get.call(this); if (!n || !G.deck) return []; return foreseen(n); } });
	fsPatched = sv;
}

// ---------------------------------------------------------------- actions
function doBlind() {
	if (phaseNow() !== 'blind') return fail('there is no blind to take');
	const r = mAct({ type: 'select_blind' });
	if (!r.ok) return fail(r.error);
	if (phaseNow() === 'pages') return { ok: true };   // (its Pages are offered first: the blind begins when one is picked)
	beginBlind();
	return { ok: true };
}
/** Pick Page i of those offered: the blind begins. */
function doPage(a) {
	if (phaseNow() !== 'pages') return fail('there are no Pages to pick from');
	const r = mAct({ type: 'pick_page', index: a.i | 0 });
	if (!r.ok) return fail(r.error);
	evt({ t: 'page', i: a.i | 0 });
	beginBlind();
	return { ok: true };
}
/** A Page's prize: card i of your deck (in the order the view lists it) is removed for good. */
function doCut(a) {
	if (phaseNow() !== 'cut') return fail('there is no card to remove');
	const c = deckList()[a.i | 0];
	if (!c) return fail('there is no such card');
	const r = mAct({ type: 'page_remove', id: c.sort_id });
	if (!r.ok) return fail(r.error);
	evt({ t: 'cut', key: c.config.card.key });
	afterMove();
	return { ok: true };
}
/** Your deck as a list, in a fixed order (by suit, then rank, then the card's own number): what a Page's "remove a card" picks from. */
const SUIT_ORDER = { Spades: 0, Hearts: 1, Clubs: 2, Diamonds: 3 };
const deckList = () => G.playing_cards.slice().sort((a, b) => (SUIT_ORDER[a.base.suit] ?? 9) - (SUIT_ORDER[b.base.suit] ?? 9) || (b.base.id | 0) - (a.base.id | 0) || a.sort_id - b.sort_id);
/** After an action that may leave Micatro in the shop or in a pack (a Page's pack prize opens after the cash-out). */
function afterMove() { packOpened(); if (phaseNow() === 'shop' && !R.shop) R.shop = makeShop(); }
/** The blind begins: what the shop sold for it, the inventory refilled, the board dealt. */
function beginBlind() {
	// (what the shop sold for this blind)
	if (R.bonus.hands) G.GAME.current_round.hands_left += R.bonus.hands;
	if (R.bonus.tools) G.GAME.current_round.discards_left += R.bonus.tools;
	// (the inventory is refilled: what you own of each item, and what was bought for this blind only)
	if (R.rev >= REV_ITEMS) { for (const id of Object.keys(ITEMS)) { const extra = R.once[id] | 0; if (id === 'bomb') G.GAME.current_round.discards_left += extra; else R.left[id] = (R.stock[id] | 0) + extra; } R.once = {}; }
	R.bonus = { hands: 0, tools: 0 }; R.last = null; R.shop = null;
	refill('deal');
	if (R.rev >= REV_AUDIT && R.opts.mods.length) firstDeal();
}
/**
 * THE ROUND'S FIRST DEAL (from revision 18; owner, 2026-12-12: "Bottom row (7)"). The jokers that read the cards dealt at the
 * round's start (Pokermon's first_deal: Castform's forecast, the weather and terrain readers) are shown the board's bottom row
 * as the hand dealt (the whole board would always forecast Sunny: red is half the deck). For a moment those 7 bubbles are in
 * Micatro's hand, in its draw state, and the deal is sent with no cards drawn (so the
 * jokers that count cards drawn count none: the owner's ruling, only bubbles that drop in are drawn). Then all go back.
 */
function firstDeal() {
	const cards = []; for (let x = 0; x < BD.W; x++) { const c = cardOf(R.board[x][0]); if (c) cards.push(c); }
	const was = G.STATE;
	for (const c of cards) moveTo(c, G.hand);
	G.STATE = STATES.DRAW_TO_HAND;
	try { calculate_context({ hand_drawn: [] }); E_MANAGER.flush(); } catch (e) { /* a mod's own reading: never the board's undoing */ } finally {
		G.STATE = was;
		for (const c of cards) if (c.area === G.hand) moveTo(c, R.area);
		// (a bubble a joker took away while it was read is gone from the board)
		const lost = []; for (let x = 0; x < BD.W; x++) for (let y = 0; y < BD.H; y++) { const id = R.board[x][y]; if (id != null && cardOf(id) && cardOf(id).area !== R.area) lost.push({ x, y }); }
		if (lost.length) { for (const p of lost) gone(BD.at(R.board, p)); BD.clear(R.board, lost); }
	}
}
// A CHAIN LONGER THAN 5 (the jokers that raise the hand size raise the chain length: Juggler 6, Troubadour 7, Turtle
// Bean 10). A poker hand is 5 cards: of a longer chain the BEST 5 are the played hand, and the other bubbles pop with
// it unscored (they are gone for the blind like the rest, and are no "discard" to any joker). Best is by what the hand
// table pays now: (the hand's chips + its scoring cards' chips) x the hand's mult; between equals, the five earliest
// along the path.
export const PLAY_MAX = 5;
function bestFive(chain) {
	if (chain.length <= PLAY_MAX) return chain;
	let best = null, bestWorth = -1;
	const pick = [], rec = (from) => {
		if (pick.length === PLAY_MAX) {
			const cards = pick.map((i) => chain[i]); let worth = 0;
			try { const pi = pokerInfo(cards), hd = pi && G.GAME.hands[pi.text]; if (hd) worth = (hd.chips + (pi.scoring_hand || []).reduce((t, c) => t + (c.debuff ? 0 : (c.base.nominal || 0)), 0)) * hd.mult; } catch (e) { worth = 0; }
			if (worth > bestWorth) { bestWorth = worth; best = cards; }
			return;
		}
		for (let i = from; i <= chain.length - (PLAY_MAX - pick.length); i++) { pick.push(i); rec(i + 1); pick.pop(); }
	};
	rec(0);
	return best || chain.slice(0, PLAY_MAX);
}
/**
 * THE OWNER'S RULING ON "THE LEFTMOST / RIGHTMOST CARD HELD IN HAND" (2026-12-11): the ring bubble furthest left on the
 * board (lowest column, then lowest row), or furthest right. The ring is handed to Micatro in that order, so its first
 * card held is the leftmost. (From revision 14; before, the ring went in the board's own order.)
 */
const ringLeftToRight = (cells) => (R.rev >= REV_MODS ? cells.slice().sort((a, b) => a.x - b.x || a.y - b.y) : cells);
function doPop(a) {
	if (phaseNow() !== 'play') return fail('there is no blind in play');
	const path = Array.isArray(a.path) ? a.path.map(cell) : [], err = chainError(path);
	if (err) return fail(err);
	const chain = path.map((c) => cardOf(BD.at(R.board, c))), ringCells = ringLeftToRight(BD.ringOf(R.board, path)), ring = ringCells.map((c) => cardOf(BD.at(R.board, c)));
	if (chain.some((c) => !c)) return fail('there is no bubble there');
	// the chain is the played hand (in path order), the ring the cards held in hand
	const anchor = ring.length ? null : anchorFor(chain), wasDebuff = anchor ? !!anchor.debuff : false;
	for (const c of chain) moveTo(c, G.hand);
	for (const c of ring) moveTo(c, G.hand);
	if (anchor) { moveTo(anchor, G.hand); anchor.debuff = true; }
	const unanchor = () => { if (anchor) { anchor.debuff = wasDebuff; if (anchor.area === G.hand) moveTo(anchor, R.area); } };
	const played = bestFive(chain), spare = chain.filter((c) => !played.includes(c));
	// (with Splash, the spare bubbles of a long chain are played too, and score: `whole`)
	const whole = spare.length > 0 && held('Splash').length > 0;
	const besideCards = BD.ringBeside(R.board, path).map((c) => cardOf(BD.at(R.board, c)));
	R.pop = { beside: besideCards, onBoard: R.byId.size, black: besideCards.every((c) => c.is_suit('Clubs', null, true) || c.is_suit('Spades', null, true)), five: whole ? played : null, all: chain.length };
	const lim = G.hand.config.highlighted_limit;
	const back = () => { R.pop = null; G.hand.config.highlighted_limit = lim; unanchor(); for (const c of [...chain, ...ring]) if (c.area === G.hand || c.area === G.discard) moveTo(c, R.area); G.hand.unhighlight_all(); };
	if (whole) G.hand.config.highlighted_limit = Math.max(lim, chain.length);
	let r = mAct({ type: 'highlight', ids: (whole ? chain : played).map((c) => c.sort_id) });
	if (!r.ok) { back(); return fail(r.error); }
	if (!whole) for (const c of spare) moveTo(c, G.discard);   // (popped with the chain, unscored: not held in hand while it is played)
	// THE GRID'S OWN PART OF TWO JOKERS (batch 3), added before Micatro plays the hand and taken back if it refuses it:
	//   Runner        its +15 Chips for a Straight is +30 when the path is also a straight line (Micatro adds the first 15)
	//   Square Joker  its +4 Chips for a chain of 4 is +8 when the 4 are a 2 x 2 square (Micatro adds the first 4)
	const shape = BD.shapeOf(path), undo = [];
	let straight = false; try { const pi = pokerInfo(played); straight = !!(pi && pi.poker_hands && pi.poker_hands.Straight && pi.poker_hands.Straight.length); } catch (e) { straight = false; }
	if (straight && shape.line) for (const j of held('Runner')) { const n = j.ability.extra.chip_mod; j.ability.extra.chips += n; undo.push(() => { j.ability.extra.chips -= n; }); }
	if (path.length === 4 && shape.square) for (const j of held('Square Joker')) { const n = j.ability.extra.chip_mod; j.ability.extra.chips += n; undo.push(() => { j.ability.extra.chips -= n; }); }
	const score0 = G.GAME.chips;
	r = mAct({ type: 'play' });
	if (!r.ok) { undo.forEach((f) => f()); back(); return fail(r.error); }
	R.pop = null; G.hand.config.highlighted_limit = lim;
	unanchor();
	// the ring goes back where it was; the chain is gone from the board (to the discard pile, or destroyed)
	// A ring bubble that the play took out of the hand (The Hook discards 2 of the cards held; a joker may destroy one) is
	// gone from the board with the chain: it is in the discard pile now, and must not be on the board as well.
	const taken = ringCells.filter((c, i) => ring[i].area !== G.hand);
	for (const c of ring) if (c.area === G.hand) moveTo(c, R.area);
	for (const c of [...path, ...taken]) gone(BD.at(R.board, c));
	BD.clear(R.board, [...path, ...taken]);
	const total = G.GAME.last_hand_total != null ? G.GAME.last_hand_total : G.GAME.chips - score0;
	R.last = { hand: G.GAME.last_hand_played || '', total, n: path.length };
	evt({ t: 'pop', path: path.map((c) => [c.x, c.y]), hand: R.last.hand, total, taken: taken.map((c) => [c.x, c.y]), spare: whole ? [] : path.filter((c, i) => spare.includes(chain[i])).map((c) => [c.x, c.y]), whole });
	const wasPlay = phaseNow() === 'play';
	if (!wasPlay && phaseNow() !== 'lost') { R.beaten++; evt({ t: 'beaten', n: R.beaten }); }
	settle('pop');
	return { ok: true };
}
function doMagnet(a) {
	if (phaseNow() !== 'play') return fail('there is no blind in play');
	if (itemLeft('magnet') <= 0) return fail(R.rev >= REV_ITEMS ? 'no Magnet left' : 'no tool charges left');
	const p = cell(a.a || []), q = cell(a.b || []), err = BD.magnetError(R.board, p, q);
	if (err) return fail(err);
	BD.swap(R.board, p, q);
	if (R.rev >= REV_ITEMS) { R.left.magnet -= 1; evt({ t: 'magnet', a: [p.x, p.y], b: [q.x, q.y] }); return { ok: true }; }   // (its own stock: no discard)
	G.GAME.current_round.discards_left -= 1; G.GAME.current_round.discards_used = (G.GAME.current_round.discards_used || 0) + 1;
	// A MAGNET IS A TOOL USED, but no card is discarded by it, so Micatro's jokers do not see it. The one joker that counts
	// tools used, not cards cleared, is told here: Green Joker, -1 Mult per tool used (a Bomb it sees itself, as a discard).
	for (const j of G.jokers.cards) if (j.ability.name === 'Green Joker' && !j.debuff) j.ability.mult = Math.max(0, (j.ability.mult || 0) - ((j.ability.extra && j.ability.extra.discard_sub) || 1));
	evt({ t: 'magnet', a: [p.x, p.y], b: [q.x, q.y] });
	return { ok: true };
}
/** The best poker hand among some cards (of more than 5, among every 5 of them): the highest on the hand table. */
function bestHandOf(cards) {
	let best = null, rank = Infinity;
	const see = (cs) => { try { const pi = pokerInfo(cs), i = pi ? G.handlist.indexOf(pi.text) : -1; if (i >= 0 && i < rank) { rank = i; best = pi.text; } } catch (e) { /* not a hand */ } };
	if (cards.length <= PLAY_MAX) see(cards);
	else { const pick = [], rec = (from) => { if (pick.length === PLAY_MAX) { see(pick.map((i) => cards[i])); return; } for (let i = from; i <= cards.length - (PLAY_MAX - pick.length); i++) { pick.push(i); rec(i + 1); pick.pop(); } }; rec(0); }
	return best;
}
function doBomb(a) {
	if (phaseNow() !== 'play') return fail('there is no blind in play');
	if (toolsLeft() <= 0) return fail(R.rev >= REV_ITEMS ? 'no Bomb left' : 'no tool charges left');
	const at = cell(a.at || []);
	if (!BD.inBoard(at)) return fail('there is no bubble there');
	const hit = BD.bombCells(R.board, at);
	if (!hit.length) return fail('there is no bubble there');
	const cards = hit.map((c) => cardOf(BD.at(R.board, c)));
	// a Bomb IS a discard of what it clears (Micatro's own discard: its jokers and its bosses see it)
	const anchor = anchorFor(cards);   // (one bubble the Bomb does not touch: see above)
	for (const c of cards) moveTo(c, G.hand);
	if (anchor) moveTo(anchor, G.hand);
	const lim = G.hand.config.highlighted_limit;
	G.hand.config.highlighted_limit = Math.max(lim, cards.length);
	const mid = BD.at(R.board, at);
	R.bomb = { corner: (at.x === 0 || at.x === BD.W - 1) && (at.y === 0 || at.y === BD.H - 1), centre: mid != null ? cardOf(mid) : null, best: held('Burnt Joker').length && G.GAME.current_round.discards_used <= 0 ? bestHandOf(cards) : null };
	let r = mAct({ type: 'highlight', ids: cards.map((c) => c.sort_id) });
	if (r.ok) r = mAct({ type: 'discard' });
	R.bomb = null;
	G.hand.config.highlighted_limit = lim;
	if (anchor && anchor.area === G.hand) moveTo(anchor, R.area);
	if (!r.ok) { for (const c of cards) if (c.area === G.hand) moveTo(c, R.area); G.hand.unhighlight_all(); return fail(r.error); }
	for (const c of hit) gone(BD.at(R.board, c));
	BD.clear(R.board, hit);
	evt({ t: 'bomb', at: [at.x, at.y], cells: hit.map((c) => [c.x, c.y]) });
	settle('tool');
	return { ok: true };
}
function doCash() {
	if (phaseNow() !== 'eval') return fail('there is nothing to cash out');
	const r = mAct({ type: 'cash_out' });
	if (!r.ok) return fail(r.error);
	R.shop = null; afterMove();
	return { ok: true };
}
function doBuy(a) {
	if (phaseNow() !== 'shop' || !R.shop) return fail('the shop is not open');
	const o = R.shop[a.i | 0];
	if (!o || o.sold) return fail('that is not for sale');
	if (G.GAME.dollars < o.price) return fail('not enough money');
	ease_dollars(-o.price, true);
	if (o.k === 'level') { level_up_hand(null, o.hand, true, 1); o.sold = true; }
	else if (o.k === 'hand') R.bonus.hands++;
	else if (o.k === 'once') R.once[o.item] = (R.once[o.item] | 0) + 1;                       // an item for the next blind only
	else if (o.k === 'keep') { if (o.item === 'bomb') G.GAME.round_resets.discards += 1; else R.stock[o.item] = (R.stock[o.item] | 0) + 1; o.sold = true; }   // one to keep
	else R.bonus.tools++;
	evt({ t: 'buy', k: o.k, hand: o.hand || null, item: o.item || null });
	return { ok: true };
}
/** Buy the joker in the shop's slot i (Micatro's own buy: its price, the joker slots). */
function doJoker(a) {
	if (phaseNow() !== 'shop') return fail('the shop is not open');
	const c = G.shop_jokers.cards[a.i | 0], use = !!a.use;
	const playing = !!(c && c.base && c.base.suit);   // (a playing card, with Magic Trick: it joins the deck)
	if (!c || !(c.ability.set === 'Joker' || c.ability.set === 'Planet' || (c.ability.set === 'Tarot' && R.rev >= REV_TAROTS) || (playing && R.rev >= REV_VOUCHERS) || (c.ability.consumeable && R.opts.mods.length))) return fail('that is not for sale');
	if (use) {
		if (R.rev < REV_BUYUSE) return fail('buy it, then use it');
		if (!c.ability.consumeable) return fail('that is not a card to use');
		if (needsBoard(c)) return fail('that card is used on bubbles: buy it, and use it during a blind');
		if (Number.isInteger(a.joker) && a.joker >= 0 && !G.jokers.cards[a.joker]) return fail('there is no joker there');
	}
	if (c.ability.set === 'Joker' && G.jokers.cards.length >= G.jokers.config.card_limit && !(c.edition && c.edition.negative)) return fail('no room for another joker');
	if (!use && c.ability.set !== 'Joker' && !playing && G.consumeables.cards.length >= G.consumeables.config.card_limit) return fail('no room for another card: use or sell one');
	if (c.cost > G.GAME.dollars - (G.GAME.bankrupt_at || 0) && c.cost > 0) return fail('not enough money');
	const target = use && Number.isInteger(a.joker) && a.joker >= 0 ? { joker_targets: [G.jokers.cards[a.joker].sort_id] } : {};
	const r = mAct({ type: 'buy', id: c.sort_id, ...(use ? { use: true, ...target } : {}) });
	if (!r.ok) return fail(r.error);
	evt({ t: 'joker', key: c.config.center.key });
	if (use) evt({ t: 'use', key: c.config.center.key });
	return { ok: true };
}
/**
 * A CARD THAT CHANGES CARDS IS USED ON BUBBLES PICKED ON THE BOARD (the plan: "you pick the bubbles on the board, as many
 * as the tarot says"). Balatro's tarots act on the cards selected in hand: the picked bubbles are put in Micatro's hand
 * for that moment, in the order picked (Death turns the first into a copy of the second), and go back to their cells.
 * A bubble the card destroyed (The Hanged Man) is gone from the deck: its cell empties and the board settles.
 */
const picksOf = (c) => { if (c.config.center.key === 'c_aura') return { min: 1, max: 1 }; const k = c.ability && c.ability.consumeable; const max = k && k.max_highlighted; return max ? { min: k.min_highlighted || 1, max } : null; };
// THE SPECTRALS THAT ACT ON "THE CARDS IN YOUR HAND" (Familiar, Grim, Incantation, Sigil, Ouija, Immolate) act on a random
// 3 x 3 of the board: a bubble picked by the seed, and the bubbles round it (the plan: "a random open area of the board
// of the same size" as a hand). Those bubbles are Micatro's hand for the moment the card is used.
const AREA = new Set(['c_familiar', 'c_grim', 'c_incantation', 'c_sigil', 'c_ouija', 'c_immolate']);
const needsBoard = (c) => !!picksOf(c) || AREA.has(c.config.center.key);
/** A card a joker or a consumable made and left in Micatro's hand goes on top of the draw pile (it drops in first). */
function sweepHand() { for (const c of G.hand.cards.slice()) if (!R.byId.has(c.sort_id)) { moveTo(c, G.deck); const i = G.deck.cards.indexOf(c); if (i >= 0) { G.deck.cards.splice(i, 1); G.deck.cards.push(c); } } }
function useCard(c, cellsIn, jokerAt) {
	const key = c.config.center.key, modCard = !!c.config.center.mod, area = AREA.has(key);
	let cells = Array.isArray(cellsIn) ? cellsIn.map(cell) : [];
	// (a mod's card may act on "the cards in your hand" or on a poker hand selected, without saying how many: the bubbles
	// picked for it, up to 8, are its hand. With none picked it is used as it is.)
	const need = picksOf(c) || (modCard && cells.length ? { min: 1, max: 8 } : null);
	// (a card that acts on a joker acts on the leftmost that fits, or on the one named)
	const j = Number.isInteger(jokerAt) && jokerAt >= 0 ? G.jokers.cards[jokerAt] : null;
	if (Number.isInteger(jokerAt) && jokerAt >= 0 && !j) return fail('there is no joker there');
	const extra = j ? { joker_targets: [j.sort_id] } : {};
	if (!need && !area) { if (cells.length) return fail('that card takes no bubbles'); const r = mAct({ type: 'use', id: c.sort_id, ...extra }); return r.ok ? { ok: true } : fail(r.error); }
	if (!BD.anyBubble(R.board)) return fail('there is no board for that card to act on');
	if (area) {
		if (cells.length) return fail('that card takes no bubbles: it acts on a random part of the board');
		const all = BD.cells().filter((p) => BD.at(R.board, p) != null);
		// (in an open pack the row it dealt is the hand: the whole row. During a blind: a random 3 x 3.)
		cells = R.packBoard && R.rev >= REV_ROW ? all : BD.bombCells(R.board, all[Math.floor(pseudorandom(pseudoseed('bb_area')) * all.length)]);
	} else {
		if (cells.length < need.min || cells.length > need.max) return fail(need.max === 1 ? 'pick 1 bubble' : need.min === need.max ? `pick ${need.max} bubbles` : `pick 1 to ${need.max} bubbles`);
		const seen = new Set();
		for (const p of cells) { if (!BD.inBoard(p) || BD.at(R.board, p) == null) return fail('there is no bubble there'); if (seen.has(BD.keyOf(p))) return fail('a bubble is picked once'); seen.add(BD.keyOf(p)); }
	}
	const targets = cells.map((p) => cardOf(BD.at(R.board, p)));
	for (const t of targets) moveTo(t, G.hand);
	const r = mAct(area ? { type: 'use', id: c.sort_id, ...extra } : { type: 'use', id: c.sort_id, targets: targets.map((t) => t.sort_id), ...extra });
	G.hand.unhighlight_all();
	const lost = [];
	targets.forEach((t, i) => { if (G.playing_cards.includes(t)) { if (t.area !== R.area) moveTo(t, R.area); } else lost.push(cells[i]); });
	if (!r.ok) return fail(r.error);
	sweepHand();   // (cards it made: Cryptid's copies, Familiar's face cards)
	for (const p of lost) gone(BD.at(R.board, p));
	if (lost.length) BD.clear(R.board, lost);
	const moves = BD.fall(R.board); if (moves.length) evt({ t: 'fall', moves: moves.map((m) => ({ ...m, id: pid(m.id) })) });
	if (phaseNow() === 'play') refill('tool');
	evt({ t: 'changed', cells: cells.map((p) => [p.x, p.y]), lost: lost.map((p) => [p.x, p.y]), area });
	return { ok: true };
}
/** Use your consumable i. (A planet: its poker hand goes up a level. A tarot: what it says, on the bubbles picked.) */
function doUse(a) {
	const ph = phaseNow();
	if (ph !== 'blind' && ph !== 'play' && ph !== 'shop') return fail('not now');
	const c = G.consumeables.cards[a.i | 0];
	if (!c) return fail('there is no card there');
	if ((needsBoard(c) || (a.cells && a.cells.length)) && ph !== 'play') return fail('that card is used on bubbles: use it during a blind');
	const r = useCard(c, a.cells, a.joker);
	if (!r.ok) return r;
	evt({ t: 'use', key: c.config.center.key });
	return { ok: true };
}
function doSellC(a) {
	const ph = phaseNow();
	if (ph !== 'blind' && ph !== 'play' && ph !== 'shop') return fail('not now');
	const c = G.consumeables.cards[a.i | 0];
	if (!c) return fail('there is no card there');
	const r = mAct({ type: 'sell', id: c.sort_id });
	if (!r.ok) return fail(r.error);
	evt({ t: 'sellc', key: c.config.center.key });
	return { ok: true };
}
/** Buy the shop's booster pack i: it opens at once (the phase is 'pack' until its picks are taken or it is skipped). */
function doPack(a) {
	if (phaseNow() !== 'shop') return fail('the shop is not open');
	const c = G.shop_booster.cards[a.i | 0];
	if (!c || R.rev < REV_PLANETS) return fail('that is not for sale');
	if (c.cost > G.GAME.dollars - (G.GAME.bankrupt_at || 0) && c.cost > 0) return fail('not enough money');
	const r = mAct({ type: 'buy', id: c.sort_id });
	if (!r.ok) return fail(r.error);
	if (phaseNow() !== 'pack') return fail('the pack did not open');
	// AN ARCANA PACK DEALS A BOARD TO PICK FROM (as Balatro draws a hand when one is opened): the tarots in it that change
	// cards are used on its bubbles. The board goes back into the deck when the pack closes.
	packOpened();
	evt({ t: 'pack', key: c.config.center.key });
	return { ok: true };
}
/** Take card i of the open pack: a planet is used at once, a joker joins yours. */
function doTake(a) {
	if (phaseNow() !== 'pack') return fail('no pack is open');
	const c = G.pack_cards.cards[a.i | 0];
	if (!c) return fail('there is no card there');
	if (c.ability.set === 'Joker' && G.jokers.cards.length >= G.jokers.config.card_limit && !(c.edition && c.edition.negative)) return fail('no room for another joker');
	const r = useCard(c, a.cells, a.joker);
	if (!r.ok) return r;
	packOver();
	evt({ t: 'take', key: c.config.center.key });
	return { ok: true };
}
/** The pack has closed: the board it dealt to pick from goes back into the deck. (Or another pack has opened in its place: a tag's.) */
function packOver() { if (R.packBoard && phaseNow() !== 'pack') { clearBoard(); R.packBoard = false; } afterMove(); }
/** A pack of tarots or spectrals is open and has no board yet: it is dealt one. */
function packOpened() {
	if (!(phaseNow() === 'pack' && !R.packBoard && ROW_PACKS.includes(G.STATE))) return;
	R.packBoard = true;
	if (R.rev < REV_ROW) { refill('pack'); return; }   // (before revision 11: a whole board)
	// ONE ROW (owner, 2026-12-11): the bottom row, 7 bubbles from the top of the deck. It is the pack's "hand".
	sweepHand();
	const drops = [];
	for (let x = 0; x < BD.W; x++) { const c = drawOne(); if (!c) break; moveTo(c, R.area); R.byId.set(c.sort_id, c); R.board[x][0] = c.sort_id; drops.push({ id: c.sort_id, x, y: 0 }); }
	if (drops.length) evt({ t: 'drop', drops });
}
/**
 * SKIP THE BLIND ON OFFER FOR ITS TAG (Balatro's skip: the Small and the Big Blind, never the boss). A skipped blind is
 * not beaten: it earns no stars. Some tags open a booster pack at once.
 */
function doPass() {
	if (phaseNow() !== 'blind' || R.rev < REV_TAGS) return fail('there is no blind to skip');
	if (G.GAME.blind_on_deck === 'Boss') return fail('the boss cannot be skipped');
	const key = (G.GAME.round_resets.blind_tags || {})[G.GAME.blind_on_deck];
	const r = mAct({ type: 'skip_blind' });
	if (!r.ok) return fail(r.error);
	R.passed = (R.passed | 0) + 1;
	packOpened();
	evt({ t: 'pass', tag: key || null });
	return { ok: true };
}
/** Keep card i of the open pack in your card slots, to use later (a mod's packs allow it: Pokermon's Pocket packs). */
function doKeep(a) {
	if (phaseNow() !== 'pack') return fail('no pack is open');
	const c = G.pack_cards.cards[a.i | 0];
	if (!c) return fail('there is no card there');
	const r = mAct({ type: 'reserve', id: c.sort_id });
	if (!r.ok) return fail(r.error);
	packOver();
	evt({ t: 'keep', key: c.config.center.key });
	return { ok: true };
}
function doSkip() {
	if (phaseNow() !== 'pack') return fail('no pack is open');
	const r = mAct({ type: 'skip_booster' });
	if (!r.ok) return fail(r.error);
	packOver();
	evt({ t: 'skip' });
	return { ok: true };
}
/** Buy the shop's voucher i: it is redeemed at once, for the rest of the run. */
function doVoucher(a) {
	if (phaseNow() !== 'shop' || R.rev < REV_VOUCHERS) return fail('the shop is not open');
	const c = G.shop_vouchers.cards[a.i | 0];
	if (!c) return fail('that is not for sale');
	if (c.cost > G.GAME.dollars - (G.GAME.bankrupt_at || 0) && c.cost > 0) return fail('not enough money');
	const r = mAct({ type: 'buy', id: c.sort_id });
	if (!r.ok) return fail(r.error);
	evt({ t: 'voucher', key: c.config.center.key });
	return { ok: true };
}
/** Can the boss be rerolled now? (Director's Cut: once an ante. Retcon: as often as the $10 is there.) */
const bossReroll = () => R.rev >= REV_VOUCHERS && phaseNow() === 'blind' && !!(G.GAME.used_vouchers.v_retcon || (G.GAME.used_vouchers.v_directors_cut && !G.GAME.round_resets.boss_rerolled));
function doBoss() {
	if (!bossReroll()) return fail('the boss cannot be rerolled');
	const r = mAct({ type: 'reroll_boss' });
	if (!r.ok) return fail(r.error);
	evt({ t: 'boss', key: G.GAME.round_resets.blind_choices.Boss });
	return { ok: true };
}
function doReroll() {
	if (phaseNow() !== 'shop') return fail('the shop is not open');
	const r = mAct({ type: 'reroll_shop' });
	if (!r.ok) return fail(r.error);
	evt({ t: 'reroll' });
	return { ok: true };
}
/** Sell your joker i (before a blind, during one, or in the shop). */
function doSell(a) {
	const ph = phaseNow();
	if (ph !== 'blind' && ph !== 'play' && ph !== 'shop') return fail('not now');
	const c = G.jokers.cards[a.i | 0];
	if (!c) return fail('there is no joker there');
	const r = mAct({ type: 'sell', id: c.sort_id });
	if (!r.ok) return fail(r.error);
	evt({ t: 'sell', key: c.config.center.key });
	return { ok: true };
}
/** Put your joker i at place `to` (jokers act from left to right). */
function doMove(a) {
	const ph = phaseNow();
	if (ph !== 'blind' && ph !== 'play' && ph !== 'shop') return fail('not now');
	const n = G.jokers.cards.length, i = a.i | 0, to = a.to | 0;
	if (!(i >= 0 && i < n && to >= 0 && to < n) || i === to) return fail('that is not a place');
	const ids = G.jokers.cards.map((c) => c.sort_id); ids.splice(to, 0, ids.splice(i, 1)[0]);
	const r = mAct({ type: 'reorder', area: 'jokers', ids });
	if (!r.ok) return fail(r.error);
	evt({ t: 'move', i, to });
	return { ok: true };
}
function doNext() {
	if (phaseNow() !== 'shop') return fail('the shop is not open');
	const r = mAct({ type: 'next_round' });
	if (!r.ok) return fail(r.error);
	R.shop = null;
	return { ok: true };
}

// a run's record: one character an action, then its cells (a cell is one character: column x 7 + row)
const A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const cc = (c) => A64[c.x * BD.H + c.y], uc = (ch) => { const i = A64.indexOf(ch); return i < 0 || i >= BD.W * BD.H ? null : [Math.floor(i / BD.H), i % BD.H]; };
/** (from revision 14 a use or a take ends with the joker it names: its place + 1, or 0 for none) */
const jk = (a) => (R.rev >= REV_MODS ? A64[Number.isInteger(a.joker) && a.joker >= 0 ? a.joker + 1 : 0] : '');
function encode(a) {
	if (a.t === 'blind') return 'B';
	if (a.t === 'pop') return 'p' + A64[a.path.length] + a.path.map((p) => cc(cell(p))).join('');
	if (a.t === 'magnet') return 'm' + cc(cell(a.a)) + cc(cell(a.b));
	if (a.t === 'bomb') return 'b' + cc(cell(a.at));
	if (a.t === 'cash') return 'c';
	if (a.t === 'buy') return 'y' + A64[a.i | 0];
	if (a.t === 'next') return 'n';
	if (a.t === 'joker') return a.use ? 'J' + A64[a.i | 0] + jk(a) : 'j' + A64[a.i | 0];
	if (a.t === 'sell') return 's' + A64[a.i | 0];
	if (a.t === 'reroll') return 'r';
	if (a.t === 'move') return 'o' + A64[a.i | 0] + A64[a.to | 0];
	if (a.t === 'use') return 'u' + A64[a.i | 0] + (R.rev >= REV_TAROTS ? A64[(a.cells || []).length] + (a.cells || []).map((p) => cc(cell(p))).join('') : '') + jk(a);
	if (a.t === 'sellc') return 'z' + A64[a.i | 0];
	if (a.t === 'pack') return 'k' + A64[a.i | 0];
	if (a.t === 'take') return 't' + A64[a.i | 0] + (R.rev >= REV_TAROTS ? A64[(a.cells || []).length] + (a.cells || []).map((p) => cc(cell(p))).join('') : '') + jk(a);
	if (a.t === 'keep') return 'h' + A64[a.i | 0];
	if (a.t === 'skip') return 'x';
	if (a.t === 'voucher') return 'w' + A64[a.i | 0];
	if (a.t === 'boss') return 'q';
	if (a.t === 'pass') return 'K';
	if (a.t === 'page') return 'g' + A64[a.i | 0];
	if (a.t === 'cut') return 'd' + A64[(a.i | 0) >> 6] + A64[(a.i | 0) & 63];
	return '';
}
/** A record -> its actions, or null if it is not one. */
export function decode(acts) {
	if (typeof acts !== 'string' || acts.length > ACTS_MAX * 12 || !/^[A-Za-z0-9_-]*$/.test(acts)) return null;
	const out = []; let k = 0;
	out.rev = 2; out.opts = { pages: false };
	if (acts[0] === 'v') { out.rev = A64.indexOf(acts[1]); if (!(out.rev >= 3 && out.rev <= RULES_REV)) return null; k = 2; }
	// (from revision 13: one character of switches. Bit 1: Pages.)
	if (out.rev >= REV_PAGES) {
		const f = A64.indexOf(acts[k++]); if (!(f >= 0 && f <= (out.rev >= REV_ENERGY ? 15 : out.rev >= REV_DECKS ? 7 : out.rev >= REV_MODS ? 3 : 1))) return null; out.opts.pages = !!(f & 1);
		// (bit 2: the run has mods. Then: how many, each by its place in MOD_IDS; then for each, how many of its cards are
		// switched off (2 characters) and each by its place in the mod's list of cards (2 characters): modCards)
		if (f & 2) {
			const two = () => { const hi = A64.indexOf(acts[k++]), lo = A64.indexOf(acts[k++]); return hi < 0 || lo < 0 ? -1 : hi * 64 + lo; };
			const n = A64.indexOf(acts[k++]); if (!(n >= 1 && n <= MOD_IDS.length)) return null;
			out.opts.mods = []; out.opts.offAt = {};
			for (let i = 0; i < n; i++) { const id = MOD_IDS[A64.indexOf(acts[k++])]; if (!id || out.opts.mods.includes(id)) return null; out.opts.mods.push(id); }
			for (const id of out.opts.mods) { const m = two(); if (m < 0) return null; const at = []; for (let i = 0; i < m; i++) { const x = two(); if (x < 0) return null; at.push(x); } if (m) out.opts.offAt[id] = at; }
		}
		// (bit 4, from revision 15: the run's deck is not the Red Deck. Two characters: where it is from, and its place there)
		// (bit 8, from revision 17: Pokermon's Unlimited Energy is on. No characters: Pokermon must be among the run's mods.)
		if (f & 8) { if (!(out.opts.mods || []).includes('pokermon')) return null; out.opts.unlimitedEnergy = true; }
		if (f & 4) { const src = A64.indexOf(acts[k++]), i = A64.indexOf(acts[k++]); if (src < 0 || i < 0 || src > MOD_IDS.length || (src === 0 && i >= DECKS.length) || (src > 0 && !(out.opts.mods || []).includes(MOD_IDS[src - 1]))) return null; out.opts.deckAt = [src, i]; }
	}
	const one = () => uc(acts[k++]);
	while (k < acts.length) {
		const ch = acts[k++];
		if (ch === 'B') out.push({ t: 'blind' });
		else if (ch === 'c') out.push({ t: 'cash' });
		else if (ch === 'n') out.push({ t: 'next' });
		else if (ch === 'r') out.push({ t: 'reroll' });
		else if (ch === 'x') out.push({ t: 'skip' });
		else if (ch === 'q') out.push({ t: 'boss' });
		else if (ch === 'K') out.push({ t: 'pass' });
		else if (ch === 'h') { const i = A64.indexOf(acts[k++]); if (i < 0) return null; out.push({ t: 'keep', i }); }
		else if (ch === 'g') { const i = A64.indexOf(acts[k++]); if (i < 0) return null; out.push({ t: 'page', i }); }
		else if (ch === 'd') { const hi = A64.indexOf(acts[k++]), lo = A64.indexOf(acts[k++]); if (hi < 0 || lo < 0) return null; out.push({ t: 'cut', i: hi * 64 + lo }); }
		else if (ch === 'w') { const i = A64.indexOf(acts[k++]); if (i < 0) return null; out.push({ t: 'voucher', i }); }
		else if (ch === 'u' || ch === 'z' || ch === 'k' || ch === 't') {
			const i = A64.indexOf(acts[k++]); if (i < 0) return null;
			const o = { t: { u: 'use', z: 'sellc', k: 'pack', t: 'take' }[ch], i };
			// (a use or a take names the bubbles it was used on, from revision 6)
			if ((ch === 'u' || ch === 't') && out.rev >= REV_TAROTS) { const n = A64.indexOf(acts[k++]); if (!(n >= 0 && n <= 8)) return null; o.cells = []; for (let j = 0; j < n; j++) { const c = one(); if (!c) return null; o.cells.push(c); } }
			if ((ch === 'u' || ch === 't') && out.rev >= REV_MODS) { const j = A64.indexOf(acts[k++]); if (j < 0) return null; if (j > 0) o.joker = j - 1; }
			out.push(o);
		}
		else if (ch === 'J' && out.rev >= REV_BUYUSE) { const i = A64.indexOf(acts[k++]), j = A64.indexOf(acts[k++]); if (i < 0 || j < 0) return null; out.push({ t: 'joker', i, use: true, ...(j > 0 ? { joker: j - 1 } : {}) }); }
		else if (ch === 'j' || ch === 's') { const i = A64.indexOf(acts[k++]); if (i < 0) return null; out.push({ t: ch === 'j' ? 'joker' : 'sell', i }); }
		else if (ch === 'o') { const i = A64.indexOf(acts[k++]), to = A64.indexOf(acts[k++]); if (i < 0 || to < 0) return null; out.push({ t: 'move', i, to }); }
		else if (ch === 'y') { const i = A64.indexOf(acts[k++]); if (i < 0) return null; out.push({ t: 'buy', i }); }
		else if (ch === 'b') { const at = one(); if (!at) return null; out.push({ t: 'bomb', at }); }
		else if (ch === 'm') { const a = one(), b = one(); if (!a || !b) return null; out.push({ t: 'magnet', a, b }); }
		else if (ch === 'p') { const n = A64.indexOf(acts[k++]); if (!(n >= 1 && n <= 16)) return null; const path = []; for (let i = 0; i < n; i++) { const c = one(); if (!c) return null; path.push(c); } out.push({ t: 'pop', path }); }
		else return null;
		if (out.length > ACTS_MAX) return null;
	}
	return out;
}

/** Do an action. -> { ok, error?, events: what happened on the board, for the page to draw } */
export function act(a) {
	if (!R) return fail('no run');
	if (phaseNow() === 'won' || phaseNow() === 'lost') return fail('the run is over');
	if (R.n >= ACTS_MAX) return fail('the run is too long');
	R.events = [];
	G.ui_events.length = 0;   // (Micatro's UI events: only this action's are kept, and handed to the page)
	const f = { blind: doBlind, pop: doPop, magnet: doMagnet, bomb: doBomb, cash: doCash, buy: doBuy, next: doNext, joker: doJoker, reroll: doReroll, sell: doSell, move: doMove, use: doUse, sellc: doSellC, pack: doPack, take: doTake, skip: doSkip, voucher: doVoucher, boss: doBoss, pass: doPass, page: doPage, cut: doCut, keep: doKeep }[a && a.t];
	if (!f) return fail('that is not an action');
	const r = f(a);
	if (!r.ok) return r;
	// (a card that a joker or a consumable drew to Micatro's hand, as a mod's "+1 hand size this round" does, is no bubble
	// yet: it goes on top of the draw pile, and drops in if the board has a gap)
	if (R.rev >= REV_MODS && phaseNow() !== 'pack' && G.hand.cards.some((c) => !R.byId.has(c.sort_id))) { sweepHand(); if (phaseNow() === 'play') refill('tool'); }
	// BUBBLES ARE NEVER NEGATIVE (owner, 2026-12-11: "only jokers can be negative"). Balatro's own rolls never give a playing
	// card Negative (Aura, the Standard Pack, Illusion all leave it out); a mod's card might: the bubble loses that edition.
	if (R.rev >= REV_DECKS) for (const c of G.playing_cards) if (c.edition && (c.edition.negative || c.edition.type === 'negative')) c.set_edition(null, true, true);
	ringBell(a.t === 'pop');
	R.acts += encode(a); R.n++;
	const ui = G.ui_events.slice(); G.ui_events.length = 0;
	return { ok: true, events: R.events.slice(), ui };
}

// ---------------------------------------------------------------- what is seen
/** Micatro's text for a card, its colour marks taken out: "{C:mult}+4{} Mult" -> "+4 Mult". */
const plain = (lines) => (lines || []).map((l) => String(l).replace(/\{[^}]*\}/g, '')).join(' ').replace(/\s+/g, ' ').trim();
/**
 * A joker as it is seen: its name, what it says ON THE BOARD (a joker mapped or reworked for the grid says its own text,
 * with Micatro's "(Currently ...)" count after it), and its price to buy or to sell.
 */
/** A tag as it is seen (a key, or one held): its name and its words, with a Bomb for a discard and chain length for hand size. */
function tagOf(t) { let d = null; try { d = describeTag(t); } catch (e) { d = null; } const key = typeof t === 'string' ? t : t.key; return { key, name: (d && d.name) || key, text: plain((d && d.lines) || []).replace(/unused discard/gi, 'unused Bomb').replace(/hand size/gi, 'chain length') }; }
/** A Page as it is seen: its name (how hard it is) and its lines, in the board's words. */
function pageOf(p) { let d = null; try { d = describePage(p); } catch (e) { d = null; } return { name: (d && d.name) || 'Page', tier: (d && d.tier) | 0, lines: ((d && d.lines) || []).map((l) => plain([l]).replace(/when discarded/gi, 'when a Bomb clears them').replace(/\bdiscards?\b/gi, (m) => (/s$/i.test(m) ? 'Bombs' : 'Bomb')).replace(/hand size/gi, 'chain length')) }; }
/** A card's edition by its name: foil, holo, polychrome or negative. */
const editionOf = (c) => c.edition.type || ['foil', 'holo', 'polychrome', 'negative'].find((k) => c.edition[k]) || Object.keys(c.edition)[0];
/** The cards whose words are written for the board (the rest say Micatro's own, with "bubbles" for the cards picked). */
/** The words of a joker reworked by the joker audit (revision 18): only in a run of that revision or later (and in the Mods menu). */
const audited = (f) => (ex) => (R && R.rev < REV_AUDIT ? null : f(ex));
const orList = (xs) => (xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ', or ' + xs[xs.length - 1]);
const OWN_TEXT = {
	j_poke_magmar: audited((ex) => `The round's first Bomb destroys its centre bubble for good and Magmar gains +${ex.mult_mod} Mult (Currently +${ex.mult} Mult) (Evolves with a Linking Cord)`),
	j_poke_seviper: audited((ex) => `Popping a chain of exactly 3, or dropping a Bomb in a corner, gives +${ex.h_size} chain length this round`),
	j_sonfive_shedinja: audited((ex) => `Every unique rank beside the chain (side by side) earns $${ex.money_mod} at end of round. If a${/^[AEIOU8]/.test(String((ex.targets[0] || {}).value)) ? 'n' : ''} ${orList((ex.targets || []).map((t) => t.value))} is beside the chain, it self destructs (Rank changes every round)`),
	c_death: 'Pick 2 bubbles: the 1st becomes a copy of the 2nd',
	c_familiar: 'Destroys 1 random bubble of a random 3 x 3 of the board, and adds 3 random Enhanced face cards to your deck',
	c_grim: 'Destroys 1 random bubble of a random 3 x 3 of the board, and adds 2 random Enhanced Aces to your deck',
	c_incantation: 'Destroys 1 random bubble of a random 3 x 3 of the board, and adds 4 random Enhanced numbered cards to your deck',
	c_sigil: 'Turns every bubble of a random 3 x 3 of the board into one random suit',
	c_ouija: 'Turns every bubble of a random 3 x 3 of the board into one random rank; -1 chain length',
	c_immolate: 'Destroys 5 random bubbles of a random 3 x 3 of the board; gain $20',
	c_ectoplasm: 'Add Negative to a random Joker; -1 chain length',
	c_cryptid: 'Create 2 copies of 1 picked bubble in your deck',
	// (the vouchers that speak of discards and of hand size: the Bomb is the discard, hand size is the longest chain)
	v_wasteful: 'Permanently gain +1 Bomb each round',
	v_recyclomancy: 'Permanently gain +1 Bomb each round',
	v_paint_brush: '+1 chain length',
	v_palette: '+1 chain length',
	v_petroglyph: '-1 Ante, -1 Bomb each round',
};
/** A tarot's words, for the board: the cards it changes are bubbles you pick. */
const bubbleWords = (t) => t.replace(/\(Drag to rearrange\)/i, '').replace(/ in (your )?hand\b/gi, '').replace(/selected cards?/gi, (m) => (/s$/i.test(m) ? 'picked bubbles' : 'picked bubble')).replace(/\bCards\b/g, 'bubbles').replace(/\bCard\b/g, 'bubble').replace(/\bcards\b/g, 'bubbles').replace(/\bcard\b/g, 'bubble').replace(/\s+/g, ' ').trim();
function jokerOf(c) {
	const key = c.config.center.key, J = JOKERS[key] || null;
	let d = null; try { d = describe(c); } catch (e) { d = null; }
	const lines = (d && d.lines) || [], own = J && J.text ? J.text : null;
	const now = own ? plain(lines.filter((l) => /Currently/.test(l))) : '';
	const need = c.ability.consumeable ? picksOf(c) : null, isCard = !!(c.base && c.base.suit);
	// (a mod's card says its own words by the glossary: a discard is a Bomb, hand size is chain length, held in hand is the ring)
	const mine = need ? bubbleWords(plain(lines)) : plain(lines);
	const said = ownText(key, c.ability && c.ability.extra) || (c.config.center.mod ? glossary(mine).text : mine);
	return { id: c.sort_id, key, set: isCard ? 'Card' : c.ability.set, ...(need ? { pick: need } : {}), ...(AREA.has(key) ? { area: true } : {}), ...(c.config.center.mod ? { mod: c.config.center.mod } : {}), ...(c.area === G.pack_cards && c.ability.consumeable && callHook('can_reserve', c).includes(true) ? { keep: true } : {}), ...(isCard ? { face: faceUp(c) } : {}), name: (d && d.name) || (J && J.name) || key, text: own ? own + (now ? ' ' + now : '') : said, rarity: c.config.center.rarity | 0, cost: c.cost | 0, sell: c.sell_cost | 0, ...(c.edition ? { edition: editionOf(c) } : {}), ...(c.debuff ? { debuff: true } : {}) };
}
/** What a Boss Blind does on the board (the ones not here say Micatro's words, by the glossary). */
const BLIND_TEXT = {
	bl_hook: 'Takes 2 random ring bubbles after each chain; they are gone for the blind',
	bl_psychic: 'The chain must have exactly 5 bubbles, or it scores nothing',
	bl_manacle: '-1 chain length',
	bl_eye: 'No poker hand may be played twice this blind: a second time it scores nothing',
	bl_mouth: 'Only the first poker hand you play scores this blind',
	bl_needle: 'You have only 1 hand',
	bl_water: 'You start with 0 Bombs',
	bl_ox: 'Playing your most played poker hand sets your money to $0',
	bl_arm: 'Lowers the level of each poker hand you play by 1',
	bl_tooth: 'Lose $1 for each bubble in the chain',
	bl_flint: 'Base Chips and Mult are halved',
	bl_wall: 'A very large score to beat',
	bl_club: 'Every Club bubble is debuffed',
	bl_goad: 'Every Spade bubble is debuffed',
	bl_head: 'Every Heart bubble is debuffed',
	bl_window: 'Every Diamond bubble is debuffed',
	bl_plant: 'Every face bubble is debuffed',
	bl_pillar: 'Bubbles you played earlier this Ante are debuffed',
	bl_mark: 'Every face bubble is face down',
	bl_wheel: '1 in 7 bubbles drops face down',
	bl_fish: 'The bubbles that drop after a chain are face down',
	bl_final_leaf: 'Every bubble is debuffed until you sell a Joker',
	bl_final_acorn: 'Turns your Jokers face down and shuffles them',
	bl_final_heart: 'Each hand, one random Joker does nothing',
	bl_final_bell: 'Every chain must pass through the ringing bubble. Another rings after each chain',
	bl_final_vessel: 'The largest score to beat of all',
};
/** What a card says before a run: the counts of a run it is not in ("Currently +0 Mult", "lvl.1") are left out. */
const unplayed = (t) => String(t || '').replace(/\s*\((?:Currently|Will give)[^)]*\)/gi, '').replace(/\(lvl\.\d+\)\s*/gi, '').replace(/ \d+ remaining\b/i, '').replace(/ None$/, '').replace(/per Bombs left/i, 'per Bomb left').replace(/\s+/g, ' ').trim();
/**
 * Any card as the board says it, with no run needed (the design wiki reads every joker, tarot, voucher, pack, deck, tag
 * and blind through this): { key, name, set, text, rarity, cost }, or null for a key that is nothing. It may begin a
 * throwaway run to read them, as modCatalog does, so never call it with a run in play.
 */
export function describeCard(key) {
	const c = P_CENTERS[key], blind = !c && P_BLINDS[key];
	if (!c && !blind && !P_TAGS[key]) return null;
	if (!R) newGame('catalog', RULES_REV, {});
	if (blind) { const d = describeBlind(key); return { key, name: d.name, set: 'Blind', text: BLIND_TEXT[key] || glossary(plain(d.lines)).text, mult: d.mult, dollars: d.dollars, boss: d.boss, showdown: d.showdown, ante: d.min_ante || 1, colour: d.colour }; }
	if (!c) { const t = tagOf(key); return { ...t, set: 'Tag', text: unplayed(t.text) }; }
	const J = JOKERS[key], d = describeCenter(key) || {}, said = plain(d.lines), pick = (c.config && c.config.max_highlighted) || (key === 'c_aura' ? 1 : 0);
	const text = key === 'j_misprint' ? '+0 to +23 Mult, a new number every hand' : (J && J.text) || ownText(key, c.config && c.config.extra) || glossary(pick ? bubbleWords(said) : said).text;
	return { key, name: d.name || (J && J.name) || c.name || key, set: c.set, text: unplayed(text), rarity: c.rarity | 0, cost: c.cost | 0, ...(pick ? { pick } : {}) };
}
/** A card's own words on the board, if it has them (a string, or made from its numbers). */
function ownText(key, ex) { const t = OWN_TEXT[key]; return typeof t === 'function' ? t(ex || {}) : t; }
const faceOf = (c) => (isDown(c.sort_id) ? { id: R.alias.get(c.sort_id), down: true } : faceUp(c));
const faceUp = (c) => ({ id: c.sort_id, rank: c.base.value, suit: c.base.suit, key: c.config.card.key, center: c.config.center.key, ...(c.ability && c.ability.name && c.ability.name !== 'Default Base' ? { enh: c.ability.name } : {}), ...(c.edition ? { edition: editionOf(c) } : {}), ...(c.seal ? { seal: c.seal } : {}), ...(c.debuff ? { debuff: true } : {}) });
/**
 * The run as it is seen (the page draws this, and a spectator is sent it). Everything on the board is face up, so it
 * is all here; the ORDER of the draw pile is not (only how many cards it holds).
 */
export function view() {
	if (!R) return null;
	const ph = phaseNow(), bl = G.GAME.blind, cr = G.GAME.current_round || {};
	const onDeck = G.GAME.blind_on_deck, choice = G.GAME.round_resets && G.GAME.round_resets.blind_choices ? G.GAME.round_resets.blind_choices[onDeck] : null;
	return {
		v: 1, rev: R.rev, phase: ph, n: R.n, w: BD.W, h: BD.H,
		ante: G.GAME.round_resets.ante, antes: ANTES, slot: onDeck || '', beaten: R.beaten,
		blind: ph === 'play' || ph === 'eval' || (ph === 'lost' && bl && bl.name) ? { name: bl.name, chips: bl.chips, boss: !!(bl.boss) } : { name: choice ? (LOC.descriptions.Blind[choice] || {}).name || choice : '', chips: 0, boss: onDeck === 'Boss' },
		score: G.GAME.chips || 0, hands: cr.hands_left | 0, tools: cr.discards_left | 0, dollars: G.GAME.dollars | 0, chainMax: chainMax(),
		board: R.board.map((col) => col.map((id) => (id == null ? null : { ...faceOf(cardOf(id)), ...(id === R.bell && bellOn() ? { bell: true } : {}) }))),
		bell: bellAt(),   // (Cerulean Bell: the bubble every chain must pass through)
		deck: G.deck.cards.length, discard: G.discard.cards.length,
		last: R.last ? { ...R.last } : null,
		levels: Object.fromEntries(G.handlist.filter((h) => G.GAME.hands[h] && G.GAME.hands[h].visible !== false).map((h) => [h, { level: G.GAME.hands[h].level, chips: G.GAME.hands[h].chips, mult: G.GAME.hands[h].mult }])),
		shop: ph === 'shop' && R.shop ? R.shop.map((o) => ({ ...o })) : null, bonus: { ...R.bonus },
		// THE INVENTORY: each item, how many are left this blind, how many come back every blind, how many more were bought
		// for the next blind only. (`shared`: a run from before the inventory, where the items draw on one pool of charges.)
		items: Object.keys(ITEMS).map((id) => ({ id, name: ITEMS[id].name, text: ITEMS[id].text, cells: ITEMS[id].cells, touch: !!ITEMS[id].touch, left: itemLeft(id), own: itemOwn(id), next: R.rev >= REV_ITEMS ? R.once[id] | 0 : R.bonus.tools | 0, ...(R.rev < REV_ITEMS ? { shared: true } : {}) })),
		jump: jumps(),
		jokers: G.jokers.cards.map(jokerOf), jokerSlots: G.jokers.config.card_limit | 0,
		// (the shop's card slots: jokers, and from revision 5 planets; `set` says which. Its packs; the pack that is open.)
		shopJokers: ph === 'shop' ? G.shop_jokers.cards.map(jokerOf) : null,
		// (the shop's voucher; the vouchers the run has redeemed; the boss to come this ante, and the price of rerolling it)
		// (the tag the blind on offer gives if it is skipped; the tags held; how many blinds were skipped)
		// PAGES: the run's switch; the 3 on offer; the one picked for this blind; a prize's cards to remove from the deck
		opts: { ...R.opts },
		runDeck: R.opts.deck ? deckOf(R.opts.deck) : null,   // (the deck the run is played on; `deck` is the draw pile's count)
		pages: ph === 'pages' && G.GAME.pages ? G.GAME.pages.choices.map(pageOf) : null,
		page: (ph === 'play' || ph === 'eval') && G.GAME.page ? pageOf(G.GAME.page) : null,
		cut: ph === 'cut' ? { n: G.GAME.page_remove | 0, cards: deckList().map(faceUp) } : null,
		tag: ph === 'blind' && R.rev >= REV_TAGS && onDeck !== 'Boss' && (G.GAME.round_resets.blind_tags || {})[onDeck] ? tagOf((G.GAME.round_resets.blind_tags || {})[onDeck]) : null,
		tags: (G.GAME.tags || []).map(tagOf), passed: R.passed | 0,
		vouchers: ph === 'shop' && R.rev >= REV_VOUCHERS ? G.shop_vouchers.cards.map(jokerOf) : null,
		owned: Object.keys(G.GAME.used_vouchers || {}).filter((k) => G.GAME.used_vouchers[k] && P_CENTERS[k]).map((k) => ({ key: k, name: (LOC.descriptions.Voucher[k] || {}).name || P_CENTERS[k].name || k })),
		boss: { name: (LOC.descriptions.Blind[G.GAME.round_resets.blind_choices.Boss] || {}).name || '', reroll: bossReroll() ? 10 : null },
		packs: ph === 'shop' && R.rev >= REV_PLANETS ? G.shop_booster.cards.map(jokerOf) : null,
		pack: ph === 'pack' ? { cards: G.pack_cards.cards.map(jokerOf), picks: G.GAME.pack_choices | 0 } : null,
		cards: G.consumeables.cards.map(jokerOf), cardSlots: G.consumeables.config.card_limit | 0,
		reroll: ph === 'shop' ? G.GAME.current_round.reroll_cost | 0 : null,
		stars: starsFor(),
		table: tableView(),
	};
}
/**
 * MICATRO'S OWN VIEW OF THE RUN (owner, 2026-12-11: the table "basically identical" to Micatro): the page draws it on
 * Micatro's table (the HUD, the jokers, the card slots, the shop, the packs, the blind choice, the cash-out), and a
 * spectator is sent it. The board of bubbles is not in it: the page draws that where the hand would be. A card whose
 * words differ on the board (a reworked joker, a tarot used on bubbles, a mod's card by the glossary) says the board's.
 */
function tableView() {
	let t = null; try { t = toView(); } catch (e) { return null; }
	const byId = new Map();
	for (const a of [G.jokers, G.consumeables, G.shop_jokers, G.shop_vouchers, G.shop_booster, G.pack_cards]) for (const c of a.cards) byId.set(c.sort_id, c);
	for (const list of Object.values(t.areas || {})) for (const v of list) {
		const c = byId.get(v.id); if (!c || !v.desc) continue;
		let mine = ''; try { mine = jokerOf(c).text; } catch (e) { continue; }
		if (mine && mine !== plain(v.desc.lines)) v.desc = { ...v.desc, lines: [mine] };
	}
	// (the Boss Blind's rule too: Micatro's words are about a hand of cards. A run from before the Bell's rule keeps them)
	const boss = (t.choices || {}).Boss;
	for (const b of [t.blind, boss]) if (b && b.desc && (b === boss || b.boss) && !(b.key === 'bl_final_bell' && R.rev < REV_BELL)) {
		const said = plain(b.desc.lines), mine = BLIND_TEXT[b.key] || glossary(said).text;
		if (mine && mine !== said) b.desc = { ...b.desc, lines: [mine] };
	}
	return t;
}
/** One line for a watch list. */
export function label() {
	const v = view(); if (!v) return 'Bubblebop';
	return v.phase === 'won' ? 'Won the run' : v.phase === 'lost' ? 'Out on ante ' + v.ante : 'Ante ' + v.ante + '/' + ANTES + (v.phase === 'play' ? ' · ' + v.blind.name + ' · ' + v.score + ' / ' + v.blind.chips : v.phase === 'shop' || v.phase === 'pack' ? ' · in the shop' : ' · ' + (v.blind.name || 'next blind'));
}
/** What the chain on `path` would be, before it is played: its poker hand, or why it cannot be played. */
export function preview(path) {
	if (!R || phaseNow() !== 'play') return null;
	const cs = (path || []).map(cell), err = chainError(cs);
	if (err) return { ok: false, error: err };
	const cards = cs.map((c) => cardOf(BD.at(R.board, c)));
	// (the poker hand it makes, by Micatro's own reading, with that hand's chips and mult at its level now)
	// (a path with a face-down bubble in it: what hand it makes is not known until it is popped)
	if (cs.some((c) => isDown(BD.at(R.board, c)))) return { ok: true, n: cs.length, hand: '', base: null, hidden: true, ring: BD.ringOf(R.board, cs).map((c) => [c.x, c.y]), cards: cards.map(faceOf) };
	// (of a chain longer than 5, the best 5 are the hand: `spare` are the cells of the others)
	const five = bestFive(cards), whole = five.length < cards.length && held('Splash').length > 0;   // (with Splash every bubble of a long chain scores)
	const spare = whole ? [] : cs.filter((c, i) => !five.includes(cards[i])).map((c) => [c.x, c.y]);
	let hand = '', base = null; try { const pi = pokerInfo(five); hand = (pi && (pi.disp_text || pi.text)) || ''; const hd = pi && G.GAME.hands[pi.text]; if (hd) base = { chips: hd.chips, mult: hd.mult, level: hd.level }; } catch (e) { hand = ''; }
	return { ok: true, n: cs.length, hand, base, spare, whole, ring: BD.ringOf(R.board, cs).map((c) => [c.x, c.y]), cards: cards.map(faceOf) };
}
/** The stars the run is worth so far: 3 a blind beaten, 28 more for winning (100 for a whole run). */
// (A RUN IS WORTH 100 STARS AT THE MOST. Hieroglyph and Petroglyph take the ante back, so a run may beat more than its 24
// blinds: the blinds past the 24th earn nothing.)
export function starsFor() { return R ? Math.min(R.beaten, ANTES * 3) * STARS.BLIND + (G.GAME.won ? STARS.WIN : 0) : 0; }
export const phase = () => phaseNow();
export const recipe = () => (R ? { seed: R.seed, acts: R.acts, rev: R.rev, opts: { ...R.opts } } : null);
/** A run from its record. -> its view, or null if the record does not play (an action the rules refuse). */
export function replay(seed, acts, upTo = Infinity) {
	const list = decode(acts); if (!list) return null;
	try { newGame(seed, list.rev, list.opts); } catch (e) { return null; }   // (a mod of the run is not loaded here: it does not replay)
	for (let i = 0; i < list.length && i < upTo; i++) if (!act(list[i]).ok) return null;
	return view();
}
/** (tests) Micatro's game object, and this run's own state. */
export const _G = () => G, _R = () => R;
