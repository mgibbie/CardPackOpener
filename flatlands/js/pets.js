// flatlands/js/pets.js — familiars: the Summoning style. (Plans/FLATLANDS_PLAN.md section 4: "rods that call
// familiars; familiars fight beside you and count against a familiar limit".)
//
// A rod, used, spends mana and calls its familiar to your side. It stays until you fall, or you call another over
// the limit (the oldest goes). It keeps near you; when a creature comes within P.SEES tiles of you it goes for it and
// strikes by touch, P.EVERY ticks apart.
//   mossling    hops along the ground
//   moonmoth    flies
//   wyrmling    flies, and bites hardest (made of the Ashen Wyrm's scales)
// The wyrmscale collar (acc 'pack') lets one more be out at once; taken off, the oldest goes.
// s.pets: [{ k, x, y, vx, vy, cd, face }]. Whole numbers only; nothing here is random.
import { SUB, fdiv, sign, clamp, approach, isqrt } from '../../site/plat/fixed.js';
import { T } from './tiles.js';
import { ITEMS } from './items.js';
import { M, boxHits } from './move.js';

const TS = T * SUB;
export const PETS = Object.freeze({
	mossling: Object.freeze({ name: 'mossling', w: 12, h: 10, dmg: 7, move: 'hop', speed: 640, jump: 900 }),
	moonmoth: Object.freeze({ name: 'moonmoth', w: 12, h: 10, dmg: 13, move: 'fly', speed: 700 }),
	wyrmling: Object.freeze({ name: 'wyrmling', w: 14, h: 10, dmg: 22, move: 'fly', speed: 780 }),
});
export const P = Object.freeze({ LIMIT: 1, SEES: 12, EVERY: 32, NEAR: 3, FAR: 30, GRAV: 48, FALL: 1600 });
export const newPets = () => ({ pets: [] });
/** How many familiars may be out at once. */
export const petLimit = (s) => P.LIMIT + (s.equip.some((st, i) => st && i >= 3 && i < 8 && String(ITEMS[st.k].acc || '').split('+').includes('pack')) ? 1 : 0);

/** Calls a familiar to the body's side. Over the limit, the oldest goes. -> it */
export function callPet(s, k) {
	const d = PETS[k], p = s.p, pet = { k, x: p.x + ((M.W - d.w * SUB) >> 1), y: p.y + M.H - d.h * SUB, vx: 0, vy: 0, cd: 10, face: p.face };
	s.pets.push(pet);
	while (s.pets.length > petLimit(s)) s.pets.shift();
	return pet;
}

function moveBox(s, q, w, h) {
	const g = s.tiles;
	if (q.vx) { const nx = q.x + q.vx; if (!boxHits(g, nx, q.y, w, h)) q.x = nx; else if (!boxHits(g, nx, q.y - TS, w, h) && !boxHits(g, q.x, q.y - TS, w, h)) { q.x = nx; q.y -= TS; } else { q.vx = 0; q.blocked = 1; } }
	if (q.vy) { const ny = q.y + q.vy; if (!boxHits(g, q.x, ny, w, h)) q.y = ny; else { const dir = sign(q.vy); while (!boxHits(g, q.x, q.y + dir * SUB, w, h)) q.y += dir * SUB; q.vy = 0; } }
	q.x = clamp(q.x, 0, s.w * TS - w);
}

/** The familiars' tick. about: { MOBS, hitMob } (creatures.js: who there is to strike, and the blow). */
export function stepPets(s, about) {
	if (!s.pets.length) return;
	if (s.dead > 0) { s.pets = []; return; }
	while (s.pets.length > petLimit(s)) s.pets.shift();   // (the collar taken off)
	const p = s.p, px = p.x + (M.W >> 1), py = p.y + (M.H >> 1);
	// the creature nearest you, if one is near
	let prey = null, best = P.SEES * TS;
	for (const m of s.mobs) { const d = about.MOBS[m.k], dist = Math.max(Math.abs(m.x + ((d.w * SUB) >> 1) - px), Math.abs(m.y + ((d.h * SUB) >> 1) - py)); if (m.hp > 0 && dist < best) { best = dist; prey = m; } }
	for (const [i, q] of s.pets.entries()) {   // (a second one stops a little further off, and is a little slower: the two are seen apart)
		const d = PETS[q.k], speed = i ? fdiv(d.speed * 7, 8) : d.speed, w = d.w * SUB, h = d.h * SUB, cx = q.x + (w >> 1), cy = q.y + (h >> 1);
		if (q.cd > 0) q.cd--;
		if (Math.abs(cx - px) > P.FAR * TS || Math.abs(cy - py) > P.FAR * TS) { q.x = p.x; q.y = p.y + M.H - h; q.vx = 0; q.vy = 0; continue; }   // left far behind: it is at your side again
		let tx = px - p.face * (14 + i * 16) * SUB, ty = py - 10 * SUB, going = Math.abs(cx - px) > P.NEAR * TS + i * 16 * SUB || Math.abs(cy - py) > (P.NEAR + 2) * TS;
		if (prey) { const pd = about.MOBS[prey.k]; tx = prey.x + ((pd.w * SUB) >> 1) + i * 10 * SUB; ty = prey.y + ((pd.h * SUB) >> 1); going = true; }
		const dx = tx - cx, dy = ty - cy;
		if (dx) q.face = sign(dx);
		if (d.move === 'fly') {
			const len = Math.max(1, isqrt(dx * dx + dy * dy)), on = going && len > 4 * SUB;
			q.vx = approach(q.vx, on ? fdiv(dx * speed, len) : 0, 40); q.vy = approach(q.vy, on ? fdiv(dy * speed, len) : 0, 40);
		} else {
			const on = boxHits(s.tiles, q.x, q.y + SUB, w, h);
			q.vy = Math.min(q.vy + P.GRAV, P.FALL);
			q.vx = approach(q.vx, going && Math.abs(dx) > 6 * SUB ? sign(dx) * speed : 0, 60);
			if (on && going && (q.blocked || dy < -TS)) q.vy = -d.jump;   // a wall in its way, or what it wants is above
		}
		q.blocked = 0;
		moveBox(s, q, w, h);
		// a blow, by touch (one that lands on nothing, because another has just landed, is tried again at once)
		if (prey && q.cd === 0) { const pd = about.MOBS[prey.k]; if (q.x < prey.x + pd.w * SUB && prey.x < q.x + w && q.y < prey.y + pd.h * SUB && prey.y < q.y + h) { if (about.hitMob(s, prey, d.dmg, q.face || 1)) q.cd = P.EVERY; } }
	}
}
