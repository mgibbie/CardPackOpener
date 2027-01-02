// descent/js/draw.js — Descent's look: sharp, dark, close (Plans/DESCENT_PLAN.md section 11).
//
// Angular, faceted shapes in near-black, lit by the adventurer's lantern. The Rootworks' one accent is moss green.
// Everything here only READS the state: floats, Math.sin and the clock are fine, nothing feeds back into the rules.
//
//   const R = makeRenderer(canvas);
//   R.resize(cssW, cssH, dpr)        pick a whole-number scale for the 400 x 225 view
//   R.draw(state, { time, prompt })  one frame
import { ChunkCache } from '../../site/plat/canvas.js';
import { LightMap } from '../../site/plat/light.js';
import { font } from '../../site/ui/canvas.js';
import { T, EMPTY, CAP, ICE, LASER, MIRROR_UP, MIRROR_DN, BELT_L, BELT_R, GATE, GATE_OPEN, ROCK, BORDER, LADDER, VINE, PLATFORM, ROPE, SPIKES, ARROW_L, ARROW_R, CRUMBLE, GOLD, VENT, PRESS, SLAB, isSolid, isClimb } from './tiles.js';
import { FG, ventPhase, pressPhase, pressReach } from './forge.js';
import { H as HARM } from './harm.js';
import { M, height } from './move.js';
import { KINDS, P } from './things.js';
import { VIEW_W, VIEW_H, DOOR_TICKS, place, areaName, whereIs } from './engine.js';
import { beamOf as beamOfDraw } from './mines.js';
import { MF as MFD } from './minesfauna.js';
import { sawAt, WK } from './works.js';
const MF_REAR = MFD.GOLEM_REAR;

// each area: its stone, the lit edge, and its one accent (the plan: moss green, cold cyan)
const AREA_LOOK = {
	roots: { rock: ['#2c383d', '#334046', '#263136'], lit: '#70868c', top: '#5fae5a', topDark: '#356b3a' },
	cisterns: { rock: ['#25323d', '#2b3a47', '#1f2b35'], lit: '#6f93a6', top: '#4fc3d9', topDark: '#2a7f93' },
	forge: { rock: ['#3a2c2a', '#433230', '#322624'], lit: '#9a7a6c', top: '#ff8a2a', topDark: '#a04a14' },
	vaults: { rock: ['#35322a', '#3d3a30', '#2c2a23'], lit: '#a39a7c', top: '#e8c14a', topDark: '#8a6f1e' },
	archive: { rock: ['#2c2838', '#342f42', '#25212f'], lit: '#9186ad', top: '#b48cff', topDark: '#5f3fa8' },
	hollows: { rock: ['#2a2535', '#312b3e', '#231f2d'], lit: '#8a7fa8', top: '#5ee0c8', topDark: '#2a8a7c' },   // (act 2: violet rock, glowing moss)
	frost: { rock: ['#2b3a48', '#324454', '#25323f'], lit: '#a9cbe0', top: '#eef8ff', topDark: '#8fbcd8' },     // (rules 20: blue ice-rock under snow)
	crystal: { rock: ['#2a2a33', '#31313c', '#23232b'], lit: '#9aa0b8', top: '#d08cff', topDark: '#6a3fa8' },  // (rules 20: slate, crystal-studded)
	clockwork: { rock: ['#2e2a26', '#36312c', '#27231f'], lit: '#a08e70', top: '#d4a64a', topDark: '#7a5a22' },  // (rules 27: iron-dark rock, brass-trimmed)
	boss: { rock: ['#2c383d', '#334046', '#263136'], lit: '#70868c', top: '#c79a3a', topDark: '#7a5a1e' },
};
export const PAL = {
	void: '#06080a', far: '#0a0e11', farEdge: '#0e1418',
	rock: ['#2c383d', '#334046', '#263136'], rockLit: '#70868c', rockDeep: '#172024', border: '#0b0f12', borderLine: '#1a2226',
	moss: '#5fae5a', mossDark: '#356b3a', wood: '#a98455', woodDark: '#6e5433', vine: '#4f9a4c', leaf: '#7fd070',
	back: ['#332b3c', '#3a3145', '#2b2433'], backLit: '#7d6c93',
	cloak: '#e8dcc0', cloakShade: '#b9a57e', eye: '#fff6c8', blade: '#cfe8ff', lantern: '#ffd27a',
	door: '#8fd6ff', exit: '#ffe08a', text: '#ffffff', textDim: '#9fb2b6',
	stone: '#8b979b', stoneDark: '#59656a', clay: '#b9744a', clayLit: '#e0a070', bone: '#e6e2d0', iron: '#22262b', spark: '#fff2a8',
	rat: '#8a6f5c', ratDark: '#5c4a3e', fire: '#ff8a2a', fireHot: '#ffe27a', rope: '#c9a66b',
	danger: '#ff4b3e', spike: '#f2f6f7', spikeDark: '#93a3a8', heart: '#ff5a5a', heartEmpty: '#3a2b2e',
	brass: '#c79a3a', brassDark: '#7a5a1e', core: '#ffb347',
	gold: '#ffd24a', goldDark: '#b8860b', gem: '#7ff0e0', gemDark: '#2f9c94', ironLit: '#5b6670', robe: '#5a4a6e', robeLit: '#8b76a8', curse: '#b06cff', poison: '#8fe04a', fur: '#c9a070', furDark: '#7a5a3a', shell: '#3f6a78', shellLit: '#7fc0d0',
	wing: '#6d5a8a', wingDark: '#3f3356', spider: '#3c4a3a', spiderLit: '#9fd27a', maw: '#4f7a4a', mawDark: '#2f4a30', mawMouth: '#c23b4b', shade: '#000000', shadeRim: '#7a3fc0',
};

let HOSTILE = 0;            // the guild's mood this frame (a tollkeeper is drawn by it)
const TAGS = [];            // price tags, placed with the things and written with the words
// the short words that rise from where something happened
const GOT = { bombs: '+3 bombs', ropes: '+3 ropes', tonic: '+1 heart', soles: 'Spring soles', antidote: 'Cured' };
const BOON = { curse: 'The curse lifts', cure: 'The poison is gone', heart: '+1 heart', bombs: '+2 bombs', ropes: '+2 ropes', great: 'A great boon. A heavy curse.' };
const FX_TEXT = { got: (e) => GOT[e.it] || '', boon: (e) => BOON[e.it] || '', alarm: () => 'THIEF!', cant: () => 'Not enough gold', clang: () => 'clang' };

// a small steady hash of a tile's place, for its facets (drawing only)
const hash = (x, y, k = 0) => { let h = Math.imul(x * 73856093 ^ y * 19349663 ^ k * 83492791, 0x45d9f3b); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; return h >>> 0; };
const poly = (ctx, pts) => { ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.closePath(); ctx.fill(); };

// ---- COLOURED LIGHT (stage B): the light map says how bright; this says what colour. Each source a soft glow of its
// colour, added over the shade ('lighter'): warm lanterns and torches, hot magma and fire, cold doors, violet spirits.
export const GLOW = Object.freeze({ spore: '127,245,223', lantern: '255,196,120', torch: '255,170,80', fire: '255,128,40', magma: '255,96,24', exit: '255,224,138', entrance: '150,175,190', door: '120,200,255', spirit: '180,130,255', boom: '255,230,170' });
const GLOW_A = { spore: 0.18, lantern: 0.10, torch: 0.22, fire: 0.24, magma: 0.16, exit: 0.16, entrance: 0.10, door: 0.14, spirit: 0.24, boom: 0.35 };
const GLOW_OF = Object.fromEntries(Object.entries(GLOW).map(([k, v]) => [v, GLOW_A[k]]));
export function glows(ctx, src, s, k, time, W, H) {
	ctx.save(); ctx.globalCompositeOperation = 'lighter';
	let n = 0;
	for (const q of src) {
		if (!q.c || n >= 48) continue;   // (48 glows a frame at most: magma has many sources)
		const x = (q.x * T + T / 2 - s.cam.x) * k, y = (q.y * T + T / 2 - s.cam.y) * k, r = (24 + q.level / 255 * 60) * k * (1 + 0.04 * Math.sin(time / 230 + q.x * 3 + q.y));
		if (x < -r || y < -r || x > W + r || y > H + r) continue;
		const a = GLOW_OF[q.c] || 0.15, gr = ctx.createRadialGradient(x, y, 0, x, y, r);
		gr.addColorStop(0, `rgba(${q.c},${a})`); gr.addColorStop(0.45, `rgba(${q.c},${(a * 0.45).toFixed(3)})`); gr.addColorStop(1, `rgba(${q.c},0)`);
		ctx.fillStyle = gr; ctx.fillRect(x - r, y - r, r * 2, r * 2); n++;
	}
	ctx.restore();
}
// ---- THE AIR (stage B): particles with no state of their own: each one's place is a function of the clock and its
// number, so nothing is kept, saved or replayed. Dust everywhere (lit only near the light: drawn under the shade); and
// each area's own, glowing over it: the Forge's embers rising, the Rootworks' spores, the Archive's motes; the Cisterns'
// drips falling under it.
const AIR = { clockwork: { glow: '255,200,110', n: 12 }, frost: { drip: 'rgba(240,250,255,0.75)', n: 26 }, crystal: { glow: '220,150,255', n: 16 }, hollows: { glow: '140,255,220', n: 24 }, roots: { glow: '150,230,120', n: 10 }, cisterns: { drip: 'rgba(150,210,235,0.7)', n: 16 }, forge: { glow: '255,140,50', n: 26 }, vaults: { glow: '255,215,120', n: 6 }, archive: { glow: '190,150,255', n: 18 } };
export function motes(ctx, s, k, time, glowing) {
	const area = s.lvl.area || 'roots', A = AIR[area] || AIR.roots, Wv = VIEW_W + 40, Hv = VIEW_H + 40, cam = s.cam;
	const at = (i, salt, vx, vy, par) => { const q = hash(i, salt, s.level); return [wrapA((q % 997) - cam.x * par + time * vx, Wv) - 20, wrapA(((q >>> 10) % 991) - cam.y * par + time * vy, Hv) - 20, q]; };
	if (!glowing) {
		ctx.fillStyle = 'rgba(220,225,215,0.55)';
		for (let i = 0; i < 28; i++) { const [x, y, q] = at(i, 51, 0.004 + (q0(i) % 5) * 0.001, 0.0015, 1); const sz = q % 3 ? k : 1.5 * k; ctx.fillRect(x * k, y * k, sz, sz); }
		if (A.drip) { ctx.fillStyle = A.drip; for (let i = 0; i < A.n; i++) { const [x, y] = at(i, 53, 0, 0.09 + (q0(i) % 4) * 0.02, 1); ctx.fillRect(x * k, y * k, k, 3 * k); } }
		return;
	}
	if (!A.glow) return;
	ctx.save(); ctx.globalCompositeOperation = 'lighter';
	for (let i = 0; i < A.n; i++) {
		const rise = area === 'forge' ? -0.03 - (q0(i) % 5) * 0.006 : -0.006;
		const [x0, y, q] = at(i, 57, area === 'forge' ? 0 : 0.002, rise, 1), x = x0 + Math.sin(time / 600 + i) * 4, a = 0.35 + 0.35 * Math.sin(time / 300 + i * 1.7);
		ctx.fillStyle = `rgba(${A.glow},${a.toFixed(3)})`; const sz = (q % 2 ? 1 : 1.6) * k; ctx.fillRect(x * k, y * k, sz, sz);
	}
	ctx.restore();
}
const q0 = (i) => hash(i, 59, 3);
const wrapA = (v, m) => ((v % m) + m) % m;   // (the air's own: draw.js's backdrop has a wrap of its own)

// ---- THE DECORATION PASS (Plans/DESCENT_2_PLAN.md stage B; the owner: "rich drawn-by-code"): so no two walls look alike.
// Every choice is a steady hash of the tile's place, drawn once into the chunk cache (drawing only: the rules never see it).
// Each area's own: what grows on its floors, hangs from its roofs, lies in its rock.
/** (the Hollows) Which caps in a clump glow, and where a glowing cap stands (for the light): steady from the rock's hash. */
const HOLLOW_GLOW = (h, k) => ((h >>> (5 + k * 3)) & 7) === 2;
export function glowCapAt(g, tx, ty) {
	if (g.get(tx, ty) !== EMPTY || g.get(tx, ty + 1) !== ROCK) return false;
	const h = hash(tx, ty + 1); if (h % 3 !== 0) return false;
	for (let k = 0; k < 1 + (h >>> 3) % 3; k++) if (HOLLOW_GLOW(h, k)) return true;
	return false;
}
export const DECOR = {
	roots: { blade: '#7fc46a', bladeDark: '#3f7a3c', cap: '#d88a5a', capDot: '#f3d2b0', root: '#6b4a2e', rootLit: '#8f6a44', fossil: '#cfc8b0', pebble: '#55636a' },
	cisterns: { algae: '#4fa98f', algaeDark: '#2c6b5c', drip: '#9fc8d8', mortar: 'rgba(8,14,20,0.55)', streak: 'rgba(160,215,235,0.16)' },
	forge: { slag: '#5a3b2e', slagLit: '#8a5a3a', ember: '#ff8a2a', emberHot: '#ffd27a', soot: 'rgba(10,6,4,0.45)' },
	vaults: { mortar: 'rgba(14,12,8,0.55)', trim: '#c9a43a', trimDark: '#7a5f1e', chain: '#4a4f55', chainLit: '#7d858c' },
	archive: { crystal: '#b48cff', crystalLit: '#e2d2ff', crystalDark: '#5f3fa8', rune: 'rgba(190,150,255,0.55)', mortar: 'rgba(10,8,16,0.5)' },
	frost: { ice: '#bfe4f5', iceLit: '#f2fbff', iceDark: '#7fb2d0', glint: 'rgba(242,251,255,0.8)' },
	clockwork: { brass: '#d4a64a', brassLit: '#f3d48a', brassDark: '#7a5a22', iron: '#3a3d44', ironLit: '#6a707a', rivet: '#b89a5a', belt: '#24262b', beltLit: '#4a4e58' },
	crystal: { gem: '#d08cff', gemLit: '#f3dcff', gemDark: '#6a3fa8', gem2: '#7fe0f5', gem2Dark: '#2f8aa8', beam: '#6b4a2e', beamLit: '#8f6a44' },
	hollows: { cap: '#b85fd0', capDark: '#7a3a92', capLit: '#f0b8ff', stem: '#e8dccb', glow: '#7ff5df', glowDark: '#2fa894', bracket: '#c9a46a', bracketDark: '#8a6a3c', myc: 'rgba(225,240,255,0.42)', vein: 'rgba(127,245,223,0.55)' },
};
DECOR.boss = DECOR.roots;
function decorate(ctx, g, tx, ty, x, y, t, u, h, pal) {
	const area = pal.area || 'roots', D = DECOR[area] || DECOR.roots, solid = (dx, dy) => isSolid(g.get(tx + dx, ty + dy));
	const up = !solid(0, -1), down = !solid(0, 1), left = !solid(-1, 0), right = !solid(1, 0);
	const deep = !up && !down && !left && !right && solid(-1, -1) && solid(1, -1) && solid(-1, 1) && solid(1, 1);
	// depth: rock far from the open is darker, so the cave reads at a glance
	if (deep) { ctx.fillStyle = solid(0, -2) && solid(0, 2) && solid(-2, 0) && solid(2, 0) ? 'rgba(0,0,0,0.34)' : 'rgba(0,0,0,0.18)'; ctx.fillRect(x, y, t, t); }
	// built areas: their rock is masonry (mortar lines, courses offset)
	if (area === 'cisterns' || area === 'vaults' || area === 'archive') {
		ctx.fillStyle = D.mortar;
		const course = area === 'vaults' ? 8 : 5.33, off = (ty % 2) * 8;
		for (let k = 1; k * course < 15; k++) ctx.fillRect(x, y + k * course * u, t, Math.max(1, 0.6 * u));
		ctx.fillRect(x + ((off + (area === 'vaults' ? 0 : 4)) % 16) * u, y, Math.max(1, 0.6 * u), t);
	}
	// inside the rock, now and then
	if (deep) {
		if (area === 'roots' && h % 41 === 0) { ctx.fillStyle = D.fossil; ctx.fillRect(x + 3 * u, y + 7 * u, 9 * u, 1.5 * u); for (let k = 0; k < 3; k++) ctx.fillRect(x + (4 + k * 3) * u, y + 5 * u, u, 5.5 * u); }
		else if (area === 'roots' && h % 9 === 1) { ctx.fillStyle = D.pebble; for (let k = 0; k < 3; k++) { const q = hash(tx, ty, 40 + k); poly(ctx, [x + (2 + q % 10) * u, y + (4 + (q >>> 4) % 8) * u, x + (4 + q % 10) * u, y + (3 + (q >>> 4) % 8) * u, x + (5 + q % 10) * u, y + (5 + (q >>> 4) % 8) * u]); } }
		else if (area === 'forge' && h % 6 === 0) { ctx.strokeStyle = D.ember; ctx.lineWidth = Math.max(1, 0.8 * u); ctx.beginPath(); ctx.moveTo(x + 2 * u, y + (4 + h % 6) * u); ctx.lineTo(x + 7 * u, y + (7 + (h >>> 3) % 4) * u); ctx.lineTo(x + 10 * u, y + (5 + (h >>> 5) % 5) * u); ctx.lineTo(x + 14 * u, y + (9 + (h >>> 7) % 4) * u); ctx.stroke(); ctx.fillStyle = D.emberHot; ctx.fillRect(x + 7 * u, y + (7 + (h >>> 3) % 4) * u - 0.5 * u, u, u); }
		else if (area === 'archive' && h % 17 === 0) { ctx.strokeStyle = D.rune; ctx.lineWidth = Math.max(1, 0.8 * u); ctx.beginPath(); ctx.moveTo(x + 5 * u, y + 4 * u); ctx.lineTo(x + 8 * u, y + 12 * u); ctx.lineTo(x + 11 * u, y + 4 * u); ctx.moveTo(x + 6 * u, y + 8 * u); ctx.lineTo(x + 10 * u, y + 8 * u); ctx.stroke(); }
		else if (area === 'frost' && h % 13 === 0) { ctx.fillStyle = D.glint; ctx.fillRect(x + (3 + h % 9) * u, y + (4 + (h >>> 4) % 8) * u, 1.5 * u, 1.5 * u); ctx.fillRect(x + (8 + (h >>> 3) % 5) * u, y + (9 + (h >>> 6) % 4) * u, u, u); }
		else if (area === 'crystal' && h % 7 === 0) { const gx = x + (3 + h % 9) * u, gy = y + (4 + (h >>> 4) % 8) * u; ctx.fillStyle = h % 2 ? D.gemDark : D.gem2Dark; poly(ctx, [gx, gy + 2 * u, gx + 1.5 * u, gy, gx + 3 * u, gy + 2 * u, gx + 1.5 * u, gy + 3.5 * u]); ctx.fillStyle = h % 2 ? D.gem : D.gem2; ctx.fillRect(gx + u, gy + u, u, u); }
		else if (area === 'hollows' && h % 11 === 0) { ctx.strokeStyle = D.vein; ctx.lineWidth = Math.max(1, 0.7 * u); ctx.beginPath(); ctx.moveTo(x + 2 * u, y + (3 + h % 8) * u); ctx.lineTo(x + 7 * u, y + (6 + (h >>> 3) % 6) * u); ctx.lineTo(x + 13 * u, y + (4 + (h >>> 6) % 8) * u); ctx.stroke(); ctx.fillStyle = D.glow; ctx.fillRect(x + 7 * u, y + (6 + (h >>> 3) % 6) * u - 0.5 * u, 1.2 * u, 1.2 * u); }
		else if (area === 'vaults' && h % 23 === 0) { ctx.fillStyle = D.trimDark; ctx.fillRect(x + 4 * u, y + 4 * u, 8 * u, 8 * u); ctx.fillStyle = D.trim; ctx.fillRect(x + 6 * u, y + 6 * u, 4 * u, 4 * u); }
	}
	// a floor's own skin (what reaches up into the open is drawn by the open tile: overhang(), so no chunk edge clips it)
	if (up) {
		if (area === 'cisterns' && h % 3 === 0) { ctx.fillStyle = D.algae; poly(ctx, [x, y + u, x + t, y + u, x + t, y + 2.5 * u, x + t * 0.6, y + 3.5 * u, x + t * 0.3, y + 2 * u, x, y + 3 * u]); ctx.fillStyle = D.algaeDark; ctx.fillRect(x + (h % 10) * u, y + 2.5 * u, 2 * u, 2.5 * u); }
		else if (area === 'vaults') { ctx.fillStyle = D.trimDark; ctx.fillRect(x, y + 2.5 * u, t, u); if (h % 5 === 0) { ctx.fillStyle = D.trim; ctx.fillRect(x + 6 * u, y + 2.5 * u, 4 * u, u); } }
	}
	if (down && area === 'forge' && h % 3 === 1) { ctx.fillStyle = D.soot; ctx.fillRect(x, y + t - 5 * u, t, 5 * u); }
	// the sides that face the open
	if ((left || right) && !up) {
		if (area === 'cisterns' && h % 2 === 0) { ctx.fillStyle = D.streak; ctx.fillRect(left ? x + u : x + t - 3 * u, y, 2 * u, t); }
		else if (area === 'roots' && h % 5 === 0) { ctx.fillStyle = D.bladeDark; poly(ctx, [left ? x : x + t, y + 3 * u, left ? x + 3 * u : x + t - 3 * u, y + 6 * u, left ? x : x + t, y + 10 * u]); }
		else if (area === 'hollows' && h % 4 === 1) { const by = y + (4 + (h >>> 4) % 7) * u, sx = left ? x : x + t, d = left ? -1 : 1; ctx.fillStyle = D.bracketDark; poly(ctx, [sx, by - 2 * u, sx + d * 4.5 * u, by - 0.5 * u, sx + d * 4 * u, by + 0.8 * u, sx, by + 0.6 * u]); ctx.fillStyle = D.bracket; poly(ctx, [sx, by - 2 * u, sx + d * 4.5 * u, by - 0.5 * u, sx, by - 0.6 * u]); }
		else if (area === 'forge' && h % 6 === 0 && !solid(left ? -1 : 1, 1)) { ctx.fillStyle = D.ember; ctx.fillRect(left ? x : x + t - u, y + t - 3 * u, u, 2 * u); }
	}
	// an outer corner (open on 2 sides that meet): cut on the slant, so the rock is no grid of squares
	const cut = (cx, cy, dx, dy) => { ctx.save(); ctx.globalCompositeOperation = 'destination-out'; poly(ctx, [cx, cy, cx + dx * 3 * u, cy, cx, cy + dy * 3 * u]); ctx.restore(); };
	if (up && left && !solid(-1, -1)) cut(x, y, 1, 1);
	if (up && right && !solid(1, -1)) cut(x + t, y, -1, 1);
	if (down && left && !solid(-1, 1)) cut(x, y + t, 1, -1);
	if (down && right && !solid(1, 1)) cut(x + t, y + t, -1, -1);
}

/** What grows up from the rock below this open tile, and hangs from the rock above it (the decoration pass's reach into the
 *  open: drawn here, in the open tile, keyed to the rock's own hash). */
function overhang(ctx, g, tx, ty, x, y, t, u, pal) {
	const area = pal.area || 'roots', D = DECOR[area] || DECOR.roots;
	if (g.get(tx, ty + 1) === ROCK) {   // a floor below: y0 is its top
		const h = hash(tx, ty + 1), y0 = y + t;
		if (area === 'roots') {
			if (h % 3 === 0) for (let k = 0; k < 3; k++) { const q = hash(tx, ty + 1, 60 + k), bx = x + (1 + q % 13) * u, tall = (2 + (q >>> 5) % 4) * u; ctx.fillStyle = k % 2 ? D.bladeDark : D.blade; poly(ctx, [bx, y0, bx + u, y0 - tall, bx + 2 * u, y0]); }
			if (h % 13 === 5) { const mx = x + (4 + (h >>> 4) % 8) * u; ctx.fillStyle = D.capDot; ctx.fillRect(mx + u, y0 - 3 * u, 1.2 * u, 3 * u); ctx.fillStyle = D.cap; poly(ctx, [mx - u, y0 - 3 * u, mx + 1.6 * u, y0 - 6 * u, mx + 4.2 * u, y0 - 3 * u]); ctx.fillStyle = D.capDot; ctx.fillRect(mx + 1.2 * u, y0 - 4.6 * u, 0.8 * u, 0.8 * u); }
		} else if (area === 'forge') {
			if (h % 4 === 0) { const sx = x + (2 + (h >>> 3) % 9) * u; ctx.fillStyle = D.slag; poly(ctx, [sx, y0, sx + 2 * u, y0 - 3 * u, sx + 5 * u, y0 - 2.5 * u, sx + 6 * u, y0]); ctx.fillStyle = D.slagLit; ctx.fillRect(sx + 2 * u, y0 - 2.5 * u, 2 * u, u); }
			if (h % 9 === 2) { ctx.fillStyle = D.ember; ctx.fillRect(x + (3 + (h >>> 6) % 10) * u, y0 - u, u, u); }
		} else if (area === 'frost') {   // snow lying on the floor, a lump of ice now and then
			ctx.fillStyle = D.iceLit; poly(ctx, [x, y0, x, y0 - u, x + t * 0.3, y0 - 1.8 * u, x + t * 0.7, y0 - 1.2 * u, x + t, y0 - 2 * u, x + t, y0]);
			if (h % 6 === 1) { const ix = x + (3 + (h >>> 4) % 8) * u; ctx.fillStyle = D.iceDark; poly(ctx, [ix, y0, ix + u, y0 - 4 * u, ix + 3 * u, y0 - 5 * u, ix + 4 * u, y0]); ctx.fillStyle = D.ice; poly(ctx, [ix + u, y0, ix + 1.6 * u, y0 - 3.5 * u, ix + 2.6 * u, y0 - 4 * u, ix + 2 * u, y0]); }
		} else if (area === 'crystal') {   // a cluster of crystals growing up from the floor, some glowing
			if (h % 3 === 0) for (let kk = 0; kk < 1 + (h >>> 3) % 3; kk++) { const q = hash(tx, ty + 1, 130 + kk), cx0 = x + (2 + q % 11) * u, tall = (3 + (q >>> 4) % 5) * u, two = q % 2; ctx.fillStyle = two ? D.gemDark : D.gem2Dark; poly(ctx, [cx0 - 1.5 * u, y0, cx0 - 0.4 * u, y0 - tall, cx0 + 0.6 * u, y0 - tall - u, cx0 + 1.5 * u, y0]); ctx.fillStyle = two ? D.gem : D.gem2; poly(ctx, [cx0 - 0.5 * u, y0, cx0, y0 - tall + u, cx0 + 0.6 * u, y0 - tall, cx0 + 0.4 * u, y0]); }
		} else if (area === 'hollows') {
			if (h % 3 === 0) for (let k = 0; k < 1 + (h >>> 3) % 3; k++) {   // a clump of caps
				const q = hash(tx, ty + 1, 90 + k), mx = x + (2 + q % 11) * u, tall = (2 + (q >>> 4) % 4) * u, r = (1.6 + (q >>> 8) % 3 * 0.7) * u, glow = HOLLOW_GLOW(h, k);
				ctx.fillStyle = D.stem; ctx.fillRect(mx - 0.5 * u, y0 - tall, u, tall);
				ctx.fillStyle = glow ? D.glowDark : D.capDark; poly(ctx, [mx - r, y0 - tall + 0.4 * u, mx, y0 - tall - r * 0.9, mx + r, y0 - tall + 0.4 * u]);
				ctx.fillStyle = glow ? D.glow : D.cap; poly(ctx, [mx - r * 0.7, y0 - tall, mx, y0 - tall - r * 0.8, mx + r * 0.2, y0 - tall - r * 0.2]);
			}
			if (h % 17 === 3) {   // now and then a tall one, its gills lit
				const mx = x + 8 * u, tall = 9 * u, r = 5 * u;
				ctx.fillStyle = D.stem; poly(ctx, [mx - u, y0, mx - 0.6 * u, y0 - tall, mx + 0.6 * u, y0 - tall, mx + u, y0]);
				ctx.fillStyle = D.capDark; poly(ctx, [mx - r, y0 - tall + u, mx - r * 0.6, y0 - tall - r * 0.7, mx + r * 0.6, y0 - tall - r * 0.7, mx + r, y0 - tall + u]);
				ctx.fillStyle = D.cap; poly(ctx, [mx - r * 0.8, y0 - tall, mx - r * 0.4, y0 - tall - r * 0.6, mx + r * 0.3, y0 - tall - r * 0.6]);
				ctx.fillStyle = D.glow; ctx.fillRect(mx - r * 0.8, y0 - tall + 0.6 * u, r * 1.6, 0.6 * u);
			}
		} else if (area === 'archive') {
			if (h % 4 === 0) { const cx0 = x + (3 + (h >>> 3) % 9) * u, tall = (4 + (h >>> 7) % 5) * u; ctx.fillStyle = D.crystalDark; poly(ctx, [cx0 - 1.5 * u, y0, cx0, y0 - tall, cx0 + 1.5 * u, y0]); ctx.fillStyle = D.crystal; poly(ctx, [cx0 - 0.4 * u, y0, cx0, y0 - tall, cx0 + 1.5 * u, y0]); ctx.fillStyle = D.crystalLit; ctx.fillRect(cx0 - 0.2 * u, y0 - tall * 0.6, 0.6 * u, tall * 0.4); }
		}
	}
	if (g.get(tx, ty - 1) === ROCK) {   // a roof above: y is its underside
		const h = hash(tx, ty - 1);
		if (area === 'roots' && h % 4 === 1) for (let k = 0; k < 2; k++) { const q = hash(tx, ty - 1, 80 + k), rx = x + (2 + q % 12) * u, len = (4 + (q >>> 5) % 9) * u; ctx.fillStyle = k ? D.rootLit : D.root; poly(ctx, [rx, y, rx + 1.5 * u, y, rx + ((q >>> 9) % 3) * u, y + len]); }
		else if (area === 'cisterns' && h % 3 === 1) { const dx = x + (3 + (h >>> 4) % 10) * u, len = (3 + (h >>> 8) % 5) * u; ctx.fillStyle = PAL.rockDeep; poly(ctx, [dx - 1.5 * u, y, dx + 1.5 * u, y, dx, y + len]); ctx.fillStyle = D.drip; ctx.fillRect(dx - 0.5 * u, y + len - 0.5 * u, u, 1.4 * u); }
		else if (area === 'frost' && h % 2 === 1) for (let kk = 0; kk < 2; kk++) { const q = hash(tx, ty - 1, 140 + kk), ix = x + (2 + q % 12) * u, len = (3 + (q >>> 5) % 7) * u; ctx.fillStyle = D.iceDark; poly(ctx, [ix - 1.4 * u, y, ix + 1.4 * u, y, ix, y + len]); ctx.fillStyle = D.iceLit; poly(ctx, [ix - 0.5 * u, y, ix + 0.3 * u, y, ix, y + len * 0.7]); }   // icicles
		else if (area === 'crystal' && h % 4 === 2) { const cx0 = x + (3 + (h >>> 3) % 9) * u, len = (3 + (h >>> 7) % 4) * u; ctx.fillStyle = D.gemDark; poly(ctx, [cx0 - 1.2 * u, y, cx0 + 1.2 * u, y, cx0, y + len]); ctx.fillStyle = D.gem; poly(ctx, [cx0 - 0.3 * u, y, cx0 + 0.5 * u, y, cx0, y + len * 0.7]); }   // a crystal hanging from the roof
		else if (area === 'hollows' && h % 3 === 1) for (let k = 0; k < 2; k++) { const q = hash(tx, ty - 1, 110 + k), rx = x + (2 + q % 12) * u, len = (3 + (q >>> 5) % 8) * u; ctx.fillStyle = D.myc; ctx.fillRect(rx, y, Math.max(1, 0.5 * u), len); if (q % 3 === 0) { ctx.fillStyle = D.glow; ctx.fillRect(rx - 0.4 * u, y + len, 1.3 * u, 1.3 * u); } }   // threads of mould, a glowing bead on some
		else if (area === 'vaults' && h % 9 === 4) { const cx0 = x + 8 * u, len = 4 + (h >>> 5) % 4; for (let k = 0; k < len; k++) { ctx.fillStyle = k % 2 ? D.chainLit : D.chain; ctx.fillRect(cx0 - (k % 2 ? 0.5 : 1) * u, y + k * 2 * u, (k % 2 ? 1 : 2) * u, 2 * u); } }
		else if (area === 'archive' && h % 5 === 2) { const cx0 = x + (3 + (h >>> 3) % 9) * u, len = (3 + (h >>> 7) % 4) * u; ctx.fillStyle = D.crystalDark; poly(ctx, [cx0 - 1.2 * u, y, cx0 + 1.2 * u, y, cx0, y + len]); ctx.fillStyle = D.crystal; poly(ctx, [cx0, y, cx0 + 1.2 * u, y, cx0, y + len]); }
	}
}

