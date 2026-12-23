// og_cards_test.mjs — LINK PREVIEWS (owner, 2026-12-09: "every link from the site uses [the same thumbnail]. Every game
// should have its own. The homepage should have one. Replays for each game type should have one").
// site/ogcards.mjs is the table; tools/og_cards.mjs draws the cards and writes the tags. This holds them together:
//   every game in the Games switcher has its own card, and the home page has one;
//   every card is a real 1200 x 630 picture, and no two are the same file;
//   every page names its own game's card (nothing still shows the old shared picture);
//   every kind of replay link (site/replaylib.js, the short links in _redirects) gets its game's REPLAY card from the
//   server (functions/_middleware.js), and nothing else is touched;
//   Cloudflare runs that code only for the API and the pages a replay link opens (_routes.json).
// Pure: node only.   node overworld/tests/og_cards_test.mjs
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { execSync } from 'child_process';
import { fileURLToPath, pathToFileURL } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
const O = await import(pathToFileURL(path.join(ROOT, 'site/ogcards.mjs')).href);
const { GAMES } = await import('./game_rules.mjs');
const MW = await import(pathToFileURL(path.join(ROOT, 'functions/_middleware.js')).href);
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + JSON.stringify(extra).slice(0, 600) : '')); } };
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const metaOf = (html, attr, name) => (new RegExp('<meta\\s+' + attr + '="' + name + '"\\s+content="([^"]*)"', 'i').exec(html) || [])[1];
/** A JPEG's width and height (its first start-of-frame marker). */
function jpegSize(buf) {
	if (buf[0] !== 0xFF || buf[1] !== 0xD8) return null;
	let i = 2;
	while (i < buf.length - 9) {
		if (buf[i] !== 0xFF) { i++; continue; }
		const m = buf[i + 1];
		if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC) return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
		i += 2 + buf.readUInt16BE(i + 2);
	}
	return null;
}

