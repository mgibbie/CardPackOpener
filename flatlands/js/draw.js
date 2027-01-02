// flatlands/js/draw.js — Flatlands' look: soft, bright, wide (Plans/FLATLANDS_PLAN.md section 9).
//
// Flat, rounded shapes: tiles of one kind run together into soft masses with rounded outer corners, grass and snow lie
// on them as a cap. The sky does the work above ground: a gradient that moves through the day, a sun and a moon, bands
// of far hills, round clouds. Below ground it is dark, with soft glows round torches, crystals and magma.
// Everything here only READS the state: floats, Math.sin and the clock are fine, nothing feeds back into the rules.
//
//   const R = makeRenderer(canvas);
//   R.resize(cssW, cssH, dpr)          pick a whole-number scale for the 640 x 360 view
//   R.draw(state, { time, cursor })    one frame (cursor: draw the cursor's tile)
//   R.hotbarSlot(vx, vy)               the hotbar slot at a place in the view (view px), or -1
import { ChunkCache } from '../../site/plat/canvas.js';
import { LightMap } from '../../site/plat/light.js';
import { font } from '../../site/ui/canvas.js';
import { T, K, KINDS, FULL, SLOPE_R, SLOPE_L, HALF, WATER, MAGMA, kindOf, shapeOf, isSolid, liquidKind, liquidLevel } from './tiles.js';
import { M } from './move.js';
import * as X from './texture.js';
import { bodies } from './seats.js';
import { VIEW_W, VIEW_H, DAY, V, ITEMS, HOTBAR, MOBS, C as FIGHT, place, hour, clock, gearOf, FOLK, N as FOLKS, HART, modName, PETS, weatherAt } from './engine.js';

const C = {
	dirt: ['#9a6b4a', '#a17250'], grass: ['#9a6b4a', '#a17250'], stone: ['#8d93a0', '#959ba8'], sand: ['#ecd28f', '#f0d898'], sandstone: ['#cfa56b', '#d5ac73'],
	snow: ['#f4f8fb', '#eaf1f6'], ice: ['#a9dcf2', '#b6e3f5'], mud: ['#6d5a48', '#74614e'], miregrass: ['#6d5a48', '#74614e'], witherturf: ['#5d4268', '#644970'],
	witherstone: ['#4b3857', '#523e5f'], ash: ['#8a8483', '#928c8b'], cinder: ['#4a3f44', '#51464b'], cloud: ['#ffffff', '#f6fbff'], brick: ['#b08268', '#b98b70'],
	bedrock: ['#2a2c33', '#30323a'], glassrock: ['#7fd0c8', '#8ad8d0'], copperleaf: ['#8d93a0', '#959ba8'], ironbark: ['#8d93a0', '#959ba8'], moonsilver: ['#8d93a0', '#959ba8'],
	emberite: ['#4a3f44', '#51464b'], crystal: ['#c58cff', '#d09bff'], plank: ['#c49a62', '#cba26b'],
};
Object.assign(C, { glass: ['#cfeef5', '#d8f3f8'], stonebrick: ['#9aa0ad', '#a2a8b5'], sandbrick: ['#d8b27a', '#deb982'], snowbrick: ['#eef4f8', '#e4edf3'], icebrick: ['#b9e4f5', '#c4eaf7'], mudbrick: ['#7b6753', '#826e59'], cinderbrick: ['#5a4d53', '#61545a'], copperblock: ['#d98a52', '#e0935b'], ironblock: ['#c9bba8', '#d1c4b1'], door: ['#a87a48', '#a87a48'] });
const CAP = { grass: '#6cc04a', snow: '#ffffff', miregrass: '#3f8f58', witherturf: '#9a6bb0' };
const ORE = { copperleaf: '#e08a4a', ironbark: '#e3d3bd', moonsilver: '#d6ecff', emberite: '#ff7a3a', dawnstone: '#ffe7a0' };
C.dawnstone = C.moonsilver;
const WALL = [null, '#5e412e', '#565a66', '#86683f', '#6f9db3', '#40342a', '#33263d', '#2e282b', '#6e4f40', '#7a5c38', '#646b78', 'rgba(176, 216, 230, 0.55)', '#8c6d42'];   // (in the order of tiles.js WALLS)
const BRICKWALL = [8, 10, 12], GLASSWALL = 11;

// a small steady hash of a tile's place, for its shade (drawing only)
const hash = (x, y) => { let h = Math.imul(x * 73856093 ^ y * 19349663, 0x45d9f3b); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; return h >>> 0; };
/** A box with its own radius at each corner (0 = square). */
function blob(ctx, x, y, w, h, tl, tr, br, bl) {
	ctx.beginPath();
	ctx.moveTo(x + tl, y); ctx.lineTo(x + w - tr, y); if (tr) ctx.quadraticCurveTo(x + w, y, x + w, y + tr);
	ctx.lineTo(x + w, y + h - br); if (br) ctx.quadraticCurveTo(x + w, y + h, x + w - br, y + h);
	ctx.lineTo(x + bl, y + h); if (bl) ctx.quadraticCurveTo(x, y + h, x, y + h - bl);
	ctx.lineTo(x, y + tl); if (tl) ctx.quadraticCurveTo(x, y, x + tl, y);
	ctx.closePath(); ctx.fill();
}
const disc = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill(); };

