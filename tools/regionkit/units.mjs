// units.mjs: one Unit is one map: a place, a room or a floor. Opens the files and says what each spot means.
import path from 'node:path';
import fs from 'node:fs';
import { Cursor, refuse, walkBlocks } from './grammar.mjs';
import { loadGround } from './ground.mjs';
import { key, norm, stem } from './names.mjs';
import { listFiles, readFile, readText } from './read.mjs';
import { WEATHER } from './tables.mjs';

export const KINDS = { town: 'TOWN', city: 'CITY', route: 'ROUTE', sea: 'OCEAN_ROUTE', cave: 'UNDERGROUND', underwater: 'UNDERWATER', building: 'INDOOR', gym: 'INDOOR' };

class Unit {
	constructor(ctx, place, room, node, kind) {
		Object.assign(this, { ctx, place, room, node, kind, path: room ? `${place} ${room}` : place, lines: [], marks: {}, music: null, weather: 'NONE', dark: false, section: place, title: null, fly: null, groundName: null, looks: [] });
		Object.assign(this, { rows: [], signs: [], hiddens: [], doors: [], edges: [], triggers: [], gates: [], wild: [], reaches: [], scenes: [], enters: [], setups: [], trades: [], scripts: {}, strings: {}, onFrame: [], warps: [], coords: [], trainers: [], badge: null });
		if (!key(place) || (room && !key(room))) refuse(node, 'T2', `"${room || place}" has no letter from A to Z or digit in it`);
		// a map that was renamed keeps its old id, and with it its file: both stand in saves
		const made = ctx.N.map(place, room); this.mapId = ctx.N.own(made, this, node, this.path);
		this.stem = ctx.N.own((this.mapId !== made && ctx.ledger?.maps?.[this.mapId]) || ctx.N.stem(place, room), this, node, this.path);
	}
	get outdoor() { return ['town', 'city', 'route', 'sea'].includes(this.kind); }
	/** The tile a spot means. */
	at(node, s) {
		let p;
		const g = this.ground;
		if (s.name == null) p = [s.x, s.y];
		else p = this.marks[s.name] || g.spots[s.name] || g.doors[s.name]?.at[0] || (g.areas[s.name] && g.areas[s.name].slice(0, 2));
		if (!p) refuse(node, 'W7', `no spot @${s.name} on ${g.id}`);
		const q = [p[0] + s.dx, p[1] + s.dy];
		if (!g.in(...q)) refuse(node, 'G2', `${s.text} is outside the map (${q.join(',')}; it is ${g.w}x${g.h})`);
		return q;
	}
	/** All the tiles of a spot, an area or @a..@b. */
	tiles(node, s) {
		const g = this.ground, a = s.name && !s.dx && !s.dy && !s.to && !this.marks[s.name] && !g.spots[s.name];
		if (a && g.doors[s.name]) return g.doors[s.name].at;
		let box = a && g.areas[s.name];
		if (!box) { const p = this.at(node, s), q = s.to ? this.at(node, s.to) : p; box = [Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[0], q[0]), Math.max(p[1], q[1])]; }
		const out = [];
		for (let y = box[1]; y <= box[3]; y++) for (let x = box[0]; x <= box[2]; x++) out.push([x, y]);
		return out;
	}
}

function head(ctx, u, c, stops) {
	const T = ctx.T;
	while (!c.end) {
		if (c.sym(',')) continue;
		if (c.eat('kind')) { const k = c.oneOf(...Object.keys(KINDS)); if (!k) c.unknown(); u.kind = k; }
		else if (c.eat('dark')) u.dark = true;
		else if (c.eat('ground')) { u.groundName = c.words(...stops); u.groundNode = c.node; }
		else if (c.eat('music')) { if (c.eat('same')) u.sameMusic = true; else u.music = c.of(T.music, 'W5'); }
		else if (c.eat('weather')) { const w = c.words(...stops).toLowerCase(); if (!(w in WEATHER)) c.fail('W5', `no weather "${w}"`); u.weather = WEATHER[w]; }
		else if (c.eat('section')) u.section = c.words();
		else if (c.eat('title')) u.title = c.words();   // what the banner says, where the place's own name is only ours
		else c.unknown();
	}
}
const HEADS = ['kind', 'ground', 'music', 'weather', 'section', 'title', 'dark'];
const same = (text, node, ctx) => { const n = readText(text, node.file, ctx.rep); walkBlocks(n, b => { b.line = node.line; b.via = node.via; }); return n; };

