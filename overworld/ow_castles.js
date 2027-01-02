// ow_castles.js — RANSEI's castle battlefields (castle_puzzles.js, castle_field.js) in the overworld: their saving, sounds and
// pictures. The hooks are in main.js, ow_fieldmoves.js, ow_input.js, ow_loop.js and ow_transitions.js; on any other map each
// of them does nothing.
import { npcs, hud, items, player, trainers, world } from './ow_core.js';
import { getImage } from './engine.js';
import * as Story from './events.js';
import { castleField, hides } from './castle_field.js';
import { PIECES } from './castle_pieces.js';
import { drawGlow } from './castle_glow.js';
import { savePos } from './ow_input.js';
import { setFlashLevel } from './ow_render.js';
import { S } from './ow_state.js';
import { leadMon } from './party.js';
import { effectiveness } from './rules/tables.js';
import { sfx } from './sound.js';

export const castle = castleField({
	world, player, S, sfx,
	hud: text => { hud.textContent = text; },
	dark: (level, shade) => setFlashLevel(level, shade), save: () => savePos(), now: () => performance.now(), later: (fn, ms) => setTimeout(fn, ms),
	flag: name => !!Story.getFlag(name),
	taken: (x, y) => npcs.npcBlocks(x, y, player.elev) || trainers.occupied(x, y, player.elev) || items.occupied(x, y),
	resists: type => { const lead = S.party && leadMon(S.party); return !!lead?.types && effectiveness(type, lead.types) < 1; },
});
world.dry = castle.dry;

const sheets = {};
function sheet(src) {
	if (!(src in sheets)) { sheets[src] = null; getImage(src).then(im => { sheets[src] = im; }).catch(() => { }); }
	return sheets[src];
}
const FACES = { down: 0, up: 1, left: 2, right: 2 };   // (the standing frames of a person's sheet, as the player's)
/** One piece. People wear the game's own pictures, light is drawn as light, the rest is cut from the castles' tiles. */
function drawPiece(ctx, q, camX, camY) {
	const x = Math.round(q.px - camX), y = Math.round(q.py - camY);
	if (x < -64 || y < -64 || x > ctx.canvas.width + 64 || y > ctx.canvas.height + 64) return;
	if (q.p === 'wrestler') {
		const im = sheet('data/people/blackbelt.png'); if (!im) return;
		ctx.save();
		if (q.face === 'right') { ctx.translate(x + 16, y - 16); ctx.scale(-1, 1); } else ctx.translate(x, y - 16);
		ctx.drawImage(im, FACES[q.face] * 16, 0, 16, 32, 0, 0, 16, 32);
		ctx.restore();
		return;
	}
	const at = PIECES[q.p];
	if (!at) { drawGlow(ctx, q, x, y, performance.now()); return; }
	const im = sheet('fx/ransei_pieces.png'); if (!im) return;
	const [sx, sy, w, h, ox, oy] = at;
	const over = !q.flat && hides(q, player.px, player.py, ox, w, 16 - oy);   // (you behind a statue: it is seen through)
	if (over) { ctx.save(); ctx.globalAlpha = .45; }
	ctx.drawImage(im, sx, sy, w, h, x + ox, y + oy, w, h);
	if (over) ctx.restore();
}
let now = [];
/** What lies on the ground, drawn before the people. */
export function drawCastleGround(ctx, camX, camY) {
	now = castle.pieces();
	for (const q of now) if (q.flat) drawPiece(ctx, q, camX, camY);
}
/** What stands among the people (drawCastleGround has just asked for the lot). */
export const castleSprites = () => now.filter(q => !q.flat).map(q => ({ py: q.py, draw: (ctx, camX, camY) => drawPiece(ctx, q, camX, camY) }));
