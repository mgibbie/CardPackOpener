// region.mjs: region.txt.
import fs from 'node:fs';
import path from 'node:path';
import { Cursor, refuse, shown } from './grammar.mjs';
import { key, norm, stem } from './names.mjs';
import { readFile } from './read.mjs';

export const OLD_REGIONS = ['KANTO', 'JOHTO', 'JOHKANTO', 'HOENN', 'HOENN2', 'SINNOH', 'UNOVA'];

/** Lines of region.txt; `a ; b` on one line are two rows of the same word. */
function rowsOf(kids) {
	const out = [];
	for (const n of kids) {
		const last = out.at(-1);
		if (last && last.line === n.line && last.file === n.file && last.via === n.via) { out.push({ ...n, word: last.word, rest: n.toks, line: n.line }); continue; }
		const word = String(n.toks[0].v).toLowerCase();
		if (n.kids.length && n.toks.length === 1 && word !== 'places') for (const k of n.kids) out.push({ ...k, word, rest: k.toks });
		else out.push({ ...n, word, rest: n.toks.slice(1) });
	}
	return out;
}

export function readRegion(ctx) {
	const file = path.join(ctx.dir, 'region.txt');
	if (!fs.existsSync(file)) refuse({ file: 'region.txt', line: 0 }, 'R1', 'this folder has no region.txt');
	const nodes = readFile(file, 'region.txt', ctx.rep, ctx.moulds);
	const top = nodes[0];
	if (!top || norm(top.toks[0]?.v) !== 'region') refuse(top || { file: 'region.txt', line: 1 }, 'T2', 'region.txt begins with: region NAME');
	const r = ctx.region = { name: '', stem: '', after: null, sample: false, badges: [], casts: new Map(), pictures: new Map(), classes: new Map(), music: {}, outside: new Map(), places: [], notes: new Map(), only: new Map(), arrive: null, center: null, mart: null, retired: new Map(), renamed: new Map(), renamedAt: new Map(), saidAt: new Map(), used: new Set(), node: top };
	const h = new Cursor(top); h.i = 1;
	r.name = key(h.words('after')); if (!r.name) h.unknown();
	if (h.eat('after')) r.after = key(h.words());
	h.done();
	r.stem = stem(r.name.toLowerCase());
	const T = ctx.T;
	const FORMS = {
		sample() { r.sample = true; },
		stem(c) { r.stem = c.words(); },
		arrive(c) { r.arrive = { node: c.node, place: c.words(), spot: c.spot() }; if (c.end) refuse(c.node, 'T2', 'where does the captain of the S.S. ANNE stand, who takes you home? write: arrive PLACE@spot, captain @spot'); if (!c.sym(',') || !c.eat('captain')) c.unknown(); r.arrive.captain = c.spot(); },
		badges(c) { do { const name = c.words(); if (!name) c.unknown(); r.badges.push({ name, n: r.badges.length + 1 }); } while (c.sym(',')); },
		music(c) { const k = c.oneOf('town', 'city', 'route', 'sea', 'cave', 'underwater', 'building', 'gym', 'center', 'mart'); if (!k) c.unknown(); r.music[k] = k === 'building' && c.eat('same') ? 'same' : c.of(T.music, 'W5'); },
		center(c) { r.center = desk(c, 'nurse'); },
		mart(c) { r.mart = desk(c, 'clerk'); },
		picture(c) { const w = c.words('='); if (!c.eat('=')) c.unknown(); r.saidAt.set(`picture ${norm(w)}`, c.node); r.pictures.set(norm(w), c.of(T.pictures, 'W4')); },
		cast(c) { const name = c.toks[c.i]?.v; c.i++; const p = c.longest(w => { if (r.pictures.has(norm(w))) { r.used.add(`picture ${norm(w)}`); return r.pictures.get(norm(w)); } return T.pictures.find(w) || T.monPictures.find(w); }); if (!p) c.fail('W4', `no picture "${c.words()}"${T.pictures.hint(c.words())}`); r.casts.set(norm(name), { name, picture: p }); },
		event(c) { let w = c.words(); r.notes.set(norm(w), { name: w, note: c.str() || '', node: c.node }); },
		only(c) { if (!c.eat('one of')) c.unknown(); const g = {}; do r.only.set(norm(c.words() || c.unknown()), g); while (c.sym(',')); },
		outside(c) { const w = c.words('='); if (!c.eat('=')) c.unknown(); const f = c.words(); if (!/^FLAG_[A-Z0-9_]+$/.test(f)) c.fail('W7', `"${f}" is no flag name`); if (!T.hasFlag(f)) c.fail('W7', `nothing in the game knows the flag ${f}${T.flagHint(f)}`); r.outside.set(norm(w), f); },
		class(c) { const w = c.words('='); if (!c.eat('=')) c.unknown(); const cl = c.longest(x => T.classes.find(x)) || c.words(); r.saidAt.set(`class ${norm(w)}`, c.node); r.classes.set(norm(w), cl); },
		places(c) { for (const k of c.node.kids) { const p = new Cursor(k); const name = p.words('todo'); r.places.push({ name, node: k, todo: p.eat('todo') }); p.done(); } },
		retired(c) { r.retired.set(c.words(), c.node); },
		renamed(c) { const a = c.words(); c.need('->'); const b = c.words(); r.renamed.set(b, a); r.renamedAt.set(b, c.node); },
		todo(c) { ctx.rep.todos.push({ file: c.node.file, line: c.node.line, code: 'R7', msg: `todo: "${c.str() || ''}"` }); },
	};
	const desk = (c, who) => {
		const d = { node: c.node };
		while (!c.end) {
			if (c.eat('ground')) d.ground = c.words(who, 'music', 'mart'); else if (c.eat(who)) d.spot = c.spot(); else if (c.eat('faces')) d.faces = c.oneOf('up', 'down', 'left', 'right') || c.unknown(); else if (c.eat('music')) d.music = c.of(T.music, 'W5');
			else if (!c.sym(',')) c.unknown();
		}
		if (!d.ground || !d.spot) c.fail('T2', `write: ground LAYOUT_..., ${who} @x`);
		return d;
	};
	for (const row of rowsOf(top.kids.concat(nodes.slice(1)))) ctx.rep.guard(row, () => {
		const c = new Cursor(row, row.rest);
		if (!FORMS[row.word]) refuse(row, 'T2', `I do not know the word "${row.word}" here`);
		FORMS[row.word](c); if (row.word !== 'places') c.done();
	});
	if (!r.places.length) ctx.rep.err(top, 'R1', 'region.txt names no places');
	if (!r.arrive) ctx.rep.err(top, 'T2', 'region.txt needs a line: arrive PLACE@spot, captain @spot');
	return r;
}
export { shown };
