// b333ps/js/scenery.js — what makes the city look like a place and not a diagram (owner, 2026-12-03: "continue to
// graphically improve"). Drawing only: nothing here is solid, pays, or is read by the rules. city.js places it all.
//
//   buildTown(THREE, { buildings, walls, ... })     what stands in the town and the shadows it throws, a square of the map at a time
//   buildGround(THREE, layers, half)                what lies flat (the streets, the river), a square at a time
//   makeBlobs(THREE, max)                           the soft shadow under each car and each person, drawn in one go
//   makeSky(THREE)                                  a sky that is deeper overhead than at the horizon, and a few clouds
//
// Everything drawn is made by code (plan section 7): the windows and the soft shadow are small canvases.

/** A sheet of 4 x 4 windows (each cell: one bay of one floor), white wall around them: the wall's colour multiplies it. */
export function windowSheet(doc) {
	const S = 256, C = 64, cv = doc.createElement('canvas'); cv.width = cv.height = S;
	const g = cv.getContext('2d');
	g.fillStyle = '#ffffff'; g.fillRect(0, 0, S, S);
	const GLASS = ['#33475c', '#2a3a4c', '#4a6580', '#33475c', '#263442', '#3d566e'];
	let s = 9; const r = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
	for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
		const x = i * C + 17, y = j * C + 10, w = 30, h = 38;
		g.fillStyle = '#c4c4c4'; g.fillRect(x - 3, y - 3, w + 6, h + 6);                 // the frame
		g.fillStyle = '#8f8f8f'; g.fillRect(x - 5, y + h + 3, w + 10, 4);                // the sill, in shadow
		g.fillStyle = GLASS[Math.floor(r() * GLASS.length)]; g.fillRect(x, y, w, h);
		const kind = r();
		if (kind < 0.3) { g.fillStyle = '#b9b3a2'; g.fillRect(x, y, w, 8 + Math.floor(r() * 14)); }           // a blind, part way down
		else if (kind < 0.42) { g.fillStyle = '#d8c98a'; g.fillRect(x, y, w, h); g.fillStyle = '#b9b3a2'; g.fillRect(x, y, 7, h); g.fillRect(x + w - 7, y, 7, h); }   // a lamp on, curtains
		g.fillStyle = 'rgba(255, 255, 255, 0.16)'; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x + w * 0.45, y); g.lineTo(x + w * 0.75, y); g.lineTo(x + w * 0.3, y + h); g.fill();   // the sky on the glass
		g.fillStyle = '#c4c4c4'; g.fillRect(x, y + h / 2 - 1, w, 3);                    // the sash
	}
	return cv;
}

/** The map cut into n x n squares: which square a point is in (0 .. n*n-1). */
const squareOf = (half, n) => (x, z) => Math.max(0, Math.min(n - 1, Math.floor((x + half[0]) / (half[0] * 2) * n))) + n * Math.max(0, Math.min(n - 1, Math.floor((z + half[1]) / (half[1] * 2) * n)));

/**
 * Everything that stands in the town, and the shadows it throws. The map is cut into squares, and each square is two
 * meshes: what is solid in it (the walls with their rows of windows, the roofs, the shop fronts and porches, the river's
 * banks and the bridges' rails), and its shadows on the ground. Only the squares in view and inside the fog are drawn:
 * a phone, and a test machine with no graphics card, draw a fraction of the town and not all of it.
 *   buildings [{ x, z, yaw, hx, hy, hz, tone, kind, name }]   walls [{ x, z, yaw, hx, hy, hz, kind }]   (citymap.js)
 *   look { body(b), front(b), roof(b), wall(w) } -> colours      floor: a storey's height      sun { x, y, z }
 * -> { group, squares: [{ solid, shade, x, z, r }], material, shadeMaterial, sheet, show(x, z, far) }
 * A wall has whole windows: as many bays as fit, a row a floor. Where two shadows cross the ground is darkened once
 * (the stencil: the page's renderer is made with one).
 */
