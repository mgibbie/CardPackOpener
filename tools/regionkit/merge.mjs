// merge.mjs: our rows into the shared tables, and nothing of anybody else's touched. Every table is proven before one file moves.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { norm } from './names.mjs';
import { OLD_REGIONS } from './region.mjs';
import { namesOf, regionFile, rowsOf } from './rows.mjs';
import { Refusal } from './read.mjs';

const no = (code, msg) => { throw new Refusal({ file: 'the shared tables', line: 0 }, code, msg); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** names.json: every name that was ever written into the game. Null before the first time. */
export function ledgerOf(dir) { const f = path.join(dir, 'names.json'); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null; }

/** Which keys of a table are ours by their name, and which of those we have written before. */
function owner(table, R, Rs, led) {
	const maps = led?.maps || {}, stems = new Set(Object.values(maps));
	if (table === 'data/scripts/_index.json') return { mine: s => stems.has(s), known: () => true };
	if (table === 'data/trainer_teams.json') return { mine: s => s.startsWith(`${R}_`), known: s => !!led?.trainers?.includes(`TRAINER_${s}`) };
	if (table === 'map_regions.json') return { mine: s => s === R, known: () => !!led };
	if (table === 'trades') return { mine: s => s.startsWith(`${R}_`), known: s => !!led?.trades?.includes(s) };
	if (table === 'npcs') return { mine: s => s.startsWith(Rs) && s.includes(':'), known: s => stems.has(s.split(':')[0]) };
	return { mine: s => s.startsWith(`MAP_${R}_`), known: s => !!maps[s] };
}
/** The new text of one table. `old`: its text now. */
export function mergeText(table, old, ours, R, Rs, led) {
	const had = JSON.parse(old), indent = (/^[[{]\r?\n([ \t]+)/.exec(old) || [])[1], tail = /\r?\n$/.exec(old)?.[0] || '';
	const text = v => JSON.stringify(v, null, indent) + tail;
	const one = (name, h, o) => {
		const own = owner(name, R, Rs, led), out = {};
		for (const [key, v] of Object.entries(h)) { if (!own.mine(key)) { out[key] = v; continue; } if (!own.known(key)) no('R2', `not ours: ${key} in ${table}`); }
		for (const [key, v] of Object.entries(o)) { if (!own.mine(key)) no('R2', `not ours: ${key} in ${table}`); out[key] = v; }
		return out;
	};
	let now;
	if (Array.isArray(had)) {
		const own = owner(table, R, Rs, led), rest = had.filter(s => !own.mine(s)), clash = ours.find(s => rest.includes(s));
		if (clash) no('R2', `not ours: ${clash} in ${table}`);
		const sorted = rest.every((s, i) => !i || rest[i - 1] <= s); now = [...rest, ...ours]; if (sorted) now.sort();
	} else if (table === 'trades.json') now = { ...had, trades: one('trades', had.trades, ours.trades), npcs: one('npcs', had.npcs, ours.npcs) };
	else now = one(table, had, ours);
	const out = text(now); prove(table, old, out, ours, R, Rs, led); return out;
}
/** Reads the new text again: every row that is not ours stands there as before, in the same order. */
export function prove(table, old, out, ours, R, Rs, led) {
	const a = JSON.parse(old), b = JSON.parse(out);
	const rows = (name, h, n, o) => {
		const own = owner(name, R, Rs, led), x = Object.keys(h).filter(key => !own.mine(key)), y = Object.keys(n).filter(key => !own.mine(key));
		for (let i = 0; i < Math.max(x.length, y.length); i++) if (x[i] !== y[i] || !same(h[x[i]], n[y[i]])) no('R3', `merging ${table} would change ${x[i] || y[i]}`);
		for (const key in o) if (!same(o[key], n[key])) no('R3', `merging ${table} would lose ${key}`);
	};
	if (Array.isArray(a)) {
		const own = owner(table, R, Rs, led), mine = new Set(ours), x = a.filter(s => !own.mine(s)), y = b.filter(s => !mine.has(s));
		if (!same(x, y)) no('R3', `merging ${table} would change ${x.find((s, i) => s !== y[i]) || y.at(-1)}`);
	} else if (table === 'trades.json') { rows('trades', a.trades, b.trades, ours.trades); rows('npcs', a.npcs, b.npcs, ours.npcs); for (const key in a) if (!['trades', 'npcs'].includes(key) && !same(a[key], b[key])) no('R3', `merging ${table} would change ${key}`); }
	else rows(table, a, b, ours);
}

/** Where a file of the engine lies: `data/x` in the data folder, the rest beside the code. */
const real = (ctx, rel) => (rel.startsWith('data/') ? path.join(ctx.dataDir, rel.slice(5)) : path.join(ctx.engineDir, rel));

/** What we wrote before for places that are not written now stays in the tables: their files are still the old ones. */
function widen(rel, old, ours, units, R, Rs, led) {
	const had = JSON.parse(old), ids = new Set(units.map(u => u.mapId)), stems = new Set(units.map(u => u.stem));
	if (Array.isArray(had)) { const own = owner(rel, R, Rs, led); return [...new Set([...ours, ...had.filter(s => own.mine(s))])].sort(); }
	const rows = (name, h, o) => {
		const own = owner(name, R, Rs, led), out = { ...o };
		for (const [key, v] of Object.entries(h)) if (!(key in out) && own.mine(key) && own.known(key) && !ids.has(key) && !stems.has(key.split(':')[0])) out[key] = v;
		return out;
	};
	if (rel === 'trades.json') return { trades: rows('trades', had.trades, ours.trades), npcs: rows('npcs', had.npcs, ours.npcs) };
	if (rel === 'map_regions.json') return { [R]: [...ours[R], ...(led && had[R] || []).filter(m => !ids.has(m.id))].sort((a, b) => (a.id < b.id ? -1 : 1)) };
	return rows(rel, had, ours);
}
/** The places to write now, and those the game has from before. A way may lead to no other. */
function chosen(ctx, only, led) {
	if (!only?.length) return { units: ctx.units, all: true };
	const odd = only.find(n => !ctx.places.has(norm(n))); if (odd) no('W6', `no place "${odd}"`);
	const units = ctx.units.filter(u => only.some(n => norm(n) === norm(u.place))), now = new Set(units), missing = new Set(), stale = new Set();
	const ways = m => JSON.stringify([m.warp_events, m.connections]);
	for (const u of ctx.units) {
		if (now.has(u) || !units.some(w => JSON.stringify([w.map.warp_events, w.map.connections]).includes(`"${u.mapId}"`) || JSON.stringify([u.map.warp_events, u.map.connections]).includes(`"${w.mapId}"`) || Object.values(w.scriptFile).some(l => Array.isArray(l) && l.some(o => o.map === u.mapId)))) continue;
		const f = real(ctx, `data/maps/${u.stem}_map.json`);
		if (!led?.maps?.[u.mapId] || !fs.existsSync(f)) missing.add(u.place); else if (ways(JSON.parse(fs.readFileSync(f, 'utf8'))) !== ways(u.map)) stale.add(u.place);
	}
	if (missing.size) no('R8', `${[...now].map(u => u.place)[0]} leads to places the game has not got yet; write them too: ${[...missing].join(', ')}`);
	if (stale.size) no('R8', `the ways of ${[...stale].join(', ')} have changed as well; write them too`);
	return { units, all: false };
}
/** Everything to write: Map(rel -> text). The tables are read here, whole. */
export function plan(built, only) {
	const { ctx } = built, led = ledgerOf(ctx.dir), R = ctx.R, Rs = ctx.region.stem, out = new Map(), read = new Map();
	const { units, all } = chosen(ctx, only, led), wanted = all ? null : new Set(units.map(u => u.stem)), theirs = all ? built.rows : rowsOf(ctx, units);
	const there = ctx.units.filter(u => all || units.includes(u) || led?.maps?.[u.mapId]);
	const lays = new Set(units.flatMap(u => [u.layoutId, ...(u.usesLayouts || [])]));
	for (const [rel, text] of built.files) {
		if (rel === 'region.json') { out.set(rel, all ? text : regionFile(ctx, there)); continue; }
		const name = path.basename(rel, '.json').replace(/_map$/, ''), lay = rel.startsWith('data/layouts/');
		if (wanted && !(lay ? lays.has(name) : wanted.has(name))) continue;
		const f = real(ctx, rel), known = lay ? led?.layouts?.includes(name) : Object.values(led?.maps || {}).includes(name);
		if (!known && fs.existsSync(f)) no('R2', `not ours: the file ${rel} is there already`);
		out.set(rel, text);
	}
	for (const [rel, ours] of Object.entries(theirs)) {
		const old = fs.readFileSync(real(ctx, rel), 'utf8'); read.set(rel, old);
		out.set(rel, mergeText(rel, old, all ? ours : widen(rel, old, ours, units, R, Rs, led), R, Rs, led));
	}
	return { out, read, names: all ? ctx.names : namesOf(ctx, units) };
}
/** The true place of a folder, also of one that is not there yet; links followed. */
function truly(dir) {
	const rest = []; let d = path.resolve(dir);
	while (!fs.existsSync(d) && path.dirname(d) !== d) { rest.unshift(path.basename(d)); d = path.dirname(d); }
	return path.join(fs.realpathSync(d), ...rest).toLowerCase();
}
/** Into a folder of its own that looks like overworld/: a server can lay it over the real one. */
export function writeOut(built, dir, only) {
	const to = truly(dir) + path.sep;
	for (const d of [built.ctx.engineDir, built.ctx.dataDir]) if (to.startsWith(truly(d) + path.sep)) no('R4', '--out names the game\'s own folder; give a folder of its own, or use --write');
	const { out } = plan(built, only);
	for (const [rel, text] of out) { const f = path.join(dir, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); }
	return [...out.keys()];
}
export function mayWrite(ctx) {
	const kit = path.dirname(fileURLToPath(import.meta.url)) + path.sep;
	if (ctx.region.sample || (ctx.dir + path.sep).toLowerCase().startsWith(kit.toLowerCase())) no('R4', 'this is a sample; a sample cannot be written into the game');
	if (OLD_REGIONS.includes(ctx.R)) no('R4', `${ctx.R} was not made with this kit and cannot be written by it`);
}
/** Into the game: beside the old files first, then all renamed, unless somebody else wrote meanwhile. */
export function writeReal(built, only) {
	const { ctx } = built; mayWrite(ctx);
	for (let round = 0; round < 5; round++) {
		const { out, read, names } = plan(built, only), tmp = [];
		const clean = () => { for (const [t] of tmp) fs.rmSync(t, { force: true }); };
		try {
			for (const [rel, text] of out) {
				if (rel === 'region.json') continue;
				const f = real(ctx, rel); fs.writeFileSync(`${f}.kit-tmp`, text); tmp.push([`${f}.kit-tmp`, f]);
			}
			if ([...read].some(([rel, old]) => fs.readFileSync(real(ctx, rel), 'utf8') !== old)) { clean(); continue; }
			// the ledger first: a name is known from the moment it may be in a save
			fs.writeFileSync(path.join(ctx.dir, 'names.json'), JSON.stringify(joined(ledgerOf(ctx.dir), names), null, '\t') + '\n');
			for (const [t, f] of tmp) fs.renameSync(t, f);
			fs.writeFileSync(path.join(ctx.dir, 'region.json'), out.get('region.json') + '\n');
			return [...out.keys()];
		} catch (e) { clean(); throw e; }
	}
	return no('R3', 'somebody else is writing the tables; try again');
}
/** Old and new names together. A retired name stays known: it is still in saves. */
function joined(a, b) {
	if (!a) return b;
	const out = { ...b }; for (const key of ['flags', 'vars', 'trainers', 'trades', 'layouts']) out[key] = [...new Set([...(a[key] || []), ...b[key]])].sort();
	out.maps = { ...a.maps, ...b.maps }; out.badges = { ...a.badges, ...b.badges }; return out;
}
