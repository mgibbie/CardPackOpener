// pokespire/js/stage3d.js — M0: THE STAGE RENDERER (Plans/POKESPIRE_MAX_PLAN.md; owner, 2026-12-14: "Start building M0").
//
// The fight's scene was painted on a 2D canvas (scenery.js SceneLayer). Here the SAME scene, from the same data, is
// drawn by the graphics chip: each of its layers is a texture on a flat plane, stacked in a small 3D scene and seen by
// a camera. On day one that camera looks straight on and nothing is lit, so the picture is the one the 2D canvas
// paints, pixel for pixel (a test compares them). What it buys is the floor the next stages stand on: once the layers
// are planes in a space, they can stand at real distances (M1), be lit (M2), and be looked at by a camera that moves
// (M4).
//
// THE RULE ON HARDWARE (the owner, the same day: "new look cant need a graphics card"): this must run on an ordinary
// phone and on a laptop's built-in graphics. So:
//   - it draws at the scene's own small size (the 2D canvas's size: half the stage's, about 700 by 450) and the page
//     scales it up crisp, as it did the 2D canvas. A phone fills a tenth of the pixels it would at full size;
//   - it asks for the low-power chip, no anti-aliasing, no depth buffer work, nine draw calls a frame;
//   - it redraws at the scene's own pace (10 times a second, less on the Lighter setting, once on Still), not 60;
//   - the 3D library (already on the site for Poketactica) is fetched only when a layer upgrades, never at page load;
//   - and if the chip cannot do it, or loses its context, the layer goes back to the 2D canvas by itself. That canvas
//     is the safety net, not "the phone version": a phone runs this.
//
// View only. Nothing here knows the rules of the game.
import { SceneLayer, MARGIN } from './scenery.js';

export const THREE_URL = '/battlecards/vendor/three.module.min.js';
/** What one frame may cost on the device this is measured on (a mid phone), in milliseconds. A test holds it to this. */
export const FRAME_BUDGET_MS = 6;

export class StageLayer extends SceneLayer {
	constructor(doc = (typeof document !== 'undefined' ? document : null)) {
		super(doc);
		this.mode = 'classic';   // ('classic': the 2D canvas; '3d': the graphics chip)
		this.why = 'not asked';  // (why it is on the 2D canvas, when it is)
		this.flat = this.canvas; // (the 2D canvas, kept for the whole life of the layer: the safety net)
		this.T = null; this.gl = null; this.glCanvas = null; this.world = null; this.args = null;
		this.cost = { n: 0, ms: 0, max: 0, calls: 0 };
		this.swaps = 0;
	}
	show(arena, opt) { this.args = [arena, opt]; return super.show(arena, opt); }