/** Paints tiles tx0..tx1-1, ty0..ty1-1 into a chunk's canvas ((0, 0) = tile (tx0, ty0)'s corner). */
function drawTiles(ctx, g, tx0, ty0, tx1, ty1, t) {
	const u = t / 16, soft = [];
	// first every mass in its own colour, then the patches that run over them all, then what lies on each tile
	for (let ty = ty0; ty < ty1; ty++) for (let tx = tx0; tx < tx1; tx++) {
		const c = g.get(tx, ty), k = KINDS[kindOf(c)];
		if (!k.solid) continue;
		const x = (tx - tx0) * t, y = (ty - ty0) * t, sh = shapeOf(c), open = (dx, dy) => !isSolid(g.get(tx + dx, ty + dy)), r = 5 * u;
		ctx.fillStyle = (C[k.key] || C.stone)[0];
		if (sh === FULL) { const up = open(0, -1), dn = open(0, 1), lf = open(-1, 0), rt = open(1, 0); blob(ctx, x, y, t, t, up && lf ? r : 0, up && rt ? r : 0, dn && rt ? r : 0, dn && lf ? r : 0); }
		else if (sh === HALF) blob(ctx, x, y + t / 2, t, t / 2, open(-1, 0) ? 3 * u : 0, open(1, 0) ? 3 * u : 0, 0, 0);
		else { const hi = sh === SLOPE_R ? x + t : x, lo = sh === SLOPE_R ? x : x + t; ctx.beginPath(); ctx.moveTo(lo, y + t); ctx.lineTo(hi, y); ctx.lineTo(hi, y + t); ctx.closePath(); ctx.fill(); }
		if (X.NATURAL.has(k.key)) soft.push([tx, ty, x, y, k.key]);
	}
	X.crown(ctx, tx0, ty0, tx1, ty1, t, u, (x, y) => kindOf(g.get(x, y)) === K.leaves, (x, y) => kindOf(g.get(x, y)) === K.log);
	if (!g.icon) for (const [dark, keys] of [['rgba(38, 18, 40, 0.15)', null], ['rgba(168, 104, 52, 0.17)', 'sand'], ['rgba(104, 156, 208, 0.17)', 'snow']]) X.patches(ctx, soft.filter((q) => (q[4] === 'sand' || q[4] === 'snow' ? q[4] : null) === keys), t, dark);   // (an icon stands on its slot, and the patches would spill over it)
	for (let ty = ty0; ty < ty1; ty++) for (let tx = tx0; tx < tx1; tx++) {
		const c = g.get(tx, ty), id = kindOf(c), k = KINDS[id], x = (tx - tx0) * t, y = (ty - ty0) * t, h = hash(tx, ty), sh = shapeOf(c);
		const isLeaf = (dx, dy) => kindOf(g.get(tx + dx, ty + dy)) === K.leaves;
		if (!id) {
			const b = g.get(tx, ty + 1), bk = KINDS[kindOf(b)].key;
			if (CAP[bk] && shapeOf(b) === FULL) X.tuft(ctx, bk, tx, ty, x, y, t, u);
			X.leafEdge(ctx, tx, ty, x, y, t, u, isLeaf);
			continue;
		}
		if (k.solid) {
			const open = (dx, dy) => !isSolid(g.get(tx + dx, ty + dy)), up = open(0, -1), dn = open(0, 1), lf = open(-1, 0), rt = open(1, 0), r = 5 * u;
			if (sh === FULL) {
				X.marks(ctx, k.key, tx, ty, x, y, t, u, up);
				X.rim(ctx, x, y, t, u, r, up && !CAP[k.key], rt, dn, lf);
				if (CAP[k.key] && up) X.cap(ctx, k.key, tx, x, y, t, u, lf, rt);
			} else if (sh === HALF) {
				if (CAP[k.key]) { ctx.fillStyle = CAP[k.key]; blob(ctx, x, y + t / 2, t, 4 * u, lf ? 3 * u : 0, rt ? 3 * u : 0, 2 * u, 2 * u); }
			} else if (CAP[k.key]) X.capSlope(ctx, k.key, sh === SLOPE_R ? x : x + t, sh === SLOPE_R ? x + t : x, y, t, u);
			if (ORE[k.key]) { ctx.fillStyle = ORE[k.key]; disc(ctx, x + (4 + h % 4) * u, y + (5 + (h >> 3) % 3) * u, 2.4 * u); disc(ctx, x + (10 + (h >> 5) % 3) * u, y + (9 + (h >> 7) % 4) * u, 2 * u); disc(ctx, x + (6 + (h >> 9) % 5) * u, y + (12 + (h >> 11) % 2) * u, 1.5 * u); }
			else if (k.key === 'crystal') { ctx.fillStyle = '#f0dcff'; ctx.beginPath(); ctx.moveTo(x + 8 * u, y + 2 * u); ctx.lineTo(x + 12 * u, y + 9 * u); ctx.lineTo(x + 8 * u, y + 14 * u); ctx.lineTo(x + 4 * u, y + 9 * u); ctx.closePath(); ctx.fill(); }
			else if (k.key === 'glass') { ctx.fillStyle = 'rgba(255, 255, 255, 0.55)'; ctx.fillRect(x + 3 * u, y + 3 * u, 2 * u, 7 * u); ctx.fillRect(x + 6 * u, y + 3 * u, u, 3 * u); }
			else if (k.key === 'door') { ctx.fillStyle = '#8a5f33'; ctx.fillRect(x + 2 * u, y, u, t); ctx.fillRect(x + 13 * u, y, u, t); if (kindOf(g.get(tx, ty + 1)) !== id) { ctx.fillStyle = '#f0d27a'; disc(ctx, x + 11 * u, y + 4 * u, 1.4 * u); } }
			else if (k.key === 'copperblock' || k.key === 'ironblock') { ctx.fillStyle = 'rgba(255, 255, 255, 0.28)'; blob(ctx, x + 3 * u, y + 3 * u, 10 * u, 3 * u, u, u, u, u); }
			else if (k.key.endsWith('brick')) { ctx.fillStyle = 'rgba(60, 35, 25, 0.25)'; ctx.fillRect(x, y + 7 * u, t, u); ctx.fillRect(x + ((ty & 1) ? 4 : 11) * u, y, u, 7 * u); ctx.fillRect(x + ((ty & 1) ? 11 : 4) * u, y + 8 * u, u, 8 * u); }
			continue;
		}
		switch (k.key) {
			case 'log': X.trunk(ctx, tx, ty, x, y, t, u, isSolid(g.get(tx, ty + 1))); X.leafEdge(ctx, tx, ty, x, y, t, u, isLeaf); break;
			case 'leaves': break;   // (all of a chunk's together, above)
			case 'cactus': ctx.fillStyle = '#5fbf7a'; blob(ctx, x + 4 * u, y, 8 * u, t, kindOf(g.get(tx, ty - 1)) === id ? 0 : 4 * u, kindOf(g.get(tx, ty - 1)) === id ? 0 : 4 * u, 0, 0); ctx.fillStyle = '#4aa565'; ctx.fillRect(x + 7 * u, y + 2 * u, 2 * u, t - 2 * u); break;
			case 'vine': ctx.strokeStyle = '#3f9a52'; ctx.lineWidth = 2.5 * u; ctx.beginPath(); ctx.moveTo(x + 8 * u, y); ctx.quadraticCurveTo(x + ((h & 1) ? 12 : 4) * u, y + 8 * u, x + 8 * u, y + t); ctx.stroke(); ctx.fillStyle = '#58b560'; disc(ctx, x + ((h & 1) ? 11 : 5) * u, y + 8 * u, 2.5 * u); break;
			case 'platform': ctx.fillStyle = '#c49a62'; blob(ctx, x, y, t, 5 * u, 0, 0, 2 * u, 2 * u); ctx.fillStyle = '#a57e4b'; ctx.fillRect(x, y + 4 * u, t, u); break;
			case 'rope': ctx.strokeStyle = '#d9b77a'; ctx.lineWidth = 2.5 * u; ctx.beginPath(); ctx.moveTo(x + 8 * u, y); ctx.lineTo(x + 8 * u, y + t); ctx.stroke(); ctx.fillStyle = '#b8935a'; ctx.fillRect(x + 6.5 * u, y + 6 * u, 3 * u, 2 * u); break;
			case 'torch': ctx.fillStyle = '#8a5a36'; ctx.fillRect(x + 7 * u, y + 6 * u, 2 * u, 10 * u); ctx.fillStyle = '#ffcf5a'; disc(ctx, x + 8 * u, y + 5 * u, 3.5 * u); ctx.fillStyle = '#fff3c0'; disc(ctx, x + 8 * u, y + 5.5 * u, 1.6 * u); break;
			case 'chest': ctx.fillStyle = '#d9a441'; blob(ctx, x + u, y + 4 * u, 14 * u, 12 * u, 4 * u, 4 * u, u, u); ctx.fillStyle = '#8f6a2a'; ctx.fillRect(x + u, y + 9 * u, 14 * u, 1.5 * u); ctx.fillStyle = '#fff3c0'; ctx.fillRect(x + 7 * u, y + 8 * u, 2 * u, 4 * u); break;
			case 'shard': ctx.fillStyle = '#ff5d7a'; disc(ctx, x + 5.5 * u, y + 7 * u, 3.5 * u); disc(ctx, x + 10.5 * u, y + 7 * u, 3.5 * u); ctx.beginPath(); ctx.moveTo(x + 2.4 * u, y + 8.5 * u); ctx.lineTo(x + 13.6 * u, y + 8.5 * u); ctx.lineTo(x + 8 * u, y + 15 * u); ctx.closePath(); ctx.fill(); break;
			case 'star': ctx.fillStyle = '#6fb8ff'; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -1.5708 + i * 0.6283, rr = (i & 1 ? 3 : 7) * u; ctx.lineTo(x + 8 * u + Math.cos(a) * rr, y + 9 * u + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); break;
			case 'heart': ctx.fillStyle = '#7a2f86'; disc(ctx, x + 8 * u, y + 8 * u, 8 * u); ctx.fillStyle = '#d04fd0'; disc(ctx, x + 8 * u, y + 8 * u, 5 * u); ctx.fillStyle = '#ffb6ff'; disc(ctx, x + 6.5 * u, y + 6.5 * u, 1.6 * u); break;
			case 'door_open': ctx.fillStyle = '#a87a48'; ctx.fillRect(x, y, 3 * u, t); ctx.fillStyle = '#8a5f33'; ctx.fillRect(x + 2 * u, y, u, t); break;
			case 'workbench': ctx.fillStyle = '#c49a62'; blob(ctx, x, y + 5 * u, t, 4 * u, 2 * u, 2 * u, 0, 0); ctx.fillStyle = '#8f6a3a'; ctx.fillRect(x + 2 * u, y + 9 * u, 2 * u, 7 * u); ctx.fillRect(x + 12 * u, y + 9 * u, 2 * u, 7 * u); ctx.fillStyle = '#b9c0cc'; ctx.fillRect(x + 9 * u, y + 2 * u, 4 * u, 3 * u); ctx.fillStyle = '#8f6a3a'; ctx.fillRect(x + 4 * u, y + 3 * u, 5 * u, u); break;
			case 'furnace': ctx.fillStyle = '#7d8390'; blob(ctx, x + u, y + 2 * u, 14 * u, 14 * u, 4 * u, 4 * u, 0, 0); ctx.fillStyle = '#3a2a22'; blob(ctx, x + 4 * u, y + 8 * u, 8 * u, 6 * u, 3 * u, 3 * u, 0, 0); ctx.fillStyle = '#ff9a3a'; blob(ctx, x + 5 * u, y + 10 * u, 6 * u, 4 * u, 3 * u, 3 * u, 0, 0); ctx.fillStyle = '#ffe08a'; disc(ctx, x + 8 * u, y + 12.5 * u, 1.6 * u); break;
			case 'anvil': ctx.fillStyle = '#6a7080'; blob(ctx, x + u, y + 5 * u, 14 * u, 4 * u, u, 3 * u, u, u); ctx.fillRect(x + 6 * u, y + 9 * u, 4 * u, 4 * u); blob(ctx, x + 3 * u, y + 13 * u, 10 * u, 3 * u, u, u, 0, 0); ctx.fillStyle = '#8b92a3'; ctx.fillRect(x + 2 * u, y + 5 * u, 11 * u, u); break;
			case 'table': ctx.fillStyle = '#c49a62'; blob(ctx, x, y + 6 * u, t, 3 * u, u, u, 0, 0); ctx.fillStyle = '#8f6a3a'; ctx.fillRect(x + 2 * u, y + 9 * u, 2 * u, 7 * u); ctx.fillRect(x + 12 * u, y + 9 * u, 2 * u, 7 * u); break;
			case 'chair': ctx.fillStyle = '#8f6a3a'; ctx.fillRect(x + 4 * u, y + 2 * u, 2 * u, 14 * u); ctx.fillRect(x + 10 * u, y + 10 * u, 2 * u, 6 * u); ctx.fillStyle = '#c49a62'; ctx.fillRect(x + 4 * u, y + 9 * u, 8 * u, 2 * u); break;
			case 'bench': ctx.fillStyle = '#c49a62'; blob(ctx, x, y + 9 * u, t, 3 * u, u, u, 0, 0); ctx.fillStyle = '#8f6a3a'; ctx.fillRect(x + 2 * u, y + 12 * u, 2 * u, 4 * u); ctx.fillRect(x + 12 * u, y + 12 * u, 2 * u, 4 * u); break;
			case 'bed': ctx.fillStyle = '#8f6a3a'; ctx.fillRect(x, y + 11 * u, t, 3 * u); ctx.fillRect(x, y + 6 * u, 2 * u, 10 * u); ctx.fillRect(x + 14 * u, y + 10 * u, 2 * u, 6 * u); ctx.fillStyle = '#e06a6a'; blob(ctx, x + 5 * u, y + 8 * u, 10 * u, 4 * u, 2 * u, 2 * u, 0, 0); ctx.fillStyle = '#ffffff'; blob(ctx, x + 2 * u, y + 8 * u, 4 * u, 3 * u, u, u, u, u); break;
			case 'lantern': ctx.fillStyle = '#6a7080'; ctx.fillRect(x + 7 * u, y, 2 * u, 4 * u); blob(ctx, x + 4 * u, y + 4 * u, 8 * u, 2 * u, u, u, 0, 0); ctx.fillRect(x + 4 * u, y + 13 * u, 8 * u, 2 * u); ctx.fillStyle = '#ffd86b'; ctx.fillRect(x + 5 * u, y + 6 * u, 6 * u, 7 * u); ctx.fillStyle = '#fff6c8'; disc(ctx, x + 8 * u, y + 9.5 * u, 2 * u); break;
			case 'candle': ctx.fillStyle = '#f2ead8'; ctx.fillRect(x + 6.5 * u, y + 8 * u, 3 * u, 8 * u); ctx.fillStyle = '#ffcf5a'; disc(ctx, x + 8 * u, y + 6 * u, 2.2 * u); break;
			case 'campfire': ctx.fillStyle = '#8f6a3a'; ctx.save(); ctx.translate(x + 8 * u, y + 14 * u); ctx.rotate(0.3); ctx.fillRect(-7 * u, -u, 14 * u, 2.5 * u); ctx.rotate(-0.6); ctx.fillRect(-7 * u, -u, 14 * u, 2.5 * u); ctx.restore(); ctx.fillStyle = '#ff8a3a'; ctx.beginPath(); ctx.moveTo(x + 4 * u, y + 13 * u); ctx.quadraticCurveTo(x + 5 * u, y + 5 * u, x + 8 * u, y + 2 * u); ctx.quadraticCurveTo(x + 11 * u, y + 6 * u, x + 12 * u, y + 13 * u); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#ffe08a'; disc(ctx, x + 8 * u, y + 10.5 * u, 2.4 * u); break;
			case 'crystaltorch': ctx.fillStyle = '#8a5a36'; ctx.fillRect(x + 7 * u, y + 6 * u, 2 * u, 10 * u); ctx.fillStyle = '#c58cff'; disc(ctx, x + 8 * u, y + 5 * u, 3.5 * u); ctx.fillStyle = '#f6e6ff'; disc(ctx, x + 8 * u, y + 5.5 * u, 1.6 * u); break;
			case 'ladder': ctx.fillStyle = '#8f6a3a'; ctx.fillRect(x + 3 * u, y, 2 * u, t); ctx.fillRect(x + 11 * u, y, 2 * u, t); ctx.fillStyle = '#c49a62'; ctx.fillRect(x + 3 * u, y + 3 * u, 10 * u, 2 * u); ctx.fillRect(x + 3 * u, y + 11 * u, 10 * u, 2 * u); break;
			case 'chain': ctx.strokeStyle = '#9aa1b0'; ctx.lineWidth = 1.6 * u; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(x + 8 * u, y + (2.7 + i * 5.3) * u, 2.2 * u, 3 * u, 0, 0, 6.2832); ctx.stroke(); } break;
			case 'fence': ctx.fillStyle = '#8f6a3a'; ctx.fillRect(x + 6.5 * u, y + 3 * u, 3 * u, 13 * u); ctx.fillStyle = '#c49a62'; ctx.fillRect(x, y + 6 * u, t, 2 * u); ctx.fillRect(x, y + 11 * u, t, 2 * u); break;
			case 'beam': ctx.fillStyle = '#8f6a3a'; ctx.fillRect(x + 5 * u, y, 6 * u, t); ctx.fillStyle = '#c49a62'; ctx.fillRect(x + 6 * u, y, 2 * u, t); break;
			case 'bookshelf': ctx.fillStyle = '#8f6a3a'; ctx.fillRect(x + u, y, 14 * u, t); ctx.fillStyle = '#3a2a22'; ctx.fillRect(x + 2 * u, y + u, 12 * u, 6 * u); ctx.fillRect(x + 2 * u, y + 9 * u, 12 * u, 6 * u); for (let i = 0; i < 5; i++) { ctx.fillStyle = ['#e06a6a', '#6fb8ff', '#6cc04a', '#f0d27a', '#c58cff'][(h + i) % 5]; ctx.fillRect(x + (3 + i * 2.2) * u, y + 2 * u, 1.7 * u, 5 * u); ctx.fillRect(x + (3.4 + i * 2.2) * u, y + 10 * u, 1.7 * u, 5 * u); } break;
			case 'sign': ctx.fillStyle = '#8f6a3a'; ctx.fillRect(x + 7 * u, y + 8 * u, 2 * u, 8 * u); ctx.fillStyle = '#c49a62'; blob(ctx, x + 2 * u, y + 2 * u, 12 * u, 7 * u, u, u, u, u); ctx.fillStyle = '#8f6a3a'; ctx.fillRect(x + 4 * u, y + 4 * u, 8 * u, u); ctx.fillRect(x + 4 * u, y + 6 * u, 5 * u, u); break;
			case 'barrel': ctx.fillStyle = '#c49a62'; blob(ctx, x + 2 * u, y + u, 12 * u, 15 * u, 4 * u, 4 * u, 4 * u, 4 * u); ctx.fillStyle = '#6a7080'; ctx.fillRect(x + 2 * u, y + 4 * u, 12 * u, 1.5 * u); ctx.fillRect(x + 2 * u, y + 11 * u, 12 * u, 1.5 * u); break;
			case 'sunpetal': case 'dunebloom': case 'frostcap': case 'mirebell': case 'glowmoss': case 'emberroot': {
				const H = { sunpetal: ['#5aa84a', '#ffd84a', '#fff3b0'], dunebloom: ['#9aa84a', '#ff8fa8', '#ffe0e8'], frostcap: ['#b8cbd8', '#7fb6ff', '#e8f4ff'], mirebell: ['#4f8f5a', '#b98aff', '#e6d6ff'], glowmoss: ['#3f8f7a', '#7dffd0', '#d8fff0'], emberroot: ['#7a4a3a', '#ff7a3a', '#ffd0a0'] }[k.key];
				ctx.fillStyle = H[0]; ctx.fillRect(x + 7.3 * u, y + 7 * u, 1.4 * u, 9 * u); blob(ctx, x + 3.5 * u, y + 11 * u, 4 * u, 2.4 * u, 2 * u, u, u, 2 * u); blob(ctx, x + 8.5 * u, y + 12.5 * u, 4 * u, 2.4 * u, u, 2 * u, 2 * u, u);
				if (k.key === 'frostcap' || k.key === 'glowmoss') { ctx.fillStyle = H[1]; ctx.beginPath(); ctx.arc(x + 8 * u, y + 8 * u, 4.5 * u, Math.PI, 0); ctx.fill(); ctx.fillStyle = H[2]; disc(ctx, x + 6.5 * u, y + 6 * u, u); disc(ctx, x + 9.5 * u, y + 6.6 * u, 0.8 * u); }
				else { ctx.fillStyle = H[1]; for (let i = 0; i < 5; i++) disc(ctx, x + (8 + Math.cos(i * 1.2566) * 2.8) * u, y + (6 + Math.sin(i * 1.2566) * 2.8) * u, 2 * u); ctx.fillStyle = H[2]; disc(ctx, x + 8 * u, y + 6 * u, 1.6 * u); }
				break;
			}
			case 'pot': ctx.fillStyle = '#4a4f5c'; blob(ctx, x + 2 * u, y + 6 * u, 12 * u, 10 * u, 2 * u, 2 * u, 5 * u, 5 * u); ctx.fillStyle = '#6a7080'; ctx.fillRect(x + u, y + 5 * u, 14 * u, 2 * u); ctx.fillStyle = '#7ddc9a'; ctx.fillRect(x + 3 * u, y + 5.4 * u, 10 * u, 1.2 * u); disc(ctx, x + 6 * u, y + 3 * u, u); disc(ctx, x + 10 * u, y + 1.5 * u, 0.8 * u); break;
			case 'stoneplatform': ctx.fillStyle = '#8d93a0'; blob(ctx, x, y, t, 5 * u, 0, 0, 2 * u, 2 * u); ctx.fillStyle = '#737986'; ctx.fillRect(x, y + 4 * u, t, u); break;
			case 'glassplatform': ctx.fillStyle = 'rgba(207, 238, 245, 0.85)'; blob(ctx, x, y, t, 4 * u, 0, 0, 2 * u, 2 * u); ctx.fillStyle = '#ffffff'; ctx.fillRect(x + 2 * u, y + u, 5 * u, u); break;
			default: break;
		}
	}
}
function drawWalls(ctx, g, tx0, ty0, tx1, ty1, t) {
	const soft = [];
	for (let ty = ty0; ty < ty1; ty++) for (let tx = tx0; tx < tx1; tx++) {
		const v = g.get(tx, ty);
		if (!v) continue;
		const x = (tx - tx0) * t, y = (ty - ty0) * t;
		ctx.fillStyle = WALL[v] || WALL[2]; ctx.fillRect(x, y, t, t);
		if (v === GLASSWALL) { ctx.fillStyle = 'rgba(255, 255, 255, 0.35)'; ctx.fillRect(x + t * 3 / 16, y + t * 3 / 16, t / 8, t * 7 / 16); ctx.fillRect(x, y, t, t / 16); ctx.fillRect(x, y, t / 16, t); continue; }
		if (BRICKWALL.includes(v)) { ctx.fillStyle = 'rgba(0, 0, 0, 0.14)'; ctx.fillRect(x, y + t * 7 / 16, t, t / 16); ctx.fillRect(x, y + t * 15 / 16, t, t / 16); ctx.fillRect(x + t / 4, y, t / 16, t * 7 / 16); ctx.fillRect(x + t * 11 / 16, y + t / 2, t / 16, t * 7 / 16); continue; }
		soft.push([tx, ty, x, y]);
	}
	X.patches(ctx, soft, t, 'rgba(10, 4, 16, 0.20)', 'rgba(255, 240, 220, 0.07)');
	for (const [tx, ty, x, y] of soft) {   // stones set in the wall, here and there
		const h = hash(tx, ty); if (h % 7) continue;
		const u = t / 16, w = (4 + (h >> 4) % 3) * u, cx = x + (5 + (h >> 7) % 5) * u, cy = y + (6 + (h >> 10) % 4) * u;
		ctx.fillStyle = 'rgba(8, 4, 14, 0.24)'; blob(ctx, cx - w, cy - w * 0.55 + u, w * 2, w * 1.2, 2 * u, 2 * u, 2 * u, 2 * u); ctx.fillStyle = 'rgba(255, 240, 220, 0.09)'; blob(ctx, cx - w, cy - w * 0.55, w * 2, w * 1.2, 2 * u, 2 * u, 2 * u, 2 * u);
	}
}
function drawLiquid(ctx, g, tx0, ty0, tx1, ty1, t) {
	for (let ty = ty0; ty < ty1; ty++) for (let tx = tx0; tx < tx1; tx++) {
		const v = g.get(tx, ty);
		if (!v) continue;
		const kind = liquidKind(v), lvl = liquidLevel(v), x = (tx - tx0) * t, hgt = Math.ceil(t * lvl / 8), y = (ty - ty0) * t + t - hgt, top = !g.get(tx, ty - 1);
		ctx.fillStyle = kind === WATER ? 'rgba(64, 140, 240, 0.62)' : kind === MAGMA ? 'rgba(255, 120, 30, 0.92)' : 'rgba(240, 190, 60, 0.80)';
		ctx.fillRect(x, y, t, hgt);
		if (top) { ctx.fillStyle = kind === WATER ? 'rgba(210, 235, 255, 0.75)' : kind === MAGMA ? 'rgba(255, 225, 120, 0.9)' : 'rgba(255, 240, 170, 0.85)'; ctx.fillRect(x, y, t, Math.max(1, t / 8)); }
	}
}

