// b333ps/js/fx.js — what the tyres leave behind: smoke when they slide, and the black marks on the road. (Owner,
// 2026-12-03: "continue to graphically improve".) Drawing only: nothing here is read by the rules.
//
//   const fx = makeFx(THREE, scene);
//   fx.puff(x, y, z, hot?)          a puff of smoke there (hot: the orange of a boost)
//   fx.skid(wheel, x, z, on)        once a tick for a wheel: while `on`, a mark is laid from where it last was
//   fx.frame(camera)                once a drawn frame: the smoke rises, spreads and goes
//   fx.count() -> { puffs (in the air now), marks (laid, ever), kept (on the road now) }
// Everything is two draw calls: the puffs (one shape, placed for each) and the marks (one strip, the oldest written over).
export const FX = Object.freeze({ PUFFS: 56, MARKS: 260, LIFE: 0.9, MARK_HALF: 0.11, MARK_Y: 0.057 });

export function makeFx(THREE, scene, doc = globalThis.document) {
	// ---- the smoke: soft round puffs that always face the camera
	const cv = doc.createElement('canvas'); cv.width = cv.height = 32;
	{ const g = cv.getContext('2d'), gr = g.createRadialGradient(16, 16, 1, 16, 16, 15); gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); }
	const face = new THREE.BufferGeometry();
	face.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3)); face.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); face.setIndex([0, 1, 2, 0, 2, 3]);
	const smoke = new THREE.InstancedMesh(face, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, opacity: 0.5, depthWrite: false }), FX.PUFFS);
	smoke.frustumCulled = false; smoke.count = 0; smoke.renderOrder = 4; scene.add(smoke);
	const puffs = [], M = new THREE.Matrix4(), V = new THREE.Vector3(), S = new THREE.Vector3(), GREY = new THREE.Color('#e9e9e6'), HOT = new THREE.Color('#ffb060');
	let at = 0, last = 0;
	// ---- the marks: a strip of dark patches lying on the road, the oldest written over by the newest
	const pos = new Float32Array(FX.MARKS * 18), strip = new THREE.BufferGeometry(); strip.setAttribute('position', new THREE.BufferAttribute(pos, 3));
	const marks = new THREE.Mesh(strip, new THREE.MeshBasicMaterial({ color: '#131417', transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
	marks.frustumCulled = false; scene.add(marks);
	const was = new Map(); let laid = 0;
	return {
		smoke, marks,
		puff(x, y, z, hot = false) {
			const p = { x, y, z, vx: (((at * 7919) % 13) / 13 - 0.5) * 0.9, vz: (((at * 104729) % 11) / 11 - 0.5) * 0.9, age: 0, life: FX.LIFE * (0.8 + ((at * 31) % 7) / 14), size: hot ? 0.55 : 0.75, hot };
			puffs[at % FX.PUFFS] = p; at++;
		},
		skid(wheel, x, z, on) {
			const q = was.get(wheel);
			if (!on) { if (q) was.delete(wheel); return; }
			if (!q) { was.set(wheel, { x, z }); return; }
			const dx = x - q.x, dz = z - q.z, d = Math.hypot(dx, dz);
			if (d < 0.22) return;
			if (d < 3) {   // (further than that in a tick: the car was put somewhere else, and no mark joins the two places)
				const nx = -dz / d * FX.MARK_HALF, nz = dx / d * FX.MARK_HALF, o = (laid % FX.MARKS) * 18, y = FX.MARK_Y;
				pos.set([q.x + nx, y, q.z + nz, q.x - nx, y, q.z - nz, x + nx, y, z + nz, x + nx, y, z + nz, q.x - nx, y, q.z - nz, x - nx, y, z - nz], o);
				laid++; strip.attributes.position.needsUpdate = true;
			}
			q.x = x; q.z = z;
		},
		frame(camera) {
			const now = performance.now() / 1000, dt = Math.min(0.1, last ? now - last : 0); last = now;
			let n = 0;
			for (const p of puffs) {
				if (!p || p.age >= p.life) continue;
				p.age += dt; if (p.age >= p.life) continue;
				p.x += p.vx * dt; p.z += p.vz * dt; p.y += 1.1 * dt;
				const k = p.age / p.life, s = p.size * (0.6 + 1.9 * k) * (k > 0.65 ? (1 - k) / 0.35 : 1);
				smoke.setMatrixAt(n, M.compose(V.set(p.x, p.y, p.z), camera.quaternion, S.set(s, s, s))); smoke.setColorAt(n, p.hot ? HOT : GREY); n++;
			}
			smoke.count = n; smoke.instanceMatrix.needsUpdate = true; if (smoke.instanceColor) smoke.instanceColor.needsUpdate = true;
		},
		count: () => ({ puffs: puffs.filter((p) => p && p.age < p.life).length, marks: laid, kept: Math.min(laid, FX.MARKS) }),
	};
}
