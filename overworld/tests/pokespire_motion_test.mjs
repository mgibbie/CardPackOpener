// Pokespire, G1: POKEMON THAT MOVE (Plans/POKESPIRE_GRAPHICS_PLAN.md; owner, 2026-12-14: "Start building G1").
// A Pokemon in a fight is one still sprite; its motion is made by rule (pokespire/css/motion.css), from what changed
// between two frames of the fight's view:
//   - an attack winds up and strikes; a hit flashes white and knocks it AWAY from the blow; a heavy hit (a quarter of
//     its HP) is thrown further and held longer; fainting sinks it to the ground; coming in, it lands and raises dust;
//   - its shadow is a part of its own and follows it; a tired one (under a quarter of its HP) pants;
//   - the arena shakes with the worst hit of the frame, and the number is bigger for a bigger share of its HP.
// View only: the page draws VIEWS (as a spectator's screen does); the run itself is never edited.
//
//   node overworld/tests/pokespire_motion_test.mjs        (POKESPIRE_SHOTS=<dir> keeps screenshots)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.POKESPIRE_SHOTS || null;
const PORT = 8677;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(80); } return false; }

// ---------------------------------------------------------------- node: the sheet itself
{
	const css = fs.readFileSync(path.join(ROOT, 'pokespire/css/motion.css'), 'utf8'), html = fs.readFileSync(path.join(ROOT, 'pokespire/index.html'), 'utf8');
	A(/href="css\/motion\.css"/.test(html) && html.indexOf('css/motion.css') > html.indexOf('css/pokespire.css'), 'the page loads motion.css, after the sheet whose motion it replaces');
	const frames = [...css.matchAll(/@keyframes (g1-[a-z0-9-]+)/g)].map((m) => m[1]);
	const used = frames.filter((k) => new RegExp('animation: ' + k + '\\b|, ' + k + '\\b').test(css));
	A(frames.length >= 18 && new Set(frames).size === frames.length && used.length === frames.length, 'every motion it defines is used, and none twice', frames.filter((k) => !used.includes(k)));
	A(['g1-strike-r', 'g1-strike-l', 'g1-hit-r', 'g1-hit-l', 'g1-heavy-r', 'g1-heavy-l', 'g1-faint', 'g1-enter'].every((k) => new RegExp(k + ' [.0-9]+s step-end').test(css)), 'a Pokémon\'s poses are HELD, not tweened (the way pixel animation moves)');
	A(/prefers-reduced-motion: reduce[^}]*\{[^@]*\.ps-shadow[^@]*animation: none !important/.test(css), 'with "reduce motion" its parts do not move');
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
		const shot = async (n) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `g1_${name}_${n}.png`) }); };
		await page.goto(`http://localhost:${PORT}/pokespire/?seed=g1`, { waitUntil: 'domcontentloaded' });
		A(await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000), `[${name}] the page is ready`);
		await page.evaluate(() => { try { localStorage.setItem('micatro_sfx', '0'); } catch { /* ignore */ } });
		await page.evaluate(() => window.__pokespire.newRun('kanto'));
		await waitFor(() => page.evaluate(() => { const v = window.__pokespire.view(); return !!v && v.phase === 'starter'; }), 8000);
		await page.evaluate(() => window.__pokespire.act({ t: 'pick', i: 0 }));
		await waitFor(() => page.evaluate(() => window.__pokespire.view().phase === 'map'), 8000);
		await page.evaluate(() => { const P = window.__pokespire; P.act(P.legal().find((a) => a.t === 'go')); });
		A(await waitFor(() => page.evaluate(() => window.__pokespire.view().phase === 'combat' && !!document.querySelector('.ps-arena .ps-unit')), 8000), `[${name}] a fight begins`);

		// (a frame of the fight's view with an edit, drawn as a spectator's screen would draw it; the run is not touched)
		const draw = (edit) => page.evaluate((src) => { const P = window.__pokespire; const v = JSON.parse(JSON.stringify(P.view())); new Function('v', src)(v); P.draw(v); return true; }, edit);
		const U = `const foe = v.combat.units.find((u) => u.side === 'foe'), me = v.combat.units.find((u) => u.side === 'you');`;
		// (what one side's Pokémon is doing now: its classes, the motions on its sprite and its shadow, and where its parts are)
		const look = (side) => page.evaluate((sd) => {
			const u = document.querySelector('.ps-unit.side-' + sd); if (!u) return null;
			const spr = u.querySelector('.ps-uspr'), sh = u.querySelector('.ps-shadow'), mon = u.querySelector('.ps-mon'), fl = u.querySelector('.ps-float.dmg'), ar = document.querySelector('.ps-arena');
			const cs = getComputedStyle(spr), ss = sh && getComputedStyle(sh), a = ar.getBoundingClientRect(), m = mon.getBoundingClientRect(), s = sh && sh.getBoundingClientRect();
			return { cls: u.className, weight: u.dataset.weight || null, anim: cs.animationName, timing: cs.animationTimingFunction, origin: cs.transformOrigin, shadow: !!sh, shAnim: ss && ss.animationName, shPe: ss && ss.pointerEvents,
				shUnder: !!s && s.left >= m.left - 2 && s.right <= m.right + 2 && s.bottom <= m.bottom + 4 && s.top >= m.top + m.height / 2, shW: sh && sh.offsetWidth, dust: u.querySelectorAll('.ps-dust').length,
				float: fl && fl.className, floatPx: fl && parseFloat(getComputedStyle(fl).fontSize), arena: ar.className, arAnim: getComputedStyle(ar).animationName, shake: ar.dataset.shake || null,
				inArena: m.left >= a.left - 1 && m.right <= a.right + 1, platAfter: getComputedStyle(u.querySelector('.ps-platform'), '::after').display };
		}, side);

		// ---- coming in: every Pokémon lands, with dust, on a shadow of its own
		// (a Pokémon the last frame did not hold: one just sent in)
		await draw('');
		await draw(U + `foe.uid = 'g1-new-foe';`);
		let foe = await look('foe'), me = foe;
		A(!!foe && /fx-enter/.test(foe.cls) && /g1-enter/.test(foe.anim) && /ps-idle/.test(foe.anim) && /steps\(1|step-end/.test(foe.timing) && foe.dust === 2, `[${name}] a Pokémon coming in drops, lands and raises dust at both feet (held poses), then breathes`, foe);
		A(me.shadow && me.shUnder && me.shW >= 60 && /g1-shadow-enter/.test(me.shAnim) && me.shPe === 'none' && me.platAfter === 'none' && /100%/.test(me.origin.replace(/^[\d.]+px ([\d.]+)px.*/, (_, y) => (Math.abs(parseFloat(y) - 128) < 2 || Math.abs(parseFloat(y) - 192) < 2 || Math.abs(parseFloat(y) - 240) < 2 ?   /* (polish 4: 240 with few to a side) */ '100%' : y))), `[${name}] its shadow is a part of its own, under its feet, growing as it lands; the sprite squashes from the ground up`, me);
		await shot('1_enter');
		await sleep(700);

		// ---- a light hit: a white frame, knocked AWAY from the blow, a small shake
		await draw('');
		await draw(U + `foe.hp = Math.max(1, foe.hp - Math.ceil(foe.maxHp * 0.12));`);
		foe = await look('foe'); me = await look('you');
		A(/fx-hit/.test(foe.cls) && !/fx-heavy/.test(foe.cls) && foe.weight === '1' && /g1-hit-r/.test(foe.anim) && /steps\(1|step-end/.test(foe.timing) && !/fx-hit/.test(me.cls), `[${name}] an enemy losing a tenth of its HP flashes and is knocked to the right, away from you`, foe);
		A(foe.shake === '1' && /shake-1/.test(foe.arena) && /g1-shake-1/.test(foe.arAnim) && /ps-float dmg$/.test(foe.float) && foe.inArena, `[${name}] the arena shakes a little, and the number is its usual size`, foe);
		const first = foe.floatPx;
		await shot('2_hit');
		await sleep(650);

		// ---- a heavy hit on you: thrown left, held longer, a bigger number, a bigger shake
		await draw('');
		await draw(U + `me.hp = Math.max(1, me.hp - Math.ceil(me.maxHp * 0.3));`);
		me = await look('you');
		A(/fx-hit/.test(me.cls) && /fx-heavy/.test(me.cls) && me.weight === '2' && /g1-heavy-l/.test(me.anim) && me.shake === '2' && /g1-shake-2/.test(me.arAnim) && / w-2/.test(me.float) && me.floatPx > first, `[${name}] losing 30% of your HP is a HEAVY hit: thrown to the left, a bigger number, a harder shake`, me);
		await sleep(800);
		await draw('');
		await draw(U + `foe.hp = Math.max(1, foe.hp - Math.ceil(foe.maxHp * 0.55));`);
		foe = await look('foe');
		A(foe.weight === '3' && foe.shake === '3' && /g1-shake-3/.test(foe.arAnim) && / w-3/.test(foe.float) && foe.floatPx > me.floatPx && /g1-float-heavy/.test(await page.evaluate(() => getComputedStyle(document.querySelector('.ps-unit.side-foe .ps-float.dmg')).animationName)), `[${name}] more than half its HP in one blow: the hardest shake and the biggest number`, foe);
		await shot('3_heavy');
		await sleep(800);

		// ---- a scratch does not shake the screen; no hit, no shake
		await draw('');
		await draw(U + `foe.hp = Math.max(1, foe.hp - 1); foe.maxHp = 400;`);
		foe = await look('foe');
		A(/fx-hit/.test(foe.cls) && foe.weight === '0' && foe.shake === null && !/shake-/.test(foe.arena) && foe.arAnim === 'none', `[${name}] a scratch still flashes, but the screen stays still`, foe);
		await sleep(650);
		await draw('');
		await sleep(700);
		await draw('');
		foe = await look('foe');
		A(!/fx-/.test(foe.cls) && foe.shake === null && foe.arAnim === 'none' && /^ps-idle$/.test(foe.anim) && /g1-shadow-idle/.test(foe.shAnim), `[${name}] a frame where nothing changed: no hit, no shake; it breathes and its shadow breathes with it`, foe);

		// ---- tired: under a quarter of its HP it pants
		await draw(U + `me.hp = Math.max(1, Math.floor(me.maxHp * 0.2));`);
		await sleep(900);
		await draw(U + `me.hp = Math.max(1, Math.floor(me.maxHp * 0.2));`);
		me = await look('you'); foe = await look('foe');
		A(/\blow\b/.test(me.cls) && /g1-pant/.test(me.anim) && !/\blow\b/.test(foe.cls), `[${name}] under a quarter of its HP your Pokémon pants; the healthy one does not`, { me: me.cls, anim: me.anim, foe: foe.cls });
		await draw(U + `me.hp = Math.max(1, Math.floor(me.maxHp * 0.2)); me.conds = { freeze: 1 };`);
		await sleep(700);
		await draw(U + `me.hp = Math.max(1, Math.floor(me.maxHp * 0.2)); me.conds = { freeze: 1 };`);
		A(await page.evaluate(() => { const s = document.querySelector('.ps-unit.side-you .ps-uspr'), c = getComputedStyle(s); return !/g1-pant/.test(c.animationName) && c.animationPlayState === 'paused'; }), `[${name}] frozen, it does not pant: it stands still in its ice`);

		// ---- an attack: your Pokémon winds up and strikes to the right, its shadow with it
		await draw('');
		await draw(U + `me.energy = Math.max(0, me.energy - 1); foe.hp = Math.max(1, foe.hp - Math.ceil(foe.maxHp * 0.12));`);
		me = await look('you');
		A(/fx-lunge/.test(me.cls) && /g1-strike-r/.test(me.anim) && /steps\(1|step-end/.test(me.timing) && /g1-shadow-r/.test(me.shAnim) && me.inArena, `[${name}] spending energy, your Pokémon winds up and strikes to the right, and its shadow goes with it`, me);
		await shot('4_strike');
		await sleep(650);

		// ---- fainting: it sinks to the ground, its shadow fades, and it is gone
		await draw('');
		await draw(U + `foe.hp = 0; foe.fainted = true;`);
		foe = await look('foe');
		A(/fx-faint/.test(foe.cls) && /^g1-faint$/.test(foe.anim) && /steps\(1|step-end/.test(foe.timing) && /g1-shadow-faint/.test(foe.shAnim) && await page.evaluate(() => getComputedStyle(document.querySelector('.ps-unit.side-foe .ps-mon')).animationName === 'g1-faint-hold'), `[${name}] a Pokémon that faints goes down (the fall wins over the hit that caused it) and its shadow fades`, foe);
		await shot('5_faint');
		A(await waitFor(() => page.evaluate(() => parseFloat(getComputedStyle(document.querySelector('.ps-unit.side-foe .ps-mon')).opacity) === 0), 3000), `[${name}] and then it is gone`);
		await draw(U + `foe.hp = 0; foe.fainted = true;`);
		A(await page.evaluate(() => { const u = document.querySelector('.ps-unit.side-foe'); return !/fx-faint|fx-enter|low/.test(u.className) && parseFloat(getComputedStyle(u.querySelector('.ps-mon')).opacity) === 0 && u.querySelectorAll('.ps-dust').length === 0; }), `[${name}] the frame after, it stays gone: no second fall, no dust, and it is not "tired"`);

		// ---- nothing here is in a tap's way, and the cards can still be played
		await page.evaluate(() => window.__pokespire.redraw());
		await sleep(700);
		A(await page.evaluate(() => { const bad = [...document.querySelectorAll('.ps-shadow, .ps-dust')].filter((e) => getComputedStyle(e).pointerEvents !== 'none'); const c = document.querySelector('.ps-hand .pc, .ps-hand button, .ps-card'); const P = window.__pokespire; return bad.length === 0 && P.legal().length > 0 && P.view().phase === 'combat' && document.documentElement.scrollWidth <= innerWidth + 1; }), `[${name}] shadows and dust never take a tap; the fight is still yours to play and nothing spills off the screen`);

		// ---- reduce motion: nothing moves, but what happened is still shown
		await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
		await draw('');
		await draw(U + `const m = v.combat.units.find((u) => u.side === 'you'); m.hp = Math.max(1, m.hp - Math.ceil(m.maxHp * 0.3));`);
		const still = await page.evaluate(() => { const u = document.querySelector('.ps-unit.side-you'), ar = document.querySelector('.ps-arena'); return { spr: getComputedStyle(u.querySelector('.ps-uspr')).animationName, sh: getComputedStyle(u.querySelector('.ps-shadow')).animationName, ar: getComputedStyle(ar).animationName, cls: u.className, num: !!u.querySelector('.ps-float.dmg'), text: u.querySelector('.ps-float.dmg').textContent }; });
		A(still.spr === 'none' && still.sh === 'none' && still.ar === 'none' && /fx-hit/.test(still.cls) && still.num && /^-\d+$/.test(still.text), `[${name}] with "reduce motion" the sprite, its shadow and the arena do not move; the number still says what was lost`, still);
		await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
		await page.evaluate(() => window.__pokespire.redraw());
		A(errors.length === 0, `[${name}] no page errors`, errors.slice(0, 3));
		await page.close();
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
await browser.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
