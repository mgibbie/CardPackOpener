// grammar.mjs: a cursor over one block's words, and the small phrases every form shares.
import { Refusal } from './read.mjs';
import { norm } from './names.mjs';

export const shown = toks => toks.map((t, i) => (i && !t.glue ? ' ' : '') + (t.t === 'str' ? `"${t.v}"` : t.t === 'spot' ? t.v.text : t.t === 'tag' ? '#' + t.v : t.v)).join('');

export class Cursor {
	constructor(node, toks = node.toks, i = 0) { this.node = node; this.toks = toks; this.i = i; }
	get t() { return this.toks[this.i]; }
	get end() { return this.i >= this.toks.length; }
	get atSep() { return this.end || (this.t.t === 'sym' && this.t.v === ','); }
	fail(code, msg) { throw new Refusal(this.node, code, msg); }
	unknown() {
		if (!this.end && this.t.t === 'str' && this.i && this.toks[this.i - 1].t !== 'sym') this.fail('T2', `a speech does not belong here; is a comma missing before "${this.t.v.slice(0, 20)}"?`);
		this.fail('T2', this.end ? `something is missing after "${shown(this.toks)}"` : `I do not know the word "${shown([this.t])}" here`);
	}
	/** Is the next word one of these? (no capitals) */
	is(...words) { return !this.end && this.t.t === 'w' && words.some(w => this.t.v.toLowerCase() === w); }
	/** Do these words come next, in this order? Then take them. */
	eat(phrase) {
		const w = phrase.split(' ');
		if (!w.every((x, n) => this.toks[this.i + n]?.t === 'w' && this.toks[this.i + n].v.toLowerCase() === x)) return false;
		this.i += w.length; return true;
	}
	oneOf(...phrases) { for (const p of phrases) if (this.eat(p)) return p; return null; }
	sym(v) { if (!this.end && this.t.t === 'sym' && this.t.v === v) { this.i++; return true; } return false; }
	need(v) { if (!this.sym(v)) this.unknown(); }
	kind(t) { return !this.end && this.t.t === t; }
	take(t) { if (!this.kind(t)) return null; return this.toks[this.i++].v; }
	str() { return this.take('str'); }
	strs() { const out = []; while (this.kind('str')) out.push(this.take('str')); return out; }
	num() { if (this.kind('w') && /^\d+$/.test(this.t.v)) return +this.toks[this.i++].v; return null; }
	spot() { const s = this.take('spot'); if (!s) this.fail('T2', this.end ? 'a @spot is missing here' : `a @spot belongs where "${shown([this.t])}" stands`); return s; }
	/** The run of plain words from here (up to `stop`, one of some words). */
	words(...stop) {
		const from = this.i;
		while (this.kind('w') && !(this.i > from && this.t.glue) && !stop.includes(this.t.v.toLowerCase())) this.i++;
		return this.toks.slice(from, this.i).map(t => t.v).join(' ');
	}
	/** The longest run of words that `find` knows. Moves past it. */
	longest(find, max = 7) {
		let n = 0; while (n < max && this.toks[this.i + n]?.t === 'w') n++;
		for (; n > 0; n--) {
			const w = this.toks.slice(this.i, this.i + n).map(t => t.v).join(' '), got = find(w);
			if (got != null && got !== false) { this.i += n; return got; }
		}
		return null;
	}
	/** One thing of a word list, or a refusal that guesses. */
	of(list, code, stop = []) {
		const got = this.longest(w => list.find(w));
		if (got != null) return got;
		const from = this.i, w = this.words(...stop) || (this.end ? '' : shown([this.t]));
		this.i = from;
		return this.fail(code, `no ${list.kind} "${w}"${list.hint(w)}`);
	}
	/** Everything up to the next comma outside brackets, as a cursor of its own. */
	slice() {
		const from = this.i; let d = 0;
		while (!this.end) { if (this.t.t === 'sym') { if (this.t.v === '(') d++; if (this.t.v === ')') { if (!d) break; d--; } if (this.t.v === ',' && !d) break; } this.i++; }
		return new Cursor(this.node, this.toks.slice(from, this.i));
	}
	done() { if (!this.end) this.unknown(); }
}
export const at = node => ({ file: node.file, line: node.line, via: node.via });
export const same = (a, b) => norm(a) === norm(b);
/** Refuses what the language keeps for later. */
export const later = (node, what) => { throw new Refusal(node, 'T4', `"${what}" is not built yet`); };
export const refuse = (node, code, msg) => { throw new Refusal(node, code, msg); };
export const walkBlocks = (nodes, fn) => { for (const n of nodes) { fn(n); walkBlocks(n.kids, fn); } };