// ---------- every game has its own card; the home page has one ----------
{
	const sw = read('site/switcher.js');
	const entries = [...sw.matchAll(/\{\s*id:\s*'([^']+)',\s*name:\s*'([^']+)'[^\n]*href:\s*'([^']+)'([^\n]*)/g)].map((m) => ({ id: m[1], name: m[2], href: m[3], extra: /extra:\s*true/.test(m[4]) }));
	const games = entries.filter((e) => !e.extra && e.id !== 'home');
	const fileOf = (href) => { const p = href.split('?')[0].replace(/^\//, ''); return p.endsWith('/') ? p + 'index.html' : p; };
	const missing = games.filter((e) => !O.cardForPage(fs.existsSync(path.join(ROOT, fileOf(e.href))) ? fileOf(e.href) : fileOf(e.href)));
	A(games.length >= 18 && !missing.length, 'every game in the Games switcher (' + games.length + ') has a card for its page', missing.map((e) => e.id));
	const own = games.filter((e) => e.id !== 'factory').map((e) => O.cardForPage(fileOf(e.href)).id);   // (the Battle Factory is a room of the Overworld)
	A(new Set(own).size === own.length && !own.includes('home'), 'each has a card of ITS OWN (no two games share one, none shows the home card)', own);
	A(GAMES.every((g) => O.cardForPage(g.page)), 'and so has every game the house rules list', GAMES.filter((g) => !O.cardForPage(g.page)).map((g) => g.id));
	A(O.cardForPage('index.html') && O.cardForPage('index.html').id === 'home', 'the home page has its own card');
	A(O.CARDS.every((c) => c.id && c.name && c.tagline && c.tagline.length <= 70 && /^#[0-9a-f]{6}$/i.test(c.color) && c.pages.length && (c.id === 'home' || c.boot)) && new Set(O.CARDS.map((c) => c.id)).size === O.CARDS.length, 'every card has a name, one short line and a colour');
	const pages = O.CARDS.flatMap((c) => c.pages);
	A(new Set(pages).size === pages.length && pages.every((f) => fs.existsSync(path.join(ROOT, f))), 'a page shows one card, and every page named exists');
}
// ---------- the pictures ----------
{
	const files = O.CARDS.flatMap((c) => [c.id + '.jpg', ...(c.replay ? [c.id + '-replay.jpg'] : [])]);
	const bad = [], hashes = new Set();
	for (const f of files) {
		const p = path.join(ROOT, 'site/og', f);
		if (!fs.existsSync(p)) { bad.push(f + ': missing'); continue; }
		const buf = fs.readFileSync(p), sz = jpegSize(buf);
		if (!sz || sz.w !== 1200 || sz.h !== 630) bad.push(f + ': ' + JSON.stringify(sz));
		if (buf.length < 20_000 || buf.length > 300_000) bad.push(f + ': ' + buf.length + ' bytes');
		hashes.add(crypto.createHash('sha1').update(buf).digest('hex'));
	}
	A(!bad.length, 'every card is drawn: ' + files.length + ' pictures, each 1200 x 630 (what message apps show), 20 to 300 KB', bad);
	A(hashes.size === files.length, 'no two of them are the same picture (a game\'s replay card is not its plain card)');
	const onDisk = fs.readdirSync(path.join(ROOT, 'site/og')).filter((f) => /\.(jpg|png)$/.test(f));
	A(onDisk.every((f) => files.includes(f)), 'and there is no picture nothing uses', onDisk.filter((f) => !files.includes(f)));
	const flat = O.CARDS.filter((c) => !c.replay).map((c) => c.id).sort();
	A(flat.join() === 'b333ps,flatlands,home', 'the games with no replays (Flatlands, b333ps simulator: the owner\'s word) have no replay card', flat);
}
// ---------- the tags on the pages ----------
{
	const wrong = [];
	for (const c of O.CARDS) for (const f of c.pages) {
		const h = read(f), img = O.cardImage(c.id, false);
		if (metaOf(h, 'property', 'og:image') !== img) wrong.push(f + ': og:image ' + metaOf(h, 'property', 'og:image'));
		if (metaOf(h, 'name', 'twitter:image') !== img) wrong.push(f + ': twitter:image');
		if (metaOf(h, 'property', 'og:image:width') !== '1200' || metaOf(h, 'property', 'og:image:height') !== '630') wrong.push(f + ': size');
		if (metaOf(h, 'name', 'twitter:card') !== 'summary_large_image') wrong.push(f + ': twitter:card');
		for (const [a, n] of [['property', 'og:title'], ['name', 'twitter:title'], ['property', 'og:description']]) if (!metaOf(h, a, n)) wrong.push(f + ': no ' + n);
		if ((h.match(/property="og:image"/g) || []).length !== 1) wrong.push(f + ': og:image more than once');
	}
	A(!wrong.length, 'every page names its own card, with its size, a title and a line of text', wrong.slice(0, 8));
	A(/\/site\/og\/micatro\.jpg\?v=\d+$/.test(O.cardImage('micatro')) && /\/site\/og\/micatro-replay\.jpg\?v=\d+$/.test(O.cardImage('micatro', true)) && O.cardImage('micatro').startsWith(O.SITE), 'a card is named by its whole address, with the drawing\'s version (message apps keep a picture for a long time)');
	// nothing still shows the old shared picture, and no page with preview tags is outside the table
	const html = execSync('git ls-files "*.html"', { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(Boolean);
	const old = html.filter((f) => /og-image\.png/.test(read(f)));
	A(!old.length, 'no page still shows the picture every link used to share (og-image.png)', old);
	const stray = html.filter((f) => /property="og:image"/.test(read(f)) && !O.cardForPage(f));
	A(!stray.length, 'every page with a preview is in the table (a new page takes a card, it does not bring its own)', stray);
}
// ---------- replay links ----------
const P = (q) => new URLSearchParams(q);
{
	// every kind of replay link the site makes (site/replaylib.js replayHref)
	const lib = read('site/replaylib.js');
	const hrefs = [...lib.matchAll(/case '([a-z0-9]+)': return '([^']+)' \+ e;/g)].map((m) => ({ game: m[1], href: m[2] + 'abc123' }));
	const WANT = { battlecards: 'battlecards', mail: 'battlecards', pokechess: 'pokechess', poketactica: 'poketactica', micatro: 'micatro', pocket: 'pocketenhanced', overworld: 'overworld', journey: 'overworld', micasurvivor: 'micasurvivor', micasurvivor3d: 'micasurvivor',
		scoundrel: 'scoundrel', pears: 'pairofpears', pokespire: 'pokespire', rpets: 'rainbowpets', shadowcircuit: 'shadowcircuit', deepvein: 'deepvein', bubblebop: 'bubblebop', loaded: 'loaded', inkwell: 'inkwell', marblefall: 'marblefall', geekchess: 'geekchess', descent: 'descent' };
	const got = hrefs.map(({ game, href }) => { const u = new URL(href, O.SITE), c = O.replayCard(u.pathname, u.searchParams); return [game, c ? c.id : null]; });
	A(hrefs.length >= 19 && got.every(([g, id]) => WANT[g] && id === WANT[g]), 'every kind of replay link the site makes (' + hrefs.length + ') is known as its game\'s replay', got.filter(([g, id]) => id !== WANT[g]));
	// the short links
	const red = [...read('_redirects').matchAll(/^\/(r|mr|msr)\/\* (\S+) 302/gm)].map((m) => m[2].replace(':splat', 'abc'));
	A(red.length === 3 && red.every((h) => { const u = new URL(h, O.SITE); return O.replayCard(u.pathname, u.searchParams); }), 'the short replay links (/r/, /mr/, /msr/) lead to pages that are');
	const t = (p, q) => { const c = O.replayCard(p, P(q)); return c ? c.id : null; };
	A(t('/micatro/', '') === null && t('/micatro/', 'replay=') === null && t('/micatro/', 'seed=5') === null && t('/micatro/', 'spectate=bob') === null, 'a link with no replay in it is the game\'s plain card');
	A(t('/overworld/pokechess.html', 'replay=x') === 'pokechess' && t('/overworld/', 'owreplay=x') === 'overworld' && t('/overworld/pokechess.html', 'owreplay=x') === null && t('/overworld/', 'replay=x') === null, 'PokéChess, which lives under /overworld/, is told from the Overworld (each by its own parameter)');
	// (Cloudflare sends /overworld/pokechess.html on to /overworld/pokechess: live, 2026-12-09, a PokéChess replay link showed
	// the plain PokéChess card because only the .html path was known)
	A(t('/overworld/pokechess', 'replay=x') === 'pokechess' && t('/overworld/pokechess', 'owreplay=x') === null && JSON.parse(read('_routes.json')).include.includes('/overworld/pokechess'), 'a page that is a file of its own is known with and without its .html (the site redirects one to the other)');
	A(t('/micatro/index.html', 'replay=x') === 'micatro' && t('/micasurvivor/m3d/', 'replay=x') === 'micasurvivor' && t('/micatro/js/main.js', 'replay=x') === null && t('/flatlands/', 'replay=x') === null && t('/', 'replay=x') === null, 'only a game\'s own page, and only a game with replays');
	// the rewrite
	const page = read('micatro/index.html'), card = O.cardById('micatro'), out = O.withReplayTags(page, card);
	A(metaOf(out, 'property', 'og:image') === O.cardImage('micatro', true) && metaOf(out, 'name', 'twitter:image') === O.cardImage('micatro', true) && metaOf(out, 'property', 'og:title') === 'Micatro replay — Magepunk' && metaOf(out, 'name', 'twitter:title') === 'Micatro replay — Magepunk' && /replay/.test(metaOf(out, 'property', 'og:description')), 'a replay link\'s page: the replay card, and "Micatro replay" as its title');
	const strip = (h) => h.replace(/<meta\s+(property|name)="(og:image|twitter:image|og:title|twitter:title|og:description|twitter:description)"[^>]*>/g, '');
	A(strip(out) === strip(page) && O.withReplayTags(out, card) === out, 'nothing else on the page is changed (and doing it twice changes nothing more)');
	const all = O.CARDS.filter((c) => c.replay).every((c) => { const o = O.withReplayTags(read(c.pages[0]), c); return metaOf(o, 'property', 'og:image') === O.cardImage(c.id, true) && metaOf(o, 'property', 'og:title') === c.name + ' replay — Magepunk'; });
	A(all, 'and so for every game with replays');
	A(metaOf(O.withReplayTags('<meta property="og:title" content="x">', { id: 'a', name: 'A "b" <c>' }), 'property', 'og:title') === 'A &quot;b&quot; &lt;c&gt; replay — Magepunk', 'what is written into a tag is escaped');
}
// ---------- the server ----------
{
	const html = read('micatro/index.html');
	const ctx = (url, { method = 'GET', body = html, type = 'text/html; charset=utf-8', status = 200 } = {}) => {
		const res = new Response(body, { status, headers: { 'content-type': type, 'cache-control': 'public, max-age=0, must-revalidate', 'x-frame-options': 'SAMEORIGIN', etag: '"abc"', 'content-length': String(Buffer.byteLength(body)) } });
		return { c: { request: new Request(url, { method }), next: async () => res }, res };
	};
	{
		const { c, res } = ctx(O.SITE + '/micatro/?replay=abc.def');
		const out = await MW.onRequest(c), text = await out.text();
		A(out !== res && out.status === 200 && metaOf(text, 'property', 'og:image') === O.cardImage('micatro', true) && /text\/html/.test(out.headers.get('content-type')), 'the server: a replay link\'s page goes out with the replay card');
		A(out.headers.get('cache-control') === 'public, max-age=0, must-revalidate' && out.headers.get('x-frame-options') === 'SAMEORIGIN' && !out.headers.get('etag') && out.headers.get('content-length') !== String(Buffer.byteLength(html)), 'with the page\'s own headers, less the two that described the file as it was (its length, its etag)');
	}
	for (const [what, url, o] of [['the game\'s plain page', O.SITE + '/micatro/', {}], ['the account API', O.SITE + '/api/mp', { method: 'POST', body: '{"ok":true}', type: 'application/json' }], ['a page that is not a game\'s', O.SITE + '/learnmagepunk/?replay=x', {}],
		['a replay link that did not find its page', O.SITE + '/micatro/?replay=x', { status: 404, body: 'nf' }], ['something that is not a page', O.SITE + '/micatro/?replay=x', { type: 'application/json', body: '{}' }]]) {
		const { c, res } = ctx(url, o);
		A((await MW.onRequest(c)) === res, what + ' passes through untouched');
	}
	{
		const { c } = ctx(O.SITE + '/micatro/?replay=x', { method: 'POST' });
		const out = await MW.onRequest(c);
		A(metaOf(await out.text(), 'property', 'og:image') === O.cardImage('micatro', false), 'only a GET is looked at');
	}
	// where Cloudflare runs it
	const routes = JSON.parse(read('_routes.json'));
	const want = ['/api/*', ...O.replayRoutes()];
	A(routes.version === 1 && JSON.stringify(routes.include) === JSON.stringify(want) && routes.exclude.length === 0 && want.length <= 100, '_routes.json: the server code runs for the API and the ' + O.replayRoutes().length + ' paths a replay link opens, and for nothing else (scripts and art stay plain files)', routes.include.length);
	A(O.CARDS.filter((c) => c.replay).every((c) => c.replay.paths.every((p) => routes.include.includes(p))) && !routes.include.some((p) => p !== '/api/*' && p.includes('*')), 'every game with replays is on that list; no wildcard but the API\'s');
	A(fs.existsSync(path.join(ROOT, 'functions/api/mp.mjs')) && /handler\(context\.request, context\.env\)/.test(read('functions/api/mp.mjs')), 'the API\'s own function is as it was');
}
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
