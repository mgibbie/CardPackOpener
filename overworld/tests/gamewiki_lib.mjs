// gamewiki_lib.mjs — what every GAME WIKI (designwiki/games/<game>.js, built with games/kit.js) is held to.
// The owner, 2026-12-25: "make sure every Pokemon, relic, & card has its own wiki page ... Make sure we use images whenever
// possible I don't want to check the wiki and find all text and missing images."
//   1. EVERY page the game's module lists (PAGES) opens, has a picture of its own at the top, and says nothing broken
//      (undefined, NaN) and nothing meant for programmers (a file name).
//   2. Every list shows every one of its things, each tile with a picture.
//   3. Every picture's file exists; none was replaced by the lettered block (.gw-noimg).
//   4. The way in: the home page's tile, the sidebar, the tabs, the search box; Back goes to where you were.
//   5. No page errors, and nothing wider than a phone.
//   import { gameWiki } from './gamewiki_lib.mjs';  await gameWiki({ id: 'pokespire', min: { cards: 1600 }, more: async (o) => {…} });
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.gif': 'image/gif', '.txt': 'text/plain', '.ttf': 'font/ttf', '.woff2': 'font/woff2', '.ogg': 'audio/ogg' };
const J = JSON.stringify;
const DESK = { width: 1280, height: 900 }, PHONE = { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 };

