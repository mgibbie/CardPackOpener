// spritelab_creature_test.mjs — "a new creature from an image" (server/mp.mjs creature-request / creature-image; the owner,
// 2026-12-18: "an owner only module that i can drop an image into that will add a task to the bug/reports that is basically to
// scale that image into a full pokemon with a name/moves/stats and then integrate it into all of the games"). The REAL handler
// over an in-memory sqlite D1 stand-in:
//   * signed out 401, a non-owner 403; neither writes a row
//   * the owner's request writes exactly two rows: the image ('creatureimg:<ts>') and a bug report ('bug:<ts>-mgibbie', severity
//     'idea', context {kind:'creature', image, name}) whose text is the task (design, art, every game) with the owner's notes
//   * bug-list shows it beside the other reports; creature-image reads the image back; bad keys and non-images are refused
//   * bug-done on it removes its image too, by exact key; an ordinary report's bug-done touches no image
//   node overworld/tests/spritelab_creature_test.mjs
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { DatabaseSync } from 'node:sqlite';
import { buildSync } from 'esbuild';

process.env.MP_GC_RATE = '0';   // (the random GC sweep's own stamp would land in the write checks)

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };

const sqlite = new DatabaseSync(':memory:');
sqlite.exec('CREATE TABLE mp_store (key TEXT PRIMARY KEY, value TEXT, updated_at INTEGER)');
const writes = [];
const MP_DB = {
	prepare(sql) {
		const stmt = sqlite.prepare(sql);
		const bound = [];
		const api = {
			bind(...args) { bound.length = 0; bound.push(...args); return api; },
			async first() { return stmt.get(...bound) ?? null; },
			async run() {
				const r = stmt.run(...bound);
				if (r.changes > 0) {
					if (/^\s*INSERT/i.test(sql)) writes.push(String(bound[0]));
					else if (/^\s*UPDATE/i.test(sql)) writes.push(String(bound[1]));
					else if (/^\s*DELETE/i.test(sql)) writes.push(String(bound[0]));
				}
				return r;
			},
			async all() { return { results: stmt.all(...bound) }; },
		};
		return api;
	},
};
const get = (k) => { const r = sqlite.prepare('SELECT value FROM mp_store WHERE key = ?').get(k); return r ? JSON.parse(r.value) : null; };
const keys = (p) => sqlite.prepare('SELECT key FROM mp_store WHERE key LIKE ?').all(p + '%').map((r) => r.key);

const bundle = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'mp-creature-')), 'mp.bundle.mjs');
buildSync({
	entryPoints: [path.join(ROOT, 'server/mp.mjs')], bundle: true, platform: 'node', format: 'esm', outfile: bundle,
	banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" }, logLevel: 'silent',
});
const { default: handler } = await import(pathToFileURL(bundle).href);

let ipN = 0;
const raw = async (action, body = {}, token) => {
	const req = new Request('http://localhost/api/mp', {
		method: 'POST',
		headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.9.' + (1 + (ipN >> 8 & 0xff)) + '.' + (1 + (ipN++ & 0xff)), ...(token ? { authorization: 'Bearer ' + token } : {}) },
		body: JSON.stringify({ action, ...body }),
	});
	const res = await handler(req, { MP_DB });
	return { status: res.status, body: await res.json() };
};
const call = async (action, body, token) => (await raw(action, body, token)).body;
const ownWrites = (from) => writes.slice(from).filter((k) => !k.startsWith('rl:') && !k.startsWith('gc:'));

