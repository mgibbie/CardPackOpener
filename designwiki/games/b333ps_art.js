// b333ps_art.js — the pictures of the b333ps simulator's wiki pages (./b333ps.js). The game has not one picture file:
// its towns, cars and people are built from shapes as it runs (/b333ps/js/). So every picture of those here is the
// game's own model, stood on a piece of ground and drawn once by one hidden view, then laid on a canvas of its own.
// The maps are drawn as the game's own corner map is. What the game only ever names in words (the things he carries,
// the strains, what is in a bag) has a picture drawn for this wiki, in the second half of this file.
import * as THREE from '/battlecards/vendor/three.module.min.js';
import { buildTown } from '/b333ps/js/scenery.js';
import { MODELS } from '/b333ps/js/landmarks.js';
import { buildOwnCar, G as ROAD } from '/b333ps/js/owncar.js';
import { VEHICLES } from '/b333ps/js/garage.js';
import { TUNE } from '/b333ps/js/car.js';
import { makePerson } from '/b333ps/js/person.js';
import { makeBeeps } from '/b333ps/js/beeps.js';
import { makeMaggie } from '/b333ps/js/maggie.js';
import { signAt } from '/b333ps/js/fronts.js';
import { paintSign, drawMark } from '/b333ps/js/marks.js';
import { CITY, planCity } from '/b333ps/js/citymap.js';
import { loadRoads } from '/b333ps/js/roads.js';
import { REGIONS, gatesOf } from '/b333ps/js/regions.js';
import { planPlaces, doorOf } from '/b333ps/js/orders.js';
import { roster, settle } from '/b333ps/js/people.js';
import { planShops, planStores } from '/b333ps/js/shops.js';
import { catalogue, planArtists } from '/b333ps/js/songs.js';
import { planCameras } from '/b333ps/js/law.js';
import { SKY, CLEAR } from '/b333ps/js/sky.js';
import { BOOTH } from '/b333ps/js/booth.js';
import { sizeOf, SHOPS } from '/b333ps/js/homes.js';

const { PIECES } = BOOTH, F = Object.freeze, W = 560, H = 330, SKYBLUE = '#8fd3ff';

// ---------------------------------------------------------------- a canvas drawn when it comes near the window
const SOON = 'IntersectionObserver' in window ? new IntersectionObserver((all) => { for (const e of all) if (e.isIntersecting) { SOON.unobserve(e.target); e.target.__draw(); } }, { rootMargin: '500px' }) : null;
let ATONCE = false;
/** Whatever f draws is drawn at once, not when it is scrolled to (a search result wants the picture itself). */
export function drawNow(f) { ATONCE = true; try { return f(); } finally { ATONCE = false; } }
function cv(w, h, cls, label, draw, now) {
  const el = document.createElement('canvas'); el.width = w; el.height = h; el.className = 'gw-cv ' + cls;
  el.setAttribute('role', 'img'); el.setAttribute('aria-label', label);
  el.__draw = () => { el.__draw = () => {}; draw(el.getContext('2d')); el.dataset.drawn = '1'; };
  if (now || ATONCE || !SOON) el.__draw(); else SOON.observe(el);
  return el;
}
export const ready = () => Promise.resolve();

// ---------------------------------------------------------------- the hidden view
let view = null, noView = null;   // (a browser without 3D is asked once, and every model is then a card with its name)
function theView() {
  if (view) return view;
  if (noView) throw noView;
  let r;
  try { r = new THREE.WebGLRenderer({ antialias: true, stencil: true, powerPreference: 'low-power' }); } catch (e) { noView = e; throw e; }
  r.setPixelRatio(1); r.setSize(W, H, false);
  return (view = r);
}
/** The front of anything is at -z: the eye stands there, turned `turn` round it and `up` above it (radians), as far off as it takes to see all of `box`. */
function eyeOn(box, turn, up, aspect, room) {
  const cam = new THREE.PerspectiveCamera(30, aspect, 0.1, 4000), mid = box.getCenter(new THREE.Vector3());
  const back = new THREE.Vector3(Math.sin(turn) * Math.cos(up), Math.sin(up), -Math.cos(turn) * Math.cos(up));   // from the thing to the eye
  const right = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), back).normalize(), over = new THREE.Vector3().crossVectors(back, right);
  const tv = Math.tan(15 * Math.PI / 180) * room, th = tv * aspect, p = new THREE.Vector3(); let far = 0;
  for (let i = 0; i < 8; i++) { p.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).sub(mid); far = Math.max(far, p.dot(back) + Math.abs(p.dot(right)) / th, p.dot(back) + Math.abs(p.dot(over)) / tv); }
  cam.position.copy(mid).addScaledVector(back, far); cam.lookAt(mid); cam.userData.far = far;
  return cam;
}
const flatMat = (c) => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
function lights(scene, sky = 1) {
  scene.add(new THREE.HemisphereLight('#ffffff', '#6b7a5a', 1.15 * sky));
  const sun = new THREE.DirectionalLight('#fff3d6', 1.5 * sky); sun.position.set(...SUN); scene.add(sun);
}
const SUN = [-60, 120, -70];   // (the light comes over the eye's left shoulder, so that the front of a thing is lit)
function patch(scene, x, z, w, d, y, colour) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshLambertMaterial({ color: colour })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); scene.add(m); return m; }
function clear(scene) {
  scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); for (const m of [].concat(o.material || [])) { for (const k of ['map', 'emissiveMap']) if (m[k]) m[k].dispose(); m.dispose(); } });
}
/** Draws a scene on canvas c. */
function shoot(c, scene, cam, w = W, h = H) {
  const r = theView(); r.setSize(w, h, false); r.render(scene, cam); c.drawImage(r.domElement, 0, 0, c.canvas.width, c.canvas.height); clear(scene);
}
// The last pictures drawn are kept: a page and its neighbours show the same few things again. (40 of them are 30 MB at most.)
const KEEP = 40, kept = new Map(), ids = new WeakMap(); let nextId = 1;
const idOf = (o) => { if (!ids.has(o)) ids.set(o, nextId++); return ids.get(o); };
function once(key, c, draw) {
  let el = kept.get(key);
  if (el) { kept.delete(key); kept.set(key, el); c.drawImage(el, 0, 0); return; }
  draw(c);
  el = document.createElement('canvas'); el.width = c.canvas.width; el.height = c.canvas.height; el.getContext('2d').drawImage(c.canvas, 0, 0);
  kept.set(key, el); if (kept.size > KEEP) kept.delete(kept.keys().next().value);
}
/** The things whose model could not be drawn (the test wants none). */
export const FLAT = [];
/** A 3D picture; where the browser has no 3D, a plain card with the name on it. key: what it is a picture of, and how. */
const solid = (label, cls, draw, now, key) => cv(W, H, cls, label, (c) => { try { if (key) once(key, c, draw); else draw(c); } catch (e) { FLAT.push(label); c.fillStyle = '#26303a'; c.fillRect(0, 0, W, H); c.fillStyle = '#f5f0d7'; c.font = 'bold 30px sans-serif'; c.textAlign = 'center'; c.fillText(label, W / 2, H / 2, W - 40); } }, now);