export function buildTown(THREE, { buildings, walls = [], half, look, floor, sun, n = 5, y = 0.085 }, doc = globalThis.document) {
	const BAY = 3.2, W = [0, 0], col = new THREE.Color(), at = squareOf(half, n), kx = -sun.x / sun.y, kz = -sun.z / sun.y;
	const bins = []; for (let i = 0; i < n * n; i++) bins.push({ pos: [], nor: [], uv: [], col: [], shade: [] });
	let into = bins[0], ref = [0, 0, 0];
	// a triangle, facing away from `ref` (a point inside whatever it is a face of)
	const tri = (a, b, c, ua, ub, uc) => {
		let nx = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), ny = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), nz = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
		const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
		if (nx * ((a[0] + b[0] + c[0]) / 3 - ref[0]) + ny * ((a[1] + b[1] + c[1]) / 3 - ref[1]) + nz * ((a[2] + b[2] + c[2]) / 3 - ref[2]) < 0) { [b, c] = [c, b]; [ub, uc] = [uc, ub]; nx = -nx; ny = -ny; nz = -nz; }
		for (const [p, u] of [[a, ua], [b, ub], [c, uc]]) { into.pos.push(p[0], p[1], p[2]); into.nor.push(nx, ny, nz); into.uv.push(u[0], u[1]); into.col.push(col.r, col.g, col.b); }
	};
	const quad = (a, b, c, d, ua = W, ub = W, uc = W, ud = W) => { tri(a, b, c, ua, ub, uc); tri(a, c, d, ua, uc, ud); };
	/** A box (no underside), its middle at (cx, cy, cz), turned by yaw. */
	const box = (cx, cy, cz, yaw, sx, sy, sz) => {
		const c = Math.cos(yaw), s = Math.sin(yaw), P = (x, yy, z) => [cx + x * c + z * s, cy + yy, cz - x * s + z * c], hx = sx / 2, hy = sy / 2, hz = sz / 2;
		ref = [cx, cy, cz];
		const A = P(-hx, -hy, -hz), B = P(hx, -hy, -hz), C = P(hx, -hy, hz), D = P(-hx, -hy, hz), E = P(-hx, hy, -hz), F = P(hx, hy, -hz), G = P(hx, hy, hz), H = P(-hx, hy, hz);
		quad(A, B, F, E); quad(B, C, G, F); quad(C, D, H, G); quad(D, A, E, H); quad(E, F, G, H);
	};
	for (const b of buildings) {
		into = bins[at(b.x, b.z)];
		const c = Math.cos(b.yaw), s = Math.sin(b.yaw), P = (x, yy, z) => [b.x + x * c + z * s, yy, b.z - x * s + z * c], h = b.hy * 2, decker = b.kind === 'decker';
		// the walls, with their windows
		col.set(look.body(b)); ref = [b.x, b.hy, b.z];
		const rows = Math.max(1, Math.round(h / floor)), u0 = (b.tone % 4) / 4, v0 = ((b.tone * 3) % 4) / 4;
		for (const [x0, z0, x1, z1] of [[b.hx, -b.hz, -b.hx, -b.hz], [-b.hx, b.hz, b.hx, b.hz], [-b.hx, -b.hz, -b.hx, b.hz], [b.hx, b.hz, b.hx, -b.hz]]) {
			const bays = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / BAY));
			quad(P(x0, 0, z0), P(x1, 0, z1), P(x1, h, z1), P(x0, h, z0), [u0, v0], [u0 + bays / 4, v0], [u0 + bays / 4, v0 + rows / 4], [u0, v0 + rows / 4]);
		}
		// the roof: a triple-decker's is pitched (its ridge along the building), any other is a flat cap that overhangs
		col.set(look.roof(b));
		if (decker) {
			const rx = b.hx + 0.3, rz = b.hz + 0.3, A = P(-rx, h, -rz), B = P(rx, h, -rz), C = P(rx, h, rz), D = P(-rx, h, rz), E = P(-rx, h + 2.2, 0), F = P(rx, h + 2.2, 0);
			ref = [b.x, h + 0.5, b.z]; quad(A, B, F, E); quad(D, C, F, E); tri(A, D, E, W, W, W); tri(B, C, F, W, W, W);
		} else box(b.x, h + 0.2, b.z, b.yaw, b.hx * 2 + 0.5, 0.4, b.hz * 2 + 0.5);
		// the front, at street level: a shop's window band, a triple-decker's porch
		col.set(look.front(b));
		{ const fz = b.hz + 0.12, fh = decker ? h : 2.6; box(b.x - Math.sin(b.yaw) * fz, fh / 2, b.z - Math.cos(b.yaw) * fz, b.yaw, b.hx * (decker ? 1.1 : 1.84), fh, 0.3); }
		// its shadow: its outline, dragged along the ground away from the sun
		const dx = kx * h, dz = kz * h, Q = [[-b.hx, -b.hz], [b.hx, -b.hz], [b.hx, b.hz], [-b.hx, b.hz]].map(([x, z]) => [b.x + x * c + z * s, b.z - x * s + z * c]), far = Q.map(([x, z]) => [x + dx, z + dz]);
		const st = (a, e, f) => into.shade.push(a[0], y, a[1], e[0], y, e[1], f[0], y, f[1]);
		st(far[0], far[1], far[2]); st(far[0], far[2], far[3]);
		for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; st(Q[i], Q[j], far[j]); st(Q[i], far[j], far[i]); }
	}
	for (const w of walls) { into = bins[at(w.x, w.z)]; col.set(look.wall(w)); box(w.x, w.hy, w.z, w.yaw, w.hx * 2, w.hy * 2, w.hz * 2); }
	const sheet = windowSheet(doc), tex = new THREE.CanvasTexture(sheet); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
	const material = new THREE.MeshLambertMaterial({ map: tex, vertexColors: true });
	const shadeMaterial = new THREE.MeshBasicMaterial({
		color: '#0b1020', transparent: true, opacity: SHADE, depthWrite: false, side: THREE.DoubleSide,
		stencilWrite: true, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc, stencilZPass: THREE.ReplaceStencilOp,
	});
	const group = new THREE.Group(), squares = [];
	for (const bin of bins) {
		if (!bin.pos.length) continue;
		const geo = new THREE.BufferGeometry();
		geo.setAttribute('position', new THREE.Float32BufferAttribute(bin.pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(bin.nor, 3));
		geo.setAttribute('uv', new THREE.Float32BufferAttribute(bin.uv, 2)); geo.setAttribute('color', new THREE.Float32BufferAttribute(bin.col, 3));
		geo.computeBoundingSphere();
		const solid = new THREE.Mesh(geo, material); group.add(solid);
		let shade = null;
		if (bin.shade.length) { const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(bin.shade, 3)); sg.computeBoundingSphere(); shade = new THREE.Mesh(sg, shadeMaterial); shade.renderOrder = 1; group.add(shade); }
		const bs = geo.boundingSphere; squares.push({ solid, shade, x: bs.center.x, z: bs.center.z, r: bs.radius + (shade ? 20 : 0) });
	}
	return {
		group, squares, material, shadeMaterial, sheet, buildings: buildings.length,
		/** Once a frame: only the squares within `far` of (x, z) are drawn (and, of those, three.js draws the ones in view). */
		show(x, z, far) { for (const q of squares) { const on = Math.hypot(q.x - x, q.z - z) - q.r < far; q.solid.visible = on; if (q.shade) q.shade.visible = on; } },
	};
}

