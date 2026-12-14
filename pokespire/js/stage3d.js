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
import { SceneLayer, MARGIN, coloursOf, mix, lightOf } from './scenery.js';
import { lightFor, litSheet, shadePixels, shadowCorners, discAt, mixHex, tintHex, SHAFT_LANDS } from './stagelight.js';

export const THREE_URL = '/battlecards/vendor/three.module.min.js';
/** What one frame may cost on the device this is measured on (a mid phone), in milliseconds. A test holds it to this. */
export const FRAME_BUDGET_MS = 6;

// ================================================================ M1: A WORLD WITH DEPTH
// (Plans/POKESPIRE_MAX_PLAN.md; owner, 2026-12-14: "Start building M1".) On a land that has it, the scene stops being
// sheets that slide and becomes a small space a camera looks into:
//   - the camera stands CAM_H above a ground that runs away to the horizon; the ground's flecks are fixed to the
//     ground, so they close up toward the horizon and pass under the camera correctly;
//   - the far land, the middle land (with the landmark) and the near tufts stand ON that ground at real distances.
//     Each is drawn the size it always was, so the picture at rest is the old one with the lands set back into it;
//   - the camera sways slowly about the spot where YOUR Pokemon stands (the page says which row its feet are on: a
//     phone's tall screen puts it far lower than a wide one does). What is at that distance does not move on the screen
//     (its feet stay planted on its ground); what is farther slides one way and what is nearer the other, each by its
//     distance. That is the depth being seen. The far land always slides by the same small amount, whatever the layout;
//   - soft focus: the far land is a little blurred and hazed toward the sky, the near tufts are blurred more, and a
//     band of haze lies along the horizon. All of it is done ONCE when the scene is painted (a blurred sheet costs a
//     phone nothing per frame), not by a second pass over the picture;
//   - the sky and what lives in it are at no distance at all: they hold still while the land moves.
// The slice (the plan's order): the forest only, until the owner has judged one finished fight.
export const DEPTH_LANDS = Object.freeze(['forest']);
/** The space, in units of one scene pixel at the Pokemon's distance: the lens, the camera's height, and how far each thing stands. */
export const DEPTH = Object.freeze({
	F: 600,        // (the lens: also the Pokemon's distance, so a unit there is a pixel)
	CAM_H: 36,     // (the camera's height over the ground: the Pokemon's feet are 36 rows under the horizon)
	FAR: 12,       // (the far land, in Pokemon-distances: its foot is 3 rows under the horizon)
	MID: 3,        // (the middle land and the landmark: 12 rows under)
	SWAY: 2,       // (how many pixels the FAR land slides each way; everything nearer slides less, and what is nearer than your Pokemon the other way)
	FAR_BLUR: 1, NEAR_BLUR: 2, HAZE: 0.14,
});
/**
 * How many pixels a thing standing `dist` away has slid on the screen when the camera is `dx` to one side and turned to
 * keep the spot `pivot` away where it was: 0 at the pivot, dx / pivot for what is endlessly far, and the other way
 * for what is nearer than the pivot. (Distances are in units of the lens: 1 is where a unit is a pixel.)
 */
