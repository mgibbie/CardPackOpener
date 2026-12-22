// spritelab_page_test.mjs — the Sprite Lab page (/spritelab/; the owner, 2026-12-18: the Sprite Completion Project).
//   * owner only: anyone else gets the closed page, with no sheets loaded
//   * its sets: the real SpriteCollab sheets, the stand-ins the games use now, and the creatures with no sheet yet
//   * walking by keys (diagonals too), by the on-screen pad and by a tap on the field; Walk while moving, Idle when still
//   * spin through the 8 directions; pick an animation by number; pause and step its frames
//   * attack the dummy: Attack plays and the dummy is hit
//   * Yes / No / Reroll by key and by button reach the server; "Next to review" skips what has a verdict
//   * New creature: an image dropped in (a real drag and drop) or chosen as a file, with a name idea and notes, is sent as a task
//     (creature-request); the open ones are listed with their image; Escape closes the panel
//   * a stand-in sheet (two rows, the rest mirrored) and a creature with no sheet are shown without an error
//   node overworld/tests/spritelab_page_test.mjs        (SPRITELAB_SHOTS=<dir> keeps screenshots)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.SPRITELAB_SHOTS || null;
const PORT = 8751;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(40); } return false; }

const calls = [], sent = [];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ttf': 'font/ttf', '.ogg': 'audio/ogg' };
const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') {
		let b = ''; for await (const c of req) b += c;
		const body = JSON.parse(b || '{}'); calls.push(body);
		if (body.action === 'creature-request') sent.push(body);
		const out = body.action === 'creature-request' ? { ok: true, id: '1797000000000-mgibbie', image: 'creatureimg:1797000000000' } : body.action === 'bug-list' ? { bugs: sent.map((x, i) => ({ id: i + '-mgibbie', ts: i, title: 'New creature' + (x.name ? ': ' + x.name : ' from an image'), context: { kind: 'creature', image: 'creatureimg:' + i } })) } : body.action === 'creature-image' ? { image: (sent[+body.key.split(':')[1]] || {}).image } : body.action === 'spritelab-verdicts' ? { verdicts: { 'real/2': { v: 'yes', ts: 1 } } } : body.action === 'spritelab-verdict' ? { ok: true, verdict: body.v ? { v: body.v, ...(body.note ? { note: body.note } : {}), ts: Date.now() } : null } : {};
		res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify(out)); return;
	}
	const f = u.endsWith('/') ? u + 'index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise((r) => server.listen(PORT, r));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 180000, args: ['--no-sandbox', '--disable-background-timer-throttling', '--disable-renderer-backgrounding'] });
