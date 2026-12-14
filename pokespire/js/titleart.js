// pokespire/js/titleart.js — P4: THE NAME, IN PIXEL LETTERING OF ITS OWN (Plans/POKESPIRE_POLISH_PLAN.md; owner,
// 2026-12-14: "Start building P4"). The title was a line of the page's font. Here it is drawn: nine letters cut by
// hand on a 7 by 9 grid (an alphabet of this game's own; only the letters it needs), stepping up to the middle like a
// spire, in three bands of gold over a dark edge and a hard shadow, with a shine that crosses it in held steps and
// then rests. Pure but for startTitle(), which is the only part that touches a canvas's clock. View only.

/** The letters this name needs: 9 rows each, '#' a pixel. */
export const GLYPHS = Object.freeze({
	P: ['######.', '##...##', '##...##', '##...##', '######.', '##.....', '##.....', '##.....', '##.....'],
	O: ['.#####.', '##...##', '##...##', '##...##', '##...##', '##...##', '##...##', '##...##', '.#####.'],
	K: ['##...##', '##..##.', '##.##..', '####...', '###....', '####...', '##.##..', '##..##.', '##...##'],
	E: ['#######', '##.....', '##.....', '##.....', '#####..', '##.....', '##.....', '##.....', '#######'],
	S: ['.######', '##.....', '##.....', '##.....', '.#####.', '.....##', '.....##', '.....##', '######.'],
	I: ['######', '..##..', '..##..', '..##..', '..##..', '..##..', '..##..', '..##..', '######'],
	R: ['######.', '##...##', '##...##', '##...##', '######.', '####...', '##.##..', '##..##.', '##...##'],
});
export const TITLE = 'POKESPIRE';
const PAD = 2, ROWS = 9, RISE = 4, SHADOW = 3;
/** How long one pass of the shine and its rest are, in frames, and how fast the frames go. */
export const SHINE = Object.freeze({ fps: 12, cross: 26, loop: 84 });

/**
 * The name as a grid: { w, h, cells: [{ x, y, row }] } where row is the pixel's row in its own letter (0 at its top),
 * which is what its band of gold goes by. Each letter stands a pixel higher than the one outside it: a spire.
 */
export function titleGrid(text = TITLE) {
	const cells = [], n = text.length;
	let x = PAD;
	for (let i = 0; i < n; i++) {
		const G = GLYPHS[text[i]];
		if (!G) { x += 4; continue; }
		const up = Math.min(RISE, Math.min(i, n - 1 - i)), y0 = PAD + RISE - up;
		for (let r = 0; r < ROWS; r++) for (let c = 0; c < G[r].length; c++) if (G[r][c] === '#') cells.push({ x: x + c, y: y0 + r, row: r, i });
		x += G[0].length + 2;   // (two pixels between letters: their dark edges meet but do not run together)
	}
	return { w: x - 2 + PAD, h: PAD + RISE + ROWS + SHADOW + 1, cells };
}

const GOLD = ['#fff6c8', '#ffe27a', '#ffe27a', '#ffc83a', '#ffc83a', '#ffae2a', '#f8921e', '#f8921e', '#e0700f'];
const EDGE = '#2a1408', SHADE = 'rgba(0, 0, 0, .5)', LIGHT = '#ffffff';

/** Where the shine is on this frame: the x of its leading pixel at the top row (it leans), or null while it rests. */
export function shineAt(frame, w) {
	const f = ((frame % SHINE.loop) + SHINE.loop) % SHINE.loop;
	if (f >= SHINE.cross) return null;
	return Math.round(-6 + (f / (SHINE.cross - 1)) * (w + 16));
}

/** Paint the name on a 2D context sized titleGrid().w by .h. frame < 0 paints it at rest (no shine). */
export function paintTitle(g, frame = -1, grid = titleGrid()) {
	g.clearRect(0, 0, grid.w, grid.h);
	const on = new Set(grid.cells.map((c) => c.x + ',' + c.y));
	// (a hard shadow a step below, then a dark edge all round, then the gold)
	g.fillStyle = SHADE;
	for (const c of grid.cells) g.fillRect(c.x - 1, c.y + SHADOW - 1, 3, 2);
	g.fillStyle = EDGE;
	for (const c of grid.cells) g.fillRect(c.x - 1, c.y - 1, 3, 3);
	for (const c of grid.cells) { g.fillStyle = GOLD[c.row]; g.fillRect(c.x, c.y, 1, 1); }
	// (a lit left edge on every stroke: a pixel with nothing gold on its left)
	g.fillStyle = 'rgba(255, 255, 255, .45)';
	for (const c of grid.cells) if (!on.has((c.x - 1) + ',' + c.y) && c.row < 6) g.fillRect(c.x, c.y, 1, 1);
	const sx = frame < 0 ? null : shineAt(frame, grid.w);
	let lit = 0;
	if (sx != null) {
		g.fillStyle = LIGHT;
		for (const c of grid.cells) { const d = c.x - (sx - c.y); if (d === 0 || d === 1 || d === 4) { g.fillRect(c.x, c.y, 1, 1); lit++; } }
	}
	return { lit, shine: sx };
}

/**
 * Keep a title canvas alive: its shine crosses, rests, and crosses again. still() true holds it at rest (the Still
 * setting, or a player who asked for less motion). It stops by itself when its canvas leaves the page.
 * Returns { stats(): { frame, ticks, lit, w, h } }.
 */
export function startTitle(canvas, still = () => false) {
	const grid = titleGrid(), S = { frame: 0, ticks: 0, lit: 0, w: grid.w, h: grid.h, still: false };
	canvas.width = grid.w; canvas.height = grid.h;
	const g = canvas.getContext('2d');
	paintTitle(g, -1, grid);
	const id = setInterval(() => {
		if (!canvas.isConnected) { clearInterval(id); return; }
		S.still = !!still();
		if (S.still) { if (S.lit) { paintTitle(g, -1, grid); S.lit = 0; } return; }
		S.frame++;
		const resting = shineAt(S.frame, grid.w) == null;
		if (resting && !S.lit) return;   // (asleep between passes: nothing is painted)
		S.lit = paintTitle(g, S.frame, grid).lit; S.ticks++;
		if (resting) S.lit = 0;
	}, Math.round(1000 / SHINE.fps));
	return { stats: () => ({ ...S }) };
}
