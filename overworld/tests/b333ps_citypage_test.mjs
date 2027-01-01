// b333ps_citypage_test.mjs — b333ps simulator, stage 1: Pawtucket's page (b333ps/city.html), in a real browser.
//   it loads the road map, lays the city out, draws it, and says whose map data it is
//   the dashboard names the street you are on; the corner map shows the streets round you, with the stop on it
//   there is traffic: other cars on the streets, moving, drawn
//   an order: out of the car, up to the restaurant's door (its name is on a sign), Act picks it up; at the customer's
//   door Act hands it over, it is rated and paid, and the next comes up
//   the car drives off down Main Street on the keys, on a controller and by touch (the same shell as the test lot)
//   the whole city is drawn in a few dozen calls, and a frame's drawing is quick
//   the phone: E / right shoulder / the Phone button; offers with pay, miles and Speedy time; refuse, accept, one at a time
//   the day's end: Call it a day, Maggie's order, home, the day's screen, sleep; the save is read back on loading again
//   the garage: the day's screen sells vehicles and gear; Sleep keeps them; the skateboard is ridden; the mount stacks an order
//   it fits a phone, upright and on its side
//   SHOTS=<dir> writes screenshots.   node overworld/tests/b333ps_citypage_test.mjs
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.SHOTS || null;
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const PORT = 9697;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(80); } return false; }
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ttf': 'font/ttf', '.ogg': 'audio/ogg' };
const server = http.createServer((req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u.startsWith('/api/')) { res.writeHead(200, { 'content-type': 'application/json' }); res.end('{}'); return; }
	fs.readFile(path.join(ROOT, u), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(u)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise((r) => server.listen(PORT, r));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
async function open(vp) {
	const ctx = await browser.createBrowserContext(), page = await ctx.newPage();
	await page.setViewport(vp);
	const errors = [];
	page.on('pageerror', (e) => errors.push(e.message));
	page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|Failed to load resource|api\//i.test(m.text())) errors.push('console: ' + m.text()); });
	await page.evaluateOnNewDocument(() => {
		try { localStorage.setItem('micatro_sfx', '0'); } catch (e) { /* ignore */ }
		const pad = { id: 'Pro Controller (STANDARD GAMEPAD Vendor: 057e)', index: 0, connected: true, mapping: 'standard', timestamp: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0, touched: false })) };
		window.__owFakePads = [pad]; window.__pad = pad;
		// (every line the pop-up shows, in order: a later one, as "New order on your phone", can take a line's place before the test
		//  reads it. The gate failed on that: the delivery was paid and starred, and the pop-up already said the next thing.)
		window.__pops = [];
		addEventListener('DOMContentLoaded', () => { const el = document.getElementById('b3-pop'); if (!el) return; new MutationObserver(() => { const x = el.textContent; if (x && window.__pops[window.__pops.length - 1] !== x) window.__pops.push(x); }).observe(el, { childList: true, characterData: true, subtree: true }); });
	});
	await page.goto(`http://localhost:${PORT}/b333ps/city.html`, { waitUntil: 'domcontentloaded' });
	await page.waitForFunction(() => window.__b333psCity && window.__b333psCity.frames().frames > 3, { timeout: 60000 }); await page.evaluate(() => window.__b333psCity.calm());   // (tickets and weather have their own test: b333ps_lawpage_test)
	const t = { ctx, page, errors, F: (fn, ...a) => page.evaluate(fn, ...a), state: () => page.evaluate(() => window.__b333psCity.state()), shot: async (name) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, name + '.png') }); } };
	t.going = (v, ms = 25000) => waitFor(async () => (await t.state()).speed >= v, ms);
	// (the game reads a controller once a frame: wait for FRAMES, not for a length of time. On a slow runner half a second
	//  can be less than one frame, and then a button let go and pressed again was never seen let go. The gate failed on that.)
	t.frames = async (n = 3, ms = 20000) => { const f0 = await page.evaluate(() => window.__b333psCity.frames().frames); return waitFor(() => page.evaluate((f1, k) => window.__b333psCity.frames().frames >= f1 + k, f0, n), ms); };
	t.popSince = (from, re) => page.evaluate((from0, src) => { const rx = new RegExp(src); return window.__pops.slice(from0).find((x) => rx.test(x)) || document.getElementById('b3-pop').textContent; }, from, re.source);
	t.pops = () => page.evaluate(() => window.__pops.length);
	t.pad = (b, on, value) => page.evaluate((b, on, value) => { window.__pad.buttons[b] = { pressed: on, value: on ? (value == null ? 1 : value) : 0, touched: on }; window.__pad.timestamp++; }, b, on, value);
	return t;
}

