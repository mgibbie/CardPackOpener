// dryrun.mjs: every script run by the engine's own interpreter (overworld/events.js), with every answer given in turn.
//
// Speech closes at once. A yes/no, a menu, a battle, an item, a flag nobody set yet: each is a question to the oracle,
// which goes through all the answers. A place in a script seen before with the same state is not gone through twice.
import fs from 'node:fs';
import path from 'node:path';
import { STEP, k } from './ground.mjs';
import { dnf, both, flagIs } from './states.mjs';

const CAP = 4000, DEEP = 400;
if (!globalThis.localStorage) { const m = new Map(); globalThis.localStorage = { getItem: x => m.get(x) ?? null, setItem: (x, v) => m.set(x, String(v)), removeItem: x => m.delete(x), clear: () => m.clear(), key: i => [...m.keys()][i] ?? null, get length() { return m.size; } }; }
const E = await import('../../overworld/events.js');
class Cut extends Error {}
class Lost extends Error {}

export function dryRun(ctx) {
	const code = fs.readFileSync(path.join(ctx.engineDir, 'events.js'), 'utf8'), ops = new Set([...code.matchAll(/case '(\w+)'/g)].map(m => m[1]));
	const engine = fs.readdirSync(ctx.engineDir).filter(f => f.endsWith('.js')).map(f => fs.readFileSync(path.join(ctx.engineDir, f), 'utf8')).join('\n');
	for (const u of ctx.units) known(ctx, u, ops, engine);
	if (ctx.rep.errors.length) return;
	const warn = console.warn; let said = []; console.warn = (...a) => said.push(a.join(' '));
	try {
		for (const u of ctx.units) for (const e of entries(ctx, u)) {
			said = []; explore(ctx, u, e);
			const over = said.find(s => /op budget/.test(s)); if (over) ctx.rep.err(e.node, 'S12', 'this script does not end');
		}
	} finally { console.warn = warn; E.resetStory(); }
}

/** The interpreter skips a word it does not know without a sound. So nothing unknown may be in there. */
function known(ctx, u, ops, engine) {
	const s = u.scriptFile, texts = u.stringFile, bad = (l, m) => ctx.rep.err(u.node, 'S12', `the script ${l} ${m}`), loose = !!ctx.opts.assume?.length;
	const label = x => Array.isArray(s[x]) || /^(Common_|EventScript_|BerryTreeScript|0x0$)/.test(x);
	for (const [l, list] of Object.entries(s)) {
		if (!Array.isArray(list)) continue;
		for (const o of list) {
			if (!ops.has(o.op) && !loose) bad(l, `uses "${o.op}", which the engine does not know`);
			if (['goto', 'call', 'branch'].includes(o.op) && !label(o.label)) bad(l, `goes to ${o.label}, which is not there`);
			if (o.op === 'special' && !loose && !engine.includes(o.name)) bad(l, `calls ${o.name}, which the engine does not know`);
			for (const t of [o.text, o.prompt, o.loseA, o.loseB, ...(o.op === 'trainerbattle' ? o.args.slice(1) : [])]) if (typeof t === 'string' && /_Text_/.test(t) && texts[t] == null) bad(l, `says ${t}, which has no words`);
		}
	}
	for (const o of u.map.object_events) if (!label(o.script)) bad(o.script, 'is not there');
	for (const o of [...u.map.coord_events, ...u.map.bg_events.filter(b => b.type === 'sign')]) if (!label(o.script)) bad(o.script, 'is not there');
}

/** Every way a script starts: { label, node, at: [[x,y]...], cond, scene } */
function entries(ctx, u) {
	const out = [], g = u.ground, has = l => Array.isArray(u.scriptFile[l]);
	const beside = (x, y) => Object.values(STEP).map(([a, b]) => (g.at(x + a, y + b) === 0x80 ? [x + 2 * a, y + 2 * b] : [x + a, y + b])).filter(p => g.open(...p));
	for (const r of u.rows) if (has(r.label) && r.x != null) out.push({ label: r.label, node: r.node, at: beside(r.x, r.y), cond: r.cond, who: r.local });
	for (const s of u.signs) if (has(s.label)) out.push({ label: s.label, node: s.node, at: s.facing === 'up' ? [[s.x, s.y + 1]] : beside(s.x, s.y).concat(g.open(s.x, s.y) ? [[s.x, s.y]] : []), cond: s.cond });
	for (const c of u.coords) out.push({ label: c.label, node: c.node, at: [[c.x, c.y]], gate: c.gate, scene: c.scene, cond: c.scene?.cond });
	for (const s of u.scenes) if (s.enter) for (const a of s.at) { const f = u.onFrame.find(x => x.label === s.label); out.push({ label: s.label, node: s.node, at: [a.p], scene: s, cond: s.cond, frame: f }); }
	if (u.setup) out.push({ label: u.setup, node: u.node, at: [[0, 0]], setup: true });
	return out;
}

