// battlecards/table.js — the table the cards are played on: a walnut ring bound in brass round a green cloth, a mat before
// each player, a gear at the heart, things lying where nobody plays (crystals, coins, a flask, gears), and the room's floor.
// All of it is drawn in code. It never moves, so the render loop still rests when the board is still, and nothing here can
// be clicked (game.js casts its rays at the cards, the land slots and your hero panel only).
const TAU = Math.PI * 2;
export const ROOM = '#10191a';   // what the floor fades into: the scene's background and its fog
const dice = (a, b = 0) => { let h = Math.imul(a + 7919, 374761393) ^ Math.imul(b + 104729, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const BRASS = ['#5a3f17', '#a87c33', '#dcb159', '#ffe6a3'];

function gearPath(c, r, teeth, depth) {
	c.beginPath();
	for (let i = 0; i < teeth * 4; i++) { const a = (i - 0.5) / (teeth * 4) * TAU, q = i % 4 < 2 ? r + depth : r; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); }
	c.closePath();
}
/** The table seen from above, on an S x S canvas. `seats`: each player's angle (0 = the bottom, as in game.js angleOf);
 *  `radius`: the table's, in world units; `off`: how far the seats are pushed out (sliceOff). */
export function paintTable(c, S, { seats, radius, off }) {
	const R = S / 2, px = R / radius, ring = (r, w, col) => { c.strokeStyle = col; c.lineWidth = w * S / 1024; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); };
	c.save(); c.translate(R, R);
	// ---- the walnut ring, in staves
	c.fillStyle = '#4a2c1a'; c.beginPath(); c.arc(0, 0, R - 1, 0, TAU); c.fill();
	const IN = R * 0.885, staves = 28;
	for (let i = 0; i < staves; i++) {
		const a0 = i / staves * TAU, a1 = (i + 1) / staves * TAU;
		c.save(); c.beginPath(); c.arc(0, 0, R - 1, a0, a1); c.arc(0, 0, IN, a1, a0, true); c.closePath(); c.fillStyle = ['#6b4126', '#74482b', '#613a21', '#7b4e2f'][Math.floor(dice(i, 1) * 4)]; c.fill(); c.clip();
		for (let q = 0; q < 9; q++) { c.strokeStyle = q % 3 ? 'rgba(40, 20, 8, 0.28)' : 'rgba(255, 214, 160, 0.13)'; c.lineWidth = (1 + dice(i, q) * 2) * S / 1024; c.beginPath(); const r = IN + (R - IN) * (q + dice(i * 9, q)) / 9; c.arc(0, 0, r + 3 * Math.sin(q * 5 + i), a0, a1); c.stroke(); }
		c.restore();
		c.strokeStyle = 'rgba(24, 10, 4, 0.65)'; c.lineWidth = 2.2 * S / 1024; c.beginPath(); c.moveTo(Math.cos(a0) * IN, Math.sin(a0) * IN); c.lineTo(Math.cos(a0) * R, Math.sin(a0) * R); c.stroke();
	}
	// ---- the cloth
	const g = c.createRadialGradient(0, 0, R * 0.05, 0, 0, IN); g.addColorStop(0, '#4f9a7c'); g.addColorStop(0.5, '#3b7f67'); g.addColorStop(0.85, '#2a6151'); g.addColorStop(1, '#1b4238');
	c.fillStyle = g; c.beginPath(); c.arc(0, 0, IN, 0, TAU); c.fill();
	c.save(); c.beginPath(); c.arc(0, 0, IN, 0, TAU); c.clip();
	for (let i = 0; i < 5200; i++) { const a = dice(i, 2) * TAU, d = Math.sqrt(dice(i, 3)) * IN, x = Math.cos(a) * d, y = Math.sin(a) * d, w = 2 * S / 1024; c.fillStyle = dice(i, 4) < 0.5 ? 'rgba(8, 30, 24, 0.13)' : 'rgba(206, 255, 226, 0.06)'; if (i & 1) c.fillRect(x, y, w * 3, w * 0.7); else c.fillRect(x, y, w * 0.7, w * 3); }   // the nap
	// between two players: a fan stitched in the cloth, and the seam
	for (let i = 0; i < seats.length; i++) {
		const a = -seats[i] + Math.PI / 2 + Math.PI / seats.length;
		c.save(); c.rotate(a);
		c.strokeStyle = 'rgba(236, 200, 120, 0.50)'; c.lineWidth = 2.4 * S / 1024; c.setLineDash([9 * S / 1024, 7 * S / 1024]); c.beginPath(); c.moveTo(R * 0.2, 0); c.lineTo(R * 0.52, 0); c.stroke(); c.setLineDash([]);
		const spread = Math.min(0.62, 1.9 / seats.length);
		for (let q = 0; q < 9; q++) { const b0 = (q - 4.5) / 4.5 * spread, b1 = (q - 3.5) / 4.5 * spread, m = (b0 + b1) / 2, tip = R * (0.80 - 0.05 * Math.abs(q - 4) / 4); c.beginPath(); c.moveTo(R * 0.55, 0); c.lineTo(R * 0.55 + Math.cos(b0) * (tip - R * 0.55), Math.sin(b0) * (tip - R * 0.55) * 1.5); c.quadraticCurveTo(R * 0.55 + Math.cos(m) * (tip - R * 0.55) * 1.12, Math.sin(m) * (tip - R * 0.55) * 1.68, R * 0.55 + Math.cos(b1) * (tip - R * 0.55), Math.sin(b1) * (tip - R * 0.55) * 1.5); c.closePath(); c.fillStyle = q % 2 ? 'rgba(16, 52, 44, 0.55)' : 'rgba(120, 190, 158, 0.20)'; c.fill(); c.strokeStyle = 'rgba(236, 200, 120, 0.32)'; c.lineWidth = 1.6 * S / 1024; c.stroke(); }
		c.restore();
	}
	// before each player: a mat for the creatures, a darker one for the lands
	for (const at of seats) {
		c.save(); c.rotate(-at);
		const mat = (x, z0, z1, r, fill, line, w) => { c.beginPath(); c.roundRect(-x * px, (off + z0) * px, 2 * x * px, (z1 - z0) * px, r * px); if (fill) { c.fillStyle = fill; c.fill(); } if (line) { c.strokeStyle = line; c.lineWidth = w * S / 1024; c.stroke(); } };
		const wide = Math.min(4.25, seats.length > 2 ? (off + 0.42) * Math.tan(Math.PI / seats.length) - 0.28 : 9);   // (three or more: the mats stop where the next player's begins)
		mat(wide + 0.1, 0.32, 1.98, 0.35, 'rgba(150, 226, 186, 0.13)', 'rgba(14, 44, 36, 0.55)', 5); mat(wide, 0.42, 1.88, 0.28, null, 'rgba(244, 208, 128, 0.60)', 2.2);
		mat(3.15, 2.14, 3.96, 0.3, 'rgba(10, 36, 32, 0.46)', 'rgba(12, 36, 30, 0.7)', 5); mat(3.05, 2.24, 3.86, 0.22, null, 'rgba(244, 208, 128, 0.50)', 2);
		for (const sx of [-1, 1]) for (const z of [0.42, 1.88]) { c.save(); c.translate(sx * wide * px, (off + z) * px); c.rotate(Math.PI / 4); c.fillStyle = BRASS[0]; c.fillRect(-0.13 * px, -0.13 * px, 0.26 * px, 0.26 * px); c.fillStyle = BRASS[2]; c.fillRect(-0.09 * px, -0.09 * px, 0.18 * px, 0.18 * px); c.restore(); }
		c.restore();
	}
	// the heart: the Magepunk gear, inlaid
	const gr = R * (seats.length > 2 ? 0.1 : 0.085);
	c.save(); c.shadowColor = 'rgba(4, 20, 16, 0.7)'; c.shadowBlur = 14 * S / 1024; gearPath(c, gr, 12, gr * 0.2); c.fillStyle = BRASS[1]; c.fill(); c.restore();
	gearPath(c, gr * 0.97, 12, gr * 0.17); c.strokeStyle = BRASS[3]; c.lineWidth = 1.6 * S / 1024; c.stroke();
	c.fillStyle = BRASS[0]; c.beginPath(); c.arc(0, 0, gr * 0.78, 0, TAU); c.fill();
	for (let i = 0; i < 6; i++) { c.save(); c.rotate(i / 6 * TAU); c.fillStyle = BRASS[1]; c.fillRect(0, -gr * 0.08, gr * 0.85, gr * 0.16); c.restore(); }
	{ const q = c.createRadialGradient(-gr * 0.15, -gr * 0.18, 1, 0, 0, gr * 0.46); q.addColorStop(0, '#e9fbff'); q.addColorStop(0.35, '#77d3ff'); q.addColorStop(1, '#2a5fb8'); c.fillStyle = BRASS[2]; c.beginPath(); c.arc(0, 0, gr * 0.54, 0, TAU); c.fill(); c.fillStyle = q; c.beginPath(); c.arc(0, 0, gr * 0.44, 0, TAU); c.fill(); }
	// the ring's shadow on the cloth, its brass, its studs
	const v = c.createRadialGradient(0, 0, IN * 0.9, 0, 0, IN); v.addColorStop(0, 'rgba(4, 16, 13, 0)'); v.addColorStop(1, 'rgba(4, 16, 13, 0.62)'); c.fillStyle = v; c.beginPath(); c.arc(0, 0, IN, 0, TAU); c.fill();
	c.restore();
	ring(IN, 11, BRASS[0]); ring(IN, 7, BRASS[1]); ring(IN - 1.5, 2.4, BRASS[3]); ring(R - 7, 12, BRASS[0]); ring(R - 7, 8, BRASS[1]); ring(R - 9, 2.4, BRASS[2]);
	for (let i = 0; i < staves; i++) { const a = (i + 0.5) / staves * TAU, r = (IN + R) / 2, x = Math.cos(a) * r, y = Math.sin(a) * r, q = (i % 7 === 0 ? 10 : 5.5) * S / 1024; c.fillStyle = 'rgba(20, 8, 2, 0.6)'; c.beginPath(); c.arc(x + q * 0.25, y + q * 0.35, q * 1.1, 0, TAU); c.fill(); c.fillStyle = BRASS[1]; c.beginPath(); c.arc(x, y, q, 0, TAU); c.fill(); c.fillStyle = BRASS[3]; c.beginPath(); c.arc(x - q * 0.3, y - q * 0.3, q * 0.38, 0, TAU); c.fill(); }
	c.restore();
}
/** The floor of the room: boards, lit round the table and lost in the dark away from it. */
export function paintFloor(c, S) {
	c.fillStyle = '#33241b'; c.fillRect(0, 0, S, S);
	const rows = 26, h = S / rows;
	for (let r = 0; r < rows; r++) for (let i = -1, x = -dice(r, 1) * S * 0.2; x < S; i++) {
		const w = S * (0.16 + dice(r, i + 9) * 0.16); c.fillStyle = ['#3a291e', '#35251b', '#403024', '#302118'][Math.floor(dice(r * 31, i + 5) * 4)]; c.fillRect(x, r * h, w - 1.5, h - 1.5);
		c.strokeStyle = 'rgba(14, 8, 5, 0.35)'; c.lineWidth = 1; for (let q = 1; q < 4; q++) { c.beginPath(); c.moveTo(x, r * h + h * q / 4); c.quadraticCurveTo(x + w / 2, r * h + h * q / 4 + (dice(r, i + q) - 0.5) * h * 0.5, x + w, r * h + h * q / 4); c.stroke(); }
		x += w;
	}
	const g = c.createRadialGradient(S / 2, S / 2, S * 0.1, S / 2, S / 2, S * 0.5); g.addColorStop(0, 'rgba(6, 4, 3, 0.9)'); g.addColorStop(0.42, 'rgba(6, 4, 3, 0.72)'); g.addColorStop(0.52, 'rgba(20, 16, 12, 0.12)'); g.addColorStop(1, ROOM);
	c.fillStyle = g; c.fillRect(0, 0, S, S);
}