// ---- THE BACKDROP (stage B): behind the rock, each area's own far cave in 2 layers that drift slower than the level
// (parallax). Far: a jagged roof and floor of the cave beyond. Near: what stands in it (roots, an aqueduct and its falls,
// chimneys and gears, columns and banners, shelves of books). Drawing only; steady from the level's number and the place.
const BACKDROP = {
	roots: { far: '#0b1114', mid: '#111b1f', accent: '#1c3324', lit: '#26402c' },
	cisterns: { far: '#0a1116', mid: '#11212b', accent: '#1f4250', lit: 'rgba(120,200,230,0.22)' },
	forge: { far: '#140b09', mid: '#21130f', accent: '#4a2414', lit: 'rgba(255,130,50,0.30)' },
	vaults: { far: '#12100b', mid: '#1d1a12', accent: '#3d3218', lit: '#5a1e22' },
	archive: { far: '#0f0c16', mid: '#19141f', accent: '#30244a', lit: 'rgba(190,150,255,0.45)' },
	frost: { far: '#0a1018', mid: '#13202c', accent: '#24394a', lit: 'rgba(200,235,255,0.30)' },
	crystal: { far: '#0c0b12', mid: '#17151f', accent: '#2c2338', lit: 'rgba(208,140,255,0.35)' },
	clockwork: { far: '#100d0a', mid: '#1c1712', accent: '#3a2c18', lit: 'rgba(240,190,100,0.30)' },
	hollows: { far: '#0d0a14', mid: '#17121f', accent: '#2a1f38', lit: 'rgba(127,245,223,0.30)' },
};
BACKDROP.boss = BACKDROP.roots;
AREA_LOOK.boss2 = AREA_LOOK.hollows;   // (rules 29: Mother Cap's grotto, for the place's name on arrival)
const wrap = (v, m) => ((v % m) + m) % m;
export function drawBackdrop(ctx, s, k, time, W, H) {
	const area = s.lvl.area || 'roots', B = BACKDROP[area] || BACKDROP.roots, salt = s.level * 7 + 1;
	ctx.fillStyle = PAL.void; ctx.fillRect(0, 0, W, H);
	const X = (v) => v * k, cam = s.cam;
	// far: the cave beyond, its roof and floor jagged (drift 0.12)
	{
		const d = 0.12, ox = cam.x * d, oy = cam.y * d * 0.5, step = 22, P = 22 * 40;
		ctx.fillStyle = B.far;
		for (const top of [true, false]) {
			ctx.beginPath();
			const base = top ? -oy + 4 : VIEW_H - oy * 0.6 + 30;
			ctx.moveTo(0, top ? 0 : H);
			for (let vx = -step; vx <= VIEW_W + step; vx += step) {
				const i = Math.floor((vx + ox) / step), q = hash(wrap(i, P / step), top ? 3 : 5, salt), deep = 14 + q % 46, x = (i * step - ox);
				ctx.lineTo(X(x), X(top ? base + deep : base - deep));
				ctx.lineTo(X(x + step * 0.5), X(top ? base + deep * 0.55 : base - deep * 0.6));
			}
			ctx.lineTo(W, top ? 0 : H); ctx.closePath(); ctx.fill();
		}
	}
	// near: the area's own things (drift 0.3), one every gap, by a hash of its slot
	const d = 0.3, gap = 120, ox = cam.x * d, oy = cam.y * d;
	for (let slot = Math.floor(ox / gap) - 1; slot <= Math.floor((ox + VIEW_W) / gap) + 1; slot++) {
		const q = hash(slot, 9, salt), x = slot * gap - ox + (q % 40), y0 = -oy * 0.4;
		if (q % 4 === 3) continue;   // (a gap now and then)
		if (area === 'roots' || area === 'boss') {   // a curtain of roots from the roof
			for (let r = 0; r < 4; r++) {
				const qr = hash(slot, 20 + r, salt), rx = x + r * 9 + qr % 6, len = 50 + qr % 90, sway = Math.sin(time / 1700 + slot + r) * 3;
				ctx.fillStyle = r % 2 ? B.accent : B.mid;
				poly(ctx, [X(rx), X(y0), X(rx + 6), X(y0), X(rx + 3 + sway), X(y0 + len)]);
				if (qr % 3 === 0) { ctx.fillStyle = B.lit; poly(ctx, [X(rx + 3 + sway * 0.6), X(y0 + len * 0.6), X(rx + 9 + sway * 0.6), X(y0 + len * 0.55), X(rx + 4 + sway * 0.6), X(y0 + len * 0.7)]); }
			}
		} else if (area === 'cisterns') {   // an aqueduct: piers and arches, and now and then a fall of water
			const top = 70 - oy * 0.4, w = 80;
			ctx.fillStyle = B.mid; ctx.fillRect(X(x), X(top), X(w), X(12));
			ctx.fillRect(X(x), X(top), X(10), X(VIEW_H + 200)); ctx.fillRect(X(x + w - 10), X(top), X(10), X(VIEW_H + 200));
			ctx.fillStyle = PAL.void; ctx.beginPath(); ctx.arc(X(x + w / 2), X(top + 40), X(w / 2 - 10), Math.PI, 0); ctx.lineTo(X(x + w - 10), X(top + 200)); ctx.lineTo(X(x + 10), X(top + 200)); ctx.closePath(); ctx.fill();
			ctx.fillStyle = B.accent; ctx.fillRect(X(x), X(top + 12), X(w), X(2));
			if (q % 3 === 0) { ctx.fillStyle = B.lit; for (let i = 0; i < 6; i++) { const fy = wrap(time / 6 + i * 37 + q % 50, 220); ctx.fillRect(X(x + w / 2 - 3 + (i % 3) * 2), X(top + 14 + fy), X(1.5), X(14)); } }
		} else if (area === 'forge') {   // a chimney with lit windows; a gear turning
			const w = 26, top = 30 + q % 60 - oy * 0.4;
			ctx.fillStyle = B.mid; poly(ctx, [X(x), X(VIEW_H + 120), X(x + 3), X(top), X(x + w - 3), X(top), X(x + w), X(VIEW_H + 120)]);
			ctx.fillStyle = B.lit; for (let i = 0; i < 3; i++) if ((q >>> i) & 1) ctx.fillRect(X(x + 9), X(top + 18 + i * 22), X(8), X(10));
			if (q % 3 === 1) {
				const gx = x + 60, gy = 100 - oy * 0.4 + (q >>> 5) % 40, r = 18 + q % 10, a0 = time / 2400 * (q % 2 ? 1 : -1);
				ctx.fillStyle = B.accent; ctx.beginPath();
				for (let t = 0; t < 16; t++) { const a = a0 + t / 16 * Math.PI * 2, rr = t % 2 ? r : r + 5; ctx.lineTo(X(gx + Math.cos(a) * rr), X(gy + Math.sin(a) * rr)); }
				ctx.closePath(); ctx.fill();
				ctx.fillStyle = B.far; ctx.beginPath(); ctx.arc(X(gx), X(gy), X(r * 0.35), 0, Math.PI * 2); ctx.fill();
			}
		} else if (area === 'vaults') {   // a column, its capital and base; a banner between some
			const w = 18, top = 20 - oy * 0.4;
			ctx.fillStyle = B.mid; ctx.fillRect(X(x), X(top), X(w), X(VIEW_H + 160));
			ctx.fillStyle = B.accent; ctx.fillRect(X(x - 4), X(top), X(w + 8), X(6)); ctx.fillRect(X(x + 3), X(top), X(2), X(VIEW_H + 160)); ctx.fillRect(X(x + w - 5), X(top), X(2), X(VIEW_H + 160));
			if (q % 3 === 0) { const bx = x + 50; ctx.fillStyle = B.lit; poly(ctx, [X(bx), X(top + 10), X(bx + 22), X(top + 10), X(bx + 22), X(top + 70), X(bx + 11), X(top + 60), X(bx), X(top + 70)]); ctx.fillStyle = B.accent; ctx.fillRect(X(bx), X(top + 10), X(22), X(3)); }
		} else if (area === 'frost') {   // a frozen fall: a column of ice from roof to floor, and great icicles
			const w = 18 + q % 12, top = -oy * 0.4;
			ctx.fillStyle = B.mid; poly(ctx, [X(x), X(VIEW_H + 160), X(x + 2), X(top), X(x + w - 2), X(top), X(x + w), X(VIEW_H + 160)]);
			ctx.fillStyle = B.lit; ctx.fillRect(X(x + 4), X(top), X(2), X(VIEW_H + 160)); ctx.fillRect(X(x + w - 7), X(top), X(1), X(VIEW_H + 160));
			if (q % 2) for (let i = 0; i < 3; i++) { const ix = x + 40 + i * 18 + (q >>> (i + 2)) % 8, len = 30 + (q >>> (i * 3)) % 50; ctx.fillStyle = B.accent; poly(ctx, [X(ix - 5), X(top), X(ix + 5), X(top), X(ix), X(top + len)]); }
		} else if (area === 'clockwork') {   // the works: great gears meshed and turning, a shaft between them
			const top = -oy * 0.4, r = 26 + q % 16, gx = x + 30, gy = 90 + (q >>> 4) % 60 - oy * 0.4, a0 = time / 2600 * (q % 2 ? 1 : -1);
			ctx.fillStyle = B.mid; ctx.fillRect(X(x + 26), X(top), X(8), X(VIEW_H + 200));
			for (const [cx0, cy0, rr, dir] of [[gx, gy, r, 1], [gx + r * 1.7, gy + r * 0.9, r * 0.62, -1.6]]) {
				ctx.fillStyle = B.accent; ctx.beginPath();
				const teeth = Math.round(rr / 2.2);
				for (let t = 0; t < teeth * 2; t++) { const a = a0 * dir + t / (teeth * 2) * Math.PI * 2, e = t % 2 ? rr : rr + 5; ctx.lineTo(X(cx0 + Math.cos(a) * e), X(cy0 + Math.sin(a) * e)); }
				ctx.closePath(); ctx.fill();
				ctx.fillStyle = B.mid; ctx.beginPath(); ctx.arc(X(cx0), X(cy0), X(rr * 0.62), 0, Math.PI * 2); ctx.fill();
				ctx.fillStyle = B.accent; for (let i = 0; i < 4; i++) { const a = a0 * dir + i * Math.PI / 2; ctx.save(); ctx.translate(X(cx0), X(cy0)); ctx.rotate(a); ctx.fillRect(0, X(-2), X(rr * 0.62), X(4)); ctx.restore(); }
				ctx.fillStyle = B.lit; ctx.beginPath(); ctx.arc(X(cx0), X(cy0), X(rr * 0.18), 0, Math.PI * 2); ctx.fill();
			}
		} else if (area === 'crystal') {   // a mine: a timber frame, and a great crystal glowing beyond it
			const top = 30 - oy * 0.4;
			ctx.fillStyle = B.mid; ctx.fillRect(X(x), X(top), X(6), X(VIEW_H + 160)); ctx.fillRect(X(x + 60), X(top), X(6), X(VIEW_H + 160)); ctx.fillRect(X(x - 4), X(top), X(74), X(6));
			ctx.fillStyle = B.accent; poly(ctx, [X(x + 6), X(top + 6), X(x + 20), X(top + 6), X(x + 6), X(top + 20)]); poly(ctx, [X(x + 60), X(top + 6), X(x + 46), X(top + 6), X(x + 60), X(top + 20)]);
			if (q % 3 === 0) { const gx = x + 90, gy = 120 - oy * 0.4 + (q >>> 5) % 30, r = 16 + q % 10; ctx.globalAlpha = 0.6 + 0.4 * Math.sin(time / 1100 + slot); ctx.fillStyle = B.lit; poly(ctx, [X(gx), X(gy - r * 1.6), X(gx + r * 0.6), X(gy), X(gx), X(gy + r * 0.6), X(gx - r * 0.6), X(gy)]); ctx.globalAlpha = 1; }
		} else if (area === 'hollows') {   // a giant mushroom: a stem up from the floor, a broad cap, its gills glowing
			const sw = 10 + q % 8, top = 50 + q % 70 - oy * 0.4, r = 34 + q % 26;
			ctx.fillStyle = B.mid; poly(ctx, [X(x - sw * 0.4), X(VIEW_H + 160), X(x), X(top), X(x + sw), X(top), X(x + sw * 1.4), X(VIEW_H + 160)]);
			ctx.fillStyle = B.accent; poly(ctx, [X(x + sw / 2 - r), X(top + 6), X(x + sw / 2 - r * 0.7), X(top - r * 0.45), X(x + sw / 2), X(top - r * 0.6), X(x + sw / 2 + r * 0.7), X(top - r * 0.45), X(x + sw / 2 + r), X(top + 6)]);
			ctx.globalAlpha = 0.6 + 0.4 * Math.sin(time / 1300 + slot); ctx.fillStyle = B.lit; ctx.fillRect(X(x + sw / 2 - r * 0.9), X(top + 4), X(r * 1.8), X(2)); ctx.globalAlpha = 1;
		} else if (area === 'archive') {   // a tall shelf of books; a rune that breathes
			const w = 44, top = 24 - oy * 0.4;
			ctx.fillStyle = B.mid; ctx.fillRect(X(x), X(top), X(w), X(VIEW_H + 160));
			for (let row = 0; row < 8; row++) { const ry = top + 8 + row * 26; ctx.fillStyle = B.far; ctx.fillRect(X(x + 2), X(ry + 18), X(w - 4), X(3)); for (let b = 0; b < 6; b++) { const qb = hash(slot, row * 8 + b, salt); ctx.fillStyle = qb % 3 ? B.accent : B.mid; ctx.fillRect(X(x + 4 + b * 6.5), X(ry + 18 - (10 + qb % 7)), X(5), X(10 + qb % 7)); } }
			if (q % 3 === 0) { ctx.globalAlpha = 0.5 + 0.5 * Math.sin(time / 900 + slot); ctx.strokeStyle = B.lit; ctx.lineWidth = Math.max(1, k); ctx.beginPath(); const rx = x + w + 20, ry = 90 - oy * 0.4; ctx.moveTo(X(rx), X(ry)); ctx.lineTo(X(rx + 8), X(ry + 18)); ctx.lineTo(X(rx + 16), X(ry)); ctx.moveTo(X(rx + 3), X(ry + 9)); ctx.lineTo(X(rx + 13), X(ry + 9)); ctx.stroke(); ctx.globalAlpha = 1; }
		}
	}
}

