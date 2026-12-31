// scene.mjs: scenes. Who is on stage, where everybody stands at every line, and the ways they walk.
//
// `st.stage` holds a place for everybody of the map, `st.you` the player's. You may start a scene from different
// tiles: it is written once without knowing yours, and once for each tile as soon as a walk depends on it.
import { Cursor, refuse, walkBlocks } from './grammar.mjs';
import { BACK, STEP, k } from './ground.mjs';
import { classOf, newRow, readTeam, saveTeam } from './forms.mjs';
import { falls, needs } from './features.mjs';
import { key, norm, stem } from './names.mjs';
import { Play, copy, fresh, named, word } from './play.mjs';
import { TRUE, both, flagIs, not, readCond, startOf, together } from './states.mjs';
import { readTarget } from './units.mjs';
import { SIDES, entrances } from './ways.mjs';

const DIRS = ['up', 'down', 'left', 'right'];
const VERBS = ['walks', 'walk', 'runs', 'run', 'enters', 'leaves', 'leave', 'faces', 'goes', 'vanishes', 'appears', 'jumps', 'stays'];
class NeedPlayer extends Error {}

/** Is somebody there when `known` holds? 'in', 'out' or 'maybe'. */
export const presence = (cond, known) => (!together(cond, known) ? 'out' : !together(not(cond), known) ? 'in' : 'maybe');
/** The temporary flag that hides somebody a scene moves. */
export const hider = (ctx, u, row) => { row.staged = true; return (row.temp ||= ctx.N.temp(u.path, row.words)); };
const toward = (a, b) => { const dx = b.x - a.x, dy = b.y - a.y; return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); };
const seen = (you, x, y) => Math.abs(x - you.x) <= 9 && Math.abs(y - you.y) <= 7;

/** What stands behind the title: when the scene starts. */
export function openScenes(ctx, u) {
	for (const s of u.scenes) ctx.rep.guard(s.node, () => {
		const c = new Cursor(s.node); c.i = s.i;
		s.words = key(`scene ${s.title}`); s.label = `${u.stem}_EventScript_Scene${stem(s.title.toLowerCase()).replace(/[^A-Za-z0-9]/g, '')}`; s.cond = TRUE;
		while (!c.end) {
			if (c.sym(',')) continue;
			if (c.eat('step on')) {
				s.step = u.tiles(s.node, c.spot());
				while (c.sym(',')) { if (!c.kind('spot')) break; s.step.push(...u.tiles(s.node, c.spot())); }
				for (const [x, y] of s.step) if (!u.ground.open(x, y)) refuse(s.node, 'G1', `nobody can step on (${x},${y}); the tile is closed`);
			} else if (c.eat('on enter')) {
				s.enter = true;
				if (c.eat('by')) { if (c.kind('spot')) s.by = u.at(s.node, c.spot()); else { s.by = c.oneOf(...Object.keys(SIDES)); if (!s.by) c.unknown(); } }
			} else if (c.eat('talk to')) {
				const w = c.words('after', 'until', 'before', 'if'), tag = c.kind('tag') ? c.take('tag') : null;
				s.talk = u.rows.find(r => r.name && norm(r.name) === norm(w) && ['person', 'trainer'].includes(r.kind) && (!tag || r.who?.tag === tag)) || refuse(s.node, 'W10', `nobody called ${w} here; add a person line`);
			} else if (c.eat('after') || c.eat('if')) s.cond = both(s.cond, readCond(ctx, u, c));
			else if (c.eat('until') || c.eat('before')) s.cond = both(s.cond, not(readCond(ctx, u, c)));
			else c.unknown();
		}
		if ([s.step, s.enter, s.talk].filter(Boolean).length !== 1) refuse(s.node, 'T2', 'how does it start? write one of: step on @x, on enter, talk to NAME');
		if (s.every && s.enter) refuse(s.node, 'S6', 'a scene on enter runs once; "every time" is for step on and talk to');
		s.ready = true;
	});
}
/** Where a `warp to` of the region puts you down in `u`: by a talk or a lift (those are compiled), or by a scene (those come one after the other). */
function carried(ctx, u) {
	if (!ctx.carried) {
		const all = ctx.carried = ctx.units.flatMap(o => (o.warpsTo || []).map(t => [t.unit, t.x, t.y]));
		for (const o of ctx.units) for (const s of o.scenes) walkBlocks(s.node.kids, n => {
			const c = new Cursor(n); if (!c.eat('warp to')) return;
			// what is wrong with the line is said when the scene it stands in is written
			try { const t = readTarget(ctx, o, c); if (t.unit && t.spot) all.push([t.unit, ...t.unit.at(n, t.spot)]); } catch (e) { if (!e.code) throw e; }
		});
	}
	return ctx.carried.filter(t => t[0] === u && u.ground.open(t[1], t[2])).map(([, x, y]) => ({ x, y }));
}
/** The tiles you can be on when it starts. */
function startsOf(ctx, u, s) {
	if (s.step) return s.step;
	if (s.talk) {
		const { x, y } = s.talk, g = u.ground;
		return Object.values(STEP).map(([a, b]) => (g.at(x + a, y + b) === 0x80 ? [x + 2 * a, y + 2 * b] : [x + a, y + b])).filter(([a, b]) => g.open(a, b));
	}
	const all = [...entrances(ctx, u), ...(s.by ? [] : carried(ctx, u))].filter(e => !s.by || (typeof s.by === 'string' ? e.side === s.by : e.x === s.by[0] && e.y === s.by[1]));
	if (!all.length) refuse(s.node, 'O5', 'this can never happen: no way comes in there');
	return [...new Map(all.map(e => [k(e.x, e.y), [e.x, e.y]])).values()];
}

