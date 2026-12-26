// pokespire/js/places.js — P3: A PLACE FOR EVERY STOP (Plans/POKESPIRE_POLISH_PLAN.md; owner, 2026-12-14: "Start
// building P3"). A fight had a scene; a Pokemon Center, a Poke Mart, the tall grass and an event were a heading and
// some buttons. Here each has a place of its own, drawn by rule in the same pixels as the fight's scene:
//   'center'      a warm room: a counter with a healing machine, a hanging lamp, two beds, a window at the run's hour
//   'mart'        a bright room: shelves of goods along the back wall, a till, strip lights
//   'grass'       a field of tall grass over the stop's own land (the land itself is the backdrop's)
//   'event:<id>'  a bend in the road over the stop's land, with what the event is about set beside it
// Rooms and props of this game's own. No person is drawn in them.
// placeOf() is pure and seeded: the same place every time for the same stop. PlaceLayer is the only part that
// touches a canvas; its few living bits (a lamp, lights, steam, grass) move in held steps and it sleeps off the page.
// View only.

export const PIXEL = 2;
export const PLACE_FPS = 4;
/** A room, and what lies by the road, are near things: drawn at twice the far land's pixel. */
export const NEAR = 2;
const nearBit = (b, k, ox = 0, oy = 0) => ({ ...b, x: ox + (b.x - ox) * k, y: oy + (b.y - oy) * k, ...(b.w != null ? { w: b.w * k } : {}), ...(b.h != null ? { h: b.h * k } : {}), ...(b.r != null ? { r: b.r * k } : {}), k });
export const ROOMS = Object.freeze(['center', 'mart']);
export const EVENT_PROPS = Object.freeze(['tutor', 'daycare', 'berrytree', 'hotspring', 'ambush', 'lostitem', 'rarecandy', 'stranger', 'nest', 'oldmap', 'lantern', 'divining']);