/** Paints tiles tx0..tx1-1, ty0..ty1-1 of a layer into a chunk's canvas ((0, 0) = tile (tx0, ty0)'s corner). */
export function drawTiles(ctx, g, tx0, ty0, tx1, ty1, t, pal) {
	const u = t / 16;
	for (let ty = ty0; ty < ty1; ty++) for (let tx = tx0; tx < tx1; tx++) {
		const v = g.get(tx, ty), x = (tx - tx0) * t, y = (ty - ty0) * t, h = hash(tx, ty);
		if (v === 0 && !pal.plain) { overhang(ctx, g, tx, ty, x, y, t, u, pal); continue; }   // (an open tile: only what reaches into it)
		if (v === BELT_L || v === BELT_R) {   // (the Clockwork Depths, rules 27) a conveyor belt: a dark belt over rollers, in a brass frame (brass arrows: which way it runs)
			const D = DECOR.clockwork; ctx.fillStyle = D.iron; ctx.fillRect(x, y, t, t); ctx.fillStyle = D.belt; ctx.fillRect(x, y, t, 5 * u); ctx.fillStyle = D.beltLit; ctx.fillRect(x, y, t, u);
			const d = v === BELT_R ? 1 : -1; ctx.fillStyle = D.brass; for (const ax of [3, 10]) poly(ctx, [x + (ax + (d < 0 ? 3 : 0)) * u, y + 1.2 * u, x + (ax + (d < 0 ? 0 : 3)) * u, y + 2.6 * u, x + (ax + (d < 0 ? 3 : 0)) * u, y + 4 * u]);   // (which way it runs)
			ctx.fillStyle = D.brassDark; ctx.fillRect(x, y + 5 * u, t, 1.5 * u); for (const rx of [4, 12]) { ctx.fillStyle = D.ironLit; ctx.beginPath(); ctx.arc(x + rx * u, y + 10 * u, 2.5 * u, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = D.rivet; ctx.fillRect(x + (rx - 0.5) * u, y + 9.5 * u, u, u); }
			continue;
		}
		if (v === GATE || v === GATE_OPEN) {   // (rules 27) a clock gate: iron bars in a brass frame; open, the bars are drawn up into the roof
			const D = DECOR.clockwork, upper = g.get(tx, ty - 1) !== v, shut = v === GATE;
			ctx.fillStyle = D.brassDark; ctx.fillRect(x, y, 2 * u, t); ctx.fillRect(x + t - 2 * u, y, 2 * u, t);
			if (upper) { ctx.fillStyle = D.brass; ctx.fillRect(x, y, t, 2 * u); }
			if (shut) { ctx.fillStyle = D.iron; for (let i = 0; i < 4; i++) ctx.fillRect(x + (3 + i * 3) * u, y, 1.6 * u, t); ctx.fillStyle = D.ironLit; ctx.fillRect(x + 2 * u, y + (upper ? 6 : 8) * u, t - 4 * u, 1.4 * u); if (!upper) { ctx.fillStyle = D.ironLit; for (let i = 0; i < 4; i++) poly(ctx, [x + (3 + i * 3) * u, y + t - u, x + (3.8 + i * 3) * u, y + t, x + (4.6 + i * 3) * u, y + t - u]); } }
			else if (upper) { ctx.fillStyle = D.iron; for (let i = 0; i < 4; i++) ctx.fillRect(x + (3 + i * 3) * u, y + 2 * u, 1.6 * u, 3 * u); ctx.fillStyle = D.ironLit; for (let i = 0; i < 4; i++) poly(ctx, [x + (3 + i * 3) * u, y + 5 * u, x + (3.8 + i * 3) * u, y + 6 * u, x + (4.6 + i * 3) * u, y + 5 * u]); }
			continue;
		}
		if (v === LASER) {   // (the Mines, rules 24) a laser emitter: an iron housing in the rock, its red lens to the open side
			ctx.fillStyle = '#3a3d44'; ctx.fillRect(x, y, t, t); ctx.fillStyle = '#5a5f68'; ctx.fillRect(x + u, y + u, t - 2 * u, t - 2 * u);
			const right = !isSolid(g.get(tx + 1, ty)); ctx.fillStyle = '#7a1e22'; ctx.fillRect(right ? x + t - 4 * u : x, y + 5 * u, 4 * u, 6 * u); ctx.fillStyle = '#ff5a4a'; ctx.fillRect(right ? x + t - 3 * u : x + u, y + 6.5 * u, 2 * u, 3 * u);
			continue;
		}
		if (v === MIRROR_UP || v === MIRROR_DN) {   // (rules 24) a crystal mirror standing in the open: a prism, its face on the slant
			const D = DECOR.crystal, up = v === MIRROR_UP;
			ctx.fillStyle = D.gemDark; poly(ctx, up ? [x + 2 * u, y + t, x + t, y + 2 * u, x + t, y + t] : [x, y + 2 * u, x + t - 2 * u, y + t, x, y + t]);
			ctx.fillStyle = D.gemLit; ctx.lineWidth = Math.max(1, 1.2 * u); ctx.strokeStyle = D.gemLit; ctx.beginPath(); if (up) { ctx.moveTo(x + 2 * u, y + t); ctx.lineTo(x + t, y + 2 * u); } else { ctx.moveTo(x, y + 2 * u); ctx.lineTo(x + t - 2 * u, y + t); } ctx.stroke();
			continue;
		}
		if (v === ICE) {   // (the Frost, rules 21) ice: clear and blue, a bright skin, streaks; a lid over water is thin, the water showing through
			const D = DECOR.frost, lid = !isSolid(g.get(tx, ty + 1));
			ctx.fillStyle = lid ? 'rgba(127,178,208,0.75)' : D.iceDark; ctx.fillRect(x, y, t, lid ? 7 * u : t);
			ctx.fillStyle = D.ice; ctx.fillRect(x, y + u, t, (lid ? 4 : 5) * u);
			ctx.fillStyle = D.iceLit; ctx.fillRect(x, y, t, u); ctx.fillRect(x + (2 + h % 6) * u, y + 2 * u, 3 * u, 0.7 * u);
			ctx.strokeStyle = 'rgba(242,251,255,0.55)'; ctx.lineWidth = Math.max(1, 0.6 * u); ctx.beginPath(); ctx.moveTo(x + (h % 9) * u, y + (lid ? 6 : t / u - 2) * u); ctx.lineTo(x + (4 + h % 9) * u, y + 3 * u); ctx.stroke();
			continue;
		}
		if (v === CAP) {   // (the Hollows, rules 16) a bounce cap: a springy dome of a mushroom, spotted, set in the floor
			const D = DECOR.hollows;
			ctx.fillStyle = D.stem; ctx.fillRect(x + 4 * u, y + 7 * u, 8 * u, t - 7 * u);
			ctx.fillStyle = D.capDark; poly(ctx, [x - u, y + 8 * u, x + 2 * u, y + 2 * u, x + 8 * u, y, x + t - 2 * u, y + 2 * u, x + t + u, y + 8 * u]);
			ctx.fillStyle = D.cap; poly(ctx, [x + u, y + 6 * u, x + 3 * u, y + 2.5 * u, x + 8 * u, y + 1.2 * u, x + 12 * u, y + 3 * u, x + 10 * u, y + 5 * u]);
			ctx.fillStyle = D.capLit; for (const [px, py] of [[4, 4], [9, 2.5], [12, 5]]) ctx.fillRect(x + px * u, y + py * u, 1.5 * u, 1.2 * u);
			ctx.fillStyle = D.glow; ctx.fillRect(x, y + 8 * u, t, 0.8 * u);   // (its gills, lit: it is not rock)
			continue;
		}
		if (v === SPIKES) {   // danger is the sharpest, brightest thing on the screen
			for (let i = 0; i < 4; i++) { const sx = x + i * 4 * u, tall = (hash(tx, ty, i) % 3 + 9) * u; ctx.fillStyle = PAL.spikeDark; poly(ctx, [sx, y + t, sx + 2 * u, y + t - tall, sx + 4 * u, y + t]); ctx.fillStyle = PAL.spike; poly(ctx, [sx + u, y + t, sx + 2 * u, y + t - tall, sx + 2.6 * u, y + t]); }
			continue;
		}
		if (isSolid(v)) {
			const open = (dx, dy) => !isSolid(g.get(tx + dx, ty + dy));
			if (v === BORDER) {
				ctx.fillStyle = PAL.border; ctx.fillRect(x, y, t, t);
				ctx.fillStyle = PAL.borderLine; poly(ctx, [x, y + t, x + t * 0.5, y, x + t * 0.62, y, x + t * 0.12, y + t]);
				continue;
			}
			ctx.fillStyle = pal.rock[h % 3]; ctx.fillRect(x, y, t, t);
			// a facet or two inside the mass
			if (h % 5 < 2) { ctx.fillStyle = pal.rock[(h >>> 3) % 3]; const a = (h >>> 5) % 8 * u, b = (h >>> 9) % 8 * u; poly(ctx, [x + a, y, x + t, y + b, x + t, y + t, x + a + 3 * u, y + t]); }
			if (h % 7 === 0) { ctx.fillStyle = PAL.rockDeep; poly(ctx, [x + 4 * u, y + 5 * u, x + 11 * u, y + 7 * u, x + 6 * u, y + 12 * u]); }
			// edges that face open space: hard, bright, jagged
			if (open(0, -1)) {
				ctx.fillStyle = pal.lit; const j = 2 + (h >>> 4) % 3;
				poly(ctx, [x, y, x + t, y, x + t, y + (1 + (h >>> 7) % 3) * u, x + t * 0.6, y + j * u, x + t * 0.3, y + (1 + (h >>> 11) % 2) * u, x, y + j * u]);
				if (pal.top) { ctx.fillStyle = (h >>> 2) % 3 ? pal.topDark : pal.top; poly(ctx, [x, y, x + t, y, x + t * 0.8, y + 2 * u, x + t * 0.45, y + u, x + t * 0.2, y + 2 * u]); }
			}
			if (open(0, 1)) { ctx.fillStyle = PAL.rockDeep; poly(ctx, [x, y + t, x + t, y + t, x + t * 0.75, y + t - (2 + (h >>> 6) % 3) * u, x + t * 0.4, y + t - u, x + t * 0.2, y + t - 3 * u]); }
			if (open(-1, 0)) { ctx.fillStyle = pal.lit; poly(ctx, [x, y, x + (1 + (h >>> 8) % 2) * u, y + t * 0.35, x + u, y + t, x, y + t]); }
			if (open(1, 0)) { ctx.fillStyle = PAL.rockDeep; poly(ctx, [x + t, y, x + t - (1 + (h >>> 10) % 2) * u, y + t * 0.6, x + t - u, y + t, x + t, y + t]); }
			if (v === ROCK && !pal.plain) decorate(ctx, g, tx, ty, x, y, t, u, h, pal);
			if (v === ARROW_L || v === ARROW_R) {   // a face in the wall: two slit eyes, and a mouth on the side it shoots from
				const d = v === ARROW_R ? 1 : -1, mx = d > 0 ? x + t - 5 * u : x;
				ctx.fillStyle = '#0a0d10'; ctx.fillRect(x + 2 * u, y + 2 * u, t - 4 * u, t - 4 * u);
				ctx.fillStyle = PAL.stoneDark; ctx.fillRect(x + 3 * u, y + 3 * u, t - 6 * u, t - 6 * u);
				ctx.fillStyle = PAL.danger; poly(ctx, [x + 5 * u, y + 5 * u, x + 8 * u, y + 6 * u, x + 5 * u, y + 7 * u]); poly(ctx, [x + 11 * u, y + 5 * u, x + 8.5 * u, y + 6 * u, x + 11 * u, y + 7 * u]);
				ctx.fillStyle = '#05070a'; ctx.fillRect(mx, y + 9 * u, 5 * u, 4 * u);
			} else if (v === VENT) {   // a flame vent: an iron grate in its top
				ctx.fillStyle = PAL.iron; ctx.fillRect(x + 2 * u, y, t - 4 * u, 5 * u);
				ctx.fillStyle = '#ff8a2a'; for (let i = 0; i < 3; i++) ctx.fillRect(x + (4 + i * 3.5) * u, y + u, 1.5 * u, 3 * u);
			} else if (v === SLAB) {   // a slab: a dressed block, loose in the roof (a gap round it, a gold band)
				ctx.fillStyle = '#0c1013'; ctx.fillRect(x, y, u, t); ctx.fillRect(x + t - u, y, u, t);
				ctx.fillStyle = 'rgba(232,193,74,0.75)'; ctx.fillRect(x + u, y + t - 3 * u, t - 2 * u, 2 * u);
				ctx.fillStyle = PAL.danger; poly(ctx, [x + 5 * u, y + t - 6 * u, x + 11 * u, y + t - 6 * u, x + 8 * u, y + t - 3 * u]);
			} else if (v === PRESS) {   // a press: its housing, iron-banded
				ctx.fillStyle = PAL.iron; ctx.fillRect(x, y + 2 * u, t, t - 2 * u);
				ctx.fillStyle = PAL.ironLit; ctx.fillRect(x, y + t - 3 * u, t, 3 * u);
			} else if (v === GOLD) {   // a vein: bright shards in the rock
				for (let i = 0; i < 4; i++) { const hx = hash(tx, ty, 20 + i), gx = x + (2 + hx % 11) * u, gy = y + (2 + (hx >>> 5) % 11) * u; ctx.fillStyle = i % 2 ? PAL.gold : PAL.goldDark; poly(ctx, [gx, gy + 2 * u, gx + 2 * u, gy, gx + 3.5 * u, gy + 2.5 * u, gx + 1.5 * u, gy + 4 * u]); }
			} else if (v === CRUMBLE) {   // cracked through, paler than sound rock
				ctx.fillStyle = 'rgba(210,200,170,0.18)'; ctx.fillRect(x, y, t, t);
				ctx.strokeStyle = '#0c1013'; ctx.lineWidth = Math.max(1, u);
				ctx.beginPath(); ctx.moveTo(x + 3 * u, y); ctx.lineTo(x + 6 * u, y + 6 * u); ctx.lineTo(x + 4 * u, y + 11 * u); ctx.lineTo(x + 8 * u, y + t); ctx.moveTo(x + 11 * u, y); ctx.lineTo(x + 9 * u, y + 5 * u); ctx.lineTo(x + 13 * u, y + 10 * u); ctx.lineTo(x + 11 * u, y + t); ctx.stroke();
			}
		} else if (v === LADDER) {
			ctx.fillStyle = PAL.woodDark; ctx.fillRect(x + 3 * u, y, 2 * u, t); ctx.fillRect(x + 11 * u, y, 2 * u, t);
			ctx.fillStyle = PAL.wood; for (let k = 0; k < 2; k++) poly(ctx, [x + 3 * u, y + (3 + k * 8) * u, x + 13 * u, y + (2 + k * 8) * u, x + 13 * u, y + (4 + k * 8) * u, x + 3 * u, y + (5 + k * 8) * u]);
		} else if (v === VINE) {
			ctx.fillStyle = PAL.vine; const s = h % 2 ? 1 : -1;
			poly(ctx, [x + 7 * u, y, x + 9 * u, y, x + (9 + 2 * s) * u, y + 8 * u, x + 9 * u, y + t, x + 7 * u, y + t, x + (7 + 2 * s) * u, y + 8 * u]);
			ctx.fillStyle = PAL.leaf; poly(ctx, [x + 8 * u, y + 5 * u, x + (8 + 5 * s) * u, y + 3 * u, x + (8 + 4 * s) * u, y + 7 * u]);
			if (!isClimb(g.get(tx, ty + 1))) poly(ctx, [x + 6 * u, y + 12 * u, x + 10 * u, y + 12 * u, x + 8 * u, y + t]);
		} else if (v === ROPE) {
			ctx.fillStyle = PAL.rope; const sgn = (tx + ty) % 2 ? 1 : -1;
			poly(ctx, [x + 7 * u, y, x + 9 * u, y, x + (9 + sgn) * u, y + 8 * u, x + 9 * u, y + t, x + 7 * u, y + t, x + (7 + sgn) * u, y + 8 * u]);
			ctx.fillStyle = PAL.woodDark; ctx.fillRect(x + 6.5 * u, y + 7 * u, 3 * u, 2 * u);
		} else if (v === PLATFORM && pal.area === 'frost') {   // (rules 20) an ice shelf: clear blue, a bright top, a drip under it
			const D = DECOR.frost;
			ctx.fillStyle = D.iceDark; poly(ctx, [x, y, x + t, y, x + t, y + 3 * u, x + t * 0.6, y + 4.5 * u, x + t * 0.3, y + 3.5 * u, x, y + 3 * u]);
			ctx.fillStyle = D.ice; ctx.fillRect(x, y + 0.6 * u, t, 1.6 * u); ctx.fillStyle = D.iceLit; ctx.fillRect(x, y, t, 0.8 * u);
			if (h % 3 === 0) { ctx.fillStyle = D.iceDark; poly(ctx, [x + 7 * u, y + 4 * u, x + 9 * u, y + 4 * u, x + 8 * u, y + 7 * u]); }
		} else if (v === PLATFORM && pal.area === 'hollows') {   // (the Hollows: a shelf of fungus, ridged underneath, its rim lit)
			const D = DECOR.hollows, l = g.get(tx - 1, ty) === PLATFORM, r = g.get(tx + 1, ty) === PLATFORM;
			ctx.fillStyle = D.bracketDark; poly(ctx, [x, y + u, x + t, y + u, x + t, y + (r ? 4 : 2.5) * u, x + t * 0.5, y + 5.5 * u, x, y + (l ? 4 : 2.5) * u]);
			ctx.fillStyle = D.bracket; poly(ctx, [x, y, x + t, y, x + t, y + 2 * u, x, y + 2 * u]);
			ctx.fillStyle = D.glowDark; for (let i = 0; i < 4; i++) ctx.fillRect(x + (1.5 + i * 4) * u, y + 2.5 * u, Math.max(1, 0.6 * u), (1.5 + (h >>> i) % 2) * u);
			if (h % 5 === 0) { ctx.fillStyle = D.glow; ctx.fillRect(x + (h % 12 + 2) * u, y - 0.4 * u, 1.4 * u, 0.8 * u); }
		} else if (v === PLATFORM) {
			ctx.fillStyle = PAL.wood; poly(ctx, [x, y, x + t, y, x + t, y + 3 * u, x + t * 0.5, y + 4 * u, x, y + 3 * u]);
			ctx.fillStyle = PAL.woodDark; poly(ctx, [x + 2 * u, y + 3 * u, x + 5 * u, y + 3 * u, x + 3 * u, y + 8 * u]); poly(ctx, [x + 11 * u, y + 3 * u, x + 14 * u, y + 3 * u, x + 13 * u, y + 8 * u]);
		}
	}
}

/** How a phone is held, for the layout: 'up' (what you have goes in a strip under the view), 'side' (it stays on the view,
 *  clear of the buttons in the corner), or '' (a computer: as it always was). */
export const held = (touch) => (!touch ? '' : innerHeight > innerWidth ? 'up' : innerHeight <= 500 ? 'side' : '');
const STRIP = { w: 240, h: 56 };   // the strip, in its own units: as wide as the canvas
const CORNER = 156;                // page px the pause button, the bell and the gear take (the bell only for someone signed in)

export function makeRenderer(canvas) {
	const ctx = canvas.getContext('2d');
	let k = 1, caches = null, cacheOf = null, hold = '', cssK = 1, inset = 0;   // (inset: what a sideways phone's corner buttons take of the view's right edge)
	// (stage B polish, the renderer's own memory, never the game's: the camera's lookahead, eased; a landing's shake)
	const feel = { la: 0, lvl: -1, shake: 0, amp: 0, vy: new Map() };
	const lights = new LightMap(Math.ceil(VIEW_W / T) + 5, Math.ceil(VIEW_H / T) + 5);
	const shade = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(lights.w, lights.h) : Object.assign(document.createElement('canvas'), { width: lights.w, height: lights.h });
	const sctx = shade.getContext('2d'), simg = sctx.createImageData(lights.w, lights.h);
	const R = {
		scale: () => k,
		/** Nothing to show (the camp, between runs). */
		clear() { ctx.fillStyle = '#07090c'; ctx.fillRect(0, 0, canvas.width, canvas.height); },
		/** A whole-number scale that fits the 400 x 225 view into cssW x cssH at this pixel density. */
		resize(cssW, cssH, dpr, how = '') {
			hold = how; inset = 0;
			if (how) {   // a phone: the whole width (or height) is the view's, and upright a strip under it for what you have
				const tall = how === 'up' ? Math.round(STRIP.h * VIEW_W / STRIP.w) : 0;
				cssK = Math.min(cssW / VIEW_W, cssH / (VIEW_H + tall));
				const sharp = Math.max(1, Math.min(4, Math.ceil(cssK * (dpr || 1) - 0.2)));
				if (sharp !== k) { k = sharp; caches = null; }
				canvas.width = VIEW_W * k; canvas.height = (VIEW_H + tall) * k;
				canvas.style.width = Math.floor(VIEW_W * cssK) + 'px'; canvas.style.height = Math.floor((VIEW_H + tall) * cssK) + 'px';
				if (how === 'side') inset = Math.max(0, (CORNER - (cssW - VIEW_W * cssK) / 2) / cssK);
				return;
			}
			const want = Math.max(1, Math.floor(Math.min(cssW / VIEW_W, cssH / VIEW_H) * (dpr || 1)));
			if (want !== k || canvas.width !== VIEW_W * want) { k = want; canvas.width = VIEW_W * k; canvas.height = VIEW_H * k; caches = null; }
			const fit = Math.min(cssW / VIEW_W, cssH / VIEW_H);
			canvas.style.width = Math.floor(VIEW_W * fit) + 'px'; canvas.style.height = Math.floor(VIEW_H * fit) + 'px';
		},
		/** One frame. The view looks ahead of the adventurer (eased, drawing only: s.cam is put back after). */
		draw(s, o = {}) {
			const c0 = s.cam.x;
			s.cam.x = lookAhead(s, o, feel);
			try { R.frame(s, o); } finally { s.cam.x = c0; }
		},
		frame(s, o = {}) {
			const time = o.time || 0, t = T * k, g = s.grids[s.layer], p = s.p;
			if (!caches || cacheOf !== s.grids[0]) {
				cacheOf = s.grids[0];
				const mk = (grid, pal) => new ChunkCache({ grid, tile: t, drawChunk: (c, gr, a, b, c1, d, tt) => drawTiles(c, gr, a, b, c1, d, tt, pal) });
				const look = AREA_LOOK[s.lvl.area] || AREA_LOOK.roots;
				caches = [mk(s.grids[0], { ...look, area: s.lvl.area }), mk(s.grids[1], { rock: PAL.back, lit: PAL.backLit, top: null, area: s.lvl.area })];
			}
			const blast = o.calm ? null : s.fx.find((e) => e.k === 'boom' && e.layer === s.layer && e.t > 8) || s.fx.find((e) => e.k === 'thud' && e.layer === s.layer && e.t > 16);
			const amp = Math.max(blast ? (blast.k === 'boom' ? 3 : 1) * k : 0, o.calm ? 0 : landShake(s, feel) * k);   // (and a heavy landing, by its weight)
			const camX = s.cam.x * k + Math.round(Math.sin(time / 13) * amp), camY = s.cam.y * k + Math.round(Math.cos(time / 9) * amp), W = canvas.width, H = VIEW_H * k;
			// ---- the backdrop: the area's far cave and what stands in it, slower than the level (backdrop())
			drawBackdrop(ctx, s, k, time, W, H);
			// ---- the level
			caches[s.layer].draw(ctx, camX, camY, W, H);
			if (s.layer === 1) depthShade(ctx, g, t, camX, camY, W, H);
			if (s.layer === 0 && s.mould) for (const key of s.mould.at) {   // (rules 17) creeping mould: a fuzzy crust on the floor, tendrils reaching up, breathing
				const [mx, my] = key.split(',').map(Number), px = mx * t - camX, py = (my + 1) * t - camY, u = k, hh = hash(mx, my, 7);
				if (px < -t || px > W || py < -t || py > H + t) continue;
				ctx.fillStyle = '#6f7d4c'; poly(ctx, [px, py, px, py - 3 * u, px + 3 * u, py - 5 * u, px + 8 * u, py - 4 * u, px + 12 * u, py - 6 * u, px + t, py - 3.5 * u, px + t, py]);
				ctx.fillStyle = '#a9b878'; poly(ctx, [px + u, py - 3 * u, px + 3 * u, py - 4.5 * u, px + 8 * u, py - 3.5 * u, px + 12 * u, py - 5 * u, px + 14 * u, py - 3.5 * u, px + 8 * u, py - 2.5 * u]);
				ctx.fillStyle = '#d4e09a'; for (let i = 0; i < 6; i++) { const fx0 = px + (1 + ((hh >>> (i * 3)) % 14)) * u, tall = (2.5 + ((hh >>> (i * 2 + 1)) % 3) + Math.sin(time / 400 + i + mx) * 0.8) * u; ctx.fillRect(fx0, py - 4 * u - tall, Math.max(1, 0.8 * u), tall); ctx.fillRect(fx0 - 0.5 * u, py - 4 * u - tall, 1.6 * u, 1.2 * u); }
				ctx.fillStyle = 'rgba(214,230,150,' + (0.35 + 0.25 * Math.sin(time / 600 + mx * 1.7)) + ')'; ctx.fillRect(px + (4 + hh % 7) * u, py - 5 * u, u, u);
			}   // (the back layer: its rooms and passages stand out of the rock)
			// ---- doors
			const door = (d, col, big) => {
				const x = d.x * t - camX, y = d.y * t - camY, u = k, hgt = big ? 26 : 22, w = big ? 16 : 12;
				const cx = x + t / 2, base = y + t;
				ctx.fillStyle = big ? '#2a2410' : '#05070a'; poly(ctx, [cx - w * u / 2, base, cx - w * u / 2, base - (hgt - 7) * u, cx, base - hgt * u, cx + w * u / 2, base - (hgt - 7) * u, cx + w * u / 2, base]);
				ctx.strokeStyle = col; ctx.lineWidth = Math.max(2, u * 1.5); ctx.globalAlpha = 0.8 + 0.2 * Math.sin(time / 420 + d.x);
				ctx.beginPath(); ctx.moveTo(cx - w * u / 2, base); ctx.lineTo(cx - w * u / 2, base - (hgt - 7) * u); ctx.lineTo(cx, base - hgt * u); ctx.lineTo(cx + w * u / 2, base - (hgt - 7) * u); ctx.lineTo(cx + w * u / 2, base); ctx.stroke();
				ctx.globalAlpha = 1;
			};
			if (s.layer === 0) {
				door(s.lvl.entrance, PAL.textDim, false); door(s.lvl.exit, s.lvl.exit2 ? (AREA_LOOK[s.lvl.exit2.main] || AREA_LOOK.cisterns).top : PAL.exit, true);   // (two ways down: each door in the colour of where it goes)
				if (s.lvl.exit2) door(s.lvl.exit2, (AREA_LOOK[s.lvl.exit2.to === 'deeper' ? 'hollows' : s.lvl.exit2.to] || AREA_LOOK.forge).top, true);   // the other way down (from the Gearmaw's hall: deeper)
				if (s.lvl.seal) {   // the sealed door (secret.js): the idol's shape is cut in it
					const held = s.things.find((th) => th.id === s.p.hold), open = !!held && held.k === 'idol' && held.var === 1;
					door(s.lvl.seal, open ? AREA_LOOK.archive.top : '#4a4458', true);
					const sx = (s.lvl.seal.x * T + 8) * k - camX, sy = (s.lvl.seal.y * T + 16) * k - camY;
					ctx.fillStyle = open ? AREA_LOOK.archive.top : '#3a3548'; poly(ctx, [sx - 3 * k, sy - 5 * k, sx - 3 * k, sy - 12 * k, sx, sy - 15 * k, sx + 3 * k, sy - 12 * k, sx + 3 * k, sy - 5 * k]);
				}
			}
			for (const d of s.lvl.doors) door(d, PAL.door, false);
			HOSTILE = s.guild.hostile;
			if (s.layer === 0 && s.drops.x.length) {   // water and magma
				// (stage B: a pool is drawn as a body, from the drops counted in each tile: filled to its level, darker the deeper,
				// a surface that shimmers (water) or bubbles (magma). Drops not in a pool -- falls, spray, a stream -- stay small
				// hard squares.)
				const pooled = liquidBodies(ctx, s, k, camX, camY, time, W, H);
				const d = s.drops, sz = 4.6 * k, x0 = camX - sz, y0 = camY - sz, x1 = camX + W, y1 = camY + H, TS_ = T * 256, LW = s.lvl.w;
				for (let pass = 0; pass < 2; pass++) {
					ctx.fillStyle = pass ? (Math.floor(time / 140) % 2 ? '#ff8a2a' : '#ffa53a') : 'rgba(90,200,235,0.72)';
					for (let i = 0; i < d.x.length; i++) {
						if (d.k[i] !== pass) continue; const dx = d.x[i] / 256 * k, dy = d.y[i] / 256 * k; if (dx < x0 || dy < y0 || dx > x1 || dy > y1) continue;
						if (pooled && pooled[Math.floor(d.y[i] / TS_) * LW + Math.floor(d.x[i] / TS_)] === pass + 1) continue;   // (in a pool: drawn as its body)
						ctx.fillRect(dx - camX - sz / 2, dy - camY - sz / 2, sz, sz);
					}
				}
			}
			if (s.layer === 0 && s.lvl.currents && s.lvl.currents.length && s.wetW) {   // a current: pale marks running its way through the water
				const tk = T * k, slide = (time / 9) % T;
				ctx.fillStyle = 'rgba(225,250,255,0.6)';
				for (const c of s.lvl.currents) for (let ty = c.y0; ty <= c.y1; ty++) for (let tx = c.x0; tx <= c.x1; tx++) {
					if (s.wetW[ty * s.lvl.w + tx] < 5) continue;
					const px = tx * tk - camX, py = ty * tk - camY;
					if (px < -tk || py < -tk || px > W || py > H) continue;
					const off = ((c.dir > 0 ? slide : T - slide) + (ty % 2) * 8) % T, y = py + (5 + (tx % 2) * 6) * k, x = px + off * k, tip = c.dir * 3 * k;
					poly(ctx, [x, y - 2 * k, x + tip, y, x, y + 2 * k, x - c.dir * k, y]);
				}
			}
			for (const q of s.quakes) {   // the roof is about to let go here
				ctx.fillStyle = PAL.stone;
				for (let i = 0; i < 6; i++) { const hx = hash(q.x, i, q.t >> 2); ctx.fillRect((q.x * T + 2 + hx % 12) * k - camX, (2 * T + 6 + (hx >>> 4) % 26 + (34 - q.t)) * k - camY, k * 1.4, k * 1.4); }
			}
			if (s.lvl.shrine && s.layer === 0) {   // the altar: a slab on two stones, a rune that breathes
				const ax = s.lvl.shrine.x * t - camX, ay = s.lvl.shrine.y * t - camY, u = k;
				ctx.fillStyle = PAL.stoneDark; ctx.fillRect(ax + 1 * u, ay + 10 * u, 4 * u, 6 * u); ctx.fillRect(ax + 11 * u, ay + 10 * u, 4 * u, 6 * u);
				ctx.fillStyle = PAL.stone; poly(ctx, [ax - 2 * u, ay + 10 * u, ax, ay + 7 * u, ax + 16 * u, ay + 7 * u, ax + 18 * u, ay + 10 * u]);
				ctx.globalAlpha = 0.55 + 0.35 * Math.sin(time / 500); ctx.fillStyle = PAL.curse; poly(ctx, [ax + 8 * u, ay - 4 * u, ax + 11 * u, ay + 1 * u, ax + 8 * u, ay + 5 * u, ax + 5 * u, ay + 1 * u]); ctx.globalAlpha = 1;
			}
			if (s.layer === 0 && s.lvl.machines) {   // the Forge's machinery
				for (const v of s.lvl.machines.vents) {
					if (g.get(v.x, v.y) !== VENT) continue;
					const ph = ventPhase(s, v), vx = (v.x * T + 8) * k - camX, vy = v.y * T * k - camY;
					if (ph === 'warn') { ctx.fillStyle = Math.floor(time / 70) % 2 ? PAL.fireHot : PAL.fire; ctx.fillRect(vx - 5 * k, vy - 2 * k, 10 * k, 2 * k); }
					else if (ph === 'on') { let n = 0; while (n < FG.FLAME && !isSolid(g.get(v.x, v.y - 1 - n))) n++; for (let i = 0; i < n; i++) flame(ctx, vx, vy - i * T * k, k * (1.5 - i * 0.3), time + v.x * 31 + i * 200); }
				}
				for (const v of s.lvl.machines.presses) {
					if (g.get(v.x, v.y) !== PRESS) continue;
					const ph = pressPhase(s, v), n = pressReach(g, v), px0 = v.x * T * k - camX, py0 = (v.y + 1) * T * k - camY;
					const drop = ph === 'down' ? n * T * k : ph === 'warn' ? Math.round(Math.abs(Math.sin(time / 28)) * 2 * k) : 0;
					ctx.fillStyle = PAL.stoneDark; ctx.fillRect(px0 + 6 * k, py0, 4 * k, drop);
					ctx.fillStyle = PAL.iron; ctx.fillRect(px0 + k, py0 + drop - (ph === 'down' ? 7 * k : 0), 14 * k, 7 * k);
					ctx.fillStyle = ph === 'up' ? PAL.ironLit : PAL.danger; ctx.fillRect(px0 + k, py0 + drop + (ph === 'down' ? -2 * k : 5 * k), 14 * k, 2 * k);
				}
			}
			for (const tr of s.traps) if (tr.l === s.layer && tr.armed) {   // an armed trap: the arrow's tip in its mouth
				const ax = (tr.dir > 0 ? tr.x * T + 14 : tr.x * T + 2) * k - camX, ay = (tr.y * T + 11) * k - camY;
				ctx.fillStyle = PAL.spike; poly(ctx, [ax, ay - 1.5 * k, ax + tr.dir * 4 * k, ay, ax, ay + 1.5 * k]);
			}
			for (const c of s.crumbles) if (c.l === s.layer) {   // going: it shakes
				const jx = Math.round(Math.sin(time / 17 + c.x) * 1.5 * k), jy = Math.round(Math.cos(time / 13) * k);
				ctx.strokeStyle = PAL.exit; ctx.lineWidth = Math.max(1, k); ctx.strokeRect(c.x * t - camX + jx, c.y * t - camY + jy, t, t);
			}
			// ---- things (what is carried is drawn over the adventurer), fire, the sword's arc
			for (const th of s.things) if (th.layer === s.layer && th.held !== 1 && !(th.held === 2 && th.k === 'cart')) drawThing(ctx, th, k, camX, camY, time);   // (the strider you ride is under you)
			// (a team, team.js: the others on this layer, behind you)
			if (s.mates) for (const m of s.mates) if (!m.out && m.layer === s.layer) { ctx.globalAlpha = m.p.inv > 0 && Math.floor(time / 70) % 2 ? 0.35 : 1; drawPlayer(ctx, m.p, k, camX, camY, time, m.char, thrownBy(s, m.p)); }
			ctx.globalAlpha = 1;
			if (p.inv > 0 && s.phase === 'play' && Math.floor(time / 70) % 2) ctx.globalAlpha = 0.35;   // blinking: just hit
			drawPlayer(ctx, p, k, camX, camY, time, s.char, thrownBy(s, p));
			ctx.globalAlpha = 1;
			for (const th of s.things) if (th.layer === s.layer && (th.held === 1 || (th.held === 2 && th.k === 'cart'))) drawThing(ctx, th, k, camX, camY, time);   // (a ridden cart over its rider: they sit in it)
			for (const fr of s.fires) if (fr.l === s.layer) flame(ctx, (fr.x * T + 8) * k - camX, (fr.y * T + 15) * k - camY, k * 1.1, time + fr.x * 97);
			if (s.layer === 0) for (const tc of s.lvl.torches || []) { ctx.fillStyle = PAL.textDim; ctx.fillRect((tc.x * T + 7) * k - camX, (tc.y * T + 9) * k - camY, 2 * k, 6 * k); flame(ctx, (tc.x * T + 8) * k - camX, (tc.y * T + 10) * k - camY, k * 0.7, time + tc.x * 131); }   // (a dark level's torches: a stick and its flame)
			TAGS.length = 0;
			for (const th of s.things) if (th.layer === s.layer && th.k === 'item' && th.shop && !th.paid) TAGS.push({ x: th.x / 256 + 5 - s.cam.x, y: th.y / 256 - 7 - s.cam.y, text: String(th.price), ok: p.gold >= th.price });
			for (const e of s.fx) if (e.layer === s.layer) drawFx(ctx, e, k, camX, camY);
			if (s.works && s.layer === 0) {   // (rules 27) the saw blades on their tracks, spinning
				const D = DECOR.clockwork;
				for (const q of s.works.saws) {
					const c = sawAt(s, q), cx0 = c.x / 256 * k - camX, cy0 = c.y / 256 * k - camY, r = WK.SAW_R * k, a0 = time / 60;
					ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect((q.x0 * T + 8) * k - camX, cy0 - 0.5 * k, (q.x1 - q.x0) * T * k, k);
					ctx.save(); ctx.beginPath(); ctx.rect(cx0 - 3 * r, cy0 - 3 * r, 6 * r, 3 * r); ctx.clip();   // (half sunk in the floor)
					ctx.fillStyle = '#c9ccd4'; ctx.beginPath(); for (let i = 0; i < 16; i++) { const a = a0 + i / 16 * Math.PI * 2, e = i % 2 ? r : r + 1.6 * k; ctx.lineTo(cx0 + Math.cos(a) * e, cy0 + Math.sin(a) * e); } ctx.closePath(); ctx.fill();
					ctx.fillStyle = '#8a8e98'; ctx.beginPath(); ctx.arc(cx0, cy0, r * 0.55, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = D.brass; ctx.beginPath(); ctx.arc(cx0, cy0, r * 0.22, 0, Math.PI * 2); ctx.fill(); ctx.restore();
				}
			}
			if (s.mines && s.mines.rails && s.layer === 0) for (const r of s.mines.rails) {   // (rules 25) a rail along the floor: sleepers, two iron lines
				const y0 = (r.y + 1) * T * k - camY, xa = r.x0 * T * k - camX, xb = (r.x1 + 1) * T * k - camX;
				if (xb < 0 || xa > W || y0 < 0 || y0 > H + T * k) continue;
				ctx.fillStyle = '#5a3f28'; for (let x = r.x0 * T; x < (r.x1 + 1) * T; x += 5) ctx.fillRect(x * k - camX, y0 - 1.5 * k, 2.5 * k, 1.5 * k);
				ctx.fillStyle = '#b8bed0'; ctx.fillRect(xa, y0 - 3 * k, xb - xa, 1.2 * k); ctx.fillStyle = '#6b7080'; ctx.fillRect(xa, y0 - 1.8 * k, xb - xa, 0.8 * k);
			}
			if (s.mines && s.layer === 0) for (const L of s.mines.lasers) {   // (rules 24) a laser's beam: a flicker of warning, then the beam, mirror to mirror
				const b = beamOfDraw(s, L); if (!b || !b.tiles.length) continue;
				const pts = [[L.x, L.y], ...b.tiles.map((q) => [q.x, q.y])];
				ctx.lineCap = 'round';
				for (const [col, wd] of b.state === 'on' ? [['rgba(255,90,74,0.35)', 5], ['#ff5a4a', 2], ['#fff0e8', 0.8]] : [['rgba(255,90,74,' + (Math.floor(time / 60) % 2 ? 0.55 : 0.15) + ')', 0.8]]) {
					ctx.strokeStyle = col; ctx.lineWidth = Math.max(1, wd * k); ctx.beginPath();
					pts.forEach(([px, py], i) => { const sx = (px * T + 8) * k - camX, sy = (py * T + 8) * k - camY; if (i) ctx.lineTo(sx, sy); else ctx.moveTo(sx, sy); });
					ctx.stroke();
				}
			}
			if (s.spores) for (const c of s.spores) if (c.l === s.layer) {   // (rules 16) a cloud of spores: soft blobs that drift and thin away
				const cx = c.x / 256 * k - camX, cy = c.y / 256 * k - camY, fade = Math.min(1, c.t / 40);
				for (let i = 0; i < 9; i++) { const ang = i * 0.7 + time / 900, r = (6 + (i % 3) * 6) * k, bx = cx + Math.cos(ang) * r, by = cy + Math.sin(ang * 1.3) * r * 0.6; ctx.fillStyle = 'rgba(200,222,140,' + (0.16 * fade) + ')'; ctx.beginPath(); ctx.arc(bx, by, (8 + (i % 4) * 2) * k, 0, Math.PI * 2); ctx.fill(); }
			}
			motes(ctx, s, k, time, false);   // (what the light shows in the air: dust, drips; the shade darkens them away from it)
			// ---- light: the lantern, the doors' glow; everything else falls to dusk (on a pitch dark level, to black)
			const lx0 = Math.floor(s.cam.x / T) - 2, ly0 = Math.floor(s.cam.y / T) - 2;
			const src = [{ x: Math.floor((p.x / 256 + 5) / T), y: Math.floor((p.y / 256 + 8) / T), level: 255, c: GLOW.lantern }];
			if (s.mates) for (const m of s.mates) if (!m.out && m.layer === s.layer) src.push({ x: Math.floor((m.p.x / 256 + 5) / T), y: Math.floor((m.p.y / 256 + 8) / T), level: 255, c: GLOW.lantern });   // their lanterns
			if (s.layer === 0) src.push({ x: s.lvl.exit.x, y: s.lvl.exit.y, level: 170, c: GLOW.exit }, { x: s.lvl.entrance.x, y: s.lvl.entrance.y, level: 110, c: GLOW.entrance });
			for (const d of s.lvl.doors) src.push({ x: d.x, y: d.y, level: 140, c: GLOW.door });
			for (const fr of s.fires) if (fr.l === s.layer) src.push({ x: fr.x, y: fr.y, level: 215, c: GLOW.fire });
			if (s.layer === 0 && s.lvl.machines) for (const v of s.lvl.machines.vents) if (ventPhase(s, v) === 'on') src.push({ x: v.x, y: v.y - 1, level: 220, c: GLOW.fire });
			for (const th of s.things) if (th.k === 'miner' && !th.gone && !th.dead && th.layer === s.layer) src.push({ x: Math.floor((th.x + 2560) / 4096), y: Math.floor((th.y + 2048) / 4096), level: 110, c: GLOW.lantern });   // (rules 26) a lost miner's lantern
			if (s.mines && s.layer === 0) for (const L of s.mines.lasers) { const b = beamOfDraw(s, L); if (b && b.state === 'on') for (let i = 0; i < b.tiles.length; i += 3) src.push({ x: b.tiles[i].x, y: b.tiles[i].y, level: 160, c: GLOW.fire }); }   // (a beam lights the mines)
			if (s.layer === 0 && s.lvl.exit2) src.push({ x: s.lvl.exit2.x, y: s.lvl.exit2.y, level: 170, c: s.lvl.exit2.to === 'deeper' ? GLOW.spore : GLOW.fire });
			if (s.lvl.area === 'hollows') {   // (the Hollows: the glowing caps light the cave around them)
				const tx0 = Math.max(0, Math.floor(s.cam.x / T) - 2), ty0 = Math.max(0, Math.floor(s.cam.y / T) - 2), tx1 = Math.min(s.lvl.w - 1, tx0 + Math.ceil(VIEW_W / T) + 4), ty1 = Math.min(s.lvl.h - 1, ty0 + Math.ceil(VIEW_H / T) + 4);
				for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) if (glowCapAt(g, tx, ty)) src.push({ x: tx, y: ty, level: 150, c: GLOW.spore });
			}
			for (const th of s.things) if (th.layer === s.layer && !th.gone && ((th.k === 'ember' && !th.dead) || th.k === 'wisp' || th.k === 'relic' || (th.k === 'idol' && th.var === 1))) src.push({ x: Math.floor(th.x / 256 / T), y: Math.floor(th.y / 256 / T), level: th.k === 'relic' ? 190 : 150, c: th.k === 'ember' ? GLOW.fire : th.k === 'idol' ? GLOW.exit : GLOW.spirit });
			if (s.layer === 0) for (let i = 0; i < s.drops.k.length; i += 24) if (s.drops.k[i]) src.push({ x: Math.floor(s.drops.x[i] / 256 / T), y: Math.floor(s.drops.y[i] / 256 / T), level: 190, c: GLOW.magma });   // magma glows
			for (const th of s.things) if (th.layer === s.layer && (th.fire > 0 || th.fuse > 0)) src.push({ x: Math.floor(th.x / 256 / T), y: Math.floor(th.y / 256 / T), level: th.fire > 0 ? 200 : 120, c: GLOW.fire });
			for (const e of s.fx) if (e.layer === s.layer && e.k === 'boom') src.push({ x: Math.floor(e.x / 256 / T), y: Math.floor(e.y / 256 / T), level: 255, c: GLOW.boom });
			const dark = s.layer === 0 && s.lvl.feature === 'pitch dark';   // (a feeling, rules 11: the light low; its torches burn)
			if (dark) for (const tc of s.lvl.torches || []) src.push({ x: tc.x, y: tc.y, level: 200, c: GLOW.torch });
			lights.compute(lx0, ly0, (x, y) => isSolid(g.get(x, y)), src, { fall: dark ? 22 : 15, wallFall: 60, ambient: dark ? 10 : 125 });
			const px = simg.data;
			for (let i = 0; i < lights.v.length; i++) { px[i * 4] = 4; px[i * 4 + 1] = 6; px[i * 4 + 2] = 9; px[i * 4 + 3] = Math.max(0, 242 - lights.v[i] * 1.25); }
			sctx.putImageData(simg, 0, 0);
			ctx.imageSmoothingEnabled = true;
			ctx.drawImage(shade, (lx0 * T - s.cam.x - T / 2) * k, (ly0 * T - s.cam.y - T / 2) * k, lights.w * t, lights.h * t);
			ctx.imageSmoothingEnabled = false;
			if (!dark) {   // (the rock's own colours are near black: the picture laid over itself lifts its darks and leaves the lit things their colour; owner, 2027-01-01)
				ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.drawImage(canvas, 0, 0, W, H, 0, 0, W, H);
				ctx.fillStyle = 'rgb(7,10,13)'; ctx.fillRect(0, 0, W, H); ctx.restore();
			}
			glows(ctx, src, s, k, time, W, H);   // (coloured light, over the shade: stage B)
			motes(ctx, s, k, time, true);                     // (what glows in the air: embers, spores, motes)
			// ---- the Hollowing: from 2:30 the edges of the view darken; from 3:00 the shade is here
			if (s.t >= HARM.WARN && s.phase !== 'won') {
				const a = Math.min(1, (s.t - HARM.WARN) / (HARM.HOLLOW - HARM.WARN)) * (0.75 + 0.15 * Math.sin(time / 300));
				const gr = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.28, W / 2, H / 2, Math.max(W, H) * 0.62);
				gr.addColorStop(0, 'rgba(20,6,34,0)'); gr.addColorStop(1, 'rgba(20,6,34,' + a.toFixed(3) + ')');
				ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
			}
			if (s.shade) {
				const sx = s.shade.x / 256 * k - camX, sy = s.shade.y / 256 * k - camY, r = s.shade.r * k, n = 14;
				const blob = (rad, col, spin) => { ctx.fillStyle = col; const pts = []; for (let i = 0; i < n; i++) { const ang = i * Math.PI * 2 / n + spin, rr = rad * (0.78 + 0.22 * Math.sin(time / 210 + i * 2.3)); pts.push(sx + Math.cos(ang) * rr, sy + Math.sin(ang) * rr); } poly(ctx, pts); };
				ctx.globalAlpha = 0.5; blob(r * 1.5, PAL.shadeRim, time / 2400); ctx.globalAlpha = 1;
				blob(r * 1.18, '#16081f', -time / 1900); blob(r, PAL.shade, time / 3100);
			}
			// ---- stepping through a layer door: the view closes and opens
			if (s.lock > 0) { const a = 1 - Math.abs(s.lock - DOOR_TICKS / 2) / (DOOR_TICKS / 2); ctx.fillStyle = `rgba(3,4,6,${Math.min(1, a * 1.25)})`; ctx.fillRect(0, 0, W, H); }
			// ---- words: the level's title card, the prompt at a door, the end
			let least = hold ? 11 / cssK : 0;   // (on a phone no words are under 11 px on the page)
			const words = (str, x, y, size, col, align) => { size = Math.max(size, least); ctx.font = font(size * k); ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillText(str, x * k + k, y * k + k); ctx.fillStyle = col; ctx.fillText(str, x * k, y * k); };
			for (const tg of TAGS) words(tg.text, tg.x, tg.y, 8, tg.ok ? PAL.gold : PAL.textDim);
			for (const e of s.fx) if (e.layer === s.layer && FX_TEXT[e.k]) { const a = Math.min(1, e.t / 20); ctx.globalAlpha = a; words(FX_TEXT[e.k](e), e.x / 256 + 5 - s.cam.x, e.y / 256 - 14 - (1 - a) * 8 - s.cam.y, e.k === 'alarm' ? 13 : 9, e.k === 'alarm' || e.k === 'cant' ? PAL.danger : PAL.gold); ctx.globalAlpha = 1; }
			// what you have, and the clock: on the view (a computer, a phone held sideways), or in the strip under an upright one
			const strip = hold === 'up', right = VIEW_W - inset, at = strip ? { place: 47, hearts: 5, time: 11, air: 17, gold: 29, back: [110, 47], right: 240, bombs: 29, walk: 47 }
				: { place: 10, hearts: 20, time: 24, air: 50, gold: 40, back: [8, 54], right, bombs: 12, walk: 36 };
			at.teeth = strip ? VIEW_W / 2 : Math.min(VIEW_W / 2, right - 136);
			if (s.boss && !s.boss.dead) {   // its health: 12 teeth
				const b = s.things.find((t) => t.k === 'gearmaw'), n = 12, bw = 8;
				if (b) for (let i = 0; i < n; i++) { const bx = (at.teeth - n * bw / 2 + i * bw) * k, by = 10 * k; ctx.fillStyle = i < b.hp ? (b.hp <= 6 ? PAL.danger : PAL.brass) : PAL.heartEmpty; poly(ctx, [bx + k, by, bx + (bw - 1) * k, by, bx + (bw - 2) * k, by + 7 * k, bx + 2 * k, by + 7 * k]); }
			}
			if (strip) { ctx.fillStyle = '#1d242c'; ctx.fillRect(0, H, W, canvas.height - H); ctx.save(); ctx.translate(0, H); ctx.scale(VIEW_W / STRIP.w, VIEW_W / STRIP.w); least = 0; }
			words(place(s), 8, at.place, 10, PAL.textDim, 'left');
			for (let i = 0; i < Math.max(HARM.HEARTS, p.hp); i++) {   // hearts: angular, like everything else
				const hx = (9 + i * 13) * k, hy = at.hearts * k; ctx.fillStyle = i < p.hp ? PAL.heart : PAL.heartEmpty;
				poly(ctx, [hx, hy + 3 * k, hx + 3 * k, hy, hx + 5.5 * k, hy + 2.5 * k, hx + 8 * k, hy, hx + 11 * k, hy + 3 * k, hx + 5.5 * k, hy + 10 * k]);
			}
			if (p.ward) {   // the Seal's ward (secret.js): a violet diamond after the hearts
				const hx = (9 + Math.max(HARM.HEARTS, p.hp) * 13 + 5) * k, hy = at.hearts * k; ctx.fillStyle = '#b48cff';
				poly(ctx, [hx, hy, hx + 5 * k, hy + 5 * k, hx, hy + 10 * k, hx - 5 * k, hy + 5 * k]);
			}
			{
				const sec = Math.floor(s.t / 60), late = s.t >= HARM.WARN;
				words(Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'), at.right - 8, at.time, strip ? 11 : 9, late ? PAL.danger : strip ? PAL.text : PAL.textDim, 'right');
			}
			if (p.air < 600) {   // breath, while it is not full
				ctx.fillStyle = PAL.heartEmpty; ctx.fillRect(9 * k, at.air * k, 50 * k, 4 * k);
				ctx.fillStyle = p.air < 150 ? PAL.danger : '#5ac8eb'; ctx.fillRect(9 * k, at.air * k, Math.round(50 * p.air / 600) * k, 4 * k);
			}
			{   // gold (the score), and what ails you
				const gx = 9 * k, gy = (at.gold - 5) * k;
				ctx.fillStyle = PAL.gold; poly(ctx, [gx, gy + 4 * k, gx + 4 * k, gy, gx + 8 * k, gy + 4 * k, gx + 4 * k, gy + 8 * k]);
				words(p.gold.toLocaleString('en'), 21, at.gold, 10, PAL.gold, 'left');
				let ix = 9 + Math.max(HARM.HEARTS, p.hp) * 13 + 4;
				if (p.curse) { ctx.fillStyle = PAL.curse; const cx0 = ix * k, cy0 = at.hearts * k; poly(ctx, [cx0 + 4 * k, cy0, cx0 + 8 * k, cy0 + 5 * k, cx0 + 4 * k, cy0 + 10 * k, cx0, cy0 + 5 * k]); if (p.curse === 2) poly(ctx, [cx0 + 10 * k, cy0, cx0 + 14 * k, cy0 + 5 * k, cx0 + 10 * k, cy0 + 10 * k, cx0 + 6 * k, cy0 + 5 * k]); ix += p.curse === 2 ? 18 : 12; }
				if (p.poison) { ctx.fillStyle = PAL.poison; const cx0 = ix * k, cy0 = at.hearts * k; poly(ctx, [cx0 + 4 * k, cy0, cx0 + 8 * k, cy0 + 6 * k, cx0 + 4 * k, cy0 + 10 * k, cx0, cy0 + 6 * k]); }
			}
			if (s.layer === 1) words('behind the level', at.back[0], at.back[1], 9, PAL.door, 'left');
			{
				const hx = (at.right - 78) * k, hy = (at.bombs - 6) * k;
				ctx.fillStyle = hold ? '#8b95a5' : PAL.iron; poly(ctx, [hx + 5 * k, hy, hx + 10 * k, hy + 5 * k, hx + 5 * k, hy + 10 * k, hx, hy + 5 * k]);
				ctx.fillStyle = PAL.spark; ctx.fillRect(hx + 6 * k, hy - 2 * k, 2 * k, 2 * k);
				words('x' + p.bombs, at.right - 65, at.bombs, 10, p.bombs ? PAL.text : PAL.textDim, 'left');
				ctx.strokeStyle = PAL.rope; ctx.lineWidth = 2 * k; ctx.beginPath(); ctx.moveTo(hx + 38 * k, hy); ctx.lineTo(hx + 42 * k, hy + 4 * k); ctx.lineTo(hx + 38 * k, hy + 7 * k); ctx.lineTo(hx + 42 * k, hy + 11 * k); ctx.stroke();
				words('x' + p.ropes, at.right - 30, at.bombs, 10, p.ropes ? PAL.text : PAL.textDim, 'left');
			}
			if (!p.run) words('walking', at.right - 8, at.walk, 9, PAL.textDim, 'right');
			if (strip) { ctx.restore(); least = hold ? 11 / cssK : 0; }
			if (s.t >= HARM.WARN && s.t < HARM.WARN + 240 && s.phase === 'play') words('Something is coming.', VIEW_W / 2, 52, 13, PAL.shadeRim);
			if (s.mates) {   // the others: a name over each one here, and how each fares down the left side
				const name = (m) => (o.names && o.names[m.seat]) || 'P' + (m.seat + 1);
				for (const m of s.mates) if (!m.out && m.layer === s.layer) words(name(m), m.p.x / 256 + 5 - s.cam.x, m.p.y / 256 - 7 - s.cam.y, 7, PAL.textDim);
				s.mates.forEach((m, i) => words(name(m) + '  ' + (m.out ? 'out' : m.p.hp + (m.p.hp === 1 ? ' heart' : ' hearts')) + (m.out || m.layer === s.layer ? '' : '  (behind)'), 8, strip ? 10 + i * 14 : 66 + i * (hold ? 12 : 10), 8, m.out ? PAL.danger : PAL.textDim, 'left'));
				if (o.banner) words(o.banner, VIEW_W / 2, 40, 11, PAL.text || PAL.textDim);
			}
			if (s.t < 150 && s.phase === 'play') { ctx.globalAlpha = Math.min(1, (150 - s.t) / 40); const wh = whereIs(s), look = AREA_LOOK[wh.area] || AREA_LOOK.roots; words(s.train ? 'Training' : areaName(s), VIEW_W / 2, 70, 22, PAL.text); words(s.train ? 'nothing here counts' : wh.area === 'boss' ? 'It opens when it hits the wall.' : 'level ' + wh.n + ' of ' + wh.of + (s.lvl.feature ? ' · ' + s.lvl.feature : ''), VIEW_W / 2, 92, 11, look.top); ctx.globalAlpha = 1; }
			if (o.prompt) words(o.prompt, VIEW_W / 2, VIEW_H - 22, 11, PAL.text);
			if (s.confirm) {
				ctx.fillStyle = 'rgba(10,4,20,0.72)'; ctx.fillRect(0, 60 * k, W, 74 * k);
				words('Offer your companion?', VIEW_W / 2, 78, 16, PAL.curse); words('A great boon, and a heavy curse.', VIEW_W / 2, 98, 10, PAL.text);
				words((o.yes || 'Jump') + ': yes      ' + (o.no || 'Swing') + ': no', VIEW_W / 2, 118, 11, PAL.gold);
			}
			if (s.phase === 'dead') { ctx.fillStyle = 'rgba(40,4,8,0.55)'; ctx.fillRect(0, 0, W, canvas.height); }
			if (s.phase === 'won') { ctx.fillStyle = 'rgba(3,4,6,0.72)'; ctx.fillRect(0, 0, W, H); words('The Gearmaw is beaten', VIEW_W / 2, 90, 22, PAL.exit); }
		},
	};
	return R;
}

/** The four adventurers differ only here (crew.js). */
export const CHAR_LOOKS = Object.freeze([
	{ cloak: '#e8dcc0', shade: '#b9a57e', eye: '#fff6c8' },   // the Delver
	{ cloak: '#f0b54a', shade: '#a86f1c', eye: '#ffffff' },   // the Lamplighter
	{ cloak: '#5fc7c0', shade: '#2c7f7a', eye: '#fff6c8' },   // the Tinker
	{ cloak: '#c8506a', shade: '#7d2a40', eye: '#ffe9c8' },   // the Wanderer
]);
// ---- THE ADVENTURER, RIGGED (stage B, animation): legs with knees and feet, arms with hands, a hood, and a cloak whose hem
// trails the motion. Each pose from the controller's own state; the walk cycle from the distance walked (the feet do not
// slide); the rest from the clock. Drawing only.
const RIG = { leg: '#2b3038', foot: '#191c21', hand: '#e9d6b2' };
/** A limb from a to c through a knee or elbow pushed `bend` to the side (the facing): a thick round-capped stroke. */
function limb(ctx, ax, ay, cx2, cy2, bend, width, color) {
	const mx = (ax + cx2) / 2, my = (ay + cy2) / 2, dx = cx2 - ax, dy = cy2 - ay, len = Math.hypot(dx, dy) || 1;
	const kx = mx - (dy / len) * bend, ky = my + (dx / len) * bend;
	ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
	ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(kx, ky); ctx.lineTo(cx2, cy2); ctx.stroke();
}
/** The pose: where each joint is, in the body's own frame (x forward along the facing, y up from the feet, in px). */
/** (stage B: the throw is drawn from what was thrown: a thing that left these hands a few ticks ago, still near them.
 * The game keeps no "throwing" on the adventurer, and drawing must not add any.) -1: no throw */
const THROW_TICKS = 10;
export function thrownBy(s, p) {
	let best = -1;
	for (const th of s.things) if ((th.why === 'that you threw' || (th.k === 'bomb' && th.why === 'that you threw')) && th.age < THROW_TICKS && Math.abs(th.x - p.x) < 40 * 256 && Math.abs(th.y - p.y) < 30 * 256 && (best < 0 || th.age < best)) best = th.age;
	return best;
}
export function poseOf(p, time, thrown = -1) {
	const mode = p.mode, swim = !!p.swim, spd = Math.abs(p.vx || 0), moving = spd > 20;
	const stride = p.run || spd > 300 ? 4.6 : 3.2, ph = (p.x / 256) / (stride * 0.9);   // (a step for each stride walked)
	const breathe = Math.sin(time / 520) * 0.4;
	const P = { hip: [0, 9], neck: [0.3, 16 + breathe], head: [0.6, 19 + breathe], feet: [[-1.5, 0], [1.5, 0]], hands: [[-3, 11], [3.5, 11]], lean: 0, hem: 0, armBend: 1.5, legBend: 1.2 };
	if (swim) {   // a stroke: legs kicking, arms sweeping, the body tilted forward
		const kick = Math.sin(time / 90);
		Object.assign(P, { lean: 3, hip: [-1, 9], feet: [[-5, 3 + kick * 2], [-5, 3 - kick * 2]], hands: [[5 + kick * 2, 15], [4 - kick * 2, 12]], hem: -2, legBend: 0.6 });
	} else if (mode === 'climb') {   // hand over hand, foot over foot
		const c = Math.sin(time / 120) * 2.5;
		Object.assign(P, { feet: [[-2, 1 + c], [2, 1 - c]], hands: [[-3, 20 - c], [3, 20 + c]], armBend: -1, legBend: 1.5 });
	} else if (mode === 'hang' || mode === 'mantle') {   // both hands on the ledge, legs hanging, a little swing
		const sw = Math.sin(time / 300) * 1.2;
		Object.assign(P, { feet: [[-1 + sw, -1], [1.5 + sw, 0]], hands: [[3.5, 23], [5.5, 23]], armBend: -0.5, legBend: 0.8 });
	} else if (mode === 'air') {   // rising: knees up; falling: legs apart, arms out
		if ((p.vy || 0) < 0) Object.assign(P, { feet: [[-2, 4], [2.5, 2.5]], hands: [[-4, 15], [5, 16]], legBend: 2.6, hem: -1.5 });
		else Object.assign(P, { feet: [[-3, -0.5], [3, 0.5]], hands: [[-6, 14], [6, 15]], legBend: 1, hem: 2.5 });
		P.lean = Math.max(-1.5, Math.min(1.5, (p.vx || 0) * (p.face || 1) / 300));
	} else if (mode === 'ground' && moving) {   // the walk / run cycle
		const s0 = Math.sin(ph), s1 = Math.sin(ph + Math.PI), lift = (v) => Math.max(0, -v) * (p.run ? 2.4 : 1.6);
		Object.assign(P, { feet: [[s0 * stride, lift(Math.cos(ph))], [s1 * stride, lift(Math.cos(ph + Math.PI))]], hands: [[-s0 * 3, 11 + Math.abs(s0)], [-s1 * 3 + 1, 11 + Math.abs(s1)]], lean: Math.min(2, spd / 220), hem: -Math.min(3, spd / 150) });
		P.hip = [0, 9 + Math.abs(Math.cos(ph)) * 0.6];
	}
	if (p.hold && mode !== 'climb' && mode !== 'hang') P.hands = [[4, 15], [6, 15]];   // (carrying: both hands out in front)
	// THE THROW: the near arm flung out ahead and up, coming back down as the thing flies; the body follows through
	if (thrown >= 0 && !p.hold && !(p.swing > 0) && mode !== 'climb' && mode !== 'hang') {
		const a = thrown / THROW_TICKS, ang = (35 - a * 45) * Math.PI / 180;
		P.hands = [[-4, 12], [Math.cos(ang) * 8, 15 + Math.sin(ang) * 8]]; P.armBend = 0.2; P.lean = Math.max(P.lean, 1.6 * (1 - a)); P.throwing = 1;
	}
	// THE SWING (or a throw): the near arm sweeps from up behind the head down to the front, the body leaning into it
	if (p.swing > 0) {
		const a = 1 - p.swing / P_SWING(), ang = (125 - a * 165) * Math.PI / 180;
		P.hands = [P.hands[0], [Math.cos(ang) * 7, 15 + Math.sin(ang) * 7]]; P.swingAng = ang; P.lean = Math.max(P.lean, 1.2 * Math.sin(a * Math.PI)); P.armBend = 0.4;
	}
	return P;
}
function drawPlayer(ctx, p, k, camX, camY, time, who, thrown = -1) {
	const L = CHAR_LOOKS[who] || CHAR_LOOKS[0];
	const flat = p.mode === 'stun', crawl = p.mode === 'crawl' || flat, h = height(p) / 256, w = M.W / 256;
	let x = p.x / 256, y = p.y / 256;
	if (p.mode === 'mantle') { const f = 1 - p.timer / M.MANTLE; x += (p.mx / 256 - x) * f; y += ((p.my - (M.H - M.HC)) / 256 - y) * f; }
	const X = (v) => (x + v) * k - camX, Y = (v) => (y + v) * k - camY, f = p.face || 1;
	const cx = w / 2;
	const B = (lx, ly) => [X(cx + lx * f), Y(h - ly)];   // (the body's frame: forward, up from the feet)
	if (crawl) {   // low, on hands and knees: the limbs paddle as it goes
		const ph = (p.x / 256) / 2.2, m = Math.abs(p.vx || 0) > 20 && !flat ? 1 : 0;
		for (const [i, side] of [[0, -1], [1, 1]]) { const sw = Math.sin(ph + i * Math.PI) * 2 * m; const [ax, ay] = B(-4, 3), [fx, fy] = B(-6 + sw, 0); limb(ctx, ax, ay, fx, fy, -0.8 * k, 2 * k, RIG.leg); const [sx, sy] = B(4, 4), [hx, hy] = B(6 - sw * side * side, 0); limb(ctx, sx, sy, hx, hy, 0.6 * k, 1.8 * k, L.shade); }
		ctx.fillStyle = L.shade;
		poly(ctx, [X(cx - 8 * f), Y(h - 1), X(cx + 8 * f), Y(h - 1), X(cx + 6 * f), Y(h - 7), X(cx - 2 * f), Y(h - 10)]);
		ctx.fillStyle = L.cloak; poly(ctx, [X(cx - 6 * f), Y(h - 1), X(cx + 8 * f), Y(h - 1), X(cx + 5 * f), Y(h - 6)]);
		if (flat) {   // knocked flat: no eye, three sparks turning over the hood
			ctx.fillStyle = PAL.spark;
			for (let i = 0; i < 3; i++) { const a = time / 160 + i * 2.1; ctx.fillRect(X(cx + Math.cos(a) * 6) - k / 2, Y(h - 13 + Math.sin(a) * 2), k * 1.6, k * 1.6); }
		} else { ctx.fillStyle = L.eye; ctx.fillRect(X(cx + 4 * f) - k / 2, Y(h - 5), k * 1.5, k * 1.5); }
		return;
	}
	if (p.hp <= 0) {   // DOWN: fallen on its side, the cloak in a heap, the lantern out
		ctx.fillStyle = L.shade; poly(ctx, [X(cx - 9 * f), Y(h), X(cx + 8 * f), Y(h), X(cx + 5 * f), Y(h - 5), X(cx - 4 * f), Y(h - 7)]);
		ctx.fillStyle = L.cloak; poly(ctx, [X(cx - 7 * f), Y(h), X(cx + 8 * f), Y(h), X(cx + 3 * f), Y(h - 4)]);
		const [ax, ay] = B(-8, 1), [bx, by] = B(-13, 0.5); limb(ctx, ax, ay, bx, by, 0, 2 * k, RIG.leg);
		ctx.strokeStyle = '#12161a'; ctx.lineWidth = Math.max(1, k * 0.8); const [ex, ey] = B(5, 3.5);
		ctx.beginPath(); ctx.moveTo(ex - k, ey - k); ctx.lineTo(ex + k, ey + k); ctx.moveTo(ex + k, ey - k); ctx.lineTo(ex - k, ey + k); ctx.stroke();
		ctx.fillStyle = '#6e5433'; poly(ctx, [...B(10, 1), ...B(12, 3), ...B(14, 1), ...B(12, -1)]);
		return;
	}
	const P = poseOf(p, time, thrown), lw = 2.2 * k;
	if (p.chill > 0) { const [fx0, fy0] = B(0, 14); ctx.fillStyle = 'rgba(200,235,255,0.5)'; ctx.fillRect(fx0 - 6 * k + (Math.floor(time / 50) % 2) * k, fy0 - 10 * k, 12 * k, 14 * k); const [bx, by] = B(3, 19); ctx.fillStyle = 'rgba(240,250,255,' + (0.4 + 0.3 * Math.sin(time / 300)) + ')'; ctx.fillRect(bx + f * (2 + (time / 120) % 3) * k, by, 2 * k, 1.5 * k); }   // (rules 21) chilled: frosted over, shivering, breath in the cold
	if (p.inv > HARM.BLINK - 6 && p.inv <= HARM.BLINK) { const [hx, hy] = B(0, 11); hitStar(ctx, hx, hy, k, HARM.BLINK - p.inv, '#ff8a80'); }   // (stage B polish: just hit)
	const [hx, hy] = B(P.hip[0] + P.lean * 0.3, P.hip[1]), [nx, ny] = B(P.neck[0] + P.lean, P.neck[1]);
	// the far leg and arm first (darker), then the cloak, then the near ones
	const leg = (i, col) => { const [fx, fy] = B(P.feet[i][0], P.feet[i][1]); limb(ctx, hx + (i ? 1 : -1) * k * f, hy, fx, fy, -P.legBend * k * f, lw, col); ctx.fillStyle = RIG.foot; ctx.fillRect(fx - (f > 0 ? 0.5 : 2.5) * k, fy - k, 3 * k, 1.6 * k); };
	const arm = (i, col) => { const [ax, ay] = B(P.neck[0] + P.lean - 0.5, P.neck[1] - 1.5), [wx, wy] = B(P.hands[i][0], P.hands[i][1]); limb(ctx, ax, ay, wx, wy, P.armBend * k * f, 1.8 * k, col); ctx.fillStyle = RIG.hand; ctx.fillRect(wx - 0.9 * k, wy - 0.9 * k, 1.8 * k, 1.8 * k); };
	// the legs first (the cloak falls to the knee over them), and the far arm
	leg(0, '#20242b'); leg(1, RIG.leg); arm(0, L.shade);
	// the cloak: from the hood down to a hem at the knee that trails the motion
	const [hdx, hdy] = B(P.head[0] + P.lean, P.head[1] + 3), hemB = B(-6 + P.hem, 5.5), hemF = B(5.5 + P.hem * 0.4, 6.5);
	ctx.fillStyle = L.shade; poly(ctx, [hdx, hdy, hemF[0], hemF[1], ...B(P.hem * 0.6, 4.5), hemB[0], hemB[1]]);
	ctx.fillStyle = L.cloak; poly(ctx, [hdx, hdy, hemF[0], hemF[1], ...B(1 + P.hem * 0.5, 5)]);
	// the hood and face: a dark notch with a bright eye, inside the hood
	const hx0 = P.head[0] + P.lean;
	ctx.fillStyle = '#12161a'; poly(ctx, [...B(hx0 + 0.6, P.head[1] - 1.5), ...B(hx0 + 3.4, P.head[1] - 5.5), ...B(hx0 + 0.4, P.head[1] - 6.5)]);
	ctx.fillStyle = L.eye; { const [ex, ey] = B(hx0 + 1.3, P.head[1] - 4.2); ctx.fillRect(ex - k / 2, ey - k / 2, k * 1.4, k * 1.4); }
	// the blade: in the near hand, or slung over the back while climbing or hanging
	ctx.strokeStyle = PAL.blade; ctx.lineWidth = Math.max(1, k); ctx.beginPath();
	if (p.mode === 'hang' || p.mode === 'mantle' || p.mode === 'climb' || p.hold || P.throwing) { const [bx, by] = B(-3, 18), [ex2, ey2] = B(-7, 7); ctx.moveTo(bx, by); ctx.lineTo(ex2, ey2); }
	else if (P.swingAng !== undefined) { const [wx, wy] = B(P.hands[1][0], P.hands[1][1]); ctx.moveTo(wx, wy); ctx.lineTo(wx + Math.cos(P.swingAng) * 8 * k * f, wy - Math.sin(P.swingAng) * 8 * k); }   // (the blade along the arm's arc)
	else { const [wx, wy] = B(P.hands[1][0], P.hands[1][1]); ctx.moveTo(wx, wy); ctx.lineTo(wx + 3 * k * f, wy - 6 * k); }
	ctx.stroke();
	arm(1, L.cloak);
	// the sword's arc, while it swings
	if (p.swing > 0) {
		const a = 1 - p.swing / P_SWING(), r = PREACH() + 2;
		ctx.fillStyle = 'rgba(207,232,255,' + (0.85 - a * 0.6) + ')';
		poly(ctx, [X(cx + 4 * f), Y(2 + a * 6), X(cx + (4 + r) * f), Y(-3 + a * 12), X(cx + (2 + r) * f), Y(10 + a * 10), X(cx + 5 * f), Y(12 + a * 4)]);
	}
	// the lantern at the belt, swinging with the motion
	{ const sw = Math.max(-2, Math.min(2, -(p.vx || 0) / 160)) + Math.sin(time / 260) * 0.4, [lx, ly] = B(4 + sw, 6.5); ctx.fillStyle = PAL.lantern; poly(ctx, [lx, ly - 2 * k, lx + 2 * k, ly, lx, ly + 2 * k, lx - 2 * k, ly]); }
}
const P_SWING = () => P.SWING, PREACH = () => P.REACH;
/** (for the tests: the adventurer drawn by itself) */
export const drawPlayerForTest = (...a) => drawPlayer(...a);
export const drawThingForTest = (...a) => drawThing(...a);
export const liquidBodiesForTest = (...a) => liquidBodies(...a);
export const depthShadeForTest = (...a) => depthShade(...a);

function flame(ctx, x, y, u, time) {
	const a = Math.sin(time / 70), b = Math.sin(time / 43 + 1);
	ctx.fillStyle = PAL.fire; poly(ctx, [x - 5 * u, y, x + (a * 2) * u, y - (11 + b * 3) * u, x + 5 * u, y]);
	ctx.fillStyle = PAL.fireHot; poly(ctx, [x - 2.5 * u, y, x + (b * 1.5) * u, y - (6 + a * 2) * u, x + 2.5 * u, y]);
}

/** (stage B: back-layer walls you can read) Solid rock fades into the dark the further it is from open space: a tile next
 * to a room is as drawn, 1 further a shade darker, and so on to 4. Only the tiles in view, every frame (bombs change it). */
const DEPTH_R = 4, DEPTH_A = [0, 0.3, 0.52, 0.7, 0.82];
export function depthOf(g, tx, ty) {
	if (!isSolid(g.get(tx, ty))) return 0;
	for (let r = 1; r <= DEPTH_R; r++) {
		for (let d = -r; d <= r; d++) if (!isSolid(g.get(tx + d, ty - r)) || !isSolid(g.get(tx + d, ty + r)) || !isSolid(g.get(tx - r, ty + d)) || !isSolid(g.get(tx + r, ty + d))) return r;
	}
	return DEPTH_R;
}
let depthCan = null;
function depthShade(ctx, g, t, camX, camY, W, H) {
	// (one pixel a tile on a small canvas, drawn up smoothly: the dark fades in, rather than stepping a tile at a time)
	const tx0 = Math.max(0, Math.floor(camX / t) - 1), ty0 = Math.max(0, Math.floor(camY / t) - 1), tx1 = Math.min(g.w - 1, Math.floor((camX + W) / t) + 1), ty1 = Math.min(g.h - 1, Math.floor((camY + H) / t) + 1);
	const w = tx1 - tx0 + 1, h = ty1 - ty0 + 1;
	if (w <= 0 || h <= 0) return;
	if (!depthCan) { depthCan = document.createElement('canvas'); }
	const dc = depthCan.getContext && depthCan.getContext('2d');
	if (!dc) { for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) { const d = depthOf(g, tx, ty); if (d >= 2) { ctx.fillStyle = 'rgba(8,5,12,' + DEPTH_A[d] + ')'; ctx.fillRect(tx * t - camX, ty * t - camY, t, t); } } return; }
	if (depthCan.width !== w || depthCan.height !== h) { depthCan.width = w; depthCan.height = h; }
	const img = dc.createImageData(w, h), px = img.data;
	for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = DEPTH_A[depthOf(g, tx0 + x, ty0 + y)], o = (y * w + x) * 4; px[o] = 8; px[o + 1] = 5; px[o + 2] = 12; px[o + 3] = Math.round(a * 255); }
	dc.putImageData(img, 0, 0);
	const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true;
	ctx.drawImage(depthCan, tx0 * t - camX, ty0 * t - camY, w * t, h * t);
	ctx.imageSmoothingEnabled = sm;
}

