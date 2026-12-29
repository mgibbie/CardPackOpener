// datapack.js — the later regions' maps travel in bundles.
//
// overworld/data is served by a host that holds at most 20,000 files, and a region of 250 maps is a thousand of them
// (its map, its layout, its scripts, its words). So a region named in PACKED goes up as a few packs/<Region>_NN.json, each
// with some twenty places, and packs/index.json says which place is in which. The folder on a developer's machine keeps
// every file loose, for the tools and the tests that read them: tools/cloud/stage-owdata.mjs bundles them on the way up and
// tools/cloud/fetch-owdata.mjs opens them on the way down. Without an index (that folder) everything is read loose.
//
// A pack: { "<name>": { maps, scripts, strings } , "LAYOUT_X": { layouts } }. The index: { packs: { "<file>": { v, names } } },
// v being the pack's own fingerprint: it goes in the address, so a new pack is never answered by an old copy in the cache.

/** the regions whose maps are bundled: how their map names begin */
export const PACKED = Object.freeze(['Unova', 'Kalos', 'Alola', 'Galar', 'Hisui', 'Paldea', 'Ransei']);
const PATH = /^(maps|layouts|scripts|strings)\/([^/]+)\.json$/;

/** 'maps/UnovaRoute1_map.json' -> { kind: 'maps', name: 'UnovaRoute1' }; null for a file that is never bundled. */
export function packedPath(path) {
	const m = PATH.exec(path); if (!m) return null;
	const [, kind, file] = m;
	if (kind === 'maps' && !file.endsWith('_map')) return null;
	const name = kind === 'maps' ? file.slice(0, -4) : file;
	return PACKED.some(p => (kind === 'layouts' ? name.startsWith(`LAYOUT_${p.toUpperCase()}_`) : name.startsWith(p))) ? { kind, name } : null;
}
/** the loose file an entry of a pack stands for */
export const loosePath = (kind, name) => `${kind}/${name}${kind === 'maps' ? '_map' : ''}.json`;

/** A reader over get(url) -> parsed JSON (a 404 rejects with .fatal set). open(url) gives a bundled file's contents, or
 *  undefined when it is not bundled and has to be read loose. A place that has no file of that kind is a 404, as it would be loose. */
export function packReader(get) {
	let index = null, fresh = false;   // index: Map name -> address, from packs/index.json
	async function readIndex(base, again) {
		const j = await get(`${base}packs/index.json${again ? `?r=${Date.now()}` : ''}`).catch(e => { if (e && e.fatal) return null; throw e; });
		const at = new Map();
		for (const [file, p] of Object.entries(j?.packs || {})) for (const n of p.names) at.set(n, `packs/${file}?v=${p.v}`);
		return at;
	}
	const load = (base, again) => { const p = readIndex(base, again).catch(e => { if (index === p) index = null; throw e; }); index = p; return p; };
	return async function open(url) {
		const cut = url.lastIndexOf('data/'); if (cut < 0) return undefined;
		const base = url.slice(0, cut + 5), want = packedPath(url.slice(cut + 5)); if (!want) return undefined;
		for (;;) {
			const mine = index || load(base, false), at = await mine;
			if (!at.size) return undefined;
			const file = at.get(want.name);
			const place = file && (await get(base + file).catch(e => { if (e && e.fatal) return null; throw e; }))?.[want.name];
			if (place) {
				if (want.kind in place) return place[want.kind];
				const e = new Error(`404 ${url}`); e.fatal = true; throw e;
			}
			// (the index this browser kept may be a day old, and the region newer than that: ask for it again, once)
			if (index !== mine) continue;
			if (fresh) return undefined;
			fresh = true; await load(base, true);
		}
	};
}