/** (in the page) go to a hash of the wiki, and wait until its page is up */
const INPAGE = () => {
	window.__go = async (hash) => {
		const up = () => { const g = document.querySelector('#content > .gw'); return g && g.dataset.at === hash; };
		if (location.hash === hash && up()) return true;
		location.hash = hash;
		for (let i = 0; i < 1500; i++) { if (up()) return true; if (i > 40 && !document.querySelector('#content > .gw') && /No such|not found/i.test(document.getElementById('content').textContent)) return false; await new Promise((r) => setTimeout(r, i < 40 ? 1 : 10)); }
		return false;
	};
	/** is there a picture in this element: an image, a drawing, a card, or a scene */
	window.__pic = (el) => !!el && !el.querySelector('.gw-noimg') && !!el.querySelector('img[src], svg, canvas, .gw-scene, .pc-card, [data-pic]');
	window.__bad = () => { const t = document.querySelector('#content > .gw').textContent, m = /\bundefined\b|\bNaN\b|\[object |\bnull\b|\b[\w-]+\.(?:m?js|json|md)\b/.exec(t); return m ? t.slice(Math.max(0, m.index - 40), m.index + 40) : null; };
	window.__srcs = new Set();
	window.__see = () => { for (const i of document.querySelectorAll('#content img')) window.__srcs.add(i.getAttribute('src')); };
};

/**
 * o: { id: the game, min: { section: at least this many things }, more: async ({ page, A, J, open, go }) => the game's own checks,
 *      gl: true when the game's pictures are drawn from 3D models (the CI machines have no graphics card),
 *      texts: { section: a function (in the page, given the module) -> [[id, a text its page must show]] } }
 */
export async function gameWiki(o) {
	let pass = 0, fail = 0;
	const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
	const server = http.createServer((req, res) => {
		const u = decodeURIComponent(req.url.split('?')[0]);
		fs.readFile(path.join(ROOT, u.endsWith('/') ? u + 'index.html' : u), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(u) || '.html'] || 'application/octet-stream' }); res.end(d); });
	});
	await new Promise((r) => server.listen(0, r));
	const base = `http://localhost:${server.address().port}`;
	const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox', ...(o.gl ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] : [])], protocolTimeout: 900000 });
	const open = async (hash, vp) => {
		const page = await browser.newPage(), errors = [];
		await page.setViewport(vp || DESK);
		page.on('pageerror', (e) => errors.push(e.message));
		page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|Failed to load resource|api\//i.test(m.text())) errors.push('console: ' + m.text()); });
		await page.evaluateOnNewDocument(INPAGE);
		await page.goto(`${base}/designwiki/${hash}`, { waitUntil: 'domcontentloaded' });
		return { page, errors };
	};
	/** the pictures' files: which are missing */
	const missing = (srcs) => [...new Set(srcs)].filter((s) => {
		if (/^(data|blob):/.test(s)) return false;
		if (/^https?:/.test(s)) return true;   // (a picture of ours comes from this site)
		const f = path.join(ROOT, decodeURIComponent(new URL(s, base + '/designwiki/').pathname));
		return !fs.existsSync(f) || fs.statSync(f).size < 60;
	});
	try {
		const { page, errors } = await open('#/' + o.id);
		await page.waitForSelector('#content > .gw', { timeout: 60000 });
		const M = await page.evaluate(async (id) => {
			const g = (await (await fetch('app.js')).text()).match(new RegExp("\\{ id: '" + id + "', name: (?:'([^']*)'|\"([^\"]*)\"), file: '([^']*)'")), m = window.__m = await import('./games/' + g[3]);
			return { name: g[1] || g[2], pages: m.PAGES, found: (await m.search()).map((x) => [x.name, x.kind, x.href, x.img, x.text]), tabs: [...document.querySelectorAll('.gw-tabs a')].map((a) => a.getAttribute('href')) };
		}, o.id);
		const sections = Object.keys(M.pages);

		// ---------- 1. every page
		for (const s of sections) {
			const r = await page.evaluate(async (id, s, ids) => {
				const out = { shut: [], bare: [], bad: [], untitled: [] };
				for (const x of ids) {
					if (!await window.__go('#/' + [id, s, x].map(encodeURIComponent).join('/'))) { out.shut.push(x); continue; }
					if (!window.__pic(document.querySelector('.gw-page-art')) || document.querySelector('#content .gw-noimg')) out.bare.push(x);
					const b = window.__bad(); if (b) out.bad.push([x, b]);
					const t = document.querySelector('.gw-page h1'); if (!t || !t.textContent.trim() || !document.title.startsWith(t.textContent + ' · ')) out.untitled.push(x);
					window.__see();
				}
				return out;
			}, o.id, s, M.pages[s]);
			const n = M.pages[s].length, lo = (o.min || {})[s] || 1;
			A(n >= lo && new Set(M.pages[s]).size === n && !r.shut.length && !r.untitled.length, `${s}: each of the ${n.toLocaleString('en-US')} has a page of its own, with its name`, J([n, lo, r.shut.slice(0, 5), r.untitled.slice(0, 5)]));
			A(!r.bare.length, `${s}: every page has a picture`, r.bare.length + ' ' + J(r.bare.slice(0, 8)));
			A(!r.bad.length, `${s}: no page says anything broken or meant for a programmer`, r.bad.length + ' ' + J(r.bad.slice(0, 4)));
		}

		// ---------- 2. every list
		const views = ['#/' + o.id, ...M.tabs.filter((t) => t !== '#/' + o.id)];
		for (const v of views) {
			const s = v.split('/')[2] || '', r = await page.evaluate(async (v) => {
				if (!await window.__go(v)) return null;
				for (let i = 0; i < 30; i++) { const b = document.querySelector('#content .mm-all, #content .gw-all'); if (!b || !b.offsetParent) break; b.click(); await new Promise((r) => setTimeout(r, 60)); }
				for (let i = 0, last = -1; i < 60; i++) { const n = document.querySelectorAll('#content [data-id]').length; if (n === last) break; last = n; await new Promise((r) => setTimeout(r, 120)); }
				window.__see();
				const tiles = [...document.querySelectorAll('#content [data-id]')];
				return { ids: tiles.map((t) => t.dataset.id), bare: tiles.filter((t) => !window.__pic(t)).map((t) => t.dataset.id), nested: [...document.querySelectorAll('#content a a')].map((a) => a.getAttribute('href')), noimg: document.querySelectorAll('#content .gw-noimg').length, pics: document.querySelectorAll('#content img, #content canvas, #content svg, #content .pc-card, #content [data-pic]').length, bad: window.__bad() };
			}, v);
			if (!r) { A(false, `${v} opens`); continue; }
			const lost = M.pages[s] ? M.pages[s].filter((x) => !r.ids.includes(x)) : [];
			A(!lost.length, `the page ${v} shows all of its things (${r.ids.length})`, lost.length + ' ' + J(lost.slice(0, 6)));
			A(!r.bare.length && !r.noimg && r.pics > 0 && !r.bad, `the page ${v}: every tile has a picture (${r.pics} pictures)`, J([r.bare.slice(0, 8), r.noimg, r.bad]));
			if (r.nested.length) A(false, `the page ${v}: a tile goes to its own page wherever it is clicked (no link inside a link)`, J(r.nested.slice(0, 8)));
		}

		// ---------- 3. the pictures' files, and the search box's
		const srcs = await page.evaluate(() => [...window.__srcs]), gone = missing([...srcs, ...M.found.map((f) => f[3] || 'none')]);
		A(!gone.length, `every picture is there: ${srcs.length.toLocaleString('en-US')} files`, gone.length + ' ' + J(gone.slice(0, 8)));

		// ---------- 4. the way in
		const all = new Set(sections.flatMap((s) => M.pages[s].map((x) => '#/' + [o.id, s, x].map(encodeURIComponent).join('/')))), hrefs = new Set(M.found.map((f) => f[2]));
		const unfound = [...all].filter((x) => !hrefs.has(x)), unnamed = M.found.filter((f) => !f[0] || !f[1] || /undefined/.test(f.join(' ')));
		A(!unfound.length && !unnamed.length, `the search box knows every page (${M.found.length.toLocaleString('en-US')} things)`, J([unfound.slice(0, 5), unnamed.slice(0, 3)]));
		const way = await page.evaluate(async (id, name, one) => {
			const nav = [...document.querySelectorAll('nav a')].map((a) => a.getAttribute('href')), tabs = [...document.querySelectorAll('.gw-tabs a')].map((a) => a.getAttribute('href'));
			location.hash = '#/'; await new Promise((r) => setTimeout(r, 300));
			const t = document.querySelector(`.gw-index a[href="#/${id}"]`), img = t && t.querySelector('img');
			if (img && !img.complete) await new Promise((r) => { img.onload = img.onerror = r; });
			const home = { said: t && t.textContent.includes(name), pic: !!img && img.naturalWidth > 300, title: document.title };
			location.hash = '#/search?q=' + encodeURIComponent(one[0]);
			let hit = false; for (let i = 0; i < 300 && !hit; i++) { await new Promise((r) => setTimeout(r, 50)); hit = [...document.querySelectorAll('#content a')].some((a) => a.getAttribute('href') === one[2]); }
			return { lost: tabs.filter((x) => !nav.includes(x)), home, hit };
		}, o.id, M.name, M.found[0]);
		A(!way.lost.length, 'the sidebar has every section', J(way.lost));
		A(way.home.said && way.home.pic, 'the home page has its tile, with a picture', J(way.home));
		A(way.hit, `the wiki's search finds ${M.found[0][0]}`);

		// ---------- 5. Back, and errors
		const list = sections.reduce((a, b) => (M.pages[b].length > M.pages[a].length ? b : a));
		await page.evaluate((h) => window.__go(h), `#/${o.id}/${list}`);
		await page.evaluate(() => window.scrollTo(0, 700)); await new Promise((r) => setTimeout(r, 400));
		const from = await page.evaluate(() => { const y = Math.round(scrollY), a = [...document.querySelectorAll('#content a[data-id]')].find((t) => t.getBoundingClientRect().top > 200); a.click(); return { y, href: a.getAttribute('href') }; });
		await page.waitForSelector('.gw-page', { timeout: 20000 });
		const there = await page.evaluate(() => ({ y: scrollY, at: document.querySelector('.gw').dataset.at }));
		await page.goBack(); await page.waitForFunction(() => !document.querySelector('.gw-page'), { timeout: 20000 }); await new Promise((r) => setTimeout(r, 500));
		const y = await page.evaluate(() => scrollY);
		A(there.y === 0 && there.at === from.href && Math.abs(y - from.y) < 40, 'a tile opens its page at the top, and Back goes to where the list was', J([from, there, y]));
		if (o.more) await o.more({ page, A, J, open, M, go: (h) => page.evaluate((x) => window.__go(x), h) });
		A(!errors.length, 'no page errors', errors.length + ' ' + J(errors.slice(0, 3)));
		await page.close();

		// a window between a phone and a wide screen: the picture at the top of a page stays on its side (it once ran over the title)
		const mid = await open('#/' + o.id, { ...DESK, width: 840 });
		await mid.page.waitForSelector('#content > .gw', { timeout: 60000 });
		const some = sections.flatMap((s) => { const l = M.pages[s]; return [...new Set([0, .25, .5, .75, 1].map((f) => l[Math.round((l.length - 1) * f)]))].map((x) => '#/' + [o.id, s, x].map(encodeURIComponent).join('/')); }), over = [];
		for (const width of [840, 1100, 1250]) {
			await mid.page.setViewport({ ...DESK, width });
			over.push(...await mid.page.evaluate(async (some) => { const out = []; for (const s of some) { await window.__go(s); await new Promise((r) => setTimeout(r, 30)); const a = document.querySelector('.gw-page-art'), n = a ? a.scrollWidth - a.clientWidth : 0; if (n > 14) out.push([innerWidth, s, n]); } return out; }, some));
		}
		A(!over.length, `in a narrow window no picture runs over the words beside it (${some.length} pages)`, over.length + ' ' + J(over.slice(0, 8)));
		await mid.page.close();

		// ---------- 6. a phone
		const ph = await open('#/' + o.id, PHONE);
		await ph.page.waitForSelector('#content > .gw', { timeout: 60000 });
		const stops = [...views, ...sections.flatMap((s) => { const l = M.pages[s]; return [l[0], l[l.length >> 1], l[l.length - 1]].map((x) => '#/' + [o.id, s, x].map(encodeURIComponent).join('/')); })];
		const wide = await ph.page.evaluate(async (stops) => { const out = []; for (const s of stops) { await window.__go(s); await new Promise((r) => setTimeout(r, 60)); const w = document.documentElement.scrollWidth - innerWidth; if (w > 1) out.push([s, w]); } return out; }, stops);
		A(!wide.length, `on a phone nothing is wider than the screen (${stops.length} pages)`, J(wide.slice(0, 5)));
		A(!ph.errors.length, 'no page errors on a phone', J(ph.errors.slice(0, 3)));
	} catch (e) { A(false, 'the run finished', e.stack); }
	await browser.close(); server.close();
	console.log(`\n${pass} passed, ${fail} failed`);
	process.exit(fail ? 1 : 0);
}
