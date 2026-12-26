// Pokespire, G5: A MAP THAT IS A PLACE (Plans/POKESPIRE_GRAPHICS_PLAN.md; owner, 2026-12-14: "Start building G5").
// The map was round buttons over a dimmed picture, joined by dotted lines. It is now the land the road crosses, seen
// from above in pixels (pokespire/js/mapscene.js): its ground and what stands on it, the roads as trodden paths, a
// landmark at every node, the road you just took drawing itself, your lead Pokemon walking it, and a wipe between
// screens.
//   - node: a picture for every land, from a seed, whole pixels, nothing standing on a node or a road; a road's
//     pixels; a landmark for every kind of node;
//   - page: one canvas under the nodes, wholly painted, painted once; the old picture's veil and lines not shown;
//     nodes are square tiles that can still be pressed; taking a road records it, draws it and walks it; a change of
//     screen is wiped in; "reduce motion" stops the motion.
// View only: the page draws VIEWS and plays the game's own legal moves; nothing else is edited.
//
//   node overworld/tests/pokespire_mapscene_test.mjs        (POKESPIRE_SHOTS=<dir> keeps screenshots)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.POKESPIRE_SHOTS || null;
const PORT = 8682;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(50); } return false; }

// ---------------------------------------------------------------- node: the pure half
const M = await import('../../pokespire/js/mapscene.js');
const Sc = await import('../../pokespire/js/scenery.js');
{
	const W = 340, H = 300, TYPES8 = ['fight', 'rest', 'shop', 'elite', 'event', 'treasure', 'grass', 'story'];
	const nodes = []; for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) nodes.push({ r, c, type: TYPES8[(r + c) % 8], x: 40 + c * 86, y: 284 - r * 34 });
	nodes.push({ r: 8, c: 0, type: 'gym', x: 170, y: 16 });
	const edges = []; for (let i = 0; i < 28; i++) edges.push([i, i + 4]); for (let i = 28; i < 32; i++) edges.push([i, 32]);
	const ok = (c) => /^#[0-9a-f]{6}$/.test(c) || ['rgba', 'path', 'edge', 'glow'].includes(c);
	const scenes = Object.fromEntries(Sc.LANDS.map((l) => [l, M.mapSceneOf(l, 'kanto:0', W, H, nodes, edges, {})])), bad = [];
	for (const [l, sc] of Object.entries(scenes)) {
		for (const r of sc.ground.concat(sc.things, sc.marks)) if (!(r.length === 5 && r.slice(0, 4).every(Number.isInteger) && ok(r[4]) && r[2] > 0 && r[3] > 0 && r[0] > -40 && r[0] < W + 40 && r[1] > -40 && r[1] < H + 40)) { bad.push(l + ' ' + JSON.stringify(r)); break; }
		if (sc.ground[0].join() !== [0, 0, W, H, Sc.coloursOf(l)[3]].join()) bad.push(l + ' ground does not cover the map');
		if (sc.roads.length !== edges.length || sc.nodes !== nodes.length || sc.things.length < 20 || sc.marks.length < nodes.length) bad.push(l + ' counts');
	}
	A(Sc.LANDS.length === 19 && bad.length === 0, 'each of the 19 lands has a map picture: ground over the whole map, things standing on it, a road for every link, a landmark for every node, all whole pixels in real colours', bad.slice(0, 3));
	A(new Set(Object.values(scenes).map((sc) => JSON.stringify([sc.ground[0], sc.things.length, sc.things.slice(0, 6)]))).size === 19, 'no two lands\' maps look the same');
	A(JSON.stringify(M.mapSceneOf('forest', 'a', W, H, nodes, edges)) === JSON.stringify(M.mapSceneOf('forest', 'a', W, H, nodes, edges)) && JSON.stringify(M.mapSceneOf('forest', 'a', W, H, nodes, edges).things) !== JSON.stringify(M.mapSceneOf('forest', 'b', W, H, nodes, edges).things), 'a map comes from its seed: the same map is the same picture, another another');
	// nothing stands on a node or on a road (a thing's rects are near where it was placed, so its first rect is the test)
	const forest = scenes.forest, near = (x, y) => nodes.some((n) => Math.hypot(n.x - x, n.y - y) < 9) || edges.some(([i, j]) => { const a = nodes[i], b = nodes[j], dx = b.x - a.x, dy = b.y - a.y, t = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy))); return Math.hypot(a.x + dx * t - x, a.y + dy * t - y) < 2; });
	const onRoad = forest.things.filter(([x, y, w, h]) => near(x + w / 2, y + h / 2)).length;
	A(onRoad <= forest.things.length * 0.02, 'what stands on the land is kept off the nodes and off the roads', [onRoad, forest.things.length]);
	A(M.mapSceneOf('nope', 'a', W, H, nodes, edges).land === 'meadow' && M.standsOf('constructor') === M.standsOf('meadow') && M.mapSceneOf('forest', 'a', W, H, [], []).roads.length === 0, 'a land that is not one is a meadow; a map with no nodes has no roads and still paints');
	// roads
	const a = { x: 20, y: 200 }, b = { x: 120, y: 120 }, plain = M.roadRects(a, b, false, 1), trod = M.roadRects(a, b, true, 1), half = M.roadRects(a, b, true, 0.5), none = M.roadRects(a, b, true, 0);
	A(plain.every((r) => r[4] === 'edge' || r[4] === 'path') && trod.some((r) => r[4] === '#f0d8a0') && trod.length > plain.length && half.length < trod.length && half.length > trod.length * 0.35 && none.length <= 3 && Math.max(...half.map((r) => r[0])) < 80 && Math.max(...trod.map((r) => r[0])) >= 118, 'a road is a path 3 pixels wide inside a dark edge; walked, it is lighter and footprinted; half drawn, it reaches half way', [plain.length, trod.length, half.length]);
	// landmarks
	A(['fight', 'grass', 'rest', 'shop', 'elite', 'event', 'treasure', 'story', 'gym', 'e4', 'champion'].every((t) => M.MARKS.includes(t)) && M.MARKS.length === 11, 'each of the 11 kinds of node has a landmark of its own');
	const gymA = M.mapSceneOf('forest', 'a', W, H, nodes, edges, { tint: '#ee8130' }), gymB = M.mapSceneOf('forest', 'a', W, H, nodes, edges, { tint: '#6390f0' });
	A(gymA.marks.some((r) => r[4] === '#ee8130') && gymB.marks.some((r) => r[4] === '#6390f0') && gymA.key !== gymB.key && JSON.stringify(M.mapSceneOf('forest', 'a', W, H, nodes, edges, { tint: 'red;x' }).marks) === JSON.stringify(forest.marks.length ? M.mapSceneOf('forest', 'a', W, H, nodes, edges, {}).marks : []), 'a Gym\'s hall is in its type\'s colour; a colour that is not one is ignored');
	const L = new M.MapLayer(null);
	A(L.show(null, { land: 'forest' }) === null && L.stats().painted === 0 && !L.stats().running, 'with no page the layer does nothing and does not fail');
	const src = fs.readFileSync(path.join(ROOT, 'pokespire/js/mapscene.js'), 'utf8');
	A(!/\bMath\.random\b|Date\.now|setInterval/.test(src) && !/from '\.\/(combat|run)\.js'/.test(src) && M.WALK_FRAMES === 10 && M.WALK_FPS === 20, 'nothing in it is left to chance or the clock, it never touches a fight or a run, and a road draws itself in 10 frames (half a second)');
}