function explore(ctx, u, e) {
	if (!e.at.length) return;
	const seen = new Set(); let ways = 0;
	for (const at of e.at) for (const start of dnf(e.cond ? (e.scene && !e.scene.every && e.scene.flag ? both(flagIs(e.scene.flag, false), e.cond) : e.cond) : { k: 'true' })) {
		for (let plan = []; plan;) {
			const r = once(ctx, u, e, at, start, plan, seen);
			if (e.setup && r.how === 'end') { const again = once(ctx, u, e, at, start, r.took.map(t => t[0]), null, r.state); if (again.state !== r.state) { ctx.rep.err(e.node, 'S12', 'coming in twice does not give the same map'); return; } }
			if (r.bad) { ctx.rep.err(e.node, ...r.bad); return; }
			if (++ways > CAP) { if (e.setup) return; ctx.rep.err(e.node, 'S12', `more than ${CAP} ways through; split it`); return; }
			while (r.took.length && r.took.at(-1)[0] + 1 >= r.took.at(-1)[1]) r.took.pop();
			plan = r.took.length ? [...r.took.slice(0, -1).map(t => t[0]), r.took.at(-1)[0] + 1] : null;
		}
	}
}

/** One way through. `plan`: the answers to give first; after them always the first one. `twice`: run it again on what it left. */
function once(ctx, u, e, at, start, plan, seen, twice) {
	E.resetStory(); E.setScriptMap(u.stem);
	const took = [], hour = new Map(), trainers = new Map(), items = new Map(), money = new Map(), set = new Set(), moved = new Set(), changes = [], g = u.ground;
	const cs = new E.Cutscene(), file = u.scriptFile, people = `${u.stem}_EventScript_People`;
	const player = { tx: at[0], ty: at[1], facing: 'down' }, actors = new Map(u.rows.map(r => [r.local, { row: r, tx: r.x ?? -99, ty: r.y ?? -99, facing: 'down', hidden: !!r.staged || r.kind === 'cast' }]));
	const where = () => JSON.stringify([cs.cur?.frames.map(f => [Object.keys(cs.cur.program).find(l => cs.cur.program[l] === f.ops) || f.ops.length, f.i]), [...set].map(s => [s, E.getFlag(s), E.getVar(s)]), E.getVar('VAR_RESULT'), [...trainers], [...items], [...money], player.tx, player.ty, [...moved].map(a => [a.row.local, a.tx, a.ty, a.hidden])]);
	const pick = n => {
		if (n < 2) return 0;
		const i = took.length;
		if (i >= DEEP) throw new Cut();
		if (seen && i >= plan.length) { const w = `${start.map(a => a.key + a.on)}|${where()}`; if (seen.has(w)) throw new Cut(); seen.add(w); }
		const a = plan[i] ?? 0; took.push([a, n]); return a;
	};
	const values = v => { const all = new Set([0]); for (const l of Object.values(file)) if (Array.isArray(l)) for (const o of l) if (o.op === 'branch' && o.cond.var === v && typeof o.cond.value === 'number') all.add(o.cond.value); return [...all, Math.max(...all) + 1]; };
	const got = f => f.startsWith(`FLAG_${ctx.R}_GOT_`);   // (had already: the same way with less in it)
	const flag = f => { if (got(f)) return f; if (!set.has(f)) { set.add(f); if (pick(2)) E.setFlag(f); } return f; };
	const vari = v => { if (/^VAR_(TEMP_)?/.test(v) && (v.startsWith(`VAR_${ctx.R}_`) || v.startsWith(`VAR_TEMP_${ctx.R}_`)) && !set.has(v)) { set.add(v); const all = values(v); E.setVar(v, all[pick(all.length)]); } return v; };
	const lasting = f => f.startsWith(`FLAG_${ctx.R}_`);
	// the same script, but each question is put to the oracle the moment the interpreter reads it
	const program = Object.fromEntries(Object.entries(file).filter(([, l]) => Array.isArray(l)).map(([name, l]) => [name, l.map(o => {
		if (o.op === 'branch' && o.cond.flag) return { ...o, cond: { state: o.cond.state, get flag() { return flag(o.cond.flag); } } };
		if (o.op === 'branch' && o.cond.var) return { ...o, cond: { cmp: o.cond.cmp, value: o.cond.value, get var() { return vari(o.cond.var); } } };
		if (o.op === 'setflag' || o.op === 'clearflag') return { op: o.op, get flag() { set.add(o.flag); if (lasting(o.flag) && !got(o.flag)) changes.push(o.flag); return o.flag; } };
		if (o.op === 'setvar') return { ...o, get var() { set.add(o.var); return o.var; } };
		if (o.op === 'random') return { op: 'setvar', var: 'VAR_RESULT', get value() { return pick(+o.max); } };
		if (o.op === 'call' && o.label === people && !e.setup) return { op: 'release' };
		return o;
	})]));
	const beat = (id, two) => { if (pick(2)) throw new Lost(); for (const t of [id, two]) if (t) trainers.set(t, true); E.setVar('VAR_RESULT', 1); };
	const c = {
		dialog: { open() {}, blocking: false }, player, talker: actors.get(e.who), npcById: id => { const a = actors.get(id); if (a) moved.add(a); return a; }, strings: u.stringFile, common: {}, playerName: 'YOU', rivalName: 'RIVAL',
		giveItem(id, n) { changes.push(id); for (const x of items.keys()) if (x.startsWith(`${id}|`)) items.delete(x); items.set(`${id}|${n || 1}`, true); }, takeItem(id) { changes.push(id); for (const x of items.keys()) if (x.startsWith(`${id}|`)) items.delete(x); },
		hasItem(id, n = 1) { const x = `${id}|${n}`; if (!items.has(x)) items.set(x, !pick(2)); return items.get(x); },
		partyCount: () => 1, prompt() { E.setVar('VAR_RESULT', pick(2) ? 0 : 1); }, giveMon() { changes.push('a POKeMON'); }, giveEgg() { changes.push('an egg'); }, healParty() {},
		warp(map, id, x, y) { c.gone = { map, x, y }; }, setObjXy(who, x, y) { const a = actors.get(who); if (a) { a.tx = x; a.ty = y; moved.add(a); } },
		hideObj(who) { const f = actors.get(who)?.row.flag; if (f && f !== '0') { set.add(f); E.setFlag(f); } }, showObj() {}, setMetatile() {}, changeBlock() {},
		startBattle: beat, trainerDefeated(id) { if (!trainers.has(id)) trainers.set(id, !!pick(2)); return trainers.get(id); }, setTrainerFlag(id, v) { trainers.set(id, v); },
		wildBattle() { E.setVar('VAR_RESULT', [1, 4, 7][pick(3)]); }, openMart() {}, money() { const n = cs.cur.frames.at(-1); const need = +n.ops[n.i].amount; if (!money.has(need)) money.set(need, pick(2) ? 0 : need); return money.get(need); }, spendMoney() { money.clear(); }, giveMoney() { changes.push('money'); money.clear(); },
		// coming in a second time finds the same hour: the clock is asked once for a set-up
		special(name, store) { const v = store || 'VAR_RESULT'; if (!e.setup || !hour.has(name)) { const all = values(v); hour.set(name, all[pick(all.length)]); } E.setVar(v, hour.get(name)); },
		multichoice(o) { const n = (o.options || []).length, i = pick(n + (o.ignoreB === false ? 1 : 0)); E.setVar('VAR_RESULT', i === n ? 127 : i); },
	};
	for (const a of start) {
		const on = a.on === (a.cond?.state !== false);
		if (a.cond?.flag) { set.add(a.cond.flag); if (on) E.setFlag(a.cond.flag); } else if (a.cond?.trainer) trainers.set(a.cond.trainer, on);
	}
	if (e.frame) { set.add(e.frame.var); E.setVar(e.frame.var, e.frame.value); }
	if (e.scene?.var) { set.add(e.scene.var); E.setVar(e.scene.var, 0); }
	const go = () => { cs.run(program, e.label, c, () => {}); for (let i = 0; cs.cur && i < 20000; i++) cs.update(1); };
	const state = () => JSON.stringify([[...set].sort().map(s => [s, E.getFlag(s), E.getVar(s)]), [...actors.values()].map(a => [a.tx, a.ty, a.hidden])]);
	const out = (how, bad) => ({ how, bad, took, state: state() });
	try { go(); if (twice) go(); } catch (x) {
		if (x instanceof Cut) return out('cut');
		if (x instanceof Lost) return out('lost', e.scene && changes.length ? ['S1', `a battle that can be lost comes after a change (${changes[0]}); put the battle first`] : null);
		throw x;
	}
	if (cs.cur) return out('stuck', ['S12', 'this script does not end']);
	if (e.setup || c.gone) return out('end');
	const { tx: x, ty: y } = player, on = [...moved].find(a => !a.hidden && a.tx === x && a.ty === y);
	const swims = !!e.gate && g.wet(x, y);   // somebody who came on the water is sent back on the water
	if (!g.open(x, y) && !swims && !g.doorAt(x, y)) return out('end', ['S5', `you are left on a closed tile (${x},${y})${e.gate ? '; say where he stops you, with room behind you: closed at @a..@b until ...' : ''}`]);
	if (on) return out('end', ['S5', `you are left on the tile of ${on.row.name}`]);
	const shut = new Set([...moved].filter(a => !a.hidden).map(a => k(a.tx, a.ty)));
	if (!Object.entries(STEP).some(([d, [a, b]]) => (!shut.has(k(x + a, y + b)) && g.step(x, y, g.height(x, y), d, { shut, moves: new Set(swims ? ['SURF'] : []) })) || g.doorAt(x + a, y + b))) return out('end', ['S5', `you are left on (${x},${y}) with no way out${e.gate ? `; say where he stops you: closed at @${x},${y}..@${x},${y} until ...` : ''}`]);
	if (e.scene) for (const a of moved) if (!a.hidden && !a.row.wander && (a.tx !== a.row.x || a.ty !== a.row.y)) return out('end', ['S4', `${a.row.name} is still on stage at the end, on (${a.tx},${a.ty})`]);
	if (e.frame && E.getVar(e.frame.var) === e.frame.value) return out('end', ['S6', 'this scene would start again as soon as it ends']);
	return out('end');
}
