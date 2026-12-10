// learn.js — RAINBOW PETS, the first match (owner, 2026-12-10, polish step 7: "a short scripted match that teaches
// paint, move, throw and powers by doing"). One match against Pip, always the same: the same Pets, the same cards in
// hand, and Pip's turns written out here. The table shows one thing to do at a time and takes only that; "Show me" does
// it for the painter. 8 things in 3 turns: move, paint, pass; move, paint, throw (a clash wipes Pip's Pet out); paint
// (a power fires), move, and that is 3 Pets on the Canvas: a win.
// Pure: the page (main.js) draws the coach and asks `want` of every action; the rules are the game's own (rules.js).
// A lesson is not a match: it is not saved, not shown live, makes no replay, pays no stars and counts in no tally.

export const LEARN_SETUP = Object.freeze({ seed: 'learn', seats: [{ name: 'You', pets: ['p10', 'p3', 'p6'] }, { name: 'Pip', pets: ['p26', 'p11', 'p4'], cpu: 'easy' }], opts: { powers: true } });
// (the Pets by their uid in the match: mine are a0 Sunset, a1 Furball, a2 Seven Sisters; Pip's b0 Crinkle, b1 Narbubble, b2 Mia)

/** A seat's cards put in order: `hand` (colors) in the hand; the next cards drawn are `next`, in that order; Newspapers last. */
function stack(S, i, hand, next) {
	const P = S.players[i], all = [...P.hand, ...P.deck], take = (c) => { const k = all.findIndex((id) => S.cards[id].c === c); return k < 0 ? null : all.splice(k, 1)[0]; };
	const h = [...hand].map(take).filter(Boolean), n = [...next].map(take).filter(Boolean);
	const news = all.filter((id) => S.cards[id].c === 'N'), rest = all.filter((id) => S.cards[id].c !== 'N');
	P.hand = h; P.deck = [...news, ...rest, ...n.reverse()];   // (a card is drawn from the end)
}
/** The lesson's match, ready at my first turn. R: rules.js. */
export function learnMatch(R) {
	const S = R.newMatch({ ...LEARN_SETUP, rev: R.RP_RULES_REV });
	if (!S) return null;
	stack(S, 0, 'ROG', 'BPYB');
	stack(S, 1, 'OPB', 'RGOP');   // (Pip never holds a Newspaper: the throw of the lesson always lands)
	S.cur = 0; S.used = {};
	return S;
}

const colorOf = (S, a) => (S.cards[a.card] ? S.cards[a.card].c : null);
const cardOf = (S, c) => S.players[0].hand.find((id) => S.cards[id].c === c);
/**
 * The lesson, a thing to do at a time. say: what the coach says. want(a, S): is this action the one asked for (absent:
 * the step is read and "Next" is pressed). demo(S): that action ("Show me"). spot: what on the table it is about (CSS
 * selectors, ringed). rival: what Pip then does on his turn. after: what the coach says while Pip plays.
 */
export const STEPS = Object.freeze([
	{ id: 'welcome', say: 'Welcome, painter! Get 3 of your Pets onto the Canvas before Pip does. A Pet can go there when its 2 swatches blend into one of the Canvas\'s 6 colors.', spot: ['.rp-canvas'] },
	{ id: 'move', say: 'Sunset is red + yellow, and red + yellow blend to Orange. Drag Sunset onto the orange spot. (Or pick her, then press "Move here".)', spot: ['.rp-pet[data-uid="a0"]', '.rp-cspot[data-spot="O"]'],
		want: (a) => a.t === 'move' && a.pet === 'a0', demo: () => ({ t: 'move', pet: 'a0' }) },
	{ id: 'paint', say: 'Furball is green + blue. That is Turquoise, and no spot on the Canvas is Turquoise. Change her blend: drag your red card onto her GREEN swatch. Red + blue is Purple.', spot: ['.rp-card[data-c="R"]', '.rp-sym[data-sym="a1:0"]'],
		want: (a, S) => a.t === 'paint' && a.pet === 'a1' && a.slot === 0 && colorOf(S, a) === 'R', demo: (S) => ({ t: 'paint', pet: 'a1', slot: 0, card: cardOf(S, 'R') }) },
	{ id: 'pass', say: 'A turn is up to 3 actions: 1 Paint, 1 Move and 1 Throw. You have painted and moved, and you have nothing to throw yet. Press Pass.', spot: ['.b-pass'],
		want: (a) => a.t === 'pass', demo: () => ({ t: 'pass' }), rival: [{ t: 'move', pet: 'b1' }, { t: 'pass' }], after: 'Pip\'s turn. His Narbubble is yellow + blue, and that is Green: he is moving it onto the Canvas. Pip is racing you!' },
	{ id: 'move2', say: 'Your turn again: you drew a card. Furball is Purple now. Drag her onto the purple spot.', spot: ['.rp-pet[data-uid="a1"]', '.rp-cspot[data-spot="P"]'],
		want: (a) => a.t === 'move' && a.pet === 'a1', demo: () => ({ t: 'move', pet: 'a1' }) },
	{ id: 'paint2', say: 'Now stop Pip. Paint that is on a Pet can be thrown. First put some on: drag your orange card onto Seven Sisters\' GREEN swatch.', spot: ['.rp-card[data-c="O"]', '.rp-sym[data-sym="a2:1"]'],
		want: (a, S) => a.t === 'paint' && a.pet === 'a2' && a.slot === 1 && colorOf(S, a) === 'O', demo: (S) => ({ t: 'paint', pet: 'a2', slot: 1, card: cardOf(S, 'O') }) },
	{ id: 'throw', say: 'That orange has a yellow ring: it can be thrown. Orange and blue are opposites, and opposites CLASH. Drag the orange swatch onto Narbubble\'s YELLOW swatch: orange + blue will wipe Narbubble out.', spot: ['.rp-sym[data-sym="a2:1"]', '.rp-sym[data-sym="b1:0"]'],
		want: (a) => a.t === 'throw' && a.from === 'a2' && a.slot === 1 && a.to === 'b1' && a.toSlot === 0, demo: () => ({ t: 'throw', from: 'a2', slot: 1, to: 'b1', toSlot: 0 }), rival: [{ t: 'pass' }],
		after: 'A throw takes 4 seconds to land. That is a Rival\'s chance to block it with a Newspaper card. Pip has none: Narbubble is wiped out! That was your 3rd action, so your turn is over.' },
	{ id: 'power', say: 'The green spot is free again. Seven Sisters is back to orange + green. Drag your green card onto her ORANGE swatch: 2 greens are Green. Green + green is also the blend on her power\'s banner, so her power will fire!', spot: ['.rp-card[data-c="G"]', '.rp-sym[data-sym="a2:0"]'],
		want: (a, S) => a.t === 'paint' && a.pet === 'a2' && a.slot === 0 && colorOf(S, a) === 'G', demo: (S) => ({ t: 'paint', pet: 'a2', slot: 0, card: cardOf(S, 'G') }) },
	{ id: 'win', say: 'Four Seasons drew you up to 4 cards. Every Pet has powers like it, printed on its card: pick a Pet to read them. Now finish it: drag Seven Sisters onto the green spot.', spot: ['.rp-pet[data-uid="a2"]', '.rp-cspot[data-spot="G"]'],
		want: (a) => a.t === 'move' && a.pet === 'a2', demo: () => ({ t: 'move', pet: 'a2' }) },
]);
/** What the coach says once the lesson is won. */
export const DONE = 'That is the whole game: paint, move, throw. The clashes to remember: red and green, orange and blue, yellow and purple, white and black.';
