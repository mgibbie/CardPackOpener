// describe.mjs: what is there, in words, and the letter map of a ground.
import fs from 'node:fs';
import path from 'node:path';
import { elevCompatible } from '../../overworld/engine.js';
import { loadGround } from './ground.mjs';
import { norm } from './names.mjs';
import { ENGINE } from './compile.mjs';
import { readTables } from './tables.mjs';

/** A place as it came out, for a writer who wants to see what the kit understood. */
export function describe(ctx, name) {
	const out = [];
	for (const u of ctx.units.filter(x => norm(x.place) === norm(name))) {
		out.push(`${u.path}   ${u.mapId}, ${u.kind}, ${u.ground.w}x${u.ground.h} (${u.layoutId}), music ${u.music}`);
		const row = (what, x, y, rest) => out.push(`  ${what.padEnd(9)}(${x},${y})  ${rest}`);
		for (const r of u.rows) if (r.x != null) row(r.kind === 'person' && r.nurse ? 'nurse' : r.kind, r.x, r.y, [r.name, r.item && `${r.item}${r.count > 1 ? ` x${r.count}` : ''}`, r.sight && `sees ${r.sight}`, r.cond.k !== 'true' && `if ${say(r.cond)}`].filter(Boolean).join(', '));
		for (const s of u.signs) row('sign', s.x, s.y, s.cond.k !== 'true' ? `if ${say(s.cond)}` : '');
		for (const h of u.hiddens) row('hidden', h.x, h.y, h.item);
		for (const d of u.doors) row('door', ...d.tiles[0], `-> ${d.target.unit.path}`);
		for (const e of u.edges) out.push(`  ${e.side.padEnd(9)}-> ${e.target.path}${e.offset ? `, offset ${e.offset}` : ''}`);
		for (const g of u.gates) out.push(`  closed    ${g.tiles?.map(t => `(${t})`).join(' ')} until ${say(g.cond)}${g.by ? `, by ${g.by}` : ''}`);
		for (const s of u.snows || []) out.push(`  snow      ${s.areas.map(a => `(${a.slice(0, 2)})..(${a.slice(2)})`).join(' ')} deep until ${say(s.cond)}`);
		for (const s of u.scenes) out.push(`  scene     ${s.title}: ${s.enter ? 'on enter' : s.step ? `step on ${s.step.map(t => `(${t})`).join(' ')}` : 'talk'}${s.cond?.k && s.cond.k !== 'true' ? `, if ${say(s.cond)}` : ''}`);
		for (const w of u.wild) out.push(`  wild      ${w.word}: ${[...new Set(w.slots.map(s => s.species))].join(', ')}`);
		out.push('');
	}
	return out.join('\n');
}
const say = c => (c.k === 'atom' ? `${c.on ? '' : 'not '}${c.key}` : c.k === 'not' ? `not (${say(c.a)})` : Array.isArray(c.a) ? c.a.map(say).join(` ${c.k} `) : c.k);

/** `words pictures lass`: every name of a list that holds these letters. */
export async function words(list, part = '', o = {}) {
	const engine = path.resolve(o.engine || ENGINE), data = path.resolve(o.data || path.join(engine, 'data')), T = await readTables(data, engine, (o.more || []).map(d => path.resolve(d)));
	const LISTS = { pictures: [T.pictures, T.monPictures], music: [T.music], sounds: [T.sounds], classes: [T.classes], items: [T.items], moves: [T.moves], species: [T.species], abilities: [T.abilities] };
	if (list !== 'layouts' && !Object.hasOwn(LISTS, list || '')) return { ok: false, text: `words knows these lists: ${Object.keys(LISTS).join(' ')} layouts` };
	const rows = list === 'layouts' ? T.layoutDirs().filter(d => fs.existsSync(d)).flatMap(d => fs.readdirSync(d)).filter(f => /^LAYOUT_.*\.json$/.test(f)).map(f => [f.slice(0, -5)]) : LISTS[list].flatMap(l => l.rows());
	const hit = rows.filter(r => r.some(n => norm(n).includes(norm(part)))).map(r => [...new Set(r)].join('   ')).sort();
	return { ok: true, text: `${hit.slice(0, 200).join('\n')}${hit.length > 200 ? `\n... and ${hit.length - 200} more; give some letters` : ''}${hit.length ? '' : `nothing like "${part}"`}` };
}
/** The names of the spots on a ground, and its picture in letters. */
export function spots(id, dir, o = {}) {
	const data = path.resolve(o.data || path.join(o.engine || ENGINE, 'data'));
	const full = /^LAYOUT_/.test(id || '') ? id : `LAYOUT_${id}`, own = dir ? [path.join(path.resolve(dir), 'ground', 'layouts')] : [], dirs = [...(o.more || []).map(d => path.resolve(d)), data];
	const g = loadGround(full, [...own, ...dirs.map(d => path.join(d, 'layouts'))], dirs, elevCompatible);
	if (!g) return `no layout "${full}"`;
	const list = [];
	for (const [n, v] of Object.entries(g.spots)) list.push(`  @${n}  (${v})`);
	for (const [n, d] of Object.entries(g.doors)) list.push(`  @${n}  (${d.at}), go in ${d.from}`);
	for (const [n, e] of Object.entries(g.edges)) if (e) list.push(`  ${n}  from ${e.from} to ${e.to}`);
	const pic = g.picture();
	return `${g.id}  ${g.w}x${g.h}\n${list.join('\n')}\n${Array.isArray(pic) ? pic.join('\n') : pic}`;
}
