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
import { T, BORDER, LADDER, VINE, PLATFORM, isSolid, isClimb } from './tiles.js';
import { M } from './move.js';
import { VIEW_W, VIEW_H, DOOR_TICKS, AREA, LEVELS } from './engine.js';

export const PAL = {
	void: '#06080a', far: '#0a0e11', farEdge: '#0e1418',
	rock: ['#2c383d', '#334046', '#263136'], rockLit: '#70868c', rockDeep: '#172024', border: '#0b0f12', borderLine: '#1a2226',
	moss: '#5fae5a', mossDark: '#356b3a', wood: '#a98455', woodDark: '#6e5433', vine: '#4f9a4c', leaf: '#7fd070',
	back: ['#332b3c', '#3a3145', '#2b2433'], backLit: '#7d6c93',
	cloak: '#e8dcc0', cloakShade: '#b9a57e', eye: '#fff6c8', blade: '#cfe8ff', lantern: '#ffd27a',
	door: '#8fd6ff', exit: '#ffe08a', text: '#ffffff', textDim: '#9fb2b6',
};

// a small steady hash of a tile's place, for its facets (drawing only)
const hash = (x, y, k = 0) => { let h = Math.imul(x * 73856093 ^ y * 19349663 ^ k * 83492791, 0x45d9f3b); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; return h >>> 0; };
const poly = (ctx, pts) => { ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.closePath(); ctx.fill(); };

/** Paints tiles tx0..tx1-1, ty0..ty1-1 of a layer into a chunk's canvas ((0, 0) = tile (tx0, ty0)'s corner). */
function drawTiles(ctx, g, tx0, ty0, tx1, ty1, t, pal) {
	const u = t / 16;
	for (let ty = ty0; ty < ty1; ty++) for (let tx = tx0; tx < tx1; tx++) {
		const v = g.get(tx, ty), x = (tx - tx0) * t, y = (ty - ty0) * t, h = hash(tx, ty);
		if (isSolid(v)) {
			const open = (dx, dy) => !isSolid(g.get(tx + dx, ty + dy));
			if (v === BORDER) {
				ctx.fillStyle = PAL.border; ctx.fillRect(x, y, t, t);
				ctx.fillStyle = PAL.borderLine; poly(ctx, [x, y + t, x + t * 0.5, y, x + t * 0.62, y, x + t * 0.12, y + t]);
				continue;
			}
			ctx.fillStyle = pal.rock[h % 3]; ctx.fillRect(x, y, t, t);
			// a facet or two inside the mass
			if (h % 5 < 2) { ctx.fillStyle = pal.rock[(h >> 3) % 3]; const a = (h >> 5) % 8 * u, b = (h >> 9) % 8 * u; poly(ctx, [x + a, y, x + t, y + b, x + t, y + t, x + a + 3 * u, y + t]); }
			if (h % 7 === 0) { ctx.fillStyle = PAL.rockDeep; poly(ctx, [x + 4 * u, y + 5 * u, x + 11 * u, y + 7 * u, x + 6 * u, y + 12 * u]); }
			// edges that face open space: hard, bright, jagged
			if (open(0, -1)) {
				ctx.fillStyle = pal.lit; const j = 2 + (h >> 4) % 3;
				poly(ctx, [x, y, x + t, y, x + t, y + (1 + (h >> 7) % 3) * u, x + t * 0.6, y + j * u, x + t * 0.3, y + (1 + (h >> 11) % 2) * u, x, y + j * u]);
				if (pal.moss) { ctx.fillStyle = (h >> 2) % 3 ? PAL.mossDark : PAL.moss; poly(ctx, [x, y, x + t, y, x + t * 0.8, y + 2 * u, x + t * 0.45, y + u, x + t * 0.2, y + 2 * u]); }
			}
			if (open(0, 1)) { ctx.fillStyle = PAL.rockDeep; poly(ctx, [x, y + t, x + t, y + t, x + t * 0.75, y + t - (2 + (h >> 6) % 3) * u, x + t * 0.4, y + t - u, x + t * 0.2, y + t - 3 * u]); }
			if (open(-1, 0)) { ctx.fillStyle = pal.lit; poly(ctx, [x, y, x + (1 + (h >> 8) % 2) * u, y + t * 0.35, x + u, y + t, x, y + t]); }
			if (open(1, 0)) { ctx.fillStyle = PAL.rockDeep; poly(ctx, [x + t, y, x + t - (1 + (h >> 10) % 2) * u, y + t * 0.6, x + t - u, y + t, x + t, y + t]); }
		} else if (v === LADDER) {
			ctx.fillStyle = PAL.woodDark; ctx.fillRect(x + 3 * u, y, 2 * u, t); ctx.fillRect(x + 11 * u, y, 2 * u, t);
			ctx.fillStyle = PAL.wood; for (let k = 0; k < 2; k++) poly(ctx, [x + 3 * u, y + (3 + k * 8) * u, x + 13 * u, y + (2 + k * 8) * u, x + 13 * u, y + (4 + k * 8) * u, x + 3 * u, y + (5 + k * 8) * u]);
		} else if (v === VINE) {
			ctx.fillStyle = PAL.vine; const s = h % 2 ? 1 : -1;
			poly(ctx, [x + 7 * u, y, x + 9 * u, y, x + (9 + 2 * s) * u, y + 8 * u, x + 9 * u, y + t, x + 7 * u, y + t, x + (7 + 2 * s) * u, y + 8 * u]);
			ctx.fillStyle = PAL.leaf; poly(ctx, [x + 8 * u, y + 5 * u, x + (8 + 5 * s) * u, y + 3 * u, x + (8 + 4 * s) * u, y + 7 * u]);
			if (!isClimb(g.get(tx, ty + 1))) poly(ctx, [x + 6 * u, y + 12 * u, x + 10 * u, y + 12 * u, x + 8 * u, y + t]);
		} else if (v === PLATFORM) {
			ctx.fillStyle = PAL.wood; poly(ctx, [x, y, x + t, y, x + t, y + 3 * u, x + t * 0.5, y + 4 * u, x, y + 3 * u]);
			ctx.fillStyle = PAL.woodDark; poly(ctx, [x + 2 * u, y + 3 * u, x + 5 * u, y + 3 * u, x + 3 * u, y + 8 * u]); poly(ctx, [x + 11 * u, y + 3 * u, x + 14 * u, y + 3 * u, x + 13 * u, y + 8 * u]);
		}
	}
}