function rngOf(seed) {
	let a = 2166136261 >>> 0;
	for (let i = 0; i < seed.length; i++) { a ^= seed.charCodeAt(i); a = Math.imul(a, 16777619) >>> 0; }
	return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const R = (v) => Math.round(v);
/** Where the ground begins in the fight's scenes and in these: the same line, so a prop stands on the land behind it. */
export const groundOf = (h) => Math.round(h * 0.62);

const WINDOW = Object.freeze({ day: ['#9ad4f4', '#c8ecfc'], dawn: ['#f4c8d8', '#fde8c8'], dusk: ['#f4a86a', '#f8d098'], night: ['#1e2850', '#2e3a6a'] });

// ---------------------------------------------------------------- a Pokemon Center
function center(w, h, r, opt) {
	const out = [], life = [], fl = R(h * 0.58), cx = R(w / 2), add = (x, y, ww, hh, c) => out.push([R(x), R(y), R(ww), R(hh), c]);
	const hud = Math.max(0, Math.min(R(fl * 0.55), opt.top | 0)), tall = h > w;   // (the top bar covers this much of the wall: nothing is hung behind it)
	// the wall: warm plaster over a wooden dado, planked
	add(0, 0, w, fl, '#f6e2c0'); add(0, R(fl * 0.3), w, R(fl * 0.3), '#f2d8b0');
	const dado = R(fl * 0.62);
	add(0, dado, w, fl - dado, '#d89a6a'); add(0, dado, w, 2, '#b8743e'); add(0, dado + 2, w, 1, '#e8b488');
	for (let x = 6; x < w; x += 14) add(x, dado + 3, 1, fl - dado - 3, '#c4875a');
	// the floor: warm tiles, darker toward the front
	add(0, fl, w, h - fl, '#e8b890');
	for (let y = fl, row = 0; y < h; y += 8, row++) for (let x = (row % 2) * 16 - 16; x < w; x += 32) add(x, y, 16, 8, '#dca878');
	add(0, fl, w, 2, '#7a4a2a'); add(0, h - 14, w, 14, 'rgba(90, 50, 20, .14)');
	// a window, showing the hour outside
	const sky = WINDOW[opt.hour] || WINDOW.day, wx = R(w * 0.12), wy = hud + 8, ww = 46, wh = Math.max(16, Math.min(34, R(fl * 0.62) - hud - 20));
	add(wx - 3, wy - 3, ww + 6, wh + 6, '#8a5a34'); add(wx, wy, ww, wh, sky[0]); add(wx, wy + R(wh * 0.55), ww, R(wh * 0.45), sky[1]);
	add(wx + R(ww / 2) - 1, wy, 2, wh, '#8a5a34'); add(wx, wy + R(wh / 2) - 1, ww, 2, '#8a5a34'); add(wx - 5, wy + wh + 3, ww + 10, 3, '#a8703f');
	if (opt.hour === 'night') for (let i = 0; i < 5; i++) life.push({ kind: 'blink', x: wx + 3 + R(r() * (ww - 8)), y: wy + 2 + R(r() * (wh * 0.45)), w: 1, h: 1, col: '#ffffff', ph: R(r() * 12), per: 10 + R(r() * 8) });
	else { add(wx + 5, wy + 6, 12, 3, 'rgba(255, 255, 255, .8)'); add(wx + 8, wy + 4, 7, 2, 'rgba(255, 255, 255, .8)'); }
	// a shelf of bottles on the other side
	const sx = Math.min(w - 56, R(w * 0.74)), sy = hud + 22;
	add(sx, sy, 52, 3, '#a8703f'); add(sx + 2, sy + 3, 2, 6, '#8a5a34'); add(sx + 48, sy + 3, 2, 6, '#8a5a34');
	['#e0503c', '#5aa8e8', '#f0c040', '#6ac06a', '#c878e0'].forEach((c, i) => { const bx = sx + 5 + i * 9; add(bx, sy - 9, 5, 9, c); add(bx + 1, sy - 11, 3, 2, '#f4f4f4'); add(bx + 1, sy - 7, 1, 3, 'rgba(255, 255, 255, .6)'); });
	// the counter: white, with a red band and a heart on its front; the healing machine stands on it
	const cw = Math.min(170, R(w * 0.46)), ct = fl - 24, cb = fl + 16, c0 = cx - R(cw / 2);
	add(c0 - 2, cb, cw + 4, 4, 'rgba(60, 30, 10, .28)');
	add(c0, ct, cw, cb - ct, '#f4f0ea'); add(c0, ct, cw, 3, '#ffffff'); add(c0, ct + 3, cw, 6, '#e0503c'); add(c0, ct + 9, cw, 1, '#b83a2c');
	add(c0, cb - 3, cw, 3, '#d8d0c4'); add(c0, ct, 2, cb - ct, '#d8d0c4'); add(c0 + cw - 2, ct, 2, cb - ct, '#d8d0c4');
	const hx = cx - 5, hy = ct + 14;   // (a heart, in pixels)
	[[1, 0, 3, 1], [6, 0, 3, 1], [0, 1, 10, 3], [1, 4, 8, 1], [2, 5, 6, 1], [3, 6, 4, 1], [4, 7, 2, 1]].forEach(([x, y, ww2, hh]) => add(hx + x, hy + y, ww2, hh, '#e0503c'));
	add(hx + 2, hy + 1, 2, 1, '#f8a090');
	const mx = c0 + 10, my = ct - 16, mw = 44;   // (the machine: six places for six Pokemon, a light over each)
	add(mx, my, mw, 16, '#c8d0d8'); add(mx, my, mw, 2, '#e8eef4'); add(mx, my + 14, mw, 2, '#9aa4b0'); add(mx + mw - 9, my + 4, 6, 8, '#4a5464'); add(mx + mw - 8, my + 5, 4, 3, '#6affa0');
	for (let i = 0; i < 6; i++) { const px = mx + 4 + (i % 3) * 10, py = my + 3 + ((i / 3) | 0) * 6; add(px, py, 5, 4, '#4a5464'); add(px + 1, py + 1, 3, 2, '#6a7688'); life.push({ kind: 'blink', x: px + 1, y: py + 1, w: 3, h: 2, col: '#6affa0', ph: i * 2, per: 14 }); }
	// a tray and a bell at the counter's other end
	add(c0 + cw - 40, ct - 3, 22, 3, '#b0b8c4'); add(c0 + cw - 14, ct - 6, 7, 6, '#f0c040'); add(c0 + cw - 12, ct - 8, 3, 2, '#c89a20');
	// the lamp: hanging, with a pool of light that breathes
	const ly = hud + 36;   // (below the screen's heading, which stands under the top bar)
	add(cx, 0, 1, ly, '#5a4a3a'); add(cx - 9, ly, 19, 3, '#e8a838'); add(cx - 7, ly - 3, 15, 3, '#f8c850'); add(cx - 4, ly - 5, 9, 2, '#f8c850'); add(cx - 3, ly + 3, 7, 2, '#fff6c8');
	life.push({ kind: 'glow', x: cx, y: ly + 6, r: 34, col: '#fff0a8' });
	// two beds along the left of the floor, a plant on the right
	const by = tall ? cb + 14 : fl + R((h - fl) * 0.3);   // (a tall screen's choices stand at its foot: the beds move up, where a wide one has its rug)
	[['#7ac0e8', '#5a9ccc'], ['#f0a0b0', '#d87a90']].forEach(([c1, c2], i) => {
		const bx = tall ? (i ? w - R(w * 0.06) - 48 : R(w * 0.06)) : R(w * 0.05) + i * 58;
		add(bx - 1, by + 24, 50, 3, 'rgba(60, 30, 10, .25)');
		add(bx, by, 48, 5, '#8a5a34'); add(bx, by + 5, 48, 19, '#f8f4ec'); add(bx + 4, by + 7, 14, 6, '#ffffff'); add(bx + 4, by + 12, 14, 1, '#d8d0c4');
		add(bx + 20, by + 5, 28, 19, c1); add(bx + 20, by + 5, 28, 3, c2); add(bx + 20, by + 20, 28, 4, c2); add(bx, by + 22, 4, 5, '#6a4426'); add(bx + 44, by + 22, 4, 5, '#6a4426');
	});
	const px = R(w * 0.9), py = tall ? fl + 4 : fl - 6;   // (a wide screen's choices stand at the right of the floor: the plant keeps to the wall, and the rug ends before them)
	add(px - 7, py + 12, 16, 3, 'rgba(60, 30, 10, .25)'); add(px - 5, py, 11, 12, '#b8643a'); add(px - 6, py, 13, 3, '#d07a48');
	[[-9, -14, 8, 14, '#3f9a48'], [-2, -22, 6, 22, '#57b85a'], [3, -15, 8, 15, '#2f7a3a'], [-5, -9, 12, 9, '#57b85a']].forEach(([x, y, ww2, hh, c]) => add(px + x, py + y, ww2, hh, c));
	// a rug before the counter
	const rw = tall ? 0 : Math.min(80, R(w * 0.22));
	add(cx - R(rw / 2), cb + 8, rw, 16, '#c84a3c'); add(cx - R(rw / 2) + 2, cb + 10, rw - 4, 12, '#e06a50'); add(cx - R(rw / 2) + 5, cb + 13, rw - 10, 6, '#c84a3c');
	return { rects: out, life, opaque: true, floor: fl };
}

// ---------------------------------------------------------------- a Poke Mart
function mart(w, h, r, opt = {}) {
	const out = [], life = [], fl = R(h * 0.58), add = (x, y, ww, hh, c) => out.push([R(x), R(y), R(ww), R(hh), c]);
	const hud = Math.max(0, Math.min(R(fl * 0.55), opt.top | 0));   // (the top bar covers this much of the wall)
	add(0, 0, w, fl, '#dfeaf2'); add(0, R(fl * 0.5), w, R(fl * 0.5), '#d2dfea');
	add(0, 0, w, hud + 7, '#3a78c8'); add(0, hud + 7, w, 2, '#f4f8fc'); add(0, hud + 9, w, 1, '#2a5a9c');
	add(0, fl, w, h - fl, '#e6eef4');
	for (let y = fl, row = 0; y < h; y += 8, row++) for (let x = (row % 2) * 16 - 16; x < w; x += 32) add(x, y, 16, 8, '#c8d6e2');
	add(0, fl, w, 2, '#6a7a90'); add(0, h - 14, w, 14, 'rgba(30, 50, 80, .12)');
	// strip lights
	const nl = w > 260 ? 3 : 2;
	for (let i = 0; i < nl; i++) { const lx = R((w * (i + 0.5)) / nl) - 22; add(lx, hud + 12, 44, 4, '#ffffff'); add(lx + 2, hud + 16, 40, 1, '#c8d8e8'); life.push({ kind: 'glow', x: lx + 22, y: hud + 18, r: 26, col: '#ffffff' }); }
	// shelves along the back wall, full of goods
	const GOODS = ['#e0503c', '#5aa8e8', '#f0c040', '#6ac06a', '#c878e0', '#f08a3c', '#48c8c0', '#f47aa0'];
	const units = w > 260 ? 4 : 2, uw = Math.min(112, R((w - 30) / units) - 10), top = hud + 24, gap = R((w - units * uw) / (units + 1));
	let goods = 0;
	for (let u = 0; u < units; u++) {
		const x0 = gap + u * (uw + gap);
		add(x0 - 2, top - 2, uw + 4, fl - top + 2, '#7a8aa0'); add(x0, top, uw, fl - top, '#b8c6d6'); add(x0, top, uw, 2, '#9aaabc');
		const boards = 4, bh = (fl - top) / boards;
		for (let b = 0; b < boards; b++) {
			const yb = R(top + (b + 1) * bh) - 3;
			add(x0, yb, uw, 3, '#8a9ab0'); add(x0, yb, uw, 1, '#e4ecf4');
			for (let x = x0 + 3; x < x0 + uw - 8;) {
				const col = GOODS[(r() * GOODS.length) | 0], kind = r();
				if (kind < 0.45) { const bw = 6 + ((r() * 4) | 0), hh = 7 + ((r() * 4) | 0); add(x, yb - hh, bw, hh, col); add(x, yb - hh, bw, 2, 'rgba(255, 255, 255, .45)'); add(x + 1, yb - hh + 3, bw - 2, 2, '#f8f8f8'); x += bw + 2; }
				else if (kind < 0.8) { add(x, yb - 9, 4, 9, col); add(x + 1, yb - 11, 2, 2, '#f4f4f4'); add(x, yb - 6, 1, 3, 'rgba(255, 255, 255, .6)'); x += 6; }
				else { add(x, yb - 6, 6, 6, col); add(x + 1, yb - 5, 2, 1, 'rgba(255, 255, 255, .7)'); add(x, yb - 3, 6, 1, 'rgba(0, 0, 0, .25)'); x += 8; }
				goods++;
			}
		}
	}
	// the till, on a blue counter at the right of the floor (polish 3, stage 7: at the front of the floor, where it is seen whole: it
	// stood behind the goods for sale, which hid its top and left a plain blue block)
	const tw = Math.min(96, R(w * 0.3)), tx = w - tw - R(w * 0.05), ty = Math.max(fl + R((h - fl) * 0.22), h - 36);
	add(tx - 2, ty + 30, tw + 4, 4, 'rgba(30, 50, 80, .25)');
	add(tx, ty, tw, 30, '#3a78c8'); add(tx, ty, tw, 4, '#e8f0f8'); add(tx, ty + 4, tw, 2, '#2a5a9c'); add(tx + 4, ty + 10, tw - 8, 14, '#4a8ad8'); add(tx + 4, ty + 10, tw - 8, 1, '#6aa4e8');
	const kx = tx + R(tw / 2) - 11, ky = ty - 16;
	add(kx, ky + 6, 22, 10, '#444c5c'); add(kx + 2, ky, 14, 7, '#5a6474'); add(kx + 3, ky + 1, 12, 4, '#1c2a24'); add(kx + 2, ky + 8, 18, 1, '#6a7484');
	for (let i = 0; i < 4; i++) add(kx + 3 + i * 4, ky + 11, 3, 2, '#c8d0dc');
	life.push({ kind: 'blink', x: kx + 4, y: ky + 2, w: 8, h: 2, col: '#6affa0', ph: 0, per: 12 });
	// a stack of baskets at the left, and a mat by the door
	const bx = R(w * 0.06), by = Math.max(fl + R((h - fl) * 0.3), h - 27);   // (polish 3, stage 7: at the front too, seen whole)
	add(bx - 1, by + 20, 30, 3, 'rgba(30, 50, 80, .22)');
	for (let i = 0; i < 3; i++) { add(bx, by + 14 - i * 5, 28, 6, i % 2 ? '#e0503c' : '#f06a50'); add(bx + 2, by + 15 - i * 5, 24, 1, 'rgba(255, 255, 255, .4)'); }
	add(bx + 9, by - 2, 10, 2, '#b83a2c');
	// (polish 5: a phone held up has a tall floor, and it stood empty under the goods: a sale table stacked with goods, a red sign on
	//  a stand over it, and a potted plant by the wall)
	if (h > w * 1.2) {
		const tw2 = Math.min(84, R(w * 0.36)), sx = R(w * 0.18), sy = fl + R((h - fl) * 0.46);
		add(sx - 2, sy + 22, tw2 + 4, 3, 'rgba(30, 50, 80, .22)');
		add(sx, sy, tw2, 6, '#e8eef4'); add(sx, sy + 6, tw2, 2, '#9aaabc'); add(sx + 3, sy + 8, 3, 14, '#7a8aa0'); add(sx + tw2 - 6, sy + 8, 3, 14, '#7a8aa0');
		for (let x = sx + 4; x < sx + tw2 - 8; x += 9) { const col = GOODS[(r() * GOODS.length) | 0], hh = 6 + ((r() * 5) | 0); add(x, sy - hh, 7, hh, col); add(x, sy - hh, 7, 2, 'rgba(255, 255, 255, .45)'); add(x + 1, sy - hh + 3, 5, 2, '#f8f8f8'); }
		const gx = sx + R(tw2 / 2) - 1; add(gx, sy - 34, 2, 22, '#5a6a80'); add(gx - 13, sy - 46, 28, 13, '#d4443a');   /* (its own red: not a basket's) */ add(gx - 13, sy - 46, 28, 2, '#f8a090');
		for (let i = 0; i < 4; i++) add(gx - 10 + i * 6, sy - 41, 4, 3, '#ffffff');
		const pxp = w - R(w * 0.16), pyp = fl + R((h - fl) * 0.36);
		add(pxp - 6, pyp + 10, 14, 12, '#c8703c'); add(pxp - 7, pyp + 9, 16, 3, '#e08a50');
		for (const [dx, dy, ww, hh] of [[-6, -6, 6, 16], [2, -10, 6, 20], [-2, -14, 5, 14], [-10, 0, 6, 9], [6, -2, 6, 11]]) add(pxp + dx, pyp + dy, ww, hh, dx % 4 ? '#3f9a48' : '#57b85a');
	}
	const mw = Math.min(90, R(w * 0.26));
	add(R(w / 2 - mw / 2), h - 12, mw, 9, '#3a8a5a'); add(R(w / 2 - mw / 2) + 2, h - 10, mw - 4, 5, '#57b87a');
	return { rects: out, life, opaque: true, floor: fl, goods };
}

// ---------------------------------------------------------------- tall grass (over the stop's own land)
// (it was the same green on snow and on sand: it is the colour of what grows where it stands. Each is [blade, shade, lit].)
export const GRASS = Object.freeze({
	green: ['#3f9a48', '#2f7a3a', '#57b85a'], frost: ['#b4d2e2', '#8aaec6', '#eef6fc'], dry: ['#c8b060', '#a08840', '#e4d088'], gold: ['#c8903a', '#9a6a28', '#e6b85a'],
	dark: ['#4a6452', '#34493e', '#64806a'], deep: ['#2f8a4a', '#1e6a38', '#48a860'], ash: ['#7a6a5a', '#5a4a40', '#9a8a74'],
});
const GRASS_OF = Object.freeze({ snow: 'frost', desert: 'dry', coast: 'dry', tropical: 'green', autumn: 'gold', cave: 'dark', graveyard: 'dark', citynight: 'dark', marsh: 'deep', rainforest: 'deep', volcano: 'ash', mountain: 'deep' });
export const grassOf = (land) => GRASS[GRASS_OF[land] || 'green'];
const tone = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = (v) => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))); return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, '0')).join(''); };
function tallGrass(w, h, r, opt = {}) {
	const G = grassOf(opt.land);
	const out = [], life = [], g = groundOf(h), add = (x, y, ww, hh, c) => out.push([R(x), R(y), R(ww), R(hh), c]);
	// (the field begins a little above the ground's edge: its far blades stand before the land's trees)
	const top = g - 14, bottom = g + R((h - g) * 0.78), rows = Math.max(5, R((bottom - top) / 9));
	let tufts = 0;
	for (let row = 0; row < rows; row++) {
		const y = top + R(((bottom - top) * row) / (rows - 1)), size = 7 + R((row / (rows - 1)) * 9), step = 7 + R(size * 0.55);
		const cols = row < rows / 3 ? [tone(G[0], -0.08), G[1], tone(G[2], -0.12)] : row < (2 * rows) / 3 ? [G[0], G[1], G[2]] : [tone(G[0], 0.1), tone(G[1], -0.1), tone(G[2], 0.14)];   // (far rows duller, near rows brighter)
		for (let x = -4 + ((row % 2) * step) / 2; x < w + 4; x += step) {
			const jx = x + (r() - 0.5) * 3, hh = size + ((r() * 4) | 0) - 1;
			add(jx, y - hh + 3, 2, hh - 3, cols[1]); add(jx + 2, y - hh, 2, hh, cols[0]); add(jx + 4, y - hh + 2, 2, hh - 2, cols[2]); add(jx + 6, y - R(hh * 0.6), 1, R(hh * 0.6), cols[1]);
			if (r() < 0.16) life.push({ kind: 'sway', x: R(jx + 2), y: R(y - hh - 2), h: 3, col: cols[2], ph: r() * 6.28, sp: 0.35 + r() * 0.3 });
			tufts++;
		}
	}
	return { rects: out, life, opaque: false, floor: g, tufts, band: [top, bottom] };
}

