// flatlands/js/map.js — the map. (Plans/FLATLANDS_PLAN.md section 8: the map is on M.)
//
// The world as you have seen it, a pixel a tile: the engine keeps which 16-tile chunks the view has shown (s.seen),
// and this draws those, each tile in the colour of what it is, with you, your bed and the people's homes marked.
// What you have not seen is dark. It only reads the state.
// It is fitted to what you have seen: a new world's map is the land round the start, and it widens as you go.
//   const map = makeMap(canvas);   map.draw(state) -> { seen: chunks drawn, of: chunks in all, scale: canvas px a tile }
import { T, KINDS, kindOf, liquidKind, WATER, MAGMA } from './tiles.js';
import { FOLK } from './npc.js';

const SOIL = '#8a5f3c';
const COL = {
	dirt: SOIL, grass: '#5fae45', stone: '#7d8494', sand: '#dcc27e', sandstone: '#c4a566', snow: '#eef4f8', ice: '#a9dcf0', mud: '#6a5645', miregrass: '#3f8f58',
	witherturf: '#8a5fa0', witherstone: '#4b3857', ash: '#8a8483', cinder: '#4a3f44', cloud: '#ffffff', brick: '#b08268', bedrock: '#22242a', glassrock: '#7fd0c8',
	copperleaf: '#e08a4a', ironbark: '#e3d3bd', moonsilver: '#d6ecff', emberite: '#ff7a3a', dawnstone: '#ffe7a0', crystal: '#c58cff', plank: '#c49a62',
	log: '#7a5230', leaves: '#3f8f45', cactus: '#5fbf7a', chest: '#ffd24a', shard: '#ff5a6a', star: '#6ab8ff', heart: '#d060e0', torch: '#ffd86b',
};
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const RGB = KINDS.map((k) => hex(COL[k.key] || (k.solid ? '#9a8f84' : k.furn ? '#c49a62' : '#000000')));
const SHOWN = KINDS.map((k) => !!(COL[k.key] || k.solid || k.furn));
const FOLK_COL = { wayfarer: '#4fd0b0', trader: '#f0d27a', herbalist: '#ff9ad8', smith: '#ff9a4a', mercenary: '#ff6a5a', tinkerer: '#6ab8ff' };

export function makeMap(canvas) {
	const ctx = canvas.getContext('2d');
	let img = null;
	return {
		/** Draws the map of a state at the canvas's own size (it keeps the world's shape, centred). */
		draw(s) {
			const W = s.w, H = s.h, cs = s.tiles.cs, cw = s.tiles.cw;
			if (!img || img.width !== W || img.height !== H) img = new ImageData(W, H);
			const d = img.data; d.fill(0);
			let drawn = 0;
			for (const ci of s.seen) {
				const cx = ci % cw, cy = (ci - cx) / cw; drawn++;
				for (let ly = 0; ly < cs; ly++) for (let lx = 0; lx < cs; lx++) {
					const x = cx * cs + lx, y = cy * cs + ly; if (x >= W || y >= H) continue;
					const c = s.tiles.get(x, y), k = kindOf(c), lq = s.liquid.get(x, y), o = (y * W + x) * 4;
					let r, g, b;
					if (SHOWN[k]) [r, g, b] = RGB[k];
					else if (lq) [r, g, b] = liquidKind(lq) === WATER ? [64, 140, 240] : liquidKind(lq) === MAGMA ? [255, 120, 30] : [240, 190, 60];
					else if (s.walls.get(x, y)) [r, g, b] = [58, 50, 46];             // a cave or a room: open, with a wall behind
					else [r, g, b] = s.world && s.world.surface && y < s.world.surface[x] ? [120, 180, 235] : [34, 30, 30];   // sky, or open dark
					d[o] = r; d[o + 1] = g; d[o + 2] = b; d[o + 3] = 255;
				}
			}
			// the part of the world you have seen, with room round it, fitted to the canvas (never closer than MIN tiles across)
			let bx0 = W, by0 = H, bx1 = 0, by1 = 0;
			for (const ci of s.seen) { const cx = ci % cw, cy = (ci - cx) / cw; bx0 = Math.min(bx0, cx * cs); by0 = Math.min(by0, cy * cs); bx1 = Math.max(bx1, cx * cs + cs); by1 = Math.max(by1, cy * cs + cs); }
			if (!drawn) { bx0 = 0; by0 = 0; bx1 = W; by1 = H; }
			const aspect = canvas.width / canvas.height, MIN = 220;
			let vw = Math.max(MIN, bx1 - bx0 + 32), vh = Math.max(MIN / aspect, by1 - by0 + 32);
			if (vw / vh < aspect) vw = vh * aspect; else vh = vw / aspect;
			vw = Math.min(vw, W); vh = Math.min(vh, H);
			const vx = Math.max(0, Math.min(W - vw, (bx0 + bx1) / 2 - vw / 2)), vy = Math.max(0, Math.min(H - vh, (by0 + by1) / 2 - vh / 2));
			const k = Math.min(canvas.width / vw, canvas.height / vh), ox = (canvas.width - vw * k) / 2 - vx * k, oy = (canvas.height - vh * k) / 2 - vy * k;
			ctx.fillStyle = '#0b0e12'; ctx.fillRect(0, 0, canvas.width, canvas.height);
			const off = makeMap.off || (makeMap.off = document.createElement('canvas'));
			off.width = W; off.height = H; off.getContext('2d').putImageData(img, 0, 0);
			ctx.save(); ctx.beginPath(); ctx.rect((canvas.width - vw * k) / 2, (canvas.height - vh * k) / 2, vw * k, vh * k); ctx.clip();
			ctx.imageSmoothingEnabled = false; ctx.drawImage(off, ox, oy, W * k, H * k);
			const dot = (tx, ty, col, r) => { ctx.fillStyle = '#000000'; ctx.beginPath(); ctx.arc(ox + tx * k, oy + ty * k, r + 1.5, 0, 6.2832); ctx.fill(); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(ox + tx * k, oy + ty * k, r, 0, 6.2832); ctx.fill(); };
			for (const f of s.folk) if (f.hx >= 0) dot(f.hx, f.hy, FOLK_COL[f.k] || '#ffffff', 4);
			if (s.bed >= 0) dot(s.bed % W, Math.floor(s.bed / W), '#ffffff', 4);
			dot(s.spawn.x, s.spawn.y, '#9be28f', 3.5);
			dot((s.p.x / 256 + 6) / T, (s.p.y / 256 + 14) / T, '#ff4a4a', 5);
			ctx.restore();
			return { seen: drawn, of: s.tiles.chunks.length, scale: k };
		},
	};
}
/** The map's key: what the marks mean. */
export const MAP_KEY = 'Red: you. Green: where the world begins. White: your bed. ' + Object.keys(FOLK).map((k) => FOLK[k].name.replace(/^The /, '')).join(', ') + ': their homes, each in its own colour.';
