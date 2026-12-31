// compile.mjs: a region folder -> its files, or a list of refusals. Writes nothing itself.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { elevCompatible } from '../../overworld/engine.js';
import { check } from './checks.mjs';
import { collect } from './collect.mjs';
import { dryRun } from './dryrun.mjs';
import { emit, warpRows } from './emit.mjs';
import { falls, readFeatures } from './features.mjs';
import { FORMS } from './forms.mjs';
import { Cursor, refuse } from './grammar.mjs';
import { ledgerOf } from './merge.mjs';
import { Namer, norm } from './names.mjs';
import { namesOf, regionFile, rowsOf } from './rows.mjs';
import { Report } from './read.mjs';
import { readRegion } from './region.mjs';
import { openScenes, scenes } from './scene.mjs';
import { speak } from './speak.mjs';
import { readTables } from './tables.mjs';
import { openPlaces } from './units.mjs';
import { WAYS, link } from './ways.mjs';

export const ENGINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../overworld');
const tables = new Map();

/** o: { data, engine, assume[], lack[], release, more[]: folders beside the data folder, mine[]: the only places to read } */
export async function compile(dir, o = {}) {
	const engineDir = path.resolve(o.engine || ENGINE), dataDir = path.resolve(o.data || path.join(engineDir, 'data')), more = (o.more || []).map(d => path.resolve(d)), at = [dataDir, engineDir, ...more].join('|');
	if (!tables.has(at)) tables.set(at, readTables(dataDir, engineDir, more));
	const T = await tables.get(at), rep = new Report(), F = readFeatures(engineDir, o.assume, o.lack);
	const ctx = {
		rep, T, F, dir: path.resolve(dir), engineDir, dataDir, places: new Map(), units: [], trainers: [], teams: {}, scenes: [], events: new Map(), moulds: new Map(), falls: [],
		unwritten: new Set(), opts: { ...o, release: !!o.release }, compat: elevCompatible,
	};
	ctx.hasLayout = id => T.hasLayout(id) || ctx.units.some(u => u.layoutId === id && u.ground) || ownLayout(ctx, id);
	for (const u of F.unknown) rep.err({ file: 'the command', line: 0 }, 'T2', `--assume does not know "${u}"; it knows ${F.names().join(' ')}`);
	const all = f => { for (const u of ctx.units) rep.guard(u.node, () => f(u)); };
	try {
		rep.guard({ file: 'region.txt', line: 1 }, () => readRegion(ctx));
		if (!ctx.region?.name) return done(ctx);
		ctx.R = ctx.region.name; ctx.N = new Namer(ctx.R, ctx.region.stem); ctx.N.renamed = ctx.region.renamed;
		ctx.ledger = ledgerOf(ctx.dir);
		openPlaces(ctx); collect(ctx);
		if (ctx.region.arrive) rep.guard(ctx.region.arrive.node, () => arrive(ctx));
		all(u => { for (const n of u.lines) rep.guard(n, () => line(ctx, u, n)); });
		link(ctx);
		all(u => openScenes(ctx, u)); all(u => speak(ctx, u)); all(u => scenes(ctx, u));
		rep.guard({ file: 'region.txt', line: 1 }, () => warpRows(ctx));
		all(u => emit(ctx, u));
		check(ctx); unused(ctx);
		falls(ctx, ctx.region.node, 'levels', 'every trainer stands at the levels 1 to 6 and every wild list at 1, whoever comes');
		if (!rep.errors.length) dryRun(ctx);
		if (!rep.errors.length && !o.mine) ledger(ctx);
	} catch (e) { if (!rep.errors.length) throw e; }
	return done(ctx);
}
const ownLayout = (ctx, id) => fs.existsSync(path.join(ctx.dir, 'ground', 'layouts', `${id}.json`));

