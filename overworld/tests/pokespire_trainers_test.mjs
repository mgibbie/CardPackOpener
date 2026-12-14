// Pokespire, G6: TRAINERS WITH PRESENCE (Plans/POKESPIRE_GRAPHICS_PLAN.md; owner, 2026-12-14: "Start building G6").
// The 77 figures DRAWN for Pokespire (our own characters: tools/pokespire_gen_trainers.py) get three frames (stand,
// step, cheer) and a portrait; a card says who a trainer's fight is against as it opens.
//   - node: 77 frame sheets and 77 portraits, the right sizes, matching the figure they are of; the helpers; the card;
//   - page: a drawn trainer steps on their map node and cheers in the banner; the card shows their portrait, takes
//     no tap and leaves by itself; a trainer shown by the game's own sprite gets the card with that sprite and
//     nothing new drawn; a wild fight gets no card; "reduce motion" shows none.
// View only: the page draws VIEWS (as a spectator's screen does); the run itself is never edited.
//
//   node overworld/tests/pokespire_trainers_test.mjs        (POKESPIRE_SHOTS=<dir> keeps screenshots)
import fs from 'fs';
import http from 'http';
import path from 'path';
import zlib from 'zlib';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.POKESPIRE_SHOTS || null;
const PORT = 8683;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(50); } return false; }

/** A PNG's pixels as RGBA rows (8-bit RGBA or palette with transparency; no interlace): { w, h, at(x, y) -> [r, g, b, a] }. */
function png(file) {
	const b = fs.readFileSync(file), w = b.readUInt32BE(16), h = b.readUInt32BE(20), type = b[25];
	let pal = null, trns = null; const idat = [];
	for (let o = 8; o < b.length; ) { const len = b.readUInt32BE(o), tag = b.toString('ascii', o + 4, o + 8), d = b.subarray(o + 8, o + 8 + len); if (tag === 'PLTE') pal = d; else if (tag === 'tRNS') trns = d; else if (tag === 'IDAT') idat.push(d); o += 12 + len; }
	const bpp = type === 6 ? 4 : type === 2 ? 3 : 1, raw = zlib.inflateSync(Buffer.concat(idat)), stride = w * bpp, px = Buffer.alloc(h * stride);
	for (let y = 0; y < h; y++) { const f = raw[y * (stride + 1)]; for (let x = 0; x < stride; x++) { const v = raw[y * (stride + 1) + 1 + x], a = x >= bpp ? px[y * stride + x - bpp] : 0, u = y ? px[(y - 1) * stride + x] : 0, c = y && x >= bpp ? px[(y - 1) * stride + x - bpp] : 0; const p = a + u - c, pa = Math.abs(p - a), pb = Math.abs(p - u), pc = Math.abs(p - c); px[y * stride + x] = (v + (f === 0 ? 0 : f === 1 ? a : f === 2 ? u : f === 3 ? (a + u) >> 1 : (pa <= pb && pa <= pc ? a : pb <= pc ? u : c))) & 255; } }
	const at = (x, y) => { const i = y * stride + x * bpp; if (type === 6) return [px[i], px[i + 1], px[i + 2], px[i + 3]]; if (type === 2) return [px[i], px[i + 1], px[i + 2], 255]; const k = px[i]; return [pal[k * 3], pal[k * 3 + 1], pal[k * 3 + 2], trns && k < trns.length ? trns[k] : 255]; };
	return { w, h, type, at };
}

