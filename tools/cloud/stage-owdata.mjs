// stage-owdata.mjs — build the folder that goes up to magepunk-owdata, without touching overworld/data.
//
// overworld/data is shared by every worktree and may hold somebody's half-finished files, and an upload replaces the whole
// site. So this builds what is LIVE now (the manifest) plus only what you name, and bundles the later regions' maps on the way
// (overworld/datapack.js: the host holds 20,000 files).
//
//   node tools/cloud/stage-owdata.mjs --out <new folder> [--hours 48] [--drop a,b] [--write-manifest] [<path or prefix*> ...]
//     <path>      a file under overworld/data to add or replace:  people/unova_*  maps/Unova*  encounters.json
//     --hours N   a live file whose copy here changed in the last N hours is taken from the live site, not from here
//     --drop a,b  map files of the bundles that go for good (a map that got another name)
//     --write-manifest   tools/cloud/owdata_manifest.txt = what was staged (commit it with the change)
//   npx wrangler pages deploy <folder> --project-name=magepunk-owdata --branch=main --commit-dirty=true
//
// Files are hard links where they can be: never edit the staged folder. Delete it after the upload.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { packedPath } from '../../overworld/datapack.js';
import { makePacks, openPacks } from './owdata_packs.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2), opt = (f, d) => { const i = args.indexOf(f); return i < 0 ? d : args.splice(i, 2)[1]; }, flag = f => { const i = args.indexOf(f); return i >= 0 && !!args.splice(i, 1); };
const OUT = opt('--out'), HOURS = +opt('--hours', 48), DROP = (opt('--drop') || '').split(',').filter(Boolean), WRITE = flag('--write-manifest');
const SRC = path.join(ROOT, 'overworld/data'), MANIFEST = path.join(ROOT, 'tools/cloud/owdata_manifest.txt');
const LIVE = process.env.OWDATA_BASE || 'https://magepunk-owdata.pages.dev/', LIMIT = 20000;
if (!OUT) { console.error('--out <new folder> is needed'); process.exit(2); }
if (fs.existsSync(OUT)) { console.error('it exists already: ' + OUT); process.exit(2); }

const live = fs.readFileSync(MANIFEST, 'utf8').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
// what was named, as files
const named = new Set();
for (const a of args) {
	if (!a.endsWith('*')) { if (!fs.existsSync(path.join(SRC, a))) { console.error('no such file: ' + a); process.exit(2); } named.add(a); continue; }
	const dir = path.posix.dirname(a), pre = path.posix.basename(a).slice(0, -1);
	const got = fs.readdirSync(path.join(SRC, dir)).filter(f => f.startsWith(pre)); if (!got.length) { console.error('nothing matches: ' + a); process.exit(2); }
	for (const f of got) named.add(path.posix.normalize(`${dir}/${f}`));
}
async function fromLive(rel) {
	for (let t = 0; ; t++) {
		try {
			const r = await fetch(LIVE + rel.split('/').map(encodeURIComponent).join('/') + `?r=${Date.now()}`);
			if (!r.ok || (/text\/html/.test(r.headers.get('content-type') || '') && !rel.endsWith('.html'))) throw new Error(`HTTP ${r.status}`);
			return Buffer.from(await r.arrayBuffer());
		} catch (e) { if (t === 3) throw new Error(`${rel}: ${e.message}`); await new Promise(r => setTimeout(r, 800 * (t + 1))); }
	}
}
const put = (rel, buf) => { const f = path.join(OUT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, buf); };

const cut = Date.now() - HOURS * 3600e3, bundle = new Map(), staged = [], count = { linked: 0, live: 0, added: 0 };
if (live.includes('packs/index.json')) {   // the bundles as they are live, opened
	const packs = new Map(); for (const f of live.filter(f => f.startsWith('packs/'))) packs.set(f, (await fromLive(f)).toString('utf8'));
	for (const [p, t] of openPacks(packs)) bundle.set(p, t);
}
for (const d of DROP) if (!bundle.delete(d)) { console.error('not in any bundle: ' + d); process.exit(2); }
const todo = live.filter(f => !f.startsWith('packs/') && !named.has(f));
await Promise.all(Array.from({ length: 12 }, async () => {
	for (let rel; (rel = todo.pop()) !== undefined;) {
		const src = path.join(SRC, rel), ours = fs.existsSync(src) && (rel === '_headers' || fs.statSync(src).mtimeMs < cut);
		if (packedPath(rel)) { bundle.set(rel, (ours ? fs.readFileSync(src) : await fromLive(rel)).toString('utf8')); continue; }
		if (ours) { fs.mkdirSync(path.dirname(path.join(OUT, rel)), { recursive: true }); try { fs.linkSync(src, path.join(OUT, rel)); } catch { fs.copyFileSync(src, path.join(OUT, rel)); } count.linked++; }
		else { put(rel, await fromLive(rel)); count.live++; }
		staged.push(rel);
	}
}));
for (const rel of named) {
	count.added++;
	if (packedPath(rel)) bundle.set(rel, fs.readFileSync(path.join(SRC, rel), 'utf8')); else { put(rel, fs.readFileSync(path.join(SRC, rel))); staged.push(rel); }
}
let packs = 0;
if (bundle.size) for (const [rel, text] of makePacks(bundle)) { put(rel, text); staged.push(rel); packs++; }
staged.sort();
console.log(`${staged.length} files (the host holds ${LIMIT}): ${count.linked} as they are here, ${count.live} from the live site, ${count.added} named; ${bundle.size} map files in ${packs} bundles`);
const gone = live.filter(f => !packedPath(f) && !f.startsWith('packs/')).filter(f => !new Set(staged).has(f)); if (gone.length) { console.error('MISSING', gone.slice(0, 10)); process.exit(1); }
if (staged.length > LIMIT) { console.error('too many files for the host'); process.exit(1); }
if (WRITE) { fs.writeFileSync(MANIFEST, staged.join('\n') + '\n'); console.log('manifest written'); }