export function makeRenderer(canvas) {
	const ctx = canvas.getContext('2d');
	let k = 1, caches = null, cacheOf = null;
	const lights = new LightMap(Math.ceil(VIEW_W / T) + 5, Math.ceil(VIEW_H / T) + 5);
	const shade = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(lights.w, lights.h) : Object.assign(document.createElement('canvas'), { width: lights.w, height: lights.h });
	const sctx = shade.getContext('2d'), simg = sctx.createImageData(lights.w, lights.h);
	const R = {
		scale: () => k,
		/** A whole-number scale that fits the 400 x 225 view into cssW x cssH at this pixel density. */
		resize(cssW, cssH, dpr) {
			const want = Math.max(1, Math.floor(Math.min(cssW / VIEW_W, cssH / VIEW_H) * (dpr || 1)));
			if (want !== k || canvas.width !== VIEW_W * want) { k = want; canvas.width = VIEW_W * k; canvas.height = VIEW_H * k; caches = null; }
			const fit = Math.min(cssW / VIEW_W, cssH / VIEW_H);
			canvas.style.width = Math.floor(VIEW_W * fit) + 'px'; canvas.style.height = Math.floor(VIEW_H * fit) + 'px';
		},
		draw(s, o = {}) {
			const time = o.time || 0, t = T * k, g = s.grids[s.layer], p = s.p;
			if (!caches || cacheOf !== s.grids[0]) {
				cacheOf = s.grids[0];
				const mk = (grid, pal) => new ChunkCache({ grid, tile: t, drawChunk: (c, gr, a, b, c1, d, tt) => drawTiles(c, gr, a, b, c1, d, tt, pal) });
				caches = [mk(s.grids[0], { rock: PAL.rock, lit: PAL.rockLit, moss: true }), mk(s.grids[1], { rock: PAL.back, lit: PAL.backLit, moss: false })];
			}
			const camX = s.cam.x * k, camY = s.cam.y * k, W = canvas.width, H = canvas.height;
			// ---- far wall: flat shards that drift slower than the level
			ctx.fillStyle = PAL.void; ctx.fillRect(0, 0, W, H);
			const mod = (v, m) => ((v % m) + m) % m;
			const shard = (i, salt, drift, size) => {
				const hx = hash(i, s.level, salt), bx = mod(hx % 900 - s.cam.x * drift, VIEW_W + 220) - 110, by = mod((hx >>> 8) % 500 - s.cam.y * drift, VIEW_H + 200) - 100;
				poly(ctx, [(bx - size * 0.6) * k, (by + size) * k, (bx + (hx >>> 4) % 40) * k, (by - size * 0.5) * k, (bx + size * 1.2) * k, (by + size * 1.2) * k]);
			};
			ctx.fillStyle = PAL.far; for (let i = 0; i < 9; i++) shard(i, 7, 0.3, 90);
			ctx.fillStyle = PAL.farEdge; for (let i = 0; i < 6; i++) shard(i, 11, 0.5, 50);
			// ---- the level
			caches[s.layer].draw(ctx, camX, camY, W, H);
			// ---- doors
			const door = (d, col, big) => {
				const x = d.x * t - camX, y = d.y * t - camY, u = k, hgt = big ? 26 : 22, w = big ? 16 : 12;
				const cx = x + t / 2, base = y + t;
				ctx.fillStyle = big ? '#2a2410' : '#05070a'; poly(ctx, [cx - w * u / 2, base, cx - w * u / 2, base - (hgt - 7) * u, cx, base - hgt * u, cx + w * u / 2, base - (hgt - 7) * u, cx + w * u / 2, base]);
				ctx.strokeStyle = col; ctx.lineWidth = Math.max(2, u * 1.5); ctx.globalAlpha = 0.8 + 0.2 * Math.sin(time / 420 + d.x);
				ctx.beginPath(); ctx.moveTo(cx - w * u / 2, base); ctx.lineTo(cx - w * u / 2, base - (hgt - 7) * u); ctx.lineTo(cx, base - hgt * u); ctx.lineTo(cx + w * u / 2, base - (hgt - 7) * u); ctx.lineTo(cx + w * u / 2, base); ctx.stroke();
				ctx.globalAlpha = 1;
			};
			if (s.layer === 0) { door(s.lvl.entrance, PAL.textDim, false); door(s.lvl.exit, PAL.exit, true); }
			for (const d of s.lvl.doors) door(d, PAL.door, false);
			// ---- the adventurer: a hooded triangle with a blade stroke
			drawPlayer(ctx, p, k, camX, camY, time);
			// ---- light: the lantern, the doors' glow; everything else falls to near-black
			const lx0 = Math.floor(s.cam.x / T) - 2, ly0 = Math.floor(s.cam.y / T) - 2;
			const src = [{ x: Math.floor((p.x / 256 + 5) / T), y: Math.floor((p.y / 256 + 8) / T), level: 255 }];
			if (s.layer === 0) src.push({ x: s.lvl.exit.x, y: s.lvl.exit.y, level: 170 }, { x: s.lvl.entrance.x, y: s.lvl.entrance.y, level: 110 });
			for (const d of s.lvl.doors) src.push({ x: d.x, y: d.y, level: 140 });
			lights.compute(lx0, ly0, (x, y) => isSolid(g.get(x, y)), src, { fall: 15, wallFall: 60, ambient: 72 });
			const px = simg.data;
			for (let i = 0; i < lights.v.length; i++) { px[i * 4] = 4; px[i * 4 + 1] = 6; px[i * 4 + 2] = 9; px[i * 4 + 3] = Math.max(0, 242 - lights.v[i] * 1.25); }
			sctx.putImageData(simg, 0, 0);
			ctx.imageSmoothingEnabled = true;
			ctx.drawImage(shade, (lx0 * T - s.cam.x - T / 2) * k, (ly0 * T - s.cam.y - T / 2) * k, lights.w * t, lights.h * t);
			ctx.imageSmoothingEnabled = false;
			// ---- stepping through a layer door: the view closes and opens
			if (s.lock > 0) { const a = 1 - Math.abs(s.lock - DOOR_TICKS / 2) / (DOOR_TICKS / 2); ctx.fillStyle = `rgba(3,4,6,${Math.min(1, a * 1.25)})`; ctx.fillRect(0, 0, W, H); }
			// ---- words: the level's title card, the prompt at a door, the end
			const words = (str, x, y, size, col, align) => { ctx.font = font(size * k); ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillText(str, x * k + k, y * k + k); ctx.fillStyle = col; ctx.fillText(str, x * k, y * k); };
			words(AREA + ' · ' + s.level + ' of ' + LEVELS, 8, 10, 10, PAL.textDim, 'left');
			if (s.layer === 1) words('behind the level', 8, 22, 9, PAL.door, 'left');
			if (!p.run) words('walking', VIEW_W - 8, 10, 9, PAL.textDim, 'right');
			if (s.t < 150 && s.phase === 'play') { ctx.globalAlpha = Math.min(1, (150 - s.t) / 40); words(AREA, VIEW_W / 2, 70, 22, PAL.text); words('level ' + s.level + ' of ' + LEVELS, VIEW_W / 2, 92, 11, PAL.moss); ctx.globalAlpha = 1; }
			if (o.prompt) words(o.prompt, VIEW_W / 2, VIEW_H - 22, 11, PAL.text);
			if (s.phase === 'won') { ctx.fillStyle = 'rgba(3,4,6,0.72)'; ctx.fillRect(0, 0, W, H); words(AREA + ' cleared', VIEW_W / 2, 90, 22, PAL.exit); words('The Gearmaw waits below. (Coming next.)', VIEW_W / 2, 116, 10, PAL.textDim); }
		},
	};
	return R;
}

