// geekchess/js/content/rulesets.js — a ruleset is the rules of a MATCH, as data (Plans/GEEK_CHESS_PLAN.md section 3).
//   w, h            the board's size
//   check           1: a move may not leave your own royal piece attacked (legal moves only); 0: no check at all
//   castling        1: a royal 'castles' piece may castle with an unmoved 'castleRook' piece on its row
//   enPassant       1: a 'pawnlike' piece's two-square step can be taken en passant
//   promotion       { to: [types] }: a 'promotes' piece reaching the far row becomes one of these
//   stalemate       what a side with no legal action does: 'draw', 'lose' (it loses) or 'win' (it wins)
//   goals           the ways a match ends, each { k, n?, side? } (side: who may win that way; 'both' by default):
//                     checkmate     the side to act is in check with no legal action: the other side wins
//                     royalCaptured a side that had royal pieces has none: it loses
//                     wipeNonRoyal  a side has only royal pieces left (or none): it loses
//                     captureAll    a side has no pieces on the board and none in reserve: it loses
//                     checksInRow   a side has given check n turns running: it wins
//                     turnLimit     n turns pass with no result: `side` loses (the race against the clock)
//                     leadHeld      a side ends `turns` of its turns running with a score of n or more (score: the value it
//                                   has taken less the value it has lost): it wins
//   turn            { slots: actions a turn has, acts: which kinds are allowed (move, drop, wait), waits?: per match }
//   drops           { rows: [rows a side may drop on, counted from its own back row] } or null; a drop needs the side to have
//                   fewer pieces on the board than its cap (newMatch's cap), and its reserve not locked
//   stalemate 'pat' a side with no move and no drop is stuck, waits or not: side 0's match ends in a stalemate (the run decides
//                   what that costs), and a side in `pass` passes its turn instead
//   promotion.enemy what the opponent's promoting pieces always become
//   turn.waitSides  the sides that may wait (turn.waits: how many times a match; a side's vars.waits adds more)
//   crumble         { at, fall }: a full turn with no capture fills a meter; full (at), `fall` squares are warned, and fall
//                   (holes: what stands there is lost) at the end of the next turn; a capture empties the meter
//   pawn            the ruleset's pawn (a Hex square makes pieces this)
//   boostCost       the energy any boosted move costs (a boost's own cost first)
//   drops.energy    the energy a drop costs; drops.noPawn: more rows a pawn may not be dropped on
//   noMove          { side: [types] } a side may not move (or drop) those; melt: a square a piece leaves becomes water
//   witch           you may not move the same type twice running; hipster: they may not move the type you just moved
//   spawn           { every, pool, queenAfter, side }: a piece appears every `every` turns (shown a turn ahead)
//   boss            { k: squid | monsta | alien | plague | duck | tide | simon | split | draco | spawner, every?, delay? }
//   goals extinct   { type, side }: that side loses when it has none of that type
//   buy             the turn is a BUY phase (deploy a card from a hand drawn from the side's deck) then a MOVE phase (engine.js DECKS)
//   overtime        { at, every }: from side-turn `at`, the outer ring is marked and falls `every` moves later, then the next
export const RULESETS = Object.freeze({
	// PASSANT-LIKE (the owner's first ruleset): legal moves, castling, en passant, promotion; being stalemated loses; you may
	// also win by taking all but the King, by 6 checks running, or by holding a score of +7 for 2 of your turns
	passant: { name: 'Passant-like', w: 8, h: 8, check: 1, castling: 1, enPassant: 1, promotion: { to: ['Q', 'R', 'B', 'N'] }, stalemate: 'lose', goals: [{ k: 'checkmate' }, { k: 'wipeNonRoyal', side: 0 }, { k: 'checksInRow', n: 6, side: 0 }, { k: 'leadHeld', n: 7, turns: 2, side: 0 }, { k: 'royalCaptured' }], turn: { slots: 1, acts: ['move', 'use'] }, drops: null },   // (royalCaptured: with two Kings there is no check, so a King can be taken; 'use': coins)
	// GAMBONANZA-LIKE: no check (its King is an ordinary piece); capture every enemy piece to win, lose them all and you lose;
	// one action a turn: move, LAND a piece from your Stock on your first two rows (under your cap), or WAIT (3 a game);
	// pawns step one square; theirs always promote to a queen; Crumble after 5 full turns with no capture. The run sets the
	// board's size and your cap.
	gambit: { name: 'Gambonanza-like', w: 5, h: 5, pawn: 'gp', check: 0, castling: 0, enPassant: 0, promotion: { to: ['Q', 'R', 'B', 'N', 'gk'], enemy: ['Q'] }, stalemate: 'pat', pass: [1], goals: [{ k: 'captureAll' }], turn: { slots: 1, acts: ['move', 'drop', 'wait'], waits: 3, waitSides: [0] }, drops: { rows: [0, 1] }, crumble: { at: 5, fall: 2 } },
	// ROOKERY-LIKE: no check (you may leave your King attacked: they will take it); take their King to win; a side with no move
	// loses; a turn limit (the run sets it); no castling; drops from your reinforcements anywhere empty (not a pawn on the first
	// or last rank) for 1 energy, as your move; every boosted move costs 1 energy; consumables ('use'). The run sets the fight's
	// own rules (noMove, melt, witch, hipster, spawn, boss) and its turn limit.
	rook: { name: 'Rookery-like', w: 8, h: 8, check: 0, castling: 0, enPassant: 1, promotion: { to: ['Q', 'R', 'B', 'N'] }, stalemate: 'lose', goals: [{ k: 'royalCaptured' }, { k: 'turnLimit', n: 27, side: 0 }], turn: { slots: 1, acts: ['move', 'drop', 'use'] }, drops: { rows: [0, 1, 2, 3, 4, 5, 6, 7], energy: 1, noPawn: [0] }, boostCost: 1 },
	// USURPER-LIKE: only the two Rulers start (e1 and e8); each turn you may deploy one card from your hand of 3 next to your
	// Ruler for its Power, then move one piece (not one just deployed); no check (take the Ruler to win); no castling, en passant
	// or promotion; a side with no move passes; OVERTIME from side-turn 40: the outer ring is marked and falls 8 moves later,
	// then the next ring in. The run sets the decks, the Power and the boss's rule.
	usurp: { name: 'Usurper-like', w: 8, h: 8, check: 0, castling: 0, enPassant: 0, promotion: null, stalemate: 'draw', goals: [{ k: 'royalCaptured' }], turn: { slots: 1, acts: ['move'] }, drops: null, buy: 1, overtime: { at: 40, every: 8 } },
	standard: { name: 'Chess', w: 8, h: 8, check: 1, castling: 1, enPassant: 1, promotion: { to: ['Q', 'R', 'B', 'N'] }, stalemate: 'draw', goals: [{ k: 'checkmate' }], turn: { slots: 1, acts: ['move'] }, drops: null },
});
/** The standard starting position, as a setup: [{ type, side, x, y }]. */
export function standardSetup() {
	const back = ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'], out = [];
	for (let x = 0; x < 8; x++) { out.push({ type: back[x], side: 0, x, y: 0 }, { type: 'P', side: 0, x, y: 1 }, { type: 'P', side: 1, x, y: 6 }, { type: back[x], side: 1, x, y: 7 }); }
	return out;
}
/** Stage 3's one match (Passant-like): your army on your first two ranks; the opponent a challenging first round. */
export function firstMatch() {
	const mine = [['K', 4, 0], ['N', 1, 0], ['archer', 2, 0], ['B', 5, 0], ['N', 6, 0], ...[1, 2, 3, 4, 5, 6].map((x) => ['P', x, 1])];
	const theirs = [['K', 4, 7], ['R', 3, 7], ['P', 3, 6], ['P', 4, 6]];
	return [...mine.map(([type, x, y]) => ({ type, side: 0, x, y })), ...theirs.map(([type, x, y]) => ({ type, side: 1, x, y }))];
}

