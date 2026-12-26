// pokechess.js — the wiki of POKÉCHESS (/overworld/pokechess.html): its rules, the six pieces, the 20 first moves, positions
// worth knowing, and how the rival thinks. Every board here is the game's own (overworld/pokechess/board.js, by way of
// ./pokechess_boards.js) in the game's own colours, and every answer is one its rival (ai.js) gives.
import { PIECE_VALUES, getPSTValue } from '../../overworld/pokechess/ai.js';
import * as X from './pokechess_boards.js';
import { makeKit, plural, cap1 } from './kit.js';
import { parts, svgUrl } from './rungame.js';

const { WHITE, BLACK, PAWN, KNIGHT, BISHOP, ROOK, QUEEN, KING, PIECE_NAMES } = X.rules;
const NAME = 'PokéChess', MON = '/overworld/data/pokemon/';
const TABS = [['rules', 'Rules'], ['pieces', 'Pieces'], ['openings', 'Openings'], ['positions', 'Positions'], ['rival', 'The rival']];
const GLYPH = { [PAWN]: '♟', [KNIGHT]: '♞', [BISHOP]: '♝', [ROOK]: '♜', [QUEEN]: '♛', [KING]: '♚' }, T = '︎';
const SIDE = { [WHITE]: 'White', [BLACK]: 'Black' }, RED = '#fe5f55', GREEN = '#4bc292', GOLD = '#eac058';
const SQUARES = Array.from({ length: 64 }, (_, i) => X.nameOf(8 - (i >> 3), i % 8 + 1));
let K = null, h = null, P = null;
const at = (...p) => ['#/pokechess', ...p.map((x) => encodeURIComponent(x))].join('/');
const glyphSvg = (g, dark) => svgUrl(`<rect x="3" y="3" width="42" height="42" rx="9" fill="${dark ? '#5a1212' : '#12305a'}"/><text x="24" y="37" font-family="serif" font-size="36" text-anchor="middle" fill="#fff">${g}${T}</text>`);
const mon = (id) => cap1(id);

// ---------- a board, as the game draws it
const place = (s) => { const [r, c] = X.sq(s); return `left:${(c - 1) * 12.5}%;top:${(8 - r) * 12.5}%`; };
const spoken = (b) => [WHITE, BLACK].map((side) => SIDE[side] + ': ' + (SQUARES.map((s) => [s, b.getPiece(...X.sq(s))]).filter(([, p]) => p && p.side === side).map(([s, p]) => `${PIECE_NAMES[p.piece]} ${s}`).join(', ') || 'nothing')).join('. ');
function piece(s, p) {
  const king = p.piece === KING, hp = p.pokemon ? p.pokemon.curHP / p.pokemon.maxHP : 1;
  return h('span', { class: `gw-pc-p ${p.side === WHITE ? 'is-w' : 'is-b'}${king ? ' is-king' : ''}`, style: place(s) },
    king ? h('b', null, (p.side === WHITE ? '♔' : '♚') + T) : [h('img', { src: MON + X.ARMY[p.side][p.piece][1] + '.png', alt: '', loading: 'lazy', decoding: 'async' }), h('b', null, GLYPH[p.piece] + T)],
    hp < 1 ? h('i', { class: 'gw-pc-hp' }, h('i', { style: `width:${Math.max(4, hp * 100)}%;background:${hp > 0.5 ? GREEN : hp > 0.2 ? GOLD : RED}` })) : null);
}
/** o: { sel: 'e2', dots: [squares], rings: [squares], arrows: [moves], heat: square -> { n, bg }, coords, small } */
function bd(b, o = {}) {
  const last = b.failed ? [X.sq(b.failed), X.sq(b.failed.slice(2))].map((x) => X.nameOf(...x)) : b.lastMove ? [X.nameOf(b.lastMove[0], b.lastMove[1]), X.nameOf(b.lastMove[2], b.lastMove[3])] : [];
  const mark = (cls) => (s) => h('i', { class: 'gw-pc-m ' + cls, style: place(s) });
  const mid = (s) => { const [r, c] = X.sq(s); return [c * 10 - 5, (8 - r) * 10 + 5]; };
  const arrow = (u) => { const [a, z] = [mid(u), mid(u.slice(2))], d = Math.hypot(z[0] - a[0], z[1] - a[1]), k = (d - 3.4) / d, x = a[0] + (z[0] - a[0]) * k, y = a[1] + (z[1] - a[1]) * k, ux = (z[0] - a[0]) / d, uy = (z[1] - a[1]) / d, f = (n) => n.toFixed(2);
    return `<path d="M${f(a[0] + ux * 3)} ${f(a[1] + uy * 3)}L${f(x - ux * 2.6)} ${f(y - uy * 2.6)}" stroke-width="1.5"/><path d="M${f(x)} ${f(y)}L${f(x - ux * 4 - uy * 2.2)} ${f(y - uy * 4 + ux * 2.2)}L${f(x - ux * 4 + uy * 2.2)} ${f(y - uy * 4 - ux * 2.2)}z" stroke="none" fill="#eac058"/>`; };
  return h('div', { class: 'gw-pc-bd' + (o.coords ? ' has-xy' : ''), 'data-pic': 'board', role: 'img', 'aria-label': o.say || spoken(b) },
    last.map(mark('is-last')), o.sel ? mark('is-sel')(o.sel) : null,
    o.heat ? SQUARES.map((s) => { const x = o.heat(s); return x ? h('span', { class: 'gw-pc-heat', style: `${place(s)};background:${x.bg}` }, x.n) : null; }) : null,
    SQUARES.map((s) => { const p = b.getPiece(...X.sq(s)); return p ? piece(s, p) : null; }),
    (o.dots || []).map(mark('is-dot')), (o.rings || []).map(mark('is-ring')),
    o.arrows ? h('span', { class: 'gw-pc-arrows', html: `<svg viewBox="0 0 80 80" fill="none" stroke="#eac058" stroke-linecap="round">${o.arrows.map(arrow).join('')}</svg>` }) : null,
    o.coords ? [...'abcdefgh'].map((c, i) => h('small', { class: 'gw-pc-x', style: `left:${i * 12.5}%` }, c)).concat([1, 2, 3, 4, 5, 6, 7, 8].map((r) => h('small', { class: 'gw-pc-y', style: `top:${(8 - r) * 12.5}%` }, r))) : null);
}
const fig = (b, cap, o) => P.fig(bd(b, o), cap);
/** A board with one piece picked up: where it can go, and what it can take. */
const picked = (b, s, o = {}) => { const m = b.getLegalMovesForPiece(...X.sq(s)); return bd(b, { ...o, sel: s, dots: m.filter((x) => !b.isCaptureMove(x)).map((x) => X.nameOf(x.toRow, x.toCol)), rings: m.filter((x) => b.isCaptureMove(x)).map((x) => X.nameOf(x.toRow, x.toCol)) }); };