// ------------------------------------------------------------------ into the scene
let kept = null;
/** Builds the table for these seats (replacing the one that stood there). */
export function buildTable(THREE, scene, { seats, radius, off, small, aniso }) {
	if (kept) { scene.remove(kept); kept.traverse((m) => { if (m.geometry) m.geometry.dispose(); if (m.material) { m.material.map?.dispose(); m.material.dispose(); } }); }
	const G = kept = new THREE.Group(), cv = (S, paint) => { const el = document.createElement('canvas'); el.width = el.height = S; paint(el.getContext('2d'), S); const t = new THREE.CanvasTexture(el); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso || 1; return t; };
	const add = (geo, mat, x, y, z, to = G) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); to.add(m); return m; };
	const std = (color, more) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, ...more });
	const top = add(new THREE.CircleGeometry(radius, 96), new THREE.MeshStandardMaterial({ map: cv(small ? 1024 : 2048, (c, S) => paintTable(c, S, { seats, radius, off })), roughness: 0.92 }), 0, -0.06, 0);
	top.rotation.x = -Math.PI / 2; top.name = 'table-top';
	add(new THREE.CylinderGeometry(radius, radius * 0.97, 0.75, 96, 1, true), std('#4a2c1a'), 0, -0.44, 0);
	const band = add(new THREE.TorusGeometry(radius, 0.09, 8, 128), std(BRASS[2], { roughness: 0.35 }), 0, -0.06, 0); band.rotation.x = Math.PI / 2;
	const floor = add(new THREE.PlaneGeometry(radius * 6, radius * 6), new THREE.MeshBasicMaterial({ map: cv(1024, paintFloor), fog: true }), 0, -3.2, 0); floor.rotation.x = -Math.PI / 2; floor.name = 'floor';
	// what lies between the players, on both sides of every seam
	const gold = std(BRASS[2], { roughness: 0.3 }), dark = std(BRASS[0]), glass = std('#ff5f8a', { emissive: '#7a1238', roughness: 0.15 }), gem = std('#6fc4ff', { emissive: '#17509a', roughness: 0.2, flatShading: true }), gem2 = std('#b58cff', { emissive: '#43208a', roughness: 0.2, flatShading: true }), cork = std('#b98a58');
	const shade = new THREE.MeshBasicMaterial({ color: '#04110e', transparent: true, opacity: 0.38, depthWrite: false });
	const KIT = [
		(P) => { for (const [x, z, h, t, m] of [[0, 0, 0.95, 0, gem], [0.3, 0.12, 0.6, -0.35, gem2], [-0.3, 0.1, 0.66, 0.35, gem], [0.08, -0.3, 0.55, 0.1, gem2], [-0.12, 0.32, 0.4, 0.15, gem]]) { const q = add(new THREE.OctahedronGeometry(0.2), m, x, h * 0.5, z, P); q.scale.set(0.9, h * 2.6, 0.9); q.rotation.z = t; } },
		(P) => { [[0, 0, 6], [0.44, 0.1, 3], [0.14, 0.42, 4]].forEach(([x, z, n], s) => { for (let i = 0; i < n; i++) add(new THREE.CylinderGeometry(0.2, 0.2, 0.055, 20), i % 2 ? gold : dark, x + (dice(i, s) - 0.5) * 0.05, 0.03 + i * 0.056, z + (dice(i, s + 7) - 0.5) * 0.05, P); add(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 20), gold, x, 0.03 + n * 0.056, z, P); }); },
		(P) => { add(new THREE.SphereGeometry(0.34, 20, 14), glass, 0, 0.3, 0, P); add(new THREE.CylinderGeometry(0.1, 0.13, 0.3, 14), glass, 0, 0.68, 0, P); add(new THREE.TorusGeometry(0.12, 0.035, 8, 18), gold, 0, 0.8, 0, P).rotation.x = Math.PI / 2; add(new THREE.CylinderGeometry(0.09, 0.07, 0.16, 12), cork, 0, 0.88, 0, P); },
		(P) => { const gear = (r, n, x, z, turn, y) => { const s = new THREE.Shape(); for (let i = 0; i < n * 4; i++) { const a = (i - 0.5) / (n * 4) * TAU, q = i % 4 < 2 ? r * 1.2 : r; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } s.closePath(); const hole = new THREE.Path(); hole.absarc(0, 0, r * 0.42, 0, TAU, true); s.holes.push(hole); const m = add(new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 1 }), gold, x, y, z, P); m.rotation.set(-Math.PI / 2, 0, turn); }; gear(0.42, 10, 0, 0, 0, 0.02); gear(0.26, 7, 0.66, 0.22, 0.3, 0.02); },
	];
	seats.forEach((at, i) => {
		const seam = at + Math.PI / seats.length, wide = Math.min(0.34, 1.0 / seats.length), d = radius * 0.77;
		[-1, 1].forEach((side, q) => {
			const a = seam + side * wide, P = new THREE.Group(); P.position.set(Math.sin(a) * d, -0.05, Math.cos(a) * d); P.rotation.y = dice(i, q) * TAU; P.scale.setScalar(1.15);
			const s = new THREE.Mesh(new THREE.CircleGeometry(0.62, 24), shade); s.rotation.x = -Math.PI / 2; s.position.y = 0.012; P.add(s);
			KIT[(i * 2 + q) % KIT.length](P); G.add(P);
		});
	});
	G.name = 'table'; G.userData.seats = seats.length;
	scene.add(G);
	return G;
}
