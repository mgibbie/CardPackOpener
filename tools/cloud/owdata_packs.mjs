// owdata_packs.mjs — bundle a later region's map files for the host, and open the bundles again (see overworld/datapack.js).
import crypto from 'crypto';
import { PACKED, packedPath, loosePath } from '../../overworld/datapack.js';

export const PACK_BYTES = 250000;   // (about twenty places; one is fetched when you first come near any of them)

/** files: Map loose path -> its JSON text (only files packedPath() knows). -> Map 'packs/...' -> text, the index among them.
 *  Places go in by name, so a town, its houses and their layouts sit together. */
export function makePacks(files) {
	const places = new Map();   // name -> { kind: parsed }
	for (const [p, text] of [...files].sort((a, b) => (a[0] < b[0] ? -1 : 1))) {
		const w = packedPath(p); if (!w) throw new Error('not a bundled file: ' + p);
		if (!places.has(w.name)) places.set(w.name, {});
		places.get(w.name)[w.kind] = JSON.parse(text);
	}
	const out = new Map(), index = { packs: {} };
	for (const region of PACKED) {
		const layout = `LAYOUT_${region.toUpperCase()}_`, order = [], put = new Set();
		const add = n => { if (places.has(n) && !put.has(n)) { put.add(n); order.push(n); } };
		const mine = [...places.keys()].filter(n => n.startsWith(region) || n.startsWith(layout)).sort();
		for (const n of mine) if (!n.startsWith(layout)) { add(n); add(places.get(n).maps?.layout); }
		for (const n of mine) add(n);   // (a layout only a script puts in place)
		let pack = [], size = 0, no = 0;
		const close = () => {
			if (!pack.length) return;
			const file = `${region}_${String(++no).padStart(2, '0')}.json`, text = `{${pack.map(([n, t]) => `${JSON.stringify(n)}:${t}`).join(',\n')}}\n`;
			out.set('packs/' + file, text);
			index.packs[file] = { v: crypto.createHash('sha256').update(text).digest('hex').slice(0, 10), names: pack.map(([n]) => n) };
			pack = []; size = 0;
		};
		for (const n of order) { const t = JSON.stringify(places.get(n)); if (size && size + t.length > PACK_BYTES) close(); pack.push([n, t]); size += t.length; }
		close();
	}
	out.set('packs/index.json', JSON.stringify(index) + '\n');
	return out;
}

/** texts of 'packs/*' files -> Map loose path -> its JSON text */
export function openPacks(packs) {
	const out = new Map();
	for (const [file, p] of Object.entries(JSON.parse(packs.get('packs/index.json')).packs)) {
		const j = JSON.parse(packs.get('packs/' + file));
		for (const name of p.names) for (const [kind, v] of Object.entries(j[name])) out.set(loosePath(kind, name), JSON.stringify(v));
	}
	return out;
}
