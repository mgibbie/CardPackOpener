// states.mjs: conditions, and the builder that turns them into jumps.
import { Cursor, refuse, shown } from './grammar.mjs';
import { badLabel, norm, stem } from './names.mjs';
import { DAYS } from './tables.mjs';

export const TRUE = { k: 'true' }, FALSE = { k: 'false' };
const FLIP = { eq: 'ne', ne: 'eq', lt: 'ge', ge: 'lt', gt: 'le', le: 'gt' };
export const flagIs = (flag, state = true) => ({ k: 'atom', key: flag, on: state, cond: { flag, state } });
export const both = (...a) => { const l = a.filter(x => x && x.k !== 'true'); return l.length > 1 ? { k: 'and', a: l } : l[0] || TRUE; };
export const either = (...a) => (a.length > 1 ? { k: 'or', a } : a[0]);
export function not(c) {
	if (c.k === 'true') return FALSE; if (c.k === 'false') return TRUE;
	if (c.k === 'and') return { k: 'or', a: c.a.map(not) };
	if (c.k === 'or') return { k: 'and', a: c.a.map(not) };
	const t = c.cond;
	return { ...c, on: !c.on, cond: 'cmp' in t ? { ...t, cmp: FLIP[t.cmp] } : { ...t, state: !t.state } };
}
/** or of ands, each a list of atoms */
export function dnf(c) {
	if (c.k === 'true') return [[]]; if (c.k === 'false') return [];
	if (c.k === 'atom') return [[c]];
	if (c.k === 'or') return c.a.flatMap(dnf);
	return c.a.map(dnf).reduce((all, d) => all.flatMap(x => d.map(y => [...x, ...y])), [[]]);
}
/** Two answers that cannot both be true: the thing and its opposite, or two events of one `only one of` line. */
const apart = (x, y) => (x.key === y.key ? x.on !== y.on : x.on && y.on && !!x.one && x.one === y.one);
/** Can both be true at once? */
export const together = (a, b) => dnf(both(a, b)).some(l => !l.some((x, i) => l.some((y, j) => j > i && apart(x, y))));
/** When a scene waits to be played: not played yet (unless it is one for every time), and its own condition. */
export const startOf = s => both(s.every ? TRUE : flagIs(s.flag, false), s.cond);
/** The plain "flag is set" this condition is, or null. */
export const plainFlag = c => (c.k === 'atom' && !c.pre && 'flag' in c.cond && c.cond.state ? c.cond.flag : null);
export const atomsOf = c => (c.k === 'atom' ? [c] : (c.a || []).flatMap(atomsOf));