/** A room written by `use center @door`: its nurse and its door are made here. */
function useDesk(ctx, u, node, add) {
	const c = new Cursor(node); c.i = 1;
	const what = c.oneOf('center', 'mart'); if (!what) c.unknown();
	const spot = c.spot(); c.done();
	const d = ctx.region[what];
	if (!d) c.fail('T2', `region.txt has no line: ${what} ground LAYOUT_..., ${what === 'center' ? 'nurse' : 'clerk'} @x`);
	const name = what === 'center' ? 'Center' : 'Mart';
	const r = add(name, node, 'building');
	r.groundName = d.ground; r.groundNode = d.node; r.music = d.music || ctx.region.music[what] || null;
	const kids = node.kids.slice(), sells = kids.filter(k => k.toks[0]?.t === 'w' && norm(k.toks[0].v) === 'sells');
	if (what === 'center') r.lines.push(...same(`nurse ${d.spot.text}${d.faces ? `, faces ${d.faces}` : ''}`, node, ctx));
	else { const cl = same(`clerk ${d.spot.text}${d.faces ? `, faces ${d.faces}` : ''}`, node, ctx); cl[0].kids = sells.length ? sells : same('sells standard', node, ctx); r.lines.push(...cl); }
	r.lines.push(...kids.filter(k => !sells.includes(k)));
	u.lines.push(...same(`door ${spot.text} -> room ${name}`, node, ctx));
}

function openPlace(ctx, name, nodes, listed) {
	const top = nodes.find(n => norm(n.toks[0]?.v) === 'place');
	if (!top) refuse(nodes[0] || listed.node, 'T2', 'a place file begins with: place NAME');
	const c = new Cursor(top); c.i = 1;
	const said = c.words(...HEADS);
	if (norm(said) !== norm(name)) refuse(top, 'R1', `this file is for ${name}, but says ${said}`);
	const p = new Unit(ctx, name, null, top, 'town'); head(ctx, p, c, HEADS);
	const units = [p], place = { name, unit: p, units, node: top };
	const add = (room, node, kind) => {
		if (units.some(u => u.room && norm(u.room) === norm(room))) refuse(node, 'P3', `two rooms are called ${room}`);
		const u = new Unit(ctx, name, room, node, kind); units.push(u); return u;
	};
	const later = [];
	const lines = (u, list) => {
		for (const n of list) ctx.rep.guard(n, () => {
			const w = n.toks[0]?.t === 'w' ? n.toks[0].v.toLowerCase() : '';
			const k = new Cursor(n); k.i = 1;
			if (w === 'room' || w === 'floor') {
				if (u !== p) k.fail('T2', 'a room stands in no other room');
				const r = add(k.words(...HEADS), n, w === 'floor' && p.kind === 'cave' ? 'cave' : 'building');
				if (!r.room) k.unknown();
				r.sameMusic = w === 'floor'; r.dark = w === 'floor' && p.dark; r.floor = w === 'floor';
				head(ctx, r, k, HEADS); lines(r, n.kids);
			} else if (w === 'on' && u === p && n.head && !k.is('enter')) later.push([n, k]);
			else if (HEADS.includes(w)) head(ctx, u, new Cursor(n), HEADS);
			else if (w === 'fly') { u.fly = { node: n, spot: k.spot() }; k.done(); }
			else if (w === 'mark') { const m = k.words(); if (!/^[a-z][a-z0-9-]*$/.test(m)) k.fail('T2', 'a mark is small letters, digits and -'); (u.markLines ||= []).push([m, k.spot(), n]); k.done(); }
			else if (w === 'use') useDesk(ctx, u, n, add);
			else if (w === 'badge' && u.lines !== null) { u.badgeName = k.words(); u.badgeNode = n; k.done(); }
			else if (w === 'state') u.looks.push(n);
			else if (w === 'todo') ctx.rep.todos.push({ file: n.file, line: n.line, code: 'R7', msg: `todo: "${k.str() || ''}"` });
			else u.lines.push(n);
		});
	};
	lines(p, top.kids.concat(nodes.filter(n => n !== top)));
	for (const [n, k] of later) ctx.rep.guard(n, () => {
		do { const f = k.words(); const u = units.find(x => x.room && norm(x.room) === norm(f)); if (!u) k.fail('W6', `no room "${f}" in ${name}`); lines(u, n.kids); } while (k.sym(',')); k.done();
	});
	return place;
}

/** A tower or a cave made only of floors: the place itself is no map; it keeps the badge, the music and the ways between floors. */
const BETWEEN = ['stairs', 'hole', 'warps'];
function hollow(ctx, p) {
	const u = p.unit;
	if (u.groundName || p.units.length < 2 || ctx.T.hasLayout(`LAYOUT_${ctx.region.name}_${key(u.path)}`) || ctx.hasLayout(`LAYOUT_${ctx.region.name}_${key(u.path)}`)) return false;
	u.music ||= ctx.region.music[u.kind] || null;
	if (u.music === 'same') u.music = null;
	for (const n of u.lines) ctx.rep.guard(n, () => { if (!BETWEEN.includes(n.toks[0]?.v)) refuse(n, 'W8', `${u.path} is made only of floors; put this line under one of them (on ${p.units[1].room}:)`); });
	for (const n of [u.fly?.node, u.looks[0], u.markLines?.[0][2]]) if (n) ctx.rep.guard(n, () => refuse(n, 'W8', `${u.path} is made only of floors; put this line under one of them (on ${p.units[1].room}:)`));
	p.units[1].lines.push(...u.lines.filter(n => BETWEEN.includes(n.toks[0]?.v)));
	return u.hollow = true;
}

