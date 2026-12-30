// choke_points_lib.mjs — what choke_points_sinnoh_test.mjs and choke_points_johkanto_test.mjs share: a region walked tile by
// tile (tools/audit_tile_reach.mjs) with N of its own badges, the HMs they allow, its story and the live guards of blockers.js.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { RULES, behaviorAt, flood, heightAt, loadMap, walkable } from '../../tools/audit_tile_reach.mjs';
import * as Badges from '../badges.js';
import { BLOCKERS, Blockers, GYM_LINE, blockerRegion, condMet, refusal } from '../blockers.js';
import { GYMS } from '../quest.js';

const HERE = path.dirname(fileURLToPath(import.meta.url)), DATA = path.join(HERE, '../data');
const CUT = JSON.parse(fs.readFileSync(path.join(HERE, '../cut_blocks.json'), 'utf8')).maps || {};
export const count = { pass: 0, fail: 0 };
export const A = (c, m, extra) => { if (c) { count.pass++; console.log('ok  - ' + m); } else { count.fail++; console.log('FAIL: ' + m + (extra ? '  ' + extra : '')); } };
export const done = () => { console.log(`\n${count.pass} passed, ${count.fail} failed`); process.exit(count.fail ? 1 : 0); };

// n badges of the region, and every one of the others: whoever is here has won them, and only this region's guards are asked
export const setBadges = (region, n) => { Badges._reset(); for (const [r, l] of Object.entries(Badges.BADGES)) for (const b of r === region ? l.slice(0, n) : l) Badges.earn(r, b.id); };
export const wet = (m, x, y) => { const b = behaviorAt(m, x, y); return b === 0x16 || b === 0x17 ? heightAt(m, x, y) === 1 : (b >= 0x10 && b <= 0x19) || (b >= 0x50 && b <= 0x53); };

// What the story itself holds shut, until which badge: [badges, map, tiles, what stands there]. This proves it is still in the data
export function storyStands(story) {
	const big = o => /_GFX_BIG_/.test(o.graphics_id || '') ? 1 : 0;   // a 2x2 body (npcs.js occupies)
	for (const [, id, tiles, who] of story) {
		const m = loadMap(id).map, all = [...m.object_events || [], ...m.coord_events || []];
		A(tiles.every(([x, y]) => all.some(o => who.test(o.script) && [0, big(o)].includes(x - o.x) && [0, big(o)].includes(y - o.y))), `${id.replace(/^MAP_(SINNOH_)?/, '')}: the story still shuts its ${tiles.length} tiles`);
	}
}
// the cells that are solid with n badges, with the story (or without: null)
export function shutFor(region, n, story) {
	const can = hm => n >= Badges.hmReq(region, hm), byMap = new Map();
	const of = m => {
		let s = byMap.get(m.id);
		if (s) return s;
		byMap.set(m.id, s = new Set());
		for (const o of m.map.object_events || []) {
			const g = String(o.graphics_id || '');
			if (/BREAKABLE_ROCK|ROCK_SMASH/.test(g) ? !can('rocksmash') : /CUTTABLE_TREE|CUT_TREE/.test(g) ? !can('cut') : /BOULDER/.test(g) && !can('strength')) s.add(o.x + ',' + o.y);
		}
		if (!can('cut')) for (const [x, y] of CUT[m.id] || []) s.add(x + ',' + y);
		if (!can('rockclimb')) for (const [x, y] of m.map.climb || []) s.add(x + ',' + y);
		for (const [until, id, tiles] of story || []) if (n < until && m.id === id) for (const [x, y] of tiles) s.add(x + ',' + y);
		return s;
	};
	return (m, x, y) => of(m).has(x + ',' + y) || (!can('surf') && wet(m, x, y) && !m.warps.some(w => w.x === x && w.y === y));
}
// the live guards, asked as the engine asks them: you stand on `a`, may you step to `b`?
export function guards() {
	const byMap = new Map();
	return (a, b) => {
		let g = byMap.get(a[0].id), [, x, y] = b, over = null;
		if (a[0] !== b[0]) {
			// over the edge the engine asks for the tile beyond it (a door asks nobody)
			const { width: w, height: h } = a[0].layout;
			if (!BLOCKERS[b[0].id] || a[0].warps.some(q => q.x === a[1] && q.y === a[2])) return true;
			[x, y] = [[-1, 0], [1, 0], [0, -1], [0, 1]].map(([dx, dy]) => [a[1] + dx, a[2] + dy]).find(([x, y]) => (x < 0 && b[1] === b[0].layout.width - 1) || (x >= w && b[1] === 0) || (y < 0 && b[2] === b[0].layout.height - 1) || (y >= h && b[2] === 0)) || [];
			if (x == null) return true;
			over = { conn: { map: b[0].map }, lx: b[1], ly: b[2] };
		}
		if (!g) { byMap.set(a[0].id, g = new Blockers({ current: { map: a[0].map, layout: a[0].layout }, connectionAt: () => g.over })); g.loadForMap(); }
		if (!g.list.length && !over) return true;
		g.over = over; g.player = { tx: a[1], ty: a[2] };
		return !g.blocks(x, y);
	};
}
const falls = (region, n, a, b) => n < Badges.hmReq(region, 'waterfall') && behaviorAt(b[0], b[1], b[2]) === 0x13 && a[0] === b[0] && b[2] <= a[2];

