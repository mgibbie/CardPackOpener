// geekchess/js/content/pieces.js — the pieces, as data. Each: { name, betza (how it moves: betza.js), value (1..12: the
// shop and the AI weigh it), and flags:
//   royal      losing it loses the match where the ruleset says so; check is about these pieces
//   promotes   it promotes on the ruleset's promotion row
//   pawnlike   a two-square first step leaves an en passant square behind it
//   castles    a royal piece that castles; castleRook: the piece it castles with
//   shoots     its captures leave it where it stands (it takes from a distance) }
// The engine knows none of these by name: a ruleset or an item refers to them by their key.
export const PIECES = Object.freeze({
	P: { name: 'Pawn', betza: 'fmWfceFifmnD', value: 1, promotes: 1, pawnlike: 1 },
	N: { name: 'Knight', betza: 'N', value: 3 },
	B: { name: 'Bishop', betza: 'B', value: 3 },
	R: { name: 'Rook', betza: 'R', value: 5, castleRook: 1 },
	Q: { name: 'Queen', betza: 'Q', value: 9 },
	K: { name: 'King', betza: 'K', value: 0, royal: 1, castles: 1 },
	// fairy pieces (stage 1: enough to prove the generator; the rulesets bring their own)
	archer: { name: 'Archer', betza: 'B2', value: 4, shoots: 1 },   // (the owner, 2026-12-22: a bishop's move, 1 or 2 squares; it does not move when it takes)
	camel: { name: 'Camel', betza: 'C', value: 2 },
	cannon: { name: 'Cannon', betza: 'mRcpR', value: 5 },             // moves as a rook; takes by jumping exactly one piece
	grasshopper: { name: 'Grasshopper', betza: 'gQ', value: 3 },      // lands just past the first piece on a queen's line
});
