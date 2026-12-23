// geekchess/js/content/terrain.js — special squares, as data. A square's record lives in the match state
// (state.terrain[sq] = { k, charges?, side? }); its kind's hooks RETURN effects (engine.js applies them):
//   onEnter(ctx)  a piece has just landed on it: ctx = { state, sq, piece, side }
// Effects: { k: 'slots', n } more actions this turn; { k: 'remove', id } a piece is destroyed; { k: 'var', side, key, add }
// a number on the run (money ...); { k: 'clear', sq } the square becomes plain; { k: 'status', id, s, turns }.
// A square with `side` works for that side's pieces only (`foe`: for the other side's); one without, for everyone.
import { PIECES } from './pieces.js';
export const TERRAIN = Object.freeze({
	spring: { name: 'Spring', text: 'Land here and take another action this turn. Once.', onEnter: (c) => [{ k: 'slots', n: 1 }, { k: 'clear', sq: c.sq }] },
	pit: { name: 'Pit', text: 'A piece that lands here falls in.', onEnter: (c) => [{ k: 'remove', id: c.piece.id }] },
	purse: { name: 'Purse', text: 'Land here for 2 gold. Once.', onEnter: (c) => [{ k: 'var', side: c.side, key: 'gold', add: 2 }, { k: 'clear', sq: c.sq }] },
	frost: { name: 'Frost', text: 'A piece that lands here is frozen for 2 of its turns.', onEnter: (c) => [{ k: 'status', id: c.piece.id, s: 'frozen', turns: 2 }] },
	wall: { name: 'Wall', text: 'Nothing passes or stands here.', blocks: 1 },
	duck: { name: 'Duck', text: 'A duck sits here: nothing may move onto it or through it.', blocks: 1 },
	water: { name: 'Water', text: 'The ice has melted here: nothing may move onto it or through it.', blocks: 1 },
	commission: { name: 'Commission', text: 'Move one of your pieces here and it becomes a piece worth 3 or 4 more. Once.', onEnter: (c) => {
		const t = c.state.terrain[c.sq];
		if (t.side !== undefined && t.side !== c.side) return [];
		const v = PIECES[c.piece.type].value, better = Object.keys(PIECES).filter((k) => !PIECES[k].royal && !PIECES[k].special && PIECES[k].value >= v + 3 && PIECES[k].value <= v + 4);
		return better.length ? [{ k: 'random', n: better.length, then: (i) => [{ k: 'transform', id: c.piece.id, type: better[i] }] }, { k: 'clear', sq: c.sq }] : [{ k: 'clear', sq: c.sq }];
	} },
	// ---- the Gambonanza-like ruleset's squares (they stay all run; Geek Chess's own names and words)
	gilded: { name: 'Gilded Square', text: 'A piece of yours that moves here turns golden: $2 at the end of the game, then it is plain again.', onEnter: (c) => (mine(c) ? [{ k: 'mod', id: c.piece.id, mod: 'golden' }] : []) },
	aegis: { name: 'Aegis Square', text: 'A piece of yours that moves here is shielded through their next turn: it can not be taken.', onEnter: (c) => (mine(c) ? [{ k: 'status', id: c.piece.id, s: 'shield', turns: 1 + (c.state.vars[c.side].shieldPlus || 0) }] : []) },   // (shieldPlus: an item's extra turns)
	halo: { name: 'Halo Square', text: 'A piece of yours that moves here wears a halo through their next turn: taken then, it comes back to your Stock.', onEnter: (c) => (mine(c) ? [{ k: 'status', id: c.piece.id, s: 'blessed', turns: 1 }] : []) },
	snare: { name: 'Snare Square', text: 'One of their pieces that moves here is snared: it can not move on its next turn.', onEnter: (c) => (foe(c) ? [{ k: 'status', id: c.piece.id, s: 'frozen', turns: 1 }] : []) },
	mirror: { name: 'Mirror Square', text: 'A piece of yours that moves here leaves a ghost copy of itself in your Stock. A ghost sells for nothing and fades after the game.', onEnter: (c) => (mine(c) ? [{ k: 'stock', side: c.side, type: c.piece.type, mods: { phantom: 1 } }] : []) },
	hex: { name: 'Hex Square', text: 'Any piece that moves here becomes a pawn.', onEnter: (c) => (c.piece.type === (c.state.rules.pawn || 'P') ? [] : [{ k: 'transform', id: c.piece.id, type: c.state.rules.pawn || 'P' }]) },
});
/** Is the piece on this square one the square works for: its owner's (mine), or the owner's enemy's (foe)? */
function mine(c) { const t = c.state.terrain[c.sq]; return !t || t.side === undefined || t.side === c.side; }
function foe(c) { const t = c.state.terrain[c.sq]; return !t || t.side === undefined || t.side !== c.side; }