class Stage {
	constructor(ctx, u, s) { Object.assign(this, { ctx, u, s, g: u.ground, known: startOf(s) }); }
	/** Everybody's place when the curtain opens. */
	open(st) {
		st.stage = new Map();
		for (const r of this.u.rows) this.seat(st, r);
	}
	seat(st, r) { const p = r.kind === 'cast' ? 'out' : presence(r.cond, this.known); st.stage.set(r.local, { x: r.x, y: r.y, on: p !== 'out', sure: p, used: false }); }
	/** The person a name means here: who stands there now, who will after this scene, or one of the cast. */
	who(n, st, name) {
		const mine = this.u.rows.filter(r => r.name && norm(r.name) === norm(name) && r.gfx && r.kind !== 'item');
		const after = both(flagIs(this.s.flag), this.s.cond);
		let r = mine.find(m => st.stage.get(m.local)?.used) || mine.find(m => st.stage.get(m.local)?.on) || mine.find(m => m.kind !== 'cast' && presence(m.cond, after) !== 'out') || mine.find(m => m.kind === 'cast');
		if (!r) {
			const c = this.ctx.region.casts.get(norm(name)); if (!c) return null;
			r = newRow(this.ctx, this.u, n, { kind: 'cast', name: c.name, words: key(`cast ${c.name}`), gfx: 'OBJ_EVENT_GFX_' + c.picture.toUpperCase(), who: { name: c.name, said: c.name, picture: c.picture }, x: null, y: null });
		}
		if (!st.stage.has(r.local)) this.seat(st, r);
		const e = st.stage.get(r.local); e.used = true; return { r, e, id: r.local, name: r.name };
	}
	here(n, a) { if (!a.e.on) refuse(n, 'W10', `${a.name} is not here at this line; write: ${a.name} enters from SIDE to @x`); return a; }
	placed(n, a) {
		this.here(n, a);
		if (a.r.wander) refuse(n, 'S11', `${a.name} wanders, so nobody knows where ${a.name} stands; take "wanders" away`);
		if (a.e.lost) refuse(n, 'S2', `${a.name} may stand in two places here; both answers must leave ${a.name} on the same tile`);
		return a;
	}
	you(n, st) {
		if (!st.you) throw new NeedPlayer();
		if (st.you.lost) refuse(n, 'S2', 'you may stand in two places here; both answers must leave you on the same tile');
		return st.you;
	}
	/** Every tile somebody is on, but for `but`. */
	taken(n, st, but, noPlayer) {
		const out = new Set();
		for (const [id, e] of st.stage) if (e.on && !but.includes(id)) out.add(k(e.x, e.y));
		if (!noPlayer) { const y = this.you(n, st); out.add(k(y.x, y.y)); }
		return out;
	}
	path(n, st, a, goal, o = {}) {
		const shut = this.taken(n, st, [a.id, ...(o.but || [])], a.player), from = [a.e.x, a.e.y];
		if (Array.isArray(goal)) {
			const you = !a.player && this.you(n, st);
			if (you && you.x === goal[0] && you.y === goal[1]) refuse(n, 'S3', `${a.name} would walk onto you at (${goal}); send ${a.name} beside you`);
			if (shut.has(k(...goal))) refuse(n, 'S2', `somebody stands on (${goal}) already`);
		}
		const p = this.g.walk(from, goal, { shut, intoDoor: o.door });
		if (!p) refuse(n, 'S2', `no way for ${a.name} from (${from}) to ${o.said || `(${goal})`}`);
		return p;
	}
	go(b, a, dirs, mode = 'walk') {
		if (!dirs.length) return;
		b.emit({ op: 'move', who: a.id, steps: dirs.map(dir => ({ dir, mode })) });
		for (const d of dirs) { a.e.x += STEP[d][0]; a.e.y += STEP[d][1]; }
		a.e.face = dirs.at(-1);
	}
	face(b, a, dir) { b.emit({ op: 'face', who: a.id, dir }); a.e.face = dir; }
	/** The nearest tile on that side that you cannot see, or the edge; else the farthest there is. */
	wings(n, st, a, side, from) {
		const you = this.you(n, st), [dx, dy] = STEP[SIDES[side]], g = this.g, shut = this.taken(n, st, [a.id]);
		const depth = (x, y) => (x - from[0]) * dx + (y - from[1]) * dy, edge = (x, y) => !g.in(x + dx, y + dy);
		let best = null, far = 0, hit = null;
		g.walk(from, (x, y) => {
			const d = depth(x, y); if (d > far) { far = d; best = [x, y]; }
			if (d > 0 && (edge(x, y) || !seen(you, x, y))) { hit = [x, y]; return true; } return false;
		}, { shut });
		if (hit) return hit;
		if (!best) refuse(n, 'S2', `no way for ${a.name} from (${from}) towards the ${side}`);
		this.ctx.rep.warn(n, 'S2', `the ${side} side is short: you see ${a.name} ${from === undefined ? 'come' : 'come or go'} on (${best})`);
		return best;
	}
	show(b, a, x, y) {
		if (a.r.x == null) { a.r.x = x; a.r.y = y; }
		b.emit({ op: 'clearflag', flag: hider(this.ctx, this.u, a.r) }, { op: 'setobjxy', who: a.id, x, y }, { op: 'showobj', who: a.id });
		Object.assign(a.e, { x, y, on: true, lost: false });
	}
	hide(b, a) { hider(this.ctx, this.u, a.r); b.emit({ op: 'hideobj', who: a.id }); a.e.on = false; }
}

