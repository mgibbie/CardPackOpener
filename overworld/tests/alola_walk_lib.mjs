// alola_walk_lib.mjs — what the walks through ALOLA share. The walker, the legs and their switches (LEG, FROM, SAVES, SHOTS, OWDATA_OVER ..)
// are kalos_walk_lib.mjs's. Its own here is `does`: name an event of tools/regions/ALOLA/region.txt, and the walker finds in the map
// files what makes it happen (a person, a tile, a sign, coming in), sees to whatever that asks for first, and goes and does it by hand.
import fs from 'fs';
import path from 'path';
import { ROOT } from './sinnoh_walk_lib.mjs';
import { A, EV, K, REGION, leg } from './kalos_walk_lib.mjs';
export { A, EV, SCENE, K, leg, walk } from './kalos_walk_lib.mjs';

const OVER = process.env.OWDATA_OVER ? path.resolve(process.env.OWDATA_OVER) : null, DATA = path.join(ROOT, 'overworld/data');
const json = rel => { const own = OVER && path.join(OVER, rel); return JSON.parse(fs.readFileSync(own && fs.existsSync(own) ? own : path.join(DATA, rel), 'utf8')); };
// (GALAR's walks use all this too: the region is the first word of the test's name)
const STEM = REGION[0] + REGION.slice(1).toLowerCase(), BADGES = JSON.parse(fs.readFileSync(path.join(ROOT, 'overworld/regions_extra.json'), 'utf8')).find(r => r.region === REGION).badges;
export const flag = name => BADGES.find(b => b.name === name)?.flag || (/^([A-Z@#]|trainer_)/.test(name) ? name : EV(name.toUpperCase().replace(/[^A-Z0-9]+/g, '_')));

// flag -> its step of the story ("event sky red "17 DONE. ..""): what comes later is never what a shut gate waits for now
const step = new Map([...fs.readFileSync(path.join(ROOT, `tools/regions/${REGION}/region.txt`), 'utf8').matchAll(/\bevent ([^";]+) "(\d+)[ .]/g)].map(([, n, k]) => [flag(n), +k]));
({ GALAR: [6, 7, 8, 10, 11, 12, 13, 14], HISUI: [6, 9, 14, 19, 24], PALDEA: [6, 10, 12, 15, 16, 18, 19, 20] })[REGION]?.forEach((k, i) => step.set(BADGES[i].flag, k));
let now = Infinity;   // the step of what the walk itself asked for
const later = q => (step.get(q) ?? -1) > now;

// flag -> the ways it is set: the map, what begins it, and what the beginning asks for
let ways = null, bars = null;   // bars: "map:x,y" -> what the scripts on that tile look at (a gate that turns you back)
const beaten = t => t.replace(/^TRAINER_/, 'trainer_beaten_');
function index() {
	ways = new Map(); bars = new Map(); const carry = new Map();   // carry: map -> what somebody's scene elsewhere begins that ends on it
	const dir = OVER && fs.existsSync(path.join(OVER, 'scripts')) ? path.join(OVER, 'scripts') : path.join(DATA, 'scripts');
	for (const f of fs.readdirSync(dir).filter(f => f.startsWith(STEM) && f.endsWith('.json'))) {
		const stem = f.slice(0, -5), file = json('scripts/' + f), S = file.scripts || file, map = json(`maps/${stem}_map.json`), calls = l => (S[l] || []).flatMap(o => [o.label, ...(o.cases || o.options || []).map(c => c.label)].filter(x => x && S[x]));
		const starts = new Map(), put = (l, how) => { if (S[l]) (starts.get(l) || starts.set(l, []).get(l)).push(how); };
		// what must have happened before this person stands there (the lines that lay out a map's people)
		const here = new Map(); for (const l of Object.keys(S).filter(l => /_People/.test(l))) { let who = null; for (const o of S[l]) { if (o.op === 'setflag' && /_TEMP_/.test(o.flag)) here.set(who = o.flag, []); else if (who && o.op === 'branch' && o.cond?.state === false && (o.cond.flag || o.cond.trainer)) here.get(who).push(o.cond.flag || beaten(o.cond.trainer)); } }
		for (const o of map.object_events || []) put(o.script, { talk: o.script, here: here.get(o.flag) || [] });
		for (const c of map.coord_events || []) put(c.script, { step: [+c.x, +c.y] });
		for (const b of map.bg_events || []) put(b.script, { read: [+b.x, +b.y] });
		for (const x of [S.__map__?.onTransition, ...(S.__map__?.onFrame || []).map(o => o.label || o.script)]) if (typeof x === 'string') put(x, { come: true });
		for (const c of map.coord_events || []) { const k = `${map.id}:${+c.x},${+c.y}`, l = bars.get(k) || bars.set(k, new Set()).get(k); const all = new Set([c.script]); for (const x of all) for (const y of calls(x)) all.add(y); for (const x of all) for (const o of S[x] || []) if (o.op === 'branch' && (/_EV_|_BADGE_/.test(o.cond?.flag || '') || o.cond?.trainer)) l.add(o.cond.flag || beaten(o.cond.trainer)); }
		for (const [l, how] of starts) {
			// every way through the script from here: what it asks for on the way to each flag it sets
			const seen = new Set([l]), open = [[l, how.flatMap(h => h.here || [])]];
			for (const [x, needs] of open) {
				const asks = [...needs], on = (y, more = []) => { if (y && S[y] && !seen.has(y)) { seen.add(y); open.push([y, [...asks, ...more]]); } };
				for (const o of S[x]) {
					const c = o.cond || {}, q = c.flag || (c.trainer && beaten(c.trainer));
					if (o.op === 'branch') { on(o.label, q && c.state !== false ? [q] : []); if (q && c.state === false && o.kind === 'goto') asks.push(q); continue; }
					if ((o.op === 'setflag' && new RegExp(`^FLAG_${REGION}_(EV|BADGE)_`).test(o.flag)) || o.op === 'trainerbattle') {
						const got = o.flag || beaten(o.args[0]), w = ways.get(got) || ways.set(got, []).get(got);
						if (!w.some(q => q.label === l)) w.push({ map: map.id, label: l, how, asks: [...new Set(asks)].filter(a => a !== got) });
					}
					if (o.op === 'warp' && o.map !== map.id && !how.every(h => h.come) && !/Tickets|RailM/.test(l)) (carry.get(o.map) || carry.set(o.map, []).get(o.map)).push({ map: map.id, label: l, how, asks: [...new Set(asks)] });
					on(o.label); for (const c of [...(o.cases || []), ...(o.options || [])]) on(c.label);
					if (o.op === 'goto' || o.op === 'end') break;
				}
			}
		}
	}
	// what happens as you come onto a map that a scene elsewhere takes you to (an opening on a stadium's grass): begun there, before any door is tried
	for (const list of ways.values()) for (const w of [...list]) if (w.how.some(h => h.come)) list.unshift(...(carry.get(w.map) || []).filter(c => !list.includes(c)));
}

/** Make this happen: its beginnings in turn, until the flag is held. `depth`: what one asks for is done first. */
const busy = new Set();
export async function does(w, name, opts = {}, depth = 0) { const f = flag(name); busy.add(f); try { return await doing(w, name, f, opts, depth); } finally { busy.delete(f); } }
async function doing(w, name, f, opts, depth) {
	if (!ways) index();
	if (!depth) now = step.get(f) ?? Infinity;
	await w.state(); if (w.at.flags.has(f)) return depth ? true : A(true, `${name}: already so`);
	const list = (l => (l.some(w => !w.asks.some(later)) ? l.filter(w => !w.asks.some(later)) : l))(ways.get(f) || []), tried = [], has = () => w.at.flags.has(f), until = s => s.flags.has(f);
	for (const { map, how, asks } of list) {
		for (const a of asks) if (depth < 6 && !later(a) && !busy.has(a) && !w.at.flags.has(a) && ways.has(a)) await does(w, a, opts, depth + 1);
		const shortest = [...how].sort((a, b) => (a.step && w.at.map === map ? Math.abs(a.step[0] - w.at.x) + Math.abs(a.step[1] - w.at.y) : 0) - (b.step && w.at.map === map ? Math.abs(b.step[0] - w.at.x) + Math.abs(b.step[1] - w.at.y) : 0));
		for (const h of shortest.slice(0, 6)) {
			const go = () => h.talk ? w.talk(map, h.talk + '$', opts) : h.read ? w.look(map, ...h.read, opts) : w.to(h.come ? { map } : { map, x: h.step[0], y: h.step[1] }, { until, ...opts });
			let r = await go();
			// turned back on the way: whatever that gate waits for is seen to, and up to it again
			for (let n = 0; n < 6 && depth < 6 && r.why === 'no way' && !has(); n++) {
				const want = [...new Set([...w.shut.keys()].flatMap(k => [...(bars.get(k) || [])]))].filter(q => q !== f && !later(q) && !busy.has(q) && !w.at.flags.has(q) && ways.has(q)); if (!want.length) break;
				let some = false; for (const q of want) if (await does(w, q, opts, depth + 1)) some = true;
				if (!some) break; w.shut.clear(); await w.state(); r = await go();
			}
			await w.settle(opts.settle); await w.state(); if (has()) break;
			if (h.talk && r.why === 'talked') { r = await go(); await w.settle(opts.settle); await w.state(); if (has()) break; }   // (something lay hidden where one stood: picked up first)
			tried.push(`${map.replace(K(''), '')} ${JSON.stringify(h)}: ${r.why}`);
		}
		if (has()) break;
	}
	const what = `${name} (${w.at.map.replace(K(''), '')})`;
	return depth ? has() : A(has(), what, { tried: tried.slice(0, 8), ways: list.length, at: w.where(), said: w.says.slice(-4), shut: [...w.shut.keys()].slice(0, 8) });
}
/** The hour of the game's day, held there (ALOLA's people keep hours; the clock on the wall must not decide what a walk meets). */
export const hour = h => w => w.page.evaluate(async h => (await import('/overworld/clock.js')).setHour(h), h);
/** One leg: these events, in this order. It begins at noon. */
export const story = (name, ...events) => leg(name, async w => { await hour(12)(w); for (const e of events) if (typeof e === 'function') await e(w); else await does(w, ...[].concat(e)); });
/** By boat, ferry or anything else somebody offers: spoken to at `from`, `row` chosen (or yes), and there. */
export const ride = (from, who, to, row = null) => async w => {
	await w.talk(K(from), who, { settle: { pick: row ? [['.', row]] : [] } }); await w.settle(); await w.state(); w.snaps.clear(); w.shut.clear();
	A(w.at.map === K(to), `${who} of ${from} takes you to ${to}`, { at: w.where(), said: w.says.slice(-3) });
};
/** Signs, flowers, buttons to be pressed one after the other, and what that brings about. */
export const inOrder = (map, name, ...spots) => async w => {
	const why = []; for (const [x, y] of spots) why.push((await w.look(K(map), x, y)).why);
	await w.settle(); await w.state(); w.shut.clear(); A(w.at.flags.has(flag(name)), `${name}: ${spots.length} in their order`, { why, at: w.where(), said: w.says.slice(-3) });
};
/** Onto a tile that carries you off. */
export const through = (from, x, y, to) => async w => {
	const r = await w.to({ map: K(from), x, y }, { until: s => s.map === K(to) }); await w.settle(); await w.state(); w.snaps.clear();
	A(w.at.map === K(to), `from ${from} to ${to}`, { why: r.why, at: w.where(), said: w.says.slice(-3) });
};
/** FLY, from the map one walks out to first. */
export const fly = (to, from = null) => async w => { if (from) await w.goes({ map: K(from) }, `out to ${from}`); await w.flies(to, K(to)); };
