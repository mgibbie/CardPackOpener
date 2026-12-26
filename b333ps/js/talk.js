// b333ps/js/talk.js — talking to someone: a tree of things said, and what can be said back. (Plans/B333PS_HUSTLE_PLAN.md
// section 6: "a dialog engine... a tree of nodes, each with a line and choices; a choice can need something and do
// something".) No DOM, no three.js: talkbox.js is its screen, and a node test walks every tree.
//
//   A TREE: { who (their name), start: 'id', nodes: { id: NODE } }
//   A NODE: { says: 'text' | (ctx) -> 'text',  choices: [CHOICE] | (ctx) -> [CHOICE] }       (no choices: the talk ends there)
//   A CHOICE: { text, to?: 'id' (the node it leads to; none: the talk ends),
//               needs?: (ctx) -> true | 'why not' (shown, and it cannot be picked),
//               does?: (ctx) -> 'what happened' | void (run when it is picked; what it returns is told to the player) }
//   ctx is whatever the trees of a game are written against (here: the wallet and the backpack, shops.js).
//
//   makeTalk(tree, ctx) -> { who, says() -> the line now, choices() -> [{ text, ok, why, thing? (the id of what it is about, to draw) }], pick(i) -> { ok, told, done }, done }
//   checkTree(tree, ctx?) -> [problems]      a start there is not, a choice to a node there is not, a node nothing leads to,
//       a node he could be stuck at (with a ctx, the nodes that make their choices as they go are walked too; a tree
//       with such a node is not held to "nothing leads here", since what it leads to depends on how things stand)
export function makeTalk(tree, ctx = {}) {
	let at = tree.start, done = !tree.nodes[tree.start];
	const node = () => tree.nodes[at], list = () => { const n = node(), c = n ? (typeof n.choices === 'function' ? n.choices(ctx) : n.choices) : null; return Array.isArray(c) ? c : []; };
	const talk = {
		who: tree.who || '',
		get done() { return done; },
		get at() { return at; },
		says() { const n = node(); return done || !n ? '' : typeof n.says === 'function' ? String(n.says(ctx)) : String(n.says || ''); },
		choices() { return done ? [] : list().map((c) => { const need = c.needs ? c.needs(ctx) : true; return { text: c.text, ok: need === true, why: need === true ? '' : String(need || 'Not now'), ...(c.thing ? { thing: c.thing } : {}) }; }); },
		pick(i) {
			if (done) return { ok: false, told: '', done: true };
			const c = list()[i];
			if (!c) return { ok: false, told: '', done: false };
			const need = c.needs ? c.needs(ctx) : true;
			if (need !== true) return { ok: false, told: String(need || 'Not now'), done: false };
			const told = c.does ? c.does(ctx) : '';
			if (c.to && tree.nodes[c.to]) at = c.to; else done = true;
			if (!done && !list().length) { /* a node with nothing to say back: it is said, and one more press ends it */ }
			return { ok: true, told: typeof told === 'string' ? told : '', done };
		},
		/** A node with no choices: the line is its last word, and this ends the talk. */
		end() { done = true; },
	};
	return talk;
}

export function checkTree(tree, ctx = null) {
	const out = [], nodes = tree && tree.nodes ? tree.nodes : {};
	if (!tree || !nodes[tree.start]) return ['no start'];
	const seen = new Set([tree.start]), queue = [tree.start];
	let made = false;   // (a node that makes its choices as it goes: what it leads to depends on how things stand)
	while (queue.length) {
		const id = queue.shift(), n = nodes[id];
		if (typeof n.says !== 'string' && typeof n.says !== 'function') out.push(id + ': says nothing');
		let c = n.choices; if (typeof c === 'function') { made = true; if (!ctx) continue; try { c = c(ctx); } catch (e) { out.push(id + ': its choices threw ' + e.message); continue; } }
		if (c == null) continue;
		if (!Array.isArray(c)) { out.push(id + ': choices are not a list'); continue; }
		for (const ch of c) {
			if (!ch || typeof ch.text !== 'string' || !ch.text) { out.push(id + ': a choice with no words'); continue; }
			if (ch.to != null) { if (!nodes[ch.to]) out.push(id + ': "' + ch.text + '" leads to "' + ch.to + '", which is not there'); else if (!seen.has(ch.to)) { seen.add(ch.to); queue.push(ch.to); } }
		}
		if (c.length && !c.some((ch) => ch && !ch.needs)) out.push(id + ': every way on needs something (he could be stuck here)');
	}
	if (!made) for (const id of Object.keys(nodes)) if (!seen.has(id)) out.push(id + ': nothing leads here');
	return out;
}