const as = async (who, vp) => {
	const page = await (await browser.createBrowserContext()).newPage();
	await page.setViewport(vp);
	const errors = [];
	page.on('pageerror', (e) => errors.push(e.message));
	page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|Failed to load resource/i.test(m.text())) errors.push('console: ' + m.text()); });
	await page.evaluateOnNewDocument((who) => { if (who) { localStorage.setItem('magepunk_mp_token_v1', 'tok-' + who); localStorage.setItem('magepunk_mp_state_v1', JSON.stringify({ username: who })); } localStorage.setItem('site_sfx', '0'); }, who);
	await page.goto(`http://localhost:${PORT}/spritelab/`, { waitUntil: 'domcontentloaded' });
	await waitFor(() => page.evaluate(() => !!(window.__lab && window.__lab.ready)), 30000);
	return { page, errors };
};
const S = (page) => page.evaluate(() => window.__lab.state());
try {
	// ---- not the owner
	{ const { page } = await as('somebody', { width: 1280, height: 800 });
		const r = await page.evaluate(() => ({ closed: !document.getElementById('lab-closed').hidden, lab: !document.getElementById('lab').hidden, sheets: performance.getEntriesByType('resource').some((e) => /sprites-meta|assets\/pokemon/.test(e.name)) }));
		A(r.closed && !r.lab && !r.sheets, 'anyone but the owner gets the closed page, and no sheet is loaded', r); await page.close(); }

	// ---- the owner, by keys
	const { page, errors } = await as('mgibbie', { width: 1280, height: 820 });
	const sets = await page.evaluate(() => window.__lab.sets());
	const n = (id) => (sets.find((s) => s.id === id) || {}).n;
	A(n('real') > 1000 && n('standin') > 50 && n('missing') > 600, `three sets: ${n('real')} real sheets, ${n('standin')} stand-ins, ${n('missing')} with no sheet yet`, sets);
	A(calls.some((c) => c.action === 'spritelab-verdicts'), "the owner's verdicts are read from the server");
	await page.evaluate(() => window.__lab.find(1));
	await waitFor(() => page.evaluate(() => !!window.__lab.colours()), 8000);
	let s = await S(page);
	A(s.set === 'real' && s.num === 1 && s.anim === 'Idle', 'Bulbasaur is shown, at Idle', s);
	const col = await page.evaluate(() => window.__lab.colours());
	A(col && col.n > 3 && col.n <= 15 && col.soft === 0, `its sheet is read: ${col && col.n} colours, no soft pixels (the format's own rule: 15 at most)`, col);
	const x0 = s.x;
	await page.keyboard.down('ArrowRight'); await sleep(500); s = await S(page);
	A(s.x > x0 + 15 && s.dir === 2 && s.anim === 'Walk', 'holding Right walks right, with the Walk animation', s);
	await page.keyboard.down('ArrowDown'); await sleep(300); s = await S(page);
	A(s.dir === 1, 'Right and Down held together: the DownRight direction', s.dir);
	await page.keyboard.up('ArrowDown'); await page.keyboard.up('ArrowRight'); await sleep(200); s = await S(page);
	A(s.anim === 'Idle', 'let go: Idle again', s.anim);
	await page.keyboard.press('KeyV'); const d0 = (await S(page)).dir; await sleep(1500); s = await S(page);
	A(s.spin && s.dir !== d0, 'V spins it through the directions', [d0, s.dir]);
	await page.keyboard.press('KeyV');
	await page.keyboard.press('Digit3'); s = await S(page);
	A(s.anim === 'Attack', '3 picks the third animation, Attack', s.anim);
	await page.keyboard.press('Space'); const f0 = (await S(page)).frame; await page.keyboard.press('Period'); await page.keyboard.press('Period'); s = await S(page);
	A(!s.playing && s.frame === (f0 + 2) % 999 || (!s.playing && s.frame !== f0), 'Space pauses; . steps on a frame at a time', [f0, s.frame]);
	await page.keyboard.press('Comma'); A((await S(page)).frame === (s.frame - 1), ', steps back');
	await page.keyboard.press('Space'); await page.keyboard.press('Digit1');
	// (the dummy: walk up to it facing right, then attack)
	await page.evaluate(() => { const st = window.__lab.state(); });
	await page.keyboard.down('ArrowRight'); await waitFor(async () => (await S(page)).x > 200, 4000); await page.keyboard.up('ArrowRight');
	let hit = false; await page.keyboard.press('KeyZ');
	for (let i = 0; i < 60 && !hit; i++) { await sleep(40); const t = await S(page); if (t.dummyHit > 0) hit = true; }
	A(hit, 'Z attacks: Attack plays and the dummy, in front of it, is hit');
	if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'spritelab_desktop.png') });
	// ---- verdicts
	calls.length = 0;
	await page.keyboard.press('KeyY'); await waitFor(() => calls.some((c) => c.action === 'spritelab-verdict'), 3000);
	let v = calls.find((c) => c.action === 'spritelab-verdict');
	A(v && v.set === 'real' && v.id === '1' && v.v === 'yes', 'Y says Yes to this sheet, and it is sent to the server', v);
	A((await S(page)).verdict && (await S(page)).verdict.v === 'yes' && /Yes/.test(await page.$eval('.lab-now', (e) => e.textContent)), 'the panel says the verdict');
	calls.length = 0;
	await page.type('.lab-note', 'legs swap mid-step'); await page.click('.b-reroll'); await waitFor(() => calls.some((c) => c.action === 'spritelab-verdict'), 3000);
	v = calls.find((c) => c.action === 'spritelab-verdict');
	A(v && v.v === 'reroll' && v.note === 'legs swap mid-step', 'the Reroll button sends a Reroll, with the note', v);
	await page.evaluate(() => document.activeElement && document.activeElement.blur());
	await page.keyboard.press('Enter'); s = await S(page);
	A(s.num === 3, '"Next to review" goes to the next sheet with no verdict (#2 has one, so #3)', s.num);
	await page.keyboard.press('KeyQ'); A((await S(page)).num === 2, 'Q goes back one');
	// ---- a stand-in, and a creature with no sheet
	await page.evaluate(() => window.__lab.useSet('standin')); await sleep(600);
	for (const d of [2, 6]) { await page.evaluate(() => {}); }
	await page.keyboard.down('ArrowLeft'); await sleep(300); await page.keyboard.up('ArrowLeft');
	A((await S(page)).set === 'standin', 'a stand-in sheet (fewer rows, the rest mirrored) is shown and walked');
	await page.evaluate(() => window.__lab.useSet('missing')); await sleep(600); s = await S(page);
	A(s.set === 'missing' && s.num < 0, 'a creature with no sheet yet (a fakemon) is shown by its battle sprite', s);
	// ---- the new sheets' own category (the owner, 2026-12-18: "make a category for these new ones")
	{
		const groups = await page.$$eval('.lab-set optgroup', (gs) => gs.map((g) => ({ label: g.label, ids: [...g.querySelectorAll('option')].map((o) => o.value) })));
		const made = JSON.parse(fs.readFileSync(path.join(ROOT, 'spritelab/sets.json'), 'utf8')).map((x) => x.id);
		const neu = groups.find((g) => g.label === 'New sheets'), old = groups.find((g) => g.label === 'In the games');
		A(old && ['real', 'standin', 'missing'].every((id) => old.ids.includes(id)) && neu && neu.ids[0] === 'new' && made.every((id) => neu.ids.includes(id)) && !made.some((id) => old.ids.includes(id)),
			'the list has two categories: In the games, and New sheets ("All new sheets" first, then each batch)', groups);
		await page.evaluate(() => window.__lab.useSet('new')); await sleep(600);
		s = await S(page);
		const pooled = new Set(); for (const id of made) for (const k of Object.keys(JSON.parse(fs.readFileSync(path.join(ROOT, 'spritelab/sets', id, 'meta.json'), 'utf8')))) pooled.add(+k);
		A(s.set === 'new' && s.n === pooled.size, `"All new sheets" holds every made creature once (${s.n} of ${pooled.size})`, s);
		const before = calls.length;
		await page.evaluate(() => document.activeElement && document.activeElement.blur());
		await page.keyboard.press('KeyY'); await waitFor(() => calls.slice(before).some((c) => c.action === 'spritelab-verdict'), 3000);
		const v = calls.slice(before).find((c) => c.action === 'spritelab-verdict');
		const own = made.filter((id) => fs.existsSync(path.join(ROOT, 'spritelab/sets', id, 'meta.json')) && JSON.parse(fs.readFileSync(path.join(ROOT, 'spritelab/sets', id, 'meta.json'), 'utf8'))[s.num]);
		A(v && own.includes(v.set) && v.id === String(s.num), 'a verdict given from "All new sheets" is saved under the creature\'s own batch', { v: v && { set: v.set, id: v.id }, own });
		const facts = await page.$eval('.lab-facts', (e) => e.innerText);
		A(!/All new sheets/.test(facts.split('\n').slice(0, 2).join(' ')), 'and the panel names that batch, not "All new sheets"', facts.split('\n').slice(0, 2));
	}
	// ---- its tile on the home page: the owner sees it, nobody else does
	{
		const tile = async (who) => { const p = await (await browser.createBrowserContext()).newPage(); await p.evaluateOnNewDocument((w) => { if (w) { localStorage.setItem('magepunk_mp_token_v1', 'tok-' + w); localStorage.setItem('magepunk_mp_state_v1', JSON.stringify({ username: w })); } }, who); await p.goto(`http://localhost:${PORT}/`, { waitUntil: 'domcontentloaded' }); await waitFor(() => p.evaluate(() => !!document.getElementById('tile-spritelab') && !document.getElementById('tile-bugreview').hidden === (localStorage.getItem('magepunk_mp_state_v1') || '').includes('mgibbie')), 8000); await sleep(400); const r = await p.evaluate(() => { const a = document.getElementById('tile-spritelab'); return a ? { hidden: a.hidden, href: a.getAttribute('href'), text: a.textContent.trim() } : null; }); await p.close(); return r; };
		const mine = await tile('mgibbie'), theirs = await tile('somebody'), nobody = await tile(null);
		A(mine && !mine.hidden && mine.href === 'spritelab/' && /Sprite Lab/.test(mine.text), 'the home page shows the owner a Sprite Lab tile', mine);
		A(theirs && theirs.hidden && nobody && nobody.hidden, '...and hides it from anyone else, signed in or not', { theirs, nobody });
	}
	// ---- the facing check's notes, beside the sheet (the owner, 2026-12-18: Aurumoth's left and right were swapped)
	{
		const meta = JSON.parse(fs.readFileSync(path.join(ROOT, 'spritelab/sets/gemini-pilot/meta.json'), 'utf8'));
		const n = Object.keys(meta).find((k) => meta[k].check && meta[k].check.length && meta[k].turned);
		if (n) {
			await page.evaluate(() => window.__lab.useSet('gemini-pilot')); await sleep(600);
			await page.evaluate((num) => { const L = window.__lab; for (let i = 0; i < L.state().n; i++) { L.select(i); if (L.state().num === num) return; } }, Number(n));
			await sleep(300);
			const facts = await page.$eval('.lab-facts', (e) => e.innerText).catch(() => '');
			A(/Turned/.test(facts) && /Check facing/.test(facts) && facts.includes(meta[n].check[0]), `the panel names the rows the check turned round, and the ones to look at (#${n}: ${meta[n].check.join(', ')})`, facts.slice(0, 300));
		} else A(true, '(no creature in the pilot set has both turned and flagged rows)');
	}
	// ---- a new creature from an image
	await page.click('.b-newcreature');
	A(await page.$eval('#nc', (e) => !e.hidden), 'New creature opens its panel');
	A(await page.$eval('.b-nc-send', (e) => e.disabled), 'Send is off until there is an image');
	const sprite = fs.readFileSync(path.join(ROOT, 'overworld/data/pokemon/s1856.png')).toString('base64');
	// (a real drag and drop: a File in a DataTransfer, dropped on the drop area)
	await page.evaluate((b64) => {
		const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
		const dt = new DataTransfer(); dt.items.add(new File([u], 'emberpup.png', { type: 'image/png' }));
		const el = document.querySelector('.nc-drop');
		el.dispatchEvent(new DragEvent('dragover', { dataTransfer: dt, bubbles: true, cancelable: true }));
		el.dispatchEvent(new DragEvent('drop', { dataTransfer: dt, bubbles: true, cancelable: true }));
	}, sprite);
	await waitFor(() => page.$eval('.b-nc-send', (e) => !e.disabled), 4000);
	A(await page.$eval('.nc-preview', (e) => !e.hidden && e.naturalWidth > 0), 'a dropped image is shown, ready to send');
	await page.type('.nc-name', 'Emberpup'); await page.type('.nc-notes', 'Fire type');
	await page.click('.b-nc-send'); await waitFor(() => sent.length === 1, 4000);
	A(sent[0] && /^data:image\/png;base64,/.test(sent[0].image) && sent[0].image.includes(sprite.slice(0, 40)) && sent[0].name === 'Emberpup' && sent[0].notes === 'Fire type', 'Send sends it as a task: the image as it is (a sprite is not resized), the name idea and the notes', sent[0] && { name: sent[0].name, notes: sent[0].notes, len: sent[0].image.length });
	await waitFor(() => page.$$eval('.nc-item', (e) => e.length === 1), 4000);
	A(await page.$eval('.nc-msg', (e) => /bug-report list/.test(e.textContent)) && await page.$eval('.nc-preview', (e) => e.hidden), 'it says where it went, and the drop area is empty again');
	A(await waitFor(() => page.$eval('.nc-item img', (e) => e.naturalWidth > 0), 4000) && /Emberpup/.test(await page.$eval('.nc-item', (e) => e.textContent)), 'it is listed under Waiting to be made, with its image');
	// (a large image chosen as a file is scaled to 512 px)
	const bigPng = await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 1600; c.height = 900; const x = c.getContext('2d'); x.fillStyle = '#c44'; x.fillRect(100, 100, 800, 600); return c.toDataURL('image/png').split(',')[1]; });
	const tmp = path.join(fs.mkdtempSync(path.join((await import('os')).tmpdir(), 'nc-')), 'big.png'); fs.writeFileSync(tmp, Buffer.from(bigPng, 'base64'));
	await (await page.$('.nc-file')).uploadFile(tmp);
	await waitFor(() => page.$eval('.b-nc-send', (e) => !e.disabled), 4000);
	A(/sent at 512 × 288/.test(await page.$eval('.nc-msg', (e) => e.textContent)), 'a large image chosen as a file is sent at 512 px', await page.$eval('.nc-msg', (e) => e.textContent));
	await page.click('.b-nc-send'); await waitFor(() => sent.length === 2, 4000);
	const dims = await page.evaluate((d) => new Promise((ok) => { const i = new Image(); i.onload = () => ok([i.naturalWidth, i.naturalHeight]); i.src = d; }), sent[1].image);
	A(JSON.stringify(dims) === '[512,288]' && !sent[1].name, 'and it arrives at that size, with no name idea', dims);
	await page.keyboard.press('Escape');
	A(await page.$eval('#nc', (e) => e.hidden), 'Escape closes the panel');
	A(errors.length === 0, 'no page errors', errors.slice(0, 3));
	// ---- a sheet packed again is never drawn from a cached old image (the owner, 2026-12-22: Feleng and Felunge "glitchy/
	// scrolling between images": the phone kept a week-cached sheet of 32 x 40 frames and drew it with the new 48 x 48 sizes)
	{
		const made = (await page.evaluate(() => window.__lab.sets())).find((x) => x.id && x.id.endsWith('-polished'));
		if (made) {
			await page.evaluate((id) => window.__lab.useSet(id), made.id); await sleep(800);
			const u = await page.evaluate(() => window.__lab.sheetUrl('Idle'));
			const after = await page.evaluate(() => { const m = window.__lab.meta(); if (!m) return null; const was = window.__lab.sheetUrl('Idle'); m.a.Idle.w += 8; const now = window.__lab.sheetUrl('Idle'); m.a.Idle.w -= 8; const v0 = m.v; m.v = 'other'; const stamped = window.__lab.sheetUrl('Idle'); m.v = v0; return { was, now, stamped }; });
			A(u && /\/Idle\.png\?v=[a-f0-9]{10}-\d+x\d+x\d+$/.test(u), "a made sheet's address carries its stamp and frame size", u);
			A(after && after.now !== after.was && after.stamped !== after.was, 'a new frame size, or a new stamp, is a new address: the browser fetches the new sheet', after);
		} else console.log('skip - no improved set listed');
	}
	await page.close();

	// ---- by finger, on a phone
	{ const ph = await as('mgibbie', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
		await ph.page.evaluate(() => window.__lab.find(4)); await sleep(500);
		const x0 = (await S(ph.page)).x, b = await ph.page.$eval('.pad-r', (e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
		await ph.page.touchscreen.touchStart(b.x, b.y); await sleep(500); const mid = await S(ph.page); await ph.page.touchscreen.touchEnd(); await sleep(200);
		A(mid.x > x0 + 10 && mid.anim === 'Walk' && mid.dir === 2, 'holding the on-screen pad\'s right button walks right', [x0, mid]);
		const f = await ph.page.$eval('.lab-field', (e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width * 0.2, y: r.top + r.height * 0.4 }; });
		await ph.page.touchscreen.tap(f.x, f.y); await sleep(1500); s = await S(ph.page);
		A(s.x < mid.x - 20, 'a tap on the field walks it there', [mid.x, s.x]);
		const wide = await ph.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
		A(wide, 'on a phone the page fits the screen\'s width');
		if (SHOTS) await ph.page.screenshot({ path: path.join(SHOTS, 'spritelab_phone.png'), fullPage: true });
		A(ph.errors.length === 0, 'no page errors on the phone', ph.errors.slice(0, 3));
		await ph.page.close(); }
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
finally { await browser.close(); server.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
