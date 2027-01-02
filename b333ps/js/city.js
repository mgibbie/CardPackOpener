// b333ps/js/city.js — a region's city, to drive in (stages 1 to 9 of Plans/B333PS_SIMULATOR_PLAN.md). The page is
// shell.js; which region is regions.js (every day starts in Pawtucket; a road out of the map leads to another, and
// the day so far crosses with you); the roads are data/<region>.json (roads.js); what stands along them is citymap.js. This draws it: the streets with
// their paint, the river and its bridges, the buildings, the landmarks' names, and a map in the corner.
// Everything drawn is made here by code. Test hook: window.__b333psCity.
import { startDrive } from './shell.js';
import { loadRoads, nearest, streetAt } from './roads.js';
import { planCity, planPotholes, buildCity, CITY } from './citymap.js';
import { modelOf } from './landmarks.js';
import { WATER, makeWater, sinkAt, bankDist } from './water.js';
import { triangles, finer, marksOf, bedOf } from './land.js';
import { GPS, makeGps, ahead, nextTurn, sayFar } from './gps.js';
import { INV, makeBag, readHold, add as addTo } from './inventory.js';
import { makeBackpack } from './backpack.js';
import { planShops, planStores, treeFor } from './shops.js';
import { signAt } from './fronts.js';
import { paintSign } from './marks.js';
import { makeTalkBox } from './talkbox.js';
import { readGrow, tick as growTick, night as growNight } from './grow.js';
import { makeGrowRoom } from './growroom.js';
import { DEAL, readDeals, tick as dealTick, sayOrder } from './deals.js';
import { knockTree } from './knock.js';
import { makeMessages } from './messages.js';
import { readOps, advance as opsAdvance, unlocked as opsUnlocked, rates as opsRates, buzz as opsBuzzAdd, buzzLeft as opsBuzzLeft } from './ops.js';
import { makeOpsBox } from './opsbox.js';
import { makeStoreBox } from './storebox.js';
import { makeLockerBox } from './lockerbox.js';
import { newId, settle as lockerSettle, fitsBox } from './locker.js';
import { readPosted, readTook } from './day.js';
import { itemPic } from './itemart.js';
import { shelves, rowOf, orderIn, collect, countIn } from './store.js';
import { GEAR } from './garage.js';
import { makeBoothBox } from './boothbox.js';
import { CREW, catalogue, have as songsHave, nextFor, leftWith, planArtists, readSongs, readCrew } from './songs.js';
import { friendTree } from './friends.js';
import { makeMusicList } from './musiclist.js';
import { makeRadio, baseFor } from './radio.js';
import { rng as seeded } from './rig.js';
import { room as roomIn } from './inventory.js';
import { REGIONS, HOME, TRIP, STAY, gatesOf, regionOpen, neededFor, makeTrip, readTrip, makeStay, readStay } from './regions.js';
import { makeTraffic, TRAFFIC } from './traffic.js';
import { planPlaces, makeOrders, doorOf } from './orders.js';
import { makePeds, PEDS } from './peds.js';
import { APP } from './brands.js';
import { makePhone } from './phone.js';
import { makeMaggie } from './maggie.js';
import { DAY, MOODS, summarise, rankOf, loadSave, readSave, furtherSave, freshSave, starsFor, sleep } from './day.js';
import { itemOf } from './garage.js';
import { makeTrail, makePlayback, cleanView } from './live.js';
import * as Stars from '/site/stars.js';   // the site's one currency: $10 of a day banks one star on sleeping (owner, 2026-12-02; the dollars are kept too)
import { shopFor, buy, use, rideOf, gearOf } from './garage.js';
import { LAW, planCameras, makeLaw } from './law.js';
import { SKY, CLEAR, planSky, skyAt } from './sky.js';
import { startCoop } from './coopmode.js';
import { planLots } from './lots.js';
import { planBusinesses, paintSheet, signBox, cellOf, roomFor, BIZ } from './business.js';
import { buildTown, buildGround, plantTown, grassSheet, makeBlobs, makeSky, makeGlows, makePools, SHADE, BLOB, DUSK, GROUND } from './scenery.js';
import { buildFleet } from './owncar.js';
import { roster, settle, moodOf, PEOPLE } from './people.js';
import { makePerson, pedShapes } from './person.js';

// which region: Pawtucket, unless this page was loaded by driving out of another map (the trip, kept for the one load)
const lsGet = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, lsSet = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };
const ssTake = (k) => { try { const v = sessionStorage.getItem(k); sessionStorage.removeItem(k); return v; } catch (e) { return null; } }, ssSet = (k, v) => { try { sessionStorage.setItem(k, v); return true; } catch (e) { return false; } };
const QUERY = new URLSearchParams(location.search);
// watching a friend drive (?spectate=<name>, stage 9): their region's map, their vehicle, their dashboard. Nothing of
// this device's is read or written
const WATCH = (QUERY.get('spectate') || '').toLowerCase().replace(/[^a-z0-9_.-]/g, '').slice(0, 40);
// the account (net.js): fetched only for a signed-in player or a watcher. Signed out, none of it is loaded
const NET = WATCH || lsGet('magepunk_mp_token_v1') ? await import('./net.js').catch(() => null) : null;
// the career is kept on the account as well as the device. If another device has played FURTHER ON, this one takes that
// save up before anything reads it; what this device held stays one step back (PREV). Not in the middle of a drive
// between regions: the day in hand is this device's
const PREV = 'b333ps_save_prev_v1';
let cloud = 'off', bootLocker = null;   // (bootLocker: his Inventory on the account as it was when the page loaded, locker.js)
if (NET && !WATCH && NET.isLoggedIn()) {
	let pending = null; try { pending = sessionStorage.getItem(TRIP.KEY); } catch (e) { pending = null; }
	if (pending) cloud = 'driving';
	else try {
		const r = await Promise.race([NET.call('b333ps-save-get', {}), new Promise((res) => setTimeout(() => res(null), 3000))]);
		bootLocker = (r && r.locker) || null;
		const theirs = r && readSave(r.save), raw = lsGet(DAY.KEY), mine = raw ? readSave(JSON.parse(raw)) : null;
		if (theirs && furtherSave(theirs, mine)) { if (raw) lsSet(PREV, raw); lsSet(DAY.KEY, JSON.stringify(theirs)); cloud = 'taken'; }
		else cloud = r ? (theirs ? 'device' : 'none') : 'offline';
	} catch (e) { cloud = 'offline'; }
}
const trip = WATCH ? null : readTrip(ssTake(TRIP.KEY), loadSave(lsGet(DAY.KEY)));
// the day in hand, as this browser last kept it (regions.js STAY): closing the page, or a phone dropping it, loses nothing
const stay = WATCH || trip ? null : readStay(lsGet(STAY.KEY), loadSave(lsGet(DAY.KEY)));
const REGION = WATCH ? (REGIONS[QUERY.get('at')] ? QUERY.get('at') : HOME) : trip ? trip.to : stay ? stay.region : HOME, HERE = REGIONS[REGION], AT_HOME = REGION === HOME;
// the kit's colours: shops (brick, stone, painted), and a triple-decker's siding
const SHOP = ['#a8553f', '#8c4a3a', '#b9a58a', '#7d8794', '#c7b7a0', '#9b6b4f'], DECKER = ['#e6d9a8', '#b9d1c4', '#d9b7a8', '#a8bcd9', '#e2e0d6', '#c9d6a3'];
const LAND = { mill: '#9a4b35', hall: '#c9c2b0', stadium: '#6f8f6a', library: '#b08a5a', hospital: '#dfe5ea', station: '#8fa3b8', armory: '#8a4a3a', school: '#b5825a', diner: '#7a1f2b', brewery: '#5e6a73', capitol: '#eef0ee', tower: '#c9b98f', mall: '#b9a58a', college: '#8c4a3a', bug: '#d8d2c4' };

