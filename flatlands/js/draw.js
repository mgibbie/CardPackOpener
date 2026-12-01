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
import { VIEW_W, VIEW_H, DAY, ITEMS, HOTBAR, place, hour } from './engine.js';

const C = {
	dirt: ['#9a6b4a', '#a17250'], grass: ['#9a6b4a', '#a17250'], stone: ['#8d93a0', '#959ba8'], sand: ['#ecd28f', '#f0d898'], sandstone: ['#cfa56b', '#d5ac73'],
	snow: ['#f4f8fb', '#eaf1f6'], ice: ['#a9dcf2', '#b6e3f5'], mud: ['#6d5a48', '#74614e'], miregrass: ['#6d5a48', '#74614e'], witherturf: ['#5d4268', '#644970'],
	witherstone: ['#4b3857', '#523e5f'], ash: ['#8a8483', '#928c8b'], cinder: ['#4a3f44', '#51464b'], cloud: ['#ffffff', '#f6fbff'], brick: ['#b08268', '#b98b70'],
	bedrock: ['#2a2c33', '#30323a'], glassrock: ['#7fd0c8', '#8ad8d0'], copperleaf: ['#8d93a0', '#959ba8'], ironbark: ['#8d93a0', '#959ba8'], moonsilver: ['#8d93a0', '#959ba8'],
	emberite: ['#4a3f44', '#51464b'], crystal: ['#c58cff', '#d09bff'], plank: ['#c49a62', '#cba26b'],
};
const CAP = { grass: '#6cc04a', snow: '#ffffff', miregrass: '#3f8f58', witherturf: '#9a6bb0' };
const ORE = { copperleaf: '#e08a4a', ironbark: '#e3d3bd', moonsilver: '#d6ecff', emberite: '#ff7a3a' };
const WALL = [null, '#5e412e', '#565a66', '#86683f', '#6f9db3', '#40342a', '#33263d', '#2e282b', '#6e4f40', '#7a5c38'];
const ITEM_COL = { wood: '#c49a62', platform: '#c49a62', rope: '#d9b77a', torch: '#ffcf5a', log: '#8a5a36', leaves: '#58b560', cactus: '#5fbf7a', vine: '#3f9a52', shard: '#ff5d7a', star: '#6fb8ff' };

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
	const u = t / 16;
	for (let ty = ty0; ty < ty1; ty++) for (let tx = tx0; tx < tx1; tx++) {
		const c = g.get(tx, ty), id = kindOf(c);
		if (!id) continue;
		const k = KINDS[id], x = (tx - tx0) * t, y = (ty - ty0) * t, h = hash(tx, ty), sh = shapeOf(c);
		if (k.solid) {
			const open = (dx, dy) => !isSolid(g.get(tx + dx, ty + dy)), up = open(0, -1), dn = open(0, 1), lf = open(-1, 0), rt = open(1, 0), r = 5 * u;
			const col = C[k.key] || C.stone;
			ctx.fillStyle = col[h & 1];
			if (sh === FULL) {
				blob(ctx, x, y, t, t, up && lf ? r : 0, up && rt ? r : 0, dn && rt ? r : 0, dn && lf ? r : 0);
				if (CAP[k.key] && up) { ctx.fillStyle = CAP[k.key]; blob(ctx, x, y, t, 5 * u, lf ? r : 0, rt ? r : 0, 2 * u, 2 * u); if (h % 3 === 0) blob(ctx, x + (3 + h % 7) * u, y + 3 * u, 3 * u, 4 * u, 0, 0, 1.5 * u, 1.5 * u); }
			} else if (sh === HALF) {
				blob(ctx, x, y + t / 2, t, t / 2, lf ? 3 * u : 0, rt ? 3 * u : 0, 0, 0);
				if (CAP[k.key]) { ctx.fillStyle = CAP[k.key]; blob(ctx, x, y + t / 2, t, 4 * u, lf ? 3 * u : 0, rt ? 3 * u : 0, 2 * u, 2 * u); }
			} else {
				const hi = sh === SLOPE_R ? x + t : x, lo = sh === SLOPE_R ? x : x + t;
				ctx.beginPath(); ctx.moveTo(lo, y + t); ctx.lineTo(hi, y); ctx.lineTo(hi, y + t); ctx.closePath(); ctx.fill();
				if (CAP[k.key]) { ctx.strokeStyle = CAP[k.key]; ctx.lineWidth = 4 * u; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(lo + (sh === SLOPE_R ? 2 : -2) * u, y + t - 2 * u); ctx.lineTo(hi + (sh === SLOPE_R ? -2 : 2) * u, y + 2 * u); ctx.stroke(); }
			}
			if (ORE[k.key]) { ctx.fillStyle = ORE[k.key]; disc(ctx, x + (4 + h % 4) * u, y + (5 + (h >> 3) % 3) * u, 2.4 * u); disc(ctx, x + (10 + (h >> 5) % 3) * u, y + (9 + (h >> 7) % 4) * u, 2 * u); disc(ctx, x + (6 + (h >> 9) % 5) * u, y + (12 + (h >> 11) % 2) * u, 1.5 * u); }
			else if (k.key === 'crystal') { ctx.fillStyle = '#f0dcff'; ctx.beginPath(); ctx.moveTo(x + 8 * u, y + 2 * u); ctx.lineTo(x + 12 * u, y + 9 * u); ctx.lineTo(x + 8 * u, y + 14 * u); ctx.lineTo(x + 4 * u, y + 9 * u); ctx.closePath(); ctx.fill(); }
			else if (k.key === 'brick') { ctx.fillStyle = 'rgba(60, 35, 25, 0.25)'; ctx.fillRect(x, y + 7 * u, t, u); ctx.fillRect(x + ((ty & 1) ? 4 : 11) * u, y, u, 7 * u); ctx.fillRect(x + ((ty & 1) ? 11 : 4) * u, y + 8 * u, u, 8 * u); }
			else if (sh === FULL && h % 6 === 0 && !CAP[k.key]) { ctx.fillStyle = 'rgba(255, 255, 255, 0.10)'; disc(ctx, x + (5 + h % 6) * u, y + (6 + (h >> 4) % 5) * u, 3 * u); }
			continue;
		}
		switch (k.key) {
			case 'log': ctx.fillStyle = '#8a5a36'; blob(ctx, x + 5 * u, y, 6 * u, t, 0, 0, 0, 0); ctx.fillStyle = '#9c6a42'; ctx.fillRect(x + 6 * u, y, 2 * u, t); break;
			case 'leaves': { const same = (dx, dy) => kindOf(g.get(tx + dx, ty + dy)) === id, U = !same(0, -1), D = !same(0, 1), L = !same(-1, 0), Rr = !same(1, 0), r = 7 * u; ctx.fillStyle = (h & 1) ? '#58b560' : '#64c06b'; blob(ctx, x, y, t, t, U && L ? r : 0, U && Rr ? r : 0, D && Rr ? r : 0, D && L ? r : 0); if (h % 4 === 0) { ctx.fillStyle = '#7ad07f'; disc(ctx, x + (5 + h % 6) * u, y + (5 + (h >> 4) % 6) * u, 2.5 * u); } break; }
			case 'cactus': ctx.fillStyle = '#5fbf7a'; blob(ctx, x + 4 * u, y, 8 * u, t, kindOf(g.get(tx, ty - 1)) === id ? 0 : 4 * u, kindOf(g.get(tx, ty - 1)) === id ? 0 : 4 * u, 0, 0); ctx.fillStyle = '#4aa565'; ctx.fillRect(x + 7 * u, y + 2 * u, 2 * u, t - 2 * u); break;
			case 'vine': ctx.strokeStyle = '#3f9a52'; ctx.lineWidth = 2.5 * u; ctx.beginPath(); ctx.moveTo(x + 8 * u, y); ctx.quadraticCurveTo(x + ((h & 1) ? 12 : 4) * u, y + 8 * u, x + 8 * u, y + t); ctx.stroke(); ctx.fillStyle = '#58b560'; disc(ctx, x + ((h & 1) ? 11 : 5) * u, y + 8 * u, 2.5 * u); break;
			case 'platform': ctx.fillStyle = '#c49a62'; blob(ctx, x, y, t, 5 * u, 0, 0, 2 * u, 2 * u); ctx.fillStyle = '#a57e4b'; ctx.fillRect(x, y + 4 * u, t, u); break;
			case 'rope': ctx.strokeStyle = '#d9b77a'; ctx.lineWidth = 2.5 * u; ctx.beginPath(); ctx.moveTo(x + 8 * u, y); ctx.lineTo(x + 8 * u, y + t); ctx.stroke(); ctx.fillStyle = '#b8935a'; ctx.fillRect(x + 6.5 * u, y + 6 * u, 3 * u, 2 * u); break;
			case 'torch': ctx.fillStyle = '#8a5a36'; ctx.fillRect(x + 7 * u, y + 6 * u, 2 * u, 10 * u); ctx.fillStyle = '#ffcf5a'; disc(ctx, x + 8 * u, y + 5 * u, 3.5 * u); ctx.fillStyle = '#fff3c0'; disc(ctx, x + 8 * u, y + 5.5 * u, 1.6 * u); break;
			case 'chest': ctx.fillStyle = '#d9a441'; blob(ctx, x + u, y + 4 * u, 14 * u, 12 * u, 4 * u, 4 * u, u, u); ctx.fillStyle = '#8f6a2a'; ctx.fillRect(x + u, y + 9 * u, 14 * u, 1.5 * u); ctx.fillStyle = '#fff3c0'; ctx.fillRect(x + 7 * u, y + 8 * u, 2 * u, 4 * u); break;
			case 'shard': ctx.fillStyle = '#ff5d7a'; disc(ctx, x + 5.5 * u, y + 7 * u, 3.5 * u); disc(ctx, x + 10.5 * u, y + 7 * u, 3.5 * u); ctx.beginPath(); ctx.moveTo(x + 2.4 * u, y + 8.5 * u); ctx.lineTo(x + 13.6 * u, y + 8.5 * u); ctx.lineTo(x + 8 * u, y + 15 * u); ctx.closePath(); ctx.fill(); break;
			case 'star': ctx.fillStyle = '#6fb8ff'; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -1.5708 + i * 0.6283, rr = (i & 1 ? 3 : 7) * u; ctx.lineTo(x + 8 * u + Math.cos(a) * rr, y + 9 * u + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); break;
			case 'heart': ctx.fillStyle = '#7a2f86'; disc(ctx, x + 8 * u, y + 8 * u, 8 * u); ctx.fillStyle = '#d04fd0'; disc(ctx, x + 8 * u, y + 8 * u, 5 * u); ctx.fillStyle = '#ffb6ff'; disc(ctx, x + 6.5 * u, y + 6.5 * u, 1.6 * u); break;
			default: break;
		}
	}
}
function drawWalls(ctx, g, tx0, ty0, tx1, ty1, t) {
	for (let ty = ty0; ty < ty1; ty++) for (let tx = tx0; tx < tx1; tx++) {
		const v = g.get(tx, ty);
		if (!v) continue;
		const x = (tx - tx0) * t, y = (ty - ty0) * t;
		ctx.fillStyle = WALL[v] || WALL[2]; ctx.fillRect(x, y, t, t);
		if (hash(tx, ty) % 9 === 0) { ctx.fillStyle = 'rgba(0, 0, 0, 0.10)'; disc(ctx, x + t / 2, y + t / 2, t * 0.3); }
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

// ---------------------------------------------------------------- the sky
const SKY = [   // hour -> [top, bottom]
	[0, '#0b1030', '#1c2550'], [5, '#182050', '#4a4a80'], [6.5, '#5a6fb8', '#f7b98a'], [8, '#6fb4ee', '#cfe9fb'], [12, '#58a8ee', '#c4e6fb'], [17, '#6aaee8', '#d8e8f4'], [18.5, '#5b6fb5', '#f6a579'], [20, '#1c2550', '#4a4074'], [24, '#0b1030', '#1c2550'],
];
const hex = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
const mixHex = (a, b, f) => { const x = hex(a), y = hex(b); return `rgb(${Math.round(x[0] + (y[0] - x[0]) * f)}, ${Math.round(x[1] + (y[1] - x[1]) * f)}, ${Math.round(x[2] + (y[2] - x[2]) * f)})`; };
function skyAt(h) {
	let i = 0; while (i < SKY.length - 2 && h >= SKY[i + 1][0]) i++;
	const a = SKY[i], b = SKY[i + 1], f = (h - a[0]) / (b[0] - a[0]);
	return [mixHex(a[1], b[1], f), mixHex(a[2], b[2], f)];
}
/** How bright the open sky is, 0 .. 1 (night is dim, never black). */
const daylight = (h) => (h >= 7 && h <= 18 ? 1 : h < 5 || h > 20 ? 0.32 : h < 7 ? 0.32 + 0.68 * (h - 5) / 2 : 1 - 0.68 * (h - 18) / 2);

export function makeRenderer(canvas) {
	const ctx = canvas.getContext('2d');
	let k = 1, caches = null, cachesFor = null;
	const light = new LightMap(Math.ceil(VIEW_W / T) + 18, Math.ceil(VIEW_H / T) + 18);
	const lightCanvas = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(light.w, light.h) : Object.assign(document.createElement('canvas'), { width: light.w, height: light.h });
	const lctx = lightCanvas.getContext('2d'), lpix = lctx.createImageData(light.w, light.h);
	let ease = 0;   // the feet's rise up a step, eased out for the eye
	const HB = { x: 6, y: 6, size: 24, gap: 2 };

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
		ctx.fillStyle = day ? '#fff6c8' : '#e8eefc'; disc(ctx, sx, sy, day ? 17 : 12);
		if (!day) { ctx.fillStyle = top; disc(ctx, sx + 5, sy - 3, 10); }
		// far hills: flat bands that slide slowly
		const groundY = ((s.world ? s.world.surface[Math.min(s.w - 1, Math.max(0, Math.floor((camX + VIEW_W / 2) / T)))] : s.h - 4) * T) - camY;
		const bands = [[0.12, 70, '#9fd0e6', 0.9], [0.25, 44, '#86c39a', 1], [0.45, 22, '#6fb27c', 1]];
		const dim = daylight(h);
		for (const [par, lift, col, a] of bands) {
			ctx.globalAlpha = a; ctx.fillStyle = mixHex('#141a33', col, dim);
			ctx.beginPath(); ctx.moveTo(0, VIEW_H);
			for (let x = 0; x <= VIEW_W; x += 8) { const wx = x + camX * par; ctx.lineTo(x, Math.min(VIEW_H, groundY + 30 - lift - Math.sin(wx * 0.011) * 16 - Math.sin(wx * 0.027 + par * 9) * 9 + (camY * par * -0.05))); }
			ctx.lineTo(VIEW_W, VIEW_H); ctx.closePath(); ctx.fill();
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
		src.push({ x: pc.x, y: pc.y, level: 190 });   // (you are never quite blind)
		light.compute(x0, y0, (x, y) => isSolid(s.tiles.get(x, y)), src, { fall: 18, wallFall: 52 });
		const d = lpix.data;
		for (let i = 0; i < light.v.length; i++) { const v = light.v[i]; d[i * 4] = 6; d[i * 4 + 1] = 8; d[i * 4 + 2] = 18; d[i * 4 + 3] = v >= 235 ? 0 : Math.min(240, 255 - v); }
		lctx.putImageData(lpix, 0, 0);
		ctx.imageSmoothingEnabled = true;
		ctx.drawImage(lightCanvas, x0 * T - camX, y0 * T - camY, light.w * T, light.h * T);
	}
	function body(s, camX, camY, time) {
		const p = s.p, x = p.x / 256 - camX, y = p.y / 256 - camY + ease, w = M.W / 256, hgt = M.H / 256;
		const air = p.mode === 'air', stretch = air ? Math.max(-2, Math.min(3, -p.vy / 400)) : 0, walk = p.mode === 'ground' && p.vx ? Math.sin(time * 0.02) * 2.2 : 0;
		ctx.fillStyle = '#3d4a6b'; blob(ctx, x + 1 + walk * 0.5, y + hgt - 9, 4, 9, 1, 1, 2, 2); blob(ctx, x + w - 5 - walk * 0.5, y + hgt - 9, 4, 9, 1, 1, 2, 2);   // legs
		ctx.fillStyle = '#e8734a'; blob(ctx, x - 1 + stretch * 0.3, y + 9 - stretch, w + 2 - stretch * 0.6, 13 + stretch, 5, 5, 4, 4);   // tunic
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
	function icon(key, x, y, sz) {
		const it = ITEMS[key];
		if (!it) return;
		if (it.tool) {
			ctx.save(); ctx.translate(x + sz * 0.3, y + sz * 0.72); ctx.rotate(-0.8);
			ctx.fillStyle = '#8a5a36'; ctx.fillRect(0, -1.2, sz * 0.62, 2.4);
			ctx.fillStyle = '#b9c0cc'; if (it.tool === 'pick') { ctx.beginPath(); ctx.arc(sz * 0.62, 0, sz * 0.3, -1.1, 1.1); ctx.lineTo(sz * 0.55, 0); ctx.fill(); } else ctx.fillRect(sz * 0.48, -sz * 0.2, sz * 0.24, sz * 0.4);
			ctx.restore();
			return;
		}
		const kk = it.place ? KINDS[it.place] : null, col = ITEM_COL[key] || (kk && C[kk.key] ? C[kk.key][0] : '#cccccc');
		ctx.fillStyle = col;
		if (key === 'torch') { ctx.fillStyle = '#8a5a36'; ctx.fillRect(x + sz * 0.45, y + sz * 0.4, sz * 0.12, sz * 0.45); ctx.fillStyle = col; disc(ctx, x + sz * 0.51, y + sz * 0.34, sz * 0.17); }
		else if (key === 'rope') { ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x + sz / 2, y + sz / 2, sz * 0.24, 0, 6.2832); ctx.stroke(); }
		else if (key === 'platform') blob(ctx, x + sz * 0.18, y + sz * 0.4, sz * 0.64, sz * 0.2, 1, 1, 2, 2);
		else { blob(ctx, x + sz * 0.22, y + sz * 0.22, sz * 0.56, sz * 0.56, 3, 3, 3, 3); if (kk && CAP[kk.key]) { ctx.fillStyle = CAP[kk.key]; blob(ctx, x + sz * 0.22, y + sz * 0.22, sz * 0.56, sz * 0.2, 3, 3, 1, 1); } if (kk && ORE[kk.key]) { ctx.fillStyle = ORE[kk.key]; disc(ctx, x + sz * 0.42, y + sz * 0.45, 2); disc(ctx, x + sz * 0.6, y + sz * 0.6, 1.6); } }
	}
	function hud(s) {
		for (let i = 0; i < HOTBAR; i++) {
			const x = HB.x + i * (HB.size + HB.gap), y = HB.y, slot = s.inv[i], on = i === s.sel;
			ctx.fillStyle = on ? 'rgba(255, 244, 200, 0.92)' : 'rgba(30, 42, 60, 0.62)'; blob(ctx, x, y, HB.size, HB.size, 5, 5, 5, 5);
			if (on) { ctx.strokeStyle = '#ff9a00'; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, HB.size - 2, HB.size - 2); }
			if (slot) {
				icon(slot.k, x, y, HB.size);
				if (slot.n > 1) { ctx.font = font(10); ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = '#000000'; ctx.fillText(String(slot.n), x + HB.size - 1.5, y + HB.size - 1.5); ctx.fillStyle = on ? '#3a2a10' : '#ffffff'; ctx.fillText(String(slot.n), x + HB.size - 2.5, y + HB.size - 2.5); }
			}
		}
		const slot = s.inv[s.sel];
		ctx.font = font(12); ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillStyle = 'rgba(0, 0, 0, 0.55)'; const name = slot ? ITEMS[slot.k].name : '';
		if (name) { ctx.fillText(name, HB.x + 2, HB.y + HB.size + 5); ctx.fillStyle = '#ffffff'; ctx.fillText(name, HB.x + 1, HB.y + HB.size + 4); }
		const hh = hour(s), mins = Math.floor(((s.t % DAY) * 24 * 60 / DAY) % 60), label = place(s) + '  ' + String(hh).padStart(2, '0') + ':' + String(mins).padStart(2, '0');
		ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(0, 0, 0, 0.55)'; ctx.fillText(label, VIEW_W / 2 + 1, 9); ctx.fillStyle = '#ffffff'; ctx.fillText(label, VIEW_W / 2, 8);
	}

	return {
		scale: () => k,
		/** A whole-number scale that fits the 640 x 360 view into cssW x cssH at this pixel density. */
		resize(cssW, cssH, dpr) {
			const nk = Math.max(1, Math.floor(Math.min(cssW * dpr / VIEW_W, cssH * dpr / VIEW_H)));
			if (nk !== k) { k = nk; cachesFor = null; }
			canvas.width = VIEW_W * k; canvas.height = VIEW_H * k;
			canvas.style.width = (VIEW_W * k / dpr) + 'px'; canvas.style.height = (VIEW_H * k / dpr) + 'px';
		},
		hotbarSlot(vx, vy) { if (vy < HB.y || vy >= HB.y + HB.size) return -1; const i = Math.floor((vx - HB.x) / (HB.size + HB.gap)); return i >= 0 && i < HOTBAR && vx - HB.x - i * (HB.size + HB.gap) < HB.size ? i : -1; },
		redraws: () => (caches ? caches.tiles.redraws + caches.walls.redraws + caches.liquid.redraws : 0),
		draw(s, o = {}) {
			ensure(s);
			const camX = s.cam.x, camY = s.cam.y, time = o.time || 0, h = ((s.t % DAY) * 24 / DAY + 8) % 24;
			ease = ease * 0.7 + (s.p.lift / 256) * 0.9; if (Math.abs(ease) < 0.3) ease = 0;
			ctx.setTransform(k, 0, 0, k, 0, 0);
			sky(s, camX, camY, time, h);
			ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
			caches.walls.draw(ctx, camX * k, camY * k, VIEW_W * k, VIEW_H * k);
			caches.tiles.draw(ctx, camX * k, camY * k, VIEW_W * k, VIEW_H * k);
			ctx.setTransform(k, 0, 0, k, 0, 0);
			body(s, camX, camY, time);
			ctx.setTransform(1, 0, 0, 1, 0, 0);
			caches.liquid.draw(ctx, camX * k, camY * k, VIEW_W * k, VIEW_H * k);
			ctx.setTransform(k, 0, 0, k, 0, 0);
			lighting(s, camX, camY, h);
			// the cursor's tile, and the work done on the tile being mined
			if (o.cursor !== false) {
				const a = s.aim, x = a.tx * T - camX, y = a.ty * T - camY;
				ctx.lineWidth = 1.5; ctx.strokeStyle = a.ok ? 'rgba(255, 255, 255, 0.9)' : 'rgba(255, 110, 110, 0.75)'; ctx.strokeRect(x + 0.75, y + 0.75, T - 1.5, T - 1.5);
				if (s.mine.work > 0) { const kk = KINDS[kindOf(s.tiles.get(s.mine.x, s.mine.y))], f = Math.min(1, s.mine.work / Math.max(1, kk.hard)), mx = s.mine.x * T - camX, my = s.mine.y * T - camY; ctx.fillStyle = 'rgba(255, 255, 255, 0.35)'; ctx.fillRect(mx + T / 2 - f * T / 2, my + T / 2 - f * T / 2, f * T, f * T); }
			}
			hud(s);
			ctx.setTransform(1, 0, 0, 1, 0, 0);
		},
	};
}
