// ow_brains.js — the seven Frontier Brains' pictures: overworld/people_extra/brain_<facility>.png, one 16 x 32 figure each,
// facing you. ORIGINAL figures drawn for this game to fit their halls (tools/pixel_specs/brain_*.txt builds them, with
// tools/pixel_art.py); not the original games' designs.
import * as BC from '../site/ui/canvas.js';
import * as Frontier from './frontier.js';

const imgs = {};
/** A Brain's sheet (asked for once), or null until it is here. */
function sheet(id) {
	if (!Frontier.BRAINS[id]) return null;
	if (!imgs[id]) { imgs[id] = new Image(); imgs[id].src = `people_extra/brain_${id}.png`; }
	return imgs[id].complete && imgs[id].naturalWidth ? imgs[id] : null;
}
export const wantBrain = id => { sheet(id); };
const TOP = 10, ROWS = 21;   // (the figure stands on rows 10 to 30 of its frame)
/** The figure, `h` tall, its feet on `y` and centred on `x`. False when it could not be drawn (not loaded yet). */
export function drawBrain(ctx, id, x, y, h, back) {
	const img = sheet(id);
	if (!img) return false;
	const w = h * 16 / ROWS;
	ctx.save(); ctx.imageSmoothingEnabled = false;
	if (back) { ctx.beginPath(); ctx.ellipse(x, y - h * 0.02, w * 0.42, h * 0.07, 0, 0, Math.PI * 2); ctx.fillStyle = back; ctx.fill(); }
	ctx.drawImage(img, 0, TOP, 16, ROWS, x - w / 2, y - h, w, h);
	ctx.restore();
	return true;
}
/** Over the text box while a Brain talks: the figure on a panel with the name and the title. `y` = the box's top edge. */
export function brainPicture(id) {
	wantBrain(id);
	return (ctx, W, H, u, y) => {
		const b = Frontier.BRAINS[id], w = 232 * u, h = 204 * u, x = (W - w) / 2, top = y - h - 14 * u, cx = W / 2;
		BC.panel(ctx, x, top, w, h, u, { outline: 'light', r: 12 });
		drawBrain(ctx, id, cx, top + 138 * u, 122 * u, 'rgba(0,0,0,0.28)');
		BC.text(ctx, b.name, cx, top + 170 * u, u, { size: 28, align: 'center', color: BC.C.gold, maxW: w - 24 * u });
		BC.text(ctx, b.title, cx, top + 191 * u, u, { size: 18, align: 'center', color: BC.C.textSoft, maxW: w - 24 * u });
	};
}