// ---------------------------------------------------------------- an event: a bend in the road, and what it is about
const PROP = {
	berrytree(add, life, x, y, r) {
		add(x - 20, y, 42, 4, 'rgba(0, 0, 0, .22)'); add(x - 4, y - 24, 8, 26, '#7a4a2a'); add(x - 4, y - 24, 2, 26, '#96603a'); add(x - 7, y - 2, 14, 3, '#6a4020');
		[[-22, -44, 44, 16, '#2f7a3a'], [-18, -54, 36, 12, '#3f9a48'], [-12, -61, 24, 9, '#57b85a'], [-25, -38, 50, 9, '#2a6e34'], [-14, -57, 10, 4, '#7ad06e']].forEach(([dx, dy, w, h, c]) => add(x + dx, y + dy, w, h, c));
		const cols = ['#e04a6a', '#4a7ae0', '#f0c040'], c = cols[(r() * 3) | 0];
		for (let i = 0; i < 8; i++) { const bx = x - 19 + ((r() * 36) | 0), by = y - 56 + ((r() * 24) | 0); add(bx, by, 3, 3, c); add(bx, by, 1, 1, '#ffffff'); }
		add(x + 14, y + 1, 3, 3, c); add(x - 17, y + 2, 3, 3, c);
		life.push({ kind: 'spark', x: x + 6, y: y - 48, ph: 0, per: 16 });
	},
	hotspring(add, life, x, y, r) {
		add(x - 34, y - 3, 68, 16, '#6a7078'); add(x - 30, y - 6, 60, 4, '#8a9098'); add(x - 28, y + 11, 56, 3, '#4a5058');
		add(x - 27, y - 2, 54, 11, '#5ab8d0'); add(x - 24, y - 1, 48, 3, '#9ae4f0'); add(x - 18, y + 5, 14, 1, '#c8f4fa'); add(x + 6, y + 3, 10, 1, '#c8f4fa');
		[[-36, -8, 10, 9], [28, -7, 9, 8], [-10, -9, 8, 5], [12, 9, 11, 6], [-30, 8, 9, 6]].forEach(([dx, dy, w, h]) => { add(x + dx, y + dy, w, h, '#7a8088'); add(x + dx, y + dy, w, 2, '#a0a6ae'); });
		for (let i = 0; i < 6; i++) life.push({ kind: 'steam', x: x - 20 + i * 8 + ((r() * 3) | 0), y: y - 6, ph: (r() * 14) | 0, per: 14 });
	},
	ambush(add, life, x, y, r) {
		add(x - 28, y + 1, 58, 4, 'rgba(0, 0, 0, .2)');
		for (let i = 0; i < 12; i++) { const bx = x - 28 + i * 5 + ((r() * 2) | 0), hh = 14 + ((r() * 10) | 0), c = ['#3f9a48', '#2f7a3a', '#57b85a'][i % 3]; add(bx, y - hh + 2, 3, hh, c); add(bx + 2, y - hh + 5, 2, hh - 3, '#2a6e34'); life.push({ kind: 'sway', x: bx, y: y - hh - 1, h: 3, col: c, ph: i * 0.9, sp: 1.6 }); }
		add(x - 8, y - 10, 16, 6, '#1e3a24');   // (a dark gap between the blades: something is in there)
		life.push({ kind: 'blink', x: x - 5, y: y - 8, w: 2, h: 2, col: '#fff6a0', ph: 0, per: 18 }, { kind: 'blink', x: x + 3, y: y - 8, w: 2, h: 2, col: '#fff6a0', ph: 0, per: 18 });
	},
	lostitem(add, life, x, y) {
		add(x - 12, y + 1, 26, 3, 'rgba(0, 0, 0, .25)');
		add(x - 9, y - 16, 19, 17, '#c8503c'); add(x - 9, y - 16, 19, 3, '#e06a50'); add(x - 10, y - 12, 21, 6, '#a83a2c'); add(x - 2, y - 9, 5, 4, '#f0c040'); add(x - 1, y - 8, 3, 2, '#c89a20');
		add(x - 6, y - 5, 13, 5, '#b04434'); add(x - 6, y - 5, 13, 1, '#8a2e22'); add(x - 3, y - 20, 7, 4, '#8a2e22'); add(x - 1, y - 19, 3, 2, '#e8b890');
		add(x + 10, y - 13, 3, 11, '#7a2a20'); add(x + 15, y - 2, 6, 3, '#f4f4f4'); add(x + 16, y - 3, 4, 1, '#5aa8e8');   // (a strap, and something fallen out of it)
		life.push({ kind: 'spark', x: x + 18, y: y - 6, ph: 4, per: 14 });
	},
	rarecandy(add, life, x, y) {
		add(x - 9, y + 1, 19, 3, 'rgba(0, 0, 0, .25)');
		add(x - 5, y - 9, 11, 9, '#6aa8f0'); add(x - 5, y - 9, 11, 2, '#a8d0fa'); add(x - 5, y - 2, 11, 2, '#4a84cc'); add(x - 3, y - 7, 3, 2, '#ffffff');
		add(x - 9, y - 8, 4, 7, '#f4f4f4'); add(x - 10, y - 9, 2, 3, '#d8e4f0'); add(x - 10, y - 3, 2, 3, '#d8e4f0'); add(x + 6, y - 8, 4, 7, '#f4f4f4'); add(x + 9, y - 9, 2, 3, '#d8e4f0'); add(x + 9, y - 3, 2, 3, '#d8e4f0');
		life.push({ kind: 'spark', x: x + 8, y: y - 15, ph: 0, per: 12 }, { kind: 'spark', x: x - 11, y: y - 13, ph: 6, per: 12 });
	},
	// (rules 27: the four events that give a quest card)
	nest(add, life, x, y) {
		add(x - 16, y + 1, 34, 3, 'rgba(0, 0, 0, .22)');
		add(x - 15, y - 6, 30, 8, '#8a6a3a'); add(x - 13, y - 8, 26, 3, '#a8864a'); add(x - 15, y - 1, 30, 2, '#6a4e28'); add(x - 10, y - 5, 6, 1, '#c8a868'); add(x + 3, y - 3, 8, 1, '#c8a868');   // (the nest)
		add(x - 5, y - 17, 10, 11, '#f4f0e4'); add(x - 3, y - 19, 6, 3, '#f4f0e4'); add(x - 5, y - 9, 10, 2, '#d8d0bc'); add(x - 3, y - 15, 2, 3, '#ffffff'); add(x + 1, y - 12, 2, 2, '#7ab8e8');   // (the egg, with a speck of sky on it)
		life.push({ kind: 'spark', x: x + 6, y: y - 21, ph: 0, per: 16 });
	},
	oldmap(add, life, x, y) {
		add(x - 8, y + 1, 18, 3, 'rgba(0, 0, 0, .22)');
		add(x - 2, y - 34, 4, 35, '#7a4a2a'); add(x - 2, y - 34, 1, 35, '#96603a'); add(x - 14, y - 32, 28, 4, '#8a5a34');   // (the signpost)
		add(x - 12, y - 27, 24, 16, '#e8dcb4'); add(x - 12, y - 27, 24, 2, '#f4ecd0'); add(x - 12, y - 13, 24, 2, '#c8b88a'); add(x + 9, y - 14, 3, 3, '#c8b88a');   // (the map, a corner torn)
		add(x - 9, y - 23, 8, 1, '#7a6a4a'); add(x - 2, y - 22, 1, 5, '#7a6a4a'); add(x - 2, y - 18, 7, 1, '#7a6a4a'); add(x + 4, y - 20, 3, 3, '#d03a3a'); add(x, y - 28, 1, 2, '#5a5a62');   // (a road, a red mark, a nail)
		life.push({ kind: 'spark', x: x + 6, y: y - 21, ph: 3, per: 14 });
	},
	lantern(add, life, x, y) {
		add(x - 12, y + 1, 26, 3, 'rgba(0, 0, 0, .25)');
		add(x - 11, y - 6, 22, 7, '#7a8088'); add(x - 9, y - 8, 18, 3, '#a0a6ae'); add(x - 11, y - 1, 22, 2, '#5a6068');   // (the stone)
		add(x - 5, y - 20, 10, 12, '#f8d860'); add(x - 3, y - 18, 6, 8, '#fff6c0'); add(x - 6, y - 22, 12, 3, '#4a4a52'); add(x - 6, y - 9, 12, 2, '#4a4a52'); add(x - 6, y - 20, 1, 12, '#4a4a52'); add(x + 5, y - 20, 1, 12, '#4a4a52'); add(x - 1, y - 26, 2, 4, '#4a4a52');   // (the lantern)
		life.push({ kind: 'blink', x: x - 1, y: y - 15, w: 2, h: 3, col: '#ffffff', ph: 0, per: 10 }, { kind: 'spark', x: x + 9, y: y - 24, ph: 5, per: 12 });
	},
	divining(add, life, x, y) {
		add(x - 12, y + 1, 26, 4, 'rgba(0, 0, 0, .25)');
		add(x - 8, y - 26, 16, 27, '#7a6a4a'); add(x - 8, y - 26, 3, 27, '#94825e'); add(x - 10, y - 1, 20, 2, '#5a4c34');   // (an old coat)
		add(x - 6, y - 36, 12, 11, '#e8b890'); add(x - 7, y - 39, 14, 4, '#d8d8d8'); add(x - 5, y - 29, 10, 4, '#d8d8d8'); add(x - 3, y - 33, 1, 1, '#3a2a1a'); add(x + 2, y - 33, 1, 1, '#3a2a1a');   // (a head, white hair and beard)
		add(x + 8, y - 20, 8, 3, '#7a6a4a'); add(x + 15, y - 21, 3, 4, '#e8b890');   // (an arm held out)
		add(x + 17, y - 22, 9, 2, '#8a5a34'); add(x + 25, y - 26, 2, 5, '#8a5a34'); add(x + 25, y - 21, 2, 5, '#8a5a34');   // (the forked stick)
		life.push({ kind: 'spark', x: x + 28, y: y - 14, ph: 0, per: 12 });
	},
	// (S6: a stranger in a travelling cloak, a hand held out with something that glints)
	stranger(add, life, x, y) {
		add(x - 14, y + 1, 30, 4, 'rgba(0, 0, 0, .25)');
		add(x - 9, y - 30, 18, 31, '#4a3a6a'); add(x - 11, y - 14, 22, 15, '#4a3a6a'); add(x - 9, y - 30, 3, 31, '#62508a'); add(x + 6, y - 28, 3, 29, '#32284a');   // (the cloak)
		add(x - 7, y - 40, 14, 12, '#3a2e56'); add(x - 5, y - 42, 10, 3, '#4a3a6a'); add(x - 4, y - 35, 8, 6, '#1a1428');   // (the hood, and the dark under it)
		add(x - 2, y - 33, 1, 1, '#f0e8c0'); add(x + 2, y - 33, 1, 1, '#f0e8c0');
		add(x - 11, y - 1, 22, 2, '#32284a'); add(x + 9, y - 21, 9, 3, '#4a3a6a'); add(x + 17, y - 22, 4, 4, '#e8b890');   // (the hem; an arm held out; a hand)
		add(x + 18, y - 26, 3, 3, '#f0c040'); add(x + 19, y - 27, 1, 1, '#fff6c0');   // (what it holds)
		add(x - 15, y - 34, 2, 35, '#7a4a2a'); add(x - 16, y - 36, 4, 3, '#96603a');   // (a walking staff)
		life.push({ kind: 'spark', x: x + 19, y: y - 31, ph: 0, per: 12 });
	},
	tutor(add, life, x, y) {
		add(x - 26, y + 1, 54, 3, 'rgba(0, 0, 0, .22)');
		add(x - 24, y - 12, 22, 13, '#8a5a34'); add(x - 24, y - 12, 22, 3, '#c89a64'); add(x - 20, y - 11, 14, 1, '#a87a48'); add(x - 24, y - 9, 2, 10, '#6a4426');   // (a stump)
		add(x - 22, y - 16, 18, 4, '#f8f4ec'); add(x - 14, y - 16, 2, 4, '#c8c0b0'); add(x - 23, y - 13, 20, 1, '#3a78c8'); add(x - 20, y - 15, 5, 1, '#8a9ab0'); add(x - 11, y - 15, 5, 1, '#8a9ab0');   // (an open book)
		add(x + 12, y - 38, 4, 39, '#7a4a2a'); add(x + 12, y - 38, 1, 39, '#96603a');   // (a signpost)
		add(x + 2, y - 36, 26, 12, '#d8b070'); add(x + 2, y - 36, 26, 2, '#f0d090'); add(x + 2, y - 26, 26, 2, '#a87a48'); add(x + 8, y - 31, 12, 2, '#6a4426'); add(x + 18, y - 33, 2, 6, '#6a4426'); add(x + 20, y - 31, 2, 2, '#6a4426');
		life.push({ kind: 'spark', x: x - 13, y: y - 22, ph: 2, per: 16 });
	},
	daycare(add, life, x, y) {
		add(x - 30, y + 1, 62, 4, 'rgba(0, 0, 0, .22)');
		add(x - 20, y - 22, 40, 23, '#f0d8a8'); add(x - 20, y - 22, 40, 2, '#d8b888'); add(x - 20, y - 2, 40, 3, '#c8a070');
		for (let i = 0; i < 7; i++) add(x - 24 + i * 3, y - 25 - i * 3, 48 - i * 6, 3, i % 2 ? '#c8402c' : '#d8503c');   // (a stepped roof)
		add(x - 4, y - 14, 9, 15, '#8a5a34'); add(x - 4, y - 14, 9, 2, '#6a4426'); add(x + 2, y - 7, 2, 2, '#f0c040'); add(x - 16, y - 16, 8, 7, '#9ad4f4'); add(x - 13, y - 16, 1, 7, '#f4f4f4'); add(x + 9, y - 16, 8, 7, '#9ad4f4'); add(x + 12, y - 16, 1, 7, '#f4f4f4');
		for (let i = 0; i < 4; i++) { add(x - 40 + i * 5, y - 8, 2, 9, '#f8f4ec'); add(x + 24 + i * 5, y - 8, 2, 9, '#f8f4ec'); }
		add(x - 41, y - 6, 19, 2, '#f8f4ec'); add(x + 23, y - 6, 19, 2, '#f8f4ec');
		add(x + 28, y - 3, 7, 6, '#f8f0dc'); add(x + 29, y - 5, 5, 2, '#f8f0dc'); add(x + 30, y - 2, 2, 2, '#6ac06a'); add(x + 32, y, 2, 2, '#6ac06a');   // (an egg by the fence)
		life.push({ kind: 'steam', x: x + 13, y: y - 44, ph: 0, per: 16 });
	},
};
function eventPlace(id, w, h, r, opt) {
	const out = [], life = [], g = groundOf(h), tall = h > w, add = (x, y, ww, hh, c) => out.push([R(x), R(y), R(ww), R(hh), c]);
	// the road: it comes up the middle of the ground and bends away to one side
	const side = tall ? (r() < 0.5 ? -1 : 1) : 1, n = h - g;   // (on a wide screen the choices stand at the right: the road bends that way and the prop is set at the left)
	for (let i = 0; i < n; i++) {
		const t = i / (n - 1), y = g + i, half = 5 + t * t * (tall ? 34 : 46), cx = w * 0.5 + side * (1 - t) * (1 - t) * w * 0.24;
		add(cx - half - 2, y, half * 2 + 4, 1, '#a8804f'); add(cx - half, y, half * 2, 1, i % 6 < 3 ? '#c8a070' : '#c09866');
	}
	for (let i = 0; i < 26; i++) { const t = 0.15 + r() * 0.85, y = g + R(t * (n - 1)), half = 5 + t * t * (tall ? 34 : 46), cx = w * 0.5 + side * (1 - t) * (1 - t) * w * 0.24; add(cx + (r() - 0.5) * half * 1.6, y, 2 + ((r() * 2) | 0), 1, r() < 0.5 ? '#e0bc88' : '#987040'); }
	// what the event is about, set beside the road on the side it bends away from
	const px = R(w * (tall ? 0.5 - side * 0.2 : 0.3)), py = g + R(n * (tall ? 0.3 : 0.5));
	const key = Object.prototype.hasOwnProperty.call(PROP, id) ? id : 'lostitem';
	const at = out.length, bits = [];
	PROP[key]((x, y, ww, hh, c) => add(px + (x - px) * NEAR, py + (y - py) * NEAR, ww * NEAR, hh * NEAR, c), bits, px, py, r);
	for (const b of bits) life.push(nearBit(b, NEAR, px, py));
	// (polish 5: the sky over an event was empty: clouds drift across it, and by day a few birds; by night stars)
	const top = Math.max(0, opt.top | 0) + 30, sky = Math.max(40, g - top - 30);
	for (let i = 0; i < (tall ? 3 : 4); i++) life.push({ kind: 'cloud', x0: R(r() * w), y: R(top + r() * sky * 0.7), s: (tall ? 3 : 4) + ((r() * 3) | 0), sp: 0.25 + r() * 0.35, w, night: opt.hour === 'night' });
	if (opt.hour === 'night') for (let i = 0; i < 14; i++) life.push({ kind: 'blink', x: R(r() * w), y: R(top + r() * sky), w: 2, h: 2, col: '#fff6d8', ph: (r() * 20) | 0, per: 14 + ((r() * 10) | 0) });
	else for (let i = 0; i < 3; i++) life.push({ kind: 'bird', x0: R(r() * w), y: R(top + sky * (0.25 + r() * 0.45)), sp: 1.2 + r() * 0.8, ph: (r() * 6) | 0, w, k: tall ? 2 : 3 });
	return { rects: out, life, opaque: false, floor: g, prop: { id: key, x: px, y: py, rects: out.length - at, side } };
}

