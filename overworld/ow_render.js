// ow_render.js — overworld rendering helpers: the map-editor view flag, camera, unlit-cave darkness, day/night tint, step ambience (grass rustle + footprints), the area-name banner and weather particles. The frame loop itself (tick) stays in main.js.
// Split out of main.js (Plans/MAIN_JS_SPLIT_PLAN.md, phase 3); cut and paste only.
import * as Clock from './clock.js';
import { META, VIEW_H, VIEW_W } from './engine.js';
import * as Story from './events.js';
import { player, world } from './ow_core.js';
import * as Settings from './settings.js';
// main.js's own declarations (a safe cycle: only used inside functions)
import { decoGhostAt } from './ow_decor.js';
import { mapWeatherNow } from './ow_weather.js';
import { drawAshPuff } from './trainer_cover.js';
import { REDUCED_MOTION_OW } from './ow_fade.js';


// ---------- map-editor view ----------
// ?mapedit=1 turns the game into a plain map viewer: the camera stops following
// the player, the player and the follower stop drawing, and movement input is
// frozen so nothing warps or trips an encounter under the editor. Entities stay
// drawable behind a toggle — they're map data you often want to see while
// editing. Inert unless the (owner-gated) editor mounts and sets it.
export const editView = { on: false, cam: null, entities: true };

// ---------- camera ----------
export function cameraPos() {
	// the editor pans its own camera; the map is the subject, not the player
	if (editView.on && editView.cam) return [Math.round(editView.cam[0]), Math.round(editView.cam[1])];
	// center on player sprite (feet tile center), GBA-style; no bounds clamp
	// (while a decoration is being placed, on the decoration)
	const at = decoGhostAt() || player;
	const cx = Math.round(at.px + META / 2 - VIEW_W / 2);
	const cy = Math.round(at.py + META / 2 - VIEW_H / 2 - 8);
	const [sx, sy] = shakeOffset();
	return [cx + sx, cy + sy];
}

// ---------- screen shake ----------
// the decomps' camera shakes (ShakeCamera, the Mirage Tower's collapse): the view
// jolts by `amp` px, flipping every `period` ms, until `until`. Reduced motion: none.
const shake = { until: 0, ampX: 0, ampY: 0, period: 33 };
export function startScreenShake(ms, ampX = 1, ampY = 1, period = 33) {
	if (REDUCED_MOTION_OW) return;
	Object.assign(shake, { until: performance.now() + ms, ampX, ampY, period: Math.max(16, period) });
}
function shakeOffset() {
	if (!shake.until) return [0, 0];
	const t = performance.now();
	if (t >= shake.until) { shake.until = 0; return [0, 0]; }
	const s = Math.floor(t / shake.period) & 1 ? 1 : -1;
	return [s * shake.ampX, s * shake.ampY];
}