// ---------------------------------------------------------------- node
const St = await import('../../pokespire/js/story.js');
const { CAMPAIGNS, CAMPAIGN_IDS } = await import('../../pokespire/js/campaigns.js');
{
	const people = (id) => { const C = CAMPAIGNS[id]; return [...new Set([...C.gyms, ...C.e4, C.champion, C.villain.boss, C.rival].map((p) => p.name).concat([C.villain.name]))]; };
	const drawn = CAMPAIGN_IDS.flatMap((id) => people(id).map((nm) => [id, nm, St.drawnOf(id, nm)])).filter((x) => x[2]);
	const faces = fs.readdirSync(path.join(ROOT, 'pokespire/faces')).filter((n) => /^(unova|kalos|alola|galar|paldea)_|^johto_archer/.test(n)).sort();
	const frames = fs.readdirSync(path.join(ROOT, 'pokespire/frames')).filter((n) => n.endsWith('.png')).sort(), ports = fs.readdirSync(path.join(ROOT, 'pokespire/portraits')).filter((n) => n.endsWith('.png')).sort();
	A(faces.length === 77 && frames.join() === faces.join() && ports.join() === faces.join(), 'each of the 77 figures drawn for Pokespire has a sheet of frames and a portrait, and there is none for anyone else', [faces.length, frames.length, ports.length]);
	A(new Set(drawn.map((x) => x[2])).size === 77 && drawn.every((x) => faces.includes(x[2] + '.png')), 'and each of the 77 is someone in a campaign', drawn.length);
	// the sheets: 48 x 32, three frames; the first is the figure itself; the three differ; the cheer is off the ground
	const bad = [], same = [], grounded = [];
	for (const n of faces) {
		const face = png(path.join(ROOT, 'pokespire/faces', n)), fr = png(path.join(ROOT, 'pokespire/frames', n)), po = png(path.join(ROOT, 'pokespire/portraits', n));
		if (fr.w !== 48 || fr.h !== 32 || po.w !== 48 || po.h !== 48 || face.w !== 16 || face.h !== 32) { bad.push(n + ' size'); continue; }
		const frame = (i) => { let s = ''; for (let y = 0; y < 32; y++) for (let x = 0; x < 16; x++) s += fr.at(i * 16 + x, y).join(',') + ';'; return s; };
		let own = ''; for (let y = 0; y < 32; y++) for (let x = 0; x < 16; x++) own += face.at(x, y).join(',') + ';';
		if (frame(0) !== own) bad.push(n + ' frame 0 is not the figure');
		if (new Set([frame(0), frame(1), frame(2)]).size !== 3) same.push(n);
		const lowest = (i) => { for (let y = 31; y >= 0; y--) for (let x = 0; x < 16; x++) if (fr.at(i * 16 + x, y)[3]) return y; return -1; };
		if (!(lowest(2) < lowest(0)) || lowest(1) !== lowest(0)) grounded.push(n + ' ' + [lowest(0), lowest(1), lowest(2)]);
		// the portrait: wholly painted, a dark edge, and the figure's own head in it (its skin colour, three times the size)
		let clear = 0; for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) if (po.at(x, y)[3] < 255) clear++;
		if (clear || po.at(0, 0).slice(0, 3).join() !== '16,16,24' || po.at(47, 47).slice(0, 3).join() !== '16,16,24') bad.push(n + ' portrait edge');
		const cols = new Set(); for (let y = 0; y < 32; y++) for (let x = 0; x < 16; x++) { const p = face.at(x, y); if (p[3]) cols.add(p.slice(0, 3).join()); }
		let shared = 0; for (let y = 4; y < 44; y += 3) for (let x = 4; x < 44; x += 3) if (cols.has(po.at(x, y).slice(0, 3).join())) shared++;
		if (shared < 40) bad.push(n + ' portrait is not of the figure (' + shared + ')');
	}
	A(bad.length === 0, 'every sheet is 48 x 32 and its first frame IS the figure, pixel for pixel; every portrait is 48 x 48, wholly painted inside a dark edge, in the figure\'s own colours', bad.slice(0, 4));
	A(same.length === 0 && grounded.length === 0, 'the three frames differ: a step keeps its feet on the ground and a cheer leaves it', { same: same.slice(0, 3), grounded: grounded.slice(0, 3) });
	// the helpers
	A(St.drawnOf('unova', 'Elesa') === 'unova_elesa' && St.framesOf('unova', 'Elesa') === '/pokespire/frames/unova_elesa.png' && St.portraitOf('paldea', 'Team Star') === '/pokespire/portraits/paldea_star.png' && St.portraitOf('johto', 'Archer') === '/pokespire/portraits/johto_archer.png', 'a drawn trainer finds their frames and their portrait (Elesa, Team Star, Archer)');
	const own = ['kanto', 'johto', 'hoenn', 'sinnoh'].flatMap((id) => people(id).filter((nm) => !(id === 'johto' && nm === 'Archer')).map((nm) => [id, nm]));
	A(own.length > 60 && own.every(([id, nm]) => St.drawnOf(id, nm) === '' && St.framesOf(id, nm) === '' && St.portraitOf(id, nm) === '' && !/has-frames|--frames/.test(St.faceHTML(id, nm))), 'a trainer shown by the game\'s own sprite has no frames and no portrait: nothing new is drawn of them', own.filter(([id, nm]) => St.drawnOf(id, nm)).slice(0, 3));
	A(St.drawnOf('unova', 'Nobody') === '' && St.drawnOf(null, 'Elesa') === '' && St.drawnOf('zzz', 'Elesa') === '' && St.portraitOf('unova', 'constructor') === '', 'someone who is nobody has neither');
	A(/class="ps-face has-frames on-node"/.test(St.faceHTML('unova', 'Elesa', 'on-node')) && /--frames:url\('\/pokespire\/frames\/unova_elesa\.png'\)/.test(St.faceHTML('unova', 'Elesa')) && /background-image:url\('\/pokespire\/faces\/unova_elesa\.png'\)/.test(St.faceHTML('unova', 'Elesa')), 'a drawn trainer\'s face carries its frames, and is still its own first frame where nothing animates it');
	// the card
	const vs = St.vsHTML({ campaign: 'unova' }, 'Gym Leader Elesa (Electric)', { name: 'Bulbasaur', sprite: '/overworld/data/pokemon/s1.png' });
	A(/class="ps-vs has-portrait" data-who="Elesa"/.test(vs) && /aria-label="Bulbasaur against Gym Leader Elesa \(Electric\)"/.test(vs) && /<img class="ps-vsport" src="\/pokespire\/portraits\/unova_elesa\.png" alt="" width="48" height="48">/.test(vs) && /<b>Elesa<\/b><em>Gym Leader · Electric<\/em>/.test(vs) && /<img class="ps-vsmon" src="\/overworld\/data\/pokemon\/s1\.png"/.test(vs) && />VS</.test(vs), 'the card for a drawn trainer: your Pokémon, VS, their portrait, their name, their title and type, all named for a screen reader');
	const old = St.vsHTML({ campaign: 'kanto' }, 'Gym Leader Brock (Rock)', { name: 'Bulbasaur', sprite: '/x.png' });
	A(/class="ps-vs from-sprite" data-who="Brock"/.test(old) && /class="ps-vssprite" style="background-image:url\('\/overworld\/data\/people\/brock\.png'\)"/.test(old) && !/ps-vsport|portraits/.test(old), 'the card for a trainer of the game\'s own sprites shows that sprite, as it is, and no portrait');
	A(St.vsHTML({ campaign: 'kanto' }, '', null) === '' && St.vsHTML({ campaign: '' }, 'Gym Leader Zed (Rock)', null) === '' && St.vsHTML({ campaign: 'kanto' }, 'Viridian Forest', null) === '' && St.vsHTML(null, 'Gym Leader Brock (Rock)', null) === '' && !/<script/.test(St.vsHTML({ campaign: 'kanto' }, 'Gym Leader Brock (Rock)', { name: '<script>', sprite: '"x' })), 'a fight with no trainer in it has no card; a random region\'s made-up people have none; what goes into it is escaped');
	const css = fs.readFileSync(path.join(ROOT, 'pokespire/css/pixelui.css'), 'utf8');
	A(/g6-step 1s steps\(1\) infinite/.test(css) && /g6-cheer 1\.2s steps\(1\) 2/.test(css) && /\.ps-vs \{[^}]*pointer-events: none/.test(css) && /prefers-reduced-motion: reduce\) \{[^@]*\.ps-vs \{ display: none; \}/.test(css), 'a figure steps and cheers in held frames, the card takes no tap, and "reduce motion" shows no card');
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
		const shot = async (n) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `g6_${name}_${n}.png`) }); };
		await page.goto(`http://localhost:${PORT}/pokespire/?seed=g6`, { waitUntil: 'domcontentloaded' });
		A(await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000), `[${name}] the page is ready`);
		await page.evaluate(() => { try { localStorage.setItem('micatro_sfx', '0'); } catch { /* ignore */ } });
		await page.evaluate(() => window.__pokespire.newRun('kanto'));
		await waitFor(() => page.evaluate(() => { const v = window.__pokespire.view(); return !!v && v.phase === 'starter'; }), 8000);
		await page.evaluate(() => window.__pokespire.act({ t: 'pick', i: 0 }));
		await waitFor(() => page.evaluate(() => window.__pokespire.view().phase === 'map' && !!document.querySelector('.ps-node.t-gym .ps-face.on-node')), 8000);
		await sleep(700);   // (the wipe onto the map is over)

		// ---- the map: Kanto's Brock is the game's own sprite and stands still; drawn as Unova, Elesa steps
		const brock = await page.evaluate(() => { const f = document.querySelector('.ps-node.t-gym .ps-face.on-node'), s = getComputedStyle(f); return { cls: f.className, anim: s.animationName, bg: s.backgroundImage }; });
		A(!/has-frames/.test(brock.cls) && brock.anim === 'none' && /people\/brock\.png/.test(brock.bg), `[${name}] on Kanto's map Brock is the game's own sprite of him, and stands still: nothing new is drawn of him`, brock);
		const elesa = await page.evaluate(async () => { const Q = window.__pokespire, v = JSON.parse(JSON.stringify(Q.view())); v.campaign = 'unova'; v.act = 3; v.region.gyms[3] = Object.assign({}, v.region.gyms[3], { leader: 'Elesa', type: 'Electric' }); Q.draw(v); const f = document.querySelector('.ps-node.t-gym .ps-face.on-node'), s = getComputedStyle(f), u = (/url\("?([^")]+)"?\)/.exec(s.backgroundImage) || [])[1]; const img = await new Promise((res) => { const i = new Image(); i.onload = () => res([i.naturalWidth, i.naturalHeight]); i.onerror = () => res(null); i.src = u; }); const map = document.querySelector('.ps-map').getBoundingClientRect(), r = f.getBoundingClientRect(); return { cls: f.className, anim: s.animationName, tf: s.animationTimingFunction, size: s.backgroundSize, file: u, img, label: f.getAttribute('aria-label'), inMap: r.top >= map.top && r.bottom <= map.bottom && r.left >= map.left && r.right <= map.right, pe: s.pointerEvents, tall: f.offsetHeight === 2 * f.offsetWidth }; });
		A(/has-frames/.test(elesa.cls) && elesa.anim === 'g6-step' && /steps\(1/.test(elesa.tf) && /300% 100%/.test(elesa.size) && /\/pokespire\/frames\/unova_elesa\.png$/.test(elesa.file) && !!elesa.img && elesa.img[0] === 48 && elesa.img[1] === 32 && elesa.label === 'Elesa' && elesa.inMap && elesa.pe === 'none' && elesa.tall, `[${name}] on an Unova map Elesa's figure steps on the Gym's node: her sheet of 3 frames (it loads, 48 x 32), shown one frame at a time, inside the map`, elesa);
		await shot('1_map_steps');
		await page.evaluate(() => window.__pokespire.redraw());

		// ---- a wild fight: no card
		const v0 = (await page.evaluate(() => window.__pokespire.vs())).length;
		await page.evaluate(() => { const Q = window.__pokespire; Q.act(Q.legal().find((a) => a.t === 'go')); });
		A(await waitFor(() => page.evaluate(() => window.__pokespire.view().phase === 'combat' && !!document.querySelector('.ps-arena .ps-unit')), 8000) && await page.evaluate(() => !document.querySelector('.ps-vs')) && (await page.evaluate(() => window.__pokespire.vs())).length === v0, `[${name}] a wild fight opens with no card`);
		await sleep(700);
		const draw = (edit) => page.evaluate((src) => { const Q = window.__pokespire; const v = JSON.parse(JSON.stringify(Q.view())); new Function('v', src)(v); Q.draw(v); return true; }, edit);

		// ---- a drawn trainer's fight opens: the card, with their portrait
		await draw(`v.campaign = 'unova'; v.floor = 50; v.fight.type = 'gym'; v.fight.who = 'Gym Leader Elesa (Electric)';`);
		const card = await page.evaluate(async () => { const c = document.querySelector('.ps-arena .ps-vs'); if (!c) return null; const p = c.querySelector('img.ps-vsport'), m = c.querySelector('img.ps-vsmon'), ar = document.querySelector('.ps-arena').getBoundingClientRect(), r = c.getBoundingClientRect(), st = getComputedStyle(c); const load = (i) => new Promise((res) => { if (!i) return res(null); if (i.complete && i.naturalWidth) return res([i.naturalWidth, i.naturalHeight]); i.onload = () => res([i.naturalWidth, i.naturalHeight]); i.onerror = () => res(null); }); const mid = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { cls: c.className, who: c.dataset.who, label: c.getAttribute('aria-label'), port: await load(p), mon: await load(m), src: p && p.getAttribute('src'), pw: p && p.offsetWidth, px: p && getComputedStyle(p).imageRendering, name: c.querySelector('.ps-vsthem b').textContent, sub: c.querySelector('.ps-vsthem em').textContent, you: c.querySelector('.ps-vsyou b').textContent, pe: st.pointerEvents, anim: st.animationName, inArena: r.left >= ar.left - 1 && r.right <= ar.right + 1 && r.top >= ar.top - 1 && r.bottom <= ar.bottom + 1, takesTap: !!mid && !!mid.closest('.ps-vs'), log: window.__pokespire.vs().slice(-1)[0] }; });
		A(!!card && /has-portrait/.test(card.cls) && card.who === 'Elesa' && card.log === 'Elesa' && !!card.port && card.port[0] === 48 && card.port[1] === 48 && /portraits\/unova_elesa\.png$/.test(card.src) && card.pw === 96 && card.px === 'pixelated' && card.name === 'Elesa' && card.sub === 'Gym Leader · Electric' && card.you.length > 0 && !!card.mon, `[${name}] Elesa's Gym opens with a card: your ${card && card.you} against her, her portrait (it loads, 48 x 48, shown at twice the size with square pixels), her name, title and type`, card);
		A(card.pe === 'none' && !card.takesTap && card.anim === 'g6-vs' && card.inArena && /against Gym Leader Elesa \(Electric\)$/.test(card.label), `[${name}] it lies across the arena, inside it, takes no tap, and is named for a screen reader`, card);
		const cheer = await page.evaluate(() => { const f = document.querySelector('.ps-arena .ps-who .ps-face'), s = getComputedStyle(f); return { cls: f.className, anim: s.animationName, n: s.animationIterationCount, bg: s.backgroundImage }; });
		A(/has-frames/.test(cheer.cls) && cheer.anim === 'g6-cheer' && cheer.n === '2' && /frames\/unova_elesa\.png/.test(cheer.bg), `[${name}] and in the banner her figure cheers, twice`, cheer);
		await sleep(500);
		await shot('2_vs');
		// the same fight drawn again: no second card
		const n1 = (await page.evaluate(() => window.__pokespire.vs())).length;
		await draw(`v.campaign = 'unova'; v.floor = 50; v.fight.type = 'gym'; v.fight.who = 'Gym Leader Elesa (Electric)';`);
		A((await page.evaluate(() => window.__pokespire.vs())).length === n1 && await page.evaluate(() => !document.querySelector('.ps-vs')), `[${name}] the next frame of the same fight shows no second card`);
		A(await waitFor(() => page.evaluate(() => !document.querySelector('.ps-vs')), 2500), `[${name}] and a card leaves by itself within two seconds`);

		// ---- a trainer of the game's own sprites: the card shows that sprite, and no portrait
		await draw(`v.campaign = 'kanto'; v.floor = 51; v.fight.type = 'gym'; v.fight.who = 'Gym Leader Brock (Rock)';`);
		const oldc = await page.evaluate(() => { const c = document.querySelector('.ps-arena .ps-vs'); if (!c) return null; const s = c.querySelector('.ps-vssprite'); return { cls: c.className, who: c.dataset.who, sprite: s && getComputedStyle(s).backgroundImage, w: s && s.offsetWidth, h: s && s.offsetHeight, port: !!c.querySelector('.ps-vsport'), name: c.querySelector('.ps-vsthem b').textContent, banner: getComputedStyle(document.querySelector('.ps-arena .ps-who .ps-face')).animationName }; });
		A(!!oldc && /from-sprite/.test(oldc.cls) && oldc.who === 'Brock' && /people\/brock\.png/.test(oldc.sprite) && oldc.h === 2 * oldc.w && !oldc.port && oldc.name === 'Brock' && oldc.banner === 'none', `[${name}] Brock's Gym opens with a card too: the game's own sprite of him, as it is, with no portrait, and his banner figure stands still`, oldc);
		await shot('3_vs_sprite');
		await waitFor(() => page.evaluate(() => !document.querySelector('.ps-vs')), 2500);

		// ---- reduce motion: no card, no step, no cheer
		await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
		await sleep(150);
		const n2 = (await page.evaluate(() => window.__pokespire.vs())).length;
		await draw(`v.campaign = 'unova'; v.floor = 52; v.fight.type = 'gym'; v.fight.who = 'Gym Leader Elesa (Electric)';`);
		const calm = await page.evaluate(() => { const f = document.querySelector('.ps-arena .ps-who .ps-face'); return { card: !!document.querySelector('.ps-vs'), n: window.__pokespire.vs().length, anim: getComputedStyle(f).animationName, face: !!f }; });
		A(!calm.card && calm.n === n2 && calm.anim === 'none' && calm.face, `[${name}] with "reduce motion" no card is shown and her figure does not cheer; her face is still in the banner`, calm);
		await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
		await page.evaluate(() => window.__pokespire.redraw());
		A(await page.evaluate(() => { const Q = window.__pokespire; return Q.legal().length > 0 && Q.view().phase === 'combat' && document.documentElement.scrollWidth <= innerWidth + 1; }), `[${name}] the fight is still yours to play and nothing spills off the screen`);
		A(errors.length === 0, `[${name}] no page errors`, errors.slice(0, 3));
		await page.close();
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
await browser.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
