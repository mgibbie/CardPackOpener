// site/plat/grid.js — a tile grid in chunks, for the platformers.
//
// A cell is a whole number 0 .. 65535 (the game decides what the bits mean). The grid is cut into square chunks
// (32 x 32 by default) that are only made when something is written to them, so a huge mostly-untouched world costs
// little, and a save holds only the chunks that exist.
//
//   const g = new Grid(160, 128, { fill: 0, outside: 1 });
//   g.get(x, y)            a cell; `outside` for a place off the grid (a level's unbreakable border)
//   g.set(x, y, v)         writes; returns false off the grid
//   g.ver(cx, cy)          a counter that goes up whenever chunk (cx, cy) may LOOK different: a cell in it changed, or
//                          a cell on the edge of the chunk next to it (tile art reads its neighbours). The renderer
//                          (canvas.js) and the light (light.js) redo a chunk only when its counter moved.
//   g.snapshot()           plain JSON (run-length coded), g2 = Grid.restore(json)
//   g.hash()               a uint32 of the whole content
//   Grid.from(w, h, cells) a grid holding a flat array of w * h cells (a generated world)
//   g.chunkSnap(i) / g.chunkLoad(i, rle)   one chunk as [value, count, ...]: a big world saves only the chunks that changed
import { fdiv } from './fixed.js';