function arrive(ctx) {
	const a = ctx.region.arrive, u = ctx.units.find(x => norm(x.path) === norm(a.place));
	if (!u) { if (ctx.unwritten.has(norm(a.place)) || ctx.rep.errors.length) return; refuse(a.node, 'W6', `no place "${a.place}"`); }
	const [x, y] = u.at(a.node, a.spot); if (!u.ground.open(x, y)) refuse(a.node, 'D9', `you would come out on a closed tile of ${u.path} (${x},${y})`);
	a.at = [x, y]; a.captainAt = u.at(a.node, a.captain);
	ctx.arriveUnit = u;
}
/** Machines the engine knows on their one old map only (ENGINE_NEEDS E13). */
const ONE_MAP = ['cans', 'beams', 'sliding doors', 'gates', 'turning floor', 'cracked floor', 'thin ice', 'dark maze'];
/** The ways that are told more on the lines under them. */
const DEEP = ['switch', 'quiz', 'order', 'lift'];
function line(ctx, u, n) {
	const w = n.toks[0]?.t === 'w' ? n.toks[0].v.toLowerCase() : null, c = new Cursor(n); c.i = 1;
	if (w === 'scene') return;
	const f = w && (Object.hasOwn(FORMS, w) ? FORMS[w] : Object.hasOwn(WAYS, w) ? WAYS[w] : null);
	if (!f) { c.i = 0; const m = c.oneOf(...ONE_MAP); if (m) refuse(n, 'R6', `tied to one map in the engine: ${m}`); if (w === 'double' || w === 'call') refuse(n, 'T4', `"${w}" is not built yet`); refuse(n, 'T2', `I do not know the word "${n.toks[0]?.v}" here`); }
	if (f === WAYS[w] && n.kids.length && !DEEP.includes(w)) ctx.rep.err(n.kids[0], 'T2', `nothing stands under a line "${w} ..."; write it on the line itself`);   // (it would be read by nobody: a door stayed open for that)
	f(ctx, u, c, n);
}
/** Names that went out to players once may not vanish. */
function ledger(ctx) {
	ctx.names = namesOf(ctx, ctx.units);
	const old = ctx.ledger, r = ctx.region, now = nameSet(ctx.names), was = nameSet(old);
	for (const [n, node] of r.retired) {
		if (!was.has(n)) ctx.rep.err(node, 'O6', `${n} was never in the game; there is nothing to retire`);
		else if (now.has(n)) ctx.rep.err(node, 'O6', `${n} is still in use; it cannot be retired`);
	}
	for (const [n, old] of r.renamed) if (!ctx.N.used.has(n)) ctx.rep.err(r.renamedAt.get(n), 'O6', `renamed ${old} -> ${n}: nothing here would be called ${n}`);
	if (!old) return;
	for (const kind of ['flags', 'vars', 'trainers', 'trades']) for (const n of old[kind] || []) {
		if (ctx.names[kind].includes(n) || r.retired.has(n)) continue;
		ctx.rep.err(r.node, 'O6', `${n} was in the game already and is gone now; add to region.txt: retired ${n}, or: renamed ${n} -> NEW_NAME`);
	}
	for (const id of Object.keys(old.maps || {})) if (!ctx.names.maps[id] && !r.retired.has(id)) ctx.rep.err(r.node, 'O6', `${id} was in the game already and is gone now; add to region.txt: retired ${id}, or: renamed ${id} -> NEW_ID`);
}
/** Every name a ledger holds. */
const nameSet = l => new Set(l ? [...l.flags, ...l.vars, ...l.trainers, ...l.trades, ...Object.keys(l.maps), ...Object.keys(l.badges || {})] : []);

/** Words of region.txt that name nothing: a class for a picture nobody has does not do what its writer thinks. */
function unused(ctx) {
	const r = ctx.region; if (ctx.unwritten.size) return;
	for (const [what, list] of [['picture', r.pictures], ['class', r.classes]]) for (const w of list.keys()) if (!r.used.has(`${what} ${w}`)) ctx.rep.warn(r.saidAt.get(`${what} ${w}`), 'O4', `the ${what} "${w}" is given here and nobody uses it`);
}
function done(ctx) {
	const { rep, T } = ctx, rel = ctx.opts.release;
	for (const f of ctx.falls) rep[rel ? 'err' : 'warn'](f.node, 'R5', f.msg);
	if (rel) for (const t of rep.todos) rep.err(t, 'R7', t.msg);
	const ok = !rep.errors.length, files = new Map();
	if (ok) {
		for (const u of ctx.units) {
			files.set(`data/maps/${u.stem}_map.json`, JSON.stringify(u.map));
			files.set(`data/scripts/${u.stem}.json`, JSON.stringify(u.scriptFile));
			files.set(`data/strings/${u.stem}.json`, JSON.stringify(u.stringFile));
			if (u.ground.own) files.set(`data/layouts/${u.layoutId}.json`, fs.readFileSync(u.ground.file, 'utf8'));
			for (const id of u.usesLayouts || []) { const f = T.layoutDirs(ctx.dir).slice(0, -1).map(d => path.join(d, `${id}.json`)).find(p => fs.existsSync(p)); if (f) files.set(`data/layouts/${id}.json`, fs.readFileSync(f, 'utf8')); }
		}
		files.set('region.json', regionFile(ctx, ctx.units));
	}
	return { ok, ctx, report: rep, files, rows: ok ? rowsOf(ctx, ctx.units) : null };
}
