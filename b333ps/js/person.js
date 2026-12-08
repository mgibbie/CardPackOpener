// b333ps/js/person.js — someone who ordered, standing at their door. (Owner, 2026-12-03: "generic character models to be
// the orderers".) One plain figure, made different sixty ways by its `look` (people.js): skin, hair and how it is worn,
// what they have on, how tall and how broad, glasses or not. Made by code from simple shapes; nothing is copied.
//
//   makePerson(THREE, look, sex) -> { group, wave(t), parts, dispose() }
//     group     stands on the ground at its own origin, facing its +Z. Two meshes: the figure, and the arm that waves
//     wave(t)   once a frame: the arm goes to and fro          rest()   the arm hangs at their side (it is made raised)
//     parts     how many shapes went into it (a test counts them)
export const PERSON = Object.freeze({ HEIGHT: 1.76 });

/**
 * The people on the pavements, all drawn in four goes: each of these is one shape for every one of them, coloured
 * per person (their trousers, their top, their skin, their hair). A figure stands on y = 0 facing +Z.
 */
export function pedShapes(THREE) {
	const merge = (list) => {
		const pos = [], nor = [], idx = [], M = new THREE.Matrix4(), V = new THREE.Vector3(), N3 = new THREE.Matrix3();
		for (const [g, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0] of list) {
			M.makeRotationX(rx).scale(V.set(sx, sy, sz)); M.setPosition(x, y, z); N3.getNormalMatrix(M);
			const at = pos.length / 3, p = g.attributes.position, n = g.attributes.normal;
			for (let i = 0; i < p.count; i++) { V.fromBufferAttribute(p, i).applyMatrix4(M); pos.push(V.x, V.y, V.z); V.fromBufferAttribute(n, i).applyMatrix3(N3).normalize(); nor.push(V.x, V.y, V.z); }
			for (const i of g.index.array) idx.push(i + at); g.dispose();
		}
		const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setIndex(idx);
		return geo;
	};
	const ball = (r) => new THREE.SphereGeometry(r, 6, 4), tube = (r0, r1, h) => new THREE.CylinderGeometry(r0, r1, h, 5, 1, true), slab = (w, h, d) => new THREE.BoxGeometry(w, h, d);
	return {
		legs: merge([[tube(0.075, 0.06, 0.8), -0.085, 0.46, 0], [tube(0.075, 0.06, 0.8), 0.085, 0.46, 0], [slab(0.1, 0.07, 0.25), -0.085, 0.035, 0.035], [slab(0.1, 0.07, 0.25), 0.085, 0.035, 0.035]]),
		top: merge([[tube(0.19, 0.16, 0.58), 0, 1.15, 0, 1, 1, 0.62], [ball(0.19), 0, 1.43, 0, 1, 0.34, 0.62], [tube(0.05, 0.045, 0.56), -0.235, 1.14, 0], [tube(0.05, 0.045, 0.56), 0.235, 1.14, 0]]),
		head: merge([[ball(0.15), 0, 1.64, 0, 0.94, 1.1, 1], [tube(0.055, 0.06, 0.1), 0, 1.5, 0], [ball(0.05), -0.235, 0.83, 0], [ball(0.05), 0.235, 0.83, 0]]),
		hair: merge([[new THREE.SphereGeometry(0.158, 6, 3, 0, Math.PI * 2, 0, Math.PI * 0.52), 0, 1.652, -0.012, 0.96, 1.1, 1.02, -0.22]]),
	};
}