/**
 * What lies flat on the ground (the river, the pavements, the streets, their paint, the potholes), cut into the same
 * squares: one mesh a square, each thing in its own colour. layers: [{ arr (triangles: x, y, z ...), colour }].
 * -> { group, squares, show(x, z, far) }
 */
export function buildGround(THREE, layers, half, n = 5) {
	const at = squareOf(half, n), bins = [], col = new THREE.Color(); for (let i = 0; i < n * n; i++) bins.push({ pos: [], col: [] });
	for (const { arr, colour } of layers) {
		col.set(colour);
		for (let i = 0; i + 8 < arr.length; i += 9) { const b = bins[at((arr[i] + arr[i + 3] + arr[i + 6]) / 3, (arr[i + 2] + arr[i + 5] + arr[i + 8]) / 3)]; for (let k = 0; k < 9; k++) b.pos.push(arr[i + k]); for (let k = 0; k < 3; k++) b.col.push(col.r, col.g, col.b); }
	}
	// (flat on the ground, lit the same from anywhere: plain colour, seen from either side)
	const material = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), group = new THREE.Group(), squares = [];
	for (const bin of bins) {
		if (!bin.pos.length) continue;
		const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(bin.pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(bin.col, 3)); g.computeBoundingSphere();
		const mesh = new THREE.Mesh(g, material); group.add(mesh); squares.push({ mesh, x: g.boundingSphere.center.x, z: g.boundingSphere.center.z, r: g.boundingSphere.radius });
	}
	return { group, squares, show(x, z, far) { for (const q of squares) q.mesh.visible = Math.hypot(q.x - x, q.z - z) - q.r < far; } };
}
export const SHADE = 0.3, BLOB = 0.5;

