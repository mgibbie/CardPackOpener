// THE CHOKE POINTS of the regions past Sinnoh, and the proof that they hold.
//
// Owner's rule: the regions open all at once, but inside a region there is one path. After every gym (or trial, noble,
// lord, whatever the region has in its place) stands a choke point: one spot on the road on that cannot be passed until
// that gym is beaten.
//
// A region writes its path in tools/regions/<REGION>/chokes.json:
//   { "region": "KALOS", "start": "Vaniville Town",
//     "steps": [ { "id": "viola", "kind": "gym", "name": "VIOLA", "at": "Santalune City", "gives": "BUG BADGE",
//                  "choke": { "road": ["Santalune City", "Route 4"], "shut": "who or what stands in the way, and where",
//                             "opens": "what clears it", "round": "every other way past it, and what shuts that too" } } ],
//     "roads": [ ["Vaniville Town", "Route 1"], ["Santalune City", "Route 4", "viola"] ],
//     "oneway": [ ["A", "B", "viola"] ],
//     "extra": { "Some Cave": "why it may stay out of the path" } }
// steps are in the order they are played. A road's third entry is the step that opens it; without one it is open from the
// start. EVERY way between two places is a road: gates, water, ferries, trains, lifts, ledges ("oneway"), rides. FLY only
// goes where the player has been, so it is no road. A step whose place can be reached before its turn says what holds it
// back: "waits": "the gym's door is shut until ...".
//
//   node tools/regions/chokes.mjs [REGION ...]     prints each path and fails when one does not hold

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
// Each of these is a fight the region is built round, so each has a choke point after it. ("story" steps may have one.)
export const FIGHTS = new Set(['gym', 'trial', 'kahuna', 'titan', 'base', 'noble', 'lord', 'league', 'boss']);
const text = s => typeof s === 'string' && s.trim().length > 7;

/** Every place that can be reached from the start with these steps done. */
export function reach(region, done) {
	const open = need => !need || done.has(need);
	const to = new Map();
	const add = (a, b) => { if (!to.has(a)) to.set(a, []); to.get(a).push(b); };
	for (const [a, b, need] of region.roads) if (open(need)) { add(a, b); add(b, a); }
	for (const [a, b, need] of region.oneway || []) if (open(need)) add(a, b);
	const seen = new Set([region.start]), todo = [region.start];
	while (todo.length) for (const n of to.get(todo.pop()) || []) if (!seen.has(n)) { seen.add(n); todo.push(n); }
	return seen;
}

/** What is wrong with a region's path ([] when it holds), and what each step opens. */
export function check(region) {
	const bad = [], opens = [];
	const steps = region.steps || [], roads = region.roads || [], oneway = region.oneway || [];
	const ids = new Set(), places = new Set([region.start]);
	for (const s of steps) { if (!s.id || ids.has(s.id)) bad.push(`step "${s.id}" has no id of its own`); ids.add(s.id); }
	for (const [a, b, need] of [...roads, ...oneway]) {
		places.add(a); places.add(b);
		if (need && !ids.has(need)) bad.push(`the road ${a} - ${b} waits for "${need}", which is no step`);
	}
	const done = new Set();
	let before = reach(region, done);
	steps.forEach((s, i) => {
		const say = m => bad.push(`${i + 1}. ${s.id}: ${m}`);
		if (!places.has(s.at)) return say(`"${s.at}" is on no road`);
		// It can be reached in its turn...
		if (!before.has(s.at)) say(`${s.at} cannot be reached when it is due`);
		// ...and nothing later can be done before it.
		const without = new Set(steps.filter(x => x !== s).slice(0, i).map(x => x.id));
		const early = reach(region, without);
		const next = steps[i + 1];
		if (next && early.has(next.at) && !text(next.waits)) say(`the next step, ${next.id} at ${next.at}, can be reached without it, and nothing says what holds it back ("waits")`);
		done.add(s.id);
		const after = reach(region, done), fresh = [...after].filter(p => !before.has(p));
		opens.push({ id: s.id, fresh });
		if (FIGHTS.has(s.kind) && !s.choke && next) say('no choke point after it');
		if (s.choke) {
			const [a, b] = s.choke.road || [];
			const road = [...roads, ...oneway].find(r => (r[0] === a && r[1] === b) || (r[0] === b && r[1] === a));
			if (!road) say(`its choke point is on ${a} - ${b}, which is no road`);
			else if (road[2] !== s.id) say(`the road of its choke point waits for "${road[2] || 'nothing'}", not for it`);
			// The place behind the choke point is out of reach until this step is won, however the player goes round.
			else if (before.has(a) && before.has(b)) say(`${a} and ${b} can both be reached before it: there is a way round its choke point`);
			else if (!after.has(a) || !after.has(b)) say('its choke point opens and still leads nowhere');
			for (const k of ['shut', 'opens', 'round']) if (!text(s.choke[k])) say(`its choke point does not say "${k}"`);
		}
		before = after;
	});
	for (const p of places) if (!before.has(p)) bad.push(`${p} can never be reached`);
	return { bad, opens };
}

export const load = name => JSON.parse(readFileSync(join(HERE, name, 'chokes.json'), 'utf8'));
export const regions = () => readdirSync(HERE).filter(n => existsSync(join(HERE, n, 'chokes.json'))).sort();

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
	let wrong = 0;
	for (const name of process.argv.length > 2 ? process.argv.slice(2) : regions()) {
		const region = load(name), { bad, opens } = check(region);
		console.log(`== ${name}: ${region.steps.length} steps, ${region.steps.filter(s => s.choke).length} choke points, ${bad.length ? bad.length + ' WRONG' : 'holds'}`);
		region.steps.forEach((s, i) => console.log(`${String(i + 1).padStart(3)} ${s.kind.padEnd(7)}${s.name} (${s.at})${s.choke ? '\n      shut: ' + s.choke.road.join(' - ') : ''}${opens[i]?.fresh.length ? '\n      opens: ' + opens[i].fresh.join(', ') : ''}`));
		for (const b of bad) console.log('  WRONG ' + b);
		wrong += bad.length;
	}
	process.exit(wrong ? 1 : 0);
}