/** Words -> a condition. `unit` is the map it is asked on. */
export function readCond(ctx, unit, c) {
	const or = () => { const a = [and()]; while (c.eat('or')) a.push(and()); return either(...a); };
	const and = () => { const a = [one()]; while (c.eat('and')) a.push(one()); return a.length > 1 ? { k: 'and', a } : a[0]; };
	const one = () => {
		if (c.eat('not')) return not(one());
		if (c.sym('(')) { const r = or(); c.need(')'); return r; }
		return phrase();
	};
	const result = (key, pre, cmp, value) => ({ k: 'atom', key, on: true, pre, cond: { var: 'VAR_RESULT', cmp, value } });
	const item = n => {
		const id = c.of(ctx.T.items, 'W1', ['and', 'or']), sym = ctx.T.itemSym(id);
		return n > 1 ? { ...result(`item ${id} ${n}`, [{ op: 'hasitem', item: sym, count: n, store: 'VAR_RESULT' }], 'eq', 1), item: id, n } : { k: 'atom', key: `item ${id}`, on: true, cond: { item: sym, state: true }, item: id, n: 1 };
	};
	const phrase = () => {
		const start = c.i;
		if (c.end) c.fail('T2', 'a condition is missing here');
		if (c.eat('item')) return item(1);
		if (c.kind('w') && /^\d+$/.test(c.t.v) && c.toks[c.i + 1]?.v?.toLowerCase?.() === 'of') { const n = c.num(); c.eat('of'); c.eat('item'); return item(n); }
		if (c.is('money', 'friendship', 'seen', 'caught') && /^\d+$/.test(c.toks[c.i + 1]?.v || '')) {
			const w = c.t.v.toLowerCase(); c.i++; const n = c.num();
			if (w === 'money') return { ...result(`money ${n}`, [{ op: 'checkmoney', amount: n }], 'eq', 1), money: n };
			if (w === 'friendship') return result(`friendship ${n}`, [{ op: 'special', name: 'GetFirstPokemonHappiness', store: 'VAR_RESULT' }], 'ge', n);
			return { k: 'atom', key: `${w} ${n}`, on: true, pre: [{ op: 'setvar', var: 'VAR_0x8004', value: 1 }, { op: 'special', name: 'GetPokedexCount' }], cond: { var: w === 'seen' ? 'VAR_0x8005' : 'VAR_0x8006', cmp: 'ge', value: n } };
		}
		if (c.is(...DAYS)) { const d = DAYS.indexOf(c.t.v.toLowerCase()); c.i++; return { k: 'atom', key: `weekday ${d}`, on: true, cond: { var: 'VAR_WEEKDAY', cmp: 'eq', value: d } }; }
		if (c.eat('scene')) {
			const s = c.longest(w => ctx.scenes.find(s => norm(s.title) === norm(w)), 12);
			if (!s) c.fail('O3', `no scene "${c.words('and', 'or')}"`);
			return { ...flagIs(s.flag), scene: s };
		}
		if (c.eat('outside')) {
			const o = c.longest(w => ctx.region.outside.get(norm(w)));
			if (!o) c.fail('O3', `"${c.words('and', 'or')}" is no outside line of region.txt`);
			return flagIs(o);
		}
		if (c.eat('you are')) {
			const w = c.oneOf('a girl', 'a boy'); if (!w) c.fail('T2', 'write: you are a girl, or: you are a boy');
			if (!ctx.F.has('gender')) c.fail('R5', 'needs an engine part this checkout has not got (gender: whether you are a boy or a girl)');
			return { ...result('girl', [{ op: 'checkplayergender', store: 'VAR_RESULT' }], 'eq', w === 'a girl' ? 1 : 0), key: 'girl', on: w === 'a girl' };
		}
		if (c.eat('today')) { const t = c.take('tag'); if (!t) c.fail('T2', 'write: today #word'); return { k: 'atom', key: `today ${t}`, on: true, cond: { var: ctx.N.as(ctx.N.vari('DAY', unit.path, t)), cmp: 'eq', value: 'VAR_DAYS' } }; }
		// "before badge": the badge of this place
		if (c.is('badge') && (c.i + 1 >= c.toks.length || c.toks[c.i + 1].t === 'sym' || /^(and|or)$/i.test(c.toks[c.i + 1].v))) {
			const own = ctx.badgeNamed(ctx.places.get(norm(unit.place))?.unit.badgeName || '');
			if (!own) c.fail('T2', 'which badge? this place has no line "badge NAME"');
			c.i++; return { ...flagIs(own.flag), badge: own };
		}
		// longest first: an event's name may hold any word
		const ev = c.longest(w => ctx.events.get(norm(w)), 12);
		if (ev) {
			const words = c.toks.slice(start, c.i).map(t => t.v).join(' ');
			if (ctx.T.items.find(words)) c.fail('W9', `"${words}" is both an event and an item; write "item ${words}"`);
			const foe = / beaten$/i.test(words) && ctx.trainerNamed(unit, words.replace(/ beaten$/i, ''));
			if (foe) c.fail('W9', `"${words}" is both an event and a fight with ${foe.said}; give the event another name`);
			ev.asked.push(c.node); return { ...flagIs(ev.flag), event: ev, one: ctx.region.only.get(norm(ev.name)) };
		}
		const who = c.longest(w => (ctx.trainerNamed(unit, w) ? w : null), 8);
		if (who) {
			const tag = c.kind('tag') ? c.take('tag') : null, tr = ctx.trainerNamed(unit, who, tag);
			if (!tr) c.fail('W10', tag ? `no trainer ${who} #${tag}` : `there is more than one fight with ${who}; write: ${who} #tag beaten`);
			if (!c.eat('beaten')) c.fail('T2', `write: ${who} beaten`);
			return beaten(tr);
		}
		const badge = c.longest(w => ctx.badgeNamed(w));
		if (badge) return { ...flagIs(badge.flag), badge };
		if (c.is('morning', 'day', 'night')) { const w = c.t.v.toLowerCase(); c.i++; return clock(ctx, c, w); }
		const mon = c.longest(w => ctx.T.species.find(w));
		if (mon && c.eat('in the party')) return result(`party ${mon}`, [{ op: 'setvar', var: 'VAR_0x8004', value: 'SPECIES_' + mon.toUpperCase() }, { op: 'special', name: 'DoesPlayerPartyContainSpecies', store: 'VAR_RESULT' }], 'eq', 1);
		c.i = start;
		if (c.longest(w => ctx.T.items.find(w))) { c.i = start; return item(1); }
		return c.fail('O3', `"${c.words('and', 'or') || shown([c.t])}" is asked about but never set`);
	};
	const r = or();
	return r;
}
export const beaten = tr => ({ k: 'atom', key: tr.id, on: true, cond: { trainer: tr.id, state: true }, trainer: tr });
export function clock(ctx, c, word) {
	if (!ctx.F.has('clock')) c.fail('R5', `"${word}" needs an engine part this checkout has not got (clock)`);
	return { k: 'atom', key: `clock ${word}`, on: true, pre: [{ op: 'special', name: 'UnovaTime', mask: { morning: 1, day: 2, night: 4 }[word], store: 'VAR_RESULT' }], cond: { var: 'VAR_RESULT', cmp: 'eq', value: 1 } };
}

