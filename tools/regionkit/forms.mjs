// forms.mjs: the lines of a place that put something on the ground: people, trainers, items, signs, wild lists.
import { Cursor, refuse, shown } from './grammar.mjs';
import { STEP } from './ground.mjs';
import { falls, needs } from './features.mjs';
import { key, norm } from './names.mjs';
import { TRUE, both, flagIs, not, plainFlag, readCond } from './states.mjs';
import { readWho } from './collect.mjs';

const WAYS = ['up', 'down', 'left', 'right'];
const GFX = p => 'OBJ_EVENT_GFX_' + p.toUpperCase();

/** `, from X`, `, until X`, `, here if X` on a head line. Gives true when it took one. */
export function presence(ctx, u, c, row) {
	let x = null;
	if (c.eat('from')) x = readCond(ctx, u, c); else if (c.eat('until')) x = not(readCond(ctx, u, c)); else if (c.eat('here if')) x = readCond(ctx, u, c);
	if (!x) return false;
	row.cond = both(row.cond, x); return true;
}
/** Makes a flag that lives in saves, and refuses a second thing of the same name. */
export function memory(ctx, node, name) {
	const r = ctx.N.keep(name, node.toks, node);
	if (r.clash) refuse(node, 'O2', `two things here would share a memory (${name}); give one a #tag`);
	return r.name;
}
function newRow(ctx, u, node, o) {
	const row = { kind: 'person', node, cond: TRUE, gfx: null, move: 'FACE_DOWN', rx: 0, ry: 0, sight: 0, faces: null, wander: 0, name: '', words: '', label: null, flag: '0', kids: [], ...o };
	if (row.kind !== 'cast' && u.rows.some(r => r.words === row.words && r.kind !== 'cast')) {
		if (row.kind === 'field' || row.kind === 'berry') { let i = 2; while (u.rows.some(r => r.words === `${row.words}_${i}`)) i++; row.words += `_${i}`; }
		else refuse(node, 'P3', `two here are called ${row.words.toLowerCase()}; give one a #tag`);
	}
	row.local = ctx.N.local(u.path, row.words);
	// not "Item...": ball_parse.js reads an item off such a label, and the ball's own script would never run
	row.label = `${u.stem}_EventScript_${(row.kind === 'item' ? row.words.replace(/^ITEM/, 'BALL') : row.words).split('_').map(w => w[0] + w.slice(1).toLowerCase()).join('')}`;
	u.rows.push(row); return row;
}
function manner(c, row) {
	if (c.eat('faces')) {
		const a = c.oneOf(...WAYS); if (!a) c.unknown(); const b = c.oneOf(...WAYS);
		row.faces = a; row.move = `FACE_${b ? [a, b].sort((x, y) => WAYS.indexOf(x) - WAYS.indexOf(y)).map(w => w.toUpperCase()).join('_AND_') : a.toUpperCase()}`; row.also = b;
	} else if (c.eat('looks around')) row.move = 'LOOK_AROUND';
	else if (c.eat('sits')) row.sits = true;
	else if (c.eat('wanders')) { row.wander = c.num() ?? 1; row.move = 'WANDER_AROUND'; row.rx = row.ry = row.wander + 1; }
	else if (c.eat('paces')) { row.paces = c.num() ?? 1; row.wander = row.paces; }
	else return false;
	return true;
}
function pace(u, row) {
	if (!row.paces) return;
	const run = (dx, dy) => { let n = 0; for (const s of [1, -1]) for (let i = 1; i <= row.paces && u.ground.open(row.x + dx * i * s, row.y + dy * i * s); i++) n++; return n; };
	const across = run(1, 0) >= run(0, 1);
	row.move = across ? 'WANDER_LEFT_AND_RIGHT' : 'WANDER_UP_AND_DOWN';
	row[across ? 'rx' : 'ry'] = row.paces + 1;
}

