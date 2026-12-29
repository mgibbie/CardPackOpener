// Owner's rule: inside a region past Sinnoh there is one path, and after every gym stands a choke point that cannot be
// passed until that gym is beaten. tools/regions/<REGION>/chokes.json says where each one is; this proves that they hold.
//   node overworld/tests/region_chokes_test.mjs
import { check, load, regions, FIGHTS } from '../../tools/regions/chokes.mjs';

let pass = 0, fail = 0;
const ok = (name, good, more = '') => { if (good) pass++; else { fail++; console.log('FAIL ' + name + (more ? ': ' + more : '')); } };

// ---- the checker itself: a small region that holds, then the same one broken each way it can break ----
const choke = (a, b) => ({ road: [a, b], shut: 'a guard on the bridge', opens: 'the badge is shown', round: 'none: a cliff on each side' });
const small = () => ({
	region: 'TEST', start: 'Port',
	steps: [
		{ id: 'one', kind: 'gym', name: 'ONE', at: 'Town', choke: choke('Town', 'Road') },
		{ id: 'two', kind: 'gym', name: 'TWO', at: 'City', choke: choke('City', 'Pass') },
		{ id: 'end', kind: 'league', name: 'END', at: 'League' },
	],
	roads: [['Port', 'Town'], ['Town', 'Road', 'one'], ['Road', 'City'], ['City', 'Pass', 'two'], ['Pass', 'League']],
});
const broken = (name, change, want) => {
	const r = small(); change(r);
	const { bad } = check(r);
	ok(`the checker sees ${name}`, bad.some(b => want.test(b)), bad.join(' | ') || 'nothing said');
};
ok('a path that holds is let through', check(small()).bad.length === 0, check(small()).bad.join(' | '));
broken('a gym with no choke point', r => { delete r.steps[0].choke; }, /no choke point/);
broken('a choke point left open', r => { r.roads[1].length = 2; }, /waits for "nothing"/);
broken('a ferry round a choke point', r => { r.roads.push(['Port', 'Road']); }, /way round/);
broken('a ledge round a choke point', r => { r.oneway = [['Town', 'Pass']]; }, /way round/);
broken('two gyms in either order', r => { r.roads[1].length = 2; }, /can be reached without it/);
broken('a gym shut behind itself', r => { r.roads[0].push('one'); }, /cannot be reached when it is due/);
broken('a place nobody can reach', r => { r.roads.push(['Isle', 'Rock']); }, /never be reached/);
broken('a road that waits for nobody', r => { r.roads[2].push('three'); }, /is no step/);
broken('a choke point nobody has described', r => { r.steps[0].choke.round = ''; }, /does not say "round"/);

// ---- every region ----
for (const name of regions()) {
	const region = load(name), { bad } = check(region);
	ok(`${name}: its file is its own`, region.region === name);
	ok(`${name}: has fights`, region.steps.some(s => FIGHTS.has(s.kind)));
	ok(`${name}: its path holds`, bad.length === 0, bad.join(' | '));
}
for (const name of ['UNOVA', 'KALOS', 'ALOLA', 'GALAR', 'HISUI', 'PALDEA', 'RANSEI']) ok(`${name} has its choke points`, regions().includes(name));

console.log(`region_chokes: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