try {
	const d = await open({ width: 1280, height: 720 });
	await sleep(500);
	const c = await d.F(() => {
		const C = window.__b333psCity, map = document.getElementById('b3-map'), g = map.getContext('2d'), px = g.getImageData(0, 0, map.width, map.height).data, tones = new Set(); let green = 0;
		for (let i = 0; i < px.length; i += 4) { tones.add((px[i] >> 4) + ',' + (px[i + 1] >> 4) + ',' + (px[i + 2] >> 4)); if (px[i] < 120 && px[i + 1] > 220 && px[i + 2] > 100 && px[i + 2] < 180) green++; }
		const gl = C.renderer.getContext();
		return { buildings: C.plan.buildings.length, edges: C.roads.edges.length, colliders: C.colliders, task: document.getElementById('b3-task').textContent, credit: document.getElementById('b3-credit').textContent, tones: tones.size, green, lost: gl.isContextLost(), f: C.frames(), title: document.title, s: C.state() };
	});
	A(c.buildings > 1200 && c.edges > 300 && c.colliders > c.buildings + 4 + (await d.F(() => window.__b333psCity.plan.walls.length)) && !c.lost && c.s.grounded === 4 && d.errors.length === 0, `Pawtucket loads: ${c.edges} stretches of road, ${c.buildings} buildings, every one solid, the car on its wheels; no errors`, J([c.buildings, c.edges, c.colliders, d.errors.slice(0, 3)]));
	A(/^Main Street · No order in hand · 2 on your phone/.test(c.task) && /OpenStreetMap contributors/.test(c.credit) && /Pawtucket/.test(c.title), 'the dashboard names the street (Main Street) and says two orders are on the phone, and the page credits the map data to OpenStreetMap contributors', J([c.task, c.credit]));
	A(c.tones >= 4 && c.green === 0, 'the corner map shows the streets round you (and no green stop: there is no order in hand yet)', J([c.tones, c.green]));
	A(c.f.calls < 110 && c.f.triangles > 20000 && c.f.triangles < 160000,   /* (the cap was 120,000 before the houses had porches and roofs of their own, homes.js: the gate's machine counted 138,000 with them, this one 112,000) */ `what is in view of the city is drawn in ${c.f.calls} calls (${c.f.triangles} triangles: not the whole town)`, J(c.f));
	console.log('      (' + c.f.triangles + ' triangles in view)');
	// the town's real stores and businesses (business.js): every board is on one picture, drawn as one thing
	const bz = await d.F(() => { const Z = window.__b333psCity.businesses(), m = Z.mesh; return { n: Z.list.length, corners: m ? m.geometry.attributes.position.count : 0, sheet: m ? m.material.map.image.width : 0, shown: !!m && m.visible && m.parent === window.__b333psCity.scene, names: Z.list.slice(0, 3).map((q) => q.name) }; });
	A(bz.n >= 30 && bz.corners === bz.n * 6 && bz.sheet === 2048 && bz.shown, `${bz.n} real stores and businesses have their names over their doors (${bz.names.join(', ')} ...): one picture, one thing to draw`, J(bz));
	// (this machine has no graphics card: the page must notice, and draw fewer pixels with no edge smoothing, or a controller's quick press falls between two slow frames)
	A(c.f.soft === true && c.f.sharp <= 0.6 && c.f.sharp >= 0.45 && (await d.F(() => window.__b333psCity.renderer.getContext().getContextAttributes().antialias)) === false, 'drawn by the processor alone, the page draws fewer pixels and does not smooth edges', J([c.f.soft, c.f.sharp]));
	await d.shot('city_start');

	// ---------- what the city looks like (scenery.js): windows on the walls, shadows on the ground, a sky with clouds
	const sc = await d.F(() => {
		const C = window.__b333psCity, S = C.scenery(), T = S.town, n = C.plan.buildings.length, sheet = T.sheet, g = sheet.getContext('2d'), at = (x, y) => [...g.getImageData(x, y, 1, 1).data].slice(0, 3), all = g.getImageData(0, 0, sheet.width, sheet.height).data; let dark = 0; for (let i = 0; i < all.length; i += 4) if (all[i] < 110 && all[i + 2] < 150) dark++;
		// (a wall is the only thing with more than one spot of the window sheet on it: every wall's bays and rows are whole numbers)
		const own = C.places.restaurants.filter((q) => q.look && ['box', 'mansard', 'gable', 'mission', 'tower', 'diner'].includes(q.look.form)).length;   // (a restaurant that stands alone has plain walls and a shopfront of its own: fronts.js)
		let walls = 0, whole = 0, verts = 0, shadeTris = 0, shadeY = 0, outward = 0, faces = 0;
		for (const q of T.squares) {
			const uv = q.solid.geometry.attributes.uv, p = q.solid.geometry.attributes.position, nr = q.solid.geometry.attributes.normal; verts += p.count;
			for (let i = 0; i < uv.count; i += 6) { const us = [0, 1, 2, 3, 4, 5].map((k) => uv.getX(i + k)), vs = [0, 1, 2, 3, 4, 5].map((k) => uv.getY(i + k)), du = (Math.max(...us) - Math.min(...us)) * 4, dv = (Math.max(...vs) - Math.min(...vs)) * 4; if (du > 0.5) { walls++; if (Math.abs(du - Math.round(du)) < 1e-4 && Math.abs(dv - Math.round(dv)) < 1e-4 && dv >= 1) whole++; } }
			for (let i = 0; i < p.count; i += 3) { faces++; const ax = p.getX(i + 1) - p.getX(i), ay = p.getY(i + 1) - p.getY(i), az = p.getZ(i + 1) - p.getZ(i), bx = p.getX(i + 2) - p.getX(i), by = p.getY(i + 2) - p.getY(i), bz = p.getZ(i + 2) - p.getZ(i); if ((ay * bz - az * by) * nr.getX(i) + (az * bx - ax * bz) * nr.getY(i) + (ax * by - ay * bx) * nr.getZ(i) > 0) outward++; }
			if (q.shade) { shadeTris += q.shade.geometry.attributes.position.count / 3; shadeY = q.shade.geometry.attributes.position.getY(0); }
		}
		// what is drawn, and what is not: the squares of the map far behind the fog are left out
		const p = C.car.pose(), far = C.scene.fog.far, shown = T.squares.filter((q) => q.solid.visible).length, wrong = T.squares.filter((q) => q.solid.visible !== (Math.hypot(q.x - p.x, q.z - p.z) - q.r < far + 25)).length;
		T.show(p.x + 5000, p.z, far); const none = T.squares.filter((q) => q.solid.visible).length; S.ground.show(p.x + 5000, p.z, far); const noneFlat = S.ground.squares.filter((q) => q.mesh.visible).length; T.show(p.x, p.z, far + 25); S.ground.show(p.x, p.z, far + 25);
		return { own, models: T.models, props: C.plan.props.length, homes: T.homes, strips: C.plan.buildings.filter((b) => b.style === 'strip' || b.style === 'office').length, styles: [...new Set(C.plan.buildings.filter((b) => !b.name).map((b) => b.style))].sort(), blocks: C.plan.buildings.filter((b) => !b.name && b.style === 'block').length,   // (models: the landmarks drawn as what they are, landmarks.js; props: the ones of them nothing can hit)
			n, walls, whole, verts, faces, outward, glass: dark / (sheet.width * sheet.height), wallPx: at(2, 2), squares: T.squares.length, shown, wrong, none, noneFlat, flats: S.ground.squares.length, culled: T.squares.every((q) => q.solid.frustumCulled),
			shadeTris, shadeY, stencil: C.renderer.getContext().getContextAttributes().stencil, once: T.shadeMaterial.stencilWrite, shadeA: T.shadeMaterial.opacity,
			dome: '#' + S.sky.dome.material.color.getHexString(), fog: '#' + C.scene.fog.color.getHexString(), clouds: S.sky.clouds.visible && S.sky.clouds.material.opacity > 0.9, puffs: S.sky.clouds.count,
			doors: T.doors, awnings: T.awnings, shops: C.plan.buildings.filter((b) => b.kind === 'shop').length, eats: C.places.restaurants.length,
			trees: S.planted.trees.length, lamps: S.planted.lamps.length,
			// (what is planted: no tree in a street, on a pavement, in a building or in the river; every lamp at a main street's kerb, its arm over the road)
			badTrees: S.planted.trees.filter((t) => { const q = C.nearest(t.x, t.z, 40); return (q && q.d < C.roads.edges[q.e].w / 2 + 3 + 2) || C.plan.buildings.some((b) => { const c = Math.cos(b.yaw), s = Math.sin(b.yaw), dx = t.x - b.x, dz = t.z - b.z; return Math.abs(dx * c - dz * s) < b.hx + 1.5 && Math.abs(dx * s + dz * c) < b.hz + 1.5; }) || C.water().edge(t.x, t.z) < 2 /* (within 2 m of the water's edge: the rivers are as wide as the real ones) */; }).length,
			badLamps: S.planted.lamps.filter((l) => { const q = C.nearest(l.x, l.z, 20), e = q && C.roads.edges[q.e], over = C.nearest(l.x + Math.sin(l.yaw) * 1.6, l.z + Math.cos(l.yaw) * 1.6, 20); return !q || q.d < e.w / 2 + 0.5 || q.d > 12 || !over || over.d > q.d; }).length,   // (on the pavement, never in a roadway; the arm's end nearer the road than the post)
			grass: C.scene.children.filter((m) => m.isMesh && m.material.map && m.material.map.repeat.x > 50).length,
			paint: (() => { const seen = new Set(); for (const q of S.ground.squares) { const c = q.mesh.geometry.attributes.color; for (let i = 0; i < c.count; i += 3) seen.add([c.getX(i), c.getY(i), c.getZ(i)].map((v) => v.toFixed(2)).join()); } return seen.size; })(),
			blobs: S.blobs.mesh.count, cars: Math.min(40, C.traffic.cars.length), peds: Math.min(32, C.peds.peds.length),
		};
	});
	A(sc.own >= 8 && sc.models >= 35 && sc.walls >= (sc.n - sc.own - (sc.models - sc.props)) * 4 && sc.walls < (sc.n - sc.own) * 8 + sc.models * 12 && sc.whole === sc.walls && sc.glass > 0.12 && sc.glass < 0.4 && sc.wallPx.every((v) => v === 255) && sc.outward === sc.faces, 'every building (but the ' + sc.own + ' restaurants that stand alone, drawn as the places they are, and the ' + sc.models + ' landmarks, each its own model) has windows on all four walls: whole ones, a row to each floor and as many across as the wall has room for; every face of the town looks outward', J(sc));
	// (owner, 2026-12-07: "I want the buildings to look closer to truth": the ordinary ones are drawn as what stands there, homes.js)
	A(sc.homes > 1200 && sc.homes >= sc.n - sc.blocks - sc.eats - sc.models && ['bungalow', 'cottage', 'decker', 'two'].every((q) => sc.styles.includes(q)), sc.homes + ' of the ordinary buildings are drawn in the style of what really stands there (' + sc.styles.join(', ') + '); the plain brick blocks are drawn as before', J([sc.homes, sc.n, sc.blocks, sc.styles]));
	A(sc.shadeTris - sc.trees * 3 <= (sc.n + sc.props) * 4 && sc.shadeTris - sc.trees * 3 > sc.n * 3.9 && sc.stencil && sc.once && sc.shadeA > 0.2 && sc.shadeY > 0.07 && sc.shadeY < 0.1, 'every building throws a shadow on the ground; where two cross, the ground is darkened once', J([sc.shadeTris, sc.stencil, sc.once, sc.shadeA]));
	A(sc.squares >= 12 && sc.flats >= 12 && sc.culled && sc.wrong === 0 && sc.none === 0 && sc.noneFlat === 0 && sc.shown > 0, 'the town is drawn a square of the map at a time (' + sc.squares + ' of them): one out of view is not drawn, and one beyond the fog is not even sent', J([sc.squares, sc.flats, sc.shown, sc.wrong, sc.none, sc.noneFlat]));
	A(sc.trees > 400 && sc.badTrees === 0 && sc.lamps > 100 && sc.badLamps === 0, sc.trees + ' trees stand on the open ground (none in a street, on a pavement, in a building or in the river), and ' + sc.lamps + ' street lamps at the kerbs of the main streets, each reaching over its road', J([sc.trees, sc.badTrees, sc.lamps, sc.badLamps]));
	A(sc.doors >= sc.n - sc.eats - (sc.models - sc.props) - sc.strips && sc.doors <= sc.n && sc.awnings > 100 && sc.awnings >= sc.blocks - sc.eats, 'every building has a door in its front (a restaurant\'s is its own), and every shop an awning over its pavement (' + sc.awnings + ')', J([sc.doors, sc.n, sc.eats, sc.awnings, sc.shops]));
	A(sc.grass === 2 && sc.paint >= 7, 'the ground is grass, and the streets have kerbs and crosswalks as well as their centre lines (' + sc.paint + ' colours lie flat)', J([sc.grass, sc.paint]));
	A(sc.dome === sc.fog && sc.clouds && sc.puffs > 20, 'the sky is the colour of the far streets at the horizon, and there are clouds in it on a clear day', J([sc.dome, sc.fog, sc.clouds, sc.puffs]));
	A(sc.blobs === sc.cars + sc.peds + 1, 'there is a soft shadow under his car, under every other car and under everyone on the pavement', J([sc.blobs, sc.cars, sc.peds]));

	// ---------- the other cars
	const t0 = await d.F(() => window.__b333psCity.traffic.cars.map((q) => [q.id, q.x, q.z]));
	await sleep(2500);
	const t1 = await d.F(async () => { const C = window.__b333psCity, drawn = C.scene.children.filter((m) => m.isInstancedMesh && m.count > 0 && m.count <= 40 && m.instanceMatrix.count === 40).map((m) => m.count); const S = C.scenery(), tones = new Set(), OC = await import('/b333ps/js/owncar.js'); for (const b of S.fleet.bodies) { const col = b.instanceColor; for (let i = 0; i < b.count; i++) tones.add([col.getX(i), col.getY(i), col.getZ(i)].map((v) => v.toFixed(2)).join()); }
		const want = {}; for (const q of C.traffic.cars.slice(0, 40)) { const m = S.fleet.modelOf(q.id); want[m] = (want[m] || 0) + 1; }
		const got = {}; for (const b of S.fleet.bodies) if (b.count) got[b.userData.model] = b.count;
		return { cars: C.traffic.cars.map((q) => [q.id, q.x, q.z, q.v]), drawn, wheels: S.fleet.wheels.count, tris: Math.min(...S.fleet.bodies.map((b) => b.geometry.index.count / 3)), tones: tones.size, paintOnly: S.fleet.bodies.every((b) => typeof b.material.onBeforeCompile === 'function' && /vColor/.test(String(b.material.onBeforeCompile))), want, got, models: S.fleet.models, says: S.fleet.models.map((m) => OC.MODELS[m] && OC.MODELS[m].says), small: S.fleet.bodies.every((b) => b.material.map.image.width === 1024), calls: C.frames().calls }; });
	const moved = t1.cars.filter((q) => { const was = t0.find((w) => w[0] === q[0]); return was && Math.hypot(q[1] - was[1], q[2] - was[2]) > 3; }).length;
	A(t0.length >= 20 && moved >= 10 && t1.drawn.reduce((a, n) => a + n, 0) === t1.cars.length, `there is traffic: ${t1.cars.length} other cars on the streets, ${moved} of them on the move in the first seconds, each drawn`, J([t0.length, moved, t1.drawn]));
	A(t1.wheels === t1.cars.length * 4 && t1.tris > 600 && t1.tones >= 4 && t1.paintOnly, 'each of them is a car with a shape, glass, lamps and four wheels, in its own colour (the colour is on its paint only)', J([t1.wheels, t1.tris, t1.tones, t1.paintOnly]));
	// (owner, 2026-12-03: "make the traffic different toyotas too")
	A(t1.models.length >= 7 && t1.says.every((x) => /Yaris|Camry|Corolla|Celica|Supra|Prius|RAV4|Tacoma/.test(x || '')) && Object.keys(t1.got).length >= 4 && J(Object.entries(t1.got).sort()) === J(Object.entries(t1.want).sort()) && t1.small && t1.calls < 110, 'they are different cars, every one a Toyota (' + Object.entries(t1.got).map(([m, n]) => n + ' ' + m).join(', ') + '): which one a car is goes by its number, so it stays that car; the city is still drawn in few calls (' + t1.calls + ')', J(t1.got) + J(t1.want));

	// ---------- the keys: off down Main Street; the street's name changes as you go
	const s0 = await d.state();
	await d.page.keyboard.down('ArrowUp'); await d.going(12);
	const s1 = await d.state();
	A(s1.speed >= 12 && Math.hypot(s1.x - s0.x, s1.z - s0.z) > 4, 'keys: Up drives off down the street', J([s1.speed, s1.x - s0.x, s1.z - s0.z]));
	await d.shot('city_drive');
	await d.page.keyboard.up('ArrowUp');
	const names = new Set([await d.F(() => window.__b333psCity.street())]);
	// (a test's clock: put down on three other streets, the dashboard says each)
	for (const name of ['Broadway', 'East Avenue', 'Exchange Street']) {
		// (flaky, 2026-12-07: twice the last of these read the town's name, 'Pawtucket', which the dashboard says when the car is
		// more than 16 m from any street: it had not stayed where it was put. And Broadway's middle point is a junction, as
		// near Exchange Street as Broadway. So: a point of the street that is nearest that street, the car put back there on
		// every look until the dashboard says so, and the name taken in that same look.)
		const put = (name) => { const C = window.__b333psCity, R = C.roads, e = R.edges.find((q) => q.name === name && q.len > 30), near = (p) => { let best = '', far = Infinity; for (const q of R.edges) for (const s of q.pts) { const d = Math.hypot(s[0] - p[0], s[1] - p[1]); if (d < far - 0.01 || (d < far + 0.01 && q.name === name)) { far = d; best = q.name; } } return best; }, mid = Math.floor(e.pts.length / 2), p = [...e.pts.keys()].sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid)).map((k) => e.pts[k]).find((p) => near(p) === name) || e.pts[mid]; C.car.place(p[0], 0.9, p[1], 0); const says = document.getElementById('b3-task').textContent.split(' · ')[0]; return says === name ? says : ''; };
		let said = ''; await waitFor(async () => { said = await d.F(put, name); return !!said; }, 9000);
		names.add(said || await d.F(() => document.getElementById('b3-task').textContent.split(' · ')[0]));
	}
	A(names.has('Broadway') && names.has('East Avenue') && names.has('Exchange Street'), 'put down on Broadway, East Avenue and Exchange Street, the dashboard names each', J([...names]));
	await d.page.keyboard.press('KeyC'); await waitFor(async () => Math.hypot((await d.state()).x - s0.x, (await d.state()).z - s0.z) < 3, 5000);
	A(Math.hypot((await d.state()).x - s0.x, (await d.state()).z - s0.z) < 3, 'C puts the car back on Main Street');
	// ---------- people on the pavements: drawn, and one leaps clear of the car and shouts
	const pd = await d.F(() => { const C = window.__b333psCity; const mine = C.scene.children.filter((m) => m.isInstancedMesh && m.count === C.peds.peds.length && m.instanceMatrix.count === 32); return { n: C.peds.peds.length, drawn: mine.length, shaped: mine.every((m) => m.geometry.type !== 'BoxGeometry' && m.geometry.attributes.position.count > 20) }; });
	await d.F(() => { const C = window.__b333psCity, R = C.roads, p = C.peds.peds[0], E = R.edges[p.e]; const P = C.nearest(p.x, p.z, 30); let dx = P.dx, dz = P.dz; C.car.place(p.x - dx * 7, 0.9, p.z - dz * 7, Math.atan2(dx, dz)); C.car.body.setLinvel({ x: dx * 14, y: 0, z: dz * 14 }, true); });
	const leapt = await waitFor(() => d.F(() => window.__b333psCity.peds.stats.leaps >= 1), 8000);
	const shout = await d.F(() => document.getElementById('b3-pop').textContent);
	A(pd.n >= 20 && pd.drawn === 4 && pd.shaped && leapt && shout.length > 3, `${pd.n} people walk the pavements; the car driven at one makes them leap clear and shout ("${shout.trim()}")`, J([pd, leapt, shout]));
	await d.F(() => { const C = window.__b333psCity, s = C.plan.start; C.car.place(s.x, 0.9, s.z, s.yaw); });

	// ---------- the phone: E opens it, the offers are on it, one is refused and one accepted
	const ph = () => d.F(() => { const C = window.__b333psCity, el = document.getElementById('b3-phone'); return { open: !el.hidden, cards: el.querySelectorAll('.b3-ph-card').length, offers: C.orders.offers.length, ids: C.orders.offers.map((o) => o.id), btn: document.getElementById('b3-phone-btn').textContent, head: el.querySelector('.b3-ph-head') ? el.querySelector('.b3-ph-head').textContent : '', nums: [...el.querySelectorAll('.b3-ph-nums')].map((e) => e.textContent), focus: [...el.querySelectorAll('button')].findIndex((b) => b.classList.contains('b3-focus')), now: C.orders.now ? C.orders.now.from.name : null, modal: C.place.modal() }; });
	const before = await ph();
	await d.page.keyboard.press('KeyE');
	await waitFor(async () => (await ph()).open && (await ph()).cards > 0, 4000);
	const p0 = await ph();
	A(!before.open && /^Phone \(\d\)$/.test(before.btn) && p0.open && p0.cards === p0.offers && p0.cards >= 2 && /Uber Eats.*★ 5\.0/.test(p0.head) && p0.nums.every((s) => /^\$\d+\.\d\d · \d\.\d mi · Speedy inside \d+ s$/.test(s)) && p0.focus === 0 && p0.modal, `E takes the phone out: ${p0.cards} offers, each with its pay, miles and Speedy time ("${p0.nums[0]}"), and your rating`, J([before, p0]));
	await d.shot('city_phone_open');
	// (the phone as a phone: his rank, the apps as tiles that stay under the offers, and Up / Down going row to row)
	const look = await d.F(() => { const el = document.getElementById('b3-phone'), r = (e) => { const q = e.getBoundingClientRect(); return { x: q.left, y: q.top, r: q.right, b: q.bottom }; }, tiles = [...el.querySelectorAll('.b3-ph-app')].filter((b) => !b.hidden); return { box: r(el), foot: r(el.querySelector('.b3-ph-foot')), list: r(el.querySelector('.b3-ph-list')), h: innerHeight, tiles: tiles.map((b) => b.textContent), icons: tiles.map((b) => getComputedStyle(b, '::before').getPropertyValue('--b3-icon').length > 40 && getComputedStyle(b, '::before').width), at: tiles.map((b) => r(b)), rank: el.querySelector('.b3-ph-rank').textContent, bar: el.querySelector('.b3-ph-rank .b3-ph-bar i').style.width, clock: el.querySelector('.b3-ph-clock').hidden, dots: el.querySelectorAll('.b3-ph-alert').length }; });
	A(J(look.tiles) === J(['Messages', 'Backpack', 'Music', 'Shop', 'Inventory', 'Map', 'Regulars']) && look.icons.every((w) => w === '24px') && look.at.every((q) => q.x >= look.foot.x && q.r <= look.foot.r && q.y >= look.foot.y && q.b <= look.foot.b) && look.at[0].y === look.at[3].y && look.at[4].y > look.at[0].b && look.foot.b <= look.box.b + 1 && look.box.b <= look.h && look.list.b <= look.foot.y + 1 && look.dots === 0, 'the phone\'s apps are tiles with a picture each, four to a row, under the offers and inside the screen; nothing waits in any of them', J(look));
	A(look.rank === 'New Driver 10 / 40 XP' && look.bar === '0%' && look.clock, 'the phone says his rank and how far into it he is; with no order in hand there is no clock', J([look.rank, look.bar, look.clock]));
	const at = () => d.F(() => { const b = [...document.querySelectorAll('#b3-phone button')].filter((x) => !x.hidden), f = b.find((x) => x.classList.contains('b3-focus')); return f ? [b.indexOf(f), f.textContent] : null; });
	const walk = [await at()]; for (const key of ['ArrowDown', 'ArrowRight', 'ArrowUp']) { await d.page.keyboard.press(key); walk.push(await at()); }
	let tile = null; for (let k = 0; k < 5 && !tile; k++) { await d.page.keyboard.press('ArrowDown'); tile = await d.F(() => { const f = document.querySelector('#b3-phone .b3-focus'); return f && f.classList.contains('b3-ph-app') ? f.textContent : null; }); }
	await d.page.keyboard.press('ArrowDown'); const tile2 = (await at())[1];
	A(J(walk) === J([[0, 'Accept'], [2, 'Accept'], [3, 'Refuse'], [1, 'Refuse']]) && tile === 'Music' && tile2 === 'Regulars', 'Down goes from one card\'s Accept to the next card\'s, Right to its Refuse, Up to the Refuse over it; Down from the cards comes to the tile under, then the row of tiles below', J([walk, tile, tile2]));
	// (while it is out, the controls are the phone's: Up does not drive the car)
	const sA = await d.state(); await d.page.keyboard.down('ArrowUp'); await sleep(500); await d.page.keyboard.up('ArrowUp'); const sB = await d.state();
	A(Math.abs(sB.speed) < 1 && Math.hypot(sB.x - sA.x, sB.z - sA.z) < 1, 'while the phone is out the keys work the phone, not the car');
	// refuse the first: focus is somewhere after that Up; walk it to the first card's Refuse
	await d.F(() => {}); for (let k = 0; k < 8; k++) await d.page.keyboard.press('ArrowUp');
	await d.page.keyboard.press('ArrowLeft'); await d.page.keyboard.press('ArrowRight'); await d.page.keyboard.press('KeyZ');
	await waitFor(async () => !(await ph()).ids.includes(p0.ids[0]), 4000);
	await waitFor(async () => { const q = await ph(); return q.cards === q.offers; }, 4000);
	const p1r = await ph();
	A(!p1r.ids.includes(p0.ids[0]) && p1r.open && p1r.cards === p1r.offers, 'Right to Refuse and Z: that offer is gone from the phone', J(p1r));
	for (let k = 0; k < 8; k++) await d.page.keyboard.press('ArrowUp');
	await d.page.keyboard.press('ArrowLeft'); await d.page.keyboard.press('KeyZ');
	await waitFor(async () => (await ph()).now !== null && /pick up/.test(await d.F(() => document.getElementById('b3-task').textContent)), 4000);
	await sleep(300);
	const p2a = await ph(), acc = await d.F(() => { const map = document.getElementById('b3-map'), px = map.getContext('2d').getImageData(0, 0, map.width, map.height).data; let green = 0; for (let i = 0; i < px.length; i += 4) if (px[i] < 120 && px[i + 1] > 220 && px[i + 2] > 100 && px[i + 2] < 180) green++; return { green, task: document.getElementById('b3-task').textContent, pop: document.getElementById('b3-pop').textContent }; });
	A(p2a.now && !p2a.open && !p2a.modal && /Accepted: /.test(acc.pop) && acc.pop.includes(p2a.now) && / · Uber Eats: pick up .* · Speedy for \d+ s more/.test(acc.task) && acc.green > 20, `Z on Accept: the order from ${p2a.now} is in hand, the phone is put away, the dashboard counts it down and the map shows the green stop`, J([p2a, acc]));
	// a second cannot be accepted; X puts the phone away; a controller's right shoulder takes it out
	await d.page.keyboard.press('KeyE'); await waitFor(async () => (await ph()).open, 4000);
	const locked = await d.F(() => [...document.querySelectorAll('#b3-phone [data-do=accept]')].every((b) => b.disabled && /Finish/.test(b.textContent)));
	// (the order in hand has its clock as a bar; the Map tile puts the phone away and opens the whole map)
	const clk = await d.F(() => { const c = document.querySelector('#b3-phone .b3-ph-clock'); return { hidden: c.hidden, phase: c.dataset.phase, w: parseInt(c.firstChild.style.width, 10), text: document.querySelector('#b3-phone .b3-ph-nowtext').textContent }; });
	const mapped = await d.F(() => { const C = window.__b333psCity; document.querySelector('#b3-phone .b3-ph-map').click(); const out = { map: C.bigMap.isOpen(), phone: C.phone.isOpen() }; C.bigMap.close(); C.phone.open(); return out; });
	A(!clk.hidden && clk.phase === 'Speedy' && clk.w > 50 && clk.w <= 100 && /^To pick up: .* · Speedy for \d+ s/.test(clk.text) && mapped.map && !mapped.phone, 'the order in hand has a clock on the phone, nearly full and Speedy; the Map tile opens the whole map', J([clk, mapped]));
	await d.page.keyboard.press('KeyX'); const shut = !(await ph()).open;
	await d.pad(5, true); await waitFor(async () => (await ph()).open, 10000); await d.pad(5, false); await d.frames(3); const padOpen = (await ph()).open;   // (the game must see the button let go before it is pressed again)
	await d.pad(5, true); await waitFor(async () => !(await ph()).open, 10000); await d.pad(5, false); await d.frames(3);
	A(locked && shut && padOpen && !(await ph()).open, 'with an order in hand the other offers say "Finish yours first"; X puts the phone away; a controller\'s right shoulder takes it out and puts it back', J([locked, shut, padOpen]));

	// ---------- an order, carried on foot from the restaurant's door to the customer's
	const o0 = await d.F(() => { const C = window.__b333psCity, n = C.orders.now, b = C.plan.buildings[n.from.b]; return { from: n.from.name, signs: C.scene.children.filter((m) => m.isMesh && m.material.map && m.geometry.type === 'PlaneGeometry' && !m.userData.store).length, stores: C.scene.children.filter((m) => m.userData.store).length, restaurants: C.places.restaurants.length, door: n.from.door, yaw: b.yaw, to: n.to.door, toYaw: C.plan.buildings[n.to.b].yaw, home: C.places.home.street }; });
	// the way there (gps.js): with an order in hand, a way by the streets to its next door, on the maps and on the road
	await waitFor(() => d.F(() => !!window.__b333psCity.gps().way), 4000);
	const gp = await d.F(() => { const C = window.__b333psCity, g = C.gps(), t = C.orders.target(), p = C.car.pose(), a = g.way.pts[0], b = g.way.pts[g.way.pts.length - 1]; return { len: g.way.len, crow: Math.hypot(t.x - p.x, t.z - p.z), start: Math.hypot(a[0] - p.x, a[1] - p.z), end: Math.hypot(b[0] - t.x, b[1] - t.z), strip: g.strip, made: g.made, says: g.says, turn: g.turn, onRoad: g.way.pts.every(([x, z]) => C.water().wet(x, z) === false) }; });
	A(gp.len > 0 && gp.len + 30 > gp.crow && gp.start < 40 && gp.end < 40 && gp.strip > 0 && gp.strip <= 48 && gp.made >= 1 && gp.made < 20 && gp.onRoad && gp.turn && gp.turn.dist <= gp.len + 1 && ['Left in ', 'Right in ', 'Arrive in '].some((w) => gp.says.startsWith(w)) && (gp.says.endsWith(' ft') || gp.says.endsWith(' mi')), 'an order in hand has a way to its next door: from by the car to by the door, laid on the road ahead, worked out once and not every frame; and the map says the next turn ("' + gp.says + '")', J(gp));
	A(o0.signs === o0.restaurants + 1 && o0.stores === 4 && o0.restaurants >= 12 && !!o0.home, `${o0.restaurants} restaurants each have their name on a sign over the door, and Beeps and Maggie's home (on ${o0.home}) has its own`, J([o0.signs, o0.restaurants]));
	// (a test's clock: the car is put at the kerb by the restaurant; then he gets out and walks to the door)
	const kerb = (door, yaw, back) => ({ x: door.x - Math.sin(yaw) * back, z: door.z - Math.cos(yaw) * back });
	await d.F((p, yaw) => { window.__b333psCity.car.place(p.x, 0.9, p.z, yaw + Math.PI / 2); }, kerb(o0.door, o0.yaw, 9.5), o0.yaw);
	await waitFor(async () => Math.abs((await d.state()).speed) < 0.5, 5000);
	await d.page.keyboard.press('KeyV');
	await waitFor(async () => (await d.state()).mode === 'foot', 4000);
	await d.F((door, yaw) => { window.__b333psCity.walker.put(door.x - Math.sin(yaw) * 3.5, door.z - Math.cos(yaw) * 3.5, yaw); window.__b333psCity.lookFrom(yaw); }, o0.door, o0.yaw);   // facing the door, a few steps off
	const farWord = await waitFor(() => d.F(() => document.querySelector('.b3-tb-drift').textContent === 'Act'), 4000);
	await d.page.keyboard.down('ArrowUp');
	const atDoor = await waitFor(() => d.F(() => document.querySelector('.b3-tb-drift').textContent === 'Pick up'), 10000);
	await d.page.keyboard.up('ArrowUp');
	await d.shot('city_pickup');
	const pop1 = await d.pops();
	await d.page.keyboard.press('KeyZ');
	const picked = await waitFor(() => d.F(() => window.__b333psCity.orders.now.got === true), 4000);
	const p1 = await d.F(() => ({ task: document.getElementById('b3-task').textContent, bag: window.__b333psCity.beeps.parts.foreR.children.some((m) => m.visible && m.geometry.type === 'BoxGeometry' && m.material.color.getHexString() === '06c167') }));
	p1.pop = await d.popSince(pop1, /Picked up at /);
	A(farWord && atDoor && picked && /Picked up at /.test(p1.pop) && p1.pop.includes(o0.from) && / · Take .* to [A-Z][a-z]+ [A-Z][a-z]+, \d+ \S/.test(p1.task) && p1.bag, `out of the car and up to ${o0.from}'s door: the button says "Pick up"; Z takes the bag (it is in his hand), and the dashboard says whose door it goes to`, J([farWord, atDoor, picked, p1]));
	await d.F((door, yaw) => { const C = window.__b333psCity; C.walker.put(door.x - Math.sin(yaw) * 3.5, door.z - Math.cos(yaw) * 3.5, yaw); C.lookFrom(yaw); }, o0.to, o0.toYaw);
	await d.page.keyboard.down('ArrowUp');
	// (2026-12-20: a delivery's pay and the next order's ping in the same instant: the pay was replaced before it was drawn,
	// and the player never saw it. The ping is a SOFT line now: it waits for the pay to have its moment.)
	{
		const n0 = await d.pops();
		await d.F(() => { window.__b333psCity.pop('Speedy!  ★★★  +$9.99'); window.__b333psCity.pop('New order on your phone', 1300, true); });
		const both = await waitFor(() => d.F((k) => { const p = window.__pops.slice(k); return p.indexOf('Speedy!  ★★★  +$9.99') >= 0 && p.indexOf('New order on your phone') > p.indexOf('Speedy!  ★★★  +$9.99'); }, n0), 3000);
		A(both, "a delivery's pay and the next order's ping at the same moment: the pay is shown first, then the ping (a soft line: it no longer replaces the pay before it is seen)");
		await sleep(1500);
	}
	const atCust = await waitFor(() => d.F(() => document.querySelector('.b3-tb-drift').textContent === 'Hand over'), 10000);
	await d.page.keyboard.up('ArrowUp');
	await d.shot('city_handover');
	const tips0 = await d.F(() => window.__b333psCity.tips()), pop2 = await d.pops();
	await d.page.keyboard.press('KeyZ');
	const delivered = await waitFor(async () => (await d.state()).done === 1, 4000);
	const p2 = await d.F(() => ({ tips: window.__b333psCity.tips(), none: window.__b333psCity.orders.now === null, stars: window.__b333psCity.orders.stars.slice(), task: document.getElementById('b3-task').textContent }));
	await waitFor(() => d.F(() => !window.__b333psCity.beeps.parts.foreR.children.some((m) => m.visible && m.material.color && m.material.color.getHexString() === '06c167')), 3000);
	p2.pop = await d.popSince(pop2, /(Speedy|Normal|Slow)!/);
	A(atCust && delivered && /(Speedy|Normal|Slow)!  ★+  \+\$/.test(p2.pop) && p2.tips > tips0 && p2.none && p2.stars.length === 1 && /No order in hand .* 1 delivered/.test(p2.task), `at the customer's door the button says "Hand over"; Z delivers it (${p2.pop.trim()}): it pays, the customer gives stars, and there is no order in hand until the next is accepted`, J([atCust, delivered, p2, tips0]));
	await d.page.keyboard.press('KeyC'); await waitFor(async () => (await d.state()).mode === 'drive', 4000);
	// ---------- tips: with the bag in the car, a close pass of another car that is not a crash adds to the tip; a crash spills it
	await d.F(() => { const C = window.__b333psCity, O = C.orders; if (!O.offers.length) for (let k = 0; k < 600 && !O.offers.length; k++) O.tick(); const n = O.accept(O.offers[0].id, C.plan.start); O.act(n.from.door); });
	// (a test's clock: the car is put behind and to one side of another, going its way and faster)
	// (the car passed is one going at a street's pace, the slowest first: this used to take the FASTEST, and when those
	//  were on I-95 at 47 mph a car put behind one at 49 mph with no gas never got past it, so no near miss came: the flake)
	const pass = (side, i = 0) => d.F((side, i) => { const C = window.__b333psCity, moving = C.traffic.cars.filter((q) => !q.crash && q.v > 3).sort((a, b) => a.v - b.v), c = side ? moving[i % moving.length] : moving[0], fx = Math.sin(c.yaw), fz = Math.cos(c.yaw), lx = Math.cos(c.yaw), lz = -Math.sin(c.yaw); C.car.place(c.x - fx * 9 + lx * side, 0.9, c.z - fz * 9 + lz * side, c.yaw); C.car.body.setLinvel({ x: fx * 22, y: 0, z: fz * 22 }, true); return c.id; }, side, i);
	let missed = false; for (let tries = 0; tries < 10 && !missed; tries++) { await pass(tries % 2 ? -2.9 : 2.9, tries >> 1); const t0 = await d.F(() => window.__b333psCity.orders.clock); missed = await waitFor(async () => (await d.F(() => window.__b333psCity.orders.now && window.__b333psCity.orders.now.tip > 0)) || (await d.F(() => window.__b333psCity.orders.clock)) - t0 > 180 ? true : false, 20000) && await d.F(() => window.__b333psCity.orders.now.tip > 0); }   // (three seconds of the GAME's time for each pass: a slow machine's game runs slower than the wall clock)
	const nm = await d.F(() => ({ tip: window.__b333psCity.orders.now.tip, task: document.getElementById('b3-task').textContent }));
	A(missed && nm.tip >= 0.5, 'a near miss with the bag in the car adds to the tip ($' + nm.tip.toFixed(2) + ')', J(nm));
	await waitFor(() => d.F(() => / · tip \$/.test(document.getElementById('b3-task').textContent)), 3000);
	// (every line the dashboard pops up is kept: a pedestrian's shout can replace the crash's line before it is read)
	await d.F(() => { window.__pops = []; new MutationObserver(() => window.__pops.push(document.getElementById('b3-pop').textContent)).observe(document.getElementById('b3-pop'), { childList: true, characterData: true, subtree: true }); });
	const crashes0 = await d.F(() => window.__b333psCity.traffic.stats.crashes);
	let spilt = false; for (let tries = 0; tries < 4 && !spilt; tries++) { await d.F(() => { const O = window.__b333psCity.orders; if (O.now.tip === 0) O.tip(1); }); await pass(0); await d.page.keyboard.down('ArrowUp'); spilt = await waitFor(() => d.F(() => window.__b333psCity.orders.now.tip === 0 && window.__pops.some((s) => /Crash!/.test(s))), 3000); await d.page.keyboard.up('ArrowUp'); }
	const cr = await d.F(() => ({ pop: window.__pops.find((s) => /Crash!/.test(s)) || '', cash: window.__b333psCity.tips(), crashes: window.__b333psCity.traffic.stats.crashes }));
	A(spilt && /Crash!  Tip spilled  -\$/.test(cr.pop) && cr.cash === p2.tips && cr.crashes > crashes0, 'a crash spills the tip on the bag (' + cr.pop.trim() + '), and costs nothing else', J(cr));
	await d.page.keyboard.press('KeyC'); await sleep(300);
	// ---------- the day's end: Call it a day on the phone (pressed twice), the order in hand finished, Maggie's order, home, sleep
	const day0 = await d.F(() => ({ save: window.__b333psCity.save(), stored: localStorage.getItem('b333ps_save_v1'), head: (document.querySelector('#b3-phone .b3-ph-head b') || {}).textContent }));
	await d.page.keyboard.press('KeyE'); await waitFor(async () => (await ph()).open, 4000);
	for (let k = 0; k < 12; k++) await d.page.keyboard.press('ArrowDown');
	await d.page.keyboard.press('ArrowRight'); await d.page.keyboard.press('ArrowRight'); await d.page.keyboard.press('ArrowLeft');   // (the foot of it: Call it a day, then Put it away)
	const onDay = await d.F(() => { const b = [...document.querySelectorAll('#b3-phone button')].find((x) => x.classList.contains('b3-focus')); return b ? b.textContent : ''; });
	await d.page.keyboard.press('KeyZ');
	const asked = await d.F(() => ({ text: document.querySelector('.b3-ph-day').textContent, called: window.__b333psCity.orders.called }));
	await d.page.keyboard.press('KeyZ');
	await waitFor(() => d.F(() => window.__b333psCity.orders.called), 4000);
	const called = await d.F(() => ({ called: window.__b333psCity.orders.called, offers: window.__b333psCity.orders.offers.length, open: !document.getElementById('b3-phone').hidden, carried: !!window.__b333psCity.orders.now && !window.__b333psCity.orders.now.maggie }));
	A(day0.save.day === 1 && day0.stored === null && onDay === 'Call it a day' && /Sure\?/.test(asked.text) && !asked.called && called.called && called.offers === 0 && !called.open && called.carried, 'the phone\'s Call it a day asks once ("' + asked.text + '") and on the second press the offers stop; the order in hand is still to finish', J([day0, onDay, asked, called]));
	// (a test's clock: Beeps is taken to be at each door; place.act is what the Act button calls)
	await d.F(() => { const C = window.__b333psCity; C.place.act(C.orders.now.to.door); });
	await waitFor(() => d.F(() => { const n = window.__b333psCity.orders.now; return !!n && n.maggie === true && window.__pops.some((s) => /^Maggie: can you grab me/.test(s)); }), 6000);
	await waitFor(() => d.F(() => /For Maggie: pick up/.test(document.getElementById('b3-task').textContent)), 4000);
	const mg = await d.F(() => { const C = window.__b333psCity, n = C.orders.now; return { task: document.getElementById('b3-task').textContent, home: n.to.b === C.places.home.b, text: window.__pops.find((s) => /^Maggie: /.test(s)), long: document.getElementById('b3-pop').classList.contains('b3-long'), there: C.maggie.group.visible, parent: C.maggie.group.parent === C.scene }; });
	A(mg.home && / · For Maggie: pick up .* · Maggie is waiting · /.test(mg.task) && mg.text.length > 30 && mg.there && mg.parent, 'with that delivered, Maggie texts her order ("' + mg.text + '"): it goes home, and she is at the door', J(mg));
	await d.F(() => { const C = window.__b333psCity; C.place.act(C.orders.now.from.door); });
	await d.shot('city_maggie_text');
	const cashBefore = await d.F(() => window.__b333psCity.cash());
	await d.F(() => { const C = window.__b333psCity; C.place.act(C.places.home.door); });
	await waitFor(() => d.F(() => window.__b333psCity.dayOpen()), 4000);
	const de = await d.F(() => { const C = window.__b333psCity; return { open: C.dayOpen(), title: document.getElementById('b3-day-title').textContent, rows: [...document.querySelectorAll('#b3-day-rows tr')].map((tr) => tr.textContent), rank: document.getElementById('b3-day-rank').textContent, modal: C.place.modal(), over: C.orders.over, earned: C.orders.earned, done: C.orders.done }; });
	await d.shot('city_day_end');
	A(de.open && de.modal && de.over && de.title === 'Day 1 is done' && de.rows.some((r) => r === 'Delivered' + de.done) && de.rows.some((r) => /^Maggie is happy\+\$\d/.test(r)) && de.rows.some((r) => /^Experience\+\d+/.test(r)) && /New Driver \d · \d+ \/ \d+ to the next/.test(de.rank), 'bringing it home ends the day: its screen adds up the deliveries, Maggie\'s bonus, the experience and the rank (' + de.rank + ')', J(de));
	await d.page.keyboard.press('ArrowUp'); await d.page.keyboard.press('KeyE');
	A((await d.F(() => window.__b333psCity.dayOpen())) && !(await ph()).open, 'that screen has the controls: nothing else opens over it');
	await d.page.keyboard.press('KeyZ');
	await waitFor(() => d.F(() => !window.__b333psCity.dayOpen()), 4000);
	const d2 = await d.F(() => { const C = window.__b333psCity; return { save: C.save(), stored: JSON.parse(localStorage.getItem('b333ps_save_v1')), cash: C.cash(), shown: document.getElementById('b3-tips').textContent, offers: C.orders.offers.length, dayNo: C.orders.dayNo, called: C.orders.called, over: C.orders.over, maggie: C.maggie.group.visible }; });
	await waitFor(() => d.F((c) => document.getElementById('b3-tips').textContent === '$' + c.toFixed(2), d2.cash), 4000);
	A(d2.save.day === 2 && J(d2.stored) === J(d2.save) && d2.cash === d2.save.cash && d2.cash >= cashBefore && d2.save.xp > 0 && d2.save.delivered === de.done && d2.offers === 2 && d2.dayNo === 2 && !d2.called && !d2.over, 'Z sleeps: day 2, the money ($' + d2.cash.toFixed(2) + '), experience and rating saved in this browser, and two new offers on the phone', J([d2, cashBefore]));
	// the page loaded again: the save is read back
	await d.page.reload({ waitUntil: 'domcontentloaded' });
	await d.page.waitForFunction(() => window.__b333psCity && window.__b333psCity.frames().frames > 3, { timeout: 60000 }); await d.page.evaluate(() => window.__b333psCity.calm());   // (tickets and weather have their own test: b333ps_lawpage_test)
	await waitFor(() => d.F((c) => document.getElementById('b3-tips').textContent === '$' + c.toFixed(2), d2.cash), 6000);
	const re = await d.F(() => { const C = window.__b333psCity; return { save: C.save(), cash: C.cash(), dayNo: C.orders.dayNo, stars: C.orders.stars.slice(), shown: document.getElementById('b3-tips').textContent }; });
	A(J(re.save) === J(d2.save) && re.cash === d2.cash && re.dayNo === 2 && J(re.stars) === J(d2.save.stars) && re.shown === '$' + d2.cash.toFixed(2), 'the page loaded again: it is still day 2, with the same money and rating', J(re));
	// the panel is the lot's, with the city's name on it
	await d.page.keyboard.press('Enter');
	const p = await d.F(() => ({ open: !document.getElementById('b3-panel').hidden, title: document.getElementById('b3-panel-title').textContent, boxes: document.querySelectorAll('#b3-tune input').length }));
	await d.page.keyboard.press('KeyX');
	A(p.open && p.title === 'Pawtucket' && p.boxes > 30 && (await d.F(() => document.getElementById('b3-panel').hidden)), 'Enter opens the panel of the car\'s numbers here too; X closes it');
	// a controller
	await d.page.keyboard.press('KeyC'); await sleep(200);
	await d.pad(7, true, 1); const padGo = await d.going(8); await d.pad(7, false);
	A(padGo && (await d.F(() => window.__b333psCity.source())) === 'pad' && d.errors.length === 0, 'a controller\'s right trigger drives it; no errors', J(d.errors.slice(0, 2)));
	const perf = await d.F(() => window.__b333psCity.frames());
	console.log(`      (drawing a frame took ${perf.drawMs.toFixed(1)} ms on this machine's software renderer; ${perf.slow} of ${perf.frames} frames over 12 ms)`);
	// ---------- the garage (stage 5): a save with money and rank; the day's screen sells vehicles and gear; Sleep keeps them
	await d.F(() => localStorage.setItem('b333ps_save_v1', JSON.stringify({ v: 1, day: 5, cash: 500, xp: 250, delivered: 20, stars: [5, 5], owned: ['hatch'], ride: 'hatch', gear: [] })));
	const load = async () => { await d.page.reload({ waitUntil: 'domcontentloaded' }); await d.page.waitForFunction(() => window.__b333psCity && window.__b333psCity.frames().frames > 3, { timeout: 60000 }); await d.page.evaluate(() => window.__b333psCity.calm()); };
	await load();
	const qg0 = await d.F(() => { const C = window.__b333psCity; return { ride: C.ride(), beeps: C.beeps.group.visible, top: C.car.tune.top, gear: C.orders.gear, cash: C.cash() }; });
	A(qg0.ride.id === 'hatch' && qg0.ride.look.kind === 'car' && !qg0.beeps && qg0.top === 38 && !qg0.gear.stack && qg0.cash === 500, 'a save in the hatchback: the car as it was, Beeps inside it out of sight', J(qg0));
	// ---------- the evening: it falls when the day is called (drawing only)
	const ev0 = await d.F(() => { const C = window.__b333psCity, m = C.scenery().town.material, cv = m.emissiveMap.image, px = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let panes = 0; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const o = ((j * 64 + 20) * cv.width + i * 64 + 32) * 4; if (px[o] > 100) panes++; } return { ...C.evening(), head: C.headLamps(), corner: px[0] + px[1] + px[2], panes, fog: C.look().tint, nightKids: C.scene.children.filter((m) => m.isGroup && m.children.some((k) => k.isPoints)).length }; });
	A(ev0.eve === 0 && ev0.lit === 0 && ev0.windows === 0 && !ev0.lampsOn && ev0.pools === 0 && ev0.carLamps === 0 && ev0.sun === 1 && !ev0.head.on && !ev0.head.tail && ev0.fog === '#8fd3ff', 'by day there is no evening: no window glows, no lamp is on, no car has its lamps lit, the sun is whole', J(ev0));
	A(ev0.corner === 0 && ev0.panes >= 4 && ev0.panes <= 11 && ev0.lamps > 50 && ev0.head.at.length === 2 && ev0.head.at[0][0] < 0 && ev0.head.at[1][0] > 0 && ev0.head.at[0][2] > 1.5, 'the glow of the windows is a sheet with some of the sixteen lit and plain wall dark; the hatchback has two headlamps at its nose', J({ corner: ev0.corner, panes: ev0.panes, lamps: ev0.lamps, at: ev0.head.at }));
	// ---------- the river is water (water.js; owner, 2026-12-04: "your car should fall in and be submerged")
	const wt0 = await d.F(() => {
		const C = window.__b333psCity, W = C.water(), R = C.roads; let mid = null;
		for (const line of R.rivers) for (let k = 1; k < line.length && !mid; k++) { const x = (line[k - 1][0] + line[k][0]) / 2, z = (line[k - 1][1] + line[k][1]) / 2; if (W.wet(x, z) && W.dist(x, z) < 1 && [[9, 0], [-9, 0], [0, 9], [0, -9]].every(([a, b]) => W.wet(x + a, z + b))) mid = { x, z }; }
		const was = C.car.pose(), out = { mid, was: { x: was.x, z: was.z }, dunked: W.dunked, dry: W.dry, startWet: W.wet(was.x, was.z), edges: C.scenery().ground.squares.some((q) => { const k = q.mesh.geometry.attributes.kind.array; for (let i = 0; i < k.length; i++) if (k[i] > 3.5) return true; return false; }) };
		C.car.place(mid.x, 0.9, mid.z, 0.3); return out;
	});
	const wtIn = await waitFor(() => d.F(() => window.__b333psCity.water().sinking), 6000), wtSplash = await waitFor(() => d.F(() => window.__b333psCity.water().splash), 1500);
	const wtUnder = await waitFor(() => d.F(() => { const C = window.__b333psCity; return C.water().sinking && C.car.pose().y < -1.2; }), 6000), wtMid = await d.F(() => { const C = window.__b333psCity, W = C.water(); return { splash: W.splash, dunked: W.dunked, type: C.car.body.bodyType(), said: document.getElementById('b3-pop').textContent }; });
	const wtOut = await waitFor(() => d.F(() => { const C = window.__b333psCity; return !C.water().sinking && C.car.pose().y > 0.2; }), 6000);
	await sleep(400);
	const wt1 = await d.F(() => { const C = window.__b333psCity, W = C.water(), p = C.car.pose(); return { x: p.x, y: p.y, z: p.z, wet: W.wet(p.x, p.z), far: W.dist(p.x, p.z), dry: W.dry, type: C.car.body.bodyType(), grounded: C.car.st.grounded, dunked: W.dunked, said: document.getElementById('b3-pop').textContent }; });
	A(wt0.mid && !wt0.startWet && wt0.edges && wtIn && wtUnder && wtMid.dunked === wt0.dunked + 1 && wtSplash && wtMid.type === 2 && /^Splash! Into the river/.test(wtMid.said), 'a car on the river is not held up: it goes in with a splash and sinks until its roof is under', J([wt0.mid, wtMid]));
	A(wtOut && !wt1.wet && wt1.far > 13 + 5 && Math.hypot(wt1.x - wt1.dry.x, wt1.z - wt1.dry.z) < 3 && wt1.type === 0 && wt1.dunked === wt0.dunked + 1, 'then it is fished out and put back on the road where it last stood clear of the water, and can be driven again', J(wt1));
	// out of the car and into the river before the game has taken one step: there is no bank behind him yet, so he goes back to the car's
	await d.F((m) => { const C = window.__b333psCity; C.getOut(); C.walker.put(m.x, m.z, 0); }, wt0.mid);
	const wqBack = await waitFor(() => d.F(() => { const C = window.__b333psCity; return !C.water().wet(C.walker.x, C.walker.z); }), 4000), wq = await d.F(() => { const C = window.__b333psCity, dry = C.water().dry, o = { x: C.walker.x, z: C.walker.z, dry }; C.getIn(); return o; });
	A(wqBack && Math.hypot(wq.x - wq.dry.x, wq.z - wq.dry.z) < 2, 'the same in his very first step out of the car: he is put back where the car last stood dry, not left in the river', J(wq));
	await sleep(2600);   // (the words are said again only after a while)
	const wd = await d.F(async () => {
		const C = window.__b333psCity, tick = () => new Promise((r) => setTimeout(r, 250)), mid = C.roads.rivers.length ? null : null; C.getOut(); const f = C.frames().frames; for (let k = 0; k < 40 && (k < 1 || C.frames().frames < f + 2); k++) await tick();
		const stood = { x: C.walker.x, z: C.walker.z }; return { stood, wetStood: C.water().wet(stood.x, stood.z) };
	});
	await d.F((m) => { const C = window.__b333psCity; C.walker.put(m.x, m.z, 0); }, wt0.mid);
	const wdBack = await waitFor(() => d.F(() => { const C = window.__b333psCity; return !C.water().wet(C.walker.x, C.walker.z); }), 4000), wd1 = await d.F(() => { const C = window.__b333psCity, o = { x: C.walker.x, z: C.walker.z, said: document.getElementById('b3-pop').textContent }; C.getIn(); return o; });
	A(!wd.wetStood && wdBack && Math.hypot(wd1.x - wd.stood.x, wd1.z - wd.stood.z) < 2 && wd1.said === 'Beeps does not swim', 'on foot he does not go in: put in the water he is back on the bank ("Beeps does not swim")', J([wd, wd1]));
	// ---------- the surfaces and the far distance (owner, 2026-12-04: "graphical improvements ... the environment")
	const waterT = await d.F(() => window.__b333psCity.scenery().ground.detail().time);
	await waitFor(() => d.F((t) => window.__b333psCity.scenery().ground.detail().time > t + 0.2, waterT), 6000);
	const env = await d.F(() => {
		const C = window.__b333psCity, S = C.scenery(), G = S.ground, sky = S.sky, wall = S.town.sheet.getContext('2d').getImageData(0, 0, 256, 256).data, at = (x, y) => wall[(y * 256 + x) * 4];
		const gr = G.sheets.grain.getContext('2d').getImageData(0, 0, 128, 128).data; let lo = [255, 255, 255], hi = [0, 0, 0]; for (let i = 0; i < gr.length; i += 4) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], gr[i + k]); hi[k] = Math.max(hi[k], gr[i + k]); }
		return { detail: G.detail(), was: 0, every: G.squares.every((q) => { const k = q.mesh.geometry.attributes.kind; return k && k.count === q.mesh.geometry.attributes.position.count; }), compiled: !!G.material.onBeforeCompile && G.squares.some((q) => q.mesh.visible),
			spread: hi.map((h, k) => h - lo[k]), corner: at(0, 0), board: at(4, 7), between: at(4, 3),
			hills: { on: sky.hills.visible, tris: sky.hills.geometry.index.count / 3, child: sky.hills.parent === sky.group }, sun: { on: sky.sun.visible, high: sky.sun.position.y > 300 }, stars: { on: sky.stars.visible, n: sky.stars.geometry.attributes.position.count } };
	});
	A(JSON.stringify(env.detail.kinds) === '[0,0.3,1,2,3]' && env.every && env.compiled && env.detail.time > waterT && env.spread.every((x) => x > 120), 'the ground has surfaces: the white lines of a playing field, lawns, tarmac, paving slabs and water, each point of every square marked with which it is, read from pictures with something in them; the water moves with the clock', J({ detail: env.detail, waterT, spread: env.spread }));
	A(env.corner === 255 && env.between === 255 && env.board < 245 && env.board > 200, 'the walls have faint boards across them, and the corner the roofs and doors are coloured from is still plain', J([env.corner, env.between, env.board]));
	A(env.hills.on && env.hills.tris === 192 && env.hills.child && env.sun.on && env.sun.high && !env.stars.on && env.stars.n === 260, 'beyond the map there are hazy hills all the way round; the sun is high by day and there are no stars', J(env));
	await d.F(() => { window.__b333psCity.orders.callIt(); });
	await waitFor(() => d.F(() => { const n = window.__b333psCity.orders.now; return !!n && n.maggie === true; }), 6000);
	const evRise = await waitFor(() => d.F(() => { const e = window.__b333psCity.evening(); return e.eve > 0.01 && e.eve < 1 && e.set == null; }), 8000);
	await d.F(() => { window.__b333psCity.evening(1); });
	await waitFor(() => d.F(() => window.__b333psCity.evening().lit === 1 && window.__b333psCity.headLamps().dark === 1), 6000);
	const ev1 = await d.F(() => { const C = window.__b333psCity, c = C.look().tint, n = parseInt(c.slice(1), 16); return { ...C.evening(), head: C.headLamps(), brake: C.brakeLamps(), fog: c, red: (n >> 16) & 255, blue: n & 255, cars: Math.min(40, C.traffic.cars.length), air: C.look().lights, f: C.frames() }; });
	await d.shot('city_evening');
	A(evRise && ev1.windows > 0.9 && ev1.lampsOn && ev1.pools === ev1.lamps && ev1.carLamps === ev1.cars * 4 && ev1.sun > 0.3 && ev1.sun < 0.6 && ev1.red > ev1.blue && ev1.air.every((k) => k >= 0.3 && k < 0.7), 'the day is called and the evening falls: the windows glow, every street lamp is on with its light on the ground, each car in the traffic has two lamps ahead and two behind, the sun is low and the air is warm', J(ev1));
	A(ev1.head.on && ev1.head.n === 2 && ev1.head.tail && !ev1.brake.on && ev1.f.calls < 230,   /* (the people who stand at their shop doors are a dozen draws each, and with the landmarks in, several shops are near here: 192) */ 'his own car has its headlamps on and its tail lamps lit low (not the brake lamps), and the evening is drawn in a few goes', J({ head: ev1.head, brake: ev1.brake, calls: ev1.f.calls }));
	const envEve = await d.F(() => { const sky = window.__b333psCity.scenery().sky; return { stars: sky.stars.visible, starLight: sky.stars.material.opacity, sunY: sky.sun.position.y, sunRed: sky.sun.material.color.r > sky.sun.material.color.b * 2, hills: sky.hills.visible }; });
	A(envEve.stars && envEve.starLight > 0.9 && envEve.sunY < 60 && envEve.sunY > 0 && envEve.sunRed && envEve.hills, 'in the evening the sun is low and orange over the hills, and the stars are out', J(envEve));
	await d.F(() => { window.__b333psCity.evening(null); });
	await d.F(() => { const C = window.__b333psCity; C.place.act(C.orders.now.from.door); C.place.act(C.places.home.door); });
	await waitFor(() => d.F(() => window.__b333psCity.dayOpen()), 4000);
	const shopNow = () => d.F(() => { const C = window.__b333psCity; return { head: document.getElementById('b3-shop-h').textContent, rows: [...document.querySelectorAll('#b3-shop .b3-shop-row')].map((r) => r.querySelector('b').textContent + '|' + r.querySelector('button').textContent + '|' + (r.querySelector('button').disabled ? 'off' : 'on')), focus: (document.querySelector('#b3-day .b3-focus') || {}).textContent, focused: document.querySelectorAll('#b3-day .b3-focus').length, states: C.shop(), pending: C.pending(), ride: C.ride().id, note: document.getElementById('b3-day-note').textContent }; });
	const qs1 = await shopNow();
	await d.shot('city_garage');
	A(qs1.rows.length === 11 && qs1.head === 'The garage · $500.00 to spend' && qs1.rows[0] === 'Skateboard|Buy $20|on' && qs1.rows[3] === 'Tired Hatchback|Riding|off' && qs1.rows[4] === 'Nana\'s Sedan|At Reliable 1|off' && qs1.rows[9] === 'Phone Mount|Buy $150|on' && qs1.rows[10] === 'Bungee Cords|At Reliable 2|off' && qs1.focus === 'Sleep' && qs1.focused === 1, 'the day\'s screen has the garage: what the money can buy, what waits on a rank, and what he rides', J(qs1.rows));
	await d.page.keyboard.press('ArrowDown');
	const qs2 = await shopNow();
	await d.page.keyboard.press('KeyZ');
	await waitFor(async () => (await shopNow()).pending.cash === 480, 4000);
	const qs3 = await shopNow();
	A(qs2.focus === 'Buy $20' && qs3.pending.cash === 480 && qs3.pending.ride === 'board' && qs3.rows[0] === 'Skateboard|Riding|off' && qs3.rows[3] === 'Tired Hatchback|Ride it|on' && qs3.head === 'The garage · $480.00 to spend' && qs3.note === 'Bought.' && qs3.focused === 1 && qs3.focus === 'Buy $60' && qs3.ride === 'hatch', 'Down and Z buy the skateboard: $20 gone, it is tomorrow\'s ride, and the hatchback can be taken back', J(qs3));
	await d.F(() => document.querySelector('#b3-shop button[data-id="mount"]').click());
	const qs4 = await shopNow();
	A(qs4.pending.cash === 330 && qs4.rows[9] === 'Phone Mount|Yours|off' && qs4.pending.gear.includes('mount') && (await d.F(() => localStorage.getItem('b333ps_save_v1'))).includes('"cash":500'), 'a press on its button buys the phone mount; nothing is kept until he sleeps', J(qs4.rows));
	for (let k = 0; k < 9; k++) await d.page.keyboard.press('ArrowUp');
	await d.page.keyboard.press('KeyZ');
	await waitFor(() => d.F(() => !window.__b333psCity.dayOpen()), 4000);
	await waitFor(() => d.F(() => { const C = window.__b333psCity; return C.ride().id === 'board' && C.car.st.grounded === 4 && C.car.pose().y < 0.35 && C.beeps.group.visible; }), 8000);   // (it is set down from a little above the road: wait for it to land)
	const qg1 = await d.F(() => { const C = window.__b333psCity, p = C.car.pose(); return { ride: C.ride(), beeps: C.beeps.group.visible, by: C.beeps.group.position.y - p.y, top: C.car.tune.top, gear: C.orders.gear, cash: C.cash(), save: C.save(), stored: JSON.parse(localStorage.getItem('b333ps_save_v1')), y: p.y, grounded: C.car.st.grounded, mode: C.mode() }; });
	await d.shot('city_skateboard');
	A(qg1.ride.id === 'board' && qg1.ride.look.kind === 'board' && qg1.ride.parts === 3 && qg1.beeps && Math.abs(qg1.by - 0.03) < 0.01 && qg1.top === 9 && qg1.gear.stack && qg1.gear.pace === 2.6 && qg1.cash === 330 && qg1.save.day === 6 && J(qg1.stored) === J(qg1.save) && J(qg1.save.owned) === J(['hatch', 'board']) && qg1.grounded === 4 && qg1.y < 0.5 && qg1.mode === 'drive', 'Sleep: the next day he is on the skateboard (seen standing on it), with the mount, and it is all saved', J(qg1));
	await d.page.keyboard.down('ArrowUp'); const rolled = await d.going(6); await sleep(1500); const fast = (await d.state()).speed; await d.page.keyboard.up('ArrowUp');
	A(rolled && fast < 9.5, 'the skateboard rolls on the same keys, at its own speed (' + fast.toFixed(1) + ' m/s; the car does 38)', String(fast));
	// the mount: with one order in hand, the phone takes a second
	await d.F(() => { const C = window.__b333psCity; C.orders.accept(C.orders.offers[0].id, { x: C.car.pose().x, z: C.car.pose().z }); });
	await waitFor(() => d.F(() => window.__b333psCity.orders.offers.length > 0), 12000);
	await d.page.keyboard.press('KeyE'); await waitFor(async () => (await ph()).open, 4000);
	const qst0 = await d.F(() => { const b = document.querySelector('#b3-phone .b3-ph-card button'); return { text: b.textContent, off: b.disabled }; });
	await d.page.keyboard.press('KeyZ');
	await waitFor(() => d.F(() => !!window.__b333psCity.orders.next), 4000);
	await waitFor(() => d.F(() => / · then /.test(document.getElementById('b3-task').textContent)), 4000);   // (the dashboard is redrawn a frame later)
	const qst1 = await d.F(() => { const C = window.__b333psCity; return { next: !!C.orders.next, task: document.getElementById('b3-task').textContent, can: C.orders.canAccept() }; });
	A(qst0.text === 'Accept as next' && !qst0.off && qst1.next && / · then /.test(qst1.task) && !qst1.can, 'with the mount the phone offers "Accept as next": a second order waits behind the first, and the dashboard names it', J([qst0, qst1]));
	await load();
	const qg2 = await d.F(() => { const C = window.__b333psCity; return { ride: C.ride().id, beeps: C.beeps.group.visible, stack: C.orders.gear.stack, cash: C.cash() }; });
	A(qg2.ride === 'board' && qg2.beeps && qg2.stack && qg2.cash === 330 && d.errors.length === 0, 'the page loaded again: still the skateboard and the mount; no errors', J([qg2, d.errors.slice(0, 2)]));
	await d.ctx.close();

	// ---------- a phone, on its side and upright
	for (const [name, vp] of [['on its side', { width: 844, height: 390, deviceScaleFactor: 2, isMobile: true, hasTouch: true }], ['upright', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }]]) {
		const m = await open(vp);
		const lay = await m.F(() => { const r = (sel) => { const q = document.querySelector(sel).getBoundingClientRect(); return { x: q.left, y: q.top, r: q.right, b: q.bottom, w: q.width, h: q.height }; }; return { map: r('#b3-map'), wheel: r('#b3-wheel'), gas: r('.b3-tb-gas'), drift: r('.b3-tb-drift'), task: r('#b3-task'), menu: r('#b3-menu-btn'), credit: r('#b3-credit'), vw: innerWidth, vh: innerHeight, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
		const apart = (a, b) => a.r <= b.x || b.r <= a.x || a.b <= b.y || b.b <= a.y, on = (q) => q.x >= 0 && q.y >= 0 && q.r <= lay.vw + 0.5 && q.b <= lay.vh + 0.5;
		A(lay.wide && [lay.map, lay.wheel, lay.gas, lay.drift, lay.menu].every(on) && apart(lay.map, lay.wheel) && apart(lay.map, lay.task) && apart(lay.map, lay.menu) && apart(lay.wheel, lay.drift) && lay.map.w >= 100, `phone ${name}: the map, the wheel and the pedals are all on the screen and clear of each other`, J(lay));
		const cdp = await m.page.createCDPSession(), gas = { x: lay.gas.x + lay.gas.w / 2, y: lay.gas.y + lay.gas.h / 2, id: 1 };
		await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [gas] });
		const went = await m.going(6);
		await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
		A(went && m.errors.length === 0, `phone ${name}: a thumb on Gas drives off; no errors`, J(m.errors.slice(0, 2)));
		// the game's phone, by thumb: the button is on the screen and clear of the others; a tap opens it, inside the screen
		const pb = await m.F(() => { const r = (sel) => { const q = document.querySelector(sel).getBoundingClientRect(); return { x: q.left, y: q.top, r: q.right, b: q.bottom }; }; return { phone: r('#b3-phone-btn'), menu: r('#b3-menu-btn'), back: r('#b3-back-btn'), out: r('#b3-out-btn'), map: r('#b3-map'), task: r('#b3-task') }; });
		await m.page.tap('#b3-phone-btn');
		await waitFor(() => m.F(() => !document.getElementById('b3-phone').hidden && document.querySelectorAll('#b3-phone .b3-ph-card').length > 0), 4000);
		const box = await m.F(() => { const q = document.getElementById('b3-phone').getBoundingClientRect(); return { x: q.left, y: q.top, r: q.right, b: q.bottom, hidden: document.getElementById('b3-phone').hidden }; });
		await m.shot('city_phone_app_' + (vp.width > vp.height ? 'side' : 'upright'));
		await m.page.tap('#b3-phone [data-do=accept]');
		const tapped = await waitFor(() => m.F(() => window.__b333psCity.orders.now !== null && document.getElementById('b3-phone').hidden), 4000);
		A(on(pb.phone) && [pb.menu, pb.back, pb.out, pb.map, pb.task].every((q) => apart(pb.phone, q)) && apart(pb.out, pb.task) && apart(pb.map, pb.task) && !box.hidden && on(box) && tapped, `phone ${name}: the Phone button is clear of the others and of the dashboard's line; a tap opens the phone inside the screen, and a tap on Accept takes the order`, J([pb, box, tapped]));
		await m.shot('city_phone_' + (vp.width > vp.height ? 'side' : 'upright'));
		await m.ctx.close();
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }

await browser.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
