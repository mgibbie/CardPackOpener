// play.mjs: deeds and states -> ops. What a person says, a sign, a gift; the scenes (scene.mjs) build on it.
//
// `st` is what the kit knows on the way it is on: what you were given, what you surely have, what has changed.
// It is copied where the way forks and laid together again where it joins. A way that ended is null.
import { Cursor, later, refuse } from './grammar.mjs';
import { falls, needs } from './features.mjs';
import { norm } from './names.mjs';
import { memory } from './forms.mjs';
import { Builder, TRUE, both, dnf, flagIs, not, readCond, together } from './states.mjs';
import { readTarget } from './units.mjs';
import { DAYS, WEATHER } from './tables.mjs';

const STATE = new Set(['once', 'daily', 'before', 'after', 'on', 'by', 'with', 'without', 'then']);
const ANSWER = new Set(['yes', 'no', 'else', 'leave', 'won', 'lost', 'gone', 'caught', 'ran', 'right', 'wrong', 'done']);
const LATER = new Set(['quest', 'collect', 'counter', 'photo', 'haircut', 'dress', 'restaurant', 'double', 'horde', 'inverse', 'call']);
const HANDS = /^(give|take|badge)$/, GOOD = /^(give|take|badge|battle|fight)$/;
/** Deeds that open no box and let no time pass. */
const QUICK = /^(set|unset|music|sound|weather|sells|todo)$/;
export const TOKEN = { player: '{PLAYER}', item: '{STR_VAR_1}', pokemon: '{STR_VAR_2}', number: '{STR_VAR_3}' };
export const word = n => (n.toks[0]?.t === 'w' ? n.toks[0].v.toLowerCase() : '');
const isState = n => STATE.has(word(n)) && (n.head || word(n) === 'daily');
const some = (nodes, f) => nodes.some(n => f(n) || some(n.kids, f));
/** May the way end inside this deed? What stands after it is then not sure to come. */
const leaves = n => some([n], x => /^(end|warp)$/.test(word(x)) || (word(x) === 'ask' && norm(x.toks[1]?.v || '') === 'again'));
export const speciesSym = id => 'SPECIES_' + id.toUpperCase();

/** What surely holds when `c` does: the tests that every way of making it true shares. */
const facts = c => { const d = dnf(c); return d.length ? d[0].filter(a => d.every(l => l.some(b => b.key === a.key && b.on === a.on))) : []; };

