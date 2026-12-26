// pokechess_boards.js — the boards on PokéChess's wiki pages: written down in chess notation, then played on the game's own
// board (overworld/pokechess/board.js) with the game's own rival (ai.js). No DOM: the page and its test both use it.
import * as B from '../../overworld/pokechess/board.js';
import { getBestMove } from '../../overworld/pokechess/ai.js';

const { WHITE, BLACK, KING, ChessBoard } = B;
export { B as rules };
export const LETTER = { P: B.PAWN, N: B.KNIGHT, B: B.BISHOP, R: B.ROOK, Q: B.QUEEN, K: B.KING };
/** The Pokémon standing for each piece on the wiki's boards, as [species, sprite]. (In a game they are your party, and five drawn at random.) */
export const ARMY = {
  [WHITE]: { [B.QUEEN]: ['gardevoir', 's9024'], [B.ROOK]: ['steelix', 's6656'], [B.BISHOP]: ['alakazam', 's2080'], [B.KNIGHT]: ['rapidash', 's2496'], [B.PAWN]: ['pikachu', 's800'] },
  [BLACK]: { [B.QUEEN]: ['gengar', 's3008'], [B.ROOK]: ['golem', 's2432'], [B.BISHOP]: ['hypno', 's3104'], [B.KNIGHT]: ['tauros', 's4096'], [B.PAWN]: ['meowth', 's1664'] },
};
export const sq = (s) => [+s[1], s.charCodeAt(0) - 96];
export const nameOf = (r, c) => 'abcdefgh'[c - 1] + r;
export const uci = (m) => nameOf(m.fromRow, m.fromCol) + nameOf(m.toRow, m.toCol);
const other = (side) => (side === WHITE ? BLACK : WHITE);
const mon = (piece, side, hp) => (piece === KING ? null : { id: ARMY[side][piece][0], maxHP: 100, curHP: hp });

/** The board a game starts from. */
export function start() {
  const b = new ChessBoard(); b.setupFromAssignments({}, {});
  for (const row of b.board) for (const p of row) if (p) p.pokemon = mon(p.piece, p.side, 100);
  return b;
}
/** 'Ke1 Pa2 Qd4:40 | Ke8 Ra8': White, then Black; ':40' is a piece at 40% of its HP. o: { turn, castle: true, ep: 'e6' } */
export function board(text, o = {}) {
  const b = new ChessBoard();
  text.split('|').forEach((half, i) => half.trim().split(/\s+/).filter(Boolean).forEach((t) => {
    const [, l, s, hp] = /^([PNBRQK])([a-h][1-8])(?::(\d+))?$/.exec(t), side = i ? BLACK : WHITE;
    b.setPiece(...sq(s), LETTER[l], side, mon(LETTER[l], side, hp ? +hp : 100), l === 'K');
  }));
  b.turn = o.turn || WHITE;
  if (!o.castle) for (const side of [WHITE, BLACK]) b.castleRights[side] = { kingSide: false, queenSide: false };
  if (o.ep) b.enPassantTarget = sq(o.ep);
  return b;
}
export const legal = (b, u) => b.getLegalMoves(b.turn).find((m) => uci(m) === u);
/** What a move is about: the piece that moves, the one it takes, and whether that is a battle. */
export function about(b, u) {
  const m = legal(b, u);
  if (!m) throw new Error('not a legal move: ' + u);
  const by = b.getPiece(m.fromRow, m.fromCol), takes = b.isCaptureMove(m) ? b.getDefender(m) : null;
  return { m, by, takes, battle: !!takes && !b.involvesKing(m) };
}
/** The board after a move. held: the defender won the battle. */
export function play(b, u, held = false) {
  const c = b.clone(), x = about(c, u);
  if (held && !x.battle) throw new Error('no battle to lose: ' + u);
  if (held) { c.captureFailed(x.m); c.failed = u; } else c.makeMove(x.m);
  return c;
}
export const line = (b, moves) => moves.split(' ').filter(Boolean).reduce((c, u) => play(c, u), b);
/** What the game's rival would play here (for whichever side is to move). */
export const best = (b) => { if (b.gameOver) return null; const m = getBestMove(b); return m ? uci(m) : null; };
export const inCheck = (b, side = b.turn) => b.isInCheck(side);
/** How a finished board ended: 'king' | 'mate' | 'draw', or null. */
export const ended = (b) => (!b.gameOver ? null : b.kingTaken ? 'king' : b.result === 'draw' ? 'draw' : 'mate');
/** Every square a piece can go to from `s` on an empty board. */
export function reach(letter, s, side = WHITE) {
  const b = new ChessBoard(); b.setPiece(...sq(s), LETTER[letter], side, null, letter === 'K');
  for (const x of [WHITE, BLACK]) b.castleRights[x] = { kingSide: false, queenSide: false };
  return b.pseudoLegalMoves(...sq(s)).map((m) => nameOf(m.toRow, m.toCol));
}
/** An opening line: both sides played by the game's search from the first move on, up to the first capture, or to a board seen before (the search never changes its mind, so from there it goes round for ever). */
export function run(first, max = 60) {
  let b = play(start(), first); const moves = [first], key = () => b.turn + JSON.stringify(b.board.map((r) => r.map((p) => p && [p.side, p.piece]))), seen = new Set([key()]);
  while (moves.length < max) {
    const u = best(b); if (!u) break;
    moves.push(u);
    if (about(b, u).takes) break;
    b = play(b, u);
    if (seen.has(key())) break;
    seen.add(key());
  }
  return moves;
}

