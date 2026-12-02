// b333ps/js/maggie.js — Maggie, Beeps's girlfriend, made by code. (Plans/B333PS_SIMULATOR_PLAN.md: the day's last
// order is hers.) Modelled from the owner's photo (2026-12-01), in the game's style like Beeps (beeps.js): a big head,
// big eyes, no nose, flat colours. What is hers: long straight auburn hair under a navy bandana, round wire glasses,
// freckles, a wide smile, a small ring where the nose would be, a navy sweatshirt with arched orange lettering, a
// gold chain with a bar on it. She is a little shorter than Beeps.
// The photo shows her from the chest up: the dark leggings and white trainers are my guess, for the owner to correct.
//
//   const maggie = makeMaggie(THREE);   scene.add(maggie.group);   maggie.pose('stand' | 'walk' | 'drive', seconds)
import { rng, poser } from './rig.js';

const SKIN = '#f1cdb0', SKIN_DARK = '#d9a988', HAIR = '#b0532c', HAIR_LIGHT = '#cf7741', NAVY = '#33457a', NAVY_DARK = '#27355f', BANDANA = '#2f4468', LEG = '#23262d', SHOE = '#f2f2ee', SOLE = '#c9c9c4', GOLD = '#d9b45a';

/** The sweatshirt's front: arched orange capitals over a line of white script. -> a canvas (see-through round the words) */
export function sweatshirtPrint(doc = document, w = 256, h = 160) {
	const c = doc.createElement('canvas'); c.width = w; c.height = h;
	const g = c.getContext('2d');
	g.clearRect(0, 0, w, h);
	const top = 'THE MOUNTAINS', R = 210, cx = w / 2, cy = 250, span = 1.0;
	g.font = 'bold 30px Georgia, "Times New Roman", serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
	for (let i = 0; i < top.length; i++) {
		const a = -span / 2 + (i / (top.length - 1)) * span;
		g.save(); g.translate(cx + Math.sin(a) * R, cy - Math.cos(a) * R); g.rotate(a);
		g.fillStyle = '#e8743a'; g.fillText(top[i], 0, 0); g.strokeStyle = '#f6c9a8'; g.lineWidth = 1; g.strokeText(top[i], 0, 0);
		g.restore();
	}
	g.font = 'italic 34px "Brush Script MT", "Segoe Script", cursive'; g.fillStyle = '#eef2f8'; g.fillText('are Calling', cx, 112);
	return c;
}