export const slideAt = (dist, dx, pivot = 1) => dx * (1 / pivot - 1 / dist);
/** How far away the ground is that lies `rows` under the horizon, in the same units. */
export const distOfRows = (rows) => DEPTH.CAM_H / Math.max(1, rows);
/** A sheet softened: `r` passes of a 3-pixel box each way, on colour that is weighted by how solid it is (no dark fringe). */
export function softened(src, r, doc, haze = null, hazeBy = 0) {
	const w = src.width, h = src.height, out = doc.createElement('canvas'); out.width = w; out.height = h;
	const g = out.getContext('2d'); if (!g) return src;
	g.drawImage(src, 0, 0);
	const im = g.getImageData(0, 0, w, h), d = im.data, n = w * h, a = new Float32Array(n * 4), b = new Float32Array(n * 4);
	for (let i = 0; i < n; i++) { const al = d[i * 4 + 3] / 255; a[i * 4] = d[i * 4] * al; a[i * 4 + 1] = d[i * 4 + 1] * al; a[i * 4 + 2] = d[i * 4 + 2] * al; a[i * 4 + 3] = al; }
	const pass = (from, to, step, lim) => { for (let i = 0; i < n; i++) { const p = i * 4, x = step === 1 ? i % w : (i / w) | 0, lo = x > 0 ? p - step * 4 : p, hi = x < lim - 1 ? p + step * 4 : p; for (let k = 0; k < 4; k++) to[p + k] = (from[lo + k] + from[p + k] + from[hi + k]) / 3; } };
	for (let k = 0; k < r; k++) { pass(a, b, 1, w); pass(b, a, w, h); }
	const hz = haze ? [parseInt(haze.slice(1, 3), 16), parseInt(haze.slice(3, 5), 16), parseInt(haze.slice(5, 7), 16)] : null;
	for (let i = 0; i < n; i++) { const al = a[i * 4 + 3]; for (let k = 0; k < 3; k++) { let v = al > 0.001 ? a[i * 4 + k] / al : 0; if (hz) v += (hz[k] - v) * hazeBy; d[i * 4 + k] = v; } d[i * 4 + 3] = al * 255; }
	g.putImageData(im, 0, 0);
	return out;
}
const GROUND_VERT = 'varying vec3 vW; void main() { vec4 p = modelMatrix * vec4(position, 1.0); vW = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }';
// (the ground: the 2D floor's five bands by screen row and its lit top edge, and flecks that are FIXED TO THE GROUND:
//  cells laid out by distance so a fleck is about as big on the screen wherever it lies, but belongs to its spot)
const GROUND_FRAG = `precision highp float;
varying vec3 vW;
uniform vec3 cTop, cBot, cEdge, cDark, cLight, uTint; uniform float uG, uH, uF, uCamH, uW, uSide;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main() {
	float row = uH - gl_FragCoord.y;                       // (the screen row, top down)
	float band = clamp(floor((row - uG) / (uH - uG) * 5.0), 0.0, 4.0);
	vec3 col = mix(cTop, cBot, band / 4.0);
	if (row < uG + 1.0) col = cEdge;
	float dist = max(1.0, -vW.z);
	float under = uF * uCamH / dist;                       // (rows under the horizon this spot of ground lies, with the camera at rest)
	float cr = floor(under / 6.0);
	float zc = uF * uCamH / ((cr + 0.5) * 6.0);
	float cw = zc * 14.0 / uF;                             // (a cell 14 pixels wide on the screen at its own distance)
	float cx = floor(vW.x / cw);
	vec2 id = vec2(cx, cr);
	if (under > 3.0 && hash(id) < 0.3) {
		float k = clamp(under / (uH - uG), 0.0, 1.0);
		float len = 2.0 + k * 6.0 + hash(id + 7.0) * 3.0;
		float u = fract(vW.x / cw) * 14.0, v = fract(under / 6.0) * 6.0;
		float u0 = hash(id + 13.0) * (14.0 - len), v0 = floor(hash(id + 29.0) * 5.0);
		if (u >= u0 && u < u0 + len && v >= v0 && v < v0 + 1.0) col = hash(id + 41.0) < 0.5 ? cDark : cLight;
	}
	float across = (floor(gl_FragCoord.x / uW * 7.0) + 0.5) / 7.0 * 2.0 - 1.0;   // (seven flat steps from the left edge to the right)
	col *= uTint * (1.0 + uSide * across);
	gl_FragColor = vec4(col, 1.0);
	#include <colorspace_fragment>
}`;

/**
 * A "graphics chip" that is really the processor drawing in software (a machine with no graphics chip at all, or one
 * whose chip the browser will not use). There the 3D picture costs MORE than the 2D canvas it replaces: main's gate,
 * whose machines have none, fell from 30 frames a second to about 12 under load the day M0 merged (2026-12-14). The
 * rule on hardware is that the new look must not need a graphics card, and the 2D canvas is the safety net: this is
 * the case it is for. Only a name that SAYS it is software counts; an unknown or hidden name is taken as a real chip.
 */