// ---------- positions worth knowing. `move`: the one the page is about. Everything said about them is checked in the test.
export const POSITIONS = [
  { id: 'scholars-mate', name: 'Scholar’s mate', text: 'Four moves in, and it is mate, if the queen wins one battle against a pawn.', from: 'e2e4 e7e5 f1c4 b8c6 d1h5 g8f6', move: 'h5f7' },
  { id: 'fools-mate', name: 'Fool’s mate', text: 'The fastest loss there is, and it takes no battle at all.', from: 'f2f3 e7e5 g2g4', move: 'd8h4' },
  { id: 'back-rank', name: 'The back rank', text: 'A King behind his own pawns has nowhere to go.', at: 'Kg1 Rd1 Pf2 Pg2 Ph2 | Kg8 Pf7 Pg7 Ph7 Ra6', move: 'd1d8' },
  { id: 'ladder', name: 'The ladder', text: 'Two rooks take a row each until there are none left. No battle needed.', at: 'Kg1 Ra6 Rb7 | Kg8', move: 'a6a8' },
  { id: 'smothered', name: 'Smothered', text: 'A knight checks over the top of everything.', at: 'Kg1 Nh6 Pg2 | Kh8 Rg8 Pg7 Ph7 Qb2', move: 'h6f7' },
  { id: 'mate-or-draw', name: 'Mate or draw', text: 'Two moves with the same queen. One wins and the other throws the win away.', at: 'Kf6 Qg5 | Kh8', move: 'g5g7', instead: 'g5g6' },
  { id: 'fork', name: 'The fork', text: 'Check the King and attack a rook with one knight.', at: 'Kg1 Nd5 Pf2 Pg2 Ph2 | Ke8 Ra8 Pe7 Pf7 Pg7', move: 'd5c7' },
  { id: 'pinned', name: 'The pinned rook', text: 'The rook is all that stands in front of its King. It may attack, but losing the battle leaves the King open.', at: 'Ke1 Re2 Pf2 Pg2 | Kg8 Re8 Pg7 Ph7', move: 'e2e8' },
  { id: 'take-the-checker', name: 'Taking the checker', text: 'You are in check, and you could take the piece that gives it. Lose that battle and you are still in check, on the rival’s turn.', at: 'Kg1 Ra1 Pg2 Ph2 | Kg8 Re1 Pg7 Ph7', move: 'a1e1', instead: 'g1f2' },
  { id: 'en-passant', name: 'Now or never', text: 'The pawn beside yours has just moved two squares. For this one turn it can be taken as if it had moved one.', at: 'Kg1 Pe5 Pg2 Ph2 | Kg8 Pd5 Pg7 Ph7', o: { ep: 'd6' }, last: 'd7d5', move: 'e5d6' },
  { id: 'promote', name: 'Two ways to a queen', text: 'Straight on there is no battle. Taking the rook on the way wins more, if the pawn can beat it.', at: 'Kg1 Pb7 Pg2 Ph2 | Kg7 Ra8 Pg6 Ph7', move: 'b7b8', instead: 'b7a8' },
  { id: 'worn', name: 'Which rook?', text: 'Both rooks can be taken. One of them has been in a battle already.', at: 'Kh1 Ra4:20 Re4 Ph2 Pg2 | Kg8 Nc5 Pg7 Ph7', o: { turn: BLACK }, move: 'c5e4', instead: 'c5a4' },
];
export function setOf(x) {
  const b = x.at ? board(x.at, x.o) : line(start(), x.from);
  if (x.last) b.lastMove = [...sq(x.last), ...sq(x.last.slice(2))];
  return b;
}