	/**
	 * Go over to the graphics chip. Resolves true when the layer draws in 3D, false when it stays on the 2D canvas (and
	 * `why` says why). Safe to call more than once. `load` is how the 3D library is fetched (a test gives its own).
	 */
	async upgrade({ load = () => import(THREE_URL) } = {}) {
		if (this.mode === '3d') return true;
		if (!this.doc) { this.why = 'no page'; return false; }
		try {
			const T = await load();
			const cv = this.doc.createElement('canvas');
			cv.className = this.flat.className; cv.setAttribute('aria-hidden', 'true'); cv.dataset.renderer = '3d';
			const gl = new T.WebGLRenderer({ canvas: cv, antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'low-power' });
			gl.setPixelRatio(1);   // (the scene's own pixels: the page scales the canvas up, crisp)
			gl.outputColorSpace = T.SRGBColorSpace;
			cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.downgrade('the graphics chip dropped the picture'); });
			this.T = T; this.gl = gl; this.glCanvas = cv;
			this.swap(cv, '3d', '');
			return true;
		} catch (e) {
			this.why = 'the graphics chip could not start: ' + String((e && e.message) || e).slice(0, 120);
			return false;
		}
	}
	/** Back to the 2D canvas, for good (until upgrade() is called again). */
	downgrade(why = 'asked') {
		if (this.mode !== '3d') return;
		this.dispose();
		this.swap(this.flat, 'classic', why);
	}
	swap(canvas, mode, why) {
		const old = this.canvas;
		this.canvas = canvas; this.mode = mode; this.why = why; this.swaps++;
		if (old && old !== canvas && old.parentNode) old.parentNode.removeChild(old);
		// (what was being shown is shown again on the other canvas: built afresh, in the same place)
		const a = this.args;
		this.scene = null;
		if (a && a[0] && a[0].isConnected) this.show(a[0], a[1]);
	}
	dispose() {
		const W = this.world;
		if (W) for (const m of W.all) { if (m.material.map) m.material.map.dispose(); m.material.dispose(); m.geometry.dispose(); }
		this.world = null;
	}

	/** The scene's sheets (painted by the 2D layer's own paint) stood up as planes. */
	paint() {
		super.paint();
		if (this.mode !== '3d') return;
		const T = this.T, S = this.scene, w = S.w, h = S.h;
		this.dispose();
		this.gl.setSize(w, h, false);
		const mk = (cw, ch) => { const c = this.doc.createElement('canvas'); c.width = cw; c.height = ch; return c; };
		const tex = (cv) => { const t = new T.CanvasTexture(cv); t.magFilter = T.NearestFilter; t.minFilter = T.NearestFilter; t.generateMipmaps = false; t.colorSpace = T.SRGBColorSpace; return t; };
		const all = [];
		// (a plane the size of its sheet, its top left corner at the scene's; y runs down the screen, as on the 2D canvas)
		const plane = (cv, order, see) => {
			const m = new T.Mesh(new T.PlaneGeometry(cv.width, cv.height), new T.MeshBasicMaterial({ map: tex(cv), transparent: !!see, depthTest: false, depthWrite: false }));
			m.position.set(cv.width / 2, -cv.height / 2, 0); m.renderOrder = order; m.userData.w = cv.width;
			all.push(m); return m;
		};
		const scene = new T.Scene();
		const behind = mk(w, h), between = mk(w, h);   // (what lives in the scene is painted here each frame and sent up)
		const W = {
			scene, all, behind, between,
			cam: new T.OrthographicCamera(0, w, 0, -h, -10, 10),   // (straight on, for now: M1 gives it a place to stand)
			back: plane(this.back, 0, false),
			lifeA: plane(behind, 1, true),
			far: plane(this.sheets[0], 2, true),
			ground: plane(this.ground, 3, true),
			mid: plane(this.sheets[1], 4, true),
			lifeB: plane(between, 5, true),
			near: plane(this.sheets[2], 6, true),
		};
		W.veil = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthTest: false, depthWrite: false }));
		W.veil.position.set(w / 2, -h / 2, 0); W.veil.renderOrder = 7; all.push(W.veil);
		for (const m of all) scene.add(m);
		W.hasA = S.life.some((b) => b.kind === 'stars' || b.kind === 'clouds');
		W.hasB = S.life.some((b) => b.kind !== 'stars' && b.kind !== 'clouds');
		W.lifeA.visible = W.hasA; W.lifeB.visible = W.hasB;
		this.world = W;
	}

	draw() {
		if (this.mode !== '3d') return super.draw();
		const W = this.world, S = this.scene; if (!W || !S) return;
		const t0 = typeof performance !== 'undefined' ? performance.now() : 0;
		const t = this.still ? 0 : this.t, drift = (i, ph) => -MARGIN + Math.round(Math.sin(t * 0.05 + ph) * S.layers[i].drift);
		W.far.position.x = W.far.userData.w / 2 + drift(0, 0);
		W.mid.position.x = W.mid.userData.w / 2 + drift(1, 0.6);
		W.near.position.x = W.near.userData.w / 2 + drift(2, 1.2);
		// (the living bits: painted by the 2D layer's own code onto two clear sheets, one behind the far land and one
		//  between the middle and the near, and sent to the chip only when the scene has any)
		if (W.hasA) { const g = W.behind.getContext('2d'); g.clearRect(0, 0, S.w, S.h); this.lifeBehind(g, t); W.lifeA.material.map.needsUpdate = true; }
		if (W.hasB) { const g = W.between.getContext('2d'); g.clearRect(0, 0, S.w, S.h); this.lifeBetween(g, t); W.lifeB.material.map.needsUpdate = true; }
		const L = this.light;
		W.veil.visible = !!(L && L.alpha > 0);
		if (W.veil.visible) { W.veil.material.color.set(L.veil); W.veil.material.opacity = L.alpha; }
		this.gl.render(W.scene, W.cam);
		const ms = (typeof performance !== 'undefined' ? performance.now() : 0) - t0;
		this.cost.n++; this.cost.ms += ms; this.cost.max = Math.max(this.cost.max, ms); this.cost.calls = this.gl.info.render.calls;
	}

	/** This frame's picture as { w, h, data } (RGBA, top row first), whichever canvas it is on. For the tests. */
	pixels() {
		const S = this.scene; if (!S) return null;
		const w = S.w, h = S.h;
		if (this.mode !== '3d') { const g = this.canvas.getContext('2d'); return g ? { w, h, data: g.getImageData(0, 0, w, h).data } : null; }
		this.draw();   // (read in the same turn it was drawn: the chip does not keep the picture)
		const gl = this.gl.getContext(), raw = new Uint8Array(w * h * 4), data = new Uint8ClampedArray(w * h * 4);
		gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, raw);
		for (let y = 0; y < h; y++) data.set(raw.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4);   // (the chip's rows run bottom up)
		return { w, h, data };
	}
	/**
	 * How far this frame on the chip is from the same frame on the 2D canvas: { n: pixels, off: how many differ by more
	 * than `by` in any channel, worst: the largest difference }. For the tests; null when the layer is not in 3D.
	 */
	diffWithClassic(by = 4) {
		if (this.mode !== '3d' || !this.scene) return null;
		const a = this.pixels(), S = this.scene;
		const flat = this.flat; flat.width = S.w; flat.height = S.h;
		const keep = this.canvas, mode = this.mode;
		this.canvas = flat; this.mode = 'classic';
		try { super.draw(); } finally { this.canvas = keep; this.mode = mode; }
		const b = flat.getContext('2d').getImageData(0, 0, S.w, S.h).data;
		let off = 0, worst = 0;
		for (let i = 0; i < b.length; i += 4) { const d = Math.max(Math.abs(a.data[i] - b[i]), Math.abs(a.data[i + 1] - b[i + 1]), Math.abs(a.data[i + 2] - b[i + 2])); if (d > worst) worst = d; if (d > by) off++; }
		return { n: b.length / 4, off, worst };
	}
	stats() {
		const c = this.cost;
		return { ...super.stats(), renderer: this.mode, why: this.why, swaps: this.swaps, drawMs: c.n ? c.ms / c.n : 0, drawMax: c.max, drawn: c.n, calls: c.calls, planes: this.world ? this.world.all.length : 0 };
	}
}