export class Grid {
	constructor(w, h, opts = {}) {
		this.w = w; this.h = h;
		this.cs = opts.chunk || 32;
		this.fill = opts.fill || 0;
		this.outside = opts.outside === undefined ? this.fill : opts.outside;
		this.cw = Math.ceil(w / this.cs); this.ch = Math.ceil(h / this.cs);
		this.chunks = new Array(this.cw * this.ch).fill(null);
		this.vers = new Uint32Array(this.cw * this.ch);
		this.changes = 0;   // every write that changed a cell (a cheap "did anything move" for callers)
	}
	inb(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h; }
	get(x, y) {
		if (x < 0 || y < 0 || x >= this.w || y >= this.h) return this.outside;
		const cs = this.cs, c = this.chunks[fdiv(y, cs) * this.cw + fdiv(x, cs)];
		return c ? c[(y % cs) * cs + (x % cs)] : this.fill;
	}
	set(x, y, v) {
		if (x < 0 || y < 0 || x >= this.w || y >= this.h) return false;
		const cs = this.cs, cx = fdiv(x, cs), cy = fdiv(y, cs), ci = cy * this.cw + cx, lx = x % cs, ly = y % cs;
		let c = this.chunks[ci];
		if (!c) {
			if (v === this.fill) return true;
			c = this.chunks[ci] = new Uint16Array(cs * cs);
			if (this.fill) c.fill(this.fill);
		}
		const i = ly * cs + lx;
		if (c[i] === v) return true;
		c[i] = v; this.changes++;
		this.vers[ci]++;
		// a cell on a chunk's edge is drawn into its neighbour's art too
		const L = lx === 0 && cx > 0, R = lx === cs - 1 && cx < this.cw - 1, U = ly === 0 && cy > 0, D = ly === cs - 1 && cy < this.ch - 1;
		if (L) this.vers[ci - 1]++;
		if (R) this.vers[ci + 1]++;
		if (U) this.vers[ci - this.cw]++;
		if (D) this.vers[ci + this.cw]++;
		if (L && U) this.vers[ci - this.cw - 1]++;
		if (R && U) this.vers[ci - this.cw + 1]++;
		if (L && D) this.vers[ci + this.cw - 1]++;
		if (R && D) this.vers[ci + this.cw + 1]++;
		return true;
	}
	ver(cx, cy) { return cx < 0 || cy < 0 || cx >= this.cw || cy >= this.ch ? 0 : this.vers[cy * this.cw + cx]; }
	/** Writes v to every cell of a rectangle (clipped to the grid). */
	rect(x0, y0, w, h, v) {
		for (let y = Math.max(0, y0); y < Math.min(this.h, y0 + h); y++) for (let x = Math.max(0, x0); x < Math.min(this.w, x0 + w); x++) this.set(x, y, v);
	}
	/** How many cells hold a value the test accepts (a test or a generator's count). */
	count(test) {
		let n = 0;
		for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (test(this.get(x, y))) n++;
		return n;
	}
	/** Plain JSON: the sizes and, per chunk that exists, its cells as [value, count, value, count, ...]. */
	snapshot() {
		const chunks = {};
		this.chunks.forEach((c, i) => {
			if (!c) return;
			const rle = [];
			let v = c[0], n = 1;
			for (let k = 1; k < c.length; k++) { if (c[k] === v) n++; else { rle.push(v, n); v = c[k]; n = 1; } }
			rle.push(v, n);
			if (rle.length === 2 && rle[0] === this.fill) return;   // written, then emptied again
			chunks[i] = rle;
		});
		return { w: this.w, h: this.h, chunk: this.cs, fill: this.fill, outside: this.outside, chunks };
	}
	static restore(s) {
		const g = new Grid(s.w, s.h, { chunk: s.chunk, fill: s.fill, outside: s.outside });
		for (const k of Object.keys(s.chunks || {})) {
			const c = new Uint16Array(g.cs * g.cs), rle = s.chunks[k];
			let at = 0;
			for (let i = 0; i < rle.length; i += 2) { c.fill(rle[i], at, at + rle[i + 1]); at += rle[i + 1]; }
			if (at !== c.length) throw new Error('grid: chunk ' + k + ' holds ' + at + ' cells, not ' + c.length);
			g.chunks[+k] = c; g.vers[+k] = 1;
		}
		return g;
	}
	/** A grid holding a flat array of w * h cells, row by row (every chunk made at once). */
	static from(w, h, cells, opts = {}) {
		const g = new Grid(w, h, opts), cs = g.cs;
		for (let cy = 0; cy < g.ch; cy++) for (let cx = 0; cx < g.cw; cx++) {
			const c = new Uint16Array(cs * cs), rows = Math.min(cs, h - cy * cs), cols = Math.min(cs, w - cx * cs);
			if (g.fill && (rows < cs || cols < cs)) c.fill(g.fill);
			for (let ly = 0; ly < rows; ly++) { const from = (cy * cs + ly) * w + cx * cs; for (let lx = 0; lx < cols; lx++) c[ly * cs + lx] = cells[from + lx]; }
			g.chunks[cy * g.cw + cx] = c; g.vers[cy * g.cw + cx] = 1;
		}
		return g;
	}
	/** One chunk's cells as [value, count, value, count, ...] (a chunk never written: all `fill`). */
	chunkSnap(i) {
		const c = this.chunks[i], n = this.cs * this.cs;
		if (!c) return [this.fill, n];
		const rle = [];
		let v = c[0], k = 1;
		for (let j = 1; j < n; j++) { if (c[j] === v) k++; else { rle.push(v, k); v = c[j]; k = 1; } }
		rle.push(v, k);
		return rle;
	}
	/** Puts back what chunkSnap() gave. */
	chunkLoad(i, rle) {
		const n = this.cs * this.cs;
		let at = 0;
		for (let j = 1; j < rle.length; j += 2) at += rle[j];
		if (at !== n) throw new Error('grid: chunk ' + i + ' holds ' + at + ' cells, not ' + n);   // (checked before a cell is touched)
		const c = this.chunks[i] || (this.chunks[i] = new Uint16Array(n));
		at = 0;
		for (let j = 0; j < rle.length; j += 2) { c.fill(rle[j], at, at + rle[j + 1]); at += rle[j + 1]; }
		this.vers[i]++; this.changes++;
	}
	/** A uint32 of the content (the same for two grids with the same cells, however their chunks came to exist). */
	hash() {
		let h = 0x811c9dc5;
		const n = this.cs * this.cs;
		for (let i = 0; i < this.chunks.length; i++) {
			const c = this.chunks[i];
			for (let k = 0; k < n; k++) { const v = c ? c[k] : this.fill; h ^= v & 255; h = Math.imul(h, 0x01000193); h ^= v >>> 8; h = Math.imul(h, 0x01000193); }
		}
		return h >>> 0;
	}
}