/** A team: SPECIES (Ability; Move, Move; holding Item; shiny), ... weakest first. */
export function readTeam(ctx, c, node) {
	const T = ctx.T, party = [];
	do {
		const n = c.num(); if (n != null) c.fail('T9', 'a level is written here; levels follow the player');
		const s = c.of(T.species, 'W2');
		const m = { s, l: party.length + 1 };
		if (c.is('lv', 'level', 'lvl') || (c.kind('w') && /^(lv\.?)?\d+$/i.test(c.t.v))) c.fail('T9', 'a level is written here; levels follow the player');
		if (c.sym('(')) {
			while (!c.sym(')')) {
				if (c.end) c.unknown();
				if (c.sym(';') || c.sym(',')) continue;
				if (c.eat('holding')) { m.item = c.of(T.items, 'W1'); continue; }
				if (c.eat('shiny')) { m.shiny = true; continue; }
				const from = c.i, mv = c.longest(w => T.moves.find(w));
				const next = c.end || (c.t.t === 'sym');
				if (mv && next) { (m.moves ||= []).push(mv); continue; }
				c.i = from;
				const ab = c.longest(w => T.abilities.find(w));
				if (ab) {
					if (!(T.abilitiesOf[s] || []).some(a => norm(a) === norm(ab))) c.fail('W3', `${s.toUpperCase()} cannot have the ability ${ab}`);
					m.ability = ab; falls(ctx, node, 'abilities', 'the ability in the team is kept but not used'); continue;
				}
				const w = c.words(); c.fail('W3', `no move or ability "${w || shown([c.t])}"${T.moves.hint(w)}`);
			}
			if (m.moves?.length > 4) c.fail('P2', `${s.toUpperCase()} has more than 4 moves`);
		}
		party.push(m);
	} while (c.sym(','));
	if (party.length > 6) c.fail('P2', `more than 6 in the team`);
	return party;
}
export function saveTeam(ctx, t, cls, party) { ctx.teams[t.id.replace(/^TRAINER_/, '')] = { class: cls, name: (t.name || cls).toUpperCase(), party }; }
export function classOf(ctx, who, node) {
	const said = ctx.region.classes.get(norm(who.said)); if (said) { ctx.region.used.add(`class ${norm(who.said)}`); return said; }
	const c = who.picture ? ctx.T.classOf(who.picture) : 'Trainer';
	if (c === 'Trainer' && node) ctx.rep.warn(node, 'W11', `the picture "${who.said}" tells no class, so the fight says TRAINER ${who.name}; write ", class Lass" on its line, or in region.txt: class ${who.said} = Lass (your own word there)`);
	return c;
}
const NOT_TEAM = new Set(['meet', 'lost', 'beaten', 'talk', 'won', 'class', 'rematch', 'todo', 'here', 'once', 'after', 'before', 'if', 'then', 'daily']);

