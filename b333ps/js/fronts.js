// b333ps/js/fronts.js — what a restaurant's building looks like. (Owner, 2026-12-07: "make the restaurants actually
// look like the places they are supposed to be".) No DOM, no three.js: scenery.js's buildTown hands this its own
// drawing kit and this adds the triangles, so a restaurant is drawn in the same goes as the rest of the town.
//
// Which place has which look is brands.js's to say (every real name is there and nowhere else): each brand has a
// `look { form, wall, trim, roof, stripe, awning, sign, ink, ... }`. This file only knows the FORMS, which are kinds
// of building and nobody's own: the shapes and colours are drawn in our own style, and no company's logo is copied.
//
//   FORMS: the forms there are.  A form that stands ALONE is a building of its own, one storey with its own roof,
//     whatever the map's building was; the others (front, mill) dress the street level of the building that is there.
//       box      a flat roof behind a deep band of colour (a fascia), a thin stripe under it
//       mansard  a steep roof all round, sloping in to a flat top
//       gable    a pitched roof, its ridge along the street; `cupola: true` puts a little tower on the ridge
//       mission  stucco, a tiled edge, a stepped parapet over the door
//       tower    a box with a tall blade of colour beside the door
//       diner    a diner car: low and long, a band of colour under the windows, a rounded-off roof
//       front    a painted shopfront in a row: its surround, its window, its awning
//       mill     a front, in a brick mill with a chimney
//   alone(look) -> bool           heightOf(look, b) -> how tall it is drawn (metres)
//   signAt(look, b) -> { up, out }   where the name goes on its front
//   dress(kit, b, look, h)        the roof, the front and the trimmings. kit { col (a THREE.Color), box(cx, cy, cz, yaw, sx, sy, sz), quad, tri, ref(x, y, z) }
//   stripes(look) -> the awning's colours, in order ([] = it has none)
export const FORMS = Object.freeze(['box', 'mansard', 'gable', 'mission', 'tower', 'diner', 'front', 'mill']);
const ALONE = new Set(['box', 'mansard', 'gable', 'mission', 'tower', 'diner']), TALL = { box: 4.1, mansard: 3.3, gable: 4.0, mission: 3.9, tower: 4.1, diner: 3.0 };
const GLASS = '#2c3644', DARK = '#3b3f46';

export const alone = (look) => !!look && ALONE.has(look.form);
export const heightOf = (look, b) => (alone(look) ? TALL[look.form] : b.hy * 2);
export const signAt = (look, b) => (!look ? { up: Math.min(b.hy * 2 - 0.8, 3.9), out: 0.36 } : look.form === 'box' || look.form === 'tower' ? { up: TALL.box - 0.62, out: 0.5 } : look.form === 'diner' ? { up: TALL.diner + 0.75, out: -0.44 } : look.form === 'front' || look.form === 'mill' ? { up: 3.05, out: 0.36 } : look.form === 'mission' ? { up: TALL.mission + 0.78, out: 0.13 } : look.form === 'gable' ? { up: 3.42, out: 0.36, tall: 0.86 } : { up: 2.95, out: 0.36 });
export const stripes = (look) => (!look || !look.awning ? [] : Array.isArray(look.awning) ? look.awning : [look.awning]);