const FF_SHOW = 100;   // (a frost brute holds its next snowball once it has rested this far from its last throw)
/** (stage B polish) The camera looks ahead: the view eases toward where the adventurer faces and runs, up to 40 px,
 * kept inside the level. The renderer's own memory: the game's camera (s.cam) is not changed. calm: none (stills, tests). */
const LOOK_MAX = 40, LOOK_EASE = 0.05;
export function lookAhead(s, o, feel) {
	const p = s.p, still = o.calm || s.phase !== 'play' || p.mode === 'climb' || p.mode === 'hang' || p.hp <= 0;
	if (s.level !== feel.lvl || o.calm) { feel.la = 0; feel.lvl = s.level; }
	const want = still ? 0 : Math.max(-LOOK_MAX, Math.min(LOOK_MAX, p.face * 18 + (p.vx || 0) / 448 * 22));
	feel.la += (want - feel.la) * LOOK_EASE;
	const maxX = Math.max(0, s.lvl.w * T - VIEW_W);
	return Math.max(0, Math.min(maxX, s.cam.x + Math.round(feel.la)));
}
/** (stage B polish) Screen shake by weight: a heavy thing that lands hard shakes the view, the heavier the more (up to 3),
 * for a few frames. Seen from the things' fall speeds frame to frame, in the renderer's memory. -> the shake now, in px */
