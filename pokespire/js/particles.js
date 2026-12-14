// pokespire/js/particles.js — G4: EFFECTS THAT LAND (Plans/POKESPIRE_GRAPHICS_PLAN.md; owner, 2026-12-14: "Start
// building G4"). A drawn effect layer over the arena: when a move lands, bits of its TYPE burst from the Pokemon it hit
// (embers rise, drops fall, sparks dart, leaves flutter...), the spot is lit in the type's colour, and a heavy hit
// stops the whole arena on one bright frame.
//
// Two halves:
//   - PURE: KITS (what each of the 18 types throws), burstOf (the particles of one hit, from a seed, so the same hit
//     looks the same on the page, for a spectator and in a test) and stepAll (one tick of their flight). No DOM.
//   - THE LAYER: one small canvas laid over the arena and shown at a whole multiple (its pixels are the sprites'
//     pixels), ticking 30 times a second with held frames, and asleep whenever nothing is in the air.
// View only: nothing here reads or changes a fight.

/** Ticks a second: effects move in held frames, as the Pokemon do (G1). */
export const TICKS = 30;
/** The most particles in the air at once; a burst that would pass it is thinned, oldest first. */
export const MAX_PARTICLES = 360;
/** One canvas pixel is this many of the stage's design pixels (the sprites are drawn at 2). */
export const PIXEL = 2;

// A kit: cols (dark to light, 3 of them), light (the glow on the spot), shape, n (particles at weight 1), speed (canvas
// pixels a tick), up (how much of the throw goes upward, 0 to 1), grav (added to vy each tick: under 0 rises), drag
// (kept of the speed each tick), life (ticks), sway (sideways flutter), size (pixels).
const kit = (cols, light, shape, n, speed, up, grav, drag, life, sway = 0, size = 2) => Object.freeze({ cols: Object.freeze(cols), light, shape, n, speed, up, grav, drag, life, sway, size });
export const KITS = Object.freeze({
	Normal: kit(['#8a8868', '#d8d4b0', '#ffffff'], '#fffbe0', 'puff', 10, 2.2, 0.4, 0.02, 0.9, 14, 0, 3),
	Fire: kit(['#c83018', '#f08030', '#ffe060'], '#ffb347', 'ember', 16, 2.0, 0.8, -0.1, 0.94, 22, 0.5, 2),
	Water: kit(['#2860c0', '#58a0f0', '#c8e8ff'], '#8fc7ff', 'drop', 16, 3.0, 0.75, 0.3, 0.98, 20, 0, 2),
	Grass: kit(['#2a7a30', '#68c048', '#c8f090'], '#b8f080', 'leaf', 12, 2.2, 0.6, 0.05, 0.93, 26, 0.9, 3),
	Electric: kit(['#c8a010', '#f8d830', '#ffffff'], '#fff7a0', 'spark', 18, 4.6, 0.5, 0, 0.82, 9, 0, 3),
	Ice: kit(['#58a8c8', '#a8e0f0', '#ffffff'], '#d8f6ff', 'shard', 14, 3.2, 0.55, 0.14, 0.92, 18, 0, 3),
	Fighting: kit(['#a02820', '#f06040', '#ffffff'], '#ffd0b0', 'star', 12, 4.0, 0.5, 0, 0.84, 10, 0, 3),
	Poison: kit(['#6a2878', '#b050c0', '#e8a8f0'], '#d890e8', 'ring', 10, 1.2, 0.9, -0.07, 0.95, 26, 0.4, 3),
	Ground: kit(['#8a6830', '#d8b060', '#f0dca0'], '#f0d890', 'chunk', 14, 2.8, 0.7, 0.34, 0.97, 18, 0, 3),
	Flying: kit(['#7890c8', '#b8c8f0', '#ffffff'], '#e0e8ff', 'streak', 12, 4.2, 0.2, -0.02, 0.9, 12, 0.3, 4),
	Psychic: kit(['#c83878', '#f870a8', '#ffd0e8'], '#ffb0d8', 'ring', 12, 2.0, 0.5, 0, 0.9, 20, 1.2, 3),
	Bug: kit(['#687818', '#a8c020', '#e0f080'], '#d8f070', 'mote', 18, 2.4, 0.5, 0, 0.9, 16, 1.4, 1),
	Rock: kit(['#6a5a38', '#b0985a', '#e0d0a0'], '#e0cc98', 'chunk', 10, 3.0, 0.8, 0.42, 0.98, 18, 0, 4),
	Ghost: kit(['#483878', '#7058a8', '#c0b0f0'], '#a898e8', 'wisp', 10, 1.0, 0.9, -0.06, 0.96, 28, 0.7, 3),
	Dragon: kit(['#4030c0', '#7058f8', '#c8b8ff'], '#a890ff', 'spark', 14, 4.0, 0.5, 0, 0.88, 14, 0, 4),
	Dark: kit(['#18141c', '#584858', '#c83848'], '#906070', 'shard', 14, 3.4, 0.45, 0.1, 0.9, 14, 0, 3),
	Steel: kit(['#787890', '#b8b8d0', '#ffffff'], '#e8e8f8', 'spark', 14, 4.2, 0.6, 0.24, 0.9, 12, 0, 2),
	Fairy: kit(['#d868a0', '#f8a8d0', '#ffffff'], '#ffd0ec', 'star', 12, 1.8, 0.7, -0.04, 0.93, 24, 0.6, 3),
});
export const kitOf = (type) => (Object.prototype.hasOwnProperty.call(KITS, type) ? KITS[type] : KITS.Normal);

