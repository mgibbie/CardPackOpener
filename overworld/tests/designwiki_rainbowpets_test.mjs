// designwiki_rainbowpets_test.mjs — Rainbow Pets on the design wiki (designwiki/app.js rainbowPetsView, #/rainbow-pets)
// and on Learn Magepunk (learnmagepunk/index.html, #rainbow-pets).
//   1. The wiki page is built from the game's own modules, so it is checked against them: every Pet (number, name,
//      artist, true color), every power of every form (type, banner, text), every one of the 64 mixes of the 8 colors
//      as rules.js mix() makes them (a Canvas color, no spot, or a wipe-out), every optional rule, every Painter's Path
//      stage with its stars; the sidebar link; the in-page jumps; no console errors; no sideways scroll at 390 px.
//   2. The Learn section is hand-written HTML: its numbers (players, Palette, deck, the win) are held against the engine,
//      its contents link jumps to it, and its links reach the game and the wiki page.
//   node overworld/tests/designwiki_rainbowpets_test.mjs
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/opt/chrome/chrome'].find(p => fs.existsSync(p));
const PORT = 9579;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const TYPES = { '.webp': 'image/webp', '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ttf': 'font/ttf', '.ogg': 'audio/ogg' };
const J = JSON.stringify;

const R = await import(pathToFileURL(path.join(ROOT, 'rainbowpets/js/rules.js')).href);
const S = await import(pathToFileURL(path.join(ROOT, 'rainbowpets/js/solo.js')).href);
const C = await import(pathToFileURL(path.join(ROOT, 'rainbowpets/js/collection.js')).href);
const TYPE = { quick: 'Quick', constant: 'Constant', ifthen: 'If/Then' };
const powersAll = [];
for (const p of R.ROSTER) for (const d of [p, ...(p.alt ? [p.alt] : [])]) for (const x of d.powers || []) powersAll.push({ pet: d.name, ...x });
const deckTotal = Object.values(R.DECK).reduce((a, b) => a + b, 0);
const nAssumed = (w) => powersAll.filter((x) => x.assumed && x.assumed.includes(w)).length;
const assumedLine = nAssumed('banner') || nAssumed('type') ? `${nAssumed('banner')} of ${powersAll.length} banners and ${nAssumed('type')} of ${powersAll.length} types are assumed` : 'every banner and type is the sheet\'s';

