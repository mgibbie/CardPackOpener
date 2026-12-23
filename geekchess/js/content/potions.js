// geekchess/js/content/potions.js — the Rookery-like run's CONSUMABLES ("potions"): used in a fight as a 'use' action (engine.js),
// like the Passant-like coins. Same effects and rarities as the game studied (Desktop/Research/geekchess); Geek Chess's own
// names and words (the owner, 2026-12-22).
//   target(piece, side)  which pieces it may be used on; untargeted: used on nothing; empty: used on an empty square
//   fast                 using it does not end your turn (otherwise it IS your move: slow)
//   energy               energy it costs to use
//   use(ctx)             -> effects (ctx: state, side, piece, sq)
//   rarity / price       common 32 | rare 64 gold in the shop (the study's prices)
import { PIECES } from './pieces.js';
const yours = (p, side) => p.side === side && !PIECES[p.type].royal;
const theirs = (p, side) => p.side !== side && !PIECES[p.type].royal;
const any = (p) => !PIECES[p.type].royal;
const P = (rarity, name, text, how) => Object.freeze({ rarity, price: rarity === 'rare' ? 64 : 32, name, text, target: () => false, ...how });
const pocket = (type, word) => P('common', `Pocket ${word}`, `A ${word.toLowerCase()} joins your reinforcements.`, { untargeted: 1, fast: 1, use: (c) => [{ k: 'stock', side: c.side, type }] });
export const POTION_PIECES = Object.freeze(['P', 'N', 'B', 'R', 'Q']);
export const POTIONS = Object.freeze({
	pocketP: pocket('P', 'Pawn'), pocketN: pocket('N', 'Knight'), pocketB: pocket('B', 'Bishop'), pocketR: pocket('R', 'Rook'), pocketQ: pocket('Q', 'Queen'),
	quack: P('rare', 'Quack Tonic', 'Turn any piece (not a King) into a duck.', { target: any, fast: 1, use: (c) => [{ k: 'duckPiece', id: c.piece.id }] }),
	haste: P('common', 'Haste Tonic', 'Your next move brings a free bonus move with the same piece.', { untargeted: 1, fast: 1, use: (c) => [{ k: 'nextBonus', side: c.side, mode: 'same' }] }),
	baton: P('common', 'Field Baton', 'Your next move brings a free bonus move with another piece.', { untargeted: 1, fast: 1, use: (c) => [{ k: 'nextBonus', side: c.side, mode: 'other' }] }),
	blink: P('common', 'Blink Draught', 'One of your pieces may teleport to any empty square this turn. Costs 1 energy.', { target: yours, fast: 1, energy: 1, use: (c) => [{ k: 'status', id: c.piece.id, s: 'teleport', turns: 1 }] }),
	grenade: P('common', 'Grenade', 'Destroy a piece (not a King). It is your move.', { target: any, use: (c) => [{ k: 'remove', id: c.piece.id }] }),
	charm: P('rare', 'Charm Philtre', 'One of their pieces (not the King) changes sides. It is your move.', { target: theirs, use: (c) => [{ k: 'turnSide', id: c.piece.id, side: c.side }] }),
	chaos: P('rare', 'Chaos Brew', 'Fill your consumable slots with random consumables.', { untargeted: 1, fast: 1, use: (c) => [{ k: 'coinRandom', side: c.side, pool: COMMON_POTIONS, max: c.state.vars[c.side].potionSlots || 5 }] }),
	muster: P('rare', 'Muster Horn', 'Fill your reinforcements with random pieces.', { untargeted: 1, fast: 1, use: (c) => [{ k: 'fillStock', side: c.side, pool: ['P', 'P', 'N', 'B', 'R', 'Q'] }] }),
	greed: P('rare', 'Midas Draught', 'Double your gold (at most 500 more), after the fight.', { untargeted: 1, fast: 1, use: (c) => [{ k: 'var', side: c.side, key: 'goldDouble', add: 1 }] }),
	fission: P('common', 'Fission Vial', 'Make a piece atomic: when it takes, it and every piece round it are destroyed. It is your move.', { target: any, use: (c) => [{ k: 'mod', id: c.piece.id, mod: 'atomic' }] }),
	phoenix: P('common', 'Phoenix Tears', 'Make one of your pieces undying: taken, it comes back to your reinforcements. It is your move.', { target: yours, use: (c) => [{ k: 'mod', id: c.piece.id, mod: 'undying' }] }),
	cola: P('common', 'Turbo Cola', 'Gain 5 energy.', { untargeted: 1, fast: 1, use: (c) => [{ k: 'energy', side: c.side, add: 5 }] }),
	vitamins: P('rare', 'Power Chews', 'For the rest of the fight, gain 1 energy whenever you move.', { untargeted: 1, fast: 1, use: (c) => [{ k: 'var', side: c.side, key: 'vitamins', add: 1 }] }),
	decoy: P('common', 'Rubber Duck', 'Put a duck on an empty square.', { empty: 1, fast: 1, use: (c) => [{ k: 'duck', sq: c.sq }] }),
	patch: P('rare', 'Patch Kit', 'Mend your heart shield (after the fight).', { untargeted: 1, fast: 1, use: (c) => [{ k: 'var', side: c.side, key: 'heal', add: 1 }] }),
	coronet: P('common', 'Coronet', 'One of your pieces becomes a queen. It is your move.', { target: (p, side) => yours(p, side) && p.type !== 'Q', use: (c) => [{ k: 'transform', id: c.piece.id, type: 'Q' }] }),
	cavalry: P('rare', 'Cavalry Bugle', 'Five knights of yours appear on random empty squares. It is your move.', { untargeted: 1, use: (c) => [{ k: 'spawnAnywhere', side: c.side, type: 'N', n: 5 }] }),
	shade: P('common', 'Shade Oil', 'Cloak one of your pieces: to them it looks like a duck (they can not take it), and it can not harm a King. Taking a piece uncloaks it.', { target: yours, fast: 1, use: (c) => [{ k: 'mod', id: c.piece.id, mod: 'cloaked' }] }),
	nectar: P('rare', 'Nectar', 'Your next move brings a free bonus move.', { untargeted: 1, fast: 1, use: (c) => [{ k: 'nextBonus', side: c.side, mode: 'any' }] }),
});
export const COMMON_POTIONS = Object.freeze(Object.keys(POTIONS).filter((k) => POTIONS[k].rarity === 'common'));
