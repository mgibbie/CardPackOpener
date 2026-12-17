// tools/pokespire/gen_item_names.mjs — the names of ITEMS in the project's other games, for Pokespire's key items.
//
//   node tools/pokespire/gen_item_names.mjs            writes tools/pokespire/item_names.json
//   node tools/pokespire/gen_item_names.mjs --free     also prints the names Pokespire has not used yet
//
// Owner, 2026-12-16 (the second Spire set's relics): "use remaining game items then you can use items from any game
// mode in this entire project". The overworld game's items come first (overworld/bag.js, read by the tests themselves);
// this lists the others: { name: the file it is from }. A name is taken as its game writes it; where a game writes its
// items in Spanish (MicaSurvivor), the English name is made from the item's id or icon.
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, '../..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const title = (s) => s.replace(/[_-]+/g, ' ').replace(/\b[a-z]/g, (c) => c.toUpperCase());
const out = {};
const add = (name, from) => { name = String(name).trim(); if (name.length >= 3 && !out[name]) out[name] = from; };
// Micatro's Pokermon items (not the Energy cards, not the wishes)
{ const f = 'micatro/mods/pokermon/data.js'; for (const m of read(f).matchAll(/"c_poke_[a-z_0-9]+":\{"name":"([^"]+)"/g)) if (!/Energy|Wish|Nightmare|Obituary|Revenant|Transformation/.test(m[1])) add(m[1], f); }
for (const f of ['micatro/mods/nacho/data179.js', 'micatro/mods/pokermonplus/data.js']) { for (const m of read(f).matchAll(/"c_[a-z_0-9]+":\{"name":"([^"]+)"/g)) if (!/Energy/.test(m[1])) add(m[1], f); }
// MicaSurvivor: the classic held items (English from their ids) and the Expedition's items (English from their icons)
{ const f = 'micasurvivor/js/data/items.js'; for (const m of read(f).matchAll(/\{\s*id:\s*'([a-z_]+)',\s*name:/g)) add(title(m[1].replace(/([a-z])([A-Z])/g, '$1 $2')), f); }
{ const f = 'micasurvivor/js/expedition/items.js'; const s = read(f); for (const m of s.matchAll(/icon:\s*'([a-z_]+)'/g)) add(title(m[1]), f); for (const m of s.matchAll(/\['[a-z_]+',\s*'[^']+',\s*'([a-z_]+)'/g)) add(title(m[1]), f); }
// Flatlands, Pair of Pears, the solo run games, Descent
{ const f = 'flatlands/js/items.js'; for (const m of read(f).matchAll(/name:\s*'([^']+)'/g)) add(title(m[1]), f); }
{ const f = 'pairofpears/js/pear.js'; const s = read(f); const at = s.indexOf('export const CHARMS'); if (at >= 0) for (const m of s.slice(at, at + 6000).matchAll(/name:\s*'([^']+ Charm)'/g)) add(m[1], f); }
for (const g of ['marblefall', 'inkwell', 'loaded', 'deepvein']) { const f = g + '/js/engine.js'; if (!fs.existsSync(path.join(ROOT, f))) continue; const s = read(f); const at = s.indexOf('export const CHARMS'); if (at >= 0) for (const m of s.slice(at, at + 8000).matchAll(/name:\s*'([^']+)'/g)) add(m[1], f); }
{ const f = 'descent/js/codex.js'; if (fs.existsSync(path.join(ROOT, f))) for (const m of read(f).matchAll(/\[I,\s*'[^']+',\s*'([^']+)'/g)) add(m[1], f); }
fs.writeFileSync(path.join(HERE, 'item_names.json'), JSON.stringify(out, null, '\t') + '\n');
console.log(Object.keys(out).length + ' item names from ' + new Set(Object.values(out)).size + ' files');
if (process.argv.includes('--free')) {
	const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
	const imp = (p) => import(pathToFileURL(path.join(ROOT, p)).href);
	const R = await imp('pokespire/js/relics.js'), I = await imp('pokespire/js/items.js'), C = await imp('pokespire/js/combat.js');
	const used = new Set([...R.KEY.values(), ...I.ITEMS, ...C.CARD.values()].map((x) => norm(x.name)));
	const theirs = new Set(['spire2_relics.json', 'spire2_map.json', 'spire_relics.json', 'spire_map.json'].flatMap((n) => { const j = JSON.parse(fs.readFileSync(path.join(HERE, n), 'utf8')); return (j.rows || j).map((r) => norm(r[1])); }));
	const bag = read('overworld/bag.js'); const game = [...bag.slice(bag.indexOf('export const ITEMS = {')).matchAll(/^\t[a-z0-9_]+:\s*\{\s*name:\s*'([^']+)'/gm)].map((m) => m[1]);
	const free = (list) => [...new Set(list)].filter((n) => !used.has(norm(n)) && !theirs.has(norm(n)));
	console.log('\noverworld items not used (' + free(game).length + '): ' + free(game).join(' | '));
	const by = {}; for (const n of free(Object.keys(out))) (by[out[n]] = by[out[n]] || []).push(n);
	for (const [f, names] of Object.entries(by)) console.log('\n' + f + ' (' + names.length + '): ' + names.join(' | '));
}