const server = http.createServer((req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	const f = u.endsWith('/') ? u + 'index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise(r => server.listen(PORT, r));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox'] });
/** The page's smooth scroll has stopped: -> the element's top. */
// (first wait for it to start moving, up to 2 s: two equal reads before a smooth scroll begins once passed as "settled" at
// the old place, a flake seen 1 run in 3)
const settledTop = async (page, id) => { const top = () => page.evaluate((i) => Math.round(document.getElementById(i).getBoundingClientRect().top), id); const t0 = await top(); for (let i = 0; i < 14 && (await top()) === t0; i++) await new Promise(r => setTimeout(r, 150)); let last = null; for (let i = 0; i < 40; i++) { const t = await page.evaluate((i) => Math.round(document.getElementById(i).getBoundingClientRect().top), id); if (t === last) return t; last = t; await new Promise(r => setTimeout(r, 150)); } return last; };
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
		const { page, errors } = await open('/designwiki/#/rainbow-pets', vp);
		await page.waitForFunction(() => document.querySelectorAll('[data-pet]').length > 0, { timeout: 20000 }).catch(() => {});
		const W = await page.evaluate(() => ({
			h1: document.querySelector('#content h1') && document.querySelector('#content h1').textContent,
			nav: !!document.querySelector('nav a[href="#/rainbow-pets"]'),
			pets: [...document.querySelectorAll('[data-pet]')].map(r => ({ id: r.dataset.pet, cells: [...r.children].map(td => td.textContent.trim()) })),
			powers: [...document.querySelectorAll('[data-power]')].map(r => ({ key: r.dataset.power, cells: [...r.children].map(td => td.textContent.trim()), assumed: [...r.querySelectorAll('[data-assumed]')].map(e => e.dataset.assumed).sort() })),
			mixes: Object.fromEntries([...document.querySelectorAll('[data-mix]')].map(td => { const s = td.firstElementChild; return [td.dataset.mix, (s.classList.contains('wipe') ? 'wipe' : s.classList.contains('canvas') ? 'canvas:' : s.classList.contains('either') ? 'either:' : 'none:') + s.textContent]; })),
			opts: [...document.querySelectorAll('[data-opt]')].map(r => r.dataset.opt + '|' + r.children[1].textContent),
			path: [...document.querySelectorAll('.rp-wiki-path tbody tr')].map(r => [...r.children].map(td => td.textContent.trim())),
			text: document.querySelector('#content').innerText,
			overflow: document.documentElement.scrollWidth - innerWidth,
		}));
		A(W.h1 === 'Rainbow Pets' && W.nav, `${name}: the page and its sidebar link`, J([W.h1, W.nav]));
		// (polish, 2026-12-09: the cards themselves and the maker's mats are on the page; the contents line said "the 49 Pets")
		const pics = await page.evaluate(async () => {
			const load = (im) => new Promise((res) => { im.loading = 'eager'; if (im.complete && im.naturalWidth) return res(im.naturalWidth); im.onload = () => res(im.naturalWidth); im.onerror = () => res(0); });
			// (a card is drawn as its printing: the card image is the face's background)
			const cards = [...document.querySelectorAll('.rp-wiki-card')], imgs = [...document.querySelectorAll('.rp-wiki-card .rp-wiki-cardface')].map((el) => { const im = new Image(); im.src = (/url\("?([^")]+)"?\)/.exec(el.style.backgroundImage) || [])[1] || ''; return im; }), mats = [...document.querySelectorAll('.rp-wiki-mats img')];
			return { cards: cards.map(c => c.dataset.card), two: cards.filter(c => c.querySelectorAll('.rp-wiki-cardface').length === 2).length, widths: await Promise.all(imgs.map(load)), mats: await Promise.all(mats.map(load)), toc: document.querySelector('a[href="#rp-pets"]').textContent };
		});
		A(pics.cards.join() === R.ROSTER.map(p => p.id).join() && pics.two === R.ROSTER.filter(p => p.alt).length && pics.widths.length === R.ROSTER.length + pics.two && pics.widths.every(w => w > 200), `${name}: every Pet's card is pictured (loaded), a 2-sided Pet with both sides`, J(pics));
		// THE PRINTING FILTER (the owner, 2026-12-21: "a filter that can shift the printing of the 40 cards displayed just like the
		// size filters on the Battlecards part of the wiki"): a labelled select like Battlecards' "Card size", Plain at first
		const prn = [];
		for (const f of [0, 3, 1, 2, 0]) {
			prn.push(await page.evaluate(async (f) => {
				const sel = document.querySelector('.rp-wiki-printrow select.adv-select.rp-wiki-printing');
				if (!sel) return null;
				const before = sel.value; sel.value = String(f); sel.dispatchEvent(new Event('change', { bubbles: true }));
				await new Promise((r) => setTimeout(r, 400));
				const faces = [...document.querySelectorAll('.rp-wiki-cards .rp-wiki-cardface')];
				const look = (e) => (e.dataset.ed ? 'shader:' + e.dataset.ed : 'css:' + getComputedStyle(e, '::after').animationName);
				return { before, label: sel.closest('label').querySelector('span').textContent, options: [...sel.options].map((o) => o.textContent), printing: document.querySelector('.rp-wiki-cards').dataset.printing, n: faces.length, all: faces.every((e) => e.dataset.fin === String(f) && e.classList.contains('rp-fin-' + f)), looks: [...new Set(faces.slice(0, 6).map(look))], labelled: faces.every((e) => e.getAttribute('aria-label').endsWith(', ' + sel.options[f].textContent)) };
			}, f));
		}
		const LOOK = ['css:none', 'shader:foil|css:rp-sheen', 'shader:holo|css:rp-holo', 'shader:polychrome|css:rp-poly'];
		A(prn[0] && prn[0].before === '0' && prn[0].label === 'Printing' && prn[0].options.join() === C.FINISHES.join(), `${name}: the 40 cards have a Printing filter like Battlecards' Card size (Plain, Foil, Holo, Polychrome), Plain at first`, J(prn[0]));
		A(prn.every((x, i) => x && x.n === pics.widths.length && x.all && x.labelled && x.printing === C.FINISHES[[0, 3, 1, 2, 0][i]] && x.looks.length === 1 && LOOK[[0, 3, 1, 2, 0][i]].split('|').includes(x.looks[0])), `${name}: choosing a printing redraws every card (both sides of a 2-sided Pet) in it, with the game's effect (Polychrome, Foil, Holo, back to Plain)`, J(prn.map((x) => x && [x.printing, x.n, x.all, x.looks])));
		A(pics.mats.length === 2 && pics.mats.every(w => w > 300), `${name}: the Canvas mat and a Palette mat are pictured`, J(pics.mats));
		A(pics.toc === 'the ' + R.ROSTER.length + ' Pets', `${name}: the contents line counts the Pets in the game (${R.ROSTER.length})`, pics.toc);
		const petsOk = W.pets.length === R.ROSTER.length && R.ROSTER.every((p, i) => { const c = W.pets[i].cells, m = R.mix(p.c[0], p.c[1]); return W.pets[i].id === p.id && c[0] === String(p.n) && c[1] === p.name && c[2] === p.by && c[4] === (m.c ? R.COLOR_NAME[m.c] : m.wipe ? '💥' : m.name); });
		A(petsOk, `${name}: the ${R.ROSTER.length} Pets in the game (the ones whose card is done), each with its number, name, artist and true color`, J(W.pets.slice(0, 2)));
		const powOk = W.powers.length === powersAll.length && powersAll.every((x, i) => { const c = W.powers[i].cells; return W.powers[i].key === x.key && c[0].startsWith(x.pet) && c[1].startsWith(x.name) && c[2] === TYPE[x.type] && c[3] === (x.banner ? R.BLEND[x.banner] + ' (' + (x.banner[0] === x.banner[1] ? '2 ' + R.COLOR_NAME[x.banner[0]] : R.COLOR_NAME[x.banner[0]] + ' + ' + R.COLOR_NAME[x.banner[1]]) + ')' : 'none (always on)') && c[4] === x.text && (!!x.transform === /transform/.test(c[1])) && J(W.powers[i].assumed) === J((x.assumed || []).slice().sort()); });
		A(powOk, `${name}: all ${powersAll.length} powers (transformed forms too), each with its type, banner and text; an assumed one is marked`, J(W.powers.slice(0, 2)));
		const bad = [];
		for (const a of R.COLORS) for (const b of R.COLORS) { const m = R.mix(a, b), want = m.wipe ? 'wipe💥' : m.c ? 'canvas:' + R.COLOR_NAME[m.c] : m.cs.length > 1 ? 'either:' + m.cs.map((c) => R.COLOR_NAME[c]).join(' or ') : 'none:' + m.name; if (W.mixes[a + b] !== want) bad.push(a + b + ' ' + W.mixes[a + b] + ' != ' + want); }
		A(Object.keys(W.mixes).length === 64 && !bad.length, `${name}: the 64 mixes of the 8 colors are the engine's (Canvas color, either spot, no spot, wipe-out)`, bad.slice(0, 3).join(' | '));
		A(J(W.opts) === J(R.OPTION_KEYS.map(k => k + '|' + R.OPTIONS[k].say)), `${name}: every optional rule, in the game's words`, J(W.opts));
		A(W.path.length === S.PATH.length && S.PATH.every((s, i) => W.path[i][1] === s.name && W.path[i][5] === String(s.stars)), `${name}: the ${S.PATH.length} Painter's Path stages and their stars`, J(W.path.slice(0, 1)));
		A(W.text.includes('a deck of ' + deckTotal + ' Color Cards') && W.text.includes(S.PATH_REPEAT + '.') && W.text.includes('Now: ' + assumedLine + '.'), `${name}: the numbers in the prose come from the game, and it says how many banners and types are assumed`, assumedLine);
		await page.waitForNetworkIdle({ idleTime: 400, timeout: 8000 }).catch(() => {});   // (a late load re-draws the page and undoes an early jump: 1 run in 5)
		await page.evaluate(() => document.querySelector('a[href="#rp-powers"]').click());
		const jt = [await page.evaluate(() => location.hash), await settledTop(page, 'rp-powers')]; A(jt[0] === '#/rainbow-pets' && jt[1] >= -5 && jt[1] < 260, `${name}: an in-page link jumps to its section (and keeps the route)`, J(jt));
		// ---- card finishes (the owner, 2026-12-21: "see the cards at all the different rarities with the foil/holo effects")
		const F = await page.evaluate(() => {
			const rows = [...document.querySelectorAll('.rp-wiki-finishes tbody tr')].map(r => [...r.children].map(td => td.textContent.trim()));
			const fins = [...document.querySelectorAll('.rp-wiki-showcase .rp-wiki-fin')].map(fg => { const f = fg.querySelector('.rp-face'); return { cls: f.className, bg: f.style.backgroundImage, wear: !!fg.querySelector('.rp-wear-' + f.dataset.fin), label: f.getAttribute('aria-label') }; });
			// (the effect: Micatro's shaders on a canvas over the card, once drawn (data-ed); without WebGL, the CSS look)
			const look = (f) => { const e = document.querySelector('.rp-wiki-showcase .rp-fin-' + f); return e ? (e.dataset.ed ? 'shader:' + e.dataset.ed : 'css:' + getComputedStyle(e, '::after').animationName) : null; };
			return { rows, fins, looks: [1, 2, 3].map(look), canvases: document.querySelectorAll('.rp-wiki-showcase .rp-ed').length, wearShadow: getComputedStyle(document.querySelector('.rp-wiki-showcase .rp-wear-1')).boxShadow, grid: [...document.querySelectorAll('.rp-wiki-fingrid .rp-face')].map(f => f.dataset.fin) };
		});
		A(F.rows.length === C.FINISHES.length && C.FINISHES.join() === 'Plain,Foil,Holo,Polychrome' && C.FINISHES.every((n, f) => F.rows[f][0] === n && F.rows[f][2] === C.ODDS[f] + ' in 100 cards' && F.rows[f][3] === C.SELL[f] + ' stars'), `${name}: card finishes: Plain, Foil, Holo and Polychrome, each with its pack odds and sell price from the game`, J(F.rows));
		A(F.fins.length === 4 && F.fins.every((x, f) => x.cls.includes('rp-fin-' + f) && /art\/pets\/p\d+\.webp/.test(x.bg) && x.wear) && F.fins[0].label.endsWith(', Plain') && F.fins[3].label.endsWith(', Polychrome'), `${name}: a Pet's card in all 4 finishes side by side, on its own card image, and each as it is worn on the table`, J(F.fins.map(x => x.cls)));
		const shaders = F.looks.join() === 'shader:foil,shader:holo,shader:polychrome', css = F.looks.join() === 'css:rp-sheen,css:rp-holo,css:rp-poly';
		A((shaders || css) && F.canvases >= 3 && /rgb/.test(F.wearShadow), `${name}: the effects are the game's own: Micatro's foil, holo and polychrome shaders over the cards (or, with no WebGL, the game's CSS look), and the worn glow`, J(F.looks));
		A(F.grid.length === R.ROSTER.length && F.grid.every(x => x === '3'), `${name}: every Pet (${R.ROSTER.length}) shown in a finish (Polychrome first)`, String(F.grid.length));
		const two = R.ROSTER.find(p => p.alt);
		const G2 = await page.evaluate(async (id) => {
			const sel = document.querySelector('.rp-wiki-pick'); sel.value = id; sel.dispatchEvent(new Event('change'));
			const side = document.querySelector('.rp-wiki-side'), before = document.querySelector('.rp-wiki-showcase .rp-face').getAttribute('aria-label');
			side.click();
			const after = [...document.querySelectorAll('.rp-wiki-showcase .rp-face')].map(f => f.getAttribute('aria-label') + '|' + f.style.backgroundImage);
			document.querySelector('.rp-wiki-finbtn[data-show="1"]').click();
			return { before, after, hidden: side.hidden, grid: [...document.querySelectorAll('.rp-wiki-fingrid .rp-face')].map(f => f.dataset.fin), pressed: document.querySelector('.rp-wiki-finbtn[data-show="1"]').getAttribute('aria-pressed') };
		}, two.id);
		A(!G2.hidden && G2.before.startsWith(two.name + ',') && G2.after.length === 4 && G2.after.every(x => x.startsWith(two.alt.name + ',') && /_2\.webp/.test(x)), `${name}: pick a Pet (${two.name}); a 2-sided Pet's other side (${two.alt.name}) in every finish too`, J(G2.after.slice(0, 1)));
		A(G2.pressed === 'true' && G2.grid.length === R.ROSTER.length && G2.grid.every(x => x === '1'), `${name}: every Pet as Foil, at a press`, String(G2.grid.length));
		A(W.overflow <= 1, `${name}: no sideways scroll (the wide tables scroll in their own box)`, String(W.overflow));
		A(errors.length === 0, `${name}: no console errors`, errors.slice(0, 3).join(' | '));
		await page.close();
	}
	// ---------- 2. the Learn section
	{
		const { page, errors } = await open('/learnmagepunk/', { width: 1280, height: 900 });
		const L = await page.evaluate(() => {
			const s = document.getElementById('rainbow-pets');
			const n = k => { const e = s && s.querySelector(`[data-rp="${k}"]`); return e ? e.textContent : null; };
			return { has: !!s, toc: !!document.querySelector('nav.toc a[href="#rainbow-pets"]'), players: n('players'), palette: n('palette'), deck: n('deck'), win: n('win'),
				play: !!(s && s.querySelector('a[href="/rainbowpets/"]')), wiki: !!(s && s.querySelector('a[href="/designwiki/#/rainbow-pets"]')), text: s ? s.innerText : '' };
		});
		A(L.has && L.toc, 'learn: a Rainbow Pets section, in the contents');
		A(L.players === '2–4' && L.palette === String(R.PALETTE) && L.deck === String(deckTotal) && L.win === '3', 'learn: its numbers are the engine\'s (2–4 players, the Palette, the deck, 3 on the Canvas)', J(L));
		A(L.play && L.wiki, 'learn: it links to the game and to its wiki page');
		A(/Opposite colors wipe a Pet out/.test(L.text) && /Daniel Espinoza/.test(L.text), 'learn: it teaches mixing and the wipe-out, and credits the game\'s maker');
		await page.click('nav.toc a[href="#rainbow-pets"]');
		const lj = [await page.evaluate(() => location.hash), await settledTop(page, 'rainbow-pets')]; A(lj[0] === '#rainbow-pets' && Math.abs(lj[1]) < 120, 'learn: the contents link jumps to it', J(lj));
		A(errors.length === 0, 'learn: no console errors', errors.slice(0, 3).join(' | '));
		await page.close();
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
finally { await browser.close(); server.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
