// designwiki_b333ps_test.mjs — b333ps simulator on the design wiki (designwiki/app.js b333psView, #/b333ps) and on Learn
// Magepunk (learnmagepunk/index.html, #b333ps). Stage 10 of Plans/B333PS_SIMULATOR_PLAN.md.
//   1. The wiki page is built from the game's own modules, so it is held against them: every region, rank, vehicle,
//      piece of gear, rating, mood, ticket, kind of weather and event, and the numbers; the sidebar link; no errors; no
//      sideways scroll at 390 px.
//   2. The Learn section is hand-written HTML: its numbers are held against the game, and its links reach the game
//      and the wiki page.
//   3. No real business name is written in either page's source: the wiki reads them from the game's one file.
//   node overworld/tests/designwiki_b333ps_test.mjs
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/opt/chrome/chrome'].find(p => fs.existsSync(p));
const PORT = 9704;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ttf': 'font/ttf', '.ogg': 'audio/ogg' };
const J = JSON.stringify;
const imp = (f) => import(pathToFileURL(path.join(ROOT, 'b333ps/js', f)).href);
const GA = await imp('garage.js'), DY = await imp('day.js'), OR = await imp('orders.js'), RG = await imp('regions.js'), BR = await imp('brands.js'), LW = await imp('law.js'), SK = await imp('sky.js'), CO = await imp('coop.js');
const { ORDER } = OR, { DAY } = DY, { LAW } = LW, { SKY } = SK;

const server = http.createServer((req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	const f = u.endsWith('/') ? u + 'index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise((r) => server.listen(PORT, r));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox'] });