// ---------- saying what happened
const nm = (p) => (p.piece === KING ? 'King' : PIECE_NAMES[p.piece]);
function told(b, u) {
  const { m, by, takes } = X.about(b, u), to = X.nameOf(m.toRow, m.toCol);
  if (m.special === 'castle_king' || m.special === 'castle_queen') return `${SIDE[by.side]} castles`;
  return `${SIDE[by.side]}’s ${nm(by)} ${takes ? `takes the ${nm(takes)} on ${m.special === 'en_passant' ? X.nameOf(m.fromRow, m.toCol) : to}` : `goes to ${to}`}${/promote/.test(m.special || '') ? ' and becomes a queen' : ''}`;
}
const win = (b) => (b.result === 'white' ? 'White' : 'Black') + ' wins';
/** What the board says after a move: an end, a check, or nothing. */
const state = (b) => { const e = X.ended(b); return e === 'mate' ? `Checkmate: ${win(b)}.` : e === 'king' ? `${win(b)}.` : e === 'draw' ? 'Stalemate: a draw.' : X.inCheck(b) ? 'Check.' : ''; };
/** Boards for a move and the answer to it, both ways when it is a battle. */
function outcomes(b, u) {
  const x = X.about(b, u), out = [];
  const follow = (c, lead) => {
    out.push(fig(c, `${lead} ${state(c)}`.trim()));
    const r = X.best(c);
    if (!r) return;
    const y = X.about(c, r), d = X.play(c, r);
    out.push(fig(d, `The answer: ${told(c, r)}${y.battle ? ', if it wins the battle' : ''}. ${state(d)}`.trim()));
  };
  const both = [];
  follow(X.play(b, u), x.battle ? 'If the attacker wins.' : told(b, u) + '.');
  both.push(out.splice(0));
  if (x.battle) { follow(X.play(b, u, true), 'If the defender holds: the attacker is gone.'); both.push(out.splice(0)); }
  return both;
}

// ---------- the rules
const CAP = () => X.board('Kg1 Qd1 Pf2 Pg2 Ph2 | Kg8 Nd6 Pf7 Pg7 Ph7');
const OPEN = () => X.play(X.setOf(posOf('pinned')), 'e2e8', true);
// (a tile is a link itself, so the men on one are not)
const troop = (side, links = true) => h('div', { class: 'gw-pc-army', 'data-pic': 'army' }, [QUEEN, ROOK, BISHOP, KNIGHT, PAWN].map((p) => h(links ? 'a' : 'span', { class: 'gw-pc-man', ...(links ? { href: `#/pokemon/${X.ARMY[side][p][0]}` } : {}) }, h('span', { class: 'gw-pc-sq ' + (side === WHITE ? 'is-w' : 'is-b') }, h('img', { src: MON + X.ARMY[side][p][1] + '.png', alt: mon(X.ARMY[side][p][0]) }), h('b', null, GLYPH[p] + T)), h('small', null, cap1(PIECE_NAMES[p])))),
  h('span', { class: 'gw-pc-man' }, h('span', { class: 'gw-pc-sq is-king ' + (side === WHITE ? 'is-w' : 'is-b') }, h('b', null, (side === WHITE ? '♔' : '♚') + T)), h('small', null, 'King')));
