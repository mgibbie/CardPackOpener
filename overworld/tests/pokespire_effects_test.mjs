// Pokespire, G4: EFFECTS THAT LAND (Plans/POKESPIRE_GRAPHICS_PLAN.md; owner, 2026-12-14: "Start building G4").
// A drawn effect layer over the arena (pokespire/js/particles.js): when a move lands, bits of its TYPE burst from the
// Pokemon it hit, the spot is lit in the type's colour, and a heavy hit stops the whole arena on one bright frame.
//   - node: the 18 kits, a burst from a seed (the same hit looks the same everywhere), its flight, the cap;
//   - page: one canvas over the arena at the sprites' own pixel size, a burst where each hit landed, heavier for a
//     heavier hit, asleep when nothing is in the air, never in a tap's way, and still under "reduce motion".
// View only: the page draws VIEWS (as a spectator's screen does); the run itself is never edited.
//
//   node overworld/tests/pokespire_effects_test.mjs        (POKESPIRE_SHOTS=<dir> keeps screenshots)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.POKESPIRE_SHOTS || null;
const PORT = 8678;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(60); } return false; }

// ---------------------------------------------------------------- node: the pure half
const P = await import('../../pokespire/js/particles.js');
{
	const TYPES18 = ['Normal', 'Fire', 'Water', 'Grass', 'Electric', 'Ice', 'Fighting', 'Poison', 'Ground', 'Flying', 'Psychic', 'Bug', 'Rock', 'Ghost', 'Dragon', 'Dark', 'Steel', 'Fairy'];
	const hex = (c) => /^#[0-9a-f]{6}$/.test(c);
	const badKit = TYPES18.filter((t) => { const K = P.KITS[t]; return !K || K.cols.length !== 3 || !K.cols.every(hex) || !hex(K.light) || !P.SHAPES[K.shape] || !(K.n >= 6 && K.n <= 24) || !(K.life >= 6 && K.life <= 40) || !(K.drag > 0 && K.drag <= 1); });
	A(Object.keys(P.KITS).length === 18 && badKit.length === 0 && Object.isFrozen(P.KITS) && Object.isFrozen(P.KITS.Fire), 'each of the 18 types has a kit: 3 colours, a light, a shape that exists, sane numbers', badKit);
	const sig = (K) => [K.shape, K.cols.join(), K.grav, K.speed].join('|');
	A(new Set(TYPES18.map((t) => sig(P.KITS[t]))).size === 18 && new Set(TYPES18.map((t) => P.KITS[t].cols.join())).size === 18, 'no two types throw the same thing (each has colours of its own)');
	A(P.KITS.Fire.grav < 0 && P.KITS.Ghost.grav < 0 && P.KITS.Poison.grav < 0 && P.KITS.Water.grav > 0 && P.KITS.Rock.grav > P.KITS.Water.grav && P.KITS.Electric.life < P.KITS.Grass.life && P.KITS.Electric.speed > P.KITS.Poison.speed, 'embers, wisps and bubbles rise; drops and rocks fall (rocks hardest); sparks are fast and brief, leaves slow and long');
	A(P.kitOf('Fire') === P.KITS.Fire && P.kitOf('Nope') === P.KITS.Normal && P.kitOf('constructor') === P.KITS.Normal && P.kitOf(null) === P.KITS.Normal, 'a type that is not one of the 18 throws the Normal kit (and a made-up name finds nothing odd)');

	const a = P.burstOf('Fire', 2, 'u1:3:20', 1), b = P.burstOf('Fire', 2, 'u1:3:20', 1), c = P.burstOf('Fire', 2, 'u1:3:19', 1);
	A(JSON.stringify(a) === JSON.stringify(b) && JSON.stringify(a) !== JSON.stringify(c), 'a burst comes from its seed: the same hit is the same burst (on the page, for a spectator, in a test), another hit another');
	const n = [0, 1, 2, 3].map((w) => P.burstOf('Water', w, 's', 1).length), sp = [1, 3].map((w) => { const l = P.burstOf('Electric', w, 's', 1); return l.reduce((x, p) => x + Math.hypot(p.vx, p.vy), 0) / l.length; });
	A(n[0] < n[1] && n[1] < n[2] && n[2] < n[3] && n[0] >= 3 && n[3] <= 60 && sp[1] > sp[0], 'a heavier hit throws more, and throws it faster', { n, sp });
	const r = P.burstOf('Fighting', 2, 'd', 1), l = P.burstOf('Fighting', 2, 'd', -1), mean = (L) => L.reduce((x, p) => x + p.vx, 0) / L.length;
	A(mean(r) > 0.3 && mean(l) < -0.3, 'the bits fly on from the blow: to the right when it came from the left, to the left from the right', [mean(r), mean(l)]);
	A(TYPES18.every((t) => P.burstOf(t, 2, 'k', 1).every((p) => P.KITS[t].cols.includes(p.col) && p.shape === P.KITS[t].shape && p.life >= 4 && p.age === 0 && Number.isFinite(p.vx) && Number.isFinite(p.vy) && Math.abs(p.x) <= 4 && Math.abs(p.y) <= 4)), 'every particle of every type starts on the spot, in its kit\'s colours and shape');

	// its flight
	let fire = P.burstOf('Fire', 2, 'f', 1), rock = P.burstOf('Rock', 2, 'f', 1);
	const y0f = fire.reduce((x, p) => x + p.y, 0) / fire.length, y0r = rock.reduce((x, p) => x + p.y, 0) / rock.length, before = JSON.stringify(fire);
	const stepped = P.stepAll(fire);
	A(JSON.stringify(fire) === before && stepped !== fire && stepped.every((p) => p.age === 1), 'a tick makes a new list and leaves the old one as it was');
	for (let i = 0; i < 12; i++) { fire = P.stepAll(fire); rock = P.stepAll(rock); }
	const yf = fire.reduce((x, p) => x + p.y, 0) / Math.max(1, fire.length), yr = rock.reduce((x, p) => x + p.y, 0) / Math.max(1, rock.length);
	A(fire.length > 0 && rock.length > 0 && yf < y0f - 4 && yr > y0r + 4, 'after 12 ticks the embers are above where they began and the rocks below', { yf, yr });
	let all = TYPES18.flatMap((t) => P.burstOf(t, 3, 'z', 1)), ticks = 0;
	while (all.length && ticks < 200) { all = P.stepAll(all); ticks++; }
	A(all.length === 0 && ticks <= 60 && ticks >= 8, 'every particle dies: the heaviest burst of all 18 types is gone within 2 seconds', ticks);
	const p = { age: 0, life: 20 };
	A(P.alphaOf(p) === 1 && P.alphaOf({ age: 12, life: 20 }) === 0.66 && P.alphaOf({ age: 18, life: 20 }) === 0.33, 'a particle fades in 3 steps, never smoothly');
	A(P.TICKS === 30 && P.PIXEL === 2 && P.MAX_PARTICLES >= 200 && P.WEIGHT.length === 4 && P.WEIGHT[0][3] === 0 && P.WEIGHT[1][3] === 0 && P.WEIGHT[2][3] > 0 && P.WEIGHT[3][3] > P.WEIGHT[2][3], '30 held ticks a second at the sprites\' pixel size; only a heavy hit stops the arena, the heaviest longest');

	// the layer, with no page: it counts and logs, and never throws
	const L = new P.FxLayer(null);
	A(L.hit({ type: 'Fire', weight: 2, x: 0.5, y: 0.5 }) === 0 && L.stats().parts === 0 && L.stats().log.length === 1 && !L.busy(), 'with no page the layer draws nothing and does not fail');
	const src = fs.readFileSync(path.join(ROOT, 'pokespire/js/particles.js'), 'utf8');
	A(!/\bMath\.random\b|Date\.now|setInterval/.test(src) && !/from '\.\/(combat|run)\.js'/.test(src), 'nothing in it is left to chance or the clock (bursts are seeded), and it never touches a fight or a run');
}

