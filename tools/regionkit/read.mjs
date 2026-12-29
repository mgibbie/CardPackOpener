// read.mjs: text -> lines -> blocks. Knows indentation, speech, comments, joins and moulds; knows no word of the language.
//
// A block: { toks, kids, head, file, line }. `head` is true when the line ended its words with ':'.
// A token: { t, v, glue }; t is w (word), str, spot, tag or sym; glue says that no space stood before it.
import fs from 'node:fs';
import path from 'node:path';

export class Refusal extends Error { constructor(at, code, msg) { super(msg); this.at = at; this.code = code; } }

/** Everything wrong is collected, and said at once. */
export class Report {
	constructor() { this.errors = []; this.warnings = []; this.todos = []; }
	add(list, at, code, msg) {
		const e = { file: at?.file || 'region.txt', line: at?.line || 0, via: at?.via, code, msg };
		if (!list.some(o => o.file === e.file && o.line === e.line && o.code === code && o.msg === msg)) list.push(e);
	}
	err(at, code, msg) { this.add(this.errors, at, code, msg); }
	warn(at, code, msg) { this.add(this.warnings, at, code, msg); }
	/** Run `fn`; a Refusal thrown in it is written down and the rest goes on. */
	guard(at, fn) {
		try { return fn(); } catch (e) {
			if (!(e instanceof Refusal)) throw e;
			this.err(e.at || at, e.code, e.message);
			return null;
		}
	}
	static line(e) { return `${e.file}:${e.line}${e.via ? ` (used at ${e.via})` : ''} [${e.code}] ${e.msg}`; }
	sorted(list) { return list.slice().sort((a, b) => a.file < b.file ? -1 : a.file > b.file ? 1 : a.line - b.line); }
	print(list) { return this.sorted(list).map(Report.line).join('\n'); }
}