/** The deeds that only a scene has. `this` is the Play. */
function deeds(stage) {
	const { ctx, u, g } = stage;
	const player = (n, st) => ({ player: true, id: 'LOCALID_PLAYER', name: 'you', e: stage.you(n, st), r: {} });
	/** you, NAME, @x, up: which way to look from `a` */
	const look = (n, c, st, a) => {
		const d = c.oneOf(...DIRS); if (d) return d;
		if (c.eat('you')) return toward(a.e, stage.you(n, st));
		if (c.kind('spot')) { const [x, y] = u.at(n, c.spot()); return toward(a.e, { x, y }); }
		const o = person(n, c, st); if (!o) c.unknown(); return toward(a.e, stage.placed(n, o).e);
	};
	const person = (n, c, st) => { let r = null; const w = c.longest(x => (exists(x) ? x : null)); if (w) r = stage.who(n, st, w); return r; };
	const exists = w => !/[!?]|\.\.\./.test(w) && (u.rows.some(r => r.name && r.gfx && r.kind !== 'item' && norm(r.name) === norm(w)) || ctx.region.casts.has(norm(w)));
	const beside = (n, c, st, a) => {
		const you = c.eat('you'), o = you ? { e: stage.you(n, st), name: 'you' } : stage.placed(n, person(n, c, st) || c.unknown());
		const p = stage.path(n, st, a, (x, y) => Math.abs(x - o.e.x) + Math.abs(y - o.e.y) === 1 && !(k(x, y) !== k(a.e.x, a.e.y) && stage.taken(n, st, [a.id], a.player).has(k(x, y))), { said: `the side of ${o.name}` });
		return { p, o };
	};
	/** to @x | beside you | up 2 */
	const walk = (play, n, c, st, a, mode) => {
		if (c.eat('slowly')) mode = 'slow';
		if (a.player) stage.you(n, st); else stage.placed(n, a);
		const d = c.oneOf(...DIRS);
		if (d) {
			const m = c.num() ?? 1, at = [a.e.x + STEP[d][0] * m, a.e.y + STEP[d][1] * m], p = stage.path(n, st, a, at);
			if (p.length !== m) refuse(n, 'S2', `${a.name} cannot go ${m} straight ${d} from (${a.e.x},${a.e.y})`);
			c.eat('slowly') && (mode = 'slow'); c.done(); stage.go(play.b, a, p, mode); return;
		}
		if (c.eat('beside')) { const { p, o } = beside(n, c, st, a); if (c.eat('slowly')) mode = 'slow'; c.done(); stage.go(play.b, a, p, mode); stage.face(play.b, a, toward(a.e, o.e)); return; }
		if (!c.eat('to')) c.unknown();
		const s = c.spot(), p = stage.path(n, st, a, u.at(n, s)); if (c.eat('slowly')) mode = 'slow'; c.done(); stage.go(play.b, a, p, mode);
	};
	const leave = (play, n, c, st, a) => {
		stage.placed(n, a);
		if (c.eat('by')) { const at = u.at(n, c.spot()); stage.go(play.b, a, stage.path(n, st, a, at, { door: true })); } else {
			const side = c.oneOf(...Object.keys(SIDES)); if (!side) c.unknown();
			stage.go(play.b, a, stage.path(n, st, a, stage.wings(n, st, a, side, [a.e.x, a.e.y])));
		}
		stage.hide(play.b, a);
	};
	const together2 = (play, n, c, st, all) => {
		if (!c.is('walk', 'run', 'leave')) c.unknown(); const mode = c.t.v.toLowerCase() === 'run' ? 'fast' : 'walk', out = c.eat('leave'); if (!out) c.i++;
		all.forEach(a => stage.placed(n, a));
		if (out) { const i = c.i; for (const a of all) { c.i = i; leave(play, n, c, st, a); } c.done(); return; }
		if (!c.eat('to')) c.unknown();
		const goals = all.map((a, i) => { if (i) c.need(','); return u.at(n, c.spot()); }); c.done();
		if (new Set(goals.map(p => k(...p))).size < goals.length) refuse(n, 'S2', 'two of them would stand on one tile');
		const ways = all.map((a, i) => stage.path(n, st, a, goals[i], { but: all.map(o => o.id) }));
		const paths = new Map(all.map(a => [a, []]));
		if (ctx.F.has('together')) for (;;) {
			// a step for each at a time; who finds the next tile taken stands still for one, and the longest way goes first
			const now = new Set(all.map(a => k(a.e.x, a.e.y))), order = all.map((a, i) => [a, ways[i]]).filter(([, w]) => w.length).sort((p, q) => q[1].length - p[1].length);
			if (!order.length) { const [one, ...more] = all.filter(a => paths.get(a).some(s => s.dir)).map(a => ({ who: a.id, steps: paths.get(a) })); if (one) play.b.emit({ op: 'move', ...one, ...(more.length ? { also: more } : {}) }); return; }
			let went = false;
			for (const [a, w] of order) {
				const to = [a.e.x + STEP[w[0]][0], a.e.y + STEP[w[0]][1]];
				if (now.has(k(...to))) { paths.get(a).push({ mode: 'delay', frames: mode === 'fast' ? 8 : 16 }); continue; }
				now.delete(k(a.e.x, a.e.y)); now.add(k(...to)); paths.get(a).push({ dir: w[0], mode }); [a.e.x, a.e.y] = to; a.e.face = w.shift(); went = true;
			}
			if (!went) refuse(n, 'S2', 'they stand in each other\'s way; let one walk first');
		}
		while (ways.some(w => w.length)) {
			let went = false;
			all.forEach((a, i) => {
				const d = ways[i][0]; if (!d) return;
				const x = a.e.x + STEP[d][0], y = a.e.y + STEP[d][1];
				if (all.some(o => o !== a && o.e.x === x && o.e.y === y)) return;
				ways[i].shift(); stage.go(play.b, a, [d], mode); went = true;
			});
			if (!went) refuse(n, 'S2', 'they stand in each other\'s way; let one walk first');
		}
	};
	/** `with NAME (SPECIES, ...)`: who fights at your side in this one battle. */
	function friend(n, c, st) {
		needs(ctx, c, 'partner'); const a = person(n, c, st) || refuse(n, 'W10', `nobody called ${c.words()} here; add a person or a cast line`); stage.here(n, a);
		if (!c.sym('(')) refuse(n, 'P1', `${a.name} has no team; write: with ${a.name} (SPECIES, SPECIES)`);
		const id = ctx.N.own(ctx.N.trainer(u.path, a.name, stage.s.title, 'BESIDE YOU'), n, n, `${a.name} at your side`);
		saveTeam(ctx, { id, name: a.name }, classOf(ctx, a.r.who || { said: '', picture: '' }, n), readTeam(ctx, c, n)); c.need(')'); return id;
	}
	function battle(play, n, c, answers, st, rest) {
		if (c.eat('wild')) { const id = c.of(ctx.T.species, 'W2'); let noCatch = false, boss = false; while (c.sym(',')) if (c.eat('no catching')) { needs(ctx, c, 'noCatch'); noCatch = true; } else if (c.eat('boss')) boss = true; else c.unknown(); c.done();
			// a scene that starts again does not repeat this fight either: it goes on where the fight ended
			const keep = play.oneByOne ? { gone: play.own(n, 'WON', [id]), caught: answers.some(a => word(a) === 'caught') ? play.own(n, 'CAUGHT', [id]) : null } : null;
			return play.wildFight(n, id, answers, st, rest, { noCatch, boss, keep });
		}
		const teams = [], b = play.b;
		do {
			const a = person(n, c, st) || refuse(n, 'W10', `nobody called ${c.words()} here; add a person or a cast line`); stage.here(n, a); if (c.kind('tag')) c.i++;
			if (!c.sym('(')) refuse(n, 'P1', `${a.name} has no team; write: battle ${a.name} (SPECIES, SPECIES)`);
			teams.push([a, readTeam(ctx, c, n)]); c.need(')');
		} while (c.sym('&'));
		if (teams.length > 2) refuse(n, 'T2', 'two at once are the most');
		const pal = c.eat('with') ? friend(n, c, st) : null;
		c.sym(','); const may = c.eat('may lose'); c.sym(',');
		const lost = []; const words = d => { do lost.push(d.strs()); while (d.sym('&')); d.done(); };
		const old = d => { if (word(d) === 'lost' && d.toks[1]?.t === 'str') refuse(d, 'T2', `what ${teams[0][0].name} says when you win is written: beaten "..." ("lost:" is what happens when you lose)`); };
		if (c.is('lost')) old({ ...n, toks: c.toks.slice(c.i) }); if (c.eat('beaten')) words(c); c.done();
		const blocks = answers.filter(k2 => { old(k2); if (word(k2) !== 'beaten' || k2.toks[1]?.t !== 'str') return true; const d = new Cursor(k2); d.i = 1; words(d); return false; });
		if (may) play.only(blocks, 'won', 'lost'); else play.only(blocks);
		if (lost.length !== teams.length || !lost[0].length) refuse(n, 'P1', `${teams[lost.length]?.[0].name || teams[0][0].name} has no losing line; write: beaten "..."`);
		if (st.changed && !may) refuse(n, 'S1', `a fight that can be lost comes after something has changed (line ${st.changed.line})`);
		const ids = n.fighters.map((t, i) => { saveTeam(ctx, t, classOf(ctx, teams[i][0].r.who || { said: '', picture: '' }, n), teams[i][1]); return t.id; });
		const texts = lost.map(l => play.speech(n, st, l)), beside = pal ? { partner: pal } : {};
		if (teams.length === 2 && may) refuse(n, 'T4', '"may lose" against two is not built yet');
		if (may) {
			needs(ctx, c, 'canLose'); const won = b.fresh('Won'), gone = b.fresh('Lost');
			b.emit({ op: 'trainerbattle', args: [ids[0], texts[0]], canLose: true, ...beside }); b.branch({ var: 'VAR_RESULT', cmp: 'eq', value: 0 }, won); b.goto(gone);
			return play.fork(st, [{ label: won, nodes: play.pick(blocks, 'won') }, { label: gone, nodes: play.pick(blocks, 'lost') }], rest);
		}
		// a scene that starts again does not repeat a fight that is won
		const next = b.fresh('Next'); b.branch({ trainer: ids.at(-1), state: true }, next);
		if (teams.length === 2) b.emit({ op: 'battle2', a: ids[0], b: ids[1], whoA: teams[0][0].id, whoB: teams[1][0].id, loseA: texts[0], loseB: texts[1], ...beside }); else b.emit({ op: 'trainerbattle', args: [ids[0], texts[0]], ...beside });
		b.goto(next); b.start(next); return st;
	}
	return function stageDeed(n, c, answers, st, rest) {
		const b = this.b, w = word(n); c.i = 1;
		if (w === 'battle') return battle(this, n, c, answers, st, rest);
		if (w === 'you') {
			this.only(answers); const a = player(n, st); a.e = st.you = { ...a.e };
			if (c.eat('walk')) walk(this, n, c, st, a, 'walk'); else if (c.eat('run')) walk(this, n, c, st, a, 'fast');
			else if (c.eat('face')) { const d = look(n, c, st, a); c.done(); stage.face(b, a, d); } else c.unknown();
			return st;
		}
		if (w === 'everyone') {
			this.only(answers); if (!c.eat('leaves') && !c.eat('leave')) c.unknown(); const i = c.i; let any = false;
			for (const r of u.rows.slice()) { const e = st.stage.get(r.local); if (e?.on && e.used && r.gfx) { c.i = i; any = true; leave(this, n, c, st, { r, e, id: r.local, name: r.name }); } }
			if (!any) refuse(n, 'W10', 'nobody of this scene is here to leave'); c.done(); return st;
		}
		c.i = 0; const a = person(n, c, st);
		if (!a) { c.i = 0; const f = n.toks[0]?.v; if (n.toks[0]?.t === 'w' && f === f.toUpperCase() && /[A-Z]/.test(f) && n.toks.slice(1).some(t => t.t === 'str' || VERBS.includes(String(t.v).toLowerCase()))) refuse(n, 'W10', `nobody called ${f} here; add a person or a cast line`); return undefined; }
		this.only(answers);
		if (c.kind('str')) { const s = c.strs(); c.done(); stage.here(n, a); this.say(n, st, s, named(a.name)); return st; }
		if (c.is('and')) { const all = [a]; while (c.eat('and')) all.push(person(n, c, st) || refuse(n, 'W10', 'nobody of that name here; add a person or a cast line')); together2(this, n, c, st, all); return st; }
		const mark = c.oneOf('!', '?', '...', 'heart');
		if (mark) { c.done(); stage.here(n, a); falls(ctx, n, 'emote', `a short wait instead of the "${mark}"`); b.emit(ctx.F.has('emote') ? { op: 'emote', who: a.id, kind: mark } : { op: 'wait', frames: 20 }); return st; }
		if (c.eat('walks')) walk(this, n, c, st, a, 'walk');
		else if (c.eat('runs')) walk(this, n, c, st, a, 'fast');
		else if (c.eat('faces')) {
			stage.here(n, a);
			if (c.is('you') && stage.s.talk === a.r && !st.you) { c.i++; c.done(); b.emit({ op: 'faceplayer' }); return st; }
			if (!c.is(...DIRS)) stage.placed(n, a); const d = look(n, c, st, a); c.done(); stage.face(b, a, d);
		} else if (c.eat('enters')) {
			if (a.e.on) refuse(n, 'W10', `${a.name} is here already`);
			if (!c.eat('from')) c.unknown();
			const door = c.kind('spot') ? u.at(n, c.spot()) : null, side = door ? null : c.oneOf(...Object.keys(SIDES)); if (!door && !side) c.unknown();
			if (!c.eat('to')) c.unknown();
			const mark = c.i, next = c.eat('beside'); let to = null;
			if (!next) to = u.at(n, c.spot());
			const you = stage.you(n, st);
			if (to && you.x === to[0] && you.y === to[1]) refuse(n, 'S3', `${a.name} would walk onto you at (${to}); choose a tile beside you`);
			const from = door || stage.wings(n, st, a, side, to || [you.x, you.y]);
			if (stage.taken(n, st, [a.id]).has(k(...from))) refuse(n, 'S2', `somebody stands on (${from}), where ${a.name} would come in`);
			stage.show(b, a, ...from);
			if (next) { c.i = mark; walk(this, n, c, st, a, 'walk'); } else { c.done(); stage.go(b, a, stage.path(n, st, a, to)); }
		} else if (c.eat('leaves')) { leave(this, n, c, st, a); c.done(); }
		else if (c.eat('vanishes')) { c.done(); stage.here(n, a); stage.hide(b, a); }
		else if (c.eat('appears')) {
			if (a.e.on) refuse(n, 'W10', `${a.name} is here already`);
			const at = c.eat('at') || c.kind('spot') ? u.at(n, c.spot()) : a.r.kind === 'cast' ? refuse(n, 'T2', `where? write: ${a.name} appears at @x`) : [a.r.x, a.r.y]; c.done();
			if (stage.g.closed(...at)) refuse(n, 'S2', `(${at}) is a closed tile`);
			if (stage.taken(n, st, [a.id], !st.you).has(k(...at))) refuse(n, 'S3', `somebody stands on (${at})`);
			if (!st.you) throw new NeedPlayer(); stage.show(b, a, ...at);
		} else if (c.eat('goes home')) {
			c.done(); stage.placed(n, a); if (a.r.kind === 'cast') refuse(n, 'S4', `${a.name} has no place here; let ${a.name} leave`);
			stage.go(b, a, stage.path(n, st, a, [a.r.x, a.r.y])); if (a.r.faces) stage.face(b, a, a.r.faces);
		} else if (c.eat('stays')) {
			c.done(); stage.placed(n, a);
			if (a.r.kind === 'cast' || a.r.x !== a.e.x || a.r.y !== a.e.y) refuse(n, 'S4', `${a.name} cannot stay on (${a.e.x},${a.e.y}); add: person ${a.name} ... at that tile, from scene ${stage.s.title}`);
		} else if (c.eat('jumps')) { c.done(); stage.here(n, a); falls(ctx, n, 'emote', 'a short wait instead of the jump'); b.emit(ctx.F.has('emote') ? { op: 'move', who: a.id, steps: [{ mode: 'jump' }] } : { op: 'wait', frames: 16 }); }
		else c.unknown();
		return st;
	};
}

