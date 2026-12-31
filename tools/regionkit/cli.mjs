#!/usr/bin/env node
// cli.mjs: node tools/regionkit/cli.mjs <region folder> [Place ...] [--out DIR | --write | --check | --release]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { compile } from './compile.mjs';
import { describe, spots, words } from './describe.mjs';
import { writeOut, writeReal } from './merge.mjs';
import { norm } from './names.mjs';
import { Refusal, Report } from './read.mjs';

const HELP = `node tools/regionkit/cli.mjs <region folder> [Place ...]   into a temp folder, and print where
   --out DIR   there instead            --write     into overworld/data and the shared tables
   --check     write nothing            --release   --check, and refuse every todo and every stand-in
   --data DIR  the engine's data        --engine DIR  the engine
   --assume a,b  as if the engine had these parts (see features.mjs)
   --mine      read only the places you name; every other counts as not written yet
   --more DIR,DIR  look here too for tilesets, layouts and people that the game does not have yet
 describe <region folder> <Place>       what is there, in words
 spots <LAYOUT_ID> [region folder]      the named spots and a letter map
 words <list> [some letters]            what there is: pictures music sounds classes items moves species abilities layouts`;

export async function main(argv, say = console.log) {
	const o = {}, rest = [];
	for (let i = 0; i < argv.length; i++) {
		const a = argv[i];
		if (['--out', '--data', '--engine', '--assume', '--more'].includes(a)) { o[a.slice(2)] = argv[++i]; if (!o[a.slice(2)]) { say(`${a} needs a word after it`); return 1; } }
		else if (['--write', '--check', '--release', '--mine', '--help'].includes(a)) o[a.slice(2)] = true;
		else if (a.startsWith('--')) { say(`no option ${a}\n${HELP}`); return 1; } else rest.push(a);
	}
	if (o.help || !rest.length) { say(HELP); return o.help ? 0 : 1; }
	if (o.assume) o.assume = o.assume.split(',').filter(Boolean);
	if (o.more) o.more = o.more.split(',').filter(Boolean);
	if (rest[0] === 'spots') { say(spots(rest[1], rest[2], o)); return 0; }
	if (rest[0] === 'words') { const l = await words(rest[1], rest.slice(2).join(' '), o); say(l.text); return l.ok ? 0 : 1; }
	const args = rest[0] === 'describe' ? rest.slice(1) : rest, [dir, ...names] = args;
	if (o.mine) { if (o.write || o.release || !names.length) { say('--mine is for a look at the places you name; it goes neither with --write nor with --release'); return 1; } o.mine = names; }
	const built = await compile(dir, o), { report, ctx } = built;
	const bad = names.filter(n => ctx.region && !ctx.region.places.some(p => norm(p.name) === norm(n)));
	for (const b of bad) report.err({ file: 'the command', line: 0 }, 'W6', `no place "${b}"`);
	for (const [head, list] of [['', report.errors], ['still to do:\n', report.todos], ['warnings:\n', report.warnings]]) if (list.length) say(head + report.print(list));
	if (report.errors.length) { say(`\n${report.errors.length} refused. Nothing was written.`); return 1; }
	if (rest[0] === 'describe') { for (const n of names.length ? names : ctx.region.places.map(p => p.name)) say(describe(ctx, n)); return 0; }
	const only = names.map(n => ctx.region.places.find(p => norm(p.name) === norm(n)).name);
	if (o.check || o.release) { say(`${ctx.units.length} maps, ${ctx.trainers.length} trainers, ${ctx.scenes.length} scenes: all good.`); return 0; }
	try {
		if (o.write) { const f = writeReal(built, only); say(`${f.length} files written into the game.`); return 0; }
		const out = path.resolve(o.out || fs.mkdtempSync(path.join(os.tmpdir(), 'regionkit-')));
		say(`${writeOut(built, out, only).length} files in ${out}`); return 0;
	} catch (e) { if (!(e instanceof Refusal)) throw e; say(Report.line({ file: e.at.file, line: e.at.line, code: e.code, msg: e.message })); return 1; }
}
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'))) process.exitCode = await main(process.argv.slice(2));