function drawPlayer(ctx, p, k, camX, camY, time) {
	const crawl = p.mode === 'crawl', h = (crawl ? M.HC : M.H) / 256, w = M.W / 256;
	let x = p.x / 256, y = p.y / 256;
	if (p.mode === 'mantle') { const f = 1 - p.timer / M.MANTLE; x += (p.mx / 256 - x) * f; y += ((p.my - (M.H - M.HC)) / 256 - y) * f; }
	const X = (v) => (x + v) * k - camX, Y = (v) => (y + v) * k - camY, f = p.face;
	const cx = w / 2, run = p.mode === 'ground' && p.vx ? Math.sin(time / 55) : 0;
	ctx.fillStyle = PAL.cloakShade;
	if (crawl) {
		poly(ctx, [X(cx - 8 * f), Y(h), X(cx + 8 * f), Y(h), X(cx + 6 * f), Y(h - 7), X(cx - 2 * f), Y(h - 10)]);
		ctx.fillStyle = PAL.cloak; poly(ctx, [X(cx - 6 * f), Y(h), X(cx + 8 * f), Y(h), X(cx + 5 * f), Y(h - 6)]);
		ctx.fillStyle = PAL.eye; ctx.fillRect(X(cx + 4 * f) - k / 2, Y(h - 5), k * 1.5, k * 1.5);
		return;
	}
	const lean = p.mode === 'ground' ? Math.max(-2, Math.min(2, p.vx / 200)) : p.mode === 'air' ? Math.max(-1.5, Math.min(1.5, p.vx / 300)) : 0;
	// the cloak: a tall triangle, its point the hood
	poly(ctx, [X(cx + lean), Y(-1), X(cx + 7), Y(h), X(cx - 7), Y(h)]);
	ctx.fillStyle = PAL.cloak; poly(ctx, [X(cx + lean), Y(-1), X(cx + 7 * f), Y(h), X(cx - 1 * f), Y(h)]);
	// legs: two flicks under the hem when moving
	if (run) { ctx.fillStyle = PAL.cloakShade; poly(ctx, [X(cx - 3), Y(h), X(cx - 3 + run * 3), Y(h + 2), X(cx - 1), Y(h)]); poly(ctx, [X(cx + 3), Y(h), X(cx + 3 - run * 3), Y(h + 2), X(cx + 1), Y(h)]); }
	// the face: a dark notch with a bright eye
	ctx.fillStyle = '#12161a'; poly(ctx, [X(cx + lean + 1 * f), Y(5), X(cx + 5 * f), Y(10), X(cx + 1 * f), Y(11)]);
	ctx.fillStyle = PAL.eye; ctx.fillRect(X(cx + 2.4 * f) - k / 2, Y(8), k * 1.6, k * 1.6);
	// the blade: one bright stroke (up over the head while hanging or climbing)
	ctx.strokeStyle = PAL.blade; ctx.lineWidth = Math.max(1, k); ctx.beginPath();
	if (p.mode === 'hang' || p.mode === 'mantle') { ctx.moveTo(X(cx + 4 * p.hang), Y(4)); ctx.lineTo(X(cx + 7 * p.hang), Y(-2)); }
	else if (p.mode === 'climb') { const b = Math.sin(time / 120) * 2; ctx.moveTo(X(cx - 4), Y(8 + b)); ctx.lineTo(X(cx - 6), Y(1 + b)); ctx.moveTo(X(cx + 4), Y(8 - b)); ctx.lineTo(X(cx + 6), Y(1 - b)); }
	else { ctx.moveTo(X(cx - 4 * f), Y(13)); ctx.lineTo(X(cx - 9 * f), Y(19 + run)); }
	ctx.stroke();
	// the lantern at the belt
	ctx.fillStyle = PAL.lantern; poly(ctx, [X(cx + 5 * f), Y(13), X(cx + 7 * f), Y(15), X(cx + 5 * f), Y(17), X(cx + 3 * f), Y(15)]);
}
