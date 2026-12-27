// og_cards.mjs — draws the link preview cards (site/ogcards.mjs CARDS) and writes their tags into the pages.
//   node tools/og_cards.mjs            every card, then the tags
//   node tools/og_cards.mjs micatro    only that card (and the home card's mosaic is not redrawn)
//   node tools/og_cards.mjs --tags     only the tags
// A card is 1200 x 630 (what message apps and social sites show): the game's name and one line about it beside a real
// screenshot of the game, taken here from the page as the Games switcher suites boot it (switcher_games_lib.mjs PAGES).
// A game with replays also gets <id>-replay.jpg, the same card marked REPLAY. The home card is a mosaic of the games.
// Needs a Chrome and the gitignored assets (overworld/data and the like), as the gate does. After redrawing, bump OG_V (one card: its number in REDRAWN)
// in site/ogcards.mjs (message apps keep a link's picture) and run this again for the tags.
import fs from 'fs';
import os from 'os';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';
import { CARDS, SITE, cardImage } from '../site/ogcards.mjs';
import { PAGES } from '../overworld/tests/switcher_games_lib.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'site/og');
const args = process.argv.slice(2), ONLY = args.filter((a) => !a.startsWith('--')), TAGS_ONLY = args.includes('--tags');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// a nicer moment than the boot screen, for the games that open on a menu (run in the page; text, no closures)
const PREP = {
	pokespire: `(async () => { const P = window.__pokespire; await P.newRun('kanto'); P.act({ t: 'pick', i: 1 }); P.act(P.legal().find((a) => a.t === 'go')); const a = P.legal().find((x) => x.t === 'fight' && x.a.t === 'play'); if (a) P.act(a); await new Promise((r) => setTimeout(r, 1200)); })()`,
	geekchess: `(async () => { const G = window.__geekchess; G.act({ k: 'pick', kind: 'challenging' }); for (let i = 0; i < 3; i++) { await new Promise((r) => setTimeout(r, 900)); G.autoplay(); } await new Promise((r) => setTimeout(r, 1400)); })()`,
	marblefall: `(async () => { const G = window.__marblefall; G.newRun('ogcard'); G.act({ t: 'drop', slot: 13 }); await new Promise((r) => setTimeout(r, 1300)); })()`,
	inkwell: `(async () => { const G = window.__inkwell; G.newRun('ogcard'); const E = G.E, S = G.S, n = S.hand.length; let best = null; const rec = (at) => { if (at.length >= 3) { const p = E.preview(S, at); if (p && p.valid && (!best || p.score > best.s)) best = { at: at.slice(), s: p.score }; } if (at.length >= 5) return; for (let i = 0; i < n; i++) if (!at.includes(i)) { at.push(i); rec(at); at.pop(); } }; rec([]); for (const p of (best ? best.at : [0, 1, 2])) document.querySelector('.b-tile[data-p="' + p + '"]').click(); })()`,
	loaded: `(async () => { const G = window.__loaded; G.newRun('ogcard'); await new Promise((r) => setTimeout(r, 700)); document.querySelector('.b-die[data-i="0"]').click(); document.querySelector('.b-die[data-i="3"]').click(); })()`,
	deepvein: `(async () => { const G = window.__deepvein; G.newRun('ogcard'); for (let k = 0; k < 4; k++) { const S = G.S; if (S.phase !== 'play') break; const o = [...S.wall].map((c, i) => (S.open[i] === '0' && 'csgm'.includes(c) ? i : -1)).filter((i) => i >= 0); const e = [...S.wall].map((c, i) => (S.open[i] === '0' && c === '.' ? i : -1)).filter((i) => i >= 0); G.act({ t: 'dig', at: k === 2 ? e[5] : o[0] }); } })()`,
	bubblebop: `(async () => { const G = window.__bubblebop; G.newRun('ogcard'); G.act({ t: 'blind' }); await new Promise((r) => setTimeout(r, 400)); G.table.setPath([[1, 2], [2, 3], [3, 3], [4, 4], [4, 5]]); await new Promise((r) => setTimeout(r, 300)); })()`,
	shadowcircuit: `(async () => { const G = window.__shadowcircuit; G.newRun('ogcard'); const o = G.view().offers.map((x, i) => [x, i]).sort((a, b) => a[0].price - b[0].price); for (const [x, i] of o) if (G.S.coins >= x.price && G.S.team.some((u, k) => !u && k < G.view().cap)) G.act({ t: 'buy', i }); await new Promise((r) => setTimeout(r, 900)); document.querySelector('.b-slot[data-i="0"]').click(); })()`,
};