const castleAt = () => X.board('Ke1 Ra1 Rh1 Pa2 Pb2 Pc2 Pf2 Pg2 Ph2 | Ke8 Ra8 Rh8 Pa7 Pb7 Pc7 Pf7 Pg7 Ph7', { castle: true });
const WORN = () => X.board('Kg1 Qd4:35 Ra1:70 Pf2 Pg2 Ph2:15 | Kg8 Rd8:55 Nf6 Pf7 Pg7:30 Ph7');
const RULES = [
  { id: 'capture', name: 'A capture is a battle', glyph: '♞', text: 'Move onto a rival’s piece and the two Pokémon fight for the square, in a real one-on-one battle.', art: (o) => bd(CAP(), { ...o, arrows: ['d1d6'] }),
    facts: () => [['You play', 'White’s Pokémon, whether it attacks or defends'], ['The rival plays', 'Black’s'], ['The attacker wins', 'It takes the square'], ['The defender wins', 'The attacker leaves the board']],
    body: () => { const b = CAP(); return [K.sect('Two ways it can end', null, P.figs(fig(b, 'The queen attacks the knight.', { arrows: ['d1d6'] }), fig(X.play(b, 'd1d6'), 'The queen wins: the knight is gone.'), fig(X.play(b, 'd1d6', true), 'The knight wins: the queen is gone, and the knight has not moved.')))]; } },
  { id: 'held', name: 'When the defender holds', glyph: '♜', text: 'A failed capture still uses up the turn. The attacker is off the board and it is the other side’s move.', art: (o) => bd(X.play(CAP(), 'd1d6', true), o),
    facts: () => [['The attacker', 'Is captured'], ['The defender', 'Stays where it was'], ['The turn', 'Passes']],
    body: () => { const b = CAP(), c = X.play(b, 'd1d6', true), r = X.best(c); return [K.sect('A queen for nothing', null, P.figs(fig(c, 'The knight held.'), fig(X.play(c, r), `The answer: ${told(c, r)}.`)))]; } },
  { id: 'army', name: 'Your army', glyph: '♛', text: 'You play White. Your party fills the board: one species for each kind of piece, dealt at random.', art: (o) => (o ? bd(X.start(), o) : troop(WHITE, false)),
    facts: () => [['Species in an army', '5, from a party of up to 6'], ['Party too small', 'The gaps are filled with random species at your party’s average level'], ['No party at all', 'Five random species at level 50'], ['The King', 'Is no Pokémon'], ['Pieces of one kind', 'Share a species, but each has its own HP and moves']],
    body: () => [K.sect('The army on this wiki’s boards', 'An example. In your own game these are your Pokémon.', troop(WHITE)), K.sect('The start of a game', null, P.figs(fig(X.start(), 'White starts at the bottom, and moves first.', { coords: true })))] },
  { id: 'rival-army', name: 'The rival’s army', glyph: '♜', dark: true, text: 'Black is five species drawn at random, at your party’s average level.', art: () => troop(BLACK, false),
    facts: () => [['Drawn from', 'Every species with a sprite and moves'], ['Level', 'The average of your party'], ['A new game', 'Draws five new ones']],
    body: () => [K.sect('The rival on this wiki’s boards', 'Also an example.', troop(BLACK))] },
  { id: 'reading', name: 'Reading the board', glyph: '♝', text: 'Pick up a piece and the board shows where it can go.', art: (o) => picked(readAt(), 'd4', o),
    facts: () => [['Green square', 'The piece you picked up'], ['Green dot', 'It can move here'], ['Red ring', 'It can attack here'], ['Gold squares', 'The last move'], ['Blue backing', 'White'], ['Red backing', 'Black'], ['A bar under a piece', 'It has lost HP']],
    body: () => [K.sect('What the marks mean', null, P.figs(P.fig(picked(readAt(), 'd4'), 'The queen is picked up.'), fig(X.play(readAt(), 'd4b4'), 'She moved: the two squares are gold.'), fig(WORN(), 'The bars show how much HP is left.')))] },
  { id: 'hp', name: 'Wounds stay', glyph: '♞', text: 'The winner of a battle keeps the HP it ended with, for the rest of the game.', art: (o) => bd(WORN(), o),
    facts: () => [['Kept from battle to battle', 'HP, PP and status conditions'], ['Healing between moves', 'None'], ['EXP', 'None: a piece keeps its level all game'], ['Items', 'None: your bag stays in the overworld'], ['Your party', 'Is not touched: the pieces are copies of it']],
    body: () => [K.sect('A wounded piece is worth less', 'To the rival, that is: it counts HP when it weighs a trade.', wornBars(QUEEN), P.p(K.link(at('rival', 'wounds'), 'How the rival sees wounds')))] },
  { id: 'rally', name: 'Back from 0 HP', glyph: '♟', text: 'A piece still on the board with 0 HP is not helpless. The next time it has to fight, it starts at full HP.', art: (o) => bd(X.board('Kg1 Rd4:0 Pg2 Ph2 | Kg8 Rd8 Pg7 Ph7', { turn: BLACK }), { ...o, arrows: ['d8d4'] }),
    facts: () => [['When', 'Just before its next battle'], ['HP then', 'Full'], ['For', 'Both sides']],
    body: () => [K.sect('Before and after', null, P.figs(fig(X.board('Kg1 Rd4:0 Pg2 Ph2 | Kg8 Rd8 Pg7 Ph7'), 'The rook has nothing left …'), fig(X.board('Kg1 Rd4 Pg2 Ph2 | Kg8 Rd8 Pg7 Ph7', { turn: BLACK }), '… until it is attacked. Then it fights at full HP.', { arrows: ['d8d4'] })))] },
  { id: 'kings', name: 'Kings do not fight', glyph: '♚', text: 'A King is no Pokémon. When he takes a piece it is simply gone, as in ordinary chess.', art: (o) => bd(X.board('Kd3 Ph2 | Kg8 Qd4 Pg7'), { ...o, arrows: ['d3d4'] }),
    facts: () => [['A King takes a piece', 'No battle, it always works'], ['He may not', 'Move to a square where he could be taken'], ['Best used on', 'Strong pieces that come too close without a guard']],
    body: () => { const b = X.board('Kd3 Ph2 | Kg8 Qd4 Pg7'); return [K.sect('A queen, without a fight', null, P.figs(fig(b, 'Nobody guards the queen.', { arrows: ['d3d4'] }), fig(X.play(b, 'd3d4'), 'Taken. No battle.')))]; } },
  { id: 'open-king', name: 'The open King', glyph: '♚', text: 'Losing a battle can leave your own King open. If it does, the other side takes him and wins at once.', art: (o) => bd(OPEN(), { ...o, arrows: ['e8e1'] }),
    facts: () => [['How it happens', 'The piece that lost was shielding the King, or was meant to end a check'], ['What it costs', 'The game'], ['It works both ways', 'You can take the rival’s King too']],
    body: () => { const b = X.setOf(posOf('pinned')), c = OPEN(); return [K.sect('Step by step', null, P.figs(fig(b, 'The rook attacks, and it is all that shields the King.', { arrows: ['e2e8'] }), fig(c, 'It loses. Nothing is in the way now.'), fig(X.play(c, 'e8e1'), 'The King is taken: Black wins.'))), K.sect('Two positions about it', null, K.grid('scenes', ['pinned', 'take-the-checker'].map((id) => tileOf('positions')(posOf(id)))))]; } },
  { id: 'check', name: 'Check', glyph: '♝', text: 'A King that could be taken next is in check. You must end it: move him, block the line, or take the attacker.', art: (o) => bd(checkAt(), { ...o, rings: ['e1'] }),
    facts: () => [['Moves that leave you in check', 'Are not allowed'], ['Taking the attacker', 'Is allowed, but the battle may be lost']],
    body: () => { const b = checkAt(); return [K.sect('Three ways out', null, P.figs(fig(X.play(b, 'e1d2'), 'Move the King.'), fig(X.play(b, 'c3e2'), 'Block the line.'), fig(b, 'Take the attacker. If the bishop loses, the King falls.', { arrows: ['g6e8'] })))]; } },
  { id: 'checkmate', name: 'Checkmate', glyph: '♛', text: 'In check with no legal move left: the game is over.', art: (o) => bd(X.play(X.setOf(posOf('ladder')), 'a6a8'), o),
    facts: () => [['The winner', 'The side that gave it'], ['A capture that could save the King', 'Counts as a legal move, even if the battle looks lost']],
    body: () => [K.sect('Mates to know', null, K.grid('scenes', ['scholars-mate', 'back-rank', 'ladder', 'smothered', 'fools-mate', 'mate-or-draw'].map((id) => tileOf('positions')(posOf(id)))))] },
  { id: 'stalemate', name: 'Stalemate', glyph: '♚', dark: true, text: 'Not in check, but with no legal move: the game is a draw.', art: (o) => bd(X.play(X.setOf(posOf('mate-or-draw')), 'g5g6'), o),
    facts: () => [['The result', 'A draw'], ['The only draw there is', 'Repeating moves or having too little to mate with does not end a game']],
    body: () => { const b = X.setOf(posOf('mate-or-draw')); return [K.sect('One square apart', null, P.figs(fig(X.play(b, 'g5g6'), 'Black cannot move and is not in check. A draw.'), fig(X.play(b, 'g5g7'), 'The same queen, one square further. Checkmate.')))]; } },
  { id: 'castling', name: 'Castling', glyph: '♜', text: 'The King moves two squares towards a rook, and the rook jumps to his other side.', art: (o) => picked(castleAt(), 'e1', o),
    facts: () => [['The King and that rook', 'Must not have moved'], ['Between them', 'Every square is empty'], ['The King', 'Is not in check, and does not cross or reach an attacked square'], ['How to play it', 'Pick up the King and choose the square two away']],
    body: () => { const b = castleAt(); return [K.sect('Both sides', null, P.figs(fig(X.play(b, 'e1g1'), 'The short way.'), fig(X.play(b, 'e1c1'), 'The long way.'), P.fig(picked(X.board('Ke1 Ra1 Rh1 Pa2 Pb2 Pc2 Pg2 Ph2 | Ke8 Rf8 Pa7 Pb7 Pc7 Pg7 Ph7', { castle: true }), 'e1'), 'A rook looks down the f-file, so only the long way is open.')))]; } },
  { id: 'en-passant', name: 'En passant', glyph: '♟', text: 'A pawn that moves two squares past yours can be taken as if it had moved one, on the very next turn only.', art: (o) => bd(X.setOf(posOf('en-passant')), { ...o, arrows: ['e5d6'] }),
    facts: () => [['When', 'The turn right after the double move'], ['The battle', 'Is fought by the two pawns, as any other'], ['If yours loses', 'The chance is gone with it']],
    body: () => { const b = X.setOf(posOf('en-passant')); return [K.sect('How it ends', null, P.figs(fig(X.play(b, 'e5d6'), 'Your pawn wins: it lands behind the one it took.'), fig(X.play(b, 'e5d6', true), 'Your pawn loses: Black’s stays where it was.')))]; } },
  { id: 'promotion', name: 'Promotion', glyph: '♛', text: 'A pawn that reaches the far side becomes a queen. Always a queen.', art: (o) => bd(X.play(X.setOf(posOf('promote')), 'b7b8'), o),
    facts: () => [['It becomes', 'A queen, there is no choice'], ['It keeps', 'Its Pokémon, level, HP and moves'], ['In battle', 'It is as strong as it was: only how it moves has changed']],
    body: () => { const b = X.setOf(posOf('promote')); return [K.sect('A pawn’s last step', null, P.figs(fig(b, 'One step to go.', { arrows: ['b7b8'] }), fig(X.play(b, 'b7b8'), 'A queen, and still the same Pokémon.')))]; } },
  { id: 'resign', name: 'Giving up', glyph: '♟', text: 'Press V twice within three seconds, or the Resign button twice, and the game is lost.', art: (o) => bd(X.line(X.start(), 'f2f3 e7e5 g2g4 d8h4'), o),
    facts: () => [['Keyboard', 'V, twice'], ['Touch and mouse', 'The Resign button, twice'], ['Why twice', 'So that one slip does not end a game']],
    body: () => [K.sect('Lost anyway?', 'Losing battles does not lose the game: only the King counts.', P.figs(fig(X.board('Kg1 Ra7 Rb6 | Kg8 Qc3 Ra2 Pd5 Pe5'), 'Far behind in pieces, and one move from winning.', { arrows: ['b6b8'] }), fig(X.play(X.board('Kg1 Ra7 Rb6 | Kg8 Qc3 Ra2 Pd5 Pe5'), 'b6b8'), 'Checkmate.')))] },
  { id: 'watching', name: 'Watching and replays', glyph: '♝', text: 'Friends can watch a game as it is played, and a finished game can be watched again, battles and all.', art: (o) => bd(X.line(X.start(), 'e2e4 g8f6 d1f3 b8c6'), o),
    facts: () => [['Watching live', 'From a friend’s name in the top bar'], ['Replays on this device', 'Your last 10 games'], ['Signed in', 'Finished games are kept for 30 days and can be shared with a link'], ['Speeds', 'Half, normal, double and four times'], ['Betting stars on a game', 'Closes at move 6, and a stalemate gives the stakes back']],
    body: () => [K.sect('A replay goes move by move', null, P.figs(...['e2e4', 'e2e4 g8f6', 'e2e4 g8f6 d1f3'].map((l, i) => fig(X.line(X.start(), l), `Move ${i + 1}.`))))] },
];
function readAt() { return X.board('Kg1 Qd4 Pf2 Pg2 Ph2 | Kg8 Nd7 Pa7 Pf7 Pg7 Ph7'); }
function checkAt() { return X.board('Ke1 Nc3 Bg6 Pa2 | Kh8 Re8 Pa7 Ph6'); }
for (const x of RULES) x.icon = glyphSvg(GLYPH[Object.keys(GLYPH).find((k) => GLYPH[k] === x.glyph)], x.dark);

