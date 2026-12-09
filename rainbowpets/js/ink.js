// ink.js — RAINBOW PETS, the paint. Owner, 2026-12-08: a "visual upgrade for particle effects / paint animations", the
// lively ink of a paint-fight game, in this game's own look. One transparent canvas over the page: paint is THROWN (a
// blob that gathers, then flies in an arc and trails drops), it SPLATS (a blot that spreads and soaks away, drops flung
// out and pulled down), two swatches CLASH (a wipe-out: both colors burst apart), and a win RAINS paint.
// Drawing only: nothing here is read by the rules, and a match plays the same with it off. It is off for a painter who
// asks for less motion (prefers-reduced-motion) and when the page is hidden. No pictures: every shape is drawn here.
const TAU = Math.PI * 2;
export const INK = Object.freeze({ MAX: 900, GRAVITY: 1500, DRAG: 0.9, BLOT_MS: 1500, DPR_MAX: 2 });

let cv = null, g = null, raf = 0, last = 0, W = 0, H = 0, dpr = 1;
const drops = [], blots = [], flights = [];
/** What has been drawn, for the tests (and for nothing else). */
export const inkStats = { bursts: 0, splats: 0, flights: 0, clashes: 0, rains: 0, live: () => drops.length + blots.length + flights.length, on: () => enabled() };

const still = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };
let forced = null;
/** inkSet(false) turns the paint off (a setting, the tests); inkSet(null) leaves it to the painter's system setting. */
export const inkSet = (v) => { forced = v; if (v === false) clear(); };
const enabled = () => (forced === null ? !still() : !!forced) && typeof document !== 'undefined' && !document.hidden;

function ensure() {
	if (cv && cv.isConnected) return true;
	if (typeof document === 'undefined') return false;
	cv = document.createElement('canvas'); cv.className = 'rp-ink'; cv.setAttribute('aria-hidden', 'true');
	Object.assign(cv.style, { position: 'fixed', inset: '0', width: '100vw', height: '100vh', pointerEvents: 'none', zIndex: '45' });
	document.body.appendChild(cv);
	g = cv.getContext('2d');
	size();
	addEventListener('resize', size);
	return !!g;
}
function size() {
	if (!cv) return;
	dpr = Math.min(INK.DPR_MAX, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight;
	cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
}
function clear() { drops.length = 0; blots.length = 0; flights.length = 0; if (g) g.clearRect(0, 0, cv.width, cv.height); cancelAnimationFrame(raf); raf = 0; }
function wake() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }

/** A seeded little random stream: the same splat looks the same each time it is asked for with the same seed. */
function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
let nth = 1;

/** The outline of a blot: a wobbly ring of `k` points round (0, 0), radius about 1. */
export function blotShape(seed, k = 14) {
	const r = rng(seed), pts = [];
	for (let i = 0; i < k; i++) { const a = (i / k) * TAU, reach = i % 2 ? 0.62 + r() * 0.2 : 0.95 + r() * 0.55; pts.push([Math.cos(a) * reach, Math.sin(a) * reach]); }
	return pts;
}
function drawBlot(pts, x, y, R, color, alpha) {
	g.globalAlpha = alpha; g.fillStyle = color;
	g.beginPath();
	const n = pts.length, mid = (i) => [(pts[i][0] + pts[(i + 1) % n][0]) / 2, (pts[i][1] + pts[(i + 1) % n][1]) / 2];
	const m0 = mid(n - 1); g.moveTo(x + m0[0] * R, y + m0[1] * R);
	for (let i = 0; i < n; i++) { const m = mid(i); g.quadraticCurveTo(x + pts[i][0] * R, y + pts[i][1] * R, x + m[0] * R, y + m[1] * R); }
	g.closePath(); g.fill();
}

/** Drops flung out from (x, y): n of them, as hard as `power` (1 is a paint, 2 a wipe-out). */
export function inkBurst(x, y, color, { n = 18, power = 1, up = 0.35 } = {}) {
	if (!enabled() || !ensure()) return;
	inkStats.bursts++;
	const r = rng(nth++ * 7919);
	for (let i = 0; i < n && drops.length < INK.MAX; i++) {
		const a = r() * TAU, v = (140 + r() * 420) * power;
		drops.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - v * up, r: 2.5 + r() * 6.5 * Math.sqrt(power), c: color, life: 0, ttl: 0.55 + r() * 0.75 });
	}
	wake();
}
/** A blot that lands at (x, y), spreads to about `R` px and soaks away; with its drops. */
export function inkSplat(x, y, color, R = 46, { drops: nd = 16, power = 1 } = {}) {
	if (!enabled() || !ensure()) return;
	inkStats.splats++;
	const seed = nth++ * 104729;
	blots.push({ x, y, R, c: color, pts: blotShape(seed), life: 0, ttl: INK.BLOT_MS / 1000 });
	// (a few small blots beside it: the spatter)
	const r = rng(seed + 3);
	for (let i = 0; i < 4; i++) { const a = r() * TAU, d = R * (0.9 + r() * 0.9); blots.push({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, R: R * (0.12 + r() * 0.16), c: color, pts: blotShape(seed + 11 * (i + 1), 9), life: 0, ttl: INK.BLOT_MS / 1000 * (0.7 + r() * 0.3) }); }
	inkStats.bursts--; inkBurst(x, y, color, { n: nd, power });
}
/** Two swatches that clash (a wipe-out): both colors burst apart from (x, y). */
export function inkClash(x, y, c1, c2, R = 60) {
	if (!enabled() || !ensure()) return;
	inkStats.clashes++;
	inkStats.splats -= 2;
	inkSplat(x - R * 0.25, y, c1, R, { drops: 22, power: 1.7 }); inkSplat(x + R * 0.25, y, c2, R, { drops: 22, power: 1.7 });
}
/**
 * Paint thrown from `from` to `to` ({ x, y }) over `ms`: it gathers at the thrower (dripping) for most of the time, then
 * flies in an arc and trails drops. It does not splat when it gets there: what came of the throw is shown by the table
 * (it may have been stopped). -> a function that ends it early.
 */