// ---------------------------------------------------------------- node: part 2, every move's figure drawn
{
	const F = await import('../../pokespire/js/figures.js');
	const M = await import('../../pokespire/js/movefx.js');
	const { CARD } = await import('../../pokespire/js/combat.js');
	const plans = M.FIGURES.map((fig) => [fig, F.planOf(fig, M.MOTION[fig], null)]);
	A(M.FIGURES.length >= 34 && plans.every(([fig, p]) => (p.travel ? F.HEADS.includes(p.head) && !p.mark && p.ticks >= 3 : !!F.MARK_LIFE[p.mark] && !p.head && p.ticks === 0 && p.life >= 6) && p.n === 1 && p.big === 1 && !p.sig), 'each of the figures a move can wear has a way to be drawn: a head that flies, or a mark on the spot', plans.filter(([, p]) => !(p.head || p.mark)).map((x) => x[0]));
	A(plans.filter(([fig]) => M.MOTION[fig] === 'shot').every(([, p]) => p.travel === 'shot' && p.ticks === 6) && plans.filter(([fig]) => M.MOTION[fig] === 'fall').every(([, p]) => p.travel === 'fall' && p.ticks === 5) && plans.filter(([fig]) => !['shot', 'fall'].includes(M.MOTION[fig])).every(([, p]) => p.travel === null), 'a shot flies for 6 ticks and a fall drops for 5; everything else is played where it lands');
	A(plans.every(([fig, p]) => (p.head || p.mark) === fig), 'and with no signature each figure is drawn as itself');
	const sig = Object.keys(F.SIGNATURES), notAttack = sig.filter((id) => !CARD.get(id) || CARD.get(id).kind !== 'attack');
	const same = sig.filter((id) => { const c = CARD.get(id), fx = M.moveFx(c); return JSON.stringify({ ...F.planOf(fx.fig, fx.motion, id), sig: false }) === JSON.stringify(F.planOf(fx.fig, fx.motion, null)); });
	A(sig.length === 48 && notAttack.length === 0 && same.length === 0 && sig.every((id) => { const c = CARD.get(id), fx = M.moveFx(c); return F.planOf(fx.fig, fx.motion, id).sig; }), '48 attack moves have a signature, each a real card, and each plays differently from its plain figure', { notAttack, same });
	const P1 = (id) => { const c = CARD.get(id), fx = M.moveFx(c); return F.planOf(fx.fig, fx.motion, id); };
	A(P1('furyswipes').n === 3 && P1('rockthrow').travel === 'fall' && P1('rockthrow').head === 'boulder' && P1('absorb').back > 0 && P1('scratch').mark === 'slash' && P1('scratch').travel === null && P1('scratch').n === 3 && P1('bubble').ring === 3 && P1('powdersnow').rain > 0 && P1('nightshade').pillar > 0 && P1('crunch').big > 1 && P1('quickattack').ticks < 6, 'Fury Swipes slashes three times, Rock Throw drops a boulder, Absorb sends bits back to its user, Scratch is three slashes on the spot, Bubble opens three rings, Powder Snow falls, Night Shade rises, Crunch is bigger, Quick Attack is quicker');
	A(F.planOf('nope', 'strike', null).mark === 'impact' && F.planOf('fist', 'shot', null).head === 'orb' && F.planOf('fist', 'fall', null).head === 'boulder' && F.planOf('beam', 'shot', 'constructor').sig === false && F.planOf('beam', 'shot', '__proto__').sig === false && F.landsAfter(F.planOf('beam', 'shot', null)) === 6 && F.landsAfter(F.planOf('slash', 'strike', null)) === 0, 'a figure that is not one draws as an impact; a made-up card id finds no signature; a hit waits only for a head');
	// (every head and every mark paints at every age without failing, and only inside a sane box)
	let n = 0, far = 0; const g = { fillRect(x, y, w, h) { n++; if (!(x > -40 && x < 240 && y > -40 && y < 240 && w > 0 && h > 0 && w < 80 && h < 80)) far++; }, set fillStyle(v) { if (!/^#[0-9a-f]{6}$/.test(v)) far++; }, set globalAlpha(v) { if (!(v > 0 && v <= 1)) far++; } };
	const cols = ['#111111', '#888888', '#ffffff'];
	for (const k of Object.keys(F.MARK_LIFE)) for (const big of [1, 1.5]) for (const dir of [1, -1]) for (let a = 0; a < F.MARK_LIFE[k]; a++) F.drawMark(g, { kind: k, x: 100, y: 100, age: a, life: F.MARK_LIFE[k], big, dir }, cols);
	const marks = n;
	for (const k of F.HEADS) for (const dir of [1, -1]) for (let a = 0; a <= 7; a++) F.drawHead(g, { kind: k, x0: 100 - dir * 60, y0: 100, dir, age: a, big: 1 }, 100 - dir * 60 + dir * a * 8, 100, cols);
	A(marks > 2000 && n - marks > 1000 && far === 0, 'every mark and every head paints at every age, both ways and both sizes, in real colours and near where it is', { marks, heads: n - marks, far });
	// (the layer with no page: it logs what it was asked to play and never fails)
	const L = new P.FxLayer(null);
	A(L.play({ fig: 'beam', motion: 'shot', id: 'watergun', type: 'Water', to: { x: 0.8, y: 0.5 } }) === 0 && L.stats().played.length === 1 && L.stats().played[0].join() === 'watergun,beam,shot,1,true' && !L.busy(), 'with no page the layer notes the figure and draws nothing');
	const css = fs.readFileSync(path.join(ROOT, 'pokespire/css/motion.css'), 'utf8');
	A(/prefers-reduced-motion: no-preference\) \{ \.ps-arena \.ps-mfx, \.ps-arena \.ps-mbit \{ visibility: hidden; \} \}/.test(css), 'with motion on, the old vector figure and its bits are in the page but not shown (the layer draws); "reduce motion" still shows them, still');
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
		const shot = async (n) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `g4_${name}_${n}.png`) }); };
		await page.goto(`http://localhost:${PORT}/pokespire/?seed=g4`, { waitUntil: 'domcontentloaded' });
		A(await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000), `[${name}] the page is ready`);
		await page.evaluate(() => { try { localStorage.setItem('micatro_sfx', '0'); } catch { /* ignore */ } });
		await page.evaluate(() => window.__pokespire.newRun('kanto'));
		await waitFor(() => page.evaluate(() => { const v = window.__pokespire.view(); return !!v && v.phase === 'starter'; }), 8000);
		await page.evaluate(() => window.__pokespire.act({ t: 'pick', i: 0 }));
		await waitFor(() => page.evaluate(() => window.__pokespire.view().phase === 'map'), 8000);
		await page.evaluate(() => { const Q = window.__pokespire; Q.act(Q.legal().find((a) => a.t === 'go')); });
		A(await waitFor(() => page.evaluate(() => window.__pokespire.view().phase === 'combat' && !!document.querySelector('.ps-arena .ps-unit')), 8000), `[${name}] a fight begins`);
		const draw = (edit) => page.evaluate((src) => { const Q = window.__pokespire; const v = JSON.parse(JSON.stringify(Q.view())); new Function('v', src)(v); Q.draw(v); return true; }, edit);
		const U = `const foe = v.combat.units.find((u) => u.side === 'foe'), me = v.combat.units.find((u) => u.side === 'you');`;
		const fx = () => page.evaluate(() => window.__pokespire.fx());
		const idle = () => waitFor(async () => { const s = await fx(); return s.parts === 0 && s.glows === 0 && !s.running && s.stop === 0; }, 5000);

		// ---- the layer: one canvas over the whole arena, at the sprites' pixel size, asleep
		const lay = await page.evaluate(() => { const ar = document.querySelector('.ps-arena'), cs = ar.querySelectorAll('canvas.ps-fxcanvas'), c = cs[0]; if (!c) return null; const a = ar.getBoundingClientRect(), r = c.getBoundingClientRect(), st = getComputedStyle(c); return { n: cs.length, all: document.querySelectorAll('canvas.ps-fxcanvas').length, w: c.width, h: c.height, cw: ar.clientWidth, ch: ar.clientHeight, covers: Math.abs(r.width - ar.clientWidth * (a.width / ar.offsetWidth)) < 3 && r.left >= a.left - 1 && r.right <= a.right + 1, pe: st.pointerEvents, px: st.imageRendering, hidden: c.getAttribute('aria-hidden') }; });
		const s0 = await fx();
		A(!!lay && lay.n === 1 && lay.all === 1 && lay.pe === 'none' && lay.px === 'pixelated' && lay.hidden === 'true' && lay.covers && Math.abs(lay.w - lay.cw / 2) <= 6 && Math.abs(lay.h - lay.ch / 2) <= 6, `[${name}] one canvas covers the arena, drawn at half the stage's size so its pixels are the sprites' pixels; it takes no tap and no reader hears it`, lay);
		A(s0.parts === 0 && s0.glows === 0 && !s0.running && s0.log.length === 0 && s0.w === lay.w, `[${name}] with nothing in the air it is asleep: no timer runs`, s0);

		// ---- a hit: the move's type bursts where it landed
		await draw('');
		await draw(U + `foe.hp = Math.max(1, foe.hp - Math.ceil(foe.maxHp * 0.12));`);
		let s = await fx();
		const at = await page.evaluate(() => { const ar = document.querySelector('.ps-arena').getBoundingClientRect(), m = document.querySelector('.ps-unit.side-foe .ps-mon').getBoundingClientRect(); return [(m.left + m.width / 2 - ar.left) / ar.width, (m.top - ar.top) / ar.height, (m.bottom - ar.top) / ar.height]; });
		const hit1 = s.log[s.log.length - 1];
		A(s.log.length === 1 && hit1[1] === 1 && hit1[2] === s.parts && s.parts >= 6 && s.glows === 1 && s.stop === 0 && s.running && P.KITS[hit1[0]] && Math.abs(hit1[3] - at[0]) < 0.02 && hit1[4] > at[1] && hit1[4] < at[2], `[${name}] an enemy losing a tenth of its HP: a burst and a light on the spot, on that Pokémon, and the layer wakes`, { hit1, at, parts: s.parts });
		// (the layer paints on the next frame, so wait for it)
		A(await waitFor(() => page.evaluate(() => { const c = document.querySelector('canvas.ps-fxcanvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n > 20; }), 1500), `[${name}] and it is really drawn: the canvas holds lit pixels`);
		await shot('1_burst');
		A(await idle(), `[${name}] within seconds it is all gone and the layer sleeps again`);
		A(await page.evaluate(() => { const c = document.querySelector('canvas.ps-fxcanvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 4) if (d[i]) return false; return true; }), `[${name}] leaving the canvas clear`);

		// ---- a heavy hit: more bits, and the arena stops on a bright frame
		await draw('');
		await draw(U + `me.hp = Math.max(1, me.hp - Math.ceil(me.maxHp * 0.3));`);
		s = await fx();
		const hit2 = s.log[s.log.length - 1];
		A(hit2[1] === 2 && hit2[2] > hit1[2] * 1.2 && (name === 'desktop' ? hit2[3] < 0.5 : hit2[4] > 0.5) && (s.stop > 0 || s.ticks > s0.ticks), `[${name}] losing 30% of your HP: a bigger burst, on YOUR Pokémon, and the arena is stopped on a bright frame`, { hit2, stop: s.stop });
		await shot('2_heavy');
		await idle();
		await draw('');
		await draw(U + `foe.hp = Math.max(1, foe.hp - Math.ceil(foe.maxHp * 0.55));`);
		s = await fx();
		const hit3 = s.log[s.log.length - 1];
		A(hit3[1] === 3 && hit3[2] > hit2[2] && s.stop >= 1, `[${name}] more than half its HP: the biggest burst and the longest stop`, { hit3, stop: s.stop });
		await idle();

		// ---- what is in the air stays in the air when the arena is drawn again; no hit, no burst
		await draw('');
		await draw(U + `foe.hp = Math.max(1, foe.hp - Math.ceil(foe.maxHp * 0.12));`);
		const mid = await fx();
		await draw(U + `foe.hp = Math.max(1, foe.hp - Math.ceil(foe.maxHp * 0.12));`);   // (the same frame again: the arena is rebuilt, nothing new landed)
		s = await fx();
		A(mid.parts > 0 && s.parts > 0 && s.log.length === mid.log.length && await page.evaluate(() => document.querySelectorAll('canvas.ps-fxcanvas').length === 1 && !!document.querySelector('.ps-arena canvas.ps-fxcanvas')), `[${name}] the arena drawn again mid-burst: the same one canvas, the bits still flying, no second burst`, { mid: mid.parts, now: s.parts });
		await idle();

		// ---- many hits at once stay under the cap, and a move's own type is what bursts
		const before = (await fx()).log.length;
		for (let i = 0; i < 14; i++) { await draw(''); await draw(U + `foe.hp = Math.max(1, foe.hp - Math.ceil(foe.maxHp * 0.55)); me.hp = Math.max(1, me.hp - Math.ceil(me.maxHp * 0.55));`); }
		s = await fx();
		A(s.log.length - before >= 20 && s.parts <= P.MAX_PARTICLES && s.parts > 0, `[${name}] 28 heavy hits in a row never put more than ${P.MAX_PARTICLES} bits in the air`, s.parts);
		await idle();

		// ---- part 2: a card really played is drawn on the layer, and the old figure is not shown
		await page.evaluate(() => window.__pokespire.redraw());
		await idle();
		const real = await page.evaluate(() => { const Q = window.__pokespire, C0 = Q.view().combat; const a = Q.legal().find((x) => x.t === 'fight' && x.a.t === 'play' && x.a.tgt); if (!a) return null; const n0 = Q.fx().played.length, hp0 = C0.units.find((u) => u.uid === a.a.tgt).hp; Q.act(a); const C1 = Q.view().combat; return { ended: !C1, hit: !!C1 && C1.units.find((u) => u.uid === a.a.tgt).hp < hp0, n0 }; });
		if (real && !real.ended) {
			await sleep(60);
			s = await fx();
			const pl = s.played.slice(real.n0);
			const old = await page.evaluate(() => { const m = [...document.querySelectorAll('.ps-arena .ps-mfx, .ps-arena .ps-mbit')]; return { n: m.length, shown: m.filter((e) => getComputedStyle(e).visibility !== 'hidden').length }; });
			A(pl.length >= 1 && pl.every((x) => typeof x[0] === 'string' && ['shot', 'fall', 'mark'].includes(x[2]) && x[3] >= 1) && (s.heads + s.marks + s.parts + s.later) > 0 && s.running, `[${name}] playing a card for real: its figure is played on the layer (${pl.map((x) => x[0] + ' as a ' + x[2]).join(', ')})`, { pl, s: [s.heads, s.marks, s.parts, s.later] });
			A(old.n >= 1 && old.shown === 0, `[${name}] and the old vector figure is still in the page but not shown`, old);
			await shot('3_played');
			A(await idle(), `[${name}] it plays out and the layer sleeps`);
		} else A(true, `[${name}] (no attack with a target could be played here)`);
		// (a shot's hit lands when its head does: drawn frames with a known card)
		const shotPlay = await page.evaluate(() => { const Q = window.__pokespire; return typeof Q.fxPlay === 'function' ? Q.fxPlay('watergun') : null; });
		A(!!shotPlay && shotPlay.lands === 7 && shotPlay.after.heads === 1 && shotPlay.after.later >= 1 && shotPlay.after.parts === shotPlay.before.parts && shotPlay.after.played[shotPlay.after.played.length - 1].join() === 'watergun,beam,shot,1,true', `[${name}] Water Gun: a head sets out for the enemy, and its burst waits the 7 ticks it flies`, shotPlay);
		A(await waitFor(async () => { const z = await fx(); return z.heads === 0 && z.parts > 0; }, 2000), `[${name}] the head arrives and the burst lands`);
		await idle();
		const swipes = await page.evaluate(() => window.__pokespire.fxPlay('furyswipes'));
		A(!!swipes && swipes.lands === 0 && swipes.after.marks === 3 && swipes.after.heads === 0, `[${name}] Fury Swipes: three slashes on the spot, nothing to wait for`, swipes);
		await sleep(180);
		await shot('4_swipes');
		await idle();
		const sip = await page.evaluate(() => window.__pokespire.fxPlay('absorb'));
		A(!!sip && sip.lands > 0 && sip.after.later >= 1, `[${name}] Absorb: its bits fly back once it lands`, sip);
		A(await waitFor(async () => (await fx()).parts >= 8, 2000) && await idle(), `[${name}] they do, and it ends`);

		// ---- nothing is in a tap's way, and the fight is still yours
		await page.evaluate(() => window.__pokespire.redraw());
		A(await page.evaluate(() => { const Q = window.__pokespire, c = document.querySelector('canvas.ps-fxcanvas'); const r = c.getBoundingClientRect(), top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return top !== c && Q.legal().length > 0 && Q.view().phase === 'combat' && document.documentElement.scrollWidth <= innerWidth + 1; }), `[${name}] the canvas never takes a tap, the fight is still yours to play, and nothing spills off the screen`);

		// ---- reduce motion: nothing is thrown and nothing flashes; the hit is still counted
		await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
		await sleep(120);
		const n0 = (await fx()).log.length;
		await draw('');
		await draw(U + `me.hp = Math.max(1, me.hp - Math.ceil(me.maxHp * 0.3));`);
		s = await fx();
		A(s.still && s.parts === 0 && s.glows === 0 && s.stop === 0 && !s.running && s.log.length === n0 + 1 && s.log[s.log.length - 1][2] === 0 && await page.evaluate(() => getComputedStyle(document.querySelector('canvas.ps-fxcanvas')).display === 'none' && !!document.querySelector('.ps-unit.side-you .ps-float.dmg')), `[${name}] with "reduce motion" nothing is thrown, nothing flashes and the canvas is not shown; the number still says what was lost`, s);
		await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
		await sleep(120);
		A(!(await fx()).still, `[${name}] turned back off, the effects return`);
		await page.evaluate(() => window.__pokespire.redraw());
		A(errors.length === 0, `[${name}] no page errors`, errors.slice(0, 3));
		await page.close();
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
await browser.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