// ---------------------------------------------------------------- the town's colours (as city.js has them)
const SHOP = ['#a8553f', '#8c4a3a', '#b9a58a', '#7d8794', '#c7b7a0', '#9b6b4f'], DECKER = ['#e6d9a8', '#b9d1c4', '#d9b7a8', '#a8bcd9', '#e2e0d6', '#c9d6a3'], AWNING = ['#b03a2e', '#2e6fb0', '#3d8f5a', '#d9a53a', '#7a4a8a', '#c96a2a', '#e8e4da', '#2f3640'];
const LAND = { mill: '#9a4b35', hall: '#c9c2b0', stadium: '#6f8f6a', library: '#b08a5a', hospital: '#dfe5ea', station: '#8fa3b8', armory: '#8a4a3a', school: '#b5825a', diner: '#7a1f2b', brewery: '#5e6a73', capitol: '#eef0ee', tower: '#c9b98f', mall: '#b9a58a', college: '#8c4a3a', bug: '#d8d2c4' };
const lookOf = (eat) => ({
  style: () => eat || null, body: (b) => LAND[b.kind] || (b.kind === 'shop' ? SHOP : DECKER)[b.tone % 6], front: (b) => (b.kind === 'decker' ? '#f4f1e8' : '#2c3644'), roof: (b) => (b.kind === 'decker' ? (b.tone % 2 ? '#5b5f66' : '#6b4f43') : b.name ? '#4d3a33' : '#3b3f46'),
  wall: (w) => (w.kind === 'rail' ? '#d8dce2' : '#8b8f86'), door: (b) => (eat ? null : b.kind === 'decker' ? ['#5a3a28', '#3d4a5c', '#6b2f2a', '#2f4a3a'][b.tone % 4] : b.kind === 'shop' ? '#9fb7c9' : '#4a4038'), awning: (b) => AWNING[(b.tone * 5) % 8],
});
function town(scene, o, eat) {
  const T = buildTown(THREE, { half: [400, 400], n: 1, floor: CITY.FLOOR, sun: { x: SUN[0], y: SUN[1], z: SUN[2] }, look: lookOf(eat), buildings: [], ...o });
  scene.add(T.group); const box = new THREE.Box3();
  for (const q of T.squares) { q.solid.geometry.computeBoundingBox(); box.union(q.solid.geometry.boundingBox); }
  return box;
}
/** The ground a building stands on: grass, its pavement and its street; or the water and the road of a bridge. */
function lay(scene, b, box, kind, set) {
  const big = 900, front = Math.min(-b.hz, box.min.z) - 0.4;
  if (kind === 'bridge') {
    patch(scene, 0, 0, big * 2, big * 2, -0.12, '#86a06a');
    const span = b.span || Math.max(8, box.max.x - 6);
    patch(scene, 0, 0, span * 2, big * 2, -0.06, '#4b8fc4');
    if (b.road) patch(scene, 0, 0, big, b.road, 0.02, '#4a4f57');   // (the wiki lays the river flat: the road runs on over it)
    return;
  }
  patch(scene, 0, 0, big * 2, big * 2, -0.12, kind === 'sea' ? '#4b8fc4' : '#86a06a');
  if (kind === 'sea' || kind === 'field') return;
  if (set === 'water') { patch(scene, 0, front - 60, big * 2, 120, -0.05, '#4b8fc4'); return; }
  if (kind === 'monument') { const d = new THREE.Mesh(new THREE.CircleGeometry(Math.max(b.hx, b.hz) + 2.2, 28), new THREE.MeshLambertMaterial({ color: '#c3bfb4' })); d.rotation.x = -Math.PI / 2; d.position.y = 0.02; scene.add(d); return; }
  patch(scene, 0, front - 1.5, big, 3, 0.02, '#b9bcbf'); patch(scene, 0, front - 8, big, 10, 0, '#4a4f57'); patch(scene, 0, front - 8, big, 0.25, 0.03, '#f2c230'); patch(scene, 0, front - 14.5, big, 3, 0.02, '#b9bcbf');
}
const TREE = (x, z, s, tone) => ({ x, z, s, tone });
function stage(c, b, { eat, kind = b.kind, turn = 0.62, up = 0.24, room = 0.9, set, after, trees = true, sky = SKYBLUE } = {}) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(sky); lights(scene);
  const box = town(scene, { buildings: [b] }, eat), wide = Math.max(b.hx, 6);
  lay(scene, b, box, kind, set);
  if (trees && kind !== 'bridge' && kind !== 'sea' && set !== 'water') town(scene, { trees: [TREE(-wide - 6, b.hz + 4, 1.1, 0), TREE(wide + 7, b.hz + 7, 1.3, 1), TREE(-wide - 17, b.hz + 14, 1.4, 2), TREE(wide + 19, b.hz + 2, 1, 3), TREE(wide * 0.4, b.hz + 16, 1.4, 4)] });
  if (after) after(scene, box);
  const cam = eyeOn(box, turn, up, W / H, room);
  scene.fog = new THREE.Fog(sky, cam.userData.far * 2.2, cam.userData.far * 6 + 160);
  shoot(c, scene, cam);
}

// ---------------------------------------------------------------- landmarks, houses, restaurants
/** Where the eye has to stand for the few that are not best seen from their front corner. */
const EYE = { bigbluebug: { turn: -0.8, up: 0.2 }, washingtonbridge: { up: 0.34, kind: 'bridge' }, hendersonbridge: { up: 0.34, kind: 'bridge' }, waterfire: { kind: 'bridge' }, pilings: { kind: 'sea' }, bridgeworks: { kind: 'sea' }, crookviaduct: { kind: 'field' }, overlook: { kind: 'field' }, forthill: { kind: 'field' }, oldtrack: { kind: 'field' }, redbridge: { kind: 'field' }, witherbybase: { kind: 'field' }, kentheightstanks: { kind: 'field' }, radiomast: { kind: 'field' }, vetsamphi: { kind: 'field' }, antramgray: { kind: 'land' } };
/** A landmark as the town has it. at: { model, name, kind, tone, hx, hy, hz, span?, road? } */
export const landmark = (q, now) => solid(q.name, 'gw-scn', (c) => stage(c, { ...q, x: 0, z: 0, yaw: 0 }, { up: q.kind === 'bridge' ? 0.3 : 0.24, ...EYE[q.model] }), now, 'landmark ' + idOf(q));
export const HOUSE = F({ decker: 'Triple-decker', two: 'Two-family', cottage: 'Cottage', bungalow: 'Bungalow', cape: 'Cape', ranch: 'Ranch', colonial: 'Colonial', victorian: 'Victorian', brick: 'Brick house', block: 'Shop with flats above', strip: 'Plaza', office: 'Office', loft: 'Loft' });
/** An ordinary building, by its style (homes.js). */
export const house = (style, label, now, tone = 3) => solid(label, 'gw-scn', (c) => {
  const seq = [0.5, 0.4, 0.6, 0.5, 0.3, 0.7]; let i = 0; const { wide, deep, floors } = sizeOf(style, () => seq[i++ % seq.length], {}), shop = SHOPS.includes(style);
  stage(c, { x: 0, z: 0, yaw: 0, kind: shop ? 'shop' : 'decker', tone, style, hx: wide / 2, hy: floors * CITY.FLOOR / 2 + (shop ? 0.4 : 0), hz: deep / 2 });
}, now, ['house', style, tone].join(' '));
/** A place to order from: its building, its board and its door (city.js). */
const EATBOX = { diner: { hx: 6.5, hy: 2.4, hz: 3.4 }, mill: { hx: 9, hy: 5, hz: 6 }, front: { hx: 5, hy: 5, hz: 5.5 } };
export const eatery = (q, now, only) => (only ? board(q, now) : solid(q.name, 'gw-scn', (c) => {
  const L = q.look || null, b = { x: 0, z: 0, yaw: 0, kind: 'shop', tone: 2, name: q.name, ...(EATBOX[L && L.form] || { hx: 6, hy: 3.2, hz: 5 }) };
  stage(c, b, { eat: L, turn: 0.5, up: 0.16, after: (scene) => {
    const w = Math.min(b.hx * 1.9, 11), at = signAt(L, b), k = 96 / 512 * 1.15, sh = Math.min(w * k, L ? at.tall || 1.05 : 9), sw = L ? sh / k : w;
    const el = document.createElement('canvas'); el.width = 512; el.height = 96; paintSign(el.getContext('2d'), 512, 96, q.name, L); const tex = new THREE.CanvasTexture(el); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), new THREE.MeshBasicMaterial({ map: tex })); sign.position.set(0, at.up, -(b.hz + at.out)); sign.rotation.y = Math.PI; scene.add(sign);
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.1, 0.12), flatMat('#f4e9c8')); door.position.set(0, 1.05, -(b.hz + 0.3)); scene.add(door);
  } });
}, now, 'eatery ' + idOf(q)));
/** Its board alone. */
const board = (q, now) => cv(512, 96, 'gw-b3-board', q.name + ' board', (c) => paintSign(c, 512, 96, q.name, q.look), now);
export const mark = (id, label, look) => cv(120, 120, 'gw-b3-ic', label, (c) => { c.fillStyle = (look && look.sign) || '#26303a'; c.fillRect(0, 0, 120, 120); drawMark(c, id, 60, 60, 70, look); });

