// surround3d.js — surround.js put into the scene: one sheet of ground, one batch of pixel-art things that always face the
// camera (as the Pokémon do), and their shadows: three draw calls however much stands there.
import * as THREE from 'three';
import { SpriteBatch } from '../../micasurvivor/m3d/render.js';
import { CELL, PLINTH, outside, rnd } from './td/scenery.js';
import { APRON, PPU, SPRITES, TILE_PX, groundPic, layout, sprite, surroundOf } from './surround.js';

const canvasOf = (P) => { const c = document.createElement('canvas'); c.width = P.w; c.height = P.h; c.getContext('2d').putImageData(new ImageData(P.d, P.w, P.h), 0, 0); return c; };
/** How light the country is, d cells out: in the board's shade beside it, and dimmer with distance, so the eye stays on the board. */
export const shadeAt = (d) => { const q = Math.max(0, Math.min(1, (d - 2) / 15)); return (d < 1.1 ? 0.6 + 0.2 * (d / 1.1) : 0.8) * (1 - 0.5 * q * q * (3 - 2 * q)); };

export function buildSurround(map) {
	const S = surroundOf(map.theme), W = map.w, H = map.h, group = new THREE.Group(), y = S.sea ? -0.64 : -PLINTH - 0.03, trash = [];
	const keep = (o) => { trash.push(o); return o; };
	if (S.ground) {
		const tex = keep(new THREE.CanvasTexture(canvasOf(groundPic(S.ground)))); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.magFilter = THREE.NearestFilter; tex.minFilter = THREE.NearestMipmapLinearFilter; tex.anisotropy = 4;
		const pos = [], uv = [], col = [], span = TILE_PX / PPU, tone = (x, z) => shadeAt(outside(x, z, W, H)) * (0.94 + 0.12 * rnd(Math.floor(x / 2), Math.floor(z / 2), 41));
		const lines = (n) => { const a = []; for (let v = -APRON; v < -4; v += 3) a.push(v); for (let v = -4; v <= n + 4; v++) a.push(v); for (let v = n + 7; v <= n + APRON; v += 3) a.push(v); return a; }, xs = lines(W), zs = lines(H);
		for (let j = 0; j + 1 < zs.length; j++) for (let i = 0; i + 1 < xs.length; i++) for (const [a, b] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) { const gx = xs[i + a], gz = zs[j + b], t = tone(gx, gz); pos.push(gx * CELL, y, gz * CELL); uv.push(gx * CELL / span, gz * CELL / span); col.push(t, t, t); }
		const geo = keep(new THREE.BufferGeometry()); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
		const mesh = new THREE.Mesh(geo, keep(new THREE.MeshBasicMaterial({ map: tex, vertexColors: true, side: THREE.DoubleSide, fog: false }))); mesh.name = 'surround:ground'; mesh.renderOrder = -2; group.add(mesh);
	}
	// every picture this theme uses, side by side on one sheet
	const things = layout(W, H, map.theme), kinds = [...new Set(things.map((t) => t.k))], at = {}, sheet = document.createElement('canvas');
	sheet.width = 512; sheet.height = 128; const g = sheet.getContext('2d');
	let px = 1, py = 1, row = 0;
	for (const k of kinds) for (const v of [0, 1]) { const P = sprite(k, v); if (px + P.w + 1 > 512) { px = 1; py += row + 1; row = 0; } g.drawImage(canvasOf(P), px, py); at[k + v] = [px, py, P.w, P.h]; px += P.w + 1; row = Math.max(row, P.h); }
	const st = keep(new THREE.CanvasTexture(sheet)); st.magFilter = st.minFilter = THREE.NearestFilter; st.generateMipmaps = false; st.flipY = false; st.colorSpace = THREE.NoColorSpace;
	const batch = new SpriteBatch(st, Math.max(1, things.length)); batch.begin();
	const spos = [], sidx = [], suv = [];
	for (const t of things) {
		const [sx, sy, w, h] = at[t.k + t.v], x = t.x * CELL, z = t.z * CELL, hw = w / PPU / 2;
		batch.add(x, y, z, [-hw, 0, hw, h / PPU], [sx / 512, sy / 128, (sx + w) / 512, (sy + h) / 128], 0.1 + shadeAt(t.d));
		if (!S.sea && t.k !== 'flowers' && t.k !== 'ember') { const r = hw * 0.95, n = spos.length / 3; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { spos.push(x + a * r, y + 0.012, z + b * r); suv.push((a + 1) / 2, (b + 1) / 2); } sidx.push(n, n + 2, n + 1, n, n + 3, n + 2); }
	}
	keep(batch.geometry); keep(batch.material);
	if (spos.length) {
		const c = document.createElement('canvas'); c.width = c.height = 32; const q = c.getContext('2d'), gr = q.createRadialGradient(16, 16, 4, 16, 16, 16); gr.addColorStop(0, 'rgba(8,16,14,0.55)'); gr.addColorStop(1, 'rgba(8,16,14,0)'); q.fillStyle = gr; q.fillRect(0, 0, 32, 32);
		const geo = keep(new THREE.BufferGeometry()); geo.setAttribute('position', new THREE.Float32BufferAttribute(spos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(suv, 2)); geo.setIndex(sidx);
		const m = new THREE.Mesh(geo, keep(new THREE.MeshBasicMaterial({ map: keep(new THREE.CanvasTexture(c)), transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false }))); m.renderOrder = -1; group.add(m);
	}
	group.add(batch.mesh);
	return { group, kind: map.theme || 'meadow', count: things.length,
		/** The camera turned: the things face it again. right: its right, on the ground. */
		face(right) { batch.end(right); },
		dispose() { for (const o of trash) o.dispose(); } };
}
