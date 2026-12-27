// draw.js — how a wall and its things look: which picture a tile gets, the little pictures in the panels, the number chips.
// The game's page and its wiki (designwiki/games/deepvein.js) both draw with these; css/deepvein.css has the shapes.
import { PICS } from './art.js';
import { W, H, TILES } from './engine.js';

const spot = ([x, y]) => `--x:${x};--y:${y}`;
/** A picture by its name in art.js, as big as --s (a text line's height, unless the place says otherwise). */
export const pic = (name, cls = '', style = '') => `<i class="dv-pic${cls ? ' ' + cls : ''}" style="${spot(PICS[name])}${style ? ';' + style : ''}" aria-hidden="true"></i>`;
export const ORE_PIC = { c: 'copper_ore', s: 'silver_ore', g: 'gold_ore', m: 'gem_ore' };
export const gem = (k) => pic(ORE_PIC[k], 'dv-gem');
/** A number as it stands on a tile: 'gas' (red, round), 'ore' (gold, a diamond), 'sum' (blue, square: both together). */
export const chip = (kind, n) => `<span class="dv-n n-${kind}">${n}</span>`;

// each place in the wall keeps its own kind of rock, so the same wall always looks the same
const kind = (i) => ((i * 2654435761) >>> 9) % 4;
export const rockSpot = (layer, i, frame = 0) => spot([kind(i) * 4 + frame, (layer || 1) - 1]);
/** What a tile looks like. what: 'rock' | 'open' | 'hard' | 'cracked' | 'pillar'. solid(j): is that tile standing rock? (an open tile is darker along those sides) */
export function tileStyle(layer, i, what, solid) {
	const at = what === 'hard' ? [kind(i), 5] : what === 'cracked' ? [4 + kind(i), 5] : what === 'pillar' ? [8 + kind(i), 5] : what === 'open' ? [((layer || 1) - 1) * 4 + kind(i), 4] : null;
	if (!at) return rockSpot(layer, i);
	if (what !== 'open' || !solid) return spot(at);
	const x = i % W, y = (i / W) | 0, side = (n, j) => (j == null || solid(j) ? `;--e${n}:1` : '');
	return spot(at) + side('t', y ? i - W : null) + side('b', y < H - 1 ? i + W : null) + side('l', x ? i - 1 : null) + side('r', x < W - 1 ? i + 1 : null);
}
/** How far apart two tiles are, in digs. */
export const apart = (a, b) => (a >= 0 && a < TILES ? Math.max(Math.abs((a % W) - (b % W)), Math.abs(((a / W) | 0) - ((b / W) | 0))) : 0);
