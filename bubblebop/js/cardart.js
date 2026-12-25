// cardart.js — A MOD CARD'S PICTURE for the Mods menu (owner, 2026-12-11: "add card pictures to the Mods menu").
// Micatro's own painter draws it (ui/cardsprite.js composeFace: the art on its mod's atlas, a legendary's floating layer),
// so a card looks here as it does in Micatro. The sheets load the first time a card asks for them, and the picture is
// drawn again when its sheet arrives. Until then (or if a sheet is missing) Micatro's stand-in face shows.
// The page loads this file only when a mod's Cards screen is first opened.
import * as Mods from '../../micatro/js/mods/index.js';
import { bindModRegistry, onModAtlas, loadImages, CENTERS } from '../../micatro/js/ui/assets.js';
import { composeFace, soulLayer, drawSoul, drawBack, FACE_W, FACE_H } from '../../micatro/js/ui/cardsprite.js';

let ready = null;
/** Micatro's own sheets (a mod's consumable may be drawn on one) and the mods' registry of sheets. */
export function prepare() { if (!ready) { bindModRegistry(Mods); ready = loadImages().catch(() => {}); } return ready; }

function faceOf(key) {
	const c = CENTERS[key]; if (!c) return null;
	return { center: key, set: c.set, facing: 'front', ...(c.mod ? { mod: c.mod } : {}), ...(c.mod && c.atlas ? { atlas: c.atlas, pos: c.pos } : {}), ...(c.soul_pos ? { soul_pos: c.soul_pos } : {}), ...(c.soul_atlas ? { soul_atlas: c.soul_atlas } : {}) };
}
function draw(cv, d) {
	const ctx = cv.getContext('2d');
	try { composeFace(ctx, d, 'b_red', { collection: true }); const soul = soulLayer(d); if (soul) drawSoul(ctx, soul); } catch (e) { /* (a picture is never the menu's undoing) */ }
}
/** A canvas with a deck's back (Balatro's from its own sheet, a mod's from the mod's). It redraws itself when the sheets have loaded. */
export function deckArt(key) {
	if (!CENTERS[key] || CENTERS[key].set !== 'Back') return null;
	const cv = document.createElement('canvas'); cv.width = FACE_W; cv.height = FACE_H; cv.className = 'bb-cardart'; cv.setAttribute('aria-hidden', 'true');
	const paint = () => { try { const ctx = cv.getContext('2d'); ctx.clearRect(0, 0, FACE_W, FACE_H); drawBack(ctx, key); } catch (e) { /* (a picture is never the menu's undoing) */ } };
	prepare().then(() => { paint(); cv.dataset.art = 'ok'; });
	if (CENTERS[key].mod) { const off = onModAtlas(() => { if (!cv.isConnected && cv._drawn) { off(); return; } cv._drawn = true; paint(); }); }
	return cv;
}
/** A canvas with the card's picture (null for a key that is no card). It redraws itself when its sheet has loaded. */
export function cardArt(key) {
	const d = faceOf(key); if (!d) return null;
	const cv = document.createElement('canvas'); cv.width = FACE_W; cv.height = FACE_H; cv.className = 'bb-cardart'; cv.setAttribute('aria-hidden', 'true');
	prepare().then(() => draw(cv, d));
	draw(cv, d);
	const want = new Set([d.atlas, d.soul_atlas].filter(Boolean));
	if (want.size) { const off = onModAtlas((name) => { if (!cv.isConnected && cv._drawn) { off(); return; } if (want.has(name) || name.startsWith(d.atlas)) { cv._drawn = true; cv.dataset.art = 'ok'; draw(cv, d); } }); }
	return cv;
}
