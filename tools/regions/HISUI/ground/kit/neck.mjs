#!/usr/bin/env node
// kit/neck.mjs: ../neck.mjs without its one false alarm. Same arguments, same FLOOD.
//
//   node tools/regions/HISUI/ground/kit/neck.mjs [maps]
//
// Where a river runs beside the road that a choke shuts, ../neck.mjs wants the river open too as soon as the step is done. But nobody swims
// before BASCULEGION (the step SURF in chokes.json), so the river is rightly shut until then. Such a line is told here as "wait", not as FAIL.
// It is dropped only when every way it names is a river and the step is earlier than the ride; all else is passed on as it is.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const WET = JSON.parse(fs.readFileSync(new URL('../chokes.json', import.meta.url), 'utf8')).moves.SURF;
const r = spawnSync(process.execPath, [fileURLToPath(new URL('../neck.mjs', import.meta.url)), ...process.argv.slice(2)], { encoding: 'utf8', maxBuffer: 1 << 26 });
process.stderr.write(r.stderr || '');
let waits = 0, bad = null;
for (const line of r.stdout.trimEnd().split('\n')) {
	const m = /^FAIL (\S+): step (\d+) is done and (.+) cannot be reached$/.exec(line);
	if (m && +m[2] < WET && m[3].split(', ').every(w => / \(the river (up|down|left|right)\)$/.test(w))) { waits++; console.log(`wait ${m[1]}: ${m[3]} opens with the ride of step ${WET}, not with step ${m[2]}`); continue; }
	const end = /^(\d+ maps looked at, \d+ to look at, )(\d+) faults$/.exec(line);
	if (end) { bad = +end[2] - waits; console.log(`${end[1]}${bad} faults`); } else console.log(line);
}
process.exitCode = bad === 0 ? 0 : 1;          // no last line at all means ../neck.mjs broke off
