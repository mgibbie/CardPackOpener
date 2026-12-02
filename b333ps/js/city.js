// b333ps/js/city.js — Pawtucket, to drive in (stage 1 of Plans/B333PS_SIMULATOR_PLAN.md). The page is shell.js; the
// roads are data/pawtucket.json (roads.js); what stands along them is citymap.js. This draws it: the streets with
// their paint, the river and its bridges, the buildings, the landmarks' names, and a map in the corner.
// Everything drawn is made here by code. Test hook: window.__b333psCity.
import { startDrive } from './shell.js';
import { loadRoads, nearest, streetAt } from './roads.js';
import { planCity, buildCity, CITY } from './citymap.js';
import { makeTraffic, TRAFFIC } from './traffic.js';
import { planPlaces, makeOrders, doorOf } from './orders.js';
import { makePeds, PEDS } from './peds.js';
import { APP } from './brands.js';
import { makePhone } from './phone.js';
import { makeMaggie } from './maggie.js';
import { DAY, summarise, rankOf, loadSave, sleep } from './day.js';
import { shopFor, buy, use, rideOf, gearOf } from './garage.js';

const REGION = 'pawtucket';
// the kit's colours: shops (brick, stone, painted), and a triple-decker's siding
const SHOP = ['#a8553f', '#8c4a3a', '#b9a58a', '#7d8794', '#c7b7a0', '#9b6b4f'], DECKER = ['#e6d9a8', '#b9d1c4', '#d9b7a8', '#a8bcd9', '#e2e0d6', '#c9d6a3'];
const LAND = { mill: '#9a4b35', hall: '#c9c2b0', stadium: '#6f8f6a', library: '#b08a5a', hospital: '#dfe5ea', station: '#8fa3b8', armory: '#8a4a3a', school: '#b5825a', diner: '#7a1f2b', brewery: '#5e6a73' };