/** Nobody may be left standing who has no business there, and you must be able to go on. */
function curtain(stage, node, st, how) {
	const { ctx, u, s, g } = stage;
	let after = how === 'now' || s.every ? s.cond : flagIs(s.flag);
	for (const [f, on] of st.flags) if (f !== s.flag) after = both(after, flagIs(f, on));
	if (how === 'now' || s.every) after = both(after, s.every ? TRUE : flagIs(s.flag, false));
	for (const r of u.rows) {
		const e = st.stage.get(r.local); if (!e?.used) continue;
		const then = r.kind === 'cast' ? 'out' : presence(r.cond, after);
		if (e.on && (r.kind === 'cast' || then === 'out')) refuse(node, 'S4', `${r.name} is still on stage at the end; let ${r.name} leave, or add a person line "from scene ${s.title}"`);
		if (e.on && !e.lost && !r.wander && (e.x !== r.x || e.y !== r.y)) refuse(node, 'S4', `${r.name} ends on (${e.x},${e.y}), but the line puts ${r.name} on (${r.x},${r.y}); write: ${r.name} goes home`);
		if (e.on && e.lost) refuse(node, 'S4', `${r.name} may end in two places; write: ${r.name} goes home`);
		if (!e.on && then === 'in') refuse(node, 'S4', `${r.name} has left, but would be back at once; add to the line: until scene ${s.title}`);
	}
	const back = s.step && (s.every || how === 'now');
	if (back && !st.you) throw new NeedPlayer();
	if (back && s.step.some(([x, y]) => x === st.you.x && y === st.you.y)) refuse(node, 'S6', 'you still stand on the tile that starts it; let the scene walk you off (you walk down 1)');
	if (st.you && !st.you.lost && !(s.enter && !g.open(st.you.x, st.you.y))) {
		const shut = new Set([...st.stage.values()].filter(e => e.on).map(e => k(e.x, e.y)));
		if (!g.open(st.you.x, st.you.y) || !DIRS.some(d => g.step(st.you.x, st.you.y, g.height(st.you.x, st.you.y), d, { shut, moves: new Set() }) || g.doorAt(st.you.x, st.you.y))) refuse(node, 'S5', `you are left on (${st.you.x},${st.you.y}) with no way on`);
	}
}