export const softwareChip = (name) => /swiftshader|llvmpipe|softpipe|software|basic render/i.test(String(name || ''));
/** What the browser says is drawing for a three.js renderer ('' when it will not say). */
export function chipName(gl) {
	try { const c = gl.getContext(), x = c.getExtension('WEBGL_debug_renderer_info'); return String((x ? c.getParameter(x.UNMASKED_RENDERER_WEBGL) : c.getParameter(c.RENDERER)) || ''); } catch { return ''; }
}

export class StageLayer extends SceneLayer {
	constructor(doc = (typeof document !== 'undefined' ? document : null)) {
		super(doc);
		this.mode = 'classic';   // ('classic': the 2D canvas; '3d': the graphics chip)
		this.why = 'not asked';  // (why it is on the 2D canvas, when it is)
		this.flat = this.canvas; // (the 2D canvas, kept for the whole life of the layer: the safety net)
		this.T = null; this.gl = null; this.glCanvas = null; this.world = null; this.args = null;
		this.cost = { n: 0, ms: 0, max: 0, calls: 0 };
		this.swaps = 0;
		this.soft = false;   // (go over to 3D even where it is drawn in software: for the tests, ?stage=3d)
		this.chip = '';
		this.depth = true;   // (M1: on the lands that have it; setDepth(false) keeps every land flat)
		this.focusRow = null;   // (the scene row your Pokemon's feet are on, as the page measured it; null: 36 rows under the horizon)
		this.hold = null;       // (for the tests: the camera held this far along its sway, -1 to 1, whatever the clock says)
		// (M2: light. The hour the scene is lit for; the weather's own veil; what stands on the ground and throws a shadow;
		//  the shadows' pictures, kept by the sprite they were made from)
		this.lit = true; this.hour = 'day'; this.wx = null; this.units = []; this.shades = new Map();
		this.fx = { shadows: true, shafts: true, mist: true };
		this.made = 0;   // (how many meshes have been made for what stands in the scene: it must not grow as a fight is drawn again)
	}
	show(arena, opt) {
		this.args = [arena, opt];
		if (opt) {
			if (opt.focus != null) this.focusRow = opt.focus;
			if (opt.units) this.units = opt.units;
			// (M2: a deep scene is painted FOR its hour: lit sheets, the sun's place. A new hour paints it again.)
			const hr = lightOf(opt.land, opt.hour || 'day', null).hour;
			if (hr !== this.hour && this.mode === '3d' && this.depth && DEPTH_LANDS.includes(opt.land)) this.scene = null;
			this.hour = hr;
			this.wx = opt.weather ? lightOf(opt.land, 'day', opt.weather) : null;
		}
		// (ONE picture for each showing. The layer under this one draws as it shows; what stands in the scene is set out
		//  after that, and drew it a second time. Each picture sends the scene's two living sheets to be drawn again,
		//  which is dear where there is no graphics chip, and the page shows the fight again on every hit.)
		this.quiet = true;
		let r; try { r = super.show(arena, opt); } finally { this.quiet = false; }
		if (this.world && this.world.deep) this.castShadows(true);
		this.draw();
		return r;
	}
	/** M2: turn the light off (the deep scene as M1 left it: unlit, with the hour as a veil) or back on. */
	setLight(on) { this.lit = !!on; const a = this.args; this.scene = null; if (a && a[0] && a[0].isConnected) this.show(a[0], a[1]); }
	/** M2: turn parts of the light on or off ({ shadows, shafts, mist }). For the tests. */
	setFx(o) { Object.assign(this.fx, o || {}); const a = this.args; this.scene = null; if (a && a[0] && a[0].isConnected) this.show(a[0], a[1]); }

