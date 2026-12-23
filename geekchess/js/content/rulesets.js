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
//   turn            { slots: actions a turn has, acts: which kinds are allowed (move, drop, wait), waits?: per match }
//   drops           { rows: [rows a side may drop on, counted from its own back row] } or null
export const RULESETS = Object.freeze({
	standard: { name: 'Chess', w: 8, h: 8, check: 1, castling: 1, enPassant: 1, promotion: { to: ['Q', 'R', 'B', 'N'] }, stalemate: 'draw', goals: [{ k: 'checkmate' }], turn: { slots: 1, acts: ['move'] }, drops: null },
});
/** The standard starting position, as a setup: [{ type, side, x, y }]. */
export function standardSetup() {
	const back = ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'], out = [];
	for (let x = 0; x < 8; x++) { out.push({ type: back[x], side: 0, x, y: 0 }, { type: 'P', side: 0, x, y: 1 }, { type: 'P', side: 1, x, y: 6 }, { type: back[x], side: 1, x, y: 7 }); }
	return out;
}