// every map (and its tiles) a player with n badges walks to from `home`
export function reach(region, home, n, story, maps) {
	setBadges(region, n);
	const may = guards();
	RULES.shut = shutFor(region, n, story); RULES.step = (a, b) => !falls(region, n, a, b) && may(a, b);
	return flood(...home, { maps });
}
// The way home: every step a save could ever have taken with these HMs, no guard and no story in the way, turned round.
// { before: the tiles that led home without the guards, lost: those that no longer do }
export function lostHomes(region, home, n, maps) {
	setBadges(region, n);
	const may = guards(), ids = new Map(), at = [], back = [];
	const idOf = s => { const k = `${s[0].id}:${s[1]},${s[2]},${s[3]}`; let i = ids.get(k); if (i == null) { ids.set(k, i = at.length); at.push(k); back.push([]); } return i; };
	RULES.shut = shutFor(region, n, null);
	RULES.step = (a, b) => { if (falls(region, n, a, b)) return false; const i = idOf(a), j = idOf(b); back[j].push(may(a, b) ? i : ~i); return true; };
	flood(...home, { maps });
	const led = guarded => { const got = new Set(), q = at.map((k, i) => i).filter(i => at[i].startsWith(`${home[0]}:${home[1]},${home[2]},`)); for (const i of q) got.add(i); while (q.length) for (const e of back[q.pop()]) { const i = e < 0 ? ~e : e; if (e < 0 && guarded || got.has(i)) continue; got.add(i); q.push(i); } return got; };
	const before = led(false), now = led(true);
	return { before: before.size, lost: [...before].filter(i => !now.has(i)).map(i => at[i]) };
}
// with any set of the region's badges, in whatever order a save won them, no guard who still stands sends you to a gym you have won
export function guardsTruthful(region) {
	const badges = Badges.list(region), line = GYM_LINE[region] || GYMS[region].map((g, i) => [g.leader, g.town, badges[i].id]);
	const list = Object.values(BLOCKERS).flat().filter(b => b.out && blockerRegion(b) === region), wrong = [];
	A(line.length === 8 && line.every(([, , id]) => badges.some(b => b.id === id)), `${region}: the guards know its 8 gyms`);
	for (let set = 0; set < 256; set++) {
		setBadges(region, 0);
		const won = line.filter((g, i) => set >> i & 1);
		for (const [, , id] of won) Badges.earn(region, id);
		for (const b of list) {
			if (condMet(b.cond)) continue;
			// (the gym he sends you to is the last he names: "KOGA is a tricky one... Go and see ERIKA first")
			const said = refusal(b), at = ([who, , id]) => Math.max(said.lastIndexOf(who), said.lastIndexOf(badges.find(q => q.id === id).name.toUpperCase()));
			const to = line.reduce((a, g) => at(g) > at(a) ? g : a), old = at(to) < 0 || won.includes(to);
			if (old || /[-–—]/.test(said) && !/[-–—]/.test(b.msg)) wrong.push(`${won.map(g => g[0]).join('+')} | ${said}`);
		}
	}
	A(list.length > 0 && !wrong.length, `${region}: whatever badges a save holds, none of the ${list.length} guards sends it to a gym it has won`, `${wrong.length} do: ${wrong[0]}`);
}
// the guards themselves: on open floor, one to be seen on every tile, facing you, in our own short words
export function guardsStand(region, prefix, n) {
	setBadges(region, 0);
	const list = Object.entries(BLOCKERS).filter(([id]) => id.startsWith(prefix)).flatMap(([id, l]) => l.map(b => [id, b]));
	A(list.length === n, `${n} guards stand in ${region}`, String(list.length));
	RULES.shut = RULES.step = null;
	for (const [id, b] of list) {
		const m = loadMap(id), tiles = b.solid || [[b.tx, b.ty]], pics = b.sprites || [];
		A(tiles.every(([x, y]) => walkable(m, x, y) && !m.warps.some(w => w.x === x && w.y === y)), `${b.id}: stands on open floor, not on a door`);
		A(tiles.every(([x, y]) => pics.some(s => (s.tx === x && s.ty === y) || s.patrol === (wet(m, x, y) ? 'water' : 'land'))), `${b.id}: somebody is to be seen on each of its ${tiles.length} tiles`);
		A(pics.every(s => fs.existsSync(path.join(DATA, 'people', s.img + '.png'))), `${b.id}: the game has the pictures`);
		A(!!b.out && /^[A-Z ]+: /.test(b.msg) && !/[-–—]/.test(b.msg), `${b.id}: says who speaks, without dashes, and lets you come home`);
		const still = (m.map.object_events || []).filter(o => tiles.some(([x, y]) => +o.x === x && +o.y === y));
		A(!still.length, `${b.id}: nobody else stands there`, still.map(o => o.script).join());
	}
}
