#!/usr/bin/env node
// flood_part.mjs: flood.mjs over the maps of PALDEA that are laid so far, all together, over their borders, doors, ships and climbing faces.
//   node tools/regions/PALDEA/ground/kit/flood_part.mjs [--finds | --why STEP Map] (run it from the worktree)
//   without a word   each laid map and each way out to a map not laid: after which step is it first reached, and what does the story say
//   --finds          after which step each item, hidden item, berry, person and mark is first reached (0: from the start)
//   --why N Map      the way to that map while step N is played, tile by tile
// The walk begins at the story's start. A piece of laid maps that does not hang together with it begins at its own ways in, each from the step on
// which the land beyond it is open: that is told as "begins at".
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const D = path.resolve('tools/regions/PALDEA/ground'), arg = f => process.argv.indexOf(f);
const { loadGround } = await import(pathToFileURL(path.resolve(process.env.FLOOD || 'tools/regions/flood.mjs')));
const json = f => JSON.parse(fs.readFileSync(path.join(D, f), 'utf8')), A = json('atlas.json'), S = json('chokes.json');
const has = m => ['.json', '.spots.json'].every(e => fs.existsSync(path.join(D, 'layouts', m.layout + e)));
const short = n => n.startsWith(S.prefix) ? n.slice(S.prefix.length) : n, by = new Map(A.maps.map(m => [m.id, m])), one = n => A.maps.find(m => short(m.name) === n);
const laid = new Set(A.maps.filter(has).map(m => m.id)), opens = n => S.opens[n] ?? 0, spots = m => json(`layouts/${m.layout}.spots.json`), out = [];
const maps = A.maps.filter(m => laid.has(m.id)).map(m => {
	const L = spots(m), lay = json(`layouts/${m.layout}.json`), name = short(m.name);
	for (const d of m.doors || []) if (!laid.has(d.map)) out.push({ from: name, to: short(by.get(d.map).name), how: 'door ' + d.door, door: true, at: L.doors[d.door]?.at || [] });
	for (const j of m.joins || []) if (!laid.has(j.map)) out.push({ from: name, to: short(by.get(j.map).name), how: 'border ' + j.side, at: Array.from({ length: j.to - j.from + 1 }, (_, i) => ({ up: [j.from + i, 0], down: [j.from + i, lay.height - 1], left: [0, j.from + i], right: [lay.width - 1, j.from + i] })[j.side]) });
	return { ...m, joins: (m.joins || []).filter(j => laid.has(j.map)), doors: (m.doors || []).filter(d => laid.has(d.map)) };
});
// pieces that hang together
const links = S.links.filter(l => [l.from, l.to].every(s => { const m = one(s.split(' ')[0]); return m && laid.has(m.id); })), piece = new Map();
for (const m of maps) if (!piece.has(short(m.name))) for (const q = [m]; q.length;) {
	const n = q.pop(), s = short(n.name); if (piece.has(s)) continue; piece.set(s, short(m.name));
	for (const j of [...n.joins, ...n.doors]) q.push(maps.find(o => o.id === j.map));
	for (const o of maps) if ([...o.joins, ...o.doors].some(j => j.map === n.id)) q.push(o);
	for (const l of links) { const [a, b] = [l.from, l.to].map(x => x.split(' ')[0]); if (a === s) q.push(maps.find(o => short(o.name) === b)); if (b === s) q.push(maps.find(o => short(o.name) === a)); }
}
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'part-'));
try {
	fs.writeFileSync(path.join(dir, 'atlas.json'), JSON.stringify({ ...A, maps }));
	for (const f of ['chokes.json', 'tile_behaviours.json']) fs.copyFileSync(path.join(D, f), path.join(dir, f));
	for (const f of ['layouts', 'plans']) fs.symlinkSync(path.join(D, f), path.join(dir, f), 'junction');
	const g = loadGround('PALDEA', dir), N = S.steps.length, [sm, smark] = S.start.split(' '), home = piece.get(sm);
	const wet = (n, p) => g.water([g.map(n), ...p]), free = (n, p) => g.open([g.map(n), ...p]);
	const begin = n => {
		const l = home ? [[g.map(sm), ...(g.map(sm).L.spots[smark] || g.map(sm).L.doors[smark].at[0])]] : [];
		for (const t of out) if (piece.get(t.from) !== home && Math.max(opens(t.to), opens(t.from)) < n) for (const p of t.at) if (free(t.from, p) || wet(t.from, p) && n > S.moves.SURF) l.push([g.map(t.from), ...p]);
		return l;
	};
	const flood = (n, o) => { const b = begin(n); return b.length ? g.flood(g.world(n), b, o) : { tiles: new Uint8Array(0), parent: new Map() }; };
	const at = []; for (let n = 1; n <= N + 1; n++) at[n] = flood(n);
	const got = (f, s, near) => f.tiles.length > 0 && g.got(f, s, near), first = (s, near) => { const i = at.findIndex((f, k) => k && got(f, s, near)); return i < 0 ? 'NEVER' : i - 1; };
	if (arg('--why') > 0) {
		const n = +process.argv[arg('--why') + 1], m = process.argv[arg('--why') + 2], f = flood(n, { trace: true }); console.log(got(f, m) ? `while step ${n} is played, the way to ${m}:${g.roadTo(f, m)}` : `${m} is out of reach while step ${n} is played`);
	} else if (arg('--finds') > 0) {
		for (const m of g.maps) {
			const row = {}, put = (n, s) => (row[n] ??= []).push(s), name = short(m.name);
			for (const k of ['items', 'hidden', 'berries', 'people', 'trainers']) for (const s of m.plan?.[k] || []) put(first(`${name} ${s.x} ${s.y}`, true), `${s.item || s.who || 'berry'} ${s.x},${s.y}${k === 'hidden' ? ' hidden' : ''}`);
			for (const [s, p] of Object.entries(m.L.spots)) put(first(`${name} ${p[0]} ${p[1]}`, true), `${s} ${p}`);
			for (const [n, l] of Object.entries(row)) console.log(`${name} (opens after ${opens(name)}) ${n === 'NEVER' ? 'NEVER' : 'after ' + n}: ${l.join('; ')}`);
		}
	} else {
		let bad = 0; const say = (is, want, s, soft) => { const ok = is === want; if (!ok && !soft) bad++; console.log(`${ok ? 'ok  ' : soft ? 'look' : 'FAIL'} ${s} after step ${is}, the story says ${want}`); };
		for (const f of g.groundFaults.filter(f => !/is no step/.test(f))) { bad++; console.log('FAIL ' + f); }
		for (const m of maps) { const n = short(m.name); say(first(n), opens(n), `${n}${piece.get(n) === home ? '' : ' (begins at its own ways in)'}`, piece.get(n) !== home); }
		for (const t of out) {
			const n = at.findIndex((f, k) => k && t.at.some(p => got(f, `${t.from} ${p[0]} ${p[1]}`, t.door))), pair = S.shut.find(s => s.between.includes(t.from) && s.between.includes(t.to))?.open ?? 0, neck = Math.max(0, ...S.steps.map((s, i) => (s.necks || []).some(k => k.map === t.from && k.to === t.to) ? i + 1 : 0));   // a neck that stands on this very border shuts it, though the land beyond is open earlier from elsewhere
			const is = n < 0 ? 'NEVER' : n - 1, want = Math.max(opens(t.to), opens(t.from), pair, neck), elsewhere = S.steps[want - 1]?.necks.some(k => k.map !== t.from) || piece.get(t.from) !== home;
			say(is, want, `${t.from}, ${t.how} to ${t.to}`, is !== 'NEVER' && is < want && !S.steps[want - 1]?.necks.some(k => k.map === t.from) && elsewhere);
		}
		console.log(`${maps.length} maps laid in ${new Set(piece.values()).size} pieces, ${out.length} ways to maps not laid, ${bad} faults`); process.exitCode = bad ? 1 : 0;
	}
} finally { for (const l of ['layouts', 'plans']) try { fs.unlinkSync(path.join(dir, l)); } catch { } fs.rmSync(dir, { recursive: true, force: true }); }
