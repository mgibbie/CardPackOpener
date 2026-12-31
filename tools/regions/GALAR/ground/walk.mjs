#!/usr/bin/env node
// walk.mjs: the whole of Galar walked, step by step of its story (chokes.json), by the rules of tools/regions/flood.mjs. It knows two
// things more, which only Galar has: trains (a story link goes from its platform to the other once its step is done, never while it is
// played), and necks that open and shut again (`again`: shut from the step after that one until their own is done).
//   node tools/regions/GALAR/ground/walk.mjs            every step: its goal can be reached, what lies beyond cannot
//   node tools/regions/GALAR/ground/walk.mjs --each     also each tile of a neck: does it shut something by itself?  (a minute or more)
//   node tools/regions/GALAR/ground/walk.mjs --why N    the way to each place beyond step N while it is played
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadGround } from '../../flood.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const sum = f => f.tiles.reduce((a, b) => a + b, 0);

export function loadWalk(dir = HERE) {
	const g = loadGround('GALAR', dir), S = g.story, N = S.steps.length, nameOf = c => g.tileName(c).split(' ')[0];
	const cells = (n, spot) => {
		const { spots, areas } = g.map(n).L, r = areas[spot], out = spots[spot] ? [g.cell(g.map(n), ...spots[spot])] : [];
		if (r) for (let y = r[1]; y <= r[3]; y++) for (let x = r[0]; x <= r[2]; x++) out.push(g.cell(g.map(n), x, y));
		return out;
	};
	for (const s of g.steps) s.fill = s.fill.filter(c => (s.necks || []).some(k => k.map === nameOf(c)));          // a room two steps share counts only where the story says so
	const again = S.steps.flatMap((s, i) => (s.necks || []).filter(k => k.again).map(k => ({ ...k, id: s.id, n: i + 1, since: S.steps.findIndex(o => o.id === k.again) + 1, cells: cells(k.map, k.spot) })));
	const end = e => { const [n, mark] = e.split(' '), m = g.map(n), p = m.L.spots[mark] || m.L.doors[mark]?.at[0]; return p && [m, ...p]; };
	const abroad = e => /^[A-Z]+( |$)/.test(e);          // another region is written in capitals
	const lines = S.links.filter(l => !abroad(l.from) && !abroad(l.to)).map(l => ({ ...l, a: end(l.from), b: end(l.to) }));
	const world = (n, open = []) => {
		const w = g.world(n), links = new Map(), add = (p, q) => links.set(g.cell(...p), [...(links.get(g.cell(...p)) || []), q]);
		for (const l of lines) if (l.open < n && l.a && l.b) { add(l.a, l.b); add(l.b, l.a); }
		for (const k of again) if (n > k.since && n <= k.n) k.cells.forEach(c => w.shut.add(c));
		open.forEach(c => w.shut.delete(c));
		return { ...w, links };
	};
	const flood = (n, open, more) => g.flood(world(n, open), g.start(), more);

	/** the steps, and what is wrong in words. `each`: also which single tiles of a neck shut nothing by themselves (slow) */
	function check(each = false) {
		const bad = g.groundFaults.filter(f => !/is no step/.test(f)), rows = [], at = [];
		for (const l of lines) if (!l.a || !l.b) bad.push(`${l.from} - ${l.to}: no mark`);
		for (let n = 1; n <= N + 1; n++) at[n] = flood(n);
		for (const m of g.maps) {
			const n = at.findIndex((f, i) => i && g.got(f, m.name)) - 1, want = S.opens[g.short(m)] ?? 0;
			if (n < 0) bad.push(`${g.short(m)} is never reached`); else if (n !== want) bad.push(`${g.short(m)} opens after step ${n}, not ${want}`);
		}
		for (const s of g.steps) {
			const mates = again.filter(k => k.id === s.id).flatMap(k => k.cells), shut = each && s.fill.length ? sum(flood(s.n, mates)) : 0;
			const idle = (each ? s.fill : []).filter(c => sum(flood(s.n, [c, ...mates])) - shut < 3).map(g.tileName);
			for (const p of s.goal || []) if (!g.got(at[s.n], p, true)) bad.push(`step ${s.n} ${s.id}: its goal cannot be reached: ${p}`);
			for (const p of s.beyond || []) { if (g.got(at[s.n], p)) bad.push(`step ${s.n} ${s.id}: there is a way round to ${p}`); if (!g.got(at[s.n + 1], p)) bad.push(`step ${s.n} ${s.id}: ${p} is still out of reach when it is done`); }
			rows.push({ n: s.n, id: s.id, fill: s.fill.length, more: sum(at[s.n + 1]) - sum(at[s.n]), idle });
		}
		for (const k of again) if (/^the way/.test(k.at)) { const to = k.at.match(/Galar(\w+)/)?.[1] || k.map; for (let n = k.since + 1; n <= k.n; n++) if (g.got(at[n], to)) bad.push(`${k.spot}: a way round to ${to} while step ${n} is played`); }
		return { rows, bad };
	}
	return { ...g, flood, check };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	const g = loadWalk(), why = +(process.argv[process.argv.indexOf('--why') + 1] || 0);
	if (process.argv.includes('--why')) {
		const f = g.flood(why, [], { trace: true });
		for (const b of g.steps[why - 1].beyond || []) console.log(g.got(f, b) ? `the way to ${b}${g.roadTo(f, b)}` : `${b} is out of reach`);
	} else {
		const { rows, bad } = g.check(process.argv.includes('--each'));
		for (const s of rows) console.log(`${String(s.n).padStart(2)} ${s.id.padEnd(16)} ${s.fill} tiles, ${s.more} more to walk on when it is done${s.idle.length ? '; shut nothing alone: ' + s.idle.join(' ') : ''}`);
		for (const b of bad) console.log('FAIL: ' + b);
		console.log(`${g.maps.length} maps, ${rows.length} steps, ${bad.length} faults`);
		process.exitCode = bad.length ? 1 : 0;
	}
}