/** The soft shadow under whatever moves. begin(); put(x, z, yaw, half width, half length, y?) for each; end(). */
export function makeBlobs(THREE, max, doc = globalThis.document) {
	const cv = doc.createElement('canvas'); cv.width = cv.height = 64;
	const g = cv.getContext('2d'); g.shadowColor = '#000'; g.shadowBlur = 9; g.fillStyle = '#000'; g.beginPath(); g.roundRect(14, 14, 36, 36, 9); g.fill();
	const tex = new THREE.CanvasTexture(cv), plane = new THREE.BufferGeometry();   // (a square lying flat, one unit each way)
	plane.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, -0.5, -0.5, 0, 0.5, 0.5, 0, 0.5, 0.5, 0, -0.5], 3)); plane.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 0, 1, 1, 1, 1, 0], 2)); plane.setIndex([0, 1, 2, 0, 2, 3]);
	const mesh = new THREE.InstancedMesh(plane, new THREE.MeshBasicMaterial({ map: tex, color: '#000000', transparent: true, opacity: BLOB, depthWrite: false }), max);
	mesh.frustumCulled = false; mesh.count = 0; mesh.renderOrder = 2;
	const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
	let n = 0;
	return {
		mesh,
		begin() { n = 0; },
		// (the picture's dark part is 36 of its 64 across: the quad is that much bigger than what it lies under)
		put(x, z, yaw, hx, hz, y = 0.095) { if (n >= max) return; Q.setFromAxisAngle(UP, yaw); mesh.setMatrixAt(n++, M.compose(V.set(x, y, z), Q, S.set(hx * 2 * 64 / 36, 1, hz * 2 * 64 / 36))); },
		end() { mesh.count = n; mesh.instanceMatrix.needsUpdate = true; },
	};
}

/**
 * The sky: a dome that is the horizon's colour at the horizon (so the far streets fade into it) and deeper overhead,
 * with a few clouds going slowly round. frame(x, y, z, tint (a THREE.Color: the horizon's), clear 0..1, t seconds).
 */
export function makeSky(THREE) {
	const R = 520, group = new THREE.Group();
	const dome = new THREE.SphereGeometry(R, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), dc = [], dp = dome.attributes.position;
	for (let i = 0; i < dp.count; i++) { const t = Math.max(0, Math.min(1, dp.getY(i) / R * 1.5)), k = t * t * (3 - 2 * t); dc.push(1 - 0.5 * k, 1 - 0.3 * k, 1 - 0.04 * k); }
	dome.setAttribute('color', new THREE.Float32BufferAttribute(dc, 3));
	const sky = new THREE.Mesh(dome, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
	sky.frustumCulled = false; sky.renderOrder = -10; group.add(sky);
	// the clouds: each a few flattened puffs, white on top and a little grey under
	const puff = new THREE.IcosahedronGeometry(1, 0), pc = [], pp = puff.attributes.position;
	for (let i = 0; i < pp.count; i++) { const k = 0.8 + 0.2 * Math.max(0, Math.min(1, pp.getY(i) + 0.5)); pc.push(k, k, k + 0.02); }
	puff.setAttribute('color', new THREE.Float32BufferAttribute(pc, 3));
	const CLOUDS = 13, PUFFS = 4, clouds = new THREE.InstancedMesh(puff, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, transparent: true, depthWrite: false }), CLOUDS * PUFFS);
	const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3();
	let s = 4242; const r = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
	for (let i = 0; i < CLOUDS; i++) {
		const a = (i + r() * 0.7) / CLOUDS * Math.PI * 2, d = 260 + r() * 170, h = 95 + r() * 60, big = 22 + r() * 22;
		for (let k = 0; k < PUFFS; k++) { const w = big * (0.7 + r() * 0.6); clouds.setMatrixAt(i * PUFFS + k, M.compose(V.set(Math.sin(a) * d + (k - 1.5) * big * 0.8, h + r() * 5, Math.cos(a) * d + (r() - 0.5) * big), Q, S.set(w, w * 0.34, w * 0.75))); }
	}
	clouds.frustumCulled = false; clouds.renderOrder = -9; group.add(clouds);
	return {
		group, dome: sky, clouds,
		frame(x, y, z, tint, clear, t) {
			group.position.set(x, 0, z); sky.material.color.copy(tint);
			clouds.rotation.y = t * 0.004; clouds.material.opacity = 0.96 * clear; clouds.visible = clear > 0.02;
		},
	};
}