// ---------- the pieces
const EMPTY = X.board('');
const HOMES = { [PAWN]: 'e2', [KNIGHT]: 'd4', [BISHOP]: 'd4', [ROOK]: 'd4', [QUEEN]: 'd4', [KING]: 'd4' };
const LET = Object.fromEntries(Object.entries(X.LETTER).map(([l, p]) => [p, l]));
const PIECES = [
  [QUEEN, 'Any number of squares in any direction.', 'She reaches the most squares, so she starts the most battles. She is no stronger in them than any other Pokémon.'],
  [ROOK, 'Any number of squares along a row or a column.', 'Rooks do best on an open file, and two of them together can mate alone.'],
  [BISHOP, 'Any number of squares diagonally.', 'It never leaves the colour it started on.'],
  [KNIGHT, 'Two squares one way and one to the side, over anything in between.', 'The only piece that jumps. Nothing can block it.'],
  [PAWN, 'One square forward, two from its first row. It takes diagonally.', 'There are eight, and they share a species. A strong Pokémon here makes eight hard walls.'],
  [KING, 'One square in any direction.', 'He is no Pokémon and never battles. Lose him and the game is over.'],
].map(([p, how, text]) => ({ id: PIECE_NAMES[p], p, how, text: how + ' ' + text, name: cap1(PIECE_NAMES[p]), icon: glyphSvg(GLYPH[p]) }));
const START_N = { [PAWN]: 8, [KNIGHT]: 2, [BISHOP]: 2, [ROOK]: 2, [QUEEN]: 1, [KING]: 1 };
/** One piece alone on a board, with everywhere it can go. */
function lone(x, o = {}) {
  const s = o.on || HOMES[x.p], foes = x.p === PAWN ? ' | Pd3 Pf3' : '', b = X.board(LET[x.p] + s + foes), to = x.p === PAWN ? b.pseudoLegalMoves(...X.sq(s)).map((m) => X.nameOf(m.toRow, m.toCol)) : X.reach(LET[x.p], s), hit = to.filter((t) => b.getPiece(...X.sq(t)));
  return bd(b, { ...o, sel: s, dots: to.filter((t) => !hit.includes(t)), rings: hit });
}
const mix = (k) => (k >= 0 ? `rgba(47,138,98,${(0.15 + 0.8 * k).toFixed(2)})` : `rgba(201,63,54,${(0.15 - 0.8 * k).toFixed(2)})`);
function heatOf(value, skip) {
  const all = SQUARES.map((s) => (skip && skip(s) ? null : value(s))), top = Math.max(1, ...all.map((n) => Math.abs(n || 0)));
  return (s) => { const n = all[SQUARES.indexOf(s)]; return n == null ? null : { n: n < 0 ? '−' + -n : n, bg: mix(n / top) }; };
}
const reachHeat = (x) => heatOf((s) => X.reach(LET[x.p], s).length, x.p === PAWN ? (s) => s[1] === '1' || s[1] === '8' : null);
const likeHeat = (x) => heatOf((s) => getPSTValue(x.p, ...X.sq(s), WHITE), x.p === PAWN ? (s) => s[1] === '1' || s[1] === '8' : null);
const worth = (p, hp) => Math.floor(PIECE_VALUES[p] * (0.5 + 0.5 * hp / 100));
const wornBars = (p) => P.bars([100, 75, 50, 25, 1].map((hp) => ({ name: hp + '% HP', n: worth(p, hp), color: hp > 50 ? GREEN : hp > 20 ? GOLD : RED })), String);
const valueBars = (now) => P.bars(PIECES.filter((x) => x.p !== KING).map((x) => ({ name: x.name, n: PIECE_VALUES[x.p], now: x === now, href: at('pieces', x.id) })), String);
const RULES_OF = { [PAWN]: ['promotion', 'en-passant'], [KING]: ['kings', 'castling', 'open-king', 'check'], [ROOK]: ['castling'], [QUEEN]: ['promotion'] };
function pieceBody(x) {
  const extra = { [PAWN]: 'fork en-passant promote', [KNIGHT]: 'fork smothered worn', [ROOK]: 'back-rank ladder pinned', [QUEEN]: 'scholars-mate fools-mate mate-or-draw', [KING]: 'take-the-checker pinned mate-or-draw', [BISHOP]: 'scholars-mate' }[x.p].split(' ');
  return [
    K.sect('Where it reaches, and where the rival likes it', null, P.figs(
      P.fig(bd(EMPTY, { heat: reachHeat(x), say: `How many squares a ${x.id} can go to from each square` }), `How many squares it can go to from each one${x.p === PAWN ? ', with nothing to take' : ', on an empty board'}.`),
      P.fig(bd(EMPTY, { heat: likeHeat(x), say: `What the rival adds for a ${x.id} on each square` }), 'What the rival adds or takes away for a piece on each square, from White’s side of the board.'))),
    x.p === KING ? null : K.sect('What it is worth to the rival', null, valueBars(x)),
    x.p === KING ? null : K.sect('And when it is wounded', 'Every HP it loses makes it worth less, down to half.', wornBars(x.p)),
    RULES_OF[x.p] ? K.sect('Rules about it', null, K.grid('scenes', RULES.filter((r) => RULES_OF[x.p].includes(r.id)).map(tileOf('rules')))) : null,
    K.sect('Positions with it', null, K.grid('scenes', X.POSITIONS.filter((y) => extra.includes(y.id)).map(tileOf('positions')))),
  ];
}
const pieceFacts = (x) => { const n = SQUARES.filter((s) => x.p !== PAWN || !/[18]/.test(s[1])).map((s) => X.reach(LET[x.p], s).length); return [['How it moves', x.how], ['At the start', plural(START_N[x.p], x.id)], ['Squares it can reach', Math.min(...n) === Math.max(...n) ? n[0] : `${Math.min(...n)} to ${Math.max(...n)}, by where it stands`], ['Worth to the rival', x.p === KING ? 'The game' : PIECE_VALUES[x.p]], ['In battle', x.p === KING ? 'He never fights' : 'As strong as its Pokémon, whatever the piece']]; };