export function inkFly(from, to, color, ms = 4000) {
	if (!enabled() || !ensure()) return () => {};
	inkStats.flights++;
	const f = { from, to, c: color, life: 0, ttl: Math.max(0.2, ms / 1000), seed: nth++ * 31337, dripT: 0, trailT: 0 };
	flights.push(f); wake();
	return () => { const i = flights.indexOf(f); if (i >= 0) flights.splice(i, 1); };
}
/** A win: paint rains down the whole page, in these colors. */
export function inkRain(colors, n = 140) {
	if (!enabled() || !ensure() || !colors.length) return;
	inkStats.rains++;
	const r = rng(nth++ * 2221);
	for (let i = 0; i < n && drops.length < INK.MAX; i++) drops.push({ x: r() * W, y: -20 - r() * H * 0.6, vx: (r() - 0.5) * 120, vy: 200 + r() * 500, r: 3 + r() * 8, c: colors[i % colors.length], life: 0, ttl: 1.6 + r() * 1.4, rain: true });
	wake();
}
/** Where a flight's blob is at t (0..1 of its time): held over the thrower till WIND, then along an arc. */
export const INK_WIND = 0.72;
export function flightAt(f, t) {
	if (t <= INK_WIND) return { x: f.from.x, y: f.from.y - 26 - Math.sin(t * 9) * 4, k: 0.55 + 0.45 * (t / INK_WIND), flying: false };
	const u = (t - INK_WIND) / (1 - INK_WIND), e = u * u * (3 - 2 * u), lift = Math.max(60, Math.hypot(f.to.x - f.from.x, f.to.y - f.from.y) * 0.35);
	return { x: f.from.x + (f.to.x - f.from.x) * e, y: (f.from.y - 26) + (f.to.y - (f.from.y - 26)) * e - Math.sin(e * Math.PI) * lift, k: 1, flying: true };
}

function tick(now) {
	raf = 0;
	if (!cv || !g) return;
	const dt = Math.min(0.05, (now - last) / 1000); last = now;
	g.setTransform(dpr, 0, 0, dpr, 0, 0);
	g.clearRect(0, 0, W, H);
	if (!enabled()) { clear(); return; }
	// blots: spread fast, then soak away
	for (let i = blots.length - 1; i >= 0; i--) {
		const b = blots[i]; b.life += dt;
		const t = b.life / b.ttl; if (t >= 1) { blots.splice(i, 1); continue; }
		const grow = 1 - Math.pow(1 - Math.min(1, t * 5), 3), fade = t < 0.45 ? 0.9 : 0.9 * (1 - (t - 0.45) / 0.55);
		drawBlot(b.pts, b.x, b.y + t * 10, b.R * (0.25 + 0.75 * grow), b.c, Math.max(0, fade));
	}
	// flights: the blob, and what drips and trails from it
	for (let i = flights.length - 1; i >= 0; i--) {
		const f = flights[i]; f.life += dt;
		const t = f.life / f.ttl; if (t >= 1) { flights.splice(i, 1); continue; }
		const p = flightAt(f, t), R = 15 * p.k;
		drawBlot(blotShape(f.seed + Math.floor(f.life * 9), 10), p.x, p.y, R, f.c, 0.95);
		g.globalAlpha = 0.35; g.fillStyle = '#fff'; g.beginPath(); g.arc(p.x - R * 0.3, p.y - R * 0.3, R * 0.28, 0, TAU); g.fill();
		const every = p.flying ? 0.018 : 0.22; f.dripT += dt;
		while (f.dripT > every && drops.length < INK.MAX) { f.dripT -= every; const r = rng(f.seed + Math.floor(f.life * 997)); drops.push({ x: p.x + (r() - 0.5) * R, y: p.y + R * 0.5, vx: (r() - 0.5) * (p.flying ? 90 : 20), vy: p.flying ? -40 + r() * 80 : 30, r: 2 + r() * (p.flying ? 5 : 3), c: f.c, life: 0, ttl: 0.4 + r() * 0.5 }); }
	}
	// drops: flung, pulled down, shrinking
	for (let i = drops.length - 1; i >= 0; i--) {
		const d = drops[i]; d.life += dt;
		if (d.life >= d.ttl || d.y > H + 30) { drops.splice(i, 1); continue; }
		if (!d.rain) { d.vx *= Math.pow(INK.DRAG, dt * 10); d.vy += INK.GRAVITY * dt; } else d.vy += INK.GRAVITY * 0.15 * dt;
		d.x += d.vx * dt; d.y += d.vy * dt;
		const k = 1 - d.life / d.ttl, rr = d.r * (0.35 + 0.65 * k), stretch = Math.min(2.2, 1 + Math.hypot(d.vx, d.vy) / 900);
		g.globalAlpha = Math.min(1, 0.25 + k); g.fillStyle = d.c;
		g.beginPath(); g.ellipse(d.x, d.y, rr, rr * stretch, Math.atan2(d.vy, d.vx) - Math.PI / 2, 0, TAU); g.fill();
	}
	g.globalAlpha = 1;
	if (drops.length || blots.length || flights.length) raf = requestAnimationFrame(tick);
}
