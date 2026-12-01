// flatlands/js/world.js — the world, from a seed. (Plans/FLATLANDS_PLAN.md section 2)
//
//   const w = makeWorld(seed)
//     w.tiles / w.walls / w.liquid   flat arrays, W x H (tiles.js says what a cell means)
//     w.surface[x]                   the row of the ground's top tile in column x
//     w.regions                      [{ key, x0, x1 }] left to right: mirewood, frostmere, greenreach, saltdunes (or mirrored)
//     w.spawn  w.wither  w.isles  w.tower  w.ruins  w.ashTowers  w.lair  w.lake  w.chests  w.shards  w.stars
//     w.counts                       cells of each ore
//     w.reach                        the pick each goal asks on the easiest way there from the start
//     w.problems                     [] when the check pass found nothing wrong
//
// Generation is passes, each from its own named stream of the seed, so one pass never moves another's numbers:
//   1 terrain  2 regions  3 caves  4 liquids  5 structures  6 ore  7 chests and finds  8 plants  9 the check
// Whole numbers only: the same seed makes the same world on every browser. A saved world is the seed and what was
// changed since, so generation must never change for a seed: a new generator gets a new WORLD.GEN.
import { streams, mix } from '../../site/plat/rng.js';
import { fdiv, clamp, sin, cos } from '../../site/plat/fixed.js';
import { K, KINDS, WL, WATER, MAGMA, HONEYSAP, SLOPE_R, SLOPE_L, liquid, cell } from './tiles.js';

export const WORLD = Object.freeze({ GEN: 1, W: 1800, H: 500, SURF: 140, ASH: 440, SAFE: 30 });
const { W, H, SURF, ASH } = WORLD;
const REGION_AMP = { mirewood: 5, frostmere: 14, greenreach: 8, saltdunes: 6 };

// ---------------------------------------------------------------- noise (whole numbers, 0 .. 255)
const SMOOTH = Array.from({ length: 257 }, (_, i) => fdiv(i * i * (768 - 2 * i), 65536));   // 3t^2 - 2t^3 over 0 .. 256
/** A field of smooth noise over the plane, cells of cw x ch tiles. -> (x, y) => 0 .. 255 */
function field(seed, cw, ch, w = W, h = H) {
	const gw = fdiv(w, cw) + 2, gh = fdiv(h, ch) + 2, lat = new Uint8Array(gw * gh);
	for (let i = 0; i < lat.length; i++) lat[i] = mix(seed, i) & 255;
	return (x, y) => {
		const gx = fdiv(x, cw), gy = fdiv(y, ch), tx = SMOOTH[fdiv((x - gx * cw) * 256, cw)], ty = SMOOTH[fdiv((y - gy * ch) * 256, ch)], i = gy * gw + gx;
		const a = lat[i], b = lat[i + 1], c = lat[i + gw], d = lat[i + gw + 1];
		const top = a * 256 + (b - a) * tx, bot = c * 256 + (d - c) * tx;
		return (top * 256 + (bot - top) * ty) >> 16;
	};
}
const line = (seed, cw, w = W) => { const f = field(seed, cw, 1, w, 1); return (x) => f(x, 0); };