// ---------- the openings
const OPENINGS = X.OPENINGS.map((x) => {
  const moves = x.line.split(' '), knight = !/2/.test(x.id[1]), to = x.id.slice(2);
  return { ...x, moves, knight, text: `${knight ? 'A knight' : 'A pawn'} to ${to}. The rival answers with a ${/^[bg]8/.test(moves[1]) ? 'knight' : 'pawn'} to ${moves[1].slice(2)}.`, icon: glyphSvg(GLYPH[knight ? KNIGHT : PAWN]) };
});
const boardsOf = new Map();
/** Every board of an opening's line, from the first move on (the last move is the first capture, shown before it is fought). */
function steps(x) {
  if (!boardsOf.has(x.id)) { let b = X.start(); const l = []; for (const u of x.moves) { l.push({ b, u, say: told(b, u), x: X.about(b, u) }); b = X.play(b, u); } boardsOf.set(x.id, l); }
  return boardsOf.get(x.id);
}
const fightOf = (x) => { const s = steps(x).at(-1); return s.x.takes ? s : null; };
function openingBody(x) {
  const l = steps(x), f = fightOf(x), quiet = f ? l.slice(0, -1) : l;
  return [
    K.sect('How it goes from here', f ? 'Both sides played by the game’s own rival, up to the first battle.' : 'Both sides played by the game’s own rival. The last board has been seen before, so the two would go round like this for ever.', h('div', { class: 'gw-pc-strip' }, quiet.map((s, i) => P.fig(bd(X.play(s.b, s.u)), `${i + 1}. ${s.say}.`)))),
    f ? K.sect('The first battle', `${f.say}.`, P.figs(fig(f.b, `${mon(f.x.by.pokemon.id)} against ${mon(f.x.takes.pokemon.id)}, with these armies.`, { arrows: [f.u] }), fig(X.play(f.b, f.u), 'If the attacker wins. ' + state(X.play(f.b, f.u))), fig(X.play(f.b, f.u, true), 'If the defender holds.'))) : null,
  ];
}
const openingFacts = (x) => { const l = steps(x), f = fightOf(x); return [['First move', l[0].say], ['The rival answers', l[1].say], ['First battle', f ? `On move ${l.length}, counting both sides` : 'Never: both sides start repeating themselves'], ['Fought by', f ? `${SIDE[f.x.by.side]}’s ${PIECE_NAMES[f.x.by.piece]} and ${SIDE[f.x.takes.side]}’s ${PIECE_NAMES[f.x.takes.piece]}` : null]]; };

