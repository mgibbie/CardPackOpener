// rainbowpets/js/editions.js — a card's FINISH drawn as Balatro's editions, with Micatro's own shaders (the owner, 2026-12-21:
// "Do Foil, Holo, & Polychrome based on the Micatro game"). collection.js FINISHES: 0 Plain, 1 Foil, 2 Holo, 3 Polychrome.
//
//   attach(el, url, f)   draws the card image `url` in finish f over `el` (a card face, or a Pet's drawing on the table): a
//                        canvas laid over it, redrawn through the edition's passes while it is on the page and in view
//   EDITION[f]           the edition's name ('foil' ...), as Micatro calls it
//
// ONE WebGL canvas (Micatro's way: micatro/js/ui/gl.js CardFX) renders every card in turn, and each card's own 2d canvas
// keeps the result. The passes, the clock (seconds) and the `fx` uniform are Micatro's: foil and holo over the plain
// card, polychrome alone. Without WebGL (or while its context is lost) nothing is drawn over the card, and the page's CSS
// (css/finishes.css .rp-fin-<f>) gives the finish its look instead.
import { VS, PRE, FX, compile, quad } from '../../micatro/js/ui/edition_shaders.js';

export const EDITION = Object.freeze([null, 'foil', 'holo', 'polychrome']);
const PASSES = { foil: ['plain', 'foil'], holo: ['plain', 'holo'], polychrome: ['polychrome'] };
/** The size a card is rendered at (a Rainbow Pets card is 716 x 1000), and the frames a second it is redrawn at. */
export const RW = 214, RH = 300, FPS = 24;

let G = null;   // { canvas, gl, progs, ok }
function glr() {
	if (G) return G;
	G = { ok: false };
	try {
		const c = document.createElement('canvas'); c.width = RW; c.height = RH;
		const gl = c.getContext('webgl', { premultipliedAlpha: false, alpha: true, antialias: false, preserveDrawingBuffer: true });
		if (!gl) return G;
		const setup = () => {
			G.progs = {};
			for (const k of ['plain', 'foil', 'holo', 'polychrome']) G.progs[k] = compile(gl, VS, PRE + FX[k]);
			quad(gl);
			gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
			G.tex = new WeakMap(); G.ok = true;
		};
		c.addEventListener('webglcontextlost', (e) => { e.preventDefault(); G.ok = false; for (const it of items) it.drawn = false; });
		c.addEventListener('webglcontextrestored', () => { try { setup(); } catch (e) { G.ok = false; } });
		Object.assign(G, { canvas: c, gl });
		setup();
	} catch (e) { G.ok = false; }
	return G;
}
/** Can the shaders draw now? (No: no WebGL, or its context lost: the CSS look stands.) */
export const usable = () => { const g = glr(); return !!g.ok && !(g.gl.isContextLost && g.gl.isContextLost()); };

const items = new Set();
let raf = 0, last = 0, seen = null;
/** Draws `url` in finish f over `el`. -> the item (or null: Plain, or nothing to draw it with). */
export function attach(el, url, f) {
	if (!el || !url || !EDITION[f] || typeof document === 'undefined') return null;
	for (const it of items) if (it.el === el) { items.delete(it); it.dst.remove(); }
	const dst = document.createElement('canvas');
	dst.className = 'rp-ed'; dst.width = RW; dst.height = RH; dst.setAttribute('aria-hidden', 'true');
	el.appendChild(dst);   // (el is marked data-ed once the shaders draw on it: the CSS look stands aside, css/finishes.css)
	const img = new Image();
	const it = { el, dst, img, f, seed: (items.size * 0.37) % 3, vis: true, ok: false, drawn: false };
	img.onload = () => { it.ok = true; };
	img.src = url;
	items.add(it);
	if (typeof IntersectionObserver !== 'undefined') {
		seen = seen || new IntersectionObserver((es) => { for (const e of es) for (const x of items) if (x.el === e.target) x.vis = e.isIntersecting; });
		seen.observe(el);
	}
	if (!raf) raf = requestAnimationFrame(frame);
	return it;
}
function frame(ms) {
	raf = 0;
	for (const it of items) if (!it.el.isConnected) { items.delete(it); if (seen) seen.unobserve(it.el); }
	if (!items.size) return;
	raf = requestAnimationFrame(frame);
	if (ms - last < 1000 / FPS) return;
	last = ms;
	if (!usable()) { for (const it of items) { it.dst.style.display = 'none'; delete it.el.dataset.ed; } return; }
	const t = ms / 1000, still = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
	for (const it of items) {
		if (!it.ok || !it.vis || (still && it.drawn)) continue;
		it.dst.style.display = '';
		draw(it, still ? 1.5 : t);
	}
}
/** One card through its edition's passes (gl.js CardFX.render's way), into its own canvas. */
function draw(it, t) {
	const { gl, progs } = G;
	gl.viewport(0, 0, RW, RH);
	gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
	let tex = G.tex.get(it.img);
	if (!tex) {
		tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
		gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, it.img);
		G.tex.set(it.img, tex);
	} else gl.bindTexture(gl.TEXTURE_2D, tex);
	const fx = [t / 28 + it.seed, t];   // (Micatro: [now / 28 + the card's tilt, now])
	for (const k of PASSES[EDITION[it.f]]) {
		const { p, u } = progs[k];
		gl.useProgram(p);
		gl.uniform1i(u.tex0, 0); gl.uniform1f(u.dissolve, 0); gl.uniform1f(u.time, t);
		if (u.texture_details) gl.uniform4f(u.texture_details, 0, 0, 71, 95);
		if (u.fx) gl.uniform2f(u.fx, fx[0], fx[1]);
		gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
	}
	const c = it.dst.getContext('2d');
	c.clearRect(0, 0, RW, RH); c.drawImage(G.canvas, 0, 0);
	it.drawn = true; it.el.dataset.ed = EDITION[it.f];
}
/** For the tests: how many cards are being drawn, and of which editions. */
export const stats = () => ({ items: items.size, usable: usable(), editions: [...items].map((x) => EDITION[x.f]) });