function write(ctx, u, s, base, texts, at) {
	const stage = new Stage(ctx, u, s), ends = [], done = `${base}_Done`, later = `${base}_Later`, out = `${base}_Out`, people = { op: 'call', label: `${u.stem}_EventScript_People` };
	const used = new Set(), enter = ctx.N.tempVar('ENTER');
	const waits = new Set(); let forNow = false; walkBlocks(s.node.kids, n => { if (word(n) === 'end' && n.toks.length > 1) forNow = true; });
	const marks = () => (s.every ? [] : [{ op: 'setflag', flag: s.flag }, ...(s.step ? [{ op: 'setvar', var: s.var, value: 1 }] : [])]);
	const play = new Play(ctx, u, base, s.words, {
		texts, guard: !s.every, oneByOne: !s.every, stageDeed: deeds(stage),
		close(node, st, how) { if (how === 'now' && !s.every) this.kept(node, st); curtain(stage, node, st, how); ends.push({ how, from: at, you: st.you && !st.you.lost ? [st.you.x, st.you.y] : null, flags: new Map(st.flags) }); const l = how === 'now' ? later : done; used.add(l); this.b.goto(l); },
		// "until E", and here E is set: it will not be played again, so from here on it counts as seen
		seal(flag) { if (!forNow && waits.has(flag)) this.b.emit(...marks()); },
		leaving() { this.b.emit(...marks()); }, leaves: s.every ? [] : [[s.flag, true]],
	});
	const b = play.b, st = fresh({ you: at && { x: at[0], y: at[1] } });
	if (s.enter) b.emit({ op: 'setvar', var: enter, value: 0 });
	if (!s.talk) { const n = b.ops.length; if (!s.every) b.test(flagIs(s.flag, false), out); b.test(s.cond, out); if (b.ops.length > n || b.label !== base) used.add(out); }
	play.learn(st, s.cond); for (const [f, on] of st.flags) if (!on) { st.unless.add(f); waits.add(f); }
	stage.open(st);
	if (!s.node.kids.length) refuse(s.node, 'P4', 'nothing happens in this scene');
	const e = play.list(s.node.kids, st, false); if (e) play.finish(s.node.kids.at(-1), e);
	if (used.has(done)) { b.start(done); b.emit(...marks(), people); b.end(); }
	if (used.has(later)) { b.start(later); b.emit(people); b.end(); }
	if (used.has(out)) { b.start(out); b.end(); }
	b.ends = ends; return b;
}