function trainer(ctx, u, c, node, leader) {
	if (!node.who) return;
	c.i = node.whoEnd;
	const two = node.who.length === 2, spots = [c.spot()];
	if (two) { c.need('&'); spots.push(c.spot()); }
	const row = newRow(ctx, u, node, { kind: 'trainer', leader, who: node.who[0], name: node.who[0].name || node.who[0].said, words: key([node.who[0].name || node.who[0].said, node.who[0].tag || ''].join(' ')), gfx: GFX(node.who[0].picture), trainer: node.trainers[0], kids: node.kids });
	[row.x, row.y] = u.at(node, spots[0]);
	while (c.sym(',')) {
		if (presence(ctx, u, c, row) || manner(c, row)) continue;
		if (c.eat('sees all round')) { row.sight = c.num() || 1; row.allRound = true; } else if (c.eat('sees')) { row.sight = c.num(); if (!row.sight) c.unknown(); }
		else if (c.eat('class')) row.cls = c.longest(x => ctx.T.classes.find(x)) || c.words() || c.unknown();
		else if (c.eat('double')) c.fail('T4', '"double" is not built yet');
		else c.unknown();
	}
	c.done(); pace(u, row);
	if (leader && row.sight) c.fail('T2', 'a leader waits to be spoken to; take the "sees" away');
	row.words2 = {};
	const teams = [];
	for (const k of node.kids) ctx.rep.guard(k, () => {
		const w = k.toks[0]?.v?.toLowerCase?.(), d = new Cursor(k); d.i = 1;
		if (w === 'meet' || w === 'lost' || w === 'beaten') { const said = []; do said.push(d.strs()); while (d.sym('&')); if (!said[0].length) d.unknown(); row[w === 'meet' ? 'meet' : 'lost'] = said; d.done(); return; }
		if (w === 'class') { row.cls = d.longest(x => ctx.T.classes.find(x)) || d.words(); return; }
		if (w === 'talk') { row.talk = k; return; } if (w === 'won') { row.won = k; return; }
		if (w === 'rematch') { row.rematch = k; return; }
		if (k.toks[0]?.t === 'str') d.fail('T2', 'a trainer\'s words stand after meet, beaten, won or talk');
		if (NOT_TEAM.has(w)) d.fail('T2', `"${w}" stands under talk: in a trainer`);
		if (teams.length) d.fail('T2', 'two teams; write the whole team on one line');
		row.tried = true; d.i = 0; const a = readTeam(ctx, d, k); teams.push(a);
		if (d.sym('&')) teams.push(readTeam(ctx, d, k));
		d.done();
	});
	const cls = i => (leader ? 'Gym Leader' : row.cls || classOf(ctx, node.who[i], node));
	if ((!teams.length && !row.tried) || (two && teams.length === 1)) ctx.rep.err(node, 'P1', `${row.name} has no team`);
	if (!row.lost || (two && row.lost.length < 2)) ctx.rep.err(node, 'P1', `${row.name} has no losing line (beaten "...")`);
	if (!row.meet || (two && row.meet.length < 2)) ctx.rep.err(node, 'P1', `${row.name} has no meeting line`);
	if (!row.talk) ctx.rep.err(node, 'P1', `${row.name} has no line for later (talk "...")`);
	node.trainers.forEach((t, i) => { if (teams[i]) saveTeam(ctx, t, cls(i), teams[i]); t.row = row; });
	u.trainers.push(...node.trainers);
	if (two) {
		const w = node.who[1], b = newRow(ctx, u, node, { kind: 'person', second: row, who: w, name: w.name || w.said, words: key([w.name || w.said, w.tag || ''].join(' ')), gfx: GFX(w.picture), move: row.move, faces: row.faces, cond: row.cond, trainer: node.trainers[1], sight: row.sight, allRound: row.allRound });
		[b.x, b.y] = u.at(node, spots[1]); row.first = b;
	}
}

function person(ctx, u, c, node) {
	const [who] = readWho(ctx, c);
	const row = newRow(ctx, u, node, { who, clerk: node.clerk, name: who.name || who.said, words: key([who.name || who.said, who.tag || ''].join(' ')), gfx: GFX(who.picture), kids: node.kids.slice() });
	[row.x, row.y] = u.at(node, c.spot());
	while (c.sym(',')) {
		if (c.kind('str')) row.kids.unshift({ ...node, toks: [c.toks[c.i++]], kids: [] });
		else if (!presence(ctx, u, c, row) && !manner(c, row)) c.unknown();
	}
	c.done(); pace(u, row);
	// a clerk looks over the counter
	if (row.clerk && !row.faces && row.move === 'FACE_DOWN') { const d = ['right', 'left', 'down', 'up'].find(w => u.ground.at(row.x + STEP[w][0], row.y + STEP[w][1]) === 0x80); if (d) { row.faces = d; row.move = `FACE_${d.toUpperCase()}`; } }
	const is = w => k => k.toks[0]?.t === 'w' && norm(k.toks[0].v) === w; // a speech may begin with the same word
	for (const k of row.kids.filter(is('here'))) { const d = new Cursor(k); if (!presence(ctx, u, d, row)) { d.i = 1; if (!presence(ctx, u, d, row)) d.unknown(); } d.done(); }
	row.kids = row.kids.filter(k => !is('here')(k));
	const t = row.kids.find(is('trade'));
	if (t) { row.trade = t; if (row.kids.length > 1) refuse(row.kids.find(k => k !== t), 'P6', 'a trader can only trade; the engine says the words'); }
	return row;
}
const put = (ctx, u, node, name, spot, kids, more = []) => {
	const k = { ...node, toks: [{ t: 'w', v: name }, { t: 'w', v: name }, { t: 'spot', v: spot }, ...more], kids };
	const c = new Cursor(k); c.i = 1; return person(ctx, u, c, k);
};