export function dress(kit, b, look, h) {
	const { col, box, quad, tri, ref } = kit, c = Math.cos(b.yaw), s = Math.sin(b.yaw);
	const P = (x, y, z) => [b.x + x * c + z * s, y, b.z - x * s + z * c];
	const lbox = (x, y, z, sx, sy, sz) => { const p = P(x, y, z); box(p[0], p[1], p[2], b.yaw, sx, sy, sz); };
	const hx = b.hx, hz = b.hz, F = look.form, wall = look.wall || '#d8d2c4', trim = look.trim || wall, roof = look.roof || DARK;
	// ---- the roof
	if (F === 'mansard') {
		const o = 0.4, i = Math.min(1.1, hx * 0.4, hz * 0.4), up = 1.5, A = P(-hx - o, h, -hz - o), B = P(hx + o, h, -hz - o), C = P(hx + o, h, hz + o), D = P(-hx - o, h, hz + o), E = P(-hx + i, h + up, -hz + i), G = P(hx - i, h + up, -hz + i), H = P(hx - i, h + up, hz - i), I = P(-hx + i, h + up, hz - i);
		col.set(roof); ref(...P(0, h, 0)); quad(A, B, G, E); quad(B, C, H, G); quad(C, D, I, H); quad(D, A, E, I);
		col.set(DARK); ref(...P(0, h, 0)); quad(E, G, H, I);
		col.set(trim); lbox(0, h + 0.02, 0, hx * 2 + 0.95, 0.2, hz * 2 + 0.95);   // (the eaves)
		if (look.stripe) { col.set(look.stripe); lbox(0, h + up + 0.06, 0, (hx - i) * 2 + 0.2, 0.14, (hz - i) * 2 + 0.2); }
	} else if (F === 'gable') {
		const o = 0.45, up = Math.min(2.4, hz * 0.7), A = P(-hx - o, h, -hz - o), B = P(hx + o, h, -hz - o), C = P(hx + o, h, hz + o), D = P(-hx - o, h, hz + o), E = P(-hx - o, h + up, 0), G = P(hx + o, h + up, 0);
		col.set(roof); ref(...P(0, h + 0.3, 0)); quad(A, B, G, E); quad(D, C, G, E);
		col.set(wall); tri(P(-hx, h, -hz), P(-hx, h, hz), P(-hx, h + up * 0.93, 0), [0, 0], [0, 0], [0, 0]); tri(P(hx, h, -hz), P(hx, h, hz), P(hx, h + up * 0.93, 0), [0, 0], [0, 0], [0, 0]);
		col.set(trim); lbox(0, h - 0.12, -hz - 0.1, hx * 2 + 0.3, 0.24, 0.2);
		if (look.cupola) { col.set(trim); lbox(0, h + up + 0.4, 0, 1.2, 1.0, 1.2); col.set(roof); const t = h + up + 0.9, a = P(-0.8, t, -0.8), d = P(0.8, t, -0.8), e = P(0.8, t, 0.8), f = P(-0.8, t, 0.8), top = P(0, t + 0.8, 0); ref(...P(0, t, 0)); tri(a, d, top, [0, 0], [0, 0], [0, 0]); tri(d, e, top, [0, 0], [0, 0], [0, 0]); tri(e, f, top, [0, 0], [0, 0], [0, 0]); tri(f, a, top, [0, 0], [0, 0], [0, 0]); }
	} else if (F === 'diner') {
		col.set(roof); lbox(0, h + 0.15, 0, hx * 2 + 0.3, 0.3, hz * 2 + 0.3); lbox(0, h + 0.45, 0, hx * 2 - 0.5, 0.3, Math.max(1, hz * 2 - 0.9)); lbox(0, h + 0.7, 0, hx * 2 - 1.6, 0.2, Math.max(0.6, hz * 2 - 2.2));
	} else if (alone(look)) {
		col.set(DARK); lbox(0, h + 0.1, 0, hx * 2 + 0.2, 0.2, hz * 2 + 0.2);
	}
	// ---- the trimmings of each form
	if (F === 'box' || F === 'tower') {
		col.set(trim); lbox(0, h - 0.6, 0, hx * 2 + 0.36, 1.25, hz * 2 + 0.36);   // (the fascia: the name goes on it)
		if (look.stripe) { col.set(look.stripe); lbox(0, h - 1.36, 0, hx * 2 + 0.4, 0.26, hz * 2 + 0.4); }
		if (F === 'tower') { const w = Math.min(2.6, hx * 0.5), x = -hx + w / 2 + 0.3; col.set(look.blade || trim); lbox(x, (h + 1.9) / 2, -hz - 0.1, w, h + 1.9, 0.7); }
	}
	if (F === 'mission') {
		col.set(roof); lbox(0, h + 0.12, 0, hx * 2 + 0.6, 0.26, hz * 2 + 0.6);   // (the tiled edge)
		col.set(wall); const pw = Math.min(hx * 1.9, Math.max(hx, 5.6)); lbox(0, h + 0.75, -hz + 0.15, pw, 1.3, 0.5); lbox(0, h + 1.6, -hz + 0.15, pw * 0.56, 0.5, 0.5);   // (the stepped parapet)
		col.set(roof); lbox(0, h + 1.92, -hz + 0.15, pw * 0.64, 0.16, 0.62);
		if (look.stripe) { col.set(look.stripe); lbox(0, h - 0.5, -hz - 0.06, hx * 2 + 0.1, 0.5, 0.16); }
	}
	// ---- the front, at street level
	if (F === 'diner') {
		col.set(trim); lbox(0, 0.65, 0, hx * 2 + 0.12, 1.3, hz * 2 + 0.12);   // (the band of colour under the windows, all round)
		col.set(GLASS); lbox(0, 1.9, 0, hx * 2 + 0.1, 0.95, hz * 2 + 0.1); if (kit.show) kit.show(b, -hx, hx, 1.44, 2.38, 0.07, { gap: 0.58, eats: true });   // (the row of windows, all round)
		if (look.stripe) { col.set(look.stripe); lbox(0, 2.52, 0, hx * 2 + 0.14, 0.16, hz * 2 + 0.14); lbox(0, 1.36, 0, hx * 2 + 0.16, 0.1, hz * 2 + 0.16); }
		col.set(trim); lbox(0, h + 0.75, -hz + 0.6, Math.min(hx * 1.7, 10), 1.25, 0.25);   // (the board on the roof the name is on)
	} else if (F === 'front' || F === 'mill') {
		col.set(wall); lbox(0, 1.8, -hz - 0.12, hx * 1.9, 3.6, 0.3);   // (the painted surround)
		col.set(GLASS); lbox(0, 1.3, -hz - 0.2, hx * 1.45, 2.2, 0.3); if (kit.show) kit.show(b, -hx * 0.725, hx * 0.725, 0.44, 2.38, 0.37, { gap: 0.58, eats: true });
		col.set(trim); lbox(0, 0.22, -hz - 0.24, hx * 1.5, 0.44, 0.3); lbox(0, 3.62, -hz - 0.16, hx * 1.94, 0.16, 0.4);   // (the stall riser under the window, the cornice over the name)
		if (F === 'mill') { col.set(look.body || '#9a4b35'); lbox(hx * 0.55, h + 3, hz * 0.4, 1.5, 6, 1.5); col.set(DARK); lbox(hx * 0.55, h + 6.1, hz * 0.4, 1.8, 0.25, 1.8); }
	} else {
		col.set(GLASS); lbox(0, 1.3, -hz - 0.12, hx * 1.84, 2.6, 0.3); if (kit.show) kit.show(b, -hx * 0.92, hx * 0.92, 0.12, 2.56, 0.29, { gap: 0.58, eats: true });
		// (posts between the panes, in the trim's colour, so the glass reads as a shopfront and not a hole)
		col.set(look.post || trim); const n = Math.max(2, Math.round(hx * 1.84 / 2.4)); for (let k = 0; k <= n; k++) lbox(-hx * 0.92 + k * hx * 1.84 / n, 1.3, -hz - 0.16, 0.14, 2.6, 0.3);
		if (look.shutters) { col.set(look.shutters); for (const x of [-hx * 0.97, hx * 0.97]) lbox(x, 1.6, -hz - 0.2, 0.5, 2.0, 0.2); }
	}
}