const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
try {
	const owner = (await call('register', { username: 'mgibbie', password: 'creature-pass-1' })).token;
	const peon = (await call('register', { username: 'crpeon', password: 'creature-pass-1' })).token;
	A(owner && peon, 'the owner and a second account register');

	let w = writes.length;
	for (const a of ['creature-request', 'creature-image']) {
		const r = await raw(a, { image: PNG, key: 'creatureimg:1700000000000' });
		A(r.status === 401, a + ': signed out -> 401', JSON.stringify(r));
		const p = await raw(a, { image: PNG, key: 'creatureimg:1700000000000' }, peon);
		A(p.status === 403 && p.body.error === 'owner only', a + ': a non-owner -> 403 owner only', JSON.stringify(p));
	}
	A(!keys('bug:').length && !keys('creatureimg:').length && !ownWrites(w).length, 'refused callers wrote nothing', JSON.stringify(ownWrites(w)));

	for (const [img, why] of [['not an image', 'send a PNG, JPEG, WebP or GIF image'], ['data:text/html;base64,PGI+', 'send a PNG, JPEG, WebP or GIF image'], ['data:image/png;base64,' + 'A'.repeat(900_001), 'the image is too large']]) {
		const r = await raw('creature-request', { image: img }, owner);
		A(r.status === 400 && r.body.error === why, 'refused: ' + why, JSON.stringify(r).slice(0, 160));
	}
	A(!keys('bug:').length && !keys('creatureimg:').length, 'a refused request writes nothing');

	w = writes.length;
	const r1 = await raw('creature-request', { image: PNG, name: 'Emberpup', notes: 'Fire type, evolves into something big' }, owner);
	A(r1.status === 200 && r1.body.ok && /^\d+-mgibbie$/.test(r1.body.id) && /^creatureimg:\d+$/.test(r1.body.image), 'the owner sends an image as a task', JSON.stringify(r1));
	const bugKey = 'bug:' + r1.body.id;
	A(JSON.stringify([...new Set(ownWrites(w))].sort()) === JSON.stringify([bugKey, r1.body.image].sort()), 'exactly two rows: the image and the report', JSON.stringify(ownWrites(w)));
	const rec = get(bugKey);
	A(rec && rec.severity === 'idea' && rec.title === 'New creature: Emberpup' && rec.context.kind === 'creature' && rec.context.image === r1.body.image && rec.context.name === 'Emberpup', 'the report is a creature task with its image key', JSON.stringify(rec && rec.context));
	A(/Design it/.test(rec.text) && /Every game/.test(rec.text) && /Mystery Dungeon sheet/.test(rec.text) && /Fire type, evolves into something big/.test(rec.text), "its text is the task, with the owner's notes");
	A(get(r1.body.image).image === PNG, 'the image row holds the image');

	const list = await call('bug-list', {}, owner);
	A(list.bugs && list.bugs.some((b) => 'bug:' + b.id === bugKey && b.context.kind === 'creature'), 'bug-list shows it beside the other reports');
	const im = await call('creature-image', { key: r1.body.image }, owner);
	A(im.image === PNG, 'creature-image reads the image back');
	const bad = await raw('creature-image', { key: 'ow:mgibbie' }, owner);
	A(bad.status === 400 && bad.body.error === 'bad key', 'creature-image will not read any other row', JSON.stringify(bad));

	const r2 = await call('creature-request', { image: PNG }, owner);
	A(r2.ok && get('bug:' + r2.id).title === 'New creature from an image' && !get('bug:' + r2.id).context.name, 'with no name idea it is still a task');
	await new Promise((ok) => setTimeout(ok, 3));
	const other = await call('bug-add', { text: 'an ordinary bug' }, owner);
	A(other.ok, 'an ordinary report is filed too');

	w = writes.length;
	const d = await call('bug-done', { id: r1.body.id }, owner);
	A(d.ok && !get(bugKey) && !get(r1.body.image), 'bug-done removes the report and its image');
	A(get('bug:' + r2.id) && get(r2.image) && get('bug:' + other.id), 'and nothing else');
	await call('bug-done', { id: other.id }, owner);
	A(keys('creatureimg:').length === 1, "an ordinary report's bug-done touches no image");
} catch (e) {
	fail++;
	console.log('FAIL: threw ' + (e && e.stack || e));
}
console.log(`
${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
