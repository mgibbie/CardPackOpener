// spritelab_server_test.mjs — the Sprite Lab's verdicts (server/mp.mjs spritelab-verdict / spritelab-verdicts; the owner, 2026-12-18:
// the Sprite Completion Project). The owner says Yes / No / Reroll on each creature's sheet in /spritelab/; a dev session reads
// them back. The REAL handler (bundled like the dev server) over an in-memory sqlite D1 stand-in:
//   * signed out: 401; a signed-in non-owner: 403 ('owner only'); neither writes a row
//   * the owner's verdict lands in ONE exact key, 'spritelab:verdicts' ({ "<set>/<id>": { v, note, ts } }); no other row is written
//   * validation: set /^[a-z0-9_-]{1,24}$/, id a whole number, v yes|no|reroll (or null to clear ONE sheet's), note <= 300;
//     a refusal writes nothing
//   * a second verdict on a sheet replaces the first; v null clears only that sheet (clearing the last deletes the row)
//   * 16 verdicts sent at once all land (every write is guarded on the row's length and retried)
//   * the key can't be a username ('spritelab:verdicts' fails the /^[a-z0-9_]{3,20}$/ rule)
//   node overworld/tests/spritelab_server_test.mjs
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
const KEY = 'spritelab:verdicts';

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
const row = () => { const r = sqlite.prepare('SELECT value FROM mp_store WHERE key = ?').get(KEY); return r ? JSON.parse(r.value) : null; };

const bundle = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'mp-spritelab-')), 'mp.bundle.mjs');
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

try {
	const owner = (await call('register', { username: 'mgibbie', password: 'spritelab-pass-1' })).token;
	const peon = (await call('register', { username: 'slpeon', password: 'spritelab-pass-1' })).token;
	A(owner && peon, 'the owner and a second account register');

	let w = writes.length;
	for (const a of ['spritelab-verdict', 'spritelab-verdicts']) {
		const r = await raw(a, { set: 'real', id: '1', v: 'yes' });
		A(r.status === 401, `${a}: signed out -> 401`, JSON.stringify(r));
		const p = await raw(a, { set: 'real', id: '1', v: 'yes' }, peon);
		A(p.status === 403 && p.body.error === 'owner only', `${a}: a non-owner -> 403 owner only`, JSON.stringify(p));
	}
	A(row() === null && !ownWrites(w).includes(KEY), 'refused callers wrote nothing');

	w = writes.length;
	const r1 = await raw('spritelab-verdict', { set: 'real', id: '1', v: 'yes', note: 'walk looks right' }, owner);
	A(r1.status === 200 && r1.body.ok && r1.body.verdict.v === 'yes' && r1.body.count === 1, 'the owner says Yes to a sheet', JSON.stringify(r1));
	A(JSON.stringify(Object.keys(row())) === '["real/1"]' && row()['real/1'].note === 'walk looks right' && row()['real/1'].ts > 0, "it is kept under '<set>/<id>' with its note and time");
	A(JSON.stringify([...new Set(ownWrites(w))]) === JSON.stringify([KEY]), 'and no other row is written', JSON.stringify(ownWrites(w)));
	const l = await call('spritelab-verdicts', {}, owner);
	A(l.verdicts && l.verdicts['real/1'].v === 'yes', 'the owner reads the verdicts back');

	await call('spritelab-verdict', { set: 'real', id: '1', v: 'reroll' }, owner);
	A(row()['real/1'].v === 'reroll' && !row()['real/1'].note, 'a second verdict on the same sheet replaces the first');
	await call('spritelab-verdict', { set: 'gemini-pilot', id: '-197', v: 'no' }, owner);
	A(row()['gemini-pilot/-197'].v === 'no' && Object.keys(row()).length === 2, 'a fakemon (a negative number) in another set has its own');

	w = writes.length;
	const bad = [
		[{ set: 'Real Sheets', id: '1', v: 'yes' }, 'bad set'], [{ set: 'real', id: 'abc', v: 'yes' }, 'bad id'], [{ set: 'real', id: '1', v: 'maybe' }, 'a verdict is yes, no or reroll'],
		[{ set: 'real', id: '1', v: 'yes', note: 'x'.repeat(301) }, 'the note is too long'],
	];
	for (const [b, why] of bad) { const r = await raw('spritelab-verdict', b, owner); A(r.status === 400 && r.body.error === why, `refused: ${why}`, JSON.stringify(r)); }
	A(!ownWrites(w).includes(KEY), 'a refusal writes nothing');

	await call('spritelab-verdict', { set: 'real', id: '1', v: null }, owner);
	A(!row()['real/1'] && row()['gemini-pilot/-197'], 'v null clears that one sheet only');
	await call('spritelab-verdict', { set: 'gemini-pilot', id: '-197', v: null }, owner);
	A(row() === null, 'clearing the last one deletes the row');

	const many = await Promise.all(Array.from({ length: 16 }, (_, i) => call('spritelab-verdict', { set: 'real', id: String(i + 2), v: i % 2 ? 'no' : 'yes' }, owner)));
	A(many.every((r) => r.ok) && Object.keys(row()).length === 16, '16 verdicts sent at once all land', JSON.stringify(Object.keys(row() || {}).length));
	A(!/^[a-z0-9_]{3,20}$/.test(KEY), 'the key can never be a username');
} catch (e) {
	fail++;
	console.log('FAIL: threw ' + (e && e.stack || e));
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