const HEAVY = { rock: 1, armour: 2.5, crate: 1.5, skull: 0.5, gearmaw: 3, golem: 3 };
export function landShake(s, feel) {
	for (const th of s.things) {
		if (th.layer !== s.layer) continue;
		const was = feel.vy.get(th.id) || 0; feel.vy.set(th.id, th.held ? 0 : th.vy || 0);
		const w = HEAVY[th.k]; if (!w || th.held) continue;
		if (was > 700 && Math.abs(th.vy || 0) < 80) { feel.shake = 10; feel.amp = Math.max(feel.amp, Math.min(3, w * was / 1100)); }
	}
	if (feel.vy.size > 600) feel.vy.clear();
	if (feel.shake <= 0) { feel.amp = 0; return 0; }
	feel.shake--; return feel.amp * (feel.shake / 10);
}
/** (stage B polish) A hit: a bright star at the spot, gone in a few frames (gore-free). */
function hitStar(ctx, x, y, u, age, col) {
	const a = 1 - age / 6, r = (3 + age * 1.5) * u;
	ctx.globalAlpha = Math.max(0, a); ctx.strokeStyle = col; ctx.lineWidth = Math.max(1, u * 1.2); ctx.lineCap = 'round'; ctx.beginPath();
	for (let i = 0; i < 4; i++) { const an = i * Math.PI / 4 + 0.4; ctx.moveTo(x + Math.cos(an) * r * 0.35, y + Math.sin(an) * r * 0.35); ctx.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r); ctx.moveTo(x - Math.cos(an) * r * 0.35, y - Math.sin(an) * r * 0.35); ctx.lineTo(x - Math.cos(an) * r, y - Math.sin(an) * r); }
	ctx.stroke(); ctx.globalAlpha = 1;
}

/** (stage B) The pools of water and magma, drawn as bodies from the drops counted per tile (s.wetW / s.wetM, 16 to a full
 * tile). Returns the tiles drawn so (1 water, 2 magma), so their drops are not drawn again; null when none. */
const LQ_FULL = 16, LQ_POOL = 5;
const LQ_LOOK = [
	{ body: ['rgba(80,180,225,0.6)', 'rgba(22,76,135,0.8)'], top: 'rgba(210,248,255,0.85)', glint: 'rgba(255,255,255,0.9)' },
	{ body: ['#ffa53a', '#b8400e'], top: '#ffd25a', glint: '#fff2b0' },
];
function liquidBodies(ctx, s, k, camX, camY, time, W, H) {
	if (!s.wetW || !s.wetM) return null;
	const tk = T * k, LW = s.lvl.w, LH = s.lvl.h;
	const tx0 = Math.max(0, Math.floor(camX / tk) - 1), ty0 = Math.max(0, Math.floor(camY / tk)), tx1 = Math.min(LW - 1, Math.floor((camX + W) / tk) + 1), ty1 = Math.min(LH - 1, Math.floor((camY + H) / tk));
	let out = null;
	for (let kind = 0; kind < 2; kind++) {
		const C = kind ? s.wetM : s.wetW, look = LQ_LOOK[kind], wet = (x, y) => x >= 0 && y >= 0 && x < LW && y < LH && C[y * LW + x] >= LQ_POOL;
		// each column's pools: the runs of pooled tiles, top to bottom; a run's surface in pixels (its top tile filled to its count)
		const runs = [];
		for (let tx = tx0; tx <= tx1; tx++) for (let ty = ty0; ty <= ty1; ty++) {
			if (!wet(tx, ty) || wet(tx, ty - 1)) continue;
			let by = ty; while (by + 1 < LH && wet(tx, by + 1)) by++;
			runs.push({ tx, ty, by, top: (ty + 1 - Math.min(1, C[ty * LW + tx] / LQ_FULL)) * T });
		}
		// (a pool's surface lies level: runs side by side that overlap, their surfaces within a tile, share their average level)
		const byX = new Map(); for (const r of runs) { if (!byX.has(r.tx)) byX.set(r.tx, []); byX.get(r.tx).push(r); }
		const next = (r) => (byX.get(r.tx + 1) || []).find((q) => q.even === undefined && q.ty <= r.by && q.by >= r.ty && Math.abs(q.top - r.top) <= T);
		for (const r of runs) {
			if (r.even !== undefined) continue;
			const row = [r]; r.even = 0; for (let q = next(r); q; q = next(q)) { q.even = 0; row.push(q); }
			const lv = row.reduce((a, q) => a + q.top, 0) / row.length; for (const q of row) q.even = lv;
		}
		for (const r of runs) {
			const px = r.tx * tk - camX, top = r.even * k - camY, bot = (r.by + 1) * tk - camY;
			const gr = ctx.createLinearGradient(0, top, 0, top + Math.max(tk, Math.min(bot - top, 3 * tk)));
			gr.addColorStop(0, look.body[0]); gr.addColorStop(1, look.body[1]);
			ctx.fillStyle = gr; ctx.fillRect(px, top, tk, bot - top);
			const wave = (x) => Math.sin(time / (kind ? 420 : 260) + (r.tx * T + x) * 0.35) * (kind ? 0.6 : 0.9) * k;
			ctx.fillStyle = look.top; ctx.beginPath(); ctx.moveTo(px, top + wave(0));
			for (let x = 4; x <= T; x += 4) ctx.lineTo(px + x * k, top + wave(x));
			for (let x = T; x >= 0; x -= 4) ctx.lineTo(px + x * k, top + wave(x) + 1.4 * k);
			ctx.closePath(); ctx.fill();
			const hsh = ((r.tx * 73856093) ^ (r.ty * 19349663)) >>> 0, ph = (time / (kind ? 900 : 1400) + (hsh % 97) / 97) % 1;
			if (kind) {   // magma: a bubble rises, swells and pops on the surface
				if (ph < 0.6) { const rr = (0.8 + ph * 2.2) * k; ctx.fillStyle = look.glint; ctx.beginPath(); ctx.arc(px + (3 + hsh % 10) * k, top - rr * 0.2, rr, Math.PI, 0); ctx.fill(); }
			} else if (ph < 0.3) {   // water: a glint runs along it now and then
				ctx.fillStyle = look.glint; ctx.fillRect(px + (2 + ((hsh >> 4) % 10)) * k + ph * 10 * k, top + wave(6), 2.5 * k, Math.max(1, 0.8 * k));
			}
			out = out || new Uint8Array(LW * LH);
			for (let y = r.ty; y <= r.by; y++) out[y * LW + r.tx] = kind + 1;
		}
	}
	return out;
}