try {
	// ---------- 1. the wiki page
	{
		const page = await browser.newPage(); await page.setViewport({ width: 1280, height: 900 });
		const errors = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|Failed to load resource/i.test(m.text())) errors.push(m.text()); });
		await page.goto(`http://localhost:${PORT}/designwiki/#/b333ps`, { waitUntil: 'domcontentloaded' });
		await page.waitForFunction(() => document.querySelector('#content [data-vehicle]'), { timeout: 30000 });
		const W = await page.evaluate(() => {
			const rows = (attr) => [...document.querySelectorAll('#content [' + attr + ']')].map((tr) => [tr.getAttribute(attr), ...[...tr.children].map((td) => td.textContent)]);
			return { h1: document.querySelector('#content h1').textContent, intro: document.querySelector('#content p').textContent, links: [...document.querySelectorAll('#content p a')].map((a) => a.getAttribute('href')), nav: !!document.querySelector('nav a[href="#/b333ps"]'),
				region: rows('data-region'), rank: rows('data-rank'), vehicle: rows('data-vehicle'), gear: rows('data-gear'), rating: rows('data-rating'), mood: rows('data-mood'), ticket: rows('data-ticket'), weather: rows('data-weather'), event: rows('data-event'),
				text: document.getElementById('content').textContent, sections: [...document.querySelectorAll('#content section')].map((s) => s.id) };
		});
		A(W.h1 === 'b333ps simulator' && W.nav && W.links.includes('../b333ps/') && W.links.includes('../learnmagepunk/#b333ps') && W.intro.includes(BR.APP.name), 'the wiki has a b333ps simulator page, in the sidebar, with links to the game and to Learn', J(W.links));
		A(J(W.sections) === J(['b3-orders', 'b3-regions', 'b3-ranks', 'b3-vehicles', 'b3-gear', 'b3-maggie', 'b3-tickets', 'b3-weather', 'b3-numbers']), 'its sections: orders, regions, ranks, vehicles, gear, Maggie, tickets, weather, the numbers', J(W.sections));
		const regions = Object.entries(RG.REGIONS);
		A(W.region.length === regions.length && regions.every(([id, r], i) => { const row = W.region[i]; return row[0] === id && row[1] === r.name && row[2] === (r.step ? GA.rankName(r.step) : 'the start') && row[3] === String(r.traffic) && row[4] === String(r.peds) && row[5] === String(r.potholes) && row[6] === String(r.cameras) && (BR.LOCAL[id] || []).every((q) => row[7].includes(q.name)) && r.links.every((l) => row[8].includes(l.says + ' to ' + RG.REGIONS[l.to].name)); }), 'every region: when it opens, its cars, people, potholes and cameras, its own restaurants, its roads out', J(W.region.map((r) => r.slice(0, 7))));
		A(BR.CHAINS.every((c) => W.text.includes(c.name)), 'and the restaurants every region has');
		const xpTo = (step) => { let x = 0; for (let i = 0; i < step; i++) x += DY.stepNeeds(i); return x; };
		A(W.rank.length === DY.RANKS.length && DY.RANKS.every((n, i) => W.rank[i][1] === n && W.rank[i][2] === xpTo(i * 3).toLocaleString('en')) && W.rank[1][3].includes('Providence') && W.rank[2][3].includes('East Providence') && GA.VEHICLES.filter((v) => v.price > 0).every((v) => W.rank[Math.floor(v.step / 3)][3].includes(v.name)), 'every rank, the experience that reaches it (as the game counts it), and what it opens', J(W.rank));
		A(W.vehicle.length === GA.VEHICLES.length && GA.VEHICLES.every((v, i) => { const r = W.vehicle[i]; return r[0] === v.id && r[1] === v.name && r[2] === GA.rankName(v.step) && r[3] === (v.price ? '$' + v.price.toLocaleString('en') : 'yours') && r[4] === Math.round((v.tune.top || 38) * 2.237) + ' mph' && r[6] === v.says; }), 'every vehicle: its rank, price, top speed and what is said of it', J(W.vehicle.map((r) => r.slice(0, 5))));
		A(W.gear.length === GA.GEAR.length && GA.GEAR.every((g, i) => W.gear[i][0] === g.id && W.gear[i][1] === g.name && W.gear[i][2] === GA.rankName(g.step) && W.gear[i][3] === '$' + g.price && W.gear[i][4] === g.says), 'every piece of gear');
		A(J(W.rating.map((r) => r[0])) === J(['Speedy', 'Normal', 'Slow', 'Cancelled']) && W.rating[0][3] === ORDER.MULT.Speedy + ' times' && W.rating[0][4] === String(ORDER.STARS.Speedy) && W.rating[0][5] === String(DAY.XP.Speedy) && W.rating[2][3].startsWith(ORDER.MULT.Slow + ' times') && W.rating[2][4] === String(ORDER.STARS.Slow) && W.rating[3][4] === String(ORDER.STARS.Cancelled) && W.rating[1][2].includes(String(ORDER.NORMAL)) && W.rating[2][2].includes(String(ORDER.CANCEL)), 'the four ways an order ends: pay, stars and experience', J(W.rating));
		A(J(W.mood.map((r) => r[0])) === J(['Happy', 'Annoyed', 'Mad', 'Furious']) && W.mood[0][3].startsWith(Math.round(DAY.BONUS * 100) + '%') && W.mood[1][3].startsWith(Math.round(DAY.BONUS * DAY.MOOD.Annoyed * 100) + '%') && W.mood[3][3] === 'nothing', 'Maggie\'s four moods and what each adds', J(W.mood));
		A(J(W.ticket.map((r) => r[0])) === J(['camera', 'trap', 'parking']) && W.ticket[0][2].includes(Math.round(LAW.OVER * 2.237) + ' mph') && W.ticket[0][3].includes('$' + LAW.FINE) && W.ticket[0][3].includes('$' + LAW.FINE_MAX) && W.ticket[2][2].includes(LAW.GRACE + ' s') && W.ticket[2][3] === '$' + LAW.PARKING, 'the tickets: the camera\'s speed and fine, the parking grace and fine', J(W.ticket));
		A(W.weather.length === 3 && Object.entries(SKY.WEATHER).every(([k, w], i) => W.weather[i][0] === k && W.weather[i][4] === w.see[1] + ' m' && W.weather[i][5] === (w.pay === 1 ? 'the same' : w.pay + ' times') && W.weather[i][3] === (w.grip === 1 ? 'as in the dry' : Math.round(w.grip * 100) + '%')) && W.event.length === 2 && W.event[0][2].includes(SKY.EVENTS.rush.pay + ' times'), 'rain, fog and snow: how far you see, what the tyres hold, what orders pay; and the events', J(W.weather));
		A(W.text.includes('$' + ORDER.BASE + ' and $' + ORDER.PER_100M.toFixed(2)) && W.text.includes('1 for every $' + DAY.STAR_DOLLARS) && W.text.includes('2 to ' + CO.COOP.SEATS + ' players') && W.text.includes('at most $' + ORDER.TIP_MAX) && /first guess/.test(W.text), 'the numbers: what an order pays, the tip\'s limit, the stars, the room; and it says they are first guesses');
		A(errors.length === 0, 'no errors on the wiki page', J(errors.slice(0, 3)));
		await page.setViewport({ width: 390, height: 800 }); await new Promise((r) => setTimeout(r, 400));
		const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
		A(wide <= 1, 'at 390 px the page does not scroll sideways', String(wide));
		await page.close();
	}
	// ---------- 2. Learn Magepunk
	{
		const page = await browser.newPage(); await page.setViewport({ width: 1280, height: 900 });
		const errors = []; page.on('pageerror', (e) => errors.push(e.message));
		await page.goto(`http://localhost:${PORT}/learnmagepunk/#b333ps`, { waitUntil: 'domcontentloaded' });
		const L = await page.evaluate(() => { const s = document.getElementById('b333ps'); const d = (k) => (s.querySelector('[data-b3="' + k + '"]') || {}).textContent; return { there: !!s, h2: s && s.querySelector('h2').textContent, toc: !!document.querySelector('nav a[href="#b333ps"]'), links: [...s.querySelectorAll('a')].map((a) => a.getAttribute('href')), n: Object.fromEntries(['regions', 'vehicles', 'ranks', 'star', 'speedy', 'speedystars', 'tipmax', 'over', 'parking', 'grace', 'seats'].map((k) => [k, d(k)])), heads: [...s.querySelectorAll('h3')].map((h) => h.textContent) }; });
		A(L.there && L.h2 === 'b333ps simulator' && L.toc && L.links.includes('/b333ps/') && L.links.includes('/designwiki/#/b333ps'), 'Learn Magepunk has a b333ps simulator section, in its contents, with links to the game and the wiki', J(L.links));
		const want = { regions: String(Object.keys(RG.REGIONS).length), vehicles: String(GA.VEHICLES.length), ranks: String(DY.RANKS.length), star: '$' + DAY.STAR_DOLLARS, speedy: String(ORDER.MULT.Speedy), speedystars: String(ORDER.STARS.Speedy), tipmax: String(ORDER.TIP_MAX), over: String(Math.round(LAW.OVER * 2.237)), parking: String(LAW.PARKING), grace: String(LAW.GRACE), seats: String(CO.COOP.SEATS) };
		A(J(L.n) === J(want), 'every number it gives is the game\'s own: ' + Object.entries(want).map(([k, v]) => k + ' ' + v).join(', '), J(L.n));
		A(J(L.heads) === J(['A day', 'Driving', 'Trouble', 'The career', 'Playing together']) && errors.length === 0, 'it covers a day, driving, trouble, the career and playing together', J(L.heads));
		await page.close();
	}
	// ---------- 3. the names
	{
		const names = [BR.APP.name, ...BR.CHAINS.map((c) => c.name), ...Object.values(BR.LOCAL).flat().map((q) => q.name)].filter((n) => n.length > 5);
		const wiki = fs.readFileSync(path.join(ROOT, 'designwiki/app.js'), 'utf8'), b3 = wiki.slice(wiki.indexOf('b333ps simulator (#/b333ps)'), wiki.indexOf('Flatlands (#/flatlands)'));
		const learn = fs.readFileSync(path.join(ROOT, 'learnmagepunk/index.html'), 'utf8'), sec = learn.slice(learn.indexOf('<section id="b333ps">'), learn.indexOf('</section>', learn.indexOf('<section id="b333ps">')));
		const inWiki = names.filter((n) => b3.includes(n)), inLearn = names.filter((n) => sec.includes(n));
		A(b3.length > 2000 && sec.length > 1000 && inWiki.length === 0 && inLearn.length === 0, 'no real business name is written in the wiki\'s code or the Learn section: the wiki reads them from the game\'s one file', J([inWiki, inLearn]));
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }

await browser.close(); server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
