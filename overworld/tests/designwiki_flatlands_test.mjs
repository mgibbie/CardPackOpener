// designwiki_flatlands_test.mjs — Flatlands on the design wiki (designwiki/app.js flatlandsView, #/flatlands) and on
// Learn Magepunk (learnmagepunk/index.html, #flatlands). Stage 9 of Plans/FLATLANDS_PLAN.md: "the wiki built from
// the engine's data".
//   1. The wiki page is built from the game's own modules, so it is held against them: the stars, ore and picks, the
//      bosses, every creature, weapon, set of armour, accessory, person and recipe, and the numbers; the sidebar link;
//      no errors; no sideways scroll at 390 px.
//   2. The Learn section is hand-written HTML: its numbers are held against the engine, and its links reach the game
//      and the wiki page.
//   node overworld/tests/designwiki_flatlands_test.mjs
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/opt/chrome/chrome'].find(p => fs.existsSync(p));
const PORT = 9603;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ttf': 'font/ttf', '.ogg': 'audio/ogg' };
const J = JSON.stringify;
const imp = (f) => import(pathToFileURL(path.join(ROOT, 'flatlands/js', f)).href);
const E = await imp('engine.js'), IT = await imp('items.js'), PT = await imp('pets.js');
const ITEMS = E.ITEMS, items = Object.values(ITEMS), n = (v) => Number(v).toLocaleString('en');
const mobs = Object.entries(E.MOBS).filter(([, d]) => !d.boss && !d.part), stars = Object.values(E.MARKS).reduce((a, m) => a + m.stars, 0);