function drawThing(ctx, th, k, camX, camY, time) {
	const K = KINDS[th.k], w = K.w, h = K.h, x = th.x / 256 * k - camX, y = th.y / 256 * k - camY, u = k;
	const X = (v) => x + v * u, Y = (v) => y + v * u;
	if (th.hang) { ctx.strokeStyle = PAL.rope; ctx.lineWidth = Math.max(1, u); ctx.beginPath(); ctx.moveTo(X(w / 2), Y(-3)); ctx.lineTo(X(w / 2), Y(1)); ctx.stroke(); }
	if (th.k === 'rock') {
		ctx.fillStyle = PAL.stoneDark; poly(ctx, [X(1), Y(h), X(0), Y(3), X(3), Y(0), X(w - 1), Y(1), X(w), Y(h - 2), X(w - 2), Y(h)]);
		ctx.fillStyle = PAL.stone; poly(ctx, [X(1), Y(3), X(3), Y(0), X(w - 1), Y(1), X(4), Y(4)]);
	} else if (th.k === 'pot') {
		ctx.fillStyle = PAL.clay; poly(ctx, [X(2), Y(h), X(0), Y(4), X(2), Y(2), X(w - 2), Y(2), X(w), Y(4), X(w - 2), Y(h)]);
		ctx.fillStyle = PAL.clayLit; poly(ctx, [X(1), Y(4), X(2), Y(2), X(5), Y(2), X(3), Y(h - 1)]);
		ctx.fillStyle = PAL.woodDark; ctx.fillRect(X(1), Y(0), (w - 2) * u, 2 * u);
	} else if (th.k === 'skull') {
		ctx.fillStyle = PAL.bone; poly(ctx, [X(0), Y(2), X(2), Y(0), X(w - 2), Y(0), X(w), Y(2), X(w - 1), Y(h - 2), X(w - 3), Y(h), X(3), Y(h), X(1), Y(h - 2)]);
		ctx.fillStyle = PAL.iron; poly(ctx, [X(1.5), Y(2.5), X(3.5), Y(2.5), X(2.5), Y(5)]); poly(ctx, [X(w - 3.5), Y(2.5), X(w - 1.5), Y(2.5), X(w - 2.5), Y(5)]);
	} else if (th.k === 'bomb') {
		const quick = th.fuse < 40 ? 45 : 110, hot = th.fuse > 0 && Math.sin(time / quick * Math.PI) > 0;
		ctx.fillStyle = hot && th.fuse < 40 ? '#b3261e' : PAL.iron; poly(ctx, [X(w / 2), Y(0), X(w), Y(h / 2), X(w / 2), Y(h), X(0), Y(h / 2)]);
		ctx.fillStyle = PAL.stoneDark; poly(ctx, [X(w / 2), Y(1), X(w - 1.5), Y(h / 2), X(w / 2), Y(3.5)]);
		if (th.fuse > 0) { ctx.fillStyle = hot ? PAL.fireHot : PAL.fire; poly(ctx, [X(w / 2 - 1.5), Y(0), X(w / 2 + 1), Y(-3.5 - (hot ? 1.5 : 0)), X(w / 2 + 2), Y(0)]); }
	} else if (th.k === 'rat') {   // (stage B: legs that scurry with the distance run, a tail that wiggles; dead, on its back)
		const f = th.face, cx = w / 2, dead = th.dead, stun = th.stun > 0, moving = !dead && !stun && Math.abs(th.vx || 0) > 30;
		const ph = (th.x / 256) / 1.6, bob = moving ? Math.abs(Math.sin(ph)) * 0.8 : 0, tail = Math.sin(time / 140 + th.id) * (moving ? 2 : 1);
		ctx.strokeStyle = dead ? PAL.stoneDark : PAL.ratDark; ctx.lineWidth = Math.max(1, u); ctx.lineCap = 'round';
		if (dead) {   // belly up, legs in the air
			ctx.fillStyle = PAL.stoneDark; poly(ctx, [X(cx - 6 * f), Y(h - 3), X(cx + 6 * f), Y(h - 3), X(cx + 4 * f), Y(h), X(cx - 5 * f), Y(h)]);
			ctx.beginPath(); for (let i = 0; i < 4; i++) { const lx = cx + (-4 + i * 2.6) * f; ctx.moveTo(X(lx), Y(h - 3)); ctx.lineTo(X(lx + 0.6), Y(h - 6)); } ctx.stroke();
		} else {
			ctx.beginPath();
			for (let i = 0; i < 4; i++) { const lx = cx + (-4 + i * 2.6) * f, sw = moving ? Math.sin(ph + i * Math.PI / 2) * 1.3 : 0; ctx.moveTo(X(lx), Y(h - 2 - bob)); ctx.lineTo(X(lx + sw * f), Y(h)); }
			ctx.moveTo(X(cx - 5 * f), Y(h - 2 - bob)); ctx.lineTo(X(cx - 8 * f), Y(h - 4 + tail)); ctx.lineTo(X(cx - 11 * f), Y(h - 3 - tail)); ctx.stroke();
			ctx.fillStyle = PAL.ratDark; poly(ctx, [X(cx - 6 * f), Y(h - 1 - bob), X(cx + 6 * f), Y(h - 1 - bob), X(cx + 3 * f), Y((stun ? 3 : 1) - bob), X(cx - 4 * f), Y(2 - bob)]);
			ctx.fillStyle = PAL.rat; poly(ctx, [X(cx - 3 * f), Y(h - 1 - bob), X(cx + 6 * f), Y(h - 1 - bob), X(cx + 2 * f), Y((stun ? 4 : 2) - bob)]);
			ctx.fillStyle = PAL.ratDark; poly(ctx, [X(cx + 1.5 * f), Y(1.5 - bob), X(cx + 2.5 * f), Y(-0.8 - bob), X(cx + 3.6 * f), Y(1.8 - bob)]);   // an ear
			ctx.fillStyle = stun ? PAL.spark : '#ff5a4a'; ctx.fillRect(X(cx + 3.5 * f) - u / 2, Y(h - 4.5 - bob), u * 1.4, u * 1.4);
		}
	}
	else if (th.k === 'idol') {
		const whole = th.var === 1, gl = whole ? 0.75 + 0.25 * Math.sin(time / 200) : 1;
		ctx.globalAlpha = gl; ctx.fillStyle = whole ? '#e8c14a' : '#6d6a62'; poly(ctx, [X(1), Y(h), X(1), Y(3), X(w / 2), Y(0), X(w - 1), Y(3), X(w - 1), Y(h)]); ctx.globalAlpha = 1;
		ctx.fillStyle = whole ? '#fff3c4' : '#3b3934'; ctx.fillRect(X(2.5), Y(3.5), u * 1.2, u * 1.2); ctx.fillRect(X(w - 3.7), Y(3.5), u * 1.2, u * 1.2);
		if (!whole) { ctx.strokeStyle = '#0c1013'; ctx.lineWidth = Math.max(1, u * 0.8); ctx.beginPath(); ctx.moveTo(X(w / 2 + 1), Y(0.5)); ctx.lineTo(X(w / 2 - 1), Y(4)); ctx.lineTo(X(w / 2 + 1.5), Y(7)); ctx.lineTo(X(w / 2), Y(h)); ctx.stroke(); }
	} else if (th.k === 'relic') {
		const bob = Math.sin(time / 300) * 1.5;
		ctx.fillStyle = '#5f3fa8'; poly(ctx, [X(w / 2), Y(-2 + bob), X(w), Y(h / 2 - 1 + bob), X(w / 2), Y(h - 1 + bob), X(0), Y(h / 2 - 1 + bob)]);
		ctx.fillStyle = '#b48cff'; poly(ctx, [X(w / 2), Y(0 + bob), X(w - 2), Y(h / 2 - 1 + bob), X(w / 2), Y(h - 3 + bob), X(2), Y(h / 2 - 1 + bob)]);
		ctx.fillStyle = '#ffffff'; ctx.fillRect(X(w / 2 - 0.6), Y(h / 2 - 2 + bob), u * 1.2, u * 1.2);
	} else if (th.k === 'sporeling') {   // (rules 18) a little cap on two legs: squat on the ground, stretched in a hop
		const f = th.face, cx = w / 2, air = th.vy !== 0 && !th.dead, D = DECOR.hollows, lg = air ? 1.5 : Math.abs(Math.sin(time / 120 + th.id)) * 0.8;
		ctx.strokeStyle = th.dead ? PAL.stoneDark : '#d8cbb0'; ctx.lineWidth = Math.max(1, u); ctx.lineCap = 'round';
		ctx.beginPath(); ctx.moveTo(X(cx - 2), Y(6)); ctx.lineTo(X(cx - 2.5 - lg), Y(h)); ctx.moveTo(X(cx + 2), Y(6)); ctx.lineTo(X(cx + 2.5 + lg), Y(h)); ctx.stroke();
		ctx.fillStyle = th.dead ? PAL.stoneDark : D.capDark; poly(ctx, [X(cx - 5), Y(6.5), X(cx - 3.5), Y(air ? 0.5 : 2), X(cx + 3.5), Y(air ? 0.5 : 2), X(cx + 5), Y(6.5)]);
		ctx.fillStyle = th.dead ? PAL.stone : D.cap; poly(ctx, [X(cx - 4), Y(5.5), X(cx - 2.5), Y(air ? 1.5 : 3), X(cx + 2), Y(air ? 1.5 : 3), X(cx + 1), Y(5)]);
		if (!th.dead) { ctx.fillStyle = D.capLit; ctx.fillRect(X(cx - 2), Y(3.5), u, u); ctx.fillStyle = th.stun > 0 ? PAL.spark : '#2b1a2e'; ctx.fillRect(X(cx + 1.5 * f) - u / 2, Y(7), u, u); }
	} else if (th.k === 'moth') {   // (rules 18) a glowmoth: wide soft wings that beat, a glowing body; swooping, its wings fold back
		const cx = w / 2, swoop = th.st === 2, flap = th.dead ? 0 : Math.sin(time / (swoop ? 40 : 70) + th.id) * (swoop ? 1.5 : 3.5);
		ctx.fillStyle = th.dead ? PAL.stoneDark : '#c9b8e8';
		poly(ctx, [X(cx), Y(4), X(cx - 7), Y(1 - flap), X(cx - 6), Y(6), X(cx - 2), Y(7)]); poly(ctx, [X(cx), Y(4), X(cx + 7), Y(1 - flap), X(cx + 6), Y(6), X(cx + 2), Y(7)]);
		ctx.fillStyle = th.dead ? PAL.stone : '#fff3b0'; poly(ctx, [X(cx - 1.2), Y(2), X(cx + 1.2), Y(2), X(cx + 1), Y(h), X(cx - 1), Y(h)]);
		if (!th.dead) { ctx.fillStyle = th.stun > 0 ? PAL.spark : PAL.danger; ctx.fillRect(X(cx - 1.2), Y(2.5), u * 0.9, u * 0.9); ctx.fillRect(X(cx + 0.4), Y(2.5), u * 0.9, u * 0.9); }
	} else if (th.k === 'slug') {   // (rules 18) a mould slug: a low ridged body that ripples as it creeps; stalks with eyes
		const f = th.face, cx = w / 2, rip = th.dead ? 0 : Math.sin(time / 160 + th.x / 512) * 0.6;
		ctx.fillStyle = th.dead ? PAL.stoneDark : '#4e5d3a'; poly(ctx, [X(cx - 7 * f), Y(h), X(cx - 6 * f), Y(3 + rip), X(cx - 1 * f), Y(1.5 - rip), X(cx + 4 * f), Y(2 + rip), X(cx + 7 * f), Y(h)]);
		ctx.fillStyle = th.dead ? PAL.stone : '#8f9e62'; for (let i = 0; i < 4; i++) ctx.fillRect(X(cx + (-5 + i * 3) * f), Y(3 + (i % 2) * 0.5), u, u);
		if (!th.dead) { ctx.strokeStyle = '#8f9e62'; ctx.lineWidth = Math.max(1, 0.7 * u); ctx.beginPath(); ctx.moveTo(X(cx + 4 * f), Y(2)); ctx.lineTo(X(cx + 6 * f), Y(-1.5)); ctx.moveTo(X(cx + 3 * f), Y(2)); ctx.lineTo(X(cx + 4 * f), Y(-1.5)); ctx.stroke(); ctx.fillStyle = th.stun > 0 ? PAL.spark : '#e8f0c8'; ctx.fillRect(X(cx + 6 * f) - u / 2, Y(-2), u, u); ctx.fillRect(X(cx + 4 * f) - u / 2, Y(-2), u, u); }
	} else if (th.k === 'spitter') {   // (rules 18) a puff spitter: a squat bulb on a stalk, its mouth a ring that swells before it spits
		const f = th.face, cx = w / 2, D = DECOR.hollows, swell = th.dead ? 0 : th.cool > 150 ? 1.5 : th.cool < 20 ? (20 - th.cool) / 13 : 0;
		ctx.fillStyle = th.dead ? PAL.stoneDark : '#6b5a3c'; ctx.fillRect(X(cx - 1.5), Y(7), 3 * u, (h - 7) * u);
		ctx.fillStyle = th.dead ? PAL.stoneDark : '#8a7350'; poly(ctx, [X(cx - 6 - swell), Y(8), X(cx - 5 - swell), Y(2), X(cx), Y(-swell), X(cx + 5 + swell), Y(2), X(cx + 6 + swell), Y(8)]);
		ctx.fillStyle = th.dead ? PAL.stone : '#b8a27a'; poly(ctx, [X(cx - 4), Y(6), X(cx - 3), Y(2.5), X(cx + 1), Y(1.5), X(cx - 1), Y(5)]);
		if (!th.dead) { ctx.fillStyle = '#3b2a1e'; ctx.fillRect(X(cx + 3 * f) - u, Y(3.5), 2.2 * u, 2.2 * u); ctx.fillStyle = D.glow; ctx.fillRect(X(cx + 3 * f) - u / 2, Y(4), u, u); }
	} else if (th.k === 'rimewing') {   // (rules 22) a frost bat: pale, frosted wings; folded on its roost
		const cx = w / 2, down = th.dead || th.stun > 0, flap = th.st === 0 || down ? 0 : Math.sin(time / 45 + th.id) * 4;
		ctx.fillStyle = th.dead ? PAL.stoneDark : '#7fb2d0';
		if (th.st === 0 && !down) poly(ctx, [X(cx - 4), Y(0), X(cx + 4), Y(0), X(cx + 2), Y(h), X(cx - 2), Y(h)]);
		else { poly(ctx, [X(cx), Y(3), X(cx - 9), Y(1 - flap), X(cx - 4), Y(6)]); poly(ctx, [X(cx), Y(3), X(cx + 9), Y(1 - flap), X(cx + 4), Y(6)]); ctx.fillStyle = 'rgba(242,251,255,0.7)'; ctx.fillRect(X(cx - 7), Y(2 - flap * 0.8), u, u); ctx.fillRect(X(cx + 6), Y(2 - flap * 0.8), u, u); }
		ctx.fillStyle = th.dead ? PAL.stone : '#d8eef8'; poly(ctx, [X(cx - 3), Y(2), X(cx + 3), Y(2), X(cx), Y(h)]);
		if (!th.dead) { ctx.fillStyle = th.stun > 0 ? PAL.spark : '#2f8aa8'; ctx.fillRect(X(cx - 2) - u / 2, Y(3.2), u * 1.2, u * 1.2); ctx.fillRect(X(cx + 1.4) - u / 2, Y(3.2), u * 1.2, u * 1.2); }
	} else if (th.k === 'seal') {   // (rules 22) a skate seal: sleek, low, its belly pale; leaning into its slide
		const f = th.face, cx = w / 2, sl = Math.min(1, Math.abs(th.ay || 0) / 400);
		ctx.fillStyle = th.dead ? PAL.stoneDark : '#4f6a80'; poly(ctx, [X(cx - 8 * f), Y(h), X(cx - 7 * f), Y(4 + sl), X(cx - 2 * f), Y(2), X(cx + 5 * f), Y(1.5 + sl), X(cx + 8 * f), Y(4 + sl), X(cx + 7 * f), Y(h)]);
		ctx.fillStyle = th.dead ? PAL.stone : '#c9dde8'; poly(ctx, [X(cx - 6 * f), Y(h), X(cx + 6 * f), Y(h), X(cx + 3 * f), Y(h - 2.5)]);
		ctx.fillStyle = th.dead ? PAL.stoneDark : '#3a4f60'; poly(ctx, [X(cx - 8 * f), Y(h - 1), X(cx - 11 * f), Y(h - 3 - sl), X(cx - 10 * f), Y(h)]);
		if (!th.dead) { ctx.fillStyle = th.stun > 0 ? PAL.spark : '#0c1418'; ctx.fillRect(X(cx + 5 * f) - u / 2, Y(3), u * 1.2, u * 1.2); if (sl > 0.5) { ctx.fillStyle = 'rgba(242,251,255,0.6)'; ctx.fillRect(X(cx - 10 * f), Y(h - 1), 2 * u, u); } }
	} else if (th.k === 'lurker') {   // (rules 22) a snow lurker: hidden, a mound of snow with a glint of eyes; out, a white maw on legs
		const cx = w / 2;
		if (th.st === 0 && !th.dead) {
			ctx.fillStyle = DECOR.frost.iceLit; poly(ctx, [X(0), Y(h), X(2), Y(h - 3), X(cx), Y(h - 4.5), X(w - 2), Y(h - 3), X(w), Y(h)]);
			if (Math.floor(time / 900 + th.id) % 3 === 0) { ctx.fillStyle = '#2f8aa8'; ctx.fillRect(X(cx - 2), Y(h - 3), u, 0.6 * u); ctx.fillRect(X(cx + 1), Y(h - 3), u, 0.6 * u); }
		} else {
			const f = th.face, open = th.dead ? 0 : Math.abs(Math.sin(time / 120)) * 1.5;
			ctx.fillStyle = th.dead ? PAL.stoneDark : '#e8f4fa'; poly(ctx, [X(cx - 7), Y(h), X(cx - 6), Y(2), X(cx), Y(0), X(cx + 6), Y(2), X(cx + 7), Y(h)]);
			if (!th.dead) { ctx.fillStyle = '#5a1e2a'; poly(ctx, [X(cx + 1 * f), Y(4 - open), X(cx + 6 * f), Y(3.5 - open), X(cx + 6 * f), Y(6), X(cx + 1 * f), Y(6)]); ctx.fillStyle = '#ffffff'; for (let i = 0; i < 3; i++) poly(ctx, [X(cx + (2 + i * 1.5) * f), Y(4 - open), X(cx + (2.7 + i * 1.5) * f), Y(5.3 - open), X(cx + (3.4 + i * 1.5) * f), Y(4 - open)]); ctx.fillStyle = th.stun > 0 ? PAL.spark : '#2f8aa8'; ctx.fillRect(X(cx - 2 * f) - u / 2, Y(2), u * 1.2, u * 1.2); }
		}
	} else if (th.k === 'brute') {   // (rules 22) a frost brute: a hulk of white fur, horns, a snowball raised to throw
		const f = th.face, cx = w / 2, throwing = th.st === 2 && th.ax > 0, step = th.dead ? 0 : Math.sin((th.x / 256) / 3) * 1.2;
		ctx.fillStyle = th.dead ? PAL.stoneDark : '#9ab0bf'; poly(ctx, [X(cx - 5 + step), Y(h), X(cx - 5), Y(14), X(cx - 1), Y(14), X(cx - 1 - step), Y(h)]); poly(ctx, [X(cx + 1 + step), Y(h), X(cx + 1), Y(14), X(cx + 5), Y(14), X(cx + 5 - step), Y(h)]);
		ctx.fillStyle = th.dead ? PAL.stoneDark : '#e8f4fa'; poly(ctx, [X(cx - 8), Y(16), X(cx - 7), Y(5), X(cx - 3), Y(2), X(cx + 3), Y(2), X(cx + 7), Y(5), X(cx + 8), Y(16)]);
		ctx.fillStyle = th.dead ? PAL.stone : '#bcd4e0'; poly(ctx, [X(cx - 3), Y(15), X(cx - 4), Y(8), X(cx + 2 * f), Y(7), X(cx + 3), Y(15)]);
		ctx.fillStyle = th.dead ? PAL.stoneDark : '#6b5a4a'; poly(ctx, [X(cx - 4), Y(2.5), X(cx - 6), Y(-1.5), X(cx - 2.5), Y(1.5)]); poly(ctx, [X(cx + 4), Y(2.5), X(cx + 6), Y(-1.5), X(cx + 2.5), Y(1.5)]);
		if (!th.dead) { ctx.fillStyle = th.stun > 0 ? PAL.spark : '#2f8aa8'; ctx.fillRect(X(cx + 1.5 * f) - u / 2, Y(4.5), u * 1.3, u * 1.3); const hx = throwing ? cx + 4 * f : cx + 8 * f, hy = throwing ? 0 : 11; ctx.strokeStyle = '#e8f4fa'; ctx.lineWidth = Math.max(1, 2 * u); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(X(cx + 6 * f), Y(7)); ctx.lineTo(X(hx), Y(hy)); ctx.stroke(); if (th.cool > FF_SHOW) { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(X(hx), Y(hy - 1), 2 * u, 0, Math.PI * 2); ctx.fill(); } }
	} else if (th.k === 'cart') {   // (rules 25) a mine cart: an iron tub on two wheels that turn as it rolls
		const roll = (th.x / 256) / 2.5, D = DECOR.crystal;
		ctx.fillStyle = '#3a3d44'; poly(ctx, [X(0), Y(1), X(w), Y(1), X(w - 1.5), Y(h - 3), X(1.5), Y(h - 3)]);
		ctx.fillStyle = '#5a5f68'; ctx.fillRect(X(0), Y(1), w * u, 1.2 * u); ctx.fillRect(X(2), Y(4), (w - 4) * u, u);
		ctx.fillStyle = D.gem; if (!th.held) { ctx.fillRect(X(4), Y(-0.5), 2 * u, 1.5 * u); ctx.fillStyle = D.gem2; ctx.fillRect(X(8), Y(-1), 2 * u, 2 * u); }
		for (const wx of [3.5, w - 3.5]) { ctx.fillStyle = '#23232b'; ctx.beginPath(); ctx.arc(X(wx), Y(h - 2), 2 * u, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#9aa0b8'; ctx.lineWidth = Math.max(1, 0.6 * u); ctx.beginPath(); ctx.moveTo(X(wx) + Math.cos(roll) * 1.6 * u, Y(h - 2) + Math.sin(roll) * 1.6 * u); ctx.lineTo(X(wx) - Math.cos(roll) * 1.6 * u, Y(h - 2) - Math.sin(roll) * 1.6 * u); ctx.stroke(); }
	} else if (th.k === 'wraith') {   // (rules 23) an ice wraith: a pale veil, see-through, trailing frost, two cold eyes
		const cx = w / 2, sway = Math.sin(time / 220 + th.id) * 1.2;
		ctx.globalAlpha = th.dead ? 0.3 : 0.6 + 0.15 * Math.sin(time / 300 + th.id);
		ctx.fillStyle = '#d8eef8'; poly(ctx, [X(cx), Y(0), X(cx + 5), Y(4), X(cx + 4 + sway), Y(h), X(cx + 1.5), Y(h - 2), X(cx - 1 + sway), Y(h), X(cx - 4 + sway), Y(h - 1), X(cx - 5), Y(4)]);
		ctx.globalAlpha = 1;
		if (!th.dead) { ctx.fillStyle = th.stun > 0 ? PAL.spark : '#2f8aa8'; ctx.fillRect(X(cx - 2.5), Y(4), 1.3 * u, 1.3 * u); ctx.fillRect(X(cx + 1.2), Y(4), 1.3 * u, 1.3 * u); }
	} else if (th.k === 'spinner') {   // (rules 23) a rime spinner: a frosted spider under its roof, legs splayed
		const cx = w / 2, twitch = Math.sin(time / 90 + th.id) * 0.6;
		ctx.strokeStyle = th.dead ? PAL.stoneDark : '#bcd4e0'; ctx.lineWidth = Math.max(1, u);
		ctx.beginPath(); for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) { ctx.moveTo(X(cx + sx * 2), Y(3 + i)); ctx.lineTo(X(cx + sx * (5 + i % 2)), Y(1 + i * 2 - twitch)); ctx.lineTo(X(cx + sx * 6.5), Y(h)); } ctx.stroke();
		ctx.fillStyle = th.dead ? PAL.stoneDark : '#e8f4fa'; poly(ctx, [X(cx), Y(0), X(cx + 3.5), Y(3.5), X(cx), Y(h), X(cx - 3.5), Y(3.5)]);
		if (!th.dead) { ctx.fillStyle = th.stun > 0 ? PAL.spark : '#2f8aa8'; ctx.fillRect(X(cx - 1.6), Y(3.5), u, u); ctx.fillRect(X(cx + 0.8), Y(3.5), u, u); }
	} else if (th.k === 'web') {
		ctx.strokeStyle = 'rgba(230,245,255,0.9)'; ctx.lineWidth = Math.max(1, 0.6 * u); ctx.beginPath();
		for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; ctx.moveTo(X(3 + Math.cos(a) * 3), Y(3 + Math.sin(a) * 3)); ctx.lineTo(X(3 - Math.cos(a) * 3), Y(3 - Math.sin(a) * 3)); } ctx.stroke();
	} else if (th.k === 'crab') {   // (rules 23) a shardcrab: a blue-white shell bristling with ice, a claw raised to shoot
		const f = th.face, cx = w / 2, step = th.dead ? 0 : Math.sin((th.x / 256) / 1.2) * 0.8, aim = th.cool > 100;
		ctx.strokeStyle = th.dead ? PAL.stoneDark : '#4f6a80'; ctx.lineWidth = Math.max(1, 0.8 * u); ctx.beginPath(); for (let i = 0; i < 3; i++) { const lx = cx - 4 + i * 4; ctx.moveTo(X(lx), Y(h - 2)); ctx.lineTo(X(lx + step), Y(h)); } ctx.stroke();
		ctx.fillStyle = th.dead ? PAL.stoneDark : '#7fb2d0'; poly(ctx, [X(cx - 6), Y(h - 1.5), X(cx - 5), Y(3), X(cx + 5), Y(3), X(cx + 6), Y(h - 1.5)]);
		ctx.fillStyle = th.dead ? PAL.stone : '#e8f4fa'; for (let i = 0; i < 3; i++) poly(ctx, [X(cx - 4 + i * 3), Y(3), X(cx - 3 + i * 3), Y(0.5), X(cx - 2 + i * 3), Y(3)]);
		if (!th.dead) { ctx.fillStyle = '#4f6a80'; poly(ctx, [X(cx + 5 * f), Y(aim ? 2 : 4), X(cx + 9 * f), Y(aim ? 1 : 3.5), X(cx + 8 * f), Y(aim ? 4 : 6)]); ctx.fillStyle = th.stun > 0 ? PAL.spark : '#0c1418'; ctx.fillRect(X(cx + 2 * f) - u / 2, Y(3.5), u, u); }
	} else if (th.k === 'shard') {
		ctx.fillStyle = '#e8f4fa'; poly(ctx, [X(0), Y(1.5), X(w), Y(0), X(w), Y(h)]);
	} else if (th.k === 'mole') {   // (rules 26) a rock mole: a stout brown body, great digging claws, a pink nose
		const f = th.face, cx = w / 2, dig = th.dead ? 0 : (th.cool > 10 ? 1 : 0);
		ctx.fillStyle = th.dead ? PAL.stoneDark : '#5a4636'; poly(ctx, [X(cx - 6), Y(h), X(cx - 5), Y(3), X(cx), Y(1), X(cx + 5), Y(3), X(cx + 6), Y(h)]);
		ctx.fillStyle = th.dead ? PAL.stone : '#7a6250'; poly(ctx, [X(cx - 4), Y(h - 3), X(cx - 3), Y(3.5), X(cx + 1), Y(2.5), X(cx - 1), Y(h - 3)]);
		ctx.fillStyle = th.dead ? PAL.stone : '#d8c8b0'; for (const d of [-1, 1]) for (let i = 0; i < 3; i++) poly(ctx, [X(cx + 5 * f + i * f), Y(h - 3 - dig), X(cx + 6.5 * f + i * f), Y(h - 1 - dig), X(cx + 5.5 * f + i * f), Y(h - 1 - dig)]);
		if (!th.dead) { ctx.fillStyle = '#e88a9a'; ctx.fillRect(X(cx + 5 * f) - u, Y(4), 2 * u, 1.5 * u); ctx.fillStyle = th.stun > 0 ? PAL.spark : '#0c0c10'; ctx.fillRect(X(cx + 2.5 * f) - u / 2, Y(3.5), u, u * 0.6); }
	} else if (th.k === 'golem') {   // (rules 26) a crystal golem: a body of slate, crystal growing from its shoulders; it rears up before it slams
		const f = th.face, cx = w / 2, D = DECOR.crystal, rear = th.st === 2 ? Math.min(4, (MF_REAR - th.ax) / 6) : 0, step = th.dead ? 0 : Math.sin((th.x / 256) / 3) * 1;
		ctx.fillStyle = th.dead ? PAL.stoneDark : '#3a3d48'; poly(ctx, [X(cx - 6 + step), Y(h), X(cx - 6), Y(h - 6), X(cx - 2), Y(h - 6), X(cx - 2 - step), Y(h)]); poly(ctx, [X(cx + 2 + step), Y(h), X(cx + 2), Y(h - 6), X(cx + 6), Y(h - 6), X(cx + 6 - step), Y(h)]);
		ctx.fillStyle = th.dead ? PAL.stoneDark : '#4a4e5c'; poly(ctx, [X(cx - 7), Y(h - 6), X(cx - 8), Y(6 - rear), X(cx - 3), Y(3 - rear), X(cx + 3), Y(3 - rear), X(cx + 8), Y(6 - rear), X(cx + 7), Y(h - 6)]);
		ctx.fillStyle = th.dead ? PAL.stone : D.gem; poly(ctx, [X(cx - 7), Y(6 - rear), X(cx - 6), Y(-1 - rear), X(cx - 4), Y(4 - rear)]); poly(ctx, [X(cx + 4), Y(4 - rear), X(cx + 6), Y(-2 - rear), X(cx + 7), Y(6 - rear)]);
		ctx.fillStyle = th.dead ? PAL.stoneDark : '#4a4e5c'; for (const d of [-1, 1]) ctx.fillRect(X(cx + d * 8.5 - 1.5), Y(7 - rear * 2), 3 * u, (7 + rear) * u);
		if (!th.dead) { ctx.fillStyle = th.stun > 0 ? PAL.spark : D.gem2; ctx.fillRect(X(cx + 2 * f) - u, Y(6 - rear), 2 * u, u); }
	} else if (th.k === 'sapper') {   // (rules 26) a kobold sapper: small, scaly, a miner's cap, a lit bomb in its hand while it has one
		const f = th.face, cx = w / 2, run = th.dead ? 0 : Math.sin((th.x / 256) / 1.5) * 1.2;
		ctx.strokeStyle = th.dead ? PAL.stoneDark : '#8a5a3a'; ctx.lineWidth = Math.max(1, u); ctx.beginPath(); ctx.moveTo(X(cx - 1), Y(h - 3)); ctx.lineTo(X(cx - 2 + run), Y(h)); ctx.moveTo(X(cx + 1), Y(h - 3)); ctx.lineTo(X(cx + 2 - run), Y(h)); ctx.moveTo(X(cx - 3 * f), Y(h - 4)); ctx.lineTo(X(cx - 6 * f), Y(h - 2)); ctx.stroke();
		ctx.fillStyle = th.dead ? PAL.stoneDark : '#b0703e'; poly(ctx, [X(cx - 3), Y(h - 3), X(cx - 3), Y(5), X(cx + 3), Y(5), X(cx + 3), Y(h - 3)]);
		ctx.fillStyle = th.dead ? PAL.stoneDark : '#b0703e'; poly(ctx, [X(cx - 2.5), Y(5), X(cx - 2), Y(2), X(cx + 2 + f * 2), Y(2.5), X(cx + 2.5 + f * 2), Y(5)]);
		ctx.fillStyle = th.dead ? PAL.stone : '#c9a43a'; poly(ctx, [X(cx - 3), Y(2.5), X(cx - 2), Y(0), X(cx + 2), Y(0), X(cx + 3), Y(2.5)]);
		if (!th.dead) { ctx.fillStyle = '#fff2a8'; ctx.fillRect(X(cx + 1.5 * f) - u / 2, Y(0.5), u, u); ctx.fillStyle = th.stun > 0 ? PAL.spark : '#ffd070'; ctx.fillRect(X(cx + 2 * f) - u / 2, Y(3), u, u);
			if (th.val < 3 && th.st !== 2) { ctx.fillStyle = PAL.iron; ctx.beginPath(); ctx.arc(X(cx + 5 * f), Y(6), 2 * u, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = (Math.floor(time / 80) % 2) ? '#ffb040' : '#fff2a8'; ctx.fillRect(X(cx + 5 * f) - u / 2, Y(3.5), u, u); } }
	} else if (th.k === 'glint') {   // (rules 26) a glint fly: a speck of crystal on blurred wings, glittering
		const flap = Math.floor(time / 40 + th.id) % 2;
		ctx.fillStyle = 'rgba(230,240,255,0.55)'; poly(ctx, [X(3), Y(2), X(0), Y(flap ? -1 : 1), X(1), Y(3)]); poly(ctx, [X(3), Y(2), X(6), Y(flap ? -1 : 1), X(5), Y(3)]);
		ctx.fillStyle = th.dead ? PAL.stoneDark : (Math.floor(time / 120 + th.id) % 3 === 0 ? DECOR.crystal.gemLit : DECOR.crystal.gem2); poly(ctx, [X(3), Y(1), X(4.5), Y(3), X(3), Y(5), X(1.5), Y(3)]);
	} else if (th.k === 'miner') {   // (rules 26) a lost miner: a pale shape in a miner's helmet, its lantern swinging; it fades as it drifts
		const f = th.face, cx = w / 2, bob = th.dead ? 0 : Math.sin(time / 260 + th.id) * 0.8, a = th.dead ? 0.4 : 0.55 + 0.15 * Math.sin(time / 300 + th.id);
		ctx.fillStyle = 'rgba(200,215,230,' + a + ')'; poly(ctx, [X(cx - 4), Y(h + bob), X(cx - 4.5), Y(5 + bob), X(cx - 2), Y(3 + bob), X(cx + 2), Y(3 + bob), X(cx + 4.5), Y(5 + bob), X(cx + 4), Y(h + bob), X(cx + 2), Y(h - 2 + bob), X(cx), Y(h + bob), X(cx - 2), Y(h - 2 + bob)]);
		ctx.fillStyle = 'rgba(120,110,80,' + a + ')'; poly(ctx, [X(cx - 4), Y(3.5 + bob), X(cx - 3), Y(0.5 + bob), X(cx + 3), Y(0.5 + bob), X(cx + 4), Y(3.5 + bob)]);
		if (!th.dead) { ctx.fillStyle = 'rgba(12,16,24,0.9)'; ctx.fillRect(X(cx + 1 * f) - u / 2, Y(5 + bob), u, u); ctx.fillRect(X(cx + 3 * f) - u / 2, Y(5 + bob), u, u);
			ctx.fillStyle = '#ffd070'; ctx.fillRect(X(cx + 5.5 * f) - u, Y(8 + bob + Math.sin(time / 200) * 0.5), 2 * u, 2.5 * u);
			if (th.val > 0) { ctx.fillStyle = PAL.spark; ctx.fillRect(X(cx - 5 * f) - u, Y(9 + bob), 2 * u, 2 * u); } }
	} else if (th.k === 'worm') {   // (rules 26) a tunnel worm: ringed, grey-pink, a round mouth of teeth (only what is out of the rock shows)
		const f = th.face, D = DECOR.crystal;
		ctx.fillStyle = th.dead ? PAL.stoneDark : '#a07a84'; ctx.fillRect(X(0), Y(1), w * u, (h - 2) * u);
		ctx.fillStyle = th.dead ? PAL.stoneDark : '#7a5a64'; for (let i = 1; i < 5; i++) ctx.fillRect(X(i * 3.2), Y(1), 0.8 * u, (h - 2) * u);
		if (!th.dead) { const mx = f > 0 ? w - 1 : 1; ctx.fillStyle = '#2a1018'; ctx.beginPath(); ctx.arc(X(mx), Y(h / 2), 3 * u, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = D.gemLit; for (let i = 0; i < 5; i++) { const a2 = i * 1.25; ctx.fillRect(X(mx) + Math.cos(a2) * 2.2 * u - u / 3, Y(h / 2) + Math.sin(a2) * 2.2 * u - u / 3, 0.7 * u, 0.7 * u); } }
	} else if (th.k === 'ram') {   // (rules 26) a quartz ram: a woolly grey body, great horns of quartz; head down when it charges
		const f = th.face, cx = w / 2, D = DECOR.crystal, down = th.st === 3 ? 2 : th.st === 2 ? (Math.floor(time / 60) % 2) : 0, step = th.dead ? 0 : Math.sin((th.x / 256) / (th.st === 3 ? 1 : 2)) * 1;
		ctx.fillStyle = th.dead ? PAL.stoneDark : '#5a5560'; for (const lx of [cx - 5, cx - 2, cx + 2, cx + 5]) ctx.fillRect(X(lx - 0.7 + step * Math.sign(lx - cx)), Y(h - 4), 1.4 * u, 4 * u);
		ctx.fillStyle = th.dead ? PAL.stoneDark : '#a8a4b0'; ctx.beginPath(); ctx.ellipse(X(cx - f), Y(h - 6.5), 6.5 * u, 3.5 * u, 0, 0, Math.PI * 2); ctx.fill();
		ctx.fillStyle = th.dead ? PAL.stoneDark : '#6a6670'; poly(ctx, [X(cx + 5 * f), Y(h - 8 + down), X(cx + 8.5 * f), Y(h - 7 + down), X(cx + 8 * f), Y(h - 4 + down), X(cx + 5 * f), Y(h - 5 + down)]);
		ctx.fillStyle = th.dead ? PAL.stone : D.gemLit; poly(ctx, [X(cx + 5 * f), Y(h - 9 + down), X(cx + 3 * f), Y(h - 12 + down), X(cx + 7 * f), Y(h - 11 + down), X(cx + 8 * f), Y(h - 8 + down), X(cx + 6.5 * f), Y(h - 6 + down)]);
		if (!th.dead) { ctx.fillStyle = th.stun > 0 ? PAL.spark : '#0c0c10'; ctx.fillRect(X(cx + 7 * f) - u / 2, Y(h - 6.5 + down), u, u); }
	} else if (th.k === 'slime' || th.k === 'slimelet') {   // (rules 26) a geode slime: a translucent violet blob with crystals inside
		const D = DECOR.crystal, sq = th.dead ? 0 : (th.vy < 0 ? -0.8 : th.vy > 0 ? 0.4 : Math.sin(time / 180 + th.id) * 0.4);
		ctx.fillStyle = th.dead ? 'rgba(90,80,100,0.8)' : 'rgba(170,110,230,0.75)'; ctx.beginPath(); ctx.ellipse(X(w / 2), Y(h / 2 + 0.5 - sq / 2), (w / 2 + sq) * u, (h / 2 - sq / 2) * u, 0, 0, Math.PI * 2); ctx.fill();
		ctx.fillStyle = th.dead ? PAL.stone : D.gem2; poly(ctx, [X(w * 0.35), Y(h - 1.5), X(w * 0.42), Y(h * 0.35), X(w * 0.5), Y(h - 1.5)]); ctx.fillStyle = th.dead ? PAL.stone : D.gemLit; poly(ctx, [X(w * 0.55), Y(h - 1.5), X(w * 0.65), Y(h * 0.45), X(w * 0.72), Y(h - 1.5)]);
		if (!th.dead) { ctx.fillStyle = th.stun > 0 ? PAL.spark : '#1a0c28'; ctx.fillRect(X(w / 2 - 1.5 + th.face * 1.5), Y(h * 0.35), u * 0.8, u); ctx.fillRect(X(w / 2 + 0.7 + th.face * 1.5), Y(h * 0.35), u * 0.8, u); }
	} else if (th.k === 'cogling' || th.k === 'hopper' || th.k === 'turret' || th.k === 'roller' || th.k === 'sentry' || th.k === 'drone' || th.k === 'boiler' || th.k === 'magnet') {   // (rules 28) the Clockwork Depths' automata: brass and iron
		const f = th.face, cx = w / 2, B = DECOR.clockwork, dead = th.dead, brass = dead ? PAL.stoneDark : B.brass, lit = dead ? PAL.stone : B.brassLit, iron = dead ? PAL.stoneDark : B.iron, eye = th.stun > 0 ? PAL.spark : '#ff7a3a';
		const step = dead ? 0 : Math.sin((th.x / 256) / 1.6) * 1;
		if (th.k === 'cogling') {   // a little wind-up walker, its key turning on its back
			ctx.strokeStyle = iron; ctx.lineWidth = Math.max(1, u); ctx.beginPath(); ctx.moveTo(X(cx - 2), Y(h - 3)); ctx.lineTo(X(cx - 2 + step), Y(h)); ctx.moveTo(X(cx + 2), Y(h - 3)); ctx.lineTo(X(cx + 2 - step), Y(h)); ctx.stroke();
			ctx.fillStyle = brass; ctx.beginPath(); ctx.arc(X(cx), Y(h - 5), 3.5 * u, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = lit; ctx.fillRect(X(cx - 2), Y(h - 7.5), 2 * u, u);
			const kt = dead ? 0 : Math.sin(time / 90 + th.id); ctx.fillStyle = iron; ctx.fillRect(X(cx - 4 * f) - u / 2, Y(h - 6), u, 2 * u); ctx.fillRect(X(cx - 5.5 * f) - u / 2, Y(h - 7 + kt), u, (2 - kt) * u);
			if (!dead) { ctx.fillStyle = eye; ctx.fillRect(X(cx + 1.5 * f) - u / 2, Y(h - 6), u, u); }
		} else if (th.k === 'hopper') {   // a body on a coiled spring
			const sq = th.vy < 0 ? 2 : th.vy > 0 ? 1 : 0;
			ctx.strokeStyle = dead ? PAL.stone : '#9aa0b8'; ctx.lineWidth = Math.max(1, 0.8 * u); ctx.beginPath(); for (let i = 0; i <= 4; i++) { const yy = h - i * (1 + sq * 0.4); ctx.lineTo(X(cx + (i % 2 ? 2 : -2)), Y(yy)); } ctx.stroke();
			ctx.fillStyle = brass; poly(ctx, [X(cx - 5), Y(h - 5 - sq * 2), X(cx - 4), Y(0), X(cx + 4), Y(0), X(cx + 5), Y(h - 5 - sq * 2)]); ctx.fillStyle = lit; ctx.fillRect(X(cx - 3), Y(1), 2 * u, (h - 8) * u);
			if (!dead) { ctx.fillStyle = eye; ctx.fillRect(X(cx + 2 * f) - u, Y(2.5), 2 * u, u); }
		} else if (th.k === 'turret') {   // a squat housing bolted down, its barrel to you
			ctx.fillStyle = iron; poly(ctx, [X(0), Y(h), X(1), Y(h - 3), X(w - 1), Y(h - 3), X(w), Y(h)]);
			ctx.fillStyle = brass; ctx.beginPath(); ctx.arc(X(cx), Y(h - 4), 5 * u, Math.PI, 0); ctx.fill(); ctx.fillStyle = lit; ctx.fillRect(X(cx - 3), Y(h - 8), 2 * u, u);
			ctx.fillStyle = iron; ctx.fillRect(f > 0 ? X(cx + 2) : X(cx - 8), Y(h - 7), 6 * u, 2 * u); if (!dead && th.cool > 100) { ctx.fillStyle = '#ffd070'; ctx.fillRect(f > 0 ? X(cx + 8) : X(cx - 9), Y(h - 7.5), u, 3 * u); }
			if (!dead) { ctx.fillStyle = eye; ctx.fillRect(X(cx - u / 2 / u), Y(h - 6), u, u); }
		} else if (th.k === 'roller') {   // a spoked wheel with an eye at its hub
			const a0 = (th.x / 256) / 6;
			ctx.fillStyle = iron; ctx.beginPath(); ctx.arc(X(cx), Y(h / 2), 6 * u, 0, Math.PI * 2); ctx.fill();
			ctx.strokeStyle = brass; ctx.lineWidth = Math.max(1, u); ctx.beginPath(); ctx.arc(X(cx), Y(h / 2), 5 * u, 0, Math.PI * 2); ctx.stroke();
			ctx.beginPath(); for (let i = 0; i < 3; i++) { const a = a0 + i * Math.PI / 3; ctx.moveTo(X(cx) + Math.cos(a) * 5 * u, Y(h / 2) + Math.sin(a) * 5 * u); ctx.lineTo(X(cx) - Math.cos(a) * 5 * u, Y(h / 2) - Math.sin(a) * 5 * u); } ctx.stroke();
			if (!dead) { ctx.fillStyle = th.st === 2 ? '#ffd070' : eye; ctx.beginPath(); ctx.arc(X(cx), Y(h / 2), 1.6 * u, 0, Math.PI * 2); ctx.fill(); }
		} else if (th.k === 'sentry') {   // an armoured automaton, its shield to the front
			ctx.fillStyle = iron; ctx.fillRect(X(cx - 4 + step), Y(h - 6), 3 * u, 6 * u); ctx.fillRect(X(cx + 1 - step), Y(h - 6), 3 * u, 6 * u);
			ctx.fillStyle = dead ? PAL.stoneDark : '#4a4e58'; poly(ctx, [X(cx - 5), Y(h - 6), X(cx - 5), Y(5), X(cx), Y(3), X(cx + 5), Y(5), X(cx + 5), Y(h - 6)]);
			ctx.fillStyle = brass; poly(ctx, [X(cx - 3.5), Y(5), X(cx - 3), Y(0), X(cx + 3), Y(0), X(cx + 3.5), Y(5)]);
			if (!dead) { ctx.fillStyle = eye; ctx.fillRect(X(cx - 2), Y(2.5), 4 * u, u); }
			ctx.fillStyle = brass; poly(ctx, [X(cx + 5 * f), Y(5), X(cx + 8 * f), Y(6), X(cx + 8 * f), Y(h - 5), X(cx + 5 * f), Y(h - 3)]); ctx.fillStyle = lit; ctx.fillRect(X(cx + 6.5 * f) - u / 2, Y(7), u, (h - 13) * u);
		} else if (th.k === 'drone') {   // a copper body under a whirring rotor
			const blur = Math.floor(time / 30) % 2;
			ctx.fillStyle = 'rgba(220,220,230,0.6)'; ctx.fillRect(X(blur ? 0 : 1), Y(0), (blur ? w : w - 2) * u, 0.8 * u); ctx.fillStyle = iron; ctx.fillRect(X(cx - 0.5), Y(0.5), u, 2 * u);
			ctx.fillStyle = dead ? PAL.stoneDark : '#b8703a'; poly(ctx, [X(1), Y(3), X(w - 1), Y(3), X(w - 2), Y(h), X(2), Y(h)]); ctx.fillStyle = dead ? PAL.stone : '#e0a070'; ctx.fillRect(X(2), Y(3.5), (w - 4) * u, u);
			if (!dead) { ctx.fillStyle = eye; ctx.fillRect(X(cx + 2 * f) - u / 2, Y(5), u, u); }
		} else if (th.k === 'boiler') {   // a round boiler on stumpy legs; it shakes and glows when it hisses
			const hiss = th.st === 2 && !dead, jit = hiss ? (Math.floor(time / 30) % 2 ? 0.6 : -0.6) : 0;
			ctx.fillStyle = iron; ctx.fillRect(X(cx - 4 + step), Y(h - 3), 2 * u, 3 * u); ctx.fillRect(X(cx + 2 - step), Y(h - 3), 2 * u, 3 * u);
			ctx.fillStyle = hiss ? '#c85a2a' : brass; ctx.beginPath(); ctx.arc(X(cx + jit), Y(h - 7), 5.5 * u, 0, Math.PI * 2); ctx.fill();
			ctx.fillStyle = iron; ctx.fillRect(X(cx - 5.5 + jit), Y(h - 7.5), 11 * u, u); ctx.fillRect(X(cx - 1 + jit), Y(0), 2 * u, 2 * u);
			if (hiss) { ctx.fillStyle = 'rgba(235,235,240,0.7)'; for (let i = 0; i < 3; i++) ctx.fillRect(X(cx - 1 + jit + i), Y(-1 - i * 1.5 - (time / 40 % 2)), 2 * u, u); }
			if (!dead) { ctx.fillStyle = eye; ctx.fillRect(X(cx + 2 * f + jit) - u / 2, Y(h - 9.5), u, u); }
		} else {   // a magnet bot: a squat body under a great horseshoe, sparks between its poles when it draws you
			ctx.fillStyle = iron; poly(ctx, [X(1), Y(h), X(2), Y(h - 5), X(w - 2), Y(h - 5), X(w - 1), Y(h)]);
			ctx.strokeStyle = dead ? PAL.stoneDark : '#c83a3a'; ctx.lineWidth = Math.max(1, 2.4 * u); ctx.beginPath(); ctx.arc(X(cx), Y(h - 6), 4 * u, Math.PI, 0); ctx.stroke();
			ctx.fillStyle = dead ? PAL.stone : '#d8dce4'; ctx.fillRect(X(cx - 5.2), Y(h - 6.5), 2.4 * u, 1.5 * u); ctx.fillRect(X(cx + 2.8), Y(h - 6.5), 2.4 * u, 1.5 * u);
			if (!dead && th.st === 2) { ctx.strokeStyle = 'rgba(150,200,255,0.8)'; ctx.lineWidth = Math.max(1, 0.6 * u); ctx.beginPath(); for (let i = 0; i < 3; i++) { const r = 6 + ((time / 50 + i * 3) % 9); ctx.arc(X(cx + f * 2), Y(h - 6), r * u, f > 0 ? -0.5 : Math.PI - 0.5, f > 0 ? 0.5 : Math.PI + 0.5); } ctx.stroke(); }
			if (!dead) { ctx.fillStyle = eye; ctx.fillRect(X(cx + 2 * f) - u / 2, Y(h - 3.5), u, u); }
		}
	} else if (th.k === 'bolt') {   // (rules 28) a turret's bolt
		const d = th.vx < 0 ? -1 : 1, P0 = (v) => X(d > 0 ? v : w - v); ctx.fillStyle = DECOR.clockwork.brass; poly(ctx, [P0(0), Y(0.5), P0(w - 2), Y(0.5), P0(w), Y(1.5), P0(w - 2), Y(h - 0.5), P0(0), Y(h - 0.5)]);   // (point first)
	} else if (th.k === 'spark') {   // (rules 28) a drone's spark
		ctx.fillStyle = Math.floor(time / 50) % 2 ? '#fff2a8' : '#ffb040'; poly(ctx, [X(2), Y(0), X(4), Y(2), X(2), Y(4), X(0), Y(2)]);
	} else if (th.k === 'mothercap') {   // (rules 29) Mother Cap: a great mushroom rooted in her grotto, her cap broad and spotted; breathing, her gills glow open
		const D = DECOR.hollows, cx = w / 2, open = th.st === 2, heave = th.st === 1 ? Math.sin(time / 50) * 0.8 : Math.sin(time / 500) * 0.5, flash = th.tp > 0 && Math.floor(time / 50) % 2, rage = th.hp <= 7;
		ctx.fillStyle = D.root || '#6b4a2e'; for (const d of [-1, 1]) for (let i = 0; i < 3; i++) poly(ctx, [X(cx + d * (4 + i * 3)), Y(h), X(cx + d * (6 + i * 5)), Y(h + 0.3), X(cx + d * (3 + i * 2)), Y(h - 4)]);
		ctx.fillStyle = flash ? '#ffffff' : D.stem; poly(ctx, [X(cx - 7), Y(h), X(cx - 6), Y(16 + heave), X(cx + 6), Y(16 + heave), X(cx + 7), Y(h)]);
		ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(X(cx + 2), Y(17 + heave), 4 * u, (h - 17) * u);
		if (open) { ctx.fillStyle = D.glow; for (let i = 0; i < 9; i++) ctx.fillRect(X(cx - 17 + i * 4), Y(14 + heave), 1.6 * u, 4 * u); ctx.globalAlpha = 0.35 + 0.25 * Math.sin(time / 120); ctx.fillStyle = D.glow; ctx.beginPath(); ctx.ellipse(X(cx), Y(16 + heave), 20 * u, 5 * u, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; }
		else { ctx.fillStyle = D.capDark; poly(ctx, [X(cx - 19), Y(14 + heave), X(cx + 19), Y(14 + heave), X(cx + 15), Y(17 + heave), X(cx - 15), Y(17 + heave)]); }
		ctx.fillStyle = flash ? '#ffffff' : rage ? '#a0386a' : D.cap; poly(ctx, [X(cx - 20), Y(14 + heave), X(cx - 17), Y(6 + heave), X(cx - 9), Y(1 + heave), X(cx), Y(0 + heave), X(cx + 9), Y(1 + heave), X(cx + 17), Y(6 + heave), X(cx + 20), Y(14 + heave)]);
		ctx.fillStyle = D.capLit; for (const [sx, sy, r] of [[-10, 6, 2.4], [3, 3.5, 2], [12, 8, 1.8], [-3, 9, 1.4], [-15, 11, 1.2]]) { ctx.beginPath(); ctx.arc(X(cx + sx), Y(sy + heave), r * u, 0, Math.PI * 2); ctx.fill(); }
		if (!th.dead) { const f = th.face; ctx.fillStyle = open ? D.glow : '#2a1838'; ctx.beginPath(); ctx.ellipse(X(cx - 2.5 + f * 1.5), Y(22 + heave), 1.4 * u, (open ? 0.6 : 1.8) * u, 0, 0, Math.PI * 2); ctx.ellipse(X(cx + 2.5 + f * 1.5), Y(22 + heave), 1.4 * u, (open ? 0.6 : 1.8) * u, 0, 0, Math.PI * 2); ctx.fill(); }
	} else if (th.k === 'tortoise') {   // (rules 23) a glacier tortoise: a shell of glacier ice on stumpy legs, frost spreading under it
		const f = th.face, cx = w / 2, step = th.dead ? 0 : Math.sin((th.x / 256) / 2) * 0.8;
		ctx.fillStyle = th.dead ? PAL.stoneDark : '#6b7a5a'; poly(ctx, [X(cx - 6 + step), Y(h), X(cx - 6), Y(h - 3), X(cx - 3), Y(h - 3), X(cx - 3 - step), Y(h)]); poly(ctx, [X(cx + 3 + step), Y(h), X(cx + 3), Y(h - 3), X(cx + 6), Y(h - 3), X(cx + 6 - step), Y(h)]);
		ctx.fillStyle = th.dead ? PAL.stoneDark : '#6b7a5a'; poly(ctx, [X(cx + 6 * f), Y(h - 3), X(cx + 9 * f), Y(h - 5), X(cx + 9 * f), Y(h - 2)]);
		ctx.fillStyle = th.dead ? PAL.stoneDark : '#7fb2d0'; poly(ctx, [X(cx - 8), Y(h - 2), X(cx - 6), Y(2), X(cx), Y(0), X(cx + 6), Y(2), X(cx + 8), Y(h - 2)]);
		ctx.fillStyle = th.dead ? PAL.stone : '#d8eef8'; poly(ctx, [X(cx - 5), Y(h - 4), X(cx - 4), Y(3), X(cx + 1), Y(1.5), X(cx - 1), Y(h - 4)]);
		if (!th.dead) { ctx.fillStyle = th.stun > 0 ? PAL.spark : '#0c1418'; ctx.fillRect(X(cx + 8 * f) - u / 2, Y(h - 4.5), u, u); }
	} else if (th.k === 'snowball') {
		ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(X(3), Y(3), 3 * u, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#c9dde8'; ctx.fillRect(X(3), Y(3), 2 * u, 2 * u);
	} else if (th.k === 'icicle') {   // (rules 21) a great icicle; it trembles before it drops
		const jit = th.st === 1 ? (Math.floor(time / 40) % 2 ? 0.6 : -0.6) : 0, D = DECOR.frost;
		ctx.fillStyle = D.iceDark; poly(ctx, [X(0 + jit), Y(0), X(w + jit), Y(0), X(w / 2 + jit), Y(h)]);
		ctx.fillStyle = D.iceLit; poly(ctx, [X(1 + jit), Y(0), X(2.5 + jit), Y(0), X(w / 2 + jit), Y(h - 3)]);
	} else if (th.k === 'shambler') {   // (rules 19) a shroom shambler: a hulking stalk under a broad cap, arms of root, a slow sway
		const f = th.face, cx = w / 2, D = DECOR.hollows, sway = th.dead ? 0 : Math.sin(time / 300 + th.id) * 0.8, step = th.dead ? 0 : Math.sin((th.x / 256) / 3) * 1.2;
		ctx.fillStyle = th.dead ? PAL.stoneDark : '#cfc2a2'; poly(ctx, [X(cx - 4 + step), Y(h), X(cx - 4), Y(8), X(cx + 4), Y(8), X(cx + 4 - step), Y(h)]);
		ctx.strokeStyle = th.dead ? PAL.stoneDark : '#8a7350'; ctx.lineWidth = Math.max(1, 1.5 * u); ctx.lineCap = 'round';
		ctx.beginPath(); ctx.moveTo(X(cx - 4), Y(10)); ctx.lineTo(X(cx - 7 + sway), Y(15)); ctx.moveTo(X(cx + 4), Y(10)); ctx.lineTo(X(cx + 7 + sway), Y(15)); ctx.stroke();
		ctx.fillStyle = th.dead ? PAL.stoneDark : D.capDark; poly(ctx, [X(cx - 8 + sway), Y(9), X(cx - 6 + sway), Y(2), X(cx + sway), Y(-1), X(cx + 6 + sway), Y(2), X(cx + 8 + sway), Y(9)]);
		ctx.fillStyle = th.dead ? PAL.stone : D.cap; poly(ctx, [X(cx - 6 + sway), Y(7), X(cx - 4 + sway), Y(2.5), X(cx + 1 + sway), Y(1), X(cx - 1 + sway), Y(6)]);
		if (!th.dead) { ctx.fillStyle = D.capLit; for (const [px, py] of [[-4, 4], [2, 3], [5, 6]]) ctx.fillRect(X(cx + px + sway), Y(py), 1.3 * u, 1.3 * u); ctx.fillStyle = th.stun > 0 ? PAL.spark : D.glow; ctx.fillRect(X(cx + 2 * f), Y(11), 1.2 * u, 1.2 * u); }
	} else if (th.k === 'mycelid') {   // (rules 19) a mycelid: a knot of pale threads; hanging, a strand to its roof; down, it crawls on them
		const cx = w / 2, hang = th.st === 0 && !th.dead, wav = Math.sin(time / 200 + th.id);
		ctx.strokeStyle = th.dead ? PAL.stoneDark : 'rgba(230,235,245,0.85)'; ctx.lineWidth = Math.max(1, 0.7 * u);
		ctx.beginPath(); if (hang) { ctx.moveTo(X(cx), Y(0)); ctx.lineTo(X(cx), Y(-4)); }
		for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + wav * 0.3; ctx.moveTo(X(cx), Y(5)); ctx.lineTo(X(cx + Math.cos(a) * 5), Y(5 + Math.sin(a) * (hang ? 5 : 4) + (hang ? 1 : 0))); }
		ctx.stroke();
		ctx.fillStyle = th.dead ? PAL.stone : '#e8e4f0'; poly(ctx, [X(cx - 2.5), Y(5), X(cx), Y(2.5), X(cx + 2.5), Y(5), X(cx), Y(7.5)]);
		if (!th.dead) { ctx.fillStyle = th.stun > 0 ? PAL.spark : DECOR.hollows.glow; ctx.fillRect(X(cx - 0.6), Y(4.4), 1.2 * u, 1.2 * u); }
	} else if (th.k === 'beetle') {   // (rules 19) a hollow beetle: a domed shell on six legs; curling, then a rolling ball with spinning ridges
		const f = th.face, cx = w / 2, ball = th.st >= 1 && !th.dead, dazed = th.cool > 0 && !th.dead;
		if (ball) {
			const spin = th.st === 2 ? (th.x / 256) / 3 * f : 0, r = 4.5;
			ctx.fillStyle = '#3e3550'; poly(ctx, Array.from({ length: 8 }, (_, i) => { const a = i / 8 * Math.PI * 2; return [X(cx + Math.cos(a) * r), Y(h - r + Math.sin(a) * r)]; }).flat());
			ctx.strokeStyle = '#8a7fa8'; ctx.lineWidth = Math.max(1, 0.8 * u); ctx.beginPath(); for (let i = 0; i < 3; i++) { const a = spin + i * Math.PI / 3; ctx.moveTo(X(cx + Math.cos(a) * r), Y(h - r + Math.sin(a) * r)); ctx.lineTo(X(cx - Math.cos(a) * r), Y(h - r - Math.sin(a) * r)); } ctx.stroke();
		} else {
			ctx.strokeStyle = th.dead ? PAL.stoneDark : '#2a2433'; ctx.lineWidth = Math.max(1, 0.8 * u); ctx.beginPath(); for (let i = 0; i < 3; i++) { const lx = cx - 4 + i * 4, k2 = th.dead ? 0 : Math.sin((th.x / 256) / 1.5 + i) * 1.2; ctx.moveTo(X(lx), Y(h - 2)); ctx.lineTo(X(lx + k2), Y(h)); } ctx.stroke();
			ctx.fillStyle = th.dead ? PAL.stoneDark : '#3e3550'; poly(ctx, [X(cx - 6), Y(h - 1.5), X(cx - 5), Y(3), X(cx), Y(1.5), X(cx + 5), Y(3), X(cx + 6), Y(h - 1.5)]);
			ctx.fillStyle = th.dead ? PAL.stone : '#8a7fa8'; poly(ctx, [X(cx - 4), Y(h - 3), X(cx - 3), Y(3.5), X(cx + 1), Y(2.5), X(cx - 1), Y(h - 3)]);
			if (!th.dead) { ctx.fillStyle = th.stun > 0 || dazed ? PAL.spark : PAL.danger; ctx.fillRect(X(cx + 5 * f) - u / 2, Y(4), u, u); }
		}
	} else if (th.k === 'toad') {   // (rules 19) a cap toad: a squat, warty, cap-spotted frog; stretched long in a leap
		const f = th.face, cx = w / 2, air = th.vy !== 0 && !th.dead, D = DECOR.hollows, sq = air ? 1.25 : 1;
		ctx.fillStyle = th.dead ? PAL.stoneDark : '#4f7a5a'; poly(ctx, [X(cx - 6), Y(h), X(cx - 6), Y(h - 5 * sq), X(cx - 2), Y(h - 8 * sq), X(cx + 4 * f), Y(h - 7 * sq), X(cx + 6), Y(h - 3), X(cx + 6), Y(h)]);
		ctx.fillStyle = th.dead ? PAL.stone : D.cap; for (const [px, py] of [[-3, 6], [0, 7.5], [2, 5]]) ctx.fillRect(X(cx + px), Y(h - py * sq), 1.4 * u, 1.2 * u);
		if (air) { ctx.strokeStyle = '#4f7a5a'; ctx.lineWidth = Math.max(1, u); ctx.beginPath(); ctx.moveTo(X(cx - 4 * f), Y(h - 1)); ctx.lineTo(X(cx - 8 * f), Y(h + 2)); ctx.stroke(); }
		if (!th.dead) { ctx.fillStyle = '#f0e8a0'; ctx.fillRect(X(cx + 3 * f) - u / 2, Y(h - 7.5 * sq), 1.4 * u, 1.4 * u); ctx.fillStyle = th.stun > 0 ? PAL.spark : '#1a1420'; ctx.fillRect(X(cx + 3.4 * f) - u / 3, Y(h - 7.2 * sq), 0.7 * u, 0.7 * u); }
	} else if (th.k === 'sporeball') {   // what it spits: a pale ball trailing dust
		ctx.fillStyle = '#d6e696'; poly(ctx, [X(3), Y(0), X(6), Y(3), X(3), Y(6), X(0), Y(3)]);
		ctx.fillStyle = 'rgba(214,230,150,0.5)'; ctx.fillRect(X(3 - Math.sign(th.vx || 1) * 4), Y(2), 2 * u, 2 * u);
	} else if (th.k === 'puff') {   // (rules 16) a puffball: a pale round of fungus, freckled, that breathes a little
		const br = Math.sin(time / 500 + th.id) * 0.5;
		ctx.fillStyle = '#b8a27a'; poly(ctx, [X(1), Y(h), X(0), Y(4 - br), X(2), Y(1 - br), X(5), Y(0 - br), X(8), Y(1 - br), X(w), Y(4 - br), X(w - 1), Y(h)]);
		ctx.fillStyle = '#e8dcb8'; poly(ctx, [X(1.5), Y(4 - br), X(3), Y(1.5 - br), X(6), Y(1 - br), X(4), Y(4 - br)]);
		ctx.fillStyle = '#8a7350'; for (const [px, py] of [[3, 5], [6, 3], [7, 6]]) ctx.fillRect(X(px), Y(py - br), u, u);
	} else if (th.k === 'wisp') {
		const pulse = 0.55 + 0.25 * Math.sin(time / 160 + th.id), away = th.cool > 0;
		for (let i = 3; i >= 1; i--) { const sway = Math.sin(time / 130 + th.id + i) * 1.5; ctx.globalAlpha = (away ? 0.12 : 0.28) / i; ctx.fillStyle = '#b48cff'; const r = 3 - i * 0.6; poly(ctx, [X(w / 2 - th.face * i * 2.2 + sway - r), Y(h / 2 + i * 1.6), X(w / 2 - th.face * i * 2.2 + sway), Y(h / 2 + i * 1.6 - r), X(w / 2 - th.face * i * 2.2 + sway + r), Y(h / 2 + i * 1.6), X(w / 2 - th.face * i * 2.2 + sway), Y(h / 2 + i * 1.6 + r)]); }   // (stage B: a trail of fading puffs)
		ctx.globalAlpha = away ? 0.3 : pulse; ctx.fillStyle = '#b48cff'; poly(ctx, [X(w / 2), Y(-2), X(w + 1), Y(h / 2), X(w / 2 + 2), Y(h + 2), X(w / 2), Y(h - 1), X(w / 2 - 2), Y(h + 2), X(-1), Y(h / 2)]);
		ctx.globalAlpha = away ? 0.5 : 1; ctx.fillStyle = '#ffffff'; ctx.fillRect(X(w / 2 - 2.5 + th.face), Y(3.5), u * 1.4, u * 1.4); ctx.fillRect(X(w / 2 + 1 + th.face), Y(3.5), u * 1.4, u * 1.4);
		ctx.globalAlpha = 1;
	} else if (th.k === 'slab') {
		ctx.fillStyle = '#3d3a30'; ctx.fillRect(X(0), Y(0), w * u, h * u);
		ctx.fillStyle = '#e8c14a'; ctx.fillRect(X(0), Y(h - 3), w * u, 2 * u);
		ctx.fillStyle = PAL.danger; poly(ctx, [X(w / 2 - 3), Y(h - 6), X(w / 2 + 3), Y(h - 6), X(w / 2), Y(h - 3)]);
	} else if (th.k === 'stone') {
		// a round stone: it shakes before it rolls, and its mark goes round as it does
		const cx = w / 2 + (th.st === 1 ? Math.round(Math.sin(time / 22 + th.id)) : 0), cy = h / 2, r = w / 2;
		const turn = th.st === 2 ? th.x / 1792 : 0;   // (subpixels over 256, over its radius of 7 px)
		ctx.fillStyle = '#4a4d55'; ctx.beginPath(); ctx.arc(X(cx), Y(cy), r * u, 0, Math.PI * 2); ctx.fill();
		ctx.fillStyle = '#6b6f79'; ctx.beginPath(); ctx.arc(X(cx - 1.5), Y(cy - 1.5), (r - 2.5) * u, 0, Math.PI * 2); ctx.fill();
		ctx.fillStyle = th.st ? PAL.danger : '#2c2e34';
		for (let i = 0; i < 3; i++) { const a = turn + i * 2.094; ctx.fillRect(X(cx + Math.cos(a) * 3.5 - 1), Y(cy + Math.sin(a) * 3.5 - 1), 2 * u, 2 * u); }
	} else if (th.k === 'armour') {
		const f = th.face, cx = w / 2, awake = th.st !== 0 && !th.dead, rising = awake && th.ax > 0, bob = awake && !rising ? Math.round(Math.sin(time / 120)) : 0;
		const steel = th.dead ? PAL.stoneDark : awake ? '#8d949c' : '#5b5f66', dark = th.dead ? '#20242a' : awake ? '#555b63' : '#3a3d43';
		const march = awake && !rising && Math.abs(th.vx || 0) > 20 ? Math.sin((th.x / 256) / 2.2) * 2 : 0;   // (stage B: its legs step with the ground it covers)
		ctx.fillStyle = dark; poly(ctx, [X(cx - 5), Y(15), X(cx - 6), Y(8), X(cx - 4), Y(5), X(cx + 4), Y(5), X(cx + 6), Y(8), X(cx + 5), Y(15)]);   // the body
		poly(ctx, [X(cx - 4.5), Y(15), X(cx - 0.8), Y(15), X(cx - 1.2 + march), Y(h), X(cx - 5 + march), Y(h)]); poly(ctx, [X(cx + 0.8), Y(15), X(cx + 4.5), Y(15), X(cx + 5 - march), Y(h), X(cx + 1.2 - march), Y(h)]);   // and its 2 legs
		ctx.fillStyle = steel; poly(ctx, [X(cx - 4), Y(13), X(cx - 5), Y(7), X(cx), Y(5), X(cx + 5), Y(7), X(cx + 4), Y(13), X(cx), Y(15)]);   // breastplate
		ctx.fillStyle = steel; poly(ctx, [X(cx - 3), Y(5 + bob), X(cx - 3), Y(1 + bob), X(cx), Y(-1 + bob), X(cx + 3), Y(1 + bob), X(cx + 3), Y(5 + bob)]);   // helm
		ctx.fillStyle = '#e8c14a'; ctx.fillRect(X(cx - 4), Y(7), 8 * u, u);
		if (awake) { ctx.fillStyle = th.stun > 0 ? PAL.spark : rising && Math.floor(time / 80) % 2 ? PAL.fireHot : PAL.danger; ctx.fillRect(X(cx - 2 + f), Y(2 + bob), 4 * u, 1.3 * u); }   // its visor lights
		else if (!th.dead) { ctx.fillStyle = '#15181c'; ctx.fillRect(X(cx - 2), Y(2), 4 * u, 1.3 * u); }
		const lift = rising ? 4 : 0;   // (rising to strike: the blade comes up)
		ctx.fillStyle = steel; poly(ctx, [X(cx + f * 6), Y(h - 2 - lift), X(cx + f * 7), Y((awake ? 3 : 6) - lift * 1.5), X(cx + f * 8), Y(h - 2 - lift)]);   // its blade, point up
	} else if (th.k === 'ember') {
		const hop = th.vy !== 0, gl = Math.sin(time / 110 + th.id) > 0;
		const sq = th.dead ? 1 : th.vy < -20 ? 1.18 : th.vy > 20 ? 1.05 : 0.9 + Math.abs(Math.sin(time / 150 + th.id)) * 0.08;   // (stage B: tall leaping, squat on the ground, pulsing as it waits)
		ctx.save(); ctx.translate(X(w / 2), Y(h)); ctx.scale(1 / Math.sqrt(sq), sq); ctx.translate(-X(w / 2), -Y(h));
		if (!th.dead) { const lick = Math.sin(time / 70 + th.id * 2); ctx.fillStyle = PAL.fire; poly(ctx, [X(w / 2 - 1.5), Y(1), X(w / 2 + lick), Y(-3.5 - Math.abs(lick)), X(w / 2 + 1.5), Y(1)]); }
		ctx.fillStyle = th.dead ? PAL.stoneDark : '#a8320f'; poly(ctx, [X(w / 2), Y(hop ? -2 : 0), X(w), Y(h / 2), X(w - 1), Y(h), X(1), Y(h), X(0), Y(h / 2)]);
		if (!th.dead) { ctx.fillStyle = gl ? PAL.fireHot : PAL.fire; poly(ctx, [X(w / 2), Y(2), X(w - 2), Y(h - 1), X(2), Y(h - 1)]); ctx.fillStyle = '#ffffff'; ctx.fillRect(X(w / 2 + th.face) - u / 2, Y(4), u * 1.3, u * 1.3); }
		ctx.restore();
	} else if (th.k === 'eel') {   // (stage B: a ripple runs down its body from the head to the tail; dead, it lies still)
		const f = th.face, dead = th.dead, n = 7, head = f > 0 ? w - 1 : 1, tail = f > 0 ? 0 : w;
		const pt = (i) => { const t = i / (n - 1), x = head + (tail - head) * t, y = h / 2 + (dead ? 0 : Math.sin(time / 80 + th.id - t * 5) * 1.6 * t); return [X(x), Y(y)]; };
		ctx.lineCap = 'round'; ctx.lineJoin = 'round';
		for (const [col, wd] of [[dead ? PAL.stoneDark : '#1f6f86', 4.2], [dead ? PAL.stone : '#7fe3f5', 1.6]]) {
			ctx.strokeStyle = col; ctx.lineWidth = Math.max(1, wd * u); ctx.beginPath();
			for (let i = 0; i < n; i++) { const [px, py] = pt(i); if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); } ctx.stroke();
		}
		{ const [tx, ty] = pt(n - 1), fl = dead ? 0 : Math.sin(time / 60 + th.id) * 1.5; ctx.fillStyle = dead ? PAL.stoneDark : '#1f6f86'; poly(ctx, [tx, ty, tx - f * 2.5 * u, ty - (1.8 + fl) * u, tx - f * 2.5 * u, ty + (1.8 - fl) * u]); }   // its tail fin
		if (!dead) { const [hx, hy] = pt(0); ctx.fillStyle = th.stun > 0 ? PAL.spark : PAL.danger; ctx.fillRect(hx - f * 1.2 * u - u / 2, hy - 1.4 * u, u * 1.2, u * 1.2); }
	} else if (th.k === 'grasp') {
		const hold = th.st === 2, reach = hold ? 9 : 3 + Math.sin(time / 300 + th.id) * 1.5;
		ctx.fillStyle = th.dead ? PAL.stoneDark : '#243a44'; poly(ctx, [X(0), Y(h), X(2), Y(3), X(w - 2), Y(3), X(w), Y(h)]);
		ctx.strokeStyle = th.dead ? PAL.stoneDark : '#4fc3d9'; ctx.lineWidth = Math.max(1, u * 1.3);
		// (stage B: each finger has a knuckle; they flex one after another as it waits, and close as it holds)
		ctx.lineCap = 'round'; ctx.beginPath();
		[2, 6, 10].forEach((fx0, i) => { const fl = th.dead ? 0 : hold ? 2.5 : Math.sin(time / 180 + th.id + i * 1.3) * 1.4, sp = (fx0 - 6) * 0.3; ctx.moveTo(X(fx0), Y(3)); ctx.lineTo(X(fx0 + sp), Y(3 - reach * 0.55)); ctx.lineTo(X(fx0 + sp * 1.4 - (hold ? sp * 2 : 0) + fl * 0.5), Y(3 - reach + Math.abs(fl) * 0.4)); });
		ctx.stroke();
		if (!th.dead) { ctx.fillStyle = hold ? PAL.danger : PAL.fireHot; ctx.fillRect(X(w / 2) - u, Y(5), u * 2, u * 1.6); }
	} else if (th.k === 'gearmaw') {
		const f = th.face, open = th.st === 3, warn = th.st === 1, flash = th.tp > 0, jx = warn ? Math.sin(time / 14) * 1.5 : 0;
		const gear = (cx, cy, r, spin, col, col2) => {   // a toothed wheel
			const n = 9, pts = [];
			for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n + spin, rr = i % 2 ? r : r * 0.74; pts.push(X(cx + jx) + Math.cos(a) * rr * u, Y(cy) + Math.sin(a) * rr * u); }
			ctx.fillStyle = col; poly(ctx, pts);
			ctx.fillStyle = col2; ctx.beginPath(); ctx.arc(X(cx + jx), Y(cy), r * 0.36 * u, 0, Math.PI * 2); ctx.fill();
		};
		const roll = th.st === 2 ? time / 40 : th.st === 0 ? time / 260 : 0;
		gear(8, 19, 9, roll * f, flash ? '#ffffff' : PAL.brassDark, PAL.iron); gear(22, 19, 9, -roll * f + 0.3, flash ? '#ffffff' : PAL.brassDark, PAL.iron);
		// the casing: a jaw over the wheels (hanging loose when it has crashed)
		const drop = open ? 5 : 0;
		ctx.fillStyle = flash ? '#ffffff' : PAL.iron; poly(ctx, [X(1 + jx), Y(14 + drop), X(4 + jx), Y(2 + drop), X(26 + jx), Y(2 + drop), X(29 + jx), Y(14 + drop), X(24 + jx), Y(18 + drop), X(6 + jx), Y(18 + drop)]);
		ctx.fillStyle = flash ? '#ffffff' : PAL.ironLit; poly(ctx, [X(4 + jx), Y(3 + drop), X(26 + jx), Y(3 + drop), X(23 + jx), Y(8 + drop), X(7 + jx), Y(8 + drop)]);
		// teeth along the jaw, and the eye
		ctx.fillStyle = PAL.spike; for (let i = 0; i < 5; i++) poly(ctx, [X(6 + i * 4 + jx), Y(18 + drop), X(8 + i * 4 + jx), Y(22 + drop), X(10 + i * 4 + jx), Y(18 + drop)]);
		ctx.fillStyle = open ? PAL.textDim : warn && Math.floor(time / 60) % 2 ? '#ffffff' : PAL.danger; ctx.fillRect(X(15 + 7 * f + jx) - 1.5 * u, Y(9 + drop), 3 * u, 3 * u);
		if (open) {   // its core, bare: this is the moment
			ctx.globalAlpha = 0.7 + 0.3 * Math.sin(time / 90); ctx.fillStyle = PAL.core; poly(ctx, [X(15), Y(0), X(20), Y(5), X(15), Y(10), X(10), Y(5)]); ctx.globalAlpha = 1;
			ctx.fillStyle = '#ffffff'; poly(ctx, [X(15), Y(2.5), X(17.5), Y(5), X(15), Y(7.5), X(12.5), Y(5)]);
		}
	} else if (th.k === 'gear') {
		const n = 7, pts = [], spin = time / 50;
		for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n + spin, rr = (i % 2 ? 4.5 : 3) * u; pts.push(X(4) + Math.cos(a) * rr, Y(4) + Math.sin(a) * rr); }
		ctx.fillStyle = PAL.brass; poly(ctx, pts); ctx.fillStyle = PAL.iron; ctx.fillRect(X(3), Y(3), 2 * u, 2 * u);
	} else if (th.k === 'gold') {
		const gem = th.val >= 800, tw = Math.sin(time / 180 + th.id) > 0.6;
		ctx.fillStyle = gem ? PAL.gemDark : PAL.goldDark; poly(ctx, [X(w / 2), Y(-1), X(w + 1), Y(h / 2), X(w / 2), Y(h + 1), X(-1), Y(h / 2)]);
		ctx.fillStyle = tw ? '#ffffff' : gem ? PAL.gem : PAL.gold; poly(ctx, [X(w / 2), Y(0), X(w), Y(h / 2), X(w / 2), Y(h / 2 + 1), X(1), Y(h / 2)]);
	} else if (th.k === 'crypt') {   // a stone box on its end; open, its lid leans beside a dark inside
		const open = th.var === 1;
		ctx.fillStyle = PAL.stoneDark; poly(ctx, [X(0), Y(h), X(0), Y(3), X(w / 2), Y(0), X(w), Y(3), X(w), Y(h)]);
		ctx.fillStyle = open ? '#07090c' : PAL.stone; poly(ctx, [X(2), Y(h), X(2), Y(4), X(w / 2), Y(2), X(w - 2), Y(4), X(w - 2), Y(h)]);
		if (open) { ctx.fillStyle = PAL.stone; poly(ctx, [X(w), Y(h), X(w + 1), Y(5), X(w + 4), Y(4), X(w + 5), Y(h)]); }
		else { ctx.fillStyle = PAL.stoneDark; ctx.fillRect(X(w / 2 - 0.6), Y(5), 1.2 * u, 8 * u); ctx.fillRect(X(w / 2 - 2.5), Y(7), 5 * u, 1.2 * u); const gl = 0.5 + 0.5 * Math.sin(time / 500); ctx.globalAlpha = 0.35 + 0.4 * gl; ctx.fillStyle = PAL.lantern; ctx.fillRect(X(w / 2 - 0.6), Y(15), 1.2 * u, 1.2 * u); ctx.globalAlpha = 1; }
	} else if (th.k === 'chest' || th.k === 'box') {
		const iron = th.k === 'box';
		ctx.fillStyle = iron ? PAL.iron : PAL.woodDark; poly(ctx, [X(0), Y(h), X(0), Y(3), X(2), Y(0), X(w - 2), Y(0), X(w), Y(3), X(w), Y(h)]);
		ctx.fillStyle = iron ? PAL.ironLit : PAL.wood; poly(ctx, [X(1), Y(3), X(2.5), Y(1), X(w - 2.5), Y(1), X(w - 1), Y(3)]);
		ctx.fillStyle = PAL.gold; ctx.fillRect(X(0), Y(4), w * u, 1.2 * u); poly(ctx, [X(w / 2 - 1.5), Y(5), X(w / 2 + 1.5), Y(5), X(w / 2), Y(8.5)]);
	} else if (th.k === 'key') {
		ctx.strokeStyle = PAL.gold; ctx.lineWidth = Math.max(1, u * 1.4); ctx.beginPath(); ctx.moveTo(X(3), Y(3)); ctx.lineTo(X(w), Y(3)); ctx.moveTo(X(w - 2), Y(3)); ctx.lineTo(X(w - 2), Y(5.5)); ctx.stroke();
		ctx.fillStyle = PAL.gold; poly(ctx, [X(0), Y(3), X(2), Y(0.5), X(4), Y(3), X(2), Y(5.5)]);
	} else if (th.k === 'item') {
		ctx.fillStyle = PAL.woodDark; ctx.fillRect(X(0), Y(1), w * u, (h - 1) * u); ctx.fillStyle = PAL.wood; poly(ctx, [X(0), Y(1), X(w), Y(1), X(w - 1), Y(3.5), X(1), Y(3.5)]);
		const cx = w / 2, cy = 6.5;   // what is in the crate, painted on it
		if (th.it === 'bombs') { ctx.fillStyle = PAL.iron; poly(ctx, [X(cx), Y(cy - 2.5), X(cx + 2.5), Y(cy), X(cx), Y(cy + 2.5), X(cx - 2.5), Y(cy)]); }
		else if (th.it === 'ropes') { ctx.strokeStyle = PAL.rope; ctx.lineWidth = Math.max(1, u); ctx.beginPath(); ctx.moveTo(X(cx - 2), Y(cy - 2)); ctx.lineTo(X(cx + 2), Y(cy - 0.5)); ctx.lineTo(X(cx - 2), Y(cy + 1)); ctx.lineTo(X(cx + 2), Y(cy + 2.5)); ctx.stroke(); }
		else if (th.it === 'tonic') { ctx.fillStyle = PAL.heart; poly(ctx, [X(cx - 3), Y(cy - 1), X(cx - 1.5), Y(cy - 2.5), X(cx), Y(cy - 1), X(cx + 1.5), Y(cy - 2.5), X(cx + 3), Y(cy - 1), X(cx), Y(cy + 3)]); }
		else if (th.it === 'antidote') { ctx.fillStyle = PAL.poison; poly(ctx, [X(cx), Y(cy - 3), X(cx + 2.5), Y(cy + 0.5), X(cx), Y(cy + 3), X(cx - 2.5), Y(cy + 0.5)]); }
		else { ctx.fillStyle = PAL.gem; poly(ctx, [X(cx - 3), Y(cy + 2), X(cx - 1), Y(cy - 3), X(cx + 3), Y(cy + 1), X(cx + 3), Y(cy + 2.5)]); }   // spring soles
	} else if (th.k === 'keeper') {
		const f = th.face, cx = w / 2, angry = HOSTILE && !th.dead;
		ctx.fillStyle = th.dead ? PAL.stoneDark : PAL.robe; poly(ctx, [X(cx), Y(-2), X(cx + 6), Y(6), X(cx + 5), Y(h), X(cx - 5), Y(h), X(cx - 6), Y(6)]);
		ctx.fillStyle = th.dead ? PAL.stone : PAL.robeLit; poly(ctx, [X(cx), Y(-2), X(cx + 6 * f), Y(6), X(cx + 5 * f), Y(h), X(cx), Y(h)]);
		ctx.fillStyle = '#12161a'; poly(ctx, [X(cx - 1 * f), Y(3), X(cx + 4 * f), Y(4), X(cx + 3 * f), Y(8), X(cx - 1 * f), Y(8)]);
		if (!th.dead) { ctx.fillStyle = th.stun > 0 ? PAL.spark : angry ? PAL.danger : PAL.gold; ctx.fillRect(X(cx + 1.5 * f) - u / 2, Y(5), u * 1.6, u * 1.6); }
		ctx.fillStyle = PAL.gold; poly(ctx, [X(cx - 2), Y(11), X(cx + 2), Y(11), X(cx), Y(14)]);   // the guild's scale-weight on its chest
		if (angry) { ctx.strokeStyle = PAL.blade; ctx.lineWidth = Math.max(1, u * 1.3); ctx.beginPath(); ctx.moveTo(X(cx + 5 * f), Y(12)); ctx.lineTo(X(cx + 11 * f), Y(5)); ctx.stroke(); }
	} else if (th.k === 'pal') {
		const f = th.face, cx = w / 2, down = th.dead || th.stun > 0, base = th.dead ? PAL.stoneDark : PAL.furDark, lit = th.dead ? PAL.stone : th.var === 1 ? PAL.gem : PAL.fur;
		if (th.var > 2) {   // an adventurer out of a crypt (crew.js): a small cloak in their own colours
			const L = CHAR_LOOKS[th.var - 2] || CHAR_LOOKS[0];
			if (down) { ctx.fillStyle = th.dead ? PAL.stoneDark : L.shade; poly(ctx, [X(cx - 7 * f), Y(h), X(cx + 7 * f), Y(h), X(cx + 5 * f), Y(h - 5), X(cx - 2 * f), Y(h - 7)]); }
			else {
				ctx.fillStyle = L.shade; poly(ctx, [X(cx), Y(-7), X(cx + 6), Y(h), X(cx - 6), Y(h)]);
				ctx.fillStyle = L.cloak; poly(ctx, [X(cx), Y(-7), X(cx + 6 * f), Y(h), X(cx - 1 * f), Y(h)]);
				ctx.fillStyle = '#12161a'; poly(ctx, [X(cx + 1 * f), Y(-2), X(cx + 4 * f), Y(2), X(cx + 1 * f), Y(3)]);
				ctx.fillStyle = L.eye; ctx.fillRect(X(cx + 2 * f) - u / 2, Y(0), u * 1.4, u * 1.4);
			}
		} else if (th.var === 1) {   // the lamp owl: a round-shouldered shard with two great eyes
			ctx.fillStyle = base; poly(ctx, [X(cx), Y(0), X(cx + 5), Y(3), X(cx + 4), Y(h), X(cx - 4), Y(h), X(cx - 5), Y(3)]);
			if (!th.dead) { ctx.fillStyle = down ? PAL.spark : PAL.lantern; ctx.fillRect(X(cx - 3), Y(3), 2.4 * u, 2.4 * u); ctx.fillRect(X(cx + 0.8), Y(3), 2.4 * u, 2.4 * u); }
		} else {   // the cave hound (ears up) and the burrow cat (a tail up): a low wedge on four short legs
			ctx.fillStyle = base; poly(ctx, [X(cx - 5 * f), Y(h), X(cx - 5 * f), Y(4), X(cx + 2 * f), Y(3), X(cx + 5 * f), Y(down ? 5 : 1), X(cx + 6 * f), Y(h)]);
			ctx.fillStyle = lit; poly(ctx, [X(cx - 4 * f), Y(h - 1), X(cx - 4 * f), Y(5), X(cx + 2 * f), Y(4), X(cx + 4 * f), Y(h - 1)]);
			ctx.fillStyle = base;
			if (th.var === 0) poly(ctx, [X(cx + 3 * f), Y(1), X(cx + 4 * f), Y(-3), X(cx + 5.5 * f), Y(1)]);
			else { ctx.strokeStyle = base; ctx.lineWidth = Math.max(1, u * 1.2); ctx.beginPath(); ctx.moveTo(X(cx - 5 * f), Y(5)); ctx.lineTo(X(cx - 7 * f), Y(-1)); ctx.stroke(); }
			if (!th.dead) { ctx.fillStyle = down ? PAL.spark : PAL.eye; ctx.fillRect(X(cx + 4 * f) - u / 2, Y(3), u * 1.3, u * 1.3); }
		}
		if (th.st === 2 && !th.dead) { ctx.fillStyle = PAL.textDim; ctx.fillRect(X(cx - 1), Y(-5), 2 * u, 2 * u); }   // told to stay
	} else if (th.k === 'strider') {
		const f = th.face, cx = w / 2, step = th.dead ? 0 : Math.sin(time / 70 + th.id) * 1.5;
		ctx.strokeStyle = th.dead ? PAL.stoneDark : PAL.shell; ctx.lineWidth = Math.max(1, u * 1.2);
		ctx.beginPath(); for (const lx of [-6, -2, 2, 6]) { ctx.moveTo(X(cx + lx), Y(4)); ctx.lineTo(X(cx + lx * 1.4 + (lx % 4 ? step : -step)), Y(8)); ctx.lineTo(X(cx + lx * 1.2), Y(h)); } ctx.stroke();
		ctx.fillStyle = th.dead ? PAL.stoneDark : PAL.shell; poly(ctx, [X(cx - 7), Y(5), X(cx - 4), Y(0), X(cx + 5), Y(0), X(cx + 8 * f), Y(4), X(cx + 5), Y(7), X(cx - 5), Y(7)]);
		ctx.fillStyle = th.dead ? PAL.stone : PAL.shellLit; poly(ctx, [X(cx - 4), Y(1), X(cx + 4), Y(1), X(cx + 2), Y(4), X(cx - 5), Y(4)]);
		if (!th.dead) { ctx.fillStyle = PAL.eye; ctx.fillRect(X(cx + 6 * f) - u / 2, Y(3), u * 1.3, u * 1.3); }
	}
	else if (th.k === 'arrow') {
		const f = th.face; ctx.fillStyle = PAL.wood; ctx.fillRect(Math.min(X(0), X(w)), Y(1), w * u, u);
		ctx.fillStyle = PAL.spike; poly(ctx, [X(f > 0 ? w : 0), Y(1.5), X(f > 0 ? w - 4 : 4), Y(-0.5), X(f > 0 ? w - 4 : 4), Y(3.5)]);
	} else if (th.k === 'wing') {
		const cx = w / 2, down = th.dead || th.stun > 0, flap = th.st === 0 || down ? 0 : Math.sin(time / 45 + th.id) * 4;
		if (th.st !== 0 && !down) { const by = Math.sin(time / 45 + th.id + 1.2) * 0.9 * u; ctx.save(); ctx.translate(0, by); }   // (flying: the body rises and falls with each beat)
		ctx.fillStyle = th.dead ? PAL.stoneDark : PAL.wingDark;
		if (th.st === 0 && !down) poly(ctx, [X(cx - 4), Y(0), X(cx + 4), Y(0), X(cx + 2), Y(h), X(cx - 2), Y(h)]);   // roosting: folded, hanging from the roof
		else { poly(ctx, [X(cx), Y(3), X(cx - 9), Y(1 - flap), X(cx - 4), Y(6)]); poly(ctx, [X(cx), Y(3), X(cx + 9), Y(1 - flap), X(cx + 4), Y(6)]); }
		ctx.fillStyle = th.dead ? PAL.stone : PAL.wing; poly(ctx, [X(cx - 3), Y(2), X(cx + 3), Y(2), X(cx), Y(h)]);
		if (!th.dead) { ctx.fillStyle = th.stun > 0 ? PAL.spark : PAL.danger; ctx.fillRect(X(cx - 2) - u / 2, Y(3.2), u * 1.2, u * 1.2); ctx.fillRect(X(cx + 1.4) - u / 2, Y(3.2), u * 1.2, u * 1.2); }
		if (th.st !== 0 && !down) ctx.restore();
	} else if (th.k === 'spider') {
		const cx = w / 2;
		if (th.st === 0 && !th.dead) { ctx.strokeStyle = 'rgba(230,240,235,0.75)'; ctx.lineWidth = Math.max(1, u * 0.8); ctx.beginPath(); ctx.moveTo(X(cx), Y(0)); ctx.lineTo(X(cx), (th.ay + 1) * T * k - camY); ctx.stroke(); }   // its thread, plain to see
		ctx.strokeStyle = th.dead ? PAL.stoneDark : PAL.spiderLit; ctx.lineWidth = Math.max(1, u);
		const walk = !th.dead && th.stun <= 0 && (Math.abs(th.vx || 0) > 20 || Math.abs(th.vy || 0) > 20) ? 1 : 0.25;   // (its legs work as it goes; at rest they twitch)
		ctx.beginPath(); for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) { const lg = Math.sin(time / 70 + i * 2.1 + (sx > 0 ? Math.PI : 0) + th.id) * walk; ctx.moveTo(X(cx + sx * 2), Y(3 + i)); ctx.lineTo(X(cx + sx * (5 + i % 2)), Y(1 + i * 2 - lg)); ctx.lineTo(X(cx + sx * (6 + lg * 0.6)), Y(h)); } ctx.stroke();
		ctx.fillStyle = th.dead ? PAL.stoneDark : PAL.spider; poly(ctx, [X(cx), Y(0), X(cx + 4), Y(4), X(cx), Y(h), X(cx - 4), Y(4)]);
		if (!th.dead) { ctx.fillStyle = th.stun > 0 ? PAL.spark : PAL.danger; ctx.fillRect(X(cx - 1.6) - u / 2, Y(4), u * 1.1, u * 1.1); ctx.fillRect(X(cx + 1.2) - u / 2, Y(4), u * 1.1, u * 1.1); }
	} else if (th.k === 'maw') {
		const f = th.face, cx = w / 2, chew = th.cool > 0 && !th.dead ? Math.abs(Math.sin(time / 90)) * 2 : 0;
		const sy = th.dead ? 1 : (th.vy || 0) < -20 ? 1.14 : (th.vy || 0) > 20 ? 0.94 : 1 + Math.sin(time / 420 + th.id) * 0.045;   // (a breath; tall as it leaps, squat as it drops)
		ctx.save(); ctx.translate(X(cx), Y(h)); ctx.scale(1 / Math.sqrt(sy), sy); ctx.translate(-X(cx), -Y(h));
		ctx.fillStyle = th.dead ? PAL.stoneDark : PAL.mawDark; poly(ctx, [X(cx - 7 * f), Y(h), X(cx - 6 * f), Y(3), X(cx), Y(0), X(cx + 7 * f), Y(4), X(cx + 7 * f), Y(h)]);
		ctx.fillStyle = th.dead ? PAL.stone : PAL.maw; poly(ctx, [X(cx - 5 * f), Y(h), X(cx - 4 * f), Y(4), X(cx), Y(1), X(cx + 3 * f), Y(5), X(cx + 2 * f), Y(h)]);
		if (!th.dead) {
			ctx.fillStyle = PAL.mawMouth; poly(ctx, [X(cx + 1 * f), Y(7 - chew), X(cx + 7 * f), Y(6 - chew), X(cx + 7 * f), Y(10), X(cx + 1 * f), Y(10)]);
			ctx.fillStyle = PAL.spike; for (let i = 0; i < 3; i++) poly(ctx, [X(cx + (2 + i * 2) * f), Y(6.5 - chew), X(cx + (3 + i * 2) * f), Y(8.5 - chew), X(cx + (4 + i * 2) * f), Y(6.5 - chew)]);
			ctx.fillStyle = th.stun > 0 ? PAL.spark : PAL.fireHot; ctx.fillRect(X(cx + 1.5 * f) - u / 2, Y(3), u * 1.6, u * 1.6);
		}
		ctx.restore();
	}
	if (th.fire > 0) flame(ctx, X(w / 2), Y(2), u * 0.9, time + th.id * 53);
	if (th.stun > HARM.STUN - 6 && th.stun <= HARM.STUN && CREATURE_KINDS.has(th.k)) hitStar(ctx, X(w / 2), Y(h / 2), u, HARM.STUN - th.stun, '#fff6d8');   // (just hit)
}
const CREATURE_KINDS = new Set(['rat', 'wing', 'spider', 'maw', 'eel', 'ember', 'armour', 'grasp', 'keeper', 'pal', 'gearmaw', 'crypt']);