// A look may also say, for the friends on his songs (each made from the owner's picture of them): style 'cathat' (a
// crocheted hat with ears; hat: its colour) or 'fringe' (hair cut straight across the brow); eyes (their colour);
// glasses 'frames' (dark frames, clear lenses); beard (its colour); mask (a covering over nose, mouth and neck);
// short (short sleeves); pendant (something hung round the neck); hood (a hooded top's hood, strings and pocket);
// print (blossoms of that colour across the chest); style 'braids' (two long plaits down the
// front); glasses 'hearts' (heart-shaped tinted ones; lens: their colour); bare (no sleeves at all); crop (the top stops
// above the waist); shorts; shoes (their colour); badge (an oval mark on the chest); gold (earrings and a bracelet);
// ink (a tattoo on the upper arm); style 'curls' (long curls parted in the middle, down the back and over each
// shoulder); word (a line of small lettering across the chest, its colour).
export function makePerson(THREE, look = {}, sex = 'm') {
	const L = { skin: '#e8bd96', hair: '#4a3526', style: sex === 'f' ? 'long' : 'short', top: '#4a8fc9', legs: '#3b4a63', tall: 1, wide: 1, glasses: false, skirt: false, ...look };
	const pos = [], nor = [], col = [], idx = [], c = new THREE.Color(), M = new THREE.Matrix4(), V = new THREE.Vector3(), N3 = new THREE.Matrix3();
	let parts = 0;
	/** A shape, in a colour, moved to (x, y, z), scaled, and turned about X (and then, if said, about Z). */
	const M2 = new THREE.Matrix4();
	const add = (g, colour, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, rz = 0) => {
		if (rz) M.makeRotationZ(rz).multiply(M2.makeRotationX(rx)); else M.makeRotationX(rx);
		M.scale(V.set(sx, sy, sz)); M.setPosition(x, y, z); N3.getNormalMatrix(M); c.set(colour);
		const at = pos.length / 3, p = g.attributes.position, n = g.attributes.normal;
		for (let i = 0; i < p.count; i++) { V.fromBufferAttribute(p, i).applyMatrix4(M); pos.push(V.x, V.y, V.z); V.fromBufferAttribute(n, i).applyMatrix3(N3).normalize(); nor.push(V.x, V.y, V.z); col.push(c.r, c.g, c.b); }
		for (const i of g.index.array) idx.push(i + at);
		g.dispose(); parts++;
	};
	const ball = (r) => new THREE.SphereGeometry(r, 10, 8), tube = (r0, r1, h) => new THREE.CylinderGeometry(r0, r1, h, 9), slab = (w, h, d) => new THREE.BoxGeometry(w, h, d);
	const w = L.wide, f = sex === 'f', sh = (f ? 0.17 : 0.2) * w, hip = (f ? 0.165 : 0.16) * w;
	// the feet and legs (in a skirt the legs are bare below it)
	for (const s of [-1, 1]) {
		add(slab(0.1, 0.07, 0.25), L.shoes || '#22252b', s * 0.085, 0.035, 0.035);
		add(tube(0.075, 0.06, 0.8), L.skirt || L.shorts ? L.skin : L.legs, s * 0.085, 0.46, 0);
		if (L.shorts) add(tube(0.088, 0.084, 0.3), L.legs, s * 0.085, 0.71, 0);
	}
	if (L.skirt) add(tube(hip * 1.02, hip * 1.55, 0.44), L.legs, 0, 0.7, 0, 1, 1, 0.8);
	// the body: broader at the shoulder than the waist, and flatter front to back than it is wide
	add(tube(sh, hip, 0.58), L.top, 0, 1.15, 0, 1, 1, 0.62);
	add(ball(sh * 0.98), L.top, 0, 1.43, 0, 1, 0.34, 0.62);                       // the shoulders
	add(tube(0.055, 0.06, 0.1), L.skin, 0, 1.5, 0);                                // the neck
	// the arm that hangs (the other one waves: it is its own mesh, below)
	// (the arms hang from the shoulders, close in against the body: a round of the top at each shoulder joins them to it)
	const AX = sh + 0.012;
	for (const s of [-1, 1]) add(ball(0.068), L.bare ? L.skin : L.top, s * (sh + 0.004), 1.395, 0, 1, 0.9, 0.95);
	add(tube(0.052, 0.045, 0.56), L.bare ? L.skin : L.top, -AX, 1.14, 0); add(ball(0.052), L.skin, -AX, 0.83, 0);
	// (where the front of the top is, at a height and so far across: it narrows to the waist and curves away to the sides)
	const onChest = (x, y) => { const r = hip + (sh - hip) * Math.max(0, Math.min(1, (y - 0.86) / 0.58)); return r * 0.62 * Math.sqrt(Math.max(0.08, 1 - (x / r) * (x / r))) + 0.006; };
	if (L.crop) add(tube(hip + 0.004, hip + 0.004, 0.1), L.skin, 0, 0.93, 0, 1, 1, 0.62);   // (a band of skin between the top and the waist)
	if (L.shorts) add(tube(hip + 0.006, hip + 0.004, 0.06), L.legs, 0, 0.87, 0, 1, 1, 0.64);
	if (L.word) add(slab(0.105, 0.016, 0.006), L.word, 0, 1.3, onChest(0, 1.3) + 0.003);   // (a line of small lettering across the chest: a bar of its colour, no words)
	if (L.badge) { add(ball(0.08), L.badge, 0, 1.24, onChest(0, 1.24) - 0.004, 1, 0.5, 0.12); add(ball(0.066), L.top, 0, 1.24, onChest(0, 1.24) - 0.001, 1, 0.42, 0.12); add(slab(0.1, 0.022, 0.008), L.badge, 0, 1.24, onChest(0, 1.24) + 0.006); }   // (an oval ring with a bar of the same colour across it: no words)
	if (L.gold) { for (const s of [-1, 1]) add(ball(0.016), L.gold, s * 0.143, 1.595, 0.005); add(tube(0.05, 0.05, 0.022), L.gold, -AX, 0.885, 0); }
	// the head, the eyes
	const HY = 1.64;
	add(ball(0.15), L.skin, 0, HY, 0, 0.94, 1.1, 1);
	// (the eyes: dark dots; or, where a look says their colour, the white of the eye with that colour in it)
	for (const s of [-1, 1]) { if (L.glasses === 'hearts') continue; if (L.eyes) { add(slab(0.044, 0.03, 0.016), '#f3f1ec', s * 0.052, HY + 0.02, 0.14); add(slab(0.024, 0.026, 0.016), L.eyes, s * 0.052, HY + 0.02, 0.146); add(slab(0.01, 0.012, 0.016), '#141416', s * 0.052, HY + 0.02, 0.149); } else add(slab(0.03, 0.03, 0.02), '#1c1c20', s * 0.052, HY + 0.02, 0.143); }
	if (L.glasses === 'frames') { for (const s of [-1, 1]) { add(slab(0.092, 0.066, 0.012), '#141416', s * 0.056, HY + 0.02, 0.15); add(slab(0.07, 0.044, 0.014), '#cfdbe6', s * 0.056, HY + 0.02, 0.151); add(slab(0.022, 0.024, 0.016), L.eyes || '#3a2a1c', s * 0.056, HY + 0.02, 0.153); } add(slab(0.03, 0.012, 0.012), '#141416', 0, HY + 0.03, 0.15); }   // (dark frames round clear lenses: the eyes show through)
	else if (L.glasses === 'hearts') {
		// two hearts, rimmed, joined over the nose: each is two rounds side by side over a square stood on its corner
		const heart = (x, y, z, k, colour) => { for (const q of [-1, 1]) add(ball(0.021 * k), colour, x + q * 0.017 * k, y + 0.012 * k, z, 1, 1, 0.25); add(slab(0.036 * k, 0.036 * k, 0.008), colour, x, y - 0.008 * k, z, 1, 1, 1, 0, Math.PI / 4); };
		const GY = HY + 0.022;
		for (const s of [-1, 1]) { heart(s * 0.06, GY - 0.006, 0.146, 1.26, L.gold || '#d9b25a'); heart(s * 0.06, GY - 0.006, 0.151, 1.09, L.lens || '#ff5a4a'); }
		add(slab(0.04, 0.008, 0.008), L.gold || '#d9b25a', 0, GY + 0.015, 0.15);
	}
	else if (L.glasses) { add(slab(0.25, 0.014, 0.02), '#1c1c20', 0, HY + 0.045, 0.148); for (const s of [-1, 1]) add(slab(0.075, 0.05, 0.012), '#8fa7ba', s * 0.055, HY + 0.02, 0.134); }   // (the lenses sit just behind the eyes' dots, so the eyes show)
	// more of a face, where a look asks for it: brows (their colour), a nose, lips (their colour)
	if (L.brows) for (const s of [-1, 1]) { add(slab(0.034, 0.008, 0.008), L.brows, s * 0.046, HY + 0.074, 0.131, 1, 1, 1, -0.4, s * -0.22); add(slab(0.026, 0.007, 0.008), L.brows, s * 0.074, HY + 0.075, 0.119, 1, 1, 1, -0.4, s * 0.2); }   // (thin, and arched: each in two)
	if (L.lips) {
		const shade = '#' + new THREE.Color(L.skin).multiplyScalar(0.84).getHexString();
		add(ball(0.008), shade, 0, HY - 0.038, 0.1445, 1.7, 0.5, 0.5);   // (the nose: only the shadow under it)
		add(ball(0.02), L.lips, 0, HY - 0.08, 0.1315, 1.25, 0.42, 0.35); add(slab(0.036, 0.004, 0.006), '#6a2f36', 0, HY - 0.079, 0.1375);   // (the lips, small and flat to the face, and the line between them)
		for (const s of [-1, 1]) add(slab(0.008, 0.004, 0.006), '#6a2f36', s * 0.021, HY - 0.0765, 0.1345, 1, 1, 1, 0, s * 0.5);   // (turned up at the corners)
	}
	// the hair: a cap of it over the top and back of the head, and then how it is worn
	const cap = (r, colour, down = 0.5, tilt = -0.22) => add(new THREE.SphereGeometry(r, 10, 6, 0, Math.PI * 2, 0, Math.PI * down), colour, 0, HY + 0.012, -0.012, 0.96, 1.1, 1.02, tilt);
	const style = L.style;
	if (style === 'cap') { cap(0.158, L.top, 0.46); add(slab(0.22, 0.02, 0.15), L.top, 0, HY + 0.075, 0.2); add(slab(0.3, 0.07, 0.1), L.hair, 0, HY - 0.04, -0.11); }
	else if (style === 'buzz') cap(0.154, L.hair, 0.45);
	else if (style === 'cathat') {
		// a crocheted hat of squares, pulled down, with two ears: pale, with dark and grey squares worked round it
		const pale = L.hat || '#efede6';
		cap(0.17, pale, 0.52);   // (down to the brow: his eyes show under it)
		for (let ring = 0; ring < 3; ring++) for (let i = 0; i < 9; i++) { const a = (i + ring * 0.5) / 9 * Math.PI * 2, y = HY + 0.062 + ring * 0.05, rad = 0.166 - ring * 0.022 - (ring === 2 ? 0.03 : 0); add(ball(0.034), (i + ring) % 3 === 0 ? '#8e9096' : (i + ring) % 3 === 1 ? '#1c1d21' : pale, Math.sin(a) * rad * 0.96, y, Math.cos(a) * rad - 0.012, 1, 0.8, 1); }
		for (const s of [-1, 1]) { add(new THREE.CylinderGeometry(0.004, 0.055, 0.12, 6), pale, s * 0.098, HY + 0.215, -0.012); add(ball(0.03), '#1c1d21', s * 0.098, HY + 0.2, 0.012, 1, 1, 0.5); }
	}
	else if (style === 'curly') { cap(0.156, L.hair, 0.5); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; add(ball(0.062), L.hair, Math.sin(a) * 0.115, HY + 0.11 + (i % 2) * 0.03, Math.cos(a) * 0.1 - 0.03); } add(ball(0.07), L.hair, 0, HY + 0.17, -0.02); }
	else {
		if (style === 'braids' || style === 'curls') cap(0.163, L.hair, 0.54, -0.56); else cap(0.158, L.hair, style === 'short' ? 0.5 : 0.55);   // (plaited back off the brow: the hairline is higher)
		if (style === 'side') add(slab(0.2, 0.05, 0.08), L.hair, 0.04, HY + 0.13, 0.11, 1, 1, 1, 0.3);            // swept across the brow
		if (style === 'fringe') { add(slab(0.24, 0.05, 0.07), L.hair, 0, HY + 0.105, 0.115, 1, 1, 1, 0.25); for (const s of [-1, 1]) add(slab(0.03, 0.09, 0.12), L.hair, s * 0.135, HY + 0.07, 0.03); }   // cut straight across the brow, and short at the sides
		if (style === 'braids') { for (const s of [-1, 1]) for (let k = 0; k < 10; k++) { const y = HY - 0.03 - k * 0.048, t = Math.max(0, Math.min(1, (k - 2) / 3)); add(ball(0.034 - k * 0.0012), L.hair, s * (0.132 - t * 0.012), y, -0.035 + t * (onChest(0.12, Math.min(y, 1.42)) + 0.032), 1, 1.15, 1); } }   // (a plait from behind each ear, over the shoulder and down the front)
		if (style === 'long') { add(slab(0.3, 0.42, 0.09), L.hair, 0, HY - 0.16, -0.12); for (const s of [-1, 1]) add(slab(0.05, 0.3, 0.14), L.hair, s * 0.14, HY - 0.1, -0.04); }
		if (style === 'curls') {
			// long curls, parted in the middle: a mass of them down the back to the shoulder blades, and a fall in front of
			// each shoulder down onto the chest. Each curl is a round, turn about in the hair's colour and a lighter one
			const light = '#' + new THREE.Color(L.hair).lerp(new THREE.Color('#e8b07a'), 0.3).getHexString(), tone = (k) => (k % 2 ? light : L.hair);
			for (let k = 0; k < 10; k++) for (const s of [-1, 0, 1]) add(ball(0.062), tone(k + s + 1), s * 0.1 + Math.sin(k * 2.1 + s) * 0.012, HY + 0.03 - k * 0.056, -0.125 - (s ? 0 : 0.02) + Math.min(k, 4) * 0.004, 1.05, 1, 0.8);
			for (const s of [-1, 1]) for (let k = 0; k < 11; k++) {
				const y = HY + 0.07 - k * 0.054, t = Math.max(0, Math.min(1, (k - 3) / 2)), wob = Math.sin(k * 1.7 + s) * 0.012;
				add(ball(0.05 - Math.max(0, k - 7) * 0.004), tone(k), s * (0.148 + wob - t * 0.012), y, 0.005 + t * (onChest(0.14, Math.min(y, 1.42)) + 0.012), 0.9, 1.08, 0.95);
				if (k > 1 && k < 9) add(ball(0.04), tone(k + 1), s * (0.176 + wob), y - 0.02, -0.045, 1, 1.1, 1);   // (and outside it, behind: the hair is wide)
			}
		}
		if (style === 'bob') { add(slab(0.31, 0.2, 0.1), L.hair, 0, HY - 0.05, -0.11); for (const s of [-1, 1]) add(slab(0.05, 0.2, 0.17), L.hair, s * 0.145, HY - 0.04, -0.03); }
		if (style === 'tail') { add(ball(0.05), L.hair, 0, HY + 0.07, -0.17); add(tube(0.04, 0.02, 0.3), L.hair, 0, HY - 0.08, -0.2, 1, 1, 1, 0.25); }
		if (style === 'bun') add(ball(0.075), L.hair, 0, HY + 0.17, -0.09);
	}
	// a covering over the nose, mouth and neck (a knitted one: a few pale stitches worked into it)
	// a full beard: along the jaw from ear to ear, over the chin and the lip
	if (L.beard) {
		add(ball(0.152), L.beard, 0, HY - 0.085, 0.012, 0.98, 0.52, 1.02); add(slab(0.11, 0.022, 0.02), L.beard, 0, HY - 0.035, 0.142);
		for (const s of [-1, 1]) add(slab(0.03, 0.12, 0.1), L.beard, s * 0.133, HY - 0.03, 0.035);
		add(slab(0.06, 0.018, 0.02), '#b9836a', 0, HY - 0.062, 0.15);   // (the mouth, in the middle of it)
	}
	// a hood down behind the neck, its strings in front, and a pocket across the front (a hooded top)
	if (L.hood) {
		add(ball(0.17), L.hood, 0, 1.47, -0.1, 1.05, 0.5, 0.8); add(tube(0.1, 0.13, 0.07), L.hood, 0, 1.5, 0, 1.25, 1, 1.1);
		for (const s of [-1, 1]) add(slab(0.012, 0.16, 0.012), '#e9eaee', s * 0.045, 1.36, hip * 0.62 + 0.03);
		add(slab(sh * 1.1, 0.1, 0.03), L.hood, 0, 0.95, hip * 0.62 + 0.012);
	}
	// a print across the chest: blossoms of that colour on a dark branch
	if (L.print) {
		const twig = (x0, y0, x1, y1) => { const l = Math.hypot(x1 - x0, y1 - y0), mx = (x0 + x1) / 2, my = (y0 + y1) / 2; add(slab(0.011, l, 0.008), '#4a3a3a', mx, my, onChest(mx, my) - 0.002, 1, 1, 1, 0, Math.atan2(-(x1 - x0), y1 - y0)); };
		const bloom = (x, y, r, turn) => { const z = onChest(x, y); for (let k = 0; k < 5; k++) { const a = turn + k / 5 * Math.PI * 2; add(ball(r * 0.52), k % 2 ? L.print : L.print2 || L.print, x + Math.sin(a) * r * 0.62, y + Math.cos(a) * r * 0.62, z, 1, 1, 0.3); } add(ball(r * 0.3), '#ffd98a', x, y, z + 0.004, 1, 1, 0.4); };
		// a branch up the chest from the pocket, forking, with blossoms along it and a few buds
		twig(-0.05, 1.005, -0.02, 1.08); twig(-0.02, 1.08, 0.03, 1.2); twig(0.03, 1.2, 0.01, 1.33); twig(-0.02, 1.08, -0.09, 1.17); twig(0.03, 1.2, 0.1, 1.27); twig(-0.05, 1.005, 0.06, 1.045);
		bloom(-0.02, 1.08, 0.04, 0.2); bloom(0.03, 1.2, 0.044, 0.9); bloom(0.012, 1.335, 0.034, 0.4); bloom(-0.095, 1.18, 0.036, 1.3); bloom(0.105, 1.28, 0.034, 0.1); bloom(0.07, 1.05, 0.034, 0.7);
		for (const [x, y] of [[0.075, 1.14], [-0.05, 1.27], [-0.1, 1.07], [0.11, 1.17]]) add(ball(0.013), L.print, x, y, onChest(x, y), 1, 1, 0.5);
	}
	if (L.mask) {
		add(ball(0.158), L.mask, 0, HY - 0.075, 0.006, 0.97, 0.5, 1.03); add(tube(0.085, 0.105, 0.15), L.mask, 0, 1.5, 0);
		for (const [x, y] of [[-0.06, -0.06], [0.055, -0.085], [0, -0.03], [0.02, -0.12]]) add(ball(0.016), '#f1efe8', x, HY + y, 0.156 - Math.abs(x) * 0.35, 1, 1, 0.5);
	}
	// short sleeves: the arm that hangs is bare below the elbow
	if (L.short) add(tube(0.05, 0.047, 0.32), L.skin, -AX, 1.005, 0, 1.06, 1, 1.06);   // (a little wider than the sleeve all the way down: none of it shows at the wrist)
	// something hung round the neck on a strap
	if (L.pendant) {
		const front = hip * 0.62 + 0.03;
		for (const s of [-1, 1]) add(slab(0.016, 0.36, 0.012), '#1c1d21', s * 0.03, 1.31, front - 0.012);
		add(slab(0.1, 0.15, 0.035), L.pendant, 0, 1.08, front + 0.01); add(slab(0.07, 0.03, 0.01), '#b9c2c9', 0, 1.045, front + 0.03); add(slab(0.035, 0.06, 0.02), '#1c1d21', 0.075, 1.13, front);
	}
	const geo = new THREE.BufferGeometry();
	geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx);
	const mat = new THREE.MeshLambertMaterial({ vertexColors: true }), body = new THREE.Mesh(geo, mat);
	// the arm that waves: it hangs from the shoulder, so it turns about its own top
	const ap = [], an = [], ac = [], ai = [];
	{
		const sleeve = tube(0.045, 0.052, 0.5), hand = ball(0.055), put = (g, colour, y) => { c.set(colour); const at = ap.length / 3, p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { ap.push(p.getX(i), p.getY(i) + y, p.getZ(i)); an.push(n.getX(i), n.getY(i), n.getZ(i)); ac.push(c.r, c.g, c.b); } for (const i of g.index.array) ai.push(i + at); g.dispose(); parts++; };
		put(sleeve, L.bare ? L.skin : L.top, 0.25);
		if (L.ink) for (const [x, y, z, r] of [[-0.046, 0.1, 0.012, 0.016], [-0.05, 0.14, -0.004, 0.02], [-0.047, 0.185, 0.014, 0.017], [-0.04, 0.16, 0.03, 0.013], [-0.045, 0.225, 0, 0.012]]) { const g = ball(r); g.scale(0.5, 1, 1); g.translate(x, 0, z); put(g, L.ink, y); }   // (marks on the outside of the upper arm)
		put(hand, L.skin, 0.54);   // (its hand. It was lost into the end of the comment above from 2026-12-07 to 2026-12-09: everyone had one hand)
		if (L.short) { const fore = new THREE.CylinderGeometry(0.047, 0.05, 0.28, 9); fore.scale(1.06, 1, 1.06); put(fore, L.skin, 0.37); }   // (bare below the elbow)
	}
	const ag = new THREE.BufferGeometry(); ag.setAttribute('position', new THREE.Float32BufferAttribute(ap, 3)); ag.setAttribute('normal', new THREE.Float32BufferAttribute(an, 3)); ag.setAttribute('color', new THREE.Float32BufferAttribute(ac, 3)); ag.setIndex(ai);
	const arm = new THREE.Mesh(ag, mat); arm.position.set(AX, 1.4, 0);
	const group = new THREE.Group(); group.add(body, arm); group.scale.set(1, L.tall, 1); group.userData.look = L;
	return {
		group, parts, arm,
		wave(t) { arm.rotation.z = -0.55 + Math.sin(t * 7) * 0.45; },
		/** The arm hangs at their side (someone who only stands: the wave is for a customer at their door). */
		rest() { arm.rotation.z = Math.PI; arm.position.y = 1.4; return this; },
		dispose() { geo.dispose(); ag.dispose(); mat.dispose(); },
	};
}
