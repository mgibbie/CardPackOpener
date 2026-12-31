// speak.mjs: the script of everything you can talk to or press: people, trainers, balls, signs, levers, lifts.
import { Cursor, refuse } from './grammar.mjs';
import { falls, needs } from './features.mjs';
import { memory, readTeam, saveTeam } from './forms.mjs';
import { key, norm } from './names.mjs';
import { Play, TOKEN, choice, copy, fresh, plain } from './play.mjs';
import { both, flagIs, not, startOf } from './states.mjs';

const strs = (n, from = 1) => { const c = new Cursor(n); c.i = from; const s = c.strs(); return s; };
/** The deeds of `talk "..."`, `won: a ; b`: what stands behind the word, then the block. */
export function under(n) {
	const toks = n.toks.slice(1); while (toks[0]?.t === 'sym' && toks[0].v === ',') toks.shift();
	return (toks.length ? [{ ...n, toks, kids: [], head: false }] : []).concat(n.kids);
}
const never = ctx => ({ flag: ctx.N.never(), state: false });
const result = value => ({ var: 'VAR_RESULT', cmp: 'eq', value });

/** What is known when somebody is there to be spoken to: his own condition holds. */
function known(p, row) {
	const st = fresh(); p.learn(st, row.cond);
	for (const [f, on] of st.flags) if (!on) st.unless.add(f);
	return st;
}
/** `scene X  once, talk to NAME`: the first thing his script asks. His own words come only when no such scene waits. */
function scenes(p, row) {
	for (const s of p.unit.scenes) {
		if (s.talk !== row) continue;
		p.rest = both(p.rest, not(startOf(s))); p.before = [...(p.before || []), s.title];
		const miss = p.b.fresh('NoScene');
		if (!s.every) p.b.test(flagIs(s.flag, false), miss);
		if (s.cond) p.b.test(s.cond, miss);
		p.b.goto(s.label); p.b.start(miss);
	}
}

function person(ctx, u, row) {
	const p = new Play(ctx, u, row.label, row.words, { row }), b = p.b;
	if (row.trade) { b.end(); b.commit(); trade(ctx, u, row); return; }
	if (!row.sits && !row.species) b.emit({ op: 'faceplayer' });
	scenes(p, row);
	if (row.nurse) nurse(ctx, p, row); else p.body(row.kids, known(p, row), row.node, row.name || row.words.toLowerCase());
	b.commit();
}
function nurse(ctx, p, row) {
	const b = p.b, words = { ask: ['Welcome in. Shall I look after your POKéMON for a moment?'], done: ['There. They are all well again.'], no: ['Come back whenever you like.'] };
	for (const k of row.words2) {
		const w = norm(k.toks[0]?.v);
		if (k.toks[0]?.t === 'str') { words.ask = strs(k, 0); continue; }
		if (!words[w]) refuse(k, 'T2', 'under a nurse write: ask "...", done "..." or no "..."'); words[w] = strs(k);
	}
	const no = b.fresh('No'), st = fresh();
	p.say(row.node, st, words.ask); b.emit({ op: 'prompt' }); b.branch(result(0), no);
	b.emit({ op: 'special', name: 'HealPlayerParty' }, { op: 'wait', frames: 60 });
	if (ctx.F.has('healPoint')) b.emit({ op: 'special', name: 'SetHealPoint' });
	p.say(row.node, st, words.done); b.end(); b.start(no); p.say(row.node, st, words.no); b.end();
}
/** `trade WANT for GIVE named X, holding Y`: the engine holds the whole talk itself. WANT may be `anything`. */
function trade(ctx, u, row) {
	const c = new Cursor(row.trade); c.i = 1; const T = ctx.T;
	const any = c.eat('anything'), want = any ? 'any' : c.of(T.species, 'W2', ['for']); if (!c.eat('for')) c.unknown();
	if (any) needs(ctx, c, 'tradeAny');
	const t = { source: ctx.R.toLowerCase(), want, give: c.of(T.species, 'W2', ['named', 'holding']), nickname: null, otName: key(row.name).replace(/_/g, ' ').slice(0, 10), otId: [...row.name].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) % 65536, 7), heldItem: null };
	while (!c.end) { if (c.eat('named')) t.nickname = c.words('holding').toUpperCase().slice(0, 10); else if (c.eat('holding')) t.heldItem = c.longest(w => T.held.find(w)) || c.of(T.items, 'W1'); else if (!c.sym(',')) c.unknown(); }
	t.nickname ||= t.give.toUpperCase().slice(0, 10);
	for (const k of row.trade.kids) {
		const w = norm(k.toks[0]?.v); if (!['ask', 'no', 'done'].includes(w)) refuse(k, 'T2', 'under a trade write: ask "...", no "..." or done "..."');
		const said = strs(k).map(s => s.replace(/\{(\w+)\}/g, (m, x) => (x === 'player' ? TOKEN.player : refuse(k, 'T7', `${m}: under a trade only {player} can be said`))));
		said.forEach(s => plain(k, s)); t[w] = said.join('\n\n');
	}
	if (t.ask || t.no || t.done) falls(ctx, row.trade, 'tradeWords', 'the engine says its own words');
	u.trades.push({ id: ctx.N.own(`${ctx.R}_${key(u.path)}_${row.words}`, row.trade.toks, row.trade, `the trade with ${row.name}`), row: t, who: `${u.stem}:${row.label}` });
}