// ---------------------------------------------------------------- the tags
function setTags(file, card) {
	const p = path.join(ROOT, file);
	let s = fs.readFileSync(p, 'utf8');
	const nl = s.includes('\r\n') ? '\r\n' : '\n', img = cardImage(card.id, false);
	const meta = (attr, name, value) => `<meta ${attr}="${name}" content="${value}">`;
	const has = (attr, name) => new RegExp('<meta\\s+' + attr + '="' + name + '"', 'i').test(s);
	const set = (attr, name, value) => { s = s.replace(new RegExp('(<meta\\s+' + attr + '="' + name + '"\\s+content=")[^"]*(")', 'i'), (_, a, b) => a + value + b); };
	if (!has('property', 'og:image')) {
		// a page with no preview tags at all: the whole set, from its own <title>
		// (a game's page is named for the game; a site page that shows the home card keeps its own <title>)
		const title = card.id === 'home' ? ((/<title>([^<]*)<\/title>/i.exec(s) || [])[1] || 'Magepunk').trim() : card.name + ' — Magepunk';
		const url = SITE + '/' + file.replace(/index\.html$/, '');
		const block = ['<!-- link previews (site/ogcards.mjs; tools/og_cards.mjs writes these) -->', meta('property', 'og:type', 'website'), meta('property', 'og:site_name', 'Magepunk'), meta('property', 'og:title', esc(title)),
			meta('property', 'og:description', esc(card.tagline)), meta('property', 'og:url', url), meta('property', 'og:image', img), meta('property', 'og:image:width', '1200'), meta('property', 'og:image:height', '630'),
			meta('name', 'twitter:card', 'summary_large_image'), meta('name', 'twitter:title', esc(title)), meta('name', 'twitter:description', esc(card.tagline)), meta('name', 'twitter:image', img)];
		if (!/<\/head>/i.test(s)) throw new Error(file + ' has no </head>');
		s = s.replace(/([ \t]*)<\/head>/i, (m, ind) => block.map((l) => '\t' + l).join(nl) + nl + ind + '</head>');
	} else {
		set('property', 'og:image', img);
		const after = (name, lines) => { s = s.replace(new RegExp('([ \\t]*)(<meta\\s+property="' + name + '"[^>]*>)', 'i'), (m, ind, tag) => ind + tag + lines.map((l) => nl + ind + l).join('')); };
		if (!has('property', 'og:image:height')) after('og:image', [meta('property', 'og:image:width', '1200'), meta('property', 'og:image:height', '630')]);
		if (!has('name', 'twitter:image')) after('og:image:height', [meta('name', 'twitter:image', img)]); else set('name', 'twitter:image', img);
		if (!has('name', 'twitter:card')) after('og:image:height', [meta('name', 'twitter:card', 'summary_large_image')]);
		// (a replay link's tags are rewritten by the server: it needs these two to be there)
		const t = (/<meta\s+property="og:title"\s+content="([^"]*)"/i.exec(s) || [])[1];
		if (t != null && !has('name', 'twitter:title')) after('og:image:height', [meta('name', 'twitter:title', t)]);
	}
	fs.writeFileSync(p, s);
}
function writeTags() {
	let n = 0;
	for (const c of CARDS) for (const f of c.pages) { setTags(f, c); n++; }
	// the pages a replay link may open, for the server to look at (and nothing else but the API)
	console.log('tags written into ' + n + ' pages');
}