	/**
	 * Go over to the graphics chip. Resolves true when the layer draws in 3D, false when it stays on the 2D canvas (and
	 * `why` says why). Safe to call more than once. `load` is how the 3D library is fetched (a test gives its own).
	 */
	async upgrade({ load = () => import(THREE_URL), soft = this.soft, chip = null } = {}) {
		if (this.mode === '3d') return true;
		if (!this.doc) { this.why = 'no page'; return false; }
		try {
			const T = await load();
			const cv = this.doc.createElement('canvas');
			cv.className = this.flat.className; cv.setAttribute('aria-hidden', 'true'); cv.dataset.renderer = '3d';
			const gl = new T.WebGLRenderer({ canvas: cv, antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'low-power' });
			// (no graphics chip: the picture would be drawn by the processor, dearer than the 2D canvas. Stay on it. `chip`
			//  lets a test say what is drawing.)
			this.chip = chip != null ? String(chip) : chipName(gl);
			if (!soft && softwareChip(this.chip)) {
				try { if (gl.dispose) gl.dispose(); } catch { /* ignore */ }
				this.why = 'no graphics chip: the processor would have to draw the 3D picture (' + this.chip.slice(0, 60) + '), so the 2D canvas stays';
				return false;
			}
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
	/** M1: turn the depth off (every land is drawn flat, as in M0) or back on. */
	setDepth(on) { this.depth = !!on; const a = this.args; this.scene = null; if (a && a[0] && a[0].isConnected) this.show(a[0], a[1]); }
	deep() { return this.mode === '3d' && this.depth && !!this.scene && DEPTH_LANDS.includes(this.scene.land); }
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
		if (W) for (const m of W.all) { if (m.material.map && !m.userData.keepMap) m.material.map.dispose(); m.material.dispose(); m.geometry.dispose(); }
		this.world = null;
	}

	/** The scene's sheets (painted by the 2D layer's own paint) stood up as planes. */
	paint() {
		super.paint();
		if (this.mode !== '3d') return;
		const T = this.T, S = this.scene, w = S.w, h = S.h;
		this.dispose();
		this.gl.setSize(w, h, false);
		if (this.deep()) return this.paintDeep();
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
		if (this.quiet) return;
		if (this.mode !== '3d') return super.draw();
		const W = this.world, S = this.scene; if (!W || !S) return;
		if (W.deep) return this.drawDeep();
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

	/** M1: the scene as a space (see the head of this file). M2: lit for its hour (stagelight.js). */
	paintDeep() {
		const T = this.T, S = this.scene, w = S.w, h = S.h, g = S.horizon, D = DEPTH, c = coloursOf(S.land);
		const L = this.lit ? lightFor(this.hour) : null, amb = L ? L.amb : null;
		const mk = (cw, ch) => { const cv = this.doc.createElement('canvas'); cv.width = cw; cv.height = ch; return cv; };
		const tex = (cv, soft) => { const t = new T.CanvasTexture(cv); t.magFilter = soft ? T.LinearFilter : T.NearestFilter; t.minFilter = soft ? T.LinearFilter : T.NearestFilter; t.generateMipmaps = false; t.colorSpace = T.SRGBColorSpace; return t; };
		const all = [], scene = new T.Scene();
		// (a sheet's material; `tint` is the colour everything on it is multiplied by: the hour's)
		const mat = (cv, soft, tint) => new T.MeshBasicMaterial({ map: tex(cv, soft), color: new T.Color(tint || '#ffffff'), transparent: true, depthTest: false, depthWrite: false });
		const lit = (cv, k) => (L ? litSheet(cv, this.doc, L, k) : cv);
		// (the lens: the horizon is the camera's eye level, and it lies at row g, under the middle of the picture. So the
		//  camera looks at a picture 2g tall, of which the screen is the top h rows.)
		const cam = new T.PerspectiveCamera((2 * Math.atan(g / D.F) * 180) / Math.PI, w / (2 * g), 10, 400000);
		cam.setViewOffset(w, 2 * g, 0, 0, w, h);
		scene.add(cam);
		// (a sheet standing on the ground `dist` away, its row `foot` on the ground, drawn the size it always was)
		const stand = (cv, dist, foot, order, soft, tint) => {
			const k = dist, m = new T.Mesh(new T.PlaneGeometry(cv.width * k, cv.height * k), mat(cv, soft, tint));
			m.position.set(0, -D.CAM_H + (foot - cv.height / 2) * k, -D.F * dist); m.renderOrder = order; m.userData = { dist, foot };
			all.push(m); scene.add(m); return m;
		};
		// (a sheet at no distance: it rides the camera, and fills the screen)
		const ride = (cv, order, tint) => {
			const zc = 100, k = zc / D.F, m = new T.Mesh(new T.PlaneGeometry(cv.width * k, cv.height * k), mat(cv, false, tint));
			m.position.set(0, (g - cv.height / 2) * k, -zc); m.renderOrder = order; all.push(m); cam.add(m); return m;
		};
		// the sky, in the hour's colour; then its glow toward the horizon and the sun or moon itself, in flat steps
		const sky = ride(this.back, 0, L ? L.sky : null);
		let glow = null;
		if (L && (L.glow > 0 || L.disc)) {
			const gc = mk(w, h), gg = gc.getContext('2d');
			if (gg) {
				const top = Math.round(g * 0.38), step = Math.ceil((g - top) / 6);
				for (let k = 0; k < 6 && L.glow > 0; k++) { gg.globalAlpha = L.glow * ((k + 1) / 6) * 0.6; gg.fillStyle = L.col; gg.fillRect(0, top + k * step, w, step); }
				const circle = (cx, cy, r) => { for (let dy = -r; dy <= r; dy++) { const half = Math.round(Math.sqrt(r * r - dy * dy)); gg.fillRect(cx - half, cy + dy, half * 2, 1); } };
				if (L.disc) {
					const at = discAt(L, w, g), r = Math.round(L.disc.size / 2);
					gg.fillStyle = L.col;
					for (const [reach, al] of [[1, 0.1], [0.62, 0.14], [0.34, 0.2]]) { gg.globalAlpha = al; circle(at.x, at.y, Math.round(r + L.disc.halo * reach)); }
					gg.globalAlpha = 1; gg.fillStyle = L.disc.col; circle(at.x, at.y, r);
				}
			}
			glow = ride(gc, 0.5, null);
		}
		const behind = mk(w, h), between = mk(w, h);
		const lifeA = ride(behind, 1, null);
		// the ground: its bands and flecks in the hour's colour, brighter toward a low sun
		const col = (hx) => new T.Color(hx);
		const ground = new T.Mesh(new T.PlaneGeometry(400000, 119985), new T.ShaderMaterial({ vertexShader: GROUND_VERT, fragmentShader: GROUND_FRAG, transparent: true, depthTest: false, depthWrite: false,
			uniforms: { cTop: { value: col(c[3]) }, cBot: { value: col(c[4]) }, cEdge: { value: col(mix(c[3], '#ffffff', 0.22)) }, cDark: { value: col(mix(c[4], '#000000', 0.18)) }, cLight: { value: col(mix(c[3], '#ffffff', 0.14)) }, uG: { value: g }, uH: { value: h }, uF: { value: D.F }, uCamH: { value: D.CAM_H },
				uTint: { value: col(amb || '#ffffff') }, uW: { value: w }, uSide: { value: L ? 0.13 * Math.sign(L.sunX) * (1 - Math.min(1, L.sunY)) : 0 } } }));
		// (it begins just before the lens: on a phone's tall screen the ground runs a long way down the picture)
		ground.rotation.x = -Math.PI / 2; ground.position.set(0, -D.CAM_H, -(15 + 119985 / 2)); ground.renderOrder = 2; all.push(ground); scene.add(ground);
		// the lands, each at its distance; the far one soft and hazed, the near one softer; each lit from the sun's side
		const far = stand(lit(softened(this.sheets[0], D.FAR_BLUR, this.doc, c[1], D.HAZE), 0.5), D.FAR, g, 3, true, L ? mixHex(L.amb, L.col, 0.25) : null);
		// (a band of haze along the horizon, in flat steps: it stands just before the far land, from 16 rows over the
		//  horizon to 8 under it. Lit, it is the sky's low colour warmed by the light and dimmed by the hour.)
		const hazeCol = L ? tintHex(mixHex(c[1], L.col, 0.4), L.sky) : c[1];
		const hazeCv = mk(w + MARGIN * 2, 24), hg = hazeCv.getContext('2d');
		if (hg) [0.06, 0.12, 0.2, 0.3, 0.2, 0.1].forEach((al, k) => { hg.globalAlpha = al; hg.fillStyle = hazeCol; hg.fillRect(0, k * 4, hazeCv.width, 4); });
		const haze = stand(hazeCv, D.FAR - 0.1, 19, 4, false, null);
		const mid = stand(lit(this.sheets[1], 1), D.MID, g + 2, 5, false, amb);
		const lifeB = stand(between, D.MID, g + 2, 6, false, amb);
		// a little number that is the same for the same scene: where its shafts and mist lie
		let seed = 0; for (let k = 0; k < S.key.length; k++) seed = (seed * 31 + S.key.charCodeAt(k)) >>> 0;
		const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
		// mist on the ground, before the middle land: soft patches on a sheet that slides slowly along
		let mist = null;
		if (L && L.mist > 0 && this.fx.mist) {
			const mc = mk(w + MARGIN * 2, 22), mg = mc.getContext('2d');
			if (mg) { mg.fillStyle = '#ffffff'; for (let k = 0; k < 26; k++) { const mx = Math.round(rnd() * mc.width), mw = 30 + Math.round(rnd() * 70), my = 6 + Math.round(rnd() * 10); mg.globalAlpha = 0.5 + rnd() * 0.4; for (const ox of [0, -mc.width]) mg.fillRect(mx + ox, my, mw, 3 + Math.round(rnd() * 5)); } }
			const soft = softened(mc, 3, this.doc);
			mist = stand(soft, 2, 21, 6.5, true, mixHex('#ffffff', L.col, 0.35));
			mist.material.map.wrapS = T.RepeatWrapping; mist.material.opacity = L.mist;
		}
		// shafts of light through the trees: a few leaning strips of the light's colour, ADDED to what is behind them
		const shafts = [];
		if (L && L.shafts > 0 && this.fx.shafts && SHAFT_LANDS.includes(S.land)) {
			const sc = mk(16, 48), sg = sc.getContext('2d');
			if (sg) { sg.fillStyle = L.col; [0.25, 0.6, 1, 1, 1, 1, 0.6, 0.25].forEach((ax, x) => { for (let y = 0; y < 12; y++) { sg.globalAlpha = ax * (1 - y / 14); sg.fillRect(x * 2, y * 4, 2, 4); } }); }
			const lean = (L.sunX < 0 ? -1 : 1) * (0.3 + 0.25 * (1 - Math.min(1, L.sunY))), dist = 1.6;
			for (let k = 0; k < 4; k++) {
				const wd = (20 + rnd() * 26) * dist, ht = (g * 0.9 + 30) * dist;
				const m = new T.Mesh(new T.PlaneGeometry(wd, ht), new T.MeshBasicMaterial({ map: tex(sc, true), transparent: true, opacity: L.shafts, blending: T.AdditiveBlending, depthTest: false, depthWrite: false }));
				m.position.set((((k + 0.2 + rnd() * 0.6) / 4) - 0.5) * w * dist, -D.CAM_H + ht / 2 - 12 * dist, -D.F * dist); m.rotation.z = lean; m.renderOrder = 6.8;
				all.push(m); scene.add(m); shafts.push(m);
			}
		}
		const nearDist = D.CAM_H / (h - 1 - g);   // (so the near tufts' foot is the bottom row of the picture, as it was)
		const near = stand(lit(softened(this.sheets[2], D.NEAR_BLUR, this.doc), 0.6), nearDist, h - 1, 7, true, L ? tintHex(L.amb, '#cfcfcf') : null);
		const veil = new T.Mesh(new T.PlaneGeometry(w * (100 / D.F), h * (100 / D.F)), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthTest: false, depthWrite: false }));
		veil.position.set(0, (g - h / 2) * (100 / D.F), -100); veil.renderOrder = 8; all.push(veil); cam.add(veil);
		const W = { deep: true, scene, all, cam, behind, between, sky, glow, lifeA, lifeB, ground, far, haze, mid, near, veil, mist, shafts, shadows: [], light: L, nearDist, dx: 0 };
		W.hasA = S.life.some((b) => b.kind === 'stars' || b.kind === 'clouds');
		W.hasB = S.life.some((b) => b.kind !== 'stars' && b.kind !== 'clouds');
		lifeA.visible = W.hasA; lifeB.visible = W.hasB;
		this.world = W;
		this.castShadows(true);
	}
	/**
	 * M2: the shadow of a sprite, as a picture (the sprite's own shape, black and soft), fetched once per sprite. Returns
	 * null while it is still being fetched; the shadows are cast again when it arrives.
	 */
	shadeOf(src) {
		const have = this.shades.get(src);
		if (have) return have.tex;
		const entry = { tex: null }; this.shades.set(src, entry);
		if (typeof Image === 'undefined') return null;
		const im = new Image();
		im.onload = () => {
			const cv = this.doc.createElement('canvas'); cv.width = im.naturalWidth; cv.height = im.naturalHeight;
			const g = cv.getContext('2d'); if (!g || !this.T) return;
			g.drawImage(im, 0, 0);
			const px = g.getImageData(0, 0, cv.width, cv.height); shadePixels(px.data, cv.width, cv.height); g.putImageData(px, 0, 0);
			const t = new this.T.CanvasTexture(cv); t.magFilter = this.T.LinearFilter; t.minFilter = this.T.LinearFilter; t.generateMipmaps = false;
			entry.tex = t;
			this.castShadows();
		};
		im.onerror = () => { /* (no picture, no shadow) */ };
		im.src = src;
		return null;
	}
	/** M2: lay a shadow on the ground for each thing the page says stands on it (`quiet`: do not draw afterwards). */
	castShadows(quiet = false) {
		const W = this.world; if (!W || !W.deep) return;
		// (A shadow's mesh is made ONCE for the Pokemon it belongs to and then only moved. The page draws the fight again
		//  on every hit; making a new mesh each time threw its little program away and built it again, which costs nothing
		//  on a graphics chip and a great deal where there is none: PR 1924's gate, 2026-12-14.)
		const pool = W.shadePool || (W.shadePool = new Map());
		for (const m of W.shadows) m.visible = false;
		W.shadows = [];
		const L = W.light, S = this.scene, T = this.T, D = DEPTH;
		if (L && this.fx.shadows) for (const u of this.units || []) {
			const rows = u.row - S.horizon;
			if (rows < 10 || !u.src) continue;   // (it does not stand on the ground: on a phone the enemy is up on its platform in the sky)
			const tex = this.shadeOf(u.src); if (!tex) continue;
			const d = distOfRows(rows), q = shadowCorners((u.x - S.w / 2) * d, -D.F * d, (u.w / 2) * d, u.h * d, L), y = -D.CAM_H + 0.3;
			let m = pool.get(u.id);
			if (!m) {
				const geo = new T.BufferGeometry();
				geo.setAttribute('position', new T.Float32BufferAttribute(new Array(12).fill(0), 3));
				geo.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 1, 1], 2));
				geo.setIndex([0, 1, 2, 2, 1, 3]);
				m = new T.Mesh(geo, new T.MeshBasicMaterial({ map: tex, transparent: true, opacity: L.shadow.alpha, depthTest: false, depthWrite: false, side: T.DoubleSide }));
				m.renderOrder = 4.5; m.frustumCulled = false;
				W.scene.add(m); W.all.push(m); pool.set(u.id, m); this.made++;
			}
			const P = m.geometry.attributes.position;
			for (let k = 0; k < 4; k++) P.setXYZ(k, q[k][0], y, q[k][1]);
			P.needsUpdate = true;
			if (m.material.map !== tex) { m.material.map = tex; m.material.needsUpdate = false; }
			m.material.opacity = L.shadow.alpha; m.visible = true;
			m.userData = { keepMap: true, id: u.id, corners: q };
			W.shadows.push(m);
		}
		if (!quiet) this.draw();
	}
	/** How far away your Pokemon stands: the ground under the row the page measured its feet on. */
	pivot() { const S = this.scene, rows = this.focusRow != null && S ? this.focusRow - S.horizon : DEPTH.CAM_H; return distOfRows(Math.max(16, Math.min(S ? S.h - S.horizon - 8 : 400, rows))); }
	/** The camera's place at time t: to one side of the spot your Pokemon stands on, turned to keep that spot where it was. */
	camAt(t) { const p = this.pivot(), along = this.hold != null ? this.hold : Math.sin(t * 0.05), dx = DEPTH.SWAY * p * along; return { dx, pivot: p, yaw: Math.atan2(dx, DEPTH.F * p) }; }
	drawDeep() {
		const W = this.world, S = this.scene, t0 = typeof performance !== 'undefined' ? performance.now() : 0;
		const t = this.still ? 0 : this.t, at = this.camAt(t);
		W.dx = at.dx; W.pivot = at.pivot;
		W.cam.position.x = at.dx; W.cam.rotation.y = at.yaw;
		if (W.hasA) { const g = W.behind.getContext('2d'); g.clearRect(0, 0, S.w, S.h); this.lifeBehind(g, t); W.lifeA.material.map.needsUpdate = true; }
		if (W.hasB) { const g = W.between.getContext('2d'); g.clearRect(0, 0, S.w, S.h); this.lifeBetween(g, t, 0); W.lifeB.material.map.needsUpdate = true; }   // (the layer stands still: the camera moves)
		// (M2: lit, the hour is in the light itself; the veil is only the weather's. Unlit, it is the hour's and the weather's.)
		const L = W.light ? this.wx : this.light;
		W.veil.visible = !!(L && L.alpha > 0);
		if (W.veil.visible) { W.veil.material.color.set(L.veil); W.veil.material.opacity = L.alpha; }
		if (W.mist) W.mist.material.map.offset.x = (t * 0.0016) % 1;
		for (let k = 0; k < W.shafts.length; k++) W.shafts[k].material.opacity = W.light.shafts * (0.65 + 0.35 * Math.sin(t * 0.07 + k * 1.9));
		this.gl.render(W.scene, W.cam);
		const ms = (typeof performance !== 'undefined' ? performance.now() : 0) - t0;
		this.cost.n++; this.cost.ms += ms; this.cost.max = Math.max(this.cost.max, ms); this.cost.calls = this.gl.info.render.calls;
	}
	/**
	 * For the tests: where a point standing on the ground `dist` Pokemon-distances away, straight ahead, is on the screen
	 * right now ({ x, y } in scene pixels), as the camera itself works it out.
	 */
	groundPoint(dist) {
		const W = this.world, S = this.scene; if (!W || !W.deep) return null;
		W.cam.updateMatrixWorld(true);
		const v = new this.T.Vector3(0, -DEPTH.CAM_H, -DEPTH.F * dist).project(W.cam);
		return { x: (v.x + 1) / 2 * S.w, y: (1 - v.y) / 2 * S.h };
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
		const W = this.world, deep = !!(W && W.deep);
		return { ...super.stats(), renderer: this.mode, why: this.why, chip: this.chip, swaps: this.swaps, drawMs: c.n ? c.ms / c.n : 0, drawMax: c.max, drawn: c.n, calls: c.calls, planes: W ? W.all.length : 0,
			deep, depthOn: this.depth, camX: deep ? W.dx : 0, pivot: deep ? W.pivot : 0, focusRow: this.focusRow, nearDist: deep ? W.nearDist : 0,
			made: this.made, programs: this.gl && this.gl.info && this.gl.info.programs ? this.gl.info.programs.length : 0,
			litOn: this.lit, light: deep && W.light ? { hour: this.hour, sunX: W.light.sunX, sunY: W.light.sunY, disc: !!W.light.disc, glow: !!W.glow, mist: !!W.mist, shafts: W.shafts.length, shadows: W.shadows.map((m) => ({ id: m.userData.id, corners: m.userData.corners })), veil: W.veil.visible ? W.veil.material.opacity : 0, units: (this.units || []).length } : null };
	}
}