// ---------------------------------------------------------------- what he drives (as shell.js builds it), and who is on it
function ride(v) {
  const look = v.look, T = { ...TUNE, ...v.tune }, g = new THREE.Group(), body = flatMat(look.colour), dark = flatMat('#1c2430'), bag = flatMat('#2ecc71');
  const add = (w, h, d, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); g.add(m); };
  if (look.kind === 'board') { add(0.5, 0.05, 1.2, body, 0, 0, 0); for (const s of [1, -1]) add(0.42, 0.04, 0.1, dark, 0, -0.05, s * T.base); }
  else if (look.kind === 'bike') { add(0.07, 0.07, 1.25, body, 0, 0, 0); add(0.07, 0.5, 0.07, body, 0, 0.12, -0.3); add(0.22, 0.07, 0.34, dark, 0, 0.3, -0.32); add(0.07, 0.75, 0.07, body, 0, 0.18, T.base - 0.05); add(0.6, 0.06, 0.06, dark, 0, 0.55, T.base - 0.05); add(0.4, 0.34, 0.34, bag, 0, 0.2, -T.base - 0.05); }
  else if (look.kind === 'moped') { add(0.42, 0.3, 1.25, body, 0, -0.15, 0); add(0.4, 0.14, 0.6, dark, 0, 0.14, -0.32); add(0.46, 0.8, 0.1, body, 0, 0.2, T.base - 0.1); add(0.62, 0.06, 0.06, dark, 0, 0.62, T.base - 0.12); add(0.2, 0.14, 0.06, new THREE.MeshBasicMaterial({ color: '#fff7c2' }), 0, 0.42, T.base - 0.04); add(0.46, 0.4, 0.4, bag, 0, 0.3, -T.base - 0.1); }
  else for (const m of buildOwnCar(THREE, { ...look, base: T.base }).meshes) g.add(m);
  const car = look.kind === 'car', drop = car ? ROAD : -(T.radius + (look.kind === 'board' ? 0.09 : look.kind === 'bike' ? 0.18 : 0.34)), geo = new THREE.CylinderGeometry(1, 1, 0.3, 14).rotateZ(Math.PI / 2);
  for (const z of [T.base, -T.base]) for (const x of look.two ? [0] : [-T.track, T.track]) {
    const m = new THREE.Mesh(geo, flatMat('#15181d')); if (car) m.add(new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.33, 10).rotateZ(Math.PI / 2), flatMat('#aeb4bb')));
    m.position.set(x, drop + T.radius, z); m.scale.set(look.wheelW || 1, T.radius, T.radius); g.add(m);
  }
  if (look.seat != null) { const who = makeBeeps(THREE); who.group.position.set(0, look.seat, look.back || 0); who.pose(look.pose || 'stand', 0.4); g.add(who.group); }
  g.position.y = -drop;
  return g;
}
const BOX = (g) => { g.updateMatrixWorld(true); return new THREE.Box3().setFromObject(g); };
/** What he drives, on a street. spin: which side of it is seen. */
export const vehicle = (v, now, spin = 2.45) => solid(v.name, 'gw-scn', (c) => {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(SKYBLUE); lights(scene, 1.05);
  const pivot = new THREE.Group(); pivot.add(ride(v)); pivot.rotation.y = spin; scene.add(pivot);
  patch(scene, 0, 0, 900, 900, 0, '#565c65'); patch(scene, 0, 5.2, 900, 3, 0.02, '#b9bcbf'); patch(scene, 0, 306.7, 900, 600, 0.03, '#86a06a');
  const cam = eyeOn(BOX(pivot), 0, 0.22, W / H, v.look.kind === 'car' ? 0.86 : 0.8); scene.fog = new THREE.Fog(SKYBLUE, 30, 260); shoot(c, scene, cam);
}, now, 'vehicle ' + idOf(v) + ' ' + spin);
/** All of them in a row. */
export const garage = (label, now) => solid(label, 'gw-scn', (c) => {
  const scene = new THREE.Scene(), all = new THREE.Group(); scene.background = new THREE.Color(SKYBLUE); lights(scene, 1.05); let x = 0;
  for (const v of VEHICLES) { const g = ride(v), w = v.look.kind === 'car' ? 2.5 : 1.3; g.position.x = x + w / 2; g.rotation.y = Math.PI; x += w; all.add(g); }
  all.position.x = -x / 2; scene.add(all); patch(scene, 0, 0, 900, 900, 0, '#565c65'); patch(scene, 0, 306.7, 900, 600, 0.03, '#86a06a');
  const cam = eyeOn(BOX(all), 0.06, 0.42, W / H, 0.96); scene.fog = new THREE.Fog(SKYBLUE, 40, 300); shoot(c, scene, cam);
}, now, 'garage');

// ---------------------------------------------------------------- people
const figure = (q) => (q.who === 'beeps' || q.who === 'maggie' ? (q.who === 'beeps' ? makeBeeps : makeMaggie)(THREE) : makePerson(THREE, q.look, q.sex));
/** Somebody, seen from the front. q: { name, look, sex } or { who: 'beeps' | 'maggie' }; wave: with a hand up. */
export const person = (q, now, { wave = false, turn = 0.42 } = {}) => cv(300, 330, 'gw-b3-who', q.name, (ctx) => {
  try { once(['person', idOf(q), wave, turn].join(' '), ctx, (c) => {
    const scene = new THREE.Scene(), g = figure(q); scene.background = new THREE.Color('#a9d4ea'); lights(scene, 1.02);
    if (g.pose) g.pose('stand', 0); else if (wave && g.wave) g.wave(0.35); else if (g.rest) g.rest();
    g.group.rotation.y = Math.PI + 0.02; scene.add(g.group);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(1.6, 32), new THREE.MeshLambertMaterial({ color: '#4a4f57' })); disc.rotation.x = -Math.PI / 2; disc.position.y = 0.005; scene.add(disc);
    const rim = new THREE.Mesh(new THREE.RingGeometry(1.52, 1.6, 40), new THREE.MeshLambertMaterial({ color: '#f5f0d7' })); rim.rotation.x = -Math.PI / 2; rim.position.y = 0.01; scene.add(rim);
    patch(scene, 0, 0, 400, 400, 0, '#7d9a68'); shoot(c, scene, eyeOn(BOX(g.group), turn, 0.1, 300 / 330, 0.9), 300, 330); if (g.dispose) g.dispose();
  }); } catch (e) { FLAT.push(q.name); ctx.fillStyle = q.look ? q.look.top : '#26303a'; ctx.fillRect(0, 0, 300, 330); }
}, now);
/** Several together. */
export const group = (list, label, now) => solid(label, 'gw-scn', (c) => {
  const scene = new THREE.Scene(), all = new THREE.Group(); scene.background = new THREE.Color('#a9d4ea'); lights(scene, 1.02);
  list.forEach((q, i) => { const g = figure(q); if (g.pose) g.pose('stand', 0); else if (i % 2 && g.wave) g.wave(0.35); else if (g.rest) g.rest(); g.group.position.x = (i - (list.length - 1) / 2) * 1.05; g.group.position.z = i % 2 ? 0.5 : 0; g.group.rotation.y = Math.PI; all.add(g.group); });
  scene.add(all); patch(scene, 0, 0, 400, 400, 0, '#7d9a68'); patch(scene, 0, 0, 400, 5, 0.01, '#b9bcbf'); shoot(c, scene, eyeOn(BOX(all), 0.12, 0.12, W / H, 0.86));
}, now, 'group ' + list.map((q) => q.who || q.name).join());

