// b333ps/js/beeps.js — Beeps, the main character, made by code. (Plans/B333PS_SIMULATOR_PLAN.md section 7)
// Modelled from the owner's photo (2026-12-01), as a low-poly caricature in the game's style: a big head, big eyes,
// no nose, flat colours. What is his: long curly dark hair parted in the middle, a moustache and a chin beard, a
// baggy cream hoodie printed with branches and oak leaves, its sleeves pushed up, tattoos on both forearms, a dark
// band on his left wrist, blue jeans, dark trainers.
//
//   const beeps = makeBeeps(THREE);
//   scene.add(beeps.group);                 feet at the group's origin, facing +Z, about 2.1 units tall (hair and all)
//   beeps.pose('stand' | 'walk' | 'drive', seconds)      each frame: how he holds himself now
// Everything is three.js meshes with flat-shaded materials; the hoodie's print is drawn into a canvas.
const SKIN = '#dcb08c', SKIN_DARK = '#bd8f6b', HAIR = '#3b2719', HAIR_LIGHT = '#6a4a2f', JEANS = '#5d7fa8', JEANS_DARK = '#48658a', SHOE = '#2d2f33', SOLE = '#1a1b1e', CREAM = '#ece2c6';

/** A whole number from a seed: the same every time, so the model is the same on every machine. */
function rng(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }

/** The hoodie's print: cream, with brown branches and oak leaves in greens, olive and rust. -> a canvas */
export function hoodiePrint(doc = document, size = 256) {
	const c = doc.createElement('canvas'); c.width = c.height = size;
	const g = c.getContext('2d'), r = rng(333);
	g.fillStyle = CREAM; g.fillRect(0, 0, size, size);
	const leaf = (x, y, a, s, col) => {
		g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = col;
		g.beginPath();   // an oak leaf: a long shape with lobes down each side
		g.moveTo(0, -s);
		for (let i = 0; i <= 4; i++) { const yy = -s + (i + 0.5) * (2 * s / 5); g.quadraticCurveTo(s * 0.62, yy - s * 0.16, s * 0.34, yy + s * 0.08); }
		g.lineTo(0, s);
		for (let i = 4; i >= 0; i--) { const yy = -s + (i + 0.5) * (2 * s / 5); g.quadraticCurveTo(-s * 0.62, yy + s * 0.16, -s * 0.34, yy - s * 0.08); }
		g.closePath(); g.fill(); g.restore();
	};
	const LEAVES = ['#7d8f4e', '#5f7a3f', '#9aa25c', '#a8683a', '#8a4a3a', '#6b8a57'];
	for (let b = 0; b < 9; b++) {
		let x = r() * size, y = r() * size, a = r() * 6.28;
		g.strokeStyle = b % 3 ? '#7a4a36' : '#8e5a44'; g.lineWidth = 3 + r() * 3; g.lineCap = 'round';
		for (let seg = 0; seg < 5; seg++) {
			const nx = x + Math.cos(a) * 26, ny = y + Math.sin(a) * 26;
			// (drawn again wrapped round each edge, so the print has no seam)
			for (const ox of [-size, 0, size]) for (const oy of [-size, 0, size]) { g.beginPath(); g.moveTo(x + ox, y + oy); g.lineTo(nx + ox, ny + oy); g.stroke(); }
			for (let l = 0; l < 2; l++) { const la = a + (l ? 1 : -1) * (0.7 + r() * 0.6), lx = nx + Math.cos(la) * 12, ly = ny + Math.sin(la) * 12, s = 9 + r() * 6, col = LEAVES[Math.floor(r() * LEAVES.length)]; for (const ox of [-size, 0, size]) for (const oy of [-size, 0, size]) leaf(lx + ox, ly + oy, la + Math.PI / 2, s, col); }
			x = nx; y = ny; a += (r() - 0.5) * 1.1;
		}
	}
	return c;
}