export function makeMaggie(THREE, doc = (typeof document !== 'undefined' ? document : null)) {
	const flat = (color) => new THREE.MeshLambertMaterial({ color, flatShading: true });
	const glow = (color, k) => new THREE.MeshLambertMaterial({ color, flatShading: true, emissive: color, emissiveIntensity: k });
	const M = { skin: glow(SKIN, 0.32), skinDark: glow(SKIN_DARK, 0.2), hair: flat(HAIR), hairLight: flat(HAIR_LIGHT), top: flat(NAVY), topDark: flat(NAVY_DARK), bandana: flat(BANDANA), leg: flat(LEG), shoe: flat(SHOE), sole: flat(SOLE), gold: flat(GOLD),
		white: new THREE.MeshBasicMaterial({ color: '#fdfdf8' }), iris: new THREE.MeshBasicMaterial({ color: '#6f8f9c' }), dark: new THREE.MeshBasicMaterial({ color: '#1d1512' }), brow: flat('#8a4a2c'), freckle: new THREE.MeshBasicMaterial({ color: '#c98f6a' }), lip: flat('#c9706a'), wire: new THREE.MeshBasicMaterial({ color: '#e3d3a0' }) };
	M.print = null;
	if (doc) { const tex = new THREE.CanvasTexture(sweatshirtPrint(doc)); tex.colorSpace = THREE.SRGBColorSpace; M.print = new THREE.MeshBasicMaterial({ map: tex, transparent: true }); }
	const group = new THREE.Group(), parts = {};
	const mesh = (geo, mat, x = 0, y = 0, z = 0, parent = group) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };
	const pivot = (x, y, z, parent = group) => { const p = new THREE.Group(); p.position.set(x, y, z); parent.add(p); return p; };
	const ball = (r, d = 0) => new THREE.IcosahedronGeometry(r, d);
	const HIP = 0.86;

	// ---- hips and legs: dark leggings, white trainers
	const hips = parts.hips = pivot(0, HIP, 0);
	mesh(new THREE.BoxGeometry(0.38, 0.2, 0.25), M.leg, 0, 0, 0, hips);
	for (const side of [-1, 1]) {
		const leg = parts[side < 0 ? 'legR' : 'legL'] = pivot(side * 0.1, -0.06, 0, hips);
		mesh(new THREE.CylinderGeometry(0.095, 0.08, 0.39, 7), M.leg, 0, -0.195, 0, leg);
		const shin = parts[side < 0 ? 'shinR' : 'shinL'] = pivot(0, -0.39, 0, leg);
		mesh(new THREE.CylinderGeometry(0.078, 0.062, 0.33, 7), M.leg, 0, -0.165, 0, shin);
		mesh(new THREE.BoxGeometry(0.14, 0.09, 0.26), M.shoe, 0, -0.345, 0.045, shin);
		mesh(new THREE.BoxGeometry(0.15, 0.035, 0.28), M.sole, 0, -0.39, 0.045, shin);
	}

	// ---- the sweatshirt: navy, a crew neck, its lettering on the front; a gold chain with a bar on it
	const chest = parts.chest = pivot(0, HIP + 0.08, 0);
	const body = mesh(new THREE.CylinderGeometry(0.22, 0.27, 0.5, 8), M.top, 0, 0.23, 0, chest); body.scale.z = 0.76;
	mesh(new THREE.CylinderGeometry(0.275, 0.265, 0.06, 8), M.topDark, 0, 0, 0, chest).scale.z = 0.76;   // the hem's rib
	const shoulders = mesh(new THREE.CylinderGeometry(0.15, 0.24, 0.12, 8), M.top, 0, 0.52, 0, chest); shoulders.scale.z = 0.8;
	mesh(new THREE.TorusGeometry(0.1, 0.022, 5, 10), M.topDark, 0, 0.585, 0, chest).rotation.x = Math.PI / 2;   // the neck's rib
	if (M.print) parts.print = mesh(new THREE.PlaneGeometry(0.36, 0.225), M.print, 0, 0.3, 0.196, chest);
	for (const side of [-1, 1]) { const link = mesh(new THREE.BoxGeometry(0.005, 0.2, 0.005), M.gold, side * 0.04, 0.475, 0.19, chest); link.rotation.z = side * 0.38; link.rotation.x = -0.16; }
	parts.pendant = mesh(new THREE.BoxGeometry(0.016, 0.06, 0.016), M.gold, 0, 0.36, 0.212, chest);
	for (const side of [-1, 1]) {
		const arm = parts[side < 0 ? 'armR' : 'armL'] = pivot(side * 0.25, 0.5, 0, chest);
		mesh(new THREE.CylinderGeometry(0.085, 0.08, 0.3, 7), M.top, 0, -0.14, 0, arm);
		const fore = parts[side < 0 ? 'foreR' : 'foreL'] = pivot(0, -0.29, 0, arm);
		mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.2, 7), M.top, 0, -0.1, 0, fore);                 // the sleeve, to the wrist
		mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.045, 7), M.topDark, 0, -0.215, 0, fore);        // its cuff
		mesh(ball(0.055), M.skin, 0, -0.275, 0, fore).scale.set(0.9, 1.1, 0.7);                         // the hand
	}

	// ---- the head: the style's big one. Round glasses over big eyes, freckles, a wide smile
	const head = parts.head = pivot(0, HIP + 0.72, 0);
	mesh(new THREE.CylinderGeometry(0.06, 0.068, 0.1, 6), M.skinDark, 0, -0.05, 0, head);
	const skull = mesh(ball(0.2, 1), M.skin, 0, 0.19, 0, head); skull.scale.set(0.92, 1.06, 0.95); skull.rotation.y = 0.63;   // (turned so a flat face of the shape, not a point, is her forehead)
	mesh(new THREE.BoxGeometry(0.17, 0.09, 0.15), M.skin, 0, 0.03, 0.055, head);                         // the jaw, softer than his
	for (const side of [-1, 1]) {
		const tilt = side * 0.25;
		mesh(new THREE.CircleGeometry(0.04, 12), M.white, side * 0.074, 0.212, 0.184, head).rotation.y = tilt;
		mesh(new THREE.CircleGeometry(0.03, 10), M.iris, side * 0.075, 0.208, 0.187, head).rotation.y = tilt;
		parts[side < 0 ? 'pupilR' : 'pupilL'] = mesh(new THREE.CircleGeometry(0.016, 8), M.dark, side * 0.075, 0.208, 0.19, head);
		mesh(new THREE.BoxGeometry(0.09, 0.03, 0.02), M.skin, side * 0.074, 0.246, 0.186, head).rotation.y = tilt;   // the lid: eyes that are smiling too
		mesh(new THREE.BoxGeometry(0.075, 0.014, 0.02), M.brow, side * 0.076, 0.288, 0.182, head).rotation.z = side * 0.1;   // a light brow, lifted
		const lens = mesh(new THREE.TorusGeometry(0.06, 0.0035, 4, 16), M.wire, side * 0.076, 0.214, 0.198, head); lens.rotation.y = tilt;   // the glasses: round wire
		(parts.lenses = parts.lenses || []).push(lens);
		mesh(new THREE.BoxGeometry(0.005, 0.005, 0.2), M.wire, side * 0.166, 0.222, 0.09, head);          // their arms
		for (const [fx, fy] of [[0.045, 0.145], [0.075, 0.13], [0.105, 0.148], [0.062, 0.158], [0.09, 0.16]]) mesh(new THREE.CircleGeometry(0.006, 5), M.freckle, side * fx, fy, 0.195 - Math.abs(fx) * 0.14, head);   // freckles
		mesh(ball(0.03), M.skin, side * 0.19, 0.18, 0, head).scale.set(0.5, 1, 0.8);
	}
	mesh(new THREE.BoxGeometry(0.034, 0.004, 0.004), M.wire, 0, 0.224, 0.2, head);                       // the bridge
	for (let i = 0; i < 3; i++) mesh(new THREE.CircleGeometry(0.005, 5), M.freckle, (i - 1) * 0.022, 0.168 + (i % 2) * 0.008, 0.2, head);   // and freckles across the middle
	parts.ring = mesh(new THREE.TorusGeometry(0.011, 0.004, 4, 8), M.gold, 0.016, 0.142, 0.203, head);   // the small ring, where a nose would be
	// the smile: wide, teeth showing, the corners turned up
	parts.teeth = mesh(new THREE.BoxGeometry(0.1, 0.026, 0.02), M.white, 0, 0.09, 0.189, head);
	mesh(new THREE.BoxGeometry(0.104, 0.008, 0.022), M.lip, 0, 0.106, 0.189, head);                      // the lips: a thin line over the teeth and one under
	mesh(new THREE.BoxGeometry(0.086, 0.008, 0.022), M.lip, 0, 0.074, 0.189, head);
	for (const side of [-1, 1]) { const c = mesh(new THREE.BoxGeometry(0.03, 0.008, 0.022), M.lip, side * 0.06, 0.112, 0.184, head); c.rotation.z = side * 0.75; mesh(new THREE.BoxGeometry(0.02, 0.008, 0.022), M.lip, side * 0.05, 0.079, 0.186, head).rotation.z = -side * 0.6; }

	// ---- the hair: auburn, long and straight, under a navy bandana tied at the back
	const hair = parts.hair = pivot(0, 0, 0, head);
	for (const side of [-1, 1]) mesh(ball(0.19, 1), M.hair, side * 0.03, 0.265, -0.02, hair).scale.set(0.9, 0.88, 1.04);
	const band = mesh(ball(0.2, 1), M.bandana, 0, 0.315, -0.06, hair); band.scale.set(1.0, 0.62, 1.0); band.rotation.x = -0.34;   // the bandana: a kerchief hugging the top of the head, down toward the nape
	parts.bandana = band;
	mesh(ball(0.035), M.bandana, 0, 0.2, -0.2, hair).scale.set(1.6, 0.9, 0.8);                           // the knot
	const r = rng(21), locks = [];
	for (const side of [-1, 1]) for (const [x, z, len, w] of [[0.19, 0.075, 7, 0.07], [0.205, -0.01, 8, 0.08], [0.19, -0.1, 8, 0.085], [0.12, -0.175, 8, 0.09], [0.165, 0.125, 6, 0.055]]) locks.push([side * x, z, len, w]);
	locks.push([0.04, -0.195, 8, 0.09], [-0.04, -0.195, 8, 0.09]);
	parts.locks = []; parts.sway = [];
	for (const [x0, z0, len, w] of locks) {
		// straight hair: each lock is one long flat length falling close to the head, and a lighter end that moves
		const L = len * 0.082, turn = Math.atan2(x0, z0 + 0.0001), fwd = z0 > 0.05 ? 0.07 : 0;
		const top = mesh(new THREE.BoxGeometry(w, L * 0.68, 0.04), M.hair, x0, 0.27 - L * 0.34, z0 + fwd * 0.3, hair); top.rotation.y = turn + (r() - 0.5) * 0.15; top.rotation.x = fwd ? -0.12 : 0;
		const end = mesh(new THREE.BoxGeometry(w * 0.82, L * 0.36, 0.036), r() > 0.35 ? M.hairLight : M.hair, x0 * 1.04, 0.27 - L * 0.84, z0 * 1.04 + fwd * 0.55, hair); end.rotation.y = top.rotation.y; end.rotation.x = top.rotation.x;
		parts.locks.push(top, end); parts.sway.push({ m: end, y: end.position.y, k: 1, ph: r() * 6.28 });
	}

	const pose = poser(parts, { hip: HIP, seat: 0.52, chest: 0.08, head: 0.72 });
	pose('stand', 0);
	group.scale.setScalar(0.93);   // (she is the shorter of the two)
	return { group, parts, pose, height: 1.93, materials: M };
}