function trainer(ctx, u, row) {
	const p = new Play(ctx, u, row.label, row.words, { row }), b = p.b, st = fresh(), two = row.first, [A, B] = row.node.trainers;
	const line = (w, i) => p.speech(row[w].node || row.node, st, row[w][i]);
	const meet = line('meet', 0), lost = line('lost', 0), after = `${row.label}_After`, open = { op: 'branch', kind: 'goto', cond: never(ctx), label: after };
	// what stands behind the fight is what the engine runs at every later talk: the always-true branch, or a pair's goto.
	// Each of a pair has a script of his own, for either may be the one who sees you
	const both = two && [{ op: 'msg', text: meet }, { op: 'msg', text: line('meet', 1) }, { op: 'battle2', a: A.id, b: B.id, whoA: row.local, whoB: two.local, loseA: lost, loseB: line('lost', 1) }];
	if (two) { b.emit(...both); b.goto(after); } else b.emit({ op: 'trainerbattle', args: [A.id, meet, lost] }, open, { op: 'end' });
	b.start(after); b.emit({ op: 'call', label: `${u.stem}_EventScript_People` });
	const talk = `${row.label}_Talk`; let flag = null;
	if (row.won) {
		flag = memory(ctx, row.won, ctx.N.flag(u.path, row.words, 'WON')); const kids = under(row.won);
		b.branch({ flag, state: true }, talk);
		Object.assign(p, { mark: [{ op: 'setflag', flag }], guard: true }); p.mode = p.modeOf(kids) === 'give' ? 'give' : 'end';
		const e = p.list(kids, fresh(), false); if (e) { p.note(e); p.finish(row.won, e); }
		Object.assign(p, { mark: null, guard: false, mode: 'end' });
	} else b.goto(talk);
	b.start(talk); b.emit({ op: 'faceplayer' }); scenes(p, row);
	if (row.rematch) rematch(ctx, u, p, row);
	const [mine, his] = split(row.talk);
	p.body(mine, fresh(), row.talk, row.name); b.commit();
	if (two) second(ctx, u, row, his || mine, both, flag);
}
/** `talk "A" & "B"` */
function split(n) {
	const i = n.toks.findIndex(t => t.t === 'sym' && t.v === '&');
	return i < 0 ? [under(n), null] : [under({ ...n, toks: n.toks.slice(0, i), kids: [] }), under({ ...n, toks: [n.toks[0], ...n.toks.slice(i + 1)], kids: [] })];
}
/** The other one of two: the same fight, his own talk after. What `won:` hands over comes from the first one's script. */
function second(ctx, u, row, talk, both, flag) {
	const r = row.first, p = new Play(ctx, u, r.label, r.words, { row: r }), b = p.b, later = b.fresh('Talk');
	b.emit(...both); b.goto(later);
	b.start(later); b.emit({ op: 'call', label: `${u.stem}_EventScript_People` });
	if (flag) b.branch({ flag, state: false }, `${row.label}_After`);
	b.emit({ op: 'faceplayer' }); p.body(talk, fresh(), row.talk, r.name); b.commit();
}
/** `rematch daily, team A, B or C, D` (one of the teams, by lot) with `ask "..."` and `beaten "..."` under it. */
function rematch(ctx, u, p, row) {
	const n = row.rematch, c = new Cursor(n), b = p.b; c.i = 1;
	if (!c.eat('daily')) c.fail('T2', 'write: rematch daily, team SPECIES, SPECIES');
	c.sym(','); if (!c.eat('team')) c.unknown();
	const parties = []; do parties.push(readTeam(ctx, c, n)); while (c.eat('or')); c.done();
	const words = { ask: ['Once more, for the joy of it?'], lost: row.lost[0] };
	for (const k of n.kids) { const said = norm(k.toks[0]?.v), w = said === 'beaten' ? 'lost' : said; if (!words[w]) refuse(k, 'T2', 'under a rematch write: ask "..." or beaten "..."'); words[w] = strs(k); }
	const ids = parties.map((_, i) => ctx.N.own(ctx.N.trainer(u.path, row.name, i ? `REMATCH ${i + 1}` : 'REMATCH'), i ? parties[i] : n.toks, n, `the rematch of ${row.name}`)), day = memory(ctx, n, ctx.N.vari('DAY', u.path, row.words, 'REMATCH')), rest = b.fresh('NoRematch'), st = fresh();
	ids.forEach((id, i) => saveTeam(ctx, { id, name: row.trainer.name }, ctx.teams[row.trainer.id.replace(/^TRAINER_/, '')]?.class || 'Trainer', parties[i]));
	b.branch({ var: day, cmp: 'eq', value: 'VAR_DAYS' }, rest);
	p.say(n, st, words.ask); b.emit({ op: 'prompt' }); b.branch(result(0), rest);
	const lost = p.speech(n, st, words.lost), fight = id => { b.emit({ op: 'trainerbattle', args: [id, lost] }, { op: 'copyvar', dst: day, src: 'VAR_DAYS' }); b.end(); };
	if (ids.length > 1) { const ways = ids.map((id, i) => ({ i, label: b.fresh(`Team${i + 1}`) })); b.emit({ op: 'random', max: ids.length }); p.jump(ways); ways.forEach(w => { b.start(w.label); fight(ids[w.i]); }); } else fight(ids[0]);
	b.start(rest);
}