// ---------------------------------------------------------------- the three towns, and their maps
const ROADS = new Map(), TOWNS = new Map();
export const roads = (id) => { if (!ROADS.has(id)) ROADS.set(id, fetch('/b333ps/data/' + id + '.json').then((r) => r.json()).then(loadRoads)); return ROADS.get(id); };
export const SONGS = catalogue(await (await fetch('/b333ps/data/songs.json')).json());
/** Everything the game puts in a town, where it puts it: { R, plan, P, people, shops, artists, cameras, gates }. (Half a second's work: asked for once.) */
export const cityOf = (id) => {
  if (!TOWNS.has(id)) TOWNS.set(id, roads(id).then((R) => {
    const plan = planCity(R, 401, REGIONS[id].city), P = planPlaces(R, plan), people = settle(roster(), id, plan, P, doorOf), home = id === 'pawtucket', b = people.map((q) => q.b);
    const shops = home ? planShops(plan, P, b) : [], artists = home ? planArtists(SONGS, plan, P, [...b, ...shops.map((q) => q.b)]) : [];
    const stores = planStores(plan, P, [...b, ...shops.map((q) => q.b), ...artists.map((q) => q.b)], id, shops.map((q) => q.door));
    return { R, plan, P, people, shops: [...shops, ...stores], artists, home, cameras: planCameras(R, REGIONS[id].cameras, 91, [plan.start]), gates: gatesOf(R, id) };
  }));
  return TOWNS.get(id);
};
function drawRoads(c, R, k, ox, oz) {   // (as city.js draws the map in the corner)
  const X = (x) => (x - ox) * k, Z = (z) => (z - oz) * k;
  c.fillStyle = '#26303a'; c.fillRect(0, 0, c.canvas.width, c.canvas.height); c.lineCap = 'round'; c.lineJoin = 'round';
  const path = (pts) => { c.beginPath(); pts.forEach(([x, z], i) => (i ? c.lineTo(X(x), Z(z)) : c.moveTo(X(x), Z(z)))); };
  const line = (pts, w, col) => { c.strokeStyle = col; c.lineWidth = w; path(pts); c.stroke(); }, fill = (pts, col) => { c.fillStyle = col; path(pts); c.closePath(); c.fill(); };
  for (const q of R.greens) fill(q.pts, q.k === 'pitch' ? '#3f6b47' : q.k === 'wood' ? '#2c4a39' : '#34573f');
  for (const pts of R.ponds) fill(pts, '#3f86c9');
  for (const pts of R.paths) line(pts, Math.max(1, k * 1.2), '#6f7a6a');
  for (const l of R.rivers) for (let i = 1; i < l.length; i++) line([l[i - 1], l[i]], (l[i - 1][2] + l[i][2]) * k, '#3f86c9');
  c.setLineDash([5, 3]); for (const q of R.rails) line(q.pts, q.n === 2 ? 2.4 : 1.6, '#7d848b'); c.setLineDash([]);
  for (const e of [...R.edges].reverse()) line(e.pts, Math.max(1.5, e.w * k * 0.7), e.cls === 0 ? '#e8a23a' : e.cls === 1 ? '#f4d35e' : e.cls <= 3 ? '#f2f4f6' : '#aab2bb');
  return { X, Z };
}
const PIN = {
  dot: (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); },
  ring: (c, x, y, r) => { c.lineWidth = 7; c.strokeStyle = '#0d1117'; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); c.lineWidth = 4; c.strokeStyle = '#ff5d7a'; c.stroke(); },
  square: (c, x, y, r, col, edge = '#ffffff') => { c.fillStyle = col; c.strokeStyle = edge; c.lineWidth = 1.5; c.beginPath(); c.rect(x - r, y - r, r * 2, r * 2); c.fill(); c.stroke(); },
  diamond: (c, x, y, r, col) => { c.fillStyle = col; c.strokeStyle = '#0d1117'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r, y); c.lineTo(x, y + r); c.lineTo(x - r, y); c.closePath(); c.fill(); c.stroke(); },
};
/** A part of a town's map round (x, z), with that spot ringed. */
export const spot = (id, x, z, label, now) => cv(W, H, 'gw-scn gw-b3-spot', label, (c) => { roads(id).then((R) => { const k = 0.95, hw = W / k / 2, hh = H / k / 2, ox = Math.max(-R.half[0], Math.min(R.half[0] - hw * 2, x - hw)), oz = Math.max(-R.half[1], Math.min(R.half[1] - hh * 2, z - hh)), at = drawRoads(c, R, k, ox, oz); PIN.ring(c, at.X(x), at.Z(z), 15); c.canvas.dataset.map = '1'; }); }, now);
/** The whole map of a town. T: cityOf's, or left out for the roads alone; only: which marks ('names', 'eats', 'shops', 'cameras', 'gates', 'home'); rings: [[x, z], …]. */
export const map = (id, label, { only = null, rings = [], T = null, cls = 'gw-b3-map', k = 0.7 } = {}) => {
  const el = cv(980, 980, cls, label, (c) => { (T ? Promise.resolve(T) : only ? cityOf(id) : roads(id).then((R) => ({ R }))).then((t) => {
    const { R } = t; c.canvas.width = Math.ceil(R.half[0] * 2 * k); c.canvas.height = Math.ceil(R.half[1] * 2 * k); const { X, Z } = drawRoads(c, R, k, -R.half[0], -R.half[1]), on = (q) => only && only.includes(q);
    if (on('names')) for (const b of [...t.plan.buildings, ...t.plan.props]) if (b.name) PIN.dot(c, X(b.x), Z(b.z), 4.5, '#ff5d7a');
    if (on('eats')) for (const q of t.P.restaurants) PIN.square(c, X(q.door.x), Z(q.door.z), 5, q.colour);
    if (on('shops')) for (const q of t.shops) PIN.diamond(c, X(q.door.x), Z(q.door.z), 8, '#c9a15a');
    if (on('friends')) for (const q of t.artists) PIN.diamond(c, X(q.door.x), Z(q.door.z), 8, '#f06fc0');
    if (on('home') && t.home) { PIN.dot(c, X(t.P.home.door.x), Z(t.P.home.door.z), 9, '#ffffff'); PIN.dot(c, X(t.P.home.door.x), Z(t.P.home.door.z), 6.5, '#2e6fb0'); }
    if (on('cameras')) for (const q of t.cameras) PIN.square(c, X(q.x), Z(q.z), 5, '#f2c230', '#b03a2e');
    if (on('gates')) for (const q of t.gates) { PIN.dot(c, X(q.out.x), Z(q.out.z), 9, '#0d1117'); PIN.dot(c, X(q.out.x), Z(q.out.z), 7, '#39ff88'); }
    for (const [x, z] of rings) PIN.ring(c, X(x), Z(z), 14);
    c.canvas.dataset.map = '1';
  }); });
  return el;
};
export const pin = (kind, col) => cv(28, 28, 'gw-b3-pin', '', (c) => { if (kind === 'line') { c.strokeStyle = col; c.lineWidth = 6; c.beginPath(); c.moveTo(2, 14); c.lineTo(26, 14); c.stroke(); } else (kind === 'dot' ? PIN.dot : PIN[kind])(c, 14, 14, 9, col); });