/** Loads the ground of a map; without one nothing more can be said about it. */
function lay(ctx, u) {
	const r = ctx.region, own = u.groundName || u.path;
	const full = /^LAYOUT_/.test(own) ? own : `LAYOUT_${r.name}_${key(own)}`;
	u.layoutId = full;
	u.ground = loadGround(full, ctx.T.layoutDirs(ctx.dir), ctx.T.dirs, ctx.compat);
	if (!u.ground) refuse(u.groundNode || u.node, 'W8', `no layout "${full}"${u.groundName ? '' : `; ${u.room ? 'this room' : 'this place'} has no \`ground\` line, so that is the name looked for`}`);
	for (const [m, s, n] of u.markLines || []) { if (u.marks[m]) refuse(n, 'T2', `two marks are called ${m}`); u.marks[m] = u.at(n, s); }
	// (`music building same` in region.txt: a house plays on what its town plays)
	const out = ctx.places.get(norm(u.place))?.unit, inPlace = u.room && (u.sameMusic || r.music[u.kind] === 'same');
	if (!u.music && inPlace && out) u.music = out.music || r.music[out.kind] || null;
	if (!u.music) u.music = r.music[u.kind] || null;
	if (u.music === 'same') u.music = null;
	if (!u.music) refuse(u.node, 'W5', `no music for ${u.path}; add a line "music NAME" here, or "music ${u.kind} NAME" in region.txt`);
}

/** Another ground a map may have (`state after X:`). */
export function groundOf(ctx, id) {
	const m = (ctx.grounds ||= new Map());
	if (!m.has(id)) m.set(id, loadGround(id, ctx.T.layoutDirs(ctx.dir), ctx.T.dirs, ctx.compat));
	return m.get(id);
}

export function openPlaces(ctx) {
	const dir = path.join(ctx.dir, 'places'), files = new Map(listFiles(dir).map(f => [path.basename(f, '.txt').toLowerCase(), f]));
	const mine = ctx.opts.mine && new Set(ctx.opts.mine.map(norm));
	ctx.places = new Map(); ctx.units = [];
	for (const l of ctx.region.places) {
		const f = files.get(stem(l.name).toLowerCase()); files.delete(stem(l.name).toLowerCase());
		if (mine && !mine.has(norm(l.name))) { ctx.unwritten.add(norm(l.name)); (ctx.others ||= []).push(l.name); continue; }
		if (!f) {
			if (l.todo && !ctx.opts.release) { ctx.rep.todos.push({ file: l.node.file, line: l.node.line, code: 'R7', msg: `todo: ${l.name} has no file` }); ctx.unwritten.add(norm(l.name)); (ctx.others ||= []).push(l.name); continue; }
			ctx.rep.err(l.node, 'R1', `${l.name} is named in region.txt but has no file (places/${stem(l.name)}.txt)`); continue;
		}
		ctx.rep.guard(l.node, () => { const p = openPlace(ctx, l.name, readFile(f, `places/${path.basename(f)}`, ctx.rep, ctx.moulds), l); ctx.places.set(norm(l.name), p); });
	}
	for (const f of files.values()) ctx.rep.err({ file: `places/${path.basename(f)}`, line: 1 }, 'R1', 'this file is for a place that region.txt does not name');
	for (const p of ctx.places.values()) for (const u of hollow(ctx, p) ? p.units.slice(1) : p.units) ctx.rep.guard(u.node, () => { lay(ctx, u); ctx.units.push(u); });
}

/** `School`, `Route 3`, `Frost Cavern B1F`: the map somebody means, seen from `u`. */
export function unitNamed(ctx, u, words) {
	const n = norm(words);
	if (!n) return u;
	const here = ctx.places.get(norm(u.place));
	return here?.units.find(x => x.room && norm(x.room) === n) || ctx.places.get(n)?.unit
		|| ctx.units.find(x => norm(x.path) === n) || null;
}
/** Reads `[place or room][@spot]` and gives { unit, spot }. */
export function readTarget(ctx, u, c) {
	const room = c.eat('room') || c.eat('floor');
	const w = c.words('closed'), spot = c.kind('spot') ? c.take('spot') : null;
	const t = unitNamed(ctx, u, w);
	if (t?.hollow) c.fail('W6', `${t.place} is made only of floors; say which, as in ${ctx.places.get(norm(t.place)).units[1].path}`);
	if (!t || (room && t.place !== u.place)) {
		if (ctx.unwritten.has(norm(w)) || (!room && (ctx.others || []).some(n => key(w).startsWith(`${key(n)}_`)))) return { todo: true };
		c.fail('W6', room ? `no room "${w}" in ${u.place}` : `no place "${w}"`);
	}
	return { unit: t, spot };
}
export { fs };
