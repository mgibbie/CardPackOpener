// geekchess/js/content/terrain.js — special squares, as data. A square's record lives in the match state
// (state.terrain[sq] = { k, charges?, side? }); its kind's hooks RETURN effects (engine.js applies them):
//   onEnter(ctx)  a piece has just landed on it: ctx = { state, sq, piece, side }
// Effects: { k: 'slots', n } more actions this turn; { k: 'remove', id } a piece is destroyed; { k: 'var', side, key, add }
// a number on the run (money ...); { k: 'clear', sq } the square becomes plain; { k: 'status', id, s, turns }.
import { PIECES } from './pieces.js';
export const TERRAIN = Object.freeze({
	spring: { name: 'Spring', text: 'Land here and take another action this turn. Once.', onEnter: (c) => [{ k: 'slots', n: 1 }, { k: 'clear', sq: c.sq }] },
	pit: { name: 'Pit', text: 'A piece that lands here falls in.', onEnter: (c) => [{ k: 'remove', id: c.piece.id }] },
	purse: { name: 'Purse', text: 'Land here for 2 gold. Once.', onEnter: (c) => [{ k: 'var', side: c.side, key: 'gold', add: 2 }, { k: 'clear', sq: c.sq }] },
	frost: { name: 'Frost', text: 'A piece that lands here is frozen for 2 of its turns.', onEnter: (c) => [{ k: 'status', id: c.piece.id, s: 'frozen', turns: 2 }] },
	wall: { name: 'Wall', text: 'Nothing passes or stands here.', blocks: 1 },
	commission: { name: 'Commission', text: 'Move one of your pieces here and it becomes a piece worth 3 or 4 more. Once.', onEnter: (c) => {
		const t = c.state.terrain[c.sq];
		if (t.side !== undefined && t.side !== c.side) return [];
		const v = PIECES[c.piece.type].value, better = Object.keys(PIECES).filter((k) => !PIECES[k].royal && !PIECES[k].special && PIECES[k].value >= v + 3 && PIECES[k].value <= v + 4);
		return better.length ? [{ k: 'random', n: better.length, then: (i) => [{ k: 'transform', id: c.piece.id, type: better[i] }] }, { k: 'clear', sq: c.sq }] : [{ k: 'clear', sq: c.sq }];
	} },
});
