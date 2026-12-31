// collect.mjs: before anything is compiled, every name the region gives: events, scenes, trainers, badges, people.
import { Cursor, refuse, walkBlocks } from './grammar.mjs';
import { key, norm } from './names.mjs';

const CAPS = /^[A-Z][A-Z0-9.'’♀♂-]*$/;
const own = (ctx, w) => { const p = ctx.region.pictures.get(norm(w)); if (p) ctx.region.used.add(`picture ${norm(w)}`); return p; };
const findPicture = (ctx, w) => own(ctx, w) || ctx.T.pictures.find(w) || ctx.T.monPictures.find(w);

/** `[NAME] picture`, or for two: `NAME & NAME picture & picture`. Gives [{ name, picture, tag }]. */
export function readWho(ctx, c, bare) {
	const segs = [[]];
	while (!c.end && !c.kind('spot') && !c.atSep && !c.kind('tag')) { if (c.sym('&')) { segs.push([]); continue; } if (!c.kind('w')) c.unknown(); segs.at(-1).push(c.t.v); c.i++; }
	const tag = c.kind('tag') ? c.take('tag') : null;
	if (segs.length > 3 || segs.some(s => !s.length)) c.unknown();
	const one = (words, allowNone) => {
		for (let i = 0; i < words.length; i++) {
			if (!words.slice(0, i).every(w => CAPS.test(w))) break;
			const p = findPicture(ctx, words.slice(i).join(' '));
			if (p) return { name: words.slice(0, i).join(' '), picture: p, said: words.slice(i).join(' ') };
		}
		if (allowNone && words.every(w => CAPS.test(w))) return { name: words.join(' '), picture: null };
		let i = 0; while (i < words.length - 1 && CAPS.test(words[i])) i++;
		const w = words.slice(i).join(' ');
		return c.fail('W4', w ? `no picture "${w}"${ctx.T.pictures.hint(w)}` : 'a picture is missing here');
	};
	if (segs.length === 1) return [{ ...one(segs[0], bare), tag }];
	const a = one(segs[0], true), b = one(segs[1], false), d = segs[2] ? one(segs[2], false) : b;
	return [{ ...a, picture: a.picture || b.picture, said: a.said || b.said, tag }, { ...b, picture: d.picture, said: d.said, tag }];
}

export function collect(ctx) {
	const { N, rep } = ctx;
	// a badge that went out once keeps its number, wherever it stands in the line now
	const old = ctx.ledger?.badges || {}, taken = new Set(Object.values(old)); let free = 0;
	for (const b of ctx.region.badges) { b.n = old[N.as(b.name)] || 0; if (!b.n) { do free++; while (taken.has(free)); b.n = free; } b.flag = N.badge(b.n); }
	ctx.badgeNamed = w => ctx.region.badges.find(b => norm(b.name) === norm(w)) || null;
	const trainer = (u, who, node, scene) => {
		const id = N.as(N.trainer(u.path, who.name || who.said, scene, who.tag));
		const had = ctx.trainers.find(t => t.id === id);
		if (had) {
			if (had.node === node) return had;
			rep.err(node, 'P3', `two trainers would be called ${id}; use a #tag`); return had;
		}
		const t = { id, name: who.name || '', said: who.name || who.said, tag: who.tag || null, unit: u, node, scene };
		ctx.trainers.push(t); return t;
	};
	ctx.trainerFor = trainer;
	const eventOf = (name, b) => {
		if (!key(name)) refuse(b, 'T2', `"${name}" has no letter from A to Z or digit in it; an event is remembered by those`);
		const e = { name, sets: [], asked: [] }; e.flag = N.own(N.event(name), e, b, `"${name}"`);
		ctx.events.set(norm(name), e); return e;
	};
	// what region.txt has a note about may be set in a place that is not written yet
	if (ctx.unwritten.size && !ctx.opts.release) ctx.noted = [...ctx.region.notes].map(([, v]) => rep.guard(v.node, () => { const e = eventOf(v.name, v.node); e.noted = v.node; return e; })).filter(Boolean);
	for (const u of ctx.units) for (const n of u.lines) {
		walkBlocks([n], b => rep.guard(b, () => {
			b.toks.forEach((t, i) => {
				const w = t.t === 'w' && t.v.toLowerCase();
				if ((w === 'set' && i === 0) || (w === 'sets' && norm(n.toks[0].v) === 'switch')) {
					const c = new Cursor(b, b.toks, i + 1), name = c.words(); if (!name) return;
					(ctx.events.get(norm(name)) || eventOf(name, b)).sets.push(b);
				}
			});
		}));
		const w = norm(n.toks[0]?.v);
		if (w === 'trainer' || w === 'leader') rep.guard(n, () => { const c = new Cursor(n); c.i = 1; n.who = readWho(ctx, c); n.whoEnd = c.i; n.trainers = n.who.map(x => trainer(u, x, n)); });
		if (w === 'scene') rep.guard(n, () => {
			const c = new Cursor(n); c.i = 1;
			const h = c.slice(), last = h.toks.at(-1)?.v;
			let words = h.toks.map(t => t.v), every = false;
			if (/^once$/i.test(last)) words.pop();
			else if (/^time$/i.test(last) && /^every$/i.test(words.at(-2))) { words = words.slice(0, -2); every = true; }
			else c.fail('T2', 'write: scene TITLE  once, step on @x (or: every time, ...)');
			const title = words.join(' ');
			if (!title) c.fail('T2', 'a scene needs a title');
			if (!key(title)) c.fail('T2', `"${title}" has no letter from A to Z or digit in it; a scene is remembered by those`);
			if (ctx.scenes.some(s => norm(s.title) === norm(title))) c.fail('P3', `two scenes are called ${title}`);
			const s = { title, every, unit: u, node: n, i: c.i, flag: null };
			s.flag = N.own(N.flag('SCENE', u.path, title), s, n, `the scene ${title}`);
			n.scene = s; ctx.scenes.push(s); u.scenes.push(s);
		});
	}
	// fights inside scenes are trainers too; found after the people so that a person's name wins
	for (const s of ctx.scenes) walkBlocks(s.node.kids, b => {
		if (norm(b.toks[0]?.v) !== 'battle' || norm(b.toks[1]?.v) === 'wild') return;
		const c = new Cursor(b); c.i = 1; const names = [];
		for (;;) { const w = c.words('lost', 'beaten', 'may'), tag = c.kind('tag') ? c.take('tag') : null; if (!w) break; names.push({ name: w, tag }); if (c.sym('(')) { let d = 1; while (d && !c.end) { if (c.sym('(')) d++; else if (c.sym(')')) d--; else c.i++; } } if (!c.sym('&')) break; }
		b.fighters = names.map(w => trainer(s.unit, w, b, s.title));
	});
	ctx.trainerNamed = (unit, words, tag) => {
		const n = norm(words), ok = t => tag === undefined || (t.tag || null) === (tag || null);
		return ctx.trainers.find(t => t.unit === unit && norm(t.said) === n && ok(t)) || ctx.trainers.find(t => norm(`${t.unit.path} ${t.said}`) === n && ok(t))
			|| ctx.trainers.find(t => norm(`${t.unit.place} ${t.said}`) === n && ok(t)) || ctx.trainers.find(t => t.name && norm(t.said) === n && ok(t)) || null;
	};
}
/** The words a person is known by in names of labels and flags. */
export const wordsOf = who => key(who.name || who.said);
