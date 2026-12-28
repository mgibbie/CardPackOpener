// trainer_cover.js — HOENN's trainers who hide. Some are buried in volcanic ash (LAVARIDGE GYM's holes, ROUTE 113's two
// mounds): nothing of them shows, they notice you from any side, and they pop up in a puff of ash and hop. Others, the
// NINJA BOYS of ROUTES 115, 119, 120 and 123, stand behind a board painted as a tree or a boulder, and let it fall.
// A beaten one has nothing to hide from any more. (Until 2026-12-28 all seventeen stood in the open, and the buried ones
// noticed you only from below.)
import { getImage, META } from './engine.js';

export const coverOf = ev => ev.trainer_type === 'TRAINER_TYPE_BURIED' ? 'ash'
	: { MOVEMENT_TYPE_TREE_DISGUISE: 'tree', MOVEMENT_TYPE_MOUNTAIN_DISGUISE: 'rock' }[ev.movement_type] || null;

export const REVEAL_TIME = { ash: 0.6, tree: 0.5, rock: 0.5 };   // seconds
const POP = 0.3;   // (how far into the puff the buried one is out)

const boards = {};
const board = kind => {
	if (!(kind in boards)) { boards[kind] = null; getImage(`fx/disguise_${kind}.png`).then(i => { boards[kind] = i; }, () => {}); }
	return boards[kind];
};
/** the board's picture on its way before it is needed */
export const readyCover = kind => { if (kind && kind !== 'ash') board(kind); };

/** Is the trainer to be seen, `r` (0-1) of the way out of their cover? A board not drawn yet hides nobody. */
export const showsTrainer = (kind, r) => kind === 'ash' ? r >= POP : r > 0 || !board(kind);
/** how high off the ground they are, in pixels: the hop out of the ash */
export const hopOf = (kind, r) => kind === 'ash' && r > POP ? Math.round(Math.sin(Math.PI * (r - POP) / (1 - POP)) * 10) : 0;

const GRAINS = Array.from({ length: 18 }, (_, i) => ({ a: Math.PI * (0.08 + 0.84 * i / 17), v: 0.7 + ((i * 7) % 5) / 8, c: ['#d8d8a8', '#a8a878', '#787850'][i % 3] }));
/** a puff of volcanic ash on the tile at (x, y) of the screen, `r` of the way through; `size` 1 for a trainer coming up, less for a step */
export function drawAshPuff(ctx, x, y, r, size = 1) {
	if (r <= 0 || r >= 1) return;
	ctx.save();
	ctx.globalAlpha = Math.min(1, 2.2 * (1 - r));
	for (const g of GRAINS) {
		const d = 13 * g.v * size * Math.sqrt(r), s = r < 0.35 && size === 1 ? 3 : 2;
		ctx.fillStyle = g.c;
		ctx.fillRect(Math.round(x + META / 2 + Math.cos(g.a) * d - s / 2), Math.round(y + META - 3 - Math.sin(g.a) * d * 1.2 + 9 * r * r * size), s, s);
	}
	ctx.restore();
}

/** what covers the trainer at (px, py), drawn over them: the board, upright and then falling flat towards you, or the ash flying up */
export function drawCover(ctx, kind, r, px, py, camX, camY) {
	const x = Math.round(px - camX), y = Math.round(py - camY);
	if (kind === 'ash') { drawAshPuff(ctx, x, y, r); return; }
	const img = board(kind);
	if (!img || r >= 1) return;
	const h = Math.max(3, Math.round(32 * Math.cos(Math.PI / 2 * r * r)));   // (it tips slowly, then drops)
	ctx.save();
	ctx.globalAlpha = r > 0.8 ? (1 - r) / 0.2 : 1;
	ctx.drawImage(img, 0, 0, 16, 32, x, y + META - h, 16, h);
	ctx.restore();
}