const server = http.createServer((req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	const f = u.endsWith('/') ? u + 'index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise(r => server.listen(PORT, r));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox'] });
const open = async (url, vp) => {
	const page = await browser.newPage();
	await page.setViewport(vp);
	const errors = [];
	page.on('pageerror', e => errors.push(e.message));
	page.on('console', m => { if (m.type() === 'error' && !/favicon|404|Failed to load resource|api\//i.test(m.text())) errors.push('console: ' + m.text()); });
	await page.goto(`http://localhost:${PORT}${url}`, { waitUntil: 'domcontentloaded' });
	return { page, errors };
};
try {
	// ---------- 1. the wiki page
	for (const [name, vp] of [['desktop', { width: 1280, height: 900 }], ['phone', { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]]) {
		const { page, errors } = await open('/designwiki/#/flatlands', vp);
		await page.waitForFunction(() => document.querySelectorAll('[data-mob]').length > 0, { timeout: 20000 }).catch(() => {});
		const W = await page.evaluate(() => {
			const rows = (sel, key) => [...document.getElementById('content').querySelectorAll(sel)].map((e) => [e.dataset[key], e.textContent]);   // (the sidebar has data-mod of its own)
			const c = document.getElementById('content');
			return { h1: c.querySelector('h1') && c.querySelector('h1').textContent, text: c.textContent,
				marks: rows('[data-mark]', 'mark'), ore: rows('[data-ore]', 'ore'), bosses: rows('[data-boss]', 'boss'), mobs: rows('[data-mob]', 'mob'), pets: rows('[data-pet]', 'pet'), weapons: rows('[data-weapon]', 'weapon'), mods: rows('[data-mod]', 'mod'),
				sets: rows('[data-set]', 'set'), accs: rows('[data-acc]', 'acc'), folk: rows('[data-folk]', 'folk'), stations: [...document.querySelectorAll('[data-station]')].map((e) => [e.dataset.station, e.querySelectorAll('tbody tr').length]), move: rows('[data-move]', 'move'), world: rows('[data-world]', 'world'),
				nav: !!document.querySelector('nav a[href="#/flatlands"]'), play: !!c.querySelector('a[href="../flatlands/"]'), learn: !!c.querySelector('a[href="../learnmagepunk/#flatlands"]'), wide: document.documentElement.scrollWidth > innerWidth + 1, jumps: c.querySelectorAll('a[href^="#fl-"]').length, sections: [...c.querySelectorAll('section[id^="fl-"]')].map((s) => s.id) };
		});
		A(W.h1 === 'Flatlands' && W.nav && W.play && W.learn && W.jumps === W.sections.length && W.sections.length === 10, `wiki ${name}: the page opens from the sidebar, links to the game and to Learn, and jumps to each of its sections`, J([W.h1, W.nav, W.jumps, W.sections]));
		A(W.marks.length === Object.keys(E.MARKS).length && W.marks.every(([k, t]) => t === E.MARKS[k].name + E.MARKS[k].stars) && W.text.includes(stars + ' in all'), `wiki ${name}: the stars table is the engine's milestones (${stars} in all)`, J(W.marks));
		const picks = items.filter((i) => i.tool === 'pick');
		A(W.ore.length === 5 && W.ore.map((r) => r[0]).join() === 'copperleaf,ironbark,moonsilver,emberite,blightsteel' && [1, 2, 3, 4, 5].every((t) => { const p = picks.find((q) => q.tier === t); return W.ore[t - 1][1].includes(p.name) && W.ore[t - 1][1].includes(String(p.power)); }) && W.ore[3][1].includes('magma charm') && W.ore[4][1].includes(E.BLIGHT.STEEL + ' each time'), `wiki ${name}: five ore tiers, each with the pick the game makes of it and that pick's power`, J(W.ore.map((r) => r[1].slice(0, 40))));
		A(W.bosses.length === 3 && W.bosses[0][1].includes(n(E.HART.HP)) && W.bosses[0][1].includes(E.HART.NEEDS_HP + ' health') && W.bosses[1][1].includes(n(E.BLIGHT.HP)) && W.bosses[1][1].includes(E.BLIGHT.BOLTS + ' bolts') && W.bosses[2][1].includes(n(E.WYRM.HP)) && W.bosses[2][1].includes(E.WYRM.COILS + ' coils'), `wiki ${name}: the three bosses, with the engine's health and numbers`, J(W.bosses.map((r) => r[1].slice(0, 30))));
		A(W.mobs.length === mobs.length && mobs.every(([k, d]) => { const r = W.mobs.find((q) => q[0] === k); return r && r[1].toLowerCase().startsWith(d.name) && r[1].includes(String(d.hp)) && r[1].includes(d.coin[0] + ' to ' + d.coin[1] + ' coins'); }) && W.pets.length === Object.keys(PT.PETS).length, `wiki ${name}: every creature is there with its health, its touch and what it leaves (${mobs.length}), and both familiars`, J(W.mobs.length));
		const weapons = items.filter((i) => i.weapon);
		A(W.weapons.length === weapons.length && weapons.every((w) => { const r = W.weapons.find((q) => q[0] === w.key); return r && r[1].startsWith(w.name) && r[1].includes(String(w.dmg)); }) && W.mods.length === Object.keys(E.MODS).length && W.mods.every(([k, t]) => t === E.MODS[k].name + E.MODS[k].says) && W.text.includes(E.BASE_CRIT + '% chance'), `wiki ${name}: every weapon with its damage (${weapons.length}), and every modifier in the game's own words`, J([W.weapons.length, weapons.length, W.mods, weapons.filter((w) => { const r = W.weapons.find((q) => q[0] === w.key); return !(r && r[1].startsWith(w.name) && r[1].includes(String(w.dmg))); }).map((w) => w.key), W.text.includes(E.BASE_CRIT + '% chance')]));
		const sets = [...new Set(items.filter((i) => i.armour).map((i) => i.set))];
		A(W.sets.length === sets.length && sets.every((st) => { const whole = items.filter((i) => i.set === st).reduce((a, i) => a + i.def, 0) + IT.SET_BONUS[st]; const r = W.sets.find((q) => q[0] === st); return r && r[1].endsWith(String(whole)) && r[1].includes('+' + IT.SET_BONUS[st]); }), `wiki ${name}: every set of armour, its pieces, its bonus and what it comes to worn whole (${sets.length})`, J(W.sets.map((r) => r[1])));
		const accs = items.filter((i) => i.acc);
		A(W.accs.length === accs.length && accs.every((a) => W.accs.some((q) => q[0] === a.key && q[1].startsWith(a.name) && q[1].length > a.name.length + 8)) && E.COMBOS.every((c) => W.text.includes(ITEMS[c.out].name)), `wiki ${name}: every accessory says what it does (${accs.length}), and the Tinkerer's combinations are listed`);
		A(W.folk.length === Object.keys(E.FOLK).length && Object.entries(E.FOLK).every(([k, f]) => { const r = W.folk.find((q) => q[0] === k); return r && r[1].startsWith(f.name) && E.STOCK.filter((q) => q.who === k).every((q) => r[1].includes(ITEMS[q.k].name + ' ' + q.price)); }), `wiki ${name}: every person, and everything each sells with its price (${W.folk.length} people, ${E.STOCK.length} lines of stock)`);
		const recipeRows = W.stations.reduce((a, s) => a + s[1], 0);
		A(recipeRows === E.RECIPES.length && W.stations.length === 5 && W.text.includes(E.RECIPES.length + ' in all') && E.RECIPES.every((r) => W.text.includes(ITEMS[r.out].name)), `wiki ${name}: every recipe is listed under its station (${E.RECIPES.length})`, J(W.stations));
		A(W.move[0][1].includes(Math.round(E.M.RUN / 256 * 60) + ' px/s') && W.move.some((r) => r[1].includes(E.V.HP + ', up to ' + E.V.HP_CAP)) && W.world[0][1].includes(E.WORLD.W + ' × ' + E.WORLD.H) && W.world.some((r) => r[1].includes(E.RAID.WAVES.join(', '))) && W.world.some((r) => r[1].includes(E.ROOM.MIN + ' tiles of space')), `wiki ${name}: the numbers are read from the game`, J([W.move[0], W.world[0]]));
		A(!W.wide && errors.length === 0, `wiki ${name}: no sideways scroll, no errors`, J([W.wide, errors.slice(0, 2)]));
		await page.close();
	}

	// ---------- 2. Learn Magepunk
	{
		const { page, errors } = await open('/learnmagepunk/#flatlands', { width: 1280, height: 900 });
		const Lr = await page.evaluate(() => { const s = document.getElementById('flatlands'); const d = (k) => (s.querySelector('[data-fl="' + k + '"]') || {}).textContent; return { there: !!s, h2: s && s.querySelector('h2').textContent, health: d('health'), people: d('people'), bosses: d('bosses'), stars: d('stars'), text: s.textContent, nav: !!document.querySelector('nav a[href="#flatlands"]'), play: !!s.querySelector('a[href="/flatlands/"]'), wiki: !!s.querySelector('a[href="/designwiki/#/flatlands"]'), wide: document.documentElement.scrollWidth > innerWidth + 1 }; });
		A(Lr.there && Lr.h2 === 'Flatlands' && Lr.nav && Lr.play && Lr.wiki, 'learn: the section is in the contents, and links to the game and to the wiki page', J([Lr.h2, Lr.nav, Lr.play, Lr.wiki]));
		A(Lr.health === String(E.V.HP) && Lr.people === String(Object.keys(E.FOLK).length) && Lr.bosses === '3' && Lr.stars === String(stars) && Lr.text.includes('raise it to ' + E.V.HP_CAP), 'learn: its four headline numbers are the engine\'s (health, people, bosses, stars)', J([Lr.health, Lr.people, Lr.bosses, Lr.stars]));
		const M = E.MARKS;
		A(Lr.text.includes(M.home.stars + ' for a first home') && Lr.text.includes(M.ashen.stars + ' for reaching the Ashen Depths') && Lr.text.includes(M.hart.stars + ' for each boss') && M.blight.stars === M.hart.stars && M.wyrm.stars === M.hart.stars && Lr.text.includes(M.warband.stars + ' for breaking the Raider Warband') && Lr.text.includes(M.turning.stars + ' for the Turning'), 'learn: the stars it names are the milestones\'');
		A(Lr.text.includes('once you have ' + E.HART.NEEDS_HP + ' health') && Lr.text.includes('past ' + E.V.FALL_FREE + ' tiles') && Lr.text.includes(E.ROOM.MIN + ' tiles') && Lr.text.includes(E.V.HP_STEP + ' more health each') && Lr.text.includes('three small hearts') && E.BLIGHT.HEARTS === 3, 'learn: the numbers in its advice are the engine\'s (the Hart\'s 200 health, the 25-tile fall, the 60-tile home, the life shard\'s 20)');
		A(Object.keys(E.MODS).every((k) => Lr.text.includes(E.MODS[k].name)) && ['Copperleaf', 'Ironbark', 'Moonsilver', 'Emberite', 'Blightsteel'].every((o) => Lr.text.includes(o)) && Lr.text.includes('magma charm'), 'learn: it names every modifier and the five ores in order, and that emberite needs the charm');
		A(!Lr.wide && errors.length === 0, 'learn: no sideways scroll, no errors', J([Lr.wide, errors.slice(0, 2)]));
		await page.close();
	}
} catch (e) {
	fail++; console.log('FAIL: the suite threw: ' + (e && e.stack || e));
} finally {
	await browser.close(); server.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