// ---------- positions
const POSITIONS = X.POSITIONS.map((x) => ({ ...x, icon: glyphSvg(GLYPH[X.about(X.setOf(x), x.move).by.piece], X.setOf(x).turn === BLACK) }));
const posOf = (id) => POSITIONS.find((x) => x.id === id);
const TITLES = { 'mate-or-draw': ['The win', 'The draw'], pinned: ['Attack'], 'take-the-checker': ['Take it', 'Or step away'], promote: ['Straight on', 'Take the rook'], worn: ['The healthy one', 'The wounded one'], 'en-passant': ['Take it'], fork: ['The check'] };
function positionBody(x) {
  const b = X.setOf(x), titles = TITLES[x.id] || ['The move'];
  const part = (u, title) => { const both = outcomes(b, u); return K.sect(title, told(b, u) + '.', h('div', { class: 'gw-pc-four' }, both)); };
  const flip = x.id === 'worn' ? X.board('Kh1 Ra4 Re4:20 Ph2 Pg2 | Kg8 Nc5 Pg7 Ph7', { turn: BLACK }) : null;
  return [part(x.move, titles[0]), x.instead ? part(x.instead, titles[1]) : null,
    flip ? K.sect('The other way round', null, P.figs(fig(flip, `With the wounds on the other rook, the rival changes its mind: ${told(flip, X.best(flip))}.`, { arrows: [X.best(flip)] }))) : null,
    K.sect('What the rival would do', null, P.figs(fig(b, `Playing ${SIDE[b.turn]} here: ${told(b, X.best(b))}.`, { arrows: [X.best(b)] })))];
}
const positionFacts = (x) => { const b = X.setOf(x), a = X.about(b, x.move), w = X.play(b, x.move), l = a.battle ? X.play(b, x.move, true) : null, r = l && X.best(l), z = r && X.play(l, r); return [['To move', SIDE[b.turn] + (X.inCheck(b) ? ', in check' : '')], ['The move', told(b, x.move)], ['A battle?', a.battle ? 'Yes' : 'No'], [a.battle ? 'If it is won' : 'Then', state(w) || 'The game goes on'], ['If it is lost', !a.battle ? null : z && X.ended(z) === 'king' ? 'The King is taken' : 'The game goes on without the ' + PIECE_NAMES[a.by.piece]]]; };