// day/night colour wash over the world (not menus/HUD). Keyed to the in-game
// hour with smooth dawn/dusk ramps; indoor maps stay untinted.
// ---------- unlit caves ----------
// FLASH had nothing to do. `HM_FIELD.flash` checked `map.requires_flash`, set a
// `flash_<map>` story flag — and NOTHING ANYWHERE read that flag, so even on the
// two Kanto maps that carried the field the cave was never dark. Crystal's
// thirteen PALETTE_DARK maps (Rock Tunnel among them, which is why Gen-2 Kanto
// hands you the HM at all) had no field at all.
//
// A dark map draws black except a small window around the player, until FLASH is
// used there. Generous enough to walk by, tight enough that you want the HM.
const DARK_RADIUS = 44, DARK_FADE = 26;
export function mapIsUnlit() {
	const m = world.current?.map;
	return !!(m?.requires_flash && !Story.getFlag('flash_' + m.id));
}
// ---------- a script's own darkness (`setflashlevel` / `animateflash`) ----------
// Veilstone Gym is dark until its trainers are beaten: its scripts set how far you can see, 0 (all of it) to 8
// (nothing), and each win widens it a pixel a frame (field_screen_effect.c). Left behind with the map.
const FLASH_RADII = [200, 72, 64, 56, 48, 40, 32, 24, 0];
const SHADE = 0.94;   // how black the dark is
const flash = { level: 0, from: 0, at: 0, ms: 0, shade: SHADE };
const flashRadius = level => FLASH_RADII[Math.max(0, Math.min(8, level | 0))];
export const flashLevel = () => flash.level;
export function setFlashLevel(level, shade = SHADE) { Object.assign(flash, { level: Math.max(0, Math.min(8, level | 0)), ms: 0, shade }); }
/** Widens (or narrows) the light to that level. Returns how long it takes. */
export function animateFlash(level) {
	const from = flashRadius(flash.level), ms = Math.round(Math.abs(flashRadius(level) - from) * 1000 / 60);
	setFlashLevel(level);
	Object.assign(flash, { from, at: performance.now(), ms });
	return ms;
}
// how far you can see now, or null in the light
export function sightRadius() {
	if (mapIsUnlit()) return DARK_RADIUS;
	const t = flash.ms ? Math.min(1, (performance.now() - flash.at) / flash.ms) : 1, to = flashRadius(flash.level);
	if (t < 1) return flash.from + (to - flash.from) * t;
	return flash.level ? to : null;
}
export function drawCaveDark(ctx, camX, camY) {
	const DARK_R = editView.on ? null : sightRadius();
	if (DARK_R == null) return;
	const cx = Math.round(player.px + META / 2 - camX);
	const cy = Math.round(player.py + META / 2 - camY);
	const dark = `rgba(0,0,0,${mapIsUnlit() ? SHADE : flash.shade})`;
	ctx.save();
	// everything outside the sight radius is solid dark...
	ctx.fillStyle = dark;
	ctx.beginPath();
	ctx.rect(0, 0, VIEW_W, VIEW_H);
	ctx.arc(cx, cy, DARK_R, 0, Math.PI * 2);
	ctx.fill('evenodd');
	// ...and the rim fades in, so the edge of sight is soft rather than a cut circle
	const g = ctx.createRadialGradient(cx, cy, Math.max(0, DARK_R - DARK_FADE), cx, cy, DARK_R);
	g.addColorStop(0, 'rgba(0,0,0,0)');
	g.addColorStop(1, dark);
	ctx.fillStyle = g;
	ctx.beginPath();
	ctx.arc(cx, cy, DARK_R, 0, Math.PI * 2);
	ctx.fill();
	ctx.restore();
}

export function drawDayNightTint(context) {
	if (!Settings.get('dayNight')) return;
	if (world.current?.map?.map_type === 'MAP_TYPE_INDOOR' || world.current?.map?.indoor) return;
	const h = Clock.frac() * 24;
	// piecewise [color, alpha] control points across the day, lerped between
	const pts = [
		[0, [12, 18, 54], 0.42],   // deep night
		[5, [12, 18, 54], 0.42],   // pre-dawn
		[7, [80, 60, 70], 0.20],   // dawn (warm)
		[9, [255, 255, 255], 0.0], // full morning
		[17, [255, 255, 255], 0.0],// day
		[19, [90, 55, 60], 0.22],  // dusk (warm)
		[21, [12, 18, 54], 0.42],  // night falls
		[24, [12, 18, 54], 0.42],
	];
	let a = pts[0], b = pts[pts.length - 1];
	for (let i = 0; i < pts.length - 1; i++) {
		if (h >= pts[i][0] && h <= pts[i + 1][0]) { a = pts[i]; b = pts[i + 1]; break; }
	}
	const t = b[0] === a[0] ? 0 : (h - a[0]) / (b[0] - a[0]);
	const lerp = (x, y) => x + (y - x) * t;
	const col = [Math.round(lerp(a[1][0], b[1][0])), Math.round(lerp(a[1][1], b[1][1])), Math.round(lerp(a[1][2], b[1][2]))];
	const alpha = lerp(a[2], b[2]);
	if (alpha <= 0.01) return;
	context.save();
	context.globalCompositeOperation = 'multiply';
	context.globalAlpha = alpha;
	context.fillStyle = `rgb(${col[0]},${col[1]},${col[2]})`;
	context.fillRect(0, 0, VIEW_W, VIEW_H);
	context.restore();
}

