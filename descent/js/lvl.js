// descent/js/lvl.js — reads Descent's level template files (Plans/DESCENT_2_PLAN.md, stage A). The format follows the rules
// of the genre's room-template generators (a template per room name, tile codes declared at the top with their chances,
// flags on a template, level-wide chance lines); the templates, names and numbers in it are Descent's own.
//
// A file is text, one statement a line:
//   \-size 4 4                  a level setting: here the level's size in rooms (wide, tall)
//   \-<setting> <values...>     any other setting (numbers or words), e.g. \-liquid_rooms 2
//   \?<c> <tile>[%<n>[%<tile>]] a tile code: the character c is <tile>, or n% of the time <tile> and else empty (or else the
//                               second tile). e.g.  \?2 rock%50   \?3 rock%50%platform   \?t treasure
//   \%<name> <1/N> [<1/N> ...]  a level-wide chance: one value, or one for each level of the area (the last one repeats)
//   \+<name> <1/N> [...]        a creature's chance, the same way
//   \.<name>                    a template follows, under this name (path, side, chunk_ground ...): its rows come next
//   \!<flag>                    a flag on the template that follows (or the one just begun): flip, onlyflip, rare, hard,
//                               liquid, dual
//   //  ...                     a comment (a whole line)
// A template's rows are the lines after its \. line up to the next statement or blank line. A dual template's rows are
// the front room, one space, then the back room.
// Files combine: parse(generic) then parse(area, base) — the area's codes, settings and chances replace the generic ones of
// the same name, and its templates are added to (or, with \-purge <name>, replace) the generic ones.

export const FLAGS = Object.freeze(['flip', 'onlyflip', 'rare', 'hard', 'liquid', 'dual']);
/** The tiles a code may stand for (gen2.js turns them into the engine's tiles). */
export const TILE_NAMES = Object.freeze(['empty', 'rock', 'ladder', 'vine', 'platform', 'water', 'magma', 'spikes', 'crumble', 'gold', 'treasure', 'border', 'vent', 'press', 'slab']);

/** "1/12" -> 12 (the chance is 1 in 12); "0" -> 0 (never). */
export function readChance(s) {
	const t = String(s).trim();
	if (t === '0') return 0;
	const m = /^1\/(\d+)$/.exec(t);
	if (!m || +m[1] < 1) throw new Error(`a chance the reader cannot read: "${s}" (use 1/N, or 0 for never)`);
	return +m[1];
}
/** "rock%50%platform" -> { tile: 'rock', pct: 50, alt: 'platform' }; "rock" -> { tile: 'rock', pct: 100, alt: 'empty' }. */
export function readTile(s) {
	const [tile, pct, alt] = String(s).trim().split('%');
	const out = { tile, pct: pct === undefined ? 100 : +pct, alt: alt || 'empty' };
	if (!TILE_NAMES.includes(out.tile) || !TILE_NAMES.includes(out.alt)) throw new Error(`an unknown tile: "${s}"`);
	if (!(out.pct >= 0 && out.pct <= 100) || !Number.isInteger(out.pct)) throw new Error(`a tile's chance must be 0-100: "${s}"`);
	return out;
}

/** A set: { settings, codes, chances, creatures, templates: { name: [{ rows, back?, flags }] } }. */
export const emptySet = () => ({ settings: {}, codes: {}, chances: {}, creatures: {}, templates: {} });

/**
 * Text -> a set, laid over `base` (a copy of it). Throws on anything it cannot read, with the line number: a broken file
 * is a broken game, so it must not be read half way.
 */
export function parse(text, base = null) {
	const set = base ? JSON.parse(JSON.stringify(base)) : emptySet();
	const lines = String(text).replace(/\r\n/g, '\n').split('\n');
	let cur = null, flags = [];
	const fail = (i, why) => { throw new Error(`level file line ${i + 1}: ${why}`); };
	const end = () => { cur = null; };
	for (let i = 0; i < lines.length; i++) {
		const raw = lines[i], line = raw.replace(/\s+$/, '');
		if (/^\s*\/\//.test(line)) continue;
		if (!line.trim()) { end(); continue; }
		if (line[0] === '\\') {
			end();
			const kind = line[1], rest = line.slice(2), sp = rest.search(/\s/), key = sp < 0 ? rest : rest.slice(0, sp), val = sp < 0 ? '' : rest.slice(sp + 1).trim();
			if (kind === '-') {
				if (key === 'purge') { delete set.templates[val]; continue; }
				const words = val.split(/\s+/).filter(Boolean);
				set.settings[key] = words.map((w) => (/^-?\d+$/.test(w) ? +w : w));
			} else if (kind === '?') {
				if ([...key].length !== 1) fail(i, `a tile code is one character: "${key}"`);
				try { set.codes[key] = readTile(val); } catch (e) { fail(i, e.message); }
			} else if (kind === '%' || kind === '+') {
				try { (kind === '%' ? set.chances : set.creatures)[key] = val.split(/\s+/).filter(Boolean).map(readChance); } catch (e) { fail(i, e.message); }
				if (!(kind === '%' ? set.chances : set.creatures)[key].length) fail(i, `no chance given for ${key}`);
			} else if (kind === '!') {
				if (!FLAGS.includes(key)) fail(i, `an unknown flag: "${key}"`);
				flags.push(key);
			} else if (kind === '.') {
				if (!/^[a-z0-9_]+$/.test(key)) fail(i, `a template name is lower case letters, digits and _: "${key}"`);
				cur = { name: key, rows: [], flags: flags.slice() };
				flags = [];
				(set.templates[key] = set.templates[key] || []).push(cur);
				// (flags may also come right after the name)
				for (let j = i + 1; j < lines.length && /^\\!/.test(lines[j]); j++) { const f = lines[j].slice(2).trim(); if (!FLAGS.includes(f)) fail(j, `an unknown flag: "${f}"`); cur.flags.push(f); i = j; }
			} else fail(i, `an unknown statement "\\${kind}"`);
			continue;
		}
		if (!cur) fail(i, 'a row outside any template');
		cur.rows.push(line);
	}
	// dual templates: split each row into its front and back room
	for (const list of Object.values(set.templates)) for (const t of list) {
		if (t.flags.includes('dual') && !t.back) {
			const w = (t.rows[0].length - 1) / 2;
			if (!Number.isInteger(w) || t.rows.some((r) => r.length !== w * 2 + 1 || r[w] !== ' ')) throw new Error(`template ${t.name}: a dual template's rows are the front room, one space, the back room`);
			t.back = t.rows.map((r) => r.slice(w + 1));
			t.rows = t.rows.map((r) => r.slice(0, w));
		}
	}
	return set;
}

/** A setting's values ([] if not set); `n` its first one as a number, or the default. */
export const setting = (set, key, dflt) => (set.settings[key] && set.settings[key].length ? set.settings[key] : dflt);
/** The chance (as N, for 1 in N; 0 = never) of `name` on the area's level k (1-based): the last value repeats. */
export const chanceAt = (table, name, k) => { const v = table[name]; if (!v || !v.length) return 0; return v[Math.min(v.length, Math.max(1, k)) - 1]; };