export function makeBeeps(THREE, doc = (typeof document !== 'undefined' ? document : null)) {
	const flat = (color) => new THREE.MeshLambertMaterial({ color, flatShading: true });
	const M = { skin: flat(SKIN), skinDark: flat(SKIN_DARK), hair: flat(HAIR), hairLight: flat(HAIR_LIGHT), jeans: flat(JEANS), jeansDark: flat(JEANS_DARK), shoe: flat(SHOE), sole: flat(SOLE), white: new THREE.MeshBasicMaterial({ color: '#fdfdf8' }), dark: new THREE.MeshBasicMaterial({ color: '#1d1512' }), ink: flat('#2a2f36'), band: flat('#15161a'), cuff: flat('#d9cdaa') };
	let print = null;
	if (doc) { print = new THREE.CanvasTexture(hoodiePrint(doc)); print.wrapS = print.wrapT = THREE.RepeatWrapping; print.colorSpace = THREE.SRGBColorSpace; print.repeat.set(2, 1.4); }
	M.hoodie = new THREE.MeshLambertMaterial(print ? { map: print, flatShading: true } : { color: CREAM, flatShading: true });
	const group = new THREE.Group(), parts = {};
	const mesh = (geo, mat, x = 0, y = 0, z = 0, parent = group) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };
	const pivot = (x, y, z, parent = group) => { const p = new THREE.Group(); p.position.set(x, y, z); parent.add(p); return p; };
	const ball = (r, d = 0) => new THREE.IcosahedronGeometry(r, d);

	// ---- hips and legs: blue jeans, dark trainers
	const hips = parts.hips = pivot(0, 0.92, 0);
	mesh(new THREE.BoxGeometry(0.44, 0.22, 0.28), M.jeans, 0, 0, 0, hips);
	for (const side of [-1, 1]) {
		const leg = parts[side < 0 ? 'legR' : 'legL'] = pivot(side * 0.12, -0.06, 0, hips);
		mesh(new THREE.CylinderGeometry(0.115, 0.1, 0.42, 7), M.jeans, 0, -0.21, 0, leg);
		const shin = parts[side < 0 ? 'shinR' : 'shinL'] = pivot(0, -0.42, 0, leg);
		mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.36, 7), M.jeansDark, 0, -0.18, 0, shin);
		mesh(new THREE.BoxGeometry(0.17, 0.1, 0.3), M.shoe, 0, -0.37, 0.05, shin);
		mesh(new THREE.BoxGeometry(0.18, 0.04, 0.32), M.sole, 0, -0.42, 0.05, shin);
	}

	// ---- the hoodie: baggy, wider at the hem, with a pocket and a hood lying on the back
	const chest = parts.chest = pivot(0, 0.94, 0);
	const body = mesh(new THREE.CylinderGeometry(0.27, 0.34, 0.56, 8), M.hoodie, 0, 0.26, 0, chest); body.scale.z = 0.78;
	mesh(new THREE.CylinderGeometry(0.345, 0.33, 0.07, 8), M.cuff, 0, 0, 0, chest).scale.z = 0.78;      // the hem's rib
	{ const g = new THREE.BoxGeometry(0.3, 0.14, 0.05), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.3, uv.getY(i) * 0.16); mesh(g, M.hoodie, 0, 0.14, 0.25, chest); }   // the pocket (the print at the body's scale)
	const shoulders = mesh(new THREE.CylinderGeometry(0.2, 0.3, 0.14, 8), M.hoodie, 0, 0.58, 0, chest); shoulders.scale.z = 0.8;
	mesh(ball(0.17), M.hoodie, 0, 0.6, -0.17, chest).scale.set(1.25, 0.7, 0.75);                         // the hood
	for (const side of [-1, 1]) {
		const arm = parts[side < 0 ? 'armR' : 'armL'] = pivot(side * 0.3, 0.55, 0, chest);
		mesh(new THREE.CylinderGeometry(0.105, 0.115, 0.3, 7), M.hoodie, 0, -0.14, 0, arm);              // the sleeve, pushed up to the elbow
		mesh(new THREE.TorusGeometry(0.105, 0.045, 5, 8), M.hoodie, 0, -0.29, 0, arm).rotation.x = Math.PI / 2;   // ...where it bunches
		const fore = parts[side < 0 ? 'foreR' : 'foreL'] = pivot(0, -0.3, 0, arm);
		mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.26, 6), M.skin, 0, -0.13, 0, fore);
		// tattoos: small dark shapes on the forearm (more on his left, as in the photo)
		mesh(new THREE.BoxGeometry(0.03, 0.045, 0.012), M.ink, 0.01, -0.09, 0.052, fore).rotation.z = 0.5;
		if (side > 0) mesh(new THREE.BoxGeometry(0.022, 0.022, 0.012), M.ink, -0.015, -0.15, 0.05, fore);
		if (side > 0) { mesh(new THREE.BoxGeometry(0.012, 0.04, 0.035), M.ink, 0.054, -0.17, 0, fore); mesh(new THREE.TorusGeometry(0.053, 0.012, 4, 8), M.band, 0, -0.235, 0, fore).rotation.x = Math.PI / 2; }
		else mesh(new THREE.BoxGeometry(0.012, 0.04, 0.03), M.ink, -0.055, -0.08, 0, fore);
		mesh(ball(0.065), M.skin, 0, -0.3, 0, fore).scale.set(0.9, 1.1, 0.7);                            // the hand
	}

	// ---- the head: big, as the style has it. Big eyes, heavy brows, no nose; a moustache and a chin beard
	const head = parts.head = pivot(0, 1.6, 0);
	mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.1, 6), M.skinDark, 0, -0.05, 0, head);                 // the neck
	const skull = mesh(ball(0.21, 1), M.skin, 0, 0.2, 0, head); skull.scale.set(0.92, 1.08, 0.95);
	mesh(new THREE.BoxGeometry(0.2, 0.1, 0.16), M.skin, 0, 0.03, 0.06, head);                            // the jaw
	for (const side of [-1, 1]) {
		const eye = mesh(new THREE.CircleGeometry(0.046, 10), M.white, side * 0.078, 0.222, 0.193, head); eye.rotation.y = side * 0.25;
		const pupil = parts[side < 0 ? 'pupilR' : 'pupilL'] = mesh(new THREE.CircleGeometry(0.027, 8), M.dark, side * 0.08, 0.214, 0.197, head); pupil.rotation.y = side * 0.25;
		mesh(new THREE.BoxGeometry(0.1, 0.03, 0.03), M.hair, side * 0.08, 0.3, 0.19, head).rotation.z = -side * 0.14;   // a heavy brow
		mesh(new THREE.BoxGeometry(0.104, 0.04, 0.03), M.skinDark, side * 0.078, 0.252, 0.196, head).rotation.y = side * 0.25;   // the lid: half shut, unbothered
		mesh(ball(0.035), M.skin, side * 0.2, 0.19, 0, head).scale.set(0.5, 1, 0.8);                      // an ear (mostly under the hair)
	}
	mesh(new THREE.BoxGeometry(0.15, 0.035, 0.04), M.hair, 0, 0.115, 0.2, head);                         // the moustache
	for (const side of [-1, 1]) mesh(new THREE.BoxGeometry(0.035, 0.06, 0.035), M.hair, side * 0.075, 0.09, 0.195, head).rotation.z = side * 0.3;
	mesh(new THREE.BoxGeometry(0.07, 0.014, 0.02), M.skinDark, 0, 0.075, 0.2, head);                     // the mouth: a flat line
	const beard = mesh(ball(0.07), M.hair, 0, -0.01, 0.13, head); beard.scale.set(0.9, 1.25, 0.8);      // the chin beard

	// ---- the hair: parted in the middle, long past the shoulders, curly. A cap on the skull, then clumps down each
	// side and the back, getting lighter and looser toward the ends
	const hair = parts.hair = pivot(0, 0, 0, head);
	for (const side of [-1, 1]) { const cap = mesh(ball(0.2, 1), M.hair, side * 0.03, 0.288, -0.015, hair); cap.scale.set(0.9, 0.9, 1.04); }
	const r = rng(7);
	const strands = [];
	for (const side of [-1, 1]) for (const [x, z, len] of [[0.215, 0.07, 8], [0.235, -0.02, 9], [0.222, -0.11, 9], [0.155, -0.195, 9], [0.19, 0.125, 6]]) strands.push([side * x, z, len]);
	strands.push([0.06, -0.225, 9], [-0.06, -0.225, 9], [0, -0.23, 8]);
	parts.curls = [];
	for (const [x0, z0, len] of strands) for (let i = 0; i < len; i++) {
		const k = i / (len - 1), spread = 1 + k * 0.24;
		// (the strands by the face fall forward over the chest, clear of the face itself)
		const curl = mesh(ball(0.043 + r() * 0.022), k > 0.5 && r() > 0.4 ? M.hairLight : M.hair, x0 * spread + (r() - 0.5) * 0.04, 0.32 - i * 0.082, z0 * (1 + k * 0.2) + (r() - 0.5) * 0.04 + (z0 > 0.05 ? k * 0.1 : 0), hair);
		curl.rotation.set(r() * 3, r() * 3, r() * 3); curl.scale.set(1, 1.15 + r() * 0.3, 1);
		parts.curls.push({ m: curl, y: curl.position.y, k, ph: r() * 6.28 });
	}

	const lerp = (a, b, t) => a + (b - a) * t;
	/** How he holds himself now. kind: 'stand' | 'walk' | 'drive'; t: seconds. */
	function pose(kind = 'stand', t = 0) {
		const s = Math.sin(t * 8.5), breathe = Math.sin(t * 1.6);
		const P = parts, walk = kind === 'walk', drive = kind === 'drive';
		group.position.y = 0;
		P.hips.position.y = drive ? 0.56 : 0.92 + (walk ? Math.abs(Math.cos(t * 8.5)) * 0.03 : 0);
		P.chest.position.y = P.hips.position.y + 0.08; P.head.position.y = P.hips.position.y + 0.74 + (walk ? 0 : breathe * 0.004);
		P.chest.rotation.set(drive ? -0.12 : walk ? 0.06 : 0, walk ? -s * 0.1 : 0, 0);
		P.head.rotation.set(walk ? 0.02 : drive ? 0.04 : Math.sin(t * 0.5) * 0.03, walk ? s * 0.04 : Math.sin(t * 0.37) * 0.12, 0);
		for (const [side, leg, shin, arm, fore] of [[1, P.legL, P.shinL, P.armL, P.foreL], [-1, P.legR, P.shinR, P.armR, P.foreR]]) {
			const ph = walk ? Math.sin(t * 8.5 + (side > 0 ? 0 : Math.PI)) : 0;
			leg.rotation.set(drive ? -1.45 : -ph * 0.6, 0, drive ? side * 0.12 : 0);
			shin.rotation.set(drive ? 1.25 : Math.max(0, -ph) * 0.9 + (walk ? 0.12 : 0), 0, 0);
			arm.rotation.set(drive ? -1.05 : ph * 0.55, 0, side * (drive ? -0.18 : lerp(0.16, 0.1, walk ? 1 : 0)));
			fore.rotation.set(drive ? -0.55 : -(walk ? 0.35 + Math.max(0, ph) * 0.4 : 0.12), 0, 0);
		}
		// the hair has a little life: its ends sway, more when he walks
		for (const c of P.curls) c.m.position.y = c.y + Math.sin(t * (walk ? 8.5 : 1.6) + c.ph) * 0.008 * c.k * (walk ? 2.2 : 1);
	}
	pose('stand', 0);
	return { group, parts, pose, height: 2.1, materials: M };
}
