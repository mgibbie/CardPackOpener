// site/plat/canvas.js — the renderer core the platformers share: tiles drawn once per chunk and kept.
//
// Drawing every tile every frame is the slow way. A ChunkCache keeps one small canvas per grid chunk, redraws it only
// when the grid says that chunk may look different (Grid.ver), and each frame just copies the few chunks in view.
// The game supplies the look: `drawChunk(ctx, grid, tx0, ty0, tx1, ty1, tile)` paints tiles tx0..tx1-1, ty0..ty1-1
// into a context whose (0, 0) is tile (tx0, ty0)'s corner. (It may read the neighbouring tiles outside that range:
// the grid bumps a chunk's version when a tile on its neighbour's edge changes.)
//
//   const cache = new ChunkCache({ grid, tile: 16, drawChunk });
//   cache.draw(ctx, camX, camY, viewW, viewH)     camX / camY: the view's top-left, in pixels (whole numbers)
//   cache.clear()                                 the look itself changed (a new palette): redraw everything
//
// And a camera helper: follow() eases a view towards a point and keeps it inside the level.
const makeCanvasDefault = (w, h) => {
	if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h);
	const c = document.createElement('canvas'); c.width = w; c.height = h; return c;
};

export class ChunkCache {
	constructor({ grid, tile, drawChunk, makeCanvas, max, perFrame }) {
		this.grid = grid; this.tile = tile; this.drawChunk = drawChunk;
		this.makeCanvas = makeCanvas || makeCanvasDefault;
		this.max = max || 64;             // chunks kept; the ones drawn longest ago go first
		this.perFrame = perFrame || 4;    // stale chunks redrawn per frame (a big explosion is spread over a few frames)...
		this.cache = new Map();           // chunk index -> { canvas, ctx, ver, used }
		this.frame = 0; this.redraws = 0;
	}
	clear() { for (const e of this.cache.values()) e.ver = -1; }
	draw(ctx, camX, camY, viewW, viewH) {
		const g = this.grid, cpx = g.cs * this.tile;
		const cx0 = Math.max(0, Math.floor(camX / cpx)), cy0 = Math.max(0, Math.floor(camY / cpx));
		const cx1 = Math.min(g.cw - 1, Math.floor((camX + viewW - 1) / cpx)), cy1 = Math.min(g.ch - 1, Math.floor((camY + viewH - 1) / cpx));
		this.frame++;
		let budget = this.perFrame;
		for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) {
			const i = cy * g.cw + cx, ver = g.ver(cx, cy);
			let e = this.cache.get(i);
			if (!e) {
				const canvas = this.makeCanvas(cpx, cpx);
				e = { canvas, ctx: canvas.getContext('2d'), ver: -1, used: 0 };
				this.cache.set(i, e);
			}
			// ...but a chunk never drawn at all is always drawn now: a hole in the level is worse than a slow frame
			if (e.ver !== ver && (e.ver === -1 || budget > 0)) {
				if (e.ver !== -1) budget--;
				e.ctx.clearRect(0, 0, cpx, cpx);
				const tx0 = cx * g.cs, ty0 = cy * g.cs;
				this.drawChunk(e.ctx, g, tx0, ty0, Math.min(g.w, tx0 + g.cs), Math.min(g.h, ty0 + g.cs), this.tile);
				e.ver = ver; this.redraws++;
			}
			e.used = this.frame;
			ctx.drawImage(e.canvas, cx * cpx - camX, cy * cpx - camY);
		}
		if (this.cache.size > this.max) {
			const old = [...this.cache.entries()].sort((a, b) => a[1].used - b[1].used);
			for (let k = 0; k < old.length && this.cache.size > this.max; k++) if (old[k][1].used !== this.frame) this.cache.delete(old[k][0]);
		}
	}
}

/**
 * A view's next top-left corner (pixels): it moves a share of the way to centre on (targetX, targetY), and stays
 * inside a level of levelW x levelH pixels (a level smaller than the view is centred).
 *   ease: 1 = jump there, 8 = an eighth of the way each frame.
 */
export function follow(cam, targetX, targetY, viewW, viewH, levelW, levelH, ease = 1) {
	const fit = (want, view, level) => (level <= view ? Math.floor((level - view) / 2) : Math.max(0, Math.min(level - view, want)));
	const wantX = fit(targetX - Math.floor(viewW / 2), viewW, levelW), wantY = fit(targetY - Math.floor(viewH / 2), viewH, levelH);
	const step = (from, to) => { const d = to - from; return ease <= 1 || Math.abs(d) < 1 ? to : from + (Math.abs(d) < ease ? Math.sign(d) : Math.trunc(d / ease)); };
	return { x: step(cam.x, wantX), y: step(cam.y, wantY) };
}