// ---------- step ambience: grass rustle + sand/ash footprints ----------
// Static grass was the giveaway that this is a port. onArrive spawns a one-shot
// rustle when you step into tall/long grass, and a fading footprint pair when
// you step in deep sand / ashy grass. Purely cosmetic, screen-decay by real
// time, camera-relative, capped, REDUCED_MOTION-silent.
export const stepFx = []; // { kind:'rustle'|'print'|'ash', tx, ty, born, facing, snow }
const MB_ASHGRASS = 0x24;
const PRINTS = new Set([0x06, 0x21, 0x25]);   // deep sand (ROUTE 111's desert), a beach's sand, and the footprints tile (SINNOH's snow)
export function spawnStepFx() {
	if (REDUCED_MOTION_OW || !world.current) return;
	const b = world.behaviorAt(player.tx, player.ty);
	const now = performance.now();
	if (world.isTallGrass(player.tx, player.ty)) stepFx.push({ kind: 'rustle', tx: player.tx, ty: player.ty, born: now });
	else if (b === MB_ASHGRASS) stepFx.push({ kind: 'ash', tx: player.tx, ty: player.ty, born: now });
	else if (!world.current.map?._crystal_tileset && PRINTS.has(b)) stepFx.push({ kind: 'print', tx: player.tx, ty: player.ty, born: now, facing: player.facing, snow: world.current.layout?.secondary_tileset === 'gTileset_Snowpoint' });
	if (stepFx.length > 40) stepFx.splice(0, stepFx.length - 40);
}
// footprints go down with the ground (under sprites); rustle goes over feet.
export function drawStepFx(ctx, camX, camY, kind) {
	const now = performance.now();
	for (let i = stepFx.length - 1; i >= 0; i--) {
		const f = stepFx[i];
		const life = f.kind === 'print' ? 4500 : f.kind === 'ash' ? 420 : 260;
		const t = (now - f.born) / life;
		if (t >= 1) { if (kind === 'rustle') stepFx.splice(i, 1); continue; } // one pass owns removal
		if ((f.kind === 'print') !== (kind === 'print')) continue;
		const bx = f.tx * META - camX, by = f.ty * META - camY, cx = bx + META / 2, cy = by + META / 2;
		if (f.kind === 'print') {
			ctx.save();
			ctx.globalAlpha = 0.4 * (1 - t);
			ctx.fillStyle = f.snow ? '#6a7a94' : '#5a4a34';
			const off = { down: [-3, 2], up: [3, -2], left: [2, 3], right: [-2, 3] }[f.facing] || [0, 3];
			ctx.fillRect(Math.round(cx - 3 + off[0]), Math.round(cy + off[1]), 2, 3);
			ctx.fillRect(Math.round(cx + 1 + off[0]), Math.round(cy + off[1]), 2, 3);
			ctx.restore();
		} else if (f.kind === 'ash') drawAshPuff(ctx, bx, by, t, 0.6);
		else { // rustle: a quick low puff of pale-green flecks
			const k = Math.sin(Math.min(1, t) * Math.PI); // 0→1→0
			ctx.save();
			ctx.globalAlpha = 0.8 * k;
			ctx.fillStyle = '#e6ffcf';
			const spread = 3 + k * 5;
			for (const dx of [-spread, -1, spread]) ctx.fillRect(Math.round(cx + dx), Math.round(cy + 6 - k * 3), 2, 2);
			ctx.strokeStyle = `rgba(120,180,90,${0.7 * k})`;
			ctx.lineWidth = 1;
			ctx.beginPath(); ctx.moveTo(cx - spread, cy + 7); ctx.lineTo(cx, cy + 7 - k * 4); ctx.lineTo(cx + spread, cy + 7); ctx.stroke();
			ctx.restore();
		}
	}
}

// ---------- area-name banner ----------
// The classic location plaque that slides in when you enter a new outdoor area
// (town / route / cave). DOM overlay (crisp text, no canvas-scale math), like the
// MENU cluster; only fires on a name CHANGE so re-entries don't spam it.
let _areaBannerEl = null, _lastAreaName = null;
export function showAreaBanner(name) {
	if (!name || name === _lastAreaName || typeof document === 'undefined') return;
	_lastAreaName = name;
	if (!_areaBannerEl) {
		_areaBannerEl = document.createElement('div');
		_areaBannerEl.id = 'area-banner';
		Object.assign(_areaBannerEl.style, {
			position: 'fixed', top: '16px', left: '0', zIndex: '38', padding: '6px 18px 6px 22px',
			background: 'linear-gradient(90deg, rgba(18,14,30,0.94), rgba(34,26,54,0.9))', color: '#f4ecc9',
			font: '700 15px m6x11plus, "Segoe UI", sans-serif', letterSpacing: '1.5px',
			borderRadius: '0 10px 10px 0', borderRight: '2px solid #c9a24a',
			borderTop: '1px solid #6a5f3a', borderBottom: '1px solid #6a5f3a',
			boxShadow: '0 3px 10px rgba(0,0,0,0.5)', transform: 'translateX(-110%)',
			transition: 'transform 0.35s cubic-bezier(.2,.8,.2,1)', pointerEvents: 'none', whiteSpace: 'nowrap',
		});
		document.body.appendChild(_areaBannerEl);
	}
	// space out camelCase / number runs so "CherrygroveCity" reads "CHERRYGROVE CITY", "Route119" → "ROUTE 119"
	_areaBannerEl.textContent = name.replace(/_/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/([A-Za-z])(\d)/g, '$1 $2').toUpperCase();
	clearTimeout(_areaBannerEl._t);
	_areaBannerEl.style.transform = 'translateX(0)';                    // slide in
	_areaBannerEl._t = setTimeout(() => { if (_areaBannerEl) _areaBannerEl.style.transform = 'translateX(-110%)'; }, 2300); // hold, then out
}