/**
 * The place for a stop: { kind, w, h, rects: [[x, y, w, h, colour]], life: [...], opaque, floor } and, by kind,
 * goods / tufts / prop. kind is 'center', 'mart', 'grass' or 'event:<id>'. Seeded: the same place for the same stop.
 */
export function placeOf(kind, w, h, seed = '', opt = {}) {
	const r = rngOf('place|' + kind + '|' + seed);
	let P = kind === 'grass' ? tallGrass(w, h, r, opt) : /^event:/.test(kind) ? eventPlace(kind.slice(6), w, h, r, opt) : null;
	if (ROOMS.includes(kind)) {   // (a room is built at half size and shown at twice the pixel)
		const S = (kind === 'center' ? center : mart)(Math.ceil(w / NEAR), Math.ceil(h / NEAR), r, { ...opt, top: Math.ceil((opt.top | 0) / NEAR) });
		P = { ...S, rects: S.rects.map(([x, y, ww, hh, c]) => [x * NEAR, y * NEAR, ww * NEAR, hh * NEAR, c]), life: S.life.map((b) => nearBit(b, NEAR)), floor: S.floor * NEAR };
	}
	if (!P) return null;
	return { kind, w, h, key: [kind, seed, w, h, P.opaque ? (opt.hour || 'day') + ':' + (opt.top | 0) : kind === 'grass' ? opt.land || '' : ''].join('|'), ...P };
}

