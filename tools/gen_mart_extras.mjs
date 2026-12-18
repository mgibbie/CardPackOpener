// gen_mart_extras.mjs — each script-run shop's OWN goods, from the three decomps (a playtester's blocker, 2026-11-19: "Poké Doll
// missing from Celadon Dept Store stock — Copycat's Mimic tutor unreachable").
// A clerk's `pokemart <list>` lost its list in the transpile, so every such clerk opens the one standard shop (Bag.SHOP_STOCK).
// That shop stays as it is; this finds, for every script label that opens a shop, the decomp's own list, and keeps the items
// of it the standard shop does NOT sell (the Poké Doll and Retro Mail on Celadon 4F, ...). The clerk's counter adds them.
//   FireRed / Emerald: `pokemart <Label>` and `<Label>:: .2byte ITEM_X ... ITEM_NONE` in data/maps/*/scripts.inc and data/scripts
//   Crystal: `pokemart MARTTYPE_*, MART_X` in maps/*.asm; MART_X is the Xth entry of data/items/marts.asm's table
// Writes overworld/mart_extras.js. node tools/gen_mart_extras.mjs [--check]
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '..');
const REF = process.env.MAGEPUNK_REF || path.resolve(ROOT, '..', '..', '..', 'Magepunk66', 'Reference');
const REF2 = fs.existsSync(REF) ? REF : path.resolve('..', 'Magepunk66', 'Reference');
const Bag = await import(pathToFileURL(path.join(ROOT, 'overworld/bag.js')).href);
const OUT = path.join(ROOT, 'overworld/mart_extras.js');

// an item constant to the bag's id: ITEM_POKE_DOLL / POKE_DOLL -> pokedoll; the few that are named otherwise
const RENAME = { parlyzheal: 'paralyzeheal', ppup: 'ppup', xspecial: 'xspatk', xspdef: 'xspdef', brickpiece: 'brickpiece', ylwapricorn: 'ylwapricorn' };
const idOf = (c) => { const k = c.replace(/^ITEM_/, '').toLowerCase().replace(/_/g, ''); return RENAME[k] || k; };

const lists = new Map(), uses = [];   // list label -> [ITEM consts]; [{ game, script label, list }]
function readGba(game, dir) {
	const files = [];
	const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.inc$/.test(e.name)) files.push(p); } };
	walk(path.join(dir, 'data'));
	for (const f of files) {
		let label = null, list = null;
		for (const raw of fs.readFileSync(f, 'utf8').split(/\r?\n/)) {
			const line = raw.replace(/@.*$/, '').trim();
			const m = /^([A-Za-z0-9_]+)::?$/.exec(line);
			if (m) { label = m[1]; list = null; continue; }
			const pm = /^pokemart\s+([A-Za-z0-9_]+)/.exec(line);
			if (pm && label) uses.push({ game, label, list: game + ':' + pm[1] });
			const im = /^\.2byte\s+(ITEM_[A-Z0-9_]+)/.exec(line);
			if (im && label) { if (!list) { list = []; lists.set(game + ':' + label, list); } if (im[1] !== 'ITEM_NONE') list.push(im[1]); }
		}
	}
}
function readCrystal(dir) {
	const marts = fs.readFileSync(path.join(dir, 'data/items/marts.asm'), 'utf8').split(/\r?\n/);
	const order = marts.filter((l) => /^\s*dw\s+Mart/.test(l)).map((l) => l.trim().split(/\s+/)[1]);
	const consts = fs.readFileSync(path.join(dir, 'constants/mart_constants.asm'), 'utf8').split(/\r?\n/).map((l) => /^\s*const\s+(MART_[A-Z0-9_]+)/.exec(l)).filter(Boolean).map((m) => m[1]);
	let cur = null;
	for (const l of marts) {
		const m = /^(Mart[A-Za-z0-9_]+):/.exec(l); if (m) { cur = []; lists.set('crystal:' + m[1], cur); continue; }
		const im = /^\s*db\s+([A-Z][A-Z0-9_]*)\s*(;.*)?$/.exec(l); if (cur && im) cur.push(im[1]);
	}
	for (const f of fs.readdirSync(path.join(dir, 'maps')).filter((x) => x.endsWith('.asm'))) {
		let top = null, label = null;
		for (const raw of fs.readFileSync(path.join(dir, 'maps', f), 'utf8').split(/\r?\n/)) {
			const line = raw.replace(/;.*$/, '').trimEnd();
			const g = /^([A-Za-z0-9_]+):/.exec(line), s = /^(\.[A-Za-z0-9_]+):/.exec(line);
			if (g) { top = g[1]; label = top; continue; }
			if (s && top) { label = top + s[1]; continue; }
			const pm = /^\s*pokemart\s+MARTTYPE_[A-Z_]+,\s*(MART_[A-Z0-9_]+)/.exec(line);
			if (pm && label) { const i = consts.indexOf(pm[1]); if (i >= 0 && order[i]) uses.push({ game: 'crystal', label, list: 'crystal:' + order[i] }); }
		}
	}
}
readGba('firered', path.join(REF2, 'pokefirered'));
readGba('emerald', path.join(REF2, 'pokeemerald'));
readCrystal(path.join(REF2, 'pokecrystal'));

// (one item can have two ids, PARLYZ HEAL and PARALYZE HEAL: matched by its name. A price of 0 is the bag's "not for sale"
//  (FULL RESTORE, ESCAPE ROPE): never added)
const STOCK = new Set(Bag.SHOP_STOCK), STOCK_NAMES = new Set(Bag.SHOP_STOCK.map((id) => Bag.ITEMS[id] && Bag.ITEMS[id].name.replace(/[^A-Z]/gi, '').toUpperCase())), extras = {}, unknown = new Map();
const norm = (id) => Bag.ITEMS[id].name.replace(/[^A-Z]/gi, '').toUpperCase().replace('PARALYZE', 'PARLYZ');
for (const u of uses) {
	const items = lists.get(u.list); if (!items) continue;
	const add = [];
	for (const c of items) {
		const id = idOf(c);
		if (!Bag.ITEMS[id]) { unknown.set(id, (unknown.get(id) || 0) + 1); continue; }
		if (!(Bag.ITEMS[id].price > 0) || STOCK.has(id) || STOCK_NAMES.has(norm(id)) || add.includes(id)) continue;
		add.push(id);
	}
	if (add.length) extras[u.label] = [...new Set([...(extras[u.label] || []), ...add])];
}
const body = `// overworld/mart_extras.js — GENERATED by tools/gen_mart_extras.mjs; do not edit.
// A script-run shop's own goods (from the decomps) that the standard shop (Bag.SHOP_STOCK) does not sell, by the script label that
// opens it. The counter a clerk opens adds them (ow_cutscenes.js openMart, ow_pvp.js shopStockNow).
export const MART_EXTRAS = ${JSON.stringify(extras, null, '\t')};
`;
const n = Object.keys(extras).length;
if (process.argv.includes('--check')) { const same = fs.existsSync(OUT) && fs.readFileSync(OUT, 'utf8').replace(/\r\n/g, '\n') === body; console.log(same ? 'up to date' : 'OUT OF DATE'); process.exit(same ? 0 : 1); }
fs.writeFileSync(OUT, body);
console.log(`${uses.length} pokemart commands, ${lists.size} lists; ${n} clerk labels add items the standard shop lacks`);
console.log('items in the decomps the bag does not know (left out):', [...unknown.entries()].sort((a, b) => b[1] - a[1]).map(([k, v]) => k + (v > 1 ? '×' + v : '')).join(' ') || 'none');