/** One ball: `item Potion#pond @x`, `item 3 of Potion @x, from X`. */
function item(ctx, u, c, node) {
	const count = c.num() || 1; if (count > 1) c.eat('of');
	const id = c.of(ctx.T.items, 'W1'), tag = c.kind('tag') ? c.take('tag') : '';
	const row = newRow(ctx, u, node, { kind: 'item', name: ctx.T.itemName(id), words: key(`item ${id} ${tag}`), gfx: 'OBJ_EVENT_GFX_ITEM_BALL', item: id, count });
	[row.x, row.y] = u.at(node, c.spot());
	while (c.sym(',')) if (!presence(ctx, u, c, row)) c.unknown();
	c.done();
	row.own = memory(ctx, node, ctx.N.flag('ITEM', u.path, id, tag));
	row.plain = count === 1 && row.cond.k === 'true';
	if (row.cond.k !== 'true') row.cond = both(row.cond, flagIs(row.own, false));
}
const field = (gfx, move, script) => (ctx, u, c, node) => {
	const row = newRow(ctx, u, node, { kind: 'field', name: `the ${norm(node.toks[0].v)}`, words: key(node.toks[0].v), gfx, needs: move, script });
	[row.x, row.y] = u.at(node, c.spot());
	if (c.sym(',')) {
		if (!c.eat('stays')) c.unknown();
		if (move === 'CUT') needs(ctx, c, 'treeGone'); else if (move !== 'ROCK SMASH') c.fail('R5', 'needs an engine part this checkout has not got (a boulder that stays where it was pushed)');
		row.flag = memory(ctx, node, ctx.N.flag(move === 'CUT' ? 'TREE' : 'ROCK', u.path, row.words));
	}
	c.done();
};
function sign(ctx, u, c, node, read) {
	const s = c.spot(), [x, y] = u.at(node, s), row = { kind: 'sign', name: read ? 'the thing to read' : 'the sign', node, x, y, cond: TRUE, kids: node.kids.slice() };
	if (c.eat('from below')) row.facing = 'up';
	const str = c.strs();
	while (c.sym(',')) if (c.kind('str')) str.push(...c.strs()); else if (!presence(ctx, u, c, row)) c.unknown();
	c.done();
	if (str.length) row.kids.unshift({ ...node, toks: str.map(v => ({ t: 'str', v })), kids: [] });
	if (row.cond.k !== 'true') {
		const on = plainFlag(row.cond), off = plainFlag(not(row.cond));
		if (!on && !off) refuse(node, 'T2', 'a sign can come or go by one event only; use states inside it');
		row.flag = on || off; row.flagSet = !!on;
	}
	row.words = key(`${read ? 'read' : 'sign'} ${s.name || `${x} ${y}`} ${s.name && (s.dx || s.dy) ? `${x} ${y}` : ''}`);
	row.label = `${u.stem}_EventScript_${row.words.split('_').map(w => w[0] + w.slice(1).toLowerCase()).join('')}`;
	u.signs.push(row); return row;
}

const WILD = { grass: ['land', 20], floor: ['land', 10], water: ['water', 10], rocks: ['rock_smash', 20], 'old rod': ['fishing', 30], 'good rod': ['fishing', 30], 'super rod': ['fishing', 30], rods: ['fishing', 30] };
function wild(ctx, u, c, node) {
	const w = c.oneOf(...Object.keys(WILD)) || (c.eat('cave') ? 'floor' : null);
	if (!w) { if (c.is('by', 'at')) c.fail('R5', 'needs an engine part this checkout has not got (wild lists by hour)'); c.unknown(); }
	const [group, rate] = WILD[w], g = { word: w, group, rate, slots: [], node };
	if (c.eat('rate')) g.rate = c.num() ?? c.unknown();
	if (c.eat('only these')) { needs(ctx, c, 'raw'); g.raw = true; }
	c.done();
	const take = d => { while (!d.end) {
		if (d.eat('by night') || d.eat('by day')) d.fail('R5', 'needs an engine part this checkout has not got (wild lists by hour)');
		if (d.eat('half')) d.fail('T4', '"half" is not built yet; write both, each with half the number');
		const rare = d.eat('rare'), id = d.of(ctx.T.species, 'W2');
		if (d.is('lv', 'level')) d.fail('T9', 'a level is written here; levels follow the player');
		const n = rare ? 1 : d.num(); if (!n) d.fail('T2', `how often? write a number after ${id.toUpperCase()}`);
		g.slots.push({ id, min: 1, max: 1, w: n });
		if (!d.sym(',')) break;
	} d.done(); };
	for (const k of node.kids) take(new Cursor(k));
	if (!g.slots.length) refuse(node, 'T2', 'write: wild grass: SPECIES 40, SPECIES 10');
	if (u.wild.some(o => o.group === group)) refuse(node, 'T2', `a second list for ${w} here`);
	u.wild.push(g);
}
function standing(ctx, u, c, node) {
	const id = c.of(ctx.T.species, 'W2'), tag = c.kind('tag') ? c.take('tag') : '', p = ctx.T.monPictures.find(id) || c.fail('W4', `no picture for ${id}`);
	const row = newRow(ctx, u, node, { kind: 'standing', name: id.toUpperCase(), words: key(`${id} ${tag}`), gfx: GFX(p), species: id, kids: node.kids });
	[row.x, row.y] = u.at(node, c.spot());
	while (c.sym(',')) if (c.eat('blocks')) row.blocks = true; else if (!presence(ctx, u, c, row) && !manner(c, row)) c.unknown();
	c.done();
	row.gone = memory(ctx, node, ctx.N.flag('GONE', u.path, id, tag));
	row.cond = both(row.cond, flagIs(row.gone, false));
}