/** A strip of tall grass to stand in front of a Pokemon's feet, as rectangles on a 64 by 18 tile that repeats. */
export function tuftStrip(land) {
	const r = rngOf('tuft-strip'), out = [], G = grassOf(land), near = [tone(G[0], 0.1), tone(G[1], -0.1), tone(G[2], 0.14)];
	for (let x = 0; x < 64; x += 4) { const hh = 9 + ((r() * 8) | 0), c = near[(x / 4) % 3]; out.push([x, 18 - hh, 2, hh, c], [x + 2, 18 - hh + 3, 2, hh - 3, G[1]]); }
	return { w: 64, h: 18, rects: out };
}

/** The canvas a place is painted on, behind a screen. show() paints it (again only when it changed) and keeps it alive. */
export class PlaceLayer {
	constructor(doc = (typeof document !== 'undefined' ? document : null)) {
		this.doc = doc; this.canvas = doc ? doc.createElement('canvas') : null;
		if (this.canvas) { this.canvas.className = 'ps-place'; this.canvas.setAttribute('aria-hidden', 'true'); }
		this.place = null; this.sheet = null; this.t = 0; this.timer = 0; this.still = false; this.frames = 0; this.painted = 0; this.tuft = null;
	}
	setStill(on) { this.still = !!on; if (this.still) { this.sleep(); this.draw(); } else this.wake(); }
	show(stage, { kind, seed = '', hour = 'day', top = 0, land = '' } = {}) {
		if (!this.canvas || !stage) return null;
		const w = Math.max(8, Math.round(stage.clientWidth / PIXEL)), h = Math.max(8, Math.round(stage.clientHeight / PIXEL));
		const P = placeOf(kind, w, h, seed, { hour, top: Math.round(top / PIXEL), land });
		if (!P) { this.hide(); return null; }
		if (!this.place || this.place.key !== P.key) {
			this.place = P; this.canvas.width = w; this.canvas.height = h;
			this.sheet = this.doc.createElement('canvas'); this.sheet.width = w; this.sheet.height = h;
			const g = this.sheet.getContext('2d');
			if (g) for (const [x, y, ww, hh, c] of P.rects) { if (ww <= 0 || hh <= 0) continue; g.fillStyle = c; g.fillRect(x, y, ww, hh); }
			this.painted++;
		}
		// (over the land behind the screen, under everything else on it)
		const bg = stage.querySelector(':scope > canvas.ps-stagebg'), after = bg ? bg.nextSibling : stage.firstChild;
		if (this.canvas.parentNode !== stage || (bg && this.canvas.previousSibling !== bg)) stage.insertBefore(this.canvas, after === this.canvas ? this.canvas.nextSibling : after);
		this.canvas.dataset.kind = P.kind;
		this.draw(); this.wake();
		return P;
	}
	hide() { this.sleep(); if (this.canvas && this.canvas.parentNode) this.canvas.parentNode.removeChild(this.canvas); }
	draw() {
		const c = this.canvas, P = this.place; if (!c || !P || !this.sheet || !c.getContext) return;
		const g = c.getContext('2d'); if (!g) return;
		g.globalAlpha = 1; g.clearRect(0, 0, c.width, c.height); g.drawImage(this.sheet, 0, 0);
		const t = this.still ? 0 : this.t;
		for (const b of P.life) {
			if (b.kind === 'blink') { if ((t + b.ph) % b.per < b.per / 2) { g.fillStyle = b.col; g.fillRect(b.x, b.y, b.w, b.h); } }
			else if (b.kind === 'glow') { const k = (t % 8) < 4 ? 0 : 2; g.fillStyle = b.col; g.globalAlpha = 0.1; g.fillRect(b.x - b.r - k, b.y, (b.r + k) * 2, b.r); g.globalAlpha = 0.12; g.fillRect(b.x - R(b.r * 0.6), b.y, R(b.r * 1.2), R(b.r * 0.7) + k); g.globalAlpha = 1; }
			else if (b.kind === 'steam') { const k = b.k || 1, f = (t + b.ph) % b.per, y = b.y - f * 2 * k, x = b.x + (f % 4 < 2 ? 0 : k); g.globalAlpha = Math.max(0, 0.7 - f / b.per * 0.7); g.fillStyle = '#ffffff'; g.fillRect(x, y, 3 * k, 2 * k); g.fillRect(x + k, y - 2 * k, 2 * k, 2 * k); g.globalAlpha = 1; }
			else if (b.kind === 'sway') { const k = b.k || 1, dx = Math.round(Math.sin(b.ph + t * b.sp)) * k; g.fillStyle = b.col; g.fillRect(b.x + dx, b.y, 2 * k, b.h); }
			else if (b.kind === 'cloud') { const s = b.s, x = R(((b.x0 + t * b.sp) % (b.w + 30 * s)) - 15 * s); g.fillStyle = b.night ? '#6a7894' : '#ffffff'; g.globalAlpha = b.night ? 0.55 : 0.92; g.fillRect(x, b.y + 2 * s, 14 * s, 3 * s); g.fillRect(x + 3 * s, b.y, 7 * s, 3 * s); g.fillRect(x + 2 * s, b.y + s, 11 * s, 3 * s); g.globalAlpha = b.night ? 0.3 : 0.5; g.fillStyle = b.night ? '#4a566e' : '#dfeaf2'; g.fillRect(x + s, b.y + 4 * s, 12 * s, s); g.globalAlpha = 1; }
			else if (b.kind === 'bird') { const k = b.k || 2, x = R(((b.x0 + t * b.sp) % (b.w + 40)) - 20), up = (t + b.ph) % 6 < 3; g.fillStyle = '#2e3442'; g.fillRect(x, b.y, k, k); if (up) { g.fillRect(x - k, b.y - k, k, k); g.fillRect(x + k, b.y - k, k, k); g.fillRect(x - 2 * k, b.y - 2 * k, k, k); g.fillRect(x + 2 * k, b.y - 2 * k, k, k); } else { g.fillRect(x - k, b.y, k, k); g.fillRect(x + k, b.y, k, k); g.fillRect(x - 2 * k, b.y + k, k, k); g.fillRect(x + 2 * k, b.y + k, k, k); } }
			else if (b.kind === 'spark') { const k = b.k || 1, f = (t + b.ph) % b.per, a = f === 1 ? 2 : 1; if (f < 3) { g.fillStyle = '#ffffff'; g.fillRect(b.x, b.y - a * k, k, (2 * a + 1) * k); g.fillRect(b.x - a * k, b.y, (2 * a + 1) * k, k); } }
		}
	}
	sleep() { if (this.timer) { clearInterval(this.timer); this.timer = 0; } }
	wake() {
		if (this.timer || this.still || !this.place || !this.place.life.length || typeof setInterval !== 'function') return;
		this.timer = setInterval(() => { if (!this.canvas.isConnected) { this.sleep(); return; } this.t++; this.frames++; this.draw(); }, Math.round(1000 / PLACE_FPS));
	}
	/** The grass strip as a picture a sheet can use (made once). */
	tuftURL(land = '') {
		this.tufts = this.tufts || {};
		const key = (grassOf(land) || []).join();
		if (this.tufts[key] || !this.doc) return this.tufts[key] || '';
		const S = tuftStrip(land), c = this.doc.createElement('canvas'); c.width = S.w; c.height = S.h;
		const g = c.getContext('2d'); if (!g) return '';
		for (const [x, y, w, h, col] of S.rects) { g.fillStyle = col; g.fillRect(x, y, w, h); }
		this.tufts[key] = c.toDataURL('image/png');
		return this.tufts[key];
	}
	stats() { const P = this.place, on = !!(this.canvas && this.canvas.isConnected); return { kind: on && P ? P.kind : null, key: P && P.key, w: this.canvas ? this.canvas.width : 0, h: this.canvas ? this.canvas.height : 0, rects: P ? P.rects.length : 0, life: P ? P.life.length : 0, opaque: !!(P && P.opaque), floor: P && P.floor, band: P && P.band ? P.band : null, prop: P && P.prop ? P.prop : null, frames: this.frames, painted: this.painted, awake: !!this.timer, still: this.still }; }
}
