// ow_rings.js — HOOPA's rings, the way the homeless legendaries come through once SINNOH's League is won
// (legendaries_postgame.js holds who stands where): the ring itself, the level behind it, and the scene that tells you.
import * as Badges from './badges.js';
import * as Story from './events.js';
import { META } from './engine.js';
import { battle, cutscene, dialog, world } from './ow_core.js';
import { S } from './ow_state.js';
import { leadMon } from './party.js';
import { ringsOpen } from './legendaries_postgame.js';
import { startCutscene } from './ow_scaling.js';
import { refreshObjective, starterMenu } from './main.js';

// Past SINNOH nothing has a level of its own: the foe is the strongest of your team and `over` more.
export function postgameLevel(over = 0) {
	const strongest = Math.max(1, ...(S.party || []).filter(Boolean).map(m => m.level || 1));
	return Math.min(Badges.MAX_LEVEL, strongest + over);
}

// ---------- the ring ----------
// Drawn here in code, 36x36, four frames: a gold band lit from the upper left, and violet sky turning inside it.
const SIZE = 36, FRAMES = 4;
const GOLD = ['#7a4a10', '#c98a1c', '#f0c040', '#fff2a8'], SKY = ['#2a1450', '#4a2288', '#7a3cc0', '#c88cf0'];
let sheet = null;
function ringSheet() {
	if (sheet) return sheet;
	sheet = document.createElement('canvas');
	sheet.width = SIZE * FRAMES; sheet.height = SIZE;
	const g = sheet.getContext('2d'), mid = (SIZE - 1) / 2;
	for (let f = 0; f < FRAMES; f++) for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
		const dx = x - mid, dy = y - mid, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
		let c = null;
		if (r > 17.4) continue;
		if (r > 16.4 || (r > 12.4 && r <= 13.4)) c = GOLD[0];
		else if (r > 13.4) { const lit = Math.cos(a + Math.PI * 0.75); c = GOLD[lit > 0.8 ? 3 : lit > 0 ? 2 : 1]; }
		else { const arm = Math.sin(a * 2 + r * 0.55 - f * Math.PI / 2); c = SKY[arm > 0.92 ? 3 : arm > 0.35 ? 2 : arm > -0.4 ? 1 : 0]; }
		g.fillStyle = c; g.fillRect(f * SIZE + x, y, 1, 1);
	}
	return sheet;
}
// behind a legend that stands on (tx, ty)
export function drawRing(ctx, tx, ty, camX, camY) {
	const f = Math.floor(performance.now() / 180) % FRAMES;
	ctx.drawImage(ringSheet(), f * SIZE, 0, SIZE, SIZE,
		Math.round(tx * META + META / 2 - SIZE / 2 - camX), Math.round(ty * META + META - SIZE + 2 - camY), SIZE, SIZE);
}

// ---------- the scene ----------
// Once, under open sky, the first quiet step after SINNOH's crown (a save already crowned gets it too).
const TOLD = 'postgame_rings_told';
export const RING_SCENE = [
	'The air above you folds, and a golden ring as wide as a house opens in the sky.',
	'A small horned POKeMON leans out of it, upside down, and laughs.',
	'It snaps its fingers. Rings open behind it, one inside the other, further than you can see: and in each one something enormous turns its head.',
	'The POKeMON points at you, then at the ground, then at itself. It wants to be found.',
	'HOOPA let go of the rings! They have fallen into the deepest places of every region.',
];
export function checkRingScene() {
	if (!ringsOpen() || Story.getFlag(TOLD) || cutscene.blocking || battle.blocking || dialog.blocking || starterMenu.open) return false;
	if (!S.party || !leadMon(S.party)) return false;
	if (!/^MAP_TYPE_(TOWN|CITY|ROUTE)$/.test(world.current?.map?.map_type || '')) return false;
	Story.setFlag(TOLD);
	startCutscene(RING_SCENE.map(text => ({ op: 'say', text })), () => refreshObjective());
	return true;
}
