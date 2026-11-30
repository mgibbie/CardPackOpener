// site/plat/light.js — flood-fill light over a tile grid, for the platformers' dark places.
//
// Light is for DRAWING: how bright each tile of the view is. It spreads from sources tile to tile, losing `fall` per
// open tile and `wallFall` per solid one, so it goes round corners, dies in rock, and the face of a wall next to a
// lit space is lit. Whole numbers only (a game may also ask "is this tile lit" in its rules).
//
//   const L = new LightMap(viewTilesW, viewTilesH);
//   L.compute(x0, y0, isSolid, sources, opts)
//       (x0, y0)    the tile at the map's top left
//       isSolid     (x, y) => true for a tile that blocks light
//       sources     [{ x, y, level }]  tiles; level up to 255. Sources outside the map still light it if in reach.
//       opts        { fall: 16, wallFall: 64, ambient: 0 }
//   L.at(x, y)      0 .. 255 at a WORLD tile (0 outside the map)
export class LightMap {
	constructor(w, h) { this.w = w; this.h = h; this.x0 = 0; this.y0 = 0; this.v = new Uint8Array(w * h); this._q = []; }
	at(x, y) {
		const lx = x - this.x0, ly = y - this.y0;
		return lx < 0 || ly < 0 || lx >= this.w || ly >= this.h ? 0 : this.v[ly * this.w + lx];
	}
	compute(x0, y0, isSolid, sources, opts = {}) {
		const fall = opts.fall || 16, wallFall = opts.wallFall || 64, ambient = opts.ambient || 0;
		const w = this.w, h = this.h, v = this.v;
		this.x0 = x0; this.y0 = y0;
		v.fill(ambient);
		// buckets by level, brightest first: each tile is settled once, at its brightest
		const buckets = this._q;
		for (let i = 0; i < 256; i++) { if (buckets[i]) buckets[i].length = 0; else buckets[i] = []; }
		let top = 0;
		const put = (lx, ly, level) => {
			if (lx < 0 || ly < 0 || lx >= w || ly >= h || level <= v[ly * w + lx]) return;
			v[ly * w + lx] = level; buckets[level].push(ly * w + lx);
			if (level > top) top = level;
		};
		for (const s of sources) {
			let level = Math.min(255, s.level | 0), lx = s.x - x0, ly = s.y - y0;
			// a source off the map: walk it to the nearest tile of the map, paying the open-tile cost for the distance
			const dx = lx < 0 ? -lx : lx >= w ? lx - (w - 1) : 0, dy = ly < 0 ? -ly : ly >= h ? ly - (h - 1) : 0;
			if (dx || dy) { level -= (dx + dy) * fall; lx = Math.max(0, Math.min(w - 1, lx)); ly = Math.max(0, Math.min(h - 1, ly)); }
			if (level > 0) put(lx, ly, level);
		}
		for (let level = top; level > 0; level--) {
			const b = buckets[level];
			for (let k = 0; k < b.length; k++) {
				const i = b[k];
				if (v[i] !== level) continue;   // settled brighter since
				const lx = i % w, ly = (i - lx) / w;
				const next = level - (isSolid(lx + x0, ly + y0) ? wallFall : fall);
				if (next <= 0) continue;
				put(lx - 1, ly, next); put(lx + 1, ly, next); put(lx, ly - 1, next); put(lx, ly + 1, next);
			}
		}
		return this;
	}
}