export function makeWorld(seed) {
	seed >>>= 0;
	const S = streams(seed), tiles = new Uint16Array(W * H), walls = new Uint8Array(W * H), liq = new Uint8Array(W * H), surface = new Int16Array(W);
	const at = (x, y) => y * W + x, inb = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
	const kind = (x, y) => (inb(x, y) ? tiles[at(x, y)] & 255 : K.bedrock);
	const solid = (x, y) => KINDS[kind(x, y)].solid === 1;
	const open = (x, y) => inb(x, y) && tiles[at(x, y)] === 0 && liq[at(x, y)] === 0;
	const put = (x, y, k) => { if (inb(x, y)) tiles[at(x, y)] = k; };
	const w = { seed, gen: WORLD.GEN, w: W, h: H, tiles, walls, liquid: liq, surface, problems: [] };

	// ---------------------------------------------------------------- 1 + 2: regions, then the ground's line
	const lay = S('regions'), flip = lay.chance(1, 2), u = (x) => (flip ? W - 1 - x : x);
	const cuts = [0, 300 + lay.range(-40, 40), 680 + lay.range(-40, 40), 1180 + lay.range(-40, 40), W], names = ['mirewood', 'frostmere', 'greenreach', 'saltdunes'];
	const regionOfU = (ux) => (ux < cuts[1] ? 0 : ux < cuts[2] ? 1 : ux < cuts[3] ? 2 : 3);
	w.flip = flip ? 1 : 0;
	w.regions = names.map((key, i) => (flip ? { key, x0: W - cuts[i + 1], x1: W - cuts[i] } : { key, x0: cuts[i], x1: cuts[i + 1] })).sort((a, b) => a.x0 - b.x0);
	const spawnX = u(fdiv(cuts[2] + cuts[3], 2) + lay.range(-40, 40));
	// (how tall the hills are here: each region's own, blended over 40 columns at a border)
	const ampAt = (x) => {
		const ux = u(x), r = regionOfU(ux);
		let a = REGION_AMP[names[r]] * 256;
		for (const c of [cuts[1], cuts[2], cuts[3]]) { const d = ux - c; if (d >= -40 && d < 40) { const l = REGION_AMP[names[regionOfU(c - 1)]], rr = REGION_AMP[names[regionOfU(c)]]; a = l * 256 + fdiv((rr - l) * 256 * (d + 40), 80); } }
		return a;
	};
	{
		const n1 = line(mix(seed, 11), 64), n2 = line(mix(seed, 12), 24), n3 = line(mix(seed, 13), 9);
		for (let x = 0; x < W; x++) {
			const amp = ampAt(x), calm = Math.min(256, fdiv(Math.abs(x - spawnX) * 256, 48));   // (flat where you start)
			const hill = (n1(x) - 128) * 4 + (n2(x) - 128) + ((n3(x) - 128) >> 2);
			surface[x] = SURF + fdiv(fdiv(hill * amp, 256 * 256) * calm, 256);
		}
	}
	const regionAt = (x, y) => names[regionOfU(clamp(u(x) + ((wob(y) - 128) >> 3), 0, W - 1))];
	const wob = line(mix(seed, 14), 20, H);
	const ashTop = line(mix(seed, 15), 40), soilN = line(mix(seed, 16), 30);
	const ashAt = (x) => ASH + ((ashTop(x) - 128) >> 4);
	{
		const pocket = field(mix(seed, 17), 14, 10);
		for (let x = 0; x < W; x++) {
			const top = surface[x], soil = 7 + (soilN(x) >> 5), ashY = ashAt(x);
			for (let y = top; y < H; y++) {
				const d = y - top, r = regionAt(x, y), p = pocket(x, y);
				let k, wall;
				if (y >= H - 2) { k = K.bedrock; wall = WL.ash; }
				else if (y >= ashY) { k = p > 168 ? K.ash : K.cinder; wall = WL.ash; }
				else if (r === 'greenreach') { k = d === 0 ? K.grass : d < soil || (d < 60 && p > 178) ? K.dirt : K.stone; wall = d < soil ? WL.dirt : WL.stone; }
				else if (r === 'saltdunes') { k = d < soil + 6 ? K.sand : d < soil + 34 || p > 190 ? K.sandstone : K.stone; wall = d < soil + 34 ? WL.sandstone : WL.stone; }
				else if (r === 'frostmere') { k = d < 3 ? K.snow : d < soil ? K.dirt : p > 176 && d < 150 ? K.ice : K.stone; wall = d < soil ? WL.dirt : d < 150 ? WL.ice : WL.stone; }
				else { k = d === 0 ? K.miregrass : d < soil + 8 || (d < 110 && p > 160) ? K.mud : K.stone; wall = d < 110 ? WL.mud : WL.stone; }
				tiles[at(x, y)] = k;
				if (d >= 2) walls[at(x, y)] = wall;
			}
		}
	}
	const spawn = { x: spawnX, y: surface[spawnX] - 1 };
	w.spawn = spawn;

	// ---------------------------------------------------------------- the Withering: one patch, well away from the start
	{
		const r = S('wither'), side = r.chance(1, 2) ? 1 : -1;
		let cx = spawnX + side * r.range(260, 420);
		if (cx < 120 || cx > W - 120) cx = spawnX - side * r.range(260, 420);
		const half = 62, deep = 118;
		for (let x = cx - half; x <= cx + half; x++) {
			const dx = x - cx, reach = fdiv(deep * (half * half - dx * dx), half * half);
			for (let y = surface[x]; y < surface[x] + reach && y < H - 2; y++) { const k = kind(x, y); tiles[at(x, y)] = KINDS[k].soil ? K.witherturf : K.witherstone; walls[at(x, y)] = y - surface[x] >= 2 ? WL.wither : 0; }
		}
		w.wither = { x0: cx - half, x1: cx + half, cx, hearts: [], core: null };
	}

	// ---------------------------------------------------------------- 3: caves
	{
		const a = field(mix(seed, 21), 44, 26), b = field(mix(seed, 22), 13, 10), big = field(mix(seed, 23), 90, 46), blob = field(mix(seed, 24), 26, 15), keep = (x, y) => tiles[at(x, y)] === K.bedrock;
		for (let x = 0; x < W; x++) {
			const top = surface[x], ashY = ashAt(x);
			for (let y = top + 9; y < H - 3; y++) {
				if (keep(x, y) || tiles[at(x, y)] === 0) continue;
				const d = y - top, ridge = Math.abs(a(x, y) - 128) + (Math.abs(b(x, y) - 128) >> 2);
				const thr = y >= ashY ? 15 : d < 40 ? 8 : 12, hollow = d > 24 && blob(x, y) + (b(x, y) >> 3) > 222;
				if (ridge < thr || hollow || (d > 70 && big(x, y) + (b(x, y) >> 2) > (y >= ashY - 12 ? 205 : 232))) tiles[at(x, y)] = 0;
			}
		}
		// worms: tunnels that wander down from the surface, the ways in
		const r = S('worms');
		for (let n = 0; n < 16; n++) {
			let x = r.range(40, W - 40);
			if (Math.abs(x - spawnX) < 40 || (x > w.wither.x0 - 10 && x < w.wither.x1 + 10)) continue;
			let px = x * 256, py = (surface[x] - 1) * 256, ang = 64 + r.range(-20, 20);
			const steps = r.range(140, 320), rad = r.range(1, 2);
			for (let i = 0; i < steps; i++) {
				ang = clamp(ang + r.range(-9, 9), 14, 114);   // (always somewhat downwards)
				px += cos(ang); py += sin(ang);
				const cx = px >> 8, cy = py >> 8;
				if (cy >= H - 6 || cx < 4 || cx >= W - 4) break;
				for (let dy = -rad; dy <= rad; dy++) for (let dx = -rad; dx <= rad; dx++) if (dx * dx + dy * dy <= rad * rad + 1 && !keep(cx + dx, cy + dy)) put(cx + dx, cy + dy, 0);
			}
		}
	}

	// ---------------------------------------------------------------- 4: liquids
	// A pool: the open cells joined to a point that lie at or below its row. Kept only if it is closed (small enough).
	const pool = (x0, y0, what, cap) => {
		if (!open(x0, y0)) return 0;
		const seen = new Set([at(x0, y0)]), q = [at(x0, y0)];
		for (let i = 0; i < q.length; i++) {
			const c = q[i], x = c % W, y = (c - x) / W;
			for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1]]) { const nx = x + dx, ny = y + dy; if (!open(nx, ny) || seen.has(at(nx, ny))) continue; seen.add(at(nx, ny)); q.push(at(nx, ny)); if (q.length > cap) return 0; }
		}
		for (const c of q) liq[c] = liquid(what);
		return q.length;
	};
	/** A pool on a cave's floor near a point: it stands `deep` rows over the floor found below it. */
	const puddle = (x, y, what, cap, deep) => { let n = 0; while (n < 14 && open(x, y + 1)) { y++; n++; } if (!open(x, y) || open(x, y + 1)) return 0; while (deep > 0 && open(x, y - 1)) { y--; deep--; } return pool(x, y, what, cap); };
	/** Not over the Withering: a column moved out to its nearer side. */
	const away = (x, m) => (x > w.wither.x0 - m && x < w.wither.x1 + m ? (x < w.wither.cx ? w.wither.x0 - m : w.wither.x1 + m) : x);
	/** A bowl dug into the ground and filled to one below its rim. -> { x, y, w } */
	const bowl = (near, half, deep, what, ice) => {
		let rim = 0, cx = near;
		for (let x = near - 30; x <= near + 30; x++) if (x > half + 8 && x < W - half - 8 && surface[x] > surface[cx]) cx = x;   // (in a dip, not on a hill)
		for (let x = cx - half - 3; x <= cx + half + 3; x++) rim = Math.max(rim, surface[x]);
		for (let x = cx - half - 3; x <= cx + half + 3; x++) {
			const dx = Math.abs(x - cx), was = kind(x, surface[x]), top = KINDS[was].solid ? was : K.dirt, under = top === K.grass ? K.dirt : top === K.miregrass ? K.mud : top, bed = dx > half ? rim : rim + 1 + fdiv(deep * (half * half - dx * dx), half * half);
			for (let y = Math.min(surface[x], rim) - 14; y < bed; y++) { put(x, y, 0); liq[at(x, y)] = 0; walls[at(x, y)] = 0; }
			for (let y = bed; y <= bed + 3; y++) if (!solid(x, y)) put(x, y, under);   // (a bed with no hole in it)
			if (dx <= half) for (let y = rim + 1; y < bed; y++) { if (ice && y === rim + 1) put(x, y, K.ice); else liq[at(x, y)] = liquid(what); }
			if (bed === rim) put(x, bed, top);
			surface[x] = bed;
		}
		return { x: cx, y: rim + 1, w: half * 2 + 1 };
	};
	{
		const r = S('liquids'), green = w.regions.find((g) => g.key === 'greenreach'), frost = w.regions.find((g) => g.key === 'frostmere');
		const side = spawnX - green.x0 > green.x1 - spawnX ? -1 : 1;
		w.lake = bowl(clamp(spawnX + side * r.range(80, 130), green.x0 + 30, green.x1 - 30), r.range(14, 20), r.range(5, 8), WATER, false);
		w.frozen = [bowl(away(frost.x0 + r.range(50, 110), 30), r.range(12, 18), 6, WATER, true), bowl(away(frost.x1 - r.range(50, 110), 30), r.range(10, 15), 5, WATER, true)];
		let water = 0, magma = 0, sap = 0;
		for (let n = 0; n < 1200 && water < 22; n++) { const x = r.range(8, W - 8), y = r.range(surface[x] + 45, ASH - 30); if (regionAt(x, y) !== 'saltdunes' && puddle(x, y, WATER, 420, r.range(1, 4)) > 12) water++; }
		for (let n = 0; n < 500 && magma < 16; n++) { const x = r.range(8, W - 8), y = r.range(ASH + 8, H - 6); if (puddle(x, y, MAGMA, 900, r.range(1, 5)) > 20) magma++; }
		const mire = w.regions.find((g) => g.key === 'mirewood');
		for (let n = 0; n < 300 && sap < 5; n++) { const x = r.range(mire.x0 + 8, mire.x1 - 8), y = r.range(surface[x] + 20, surface[x] + 110); if (puddle(x, y, HONEYSAP, 140, r.range(0, 2)) > 6) sap++; }
		w.pools = { water, magma, sap };
	}

	// ---------------------------------------------------------------- 5: structures
	const chests = [];
	/** A hollow box of old brick, its inside open and walled behind. */
	const box = (x0, y0, bw, bh) => {
		for (let y = y0; y < y0 + bh; y++) for (let x = x0; x < x0 + bw; x++) {
			if (!inb(x, y)) continue;
			const edge = x === x0 || x === x0 + bw - 1 || y === y0 || y === y0 + bh - 1;
			tiles[at(x, y)] = edge ? K.brick : 0; liq[at(x, y)] = 0; walls[at(x, y)] = WL.brick;
		}
	};
	const chest = (x, y, table) => { put(x, y, K.chest); chests.push({ x, y, table }); };
	{
		const r = S('hearts'), cx = w.wither.cx;
		// its hearts sit in small hollows; the Heart's own chamber is the deepest
		const room = (x0, y0, rw, rh) => { for (let y = y0; y < y0 + rh; y++) for (let x = x0; x < x0 + rw; x++) { put(x, y, 0); liq[at(x, y)] = 0; } for (let x = x0 - 1; x <= x0 + rw; x++) put(x, y0 + rh, K.witherstone); };
		const hearts = [];
		for (let i = 0; i < 3; i++) {
			const hx = cx + (i - 1) * 30 + r.range(-6, 6), hy = surface[hx] + 26 + i * 8 + r.range(0, 8);
			room(hx - 3, hy - 3, 7, 4); put(hx, hy, K.heart); hearts.push({ x: hx, y: hy });
		}
		const ky = surface[cx] + 84;
		room(cx - 12, ky - 9, 25, 10);
		w.wither.hearts = hearts; w.wither.core = { x: cx, y: ky - 1 };
	}
	{
		const r = S('structures');
		// sky isles: a lens of cloud under turf, a small house, a chest
		const n = r.range(3, 5), slots = r.shuffle([0, 1, 2, 3, 4, 5, 6]).slice(0, n).sort((a, b) => a - b);
		w.isles = slots.map((slot) => {
			let cx = 120 + slot * 260 + r.range(-50, 50);
			if (Math.abs(cx - spawnX) < 70) cx += cx < spawnX ? -80 : 80;
			const half = r.range(13, 19), y0 = r.range(42, 78);
			for (let dx = -half; dx <= half; dx++) {
				const thick = 2 + fdiv(6 * (half * half - dx * dx), half * half);
				for (let d = 0; d < thick; d++) put(cx + dx, y0 + d, d === 0 ? K.grass : d === 1 ? K.dirt : K.cloud);
			}
			box(cx - 4, y0 - 6, 9, 7);
			for (let x = cx - 4; x <= cx + 4; x++) put(x, y0, K.brick);
			for (let y = y0 - 3; y < y0; y++) put(cx + 4, y, 0);   // the doorway
			chest(cx - 2, y0 - 1, 'sky');
			return { x: cx, y: y0, w: half * 2 + 1 };
		});
		// buried ruins in the Saltdunes
		const salt = w.regions.find((g) => g.key === 'saltdunes'), frost = w.regions.find((g) => g.key === 'frostmere');
		w.ruins = [];
		for (let i = 0; i < 5; i++) {
			const x0 = clamp(away(salt.x0 + 20 + fdiv((salt.x1 - salt.x0 - 60) * i, 5) + r.range(0, 40), 16), 8, W - 24), y0 = surface[x0] + r.range(10, 44);
			box(x0, y0, 13, 7); for (let y = y0 + 3; y < y0 + 6; y++) put(i % 2 ? x0 : x0 + 12, y, 0);
			chest(x0 + 6, y0 + 5, 'ruin'); w.ruins.push({ x: x0, y: y0 });
		}
		// the sunken tower in Frostmere: floors of boards down to a cell at its foot
		{
			const x0 = away(fdiv(frost.x0 + frost.x1, 2) + r.range(-40, 40), 16), y0 = surface[x0] + 8, floors = 6;
			box(x0, y0, 11, floors * 6 + 1);
			for (let f = 1; f < floors; f++) for (let x = x0 + 1; x < x0 + 10; x++) put(x, y0 + f * 6, x === x0 + (f % 2 ? 2 : 8) ? 0 : K.platform);
			for (let y = y0 - 8; y <= y0; y++) for (let x = x0 + 4; x <= x0 + 6; x++) { put(x, y, 0); liq[at(x, y)] = 0; }   // a shaft down into it
			const cy = y0 + floors * 6 - 1;
			chest(x0 + 2, cy, 'tower');
			w.tower = { x: x0, y: y0, w: 11, h: floors * 6 + 1, cell: { x: x0 + 8, y: cy } };
		}
		// the Wyrm's lair: a long hall at the bottom of the world
		{
			const lw = 130, lh = 20, x0 = r.range(160, W - 160 - lw), y0 = H - 4 - lh;
			for (let y = y0; y < y0 + lh; y++) for (let x = x0; x < x0 + lw; x++) { put(x, y, 0); liq[at(x, y)] = 0; }
			for (let x = x0 - 2; x < x0 + lw + 2; x++) { put(x, y0 + lh, K.cinder); put(x, y0 + lh + 1, K.cinder); }
			for (let y = y0; y < y0 + lh; y++) for (const x of [x0 - 1, x0 - 2, x0 + lw, x0 + lw + 1]) { if (y < y0 + lh - 5) put(x, y, K.cinder); liq[at(x, y)] = 0; }
			w.lair = { x: x0, y: y0, w: lw, h: lh };
		}
		// ruined towers in the Ashen Depths
		w.ashTowers = [];
		for (let i = 0; i < 3; i++) {
			let x0 = 80 + fdiv((W - 200) * i, 3) + r.range(0, 380);
			if (x0 + 9 > w.lair.x - 4 && x0 < w.lair.x + w.lair.w + 4) x0 = w.lair.x + (x0 < w.lair.x + (w.lair.w >> 1) ? -16 : w.lair.w + 8);
			const y0 = r.range(ASH + 6, H - 26);
			box(x0, y0, 9, 14);
			for (let k = 0; k < 9; k++) { const hx = x0 + r.int(9), hy = y0 + r.int(10); if (hx === x0 || hx === x0 + 8 || hy === y0) put(hx, hy, 0); }   // broken
			for (let x = x0 + 1; x < x0 + 8; x++) put(x, y0 + 7, x === x0 + 4 ? 0 : K.platform);
			chest(x0 + 2, y0 + 12, 'ash'); w.ashTowers.push({ x: x0, y: y0 });
		}
	}

	// ---------------------------------------------------------------- 6: ore
	const counts = { copperleaf: 0, ironbark: 0, emberite: 0, crystal: 0 };
	{
		const r = S('ore'), host = (k) => k === K.stone || k === K.dirt || k === K.sandstone || k === K.mud || k === K.ice;
		const vein = (k, n, y0, y1, ok) => {
			for (let i = 0; i < n; i++) {
				let x = r.range(4, W - 5), y = r.range(y0(x), y1);
				for (let s = r.range(5, 14); s > 0; s--) {
					if (inb(x, y) && ok(tiles[at(x, y)])) { tiles[at(x, y)] = k; counts[KINDS[k].key]++; }
					const d = r.int(4); x += d === 0 ? 1 : d === 1 ? -1 : 0; y += d === 2 ? 1 : d === 3 ? -1 : 0;
				}
			}
		};
		vein(K.copperleaf, 420, (x) => surface[x] + 4, SURF + 170, host);
		vein(K.ironbark, 360, (x) => surface[x] + 70, ASH - 6, host);
		vein(K.emberite, 170, () => ASH + 4, H - 4, (k) => k === K.cinder || k === K.ash);
		// the crystal grotto: one part of the Underdeep where the rock at the caves' edges is crystal
		const gx = r.range(120, W - 120), gy = r.range(SURF + 150, ASH - 60);
		for (let dy = -9; dy <= 9; dy++) for (let dx = -28; dx <= 28; dx++) if (dx * dx * 81 + dy * dy * 784 <= 81 * 784 && kind(gx + dx, gy + dy) !== K.bedrock && kind(gx + dx, gy + dy) !== K.heart && kind(gx + dx, gy + dy) !== K.brick) { put(gx + dx, gy + dy, 0); }
		for (let y = gy - 26; y <= gy + 26; y++) for (let x = gx - 44; x <= gx + 44; x++) {
			if (!inb(x, y) || tiles[at(x, y)] !== K.stone || !r.chance(1, 3)) continue;
			if (open(x, y - 1) || open(x, y + 1) || open(x - 1, y) || open(x + 1, y)) { tiles[at(x, y)] = K.crystal; counts.crystal++; }
		}
		w.grotto = { x: gx, y: gy };
	}
	w.counts = counts;
	// (what the building and the grotto opened: liquid that a wall no longer holds is gone, and what stood on it with it)
	{
		const free = (x, y) => inb(x, y) && !liq[at(x, y)] && KINDS[tiles[at(x, y)] & 255].solid !== 1;
		const q = [];
		for (let i = 0; i < liq.length; i++) if (liq[i] && KINDS[tiles[i] & 255].solid === 1) liq[i] = 0;   // (a wall built through a pool)
		for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (liq[at(x, y)] && (free(x + 1, y) || free(x - 1, y) || free(x, y + 1))) q.push(at(x, y));
		for (let i = 0; i < q.length; i++) {
			const c = q[i]; if (!liq[c]) continue;
			liq[c] = 0;
			const x = c % W, y = (c - x) / W;
			for (const [dx, dy] of [[1, 0], [-1, 0], [0, -1]]) if (inb(x + dx, y + dy) && liq[at(x + dx, y + dy)]) q.push(at(x + dx, y + dy));
		}
	}

	// ---------------------------------------------------------------- 7: finds: chests in caves, life shards, mana stars
	{
		const r = S('finds'), floor = (x, y) => open(x, y) && open(x, y - 1) && walls[at(x, y)] !== WL.brick && kind(x, y + 1) !== K.chest && KINDS[kind(x, y + 1)].solid === 1 && kind(x, y + 1) !== K.bedrock;
		const scatter = (n, y0, y1, each) => { let got = 0; for (let t = 0; t < n * 400 && got < n; t++) { const x = r.range(6, W - 7), y = r.range(Math.max(y0, surface[x] + 12), y1); if (floor(x, y) && Math.abs(x - spawnX) > 20) { each(x, y); got++; } } return got; };
		scatter(26, SURF + 20, SURF + 150, (x, y) => chest(x, y, 'cave'));
		scatter(22, SURF + 150, ASH - 4, (x, y) => chest(x, y, 'deep'));
		scatter(8, ASH + 4, H - 5, (x, y) => chest(x, y, 'ash'));
		w.shards = []; w.stars = [];
		scatter(14, SURF + 40, ASH - 4, (x, y) => { put(x, y, K.shard); w.shards.push({ x, y }); });
		scatter(8, SURF + 60, ASH - 4, (x, y) => { put(x, y, K.star); w.stars.push({ x, y }); });
		for (const isle of w.isles) { put(isle.x + 2, isle.y - 1, K.star); w.stars.push({ x: isle.x + 2, y: isle.y - 1 }); }
	}
	w.chests = chests;

	// ---------------------------------------------------------------- 8: plants, and the soft edges of the hills
	{
		const r = S('plants');
		for (let x = 1; x < W - 1; x++) while (surface[x] > 1 && solid(x, surface[x] - 1)) surface[x]--;
		for (let x = 0; x < W; x++) while (surface[x] < H - 3 && !solid(x, surface[x])) surface[x]++;   // (a worm's mouth, a bowl)
		let last = -9;
		for (let x = 6; x < W - 6; x++) {
			const y = surface[x], top = kind(x, y), clear = (h) => { for (let d = 1; d <= h; d++) for (let dx = -1; dx <= 1; dx++) if (tiles[at(x + dx, y - d)] !== 0 || liq[at(x + dx, y - d)]) return false; return true; };
			if (Math.abs(x - spawnX) < 5 || liq[at(x, y - 1)]) continue;
			const tree = top === K.grass ? [9, 5, 10] : top === K.miregrass ? [3, 9, 16] : top === K.snow ? [13, 6, 11] : top === K.witherturf ? [16, 4, 7] : null;
			if (tree && x - last >= (top === K.miregrass ? 2 : 3) && r.chance(1, tree[0])) {
				const h = r.range(tree[1], tree[2]);
				if (!clear(h + 3)) continue;
				for (let d = 1; d <= h; d++) put(x, y - d, K.log);
				if (top !== K.witherturf) for (let dy = -3; dy <= 1; dy++) for (let dx = -3; dx <= 3; dx++) if (dx * dx + dy * dy * 2 <= 10 && tiles[at(x + dx, y - h + dy)] === 0) put(x + dx, y - h + dy, K.leaves);
				last = x;
			} else if (top === K.sand && x - last >= 4 && r.chance(1, 18) && clear(5)) { for (let d = r.range(2, 4); d >= 1; d--) put(x, y - d, K.cactus); last = x; }
		}
		// vines under the Mirewood's leaves and cave roofs
		const mire = w.regions.find((g) => g.key === 'mirewood');
		for (let x = mire.x0 + 2; x < mire.x1 - 2; x++) for (let y = 30; y < surface[x] + 110; y++) {
			const up = kind(x, y - 1);
			if (tiles[at(x, y)] === 0 && !liq[at(x, y)] && (up === K.leaves || up === K.mud) && r.chance(1, 5)) for (let d = 0, n = r.range(2, 7); d < n && tiles[at(x, y + d)] === 0 && !liq[at(x, y + d)]; d++) put(x, y + d, K.vine);
		}
		// the start: open air to stand in
		for (let d = 1; d <= 4; d++) for (let dx = -1; dx <= 1; dx++) put(spawnX + dx, surface[spawnX] - d, 0);
		spawn.y = surface[spawnX] - 1;
		// a step of one in soft ground becomes a slope: it lies on the lower ground and leans on the higher
		const full = (x, y) => { const c = tiles[at(x, y)]; return c < 256 && KINDS[c].solid === 1; }, soft = (x, y) => full(x, y) && KINDS[tiles[at(x, y)]].soil === 1, empty = (x, y) => tiles[at(x, y)] === 0 && !liq[at(x, y)];
		for (let x = 2; x < W - 2; x++) {
			const y = surface[x];
			if (y < 4 || Math.abs(x - spawnX) < 3 || !soft(x, y) || !empty(x, y - 1) || !empty(x, y - 2)) continue;
			const right = soft(x + 1, y - 1) && empty(x + 1, y - 2), left = soft(x - 1, y - 1) && empty(x - 1, y - 2);
			if (right !== left) put(x, y - 1, cell(tiles[at(x, y)], right ? SLOPE_R : SLOPE_L));
		}
	}
	// ---------------------------------------------------------------- 8b: herbs (after the hills are shaped: they move nothing else)
	{
		const r = S('herbs'), HERB = { [K.grass]: [K.sunpetal, 16], [K.sand]: [K.dunebloom, 22], [K.snow]: [K.frostcap, 16], [K.miregrass]: [K.mirebell, 12] };
		w.herbs = 0;
		for (let x = 6; x < W - 6; x++) {
			const y = surface[x], h = HERB[tiles[at(x, y)]];   // (a whole block of that ground: not a slope)
			if (h && Math.abs(x - spawnX) > 3 && open(x, y - 1) && r.chance(1, h[1])) { put(x, y - 1, h[0]); w.herbs++; }
		}
		const under = (n, y0, y1, k) => { for (let t = 0, got = 0; t < n * 300 && got < n; t++) { const x = r.range(6, W - 7), y = r.range(Math.max(y0, surface[x] + 12), y1), g = tiles[at(x, y + 1)]; if (open(x, y) && open(x, y - 1) && g < 256 && KINDS[g].solid === 1 && walls[at(x, y)] !== WL.brick) { put(x, y, k); got++; w.herbs++; } } };
		under(150, SURF + 20, ASH - 6, K.glowmoss);
		under(60, ASH + 4, H - 5, K.emberroot);
	}
	w.regionAt = (x) => names[regionOfU(u(clamp(x, 0, W - 1)))];

	// ---------------------------------------------------------------- 9: the check
	w.reach = reach(w);
	w.problems = check(w);
	return w;
}