// ---------------------------------------------------------------- icons: what a thing looks like in a slot
const SET_COL = { wood: '#c49a62', copper: '#e08a4a', iron: '#d8cab6', moon: '#bfe0ff', ember: '#ff8a4a', blight: '#b06ad0' }, METAL = { copper: '#e08a4a', iron: '#d8cab6', wood: '#c49a62', worn: '#b9c0cc', moon: '#bfe0ff', ember: '#ff8a4a', blight: '#b06ad0', dawn: '#ffdf8a', thornlash: '#b08a50', wyrmlash: '#e06a30' };
const metalOf = (key) => METAL[key.split('_').pop()] || METAL.worn;
/** Paints an item into a square of `sz` at (x, y). A thing that is set down is shown as the tile it becomes. */
export function drawIcon(ctx, key, x, y, sz) {
	const it = ITEMS[key];
	if (!it) return;
	if (it.of) { drawIcon(ctx, it.of[0], x, y, sz * 0.66); drawIcon(ctx, it.of[1], x + sz * 0.34, y + sz * 0.34, sz * 0.66); return; }   // (a combined accessory: the two it was made of)
	const u = sz / 16, line = (x0, y0, x1, y1, w, col) => { ctx.strokeStyle = col; ctx.lineWidth = w * u; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + x0 * u, y + y0 * u); ctx.lineTo(x + x1 * u, y + y1 * u); ctx.stroke(); };
	if (it.tool) {
		line(4, 12.5, 11, 5.5, 1.6, '#8a5a36'); ctx.fillStyle = metalOf(key);
		if (it.tool === 'pick') { ctx.save(); ctx.translate(x + 11 * u, y + 5.5 * u); ctx.rotate(-0.78); ctx.beginPath(); ctx.arc(-1 * u, 0, 5 * u, -1.15, 1.15); ctx.lineTo(0, 0); ctx.fill(); ctx.restore(); }
		else { ctx.save(); ctx.translate(x + 11 * u, y + 5.5 * u); ctx.rotate(-0.78); ctx.fillRect(-2 * u, -3.5 * u, 4.5 * u, 7 * u); ctx.restore(); }
	} else if (it.weapon === 'blade') {
		if (key.startsWith('spear')) { line(3, 13, 11, 5, 1.4, '#8a5a36'); ctx.fillStyle = metalOf(key); ctx.beginPath(); ctx.moveTo(x + 13.5 * u, y + 2.5 * u); ctx.lineTo(x + 12.5 * u, y + 6.5 * u); ctx.lineTo(x + 9.5 * u, y + 3.5 * u); ctx.closePath(); ctx.fill(); }
		else if (/^flail|lash$/.test(key)) { line(3, 13, 7, 9, 1.6, '#8a5a36'); line(7, 9, 10, 6, 0.8, '#9aa1b0'); ctx.fillStyle = metalOf(key); disc(ctx, x + 11.5 * u, y + 4.5 * u, 2.8 * u); if (key.endsWith('lash')) for (let i = 0; i < 6; i++) { const a = i * 1.047, c = Math.cos(a), v = Math.sin(a); line(11.5 + c * 2.4, 4.5 + v * 2.4, 11.5 + c * 4, 4.5 + v * 4, 1.1, key === 'wyrmlash' ? METAL.dawn : metalOf(key)); } }   // (the two the bosses leave have spikes)
		else { line(5.5, 10.5, 12.5, 3.5, 2.2, metalOf(key)); line(3.2, 12.8, 5, 11, 1.8, '#8a5a36'); line(4, 9, 7, 12, 1.4, '#6a7080'); }
	} else if (it.calls) {
		line(4, 13, 10, 5, 1.4, key === 'rod_moth' ? METAL.moon : key === 'rod_wyrm' ? METAL.dawn : '#8a5a36'); ctx.strokeStyle = key === 'rod_moth' ? '#eaf6ff' : key === 'rod_wyrm' ? '#e06a30' : '#8fdc6a'; ctx.lineWidth = 1.4 * u; ctx.beginPath(); ctx.arc(x + 11 * u, y + 4 * u, 2.6 * u, 0, 6.2832); ctx.stroke();
	} else if (it.weapon === 'staff') {
		const tip = key === 'wand_spark' ? '#7dffd0' : key === 'staff_crystal' ? '#cfe6ff' : '#bfe0ff';
		line(4, 13, 11, 4, key === 'wand_spark' ? 1.2 : 1.6, key === 'staff_moon' ? METAL.moon : '#8a5a36'); ctx.fillStyle = tip; disc(ctx, x + 11.5 * u, y + 3.5 * u, (key === 'wand_spark' ? 2 : 2.8) * u); ctx.fillStyle = '#ffffff'; disc(ctx, x + 10.9 * u, y + 2.9 * u, 0.9 * u);
	} else if (it.weapon === 'bow') {
		if (key === 'sling') { line(4, 4, 8, 11, 1, '#d9b77a'); line(12, 4, 8, 11, 1, '#d9b77a'); ctx.fillStyle = '#8a5a36'; blob(ctx, x + 6 * u, y + 10 * u, 4 * u, 3 * u, u, u, u, u); }
		else { ctx.strokeStyle = metalOf(key); ctx.lineWidth = 1.6 * u; ctx.beginPath(); ctx.arc(x + 5 * u, y + 8 * u, 6.5 * u, -1.1, 1.1); ctx.stroke(); line(8, 2.3, 8, 13.7, 0.6, '#f2ead8'); }
	} else if (it.ammo) {
		if (it.ammo === 'pebble') { ctx.fillStyle = '#8d93a0'; disc(ctx, x + 6 * u, y + 9 * u, 2.4 * u); disc(ctx, x + 10 * u, y + 7 * u, 2 * u); disc(ctx, x + 10 * u, y + 11 * u, 1.6 * u); }
		else { line(4, 12, 11, 5, 1, '#8a5a36'); ctx.fillStyle = key === 'arrow' ? '#8d93a0' : metalOf(key); ctx.beginPath(); ctx.moveTo(x + 13 * u, y + 3 * u); ctx.lineTo(x + 12.5 * u, y + 6.5 * u); ctx.lineTo(x + 9.5 * u, y + 3.5 * u); ctx.closePath(); ctx.fill(); line(3.5, 10.5, 5.5, 12.5, 0.8, '#f2ead8'); }
	} else if (it.armour) {
		ctx.fillStyle = SET_COL[it.set];
		if (it.armour === 'helm') { ctx.beginPath(); ctx.arc(x + 8 * u, y + 9 * u, 5 * u, Math.PI, 0); ctx.fill(); ctx.fillRect(x + 3 * u, y + 9 * u, 10 * u, 2.5 * u); ctx.fillStyle = 'rgba(0, 0, 0, 0.35)'; ctx.fillRect(x + 6 * u, y + 8 * u, 5 * u, 1.5 * u); }
		else if (it.armour === 'chest') { blob(ctx, x + 4 * u, y + 3 * u, 8 * u, 10 * u, 2 * u, 2 * u, 3 * u, 3 * u); ctx.fillRect(x + 2 * u, y + 3 * u, 12 * u, 3 * u); ctx.fillStyle = 'rgba(255, 255, 255, 0.3)'; ctx.fillRect(x + 6 * u, y + 5 * u, 4 * u, u); }
		else { ctx.fillRect(x + 4 * u, y + 3 * u, 8 * u, 3 * u); ctx.fillRect(x + 4 * u, y + 6 * u, 3 * u, 7 * u); ctx.fillRect(x + 9 * u, y + 6 * u, 3 * u, 7 * u); }
	} else if (it.wall) {
		ctx.fillStyle = WALL[it.wall] || WALL[2]; blob(ctx, x + 3 * u, y + 3 * u, 10 * u, 10 * u, u, u, u, u); ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)'; ctx.lineWidth = u; ctx.strokeRect(x + 4.5 * u, y + 4.5 * u, 7 * u, 7 * u);
	} else if (it.place) {
		// the tile itself, small, alone on an empty grid
		const g = { icon: true, get: (tx, ty) => (tx === 0 && ty === 0 ? it.place : 0) }, m = 2.5 * u;
		ctx.save(); ctx.translate(x + m, y + m); drawTiles(ctx, g, 0, 0, 1, 1, sz - 2 * m); ctx.restore();
	} else if (key === 'coin') { ctx.fillStyle = '#f0c040'; disc(ctx, x + 8 * u, y + 8 * u, 4.5 * u); ctx.fillStyle = '#fff3c0'; disc(ctx, x + 7 * u, y + 7 * u, 1.4 * u); }
	else if (key.endsWith('_bar')) { ctx.fillStyle = metalOf(key.replace('_bar', '')); ctx.beginPath(); ctx.moveTo(x + 3 * u, y + 11 * u); ctx.lineTo(x + 5 * u, y + 6 * u); ctx.lineTo(x + 13 * u, y + 6 * u); ctx.lineTo(x + 11 * u, y + 11 * u); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(255, 255, 255, 0.35)'; ctx.fillRect(x + 6 * u, y + 7 * u, 5 * u, u); }
	else if (it.hook) { line(4, 12, 10, 6, 1.2, key === 'hook_vine' ? '#58b560' : '#9aa1b0'); ctx.strokeStyle = '#b9c0cc'; ctx.lineWidth = 1.6 * u; ctx.beginPath(); ctx.arc(x + 10.5 * u, y + 5.5 * u, 3 * u, -2.6, 1.2); ctx.stroke(); }
	else if (it.acc === 'swift' || it.acc === 'dash') { ctx.fillStyle = it.acc === 'dash' ? '#6fb8ff' : '#c98a52'; blob(ctx, x + 4 * u, y + 4 * u, 4 * u, 8 * u, u, u, 0, 0); blob(ctx, x + 4 * u, y + 9 * u, 9 * u, 3.5 * u, u, 2 * u, u, u); ctx.fillStyle = '#ffffff'; if (it.acc === 'dash') { ctx.fillRect(x + 1 * u, y + 6 * u, 2 * u, u); ctx.fillRect(x + 0.5 * u, y + 9 * u, 2.5 * u, u); } }
	else if (it.acc === 'spring') { ctx.strokeStyle = '#d8cab6'; ctx.lineWidth = 1.4 * u; ctx.beginPath(); for (let i = 0; i < 5; i++) ctx.lineTo(x + (i % 2 ? 11 : 5) * u, y + (4 + i * 2) * u); ctx.stroke(); }
	else if (it.acc === 'jump2') { ctx.fillStyle = 'rgba(207, 238, 245, 0.9)'; blob(ctx, x + 4.5 * u, y + 4 * u, 7 * u, 9 * u, 2 * u, 2 * u, 2 * u, 2 * u); ctx.fillStyle = '#ffffff'; disc(ctx, x + 7 * u, y + 9 * u, 2 * u); disc(ctx, x + 9.5 * u, y + 9.5 * u, 1.6 * u); ctx.fillStyle = '#8a5a36'; ctx.fillRect(x + 5.5 * u, y + 2.5 * u, 5 * u, 1.5 * u); }
	else if (it.fish) { line(3, 13, 12, 3, 1.2, '#8a5a36'); ctx.strokeStyle = '#e8e8e8'; ctx.lineWidth = 0.6 * u; ctx.beginPath(); ctx.moveTo(x + 12 * u, y + 3 * u); ctx.lineTo(x + 12.5 * u, y + 11 * u); ctx.stroke(); ctx.fillStyle = '#e8504a'; disc(ctx, x + 12.5 * u, y + 11.5 * u, 1.3 * u); }
	else if (key === 'bait') { ctx.strokeStyle = '#d98a8a'; ctx.lineWidth = 1.6 * u; ctx.beginPath(); ctx.moveTo(x + 4 * u, y + 11 * u); ctx.quadraticCurveTo(x + 6 * u, y + 5 * u, x + 8 * u, y + 9 * u); ctx.quadraticCurveTo(x + 10 * u, y + 13 * u, x + 12 * u, y + 6 * u); ctx.stroke(); }
	else if (key === 'minnow' || key === 'silverfin' || key === 'glowfish') { const col = key === 'minnow' ? '#9ab8c8' : key === 'silverfin' ? '#dfe8f0' : '#7dffd0'; ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x + 7.5 * u, y + 8 * u, 5 * u, 2.8 * u, 0, 0, 6.2832); ctx.fill(); ctx.beginPath(); ctx.moveTo(x + 11.5 * u, y + 8 * u); ctx.lineTo(x + 14.5 * u, y + 5.5 * u); ctx.lineTo(x + 14.5 * u, y + 10.5 * u); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#20303a'; disc(ctx, x + 5 * u, y + 7.4 * u, 0.7 * u); }
	else if (key === 'crate') { ctx.fillStyle = '#7a6a4a'; ctx.fillRect(x + 3 * u, y + 4 * u, 10 * u, 9 * u); ctx.fillStyle = '#5a4a32'; ctx.fillRect(x + 3 * u, y + 7.8 * u, 10 * u, 1.2 * u); ctx.fillRect(x + 7.4 * u, y + 4 * u, 1.2 * u, 9 * u); ctx.fillStyle = 'rgba(90, 160, 220, 0.6)'; disc(ctx, x + 5 * u, y + 12.5 * u, u); }
	else if (key === 'purify_powder') { ctx.fillStyle = '#d8cab6'; blob(ctx, x + 4 * u, y + 6 * u, 8 * u, 8 * u, 2 * u, 2 * u, 3 * u, 3 * u); ctx.fillStyle = '#8a5a36'; ctx.fillRect(x + 5.5 * u, y + 4.5 * u, 5 * u, 1.6 * u); ctx.fillStyle = '#f4ffe0'; disc(ctx, x + 7 * u, y + 10 * u, 1.2 * u); disc(ctx, x + 9.5 * u, y + 11 * u, u); disc(ctx, x + 8.5 * u, y + 8.5 * u, 0.8 * u); }
	else if (it.acc === 'magma') { line(5, 3, 8, 7, 0.7, '#9aa1b0'); line(11, 3, 8, 7, 0.7, '#9aa1b0'); ctx.fillStyle = '#5a2a1c'; disc(ctx, x + 8 * u, y + 10.5 * u, 3.6 * u); ctx.fillStyle = '#ff7a3a'; disc(ctx, x + 8 * u, y + 10.5 * u, 2.5 * u); ctx.fillStyle = '#ffd27a'; disc(ctx, x + 7.3 * u, y + 9.8 * u, u); }
	else if (it.acc === 'pack') { ctx.strokeStyle = '#5a2a1c'; ctx.lineWidth = 2.4 * u; ctx.beginPath(); ctx.ellipse(x + 8 * u, y + 7 * u, 5.4 * u, 4 * u, 0, 0, 6.2832); ctx.stroke(); ctx.fillStyle = '#e06a30'; for (let i = 0; i < 7; i++) { const a = 0.2 + i * 0.457; disc(ctx, x + 8 * u + Math.cos(a) * 5.4 * u, y + 7 * u + Math.sin(a) * 4 * u, 1.3 * u); } ctx.fillStyle = METAL.dawn; disc(ctx, x + 8 * u, y + 12.6 * u, 2 * u); ctx.fillStyle = '#fff6d8'; disc(ctx, x + 7.4 * u, y + 12 * u, 0.7 * u); }
	else if (it.acc === 'wings') { ctx.fillStyle = '#f0d27a'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + 8 * u, y + 9 * u); ctx.quadraticCurveTo(x + (8 + sd * 7) * u, y + 1 * u, x + (8 + sd * 6.5) * u, y + 10 * u); ctx.quadraticCurveTo(x + (8 + sd * 4) * u, y + 9 * u, x + (8 + sd * 3) * u, y + 13 * u); ctx.closePath(); ctx.fill(); } ctx.fillStyle = '#fff3c4'; disc(ctx, x + 8 * u, y + 9 * u, 1.5 * u); }
	else if (it.acc === 'float') { ctx.fillStyle = '#c56a8f'; ctx.beginPath(); ctx.moveTo(x + 5 * u, y + 3 * u); ctx.lineTo(x + 11 * u, y + 3 * u); ctx.lineTo(x + 13.5 * u, y + 13 * u); ctx.quadraticCurveTo(x + 8 * u, y + 11 * u, x + 2.5 * u, y + 13 * u); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#f0d27a'; disc(ctx, x + 8 * u, y + 3.5 * u, 1.3 * u); }
	else if (it.acc === 'light') { line(5, 3, 8, 8, 0.7, '#9aa1b0'); line(11, 3, 8, 8, 0.7, '#9aa1b0'); ctx.fillStyle = '#ffd86b'; disc(ctx, x + 8 * u, y + 10.5 * u, 3 * u); ctx.fillStyle = '#fff6c8'; disc(ctx, x + 7.2 * u, y + 9.8 * u, 1.1 * u); }
	else if (key === 'hide') { ctx.fillStyle = '#b07f4c'; blob(ctx, x + 3 * u, y + 4 * u, 10 * u, 8 * u, 3 * u, 3 * u, 2 * u, 2 * u); ctx.fillStyle = '#8a5f33'; disc(ctx, x + 6 * u, y + 7 * u, u); disc(ctx, x + 10 * u, y + 9 * u, 1.2 * u); }
	else if (key === 'wing_dust') { ctx.fillStyle = '#d9c8ff'; disc(ctx, x + 6 * u, y + 9 * u, 1.6 * u); disc(ctx, x + 9.5 * u, y + 7 * u, 1.3 * u); disc(ctx, x + 10 * u, y + 11 * u, 1.1 * u); disc(ctx, x + 7.5 * u, y + 5 * u, 0.9 * u); }
	else if (key === 'draught') { ctx.fillStyle = '#cfeef5'; ctx.fillRect(x + 6.5 * u, y + 3 * u, 3 * u, 4 * u); ctx.fillStyle = '#e8504a'; disc(ctx, x + 8 * u, y + 10 * u, 4 * u); ctx.fillStyle = '#ffb0a0'; disc(ctx, x + 6.8 * u, y + 8.8 * u, 1.2 * u); ctx.fillStyle = '#8a5a36'; ctx.fillRect(x + 6 * u, y + 2 * u, 4 * u, 1.5 * u); }
	else if (key === 'feather') { line(4, 12, 12, 4, 0.8, '#b9c0cc'); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(x + 9 * u, y + 7 * u, 4.5 * u, 2 * u, -0.78, 0, 6.2832); ctx.fill(); }
	else if (key === 'old_gear') { ctx.fillStyle = '#9a8a6a'; disc(ctx, x + 8 * u, y + 8 * u, 4.2 * u); for (let i = 0; i < 6; i++) disc(ctx, x + 8 * u + Math.cos(i * 1.047) * 5 * u, y + 8 * u + Math.sin(i * 1.047) * 5 * u, 1.3 * u); ctx.fillStyle = '#3a2a22'; disc(ctx, x + 8 * u, y + 8 * u, 1.6 * u); }
	else if (key === 'shard' || key === 'star') { const g = { get: (tx, ty) => (tx === 0 && ty === 0 ? K[key] : 0) }; ctx.save(); ctx.translate(x + 2 * u, y + 2 * u); drawTiles(ctx, g, 0, 0, 1, 1, sz - 4 * u); ctx.restore(); }
	else if (key === 'blightsteel') { ctx.fillStyle = METAL.blight; blob(ctx, x + 3 * u, y + 6 * u, 10 * u, 6 * u, 1.5 * u, 1.5 * u, 1.5 * u, 1.5 * u); ctx.fillStyle = 'rgba(255, 255, 255, 0.4)'; ctx.fillRect(x + 4.5 * u, y + 7 * u, 5 * u, 1.2 * u); ctx.fillStyle = '#6b3a80'; disc(ctx, x + 10.5 * u, y + 10 * u, 0.9 * u); disc(ctx, x + 6 * u, y + 10.4 * u, 0.7 * u); }
	else if (key === 'hart_antler' || key === 'antler_charm') {   // (the charm: a small pair of antlers on a cord, bound with moss)
		const c = '#8a6a3a', charm = key === 'antler_charm';
		if (charm) { ctx.strokeStyle = '#6a9a4f'; ctx.lineWidth = u; ctx.beginPath(); ctx.arc(x + 8 * u, y + 5 * u, 3.4 * u, Math.PI, 0); ctx.stroke(); line(8, 14, 5, 9, 1.6, c); line(5, 9, 3, 6, 1.3, c); line(5.6, 10, 2.6, 10, 1.1, c); line(8, 14, 11, 9, 1.6, c); line(11, 9, 13, 6, 1.3, c); line(10.4, 10, 13.4, 10, 1.1, c); ctx.fillStyle = '#6cc04a'; disc(ctx, x + 8 * u, y + 13 * u, 1.9 * u); }
		else { line(4, 14, 7, 9, 2.2, c); line(7, 9, 12, 3, 1.8, c); line(7, 9, 3, 6, 1.4, c); line(9, 6.6, 13.4, 7.4, 1.4, c); line(10.4, 5, 8.6, 2, 1.2, c); }
	}
	else if (key === 'ember_idol') { ctx.fillStyle = '#4a3f44'; blob(ctx, x + 4 * u, y + 11 * u, 8 * u, 3 * u, u, u, u, u); ctx.fillStyle = '#c8502a'; disc(ctx, x + 8 * u, y + 7 * u, 4 * u); ctx.fillStyle = '#ff8a4a'; disc(ctx, x + 8 * u, y + 6.4 * u, 3 * u); ctx.fillStyle = '#ffe7a0'; disc(ctx, x + 6.6 * u, y + 6.4 * u, 0.9 * u); disc(ctx, x + 9.4 * u, y + 6.4 * u, 0.9 * u); line(5, 3.6, 3.6, 1.6, 1.1, '#c8502a'); line(11, 3.6, 12.4, 1.6, 1.1, '#c8502a'); }
	else if (key === 'wyrm_scale') { ctx.fillStyle = '#5a2a1c'; ctx.beginPath(); ctx.moveTo(x + 8 * u, y + 14.4 * u); ctx.quadraticCurveTo(x + 1.4 * u, y + 9 * u, x + 4 * u, y + 2.6 * u); ctx.lineTo(x + 12 * u, y + 2.6 * u); ctx.quadraticCurveTo(x + 14.6 * u, y + 9 * u, x + 8 * u, y + 14.4 * u); ctx.fill(); ctx.fillStyle = '#e06a30'; ctx.beginPath(); ctx.moveTo(x + 8 * u, y + 12.6 * u); ctx.quadraticCurveTo(x + 3.2 * u, y + 8.4 * u, x + 5 * u, y + 3.8 * u); ctx.lineTo(x + 11 * u, y + 3.8 * u); ctx.quadraticCurveTo(x + 12.8 * u, y + 8.4 * u, x + 8 * u, y + 12.6 * u); ctx.fill(); ctx.fillStyle = '#ffb060'; disc(ctx, x + 6.8 * u, y + 6 * u, 1.3 * u); }
	else if (key === 'blight_censer') { line(8, 1.4, 4.4, 7, 0.8, '#b9c0cc'); line(8, 1.4, 11.6, 7, 0.8, '#b9c0cc'); ctx.fillStyle = '#4b3857'; disc(ctx, x + 8 * u, y + 9.6 * u, 4.4 * u); ctx.fillStyle = METAL.blight; blob(ctx, x + 3.2 * u, y + 7 * u, 9.6 * u, 2 * u, u, u, u, u); ctx.fillStyle = '#ffd0ff'; for (const dx of [-2, 0, 2]) disc(ctx, x + (8 + dx) * u, y + 10.8 * u, 0.7 * u); ctx.fillStyle = 'rgba(200, 130, 230, 0.6)'; disc(ctx, x + 6.4 * u, y + 4.6 * u, 1.3 * u); disc(ctx, x + 9.4 * u, y + 3.4 * u, u); }
	else { ctx.fillStyle = '#cccccc'; blob(ctx, x + 4 * u, y + 4 * u, 8 * u, 8 * u, 2 * u, 2 * u, 2 * u, 2 * u); }
}

