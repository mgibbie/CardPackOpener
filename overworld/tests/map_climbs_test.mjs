// "climbs" of a map plan (tools/mapkit/climbs.py): a shelf reached only by a climb inside the same map counts as reached,
// a climb that ends in the rock is told, and a plan without the word is checked as ever.
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import { spawnSync } from 'child_process';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');
let pass = 0, fail = 0;
const A = (ok, what, more = '') => { if (ok) pass++; else { fail++; console.log('FAIL', what, more); } };
const python = ['python', 'python3'].find(c => spawnSync(c, ['-B', '-c', 'import PIL, numpy']).status === 0);
if (!python) console.log('(no Python with Pillow and numpy here: the climbs were not tried)');
else {
	const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'climbs-'));
	try {
		const rows = Array.from({ length: 24 }, (_, y) => y < 2 || y > 21 ? 'T'.repeat(24) : 'TT' + '.'.repeat(20) + 'TT');
		for (const y of [10, 11, 12, 13]) rows[y] = '..' + rows[y].slice(2);
		const lay = (name, more) => {
			const out = path.join(tmp, name), f = path.join(out, 'plan.json');
			fs.mkdirSync(out, { recursive: true });
			fs.writeFileSync(f, JSON.stringify({
				name: 'PracticeTrial', kind: 'route', sheet: ['hoenn', 'Petalburg'], plan: rows, exits: [{ side: 'left', from: 10, to: 13 }],
				shelves: [[[9, 5], [9, 11], [17, 11], [17, 5]]], items: [{ x: 14, y: 8, item: 'POTION' }], marks: { top: [12, 8] }, ...more,
			}));
			const o = spawnSync(python, ['-B', path.join(ROOT, 'tools/mapkit'), 'lay', f, out, '--alone'], { encoding: 'utf8', cwd: ROOT, env: process.env });
			return (o.stdout || '') + (o.stderr || '');
		};
		const shut = /item cannot be reached/, spot = /nobody can walk to the spot "top"/;
		const bare = lay('bare', { items: [] }), none = lay('none', {}), empty = lay('empty', { climbs: [] }), good = lay('good', { climbs: [[12, 14, 12, 9]] });
		const rock = lay('rock', { climbs: [[12, 14, 12, 11]] }), off = lay('off', { climbs: [[12, 14, 99, 9]] }), odd = lay('odd', { climbs: [[12, 14]] }), twice = lay('twice', { climbs: [[12, 14, 12, 9], [12, 14, 13, 9]] });
		A(shut.test(none) && spot.test(bare), 'without a climb nobody reaches the shelf', none + bare);
		A(/FAIL: 0/.test(lay('spot', { items: [], climbs: [[12, 14, 12, 9]] })), 'with it a spot up there is reached on its own');
		A(none.replaceAll(path.join(tmp, 'none'), '') === empty.replaceAll(path.join(tmp, 'empty'), ''), 'an empty list changes nothing', empty);
		A(!shut.test(good) && !spot.test(good) && !/the climb/.test(good) && /FAIL: 0/.test(good), 'with the climb the item and the spot on the shelf are reached', good);
		A(/the climb \[12, 14, 12, 11\] ends at 12,11, where nobody can stand/.test(rock) && shut.test(rock), 'a climb that ends in the rock is told and opens nothing', rock);
		A(/where nobody can stand/.test(off) && shut.test(off), 'so is one that ends beside the map', off);
		A(/a climb is written \[x, y, x, y\]/.test(odd), 'and one with two numbers', odd);
		A(/two climbs or warps begin at 12,14/.test(twice), 'and two from one tile', twice);
	} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