const SPOT = /^@(?:(\d+),(\d+)|([a-z][a-z0-9-]*))(?:\+(-?\d+),(-?\d+))?/;
const WORD = /^[^\s,;:()"@#&*]+/;

/** One line's words. */
export function tokens(text, at) {
	const out = [];
	let i = 0, glue = false;
	const push = (t, v) => { out.push({ t, v, glue }); glue = true; };
	while (i < text.length) {
		const c = text[i], rest = text.slice(i);
		if (c === ' ' || c === '\t') { i++; glue = false; continue; }
		if (c === '"') {
			let s = '', j = i + 1;
			while (j < text.length && text[j] !== '"') { if (text[j] === '\\' && text[j + 1] === '"') j++; s += text[j++]; }
			if (j >= text.length) throw new Refusal(at, 'T3', 'this speech has no closing quote');
			push('str', s); i = j + 1; continue;
		}
		if (c === '@') {
			const spot = s => {
				const m = SPOT.exec(s);
				if (!m) throw new Refusal(at, 'T2', `"${s.split(/\s/)[0]}" is no spot; write @name, @name+2,-1 or @12,8`);
				return [m[0].length, { name: m[3] || null, x: m[1] == null ? null : +m[1], y: m[2] == null ? null : +m[2], dx: +(m[4] || 0), dy: +(m[5] || 0), text: m[0] }];
			};
			const [n, v] = spot(rest);
			i += n;
			if (text.startsWith('..@', i)) { const [k, w] = spot(text.slice(i + 2)); v.to = w; i += 2 + k; }
			push('spot', v); continue;
		}
		if (c === '#') {
			const m = /^#([A-Za-z0-9][A-Za-z0-9-]*)/.exec(rest);
			if (!m) throw new Refusal(at, 'T2', 'a # here begins neither a comment nor a tag');
			push('tag', m[1]); i += m[0].length; continue;
		}
		const sym = /^(<->|->|[,;:()&*])/.exec(rest);
		if (sym) { push('sym', sym[0]); i += sym[0].length; continue; }
		const w = WORD.exec(rest);
		if (!w) throw new Refusal(at, 'T2', `I cannot read "${rest.slice(0, 12)}"`);
		// a word stops before an arrow stuck to it
		let v = w[0]; const a = v.search(/<->|->/); if (a > 0) v = v.slice(0, a);
		push('w', v); i += v.length;
	}
	return out;
}

/** A comment is '#' then a space (or the end), at the start or after a space, outside speech. */
function uncomment(s) {
	let q = false;
	for (let i = 0; i < s.length; i++) {
		if (s[i] === '\\') { i++; continue; }
		if (s[i] === '"') q = !q;
		if (!q && s[i] === '#' && (i === 0 || /\s/.test(s[i - 1])) && (i + 1 >= s.length || /\s/.test(s[i + 1]))) return s.slice(0, i);
	}
	return s;
}

/** Text -> [{ indent, text, file, line, via }] with comments gone and joined lines joined. */
export function rawLines(text, file, report) {
	const out = [];
	let join = null;
	text.replace(/\r/g, '').split('\n').forEach((l, n) => {
		const at = { file, line: n + 1 };
		const body = uncomment(l).replace(/\s+$/, '');
		if (!body.trim()) return;
		if (join) { join.text += ' ' + body.trim(); if (!/,$/.test(body)) join = null; return; }
		const m = /^(\t*)( *)(.*)$/.exec(body);
		if (m[2]) { report.err(at, 'T1', 'indent with tabs'); }
		const row = { indent: m[1].length, text: m[3], ...at };
		out.push(row);
		if (/,$/.test(body)) join = row;
	});
	return out;
}

// the comma of a spot (@3,4) and one inside speech part nothing
const splitArgs = s => (s.match(/(?:"(?:\\.|[^"])*"|@[-+\d]+,[-+\d]+|@[a-z][\w-]*\+[-+\d]+,[-+\d]+|[^,])+/gi) || []).map(a => a.trim()).filter(Boolean).map(a => a.replace(/^"|"$/g, ''));

/** Takes `mould name(A, B)` blocks out of a file's lines. */
export function takeMoulds(lines, moulds, report) {
	const out = [];
	for (let i = 0; i < lines.length; i++) {
		const m = /^mould\s+([\w-]+)\s*\(([^)]*)\)$/.exec(lines[i].text);
		if (!m) { if (/^mould\b/.test(lines[i].text)) report.err(lines[i], 'T2', /^mould\s+[^(\s]+\s+[^(\s]/.test(lines[i].text) ? 'a mould\'s name is one word; write: mould two-friends(WORD, WORD)' : 'write: mould name(WORD, WORD)'); else out.push(lines[i]); continue; }
		const base = lines[i].indent, body = [];
		while (i + 1 < lines.length && lines[i + 1].indent > base) body.push(lines[++i]);
		const had = moulds.get(m[1].toLowerCase());
		if (had) { report.err({ file: lines[i - body.length].file, line: lines[i - body.length].line }, 'P3', `two moulds are called ${m[1]} (the other: ${had.at})`); continue; }
		moulds.set(m[1].toLowerCase(), { at: `${lines[i - body.length].file}:${lines[i - body.length].line}`, args: splitArgs(m[2]), body, base: base + 1 });
	}
	return out;
}
/** Lays each `use name(x, y)` out as the lines of its mould. */
export function useMoulds(lines, moulds, report, depth = 0) {
	return lines.flatMap(l => {
		const m = /^use\s+([\w-]+)\s*\((.*)\)$/.exec(l.text);
		if (!m) return [l];
		const mould = moulds.get(m[1].toLowerCase()), args = splitArgs(m[2]);
		if (!mould || depth > 5) { report.err(l, 'T2', `no mould "${m[1]}"`); return []; }
		if (args.length !== mould.args.length) { report.err(l, 'T2', `the mould ${m[1]} wants ${mould.args.length} words, not ${args.length}`); return []; }
		const fill = s => s.replace(/(?<![A-Za-z0-9_])[A-Za-z0-9_]+(?![A-Za-z0-9_])/g, w => (mould.args.includes(w) ? args[mould.args.indexOf(w)] : w));
		return useMoulds(mould.body.map(b => ({ ...b, indent: b.indent - mould.base + l.indent, text: fill(b.text), via: `${l.file}:${l.line}` })), moulds, report, depth + 1);
	});
}

// these answer the deed before them, so on one line they stand side by side, not one inside the other
const ANSWERS = /^(yes|no|else|leave|won|lost|gone|ran|right|wrong|done)$/i;

/** One line -> its pieces, cut at ';' outside brackets. Pieces after a `head:` belong to it. */
function pieces(toks, at) {
	const top = [], open = [];
	let cur = { toks: [], kids: [], head: false, ...at }, depth = 0;
	const place = b => {
		const word = b.toks[0]?.v;
		if (b.head && typeof word === 'string' && ANSWERS.test(word)) while (open.length && ANSWERS.test(open.at(-1).toks[0]?.v)) open.pop();
		(open.length ? open.at(-1).kids : top).push(b);
		if (b.head) open.push(b);
	};
	const flush = () => { if (cur.toks.length) place(cur); cur = { toks: [], kids: [], head: false, ...at }; };
	for (const t of toks) {
		if (t.t === 'sym' && t.v === '(') depth++;
		if (t.t === 'sym' && t.v === ')') depth--;
		if (!depth && t.t === 'sym' && t.v === ';') { flush(); continue; }
		if (!depth && t.t === 'sym' && t.v === ':') { cur.head = true; flush(); continue; }
		cur.toks.push(t);
	}
	flush();
	return { top, last: open.at(-1) || top.at(-1) };
}

/** Lines -> a tree of blocks. */
export function tree(lines, report) {
	const root = { kids: [] }, stack = [{ indent: -1, block: root }];
	for (const l of lines) {
		const at = { file: l.file, line: l.line, via: l.via };
		const got = report.guard(at, () => pieces(tokens(l.text, at), at));
		if (!got || !got.last) continue;
		while (stack.length > 1 && stack.at(-1).indent >= l.indent) stack.pop();
		stack.at(-1).block.kids.push(...got.top);
		stack.push({ indent: l.indent, block: got.last });
	}
	return root.kids;
}

export function readFile(file, shown, report, moulds) {
	const lines = rawLines(fs.readFileSync(file, 'utf8'), shown, report);
	return tree(useMoulds(takeMoulds(lines, moulds, report), moulds, report), report);
}
export const readText = (text, shown, report, moulds = new Map()) => tree(useMoulds(takeMoulds(rawLines(text, shown, report), moulds, report), moulds, report), report);
export const listFiles = dir => fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.txt')).sort().map(f => path.join(dir, f)) : [];
