// b333ps_regionspage_test.mjs — b333ps simulator, stage 6: the roads between the regions, in a real browser
// (b333ps/city.html; regions.js says which map, city.js drives it).
//   a new save    both roads out of Pawtucket are shut, and say which rank opens them
//   at Regular 1  the road to Providence is open: not with an order in hand; with none, driving onto its mark loads
//                 Providence, and the day so far (money, deliveries, rating) comes along
//   Providence    its own streets, landmarks and restaurants, drawn; the car drives; a pothole knocks it back
//   the way home  the day called in Providence: Maggie's order is picked up there, carried up I-95, handed over at
//                 home in Pawtucket, and the day's screen counts the Providence delivery
//   loading again is the day where it was left, in its region (a new day is the morning in Pawtucket); a trip made up for a region the rank has not opened is ignored
//   East Providence loads at Reliable 1, with its potholes
//   SHOTS=<dir> writes screenshots.   node overworld/tests/b333ps_regionspage_test.mjs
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
const PORT = 9698;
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

try {
	const ctx = await browser.createBrowserContext(), page = await ctx.newPage();
	await page.setViewport({ width: 1280, height: 720 });
	const errors = [];
	page.on('pageerror', (e) => errors.push(e.message));
	page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|Failed to load resource|api\//i.test(m.text())) errors.push('console: ' + m.text()); });
	await page.evaluateOnNewDocument(() => { try { localStorage.setItem('micatro_sfx', '0'); } catch (e) { /* ignore */ } });
	const F = (fn, ...a) => page.evaluate(fn, ...a);
	const shot = async (name) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, name + '.png') }); };
	const ready = (region, ms = 90000) => waitFor(() => F((r) => !!window.__b333psCity && window.__b333psCity.region === r && window.__b333psCity.frames().frames > 3 && !window.__b333psCity.leaving() && (window.__b333psCity.calm(), true), region), ms);   // (calm: tickets and weather have their own test, b333ps_lawpage_test)
	const load = async (region = 'pawtucket') => { await page.reload({ waitUntil: 'domcontentloaded' }); return ready(region); };
	const setSave = (s) => F((s) => localStorage.setItem('b333ps_save_v1', JSON.stringify(s)), s);
	const popText = () => F(() => document.getElementById('b3-pop').textContent);
	/** Put the car on the mark of the road to `to`, as if it had driven there. */
	const toGate = (to) => F((to) => { const C = window.__b333psCity, g = C.gates.find((q) => q.to === to); C.car.place(g.out.x, 0.9, g.out.z, g.out.yaw); }, to);
	const offGate = () => F(() => { const C = window.__b333psCity; C.car.place(C.plan.start.x, 0.9, C.plan.start.z, C.plan.start.yaw); });
	const xpFor = (step) => { let n = 0; for (let i = 0; i < step; i++) n += 40 + 15 * i; return n; };
	const save = (xp, more) => ({ v: 1, day: 3, cash: 100, xp, delivered: 9, stars: [5, 5, 4], owned: ['hatch'], ride: 'hatch', gear: [], ...more });

	await page.goto(`http://localhost:${PORT}/b333ps/city.html`, { waitUntil: 'domcontentloaded' });
	A(await ready('pawtucket'), 'the page loads in Pawtucket');

	// ---------- a new save: both roads are shut
	const g0 = await F(() => { const C = window.__b333psCity; return { region: C.region, came: C.cameBy, gates: C.gates.map((g) => ({ to: g.to, open: g.open, says: g.says, name: g.name })), holes: C.holes.length, title: document.title, panel: document.getElementById('b3-panel-title').textContent }; });
	A(g0.region === 'pawtucket' && g0.came === null && J(g0.gates) === J([{ to: 'providence', open: false, says: 'I-95 South', name: 'Providence' }, { to: 'eastprov', open: false, says: 'Route 114 South', name: 'East Providence' }]) && g0.holes === 10 && /Pawtucket/.test(g0.title) && g0.panel === 'Pawtucket', 'a new save: Pawtucket has a road to Providence and one to East Providence, both shut', J(g0));
	await toGate('providence');
	await waitFor(async () => /opens at/.test(await popText()), 5000);
	const shut = await popText();
	await sleep(700);
	A(shut === 'Providence opens at Regular 1' && await F(() => window.__b333psCity.region === 'pawtucket' && !window.__b333psCity.leaving() && sessionStorage.getItem('b333ps_trip_v1') === null), 'on the shut road\'s mark: "Providence opens at Regular 1", and you stay', shut);
	await shot('regions_shut');

	// ---------- a made-up trip does not open a region
	await F(() => sessionStorage.setItem('b333ps_trip_v1', JSON.stringify({ v: 1, from: 'pawtucket', to: 'providence', day: 1, cash: 5000, carried: { done: 9, cancelled: 0, earned: 900, stars: [5], log: [], called: false, maggie: null } })));
	await load('pawtucket');
	A(await F(() => window.__b333psCity.region === 'pawtucket' && window.__b333psCity.cash() === 0 && window.__b333psCity.orders.done === 0 && sessionStorage.getItem('b333ps_trip_v1') === null), 'a trip made up for a region the rank has not opened is ignored (and thrown away): Pawtucket, with nothing');

	// ---------- Regular 1: the road to Providence is open
	await setSave(save(xpFor(3)));
	await load('pawtucket');
	const g1 = await F(() => { const C = window.__b333psCity; return { gates: C.gates.map((g) => g.open), cash: C.cash() }; });
	A(J(g1.gates) === J([true, false]) && g1.cash === 100, 'at Regular 1 the road to Providence is open and the one to East Providence is not', J(g1));
	await F(() => { const C = window.__b333psCity, p = C.car.pose(); C.orders.accept(C.orders.offers[0].id, { x: p.x, z: p.z }); });
	await toGate('providence');
	await waitFor(async () => /Finish/.test(await popText()), 5000);
	const held = await popText();
	A(held === 'Finish your order first' && await F(() => !window.__b333psCity.leaving()), 'with an order in hand the road is not taken: "Finish your order first"', held);
	await offGate();
	const paid = await F(() => { const C = window.__b333psCity, n = C.orders.now; C.place.act(n.from.door); C.place.act(n.to.door); return { cash: C.cash(), done: C.orders.done, stars: C.orders.stars.slice() }; });
	A(paid.done === 1 && paid.cash > 100, 'the order is delivered in Pawtucket: $' + paid.cash.toFixed(2), J(paid));
	await toGate('providence');
	A(await waitFor(() => F(() => window.__b333psCity.leaving() === 'providence'), 5000), 'with none in hand, driving onto the mark takes the road: I-95 South to Providence');
	A(await ready('providence'), 'Providence loads');
	await sleep(600);

	// ---------- Providence
	const pv = await F(() => {
		const C = window.__b333psCity, p = C.car.pose(), g = C.gates.find((q) => q.to === 'pawtucket');
		return { region: C.region, came: C.cameBy, cash: C.cash(), done: C.orders.done, stars: C.orders.stars.slice(), offers: C.orders.offers.length, at: Math.hypot(p.x - g.in.x, p.z - g.in.z), y: p.y, title: document.title, panel: document.getElementById('b3-panel-title').textContent, street: document.getElementById('b3-task').textContent,
			gates: C.gates.map((q) => q.to + ':' + q.open), buildings: C.plan.buildings.length, lands: C.plan.buildings.filter((b) => b.name).map((b) => b.name), models: C.scenery().town.models, props: C.plan.props.map((q) => q.name), rest: C.places.restaurants.length, traffic: C.traffic.cars.length, peds: C.peds.peds.length, credit: document.getElementById('b3-credit').textContent, trip: sessionStorage.getItem('b333ps_trip_v1'), calls: C.frames().calls, homeSign: C.scene ? null : undefined };
	});
	A(pv.region === 'providence' && pv.came === 'pawtucket' && pv.cash === paid.cash && pv.done === 1 && J(pv.stars) === J(paid.stars) && pv.offers === 2 && pv.trip === null, 'the day came along: the same $' + paid.cash.toFixed(2) + ', 1 delivered, the same rating; Providence\'s own offers on the phone', J(pv));
	// (the shops spread over this map too: five in Providence, someone at each door, and each can be talked to)
	const pvShop = await F(() => { const C = window.__b333psCity, s = C.shops.find((q) => q.kind === 'variety'); C.talkTo(s.id); const open = C.talkBox.isOpen(), who = document.querySelector('#b3-talk .b3-talk-who').textContent; C.talkBox.close(); return { n: C.shops.length, ids: C.shops.map((q) => q.id), open, who, want: s.who, title: s.title, figs: C.scene.children.filter((m) => m.userData.shop && String(m.userData.shop).startsWith('store:providence:')).length, shut: !C.talkBox.isOpen() && !C.place.modal() }; });
	A(pvShop.n === 5 && pvShop.ids.every((id) => id.startsWith('store:providence:')) && pvShop.figs === 5 && pvShop.open && pvShop.who === pvShop.want && pvShop.shut, 'Providence has five shops of its own, someone at the door of each: ' + pvShop.want + ' at ' + pvShop.title + ' can be talked to', J(pvShop));
	A(pv.at < 3 && pv.y < 1.2 && /Providence/.test(pv.title) && pv.panel === 'Providence' && J(pv.gates) === J(['pawtucket:true', 'eastprov:false']), 'the car is where I-95 comes into Providence; the page says Providence; the road back is open, the one to East Providence is not', J([pv.at, pv.y, pv.title, pv.gates]));
	// (owner, 2026-12-07: "look up all the landmarks & monuments in these areas so you can model them correctly")
	A(pv.models >= 68 && ['The Point Street Bridge', 'The Hurricane Barrier', 'The Iway bridge', 'The Arch on Federal Hill', 'The river footbridge'].every((n) => pv.props.includes(n)) && ['The First Baptist Church in America', 'The Arcade', 'The Biltmore', 'The World War I Memorial', 'Roger Williams, at Prospect Terrace', 'The Cranston Street Armory'].every((n) => pv.lands.includes(n)), 'its landmarks and monuments are drawn as what they are: ' + pv.models + ' models (' + pv.props.length + ' of them things nothing can hit: the bridges, the barrier, the arch)', J([pv.models, pv.lands.length, pv.props]));
	A(pv.buildings > 2200 /* (2,330 since the buildings beside a real store are shops, which are bigger than houses: business.js) */ && ['The State House', 'The Superman Building', 'The Big Blue Bug', 'The Mall', 'Brown University'].every((n) => pv.lands.includes(n)) && pv.rest === 26 && pv.traffic >= 30 && pv.peds >= 28 && /OpenStreetMap/.test(pv.credit), 'Providence is laid out: ' + pv.buildings + ' buildings, its landmarks, 26 restaurants, ' + pv.traffic + ' cars and ' + pv.peds + ' people; the map is credited', J([pv.lands, pv.rest, pv.traffic, pv.peds]));
	await shot('regions_providence');
	await page.keyboard.down('ArrowUp');
	const went = await waitFor(async () => (await F(() => window.__b333psCity.state())).speed >= 10, 25000);
	await page.keyboard.up('ArrowUp');
	A(went, 'the car drives off down the highway into town');
	// a look at downtown, and a frame's cost there
	await F(() => { const C = window.__b333psCity, b = C.plan.buildings.find((q) => q.name === 'City Hall'), n = C.nearest(b.x, b.z, 80); C.car.place(n.x, 0.9, n.z, Math.atan2(n.dx, n.dz)); });
	await sleep(1500);
	await shot('regions_downtown');
	const cost = await F(() => { const f = window.__b333psCity.frames(); return { calls: f.calls, tris: f.triangles }; });
	A(cost.calls > 0 && cost.calls < 140, 'downtown is drawn in ' + cost.calls + ' calls', J(cost));
	// a pothole: over it at speed
	const hole = await F(() => {
		const C = window.__b333psCity, h = C.holes[0], n = C.nearest(h.x, h.z, 20), x = h.x - n.dx * 9, z = h.z - n.dz * 9;
		C.car.place(x, 0.9, z, Math.atan2(n.dx, n.dz)); return { n: C.holes.length, hit: C.potholesHit() };
	});
	await sleep(500);
	await F(() => { const C = window.__b333psCity, h = C.holes[0], n = C.nearest(h.x, h.z, 20); C.car.body.setLinvel({ x: n.dx * 14, y: 0, z: n.dz * 14 }, true); });
	const hitIt = await waitFor(() => F(() => window.__b333psCity.potholesHit() > 0), 5000), said = await popText();
	A(hole.n === 8 && hole.hit === 0 && hitIt && /^Pothole!/.test(said), 'a pothole, taken at speed: "Pothole!"', J([hole, said]));

	// ---------- the way home: the day called in Providence
	await F(() => { window.__b333psCity.orders.callIt(); });
	await waitFor(() => F(() => { const n = window.__b333psCity.orders.now; return !!n && n.maggie === true; }), 6000);
	await toGate('pawtucket');
	await waitFor(async () => /^Pick up/.test(await popText()), 8000);
	const notYet = await popText();
	await offGate();
	const mg = await F(() => { const C = window.__b333psCity, n = C.orders.now, g = C.gates.find((q) => q.to === 'pawtucket'); C.place.act(n.from.door); return { got: n.got, from: n.from.name, mark: C.orders.target(), gate: { x: g.out.x, z: g.out.z }, maggie: C.maggie.group.visible, blocked: C.orders.blocked() }; });
	await waitFor(() => F(() => /I-95 North to Pawtucket/.test(document.getElementById('b3-task').textContent)), 4000);
	const task = await F(() => document.getElementById('b3-task').textContent);
	A(notYet === 'Pick up Maggie\'s order first' && mg.got && J(mg.mark) === J(mg.gate) && !mg.maggie && mg.blocked === '' && /Take Maggie .*: home, I-95 North to Pawtucket/.test(task), 'Maggie\'s order: not out of town before it is picked up; then the mark is I-95 North, and the dashboard says so', J([notYet, mg, task]));
	await toGate('pawtucket');
	A(await waitFor(() => F(() => window.__b333psCity.leaving() === 'pawtucket'), 5000) && await ready('pawtucket'), 'onto the mark: I-95 North, and Pawtucket loads');
	await sleep(500);
	const hm = await F(() => { const C = window.__b333psCity, n = C.orders.now, p = C.car.pose(), g = C.gates.find((q) => q.to === 'providence'); return { came: C.cameBy, maggie: !!n && n.maggie, got: !!n && n.got, from: n && n.from.name, home: !!n && n.to.b === C.places.home.b, ticks: n && n.ticks, cash: C.cash(), done: C.orders.done, called: C.orders.called, offers: C.orders.offers.length, at: Math.hypot(p.x - g.in.x, p.z - g.in.z), seen: C.maggie.group.visible, task: document.getElementById('b3-task').textContent }; });
	A(hm.came === 'providence' && hm.maggie && hm.got && hm.from === mg.from && hm.home && hm.ticks > 10 && hm.cash === paid.cash && hm.done === 1 && hm.called && hm.offers === 0 && hm.at < 3 && hm.seen, 'back in Pawtucket where I-95 comes in, her order from ' + mg.from + ' in hand, its clock still running, bound for home; she is at the door', J(hm));
	await shot('regions_home_again');
	await F(() => { const C = window.__b333psCity; C.place.act(C.places.home.door); });
	await waitFor(() => F(() => window.__b333psCity.dayOpen()), 4000);
	const day = await F(() => ({ open: window.__b333psCity.dayOpen(), title: document.getElementById('b3-day-title').textContent, rows: [...document.querySelectorAll('#b3-day-rows tr')].map((r) => r.textContent) }));
	A(day.open && day.title === 'Day 3 is done' && day.rows[0] === 'Delivered1', 'home: the day\'s screen, counting the delivery made before the trip', J(day));
	await F(() => document.getElementById('b3-day-sleep').click());
	await waitFor(() => F(() => !window.__b333psCity.dayOpen()), 4000);
	const slept = await F(() => { const C = window.__b333psCity; return { save: C.save(), stored: JSON.parse(localStorage.getItem('b333ps_save_v1')), region: C.region }; });
	A(slept.save.day === 4 && slept.save.delivered === 10 && slept.save.cash >= paid.cash && slept.save.xp > xpFor(3) && J(slept.save) === J(slept.stored) && slept.region === 'pawtucket', 'Sleep: day 4, saved, with the day\'s money and experience', J(slept.save));

	// ---------- loading the page again in another region: the day is where it was left (it was the morning in Pawtucket before the day in hand was kept)
	await toGate('providence');
	await ready('providence');
	const inProv = await F(() => ({ done: window.__b333psCity.orders.done, cash: window.__b333psCity.cash() }));
	await load('providence');
	A(await F((w) => window.__b333psCity.region === 'providence' && window.__b333psCity.cameBy === null && window.__b333psCity.orders.done === w.done && window.__b333psCity.cash() === w.cash, inProv), 'loading the page again while in Providence: still Providence, with the day as it was');
	// (the next save is another day: what was kept of this one is dropped, and it is the morning in Pawtucket)

	// ---------- East Providence, at Reliable 1
	await setSave(save(xpFor(6), { day: 7 }));
	await load('pawtucket');
	const g2 = await F(() => window.__b333psCity.gates.map((g) => g.open));
	await toGate('eastprov');
	A(J(g2) === J([true, true]) && await ready('eastprov'), 'at Reliable 1 both roads are open; Route 114 South loads East Providence');
	await sleep(600);
	const ep = await F(() => { const C = window.__b333psCity, p = C.car.pose(); return { came: C.cameBy, title: document.title, holes: C.holes.length, rest: C.places.restaurants.map((q) => q.name), buildings: C.plan.buildings.length, gates: C.gates.map((q) => q.to + ':' + q.says), y: p.y, traffic: C.traffic.cars.length, calls: C.frames().calls }; });
	A(ep.came === 'pawtucket' && /East Providence/.test(ep.title) && ep.holes === 46 && ep.rest.length === 17 && ep.rest.includes("Miller's Roast Beef") && ep.buildings > 1400 && J(ep.gates) === J(['providence:I-195 West', 'pawtucket:Route 114 North']) && ep.y < 1.2 && ep.traffic <= 18, 'East Providence: its 17 restaurants, 46 potholes, little traffic, and roads to Providence and back to Pawtucket', J(ep));
	await shot('regions_eastprov');
	await toGate('providence');
	A(await ready('providence') && await F(() => window.__b333psCity.cameBy === 'eastprov' && window.__b333psCity.gates.every((g) => g.open)), 'I-195 West: from East Providence into Providence, where the bridge comes in');
	await sleep(500);
	const br = await F(() => { const C = window.__b333psCity, p = C.car.pose(), g = C.gates.find((q) => q.to === 'eastprov'); return { at: Math.hypot(p.x - g.in.x, p.z - g.in.z), y: p.y, grounded: C.car.st.grounded }; });
	A(br.at < 3 && br.y < 1.2, 'the car is on the road there', J(br));
	A(errors.length === 0, 'no errors on the page through all of it', J(errors.slice(0, 3)));
	await ctx.close();
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }

await browser.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