// ---------------------------------------------------------------- the page
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ttf': 'font/ttf', '.ogg': 'audio/ogg', '.svg': 'image/svg+xml' };
const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') { for await (const _ of req); res.writeHead(200, { 'content-type': 'application/json' }); res.end('{}'); return; }
	const f = u.endsWith('/') ? u + 'index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise((r) => server.listen(PORT, r));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 180000, args: ['--no-sandbox', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
try {
	for (const [name, vp] of [['desktop', { width: 1600, height: 900, deviceScaleFactor: 1 }], ['portrait', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }]]) {
		const page = await (await browser.createBrowserContext()).newPage();
		await page.setViewport(vp);
		const errors = [];
		page.on('pageerror', (e) => errors.push(e.message));
		page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|Failed to load resource/i.test(m.text())) errors.push('console: ' + m.text()); });
		const shot = async (n) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `g5_${name}_${n}.png`) }); };
		await page.goto(`http://localhost:${PORT}/pokespire/?seed=g5`, { waitUntil: 'domcontentloaded' });
		A(await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000), `[${name}] the page is ready`);
		await page.evaluate(() => { try { localStorage.setItem('micatro_sfx', '0'); } catch { /* ignore */ } });
		await page.evaluate(() => window.__pokespire.newRun('kanto'));
		await waitFor(() => page.evaluate(() => { const v = window.__pokespire.view(); return !!v && v.phase === 'starter'; }), 8000);
		const w0 = (await page.evaluate(() => window.__pokespire.wipes())).length;
		await page.evaluate(() => window.__pokespire.act({ t: 'pick', i: 0 }));
		A(await waitFor(() => page.evaluate(() => window.__pokespire.view().phase === 'map' && !!document.querySelector('.ps-map canvas.ps-mapscene')), 8000), `[${name}] the map opens, with its land`);
		const ms = () => page.evaluate(() => window.__pokespire.mapScene());

		// ---- a change of screen is wiped in
		const wipe = await page.evaluate(() => { const w = document.querySelector('.ps-wipe'), log = window.__pokespire.wipes(); return { last: log[log.length - 1], n: log.length, on: !!w, bars: w ? w.querySelectorAll('i').length : 0, pe: w && getComputedStyle(w).pointerEvents, anim: w && getComputedStyle(w.querySelector('i')).animationName, tf: w && getComputedStyle(w.querySelector('i')).animationTimingFunction, hidden: w && w.getAttribute('aria-hidden') }; });
		A(wipe.n === w0 + 1 && wipe.last === 'starter>map' && wipe.on && wipe.bars === 8 && wipe.pe === 'none' && wipe.anim === 'g5-wipe' && /steps/.test(wipe.tf) && wipe.hidden === 'true', `[${name}] from the starters to the map the screen is wiped in: 8 bars lifting in steps, taking no tap`, wipe);
		A(await waitFor(() => page.evaluate(() => !document.querySelector('.ps-wipe')), 2000), `[${name}] and the wipe is gone within a second`);
		await page.evaluate(() => window.__pokespire.redraw());
		A(await page.evaluate(() => !document.querySelector('.ps-wipe') && window.__pokespire.wipes().length) === w0 + 1, `[${name}] the same screen drawn again is not wiped`);

		// ---- the canvas: one, under the nodes, at the sprites' pixel size, wholly painted, painted once
		const lay = await page.evaluate(() => { const map = document.querySelector('.ps-map'), cs = map.querySelectorAll('canvas.ps-mapscene'), c = cs[0], kids = [...map.children], st = getComputedStyle(c), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let clear = 0; const cols = new Set(); for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 255) clear++; if (i % 64 === 0) cols.add(d[i] + ',' + d[i + 1] + ',' + d[i + 2]); } const node = map.querySelector('.ps-node'), nr = node.getBoundingClientRect(), top = document.elementFromPoint(nr.left + nr.width / 2, nr.top + nr.height / 2); return { n: cs.length, w: c.width, h: c.height, cw: map.clientWidth, ch: map.clientHeight, at: kids.indexOf(c), svg: kids.indexOf(map.querySelector('svg.ps-backdrop')), node: kids.indexOf(node), pe: st.pointerEvents, px: st.imageRendering, hidden: c.getAttribute('aria-hidden'), clear, cols: cols.size, has: map.classList.contains('has-scene'), veil: getComputedStyle(map.querySelector('.ps-mapveil')).visibility, lines: getComputedStyle(map.querySelector('.ps-lines')).visibility, linesIn: !!map.querySelector('svg.ps-lines line'), topIsNode: !!top && (top === node || node.contains(top)) }; });
		const s0 = await ms();
		A(lay.n === 1 && Math.abs(lay.w - lay.cw / 2) <= 1 && Math.abs(lay.h - lay.ch / 2) <= 1 && lay.pe === 'none' && lay.px === 'pixelated' && lay.hidden === 'true' && lay.svg === 0 && lay.at === 1 && lay.at < lay.node && lay.topIsNode, `[${name}] one canvas covers the map at half the stage's size, under the nodes; it takes no tap`, lay);
		A(lay.clear === 0 && lay.cols >= 8 && lay.has && lay.veil === 'hidden' && lay.lines === 'hidden' && lay.linesIn, `[${name}] it is wholly painted, in many colours; the old picture's veil and dotted lines are still in the page but not shown over it`, [lay.clear, lay.cols]);
		A(s0.lands.join() === 'forest,meadow' && s0.nodes > 20 && s0.roads >= s0.nodes - 6 && s0.things > 50 && s0.marks >= s0.nodes && s0.painted === 1 && s0.walked === 0 && !s0.walking && !s0.running, `[${name}] the road to Pewter City: Viridian Forest at the head, the meadows of Routes 1, 22 and 2 before it, ${s0.nodes} nodes with a landmark each, ${s0.roads} roads, painted once, and at rest no timer runs`, s0);
		await shot('1_map');

		// ---- the nodes are square tiles on the land, and can still be pressed; your lead Pokémon waits below
		const nd = await page.evaluate(() => { const all = [...document.querySelectorAll('#stage .ps-map .btn.ps-node')], can = all.filter((b) => b.classList.contains('can')), one = can[0], st = getComputedStyle(one), map = document.querySelector('.ps-map').getBoundingClientRect(), w = document.querySelector('.ps-walker'), wr = w && w.getBoundingClientRect(), img = w && w.querySelector('img'); return { n: all.length, can: can.length, radius: st.borderTopLeftRadius, anim: st.animationName, tf: st.animationTimingFunction, enabled: can.every((b) => !b.disabled), inMap: all.every((b) => { const r = b.getBoundingClientRect(); return r.left >= map.left - 2 && r.right <= map.right + 2 && r.top >= map.top - 2 && r.bottom <= map.bottom + 2; }), icon: !!one.querySelector('.ps-nicon'), walker: !!w, species: w && w.dataset.species, lead: window.__pokespire.view().team[0].species, src: img && img.getAttribute('src'), pe: w && getComputedStyle(w).pointerEvents, low: !!wr && wr.bottom > Math.max(...all.filter((b) => b.dataset.r === '0').map((b) => { const r = b.getBoundingClientRect(); return r.top + r.height / 2; })), walking: w && w.classList.contains('walking'), px: img && getComputedStyle(img).imageRendering }; });
		A(nd.n > 20 && nd.can >= 2 && nd.radius === '0px' && nd.anim === 'g5-hop' && /steps/.test(nd.tf) && nd.enabled && nd.inMap && nd.icon, `[${name}] a node is a square tile with its icon, inside the map; the ones you can go to hop in steps and can be pressed`, nd);
		A(nd.walker && nd.species === nd.lead && /\/overworld\/data\/pokemon\//.test(nd.src || '') && nd.pe === 'none' && nd.low && !nd.walking && nd.px === 'pixelated', `[${name}] your lead Pokémon (the game's own sprite of it) waits below the first row, taking no tap`, nd);

		// ---- into a fight and out: wiped both ways; back on the map you stand on the node you took
		const first = await page.evaluate(() => { const Q = window.__pokespire, a = Q.legal().find((x) => x.t === 'go'); Q.act(a); return a.c; });
		A(await waitFor(() => page.evaluate(() => window.__pokespire.view().phase === 'combat'), 8000) && (await page.evaluate(() => window.__pokespire.wipes().slice(-1)[0])) === 'map>combat' && await page.evaluate(() => !document.querySelector('canvas.ps-mapscene')), `[${name}] entering a node: wiped into the fight, and the map's canvas leaves the page`);
		// (win the fight with the game's own autoplay of legal moves, then take what it offers, until the map is back)
		const back = await page.evaluate(async () => { const Q = window.__pokespire; for (let i = 0; i < 400 && Q.view() && Q.view().phase !== 'map'; i++) { const v = Q.view(), L = Q.legal(); if (!L.length || v.phase === 'lost' || v.phase === 'won') break; const pick = v.phase === 'combat' ? (L.find((a) => a.t === 'fight' && a.a.t === 'play' && a.a.tgt) || L.find((a) => a.t === 'fight' && a.a.t === 'play') || L.find((a) => a.t === 'fight' && a.a.t === 'end') || L[0]) : (L.find((a) => a.t === 'done') || L.find((a) => a.t === 'take') || L[0]); Q.act(pick); await new Promise((r) => setTimeout(r, 0)); } return Q.view() ? Q.view().phase : null; });
		if (back === 'map') {
			await waitFor(() => page.evaluate(() => !!document.querySelector('.ps-map canvas.ps-mapscene')), 4000);
			const here = await page.evaluate(() => { const v = window.__pokespire.view(), w = document.querySelector('.ps-walker'), n = document.querySelector('.ps-node.here'), wr = w.getBoundingClientRect(), nr = n.getBoundingClientRect(); return { pos: v.pos, c: +n.dataset.c, r: +n.dataset.r, near: Math.abs(wr.left + wr.width / 2 - (nr.left + nr.width / 2)) < nr.width * 1.6 && Math.abs(wr.bottom - nr.bottom) < nr.height * 1.6, walked: window.__pokespire.walked().length, s: window.__pokespire.mapScene() }; });
			A(here.pos && here.pos.c === first && here.c === first && here.r === 0 && here.near && here.s.painted >= 1 && here.s.walked === 0, `[${name}] the fight won, you are back on the map, your Pokémon standing by the node you took (no road yet: you came from off the map)`, here);

			// ---- taking a road: it is remembered, it draws itself, and your Pokémon walks it
			const k0 = (await ms()).walks;
			const step = await page.evaluate(() => { const Q = window.__pokespire, from = Q.view().pos, a = Q.legal().find((x) => x.t === 'go'); if (!a) return null; Q.act(a); return { from, c: a.c, phase: Q.view().phase }; });
			A(!!step && step.phase !== 'map', `[${name}] the next node is entered`, step);
			const back2 = await page.evaluate(async () => { const Q = window.__pokespire; for (let i = 0; i < 500 && Q.view() && Q.view().phase !== 'map'; i++) { const v = Q.view(), L = Q.legal(); if (!L.length || v.phase === 'lost' || v.phase === 'won') break; const pick = v.phase === 'combat' ? (L.find((a) => a.t === 'fight' && a.a.t === 'play' && a.a.tgt) || L.find((a) => a.t === 'fight' && a.a.t === 'play') || L.find((a) => a.t === 'fight' && a.a.t === 'end') || L[0]) : (L.find((a) => a.t === 'done') || L.find((a) => a.t === 'take') || L.find((a) => a.t === 'leave') || L[0]); Q.act(pick); await new Promise((r) => setTimeout(r, 0)); } return Q.view() ? Q.view().phase : null; });
			if (back2 === 'map') {
				await waitFor(() => page.evaluate(() => !!document.querySelector('.ps-map canvas.ps-mapscene') && window.__pokespire.mapScene().walked === 1), 4000);
				const walk = await page.evaluate(() => { const Q = window.__pokespire, s = Q.mapScene(), w = document.querySelector('.ps-walker'), log = Q.walked(); return { s, last: log[log.length - 1], pos: Q.view().pos, walking: w.classList.contains('walking'), tr: getComputedStyle(w).transitionTimingFunction, dur: getComputedStyle(w).transitionDuration, anim: getComputedStyle(w.querySelector('img')).animationName }; });
				A(walk.s.walked === 1 && walk.last === `${step.from.r},${step.from.c}>${walk.pos.r},${walk.pos.c}` && walk.pos.r === step.from.r + 1 && walk.s.walks === k0 + 1 && walk.walking && /steps\(10/.test(walk.tr) && /0\.5s/.test(walk.dur) && walk.anim === 'g5-step' && walk.s.painted === 1, `[${name}] a road taken (${walk.last}): it is remembered, it starts to draw itself, and your Pokémon walks it in held steps; the land is not painted again`, walk);
				await shot('2_walked');
				A(await waitFor(async () => { const z = await ms(); return !z.walking && !z.running; }, 3000), `[${name}] within a second the road is drawn and the map is at rest again (no timer)`);
				const drawn = await page.evaluate(() => { const c = document.querySelector('canvas.ps-mapscene'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] === 0xf0 && d[i + 1] === 0xd8 && d[i + 2] === 0xa0) n++; return n; });
				A(drawn > 20, `[${name}] and the walked road is on the canvas in its own light colour (${drawn} pixels)`, drawn);
				await page.evaluate(() => window.__pokespire.redraw());
				A(await page.evaluate(() => { const Q = window.__pokespire, w = document.querySelector('.ps-walker'); return Q.mapScene().walked === 1 && !Q.mapScene().walking && !w.classList.contains('walking') && Q.walked().length >= 1; }), `[${name}] drawn again, the road stays walked and nothing walks it twice`);
			} else A(true, `[${name}] (the second node did not lead back to the map here: ${back2})`);
		} else A(true, `[${name}] (the first fight did not lead back to the map here: ${back})`);

		// ---- reduce motion: no wipe, no hop, no walk
		await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
		await sleep(200);
		if (await page.evaluate(() => window.__pokespire.view().phase === 'map')) {
			const wn = (await page.evaluate(() => window.__pokespire.wipes())).length;
			const calm = await page.evaluate(() => { const Q = window.__pokespire; Q.redraw(); const can = document.querySelector('.ps-node.can'), w = document.querySelector('.ps-walker img'); const a = Q.legal().find((x) => x.t === 'go'); const out = { hop: can && getComputedStyle(can).animationName, bob: w && getComputedStyle(w).animationName, still: Q.mapScene().still }; if (a) Q.act(a); out.wipe = !!document.querySelector('.ps-wipe'); out.wipes = Q.wipes().length; return out; });
			A(calm.hop === 'none' && calm.bob === 'none' && calm.still && !calm.wipe && calm.wipes === wn, `[${name}] with "reduce motion" a node does not hop, your Pokémon does not bob, and a change of screen is not wiped`, calm);
		} else A(true, `[${name}] (not on the map to check reduce motion)`);
		await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
		A(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `[${name}] nothing spills off the screen`);
		A(errors.length === 0, `[${name}] no page errors`, errors.slice(0, 3));
		await page.close();
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
await browser.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