// ---------- overworld weather ----------
// The sky over the map (ow_weather.js says which), drawn over the GBA frame: a colour wash, then either particles
// (rain, sand, snow, ash, bubbles: they live on the screen, not in the world) or a drifting sheet of fog or cloud
// (that one is laid over the world, so it stays put as you walk). One sky fades into the next.
// REDUCED_MOTION: the wash and a still sheet, nothing that moves.
export const weatherFx = { type: null, parts: [], last: 0, fade: 0, map: null };
const FADE_S = 0.7;
const square = (ctx, p, size, color) => { ctx.fillStyle = color; ctx.fillRect(Math.round(p.x), Math.round(p.y), size, size); };
const RAIN = {
	n: 90, tint: [70, 90, 130, 0.16], vx: -60, vy: 620, len: 9, ripples: true,
	draw(ctx, p) { ctx.strokeStyle = 'rgba(170,200,255,0.55)'; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - 1.4, p.y - p.spec.len); ctx.stroke(); },
};
const WEATHER_SPEC = {
	// n: particle count · tint [r,g,b,a] multiply wash · glow: light laid on after it · per-particle draw+move · sheet: the drifting layer
	rain: RAIN,
	storm: { ...RAIN, n: 120, tint: [60, 76, 120, 0.28], bolts: true },
	downpour: { ...RAIN, n: 190, tint: [48, 62, 104, 0.36], vx: -110, vy: 720, len: 12, bolts: true },
	sandstorm: { n: 130, tint: [150, 120, 70, 0.30], vx: 340, vy: 40, len: 7, draw(ctx, p) { ctx.strokeStyle = `rgba(214,188,130,${p.a})`; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.spec.len, p.y - 1); ctx.stroke(); } },
	hail: { n: 70, tint: [150, 170, 200, 0.16], vx: -20, vy: 200, len: 0, draw(ctx, p) { square(ctx, p, 2, 'rgba(230,240,255,0.85)'); } },
	ash: { n: 60, tint: [90, 80, 78, 0.20], vx: 12, vy: 55, len: 0, draw(ctx, p) { square(ctx, p, 2, `rgba(120,110,108,${p.a})`); } },
	snow: { n: 80, tint: [160, 178, 214, 0.22], vx: -10, vy: 42, sway: 12, draw(ctx, p) { square(ctx, p, p.a > 0.55 ? 2 : 1, 'rgba(255,255,255,0.92)'); } },
	bubbles: { n: 20, tint: [62, 128, 186, 0.7], glow: [0, 96, 120, 0.2], vx: 0, vy: -34, sway: 9, sheet: { of: 'fog', a: 0.24, vx: 6, rgb: [120, 214, 240] }, draw(ctx, p) {
		const r = p.a > 0.6 ? 2.5 : 1.5;
		ctx.strokeStyle = 'rgba(214,240,255,0.8)'; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.stroke();
		ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fillRect(Math.round(p.x - r / 2), Math.round(p.y - r / 2), 1, 1);
	} },
	fog: { n: 0, tint: [190, 198, 214, 0.25], sheet: { of: 'fog', a: 0.62, vx: 11, over: { a: 0.4, vx: -5, dx: 97, dy: 71 } } },
	clouds: { n: 0, tint: [200, 208, 224, 0.12], sheet: { of: 'clouds', a: 0.62, vx: 7, shadow: { a: 0.2, dx: 10, dy: 30, rgb: [24, 40, 72] } } },
	shade: { n: 0, tint: [64, 84, 96, 0.34] },
};
// the two sheets, on a tile that repeats. Fog: long low drifts, one shade running into the next (cut to steps, their edges
// lay over the ground like contour lines). Cloud: heaped puffs with a firm edge, the light on top of them, and `shadow` under.
const SHEET = { fog: { w: 256, h: 192, puffs: 52, r: [22, 48], a: 0.24, flat: 0.55 }, clouds: { w: 384, h: 320, puffs: 0, r: [10, 20], a: 1, banks: 6 } };
const sheets = {};
function weatherSheet(name, rgb = [255, 255, 255]) {
	const key = name + rgb;
	if (sheets[key]) return sheets[key];
	const { w, h, puffs, r, a, banks, flat = 1 } = SHEET[name];
	const c = document.createElement('canvas'); c.width = w; c.height = h;
	const g = c.getContext('2d', { willReadFrequently: true });
	let seed = 7;
	const rnd = () => (seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff) / 0x7fffffff;
	const list = [];
	for (let i = 0; i < puffs; i++) list.push([rnd() * w, rnd() * h, r[0] + rnd() * (r[1] - r[0])]);
	for (let b = 0; b < (banks || 0); b++) {   // a cloud: a row of puffs, the middle ones biggest
		const x = (b * 0.41 % 1) * w, y = (b + 0.5) / banks * h, n = 2 + b % 2;
		for (let k = -n; k <= n; k++) { const rad = Math.max(r[0], (r[1] - Math.abs(k) * 3) * (0.8 + rnd() * 0.45)); list.push([x + k * 16, y - rad * 0.75, rad]); }   // (all on one level: flat below, heaped above)
	}
	for (const [x, y, rad] of list) for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) {
		if (x + ox + rad < 0 || x + ox - rad > w || y + oy + rad < 0 || y + oy - rad > h) continue;
		const grd = g.createRadialGradient(0, 0, 0, 0, 0, rad);
		for (let s = 0; s <= 8; s++) grd.addColorStop(s / 8, `rgba(255,255,255,${a * (banks ? Math.min(1, (8 - s) / 3) : (1 + Math.cos(Math.PI * s / 8)) / 2)})`);
		g.setTransform(1, 0, 0, flat, x + ox, y + oy);
		g.fillStyle = grd; g.fillRect(-rad, -rad, rad * 2, rad * 2);
	}
	const px = g.getImageData(0, 0, w, h);
	const d = px.data, was = banks ? d.slice() : null, plain = String(rgb) === '255,255,255';
	for (let i = 0; i < d.length; i += 4) {
		[d[i], d[i + 1], d[i + 2]] = rgb;
		if (!banks) continue;
		const v = was[i + 3], up = was[(i - w * 4 * 9 + d.length) % d.length + 3];   // (how thick it is nine pixels up: thinner there, and this is its lit top)
		d[i + 3] = v < 70 ? 0 : v < 105 ? 120 : v < 150 ? 200 : 255;
		if (plain && v >= 105 && up >= 250) { d[i] = 214; d[i + 1] = 226; d[i + 2] = 244; }
	}
	g.setTransform(1, 0, 0, 1, 0, 0); g.putImageData(px, 0, 0);
	return sheets[key] = c;
}
function drawSheet(ctx, { of, a, vx, rgb, dx = 0, dy = 0, shadow, over }, fade, now) {
	if (shadow) drawSheet(ctx, { of, vx, ...shadow }, fade, now);
	const img = weatherSheet(of, rgb), cam = cameraPos(), cx = cam[0] - dx, cy = cam[1] - dy;
	const drift = REDUCED_MOTION_OW ? 0 : now / 1000 * vx;
	const wrap = (v, n) => ((v % n) + n) % n;
	ctx.save();
	ctx.globalAlpha = a * fade;
	for (let x = -wrap(Math.round(cx - drift), img.width); x < VIEW_W; x += img.width)
		for (let y = -wrap(cy, img.height); y < VIEW_H; y += img.height) ctx.drawImage(img, x, y);
	ctx.restore();
	if (over) drawSheet(ctx, { of, rgb, ...over }, fade, now);   // (a second sheet across the first, so the drifts never look the same twice)
}
function spawnWeatherPart(spec, anywhere) {
	const p = {
		x: Math.random() * (VIEW_W + 40) - 20,
		y: anywhere ? Math.random() * VIEW_H : spec.vy < 0 ? VIEW_H + Math.random() * 10 : -Math.random() * 20,
		a: 0.35 + Math.random() * 0.5,
		vj: 0.6 + Math.random() * 0.8, // per-particle speed jitter
		spec,
	};
	// what blows sideways comes in from the side (from the top, only the top of the screen ever had sand in it)
	if (!anywhere && Math.abs(spec.vx) > Math.abs(spec.vy)) { p.x = spec.vx > 0 ? -Math.random() * 20 : VIEW_W + Math.random() * 20; p.y = Math.random() * (VIEW_H + 20) - 20; }
	return p;
}
export function drawWeather(ctx) {
	const fx = weatherFx, on = Settings.get('weather');
	const want = on ? mapWeatherNow() : null, now = performance.now();
	const dt = Math.min((now - fx.last) / 1000, 0.05), map = world.current?.map?.id;
	fx.last = now;
	// the old sky goes before the new one comes; a new map (you came through the dark), the setting or reduced motion: at once
	const jump = fx.map !== map || !on || REDUCED_MOTION_OW;
	fx.map = map;
	if (fx.type !== want) {
		fx.fade = jump || !fx.type ? 0 : Math.max(0, fx.fade - dt / FADE_S);
		if (!fx.fade) {
			fx.type = want;
			fx.parts = Array.from({ length: WEATHER_SPEC[want]?.n || 0 }, () => spawnWeatherPart(WEATHER_SPEC[want], true));
			fx.ripples = []; fx.bolt = null; fx.nextBolt = 0;
			if (jump) fx.fade = 1;
		}
	} else if (fx.fade < 1) fx.fade = Math.min(1, fx.fade + dt / FADE_S);
	const spec = WEATHER_SPEC[fx.type], fade = fx.fade;
	if (!spec) return;
	// colour wash (multiply) — the sky's mood, drawn even under REDUCED_MOTION
	ctx.save();
	ctx.globalCompositeOperation = 'multiply';
	ctx.globalAlpha = spec.tint[3] * fade;
	ctx.fillStyle = `rgb(${spec.tint[0]},${spec.tint[1]},${spec.tint[2]})`;
	ctx.fillRect(0, 0, VIEW_W, VIEW_H);
	if (spec.glow) { ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = spec.glow[3] * fade; ctx.fillStyle = `rgb(${spec.glow.slice(0, 3)})`; ctx.fillRect(0, 0, VIEW_W, VIEW_H); }
	ctx.restore();
	if (spec.sheet) drawSheet(ctx, spec.sheet, fade, now);
	if (REDUCED_MOTION_OW) return;
	ctx.save();
	ctx.lineWidth = 1;
	ctx.globalAlpha = fade;
	for (const p of fx.parts) {
		p.x += (spec.vx * p.vj + (spec.sway ? Math.sin(now / 700 + p.a * 40) * spec.sway : 0)) * dt;
		p.y += spec.vy * p.vj * dt;
		if ((spec.vy < 0 ? p.y < -12 : p.y > VIEW_H + 12) || p.x < -24 || p.x > VIEW_W + 24) Object.assign(p, spawnWeatherPart(spec, false));
		spec.draw(ctx, p);
	}
	ctx.restore();
	// rain on the ground (past the REDUCED_MOTION_OW gate)
	if (spec.ripples) {
		fx.rippleAcc = (fx.rippleAcc || 0) + dt;
		while (fx.rippleAcc > 0.05) { fx.rippleAcc -= 0.05; fx.ripples.push({ x: Math.random() * VIEW_W, y: VIEW_H * (0.5 + Math.random() * 0.5), t: 0 }); }
		fx.ripples = fx.ripples.filter(r => (r.t += dt) < 0.5);
		ctx.save(); ctx.strokeStyle = 'rgba(190,215,255,1)'; ctx.lineWidth = 1;
		for (const r of fx.ripples) { const rp = r.t / 0.5; ctx.globalAlpha = 0.4 * (1 - rp) * fade; ctx.beginPath(); ctx.ellipse(r.x, r.y, 2 + rp * 10, (2 + rp * 10) * 0.4, 0, 0, Math.PI * 2); ctx.stroke(); }
		ctx.restore();
	}
	// lightning: a thunderstorm's, not every shower's
	if (spec.bolts) {
		fx.nextBolt = fx.nextBolt || now + 6000 + Math.random() * 12000;
		if (now > fx.nextBolt && !fx.bolt) { fx.bolt = now; fx.nextBolt = now + 9000 + Math.random() * 15000; }
		if (fx.bolt) {
			const age = now - fx.bolt;
			if (age > 520) fx.bolt = null;
			else {
				const a = age < 90 ? 0.15 + 0.5 * (1 - age / 90) : (age > 160 && age < 260) ? 0.3 * (1 - (age - 160) / 100) : 0;
				if (a > 0) { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#e0e8ff'; ctx.fillRect(0, 0, VIEW_W, VIEW_H); ctx.restore(); }
			}
		}
	}
}