/**
 * Where moonsilver shows up once the Bramble Hart is beaten (plan section 3): veins in the Underdeep's stone, from
 * the seed's own 'moonsilver' stream, read off the world as it was made. -> the cells (y * W + x), sorted
 * The generator does not put them in: a saved world is its seed and what changed, and this is laid over the seed's
 * world by the engine (and laid over again on every load), so it costs a save nothing.
 */
function veins(w, name, count, top) {
	const r = streams(w.seed)(name), cells = new Set();
	for (let i = 0; i < count; i++) {
		let x = r.range(4, W - 5), y = r.range(w.surface[x] + top, ASH - 8);
		for (let n = r.range(4, 9); n > 0; n--) {
			if (x > 2 && x < W - 3 && y > 2 && y < H - 3 && w.tiles[y * W + x] === K.stone) cells.add(y * W + x);
			const d = r.int(4); x += d === 0 ? 1 : d === 1 ? -1 : 0; y += d === 2 ? 1 : d === 3 ? -1 : 0;
		}
	}
	return Int32Array.from([...cells].sort((a, b) => a - b));
}
export function moonsilverCells(w) { return w.moon || (w.moon = veins(w, 'moonsilver', 300, 60)); }
/** Where dawnstone shows once the world has turned (the Ashen Wyrm slain): the same way, from its own stream. */
export function dawnstoneCells(w) { return w.dawn || (w.dawn = veins(w, 'dawnstone', 180, 30)); }