/** A seeded stream of numbers in [0, 1): the same seed, the same burst. */
export function rngOf(seed) {
	let h = 2166136261;
	for (const ch of String(seed == null ? '' : seed)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
	let a = h >>> 0;
	return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** How a hit's weight (0 a scratch .. 3 half its HP: G1) scales its burst: [particles, speed, glow radius, stop ticks]. */
export const WEIGHT = Object.freeze([[0.5, 0.8, 10, 0], [1, 1, 14, 0], [1.6, 1.2, 20, 2], [2.4, 1.45, 28, 3]]);

/**
 * The particles of one hit, around (0, 0). type: the move's type; weight: 0 to 3; seed: anything (the card, the unit,
 * the round); dir: 1 when the blow came from the left (the bits fly on to the right), -1 from the right.
 * Each: { x, y, vx, vy, life, age, col, shape, size, grav, drag, sway, ph }.
 */
export function burstOf(type, weight = 1, seed = '', dir = 1) {
	const K = kitOf(type), w = WEIGHT[Math.max(0, Math.min(3, weight | 0))], r = rngOf(type + '|' + weight + '|' + seed + '|' + dir);
	const n = Math.max(3, Math.round(K.n * w[0])), out = [];
	for (let i = 0; i < n; i++) {
		// (thrown in a fan that opens on from the blow: never back toward where it came from)
		const a = (r() - 0.5) * Math.PI * (0.5 + r() * 0.45), sp = K.speed * w[1] * (0.45 + r() * 0.75);
		const vx = Math.cos(a) * sp * (dir < 0 ? -1 : 1) * (0.55 + 0.45 * r()), vy = Math.sin(a) * sp * (1 - K.up) - K.up * sp * (0.4 + 0.6 * r());
		out.push({ x: (r() - 0.5) * 8, y: (r() - 0.5) * 8, vx, vy, life: Math.max(4, Math.round(K.life * (0.6 + 0.6 * r()))), age: 0, col: K.cols[Math.min(2, (r() * 3) | 0)], shape: K.shape, size: K.size, grav: K.grav, drag: K.drag, sway: K.sway, ph: r() * 6.283 });
	}
	return out;
}

/** One tick of flight: moves every particle, ages it, and returns the ones still alive (a new list). */
export function stepAll(list) {
	const out = [];
	for (const p of list) {
		const age = p.age + 1;
		if (age >= p.life) continue;
		const vx = p.vx * p.drag, vy = p.vy * p.drag + p.grav;
		out.push({ ...p, age, vx, vy, x: p.x + vx + (p.sway ? Math.sin(p.ph + age * 0.55) * p.sway : 0), y: p.y + vy });
	}
	return out;
}

/** How solid a particle is drawn at this point of its life: 1, then 0.66, then 0.33 (stepped, never a smooth fade). */
export const alphaOf = (p) => (p.age < p.life * 0.5 ? 1 : p.age < p.life * 0.8 ? 0.66 : 0.33);

/** The pixels of a shape, as [dx, dy] offsets from the particle (drawn as squares of the canvas's own pixels). */
export const SHAPES = Object.freeze({
	puff: [[0, 0], [1, 0], [0, 1], [1, 1], [-1, 0], [0, -1]],
	ember: [[0, 0], [0, -1]],
	drop: [[0, 0], [0, 1], [0, -1], [1, 0]],
	leaf: [[0, 0], [1, 0], [1, -1], [2, -1]],
	spark: [[0, 0], [1, -1], [2, -2]],
	shard: [[0, 0], [0, 1], [1, 2], [1, 3]],
	star: [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]],
	ring: [[0, 0], [1, 0], [2, 0], [0, 1], [2, 1], [0, 2], [1, 2], [2, 2]],
	chunk: [[0, 0], [1, 0], [0, 1], [1, 1], [2, 1]],
	streak: [[0, 0], [1, 0], [2, 0], [3, 0]],
	mote: [[0, 0]],
	wisp: [[0, 0], [0, 1], [1, 1], [1, 2], [0, 3]],
});

// ---------------------------------------------------------------- the layer (the page's half)
/**
 * The canvas over the arena. attach(arena) moves it into the arena being shown (a fight's arena is rebuilt every
 * frame of its view; what is in the air stays in the air); hit({ type, weight, x, y, dir, seed }) lands a hit at a
 * point given as a share of the arena (0..1); stats() is what a test reads.
 */
export class FxLayer {
	constructor(doc = (typeof document !== 'undefined' ? document : null)) {
		this.doc = doc;
		this.canvas = doc ? doc.createElement('canvas') : null;
		if (this.canvas) { this.canvas.className = 'ps-fxcanvas'; this.canvas.setAttribute('aria-hidden', 'true'); }
		this.parts = []; this.glows = []; this.stop = null; this.raf = 0; this.last = 0; this.acc = 0; this.ticks = 0;
		this.log = [];   // (the last hits landed: [type, weight, particles, x, y]; the tests read it)
		this.still = false;
	}
	/** Reduce motion: nothing is thrown and nothing flashes (set by the page from the media query). */
	setStill(on) { this.still = !!on; if (this.still) { this.parts = []; this.glows = []; this.stop = null; this.draw(); } }
	attach(arena) {
		if (!this.canvas || !arena) return;
		const w = Math.max(8, Math.round(arena.clientWidth / PIXEL)), h = Math.max(8, Math.round(arena.clientHeight / PIXEL));   // (the box inside its border: what the canvas covers)
		if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; }
		if (this.canvas.parentNode !== arena) arena.appendChild(this.canvas);
		this.draw();
	}
	hit({ type, weight = 1, x = 0.5, y = 0.5, dir = 1, seed = '' }) {
		const wt = Math.max(0, Math.min(3, weight | 0));
		if (this.still || !this.canvas) { this.log.push([type, wt, 0, x, y]); if (this.log.length > 40) this.log.shift(); return 0; }
		const K = kitOf(type), w = WEIGHT[wt], cx = x * this.canvas.width, cy = y * this.canvas.height;
		const fresh = burstOf(type, wt, seed, dir).map((p) => ({ ...p, x: p.x + cx, y: p.y + cy }));
		this.parts = this.parts.concat(fresh);
		if (this.parts.length > MAX_PARTICLES) this.parts = this.parts.slice(this.parts.length - MAX_PARTICLES);
		this.glows.push({ x: cx, y: cy, r: w[2], col: K.light, age: 0, life: 7 });
		// (a heavy hit stops the arena on one bright frame: white for the heaviest, else the type's own light)
		if (w[3] > 0 && (!this.stop || this.stop.left < w[3])) this.stop = { col: wt >= 3 ? '#ffffff' : K.light, left: w[3], of: w[3] };
		this.log.push([type, wt, fresh.length, x, y]); if (this.log.length > 40) this.log.shift();
		this.wake();
		return fresh.length;
	}
	busy() { return this.parts.length > 0 || this.glows.length > 0 || !!this.stop; }
	tick() {
		this.ticks++;
		if (this.stop) { this.stop.left--; if (this.stop.left <= 0) this.stop = null; return; }   // (held: nothing moves on the stopped frame)
		this.parts = stepAll(this.parts);
		this.glows = this.glows.map((g) => ({ ...g, age: g.age + 1 })).filter((g) => g.age < g.life);
	}
	draw() {
		const c = this.canvas; if (!c || !c.getContext) return;
		const g = c.getContext('2d'); if (!g) return;
		g.clearRect(0, 0, c.width, c.height);
		for (const gl of this.glows) {
			// (the light on the spot: two flat discs, shrinking, never a soft gradient)
			const k = 1 - gl.age / gl.life;
			g.fillStyle = gl.col; g.globalAlpha = 0.22; g.beginPath(); g.arc(Math.round(gl.x), Math.round(gl.y), Math.max(1, Math.round(gl.r * (0.6 + 0.4 * k))), 0, 6.2832); g.fill();
			g.globalAlpha = 0.3; g.beginPath(); g.arc(Math.round(gl.x), Math.round(gl.y), Math.max(1, Math.round(gl.r * 0.5 * k)), 0, 6.2832); g.fill();
		}
		for (const p of this.parts) {
			g.globalAlpha = alphaOf(p); g.fillStyle = p.col;
			const s = p.size > 2 ? 2 : 1, px = Math.round(p.x), py = Math.round(p.y);
			for (const [dx, dy] of SHAPES[p.shape] || SHAPES.mote) g.fillRect(px + dx * s, py + dy * s, s, s);
		}
		if (this.stop) { g.globalAlpha = this.stop.left === this.stop.of ? 0.6 : 0.3; g.fillStyle = this.stop.col; g.fillRect(0, 0, c.width, c.height); }
		g.globalAlpha = 1;
	}
	/** Runs while anything is in the air; asleep (no timer at all) the rest of the time. */
	wake() {
		if (this.raf || typeof requestAnimationFrame !== 'function') return;
		this.last = 0; this.acc = 0;
		const loop = (t) => {
			this.raf = 0;
			if (!this.last) this.last = t;
			this.acc += Math.min(200, t - this.last); this.last = t;
			const dt = 1000 / TICKS; let moved = false;
			while (this.acc >= dt) { this.acc -= dt; this.tick(); moved = true; }
			if (moved) this.draw();
			if (this.busy()) this.raf = requestAnimationFrame(loop); else this.draw();
		};
		this.raf = requestAnimationFrame(loop);
	}
	stats() { return { parts: this.parts.length, glows: this.glows.length, stop: this.stop ? this.stop.left : 0, running: !!this.raf, ticks: this.ticks, w: this.canvas ? this.canvas.width : 0, h: this.canvas ? this.canvas.height : 0, log: this.log.slice(), still: this.still }; }
}