// ---------- how the rival thinks
const SURE = () => X.board('Kg1 Rd4 Pg2 Ph2 | Kg8 Qd8:5 Pg7 Ph7', { turn: BLACK });
const pick = (b, cap) => { const u = X.best(b); return fig(b, cap || `${told(b, u)}.`, { arrows: [u] }); };
const RIVAL = [
  { id: 'values', name: 'What a piece is worth', p: QUEEN, text: 'The rival adds up both armies and looks for the move that leaves it furthest ahead.', art: () => bd(EMPTY, { heat: (s) => { const p = X.start().getPiece(...X.sq(s)); return p && p.piece !== KING ? { n: PIECE_VALUES[p.piece], bg: mix((p.side === WHITE ? 1 : -1) * Math.min(1, PIECE_VALUES[p.piece] / 900)) } : null; }, say: 'What each piece is worth at the start' }),
    facts: () => PIECES.map((x) => [x.name, x.p === KING ? 'Everything' : PIECE_VALUES[x.p]]), body: () => [K.sect('Side by side', null, valueBars())] },
  { id: 'squares', name: 'Where pieces belong', p: KNIGHT, text: 'It adds a little for a piece on a good square and takes a little off for a bad one.', art: () => bd(EMPTY, { heat: likeHeat(PIECES.find((x) => x.p === KNIGHT)), say: 'What it adds for a knight on each square' }),
    facts: () => [['Knights', 'In the middle, never in a corner'], ['Pawns', 'Far up the board'], ['Rooks', 'On the rival’s second row'], ['King', 'Tucked away in his corner']],
    body: () => [K.sect('Every piece', 'From White’s side. It sees its own half the same way, turned round.', P.figs(...PIECES.map((x) => P.fig(bd(EMPTY, { heat: likeHeat(x), say: `What it adds for a ${x.id} on each square` }), h('span', null, K.link(at('pieces', x.id), x.name))))))] },
  { id: 'wounds', name: 'Wounded pieces', p: ROOK, text: 'A piece that has lost HP counts for less, down to half. It would rather take a healthy one.', art: () => { const b = X.setOf(posOf('worn')); return bd(b, { arrows: [X.best(b)] }); },
    facts: () => [['At full HP', 'All of its worth'], ['At half HP', 'Three quarters'], ['Close to fainting', 'Half'], ['What that means for you', 'It thinks less of taking a wounded piece, and minds less about losing one']],
    body: () => [K.sect('A queen’s worth, by her HP', null, wornBars(QUEEN)), K.sect('The same two rooks', null, P.figs(pick(X.setOf(posOf('worn')), 'It takes the healthy one …'), pick(X.board('Kh1 Ra4 Re4:20 Ph2 Pg2 | Kg8 Nc5 Pg7 Ph7', { turn: BLACK }), '… and it does so whichever side that is.')))] },
  { id: 'sure', name: 'Sure of every battle', p: PAWN, text: 'It plans as if every capture works. It never asks who would win the battle.', art: () => { const b = SURE(); return bd(b, { arrows: [X.best(b)] }); },
    facts: () => [['It does not look at', 'Types, levels, moves, or its attacker’s chances'], ['What that means for you', 'A strong defender is good bait']],
    body: () => { const b = SURE(), u = X.best(b); return [K.sect('A queen with 5% of her HP', null, P.figs(fig(b, `${told(b, u)}, at full HP. It attacks all the same.`, { arrows: [u] }), fig(X.play(b, u, true), 'If the rook holds, Black has lost a queen.')))]; } },
  { id: 'ahead', name: 'Three moves deep', p: BISHOP, text: 'It looks at its move, your answer, and its next move. A trap that needs longer than that goes unseen.', art: () => bd(X.line(X.start(), 'e2e4'), { arrows: [X.best(X.line(X.start(), 'e2e4'))] }),
    facts: () => [['Its first look', 'Every move it has'], ['Then', 'Every answer you have'], ['And', 'Every move it could play after that'], ['It gives up on a line', 'As soon as that line cannot beat what it has already found']],
    body: () => { const b = X.line(X.start(), 'e2e4'), a = X.best(b), c = X.play(b, a), d = X.best(c), e = X.play(c, d), f = X.best(e); return [K.sect('After the King’s Pawn', null, P.figs(fig(b, `Its move: ${told(b, a)}.`, { arrows: [a] }), fig(c, `Your turn, as it would play it: ${told(c, d)}.`, { arrows: [d] }), fig(e, `Its next: ${told(e, f)}.`, { arrows: [f] })))]; } },
  { id: 'habit', name: 'No surprises', p: PAWN, text: 'The same board always gets the same move. Only battles are left to chance.', art: () => bd(X.line(X.start(), 'g2g4'), { arrows: [X.best(X.line(X.start(), 'g2g4'))] }),
    facts: () => [['Its favourite first move', () => { const n = OPENINGS.filter((x) => x.moves[1] === 'b8c6').length; return `A knight to c6, against ${n} of your 20`; }], ['What that means for you', 'An opening that worked once will work again, up to the first battle']].map(([a, b]) => [a, typeof b === 'function' ? b() : b]),
    body: () => [K.sect('Its answers to every first move', null, K.table(['You play', 'It answers'], OPENINGS.map((x) => [h('a', { class: 'gw-pc-row', href: at('openings', x.id) }, K.pic(x.icon, ''), x.name), h('span', { class: 'gw-pc-row' }, K.pic(glyphSvg(GLYPH[steps(x)[1].x.by.piece], true), ''), steps(x)[1].say)])))] },
  { id: 'king-hunt', name: 'It takes an open King', p: KING, text: 'If a lost battle leaves your King open, the rival sees it and takes him.', art: () => bd(OPEN(), { arrows: [X.best(OPEN())] }),
    facts: () => [['A taken King', 'Outweighs everything else on the board'], ['Checkmate', 'Weighs the same'], ['You can do it too', 'Its own King can be left open in just the same way']],
    body: () => { const c = X.play(X.setOf(posOf('take-the-checker')), 'a1e1', true); return [K.sect('Both ways it happens', null, P.figs(pick(OPEN(), 'The piece in front of the King is gone.'), pick(c, 'The check was never answered.')))]; } },
  { id: 'draws', name: 'What it thinks of a draw', p: KING, text: 'A stalemate counts as dead even. It avoids one when it is ahead and heads for one when it is behind.', art: () => bd(X.play(X.setOf(posOf('mate-or-draw')), 'g5g6')),
    facts: () => [['A stalemate', 'Counts as 0'], ['A win', '100,000 for whoever gets it']],
    body: () => { const b = X.setOf(posOf('mate-or-draw')); return [K.sect('Given the choice', null, P.figs(pick(b), fig(X.play(b, 'g5g6'), 'It would not play this one, which throws the win away.')))]; } },
].map((x) => ({ ...x, icon: glyphSvg(GLYPH[x.p], true) }));