/** What part of the world a row is: 'sky' | 'surface' | 'underdeep' | 'ashen'. */
export function layerAt(w, x, y) {
	const top = w.surface[clamp(x, 0, w.w - 1)];
	return y < top - 30 ? 'sky' : y < top + 45 ? 'surface' : y < WORLD.ASH ? 'underdeep' : 'ashen';
}

/**
 * The best pick each goal asks: from the start, moving through any cell, the way whose hardest rock is softest.
 * -> { hearts, core, lair, tower } (0 = the starting pick is enough; 9 = no pick gets there)
 */
function reach(w) {
	const need = new Uint8Array(W * H).fill(255), buckets = Array.from({ length: 10 }, () => []);
	const start = w.spawn.y * W + w.spawn.x;
	need[start] = 0; buckets[0].push(start);
	for (let t = 0; t < 10; t++) {
		const q = buckets[t];
		for (let i = 0; i < q.length; i++) {
			const c = q[i];
			if (need[c] !== t) continue;
			const x = c % W, y = (c - x) / W;
			for (let d = 0; d < 4; d++) {
				const nx = x + (d === 0 ? 1 : d === 1 ? -1 : 0), ny = y + (d === 2 ? 1 : d === 3 ? -1 : 0);
				if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
				const n = ny * W + nx, k = KINDS[w.tiles[n] & 255], cost = Math.max(t, k.thing ? 0 : k.tier);
				if (cost < need[n] && cost <= 9) { need[n] = cost; buckets[cost].push(n); }
			}
		}
	}
	const at = (p) => need[p.y * W + p.x];
	return { hearts: Math.max(...w.wither.hearts.map(at)), core: at(w.wither.core), lair: at({ x: w.lair.x + 4, y: w.lair.y + 4 }), tower: at(w.tower.cell) };
}

