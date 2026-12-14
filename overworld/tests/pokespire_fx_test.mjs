// pokespire_fx_test.mjs — POKESPIRE'S MOVE EFFECTS AND WEATHER (owner, 2026-12-13: after "really good graphics", picked
// "Attack animations + weather": a moving effect for each kind of move in fights, and sun, rain, hail and sand drawn in
// the arena). Plans/POKESPIRE_PLAN.md, stage 7.
//   node: every card has an effect (the figure its picture wears) and a way it moves; every effect and every weather is a
//         well-formed drawing; the same fight frame always draws the same weather;
//   page: in a real fight a hit shows the move's effect on the one it hits (a shot from the attacker's side), an enemy's
//         attack shows ITS move on the one it aimed at, a skill shows on its user, a weakening on its target; each weather
//         covers the arena with its plate and turns left; and with "reduce motion" nothing loops.
// The page part draws VIEWS (as a spectator's screen does): the run itself is never edited.
//   node overworld/tests/pokespire_fx_test.mjs      (screenshots: POKESPIRE_SHOTS=<dir>)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.POKESPIRE_SHOTS || null;
const PORT = 8673;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 500) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(80); } return false; }

// ---------------------------------------------------------------- node: the drawings
const Fx = await import('../../pokespire/js/movefx.js');
const { MOVE_CARDS } = await import('../../pokespire/js/cards.js');
const { CARD, BASIC_CARDS } = await import('../../pokespire/js/combat.js');
const { figureOf } = await import('../../pokespire/js/cardart.js');
const wellFormed = (s) => /^<svg[^>]*class="ps-mfx /.test(s) && s.endsWith('</svg>') && !/NaN|undefined|Infinity/.test(s) && (s.match(/<g/g) || []).length === (s.match(/<\/g>/g) || []).length;
{
	const all = [...MOVE_CARDS, ...BASIC_CARDS];
	const noFx = all.filter((c) => !Fx.MOTION[figureOf(c)]).map((c) => [c.id, figureOf(c)]);
	A(noFx.length === 0, `every one of the ${all.length} cards has an effect for the figure its picture wears`, noFx.slice(0, 8));
	const bad = Fx.FIGURES.filter((f) => !wellFormed(Fx.fxHTML(f, '#ee8130', 'left')) || !wellFormed(Fx.fxHTML(f, '#ee8130', 'right')));
	A(bad.length === 0 && Fx.FIGURES.length >= 30, `each of the ${Fx.FIGURES.length} effects is a well-formed drawing`, bad);
	A(new Set(Fx.FIGURES.map((f) => Fx.fxHTML(f, '#ee8130').replace(/mf-[a-z]+/g, ''))).size === Fx.FIGURES.length, 'no two effects are the same drawing');
	const m = (id) => Fx.moveFx(CARD.get(id));
	A(m('bite').fig === 'fangs' && m('bite').motion === 'strike' && m('thunderpunch').fig === 'fist' && m('earthquake').fig === 'wave' && m('hypervoice').fig === 'sound' && m('hypervoice').motion === 'shot', 'an effect comes from what the move does: Bite snaps fangs, Thunder Punch is a fist, Earthquake a shock wave, Hyper Voice rings of sound that fly', [m('bite'), m('thunderpunch'), m('earthquake'), m('hypervoice')]);
	A(m('protect').motion === 'self' && m('recover').fig === 'heal' && m('raindance').motion === 'field' && m('raindance').fig === 'rain' && m('spikes').fig === 'spikes', 'a skill plays on its user (Protect, Recover), a weather move over the arena (Rain Dance), Spikes at the enemy\'s feet', [m('protect'), m('recover'), m('raindance'), m('spikes')]);
	A(Fx.fxHTML('flame', '#ee8130').includes('#ee8130') && !Fx.fxHTML('flame', 'red;"><script>').includes('script') && Fx.fxHTML('nope', '#fff').includes('mf-impact'), 'an effect wears the move\'s type colour (anything that is not a colour is dropped; an unknown figure is a plain impact)');
	A((Fx.fxHTML('slash', '#fff', 'left', 3).match(/<svg/g) || []).length === 3 && (Fx.fxHTML('slash', '#fff', 'left', 9).match(/<svg/g) || []).length === 4 && Fx.fxHTML('orb', '#fff', 'right').includes('from-right'), 'a move that hits 3 times shows 3 times (4 at most); a shot knows which side it flies from');
	const ws = ['sun', 'rain', 'hail', 'sand'].map((w) => Fx.weatherHTML({ w, turns: 4 }, 'Kanto:0:3'));
	A(ws.every((s, i) => s.includes(`class="ps-weather w-${['sun', 'rain', 'hail', 'sand'][i]}"`) && s.includes('ps-wplate') && />4</.test(s) && !/NaN|undefined/.test(s)) && new Set(ws).size === 4, 'each weather (sun, rain, hail, sandstorm) has its own cover and a plate with the turns it has left');
	A(Fx.weatherHTML({ w: 'rain', turns: 4 }, 'a') === Fx.weatherHTML({ w: 'rain', turns: 4 }, 'a') && Fx.weatherHTML({ w: 'rain', turns: 4 }, 'a') !== Fx.weatherHTML({ w: 'rain', turns: 4 }, 'b') && Fx.weatherHTML(null) === '' && Fx.weatherHTML({ w: 'fog' }) === '', 'a frame drawn again shows the same rain; no weather (or one the game has not got) draws nothing');
	const used = new Set(MOVE_CARDS.flatMap((c) => (c.fx || []).filter((f) => f.op === 'weather').map((f) => f.w)));
	A([...used].every((w) => Fx.WEATHER[w]), 'every weather a card can call is drawn', [...used]);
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
		await page.evaluateOnNewDocument(() => { try { localStorage.setItem('micatro_sfx', '0'); } catch { /* ignore */ } });
		const shot = async (n) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `fx_${name}_${n}.png`) }); };
		await page.goto(`http://localhost:${PORT}/pokespire/?seed=fx1`, { waitUntil: 'domcontentloaded' });
		A(await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000), `[${name}] the page is ready`);
		// into the first fight, by the page's own actions
		await page.evaluate(() => { const P = window.__pokespire; P.newRun('kanto'); });
		await waitFor(() => page.evaluate(() => !!window.__pokespire.view()), 8000);
		await page.evaluate(() => { const P = window.__pokespire; P.act({ t: 'pick', i: 0 }); P.act(P.legal().find((a) => a.t === 'go')); });
		A(await waitFor(() => page.evaluate(() => window.__pokespire.view().phase === 'combat'), 8000), `[${name}] a fight begins`);
		A(await page.evaluate(() => !document.querySelector('.ps-weather') && !document.querySelector('.ps-wplate') && !document.querySelector('.ps-mfx')), `[${name}] a fight with no weather has a clear arena, and nothing plays before a move`);
		// draw views made from the real one (what a spectator's screen is sent): `edit` changes a copy
		const draw = (edit, arg) => page.evaluate((src, a) => { const P = window.__pokespire; const v = JSON.parse(JSON.stringify(P.view())); new Function('v', 'a', src)(v, a); P.draw(v); const q = (s) => [...document.querySelectorAll(s)].map((e) => ({ cls: e.getAttribute('class'), on: e.closest('.ps-unit') ? e.closest('.ps-unit').dataset.uid : 'arena' })); return { fx: q('.ps-mfx'), you: v.combat.units.find((u) => u.side === 'you').uid, foe: v.combat.units.find((u) => u.side === 'foe').uid }; }, edit, arg);
		// your attack: the log names it, the enemy loses HP
		await draw('');   // (the frame before)
		let r = await draw(`const me = v.combat.units.find((u) => u.side === 'you'), foe = v.combat.units.find((u) => u.side === 'foe'); foe.hp -= 6; me.energy -= 1; v.combat.log.push(me.name + ' plays Vine Whip.');`);
		A(r.fx.length === 1 && r.fx[0].on === r.foe && /mf-shot/.test(r.fx[0].cls) && /from-left/.test(r.fx[0].cls), `[${name}] your Vine Whip flies from your Pokémon and lands on the enemy it hit`, r.fx);
		A(await page.evaluate(() => { const e = document.querySelector('.ps-mfx'); const cs = getComputedStyle(e); return cs.animationName !== 'none' && cs.pointerEvents === 'none' && e.getBoundingClientRect().width > 40 && /7ac74c/i.test(e.innerHTML); }), `[${name}] it moves, is in Grass's colour, and never blocks a tap`);
		A(await page.evaluate((portrait) => { const n = getComputedStyle(document.querySelector('.ps-mfx')).animationName; return portrait ? n === 'mf-shot-u' : n === 'mf-shot-l'; }, name === 'portrait'), `[${name}] ${name === 'portrait' ? 'on an upright screen it flies up the screen (yours stand below)' : 'it flies across from the left'}`);
		await shot('1_vinewhip');
		// a move that hits several times
		await draw('');
		r = await draw(`const me = v.combat.units.find((u) => u.side === 'you'), foe = v.combat.units.find((u) => u.side === 'foe'); foe.hp -= 6; me.energy -= 1; v.combat.log.push(me.name + ' plays Fury Swipes.');`);
		A(r.fx.length >= 2 && r.fx.every((f) => f.on === r.foe && /mf-slash/.test(f.cls)), `[${name}] Fury Swipes slashes more than once`, r.fx);
		// the enemy's turn: ITS intent (not your last card) is the move shown on the one it aimed at
		await draw(`const me = v.combat.units.find((u) => u.side === 'you'), foe = v.combat.units.find((u) => u.side === 'foe'); foe.intent = { id: 'bite', name: 'Bite', kind: 'attack', target: me.uid }; v.combat.log.push(me.name + ' plays Ember.');`);
		r = await draw(`const me = v.combat.units.find((u) => u.side === 'you'), foe = v.combat.units.find((u) => u.side === 'foe'); me.hp -= 5; v.combat.round += 1; v.combat.log.push(me.name + ' plays Ember.', foe.name + ' plays Bite.');`);
		A(r.fx.length === 1 && r.fx[0].on === r.you && /mf-fangs/.test(r.fx[0].cls) && /from-right/.test(r.fx[0].cls), `[${name}] the enemy's Bite snaps on the Pokémon it aimed at`, r.fx);
		await shot('2_bite');
		// a skill: on its user
		await draw('');
		r = await draw(`const me = v.combat.units.find((u) => u.side === 'you'); me.block += 8; me.energy -= 1; v.combat.log.push(me.name + ' plays Protect.');`);
		A(r.fx.length === 1 && r.fx[0].on === r.you && /mf-self/.test(r.fx[0].cls), `[${name}] a skill shows on the one who used it (Protect: a shield)`, r.fx);
		// a weakening: on its target
		await draw('');
		r = await draw(`const me = v.combat.units.find((u) => u.side === 'you'), foe = v.combat.units.find((u) => u.side === 'foe'); foe.conds = { ...foe.conds, weak: 2 }; me.energy -= 1; v.combat.log.push(me.name + ' plays Growl.');`);
		A(r.fx.length === 1 && r.fx[0].on === r.foe && /mf-foe/.test(r.fx[0].cls), `[${name}] a weakening shows on the enemy it was put on (Growl)`, r.fx);
		// HP lost with no move (poison, weather): no move's effect
		await draw(`for (const u of v.combat.units) if (u.intent) u.intent.asleep = true;`);   // (no enemy acts this turn)
		r = await draw(`const me = v.combat.units.find((u) => u.side === 'you'); me.hp -= 2; v.combat.round += 1;`);
		A(r.fx.length === 0 && await page.evaluate(() => !!document.querySelector('.fx-hit .ps-float.dmg')), `[${name}] HP lost to no move (poison, the weather) shows its number but no move's effect`, r.fx);
		// the weather
		for (const [w, nm] of [['rain', 'Rain'], ['sun', 'Harsh sunlight'], ['hail', 'Hail'], ['sand', 'Sandstorm']]) {
			await draw('');
			r = await draw(`v.combat.field.weather = { w: a, turns: 5 };`, w);
			const got = await page.evaluate((w2) => { const a = document.querySelector('.ps-arena'), c = a.querySelector('.ps-weather'), p = a.querySelector('.ps-wplate'); if (!c || !p) return null; const ar = a.getBoundingClientRect(), cr = c.getBoundingClientRect(), bits = c.querySelectorAll('i'); const z = (e) => +getComputedStyle(e).zIndex || 0; return { cls: c.className, plate: p.textContent, covers: cr.width >= ar.width - 12 && cr.height >= ar.height - 12, bits: bits.length, moving: bits.length ? getComputedStyle(bits[0]).animationName : '', under: z(c) < z(a.querySelector('.ps-side')), tint: getComputedStyle(c).backgroundImage !== 'none', pe: getComputedStyle(c).pointerEvents, w: w2 }; }, w);
			A(!!got && got.cls.includes('w-' + w) && got.plate.includes(nm) && /5/.test(got.plate) && got.covers && got.bits > 5 && got.moving !== 'none' && got.under && got.tint && got.pe === 'none', `[${name}] ${nm}: it covers the arena behind the Pokémon, it moves, and its plate says "${nm}" with 5 turns left`, got);
			A(r.fx.length === 1 && r.fx[0].on === 'arena' && /mf-field/.test(r.fx[0].cls), `[${name}] ${nm}: its sign shows over the arena as it starts`, r.fx);
			await shot('3_' + w);
			r = await draw(`v.combat.field.weather = { w: a, turns: 4 };`, w);
			A(r.fx.length === 0 && await page.evaluate(() => /4/.test(document.querySelector('.ps-wplate').textContent)), `[${name}] ${nm}: a turn later it is still there (4 left), and its sign is not shown again`, r.fx);
		}
		// the weather ends
		r = await draw('v.combat.field.weather = null;');
		A(await page.evaluate(() => !document.querySelector('.ps-weather') && !document.querySelector('.ps-wplate')), `[${name}] when the weather ends the arena is clear again`);
		// the run was never touched: the real screen comes back, and a real card still plays with its effect
		await page.evaluate(() => window.__pokespire.redraw());
		const before = await page.evaluate(() => window.__pokespire.record().acts.length);
		const real = await page.evaluate(() => { const P = window.__pokespire, C0 = P.view().combat; const a = P.legal().find((x) => x.t === 'fight' && x.a.t === 'play' && x.a.tgt); if (!a) return null; const foe0 = C0.units.find((u) => u.uid === a.a.tgt).hp; P.act(a); const C1 = P.view().combat; if (!C1) return { ended: true }; return { hit: C1.units.find((u) => u.uid === a.a.tgt).hp < foe0, fx: [...document.querySelectorAll('.ps-unit[data-uid="' + a.a.tgt + '"] .ps-mfx')].length }; });
		A(!!real && (real.ended || !real.hit || real.fx >= 1) && (await page.evaluate(() => window.__pokespire.record().acts.length)) === before + 2, `[${name}] a real attack in the real fight shows its effect on the enemy it hits (and only that play was recorded: 2 letters)`, real);
		// "reduce motion": nothing loops
		await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
		await draw('');
		await draw(`v.combat.field.weather = { w: 'rain', turns: 5 };`);
		A(await page.evaluate(() => { const c = document.querySelector('.ps-weather'); const i = c.querySelector('i'); return getComputedStyle(c).animationName === 'none' && getComputedStyle(i).display === 'none' && !!document.querySelector('.ps-wplate') && getComputedStyle(c).backgroundImage !== 'none'; }), `[${name}] with "reduce motion" the rain keeps its tint and plate but nothing falls`);
		await page.emulateMediaFeatures([]);
		await page.evaluate(() => window.__pokespire.redraw());
		A(errors.length === 0, `[${name}] no page errors`, errors.slice(0, 3));
		await page.close();
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
await browser.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