// ---------------------------------------------------------------- the sky
const SKY = [   // hour -> [top, bottom]
	[0, '#0b1030', '#1c2550'], [5, '#182050', '#4a4a80'], [6.5, '#5a6fb8', '#f7b98a'], [8, '#6fb4ee', '#cfe9fb'], [12, '#58a8ee', '#c4e6fb'], [17, '#6aaee8', '#d8e8f4'], [18.5, '#5b6fb5', '#f6a579'], [20, '#1c2550', '#4a4074'], [24, '#0b1030', '#1c2550'],
];
const hex = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
const mixHex = (a, b, f) => { const x = hex(a), y = hex(b); return `rgb(${Math.round(x[0] + (y[0] - x[0]) * f)}, ${Math.round(x[1] + (y[1] - x[1]) * f)}, ${Math.round(x[2] + (y[2] - x[2]) * f)})`; };
// the far hills of each country, far to near (by the ground on top of it)
const HILLS = { grass: ['#9fd0e6', '#86c39a', '#6fb27c'], sand: ['#e0d6bd', '#e3c692', '#d6b077'], snow: ['#bcd9ee', '#d3e5f1', '#c0d8e8'], miregrass: ['#94bfc4', '#6ba58a', '#4f8d70'], witherturf: ['#a9a6d2', '#9683b4', '#826ca0'], ash: ['#b3a7ae', '#8f8288', '#75686f'] };
Object.assign(HILLS, { sandstone: HILLS.sand, ice: HILLS.snow, mud: HILLS.miregrass, witherstone: HILLS.witherturf, cinder: HILLS.ash });
function skyAt(h) {
	let i = 0; while (i < SKY.length - 2 && h >= SKY[i + 1][0]) i++;
	const a = SKY[i], b = SKY[i + 1], f = (h - a[0]) / (b[0] - a[0]);
	return [mixHex(a[1], b[1], f), mixHex(a[2], b[2], f)];
}
/** How bright the open sky is, 0 .. 1 (night is dim, never black). */
const daylight = (h) => (h >= 7 && h <= 18 ? 1 : h < 5 || h > 20 ? 0.32 : h < 7 ? 0.32 + 0.68 * (h - 5) / 2 : 1 - 0.68 * (h - 18) / 2);