// ---------------------------------------------------------------- the cards
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ttf': 'font/ttf', '.woff2': 'font/woff2', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wasm': 'application/wasm', '.gif': 'image/gif', '.txt': 'text/plain' };
function cardHtml(card, shots, replay, port) {
	const font = `http://localhost:${port}/micatro/assets/fonts/m6x11plus.ttf`;
	const big = card.name.length > 13 ? 84 : card.name.length > 10 ? 100 : 122;
	const pic = card.id === 'home'
		? `<div class="mosaic">${shots.map((s, i) => `<img src="${s}" style="transform:rotate(${[-3, 2, -2, 3, -2, 2][i % 6]}deg)">`).join('')}</div>`
		: `<div class="shot"><img src="${shots[0]}"></div>`;
	return `<!doctype html><html><head><meta charset="utf-8"><style>
		@font-face { font-family: m6; src: url(${font}); }
		* { box-sizing: border-box; } html, body { margin: 0; width: 1200px; height: 630px; overflow: hidden; }
		body { font-family: 'Segoe UI', system-ui, sans-serif; color: #fff; background: radial-gradient(1200px 700px at 78% 40%, ${card.color}cc, transparent 62%), linear-gradient(135deg, #0f1220 0%, #1a2030 55%, #141827 100%); position: relative; }
		.left { position: absolute; left: 62px; top: 0; bottom: 0; width: ${card.id === 'home' ? 520 : 500}px; display: flex; flex-direction: column; justify-content: center; gap: 18px; z-index: 2; }
		.brand { font-size: 24px; letter-spacing: 6px; color: #bfc7d5; font-weight: 600; }
		.name { font-family: m6, monospace; font-size: ${card.id === 'home' ? 132 : big}px; line-height: .92; text-shadow: 5px 5px 0 #fe5f55, -4px -3px 0 #009dff, 0 10px 0 rgba(0,0,0,.35); }
		.tag { font-size: 31px; line-height: 1.25; color: #e6ebf2; max-width: 470px; }
		.pill { align-self: flex-start; font-family: m6, monospace; font-size: 44px; background: #fe5f55; border-radius: 14px; padding: 2px 22px 6px; box-shadow: 0 7px 0 #c0453d; }
		.shot { position: absolute; right: -70px; top: 86px; width: 720px; transform: rotate(3deg); border-radius: 22px; overflow: hidden; box-shadow: 0 30px 70px rgba(0,0,0,.6), 0 0 0 6px rgba(255,255,255,.16); background: #000; }
		.shot img { display: block; width: 100%; }
		.mosaic { position: absolute; right: -50px; top: 28px; width: 600px; display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
		.mosaic img { width: 100%; border-radius: 16px; box-shadow: 0 16px 40px rgba(0,0,0,.55), 0 0 0 4px rgba(255,255,255,.16); }
	</style></head><body>
		<div class="left"><div class="brand">MAGEPUNK</div>${replay ? '<div class="pill">▶ REPLAY</div>' : ''}<div class="name">${esc(card.name)}</div><div class="tag">${esc(replay ? 'Watch this run again, move by move.' : card.tagline)}</div></div>${pic}
	</body></html>`;
}
async function draw() {
	const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
	const server = http.createServer(async (req, res) => {
		const u = decodeURIComponent(req.url.split('?')[0]);
		// (the account API answers as the Games switcher suites' server does: nobody signed in, nothing to show; the overworld boots on it)
		if (u === '/api/mp') { for await (const _ of req) { /* drain */ } res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify({ ok: true, state: null, friends: [], challenges: [], match: null, presence: null, gifts: [], messages: [], rows: [], decks: [], ow: null })); return; }
		if (u.startsWith('/api/')) { res.writeHead(200, { 'content-type': 'application/json' }); res.end('{}'); return; }
		const f = u.endsWith('/') ? u + 'index.html' : u;
		fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream', 'access-control-allow-origin': '*' }); res.end(d); });   // (the card's own page is not on this server: it may still load the font)
	});
	await new Promise((r) => server.listen(0, r));
	const port = server.address().port;
	const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ogcards-'));
	const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 240000, args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
	fs.mkdirSync(OUT, { recursive: true });
	const shotOf = async (card) => {
		const keep = path.join(os.tmpdir(), 'ogcards-shots'); fs.mkdirSync(keep, { recursive: true });   // (the raw screenshots are not part of the site)
		const file = path.join(keep, card.id + '.png');
		if (ONLY.length && !ONLY.includes(card.id) && fs.existsSync(file)) return file;
		const spec = PAGES.find((p) => p.id === card.boot);
		if (!spec) throw new Error('no boot recipe for ' + card.id);
		const ctx = await browser.createBrowserContext(), page = await ctx.newPage();
		await page.setViewport({ width: 1280, height: 780, deviceScaleFactor: 1 });
		await page.evaluateOnNewDocument((seedJson) => { try { localStorage.setItem('micatro_sfx', '0'); localStorage.setItem('micatro_music', '0'); for (const [k, v] of Object.entries(JSON.parse(seedJson || '{}'))) localStorage.setItem(k, v); } catch { /* ignore */ } }, JSON.stringify(spec.seed || {}));
		await page.goto(`http://localhost:${port}${spec.url}`, { waitUntil: 'domcontentloaded' });
		const t0 = Date.now(); while (Date.now() - t0 < 45000) { try { if (await page.evaluate(spec.ready)) break; } catch { /* booting */ } await sleep(200); }
		await sleep((spec.settle || 300) + (card.id === 'overworld' || card.id === 'pokechess' ? 4000 : 900));   // (the overworld draws its first frame late)
		if (PREP[card.id]) { await page.evaluate(PREP[card.id]); await sleep(500); }
		await page.screenshot({ path: file });
		await ctx.close();
		return file;
	};
	const dataUrl = (file) => 'data:image/png;base64,' + fs.readFileSync(file).toString('base64');
	const render = async (card, shots, replay) => {
		const page = await browser.newPage();
		await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
		await page.setContent(cardHtml(card, shots, replay, port), { waitUntil: 'load' });
		await page.evaluate(() => document.fonts.load('40px m6').then(() => document.fonts.ready));
		await sleep(150);
		const out = path.join(OUT, card.id + (replay ? '-replay' : '') + '.jpg');
		await page.screenshot({ path: out, type: 'jpeg', quality: 86 });
		await page.close();
		console.log('  ' + path.relative(ROOT, out) + '  ' + Math.round(fs.statSync(out).size / 1024) + ' KB');
	};
	try {
		const shots = {};
		for (const c of CARDS) if (c.boot) { process.stdout.write(c.id + '\n'); shots[c.id] = dataUrl(await shotOf(c)); if (!ONLY.length || ONLY.includes(c.id)) { await render(c, [shots[c.id]], false); if (c.replay) await render(c, [shots[c.id]], true); } }
		if (!ONLY.length || ONLY.includes('home')) { const home = CARDS.find((c) => c.id === 'home'); await render(home, ['micatro', 'overworld', 'poketactica', 'marblefall', 'shadowcircuit', 'descent'].map((id) => shots[id]), false); }
	} finally {
		await browser.close(); server.close();
		fs.rmSync(tmp, { recursive: true, force: true });
	}
}

if (!TAGS_ONLY) await draw();
writeTags();
