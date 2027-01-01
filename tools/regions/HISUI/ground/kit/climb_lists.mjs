// Writes the squares of the 15 ROCK CLIMB faces into the built maps of HISUI. The kit (`region --maps`) does not, and without the
// list the game answers "You can't use ROCK CLIMB here".  Run it after every build, before a walk and before an upload:
//
//   node tools/regions/HISUI/ground/kit/climb_lists.mjs FOLDER_OF_MAPS [--check]       (from the root; --check writes nothing)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const G = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), read = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const [dir] = process.argv.slice(2).filter(a => !a.startsWith('--')), check = process.argv.includes('--check');
if (!dir) { console.error('which folder of maps?'); process.exit(2); }
const maps = read(path.join(G, 'atlas.json')).maps, lists = {};
let bad = 0;
for (const l of read(path.join(G, 'chokes.json')).links.filter(l => l.kind === 'climb')) {
	const [name, foot] = l.from.split(' '), top = l.to.split(' ')[1], m = maps.find(m => m.name === 'Hisui' + name);
	const { spots } = read(path.join(G, 'layouts', m.layout + '.spots.json')), a = spots[foot], b = spots[top];
	if (!a || !b || a[0] !== b[0]) { bad++; console.log('FAIL', name, foot, a, top, b, 'not one above the other'); continue; }
	for (let y = Math.max(a[1], b[1]) - 1; y > Math.min(a[1], b[1]); y--) (lists[m.name] ||= []).push([a[0], y]);
}
for (const [name, climb] of Object.entries(lists)) {
	const file = fs.readdirSync(dir).map(f => path.join(dir, f)).find(f => [name + '_map.json', name + '.json'].includes(path.basename(f)));
	if (!file) { bad++; console.log('FAIL', name, 'has no map in', dir); continue; }
	const d = read(file), same = JSON.stringify(d.climb) === JSON.stringify(climb);
	if (check && !same) { bad++; console.log('FAIL', name, 'has', JSON.stringify(d.climb), 'and needs', JSON.stringify(climb)); }
	if (!check && !same) fs.writeFileSync(file, JSON.stringify({ ...d, climb }));
}
console.log(Object.keys(lists).length, 'maps with a face to climb,', bad, 'faults');
process.exit(bad ? 1 : 0);
