// geekchess/js/content/pieces.js — the pieces, as data. Each: { name, betza (how it moves: betza.js), value (1..12: the
// shop and the AI weigh it), and flags:
//   royal      losing it loses the match where the ruleset says so; check is about these pieces
//   promotes   it promotes on the ruleset's promotion row
//   pawnlike   a two-square first step leaves an en passant square behind it
//   castles    a royal piece that castles; castleRook: the piece it castles with
//   shoots     its captures leave it where it stands (it takes from a distance)
//   becomesVictim  it becomes the piece it takes (not a King)
//   special    never in a shop or a random pick (a boss's own piece)
//   shape      drawn as this other piece (draw.js) }
// The engine knows none of these by name: a ruleset or an item refers to them by their key.
import { unitPieces } from './units.js';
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
	// (the Passant-like run's pieces, under the usual fairy-chess names or our own)
	squire: { name: 'Squire', betza: 'KifmnD', value: 3, promotes: 1, pawnlike: 1 },   // a pawn that moves and takes as a king
	mitre: { name: 'Mitre', betza: 'BW', value: 6 },                  // a bishop that also steps one square straight
	archbishop: { name: 'Archbishop', betza: 'BN', value: 7 },        // bishop and knight
	chancellor: { name: 'Chancellor', betza: 'RN', value: 8 },        // rook and knight
	amazon: { name: 'Amazon', betza: 'QN', value: 14 },               // queen and knight
	buffalo: { name: 'Buffalo', betza: 'NC', value: 11, special: 1 }, // knight and camel leaps (a boss's)
	vampire: { name: 'Vampire', betza: 'Q2', value: 9, becomesVictim: 1, special: 1 },   // two squares any way; it becomes what it takes (a boss's)
	dragonking: { name: 'Dragon King', betza: 'Q', value: 0, royal: 1, special: 1 },   // a King that moves as a queen (a boss's)
	// (the Gambonanza-like ruleset's own: no check there, so its King is an ordinary piece; its pawn steps one square only)
	gp: { name: 'Pawn', betza: 'fmWfcF', value: 1, promotes: 1, shape: 'P', special: 1 },
	gk: { name: 'King', betza: 'K', value: 3, shape: 'K', special: 1 },
	gpn: { name: 'Leaping Pawn', betza: 'fmWfcFN', value: 3, promotes: 1, shape: 'P', special: 1 },   // (a pawn that may also move as a knight: Leapfrog)
	// (the Usurper-like ruleset's units, their promoted forms, and its bosses' Rulers: content/units.js)
	...unitPieces(),
});