await startDrive({
	hook: '__b333psCity',
	async makePlace({ THREE, R: Rapier, world, scene, flat, beeps, pop, earn, sfx, ride }) {
		const json = await (await fetch('data/' + REGION + '.json?v=2')).json(), R = loadRoads(json), plan = planCity(R);
		const colliders = buildCity(Rapier, world, R, plan);

		// ---- the ground
		const ground = new THREE.Mesh(new THREE.PlaneGeometry(R.half[0] * 2 + 600, R.half[1] * 2 + 600), flat('#8fa37a')); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; scene.add(ground);
		const town = new THREE.Mesh(new THREE.PlaneGeometry(R.half[0] * 2, R.half[1] * 2), flat('#9ea79b')); town.rotation.x = -Math.PI / 2; scene.add(town);

		// ---- ribbons: a strip of a given half width along a line of points, lying flat at height y
		const strips = { river: [], walk: [], road: [], paint: [] };
		function ribbon(into, pts, half, y) {
			for (let i = 1; i < pts.length; i++) {
				const [x0, z0] = pts[i - 1], [x1, z1] = pts[i], len = Math.hypot(x1 - x0, z1 - z0) || 1, nx = -(z1 - z0) / len * half, nz = (x1 - x0) / len * half;
				into.push(x0 + nx, y, z0 + nz, x0 - nx, y, z0 - nz, x1 + nx, y, z1 + nz, x1 + nx, y, z1 + nz, x0 - nx, y, z0 - nz, x1 - nx, y, z1 - nz);
			}
		}
		function disc(into, x, z, rad, y) { for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2, b = (k + 1) / 10 * Math.PI * 2; into.push(x, y, z, x + Math.sin(b) * rad, y, z + Math.cos(b) * rad, x + Math.sin(a) * rad, y, z + Math.cos(a) * rad); } }
		for (const line of R.rivers) { ribbon(strips.river, line, CITY.RIVER_HALF, 0.01); for (const [x, z] of line) disc(strips.river, x, z, CITY.RIVER_HALF, 0.01); }
		for (const e of R.edges) {
			if (e.cls !== 0 && e.cls !== 5) ribbon(strips.walk, e.pts, e.w / 2 + CITY.SIDEWALK, 0.03);
			ribbon(strips.road, e.pts, e.w / 2, 0.05);
			for (const [x, z] of e.pts.slice(1, -1)) disc(strips.road, x, z, e.w / 2, 0.05);
			// paint: a dashed line down the middle of a two-way street (yellow), and down a highway's lanes (white)
			if (e.cls <= 3 && e.len > 26) for (let s = 9; s < e.len - 9; s += 8) {
				let k = 1; while (k < e.cum.length - 1 && e.cum[k] < s) k++;
				const [x0, z0] = e.pts[k - 1], [x1, z1] = e.pts[k], seg = e.cum[k] - e.cum[k - 1] || 1, t = (s - e.cum[k - 1]) / seg, dx = (x1 - x0) / seg, dz = (z1 - z0) / seg, px = x0 + (x1 - x0) * t, pz = z0 + (z1 - z0) * t;
				ribbon(strips.paint, [[px, pz], [px + dx * 3, pz + dz * 3]], 0.14, 0.07);
			}
		}
		for (const n of R.nodes) { const w = Math.max(...n.out.map((i) => R.edges[i].w)); disc(strips.road, n.x, n.z, w / 2, 0.05); if (n.out.some((i) => R.edges[i].cls !== 0 && R.edges[i].cls !== 5)) disc(strips.walk, n.x, n.z, w / 2 + CITY.SIDEWALK, 0.03); }
		// (flat on the ground, lit the same from anywhere: plain colour, seen from either side)
		const layer = (arr, color) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })); m.frustumCulled = false; scene.add(m); return m; };
		layer(strips.river, '#3f86c9'); layer(strips.walk, '#b7bbc0'); layer(strips.road, '#40444b'); layer(strips.paint, '#f0d060');

		// ---- the buildings: one box each (drawn in one go), a roof on top; a triple-decker's roof is pitched
		const box = new THREE.BoxGeometry(1, 1, 1), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S3 = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), col = new THREE.Color();
		const n = plan.buildings.length, deckers = plan.buildings.filter((b) => b.kind === 'decker').length;
		const bodies = new THREE.InstancedMesh(box, new THREE.MeshLambertMaterial({ flatShading: true }), n), caps = new THREE.InstancedMesh(box, new THREE.MeshLambertMaterial({ flatShading: true }), n - deckers), fronts = new THREE.InstancedMesh(box, new THREE.MeshLambertMaterial({ flatShading: true }), n);
		const pitch = new THREE.BufferGeometry();   // a pitched roof: a prism one unit each way, its ridge along X
		pitch.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, -0.5, 0.5, 0, -0.5, 0.5, 0, 0.5, -0.5, 0, 0.5, -0.5, 1, 0, 0.5, 1, 0], 3));
		pitch.setIndex([0, 4, 5, 0, 5, 1, 3, 2, 5, 3, 5, 4, 0, 3, 4, 1, 5, 2]); pitch.computeVertexNormals();
		const pitched = new THREE.InstancedMesh(pitch, new THREE.MeshLambertMaterial({ flatShading: true, side: THREE.DoubleSide }), deckers);
		let ci = 0, pi = 0;
		plan.buildings.forEach((b, i) => {
			Q.setFromAxisAngle(UP, b.yaw);
			bodies.setMatrixAt(i, M4.compose(V.set(b.x, b.hy, b.z), Q, S3.set(b.hx * 2, b.hy * 2, b.hz * 2)));
			bodies.setColorAt(i, col.set(LAND[b.kind] || (b.kind === 'shop' ? SHOP : DECKER)[b.tone % 6]));
			// the front, at street level: a shop's window band, a triple-decker's porch
			const fz = b.hz + 0.12, fh = b.kind === 'decker' ? b.hy * 2 : 2.6;
			fronts.setMatrixAt(i, M4.compose(V.set(b.x + Math.sin(b.yaw) * -fz, fh / 2, b.z + Math.cos(b.yaw) * -fz), Q, S3.set(b.hx * (b.kind === 'decker' ? 1.1 : 1.84), fh, 0.3)));
			fronts.setColorAt(i, col.set(b.kind === 'decker' ? '#f4f1e8' : '#2c3644'));
			if (b.kind === 'decker') { pitched.setMatrixAt(pi, M4.compose(V.set(b.x, b.hy * 2, b.z), Q, S3.set(b.hx * 2 + 0.6, 2.2, b.hz * 2 + 0.6))); pitched.setColorAt(pi++, col.set(b.tone % 2 ? '#5b5f66' : '#6b4f43')); }
			else { caps.setMatrixAt(ci, M4.compose(V.set(b.x, b.hy * 2 + 0.2, b.z), Q, S3.set(b.hx * 2 + 0.5, 0.4, b.hz * 2 + 0.5))); caps.setColorAt(ci++, col.set(b.name ? '#4d3a33' : '#3b3f46')); }
		});
		for (const m of [bodies, caps, fronts, pitched]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.frustumCulled = false; scene.add(m); }
		// the river's banks and the bridges' rails
		const walls = new THREE.InstancedMesh(box, new THREE.MeshLambertMaterial({ flatShading: true }), plan.walls.length);
		plan.walls.forEach((w, i) => { Q.setFromAxisAngle(UP, w.yaw); walls.setMatrixAt(i, M4.compose(V.set(w.x, w.hy, w.z), Q, S3.set(w.hx * 2, w.hy * 2, w.hz * 2))); walls.setColorAt(i, col.set(w.kind === 'rail' ? '#d8dce2' : '#8b8f86')); });
		walls.frustumCulled = false; scene.add(walls);

		// ---- the other cars (traffic.js moves them): a body and a cabin each, drawn in two goes
		const T = makeTraffic(Rapier, world, R, { count: 26, seed: 7 }); T.fill(plan.start);
		const CAR_TONE = ['#d9d9d9', '#2f3640', '#b03a2e', '#2e6fb0', '#e0b030', '#4a7d4a', '#7a7f87', '#f2f2f2'];
		const tBody = new THREE.InstancedMesh(box, new THREE.MeshLambertMaterial({ flatShading: true }), 40), tCab = new THREE.InstancedMesh(box, new THREE.MeshLambertMaterial({ flatShading: true }), 40);
		for (const m of [tBody, tCab]) { m.frustumCulled = false; m.count = 0; scene.add(m); }
		function drawTraffic() {
			const n = Math.min(40, T.cars.length), [hx, hy, hz] = TRAFFIC.HALF;
			T.cars.slice(0, n).forEach((c, i) => {
				Q.setFromAxisAngle(UP, c.yaw);
				tBody.setMatrixAt(i, M4.compose(V.set(c.x, 0.25 + hy * 0.6, c.z), Q, S3.set(hx * 2, hy * 1.2, hz * 2))); tBody.setColorAt(i, col.set(c.crash && Math.floor(c.crash.t * 3) % 2 ? '#ffb347' : CAR_TONE[c.tone % 8]));   // (a wrecked car's hazard lights: it blinks)
				tCab.setMatrixAt(i, M4.compose(V.set(c.x - Math.sin(c.yaw) * 0.25, 0.25 + hy * 1.2 + 0.28, c.z - Math.cos(c.yaw) * 0.25), Q, S3.set(hx * 1.75, 0.56, hz * 1.05))); tCab.setColorAt(i, col.set('#23303d'));
			});
			for (const m of [tBody, tCab]) { m.count = n; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
		}

		// ---- the people on the pavements (peds.js moves them): legs, a top and a head each, drawn in three goes
		const W = makePeds(R, { count: 24, seed: 11 }); W.fill(plan.start);
		const TOP_TONE = ['#c9584a', '#4a8fc9', '#5aa86a', '#d9a53a', '#8a5ac9', '#e8e4da'], SKIN_TONE = ['#f0c8a4', '#dcb08c', '#b98862', '#7d5638'];
		const SHOUTS = ['Hey! Watch it!', 'Use ya blinkah!', 'Slow down, kid!', 'You drive like you\'re from Massachusetts!', 'Not for nothin\', but HEY!', 'Wicked rude!'];
		const pLegs = new THREE.InstancedMesh(box, new THREE.MeshLambertMaterial({ flatShading: true }), 32), pTop = new THREE.InstancedMesh(box, new THREE.MeshLambertMaterial({ flatShading: true }), 32), pHead = new THREE.InstancedMesh(box, new THREE.MeshLambertMaterial({ flatShading: true }), 32);
		for (const m of [pLegs, pTop, pHead]) { m.frustumCulled = false; m.count = 0; scene.add(m); }
		function drawPeds() {
			const n = Math.min(32, W.peds.length);
			W.peds.slice(0, n).forEach((p, i) => {
				const up = p.leap > 0 ? Math.sin(Math.PI * p.leap / PEDS.LEAP) * 0.7 : Math.abs(Math.sin(p.step)) * 0.04 * (p.v > 0.2 ? 1 : 0);   // a leap, or the bob of a walk
				Q.setFromAxisAngle(UP, p.yaw);
				pLegs.setMatrixAt(i, M4.compose(V.set(p.x, up + 0.42, p.z), Q, S3.set(0.32, 0.84, 0.22))); pLegs.setColorAt(i, col.set('#3b4a63'));
				pTop.setMatrixAt(i, M4.compose(V.set(p.x, up + 1.14, p.z), Q, S3.set(0.46, 0.62, 0.26))); pTop.setColorAt(i, col.set(TOP_TONE[p.tone % 6]));
				pHead.setMatrixAt(i, M4.compose(V.set(p.x, up + 1.62, p.z), Q, S3.set(0.3, 0.32, 0.3))); pHead.setColorAt(i, col.set(SKIN_TONE[p.skin % 4]));
			});
			for (const m of [pLegs, pTop, pHead]) { m.count = n; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
		}

		// ---- the restaurants, home, and the order (orders.js): a sign and a door on each restaurant, a customer at the
		// door an order goes to, a bag in Beeps's hand while he carries one
		const P = planPlaces(R, plan), O = makeOrders(R, plan, P);
		// the save (day.js): the money, the experience, the rating and the day's number, kept in this browser on sleeping
		const lsGet = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, lsSet = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };
		let save = loadSave(lsGet(DAY.KEY)), cash = 0;
		const pay = (n, quiet) => { cash = Math.max(0, cash + n); earn(n, quiet); };
		pay(save.cash, true); O.stars = save.stars.slice(); O.dayNo = save.day;
		// what he rides and carries (garage.js): the vehicle is the page's to draw and drive, the gear is the orders' rules
		const outfit = () => { ride(rideOf(save)); O.gear = gearOf(save); };
		outfit();
		const sign = (text, colour, w, h) => {   // a name, in plain letters on a band of the place's colour (no logo is copied: brands.js)
			const c = document.createElement('canvas'); c.width = 512; c.height = 96;
			const g = c.getContext('2d'); g.fillStyle = colour; g.fillRect(0, 0, 512, 96); g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
			let px = 58; do { g.font = 'bold ' + px + 'px sans-serif'; px -= 4; } while (g.measureText(text).width > 480 && px > 18);
			g.fillText(text, 256, 50);
			const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
			return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }));
		};
		const doors = new THREE.InstancedMesh(box, new THREE.MeshLambertMaterial({ flatShading: true }), P.restaurants.length + 2);
		const front = (b, out, up, mesh) => { mesh.position.set(b.x - Math.sin(b.yaw) * (b.hz + out), up, b.z - Math.cos(b.yaw) * (b.hz + out)); mesh.rotation.y = b.yaw + Math.PI; scene.add(mesh); return mesh; };
		P.restaurants.forEach((q, i) => {
			const b = plan.buildings[q.b], w = Math.min(b.hx * 1.9, 11);
			front(b, 0.36, Math.min(b.hy * 2 - 0.8, 3.9), sign(q.name, q.colour, w, w * 96 / 512 * 1.15));
			Q.setFromAxisAngle(UP, b.yaw); doors.setMatrixAt(i, M4.compose(V.set(b.x - Math.sin(b.yaw) * (b.hz + 0.3), 1.05, b.z - Math.cos(b.yaw) * (b.hz + 0.3)), Q, S3.set(1.1, 2.1, 0.12))); doors.setColorAt(i, col.set('#f4e9c8'));
		});
		{ const hb = plan.buildings[P.home.b], sp = front(hb, 0.4, hb.hy * 2 + 1.2, sign('Home', '#2e6fb0', 4.4, 0.95)); sp.userData.home = true; }
		// the customer's door (it moves with the order), and whoever is waiting at it: a plain figure, waving
		const custDoor = P.restaurants.length;
		const customer = new THREE.Group(); scene.add(customer);
		{
			const add = (geo, colour, x, y, z) => { const m = new THREE.Mesh(geo, flat(colour)); m.position.set(x, y, z); customer.add(m); return m; };
			add(new THREE.BoxGeometry(0.32, 0.8, 0.22), '#3b4a63', 0, 0.42, 0); customer.userData.shirt = add(new THREE.BoxGeometry(0.46, 0.62, 0.26), '#c9584a', 0, 1.12, 0);
			add(new THREE.IcosahedronGeometry(0.19, 1), '#e3b48f', 0, 1.62, 0); add(new THREE.IcosahedronGeometry(0.2, 0), '#4a3526', 0, 1.7, -0.04);
			customer.userData.arm = add(new THREE.BoxGeometry(0.11, 0.52, 0.11), '#e3b48f', 0.3, 1.45, 0);
		}
		// Maggie, at the door of home when the day's last order is hers
		const maggie = makeMaggie(THREE);
		{ const hb = plan.buildings[P.home.b]; maggie.group.position.set(P.home.door.x - Math.cos(hb.yaw) * 0.9, 0, P.home.door.z + Math.sin(hb.yaw) * 0.9); maggie.group.rotation.y = hb.yaw + Math.PI; maggie.group.visible = false; scene.add(maggie.group); }
		const SHIRTS = ['#c9584a', '#4a8fc9', '#5aa86a', '#d9a53a', '#8a5ac9', '#e07a9a'];
		let shown = -1;
		function showOrder(t) {
			const n = O.now;
			customer.visible = !!n && !n.maggie; maggie.group.visible = (!!n && !!n.maggie) || O.over; if (maggie.group.visible) maggie.pose('stand', t);
			doors.count = P.restaurants.length + (n ? 1 : 0); bag.visible = !!n && n.got;
			if (!n) return;
			if (n.n !== shown) {   // a new order: its customer comes to their door
				shown = n.n; const b = plan.buildings[n.to.b];
				Q.setFromAxisAngle(UP, b.yaw); doors.setMatrixAt(custDoor, M4.compose(V.set(b.x - Math.sin(b.yaw) * (b.hz + 0.3), 1.05, b.z - Math.cos(b.yaw) * (b.hz + 0.3)), Q, S3.set(1.1, 2.1, 0.12))); doors.setColorAt(custDoor, col.set('#7fd6a0'));
				doors.instanceMatrix.needsUpdate = true; if (doors.instanceColor) doors.instanceColor.needsUpdate = true;
				customer.position.set(n.to.door.x - Math.cos(b.yaw) * 0.9, 0, n.to.door.z + Math.sin(b.yaw) * 0.9); customer.rotation.y = b.yaw + Math.PI;
				customer.userData.shirt.material.color.set(SHIRTS[n.n % SHIRTS.length]);
			}
			customer.userData.arm.rotation.z = -2.2 + Math.sin(t * 7) * 0.5; customer.userData.arm.position.y = 1.72;   // waving
		}
		doors.count = P.restaurants.length + 1; doors.frustumCulled = false; scene.add(doors);
		const bag = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.38, 0.24), flat(APP.colour)); bag.position.set(0, -0.5, 0.06); bag.visible = false; beeps.parts.foreR.add(bag);

		// ---- the phone (phone.js): the offers, the order in hand, the rating. E / the right shoulder / the Phone button
		let here = { x: plan.start.x, z: plan.start.z };
		const phone = makePhone({ el: document.getElementById('b3-phone'), button: document.getElementById('b3-phone-btn'), app: APP, orders: O, you: () => here, sfx, said: pop });
		// style with the bag in the car: a pass close by another car that is not a crash is a near miss
		const NEAR_MISS = { IN: 3.4, OUT: 7, SPEED: 9, PAY: 0.5 }, close = new Map();
		function nearMisses(p, v) {
			const sp = Math.hypot(v.x, v.z);
			for (const c of T.cars) {
				const d = Math.hypot(c.x - p.x, c.z - p.z);
				if (c.crash) close.delete(c.id);
				else if (d < NEAR_MISS.IN && sp > NEAR_MISS.SPEED) close.set(c.id, true);
				else if (d > NEAR_MISS.OUT && close.delete(c.id)) { const got = O.tip(NEAR_MISS.PAY); if (got > 0) pop('Near miss!  +$' + got.toFixed(2)); }
			}
		}

		// ---- the day's end (day.js): its screen, the rank, the save. Sleep starts the next day
		const dayEl = document.getElementById('b3-day'), dayOpen = () => !dayEl.hidden;
		let ended = null, pending = null, dayFocus = 0;
		// the garage, on the day's screen: what the money buys, and what is ridden tomorrow. Nothing is kept until Sleep
		const shopEl = document.getElementById('b3-shop');
		const dayButtons = () => [document.getElementById('b3-day-sleep'), ...shopEl.querySelectorAll('button:not([disabled])')];
		const setDayFocus = (i) => { const b = dayButtons(); dayFocus = Math.max(0, Math.min(b.length - 1, i)); b.forEach((x, k) => x.classList.toggle('b3-focus', k === dayFocus)); if (b[dayFocus].scrollIntoView) b[dayFocus].scrollIntoView({ block: 'nearest' }); };
		function buildShop(keep) {
			const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
			shopEl.textContent = '';
			document.getElementById('b3-shop-h').textContent = 'The garage · $' + pending.cash.toFixed(2) + ' to spend';
			for (const row of shopFor(pending)) {
				const it = row.item, el = mk('div', 'b3-shop-row b3-shop-' + row.state), text = mk('div', 'b3-shop-text'), b = mk('button', 'bal-btn ' + (row.state === 'buy' ? 'bal-orange' : 'bal-blue'));
				text.append(mk('b', '', it.name), mk('span', '', it.says));
				b.dataset.id = it.id;
				b.textContent = row.state === 'riding' ? 'Riding' : row.state === 'owned' ? (row.kind === 'gear' ? 'Yours' : 'Ride it') : row.state === 'locked' ? 'At ' + row.needs : (row.state === 'buy' ? 'Buy ' : '') + '$' + it.price;
				b.disabled = !(row.state === 'buy' || (row.state === 'owned' && row.kind === 'vehicle'));
				b.addEventListener('click', () => shopDo(it.id));
				el.append(text, b); shopEl.append(el);
			}
			// (the focus stays where it was: on the thing just bought or taken if it can still be pressed, else on the next that can)
			let at = 0;
			if (keep) { let seen = false; const on = [...shopEl.querySelectorAll('button')].find((x) => { if (x.dataset.id === keep) seen = true; return seen && !x.disabled; }); at = Math.max(0, dayButtons().indexOf(on)); }
			setDayFocus(at);
		}
		function shopDo(id) {
			if (!pending) return false;
			const owned = pending.owned.includes(id), got = owned ? use(pending, id) : buy(pending, id);
			document.getElementById('b3-day-note').textContent = got.ok ? (owned ? 'Tomorrow you ride it.' : 'Bought.') : got.why;
			if (!got.ok) { sfx.play('cancel'); return false; }
			pending = got.save; if (owned) sfx.play('button'); else sfx.coin();
			buildShop(id); return true;
		}
		function endDay(home) {
			const sum = summarise(O, home), before = rankOf(save.xp), after = rankOf(save.xp + sum.xp), $ = (id) => document.getElementById(id), money = (n) => (n < 0 ? '-$' + (-n).toFixed(2) : '$' + n.toFixed(2));
			ended = sum;
			$('b3-day-title').textContent = 'Day ' + save.day + ' is done';
			const rows = [['Delivered', String(sum.orders)], ['Cancelled', String(sum.cancelled)], ['Earned', money(sum.earned)], ['Maggie is ' + ({ Happy: 'happy', Annoyed: 'annoyed', Mad: 'mad', Furious: 'furious' })[sum.mood], '+' + money(sum.bonus)], ['The day', money(sum.total)], ['Your rating', '★ ' + sum.rating.toFixed(1)], ['Experience', '+' + sum.xp]];
			const table = $('b3-day-rows'); table.textContent = '';
			for (const [k, v] of rows) { const tr = document.createElement('tr'), th = document.createElement('th'), td = document.createElement('td'); th.textContent = k; td.textContent = v; tr.append(th, td); table.append(tr); }
			$('b3-day-rank').textContent = (after.step > before.step ? 'Rank up! ' : '') + after.name + ' ' + after.tier + (after.top ? '' : ' · ' + after.into + ' / ' + after.need + ' to the next');
			$('b3-day-fill').style.width = (after.top ? 100 : Math.round(100 * after.into / after.need)) + '%';
			$('b3-day-note').textContent = '';
			pending = sleep(save, sum, O.stars); buildShop();
			phone.close(); dayEl.hidden = false; sfx.play('button');
		}
		function goSleep() {
			if (!ended) return;
			const next = pending, kept = lsSet(DAY.KEY, JSON.stringify(next));
			pay(next.cash - cash, true);   // (the bonus in, what was bought out: the screen's dollars brought to exactly what was saved)
			save = next; ended = null; pending = null; O.newDay(); outfit(); dayEl.hidden = true;
			pop(kept ? 'Day ' + save.day : 'Day ' + save.day + ' (this browser would not keep the save)', kept ? 1300 : 4200);
		}
		function dayAction(action, info) {
			if (action === 'up' || action === 'left') { setDayFocus(dayFocus - 1); sfx.play('button', 1.2, 0.5); }
			else if (action === 'down' || action === 'right') { setDayFocus(dayFocus + 1); sfx.play('button', 1.2, 0.5); }
			else if (action === 'confirm' && !(info && info.repeat)) { const b = dayButtons()[dayFocus]; if (b) b.click(); }
			return true;
		}
		document.getElementById('b3-day-sleep').addEventListener('click', goSleep);
		sfx.wire(dayEl);

		// ---- a landmark's name, floating over it
		for (const b of plan.buildings) {
			if (!b.name) continue;
			const c = document.createElement('canvas'); c.width = 512; c.height = 96;
			const g = c.getContext('2d'); g.font = 'bold 44px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 8; g.strokeStyle = 'rgba(0,0,0,0.75)'; g.strokeText(b.name, 256, 48); g.fillStyle = '#ffffff'; g.fillText(b.name, 256, 48);
			const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
			const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, fog: false })); sp.scale.set(64, 12, 1); sp.position.set(b.x, b.hy * 2 + 9, b.z); sp.renderOrder = 5; scene.add(sp);
		}

		// ---- the map in the corner: the streets drawn once, then the part round the car each frame
		const mapEl = document.getElementById('b3-map'), PX = 0.7, big = document.createElement('canvas');
		big.width = Math.ceil(R.half[0] * 2 * PX); big.height = Math.ceil(R.half[1] * 2 * PX);
		{
			const g = big.getContext('2d'), X = (x) => (x + R.half[0]) * PX, Z = (z) => (z + R.half[1]) * PX;
			g.fillStyle = '#26303a'; g.fillRect(0, 0, big.width, big.height); g.lineCap = 'round'; g.lineJoin = 'round';
			const line = (pts, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)))); g.stroke(); };
			for (const l of R.rivers) line(l, CITY.RIVER_HALF * 2 * PX, '#3f86c9');
			for (const e of [...R.edges].reverse()) line(e.pts, Math.max(1.5, e.w * PX * 0.7), e.cls === 0 ? '#e8a23a' : e.cls === 1 ? '#f4d35e' : e.cls <= 3 ? '#f2f4f6' : '#aab2bb');
			g.fillStyle = '#ff5d7a'; for (const b of plan.buildings) if (b.name) { g.beginPath(); g.arc(X(b.x), Z(b.z), 4, 0, 7); g.fill(); }
			for (const q of P.restaurants) { g.fillStyle = q.colour; g.strokeStyle = '#ffffff'; g.lineWidth = 1; g.beginPath(); g.rect(X(q.door.x) - 3, Z(q.door.z) - 3, 6, 6); g.fill(); g.stroke(); }   // the restaurants: squares in their colours
			{ g.fillStyle = '#2e6fb0'; g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.beginPath(); g.arc(X(P.home.door.x), Z(P.home.door.z), 5, 0, 7); g.fill(); g.stroke(); }   // home
		}
		const mg = mapEl ? mapEl.getContext('2d') : null;
		let mark = O.target();   // (null with no order in hand: then the map shows no stop)
		function drawMap(p, yaw) {
			if (!mg) return;
			const w = mapEl.width, h = mapEl.height, sx = (p.x + R.half[0]) * PX, sz = (p.z + R.half[1]) * PX;
			mg.fillStyle = '#1b222a'; mg.fillRect(0, 0, w, h);
			mg.drawImage(big, sx - w / 2, sz - h / 2, w, h, 0, 0, w, h);
			if (mark) { const mx = Math.max(8, Math.min(w - 8, w / 2 + (mark.x - p.x) * PX)), mz = Math.max(8, Math.min(h - 8, h / 2 + (mark.z - p.z) * PX)); mg.fillStyle = '#39ff88'; mg.beginPath(); mg.arc(mx, mz, 6, 0, 7); mg.fill(); }
			mg.fillStyle = '#ffb347'; for (const c of T.cars) { const cx = w / 2 + (c.x - p.x) * PX, cz = h / 2 + (c.z - p.z) * PX; if (cx > 0 && cz > 0 && cx < w && cz < h) mg.fillRect(cx - 1.5, cz - 1.5, 3, 3); }   // the other cars
			mg.save(); mg.translate(w / 2, h / 2); mg.rotate(-yaw); mg.fillStyle = '#ffffff'; mg.beginPath(); mg.moveTo(0, 8); mg.lineTo(5.5, -6); mg.lineTo(-5.5, -6); mg.closePath(); mg.fill(); mg.restore();   // you: the point is the way you face (north is up)
		}
		const credit = document.getElementById('b3-credit'); if (credit) credit.textContent = R.source.split('.')[0] + '.';

		let street = '', sinceStreet = 0;
		return {
			start: plan.start, fog: [160, 520],
			target: () => O.target(), task: () => O.task(), done: () => O.done,
			near: (who) => O.near(who),
			act(who) {
				const got = O.act(who);
				if (!got) return '';
				if (got.k === 'picked') return 'Picked up at ' + got.from;
				if (got.k === 'home') { endDay(got); return 'Home'; }
				pay(got.pay);
				return got.rating + '!  ' + '★'.repeat(got.stars) + '  +$' + got.pay.toFixed(2) + (got.tip ? ' (tip $' + got.tip.toFixed(2) + ')' : '');
			},
			action(action, info) { if (dayOpen()) return dayAction(action, info); if (phone.isOpen()) return phone.action(action, info); if (action === 'next') { if (!(info && info.repeat)) phone.open(); return true; } return false; },
			modal: () => phone.isOpen() || dayOpen(),
			style: (what, dollars) => O.tip(dollars),   // (a jump or a drift counts only with the bag in the car)
			tick(car, input, onFoot) {
				// (on foot, the traffic brakes for Beeps, and for the car he left parked; only the car can crash into them)
				const p = car.body.translation(), v = car.body.linvel();
				if (onFoot) T.step({ x: onFoot.x, z: onFoot.z }, [{ x: p.x, z: p.z }]); else T.step({ x: p.x, z: p.z, vx: v.x, vz: v.z });
				here = onFoot ? { x: onFoot.x, z: onFoot.z } : { x: p.x, z: p.z };
				O.tick(here);
				for (const e of O.events) {
					if (e.k === 'offer') { if (!O.now && !phone.isOpen()) pop('New order on your phone'); sfx.play('button', 1.5, 0.6); }
					else if (e.k === 'text') { pop(e.text, 4200); sfx.play('button', 1.5, 0.6); }
					else if (e.k === 'cancelled') { pay(-e.cost); pop(e.got ? 'Cancelled! You eat it  -$' + e.cost.toFixed(2) : 'Too slow: order cancelled'); sfx.play('cancel'); }
				}
				if (!onFoot) nearMisses(p, v);
				W.step(onFoot ? { x: onFoot.x, z: onFoot.z } : { x: p.x, z: p.z, vx: v.x, vz: v.z });
				for (const e of W.events) if (e.k === 'leap') pop(SHOUTS[e.id % SHOUTS.length]);   // nobody is hurt: they jump clear and shout
				for (const e of T.events) if (e.k === 'crash') { const lost = O.spill(); pop('Crash!' + (lost ? '  Tip spilled  -$' + lost.toFixed(2) : '')); }   // (a crash costs the tip on the bag, nothing more)
			},
			frame(p, car) { mark = O.target(); showOrder(performance.now() / 1000); phone.frame(); drawTraffic(); drawPeds(); drawMap(p, car.heading()); },
			label(p) { if (sinceStreet-- <= 0) { sinceStreet = 12; street = streetAt(R, p.x, p.z, 16); } return street || R.name; },
			hook: { roads: R, plan, colliders, traffic: T, peds: W, places: P, orders: O, phone, maggie, save: () => ({ ...save }), cash: () => cash, dayOpen, shop: () => shopFor(pending || save).map((r) => ({ id: r.item.id, state: r.state })), shopDo, pending: () => (pending ? { ...pending } : null), doorOf, nearest: (x, z, max) => nearest(R, x, z, max), street: () => street, mapCanvas: () => big },
		};
	},
});
