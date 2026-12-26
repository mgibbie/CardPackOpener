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
import { drawItem, drawPlant, STRAIN, ink, shape, poly, round, oval, words } from '/b333ps/js/itemart.js';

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

// ================================================================ drawn, not modelled: the things he carries (the game's own pictures) and what this wiki adds
/** A thing he can carry, by its id in the game (items.js, garage.js): the game's own drawing. */
export const item = (id, label, now) => cv(120, 120, 'gw-b3-ic', label, (c) => drawItem(c, id), now);
/** A plant in its pot. stage: 'empty' | 'soil' | 'ripe', or how far it is grown, 0 to 1; dry: it wants water. */
export const plant = (stage, strain, label, { dry = false, now = false } = {}) => cv(120, 120, 'gw-b3-ic', label, (c) => drawPlant(c, stage, strain, dry), now);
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
export const card = (label, f, now, cls = 'gw-scn') => cv(W, H, cls, label, (c) => { c.fillStyle = '#26303a'; c.fillRect(0, 0, W, H); f(c, W, H, { shape, poly, round, oval, words, plant: (stage, strain, x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); drawPlant(c, stage, strain); c.restore(); }, effect: (id, x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); faceOn(c, id); c.restore(); }, item: (id, x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); drawItem(c, id); c.restore(); } }); }, now);
export { MODELS, THREE, STRAIN };