// ---------- the sections
const near = (l, x, n) => { const i = l.indexOf(x); return [...l.slice(i + 1), ...l.slice(0, i)].slice(0, n); };
const S = {
  rules: { label: 'Rules', kind: 'Rule', short: 'What is chess, and what is a battle.', sub: 'Each one with a board that shows it.', items: RULES, art: (x, big) => x.art(big ? { coords: true } : undefined), facts: (x) => x.facts(), body: (x) => x.body(), more: 'More rules' },
  pieces: { label: 'Pieces', kind: 'Piece', short: 'How each one moves, and what the rival thinks of it.', sub: 'A piece decides where a Pokémon can go. In battle only the Pokémon counts.', items: PIECES, art: (x, big) => lone(x, big ? { coords: true } : {}), facts: pieceFacts, body: pieceBody, more: 'The other pieces' },
  openings: { label: 'Openings', kind: 'Opening', short: 'The 20 first moves, and what the rival does about each.', sub: 'You always move first, and the rival’s answer to a move never changes.', items: OPENINGS, art: (x, big) => bd(X.line(X.start(), big ? x.moves.slice(0, 2).join(' ') : x.id), big ? { coords: true } : {}), facts: openingFacts, body: openingBody, more: 'More openings',
    groups: [{ title: 'Pawn first', test: (x) => !x.knight }, { title: 'Knight first', test: (x) => x.knight }],
    filters: [{ id: 'reply', label: 'Any answer', options: [...new Set(OPENINGS.map((x) => x.moves[1]))].map((u) => [u, `Rival ${/^[bg]8/.test(u) ? 'knight' : 'pawn'} to ${u.slice(2)}`]), test: (x, v) => x.moves[1] === v }],
    sorts: [{ id: 'usual', label: 'Best known first' }, { id: 'fast', label: 'Quickest battle first', cmp: (a, b) => a.moves.length - b.moves.length }] },
  positions: { label: 'Positions', kind: 'Position', short: 'Mates, forks and traps, with the battle won and lost.', sub: 'The gold arrow is the move each one is about.', items: POSITIONS, art: (x, big) => bd(X.setOf(x), { arrows: [x.move], coords: big }), facts: positionFacts, body: positionBody, more: 'More positions' },
  rival: { label: 'The rival', kind: 'Rival', short: 'How it picks its moves, and how to use that.', sub: 'What the computer looks at when it is its turn, and what it never looks at.', items: RIVAL, art: (x) => x.art(), facts: (x) => x.facts(), body: (x) => x.body(), more: 'More about the rival' },
};
const wordsOf = (x) => [x.text, x.how, x.moves && x.moves.slice(0, 2).join(' ')].filter(Boolean).join(' ');

// ---------- the pages themselves
function tileOf(s) { return (x) => K.tile({ href: at(s, x.id), id: x.id, cls: 'scn', art: S[s].art(x, false), name: x.name, text: s === 'pieces' ? x.how : x.text }); }
/** The index shows the middle four rows of a board, so each has one with something there. */
const COVER = {
  rules: () => bd(X.board('Pb3 Qc4 Pd3 Ke3 | Kd6 Pe6 Nf4 Pg5'), { arrows: ['c4f4'] }),
  pieces: () => lone(PIECES[0]),
  openings: () => bd(X.line(X.start(), 'e2e4 e7e5 g1f3 b8c6 f1c4 g8f6')),
  positions: () => bd(X.board('Kg3 Nd4 Pf3 | Kf5 Rb5 Pe6'), { arrows: ['d4b5', 'd4f5'] }),
  rival: () => bd(EMPTY, { heat: likeHeat(PIECES.find((x) => x.p === KNIGHT)), say: 'What the rival adds for a knight on each square' }),
};
function overview() {
  const b = CAP();
  K.put('', [
    K.hero({ title: NAME, lead: 'Chess, where every piece but the King is a Pokémon and every capture is a battle. Outplay the rival on the board, or beat it in the fights.', art: '/site/og/pokechess.jpg', links: [[at('rules'), 'How it plays'], [at('positions'), 'Positions'], [at('rival'), 'The rival']] }),
    K.index(TABS.map(([s]) => ({ href: at(s), name: S[s].label, n: S[s].items.length, text: S[s].short, art: COVER[s]() }))),
    K.sect('A capture is a battle', null, P.figs(fig(b, 'The queen attacks the knight.', { arrows: ['d1d6'] }), fig(X.play(b, 'd1d6'), 'She wins: the square is hers.'), fig(X.play(b, 'd1d6', true), 'She loses: she is off the board.')), P.p(K.link(at('rules', 'capture'), 'More about captures'))),
    K.sect('Two armies', 'The Pokémon on this wiki’s boards. In a game, White is your own party.', troop(WHITE), troop(BLACK)),
  ]);
}
function list(s) { const Z = S[s]; K.gallery({ path: s, title: Z.label, sub: Z.sub, items: Z.items, name: (x) => x.name, text: wordsOf, tile: tileOf(s), grid: 'scenes', groups: Z.groups, filters: Z.filters, sorts: Z.sorts }); }
function one(s, id) {
  const Z = S[s], x = Z.items.find((y) => y.id === id);
  if (!x) return K.notFound();
  return K.page({ section: s, sectionName: Z.label, title: x.name, chips: [K.chip(Z.kind)], lead: x.text, art: Z.art(x, true), facts: Z.facts(x),
    body: [...Z.body(x), K.sect(Z.more, null, K.grid('scenes', near(Z.items, x, 4).map(tileOf(s))))], ...K.beside(Z.items, Z.items.indexOf(x), (y) => at(s, y.id), (y) => y.name) });
}

export async function view(lent, [section, id]) {
  if (!K) { K = makeKit(lent, { id: 'pokechess', name: NAME, play: '/overworld/pokechess.html', tabs: TABS }); h = K.h; P = parts(K, { fmt: String }); }
  return () => (!section ? overview() : !Object.hasOwn(S, section) ? K.notFound() : id ? one(section, id) : list(section));
}
let FOUND = null;
export const search = () => (FOUND = FOUND || TABS.flatMap(([s]) => S[s].items.map((x) => ({ name: s === 'positions' ? x.name : `${NAME}: ${x.name}`, text: wordsOf(x), kind: S[s].kind, href: at(s, x.id), img: x.icon }))));
export const PAGES = Object.fromEntries(TABS.map(([s]) => [s, S[s].items.map((x) => x.id)]));
export { X as boards };
