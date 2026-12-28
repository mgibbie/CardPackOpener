// ash.js — the volcanic ash lying on the grass (ROUTE 113, JAGGED PASS, SINNOH's STARK MOUNTAIN): a step into it throws up
// a puff and leaves the grass clean, and the SOOT SACK takes the ash in (field_tasks.c AshGrassPerStepCallback). Come back
// to the map and it has fallen again, as the GBA's reload has it.
//
// The ash you hold is miscEvents().ash, as it was when the glass worker was the port's own; his script (ROUTE 113's GLASS
// WORKSHOP) counts it in VAR_ASH_GATHER_COUNT, so the var reads and writes that number.
import * as Bag from './bag.js';
import * as Story from './events.js';
import { hud, player, world } from './ow_core.js';
import { miscEvents, saveMiscEvents } from './ow_places.js';

const MB_ASHGRASS = 0x24, METATILE = 0x3FF, FULL = 9999;
// the ashy metatile of a tileset -> the same grass, clean
const CLEAN = { gTileset_Fallarbor: [0x20A, 0x212], gTileset_Lavaridge: [0x207, 0x206] };

// The tiles swept clean since you came in: Map('x,y' -> value) by layout (a layout is loaded once and kept, edits and all)
const swept = new WeakMap();

export function ashStep() {
	const { tx, ty } = player;
	if (!world.current || world.behaviorAt(tx, ty) !== MB_ASHGRASS) return;
	if (Bag.count('sootsack') > 0) {
		const ev = miscEvents(), had = ashHeld();
		if (had < FULL) {
			ev.ash = had + 1;
			saveMiscEvents(ev);
			if (ev.ash % 50 === 0) hud.textContent = `The SOOT SACK swallows more ash... (${ev.ash})`;
		}
	}
	const lay = world.current.layout, tile = CLEAN[lay.secondary_tileset], v = lay.map[ty]?.[tx];
	if (!tile || v == null || (v & METATILE) !== tile[0]) return;
	if (!swept.has(lay)) swept.set(lay, new Map());
	swept.get(lay).set(`${tx},${ty}`, v);
	world.setGridValue(tx, ty, (v & ~METATILE) | tile[1]);
}
/** you come (back) to a map: the ash has fallen again */
export function ashFalls() {
	const lay = world.current?.layout, was = lay && swept.get(lay);
	if (!was) return;
	swept.delete(lay);
	for (const [at, v] of was) { const [x, y] = at.split(',').map(Number); world.setGridValue(x, y, v); }
}

export const ashHeld = () => { const n = miscEvents().ash; return Number.isFinite(n) ? n : Story.getStoredVar('VAR_ASH_GATHER_COUNT'); };
Story.mirrorVar('VAR_ASH_GATHER_COUNT', { get: ashHeld, set: n => { const ev = miscEvents(); ev.ash = Math.max(0, Math.min(FULL, n)); saveMiscEvents(ev); } });
// whoever had the SOOT SACK from the port's own glass worker has been told what it is for (his script counts: 1 = just given)
Story.mirrorVar('VAR_GLASS_WORKSHOP_STATE', { get: v => v || (Bag.count('sootsack') > 0 ? 2 : 0) });