/** Writes ops into labels. One block is open at a time. */
export class Builder {
	constructor(ctx, unit, base, words, texts) {
		Object.assign(this, { ctx, unit, base, words, texts: texts || new Map(), labels: new Map(), n: new Map() });
		this.start(base);
	}
	start(label) { this.label = label; this.ops = []; this.labels.set(label, this.ops); this.shut = false; return label; }
	fresh(suffix) { const n = (this.n.get(suffix) || 0) + 1; this.n.set(suffix, n); return `${this.base}_${suffix}${n > 1 || /^(Else|Next|Ok|Or)$/.test(suffix) ? n : ''}`; }
	emit(...ops) { if (!this.shut) this.ops.push(...ops); return this; }
	goto(label) { this.emit({ op: 'goto', label }); this.shut = true; }
	end() { this.emit({ op: 'end' }); this.shut = true; }
	branch(cond, label) { this.emit({ op: 'branch', kind: 'goto', cond, label }); }
	/** Go on here if `c` holds, else jump to `miss`. */
	test(c, miss) {
		if (c.k === 'true') return;
		if (c.k === 'false') { this.goto(miss); return; }
		if (c.k === 'atom') { if (c.pre) this.emit(...c.pre); this.branch(not(c).cond, miss); return; }
		if (c.k === 'and') { for (const a of c.a) this.test(a, miss); return; }
		const ok = this.fresh('Ok');
		c.a.forEach((a, i) => {
			const last = i === c.a.length - 1, next = last ? miss : this.fresh('Or');
			this.test(a, next); this.goto(ok);
			if (!last) this.start(next);
		});
		this.start(ok);
	}
	/** A line of speech gets a label; the same words get the same one. */
	text(s) {
		if (!this.texts.has(s)) this.texts.set(s, `${this.unit.stem}_Text_${this.words}_${this.texts.size + 1}`);
		return this.texts.get(s);
	}
	/** Hands the finished labels to the map. */
	commit() {
		for (const [l, ops] of this.labels) {
			if (badLabel(l)) refuse(this.unit.node, 'T2', `the name ${l} means something of its own to the engine; use other words`);
			if (this.unit.scripts[l]) refuse(this.unit.node, 'P3', `two things here would be called ${l}; use a #tag`);
			this.unit.scripts[l] = ops;
		}
		for (const [s, l] of this.texts) this.unit.strings[l] = s;
	}
}
export const labelFor = (unit, ...words) => `${unit.stem}_EventScript_${words.filter(Boolean).map(stem).join('_')}`;
export { Cursor };