/** How a phone is held, for the layout of what is drawn over the view: 'up' (the line of slots and the words go in a strip
 *  under the view), 'side' (they stay on it, larger), or '' (a computer: as it always was). */
export const held = (touch) => (!touch ? '' : innerHeight > innerWidth ? 'up' : innerHeight <= 500 ? 'side' : '');
const STRIP = 96, STRIP_W = 360;   // the strip under an upright view, in its own units: as wide as the canvas

export function makeRenderer(canvas) {
	const ctx = canvas.getContext('2d');
	let k = 1, caches = null, cachesFor = null;
	const light = new LightMap(Math.ceil(VIEW_W / T) + 18, Math.ceil(VIEW_H / T) + 18);
	const lightCanvas = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(light.w, light.h) : Object.assign(document.createElement('canvas'), { width: light.w, height: light.h });
	const lctx = lightCanvas.getContext('2d'), lpix = lctx.createImageData(light.w, light.h);
	let ease = 0;   // the feet's rise up a step, eased out for the eye
	let HB = { x: 6, y: 6, size: 24, gap: 2 }, hold = '', cssK = 1;   // (cssK: page px a view px)
	const hudK = () => (hold === 'up' ? VIEW_W / STRIP_W : hold === 'side' ? Math.max(1, 34 / (HB.size * cssK)) : 1);   // view px a HUD unit
	/** Words in the view itself: on a phone never under 11 px on the page. */
	const words = (px) => font(hold ? Math.max(px, 11 / cssK) : px);

	function ensure(s) {
		if (cachesFor === s.tiles) return;
		cachesFor = s.tiles;
		caches = {
			walls: new ChunkCache({ grid: s.walls, tile: T * k, drawChunk: drawWalls, max: 48 }),
			tiles: new ChunkCache({ grid: s.tiles, tile: T * k, drawChunk: drawTiles, max: 48 }),
			liquid: new ChunkCache({ grid: s.liquid, tile: T * k, drawChunk: drawLiquid, max: 48 }),
		};
	}
	function sky(s, camX, camY, time, h) {
		const [top, bot] = skyAt(h), g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
		g.addColorStop(0, top); g.addColorStop(1, bot);
		ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
		// the sun by day, the moon by night, on one arc
		const day = h >= 6 && h < 19, f = day ? (h - 6) / 13 : ((h + 24 - 19) % 24) / 11, sx = 40 + f * (VIEW_W - 80), sy = 150 - Math.sin(f * Math.PI) * 120 - camY * 0.02;
		const dim = daylight(h);
		if (dim < 0.9) { ctx.fillStyle = '#ffffff'; for (let i = 0; i < 60; i++) { const a = hash(i, 5), b = hash(i, 9); ctx.globalAlpha = (1 - dim) * (0.35 + (b % 5) * 0.12); ctx.fillRect(a % VIEW_W, b % 210, 1 + (a >> 12) % 2 * 0.6, 1 + (a >> 12) % 2 * 0.6); } ctx.globalAlpha = 1; }
		if (day) { ctx.fillStyle = 'rgba(255, 246, 200, 0.16)'; disc(ctx, sx, sy, 34); disc(ctx, sx, sy, 25); }
		ctx.fillStyle = day ? '#fff6c8' : '#e8eefc'; disc(ctx, sx, sy, day ? 17 : 12);
		if (!day) { ctx.fillStyle = top; disc(ctx, sx + 5, sy - 3, 10); }
		// far hills: flat bands that slide slowly
		const groundY = ((s.world ? s.world.surface[Math.min(s.w - 1, Math.max(0, Math.floor((camX + VIEW_W / 2) / T)))] : s.h - 4) * T) - camY;
		// the hills take the country you are in: an even blend of the ground under the view, so they turn as you walk
		const sum = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; let dry = 0;
		for (let i = 0; i < 24; i++) {
			const tx = Math.max(0, Math.min(s.w - 1, Math.floor((camX + VIEW_W / 2) / T) + (i - 12) * 4)), top = s.world ? KINDS[kindOf(s.tiles.get(tx, s.world.surface[tx]))].key : 'grass', H = HILLS[top] || HILLS.grass;
			if (H === HILLS.sand) dry++; H.forEach((c, b) => hex(c).forEach((v, q) => { sum[b][q] += v / 24; }));
		}
		const tint = sum.map((c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')), bands = [[0.12, 70, tint[0], 0.9], [0.25, 44, tint[1], 1], [0.45, 22, tint[2], 1]];
		for (const [par, lift, col, a] of bands) {
			const line = (wx) => Math.min(VIEW_H, groundY + 30 - lift - Math.sin(wx * 0.011) * 16 - Math.sin(wx * 0.027 + par * 9) * 9 + (camY * par * -0.05));
			ctx.globalAlpha = a; ctx.fillStyle = mixHex('#141a33', col, dim);
			ctx.beginPath(); ctx.moveTo(0, VIEW_H);
			for (let x = 0; x <= VIEW_W; x += 8) ctx.lineTo(x, line(x + camX * par));
			ctx.lineTo(VIEW_W, VIEW_H); ctx.closePath(); ctx.fill();
			if (par < 0.2 || dry > 8) continue;
			// woods on the nearer hills, in groups: round crowns a step darker than the hill they stand on
			const wood = mixHex('#141a33', '#' + hex(col).map((v, q) => Math.round(v * [0.84, 0.9, 0.9][q]).toString(16).padStart(2, '0')).join(''), dim), big = par > 0.4 ? 1 : 0.62, step = 13 * big, first = Math.floor(camX * par / step);
			ctx.fillStyle = wood;
			for (let i = first - 1; i < first + VIEW_W / step + 2; i++) { const q = hash(i, par * 100); if (hash(Math.floor(i / 7), par * 200) % 3 === 0 || q % 4 === 0) continue; const wx = i * step + (q >> 4) % 7, x = wx - camX * par, y = line(wx), rr = (4 + (q >> 8) % 4) * big; if (y >= VIEW_H) continue; ctx.fillRect(x - 0.8 * big, y - rr * 1.6, 1.6 * big, rr * 1.6 + 2); disc(ctx, x, y - rr * 1.9, rr); disc(ctx, x - rr * 0.7, y - rr * 1.3, rr * 0.7); disc(ctx, x + rr * 0.7, y - rr * 1.25, rr * 0.75); }
		}
		ctx.globalAlpha = 0.85 * dim + 0.1; ctx.fillStyle = '#ffffff';
		for (let i = 0; i < 6; i++) { const cx = ((i * 173 + time * 0.004 * (1 + i % 3) - camX * 0.08) % (VIEW_W + 160) + VIEW_W + 160) % (VIEW_W + 160) - 80, cy = 30 + (i * 47) % 90 - camY * 0.03; disc(ctx, cx, cy, 13); disc(ctx, cx + 15, cy + 3, 10); disc(ctx, cx - 14, cy + 4, 9); ctx.fillRect(cx - 14, cy + 3, 29, 10); }
		ctx.globalAlpha = 1;
	}
	function lighting(s, camX, camY, h) {
		const x0 = Math.floor(camX / T) - 9, y0 = Math.floor(camY / T) - 9, src = [], dayl = Math.round(255 * daylight(h)), surf = s.world ? s.world.surface : null;
		for (let ly = 0; ly < light.h; ly++) for (let lx = 0; lx < light.w; lx++) {
			const tx = x0 + lx, ty = y0 + ly;
			if (tx < 0 || ty < 0 || tx >= s.w || ty >= s.h) { if (ty < 0) src.push({ x: tx, y: ty, level: dayl }); continue; }
			const c = s.tiles.get(tx, ty), kk = KINDS[kindOf(c)];
			if (kk.light) src.push({ x: tx, y: ty, level: kk.light });
			else if (!kk.solid && s.walls.get(tx, ty) === 0 && (!surf || ty <= surf[tx] + 6)) src.push({ x: tx, y: ty, level: dayl });
			const lq = s.liquid.get(tx, ty); if (lq && liquidKind(lq) === MAGMA) src.push({ x: tx, y: ty, level: 200 });
		}
		const pc = { x: Math.floor((s.p.x + M.W / 2) / 256 / T), y: Math.floor((s.p.y + M.H / 2) / 256 / T) };
		src.push({ x: pc.x, y: pc.y, level: gearOf(s).light ? 250 : 190 });   // (you are never quite blind)
		if (s.seats) for (const b of bodies(s)) if (b !== s && !b.gone) src.push({ x: Math.floor((b.p.x + M.W / 2) / 256 / T), y: Math.floor((b.p.y + M.H / 2) / 256 / T), level: 190 });   // (nor are the others)
		light.compute(x0, y0, (x, y) => isSolid(s.tiles.get(x, y)), src, { fall: 18, wallFall: 52 });
		const d = lpix.data;
		for (let i = 0; i < light.v.length; i++) { const v = light.v[i]; d[i * 4] = 6; d[i * 4 + 1] = 8; d[i * 4 + 2] = 18; d[i * 4 + 3] = v >= 235 ? 0 : Math.min(240, 255 - v); }
		lctx.putImageData(lpix, 0, 0);
		ctx.imageSmoothingEnabled = true;
		ctx.drawImage(lightCanvas, x0 * T - camX, y0 * T - camY, light.w * T, light.h * T);
	}
	// (s: a body. Yours is the state; another player's is theirs, drawn in their seat's colour)
	const TUNIC = ['#e8734a', '#4a9ae8', '#6cc04a', '#c96ad8'];
	function body(s, camX, camY, time, seat = 0, lift = ease) {
		const p = s.p, x = p.x / 256 - camX, y = p.y / 256 - camY + lift, w = M.W / 256, hgt = M.H / 256;
		const air = p.mode === 'air', stretch = air ? Math.max(-2, Math.min(3, -p.vy / 400)) : 0, walk = p.mode === 'ground' && p.vx ? Math.sin(time * 0.02) * 2.2 : 0;
		ctx.fillStyle = '#3d4a6b'; blob(ctx, x + 1 + walk * 0.5, y + hgt - 9, 4, 9, 1, 1, 2, 2); blob(ctx, x + w - 5 - walk * 0.5, y + hgt - 9, 4, 9, 1, 1, 2, 2);   // legs
		ctx.fillStyle = TUNIC[seat] || TUNIC[0]; blob(ctx, x - 1 + stretch * 0.3, y + 9 - stretch, w + 2 - stretch * 0.6, 13 + stretch, 5, 5, 4, 4);   // tunic
		ctx.fillStyle = '#ffd9b0'; disc(ctx, x + w / 2, y + 6 - stretch, 6);   // head
		ctx.fillStyle = '#6b4226'; ctx.beginPath(); ctx.arc(x + w / 2, y + 5 - stretch, 6.2, Math.PI, 0); ctx.fill();   // hair
		ctx.fillStyle = '#2b2b3a'; disc(ctx, x + w / 2 + p.face * 2.6, y + 6.5 - stretch, 1.1);   // eye
		// the tool in hand, swung while it works
		const it = s.inv[s.sel] && ITEMS[s.inv[s.sel].k];
		if (it && it.tool) {
			const swing = s.mine.work > 0 ? Math.sin(time * 0.03) * 0.7 : 0.25;
			ctx.save(); ctx.translate(x + w / 2 + p.face * 4, y + 15); ctx.scale(p.face, 1); ctx.rotate(-0.9 + swing);
			ctx.fillStyle = '#8a5a36'; ctx.fillRect(0, -1, 12, 2);
			ctx.fillStyle = '#b9c0cc'; if (it.tool === 'pick') { ctx.beginPath(); ctx.arc(12, 0, 6, -1.1, 1.1); ctx.lineTo(11, 0); ctx.fill(); } else ctx.fillRect(9, -4, 5, 8);
			ctx.restore();
		}
	}
	const icon = (key, x, y, sz) => drawIcon(ctx, key, x, y, sz);
	// what lives here: soft shapes with eyes, each kind its own colour; what was shot; the blade's sweep
	const MOB_COL = { raider: ['#a8483a', '#6a2a22'], raidcaptain: ['#d0a040', '#7a5a1a'], duskstalker: ['#3a2f4a', '#1f1a2c'], nightwing: ['#5a2f4a', '#3a1f30'], mossback: ['#6cc04a', '#4f9a3a'], skitter: ['#d9a35a', '#b07f3c'], snowmoth: ['#eef6ff', '#b9d6ee'], boghopper: ['#4f8f6a', '#356b4c'], gloamhound: ['#4a4470', '#2f2b4d'], flitter: ['#7a6aa8', '#5a4d85'], deepgrub: ['#b9a58a', '#8a7860'], embermite: ['#ff7a3a', '#b8451c'], blightcrawler: ['#9a6bb0', '#6b4580'] };
	// the people: the body's own soft shape, each in their colours, with their name over them when you are near
	const FOLK_COL = { tinkerer: ['#3f6a8a', '#ffd86b', '#c0c8d0'], mercenary: ['#7a3a32', '#d0a040', '#3a2a22'], smith: ['#5a5f6e', '#ff9a4a', '#2f2a2a'], wayfarer: ['#4f9a8a', '#c9b48a', '#7a5a3a'], trader: ['#b0843c', '#f0d27a', '#3a2f2a'], herbalist: ['#6aa84f', '#e7c6e0', '#a05a8a'] };
	function folk(s, camX, camY, time) {
		for (const f of s.folk) {
			if (f.away) continue;
			const x = f.x / 256 - camX, y = f.y / 256 - camY, w = FOLKS.W / 256, hgt = FOLKS.H / 256, col = FOLK_COL[f.k] || FOLK_COL.wayfarer;
			if (x < -40 || x > VIEW_W + 40 || y < -40 || y > VIEW_H + 40) continue;
			if (f.safe > 0 && Math.floor(time / 50) % 2) ctx.globalAlpha = 0.55;
			ctx.fillStyle = '#4a4458'; blob(ctx, x + 1, y + hgt - 8, 4, 8, 1, 1, 2, 2); blob(ctx, x + w - 5, y + hgt - 8, 4, 8, 1, 1, 2, 2);
			ctx.fillStyle = col[0]; blob(ctx, x - 1, y + 8, w + 2, 12, 5, 5, 3, 3);
			ctx.fillStyle = '#f2d2b0'; disc(ctx, x + w / 2, y + 5, 5.5);
			ctx.fillStyle = col[2]; ctx.beginPath(); ctx.arc(x + w / 2, y + 4, 5.8, Math.PI, 0); ctx.fill();
			if (f.k === 'wayfarer') { ctx.fillStyle = col[1]; blob(ctx, x - 3, y + 1, w + 6, 2.5, 1, 1, 1, 1); }   // a wide hat
			if (f.k === 'trader') { ctx.fillStyle = col[1]; disc(ctx, x + w / 2, y + 13, 2); }                    // a gold clasp
			if (f.k === 'smith') { ctx.fillStyle = '#7a5a3a'; blob(ctx, x + 1, y + 11, w - 2, 9, 1, 1, 2, 2); ctx.fillStyle = col[1]; disc(ctx, x + w / 2 + f.face * 5, y + 15, 1.6); }   // an apron, and an ember on the tongs
			if (f.k === 'herbalist') { ctx.fillStyle = col[1]; disc(ctx, x + w / 2 - f.face * 4, y + 1, 2.2); }    // a flower in the hair
			ctx.fillStyle = '#2b2b3a'; disc(ctx, x + w / 2 + f.face * 2.4, y + 5.5, 1);
			ctx.globalAlpha = 1;
			const dx = f.x - s.p.x, dy = f.y - s.p.y;
			if (Math.abs(dx) < 90 * 256 && Math.abs(dy) < 60 * 256) { ctx.font = font(9); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = '#000000'; ctx.fillText(FOLK[f.k].name, x + w / 2 + 1, y - 5); ctx.fillStyle = '#fff3c4'; ctx.fillText(FOLK[f.k].name, x + w / 2, y - 6); ctx.textAlign = 'left'; }
		}
	}
	// the Bramble Hart: a great stag, moss and thorn, its antlers a thicket
	function hart(m, camX, camY, time) {
		const x = m.x / 256 - camX, y = m.y / 256 - camY, w = HART.W, hgt = HART.H, f = m.face || 1, low = m.st === 'wind' || m.st === 'charge' ? 6 : m.st === 'volley' ? -5 : 0, stun = m.st === 'stun';
		if (x < -80 || x > VIEW_W + 80 || y < -80 || y > VIEW_H + 80) return;
		if (m.safe > 0 && Math.floor(time / 50) % 2) ctx.globalAlpha = 0.6;
		const step = m.vx ? Math.sin(time * (m.st === 'charge' ? 0.04 : 0.016)) * 3 : 0, hx = x + w / 2 + f * (w / 2 - 4), hy = y + 9 + low;
		ctx.fillStyle = '#3d5a34'; for (const [lx, ph] of [[6, 1], [14, -1], [w - 18, -1], [w - 10, 1]]) blob(ctx, x + lx + step * ph, y + hgt - 16, 5, 16, 2, 2, 1, 1);   // legs
		ctx.fillStyle = '#4f7a3f'; blob(ctx, x + 2, y + 10, w - 4, 18, 9, 9, 7, 7);                                    // body
		ctx.fillStyle = '#6a9a4f'; blob(ctx, x + 6, y + 10, w - 12, 7, 6, 6, 3, 3);
		ctx.strokeStyle = '#2f4427'; ctx.lineWidth = 1.6; for (let i = 0; i < 6; i++) { const bx = x + 7 + i * (w - 14) / 5; ctx.beginPath(); ctx.moveTo(bx, y + 11); ctx.lineTo(bx - f * 2, y + 5 - (i % 2) * 2); ctx.stroke(); }   // thorns along its back
		ctx.fillStyle = '#4f7a3f'; blob(ctx, hx - 7 - (f < 0 ? 4 : 0), hy - 4, 18, 13, 6, 6, 5, 5);                     // head
		ctx.fillStyle = stun ? '#ffffff' : m.st === 'wind' || m.st === 'charge' ? '#ff6a4a' : '#ffe9a0'; disc(ctx, hx + f * 4, hy, 1.8);
		ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 2;   // antlers
		for (const side of [-1, 1]) { const ax = hx + side * 3, ay = hy - 4; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + side * 5 - f * 2, ay - 9); ctx.lineTo(ax + side * 11 - f * 3, ay - 15); ctx.moveTo(ax + side * 5 - f * 2, ay - 9); ctx.lineTo(ax + side * 2 - f * 4, ay - 16); ctx.moveTo(ax + side * 8 - f * 2.5, ay - 12); ctx.lineTo(ax + side * 13, ay - 10); ctx.stroke(); }
		if (stun) { ctx.fillStyle = '#fff3a0'; for (let i = 0; i < 3; i++) disc(ctx, hx + Math.cos(time * 0.01 + i * 2.1) * 9, hy - 14 + Math.sin(time * 0.01 + i * 2.1) * 3, 1.5); }
		ctx.globalAlpha = 1;
	}
	// the Blight Heart: a great bruised heart that swells before it pulses
	function blight(m, camX, camY, time) {
		const x = m.x / 256 - camX, y = m.y / 256 - camY, w = 40, soon = m.cd < 30 ? (30 - m.cd) / 30 : 0, beat = Math.sin(time * 0.006) * 1.5 + soon * 4;
		if (x < -80 || x > VIEW_W + 80 || y < -80 || y > VIEW_H + 80) return;
		if (m.safe > 0 && Math.floor(time / 50) % 2) ctx.globalAlpha = 0.6;
		ctx.fillStyle = 'rgba(170, 90, 200, 0.25)'; disc(ctx, x + w / 2, y + 22, 26 + beat * 2);
		ctx.fillStyle = '#6b3a80'; disc(ctx, x + 13 - beat * 0.3, y + 15, 12 + beat); disc(ctx, x + 27 + beat * 0.3, y + 15, 12 + beat);
		ctx.beginPath(); ctx.moveTo(x + 1 - beat, y + 19); ctx.lineTo(x + w / 2, y + 41); ctx.lineTo(x + w - 1 + beat, y + 19); ctx.closePath(); ctx.fill();
		ctx.fillStyle = '#9a6bb0'; disc(ctx, x + 12, y + 12, 5 + beat * 0.4);
		ctx.fillStyle = soon ? '#ffd0ff' : '#e0b0f0'; disc(ctx, x + w / 2, y + 21, 3 + soon * 3);
		ctx.globalAlpha = 1;
	}
	// the Ashen Wyrm: coils from the tail up, then the head, so each lies over the one behind
	function wyrm(s, camX, camY, time) {
		const head = s.mobs.find((m) => m.k === 'wyrm'); if (!head) return;
		const coils = s.mobs.filter((m) => m.k === 'wyrmbody').sort((a, b) => b.i - a.i);
		if (head.safe > 0 && Math.floor(time / 50) % 2) ctx.globalAlpha = 0.6;
		for (const c of coils) { const x = c.x / 256 - camX + 11, y = c.y / 256 - camY + 11, r = 11 - c.i * 0.55; ctx.fillStyle = '#5a2a1c'; disc(ctx, x, y, r + 1.5); ctx.fillStyle = c.i % 2 ? '#c8502a' : '#e06a30'; disc(ctx, x, y, r); ctx.fillStyle = '#ffb060'; disc(ctx, x, y - r * 0.35, r * 0.35); }
		const hx = head.x / 256 - camX + 14, hy = head.y / 256 - camY + 14, a = (head.a || 0) * Math.PI / 128;
		ctx.fillStyle = '#5a2a1c'; disc(ctx, hx, hy, 15.5); ctx.fillStyle = '#f07a34'; disc(ctx, hx, hy, 14);
		ctx.fillStyle = '#ffd27a'; for (const sd of [-1, 1]) disc(ctx, hx + Math.cos(a + sd * 0.6) * 8, hy + Math.sin(a + sd * 0.6) * 8, 2.6);
		ctx.fillStyle = '#2a1410'; for (const sd of [-1, 1]) disc(ctx, hx + Math.cos(a + sd * 0.6) * 9, hy + Math.sin(a + sd * 0.6) * 9, 1.2);
		ctx.strokeStyle = '#5a2a1c'; ctx.lineWidth = 2; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(hx + Math.cos(a + sd * 2.2) * 10, hy + Math.sin(a + sd * 2.2) * 10); ctx.lineTo(hx + Math.cos(a + sd * 2.5) * 20, hy + Math.sin(a + sd * 2.5) * 20); ctx.stroke(); }
		ctx.globalAlpha = 1;
	}
	/** A familiar, yours or a friend's: small and bright. */
	function familiar(q, camX, camY, time) {
		const d = PETS[q.k], x = q.x / 256 - camX, y = q.y / 256 - camY, f = q.face || 1;
		if (q.k === 'moonmoth') { const flap = Math.sin(time * 0.03) * 3; ctx.fillStyle = 'rgba(191, 224, 255, 0.8)'; ctx.beginPath(); ctx.ellipse(x + d.w / 2 - 5, y + 4, 5, 3 + Math.abs(flap) * 0.5, -0.5, 0, 6.2832); ctx.fill(); ctx.beginPath(); ctx.ellipse(x + d.w / 2 + 5, y + 4, 5, 3 + Math.abs(flap) * 0.5, 0.5, 0, 6.2832); ctx.fill(); ctx.fillStyle = '#eaf6ff'; disc(ctx, x + d.w / 2, y + d.h / 2, 3.5); }
		else if (q.k === 'wyrmling') {   // (a coil of three that ripples behind its head, two small wings, a horn)
			const cx = x + d.w / 2, cy = y + d.h / 2, flap = Math.sin(time * 0.025) * 3;
			for (let i = 3; i > 0; i--) { ctx.fillStyle = i % 2 ? '#c8502a' : '#e06a30'; disc(ctx, cx - f * i * 4, cy + Math.sin(time * 0.012 - i * 1.1) * 2.2 + 0.5, 4 - i * 0.75); }
			ctx.fillStyle = 'rgba(255, 223, 138, 0.9)'; ctx.beginPath(); ctx.moveTo(cx - f, cy - 1); ctx.lineTo(cx - f * 8, cy - 6 - flap); ctx.lineTo(cx - f * 5, cy); ctx.closePath(); ctx.fill();
			ctx.fillStyle = '#ff8a4a'; disc(ctx, cx + f, cy, 4); ctx.fillStyle = '#5a2a1c'; ctx.beginPath(); ctx.moveTo(cx - f, cy - 3); ctx.lineTo(cx - f * 3, cy - 7); ctx.lineTo(cx + f * 1.5, cy - 3.6); ctx.closePath(); ctx.fill();
		}
		else { ctx.fillStyle = '#8fdc6a'; blob(ctx, x, y + 1, d.w, d.h - 1, 5, 5, 3, 3); ctx.fillStyle = '#c8f5a8'; disc(ctx, x + d.w / 2, y + 2, 2); }
		ctx.fillStyle = '#20303a'; disc(ctx, x + d.w / 2 + f * 2.5, y + d.h / 2, 1);
	}
	function creatures(s, camX, camY, time) {
		wyrm(s, camX, camY, time);
		for (const m of s.mobs) {
			if (m.k === 'wyrm' || m.k === 'wyrmbody') continue;   // (drawn whole, below)
			if (m.k === 'blightheart') { blight(m, camX, camY, time); continue; }
			if (MOBS[m.k].boss) { hart(m, camX, camY, time); continue; }
			const d = MOBS[m.k], x = m.x / 256 - camX, y = m.y / 256 - camY, col = MOB_COL[m.k] || MOB_COL.mossback, f = m.face;
			if (x < -30 || x > VIEW_W + 30 || y < -30 || y > VIEW_H + 30) continue;
			if (m.safe > 0 && Math.floor(time / 50) % 2) ctx.globalAlpha = 0.55;
			const squash = d.move === 'hop' ? Math.max(-2, Math.min(2, m.vy / 300)) : 0;
			if (d.move === 'fly') {
				const flap = Math.sin(time * 0.03 + m.id) * 4;
				ctx.fillStyle = col[1]; ctx.beginPath(); ctx.ellipse(x + d.w / 2 - 6, y + d.h / 2 - 1, 6, 3 + Math.abs(flap) * 0.5, -0.5 + flap * 0.1, 0, 6.2832); ctx.fill(); ctx.beginPath(); ctx.ellipse(x + d.w / 2 + 6, y + d.h / 2 - 1, 6, 3 + Math.abs(flap) * 0.5, 0.5 - flap * 0.1, 0, 6.2832); ctx.fill();
				ctx.fillStyle = col[0]; disc(ctx, x + d.w / 2, y + d.h / 2, d.h / 2);
			} else if (d.move === 'crawl') {
				ctx.fillStyle = col[1]; for (let i = 0; i < 3; i++) disc(ctx, x + 4 + i * (d.w - 8) / 2 - f * 1, y + d.h - 4 + Math.sin(time * 0.012 + i * 1.6 + m.id) * 1.2, d.h / 2.4);
				ctx.fillStyle = col[0]; blob(ctx, x, y + 1, d.w, d.h - 3, 5, 5, 3, 3);
			} else {
				ctx.fillStyle = col[1]; blob(ctx, x + 2, y + d.h - 4, 4, 4, 1, 1, 2, 2); blob(ctx, x + d.w - 6, y + d.h - 4, 4, 4, 1, 1, 2, 2);
				ctx.fillStyle = col[0]; blob(ctx, x - squash * 0.5, y + squash, d.w + squash, d.h - 2 - squash, 6, 6, 4, 4);
				if (m.k === 'gloamhound') { ctx.fillStyle = col[1]; ctx.beginPath(); ctx.moveTo(x + d.w / 2 + f * 5, y + 1); ctx.lineTo(x + d.w / 2 + f * 9, y - 4); ctx.lineTo(x + d.w / 2 + f * 9, y + 3); ctx.closePath(); ctx.fill(); }
			}
			const ex = x + d.w / 2 + f * d.w * 0.22, ey = y + d.h * 0.42;
			ctx.fillStyle = m.k === 'gloamhound' || m.k === 'embermite' ? '#ffe08a' : '#ffffff'; disc(ctx, ex, ey, 2.2); ctx.fillStyle = '#20202c'; disc(ctx, ex + f * 0.8, ey, 1.1);
			ctx.globalAlpha = 1;
			if (m.hp < d.hp) { ctx.fillStyle = 'rgba(0, 0, 0, 0.5)'; ctx.fillRect(x - 1, y - 6, d.w + 2, 3); ctx.fillStyle = '#e8504a'; ctx.fillRect(x, y - 5, d.w * m.hp / d.hp, 1.5); }
		}
		ctx.strokeStyle = '#5a7a3a'; ctx.lineWidth = 1.8;
		for (const a of s.thorns) if (a.g === 0) { const x = a.x / 256 - camX, y = a.y / 256 - camY; ctx.fillStyle = 'rgba(190, 110, 220, 0.35)'; disc(ctx, x, y, 5.5); ctx.fillStyle = '#e9c4f7'; disc(ctx, x, y, 2.4); }
		for (const a of s.thorns) if (a.ember) { const x = a.x / 256 - camX, y = a.y / 256 - camY; ctx.fillStyle = 'rgba(255, 140, 50, 0.4)'; disc(ctx, x, y, 5); ctx.fillStyle = '#ffe0a0'; disc(ctx, x, y, 2.2); }
		for (const a of s.thorns) { if (a.g === 0 || a.ember) continue; const x = a.x / 256 - camX, y = a.y / 256 - camY, l = Math.hypot(a.vx, a.vy) || 1; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - a.vx / l * 8, y - a.vy / l * 8); ctx.stroke(); }
		ctx.strokeStyle = '#f2ead8'; ctx.lineWidth = 1.2;
		for (const a of s.shots) if (a.bolt) { const x = a.x / 256 - camX, y = a.y / 256 - camY; ctx.fillStyle = 'rgba(160, 230, 255, 0.35)'; disc(ctx, x, y, 5); ctx.fillStyle = '#e8fbff'; disc(ctx, x, y, 2.2); }
		for (const a of s.shots) { if (a.bolt) continue; const x = a.x / 256 - camX, y = a.y / 256 - camY, l = Math.hypot(a.vx, a.vy) || 1; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - a.vx / l * 7, y - a.vy / l * 7); ctx.stroke(); }
		if (s.swing > 0 && s.dead === 0) {
			const it = s.inv[s.sel] && ITEMS[s.inv[s.sel].k], p = s.p, cx = p.x / 256 + 6 - camX, cy = p.y / 256 + 14 - camY;
			if (it && it.weapon === 'blade') { const r = it.reach ? FIGHT.REACH_SPEAR : FIGHT.REACH, k = 1 - s.swing / FIGHT.SWING, a0 = -1.1 + k * 2.2; ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)'; ctx.lineWidth = 2.5; ctx.beginPath(); if (s.swingSide > 0) ctx.arc(cx, cy, r - 4, a0 - 0.7, a0); else ctx.arc(cx, cy, r - 4, Math.PI - a0, Math.PI - a0 + 0.7); ctx.stroke(); }
		}
	}
	function hud(s) {
		const z = hudK(), up = hold === 'up';
		if (up) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#16203a'; ctx.fillRect(0, VIEW_H * k, canvas.width, canvas.height - VIEW_H * k); ctx.setTransform(k * z, 0, 0, k * z, 0, VIEW_H * k); } else if (z !== 1) ctx.setTransform(k * z, 0, 0, k * z, 0, 0);
		for (let i = 0; i < HOTBAR; i++) {
			const x = HB.x + i * (HB.size + HB.gap), y = HB.y, slot = s.inv[i], on = i === s.sel;
			ctx.fillStyle = on ? 'rgba(255, 244, 200, 0.92)' : 'rgba(30, 42, 60, 0.62)'; blob(ctx, x, y, HB.size, HB.size, 5, 5, 5, 5);
			if (on) { ctx.strokeStyle = '#ff9a00'; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, HB.size - 2, HB.size - 2); }
			if (slot) {
				icon(slot.k, x, y, HB.size);
				if (slot.n > 1) { ctx.font = font(up ? 13 : 10); ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = '#000000'; ctx.fillText(String(slot.n), x + HB.size - 1.5, y + HB.size - 1.5); ctx.fillStyle = on ? '#3a2a10' : '#ffffff'; ctx.fillText(String(slot.n), x + HB.size - 2.5, y + HB.size - 2.5); }
			}
		}
		const slot = s.inv[s.sel];
		ctx.font = font(up ? 15 : 12); ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillStyle = 'rgba(0, 0, 0, 0.55)'; const name = slot ? modName(slot.m, ITEMS[slot.k].name) : '';
		if (name) { ctx.fillText(name, HB.x + 2, HB.y + HB.size + 5); ctx.fillStyle = '#ffffff'; ctx.fillText(name, HB.x + 1, HB.y + HB.size + 4); }
		ctx.setTransform(k, 0, 0, k, 0, 0);
		// the Raider Warband: which wave, and how many are left
		if (s.raid && s.raid.st === 1) { const left = s.mobs.filter((m) => MOBS[m.k].raid && m.hp > 0).length, text = 'Raiders · wave ' + (s.raid.wave + 1) + ' of 3 · ' + left + ' left'; ctx.font = words(12); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = '#000000'; ctx.fillText(text, VIEW_W / 2 + 1, 47); ctx.fillStyle = '#ffb0a0'; ctx.fillText(text, VIEW_W / 2, 46); }
		// a boss's health, along the bottom
		{ const b = s.mobs.find((m) => MOBS[m.k].boss && m.hp > 0); if (b) { const bw = 240, x = (VIEW_W - bw) / 2, y = VIEW_H - 20; ctx.fillStyle = 'rgba(0, 0, 0, 0.6)'; ctx.fillRect(x - 2, y - 2, bw + 4, 10); ctx.fillStyle = '#3a1f24'; ctx.fillRect(x, y, bw, 6); ctx.fillStyle = '#7fc45a'; ctx.fillRect(x, y, Math.round(bw * b.hp / MOBS[b.k].hp), 6); ctx.font = words(11); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = '#000000'; ctx.fillText('The ' + MOBS[b.k].name, VIEW_W / 2 + 1, y - 4); ctx.fillStyle = '#fff3c4'; ctx.fillText('The ' + MOBS[b.k].name, VIEW_W / 2, y - 5); } }
		// health and mana, under the hotbar
		if (up) ctx.setTransform(k * z, 0, 0, k * z, 0, VIEW_H * k); else if (z !== 1) ctx.setTransform(k * z, 0, 0, k * z, 0, 0);
		{
			const bw = 110, x = HB.x + 2, y = HB.y + HB.size + (up ? 25 : 20);
			ctx.fillStyle = 'rgba(30, 42, 60, 0.62)'; blob(ctx, x - 3, y - 3, bw + 6, 21, 4, 4, 4, 4);
			ctx.fillStyle = '#5a1f24'; ctx.fillRect(x, y, bw, 8); ctx.fillStyle = s.safe > 0 ? '#ffb0a0' : '#e8504a'; ctx.fillRect(x, y, Math.round(bw * Math.max(0, s.hp) / s.hpMax), 8);
			ctx.fillStyle = '#1f2f5a'; ctx.fillRect(x, y + 10, bw, 5); ctx.fillStyle = '#5a9cf0'; ctx.fillRect(x, y + 10, Math.round(bw * s.mana / s.manaMax), 5);
			ctx.font = font(up ? 14 : 10); ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillStyle = '#000000'; ctx.fillText(s.hp + ' / ' + s.hpMax, x + bw + 8, y - 1); ctx.fillStyle = '#ffffff'; ctx.fillText(s.hp + ' / ' + s.hpMax, x + bw + 7, y - 2);
		}
		const hh = hour(s), mins = Math.floor((clock(s) * 24 * 60 / DAY) % 60), wxk = weatherAt(s, s.p.x, s.p.y).k, label = place(s) + '  ' + String(hh).padStart(2, '0') + ':' + String(mins).padStart(2, '0') + (wxk === 'rain' ? '  rain' : wxk === 'wind' ? '  wind' : wxk === 'sand' ? '  sandstorm' : '');
		// (on a phone the place and the hour are on the line of the health: the corner over the view is the buttons')
		const lx = up ? STRIP_W - 8 : hold ? HB.x + 2 + 110 + 64 : VIEW_W / 2, ly = up ? HB.y + HB.size + 23 : hold ? HB.y + HB.size + 18 : 8;
		if (up) for (let px = 14; px > 10 && (ctx.font = font(px), ctx.measureText(label).width > 165); px--);   // (a long place in bad weather)
		ctx.textAlign = up ? 'right' : hold ? 'left' : 'center'; ctx.fillStyle = 'rgba(0, 0, 0, 0.55)'; ctx.fillText(label, lx + 1, ly + 1); ctx.fillStyle = '#ffffff'; ctx.fillText(label, lx, ly);
		ctx.setTransform(k, 0, 0, k, 0, 0);
	}

	return {
		scale: () => k,
		/** The biggest scale that fits the 640 x 360 view into cssW x cssH at this pixel density. On a computer it steps by
		 *  sixteenths, so a tile is always a whole number of pixels and the picture stays sharp. How a phone is held
		 *  (`held`) gives the whole width or height to the view, and upright a strip under it for the slots and the words. */
		resize(cssW, cssH, dpr, how = '') {
			hold = how; HB = how === 'up' ? { x: 6, y: 8, size: 32, gap: 3 } : { x: 6, y: 6, size: 24, gap: 2 };
			if (how) {
				cssK = how === 'up' ? Math.min(cssW / VIEW_W, cssH / (VIEW_H + STRIP * VIEW_W / STRIP_W)) : Math.min(cssW / VIEW_W, cssH / VIEW_H);
				const want = Math.max(1, Math.min(3, Math.ceil(cssK * dpr - 0.2))); if (want !== k) { k = want; cachesFor = null; }
				const tall = how === 'up' ? Math.round(STRIP * VIEW_W / STRIP_W) : 0;
				canvas.width = VIEW_W * k; canvas.height = (VIEW_H + tall) * k;
				canvas.style.width = VIEW_W * cssK + 'px'; canvas.style.height = (VIEW_H + tall) * cssK + 'px';
				return;
			}
			const nk = Math.max(T / 2, Math.floor(T * Math.min(cssW * dpr / VIEW_W, cssH * dpr / VIEW_H) + 1e-6)) / T;
			if (nk !== k) { k = nk; cachesFor = null; }
			canvas.width = Math.floor(VIEW_W * k); canvas.height = Math.floor(VIEW_H * k);
			canvas.style.width = (canvas.width / dpr) + 'px'; canvas.style.height = (canvas.height / dpr) + 'px';
		},
		hotbarSlot(vx, vy) { const z = hudK(); vx /= z; vy = (hold === 'up' ? vy - VIEW_H : vy) / z; if (vy < HB.y || vy >= HB.y + HB.size) return -1; const i = Math.floor((vx - HB.x) / (HB.size + HB.gap)); return i >= 0 && i < HOTBAR && vx - HB.x - i * (HB.size + HB.gap) < HB.size ? i : -1; },
		redraws: () => (caches ? caches.tiles.redraws + caches.walls.redraws + caches.liquid.redraws : 0),
		draw(s, o = {}) {
			ensure(s);
			const camX = s.cam.x, camY = s.cam.y, time = o.time || 0, h = clock(s) * 24 / DAY;
			ease = ease * 0.7 + (s.p.lift / 256) * 0.9; if (Math.abs(ease) < 0.3) ease = 0;
			ctx.setTransform(k, 0, 0, k, 0, 0);
			sky(s, camX, camY, time, h);
			ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
			caches.walls.draw(ctx, Math.round(camX * k), Math.round(camY * k), canvas.width, Math.floor(VIEW_H * k));
			caches.tiles.draw(ctx, Math.round(camX * k), Math.round(camY * k), canvas.width, Math.floor(VIEW_H * k));
			ctx.setTransform(k, 0, 0, k, 0, 0);
			// the others in this world (co-op): each in their colour, their name over them, their familiars beside them
			if (s.seats) bodies(s).forEach((b, i) => {
				if (b === s || b.gone || b.dead > 0) return;
				body(b, camX, camY, time, i, 0);
				for (const q of b.pets) familiar(q, camX, camY, time);
				const name = (o.names && o.names[i]) || 'P' + (i + 1), nx = b.p.x / 256 + 6 - camX, ny = b.p.y / 256 - 6 - camY;
				ctx.font = words(10); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = 'rgba(0, 0, 0, 0.7)'; ctx.fillText(name, nx + 1, ny + 1); ctx.fillStyle = TUNIC[i] || '#ffffff'; ctx.fillText(name, nx, ny);
			});
			if (s.dead === 0 && !(s.safe > 0 && s.safe < V.SAFE && Math.floor(time / 70) % 2)) body(s, camX, camY, time, s.seats ? s.me : 0);   // (it blinks while nothing can hurt it)
			if (s.fish && s.fish.st) { const p = s.p, x0 = p.x / 256 + 6 + p.face * 6 - camX, y0 = p.y / 256 + 6 - camY, bob = s.fish.st === 2 ? Math.sin(time * 0.05) * 2.5 : Math.sin(time * 0.004) * 0.8, x1 = s.fish.tx * T + 8 - camX, y1 = s.fish.ty * T + 3 + bob - camY; ctx.strokeStyle = 'rgba(240, 240, 240, 0.8)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2, Math.min(y0, y1) - 14, x1, y1); ctx.stroke(); ctx.fillStyle = s.fish.st === 2 ? '#ff5a4a' : '#ffffff'; disc(ctx, x1, y1, 2.2); ctx.fillStyle = '#e8504a'; disc(ctx, x1, y1 - 1, 1.2); }
			if (s.hook.st) { const p = s.p, x0 = p.x / 256 + 6 - camX, y0 = p.y / 256 + 12 - camY, x1 = s.hook.x / 256 - camX, y1 = s.hook.y / 256 - camY; ctx.strokeStyle = '#d9b77a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.fillStyle = '#b9c0cc'; disc(ctx, x1, y1, 2.5); }
			folk(s, camX, camY, time);
			for (const q of s.pets) familiar(q, camX, camY, time);
			creatures(s, camX, camY, time);
			for (const d of s.drops) { const x = d.x * T - camX, y = d.y * T - camY; ctx.fillStyle = '#f0c040'; disc(ctx, x + 5, y + 12, 3); disc(ctx, x + 10, y + 12.5, 3); disc(ctx, x + 7.5, y + 9, 3); ctx.fillStyle = '#fff3c0'; disc(ctx, x + 6.6, y + 8.2, 1); }
			ctx.setTransform(1, 0, 0, 1, 0, 0);
			caches.liquid.draw(ctx, Math.round(camX * k), Math.round(camY * k), canvas.width, Math.floor(VIEW_H * k));
			ctx.setTransform(k, 0, 0, k, 0, 0);
			lighting(s, camX, camY, h);
			// the cursor's tile, and the work done on the tile being mined
			if (o.cursor !== false) {
				const a = s.aim, x = a.tx * T - camX, y = a.ty * T - camY;
				ctx.lineWidth = 1.5; ctx.strokeStyle = a.ok ? 'rgba(255, 255, 255, 0.9)' : 'rgba(255, 110, 110, 0.75)'; ctx.strokeRect(x + 0.75, y + 0.75, T - 1.5, T - 1.5);
				if (s.mine.work > 0) { const kk = KINDS[kindOf(s.tiles.get(s.mine.x, s.mine.y))], f = Math.min(1, s.mine.work / Math.max(1, kk.hard)), mx = s.mine.x * T - camX, my = s.mine.y * T - camY; ctx.fillStyle = 'rgba(255, 255, 255, 0.35)'; ctx.fillRect(mx + T / 2 - f * T / 2, my + T / 2 - f * T / 2, f * T, f * T); }
			}
			// the weather where you stand: rain falls, wind streaks by, a sandstorm thickens the air
			{
				const wx = weatherAt(s, s.p.x, s.p.y);
				if (wx.k === 'rain') { ctx.strokeStyle = 'rgba(190, 215, 255, 0.5)'; ctx.lineWidth = 1; ctx.beginPath(); for (let i = 0; i < 70; i++) { const x = (i * 97 + Math.floor(time * 0.05) * 3) % (VIEW_W + 40) - 20, y = (i * 53 + time * 0.55) % (VIEW_H + 20) - 10; ctx.moveTo(x, y); ctx.lineTo(x - 2, y + 9); } ctx.stroke(); ctx.fillStyle = 'rgba(40, 60, 90, 0.10)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H); }
				else if (wx.k === 'wind' || wx.k === 'sand') { ctx.strokeStyle = wx.k === 'sand' ? 'rgba(240, 210, 150, 0.55)' : 'rgba(255, 255, 255, 0.35)'; ctx.lineWidth = 1; ctx.beginPath(); for (let i = 0; i < (wx.k === 'sand' ? 60 : 22); i++) { const x = ((i * 131 + wx.dir * time * 0.45) % (VIEW_W + 60) + VIEW_W + 60) % (VIEW_W + 60) - 30, y = (i * 67) % VIEW_H; ctx.moveTo(x, y); ctx.lineTo(x + wx.dir * 14, y + 1); } ctx.stroke(); if (wx.k === 'sand') { ctx.fillStyle = 'rgba(214, 170, 110, 0.22)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H); } }
			}
			if (s.red) { ctx.fillStyle = 'rgba(170, 20, 20, 0.13)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H); }   // a Red Moon: the whole night is tinged
			// what just happened, floating up
			ctx.font = words(11); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
			for (const e of s.fx) { const x = e.x - camX, y = e.y - camY - (50 - e.t) * 0.45; ctx.globalAlpha = Math.min(1, e.t / 14); ctx.fillStyle = '#000000'; ctx.fillText(e.text, x + 1, y + 1); ctx.fillStyle = e.kind === 'hurt' ? '#ff7a6a' : e.kind === 'crit' ? '#ffb347' : e.kind === 'hit' ? '#ffe08a' : '#9be28f'; ctx.fillText(e.text, x, y); }
			ctx.globalAlpha = 1;
			hud(s);
			if (s.dead > 0) {
				ctx.fillStyle = 'rgba(20, 6, 10, 0.55)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
				ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = font(26); ctx.fillStyle = '#000000'; ctx.fillText('You ' + (s.why || 'died'), VIEW_W / 2 + 2, VIEW_H / 2 - 8); ctx.fillStyle = '#ff8a7a'; ctx.fillText('You ' + (s.why || 'died'), VIEW_W / 2, VIEW_H / 2 - 10);
				ctx.font = words(13); ctx.fillStyle = '#ffffff'; ctx.fillText('You wake in ' + Math.ceil(s.dead / 60), VIEW_W / 2, VIEW_H / 2 + 16);
			}
			ctx.setTransform(1, 0, 0, 1, 0, 0);
		},
	};
}