/** The check pass: what is wrong with this world ([] = nothing). */
function check(w) {
	const bad = [], t = (x, y) => w.tiles[y * W + x] & 255, s = w.spawn;
	if (w.regionAt(s.x) !== 'greenreach') bad.push('the start is not in the Greenreach');
	if (!KINDS[t(s.x, s.y + 1)].solid || t(s.x, s.y) !== 0 || t(s.x, s.y - 1) !== 0 || t(s.x, s.y - 2) !== 0) bad.push('no room to stand at the start');
	if (w.liquid[s.y * W + s.x]) bad.push('the start is under water');
	if (Math.min(Math.abs(w.wither.x0 - s.x), Math.abs(w.wither.x1 - s.x)) < WORLD.SAFE || (s.x >= w.wither.x0 && s.x <= w.wither.x1)) bad.push('the Withering is at the start');
	if (w.wither.hearts.length !== 3 || w.wither.hearts.some((h) => t(h.x, h.y) !== K.heart)) bad.push('the Withering has lost a heart');
	if (w.counts.copperleaf < 900) bad.push('too little copperleaf: ' + w.counts.copperleaf);
	if (w.counts.ironbark < 700) bad.push('too little ironbark: ' + w.counts.ironbark);
	if (w.counts.emberite < 300) bad.push('too little emberite: ' + w.counts.emberite);
	if (w.isles.length < 3 || w.isles.length > 5) bad.push('sky isles: ' + w.isles.length);
	if (w.shards.length < 10) bad.push('too few life shards: ' + w.shards.length);
	if (w.stars.length < 9) bad.push('too few mana stars: ' + w.stars.length);
	if (w.chests.length < 40 || w.chests.some((c) => t(c.x, c.y) !== K.chest)) bad.push('chests: ' + w.chests.length);
	if (w.pools.water < 6 || w.pools.magma < 4) bad.push('too few pools: ' + JSON.stringify(w.pools));
	if (!w.liquid[w.lake.y * W + w.lake.x]) bad.push('the lake is dry');
	if (w.reach.hearts > 1 || w.reach.core > 1) bad.push('the Withering\'s hearts ask too good a pick: ' + w.reach.hearts);
	if (w.reach.lair > 2) bad.push('the Wyrm\'s lair asks too good a pick: ' + w.reach.lair);
	if (w.reach.tower > 1) bad.push('the sunken tower asks too good a pick: ' + w.reach.tower);
	return bad;
}

/** A small picture of the world in text, one character for `step` tiles (for a test's failure, and for looking). */
export function sketch(w, step = 10) {
	const CH = { air: ' ', dirt: ':', grass: '"', stone: '#', sand: '.', sandstone: '%', snow: '*', ice: '=', mud: ';', miregrass: '"', witherturf: 'w', witherstone: 'W', ash: ',', cinder: '@', cloud: 'o', brick: 'B', bedrock: 'X' };
	const rows = [];
	for (let y = 0; y < w.h; y += step) { let row = ''; for (let x = 0; x < w.w; x += step) { const i = y * w.w + x, l = w.liquid[i]; row += l ? (l >> 4 === MAGMA ? '^' : '~') : CH[KINDS[w.tiles[i] & 255].key] || '+'; } rows.push(row); }
	return rows.join('\n');
}