export function scenes(ctx, u) {
	for (const s of u.scenes) if (s.ready) ctx.rep.guard(s.node, () => {
		if (s.step) s.var = ctx.N.own(ctx.N.vari('SCENE', u.path, s.title), s, s.node, `the scene ${s.title}`);
		const starts = startsOf(ctx, u, s), texts = new Map(); let one = null;
		s.starts = starts;
		try { one = write(ctx, u, s, s.label, texts, starts.length === 1 ? starts[0] : null); } catch (e) { if (!(e instanceof NeedPlayer)) throw e; }
		if (one) { one.commit(); s.ends = one.ends; s.at = starts.map(p => ({ p, label: s.label })); return; }
		if (starts.length > 8) refuse(s.node, 'S10', `you can stand on ${starts.length} tiles when this starts, and the walks depend on it; 8 are the most (let the player walk to a mark first)`);
		const kinds = new Map(); texts.clear(); s.at = []; s.ends = [];
		starts.forEach((p, i) => {
			const base = `${s.label}_At${i + 1}`; let b;
			try { b = write(ctx, u, s, base, texts, p); } catch (e) { if (e.code) e.message += ` (when you stand on ${p})`; throw e; }
			s.ends.push(...b.ends);
			const same = JSON.stringify([...b.labels]).replaceAll(base, '*'); if (!kinds.has(same)) kinds.set(same, b);
			s.at.push({ p, label: kinds.get(same).base });
		});
		for (const b of kinds.values()) b.commit();
		if (s.step) return;
		const d = new Play(ctx, u, s.label, s.words, { texts }).b;
		if (s.enter) d.emit({ op: 'setvar', var: ctx.N.tempVar('ENTER'), value: 0 });
		d.emit({ op: 'getplayerxy', x: 'VAR_0x8004', y: 'VAR_0x8005' });
		for (const { p, label } of s.at) { const miss = d.fresh('Not'); d.branch({ var: 'VAR_0x8004', cmp: 'ne', value: p[0] }, miss); d.branch({ var: 'VAR_0x8005', cmp: 'ne', value: p[1] }, miss); d.goto(label); d.start(miss); }
		d.end(); d.commit();
	});
}
export { BACK, copy };
