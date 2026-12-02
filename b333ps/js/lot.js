// b333ps/js/lot.js — the test lot (stage 0 of Plans/B333PS_SIMULATOR_PLAN.md): one car, to find out whether the
// driving feels right. The page is shell.js (controls, camera, dashboard, the panel of the car's numbers); the car is
// car.js; what stands on the lot is lotmap.js. This draws the lot. Test hook: window.__b333psLot.
import { startDrive } from './shell.js';
import { LOT, makeLot } from './lotmap.js';

await startDrive({
	hook: '__b333psLot',
	makePlace({ THREE, R, world, scene, flat }) {
		const lot = makeLot(R, world);
		// the ground: tarmac with painted bays, drawn into a texture
		{
			const c = document.createElement('canvas'); c.width = c.height = 512;
			const g = c.getContext('2d');
			g.fillStyle = '#4a4f57'; g.fillRect(0, 0, 512, 512);
			for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${i % 2 ? 255 : 0},${i % 2 ? 255 : 0},${i % 2 ? 255 : 0},0.035)`; g.fillRect((i * 97) % 512, (i * 211) % 512, 3 + (i % 5), 3 + (i % 3)); }
			g.strokeStyle = 'rgba(245, 240, 215, 0.75)'; g.lineWidth = 5;
			for (let x = 0; x <= 512; x += 128) { g.beginPath(); g.moveTo(x, 40); g.lineTo(x, 216); g.stroke(); g.beginPath(); g.moveTo(x, 296); g.lineTo(x, 472); g.stroke(); }
			g.beginPath(); g.moveTo(0, 256); g.lineTo(512, 256); g.stroke();
			const tex = new THREE.CanvasTexture(c); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(LOT.HALF / 10, LOT.HALF / 10); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
			const ground = new THREE.Mesh(new THREE.PlaneGeometry(LOT.HALF * 2, LOT.HALF * 2), new THREE.MeshLambertMaterial({ map: tex }));
			ground.rotation.x = -Math.PI / 2; scene.add(ground);
			const grass = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), flat('#6fae54')); grass.rotation.x = -Math.PI / 2; grass.position.y = -0.05; scene.add(grass);
			const wallMat = flat('#c9463c');
			for (const [x, z, sx, sz] of [[LOT.HALF, 0, 2, LOT.HALF * 2], [-LOT.HALF, 0, 2, LOT.HALF * 2], [0, LOT.HALF, LOT.HALF * 2, 2], [0, -LOT.HALF, LOT.HALF * 2, 2]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, 1.4, sz), wallMat); m.position.set(x, 0.7, z); scene.add(m); }
		}
		// what stands on the lot: each solid is drawn where its collider is
		const SOLID_COL = { ramp: '#f2b134', block: '#d9cbb0', wall: '#8892a0' };
		for (const s of lot.solids) {
			if (s.collider.prism) {   // a ramp: a wedge, solid to the ground
				const { x, z, yaw, run, wide, h } = s.collider.prism, w = wide / 2, g = new THREE.BufferGeometry();
				g.setAttribute('position', new THREE.Float32BufferAttribute([-w, 0, 0, w, 0, 0, -w, 0, run, w, 0, run, -w, h, run, w, h, run], 3));
				g.setIndex([0, 4, 5, 0, 5, 1, 2, 3, 5, 2, 5, 4, 0, 2, 4, 1, 5, 3]);   // the slope, the back, and the two sides
				g.computeVertexNormals();
				const mat = flat(SOLID_COL.ramp); mat.side = THREE.DoubleSide;
				const m = new THREE.Mesh(g, mat); m.position.set(x, 0, z); m.rotation.y = yaw; scene.add(m);
				continue;
			}
			const h = s.collider.halfExtents(), p = s.collider.translation(), q = s.collider.rotation();
			const m = new THREE.Mesh(new THREE.BoxGeometry(h.x * 2, h.y * 2, h.z * 2), flat(SOLID_COL[s.kind]));
			m.position.set(p.x, p.y, p.z); m.quaternion.set(q.x, q.y, q.z, q.w); scene.add(m);
			if (s.kind === 'block') { const roof = new THREE.Mesh(new THREE.BoxGeometry(h.x * 2 + 0.8, 0.5, h.z * 2 + 0.8), flat('#7a5c4a')); roof.position.set(p.x, h.y * 2 + 0.25, p.z); scene.add(roof); }
		}
		const looseMesh = lot.loose.map((o) => {
			const m = o.kind === 'cone' ? new THREE.Mesh(new THREE.ConeGeometry(o.hx * 1.3, o.hy * 2, 8), flat('#ff7a1a')) : new THREE.Mesh(new THREE.BoxGeometry(o.hx * 2, o.hy * 2, o.hz * 2), flat('#b98b52'));
			scene.add(m); return m;
		});
		return {
			start: lot.start, marks: lot.marks, hook: { lot },
			frame() { lot.loose.forEach((o, i) => { const t = o.body.translation(), q = o.body.rotation(); looseMesh[i].position.set(t.x, t.y, t.z); looseMesh[i].quaternion.set(q.x, q.y, q.z, q.w); }); },
		};
	},
});