/** A ball with a count or a condition: it needs a script of its own. */
function ball(ctx, u, row) {
	const p = new Play(ctx, u, row.label, row.words, { row });
	// `finditem` gives and opens its box: what says that it is taken stands before it, for the game may be closed at the box
	p.b.emit({ op: 'setflag', flag: row.own }, { op: 'hideobj', who: 'VAR_LAST_TALKED' }, { op: 'finditem', item: ctx.T.itemSym(row.item), count: row.count }, { op: 'call', label: `${u.stem}_EventScript_People` });
	p.b.end(); p.b.commit();
}
function sign(ctx, u, s) { const p = new Play(ctx, u, s.label, s.words, {}); p.body(s.kids, known(p, s), s.node, s.name); p.b.commit(); }

/** A thing on the ground that is pressed: it gets a sign row. */
function press(ctx, u, o, word, i = '') {
	const words = key(`${word} ${o.spot.name || `${o.x} ${o.y}`} ${o.spot.name && (o.spot.dx || o.spot.dy) ? `${o.x} ${o.y}` : ''} ${i}`);
	const label = `${u.stem}_EventScript_${words.split('_').map(w => w[0] + w.slice(1).toLowerCase()).join('')}`;
	u.signs.push({ kind: 'sign', name: `the ${word}`, node: o.node, x: o.x, y: o.y, cond: { k: 'true' }, kids: [], words, label, made: true });
	return new Play(ctx, u, label, words, {});
}
function quiz(ctx, u, q) {
	const p = press(ctx, u, q, 'quiz'), b = p.b, st = fresh(), prompt = p.speech(q.node, st, q.ask);
	p.only(q.kids, 'right', 'wrong'); q.options.forEach(o => choice(q.node, o));
	const right = b.fresh('Right'), wrong = b.fresh('Wrong');
	b.emit({ op: 'multichoice', options: q.options, ignoreB: true, prompt }); b.branch(result(q.right), right); b.goto(wrong);
	const e = p.fork(st, [{ label: right, nodes: p.pick(q.kids, 'right') }, { label: wrong, nodes: p.pick(q.kids, 'wrong') }], false);
	if (e) p.finish(q.node, e); b.commit();
}
function order(ctx, u, o) {
	const at = o.at.map(a => a[0].text).join(' '), count = ctx.N.tempVar(u.path, 'order', at), flag = memory(ctx, o.node, ctx.N.flag('ORDER', u.path, at));
	o.at.forEach(([spot, [x, y]], i) => {
		const p = press(ctx, u, { node: o.node, spot, x, y }, 'press'), b = p.b, st = fresh(), last = i === o.at.length - 1;
		p.only(o.kids, 'done', 'wrong');
		const idle = b.fresh('Idle'), right = b.fresh('Right');
		b.branch({ flag, state: true }, idle); b.branch({ var: count, cmp: 'eq', value: i }, right);
		b.emit({ op: 'setvar', var: count, value: 0 });
		const w = p.pick(o.kids, 'wrong'), e = w.length ? p.list(w, copy(st), false) : (p.tell('Clack! It springs back out.'), copy(st));
		if (e) p.finish(o.node, e);
		b.start(right); b.emit({ op: 'setvar', var: count, value: i + 1 });
		if (last) {
			Object.assign(p, { mark: [{ op: 'setflag', flag }], guard: true, mode: 'end' }); const s = copy(st); p.note(s);
			const d = p.pick(o.kids, 'done'), r = d.length ? p.list(d, s, false) : (p.tell('Click! Something moves.'), s); if (r) p.finish(o.node, r);
			Object.assign(p, { mark: null, guard: false });
		} else { p.tell('Click!'); b.end(); }
		b.start(idle); p.tell('It is pressed in already.'); b.end(); b.commit();
	});
}
function lever(ctx, u, s) {
	const p = press(ctx, u, s, 'switch'), b = p.b, no = b.fresh('No'), off = b.fresh('Off'), people = { op: 'call', label: `${u.stem}_EventScript_People` };
	p.say(s.node, fresh(), s.ask); b.emit({ op: 'prompt' }); b.branch(result(0), no); b.branch({ flag: s.flag, state: true }, off);
	b.emit({ op: 'setflag', flag: s.flag }, people); b.end(); b.start(off); b.emit({ op: 'clearflag', flag: s.flag }, people); b.end(); b.start(no); b.end(); b.commit();
}
function lift(ctx, u, l) {
	const p = press(ctx, u, l, 'lift'), b = p.b, arms = l.stops.map((s, i) => ({ i, s, label: b.fresh(`Floor${i + 1}`) }));
	l.stops.forEach(s => choice(l.node, s.name));
	const out = b.fresh('Stay');
	b.emit({ op: 'multichoice', options: l.stops.map(s => s.name), ignoreB: false, prompt: p.speech(l.node, fresh(), ['Which floor?']) });
	arms.forEach(a => b.branch(result(a.i), a.s.unit === u ? out : a.label)); b.goto(out);
	for (const a of arms) if (a.s.unit !== u) {
		const [x, y] = a.s.unit.at(l.node, a.s.spot); (u.warpsTo ||= []).push({ node: l.node, unit: a.s.unit, x, y, flags: new Map() });
		b.start(a.label); b.emit({ op: 'warp', map: a.s.unit.mapId, x, y, coord: true }); b.end();
	}
	b.start(out); b.end(); b.commit();
}

export function speak(ctx, u) {
	const each = (list, f) => { for (const o of list || []) ctx.rep.guard(o.node, () => f(ctx, u, o)); };
	each(u.rows.filter(r => r.x != null && ((r.kind === 'person' && !r.second) || r.kind === 'standing')), person);
	// a trainer with a part missing has been refused already
	each(u.rows.filter(r => r.kind === 'trainer' && r.meet && r.lost && r.talk && (!r.first || (r.meet[1] && r.lost[1]))), trainer);
	each(u.rows.filter(r => r.kind === 'item' && !r.plain), ball);
	each(u.signs.filter(s => !s.made), sign);
	each(u.quizzes, quiz); each(u.orders, order); each(u.switches, lever); each(u.lifts, lift);
}