// ---------- the 20 first moves, with what the game's search plays from there until the first capture (worked out once; the test does some again)
export const OPENINGS = [
  { id: 'e2e4', name: 'King’s Pawn', line: 'e2e4 g8f6 d1f3 b8c6 f1b5 c6d4 f3c3 d4b5' },
  { id: 'd2d4', name: 'Queen’s Pawn', line: 'd2d4 b8c6 c1f4 g8f6 b1c3 d7d5 g1f3 c8g4 f3g5 h7h6 g5f3 e7e5 d4e5' },
  { id: 'c2c4', name: 'English', line: 'c2c4 b8c6 d1a4 c6e5 d2d4 e5g4 c1g5 h7h6 g5h4 g7g5 h4g3 g8f6 h2h3 f6e4 h3g4' },
  { id: 'g1f3', name: 'Réti', line: 'g1f3 b8c6 f3g5 e7e5 d2d3 f8b4 c2c3 b4c5 d1a4 b7b5 a4b5' },
  { id: 'f2f4', name: 'Bird', line: 'f2f4 b8c6 b1c3 c6d4 c3d5 e7e6 g1f3 d4f3' },
  { id: 'b2b3', name: 'Larsen', line: 'b2b3 b8c6 c1b2 c6b4 e2e4 e7e6 b2a3 b4c2' },
  { id: 'g2g3', name: 'King’s Fianchetto', line: 'g2g3 b8c6 f1g2 c6d4 e2e3 d4f5 d1f3 d7d5 f3f4 g8f6 b1c3 c8d7 g1f3 e7e6 e1g1 f8d6 f4g5 h7h6 g5f5' },
  { id: 'b1c3', name: 'Van Geet', line: 'b1c3 b8c6 c3d5 e7e6 d5f4 d8f6 f4h5 f6e5 e2e3 g8e7 h5f4 d7d5 f1b5 c8d7 g1f3 e5d6 e1g1 e6e5 f4d3 e8c8 d1e2 e7f5 f1e1 c8b8 a1b1 f8e7 b1a1 e7f6 a1b1 e5e4 d3f4 e4f3' },
  { id: 'b2b4', name: 'Polish', line: 'b2b4 b8c6 b4b5 c6d4 e2e3 d4f5 d1f3 d7d5 f3f4 g8f6 b1c3 e7e6 g1f3 f8d6 f4g5 h7h6 g5f5' },
  { id: 'g2g4', name: 'Grob', line: 'g2g4 g8f6 g4g5 f6e4 d2d3 e4c5 c1e3 e7e5 g1f3 b8c6 b1c3 c5e6 f1h3 e6g5' },
  { id: 'c2c3', name: 'Saragossa', line: 'c2c3 b8c6 d1a4 d7d5 a4b5 c8f5 b5b7' },
  { id: 'd2d3', name: 'Mieses', line: 'd2d3 b8c6 c1f4 e7e5 f4e3 f8b4 c2c3 b4a5 d1a4 g8f6 g1f3 f6d5 e3c5 d7d6 c5a3 d8f6 e2e4 d5b6 a4b5 a7a6 b5b3 c8e6 b3c2 f6f4 b2b4 a5b4' },
  { id: 'e2e3', name: 'Van ’t Kruijs', line: 'e2e3 b8c6 d1f3 c6e5 f3e4 d7d6 f1b5 c7c6 b5a4 d8a5 b1c3 g8f6 e4d4 c8d7 g1e2 e7e6 e1g1 e8c8 a4b3 c6c5 d4f4 e5g6 f4g5 h7h6 g5g3 f6h5 g3g4 h5f6 g4f3 g6e5 f3f4 e5g6 f4f3' },
  { id: 'a2a3', name: 'Anderssen', line: 'a2a3 e7e5 g1f3 d8f6 b1c3 b8c6 c3e4 f6f5 e4g3 f5f4 d2d4 f4g4 d4e5' },
  { id: 'a2a4', name: 'Ware', line: 'a2a4 b8c6 b1c3 c6d4 e2e3 d4f5 d1f3 f5h4 f3e4 e7e6 g1e2 d7d5 c3d5' },
  { id: 'h2h3', name: 'Clemenz', line: 'h2h3 d7d5 b1c3 b8c6 g1f3 e7e5 d2d3 f8b4 e2e4 d5e4' },
  { id: 'h2h4', name: 'Kádas', line: 'h2h4 e7e5 g1f3 d8f6 b1c3 f8b4 c3d5 f6c6 d5b4' },
  { id: 'f2f3', name: 'Barnes', line: 'f2f3 b8c6 b1c3 d7d5 d2d4 g8f6 c1g5 e7e5 d4e5' },
  { id: 'b1a3', name: 'Durkin', line: 'b1a3 b8c6 a3b5 c6b4 g1f3 g8f6 d2d4 d7d5 c1d2 b4c6 e2e3 c8g4 f1d3 e7e5 d4e5' },
  { id: 'g1h3', name: 'Amar', line: 'g1h3 b8c6 h3g5 e7e5 d2d3 f8b4 c2c3 b4c5 d1a4 b7b5 a4b5' },
];