function drawFx(ctx, e, k, camX, camY) {
	const x = e.x / 256 * k - camX, y = e.y / 256 * k - camY;
	if (e.k === 'boom') {
		const a = 1 - e.t / 26, r = (10 + a * 34) * k, n = 12;
		const star = (rad, jag, col) => { ctx.fillStyle = col; const pts = []; for (let i = 0; i < n * 2; i++) { const ang = i * Math.PI / n + e.x % 7, rr = i % 2 ? rad * jag : rad; pts.push(x + Math.cos(ang) * rr, y + Math.sin(ang) * rr); } poly(ctx, pts); };
		ctx.globalAlpha = Math.max(0, 1 - a * 0.9);
		star(r, 0.62, PAL.fire); star(r * 0.72, 0.6, PAL.fireHot); if (a < 0.4) star(r * 0.45, 0.7, '#ffffff');
		ctx.globalAlpha = 1;
	} else if (e.k === 'thud') {
		const a = 1 - e.t / 26;
		ctx.strokeStyle = 'rgba(255,226,122,' + (0.35 * (1 - a)) + ')'; ctx.lineWidth = 2 * k;
		ctx.beginPath(); for (let i = 0; i <= 6; i++) { const ang = i * Math.PI / 3; const px = x + Math.cos(ang) * (8 + a * 30) * k, py = y + Math.sin(ang) * (8 + a * 30) * k; if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); } ctx.stroke();
	} else if (e.k === 'twang' || e.k === 'stomp' || e.k === 'gulp') {
		const a = 1 - e.t / (e.k === 'gulp' ? 20 : 10);
		ctx.strokeStyle = 'rgba(255,255,255,' + (0.8 * (1 - a)) + ')'; ctx.lineWidth = Math.max(1, k);
		ctx.beginPath(); for (let i = 0; i < 5; i++) { const ang = -Math.PI * (0.15 + i * 0.175), r0 = (3 + a * 5) * k, r1 = (6 + a * 9) * k; ctx.moveTo(x + Math.cos(ang) * r0, y + Math.sin(ang) * r0); ctx.lineTo(x + Math.cos(ang) * r1, y + Math.sin(ang) * r1); } ctx.stroke();
	} else if (e.k === 'spores') {   // (rules 16) a puffball bursts: a puff of spores flung out
		const a = 1 - e.t / 24;
		ctx.fillStyle = 'rgba(214,230,150,' + (0.7 * (1 - a)) + ')';
		for (let i = 0; i < 10; i++) { const ang = i * 0.63 + (e.x % 5), r = (4 + a * 22) * k; ctx.fillRect(x + Math.cos(ang) * r, y + Math.sin(ang) * r * 0.7, 2 * k, 2 * k); }
	} else if (e.k === 'roots') {   // (rules 29) Mother Cap's roots bursting up out of the floor: three tines, gnarled, then sinking back
		const up = Math.min(1, (24 - e.t) / 5) * Math.min(1, e.t / 6), tall = 46 * up * k, D = DECOR.hollows;
		for (const [dx, wd, hh] of [[-4, 5, 0.75], [0, 7, 1], [4, 5, 0.6]]) { ctx.fillStyle = '#6b4a2e'; poly(ctx, [x + (dx - wd / 2) * k, y, x + (dx + wd / 2) * k, y, x + (dx + 1) * k, y - tall * hh]); ctx.fillStyle = D.glow; ctx.fillRect(x + dx * k - 0.5 * k, y - tall * hh * 0.6, k, tall * hh * 0.3); }
	} else if (e.k === 'steam') {   // (rules 28) a boiler imp's burst: a billow of white steam
		const a = 1 - e.t / 30; ctx.fillStyle = 'rgba(235,238,245,' + (0.75 * (1 - a)) + ')';
		for (let i = 0; i < 9; i++) { const ang = i * 0.7, r = (6 + a * 34) * k; ctx.beginPath(); ctx.arc(x + Math.cos(ang) * r, y + Math.sin(ang) * r * 0.7 - a * 10 * k, (4 + a * 6) * k, 0, Math.PI * 2); ctx.fill(); }
	} else if (e.k === 'slam') {   // (rules 26) a golem's slam: a crack of dust running along its floor, both ways
		const a = 1 - e.t / 24, r = (8 + a * 72) * k; ctx.fillStyle = 'rgba(190,180,200,' + (1 - a) + ')';
		for (const d of [-1, 1]) for (let i = 0; i < 5; i++) ctx.fillRect(x + d * (r - i * 6 * k), y - (2 + (i % 3) * 2) * k * (1 - a), 2 * k, 2 * k);
	} else if (e.k === 'chip') {   // (rules 25) the sword at a gem vein: chips of crystal fly
		const a = 1 - e.t / 10; ctx.fillStyle = 'rgba(243,220,255,' + (1 - a) + ')';
		for (let i = 0; i < 6; i++) { const ang = i * 1.05 + e.x % 3, r = (2 + a * 8) * k; ctx.fillRect(x + Math.cos(ang) * r, y + Math.sin(ang) * r - a * 3 * k, 1.5 * k, 1.5 * k); }
	} else if (e.k === 'rumble') {   // (rules 24) a weak roof about to go: dust sifting down, a crack running
		const a = 1 - e.t / 40; ctx.fillStyle = 'rgba(180,170,190,' + (0.7 * (1 - a * 0.5)) + ')';
		for (let i = 0; i < 10; i++) { const dx = ((i * 37 + e.t * 3) % 48 - 24) * k, dy = ((e.t * 2 + i * 13) % 40) * k * 0.5; ctx.fillRect(x + dx, y + dy, k, k); }
		ctx.strokeStyle = 'rgba(20,16,24,0.8)'; ctx.lineWidth = Math.max(1, k); ctx.beginPath(); ctx.moveTo(x - 20 * k * a, y - k); ctx.lineTo(x, y + k); ctx.lineTo(x + 20 * k * a, y - k); ctx.stroke();
	} else if (e.k === 'snowburst') {   // (rules 22) a puff of snow: a lurker bursting up, a snowball bursting
		const a = 1 - e.t / 20; ctx.fillStyle = 'rgba(242,251,255,' + (0.9 * (1 - a)) + ')';
		for (let i = 0; i < 9; i++) { const ang = Math.PI + i * Math.PI / 8, r = (2 + a * 14) * k; ctx.fillRect(x + Math.cos(ang) * r, y + Math.sin(ang) * r * 0.8, 2 * k, 2 * k); }
	} else if (e.k === 'iceshards') {   // (rules 21) a lid of ice breaks: shards flung up
		const a = 1 - e.t / 20; ctx.fillStyle = 'rgba(220,240,255,' + (1 - a) + ')';
		for (let i = 0; i < 8; i++) { const ang = Math.PI + i * Math.PI / 7, r = (3 + a * 16) * k; ctx.fillRect(x + Math.cos(ang) * r, y + Math.sin(ang) * r - a * 6 * k, 2 * k, 1.2 * k); }
	} else if (e.k === 'tangle') {   // (rules 19) a mycelid's threads, wound about you while you are held
		ctx.strokeStyle = 'rgba(230,235,245,' + Math.min(0.8, e.t / 20) + ')'; ctx.lineWidth = Math.max(1, 0.7 * k); ctx.beginPath();
		for (let i = 0; i < 5; i++) { const yy = y + (3 + i * 4) * k; ctx.moveTo(x - 2 * k, yy); ctx.lineTo(x + 12 * k, yy + 2 * k); } ctx.stroke();
	} else if (e.k === 'spit') {   // (rules 18) a puff spitter spits: a ring of dust at its mouth
		const a = 1 - e.t / 10; ctx.strokeStyle = 'rgba(214,230,150,' + (0.8 * (1 - a)) + ')'; ctx.lineWidth = Math.max(1, k); ctx.beginPath(); ctx.arc(x, y + 3 * k, (3 + a * 6) * k, 0, Math.PI * 2); ctx.stroke();
	} else if (e.k === 'zzz') {   // asleep in the spores: Zs drifting up
		const age = 150 - e.t;
		ctx.fillStyle = '#e8f4ff';
		for (let i = 0; i < 3; i++) { const t0 = (age + i * 20) % 60, zx = x + (8 + i * 3 + Math.sin(t0 / 9) * 2) * k, zy = y - (4 + t0 * 0.35) * k, z = (2 + i) * k * 0.8; ctx.globalAlpha = Math.max(0, 1 - t0 / 60); ctx.fillRect(zx, zy, z * 2, z * 0.5); ctx.fillRect(zx + z * 1.5, zy, z * 0.5, z * 0.5 + z); ctx.fillRect(zx, zy + z * 1.5, z * 2, z * 0.5); }
		ctx.globalAlpha = 1;
	} else if (e.k === 'shards') {
		const a = 1 - e.t / 18;
		ctx.fillStyle = 'rgba(224,160,112,' + (1 - a) + ')';
		for (let i = 0; i < 5; i++) { const ang = i * 1.31 + 0.4, d = (3 + a * 12) * k, sx = x + Math.cos(ang) * d, sy = y + Math.sin(ang) * d + a * a * 8 * k; poly(ctx, [sx, sy - 2 * k, sx + 2 * k, sy + k, sx - 2 * k, sy + 1.5 * k]); }
	}
}