await startDrive({
	hook: '__b333psCity',
	async makePlace({ THREE, R: Rapier, world, scene, flat, sun, beeps, pop, earn, sfx, ride, grip }) {
		const json = await (await fetch('data/' + REGION + '.json?v=10')).json(), R = loadRoads(json), plan = planCity(R, 401, HERE.city);
		// the roads out (regions.js), and where this drive begins: where the road from the last map comes in, else the middle of town
		const gates = gatesOf(R, REGION), cameBy = trip ? gates.find((g) => g.to === trip.from) : null;
		// (a kept day begins where the vehicle was left, if that is on this map)
		const start = cameBy ? cameBy.in : stay && Math.abs(stay.at.x) < R.half[0] && Math.abs(stay.at.z) < R.half[1] ? stay.at : plan.start;
		const holes = planPotholes(R, HERE.potholes, 77, [start, plan.start]);
		const cameras = planCameras(R, HERE.cameras, 91, [start, plan.start]);
		document.title = 'b333ps simulator — ' + R.name; { const h = document.getElementById('b3-panel-title'); if (h) h.textContent = R.name; }
		const colliders = buildCity(Rapier, world, R, plan);

		// ---- the ground: grass, speckled (scenery.js)
		const grassOf = (colour, across) => { const tex = new THREE.CanvasTexture(grassSheet(document)); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(across / 9, across / 9); tex.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshLambertMaterial({ color: colour, map: tex }); };
		const ground = new THREE.Mesh(new THREE.PlaneGeometry(R.half[0] * 2 + 600, R.half[1] * 2 + 600).toNonIndexed(), grassOf('#8fa37a', R.half[0] * 2 + 600)); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.06; scene.add(ground);
		const town = new THREE.Mesh(new THREE.PlaneGeometry(R.half[0] * 2, R.half[1] * 2).toNonIndexed(), grassOf('#a3b192', R.half[0] * 2)); town.rotation.x = -Math.PI / 2; town.position.y = -0.04; scene.add(town);   // (a little under everything laid on it: a lawn a hair over it flickered into it from far off)

		// ---- ribbons: a strip of a given half width along a line of points, lying flat at height y
		const strips = { river: [], shore: [], walk: [], road: [], paint: [], hole: [], kerb: [], zebra: [], mark: [], bed: [], rail: [], path: [], lot: [], apron: [], bay: [] };
		/** A line of points moved sideways by d (to its right, going along it). */
		const beside = (pts, d) => pts.map(([x, z], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [x - (b[1] - a[1]) / l * d, z + (b[0] - a[0]) / l * d]; });
		function ribbon(into, pts, half, y) {
			for (let i = 1; i < pts.length; i++) {
				const [x0, z0] = pts[i - 1], [x1, z1] = pts[i], len = Math.hypot(x1 - x0, z1 - z0) || 1, nx = -(z1 - z0) / len * half, nz = (x1 - x0) / len * half;
				into.push(x0 + nx, y, z0 + nz, x0 - nx, y, z0 - nz, x1 + nx, y, z1 + nz, x1 + nx, y, z1 + nz, x0 - nx, y, z0 - nz, x1 - nx, y, z1 - nz);
			}
		}
		function disc(into, x, z, rad, y) { for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2, b = (k + 1) / 10 * Math.PI * 2; into.push(x, y, z, x + Math.sin(b) * rad, y, z + Math.cos(b) * rad, x + Math.sin(a) * rad, y, z + Math.cos(a) * rad); } }
		// the river, as wide as the real one at each point along it (owner, 2026-12-07; roads.js, water.js): from each
		// bank to the middle, each corner marked with how near the water's edge it is (the water is drawn deep in the
		// middle and foaming at its edge by that: the shallows are the last SHALLOWS metres, however wide the river, so
		// a second line of corners runs that far inside each bank); and the mud of its shore under it, a little wider.
		// (The banks keep their distance round a bend: each corner of a bank is pushed out along the bend's own middle
		// line, far enough to stay that far from both stretches; and each end of a river is rounded off. Where one
		// river runs into another, a corner that is out in the other's water is marked as deep as it is there.)
		const riverEdge = [], SHALLOWS = 13;
		const banked = (pts, d) => pts.map(([x, z], i) => {
			const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], unit = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; };
			const u = i > 0 ? unit(a, [x, z]) : unit([x, z], b), w = i < pts.length - 1 ? unit([x, z], b) : u, mx = -(u[1] + w[1]), mz = u[0] + w[0], ml = Math.hypot(mx, mz) || 1, cos = Math.max(0.5, (mx / ml) * -u[1] + (mz / ml) * u[0]), far = d(i);
			return [x + mx / ml * far / cos, z + mz / ml * far / cos];
		});
		const nearEdge = (p) => Math.max(0, Math.min(1, 1 + bankDist(R, p[0], p[1]) / SHALLOWS));
		const wet3 = (a, b, c) => { const y = 0.017; strips.river.push(a[0], y, a[1], b[0], y, b[1], c[0], y, c[1]); riverEdge.push(nearEdge(a), nearEdge(b), nearEdge(c)); };
		const mud3 = (a, b, c) => { const y = 0.011; strips.shore.push(a[0], y, a[1], b[0], y, b[1], c[0], y, c[1]); };
		const round = (c, from, rad) => {
			const n = rad > 40 ? 16 : 8, inn = Math.max(0, rad - SHALLOWS), at = (a, r) => [c[0] + Math.sin(a) * r, c[1] + Math.cos(a) * r];
			for (let k = 0; k < n; k++) {
				const a = from + k / n * Math.PI, b = from + (k + 1) / n * Math.PI;
				if (inn > 0) { wet3(c, at(a, inn), at(b, inn)); wet3(at(a, inn), at(a, rad), at(b, rad)); wet3(at(a, inn), at(b, rad), at(b, inn)); } else wet3(c, at(a, rad), at(b, rad));
				mud3(c, at(a, rad + 1.7), at(b, rad + 1.7));
			}
		};
		for (const line of R.rivers) {
			const last = line.length - 1, out0 = Math.atan2(line[0][0] - line[1][0], line[0][1] - line[1][1]), out1 = Math.atan2(line[last][0] - line[last - 1][0], line[last][1] - line[last - 1][1]);
			round(line[0], out0 - Math.PI / 2, line[0][2]); round(line[last], out1 - Math.PI / 2, line[last][2]);
			for (const side of [1, -1]) {
				const O = banked(line, (i) => side * line[i][2]), I = banked(line, (i) => side * Math.max(0, line[i][2] - SHALLOWS)), M = banked(line, (i) => side * (line[i][2] + 1.7));
				for (let i = 1; i < line.length; i++) {
					if (line[i - 1][2] > SHALLOWS || line[i][2] > SHALLOWS) { wet3(I[i - 1], line[i - 1], I[i]); wet3(I[i], line[i - 1], line[i]); }
					wet3(O[i - 1], I[i - 1], O[i]); wet3(O[i], I[i - 1], I[i]);
					mud3(M[i - 1], line[i - 1], M[i]); mud3(M[i], line[i - 1], line[i]);
				}
			}
		}
		// the ponds and the greens (land.js; owner, 2026-12-08): each real outline cut into triangles. A pond's are cut
		// small, so its middle has corners of its own and is drawn deep; a park, a cemetery and a wood are each their
		// own green; a playing field is mown, and marked out for its sport (a diamond has its infield of dirt).
		// (Each lies a little over the last, far enough apart that they do not flicker into each other from far off.)
		const lawns = new Map(), lay = (colour, tris, y) => { if (!lawns.has(colour)) lawns.set(colour, []); const arr = lawns.get(colour); for (const [a, b, c] of tris) arr.push(a[0], y, a[1], b[0], y, b[1], c[0], y, c[1]); };
		const GREEN = { park: '#94bd7a', grave: '#a2b48c', wood: '#7f9c6a' };
		for (const g of R.greens) {
			if (g.k !== 'pitch') { lay(GREEN[g.k], triangles(g.pts), -0.02); continue; }
			const m = marksOf(g); lay(m.turf, triangles(g.pts), -0.004);
			if (m.dirt) lay('#c9a57a', triangles(m.dirt), 0.011);
			for (const l of m.lines) ribbon(strips.mark, l, 0.09, 0.026);
			for (const b of m.bases || []) disc(strips.mark, b[0], b[1], 0.32, 0.027);
		}
		// the railway (land.js): each line's bed of stone, and the two rails of each of its tracks, over the water and
		// under the streets; and the paths of the parks and the cycle paths
		for (const q of R.rails) {
			ribbon(strips.bed, q.pts, bedOf(q), 0.023);
			for (const mid of q.n === 2 ? [-1.25, 1.25] : [0]) for (const off of [-0.36, 0.36]) ribbon(strips.rail, beside(q.pts, mid + off), 0.055, 0.0365);
		}
		for (const pts of R.paths) ribbon(strips.path, pts, 0.75, 0.0235);
		// the ground each building stands on (lots.js): a house's lawn, the path from its door and its drive; the paving
		// round a shop and the car park behind it, its bays marked
		{
			const L = planLots(R, plan, { sidewalk: CITY.SIDEWALK }), YARD = ['#7c9462', '#869a68', '#768f5d', '#84906c', '#7a9666'], two = (q) => [[q[0], q[1], q[2]], [q[0], q[2], q[3]]];
			const flat = (into, q, y) => { for (const [a, b, c] of two(q)) into.push(a[0], y, a[1], b[0], y, b[1], c[0], y, c[1]); };
			for (const yd of L.yards) lay(YARD[yd.tone % YARD.length], two(yd.q), -0.012);
			for (const q of L.drives) flat(strips.lot, q, 0.002); for (const l of L.lots) { flat(strips.lot, l.q, 0.002); for (const ln of l.lines) ribbon(strips.bay, ln, 0.07, 0.0145); }
			for (const q of L.aprons) flat(strips.apron, q, 0.0065); for (const q of L.walks) flat(strips.apron, q, 0.0065);
		}
		for (const pts of R.ponds) {
			for (const [a, b, c] of finer(triangles(pts), 11)) wet3(a, b, c);
			ribbon(strips.shore, [...pts, pts[0]], 1.7, 0.011);
		}
		for (const e of R.edges) {
			if (e.cls !== 0 && e.cls !== 5) ribbon(strips.walk, e.pts, e.w / 2 + CITY.SIDEWALK, 0.03);
			ribbon(strips.road, e.pts, e.w / 2, 0.05);
			// the kerb: a pale line where the roadway meets the pavement (not on a highway or its ramps: they have none)
			// (it stops short of each end: a kerb does not run across the junction)
			if (e.cls !== 0 && e.cls !== 5) {
				const short = (node) => Math.max(...R.nodes[node].out.map((i) => R.edges[i].w)) / 2 + CITY.SIDEWALK, s0 = short(e.a), s1 = e.len - short(e.b);
				if (s1 - s0 > 4) {
					const cut = (s) => { let k = 1; while (k < e.cum.length - 1 && e.cum[k] < s) k++; const t = (s - e.cum[k - 1]) / (e.cum[k] - e.cum[k - 1] || 1); return [e.pts[k - 1][0] + (e.pts[k][0] - e.pts[k - 1][0]) * t, e.pts[k - 1][1] + (e.pts[k][1] - e.pts[k - 1][1]) * t]; };
					const mid = [cut(s0), ...e.pts.filter((p, i) => e.cum[i] > s0 + 0.5 && e.cum[i] < s1 - 0.5), cut(s1)];
					for (const side of [-1, 1]) ribbon(strips.kerb, beside(mid, side * (e.w / 2 - 0.02)), 0.11, 0.062);
				}
			}
			// a crosswalk at each end that meets a junction of three streets or more: white bars across the roadway
			if (e.cls >= 1 && e.cls <= 4 && e.len > 34) for (const end of [0, 1]) {
				const node = R.nodes[end ? e.b : e.a]; if (node.out.length < 3) continue;
				const back = Math.max(...node.out.map((i) => R.edges[i].w)) / 2 + 3.2, s = end ? e.len - back : back;
				let k = 1; while (k < e.cum.length - 1 && e.cum[k] < s) k++;
				const [x0, z0] = e.pts[k - 1], [x1, z1] = e.pts[k], seg = e.cum[k] - e.cum[k - 1] || 1, t = (s - e.cum[k - 1]) / seg, dx = (x1 - x0) / seg, dz = (z1 - z0) / seg, px = x0 + (x1 - x0) * t, pz = z0 + (z1 - z0) * t;
				const bars = Math.max(3, Math.floor((e.w - 0.8) / 1.5));
				for (let b = 0; b < bars; b++) { const o = (b - (bars - 1) / 2) * 1.5; ribbon(strips.zebra, [[px - dz * o - dx * 1.2, pz + dx * o - dz * 1.2], [px - dz * o + dx * 1.2, pz + dx * o + dz * 1.2]], 0.3, 0.071); }
			}
			for (const [x, z] of e.pts.slice(1, -1)) disc(strips.road, x, z, e.w / 2, 0.05);
			// paint: a dashed line down the middle of a two-way street (yellow), and down a highway's lanes (white)
			if (e.cls <= 3 && e.len > 26) for (let s = 9; s < e.len - 9; s += 8) {
				let k = 1; while (k < e.cum.length - 1 && e.cum[k] < s) k++;
				const [x0, z0] = e.pts[k - 1], [x1, z1] = e.pts[k], seg = e.cum[k] - e.cum[k - 1] || 1, t = (s - e.cum[k - 1]) / seg, dx = (x1 - x0) / seg, dz = (z1 - z0) / seg, px = x0 + (x1 - x0) * t, pz = z0 + (z1 - z0) * t;
				ribbon(strips.paint, [[px, pz], [px + dx * 3, pz + dz * 3]], 0.14, 0.07);
			}
		}
		for (const n of R.nodes) { const w = Math.max(...n.out.map((i) => R.edges[i].w)); disc(strips.road, n.x, n.z, w / 2, 0.05); if (n.out.some((i) => R.edges[i].cls !== 0 && R.edges[i].cls !== 5)) disc(strips.walk, n.x, n.z, w / 2 + CITY.SIDEWALK, 0.03); }
		for (const h of holes) disc(strips.hole, h.x, h.z, 1.25, 0.075);
		// (scenery.js: the map is cut into squares, and only the squares in view and inside the fog are drawn)
		const flats = buildGround(THREE, [...[...lawns].map(([colour, arr]) => ({ arr, colour, kind: GROUND.GRASS })), { arr: strips.mark, colour: '#eef0ea', kind: GROUND.PLAIN }, { arr: strips.lot, colour: '#5a5e64', kind: GROUND.ROAD }, { arr: strips.apron, colour: '#aeb1b3', kind: GROUND.WALK }, { arr: strips.bay, colour: '#d5d8d2', kind: GROUND.ROAD }, { arr: strips.bed, colour: '#8f887b', kind: GROUND.ROAD }, { arr: strips.rail, colour: '#4a4540', kind: GROUND.PLAIN }, { arr: strips.path, colour: '#c2b9a2', kind: GROUND.ROAD }, { arr: strips.shore, colour: '#8d8669', kind: GROUND.ROAD }, { arr: strips.river, colour: '#3f86c9', kind: GROUND.WATER, edge: riverEdge }, { arr: strips.walk, colour: '#b7bbc0', kind: GROUND.WALK }, { arr: strips.road, colour: '#40444b', kind: GROUND.ROAD }, { arr: strips.paint, colour: '#f0d060', kind: GROUND.ROAD }, { arr: strips.kerb, colour: '#cfd3d8', kind: GROUND.ROAD }, { arr: strips.zebra, colour: '#e6e8eb', kind: GROUND.ROAD }, { arr: strips.hole, colour: '#1d2024', kind: GROUND.ROAD }], R.half);
		scene.add(flats.group);

		// ---- the buildings (each: walls with rows of windows, a roof, a front at street level, a shadow on the ground),
		// the river's banks and the bridges' rails
		const box = new THREE.BoxGeometry(1, 1, 1), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S3 = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), col = new THREE.Color();
		// (and what stands on the open ground and along the main streets: trees and street lamps. Drawn only: not solid)
		const planted = plantTown(R, plan, nearest, { sidewalk: CITY.SIDEWALK });
		const AWNING = ['#b03a2e', '#2e6fb0', '#3d8f5a', '#d9a53a', '#7a4a8a', '#c96a2a', '#e8e4da', '#2f3640'];
		// (fronts.js: each restaurant's building is drawn as the kind of place it is; brands.js says which)
		const eatLook = new Map(planPlaces(R, plan).restaurants.map((q) => [plan.buildings[q.b], q.look || null])), eats = new Set(eatLook.keys());
		const built = buildTown(THREE, { buildings: plan.buildings, props: plan.props, walls: plan.walls, trees: planted.trees, lamps: planted.lamps, bits: planted.bits, half: R.half, floor: CITY.FLOOR, sun: sun.position, look: {
			style: (b) => eatLook.get(b) || null,
			body: (b) => LAND[b.kind] || (b.kind === 'shop' ? SHOP : DECKER)[b.tone % 6],
			front: (b) => (b.kind === 'decker' ? '#f4f1e8' : '#2c3644'),
			roof: (b) => (b.kind === 'decker' ? (b.tone % 2 ? '#5b5f66' : '#6b4f43') : b.name ? '#4d3a33' : '#3b3f46'),
			wall: (w) => (w.kind === 'rail' ? '#d8dce2' : '#8b8f86'),
			// (a restaurant's door is drawn with its sign, further down: none here)
			door: (b) => (eats.has(b) ? null : b.kind === 'decker' ? ['#5a3a28', '#3d4a5c', '#6b2f2a', '#2f4a3a'][b.tone % 4] : b.kind === 'shop' ? '#9fb7c9' : '#4a4038'),
			awning: (b) => AWNING[(b.tone * 5 + Math.round(Math.abs(b.x))) % AWNING.length],
		} });
		scene.add(built.group);
		const nameTags = [];   // (the landmarks' names, further down: each shows only from near by)

		// ---- the other cars (traffic.js moves them): a body and a cabin each, drawn in two goes
		const T = makeTraffic(Rapier, world, R, { count: HERE.traffic, seed: 7 }); T.fill(start);
		const CAR_TONE = ['#d9d9d9', '#2f3640', '#b03a2e', '#2e6fb0', '#e0b030', '#4a7d4a', '#7a7f87', '#f2f2f2'];
		// (owncar.js: each drawn as the model it is, with its glass, lamps and wheels, in its own colour. Owner, 2026-12-03:
		// every one a Toyota. A car's number says which, so it is the same car for as long as it is on the road)
		const fleet = buildFleet(THREE, 40); scene.add(...fleet.bodies, fleet.wheels);
		// the soft shadow under every car and every person (scenery.js), and the sky over it all
		const blobs = makeBlobs(THREE, 96), heaven = makeSky(THREE, sun.position); scene.add(blobs.mesh, heaven.group);
		// ---- the river is water (water.js; owner, 2026-12-04): a car driven into it goes under, and is fished out and put
		// back where it was last on dry road, the tip on the bag spilled as in a crash. Beeps does not swim: he is stopped at
		// the edge. While it sinks the car is not the physics' to move: it is put where water.js says, tick by tick.
		const river = makeWater(R, CITY.SIDEWALK), splash = new THREE.Group(), SQ = new THREE.Quaternion(), SE = new THREE.Euler(0, 0, 0, 'YXZ');
		{ const m = () => new THREE.MeshBasicMaterial({ color: '#f2f8fb', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }); for (let i = 0; i < 3; i++) { const ring = new THREE.Mesh(i === 2 ? new THREE.CircleGeometry(1, 20) : new THREE.RingGeometry(0.82, 1, 28), m()); ring.rotation.x = -Math.PI / 2; ring.renderOrder = 3; splash.add(ring); } splash.visible = false; scene.add(splash); }
		let sink = null, dunked = 0, waded = 0, splashT = -1, dry = { x: start.x, z: start.z, yaw: start.yaw || 0 }, dryFoot = null, dryTick = 0;
		function atWater(car, onFoot) {
			if (sink) {
				sink.t += 1 / 60; const at = sinkAt(sink, sink.t);
				car.body.setTranslation({ x: at.x, y: at.y, z: at.z }, true); SQ.setFromEuler(SE.set(at.pitch, sink.yaw, 0)); car.body.setRotation({ x: SQ.x, y: SQ.y, z: SQ.z, w: SQ.w }, true);
				if (at.done) { car.body.setBodyType(Rapier.RigidBodyType.Dynamic, true); car.place(dry.x, 0.9, dry.z, dry.yaw); sink = null; pop('Fished out, and back on the road', 2600); }
				return;
			}
			if (onFoot) {
				if (river.wet(onFoot.x, onFoot.z)) { const back = dryFoot || dry; onFoot.put(back.x, back.z, onFoot.yaw); if (performance.now() - waded > 2500) { waded = performance.now(); pop('Beeps does not swim'); sfx.play('cancel', 0.8, 0.6); } }
				else dryFoot = { x: onFoot.x, z: onFoot.z };
				return;
			}
			dryFoot = null;   // (a bank from an earlier walk may be across town: until he has stood on dry ground again, it is where the car last did)
			const p = car.body.translation();
			if (car.st.grounded >= 1 && river.wet(p.x, p.z)) {
				const v = car.body.linvel(), lost = O.spill();
				sink = { t: 0, x: p.x, y: p.y, z: p.z, yaw: car.heading(), vx: v.x, vz: v.z }; dunked++;
				car.body.setLinvel({ x: 0, y: 0, z: 0 }, true); car.body.setAngvel({ x: 0, y: 0, z: 0 }, true); car.body.setBodyType(Rapier.RigidBodyType.KinematicPositionBased, true);
				splash.position.set(p.x, 0.03, p.z); splashT = performance.now() / 1000;
				pop('Splash! Into the river' + (lost ? '  Tip spilled  -$' + lost.toFixed(2) : ''), 2400); sfx.play('whoosh1', 0.6, 1); sfx.play('glass2', 0.5, 0.5);
			} else if (dryTick++ % 20 === 0 && car.st.grounded >= 3 && river.dryLand(p.x, p.z)) {
				// (where it would be put back: on a road, well clear of the water, as it stood)
				const road = nearest(R, p.x, p.z, 20); if (road && road.d < R.edges[road.e].w / 2) dry = { x: p.x, z: p.z, yaw: car.heading() };
			}
		}
		function drawSplash(t) {
			const age = splashT < 0 ? 9 : t - splashT; splash.visible = age < 1.8; if (!splash.visible) return;
			splash.children.forEach((ring, i) => { const a = Math.max(0, age - i * 0.28), k = Math.min(1, a / 1.3), s = i === 2 ? 1.2 + 2.2 * k : 1.5 + 6.5 * k; ring.scale.set(s, s, 1); ring.material.opacity = a <= 0 ? 0 : (i === 2 ? 0.55 : 0.8) * (1 - k); });
		}
		// ---- the evening (owner, 2026-12-03: "continue to improve"): once the day is called the light goes, the windows and
		// the street lamps come on, and every car puts its lamps on for the drive home. Drawing only: the rules do not read it.
		// One group, so that nothing here is taken for the traffic or a sign by what counts the scene's own things.
		const EVE = { IN: 30, OUT: 3, LAMP: 7, CAR: 1.8, FRONT: 1.95, BACK: 2.0, SIDE: 0.56, HIGH: 0.66 };   // seconds for dusk to fall, and to lift in the morning; sizes in metres
		const night = new THREE.Group(), lampGlow = makeGlows(THREE, Math.max(1, built.heads.length), EVE.LAMP), carGlow = makeGlows(THREE, 4 * 48, EVE.CAR), lampPool = makePools(THREE, Math.max(1, built.heads.length), DUSK.LAMP), carPool = makePools(THREE, 48, DUSK.HEAD);
		night.add(lampPool.mesh, carPool.mesh, lampGlow.points, carGlow.points); scene.add(night);
		{ const c = new THREE.Color(DUSK.LAMP); lampGlow.begin(); lampPool.begin(); for (const h of built.heads) { lampGlow.put(h.x, h.y, h.z, c); lampPool.put(h.x, h.z, 0, 13, 13); } lampGlow.end(); lampPool.end(); }
		const HEAD = new THREE.Color(DUSK.HEAD), TAIL = new THREE.Color(DUSK.TAIL);
		let eve = 0, eveSet = null, eveLit = 0;   // (eve: 0 by day to 1 in the evening. eveSet: a test says what it is. eveLit: how far the lamps are on)
		/** A car's lamps, when it is dark enough for them: two white ahead, two red behind, and their light on the road. */
		function carLamps(x, z, yaw) {
			if (eveLit <= 0.01) return;
			const fx = Math.sin(yaw), fz = Math.cos(yaw);
			for (const s of [-1, 1]) { carGlow.put(x + fx * EVE.FRONT + fz * s * EVE.SIDE, EVE.HIGH, z + fz * EVE.FRONT - fx * s * EVE.SIDE, HEAD); carGlow.put(x - fx * EVE.BACK + fz * s * EVE.SIDE, EVE.HIGH + 0.12, z - fz * EVE.BACK - fx * s * EVE.SIDE, TAIL); }
			carPool.put(x + fx * 6.2, z + fz * 6.2, yaw, 5, 10);
		}
		function drawTraffic() {
			const n = Math.min(40, T.cars.length), [hx, , hz] = TRAFFIC.HALF;
			fleet.begin(); carGlow.begin(); carPool.begin();
			T.cars.slice(0, n).forEach((c) => {
				fleet.add(c.id, c.x, 0.05, c.z, c.yaw, col.set(c.crash && Math.floor(c.crash.t * 3) % 2 ? '#ffb347' : CAR_TONE[c.tone % 8]));   // (a wrecked car's hazard lights: it blinks)
				blobs.put(c.x, c.z, c.yaw, hx + 0.12, hz + 0.1); carLamps(c.x, c.z, c.yaw);
			});
			// (fleet.end() is in the page's frame, after the other players' cars have been added)
		}

		// ---- the other players (coop.js says where they are; coopmode.js is the room). Each is drawn where they said they
		// were, a moment ago: their vehicle (solid here: you bounce off it and it can shove you; on their page yours is the solid one), themselves if they are on
		// foot or on something open, and their name over them
		const OTHERS = 3, GHOST = { car: [0.85, 0.62, 1.95], moped: [0.34, 0.42, 0.9], bike: [0.26, 0.42, 0.85], board: [0.28, 0.08, 0.5] };
		const oBody = new THREE.InstancedMesh(box, new THREE.MeshLambertMaterial({ flatShading: true }), OTHERS), oCab = new THREE.InstancedMesh(box, new THREE.MeshLambertMaterial({ flatShading: true }), OTHERS);
		const oLegs = new THREE.InstancedMesh(box, new THREE.MeshLambertMaterial({ flatShading: true }), OTHERS), oTop = new THREE.InstancedMesh(box, new THREE.MeshLambertMaterial({ flatShading: true }), OTHERS), oHead = new THREE.InstancedMesh(box, new THREE.MeshLambertMaterial({ flatShading: true }), OTHERS);
		for (const m of [oBody, oCab, oLegs, oTop, oHead]) { m.frustumCulled = false; m.count = 0; scene.add(m); }
		const oTags = new Map(), oSolid = new Map();   // seat -> a name over them; seat -> { body, kind }
		let drawnOthers = { bodies: 0, cabs: 0 }, coopMode = null, others = [];             // others: who is drawn this frame [{ seat, name, x, z, yaw, foot, kind }]
		function tagFor(p) {
			let t = oTags.get(p.seat);
			if (t && t.userData.name === p.name) return t;
			if (t) { scene.remove(t); t.material.map.dispose(); }
			const c = document.createElement('canvas'); c.width = 256; c.height = 64;
			const g = c.getContext('2d'); g.font = 'bold 34px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 7; g.strokeStyle = 'rgba(0,0,0,0.8)'; g.strokeText(p.name, 128, 32); g.fillStyle = '#7fe3ff'; g.fillText(p.name, 128, 32);
			const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
			t = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, fog: false })); t.scale.set(9, 2.25, 1); t.renderOrder = 6; t.userData.name = p.name; scene.add(t); oTags.set(p.seat, t);
			return t;
		}
		/** Once a tick: who is in this region, and where; their vehicles are put where they are, as solid things. */
		function placeOthers() {
			const co = coopMode && coopMode.coop; others = [];
			if (co) for (const p of co.peers) { if (p.region !== REGION || others.length >= OTHERS) continue; const at = co.seen(p.seat); if (at) others.push({ ...p, ...at }); }
			for (const [seat, s] of [...oSolid]) { const o = others.find((q) => q.seat === seat); if (!o || o.kind !== s.kind) { world.removeRigidBody(s.body); oSolid.delete(seat); } }
			for (const o of others) {
				// (what is solid: a car as it is drawn; anything open, with its rider on it, as tall as the rider)
				const g = GHOST[o.kind] || GHOST.car, h = o.kind === 'car' ? g : [0.42, 0.9, Math.max(0.5, g[2])], y = h[1] + 0.25, rot = { x: 0, y: Math.sin(o.yaw / 2), z: 0, w: Math.cos(o.yaw / 2) };
				let s = oSolid.get(o.seat);
				if (!s) { s = { kind: o.kind, body: world.createRigidBody(Rapier.RigidBodyDesc.kinematicPositionBased().setTranslation(o.x, y, o.z).setRotation(rot)) }; world.createCollider(Rapier.ColliderDesc.cuboid(...h).setFriction(0.2).setRestitution(0.3), s.body); oSolid.set(o.seat, s); }
				s.body.setNextKinematicTranslation({ x: o.x, y, z: o.z }); s.body.setNextKinematicRotation(rot);
			}
		}
		function drawOthers(t) {
			let nb = 0, nc = 0, nf = 0, no = 0;
			for (const tag of oTags.values()) tag.visible = false;
			for (const o of others) {
				const h = GHOST[o.kind] || GHOST.car, open = o.kind !== 'car';
				Q.setFromAxisAngle(UP, o.yaw);
				// (a car is drawn as the car it is, with the traffic's own shapes, owncar.js; anything open is a plain body under its rider)
				if (!o.figure && !open) { fleet.addModel(o.shape || 'yaris', o.x, 0.05 - (o.under || 0), o.z, o.yaw, col.set(o.colour)); if (!o.under) carLamps(o.x, o.z, o.yaw); /* (under: it is going down in the river) */ nb++; nc++; }
				else if (!o.figure) { oBody.setMatrixAt(no, M4.compose(V.set(o.x, 0.25 + h[1], o.z), Q, S3.set(h[0] * 2, h[1] * 2, h[2] * 2))); oBody.setColorAt(no++, col.set(o.colour)); nb++; }
				// themselves: on foot where they walk, or riding on anything that is not a car
				const who = o.foot || (open ? { x: o.x, z: o.z, yaw: o.yaw } : null);
				if (who) {
					const up = o.foot ? Math.abs(Math.sin(t * 8)) * 0.04 : h[1] * 2 + 0.1; Q.setFromAxisAngle(UP, who.yaw);
					oLegs.setMatrixAt(nf, M4.compose(V.set(who.x, up + 0.42, who.z), Q, S3.set(0.32, 0.84, 0.22))); oLegs.setColorAt(nf, col.set('#3b4a63'));
					oTop.setMatrixAt(nf, M4.compose(V.set(who.x, up + 1.14, who.z), Q, S3.set(0.46, 0.62, 0.26))); oTop.setColorAt(nf, col.set('#2f6fd6'));
					oHead.setMatrixAt(nf, M4.compose(V.set(who.x, up + 1.62, who.z), Q, S3.set(0.3, 0.32, 0.3))); oHead.setColorAt(nf++, col.set('#e3b48f'));
				}
				const tag = tagFor(o), over = o.foot || o; tag.visible = true; tag.position.set(over.x, o.foot ? 2.9 : 3.4, over.z);
			}
			oBody.count = no; oCab.count = 0; drawnOthers = { bodies: nb, cabs: nc }; for (const m of [oLegs, oTop, oHead]) m.count = nf;
			for (const m of [oBody, oCab, oLegs, oTop, oHead]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
		}

		// ---- the people on the pavements (peds.js moves them): each a figure (person.js), all of them drawn in four goes
		const W = makePeds(R, { count: HERE.peds, seed: 11 }); W.fill(start);
		const TOP_TONE = ['#c9584a', '#4a8fc9', '#5aa86a', '#d9a53a', '#8a5ac9', '#e8e4da'], SKIN_TONE = ['#f0c8a4', '#dcb08c', '#b98862', '#7d5638'];
		const SHOUTS = ['Hey! Watch it!', 'Use ya blinkah!', 'Slow down, kid!', 'You drive like you\'re from Massachusetts!', 'Not for nothin\', but HEY!', 'Wicked rude!'];
		const HAIR_TONE = ['#2a1d14', '#4a3526', '#7a5a35', '#d9c07a', '#17171a', '#a2472b'], LEG_TONE = ['#3b4a63', '#2a2f38', '#6b7280', '#7a5a35'];
		const shapes = pedShapes(THREE), ped = (g) => new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial(), 32), pLegs = ped(shapes.legs), pTop = ped(shapes.top), pHead = ped(shapes.head), pHair = ped(shapes.hair), S1 = new THREE.Vector3();
		for (const m of [pLegs, pTop, pHead, pHair]) { m.frustumCulled = false; m.count = 0; scene.add(m); }
		function drawPeds() {
			const n = Math.min(32, W.peds.length);
			W.peds.slice(0, n).forEach((p, i) => {
				const up = p.leap > 0 ? Math.sin(Math.PI * p.leap / PEDS.LEAP) * 0.7 : Math.abs(Math.sin(p.step)) * 0.04 * (p.v > 0.2 ? 1 : 0);   // a leap, or the bob of a walk
				Q.setFromAxisAngle(UP, p.yaw);
				// (no two quite the same height or build: by which one they are)
				M4.compose(V.set(p.x, up + 0.03, p.z), Q, S1.set(0.92 + (i % 4) * 0.06, 0.93 + (i % 5) * 0.03, 1));
				pLegs.setMatrixAt(i, M4); pLegs.setColorAt(i, col.set(LEG_TONE[(p.tone + i) % 4]));
				pTop.setMatrixAt(i, M4); pTop.setColorAt(i, col.set(TOP_TONE[p.tone % 6]));
				pHead.setMatrixAt(i, M4); pHead.setColorAt(i, col.set(SKIN_TONE[p.skin % 4]));
				pHair.setMatrixAt(i, M4); pHair.setColorAt(i, col.set(HAIR_TONE[(p.tone * 3 + p.skin + i) % 6]));
			});
			for (let i = 0; i < n; i++) blobs.put(W.peds[i].x, W.peds[i].z, 0, 0.3, 0.3);
			for (const m of [pLegs, pTop, pHead, pHair]) { m.count = n; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
		}

		// ---- the restaurants, home, and the order (orders.js): a sign and a door on each restaurant, a customer at the
		// door an order goes to, a bag in Beeps's hand while he carries one
		const wayHome = AT_HOME ? null : gates.find((g) => g.to === HOME);
		const P = planPlaces(R, plan), O = makeOrders(R, plan, P, trip ? 22 + trip.carried.done : stay ? 41 + ((stay.carried.done | 0) + (stay.carried.clock | 0)) % 1000 : 5, { away: wayHome ? { x: wayHome.out.x, z: wayHome.out.z, says: wayHome.says, home: REGIONS[HOME].name } : null, people: settle(roster(), REGION, plan, P, doorOf) });   // (people.js: the ones of the sixty who live on this map)
		// the save (day.js): the money, the experience, the rating and the day's number, kept in this browser on sleeping
		let save = WATCH ? freshSave() : loadSave(lsGet(DAY.KEY)), cash = 0;
		const pay = (n, quiet) => { cash = Math.max(0, cash + n); earn(n, quiet); };
		pay(trip ? trip.cash : stay ? stay.cash : save.cash, true); O.stars = save.stars.slice(); O.dayNo = save.day; O.happy = { ...(save.people || {}) };   // (how happy each person he has met is: the save's, and then today's on top)
		if (trip) O.resume(trip.carried);   // (the day so far came along the road with him)
		else if (stay) O.resume(stay.carried);   // (or was kept when the page was closed)
		// what he rides and carries (garage.js): the vehicle is the page's to draw and drive, the gear is the orders' rules
		let plate = true;   // (nobody tickets a skateboard or a bicycle)
		const outfit = () => { const v = rideOf(save); ride(v); O.gear = gearOf(save); plate = v.look.kind !== 'board' && v.look.kind !== 'bike'; };
		outfit();
		const sign = (text, colour, w, h, ink = '#ffffff', look = null) => {   // a name, in plain letters on a band of the place's colour (no logo is copied: brands.js)
			const c = document.createElement('canvas'); c.width = 512; c.height = 96;
			const g = c.getContext('2d'); if (look) paintSign(g, 512, 96, text, look); else { g.fillStyle = colour; g.fillRect(0, 0, 512, 96); g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle';
			let px = 58; do { g.font = 'bold ' + px + 'px sans-serif'; px -= 4; } while (g.measureText(text).width > 480 && px > 18);
			g.fillText(text, 256, 50); }
			const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
			return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }));
		};
		const doors = new THREE.InstancedMesh(box, new THREE.MeshLambertMaterial({ flatShading: true }), P.restaurants.length + 2);
		const front = (b, out, up, mesh) => { mesh.position.set(b.x - Math.sin(b.yaw) * (b.hz + out), up, b.z - Math.cos(b.yaw) * (b.hz + out)); mesh.rotation.y = b.yaw + Math.PI; scene.add(mesh); return mesh; };
		P.restaurants.forEach((q, i) => {
			const b = plan.buildings[q.b], w = Math.min(b.hx * 1.9, 11);
			const L = q.look || null, at = signAt(L, b), sh = Math.min(w * 96 / 512 * 1.15, L ? at.tall || 1.05 : 9), sw = L ? sh / (96 / 512 * 1.15) : w;
			front(b, at.out, at.up, sign(q.name, (L && L.sign) || q.colour, sw, sh, (L && L.ink) || '#ffffff', L));
			Q.setFromAxisAngle(UP, b.yaw); doors.setMatrixAt(i, M4.compose(V.set(b.x - Math.sin(b.yaw) * (b.hz + 0.3), 1.05, b.z - Math.cos(b.yaw) * (b.hz + 0.3)), Q, S3.set(1.1, 2.1, 0.12))); doors.setColorAt(i, col.set('#f4e9c8'));
		});
		if (AT_HOME) { const hb = plan.buildings[P.home.b], sp = front(hb, 0.4, hb.hy * 2 + 1.2, sign('Home', '#2e6fb0', 4.4, 0.95)); sp.userData.home = true; }
		// the customer's door (it moves with the order), and whoever is waiting at it: a plain figure, waving
		const custDoor = P.restaurants.length;
		// (person.js: whoever ordered, drawn as themselves; an order nobody is named on gets a plain figure)
		const customer = new THREE.Group(); scene.add(customer);
		let figure = null;
		function dress(who) { if (figure) { customer.remove(figure.group); figure.dispose(); } figure = makePerson(THREE, who ? who.look : {}, who ? who.sex : 'm'); figure.who = who ? who.id : -1; customer.add(figure.group); }
		dress(null);
		// Maggie, at the door of home when the day's last order is hers
		const maggie = makeMaggie(THREE);
		{ const hb = plan.buildings[P.home.b]; maggie.group.position.set(P.home.door.x - Math.cos(hb.yaw) * 0.9, 0, P.home.door.z + Math.sin(hb.yaw) * 0.9); maggie.group.rotation.y = hb.yaw + Math.PI; maggie.group.visible = false; scene.add(maggie.group); }
		let shown = -1;
		function showOrder(t) {
			const n = O.now;
			customer.visible = !!n && !n.maggie; maggie.group.visible = AT_HOME && ((!!n && !!n.maggie) || O.over); if (maggie.group.visible) maggie.pose('stand', t);
			doors.count = P.restaurants.length + (n && n.to.b >= 0 ? 1 : 0); bag.visible = !!n && n.got;
			if (!n) return;
			if (n.n !== shown && n.to.b >= 0) {   // a new order: its customer comes to their door (not Maggie's from another region: that goes to the road home)
				shown = n.n; const b = plan.buildings[n.to.b];
				Q.setFromAxisAngle(UP, b.yaw); doors.setMatrixAt(custDoor, M4.compose(V.set(b.x - Math.sin(b.yaw) * (b.hz + 0.3), 1.05, b.z - Math.cos(b.yaw) * (b.hz + 0.3)), Q, S3.set(1.1, 2.1, 0.12))); doors.setColorAt(custDoor, col.set('#7fd6a0'));
				doors.instanceMatrix.needsUpdate = true; if (doors.instanceColor) doors.instanceColor.needsUpdate = true;
				customer.position.set(n.to.door.x - Math.cos(b.yaw) * 0.9, 0, n.to.door.z + Math.sin(b.yaw) * 0.9); customer.rotation.y = b.yaw + Math.PI;
				dress(n.to.who || null);
			}
			figure.wave(t);
		}
		doors.count = P.restaurants.length + 1; doors.frustumCulled = false; scene.add(doors);
		const bag = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.38, 0.24), flat(APP.colour)); bag.position.set(0, -0.5, 0.06); bag.visible = false; beeps.parts.foreR.add(bag);

		// ---- the phone (phone.js): the offers, the order in hand, the rating. E / the right shoulder / the Phone button
		// ---- the roads out of this map: a sign over each, and a mark on the road. Driving onto the mark takes the road
		const fade = document.createElement('div'); fade.id = 'b3-fade'; fade.style.cssText = 'position:fixed;inset:0;background:#0d1117;opacity:0;pointer-events:none;transition:opacity .3s;z-index:60;display:flex;align-items:center;justify-content:center;color:#fff;font:700 28px sans-serif;text-align:center;padding:16px'; document.body.append(fade);
		let leaving = null;
		for (const g of gates) {
			g.open = regionOpen(save, g.to);
			const road = nearest(R, g.out.x, g.out.z, 30), w = road ? R.edges[road.e].w : 12, grp = new THREE.Group();
			grp.position.set(g.out.x, 0, g.out.z); grp.rotation.y = g.out.yaw + Math.PI;   // (its face is toward whoever drives up to it)
			const board = sign(g.open ? g.says + '  ›  ' + g.name : g.name + ': opens at ' + neededFor(g.to), g.open ? '#1f7a4a' : '#6b7280', w + 8, (w + 8) * 96 / 512); board.position.y = 7.2; grp.add(board);
			for (const sx of [-1, 1]) { const post = new THREE.Mesh(box, flat('#8b9199')); post.scale.set(0.4, 7.6, 0.4); post.position.set(sx * (w / 2 + 2), 3.8, -0.1); grp.add(post); }
			const ring = new THREE.Mesh(new THREE.CircleGeometry(Math.min(TRIP.GATE - 1, w / 2), 20), new THREE.MeshBasicMaterial({ color: g.open ? '#39ff88' : '#ff5d5d', transparent: true, opacity: 0.45 })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.09; grp.add(ring);
			scene.add(grp);
		}
		/** Take the road to another region: the day so far is kept for the next page, which is that region's map. */
		function travel(g) {
			if (leaving) return false;
			if (!ssSet(TRIP.KEY, JSON.stringify(makeTrip(REGION, g.to, save.day, cash, { ...O.carry(), bag: { ...kit.out(), bought, spent, made, sold, cut, songs: songsGot, crew, grow: growNow, deal: dealsNow, ops: opsNow } })))) { pop('This browser will not keep your day across the road out', 4200); return false; }
			leaving = g.to; fade.textContent = g.says + ' to ' + g.name; fade.style.opacity = '1'; sfx.play('button');
			setTimeout(() => location.reload(), 380);
			return true;
		}
		function atGates(p) {
			for (const g of gates) {
				const d = Math.hypot(p.x - g.out.x, p.z - g.out.z);
				if (d > TRIP.GATE + 6) g.told = '';
				if (d > TRIP.GATE || leaving) continue;
				// (why not is said once; when the reason goes, as when the order is handed over, the road is taken without driving off and back)
				const why = !g.open ? g.name + ' opens at ' + neededFor(g.to) : O.blocked();
				if (!why) travel(g); else if (g.told !== why) { g.told = why; pop(why, 2800); sfx.play('cancel'); }
			}
		}
		// potholes: over one at speed, the car is knocked back and some of the tip is shaken out of the bag
		const POTHOLE = { R: 1.5, SPEED: 6, SLOW: 0.72, TIP: 0.5 }; let inHole = -1;
		function atHoles(car, p, v) {
			let at = -1; for (let i = 0; i < holes.length; i++) if (Math.abs(holes[i].x - p.x) < POTHOLE.R && Math.abs(holes[i].z - p.z) < POTHOLE.R) { at = i; break; }
			if (at >= 0 && at !== inHole && Math.hypot(v.x, v.z) > POTHOLE.SPEED && car.st.grounded) { car.body.setLinvel({ x: v.x * POTHOLE.SLOW, y: v.y, z: v.z * POTHOLE.SLOW }, true); const lost = O.jolt(POTHOLE.TIP); pop('Pothole!' + (lost ? '  -$' + lost.toFixed(2) : '')); sfx.play('cancel', 0.7, 0.6); potholesHit++; }
			inHole = at;
		}
		let potholesHit = 0;
		let here = { x: start.x, z: start.z };

		// ---- the police (law.js): tickets only. A camera on a pole by a main street, a speed trap that comes and goes,
		// and a ticket for a car left in the road while he walks. A fine comes out of the day
		const L = makeLaw(R, cameras);
		const flash = document.createElement('div'); flash.id = 'b3-flash'; flash.style.cssText = 'position:fixed;inset:0;background:#fff;opacity:0;pointer-events:none;transition:opacity .45s;z-index:55'; document.body.append(flash);
		for (const c of cameras) {
			const grp = new THREE.Group(); grp.position.set(c.px, 0, c.pz); grp.rotation.y = c.yaw;
			const post = new THREE.Mesh(box, flat('#8b9199')); post.scale.set(0.24, 5, 0.24); post.position.y = 2.5; grp.add(post);
			const head = new THREE.Mesh(box, flat('#f2c230')); head.scale.set(0.7, 0.6, 1); head.position.y = 5.2; grp.add(head);
			for (const turn of [0, Math.PI]) { const s = sign('SPEED CAMERA · ' + LAW.LIMIT, '#b03a2e', 3.4, 0.64); s.position.set(0, 3.9, turn ? -0.16 : 0.16); s.rotation.y = turn; grp.add(s); }
			scene.add(grp);
		}
		const cruiser = new THREE.Group(); cruiser.visible = false; scene.add(cruiser);
		{
			const add = (colour, sx, sy, sz, x, y, z) => { const m = new THREE.Mesh(box, flat(colour)); m.scale.set(sx, sy, sz); m.position.set(x, y, z); cruiser.add(m); return m; };
			add('#f2f2f2', 1.8, 0.7, 4.2, 0, 0.62, 0); add('#1f3a6b', 1.82, 0.3, 1.5, 0, 0.6, 0); add('#23303d', 1.6, 0.56, 2, 0, 1.24, -0.2);
			cruiser.userData.red = add('#e03a3a', 0.6, 0.16, 0.3, -0.36, 1.6, -0.2); cruiser.userData.blue = add('#3a6be0', 0.6, 0.16, 0.3, 0.36, 1.6, -0.2);
		}
		let finesToday = O.fines;
		function fined(dollars) { const d = O.fine(dollars); if (d) { finesToday += d; pay(-d); } return d; }
		function atLaw(p, v, onFoot) {
			L.step({ x: p.x, z: p.z, speed: Math.hypot(v.x, v.z), onFoot: !!onFoot, plate });
			for (const e of L.events) {
				if (e.k === 'warn') { pop('Parked ' + e.why + ': a ticket in ' + LAW.GRACE + ' s', 2600); sfx.play('cancel', 1.3, 0.5); }
				else if (e.k === 'parking') { if (fined(e.fine)) { pop('Parking ticket  -$' + e.fine.toFixed(2), 2800); sfx.play('cancel'); } }
				else if (fined(e.fine)) {
					flash.style.transition = 'none'; flash.style.opacity = '0.85'; setTimeout(() => { flash.style.transition = 'opacity .45s'; flash.style.opacity = '0'; }, 70);
					pop((e.k === 'trap' ? 'Speed trap! ' : 'Flash! ') + e.mph + ' in a ' + e.limit + '  -$' + e.fine.toFixed(2), 2800); sfx.play('cancel');
				}
			}
		}

		// ---- the sky (sky.js): the day's weather and what happens in it, on the day's own clock. Each thing begins and
		// ends: the orders are told what they pay, the tyres what they hold, and frame() draws it
		const watch = WATCH ? { pb: makePlayback(), view: null, status: 'connecting', ride: 'hatch', heard: 0, moving: false } : null;
		let skyNow = { day: save.day, clock: 0 };   // (the sky's day and clock as this page has them: what a watcher is told)
		let calmed = false;   // (a test of something else: no police, and a sky with nothing in it)
		const NO_SKY = { day: 0, len: SKY.LOOP, spells: [], events: [] };
		let skyPlan = planSky(save.day), sky = { ...CLEAR, weather: 'clear', event: null, seed: 0, every: 1 }, hush = false;
		const skyEl = document.getElementById('b3-sky'), WEATHER_IS = { rain: 'Rain', fog: 'Fog', snow: 'Snow' };
		let skySaid = '';
		function atSky() {
			// (played together, the host's day and clock are everyone's sky: it rains on all at once)
			const co = coopMode && coopMode.coop, shared = calmed ? null : watch ? (watch.view ? { day: watch.view.day, clock: watch.view.clock } : null) : co ? co.sky() : null, skyDay = shared ? shared.day : save.day;
			skyNow = { day: skyDay, clock: shared ? shared.clock : O.clock };
			if (!calmed && skyPlan.day !== skyDay) { skyPlan = planSky(skyDay); hush = true; }
			const now = skyAt(skyPlan, shared ? shared.clock : O.clock);
			if (now.weather !== sky.weather) { if (!hush) pop(now.weather === 'clear' ? SKY.WEATHER[sky.weather].ends : SKY.WEATHER[now.weather].starts, 3600); grip(now.grip); }
			if (now.event !== sky.event || now.seed !== sky.seed) {
				let said = now.event ? SKY.EVENTS[now.event].starts : SKY.EVENTS[sky.event].ends;
				if (sky.event === 'trap') { L.setTrap(null); cruiser.visible = false; }
				if (now.event === 'trap') {
					const spot = planCameras(R, 1, 500 + now.seed, [here, ...cameras])[0] || null;
					L.setTrap(spot);
					if (spot) { cruiser.position.set(spot.px, 0, spot.pz); cruiser.rotation.y = spot.yaw; cruiser.visible = true; said += spot.street ? ' on ' + spot.street : ''; } else said = '';
				}
				if (said && !hush) { pop(said, 3600); sfx.play('button', 1.5, 0.6); }
			}
			sky = now; O.sky = now; hush = false;
			const parts = []; if (watch) parts.push('Watching ' + WATCH + (watch.status === 'live' ? '' : ' · ' + (WATCH_SAYS[watch.status] || 'looking for them'))); if (coopMode && coopMode.label()) parts.push(coopMode.label()); if (now.weather !== 'clear') parts.push(WEATHER_IS[now.weather]); if (now.event === 'rush') parts.push('Dinner rush'); if (L.trap) parts.push('Speed trap' + (L.trap.street ? ': ' + L.trap.street : ''));
			if (now.pay !== 1) parts.push('pay ×' + now.pay.toFixed(2).replace(/0$/, '')); if (L.parked != null) parts.push('Ticket in ' + Math.ceil(L.parked) + ' s');
			const text = parts.join(' · '); if (skyEl && text !== skySaid) { skySaid = text; skyEl.textContent = text; }
		}
		// what falls: streaks of rain, flakes of snow, in a box that stays round whoever is looked at
		const FALL = { N: 520, S: 54, H: 24 }, fallAt = new Float32Array(FALL.N * 3); { let s = 12345; const r = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; for (let i = 0; i < FALL.N * 3; i++) fallAt[i] = r() * (i % 3 === 1 ? FALL.H : FALL.S); }
		const rainGeo = new THREE.BufferGeometry(); rainGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(FALL.N * 6), 3));
		const rain = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: '#d5e4f0', transparent: true, opacity: 0.6, fog: false }));
		const snowGeo = new THREE.BufferGeometry(); snowGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(FALL.N * 3), 3));
		const snow = new THREE.Points(snowGeo, new THREE.PointsMaterial({ color: '#ffffff', size: 0.16, fog: false }));
		for (const m of [rain, snow]) { m.frustumCulled = false; m.visible = false; scene.add(m); }
		const lights = [], look = { near: CLEAR.see[0], far: CLEAR.see[1], dim: 1, clear: 1, tint: new THREE.Color(CLEAR.tint), want: new THREE.Color(CLEAR.tint), t: 0, haze: new THREE.Color(DUSK.HAZE), low: new THREE.Color(DUSK.SUN), ground: new THREE.Color(DUSK.GROUND) };
		eve = O.called ? 1 : 0;   // (a day already called when the page loads: it is evening already)
		function drawSky(p, t) {
			if (!scene.fog) return;
			if (!lights.length) for (const c of scene.children) if (c.isLight) lights.push({ l: c, base: c.intensity, colour: c.color.clone() });
			// (the evening: it falls once the day is called, and is gone soon after the next one begins)
			{ const want = eveSet != null ? eveSet : (watch ? !!(watch.view && watch.view.eve) : O.called) ? 1 : 0, dt = Math.min(0.5, Math.max(0, t - look.t)); eve = eveSet != null ? eveSet : want > eve ? Math.min(1, eve + dt / EVE.IN) : Math.max(0, eve - dt / EVE.OUT); }
			const dusk = eve * eve * (3 - 2 * eve), part = (from, to) => Math.max(0, Math.min(1, (dusk - from) / (to - from)));
			eveLit = part(0.3, 0.75);
			// (ease to what the sky says; once there, be exactly there: a spell that has ended leaves nothing behind)
			// (by the clock, not by the frame: a slow phone's sky changes in the same three seconds)
			const k = 1 - Math.pow(0.96, Math.min(30, Math.max(1, (t - look.t) * 60))); look.t = t;
			const ease = (now, want, snap) => (Math.abs(want - now) < snap ? want : now + (want - now) * k);
			look.near = ease(look.near, sky.see[0], 0.5); look.far = ease(look.far, sky.see[1], 0.5); look.dim = ease(look.dim, sky.dim, 0.004);
			look.want.set(sky.tint); if (Math.abs(look.tint.r - look.want.r) + Math.abs(look.tint.g - look.want.g) + Math.abs(look.tint.b - look.want.b) < 0.006) look.tint.copy(look.want); else look.tint.lerp(look.want, k);
			scene.fog.near = look.near; scene.fog.far = look.far; scene.fog.color.copy(look.tint).lerp(look.haze, dusk * 0.9); if (scene.background && scene.background.isColor) scene.background.copy(scene.fog.color);
			for (const q of lights) { q.l.intensity = q.base * look.dim * (1 - dusk * (1 - (q.l.isDirectionalLight ? DUSK.SUN_LEFT : DUSK.AIR_LEFT))); if (q.l.isDirectionalLight) q.l.color.copy(q.colour).lerp(look.low, dusk); }
			built.glow(part(0.2, 0.7) * 0.95); flats.material.color.setScalar(1).lerp(look.ground, dusk);
			lampGlow.level(eveLit * 0.9); lampPool.level(eveLit); carGlow.level(eveLit); carPool.level(eveLit, 0.3);
			// (under cloud, in fog or snow, nothing throws much of a shadow, and there are no white clouds to see)
			look.clear = ease(look.clear, sky.weather === 'clear' ? 1 : 0, 0.004); built.shadeMaterial.opacity = SHADE * (0.25 + 0.75 * look.clear) * (1 - 0.7 * dusk); blobs.mesh.material.opacity = BLOB * (0.5 + 0.5 * look.clear) * (1 - 0.3 * dusk);
			heaven.frame(p.x, 0, p.z, look.tint, look.clear, t, dusk);
			// (what is beyond the fog is not drawn at all: the camera is a few metres from him, so a little is allowed)
			built.show(p.x, p.z, look.far + 25); { let n = 0; for (const q of nameTags) { q.d = Math.hypot(q.x - p.x, q.z - p.z); q.sp.visible = false; } for (const q of nameTags.sort((a, b) => a.d - b.d)) { if (n >= 5 || q.d > q.far) continue; q.sp.visible = true; n++; } }   /* (the five nearest that are near enough: a name is a draw each) */ flats.show(p.x, p.z, look.far + 25); flats.tick(t);
			rain.visible = sky.fall === 'rain'; snow.visible = sky.fall === 'snow';
			if (cruiser.visible) { const on = Math.floor(t * 4) % 2 === 0; cruiser.userData.red.visible = on; cruiser.userData.blue.visible = !on; }
			if (!rain.visible && !snow.visible) return;
			const S = FALL.S, H = FALL.H, wrap = (v, m) => ((v % m) + m) % m, a = (rain.visible ? rainGeo : snowGeo).attributes.position, out = a.array, sp = rain.visible ? 30 : 3.2;
			for (let i = 0; i < FALL.N; i++) {
				const x = p.x + wrap(fallAt[i * 3] - p.x + (snow.visible ? Math.sin(t * 1.3 + i) * 0.5 : 0), S) - S / 2, z = p.z + wrap(fallAt[i * 3 + 2] - p.z, S) - S / 2, y = H - wrap(fallAt[i * 3 + 1] + t * sp, H);
				if (rain.visible) { out[i * 6] = x; out[i * 6 + 1] = y; out[i * 6 + 2] = z; out[i * 6 + 3] = x + 0.12; out[i * 6 + 4] = y + 0.95; out[i * 6 + 5] = z; }
				else { out[i * 3] = x; out[i * 3 + 1] = y; out[i * 3 + 2] = z; }
			}
			a.needsUpdate = true;
		}
		/** The shadow under what he drives (smaller the higher it is off the road), and under him when he walks. */
		function drawOwnShadow(p0, car) {
			const c = car.pose(), small = rideOf(save).look.kind !== 'car', up = Math.max(0, Math.min(1, (c.y - 0.8) / 4)), k = 1 - up * 0.5;
			blobs.put(c.x, c.z, car.heading(), (small ? 0.3 : 0.97) * k, (small ? 0.75 : 2) * k);
			if (Math.hypot(p0.x - c.x, p0.z - c.z) > 0.01) blobs.put(p0.x, p0.z, 0, 0.3, 0.3);   // (he is out of it, walking)
			if (walkAt) blobs.put(walkAt.x, walkAt.z, 0, 0.3, 0.3);
			for (const o of others) { if (!o.figure) { const h = GHOST[o.kind] || GHOST.car; blobs.put(o.x, o.z, o.yaw, h[0] + 0.12, h[2] + 0.1); } if (o.foot) blobs.put(o.foot.x, o.foot.z, 0, 0.3, 0.3); }
		}
		// ---- played together (coop.js): where I am is said; the others are heard; a region's offers have one maker
		// ---- watched live (live.js, net.js). The player's page says where it has been; a watcher's page plays it back
		const WATCH_SAYS = { connecting: 'looking for them', 'not-live': 'not driving right now', over: 'they have stopped', forbidden: 'only their friends can watch', login: 'sign in to watch', full: 'too many are watching', offline: 'no connection' };
		const trail = makeTrail(); let onFootNow = null, publisher = null;
		if (NET && !WATCH && NET.isLoggedIn()) publisher = NET.startPublisher(() => {
			const v = rideOf(save), t = trail.view(), m = O.target();
			return { v: 1, r: REGION, n: t.n, t: t.t, ride: v.id, k: v.look.kind, c: v.look.colour, f: onFootNow || 0, task: O.task().slice(0, 200), cash, day: skyNow.day, clock: skyNow.clock, e: O.called ? 1 : 0, m: m ? [Math.round(m.x), Math.round(m.z)] : 0 };
		}, () => R.name + ' · ' + O.done + ' delivered');
		if (watch) {
			document.body.classList.add('b3-watching'); L.off = true;
			if (!NET) watch.status = 'offline';
			else NET.startSpectate(WATCH, {
				onStatus(st) { watch.status = st; },
				onSnapshot(snap) {
					const v = cleanView(snap, Object.keys(REGIONS)); if (!v) return;
					if (v.r !== REGION) { if (!watch.moving) { watch.moving = true; location.replace(location.pathname + '?spectate=' + encodeURIComponent(WATCH) + '&at=' + v.r); } return; }   // (they took a road out: this page follows)
					watch.view = v; watch.heard += watch.pb.take(v);
					if (v.ride !== watch.ride) { watch.ride = v.ride; const it = itemOf(v.ride); if (it && it.look) ride(it); }
				},
			});
		}
		let walkAt = null;   // (a watcher's page: where the watched player's figure is drawn while they walk)
		function watchTick(car) {
			const at = watch.pb.advance(1 / 60), v = watch.view;
			if (at) {   // (their vehicle is this page's car, put where they were: the camera follows it as it follows a player's)
				const b = car.body, y = b.translation().y, vy = b.linvel().y;
				b.setTranslation({ x: at.x, y, z: at.z }, true); b.setRotation({ x: 0, y: Math.sin(at.yaw / 2), z: 0, w: Math.cos(at.yaw / 2) }, true);
				b.setLinvel({ x: 0, y: vy, z: 0 }, true); b.setAngvel({ x: 0, y: 0, z: 0 }, true);
				here = { x: at.x, z: at.z };
			}
			// (on foot they are heard from about once a second: the figure walks toward where they last were, and the camera goes with it)
			if (v && v.foot) {
				if (!walkAt || Math.hypot(v.foot.x - walkAt.x, v.foot.z - walkAt.z) > 30) walkAt = { ...v.foot };
				else { const dx = v.foot.x - walkAt.x, dz = v.foot.z - walkAt.z, d = Math.hypot(dx, dz), go = Math.min(d, Math.max(0.03, d * 0.06)); if (d > 0.02) { walkAt.x += dx / d * go; walkAt.z += dz / d * go; walkAt.yaw = d > 0.3 ? Math.atan2(dx, dz) : v.foot.yaw; } else walkAt.yaw = v.foot.yaw; }
			} else walkAt = null;
			others = walkAt ? [{ seat: 9, name: WATCH, figure: true, x: here.x, z: here.z, yaw: 0, foot: walkAt, kind: 'car', colour: v.colour }] : [];
			if (v && v.cash !== cash) pay(v.cash - cash, true);
			atSky(); T.step({ x: here.x, z: here.z }); W.step({ x: here.x, z: here.z });
		}
		// leaving for another game with the day unslept loses it: the Games switcher asks first (site/switcher.js)
		// ---- the day in hand is kept in this browser as it goes: every two seconds, when the page is hidden or left, and
		// before another game is gone to. A page that is closed, reloaded or dropped by a phone opens where it was
		let homeGot = null, stayKept = false, stayTick = 0, myCar = null;
		function keepStay() {
			if (watch || leaving) return stayKept;
			const b = start, q = myCar, p = q ? q.body.translation() : b;
			return (stayKept = lsSet(STAY.KEY, JSON.stringify(makeStay(REGION, save.day, cash, { x: p.x, z: p.z, yaw: q ? q.heading() : b.yaw }, { ...O.keep(homeGot), bag: { ...kit.out(), bought, spent, made, sold, cut, songs: songsGot, crew, grow: growNow, deal: dealsNow, ops: opsNow, tape: tapeOf() } }))));
		}
		if (!watch) { addEventListener('pagehide', keepStay); document.addEventListener('visibilitychange', () => { if (document.hidden) keepStay(); }); }
		// leaving for another game: the day is kept first. Only a browser that will not keep it is asked about (site/switcher.js)
		window.mpLeaveGuard = () => (watch || !(O.done || O.now || O.fines || O.cancelled) || keepStay() ? { state: 'safe' } : { state: 'confirm', message: 'This browser will not keep today. Leave and lose the day?' });
		coopMode = WATCH ? null : await startCoop({ params: QUERY, pop, sfx });
		{ const b = document.getElementById('b3-coop-open'); if (b) { if (coopMode) b.hidden = true; else b.addEventListener('click', () => { location.href = location.pathname + '?coop=1'; }); } }
		let coTick = 0, askedAt = 0, offersSaid = '', offersSeen = 0;
		function atCoop(car, p, v, onFoot) {
			const co = coopMode && coopMode.coop;
			if (!co) { O.follow = false; O.askFor = null; placeOthers(); return; }
			coTick++;
			const look = rideOf(save).look;
			co.tick({ region: REGION, x: p.x, z: p.z, yaw: car.heading(), v: Math.hypot(v.x, v.z), foot: onFoot ? { x: onFoot.x, z: onFoot.z, yaw: onFoot.yaw } : null, called: O.called || O.over, day: save.day, clock: O.clock, kind: look.kind, colour: look.colour, shape: look.shape || (look.own ? 'yaris' : ''), under: sink ? Math.max(0, sink.y - sinkAt(sink, sink.t).y) : 0 });
			const mine = co.maker(REGION) === co.seat;
			O.follow = !mine; O.askFor = mine ? null : (id) => { co.ask(REGION, id); askedAt = coTick; };
			if (mine && O.hidden.size) O.hidden.clear();
			for (const e of coopMode.take()) {
				if (e.k === 'hello') { pop(e.name + ' is here', 2200); sfx.play('button', 1.5, 0.6); }
				else if (e.k === 'offers' && !mine) {
					O.offersIn(e.list);
					const top = Math.max(0, ...O.offers.map((o) => o.id)); if (top > offersSeen && offersSeen && !O.now && !O.called && !phone.isOpen()) { pop('New order on your phone', 1300, true); sfx.play('button', 1.5, 0.6); } offersSeen = Math.max(offersSeen, top);
				}
				else if (e.k === 'ask' && mine) { const o = O.pull(e.id); co.grant(REGION, e.from, e.id, !!o); offersSaid = ''; }
				else if (e.k === 'grant') { const got = O.grant(e.id, e.ok, here); if (got) { pop('Accepted: ' + got.from.name); sfx.play('button'); } else { pop('Someone else took that one'); sfx.play('cancel'); } }
			}
			if (O.asked && coTick - askedAt > 240) { O.asked = null; pop('No answer. Try again'); }   // (whoever held the offers has gone)
			if (mine && !O.called) { const sig = O.offers.map((o) => o.id).join(','); if (sig !== offersSaid || coTick % 60 === 0) { offersSaid = sig; co.offers(REGION, O.offersOut()); } }
			placeOthers();
		}
		const phone = makePhone({ el: document.getElementById('b3-phone'), button: document.getElementById('b3-phone-btn'), app: APP, orders: O, you: () => here, sfx, said: pop, music: () => music.open(), shop: { open: () => storeBox.open(), waiting: () => countIn(kit.box) }, inv: { open: () => lockerBox.open() }, map: () => openMap(), rank: () => ({ ...rankOf(save.xp), today: summarise(O, null, sold).xp }), bag: () => pack.open(), msgs: { open: () => msgs.open(), waiting: () => dealsNow.open.filter((o) => !o.on).length }, ops: { open: () => opsBox.open(), on: () => opsUnlocked(dealsNow), full: () => opsFull() } });
		// ---- the backpack and the boot (inventory.js, backpack.js): kept with the day in hand, and saved on sleeping.
		// The boot is reached from the driving seat, or standing by the car
		// ---- the pots at home (grow.js): they grow on the day's clock wherever he is, and are tended at his own door
		let growNow = readGrow(save.grow); { const c = trip ? trip.carried : stay ? stay.carried : null; if (c && c.bag && c.bag.grow) growNow = readGrow(c.bag.grow); }
		// ---- his customers (deals.js): who buys, what they have asked for, and what he has made of it today
		let dealsNow = readDeals(save.deal), made = 0, sold = 0; { const c = trip ? trip.carried : stay ? stay.carried : null; if (c && c.bag) { if (c.bag.deal) dealsNow = readDeals(c.bag.deal); if (Number.isFinite(c.bag.made) && c.bag.made > 0 && c.bag.made < 1e9) made = Math.round(c.bag.made * 100) / 100; if (Number.isInteger(c.bag.sold) && c.bag.sold > 0 && c.bag.sold < 1000) sold = c.bag.sold; } }
		// ---- the studio (booth.js, boothbox.js): songs recorded so far. A session is bought from Sokin (shops.js)
		let cut = save.cut || 0; { const c = trip ? trip.carried : stay ? stay.carried : null; if (c && c.bag && Number.isInteger(c.bag.cut) && c.bag.cut > cut && c.bag.cut < 1e4) cut = c.bag.cut; }
		// ---- the songs (songs.js): which he has recorded, and which friends are riding with him to the studio
		const CAT = catalogue(await (await fetch('data/songs.json?v=4')).json().catch(() => ({ songs: [] })));
		let songsGot = readSongs(save.songs), crew = []; { const c = trip ? trip.carried : stay ? stay.carried : null; if (c && c.bag) { songsGot = readSongs([...songsGot, ...(Array.isArray(c.bag.songs) ? c.bag.songs : [])]); crew = readCrew(c.bag.crew, CAT); } }
		const gotSongs = () => songsHave(CAT, { cut, songs: songsGot });
		let tapeOf = () => null;   // (the studio session in hand, for the kept day: a reload goes on with it)
		let taping = null;   // (the song the session in hand would record)
		const dealR = seeded(7001 + save.day * 31 + (Date.now() % 100000));
		let spent = 0;   // (dollars paid in the shops today: off the day when he sleeps, as a ticket is)
		// (bought on the phone today, of the garage's things: his at once, and kept with the day until he sleeps on it)
		let bought = []; const own = (sv, id) => { const it = itemOf(id); if (!it) return sv; const gear = GEAR.includes(it); if ((gear ? sv.gear : sv.owned).includes(id)) return sv; return gear ? { ...sv, gear: [...sv.gear, id] } : { ...sv, owned: [...sv.owned, id] }; };
		const kit = makeBag(save); { const c = trip ? trip.carried : stay ? stay.carried : null; if (c && c.bag && typeof c.bag === 'object') { kit.inv = readHold(c.bag.inv, INV.SLOTS); kit.box = readHold(c.bag.box, INV.BOX); kit.send = readHold(c.bag.send, INV.SEND); kit.posted = readPosted(c.bag.posted); kit.took = readTook(c.bag.took); if (Array.isArray(c.bag.bought)) { bought = [...new Set(c.bag.bought.filter((id) => typeof id === 'string' && itemOf(id)))].slice(0, 40); for (const id of bought) save = own(save, id); } kit.boot = readHold(c.bag.boot, INV.BOOT); if (Number.isFinite(c.bag.spent) && c.bag.spent > 0 && c.bag.spent < 1e9) spent = Math.round(c.bag.spent * 100) / 100; } }
		const packEl = document.createElement('div'); packEl.id = 'b3-pack'; packEl.className = 'b3-overlay'; document.body.append(packEl);
		let byBoot = true;
		// ---- the people he buys from (shops.js), and talking to them (talk.js, talkbox.js). They stand at their doors on
		// the home map; on foot beside one, the act button talks. What is bought is paid from all he has: the day's
		// money and what is banked
		const shops = AT_HOME && !WATCH ? planShops(plan, P, O.people.map((q) => q.b)) : [];
		for (const s of shops) { const fig = makePerson(THREE, s.look, s.sex).rest(); fig.group.position.set(s.door.x - Math.cos(s.yaw) * 1.1, 0, s.door.z + Math.sin(s.yaw) * 1.1); fig.group.rotation.y = s.yaw + Math.PI; fig.group.userData.shop = s.id; scene.add(fig.group); }
		const talkEl = document.createElement('div'); talkEl.id = 'b3-talk'; talkEl.className = 'b3-overlay'; document.body.append(talkEl);
		const talkBox = makeTalkBox({ el: talkEl, sfx, changed: () => keepStay() });
		const wallet = () => Math.max(0, Math.round((save.cash + O.earned - (O.fines || 0) - spent + made) * 100) / 100);
		const dealing = () => ({
			wallet, step: rankOf(save.xp).step,
			spend(n) { if (!(n >= 0) || wallet() < n) return false; spent = Math.round((spent + n) * 100) / 100; if (cash > 0) pay(-Math.min(cash, n), true); return true; },
			room: (id) => roomIn(kit.inv, INV.SLOTS, id),
			give(id, n) { const got = addTo(kit.inv, INV.SLOTS, id, n); kit.inv = got.hold; return n - got.left; },
			cut: () => gotSongs().size - CAT.starters.length, next: () => nextFor(CAT, gotSongs(), crew), crew: () => crew.slice(),
			record: () => { taping = nextFor(CAT, gotSongs(), crew); boothBox.open((Date.now() ^ (save.day * 7919)) >>> 0); },
		});
		const boothEl = document.createElement('div'); boothEl.id = 'b3-booth'; boothEl.className = 'b3-overlay'; document.body.append(boothEl);
		const boothBox = makeBoothBox({ el: boothEl, sfx, done: (won) => { if (won && taping) { songsGot = readSongs([...songsGot, taping.id]); pop('Recorded: "' + taping.title + '"' + (taping.feat.length ? ' with ' + taping.feat.join(', ') : ''), 4200); } else if (won) { cut++; pop('Song recorded!', 3600); } else pop('No song this time', 2600); taping = null; keepStay(); } });
		tapeOf = () => { const g = boothBox.keep(); return g ? { song: taping ? taping.id : '', g } : null; };
		{ const t = stay && stay.carried && stay.carried.bag && stay.carried.bag.tape; if (t && t.g && typeof t.g === 'object' && Number.isInteger(t.g.seed)) setTimeout(() => { taping = (typeof t.song === 'string' && CAT.byId.get(t.song)) || null; if (taping && gotSongs().has(taping.id)) taping = nextFor(CAT, gotSongs(), crew); boothBox.open(t.g.seed >>> 0, t.g); pop('Back in the booth, where you left it', 3200); }, 900); }
		// (the friends on his songs, friends.js: each waits at a door of their own on the home map until they are asked along.
		// Only the ones near enough to see are drawn. Their looks are stand-ins until the owner's pictures come)
		const artists = AT_HOME && !WATCH ? planArtists(CAT, plan, P, [...O.people.map((q) => q.b), ...shops.map((s) => s.b)]) : [], artistFigs = new Map();
		for (const a of artists) { const fig = makePerson(THREE, a.look, a.sex).rest(); fig.group.position.set(a.door.x - Math.cos(a.yaw) * 1.1, 0, a.door.z + Math.sin(a.yaw) * 1.1); fig.group.rotation.y = a.yaw + Math.PI; fig.group.userData.shop = 'artist'; fig.group.visible = false; scene.add(fig.group); artistFigs.set(a.name, fig); }
		const waiting = (a) => !crew.includes(a.name) && leftWith(CAT, gotSongs(), a.name) > 0;
		const artistBy = (who) => artists.find((a) => !crew.includes(a.name) && Math.hypot(who.x - a.door.x, who.z - a.door.z) < 3.4) || null;
		const friendCtx = { room: CREW, left: (n) => leftWith(CAT, gotSongs(), n), crew: () => crew.slice(), join: (n) => { if (!crew.includes(n) && crew.length < CREW) crew.push(n); keepStay(); }, leave: (n) => { crew = crew.filter((q) => q !== n); keepStay(); } };
		function drawArtists(p) { const G = gotSongs(); for (const a of artists) artistFigs.get(a.name).group.visible = !crew.includes(a.name) && Math.hypot(p.x - a.door.x, p.z - a.door.z) < 150 && leftWith(CAT, G, a.name) > 0; }
		const musicEl = document.createElement('div'); musicEl.id = 'b3-music'; musicEl.className = 'b3-overlay'; document.body.append(musicEl);
		// (the car's music, radio.js: his own songs, the ones he has, while he drives. Its switch is the Music screen's)
		const radioEl = new Audio(); radioEl.preload = 'auto'; let radioBlob = '';
		for (const ev of ['pointerdown', 'keydown', 'touchend']) addEventListener(ev, () => radio.unlock(), { capture: true, passive: true });
		const radio = makeRadio({ cat: CAT, got: gotSongs, audio: radioEl, base: baseFor(location.hostname), store: { get: (k) => lsGet(k), set: (k, v) => lsSet(k, v) }, fetchUrl: async (url) => { const res = await fetch(url); if (!res.ok) throw new Error('no song'); const blob = new Blob([await res.arrayBuffer()], { type: 'audio/mp4' }); if (radioBlob) URL.revokeObjectURL(radioBlob); radioBlob = URL.createObjectURL(blob); return radioBlob; }, first: sfx.enabled(), told: (s) => pop('♪ ' + s.title + (s.feat.length ? ' (feat. ' + s.feat.join(', ') + ')' : ''), 2600) });
		const music = makeMusicList({ el: musicEl, cat: CAT, got: gotSongs, crew: () => crew.slice(), radio, sfx });
		// the shops spread over this map (shops.js planStores): five on each, each with someone at the door and its name over it.
		// (Their figures are only drawn from near by: they are far apart, and a figure is a dozen things to draw)
		const storeFigs = [];
		if (!WATCH) for (const s of planStores(plan, P, [...O.people.map((q) => q.b), ...shops.map((q) => q.b), ...artists.map((q) => q.b)], REGION, shops.map((q) => q.door))) {
			shops.push(s); const fig = makePerson(THREE, s.look, s.sex).rest(), x = s.door.x - Math.cos(s.yaw) * 1.1, z = s.door.z + Math.sin(s.yaw) * 1.1;
			fig.group.position.set(x, 0, z); fig.group.rotation.y = s.yaw + Math.PI; fig.group.userData.shop = s.id; fig.group.visible = false; scene.add(fig.group);
			const name = s.kind === 'seeds' ? null : front(plan.buildings[s.b], 0.36, 3.9, sign(s.title, s.kind === 'variety' ? '#b8402d' : s.kind === 'garden' ? '#3f7a3a' : '#31557d', 5.2, 0.8)); if (name) { name.userData.store = s.id; name.visible = false; }
			storeFigs.push({ fig: fig.group, name, x, z });
		}
		// the town's real stores and businesses (business.js; the map says where each is and what it is called): each has
		// its name over its door. All their boards are one picture and one thing to draw
		const biz = planBusinesses(R, plan, [P.home.b, ...P.restaurants.map((q) => q.b), ...O.people.map((q) => q.b), ...shops.map((q) => q.b), ...artists.map((q) => q.b)], P.restaurants).slice(0, roomFor());
		let bizMesh = null;
		if (biz.length) {
			const pos = [], uv = [], [CW, CH] = BIZ.CELL, T = BIZ.SHEET;
			biz.forEach((q, i) => {
				const at = signBox(plan.buildings[q.b], q), c = Math.cos(at.yaw), s = Math.sin(at.yaw), cell = cellOf(i), u0 = cell.x / T, u1 = (cell.x + CW) / T, v1 = 1 - cell.y / T, v0 = 1 - (cell.y + CH) / T;
				// (seen from the street its left is at the building's own +x: the board faces out of the front)
				const L = [at.x + c * at.w / 2, at.z - s * at.w / 2], Rt = [at.x - c * at.w / 2, at.z + s * at.w / 2], y0 = at.y - at.h / 2, y1 = at.y + at.h / 2;
				pos.push(L[0], y0, L[1], Rt[0], y0, Rt[1], Rt[0], y1, Rt[1], L[0], y0, L[1], Rt[0], y1, Rt[1], L[0], y1, L[1]); uv.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1);
			});
			const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
			const tex = new THREE.CanvasTexture(paintSheet(document, biz)); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
			bizMesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })); bizMesh.frustumCulled = false; bizMesh.userData.business = true; scene.add(bizMesh);
		}
		const shopBy = (who) => shops.find((s) => Math.hypot(who.x - s.door.x, who.z - s.door.z) < 3.4) || null;
		const talkTo = (s) => talkBox.open(treeFor(s), dealing());
		const growEl = document.createElement('div'); growEl.id = 'b3-grow'; growEl.className = 'b3-overlay'; document.body.append(growEl);
		const growRoom = makeGrowRoom({ el: growEl, grow: () => growNow, bag: kit, sfx, changed: () => keepStay() });
		// (a door he can knock on: someone who lives on this map, deals.js and knock.js. Selling is by hand, at their door)
		const feels = (person, by) => { O.happy[person.id] = Math.max(0, Math.min(100, O.happyOf(person.id) + by)); };
		const doorBy = (who) => (WATCH ? null : O.people.find((q) => Math.hypot(who.x - q.door.x, who.z - q.door.z) < 3) || null);
		const knock = (person) => talkBox.open(knockTree(person, { app: APP.name, deals: dealsNow, hold: () => kit.inv, took: (hold) => { kit.inv = hold; }, paid: (n) => { made = Math.round((made + n) * 100) / 100; sold++; pay(n); }, feels }), {});
		const msgEl = document.createElement('div'); msgEl.id = 'b3-msgs'; msgEl.className = 'b3-overlay'; document.body.append(msgEl);
		const msgs = makeMessages({ el: msgEl, deals: () => dealsNow, people: [...O.people, ...roster().filter((q) => !O.people.some((p) => p.id === q.id))], hold: () => kit.inv, r: dealR, sfx, whereIs: (p) => (p.region !== REGION && REGIONS[p.region] ? REGIONS[p.region].name : ''), changed: () => keepStay(), refused: (o) => { const p = roster().find((q) => q.id === o.who); if (p) feels(p, DEAL.HAPPY.refused); } });
		// ---- the operation (ops.js, opsbox.js): the growers and dealers who work for him, on the real clock, whether the
		// game is open or not. Worked out when the page loads (what came in while he was away) and every two seconds after.
		let opsNow = readOps(save.ops); { const c = trip ? trip.carried : stay ? stay.carried : null; if (c && c.bag && c.bag.ops) opsNow = readOps(c.bag.ops); }
		const opsEl = document.createElement('div'); opsEl.id = 'b3-ops'; opsEl.className = 'b3-overlay'; document.body.append(opsEl);
		let opsClock = () => Date.now();   // (a test's clock: hook.opsClock)
		const opsBox = makeOpsBox({ el: opsEl, ops: () => opsNow, step: () => rankOf(save.xp).step, deals: () => dealsNow, wallet, now: () => opsClock(), sfx, changed: () => keepStay(),
			spend(n) { if (!(n >= 0) || wallet() < n) return false; spent = Math.round((spent + n) * 100) / 100; if (cash > 0) pay(-Math.min(cash, n), true); return true; },
			took(n) { made = Math.round((made + n) * 100) / 100; pay(n); } });
		// ---- the phone's Shop (store.js, storebox.js): everything there is to buy; what he can carry is left in a box at his door
		const storeEl = document.createElement('div'); storeEl.id = 'b3-store'; storeEl.className = 'b3-overlay'; document.body.append(storeEl);
		function storeBuy(r) {
			const row = rowOf(save, wallet(), r && r.id);
			if (!row || row.state !== 'buy') return { ok: false, said: row && row.state === 'poor' ? 'Not enough money: it is $' + row.price : row && row.state === 'owned' ? 'You have it' : row && row.state === 'locked' ? 'Needs ' + row.needs : 'Not for sale' };
			if (row.kind === 'garage') { if (!dealing().spend(row.price)) return { ok: false, said: 'Not enough money' }; bought.push(row.id); save = own(save, row.id); O.gear = gearOf(save); keepStay(); return { ok: true, said: 'Bought: ' + row.name + (GEAR.includes(itemOf(row.id)) ? '. It works from now' : '. Pick it in the garage tonight') }; }
			const put = orderIn(kit.box, row.id, row.n); if (!put.ok) return { ok: false, said: put.why };
			if (!dealing().spend(row.price)) return { ok: false, said: 'Not enough money' };
			kit.box = put.box; keepStay(); return { ok: true, said: 'Bought: ' + row.name + '. It is in the box at ' + (AT_HOME ? 'your door' : 'home') };
		}
		const storeBox = makeStoreBox({ el: storeEl, shelves: () => shelves(save, wallet()), wallet, box: () => kit.box, buy: storeBuy, atHome: AT_HOME, sfx });
		// the box itself: by his door on the home map, there while there is anything in it. On foot beside it, Act empties it into his hands
		const crate = new THREE.Group(); { const hb = plan.buildings[P.home.b], d = P.home.door; if (AT_HOME && hb && d) { const body = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.6, 0.65), flat('#b98a4e')), tape = new THREE.Mesh(new THREE.BoxGeometry(0.87, 0.02, 0.14), flat('#e8d9b0')); body.position.y = 0.3; tape.position.y = 0.61; crate.add(body, tape); crate.position.set(d.x + Math.cos(hb.yaw) * 2.3 - Math.sin(hb.yaw) * 0.35, 0, d.z - Math.sin(hb.yaw) * 2.3 - Math.cos(hb.yaw) * 0.35); crate.rotation.y = hb.yaw + 0.3; } crate.visible = false; scene.add(crate); }
		const boxBy = (who) => AT_HOME && !watch && kit.box.length > 0 && Math.hypot(who.x - crate.position.x, who.z - crate.position.z) < 1.5;
		function emptyBox() { const got = collect(kit.box, kit.inv, INV.SLOTS); kit.inv = got.inv; kit.box = got.box; keepStay(); if (got.took) sfx.play('button'); else sfx.play('cancel'); pop(got.took ? 'Picked up ' + got.took + (got.took === 1 ? ' thing' : ' things') + (got.left ? '. No room for the other ' + got.left + ': put some in the boot' : '') : 'Your backpack is full: put some in the boot', got.left ? 3600 : 1600); return got; }
		// ---- his Inventory on the account (locker.js, lockerbox.js; the account's side is server/b3locker.mjs). What he sends
		// leaves with a day slept on; what he asks for is put in the box at his door. lockerSync is told what the account says
		// whenever it is heard from: a parcel that landed is forgotten, one set aside for him is put in the box
		const lockerEl = document.createElement('div'); lockerEl.id = 'b3-locker'; lockerEl.className = 'b3-overlay'; document.body.append(lockerEl);
		const signedIn = () => !!NET && !WATCH && NET.isLoggedIn();
		// STARS ARE EARNED ON THE ACCOUNT (owner, 2026-12-10; server/starpay.mjs): a day is begun with a ticket from the
		// server, and on sleeping its stars are reported with it: the server pays, and the wallet it hands back is taken in.
		// Nothing is counted on this device. A guest is told what the day was worth, and to sign in.
		let starTk = '', starPay = null;
		const askTicket = () => { if (!starTk && signedIn()) NET.call('stars-seed', { game: 'b333ps' }).then((r) => { if (!starTk && r && typeof r.seed === 'string') starTk = r.seed; }).catch(() => {}); };
		async function payDay(worth) {
			const mine = starPay = { worth, state: 'wait', paid: 0 }, done = (o) => { Object.assign(mine, o); return mine; };
			if (!signedIn()) return done({ state: 'guest' });
			let tk = starTk; starTk = '';
			if (!tk) { try { const t = await NET.call('stars-seed', { game: 'b333ps' }); tk = (t && t.seed) || ''; } catch (e) { tk = ''; } }
			let r = null; if (tk) { try { r = await NET.call('stars-earn', { game: 'b333ps', seed: tk, stars: worth }); } catch (e) { r = null; } }
			askTicket();
			if (r && r.wallet) Stars.absorb(r.wallet);
			done(!r ? { state: 'no', why: 'you seem to be offline' } : r.error ? { state: 'no', why: String(r.error) } : { state: 'paid', paid: Math.max(0, Math.floor(+r.paid) || 0) });
			if (mine.state === 'no') pop('The day\'s ' + worth + ' ★ were not paid: ' + mine.why, 4200);
			else if (mine.paid < worth) pop('★ ' + mine.paid + ' of ' + worth + ' paid (the limit for a day this short, or for today)', 4200);
			return mine;
		}
		askTicket();
		function lockerSync(view) {
			const got = lockerSettle({ box: kit.box, posted: kit.posted, took: kit.took }, view);
			kit.box = got.box; kit.posted = got.posted; kit.took = got.took;
			if (got.arrived || got.landed) keepStay();
			if (got.arrived) pop(got.arrived + (got.arrived === 1 ? ' thing' : ' things') + ' from your Inventory ' + (got.arrived === 1 ? 'is' : 'are') + ' in the box at ' + (AT_HOME ? 'your door' : 'home'), 3200);
			return got;
		}
		const lockerNet = {
			on: signedIn,
			get: () => NET.call('b333ps-save-get', {}).then((r) => { if (!r || !r.locker) return null; lockerSync(r.locker); return r.locker; }),
			take: (items) => { if (!fitsBox(kit.box, items)) return Promise.resolve({ ok: false, said: 'The box at your door is full. Empty it first.' }); return NET.call('b333ps-locker-take', { id: newId(), items }).then((r) => { if (!r || !r.ok) return { ok: false, said: (r && r.error) || 'The account cannot be reached just now.' }; lockerSync(r.locker); return { ok: true, said: 'It is in the box at ' + (AT_HOME ? 'your door' : 'home') + '.' }; }); },
		};
		const lockerBox = makeLockerBox({ el: lockerEl, bag: kit, net: lockerNet, sfx, changed: () => keepStay() });
		if (!watch && bootLocker) setTimeout(() => lockerSync(bootLocker), 1200);
		if (!watch) { const was = opsNow.at, got = opsAdvance(opsNow, rankOf(save.xp).step, opsClock()); if (was && got.earned >= 1) setTimeout(() => pop('While you were away: +$' + got.earned.toFixed(2) + ' in the safe', 4200), 1600); }
		let opsTick = 0, opsWasFull = true;   // (said once each time the safe fills while he plays: not on arriving, the phone says so then)
		const opsFull = () => opsNow.lv.dealers > 0 && opsNow.safe >= opsRates(opsNow, rankOf(save.xp).step).safeCap;
		// (the buzz, ops.js: an order he delivers or a sale he makes by hand has them all working at double speed for a while)
		let opsSeen = [O.done | 0, sold];
		const opsBuzz = (what) => { if (!opsNow.lv.growers || !opsNow.lv.dealers) return 0; const t = opsClock(), was = opsBuzzLeft(opsNow, t); opsAdvance(opsNow, rankOf(save.xp).step, t); const left = opsBuzzAdd(opsNow, t, what); if (!was && left > 0) pop('Word gets round: your operation runs at double speed for ' + Math.round(left) + ' minutes', 3600); return left; };
		const opsWork = () => { for (; opsSeen[0] < (O.done | 0); opsSeen[0]++) opsBuzz('delivery'); for (; opsSeen[1] < sold; opsSeen[1]++) opsBuzz('sale'); if (opsSeen[0] > (O.done | 0)) opsSeen[0] = O.done | 0; if (opsSeen[1] > sold) opsSeen[1] = sold; opsAdvance(opsNow, rankOf(save.xp).step, opsClock()); const full = opsFull(); if (full && !opsWasFull) { pop('The safe is full: your dealers have stopped. Collect it on the phone.', 4200); sfx.play('button'); } opsWasFull = full; };
		const atHomeDoor = (who) => AT_HOME && Math.hypot(who.x - P.home.door.x, who.z - P.home.door.z) < 3.2;
		const pack = makeBackpack({ el: packEl, bag: kit, atBoot: () => byBoot, sfx, said: pop, changed: () => keepStay() });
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
				el.append(itemPic(it.id), text, b); shopEl.append(el);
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
			const sum = summarise(O, home, sold), before = rankOf(save.xp), after = rankOf(save.xp + sum.xp), $ = (id) => document.getElementById(id), money = (n) => (n < 0 ? '-$' + (-n).toFixed(2) : '$' + n.toFixed(2));
			ended = sum;
			$('b3-day-title').textContent = 'Day ' + save.day + ' is done';
			const rows = [['Delivered', String(sum.orders)], ['Cancelled', String(sum.cancelled)], ['Earned', money(sum.earned)], ['Maggie is ' + ({ Happy: 'happy', Annoyed: 'annoyed', Mad: 'mad', Furious: 'furious' })[sum.mood], '+' + money(sum.bonus)], ...(sum.tickets ? [['Tickets (' + sum.tickets + ')', money(-sum.fines)]] : []), ['The day', money(sum.total)], ...(made > 0 ? [['The hustle' + (sold ? ' (' + sold + (sold === 1 ? ' sale)' : ' sales)') : ''), '+' + money(made)]] : []), ...(spent > 0 ? [['Spent at the shops', money(-spent)]] : []), ['Your rating', '★ ' + sum.rating.toFixed(1)], ['Experience', '+' + sum.xp], [signedIn() ? 'Stars banked when you sleep' : 'Stars (sign in to earn)', '+' + starsFor(sum.total) + ' ★']];
			const table = $('b3-day-rows'); table.textContent = '';
			for (const [k, v] of rows) { const tr = document.createElement('tr'), th = document.createElement('th'), td = document.createElement('td'); th.textContent = k; td.textContent = v; tr.append(th, td); table.append(tr); }
			$('b3-day-rank').textContent = (after.step > before.step ? 'Rank up! ' : '') + after.name + ' ' + after.tier + (after.top ? '' : ' · ' + after.into + ' / ' + after.need + ' to the next');
			$('b3-day-fill').style.width = (after.top ? 100 : Math.round(100 * after.into / after.need)) + '%';
			$('b3-day-note').textContent = '';
			homeGot = home; keepStay();
			pending = sleep(save, sum, O.stars, O.happy, { ...kit.out(), postId: signedIn() ? newId() : '', spent, made, cut, songs: songsGot, grow: growNight(readGrow(growNow)), deal: dealsNow, ops: opsNow })   /* (the plants grow on overnight) */; buildShop();
			phone.close(); dayEl.hidden = false; sfx.play('button');
		}
		function goSleep() {
			if (!ended) return;
			const next = pending, kept = lsSet(DAY.KEY, JSON.stringify(next)), banked = starsFor(ended.total);
			// the day's stars ($10 of it is one: day.js), and the career to the account. Once: a day is slept once
			if (banked) payDay(banked);
			if (NET && NET.isLoggedIn()) { NET.call('b333ps-save-put', { save: next }).then((r) => { if (r && r.locker) lockerSync(r.locker); cloud = r && r.kept === 'further' && !r.ok ? 'behind' : r && (r.ok || r.kept === 'write') ? 'kept' : 'offline'; }).catch(() => { cloud = 'offline'; }); }
			pay(next.cash - cash, true);   // (the bonus in, what was bought out: the screen's dollars brought to exactly what was saved)
			save = next; growNow = readGrow(next.grow); dealsNow = readDeals(next.deal); opsNow = readOps(next.ops); songsGot = readSongs(next.songs); crew = []; bought = []; spent = 0; made = 0; sold = 0; kit.send = readHold(next.send, INV.SEND); kit.posted = readPosted(next.posted); kit.took = readTook(next.took);   /* (the parcel he was filling has left with the day: day.js parcels) */   /* (his friends go home for the night) */ ended = null; pending = null; homeGot = null; O.newDay(); outfit(); dayEl.hidden = true; keepStay();
			skyPlan = calmed ? NO_SKY : planSky(save.day); hush = true; finesToday = 0;   // (a new day, a new sky: whatever was falling last night is over, and nothing is said of it)
			pop((kept ? 'Day ' + save.day : 'Day ' + save.day + ' (this browser would not keep the save)') + (banked ? (signedIn() ? '  ·  +' + banked + ' ★' : '  ·  sign in to earn ' + banked + ' ★') : ''), kept && (!banked || signedIn()) ? 1800 : 4200);
		}
		function dayAction(action, info) {
			if (action === 'up' || action === 'left') { setDayFocus(dayFocus - 1); sfx.play('button', 1.2, 0.5); }
			else if (action === 'down' || action === 'right') { setDayFocus(dayFocus + 1); sfx.play('button', 1.2, 0.5); }
			else if (action === 'confirm' && !(info && info.repeat)) { const b = dayButtons()[dayFocus]; if (b) b.click(); }
			return true;
		}
		document.getElementById('b3-day-sleep').addEventListener('click', goSleep);
		sfx.wire(dayEl);

		// ---- a landmark's name, floating over it (a plaza has no building: its name is over the place). There are many
		// (landmarks.js), so a name shows only from near by: a big one from further off than a statue
		const named = [...plan.buildings, ...plan.props, ...R.landmarks.filter((l) => l.kind === 'plaza').map((l) => ({ name: l.name, x: l.x, z: l.z, hy: 2 }))];
		for (const b of named) {
			if (!b.name) continue;
			const c = document.createElement('canvas'); c.width = 512; c.height = 96;
			const g = c.getContext('2d'); g.font = 'bold 44px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 8; g.strokeStyle = 'rgba(0,0,0,0.75)'; g.strokeText(b.name, 256, 48); g.fillStyle = '#ffffff'; g.fillText(b.name, 256, 48);
			const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
			const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, fog: false })); const M = modelOf(b), big = Math.max(b.hx || 6, b.hz || 6) > 7, k = big ? 0.55 : 0.32; sp.scale.set(64 * k, 12 * k, 1); sp.position.set(b.x, (M && M.top ? M.top : b.hy * 2) + (big ? 5 : 2.4), b.z); sp.renderOrder = 5; sp.visible = false; scene.add(sp); nameTags.push({ sp, x: b.x, z: b.z, far: big ? 260 : 110 });
		}

		// ---- the map in the corner: the streets drawn once, then the part round the car each frame
		const mapEl = document.getElementById('b3-map'), PX = 0.7, big = document.createElement('canvas');
		big.width = Math.ceil(R.half[0] * 2 * PX); big.height = Math.ceil(R.half[1] * 2 * PX);
		{
			const g = big.getContext('2d'), X = (x) => (x + R.half[0]) * PX, Z = (z) => (z + R.half[1]) * PX;
			g.fillStyle = '#26303a'; g.fillRect(0, 0, big.width, big.height); g.lineCap = 'round'; g.lineJoin = 'round';
			const line = (pts, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)))); g.stroke(); };
			const patch = (pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)))); g.closePath(); g.fill(); };
			for (const q of R.greens) patch(q.pts, q.k === 'pitch' ? '#3f6b47' : q.k === 'wood' ? '#2c4a39' : '#34573f');   // (the greens, then the water over them)
			for (const pts of R.ponds) patch(pts, '#3f86c9');
			for (const pts of R.paths) line(pts, 1, '#6f7a6a');
			for (const l of R.rivers) for (let k = 1; k < l.length; k++) line([l[k - 1], l[k]], (l[k - 1][2] + l[k][2]) * PX, '#3f86c9');   // (each stretch as wide as the water is there)
			g.setLineDash([5, 3]); for (const q of R.rails) line(q.pts, q.n === 2 ? 2.4 : 1.6, '#7d848b'); g.setLineDash([]);   // (the railway: a dashed grey line)
			for (const e of [...R.edges].reverse()) line(e.pts, Math.max(1.5, e.w * PX * 0.7), e.cls === 0 ? '#e8a23a' : e.cls === 1 ? '#f4d35e' : e.cls <= 3 ? '#f2f4f6' : '#aab2bb');
			g.fillStyle = '#ff5d7a'; for (const b of plan.buildings) if (b.name) { g.beginPath(); g.arc(X(b.x), Z(b.z), 4, 0, 7); g.fill(); }
			for (const q of P.restaurants) { g.fillStyle = q.colour; g.strokeStyle = '#ffffff'; g.lineWidth = 1; g.beginPath(); g.rect(X(q.door.x) - 3, Z(q.door.z) - 3, 6, 6); g.fill(); g.stroke(); }   // the restaurants: squares in their colours
			for (const s of shops) { g.fillStyle = '#c9a15a'; g.strokeStyle = '#0d1117'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X(s.door.x), Z(s.door.z) - 5.5); g.lineTo(X(s.door.x) + 5.5, Z(s.door.z)); g.lineTo(X(s.door.x), Z(s.door.z) + 5.5); g.lineTo(X(s.door.x) - 5.5, Z(s.door.z)); g.closePath(); g.fill(); g.stroke(); }   // the people he buys from: tan diamonds
			if (AT_HOME) { g.fillStyle = '#2e6fb0'; g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.beginPath(); g.arc(X(P.home.door.x), Z(P.home.door.z), 5, 0, 7); g.fill(); g.stroke(); }   // home
			for (const c of cameras) { g.fillStyle = '#f2c230'; g.strokeStyle = '#b03a2e'; g.lineWidth = 2; g.beginPath(); g.rect(X(c.x) - 3.5, Z(c.z) - 3.5, 7, 7); g.fill(); g.stroke(); }   // the speed cameras: yellow squares
			for (const q of gates) { g.fillStyle = q.open ? '#39ff88' : '#8b9199'; g.strokeStyle = '#0d1117'; g.lineWidth = 2; g.beginPath(); g.arc(X(q.out.x), Z(q.out.z), 7, 0, 7); g.fill(); g.stroke(); }   // the roads out: green if you may take them
		}
		const mg = mapEl ? mapEl.getContext('2d') : null;
		let mark = O.target();   // (null with no order in hand: then the map shows no stop)
		// ---- the way there (gps.js): by the streets to the door the order wants next. A green line on both maps, and the
		// next stretch of it laid on the road in front of him
		const gps = makeGps(R), WAY_MAX = 48, wayGeo = new THREE.BufferGeometry(), wayPos = new Float32Array(WAY_MAX * 18);
		wayGeo.setAttribute('position', new THREE.BufferAttribute(wayPos, 3)); wayGeo.setDrawRange(0, 0);
		const wayStrip = new THREE.Mesh(wayGeo, new THREE.MeshBasicMaterial({ color: '#39ff88', transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
		wayStrip.frustumCulled = false; wayStrip.renderOrder = 3; scene.add(wayStrip);
		let way = null, turn = null, turnSaid = '';
		function drawWay(p) {
			way = mark ? gps.way(p, mark) : null;
			const pts = way ? ahead(way.pts, p, GPS.AHEAD) : []; let n = 0;
			for (let i = 1; i < pts.length && n < WAY_MAX; i++) {
				const [x0, z0] = pts[i - 1], [x1, z1] = pts[i], l = Math.hypot(x1 - x0, z1 - z0); if (l < 0.01) continue;
				const nx = -(z1 - z0) / l * GPS.WIDE, nz = (x1 - x0) / l * GPS.WIDE, y = 0.095;
				wayPos.set([x0 + nx, y, z0 + nz, x0 - nx, y, z0 - nz, x1 + nx, y, z1 + nz, x1 + nx, y, z1 + nz, x0 - nx, y, z0 - nz, x1 - nx, y, z1 - nz], n * 18); n++;
			}
			wayGeo.setDrawRange(0, n * 6); wayGeo.attributes.position.needsUpdate = true; wayStrip.visible = n > 0;
		}
		/** The way, on a map: X and Z say where a place on the ground is on it. */
		const wayOn = (g, X, Z, wide) => { if (!way) return; g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = 'rgba(13, 17, 23, 0.85)'; g.lineWidth = wide + 2.5; g.beginPath(); way.pts.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)))); g.stroke(); g.strokeStyle = '#39ff88'; g.lineWidth = wide; g.stroke(); g.restore(); };
		function drawMap(p, yaw) {
			if (!mg) return;
			const w = mapEl.width, h = mapEl.height, sx = (p.x + R.half[0]) * PX, sz = (p.z + R.half[1]) * PX;
			mg.fillStyle = '#1b222a'; mg.fillRect(0, 0, w, h);
			mg.drawImage(big, sx - w / 2, sz - h / 2, w, h, 0, 0, w, h);
			wayOn(mg, (x) => w / 2 + (x - p.x) * PX, (z) => h / 2 + (z - p.z) * PX, 3);
			turn = way ? nextTurn(way.pts, p) : null;
			if (mark) { const mx = Math.max(8, Math.min(w - 8, w / 2 + (mark.x - p.x) * PX)), mz = Math.max(8, Math.min(h - 8, h / 2 + (mark.z - p.z) * PX)); mg.fillStyle = '#39ff88'; mg.beginPath(); mg.arc(mx, mz, 6, 0, 7); mg.fill(); }
			if (L.trap && Math.floor(performance.now() / 300) % 2) { const cx = w / 2 + (L.trap.x - p.x) * PX, cz = h / 2 + (L.trap.z - p.z) * PX; if (cx > 0 && cz > 0 && cx < w && cz < h) { mg.fillStyle = '#5d8bff'; mg.beginPath(); mg.arc(cx, cz, 5, 0, 7); mg.fill(); } }   // a speed trap: it blinks blue
			mg.fillStyle = '#ffb347'; for (const c of T.cars) { const cx = w / 2 + (c.x - p.x) * PX, cz = h / 2 + (c.z - p.z) * PX; if (cx > 0 && cz > 0 && cx < w && cz < h) mg.fillRect(cx - 1.5, cz - 1.5, 3, 3); }   // the other cars
			for (const o of others) { const cx = Math.max(6, Math.min(w - 6, w / 2 + (o.x - p.x) * PX)), cz = Math.max(6, Math.min(h - 6, h / 2 + (o.z - p.z) * PX)); mg.fillStyle = '#7fe3ff'; mg.strokeStyle = '#0d1117'; mg.lineWidth = 2; mg.beginPath(); mg.arc(cx, cz, 5, 0, 7); mg.fill(); mg.stroke(); }   // the other players: light blue, kept at the map's edge when they are far
			mg.save(); mg.translate(w / 2, h / 2); mg.rotate(-yaw); mg.fillStyle = '#ffffff'; mg.beginPath(); mg.moveTo(0, 8); mg.lineTo(5.5, -6); mg.lineTo(-5.5, -6); mg.closePath(); mg.fill(); mg.restore();   // you: the point is the way you face (north is up)
			// the next turn (gps.js), along the foot of the map: an arrow, and how far to it
			if (turn) {
				const said = sayFar(turn.dist); turnSaid = (turn.turn === 'arrive' ? 'Arrive in ' : turn.turn === 'left' ? 'Left in ' : 'Right in ') + said;
				mg.fillStyle = 'rgba(13, 17, 23, 0.86)'; mg.fillRect(0, h - 26, w, 26);
				mg.save(); mg.translate(17, h - 13); mg.strokeStyle = '#39ff88'; mg.fillStyle = '#39ff88'; mg.lineWidth = 3.4; mg.lineCap = 'round'; mg.lineJoin = 'round';
				if (turn.turn === 'arrive') { mg.beginPath(); mg.arc(0, 0, 5.5, 0, 7); mg.fill(); }
				else { const s = turn.turn === 'left' ? -1 : 1; mg.beginPath(); mg.moveTo(-5 * s, 8); mg.lineTo(-5 * s, -2); mg.lineTo(5 * s, -2); mg.stroke(); mg.beginPath(); mg.moveTo(9 * s, -2); mg.lineTo(3 * s, -7.5); mg.lineTo(3 * s, 3.5); mg.closePath(); mg.fill(); }
				mg.restore();
				mg.fillStyle = '#ffffff'; mg.font = '700 15px sans-serif'; mg.textAlign = 'left'; mg.textBaseline = 'middle'; mg.fillText((turn.turn === 'arrive' ? 'Arrive ' : '') + said, 34, h - 12);
			} else turnSaid = '';
		}
		// ---- the whole map (owner, 2026-12-03: "a way to expand the map when I want to look at it"). Tap the corner map,
		// or Q / the left shoulder: the whole town, with the restaurants named, home, where you are, and the order's two
		// ends. The world does not stop while it is up (as with the phone): the car coasts. Tap it, or Q / X / B, to put it away
		const wide = document.createElement('div'); wide.id = 'b3-bigmap'; wide.hidden = true; wide.setAttribute('role', 'dialog'); wide.setAttribute('aria-label', 'The whole map');
		const wideCv = document.createElement('canvas'), wideNote = document.createElement('p'); wideNote.textContent = R.name + ' · tap the map, or press Q, to put it away';
		wide.append(wideCv, wideNote); document.body.append(wide);
		const mapOpen = () => !wide.hidden;
		function openMap() { if (mapOpen()) return; wide.hidden = false; sfx.play('button'); drawWide(here, myCar ? myCar.heading() : 0); }
		function closeMap() { if (!mapOpen()) return; wide.hidden = true; sfx.play('button', 0.9, 0.6); }
		if (mapEl) mapEl.addEventListener('click', openMap);
		wide.addEventListener('click', closeMap);
		function drawWide(p, yaw) {
			const room = Math.max(120, Math.min(innerWidth - 20, innerHeight - 64)), dpr = Math.min(2, devicePixelRatio || 1), w = Math.round(room * dpr), h = Math.round(w * big.height / big.width);
			if (wideCv.width !== w || wideCv.height !== h) { wideCv.width = w; wideCv.height = h; wideCv.style.width = room + 'px'; wideCv.style.height = Math.round(room * big.height / big.width) + 'px'; }
			const g = wideCv.getContext('2d'), k = w / big.width, X = (x) => (x + R.half[0]) * PX * k, Z = (z) => (z + R.half[1]) * PX * k, u = w / 520;   // (u: the size things are drawn at, by the map's own)
			g.drawImage(big, 0, 0, w, h); wayOn(g, X, Z, 3.2 * u);
			const label = (text, x, z, colour) => { g.font = '700 ' + Math.round(10.5 * u) + 'px sans-serif'; g.textAlign = x > w * 0.8 ? 'right' : 'left'; g.textBaseline = 'middle'; g.lineWidth = 3 * u; g.strokeStyle = 'rgba(13, 17, 23, 0.9)'; const tx = x + (g.textAlign === 'right' ? -7 : 7) * u; g.strokeText(text, tx, z); g.fillStyle = colour; g.fillText(text, tx, z); };
			for (const q of P.restaurants) { g.fillStyle = q.colour; g.strokeStyle = '#ffffff'; g.lineWidth = 1.5 * u; g.beginPath(); g.rect(X(q.door.x) - 4 * u, Z(q.door.z) - 4 * u, 8 * u, 8 * u); g.fill(); g.stroke(); label(q.name, X(q.door.x), Z(q.door.z), '#ffffff'); }
			if (AT_HOME) label('Home', X(P.home.door.x), Z(P.home.door.z), '#9fd0ff');
			for (const s of shops) label(s.title, X(s.door.x), Z(s.door.z), '#f0d9a8');
			for (const a of artists) { if (!waiting(a)) continue; g.fillStyle = '#ff7ac8'; g.strokeStyle = '#0d1117'; g.lineWidth = 1.5 * u; g.beginPath(); g.arc(X(a.door.x), Z(a.door.z), 5 * u, 0, 7); g.fill(); g.stroke(); label(a.name, X(a.door.x), Z(a.door.z), '#ffc4e6'); }   // a friend with songs still to record: a pink dot
			for (const o of dealsNow.open) { if (!o.on) continue; const q = O.people.find((x) => x.id === o.who); if (!q) continue; g.strokeStyle = '#c38bff'; g.lineWidth = 2.5 * u; g.beginPath(); g.arc(X(q.door.x), Z(q.door.z), 7 * u, 0, 7); g.stroke(); label(q.first + ': ' + sayOrder(o), X(q.door.x), Z(q.door.z), '#e2c9ff'); }   // a deal that is on: a purple ring at their door
			for (const q of gates) label(q.name, X(q.out.x), Z(q.out.z), q.open ? '#8dffb5' : '#c3c9d1');
			// the order in hand: where the bag is to go (a ring), and where to go now (the green dot, as on the corner map)
			const n = O.now, pulse = 1 + 0.25 * Math.sin(performance.now() / 180);
			if (n && !n.got && n.to.b >= 0) { g.strokeStyle = '#39ff88'; g.lineWidth = 2.5 * u; g.beginPath(); g.arc(X(n.to.door.x), Z(n.to.door.z), 7 * u, 0, 7); g.stroke(); if (n.to.who) label(n.to.who.name, X(n.to.door.x), Z(n.to.door.z), '#8dffb5'); }
			if (mark) { g.fillStyle = '#39ff88'; g.strokeStyle = '#0d1117'; g.lineWidth = 2 * u; g.beginPath(); g.arc(X(mark.x), Z(mark.z), 7 * u * pulse, 0, 7); g.fill(); g.stroke(); if (n && n.got && n.to.who) label(n.to.who.name, X(mark.x), Z(mark.z), '#8dffb5'); }
			for (const o of others) { g.fillStyle = '#7fe3ff'; g.strokeStyle = '#0d1117'; g.lineWidth = 2 * u; g.beginPath(); g.arc(X(o.x), Z(o.z), 6 * u, 0, 7); g.fill(); g.stroke(); }
			g.save(); g.translate(X(p.x), Z(p.z)); g.rotate(-yaw); g.fillStyle = '#ffffff'; g.strokeStyle = '#0d1117'; g.lineWidth = 2 * u; g.beginPath(); g.moveTo(0, 11 * u); g.lineTo(7.5 * u, -8 * u); g.lineTo(-7.5 * u, -8 * u); g.closePath(); g.fill(); g.stroke(); g.restore();
		}
		const credit = document.getElementById('b3-credit'); if (credit) credit.textContent = R.source.split('.')[0] + '.';

		if (trip) setTimeout(() => pop(HERE.hello, 3200), 700);
		// a kept day that was already over: its screen again (what was bought on it was not kept: nothing is until Sleep)
		const resumed = !!stay && (O.done > 0 || O.cancelled > 0 || !!O.now || O.called || O.fines > 0 || O.clock > 600);
		if (stay && stay.carried.home && O.called && !O.now && MOODS.includes(stay.carried.home.mood)) { O.over = true; endDay({ mood: stay.carried.home.mood }); }
		else if (resumed) setTimeout(() => pop('Day ' + save.day + ', where you left it', 3200), 700);
		let street = '', sinceStreet = 0;
		return {
			start, fog: [160, 520],
			dark: () => eveLit,   // (shell.js: the car that is driven puts its own lamps on by this)
			target: () => (watch ? (watch.view && watch.view.mark) || null : O.target()), task: () => (watch ? (watch.view ? watch.view.task : WATCH + ': ' + (WATCH_SAYS[watch.status] || 'looking for them')) : O.task()), done: () => O.done,
			near: (who) => { if (watch) return ''; const o = O.near(who); if (o) return o; if (boxBy(who)) return 'Pick up the box'; if (atHomeDoor(who)) return 'Grow room'; const s = shopBy(who); if (s) return 'Talk to ' + s.who; const f = artistBy(who); if (f) return 'Talk to ' + f.name; const k = doorBy(who); return k ? 'Knock: ' + k.first : ''; },
			eye: () => walkAt,   // (a watcher looks over the walking player's shoulder, not at the car they left)
			act(who) {
				if (watch) return '';
				const got = O.act(who);
				if (!got) { if (boxBy(who)) { emptyBox(); return ''; } if (atHomeDoor(who)) { growRoom.open(); return ''; } const s = shopBy(who); if (s) { talkTo(s); return ''; } const f = artistBy(who); if (f) { talkBox.open(friendTree(f.name, friendCtx), {}); return ''; } const k = doorBy(who); if (k) knock(k); return ''; }
				if (got.k === 'picked') return 'Picked up at ' + got.from;
				if (got.k === 'home') { endDay(got); return 'Home'; }
				pay(got.pay);
				// (who it was, what they thought of it, and how they feel about him now)
				const tipped = (got.tip || 0) + (got.gift || 0), felt = got.who ? '  ' + got.who.split(' ')[0] + ' is ' + moodOf(got.happy).toLowerCase() + (got.happy > got.was ? ' ▲' : got.happy < got.was ? ' ▼' : '') : '';
				return got.rating + '!  ' + '★'.repeat(got.stars) + '  +$' + got.pay.toFixed(2) + (tipped ? ' (tip $' + tipped.toFixed(2) + ')' : '') + felt;
			},
			action(action, info) { if (watch) return true; if (coopMode && coopMode.modal()) return coopMode.action(action); if (dayOpen()) return dayAction(action, info); if (mapOpen()) { if (['cancel', 'prev', 'confirm', 'menu', 'next'].includes(action) && !(info && info.repeat)) closeMap(); return true; } if (boothBox.isOpen()) return boothBox.action(action, info); if (music.isOpen()) return music.action(action, info); if (msgs.isOpen()) return msgs.action(action, info); if (opsBox.isOpen()) return opsBox.action(action, info); if (storeBox.isOpen()) return storeBox.action(action, info); if (lockerBox.isOpen()) return lockerBox.action(action, info); if (growRoom.isOpen()) return growRoom.action(action, info); if (talkBox.isOpen()) return talkBox.action(action, info); if (pack.isOpen()) return pack.action(action, info); if (phone.isOpen()) return phone.action(action, info); if (action === 'prev') { if (!(info && info.repeat)) openMap(); return true; } if (action === 'next') { if (!(info && info.repeat)) phone.open(); return true; } return false; },
			modal: () => !!watch || mapOpen() || music.isOpen() || boothBox.isOpen() || msgs.isOpen() || opsBox.isOpen() || storeBox.isOpen() || lockerBox.isOpen() || growRoom.isOpen() || talkBox.isOpen() || pack.isOpen() || phone.isOpen() || dayOpen() || (!!coopMode && coopMode.modal()),
			style: (what, dollars) => O.tip(dollars),   // (a jump or a drift counts only with the bag in the car)
			tick(car, input, onFoot) {
				if (leaving) return;
				if (!watch) {
					atWater(car, onFoot); growTick(growNow, 1); if (opsTick++ % 120 === 119) opsWork(); boothBox.tick(); radio.drive(!onFoot && !boothBox.isOpen(), document.hidden);
					for (const e of dealTick(dealsNow, roster(), rankOf(save.xp).step, dealR, 1, REGION)) {
						const p = roster().find((q) => q.id === e.order.who), first = p ? p.first : 'Someone';
						if (e.k === 'text') { pop('Text from ' + first + (e.order.away && p && REGIONS[p.region] ? ' in ' + REGIONS[p.region].name : '') + ': ' + sayOrder(e.order), 3200); sfx.play('button', 1.5, 0.6); }
						else if (e.order.on) { if (p) feels(p, DEAL.HAPPY.gone); pop(first + ' gave up waiting ▼', 2800); sfx.play('cancel'); }
					}
				}
				if (watch) { watchTick(car); return; }
				myCar = car; if (stayTick++ % STAY.EVERY === STAY.EVERY - 1) keepStay();
				{ const q = car.body.translation(); byBoot = !onFoot || Math.hypot(onFoot.x - q.x, onFoot.z - q.z) < 4.5; }
				{ const q = car.body.translation(); trail.tick(q.x, q.z, car.heading()); onFootNow = onFoot ? [Math.round(onFoot.x * 100) / 100, Math.round(onFoot.z * 100) / 100, Math.round(onFoot.yaw * 100) / 100] : null; }
				// (on foot, the traffic brakes for Beeps, and for the car he left parked; only the car can crash into them)
				const p = car.body.translation(), v = car.body.linvel();
				atCoop(car, p, v, onFoot);   // (first: the traffic brakes for the other players' vehicles too)
				if (onFoot) T.step({ x: onFoot.x, z: onFoot.z }, [{ x: p.x, z: p.z }, ...others]); else T.step({ x: p.x, z: p.z, vx: v.x, vz: v.z }, others);
				here = onFoot ? { x: onFoot.x, z: onFoot.z } : { x: p.x, z: p.z };
				atSky(); O.tick(here);
				for (const e of O.events) {
					if (e.k === 'offer') { if (!O.now && !phone.isOpen()) pop('New order on your phone', 1300, true); sfx.play('button', 1.5, 0.6); }
					else if (e.k === 'text') { pop(e.text, 4200); sfx.play('button', 1.5, 0.6); }
					else if (e.k === 'cancelled') { pay(-e.cost); pop((e.got ? 'Cancelled! You eat it  -$' + e.cost.toFixed(2) : 'Too slow: order cancelled') + (e.felt ? '  ' + e.felt.who.split(' ')[0] + ' is ' + moodOf(e.felt.happy).toLowerCase() + ' ▼' : '')); sfx.play('cancel'); }
				}
				if (!onFoot) { nearMisses(p, v); atGates(p); atHoles(car, p, v); }
				atLaw(p, v, onFoot);
				W.step(onFoot ? { x: onFoot.x, z: onFoot.z } : { x: p.x, z: p.z, vx: v.x, vz: v.z });
				for (const e of W.events) if (e.k === 'leap') pop(SHOUTS[e.id % SHOUTS.length]);   // nobody is hurt: they jump clear and shout
				for (const e of T.events) if (e.k === 'crash') { const lost = O.spill(); pop('Crash!' + (lost ? '  Tip spilled  -$' + lost.toFixed(2) : '')); }   // (a crash costs the tip on the bag, nothing more)
			},
			frame(p0, car) { const p = walkAt ? { ...p0, x: walkAt.x, z: walkAt.z } : p0; mark = watch ? (watch.view && watch.view.mark) || null : O.target(); showOrder(performance.now() / 1000); drawWay(p); drawSky(p, performance.now() / 1000); drawSplash(performance.now() / 1000); phone.frame(); pack.frame(); growRoom.frame(); msgs.frame(); opsBox.frame(); storeBox.frame(); lockerBox.frame(); for (const f of storeFigs) { const on = Math.hypot(p.x - f.x, p.z - f.z) < 160; if (f.fig.visible !== on) { f.fig.visible = on; if (f.name) f.name.visible = on; } } if (crate.visible !== (AT_HOME && kit.box.length > 0)) crate.visible = AT_HOME && kit.box.length > 0; boothBox.frame(); music.frame(); drawArtists(p); blobs.begin(); drawTraffic(); drawPeds(); drawOthers(performance.now() / 1000); fleet.end(); carGlow.end(); carPool.end(); drawOwnShadow(p0, car); blobs.end(); drawMap(p, car.heading()); if (mapOpen()) drawWide(p, car.heading()); },
			label(p) { if (sinceStreet-- <= 0) { sinceStreet = 12; street = streetAt(R, p.x, p.z, 16); } return street || R.name; },
			hook: { region: REGION, businesses: () => ({ list: biz, mesh: bizMesh }), wallet: () => Stars.stars(), starPay: () => starPay, cloud: () => cloud, resumed, keepStay, stayKept: () => stayKept, eye: () => (walkAt ? { ...walkAt } : null), watching: () => (watch ? { who: WATCH, status: watch.status, heard: watch.heard, ahead: watch.pb.ahead, view: watch.view } : null), watchers: () => (publisher ? publisher.watchers : 0), trail: () => trail.view(), coop: () => coopMode, others: () => others.map((o) => ({ ...o })), othersDrawn: () => ({ bodies: drawnOthers.bodies, cabs: drawnOthers.cabs, figures: oLegs.count, tags: [...oTags.values()].filter((t) => t.visible).length, solid: oSolid.size }), people: () => O.people, happy: () => ({ ...O.happy }), customer: () => ({ shown: customer.visible, who: figure.who, parts: figure.parts, look: figure.group.userData.look, meshes: figure.group.children.length }), bigMap: { open: openMap, close: closeMap, isOpen: mapOpen, canvas: wideCv }, scenery: () => ({ planted, town: built, ground: flats, fleet, blobs, sky: heaven }), songs: () => ({ got: [...gotSongs()], recorded: songsGot.slice(), crew: crew.slice(), next: nextFor(CAT, gotSongs(), crew), all: CAT.all.length, starters: CAT.starters.map((s) => s.title), artists: artists.map((a) => ({ name: a.name, door: { ...a.door }, shown: artistFigs.get(a.name).group.visible, left: leftWith(CAT, gotSongs(), a.name) })) }), musicList: music, radio, radioEl, booth: boothBox, cut: () => gotSongs().size - CAT.starters.length, deals: (set) => { if (set !== undefined) dealsNow = readDeals(set); return JSON.parse(JSON.stringify(dealsNow)); }, dealsOn: (n) => dealTick(dealsNow, O.people, rankOf(save.xp).step, dealR, n), made: () => made, sold: () => sold, ops: () => opsNow, opsBox, locker: lockerBox, lockerSync: (v) => lockerSync(v), lockerNet, parcels: () => ({ send: kit.send.map((s) => ({ ...s })), posted: { id: kit.posted.id, hold: kit.posted.hold.map((s) => ({ ...s })) }, took: kit.took.slice() }), store: storeBox, storeBuy: (id) => storeBuy({ id }), box: () => ({ hold: kit.box.map((s) => ({ ...s })), shown: crate.visible, at: { x: crate.position.x, z: crate.position.z } }), emptyBox: () => emptyBox(), bought: () => bought.slice(), opsClock: (fn) => { opsClock = fn; }, opsWork: () => opsWork(), opsBuzz: (what) => opsBuzz(what), knock: (id) => { const p = O.people.find((q) => q.id === id); return p ? knock(p) : false; }, messages: msgs, grow: (set) => { if (set !== undefined) growNow = readGrow(set); return JSON.parse(JSON.stringify(growNow)); }, growOn: (n) => { growTick(growNow, n); }, growRoom, shops: shops.map((s) => ({ id: s.id, kind: s.kind || s.id, who: s.who, title: s.title, b: s.b, door: { ...s.door } })), talkBox, talkTo: (id) => talkTo(shops.find((s) => s.id === id)), purse: wallet, spent: () => spent, backpack: pack, kit: () => ({ ...kit.out(), byBoot }), give: (id, n = 1, where = 'inv') => { const got = addTo(kit[where], where === 'inv' ? INV.SLOTS : INV.BOOT, id, n); kit[where] = got.hold; keepStay(); return n - got.left; }, gps: () => ({ turn: turn ? { ...turn } : null, says: turnSaid, way: way ? { len: way.len, pts: way.pts.map((q) => q.slice()) } : null, made: gps.made(), strip: wayStrip.visible ? wayGeo.drawRange.count / 6 : 0 }), water: () => ({ sinking: !!sink, dunked, dry: { ...dry }, splash: splash.visible, wet: (x, z) => river.wet(x, z), dist: (x, z) => river.dist(x, z), edge: (x, z) => river.edge(x, z) }), evening: (set) => { if (set !== undefined) eveSet = set; return { eve, lit: eveLit, set: eveSet, windows: built.material.emissive.r, lamps: built.heads.length, lampsOn: lampGlow.points.visible, pools: lampPool.mesh.visible ? lampPool.mesh.count : 0, carLamps: carGlow.points.visible ? carGlow.count() : 0, sun: lights.filter((q) => q.l.isDirectionalLight).map((q) => q.l.intensity / q.base)[0] }; }, calm() { calmed = true; L.off = true; skyPlan = NO_SKY; hush = true; }, law: L, cameras, cruiser, sky: () => ({ ...sky }), skyPlan: () => skyPlan, fines: () => finesToday, look: () => ({ near: scene.fog.near, far: scene.fog.far, tint: '#' + scene.fog.color.getHexString(), dim: look.dim, rain: rain.visible, snow: snow.visible, lights: lights.map((q) => q.l.intensity / q.base) }), gates, holes, potholesHit: () => potholesHit, leaving: () => leaving, cameBy: trip ? trip.from : null, roads: R, plan, colliders, traffic: T, peds: W, places: P, orders: O, phone, maggie, save: () => ({ ...save }), cash: () => cash, dayOpen, shop: () => shopFor(pending || save).map((r) => ({ id: r.item.id, state: r.state })), shopDo, pending: () => (pending ? { ...pending } : null), doorOf, nearest: (x, z, max) => nearest(R, x, z, max), street: () => street, mapCanvas: () => big },
		};
	},
});