export const FORMS = {
	person, wild, standing, item,
	trainer: (ctx, u, c, n) => trainer(ctx, u, c, n, false),
	leader: (ctx, u, c, n) => trainer(ctx, u, c, n, true),
	guide(ctx, u, c, n) { const s = c.spot(); return put(ctx, u, n, 'gym_guy', s, n.kids, c.toks.slice(c.i)); },
	nurse(ctx, u, c, n) { const s = c.spot(), r = put(ctx, u, n, 'nurse', s, [], c.toks.slice(c.i)); r.nurse = true; r.words2 = n.kids; falls(ctx, n, 'healPoint', 'the nurse heals, but the place you wake up in is not moved'); },
	clerk(ctx, u, c, n) { const s = c.spot(); return put(ctx, u, { ...n, clerk: true }, ctx.T.pictures.find('mart employee') ? 'mart_employee' : 'clerk', s, n.kids.length ? n.kids : [{ ...n, toks: [{ t: 'w', v: 'sells' }, { t: 'w', v: 'standard' }], kids: [] }], c.toks.slice(c.i)); },
	hidden(ctx, u, c, n) {
		const id = c.of(ctx.T.items, 'W1'), tag = c.kind('tag') ? c.take('tag') : '', [x, y] = u.at(n, c.spot()); c.done();
		u.hiddens.push({ kind: 'hidden', name: `the hidden ${ctx.T.itemName(id)}`, node: n, x, y, item: id, cond: TRUE, flag: memory(ctx, n, ctx.N.flag('HIDDEN', u.path, id, tag)) });
	},
	berry(ctx, u, c, n) {
		const w = c.words(), id = ctx.T.items.find(`${w} Berry`) || ctx.T.items.find(w); if (!id || !/berry$/.test(id)) c.fail('W1', `no berry "${w}"`);
		const [x, y] = u.at(n, c.spot()); c.done();
		const i = u.rows.filter(r => r.kind === 'berry').length + 1;
		newRow(ctx, u, n, { kind: 'berry', name: `the ${w} tree`, words: `BERRY_${i}`, x, y, gfx: 'OBJ_EVENT_GFX_BERRY_TREE', tree: `BERRY_TREE_${ctx.R}_${key(u.path)}_${x}X${y}_${id.replace(/berry$/, '').toUpperCase()}` });
	},
	sign: (ctx, u, c, n) => sign(ctx, u, c, n, false),
	read: (ctx, u, c, n) => sign(ctx, u, c, n, true),
	cut: field('OBJ_EVENT_GFX_CUTTABLE_TREE', 'CUT', 'EventScript_CutTree'),
	rock: field('OBJ_EVENT_GFX_BREAKABLE_ROCK', 'ROCK SMASH', 'EventScript_RockSmash'),
	boulder: field('OBJ_EVENT_GFX_PUSHABLE_BOULDER', 'STRENGTH', 'EventScript_StrengthBoulder'),
	pc(ctx, u, c, n) { const [x, y] = u.at(n, c.spot()); c.done(); if (u.ground.at(x, y) !== 0x83) c.fail('G1', `no PC stands at (${x},${y}); the ground itself must hold one`); },
};
export { newRow, STEP };