// ---------------------------------------------------------------- the weather, the law, the studio
const STREET = { x: 0, z: 0, yaw: 0, kind: 'decker', tone: 1, style: 'decker', hx: 5, hy: 5, hz: 7 };
/** One street in each weather, coloured and dimmed as sky.js says. key: 'clear' | 'rain' | 'fog' | 'snow'. */
export const weather = (key, label, now) => solid(label, 'gw-scn', (c) => {
  const w = key === 'clear' ? CLEAR : SKY.WEATHER[key], see = Array.isArray(w.see) ? w.see[1] : w.see, scene = new THREE.Scene(); scene.background = new THREE.Color(w.tint); lights(scene, w.dim || (key === 'clear' ? 1 : 0.85));
  const row = []; for (let i = 0; i < 9; i++) for (const s of [-1, 1]) row.push({ ...STREET, x: s * 13, z: i * 15 + (s > 0 ? 5 : 0), yaw: s > 0 ? Math.PI / 2 : -Math.PI / 2, tone: (i * 3 + (s > 0 ? 1 : 2)) % 6, style: ['decker', 'cape', 'two', 'victorian', 'decker'][(i + (s > 0 ? 2 : 0)) % 5], ...(((i + (s > 0 ? 2 : 0)) % 5) === 1 ? { hy: 2.6 } : {}) });
  town(scene, { buildings: row, half: [400, 400] });
  const wet = key === 'snow' ? ['#dfe6ea', '#c7ced4'] : ['#86a06a', key === 'rain' ? '#3a4048' : '#4a4f57'];
  patch(scene, 0, 0, 900, 900, -0.1, wet[0]); patch(scene, 0, 0, 9, 900, 0, wet[1]); for (let z = -20; z < 160; z += 9) patch(scene, 0, z, 0.22, 4, 0.02, '#f2c230');
  const car = ride(VEHICLES.find((v) => v.id === 'hatch')); car.position.x = 2; car.position.z = 6; scene.add(car);
  const cam = new THREE.PerspectiveCamera(46, W / H, 0.1, 2000); cam.position.set(0.4, 3.6, -5); cam.lookAt(0.6, 1.8, 30); scene.fog = new THREE.Fog(w.tint, Math.min(10, see * 0.1), see * (key === 'fog' ? 0.55 : 0.8)); shoot(c, scene, cam);
  if (key === 'rain') { c.strokeStyle = 'rgba(214,228,240,0.55)'; c.lineWidth = 1.4; c.beginPath(); for (let i = 0; i < 170; i++) { const x = (i * 97) % W, y = (i * 61) % H; c.moveTo(x, y); c.lineTo(x - 4, y + 17); } c.stroke(); }
  if (key === 'snow') { c.fillStyle = 'rgba(255,255,255,0.9)'; for (let i = 0; i < 190; i++) { c.beginPath(); c.arc((i * 101) % W, (i * 67) % H, 1.2 + (i % 3) * 0.8, 0, 7); c.fill(); } }
}, now, 'weather ' + key);
/** A piece of the studio's game. */
export const piece = (p, now) => cv(120, 120, 'gw-b3-ic', p.name, (c) => { const xs = p.cells.map((q) => q[0]), ys = p.cells.map((q) => q[1]), w = Math.max(...xs) - Math.min(...xs) + 1, hh = Math.max(...ys) - Math.min(...ys) + 1, s = Math.min(26, 104 / Math.max(w, hh)), ox = (120 - w * s) / 2, oy = (120 - hh * s) / 2; c.fillStyle = '#0d1117'; c.fillRect(0, 0, 120, 120); c.fillStyle = p.colour; for (const [x, y] of p.cells) c.fillRect(ox + (x - Math.min(...xs)) * s + 1, oy + (y - Math.min(...ys)) * s + 1, s - 2, s - 2); }, now);
/** The studio's board with a take under way: letters are pieces by their place in PIECES. */
const TAKE = ['0.........', '00........', '03...55...', '333..5.111', '88822544.1', '8662254.77', '7.66004437', '7776.04333', '0221111.55', '0022133.55'];
export const take = (label, now) => cv(300, 420, 'gw-b3-take', label, (c) => {
  const s = 21, ox = 45, n = BOOTH.H, block = (x, y, col) => { c.fillStyle = col; c.fillRect(ox + x * s + 1, y * s + 1, s - 2, s - 2); };
  c.fillStyle = '#1a2230'; c.fillRect(0, 0, 300, 420); c.fillStyle = '#0d1117'; c.fillRect(ox, 0, BOOTH.W * s, n * s); c.fillStyle = 'rgba(255,255,255,0.04)'; for (let x = 0; x < BOOTH.W; x += 2) c.fillRect(ox + x * s, 0, s, n * s);
  TAKE.forEach((row, i) => [...row].forEach((q, x) => { if (q !== '.') block(x, n - TAKE.length + i, PIECES[+q].colour); }));
  const p = PIECES[3]; for (const [x, y] of p.cells) block(3 + x, 4 + y, p.colour);
}, now);

