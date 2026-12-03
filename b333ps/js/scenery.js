// b333ps/js/scenery.js — what makes the city look like a place and not a diagram (owner, 2026-12-03: "continue to
// graphically improve"). Drawing only: nothing here is solid, pays, or is read by the rules. city.js places it all.
//
//   buildBlocks(THREE, buildings, colourOf, floor)  the buildings' walls as ONE mesh, with rows of windows on them
//   buildShade(THREE, buildings, sun)               the shadows the buildings throw on the ground, as ONE mesh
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

/**
 * The buildings' walls and tops, as one mesh. buildings: [{ x, z, yaw, hx, hy, hz, tone }] (citymap.js); colourOf(b) ->
 * a colour; floor: a storey's height. Each wall has whole windows: as many bays as fit, a row a floor.
 */
export function buildBlocks(THREE, buildings, colourOf, floor, doc = globalThis.document) {
	const pos = [], nor = [], uv = [], colr = [], col = new THREE.Color();
	const BAY = 3.2;
	for (const b of buildings) {
		const c = Math.cos(b.yaw), s = Math.sin(b.yaw), at = (x, z) => [b.x + x * c + z * s, b.z - x * s + z * c], h = b.hy * 2;
		col.set(colourOf(b));
		const rows = Math.max(1, Math.round(h / floor)), u0 = (b.tone % 4) / 4, v0 = ((b.tone * 3) % 4) / 4;
		const quad = (p0, p1, p2, p3, n, t) => { for (const k of [0, 1, 2, 0, 2, 3]) { const p = [p0, p1, p2, p3][k], q = t[k]; pos.push(p[0], p[1], p[2]); nor.push(n[0], n[1], n[2]); uv.push(q[0], q[1]); colr.push(col.r, col.g, col.b); } };
		// the four walls: (the corner it starts at, the one it ends at, the way it faces)
		for (const [x0, z0, x1, z1, nx, nz] of [[b.hx, -b.hz, -b.hx, -b.hz, 0, -1], [-b.hx, b.hz, b.hx, b.hz, 0, 1], [-b.hx, -b.hz, -b.hx, b.hz, -1, 0], [b.hx, b.hz, b.hx, -b.hz, 1, 0]]) {
			const a = at(x0, z0), e = at(x1, z1), bays = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / BAY)), n = [nx * c + nz * s, 0, -nx * s + nz * c];
			quad([a[0], 0, a[1]], [e[0], 0, e[1]], [e[0], h, e[1]], [a[0], h, a[1]], n, [[u0, v0], [u0 + bays / 4, v0], [u0 + bays / 4, v0 + rows / 4], [u0, v0 + rows / 4]]);
		}
		// the top (a corner of the sheet, where there is only wall)
		const A = at(-b.hx, -b.hz), B = at(b.hx, -b.hz), C = at(b.hx, b.hz), D = at(-b.hx, b.hz), W = [0, 0];
		quad([A[0], h, A[1]], [D[0], h, D[1]], [C[0], h, C[1]], [B[0], h, B[1]], [0, 1, 0], [W, W, W, W]);
	}
	const geo = new THREE.BufferGeometry();
	geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
	geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3));
	const tex = new THREE.CanvasTexture(windowSheet(doc)); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
	const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: tex, vertexColors: true, side: THREE.DoubleSide }));
	mesh.frustumCulled = false; mesh.userData.blocks = buildings.length;
	return mesh;
}

/**
 * The shadows the buildings throw: for each, its outline dragged along the ground away from the sun. One mesh, and no
 * spot is darkened twice where two shadows cross (the stencil: the page's renderer is made with one).
 * sun: { x, y, z } where the light comes from.
 */
export function buildShade(THREE, buildings, sun, y = 0.085) {
	const pos = [], kx = -sun.x / sun.y, kz = -sun.z / sun.y;
	for (const b of buildings) {
		const c = Math.cos(b.yaw), s = Math.sin(b.yaw), h = b.hy * 2, dx = kx * h, dz = kz * h;
		const P = [[-b.hx, -b.hz], [b.hx, -b.hz], [b.hx, b.hz], [-b.hx, b.hz]].map(([x, z]) => [b.x + x * c + z * s, b.z - x * s + z * c]);
		const tri = (a, e, f) => pos.push(a[0], y, a[1], e[0], y, e[1], f[0], y, f[1]), far = P.map(([x, z]) => [x + dx, z + dz]);
		tri(far[0], far[1], far[2]); tri(far[0], far[2], far[3]);
		for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; tri(P[i], P[j], far[j]); tri(P[i], far[j], far[i]); }
	}
	const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
	const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
		color: '#0b1020', transparent: true, opacity: SHADE, depthWrite: false, side: THREE.DoubleSide,
		stencilWrite: true, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc, stencilZPass: THREE.ReplaceStencilOp,
	}));
	mesh.frustumCulled = false; mesh.renderOrder = 1;
	return mesh;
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
	const puff = new THREE.IcosahedronGeometry(1, 1), pc = [], pp = puff.attributes.position;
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