// n counts what changed hands, free what was given for nothing
export const fresh = o => ({ n: 0, free: 0, has: new Map(), money: 0, gave: false, took: false, marked: false, touched: false, loose: [], unless: new Set(), changed: null, flags: new Map(), last: {}, stage: null, you: null, ...o });
export const copy = st => ({ ...st, has: new Map(st.has), last: { ...st.last }, loose: st.loose.slice(), flags: new Map(st.flags), stage: st.stage && new Map([...st.stage].map(([k, v]) => [k, { ...v }])), you: st.you && { ...st.you } });
function merge(list) {
	const a = copy(list[0]);
	for (const b of list.slice(1)) {
		for (const [i, n] of a.has) a.has.set(i, Math.min(n, b.has.get(i) || 0));
		a.n = Math.max(a.n, b.n); a.free = Math.max(a.free, b.free); a.money = Math.min(a.money, b.money); a.gave &&= b.gave; a.took &&= b.took; a.marked &&= b.marked; a.touched ||= b.touched; a.changed ||= b.changed;
		a.loose = [...new Set([...a.loose, ...b.loose])];
		for (const [f, v] of a.flags) if (b.flags.get(f) !== v) a.flags.delete(f);
		for (const w in a.last) if (a.last[w] !== b.last[w]) delete a.last[w];
		if (a.stage) for (const w of new Set([...a.stage.keys(), ...b.stage.keys()])) {
			const p = a.stage.get(w), q = b.stage.get(w);
			if (!p || !q || p.x !== q.x || p.y !== q.y || p.on !== q.on) a.stage.set(w, { ...(p || q), on: !!(p?.on || q?.on), lost: true });
		}
		if (a.you && b.you && (a.you.x !== b.you.x || a.you.y !== b.you.y)) a.you = { lost: true };
	}
	return a;
}
/** `SHAUNA: ` before the words of somebody with a name. */
export const named = who => (/^[A-Z][A-Z0-9 .'’-]*$/.test(who) ? `${who}: ` : '');
/** Can the box hold it? */
export function plain(node, text) {
	if (!text.trim()) refuse(node, 'T2', 'this speech is empty');
	if (/[#@]/.test(text)) refuse(node, 'T8', '# and @ cannot stand in speech');
	for (const w of text.replace(/\{\w+\}/g, 'xxxxxxx').split(/\s+/)) if (w.length > 36) refuse(node, 'T5', `the word "${w.slice(0, 12)}..." is ${w.length} letters; a line holds 36`);
}
export function choice(node, s) {
	if (s.length > 18) refuse(node, 'T6', `the choice "${s}" is ${s.length} letters; a menu holds 18`);
	if (/[{}]/.test(s)) refuse(node, 'T7', `the choice "${s}": a menu shows {...} as it stands; write the word itself`);
	plain(node, s); return s;
}

export class Play {
	/** `o`: { row, texts, mark, guard, close, stageDeed, leaving } */
	constructor(ctx, unit, label, words, o = {}) {
		Object.assign(this, { ctx, unit, words, row: null, mode: 'end', mark: null, guard: false, asks: [], after: '', tail: [], ...o });
		this.b = new Builder(ctx, unit, label, words, o.texts);
	}
	get T() { return this.ctx.T; }

	// ---- speech ----
	speech(node, st, pages, before = '') {
		const pre = new Map();
		if (pages.some(p => !p.trim())) refuse(node, 'T2', 'this speech is empty');
		const text = pages.map(p => p.replace(/\{(\w+)\}/g, (m, w) => {
			const t = TOKEN[w]; if (!t) refuse(node, 'T7', `${m} is not something speech can say; use {player} {item} {pokemon} {number}`);
			if (w !== 'player') {
				if (st.last[w] == null) refuse(node, 'T7', `${m}: nothing of that kind was named before this line`);
				pre.set(w, { op: 'buffer', dst: t.slice(1, -1), kind: w === 'pokemon' ? 'species' : w, src: w === 'item' ? this.T.itemSym(st.last.item) : w === 'pokemon' ? speciesSym(st.last.pokemon) : st.last.number });
			}
			return t;
		})).join('\n\n');
		plain(node, text); this.b.emit(...pre.values());
		return this.b.text(before + text);
	}
	say(node, st, pages, before) { const text = this.speech(node, st, pages, before); this.b.emit({ op: 'msg', text }); }
	/** A line the kit itself writes. */
	tell(text, ...pre) { this.b.emit(...pre, { op: 'msg', text: this.b.text(text) }); }

	// ---- once and daily: the memory is written straight before the last thing given, for a gift opens a box and the
	// game may be closed at every box (what is written is saved at once) ----
	note(st) { if (this.mark && !st.marked) { this.b.emit(...this.mark); st.marked = true; st.touched = true; } }
	counts(n) { return this.mode === 'give' ? HANDS.test(word(n)) : this.mode === 'set' ? word(n) === 'set' : false; }
	/** Straight before something is given. What says that it was given is written first: the memory of `once` and `daily`,
	 * and the event this way waits for ("before E: ... give X ; "..." ; set E"), though its `set` stands further down. */
	arm(st, rest) {
		if (!rest) this.note(st);
		const early = this.oneByOne ? [] : this.ahead(st).now;   // (a scene that is seen once has a memory for each gift)
		// "give X ; set E": one thing, whatever E is
		for (const n of this.tail) { if (word(n) !== 'set') break; const f = this.eventOf(n)?.flag; if (f && !early.includes(f) && st.flags.get(f) !== true && !(this.oneByOne && st.unless.has(f))) early.push(f); }
		for (const f of early) { this.b.emit({ op: 'setflag', flag: f }); st.flags.set(f, true); st.touched = true; if (st.unless.has(f)) st.loose = []; }
	}
	/** The event of a line `set E`. */
	eventOf(n) { const c = new Cursor(n); c.i = 1; return this.ctx.events.get(norm(c.words())); }
	/** The events this way waits for that are sure to be set further down: `now` before anything else is given, `late` after it. */
	ahead(st) {
		const r = { now: [], late: [] }; let to = r.now;
		for (const n of this.tail) {
			if (word(n) === 'set') { const f = this.eventOf(n)?.flag; if (f && st.unless.has(f) && st.flags.get(f) !== true) to.push(f); }
			if (some([n], x => GOOD.test(word(x)))) to = r.late;
			if (leaves(n)) break;
		}
		return r;
	}
	/** What can no longer be had when the game is closed after `set E`, in a way that is only open before E. */
	lostAfter() {
		let box = false;
		for (const n of this.tail) {
			const w = word(n); if (QUICK.test(w)) continue;
			if (some([n], x => GOOD.test(word(x)))) { if (box || !/^(give|take|badge)$/.test(w)) return n; }
			if (w !== 'take') box = true;
			if (leaves(n)) break;
		}
		return null;
	}
	modeOf(nodes) { return some(nodes, n => HANDS.test(word(n))) ? 'give' : some(nodes, n => word(n) === 'set') ? 'set' : 'end'; }
	gave(st, rest) { st.gave = true; if (!rest) this.note(st); }
	learn(st, cond) {
		for (const a of facts(cond)) {
			if (a.item && a.on) st.has.set(a.item, Math.max(st.has.get(a.item) || 0, a.n));
			if (a.money && a.on) st.money = Math.max(st.money, a.money);
			if (a.cond.flag) st.flags.set(a.cond.flag, a.cond.state);
		}
	}
	/** The way ends here. how: 'end' or 'now' (come back to it later) */
	finish(node, st, how = 'end') {
		if (how === 'end' && (this.mode === 'end' || st.gave)) this.note(st);
		if (how === 'now' && this.mark && !st.marked) this.kept(node, st);
		if (st.loose.length) refuse(st.loose[0].node, 'O1', `${st.loose[0].name} is given again and again; put it under once, daily or a price`);
		if (this.close) { this.close(node, st, how); return; }
		if (st.touched) this.b.emit({ op: 'call', label: `${this.unit.stem}_EventScript_People` });
		this.b.end();
	}

	/** `end for now` after a gift: one could come back for it for ever. */
	kept(node, st) { if (st.free) refuse(node, 'O1', 'what was given above would be given again and again, as "end for now" lets you come back; take "for now" away, or give it after the question'); }
	/** Something changed hands. */
	did(n, st, free) { st.changed ||= n; st.touched = true; st.n++; if (free && !st.took) st.free++; }

	// ---- states ----
	/** One head: { cond, mark, node } */
	head(n) {
		const { ctx, unit } = this, c = new Cursor(n), w = word(n); c.i = 1;
		const cond = () => readCond(ctx, unit, c), tag = () => (c.kind('tag') ? c.take('tag') : '');
		const more = () => (c.eat('after') || c.eat('if') ? cond() : c.eat('before') ? not(cond()) : TRUE);
		let r = { cond: TRUE, mark: null, node: n };
		if (w === 'once') {
			const flag = memory(ctx, n, ctx.N.flag(unit.path, this.words, 'ONCE', tag()));
			r = { cond: both(flagIs(flag, false), more()), mark: [{ op: 'setflag', flag }], node: n };
		} else if (w === 'daily') {
			const from = c.i;
			if (c.eat('one of')) { r.node = { ...n, kids: [...n.kids, { ...n, toks: [{ t: 'w', v: 'give' }, ...n.toks.slice(from)], kids: [], head: false }] }; c.i = c.toks.length; }
			const v = memory(ctx, n, ctx.N.vari('DAY', unit.path, tag() || this.words));
			r.mark = [{ op: 'copyvar', dst: v, src: 'VAR_DAYS' }];
			r.cond = both({ k: 'atom', key: `today ${v}`, on: false, cond: { var: v, cmp: 'ne', value: 'VAR_DAYS' } }, more());
		} else if (w === 'before' || w === 'without') r.cond = not(cond());
		else if (w === 'on' && !c.is(...DAYS)) c.unknown();
		else if (w === 'by' && !c.is('morning', 'day', 'night')) c.unknown();
		else if (w !== 'then') r.cond = cond();
		c.done(); return r;
	}
	/** The first true one speaks. `last`: nothing comes after them, so one of them must speak. */
	states(nodes, st, node, who, last) {
		const list = [], b = this.b, out = []; let bare = null, left = TRUE, join = null;
		for (const n of nodes) {
			if (isState(n) || (word(n) === 'if' && n.head)) { bare = null; list.push(this.head(n)); } else { if (!bare) list.push(bare = { cond: TRUE, mark: null, node: { ...n, kids: [] } }); bare.node.kids.push(n); }
		}
		const on = e => { out.push(e); b.goto(join ||= b.fresh('Join')); };
		list.forEach((s, i) => {
			if (!together(left, s.cond)) refuse(s.node, 'P5', 'this state can never speak: the one above is always true');
			if (last && this.before && !this.mark && !together(both(left, s.cond), this.rest)) this.unheard(s.node);
			const s2 = copy(st); this.learn(s2, both(left, s.cond));
			left = both(left, not(s.cond));
			const miss = together(left, TRUE) ? b.fresh(i === list.length - 1 ? 'Rest' : `State${i + 2}`) : null;
			if (miss) b.test(s.cond, miss); else if (i < list.length - 1) refuse(list[i + 1].node, 'P5', 'this state can never speak: the one above is always true');
			const had = [this.mark, this.mode, this.guard];
			if (s.mark) { this.mark = s.mark; this.mode = this.modeOf(s.node.kids); this.guard = true; s2.marked = false; s2.gave = false; }
			// a gift behind "before X" is safe when the same way sets X
			s2.unless = new Set([...st.unless, ...facts(s.cond).filter(a => a.cond.flag && !a.on).map(a => a.cond.flag)]);
			const e = this.list(s.node.kids, s2, false);
			if (e) { if (last) this.finish(s.node, e); else { if (s.mark) { if (this.mode === 'end' || e.gave) this.note(e); e.marked = st.marked; } e.unless = st.unless; on(e); } }
			[this.mark, this.mode, this.guard] = had;
			if (miss) b.start(miss);
		});
		if (!b.shut) { if (last) refuse(node, 'P4', `${who} says nothing when no state is true; add "then:"`); on(st); }
		if (last || !join) return null;
		b.start(join); return merge(out);
	}
	unheard(n) { this.ctx.rep.warn(n, 'P5', `this can never be heard: whenever it is true, the scene ${this.before.join(' or ')} comes first`); }
	/** All a speaker says: states, or bare deeds. */
	body(nodes, st, node, who) {
		if (!nodes.length) refuse(node, 'P4', `${who} says nothing at all`);
		const chain = nodes.some(n => word(n) === 'else');
		if (nodes.some(n => isState(n) || (word(n) === 'if' && n.head && !chain))) this.states(nodes, st, node, who, true);
		else {
			if (this.before && !together(this.rest, this.row?.cond || TRUE)) this.unheard(nodes[0]);
			const e = this.list(nodes, st, false); if (e) this.finish(node, e);
		}
	}

	// ---- deeds ----
	/** `rest`: something that counts for once or daily is still to come after this list. */
	list(nodes, st, rest) {
		if (nodes.length && isState(nodes[0])) return this.states(nodes, st, nodes[0], 'this', false);
		const beyond = this.tail, out = this.run(nodes, st, rest, beyond); this.tail = beyond; return out;
	}
	run(nodes, st, rest, beyond) {
		for (let i = 0; i < nodes.length;) {
			const n = nodes[i]; let j = i + 1;
			if (ANSWER.has(word(n)) && n.head) refuse(n, 'T2', `"${word(n)}:" answers nothing here`);
			while (j < nodes.length && nodes[j].head && ANSWER.has(word(nodes[j]))) j++;
			const more = rest || some(nodes.slice(j), x => this.counts(x));
			if (st.gave && !more && !this.counts(n) && !some([n], x => this.counts(x))) this.note(st);
			this.after = ''; const next = nodes.slice(j), stop = next.findIndex(leaves); this.tail = stop < 0 ? next.concat(beyond) : next.slice(0, stop + 1);
			st = this.deed(n, n.kids.concat(nodes.slice(i + 1, j)), st, more);
			if (!st) { if (j < nodes.length) { if (this.after === 'warp') refuse(nodes[j], 'S9', 'nothing can follow a warp'); refuse(nodes[j], 'T2', 'this is never come to; the way ended above'); } return null; }
			i = j;
		}
		return st;
	}
	/** Runs each arm on a copy and joins those that go on. arms: [{ label, nodes, learn, first }] */
	fork(st, arms, rest) {
		const b = this.b, out = [], join = b.fresh('Join'); let again = 0;
		for (const a of arms) {
			b.start(a.label); const s = copy(st); if (a.learn) this.learn(s, a.learn);
			const e = this.list(a.nodes || [], a.first ? a.first(s) || s : s, rest);
			if (e) { b.goto(join); out.push(e); } else if (this.after === 'again') again++;
		}
		this.after = again && again === arms.length ? 'again' : '';
		if (!out.length) return null;
		b.start(join); return merge(out);
	}
	pick(answers, name) {
		const a = answers.filter(n => n.head && word(n) === name && n.toks.length === 1);
		if (a[1]) refuse(a[1], 'T2', `a second "${name}:"`); return a[0]?.kids || [];
	}
	only(answers, ...names) { for (const a of answers) if (!names.includes(word(a)) || (names.length && !a.head)) refuse(a, 'T2', `"${a.toks[0]?.v}" cannot stand under this`); }

	deed(n, answers, st, rest) {
		const c = new Cursor(n), w = word(n), said = n.toks[0]?.v;
		if (c.kind('str')) { this.only(answers); const s = c.strs(); c.done(); this.say(n, st, s); return st; }
		const shout = w !== said && said === String(said).toUpperCase() && (this.actorName(said) || this.stageDeed);
		if (!shout && LATER.has(w)) later(n, w);
		if (this.stageDeed) { const r = this.stageDeed(n, c, answers, st, rest); if (r !== undefined) return r; }
		if (!shout && Object.hasOwn(DEEDS, w)) {
			const run = () => { c.i = 1; return DEEDS[w].call(this, c, answers, st, rest, n); };
			return (w === 'give' || w === 'take') && (this.oneByOne || (rest && this.mark) || (w === 'give' && !this.mark && this.ahead(st).late.length)) ? this.onlyOnce(n, run) : run();
		}
		return this.small(n, c, st, answers);
	}
	/** What is seen again, as the game was closed in the middle, must not change hands again: each thing has its own memory, set with it. */
	onlyOnce(n, run) {
		const b = this.b, end = n.toks.findIndex(t => t.t === 'str'), what = (end < 0 ? n.toks : n.toks.slice(0, end)).map(t => t.v).filter(v => /^[A-Za-z]/.test(v));
		const daily = this.mark?.[0].op === 'copyvar', own = this.own(n, 'GOT', what, daily), had = b.fresh('Had');
		b.branch(daily ? { var: own, cmp: 'eq', value: 'VAR_DAYS' } : { flag: own, state: true }, had); b.emit(daily ? { op: 'copyvar', dst: own, src: 'VAR_DAYS' } : { op: 'setflag', flag: own });
		const r = run(); b.goto(had); b.start(had); return r;
	}
	/** A memory of one deed's own: a flag, or for something daily the day. */
	own(n, kind, what, daily) {
		const N = this.ctx.N; let r;
		for (let i = 1; !r || r.clash; i++) { const words = [this.unit.path, this.words, ...what, i > 1 && String(i)]; r = N.keep(daily ? N.vari('DAY', kind, ...words) : N.flag(kind, ...words), n.toks, n, 'a gift'); }
		return r.name;
	}
	/** Outside a scene people may speak by name. */
	small(n, c, st, answers) {
		const who = c.longest(w => this.actorName(w)); if (!who) c.unknown();
		if (c.is('walks', 'runs', 'enters', 'leaves', 'faces', 'goes', 'vanishes', 'appears', 'jumps')) refuse(n, 'T2', 'people move in scenes only; write: scene TITLE  once, talk to NAME');
		if (!c.kind('str')) c.unknown();
		this.only(answers); const s = c.strs(); c.done(); this.say(n, st, s, named(who)); return st;
	}
	actorName(w) { const r = this.unit.rows.find(x => x.name && norm(x.name) === norm(w)); return r?.name || this.ctx.region.casts.get(norm(w))?.name || null; }
	itemAnd(c, st) {
		let count = c.num(); if (count) c.eat('of');
		const id = c.of(this.T.items, 'W1'); count ||= c.num() ?? 1;
		if (count < 1 || count > 999) c.fail('T2', 'how many? 1 to 999');
		st.last.item = id; st.last.number = count; return [id, count];
	}
	loose(n, st, name) { if (!this.guard && !st.took && ![...st.unless].some(f => st.flags.get(f) === true)) st.loose.push({ node: n, name }); }
	hand(n, st, rest, id, count) {
		this.arm(st, rest); this.loose(n, st, this.T.itemName(id)); const item = this.T.itemSym(id);
		// what a sign hides is found; what a person gives is received
		if (!this.row && !this.stageDeed) this.b.emit({ op: 'finditem', item, count });
		else this.b.emit({ op: 'give', item, count });
		this.did(n, st, true); st.has.set(id, (st.has.get(id) || 0) + count); st.last.item = id; st.last.number = count; this.gave(st, rest);
		if (this.row || this.stageDeed) this.tell(`{PLAYER} received ${count > 1 ? `{STR_VAR_1} x${count}` : 'one {STR_VAR_1}'}!`, { op: 'buffer', dst: 'STR_VAR_1', kind: 'item', src: item });
	}
	event(c, st, rest, n, on) {
		const w = c.words(); c.done(); const e = this.ctx.events.get(norm(w));
		if (!e) refuse(n, 'O3', `"${w}" is never set`);
		if (on && st.unless.has(e.flag) && st.flags.get(e.flag) !== true) {
			const lost = this.lostAfter(); if (lost) refuse(n, 'O8', `who closes the game after this never sees line ${lost.line} (${lost.toks[0].v} ...), for all this is only there before "${e.name}"; write this line after it`);
			this.seal?.(e.flag);
		}
		this.b.emit({ op: on ? 'setflag' : 'clearflag', flag: e.flag }); st.flags.set(e.flag, on); st.touched = true; st.changed ||= n;
		if (on) { if (st.unless.has(e.flag)) st.loose = []; if (this.mode === 'set') this.gave(st, rest); }
		return st;
	}
	wildFight(n, id, ans, st, rest, o = {}) {
		const b = this.b, held = ans.find(a => word(a) === 'caught'); this.only(ans, 'gone', 'caught', 'ran');
		if (held && o.noCatch) refuse(held, 'T2', 'this one cannot be caught ("no catching"); take "caught:" away');
		if (st.changed) refuse(n, 'S1', `a fight that can be lost comes after something has changed (line ${st.changed.line})`);
		const ran = b.fresh('Ran'), gone = b.fresh('Gone'), mine = held && b.fresh('Caught');
		if (o.keep) { b.branch({ flag: o.keep.gone, state: true }, gone); if (held) b.branch({ flag: o.keep.caught, state: true }, mine); }
		b.emit({ op: 'wildbattle', species: id, level: 1, ...(o.noCatch ? { noCatch: true } : {}), ...(o.boss ? { boss: true } : {}) });
		const first = kind => s => {
			if (o.keep) b.emit({ op: 'setflag', flag: o.keep[kind] });
			// it is gone for good from here on, so what the way out says and does must not wait for a box
			if (o.won) { b.emit(...o.won); s.took = true; this.did(n, s); s.changed = n; for (const d of this.pick(ans, kind)) { if (leaves(d)) break; if (word(d) !== 'set') continue; const f = this.eventOf(d)?.flag; if (f) { b.emit({ op: 'setflag', flag: f }); s.flags.set(f, true); } } }
		};
		b.branch({ var: 'VAR_RESULT', cmp: 'eq', value: 4 }, ran); if (held) b.branch({ var: 'VAR_RESULT', cmp: 'eq', value: 7 }, mine); b.goto(gone);
		return this.fork(st, [
			{ label: gone, nodes: this.pick(ans, 'gone'), first: first('gone') },
			...(held ? [{ label: mine, nodes: this.pick(ans, 'caught'), first: first('caught') }] : []),
			{ label: ran, nodes: this.pick(ans, 'ran') }], rest);
	}
	/** A question asked over a menu; `arms` get VAR_RESULT = their place in the list. */
	jump(arms) { arms.slice(0, -1).forEach(a => this.b.branch({ var: 'VAR_RESULT', cmp: 'eq', value: a.i }, a.label)); this.b.goto(arms.at(-1).label); }
	asked(n, st, arms, rest, top) {
		this.asks.push({ top, n: st.n }); const r = this.fork(st, arms, rest); this.asks.pop();
		if (!r && this.after === 'again') refuse(n, 'S13', 'this goes round for ever: every answer leads back to the question');
		return r;
	}
}

const DEEDS = {
	ask(c, ans, st, rest, n) {
		const b = this.b;
		if (c.eat('again')) { c.done(); const l = this.asks.at(-1); if (!l) refuse(n, 'T2', 'no question to ask again'); if (l.n !== st.n) refuse(n, 'O1', 'what changed hands since the question would do so again and again; end here, or give and take before the question'); b.goto(l.top); this.after = 'again'; return null; }
		const q = c.strs(); if (!q.length) c.unknown(); c.done(); this.only(ans, 'yes', 'no');
		const top = b.fresh('Ask'); b.goto(top); b.start(top); this.say(n, st, q);
		const no = b.fresh('No'), yes = b.fresh('Yes');
		b.emit({ op: 'prompt' }); b.branch({ var: 'VAR_RESULT', cmp: 'eq', value: 0 }, no); b.goto(yes);
		return this.asked(n, st, [{ label: yes, nodes: this.pick(ans, 'yes') }, { label: no, nodes: this.pick(ans, 'no') }], rest, top);
	},
	choose(c, ans, st, rest, n) {
		const q = c.strs(), names = [], b = this.b; if (!q.length) c.unknown();
		do { const o = c.kind('str') ? c.take('str') : c.words(); if (o) names.push(choice(n, o)); } while (c.sym(',')); c.done();
		if (names.length < 2 || names.length > 8) refuse(n, 'T2', 'write two to eight answers after the question');
		const top = b.fresh('Ask'); b.goto(top); b.start(top);
		const prompt = this.speech(n, st, q), blocks = new Map(ans.map(a => [norm(a.toks.map(t => t.v).join(' ')), a]));
		const leave = blocks.get('leave'); blocks.delete('leave');
		const arms = names.map((o, i) => { const a = blocks.get(norm(o)); blocks.delete(norm(o)); return { i, label: b.fresh(`Pick${i + 1}`), nodes: a?.kids || [] }; });
		for (const a of blocks.values()) refuse(a, 'T2', `"${a.toks.map(t => t.v).join(' ')}" is none of the answers`);
		b.emit({ op: 'multichoice', options: names, ignoreB: !leave, prompt });
		if (leave) arms.push({ i: 127, label: b.fresh('Leave'), nodes: leave.kids });
		this.jump(arms); return this.asked(n, st, arms, rest, top);
	},
	if(c, ans, st, rest, n) {
		if (!n.head) refuse(n, 'T2', 'write: if SOMETHING: and the deeds under it');
		const cond = readCond(this.ctx, this.unit, c), els = ans.filter(a => !n.kids.includes(a)); c.done(); this.only(els, 'else');
		const b = this.b, yes = b.fresh('If'), no = b.fresh('Else'), e = els[0];
		b.test(cond, no); b.goto(yes);
		const chain = e && e.toks.length > 1; if (els[1] && !chain) refuse(els[1], 'T2', 'a second else');
		return this.fork(st, [{ label: yes, nodes: n.kids, learn: cond }, { label: no, nodes: chain ? [{ ...e, toks: e.toks.slice(1) }, ...els.slice(1)] : e?.kids, learn: not(cond) }], rest);
	},
	give(c, ans, st, rest, n) {
		this.only(ans); const b = this.b;
		if (c.eat('one of')) {
			const ids = []; do ids.push(c.of(this.T.items, 'W1')); while (c.sym(',')); c.done();
			b.emit({ op: 'random', max: ids.length });
			const arms = ids.map((id, i) => ({ i, label: b.fresh(`Gift${i + 1}`), first: s => this.hand(n, s, rest, id, 1) }));
			this.jump(arms); return this.fork(st, arms, rest);
		}
		if (c.is('money')) {
			needs(this.ctx, c, 'giveMoney'); c.i++; const amount = c.num(); if (!amount) c.unknown(); c.done();
			this.arm(st, rest); this.loose(n, st, 'money'); b.emit({ op: 'givemoney', amount }); this.did(n, st, true); this.gave(st, rest); return st;
		}
		const egg = c.eat('egg');
		if (egg || c.eat('pokemon') || c.eat('pokémon')) {
			const s = c.of(this.T.species, 'W2'); needs(this.ctx, c, 'giftLevel');
			const o = { op: egg ? 'giveegg' : 'givemon', species: speciesSym(s), level: 0 };
			while (!egg && !c.end) { if (c.eat('named')) o.nickname = c.words('holding').toUpperCase(); else if (c.eat('holding')) o.item = this.T.itemSym(c.of(this.T.items, 'W1')); else if (!c.sym(',')) c.unknown(); }
			c.done(); st.last.pokemon = s; this.arm(st, rest); this.loose(n, st, s.toUpperCase()); b.emit(o); this.did(n, st, true); this.gave(st, rest);
			this.tell(`{PLAYER} received ${egg ? 'an EGG' : '{STR_VAR_2}'}!`, { op: 'buffer', dst: 'STR_VAR_2', kind: 'species', src: o.species }); return st;
		}
		const [id, count] = this.itemAnd(c, st), line = c.strs(); c.done();
		this.hand(n, st, rest, id, count); if (line.length) this.say(n, st, line);
		return st;
	},
	take(c, ans, st, rest, n) {
		this.only(ans); const b = this.b;
		if (c.eat('money')) {
			const amount = c.num(); if (!amount) c.unknown(); c.done();
			if (st.money < amount) refuse(n, 'O7', `money ${amount} is taken without a test that you have it (if money ${amount}:)`);
			b.emit({ op: 'removemoney', amount }); st.money -= amount;
		} else {
			const [id, count] = this.itemAnd(c, st); c.done();
			if ((st.has.get(id) || 0) < count) refuse(n, 'O7', `${this.T.itemName(id)} is taken without a test that you have it`);
			b.emit({ op: 'takeitem', item: this.T.itemSym(id), count }); st.has.set(id, st.has.get(id) - count);
		}
		st.took = true; this.did(n, st); this.gave(st, rest); return st;
	},
	badge(c, ans, st, rest, n) {
		this.only(ans); const { ctx } = this, w = c.words(); c.done();
		const badge = ctx.badgeNamed(w || ctx.places.get(norm(this.unit.place))?.unit.badgeName || '');
		if (!badge) refuse(n, 'T2', w ? `no badge "${w}" in region.txt` : 'which badge? this place has no line "badge NAME"');
		(badge.given ||= new Set()).add(`${n.file}:${n.line}`); badge.at = n;
		this.b.emit({ op: 'setflag', flag: badge.flag }); st.flags.set(badge.flag, true); st.touched = true; st.changed ||= n; this.gave(st, rest);
		this.tell(`{PLAYER} received the ${badge.name.toUpperCase()}!`);
		falls(ctx, n, 'badges', 'the badge is a flag; it does not show in the badge case'); return st;
	},
	set(c, ans, st, rest, n) { this.only(ans); return this.event(c, st, rest, n, true); },
	unset(c, ans, st, rest, n) { this.only(ans); return this.event(c, st, rest, n, false); },
	heal(c, ans, st, rest, n) { this.only(ans); const line = c.strs(); c.done(); this.b.emit({ op: 'special', name: 'HealPlayerParty' }, { op: 'wait', frames: 30 }); if (line.length) this.say(n, st, line); return st; },
	hall(c, ans, st, rest, n) {
		this.only(ans); if (!c.eat('of fame')) c.unknown(); needs(this.ctx, c, 'hall'); c.done();
		this.b.emit({ op: 'special', name: 'UnovaHallOfFame', region: this.ctx.region.name }); return st;
	},
	sells(c, ans, st) {
		this.only(ans);
		if (c.eat('standard')) { c.done(); this.b.emit({ op: 'openmart' }); return st; }
		needs(this.ctx, c, 'shops'); const items = [], prices = {};
		do { const id = c.of(this.T.items, 'W1'), p = c.num() ?? this.T.price(id), s = this.T.itemSym(id); if (!p) c.fail('T2', `${this.T.itemName(id)} has no price; write one after it`); items.push(s); prices[s] = p; } while (c.sym(','));
		c.done(); this.b.emit({ op: 'openmart', items, prices }); return st;
	},
	shake(c, ans, st) { this.only(ans); c.done(); this.b.emit(...[1, 2, 8, 5].map((value, i) => ({ op: 'setvar', var: `VAR_0x800${4 + i}`, value })), { op: 'special', name: 'ShakeCamera' }, { op: 'wait', frames: 50 }); return st; },
	wait(c, ans, st) { this.only(ans); const s = c.kind('w') ? parseFloat(c.t.v) : NaN; if (!(s > 0 && s <= 20)) c.fail('T2', 'write: wait 1 (seconds, up to 20)'); c.i++; c.done(); this.b.emit({ op: 'wait', frames: Math.round(s * 60) }); return st; },
	weather(c, ans, st) { this.only(ans); const w = c.words().toLowerCase(); if (!Object.hasOwn(WEATHER, w)) c.fail('W5', `no weather "${w}"`); this.b.emit({ op: 'setweather', weather: 'WEATHER_' + WEATHER[w] }); return st; },
	warp(c, ans, st, rest, n) {
		this.only(ans); if (!c.eat('to')) c.unknown(); const t = readTarget(this.ctx, this.unit, c); c.done();
		if (!t.todo && !t.spot) refuse(n, 'T2', 'where? write: warp to PLACE@spot');
		if (this.mode === 'end' || st.gave) this.note(st);
		if (st.loose.length) this.finish(n, st);
		this.leaving?.(n, st); this.after = 'warp';
		if (!t.todo) { const [x, y] = t.unit.at(n, t.spot); (this.unit.warpsTo ||= []).push({ node: n, unit: t.unit, x, y, flags: new Map([...st.flags, ...(this.leaves || [])]) }); this.b.emit({ op: 'warp', map: t.unit.mapId, x, y, coord: true }); }
		this.b.end(); return null;
	},
	end(c, ans, st, rest, n) { this.only(ans); const now = c.eat('for now'); c.done(); this.finish(n, st, now ? 'now' : 'end'); this.after = 'end'; return null; },
	teaches(c, ans, st) {
		this.only(ans); needs(this.ctx, c, 'desks'); const move = c.of(this.T.moves, 'W3', ['for']), b = this.b, poor = b.fresh('Poor'), join = b.fresh('Taught'); let pay = null;
		if (c.eat('for')) {
			const m = (c.eat('money'), c.num());
			if (m) { b.emit({ op: 'checkmoney', amount: m }); b.branch({ var: 'VAR_RESULT', cmp: 'eq', value: 0 }, poor); pay = { op: 'removemoney', amount: m }; } else { const item = this.T.itemSym(c.of(this.T.items, 'W1')); b.branch({ item, state: false }, poor); pay = { op: 'takeitem', item, count: 1 }; }
		}
		c.done(); b.emit({ op: 'special', name: 'UnovaMoveTutor', move, store: 'VAR_RESULT' }); b.branch({ var: 'VAR_RESULT', cmp: 'ne', value: 0 }, join); if (pay) b.emit(pay); b.goto(join);
		if (pay) { b.start(poor); this.tell('You cannot pay for that yet.'); b.goto(join); }
		b.start(join); return st;
	},
	name(c, ans, st) { this.only(ans); if (!c.eat('rater')) c.unknown(); needs(this.ctx, c, 'desks'); c.done(); this.b.emit({ op: 'special', name: 'UnovaNameRater' }); return st; },
	day(c, ans, st) { this.only(ans); if (!c.eat('care')) c.unknown(); needs(this.ctx, c, 'desks'); c.done(); this.b.emit({ op: 'special', name: 'UnovaDayCare', store: 'VAR_RESULT' }); return st; },
	move(c, ans, st) {
		this.only(ans); const b = this.b, w = c.oneOf('reminder', 'deleter'); if (!w) c.unknown(); c.done();
		const out = b.fresh('Desk'), egg = b.fresh('Egg'), ask = (name, store) => b.emit({ op: 'special', name, ...(store ? { store } : {}) }), hold = name => { ask(name); b.emit({ op: 'waitstate' }); };
		const is = (v, cmp, value, l) => b.branch({ var: v, cmp, value }, l);
		if (w === 'reminder') {
			const none = b.fresh('None'); hold('ChooseMonForMoveRelearner'); is('VAR_0x8004', 'ge', 6, out);
			ask('IsSelectedMonEgg', 'VAR_RESULT'); is('VAR_RESULT', 'eq', 1, egg); is('VAR_0x8005', 'eq', 0, none);
			hold('TeachMoveRelearnerMove'); b.goto(out); b.start(none); this.tell('That one has nothing to remember.'); b.goto(out);
		} else {
			const one = b.fresh('One'); hold('ChoosePartyMon'); is('VAR_0x8004', 'ge', 6, out);
			ask('IsSelectedMonEgg', 'VAR_RESULT'); is('VAR_RESULT', 'eq', 1, egg);
			ask('GetNumMovesSelectedMonHas', 'VAR_RESULT'); is('VAR_RESULT', 'eq', 1, one);
			hold('SelectMoveDeleterMove'); is('VAR_0x8005', 'eq', 4, out);
			ask('BufferMoveDeleterNicknameAndMove'); this.tell('{STR_VAR_1} should forget {STR_VAR_2}?'); b.emit({ op: 'prompt' }); is('VAR_RESULT', 'eq', 0, out);
			ask('MoveDeleterForgetMove'); this.tell('Gone. It will not even dream of it.'); b.goto(out);
			b.start(one); this.tell('It knows only one move. Leave it that.'); b.goto(out);
		}
		b.start(egg); this.tell('An EGG knows nothing yet.'); b.goto(out); b.start(out); return st;
	},
	music(c, ans, st) { needs(this.ctx, c, 'music'); this.b.emit({ op: 'music', id: c.eat('off') ? null : c.of(this.T.music, 'W5') }); c.done(); return st; },
	sound(c, ans, st) { needs(this.ctx, c, 'music'); this.b.emit({ op: 'sound', id: c.of(this.T.sounds, 'W5') }); c.done(); return st; },
	cry(c, ans, st) { needs(this.ctx, c, 'cry'); this.b.emit({ op: 'sound', id: `cry:${c.of(this.T.species, 'W2')}` }); c.done(); return st; },
	black(c, ans, st) { needs(this.ctx, c, 'black'); c.done(); this.b.emit({ op: 'black', on: true }); return st; },
	light(c, ans, st) { needs(this.ctx, c, 'black'); c.done(); this.b.emit({ op: 'black', on: false }); return st; },
	fight(c, ans, st, rest, n) {
		const row = this.row; if (!row?.species) refuse(n, 'T2', 'fight stands in a "standing" block; elsewhere write a scene with: battle wild SPECIES');
		let noCatch = false, boss = false;
		while (c.sym(',')) if (c.eat('no catching')) { needs(this.ctx, c, 'noCatch'); noCatch = true; } else if (c.eat('boss')) boss = true; else c.unknown();
		c.done();
		return this.wildFight(n, row.species, ans, st, rest, { noCatch, boss, won: [{ op: 'setflag', flag: row.gone }, { op: 'hideobj', who: row.local }] });
	},
	battle(c) { return refuse(c.node, 'T2', 'a fight like this belongs in a scene (scene TITLE  once, talk to NAME)'); },
	todo(c, ans, st, rest, n) { this.ctx.rep.todos.push({ file: n.file, line: n.line, code: 'R7', msg: `todo: "${c.str() || ''}"` }); return st; },
};
DEEDS.shop = DEEDS.sells;