// ================================================================ drawn for this wiki: what the game only names
const ink = '#1c2027';
const shape = (c, fill, path, edge = ink, w = 3) => { c.beginPath(); path(c); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (edge) { c.strokeStyle = edge; c.lineWidth = w; c.lineJoin = 'round'; c.stroke(); } };
const poly = (...pts) => (c) => pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
const round = (x, y, w, h, r) => (c) => c.roundRect(x, y, w, h, r);
const oval = (x, y, rx, ry = rx, t = 0) => (c) => c.ellipse(x, y, rx, ry, t, 0, 7);
const words = (c, t, x, y, size, col, max) => { c.fillStyle = col; c.font = `bold ${size}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x, y, max); };
const shine = (c, x, y, w, h) => { c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.roundRect(x, y, w, h, w / 2); c.fill(); };
/** Each strain's colours: the flower, its light parts and its hairs. */
export const STRAIN = F({
  bucket: ['#5f8f4a', '#8dbb62', '#e08a3c'], blackstone: ['#3e6b4c', '#6a9a6c', '#d9a35a'], quahog: ['#6b4a8f', '#9a78c0', '#e6a4d0'], coffeemilk: ['#7a6243', '#b39a70', '#e9dcc0'], gansett: ['#a88a2c', '#dcc254', '#fff0b0'], hopest: ['#4a7a6e', '#7ab8a4', '#ff9a4a'],
  ogkush: ['#5a8a3a', '#8fbf5a', '#e07a3c'], sourdiesel: ['#7a9a3a', '#b8d45a', '#e9c84a'], greencrack: ['#3f9a3a', '#7ada5a', '#d98a3a'], gdp: ['#4f3a78', '#7e62b0', '#c9a0e6'], bluedream: ['#3f6a9a', '#74a4d4', '#e6b48a'], northern: ['#3a6a5a', '#6fae98', '#b8f0e0'], whitewidow: ['#8a9a88', '#d8e4d4', '#f2f2ea'], purplehaze: ['#6a3f86', '#a06ac0', '#f0a05a'], pineapple: ['#9a9a34', '#dada5a', '#f0b43c'], jackherer: ['#5a7a34', '#96b45a', '#c9743a'], ak47: ['#4a6a34', '#7a9a52', '#b0502c'], acapulco: ['#b08a34', '#e6c060', '#d9652c'], maui: ['#5f9a6a', '#a0d89a', '#ffd06a'], gsc: ['#5a5a7a', '#8a8ab4', '#d98a4a'], gg4: ['#5a7a5a', '#a4c4a0', '#e8e2c8'],
});
function flower(c, x, y, s, [dark, light, hair]) {
  const at = [[0, 26, 24], [-17, 14, 18], [17, 14, 18], [-12, -4, 17], [13, -5, 17], [0, 6, 19], [0, -20, 15], [-5, -32, 9]];
  for (const [dx, dy, r] of at) shape(c, dark, oval(x + dx * s, y + dy * s, r * s, r * 0.92 * s), ink, 2.4 * s);
  for (const [dx, dy, r] of at) { c.fillStyle = light; for (const [ex, ey] of [[-0.35, -0.3], [0.3, -0.05], [-0.1, 0.35]]) { c.beginPath(); c.ellipse(x + (dx + ex * r) * s, y + (dy + ey * r) * s, r * 0.26 * s, r * 0.2 * s, ex, 0, 7); c.fill(); } }
  c.strokeStyle = hair; c.lineWidth = 2 * s; c.lineCap = 'round'; for (const [a, b, d, e] of [[-14, -2, -20, -9], [9, -14, 15, -20], [2, 8, 8, 1], [-10, 20, -17, 15], [16, 20, 23, 14], [-2, -28, 3, -34], [-3, 30, 3, 24]]) { c.beginPath(); c.moveTo(x + a * s, y + b * s); c.quadraticCurveTo(x + d * s, y + b * s, x + d * s, y + e * s); c.stroke(); }
}
function leafy(c, x, y, s, col, n = 7) {   // a leaf of n fingers
  c.save(); c.translate(x, y); for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * 0.46, l = (1 - Math.abs(i - (n - 1) / 2) / n) * 34 * s; c.save(); c.rotate(a); shape(c, col, (g) => { g.moveTo(0, 0); g.quadraticCurveTo(5.5 * s, -l * 0.5, 0, -l); g.quadraticCurveTo(-5.5 * s, -l * 0.5, 0, 0); }, ink, 1.6 * s); c.restore(); } c.restore();
}
const potOf = (c, soil) => { shape(c, '#b5603c', poly([34, 82], [86, 82], [79, 112], [41, 112])); shape(c, '#c97650', round(30, 74, 60, 11, 3)); if (soil) { c.fillStyle = '#4a3324'; c.beginPath(); c.ellipse(60, 75, 27, 4.5, 0, 0, 7); c.fill(); } };
const DRAW = {
  soil(c) { shape(c, '#6f4c33', (g) => { g.moveTo(30, 22); g.lineTo(90, 22); g.quadraticCurveTo(98, 62, 92, 108); g.lineTo(28, 108); g.quadraticCurveTo(22, 62, 30, 22); }); shape(c, '#8f6a4a', poly([30, 22], [36, 12], [84, 12], [90, 22])); shape(c, '#e8dcc0', round(37, 42, 46, 38, 4), ink, 2.4); leafy(c, 60, 72, 0.72, '#5f9a4a', 5); c.fillStyle = '#3a2618'; for (const [x, y] of [[40, 95], [54, 99], [70, 94], [80, 100]]) { c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill(); } },
  pot(c) { c.save(); c.translate(-18, -36); c.scale(1.3, 1.3); potOf(c, false); c.restore(); shine(c, 40, 74, 7, 26); },
  can(c) { shape(c, null, (g) => { g.moveTo(38, 44); g.bezierCurveTo(30, 8, 86, 8, 80, 46); }, ink, 11); c.strokeStyle = '#57a0c4'; c.lineWidth = 5; c.stroke(); shape(c, '#6fb6d8', poly([76, 78], [104, 40], [111, 45], [80, 96])); shape(c, '#6fb6d8', round(28, 46, 54, 60, 7)); shape(c, '#4a8fb4', poly([98, 34], [116, 46], [112, 53], [94, 41])); shine(c, 36, 54, 7, 40); },
  baggie(c) { shape(c, 'rgba(214,232,240,0.85)', round(28, 26, 64, 80, 7)); shape(c, '#4a9fd0', round(26, 20, 68, 11, 3), ink, 2.4); c.strokeStyle = 'rgba(120,150,170,0.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(38, 46); c.lineTo(48, 94); c.moveTo(80, 44); c.lineTo(72, 78); c.stroke(); shine(c, 36, 40, 6, 48); },
  jar(c) { shape(c, 'rgba(206,228,236,0.85)', round(30, 34, 60, 74, 13)); shape(c, '#c9ced4', round(32, 16, 56, 18, 4)); c.strokeStyle = '#8d949c'; c.lineWidth = 2; c.beginPath(); for (let x = 40; x < 86; x += 8) { c.moveTo(x, 19); c.lineTo(x, 31); } c.stroke(); shine(c, 38, 44, 7, 48); },
  syrup(c) { shape(c, '#3a2214', (g) => { g.moveTo(51, 30); g.lineTo(69, 30); g.lineTo(69, 42); g.quadraticCurveTo(88, 50, 88, 68); g.lineTo(88, 108); g.lineTo(32, 108); g.lineTo(32, 68); g.quadraticCurveTo(32, 50, 51, 42); }); shape(c, '#e8c33c', round(48, 14, 24, 17, 3)); shape(c, '#f4e6c4', round(32, 66, 56, 28, 1), ink, 2.4); shape(c, '#8a5a34', oval(50, 80, 9, 11, 0.4), ink, 2); shape(c, '#8a5a34', oval(70, 80, 9, 11, -0.4), ink, 2); c.strokeStyle = '#3a2214'; c.lineWidth = 2; c.beginPath(); c.moveTo(46, 71); c.quadraticCurveTo(54, 80, 53, 89); c.moveTo(74, 71); c.quadraticCurveTo(66, 80, 67, 89); c.stroke(); },
  hotsauce(c) { shape(c, '#c9281e', (g) => { g.moveTo(53, 32); g.lineTo(67, 32); g.lineTo(67, 48); g.quadraticCurveTo(80, 54, 80, 66); g.lineTo(80, 109); g.lineTo(40, 109); g.lineTo(40, 66); g.quadraticCurveTo(40, 54, 53, 48); }); shape(c, '#2f8a4a', round(50, 12, 20, 21, 3)); shape(c, '#ffe9a8', round(40, 68, 40, 28, 1), ink, 2.4); shape(c, '#ff7a1c', (g) => { g.moveTo(60, 70); g.quadraticCurveTo(73, 82, 66, 92); g.lineTo(54, 92); g.quadraticCurveTo(48, 82, 60, 70); }, ink, 2); },
  clamcake(c) { shape(c, '#e8e2d2', poly([22, 78], [98, 78], [90, 106], [30, 106])); c.strokeStyle = '#c0392b'; c.lineWidth = 4; for (const x of [36, 50, 64, 78]) { c.beginPath(); c.moveTo(x, 80); c.lineTo(x + 2, 104); c.stroke(); } for (const [x, y, r] of [[42, 66, 18], [78, 66, 18], [60, 52, 20], [60, 73, 15]]) { shape(c, '#c98a3c', (g) => { for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, q = r * (i % 2 ? 1.08 : 0.92); g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } }); c.fillStyle = '#e8b468'; for (const [ex, ey] of [[-5, -6], [5, -2], [-1, 6]]) { c.beginPath(); c.arc(x + ex, y + ey, 3, 0, 7); c.fill(); } } shape(c, '#e8e2d2', poly([22, 82], [98, 82], [97, 87], [23, 87]), null); },
  lemonade(c) { c.strokeStyle = ink; c.lineWidth = 8; c.beginPath(); c.moveTo(66, 60); c.lineTo(82, 8); c.stroke(); c.strokeStyle = '#ff6b6b'; c.lineWidth = 4; c.stroke(); shape(c, '#f6ee9a', poly([30, 34], [90, 34], [81, 110], [39, 110])); c.fillStyle = 'rgba(255,255,255,0.75)'; for (const [x, y] of [[42, 46], [60, 50], [70, 40], [50, 62]]) { c.save(); c.translate(x, y); c.rotate(x); c.fillRect(-6, -6, 12, 12); c.restore(); } shape(c, '#ffd93c', oval(84, 36, 15), ink, 2.6); c.strokeStyle = '#fff6c4'; c.lineWidth = 2; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(84, 36); c.lineTo(84 + Math.cos(i * 1.047) * 11, 36 + Math.sin(i * 1.047) * 11); c.stroke(); } shape(c, null, round(27, 28, 66, 9, 4), ink, 2.6); },
  honey(c) { shape(c, '#e8a020', round(30, 38, 60, 70, 15)); shape(c, '#f6d27a', round(34, 18, 52, 20, 5)); shape(c, '#fff3cc', round(38, 58, 44, 32, 4), ink, 2.4); for (const [x, y] of [[52, 70], [66, 70], [59, 81]]) shape(c, '#f2b43c', poly([x - 6, y - 3], [x, y - 7], [x + 6, y - 3], [x + 6, y + 4], [x, y + 8], [x - 6, y + 4]), ink, 1.8); shine(c, 36, 48, 5, 50); },
  johnny(c) { shape(c, '#d8dce2', oval(60, 92, 48, 14)); for (const [y, k] of [[82, 1], [70, 0.95], [58, 0.9]]) { shape(c, '#e6b04a', (g) => { g.ellipse(60, y + 5, 36 * k, 13 * k, 0, 0, Math.PI); g.ellipse(60, y, 36 * k, 13 * k, 0, Math.PI, Math.PI * 2); }); shape(c, '#f6d488', oval(60, y, 36 * k, 13 * k), ink, 2.2); } c.fillStyle = '#c98a34'; for (const [x, y] of [[46, 56], [68, 53], [76, 60], [56, 63]]) { c.beginPath(); c.ellipse(x, y, 4, 2.2, 0, 0, 7); c.fill(); } shape(c, '#fff2a8', poly([53, 48], [68, 46], [70, 55], [55, 57]), ink, 2); },
  seed(c, s) { shape(c, '#e9dcc0', round(28, 14, 64, 94, 4)); shape(c, s[0], round(28, 14, 64, 20, 4)); leafy(c, 60, 76, 0.95, s[1], 7); c.fillStyle = '#5a4030'; for (const [x, y] of [[46, 92], [60, 96], [74, 91]]) { c.beginPath(); c.ellipse(x, y, 5, 3.6, 0.5, 0, 7); c.fill(); } },
  bud(c, s) { flower(c, 60, 62, 1.22, s); },
  bag(c, s) { DRAW.baggie(c); flower(c, 60, 72, 0.68, s); shine(c, 36, 40, 6, 48); },
  jarred(c, s) { DRAW.jar(c); c.save(); c.beginPath(); c.roundRect(33, 37, 54, 68, 11); c.clip(); for (const [x, y] of [[46, 90], [74, 90], [60, 80], [45, 64], [75, 64], [60, 54]]) flower(c, x, y, 0.42, s); c.restore(); shine(c, 38, 44, 7, 48); },
  hotbag(c) { shape(c, null, (g) => { g.moveTo(42, 34); g.bezierCurveTo(42, 4, 78, 4, 78, 34); }, ink, 9); shape(c, '#2ecc71', round(20, 32, 80, 72, 8)); shape(c, '#27a65c', round(20, 32, 80, 20, 8)); c.strokeStyle = '#eafff2'; c.lineWidth = 4; c.lineCap = 'round'; for (const x of [44, 60, 76]) { c.beginPath(); c.moveTo(x, 94); c.bezierCurveTo(x - 9, 84, x + 9, 76, x, 64); c.stroke(); } },
  mount(c) { shape(c, '#3a424e', poly([52, 78], [68, 78], [74, 106], [46, 106])); shape(c, '#2b323c', round(34, 100, 52, 12, 5)); shape(c, '#1c2430', round(34, 10, 52, 74, 7)); shape(c, '#26303a', round(39, 16, 42, 60, 3), null); c.strokeStyle = '#f2f4f6'; c.lineWidth = 4; c.beginPath(); c.moveTo(48, 74); c.lineTo(52, 48); c.lineTo(72, 34); c.lineTo(70, 17); c.stroke(); c.strokeStyle = '#39ff88'; c.lineWidth = 4; c.beginPath(); c.moveTo(48, 74); c.lineTo(52, 48); c.lineTo(62, 41); c.stroke(); shape(c, '#ff5d7a', oval(62, 41, 5), '#ffffff', 2); },
  cords(c) { c.lineCap = 'round'; for (const [y, col] of [[36, '#e0484d'], [60, '#f2c230'], [84, '#4a8fc9']]) { c.strokeStyle = ink; c.lineWidth = 13; c.beginPath(); c.moveTo(26, y); c.bezierCurveTo(46, y - 20, 74, y + 20, 94, y); c.stroke(); c.strokeStyle = col; c.lineWidth = 8; c.stroke(); c.strokeStyle = 'rgba(255,255,255,0.6)'; c.setLineDash([4, 7]); c.lineWidth = 3; c.stroke(); c.setLineDash([]); for (const s of [-1, 1]) { c.strokeStyle = '#aeb4bb'; c.lineWidth = 4; c.beginPath(); c.arc(60 + s * 40, y + 7, 7, s > 0 ? -1.5 : -1.6, s > 0 ? 2 : 1.2 + Math.PI, s < 0); c.stroke(); } } },
};
/** A thing he can carry, by its id in the game (items.js, garage.js). */
export const item = (id, label, now) => cv(120, 120, 'gw-b3-ic', label, (c) => { const [k, s] = id.split(':'), f = k === 'jar' && s ? 'jarred' : k; DRAW[f](c, STRAIN[s]); }, now);
/** A plant in its pot. stage: 'empty' | 'soil' | 'ripe', or how far it is grown, 0 to 1; dry: it wants water. */
export const plant = (stage, strain, label, { dry = false, now = false } = {}) => cv(120, 120, 'gw-b3-ic', label, (c) => plantOn(c, stage, strain, dry), now);
function plantOn(c, stage, strain, dry) {
  const s = STRAIN[strain] || STRAIN.bucket, ripe = stage === 'ripe', g = ripe ? 1 : +stage || 0, green = dry ? '#a8a04a' : s[0] === '#8a9a88' ? '#6a9a5a' : '#5a9a48';
  if (g > 0) { const top = 74 - 56 * g, lean = dry ? 8 : 0; c.strokeStyle = ink; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(60, 76); c.quadraticCurveTo(60, (76 + top) / 2, 60 + lean, top); c.stroke(); c.strokeStyle = '#6a8a42'; c.lineWidth = 3; c.stroke(); const n = Math.max(1, Math.round(g * 4)); for (let i = 0; i < n; i++) { const y = 74 - 56 * g * (i + 0.5) / n; for (const q of [-1, 1]) { c.save(); c.translate(60, y); c.rotate(q * (dry ? 1.7 : 1.05)); leafy(c, 0, 0, (0.5 + 0.45 * g) * (1 - i * 0.12), green, 5); c.restore(); } } if (g > 0.55) flower(c, 60 + lean, top + 6, ripe ? 0.52 : 0.32, s); if (ripe) for (const q of [-1, 1]) flower(c, 60 + q * 26, 50, 0.34, s); if (!ripe && g <= 0.55) leafy(c, 60 + lean, top + 4, 0.35 + g * 0.5, green, 5); }
  potOf(c, stage !== 'empty');
}
/** What a bag does to whoever has it: a face or a sign for each of the twelve (items.js EFFECTS). */
const FACE = {
  a: ['#7fb7a4', (c) => { eyes(c, 'half'); mouth(c, 0.5); }], b: ['#f2c230', (c) => { eyes(c, 'up'); shape(c, '#7a2a2a', (g) => { g.arc(60, 66, 20, 0, Math.PI); }, ink, 3); }], c: ['#4a8fc9', (c) => { for (const r of [30, 20, 9]) shape(c, r === 20 ? '#4a8fc9' : '#f5f0d7', oval(60, 60, r), ink, 3); }],
  d: ['#e08a3c', (c) => { eyes(c, 'dot'); shape(c, '#7a2a2a', oval(60, 74, 13, 10), ink, 3); shape(c, '#e8707a', oval(66, 81, 7, 5), ink, 2); }], e: ['#5a5a9a', (c) => { eyes(c, 'shut'); mouth(c, 0.1); words(c, 'z', 84, 34, 22, '#f5f0d7'); words(c, 'z', 97, 20, 15, '#f5f0d7'); }], f: ['#57b48a', (c) => { shape(c, '#f5f0d7', (g) => { g.roundRect(28, 32, 64, 44, 14); }); shape(c, '#f5f0d7', poly([44, 74], [60, 74], [42, 92]), ink, 3); c.fillStyle = '#f5f0d7'; c.fillRect(45, 68, 15, 7); c.fillStyle = ink; for (const x of [46, 60, 74]) { c.beginPath(); c.arc(x, 54, 4.5, 0, 7); c.fill(); } }],
  g: ['#a05ac0', (c) => { c.strokeStyle = '#f5f0d7'; c.lineWidth = 5; c.beginPath(); for (let i = 0; i < 90; i++) { const a = i * 0.2, r = i * 0.37; c[i ? 'lineTo' : 'moveTo'](60 + Math.cos(a) * r, 60 + Math.sin(a) * r); } c.stroke(); }], h: ['#e0484d', (c) => shape(c, '#ffe15a', poly([66, 22], [36, 66], [56, 66], [50, 98], [84, 52], [63, 52]))], i: ['#c97a4a', (c) => { shape(c, '#f5f0d7', round(36, 48, 40, 38, 6)); shape(c, null, oval(80, 64, 9, 11), ink, 4); c.strokeStyle = '#f5f0d7'; c.lineWidth = 4; for (const x of [48, 62]) { c.beginPath(); c.moveTo(x, 42); c.bezierCurveTo(x - 7, 34, x + 7, 30, x, 21); c.stroke(); } }],
  j: ['#9ac43c', (c) => { shape(c, '#ffe15a', oval(60, 60, 30)); shape(c, '#fff6c4', oval(60, 60, 23), null); c.strokeStyle = '#ffe15a'; c.lineWidth = 4; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(60, 60); c.lineTo(60 + Math.cos(i * 0.785) * 24, 60 + Math.sin(i * 0.785) * 24); c.stroke(); } }], k: ['#6a7ad0', (c) => { shape(c, '#f5f0d7', (g) => { g.arc(56, 56, 26, 0.6, 5.2); g.arc(70, 47, 20, 4.7, 1.0, true); }); for (const [x, y, r] of [[88, 32, 5], [96, 56, 4], [84, 82, 4]]) { c.fillStyle = '#ffe9a8'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } }], l: ['#b5402e', (c) => { shape(c, '#f2c230', poly([28, 84], [24, 40], [44, 58], [60, 30], [76, 58], [96, 40], [92, 84])); shape(c, '#e0a020', round(28, 80, 64, 11, 2), ink, 3); }],
};
function eyes(c, how) { for (const x of [46, 74]) { c.strokeStyle = ink; c.fillStyle = ink; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); if (how === 'dot') { c.arc(x, 50, 4.5, 0, 7); c.fill(); } else if (how === 'half') { c.arc(x, 50, 6, 0, Math.PI); c.fill(); c.moveTo(x - 9, 49); c.lineTo(x + 9, 49); c.stroke(); } else { c.arc(x, how === 'up' ? 54 : 46, 8, how === 'up' ? Math.PI : 0, how === 'up' ? 0 : Math.PI); c.stroke(); } } }
function mouth(c, k) { c.strokeStyle = ink; c.lineWidth = 4; c.beginPath(); c.moveTo(47, 72); c.quadraticCurveTo(60, 72 + 24 * k, 73, 72); c.stroke(); }
const faceOn = (c, id) => { const [col, f] = FACE[id]; shape(c, col, oval(60, 60, 50), ink, 4); f(c); };
export const effect = (id, label, now) => cv(120, 120, 'gw-b3-ic', label, (c) => faceOn(c, id), now);
/** A song's tape, in its record's colour. */
const TAPES = ['#e0484d', '#3d8f8a', '#f2c230', '#8a5ac9', '#4a8fc9', '#ff8a3d', '#57b48a', '#f06fc0', '#b9a58a', '#7fb7c9'];
const hash = (s) => [...String(s)].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) >>> 0, 7);
export const tape = (song, now) => cv(264, 168, 'gw-b3-tape', song.title, (c) => {
  const col = TAPES[hash(song.album || song.title) % TAPES.length], with2 = song.feat.length;
  shape(c, '#23272f', round(3, 3, 258, 162, 14), ink, 4); shape(c, '#f4efe2', round(20, 18, 224, 100, 8), ink, 2.5); c.fillStyle = col; c.fillRect(21, 58, 222, 40); c.fillStyle = 'rgba(0,0,0,0.14)'; c.fillRect(21, 90, 222, 8);
  let size = 21; do { c.font = `bold ${size}px sans-serif`; size--; } while (c.measureText(song.title).width > 204 && size > 11); words(c, song.title, 132, 39, size + 1, ink, 206);
  shape(c, '#2b303a', round(76, 63, 112, 38, 19), ink, 2.5); for (const x of [98, 166]) { shape(c, '#f4efe2', oval(x, 82, 13), ink, 2); c.fillStyle = '#2b303a'; for (let i = 0; i < 6; i++) { c.save(); c.translate(x, 82); c.rotate(i * 1.047 + 0.2); c.fillRect(-1.8, -13, 3.6, 7); c.restore(); } }
  shape(c, '#6b3f2a', round(116, 72, 32, 20, 2), null); c.fillStyle = ink; words(c, with2 ? 'with ' + song.feat.join(' & ') : 'Beeps', 132, 109, 11, ink, 206);
  shape(c, '#343a46', poly([58, 164], [68, 130], [196, 130], [206, 164]), ink, 2.5); for (const x of [84, 180]) shape(c, '#12151a', oval(x, 149, 5), null);
}, now);
/** Any drawing on the wiki's own dark card: f(c, w, h, tools). For the few rules that have no model to show. */
export const card = (label, f, now, cls = 'gw-scn') => cv(W, H, cls, label, (c) => { c.fillStyle = '#26303a'; c.fillRect(0, 0, W, H); f(c, W, H, { shape, poly, round, oval, words, plant: (stage, strain, x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); plantOn(c, stage, strain, false); c.restore(); }, effect: (id, x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); faceOn(c, id); c.restore(); }, item: (id, x, y, s) => { const [k, q] = id.split(':'); c.save(); c.translate(x, y); c.scale(s, s); DRAW[k === 'jar' && q ? 'jarred' : k](c, STRAIN[q]); c.restore(); } }); }, now);
export { MODELS, THREE };
