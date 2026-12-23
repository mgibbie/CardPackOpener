// geekchess/js/content/coins.js — coins: consumables you use on a piece during your turn; then the turn passes (engine.js
// 'use' actions). Each: { name, text, price, target(piece, side) -> may it be used on this piece?, use(ctx) -> effects }.
// What a coin does lasts for the match only (it changes the match's pieces, never your army). Geek Chess's own names.
import { PIECES } from './pieces.js';
const theirs = (p, side) => p.side !== side && !PIECES[p.type].royal;
const yours = (p, side) => p.side === side && !PIECES[p.type].royal;
export const COINS = Object.freeze({
	humble: { name: 'Humbling Coin', text: 'Turn one of their pieces (not the King) into a pawn for this match. Then your turn ends.', price: 3, target: (p, side) => theirs(p, side) && p.type !== 'P', use: (c) => [{ k: 'transform', id: c.piece.id, type: 'P' }] },
	crown: { name: 'Crown Coin', text: 'Make one of your pieces (not the King) a queen for this match. Then your turn ends.', price: 3, target: (p, side) => yours(p, side) && p.type !== 'Q', use: (c) => [{ k: 'transform', id: c.piece.id, type: 'Q' }] },
	frost: { name: 'Frost Coin', text: 'Freeze one of their pieces for 3 of its turns: it can not move or take, but it can still be taken. Then your turn ends.', price: 3, target: (p, side) => theirs(p, side), use: (c) => [{ k: 'status', id: c.piece.id, s: 'frozen', turns: 3 }] },
	pawnbroker: { name: 'Pawnbroker Coin', text: 'Choose a piece (not a King): gain half its value in gold. Then your turn ends.', price: 3, target: (p) => !PIECES[p.type].royal && PIECES[p.type].value >= 2, use: (c) => [{ k: 'var', side: c.side, key: 'gold', add: Math.floor(PIECES[c.piece.type].value / 2) }] },
});
