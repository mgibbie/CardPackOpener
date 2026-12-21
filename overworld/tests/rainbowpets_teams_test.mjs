// rainbowpets_teams_test.mjs — a painter's saved teams (rainbowpets/js/teams.js). Owner, 2026-12-10: the "deckbuilder"
// builds saved teams of 6 Pets (the 30-card color deck stays the maker's). Here, on the rules alone (no page):
//   * a team is a name and up to 6 Pets of the game, each once, in order; 8 teams at most; whatever was written into
//     the save is made safe when it is read (a name is plain words, 18 letters at most);
//   * a team is READY only with 6 Pets that are all owned, and says in words what it lacks;
//   * adding, taking out and moving a Pet do what they say and never lose or double one;
//   * the finish a Pet WEARS is one that is owned of it: the one chosen, else the best owned.
// On a page (the Teams screen, the builder, the picker): rainbowpets_ui_test.
// Pure: node only.   node overworld/tests/rainbowpets_teams_test.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
const imp = (f) => import(pathToFileURL(path.join(ROOT, f)).href);
const T = await imp('rainbowpets/js/teams.js'), R = await imp('rainbowpets/js/rules.js'), C = await imp('rainbowpets/js/collection.js');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + JSON.stringify(extra).slice(0, 500) : '')); } };
const J = JSON.stringify, playable = (id) => R.playable(id);

// ---------- made safe when read
{
	A(T.MAX_TEAMS === 8 && T.SIZE === R.TEAM_SIZE && T.NAME_MAX === 18, 'a painter keeps up to 8 teams; a team is 6 Pets; a name is 18 letters at most');
	A(T.cleanName('  Sky   high  ') === 'Sky high' && T.cleanName('') === 'Team 1' && T.cleanName(null, 3) === 'Team 4' && T.cleanName('<img src=x onerror=alert(1)>', 0) === 'img src=x onerror=' && T.cleanName('a\u0000b\nc') === 'abc' && T.cleanName('x'.repeat(40)).length === 18 && !/[<>&"]/.test(T.cleanName('"><script>&')), 'a name is plain words: trimmed, no markup, no control characters, cut at 18; an empty one is "Team <n>"', [T.cleanName('<img src=x onerror=alert(1)>', 0), T.cleanName('a\u0000b\nc')]);
	const t = T.cleanTeam({ name: 'Mine', pets: ['p10', 'p10', 'nope', 42, 'p3', 'p999', 'p1', 'p4', 'p5', 'p6', 'p11', 'p12'] }, 0, playable);
	A(J(t) === J({ name: 'Mine', pets: ['p10', 'p3', 'p1', 'p4', 'p5', 'p6'] }), 'a team keeps Pets of the game, each once, the first 6', t);
	const many = T.cleanTeams(Array.from({ length: 12 }, (_, i) => ({ name: '', pets: i ? ['p1'] : 'not a list' })), playable);
	A(many.length === 8 && many[0].name === 'Team 1' && J(many[0].pets) === '[]' && many[7].name === 'Team 8' && J(T.cleanTeams(null, playable)) === '[]' && J(T.cleanTeams({ a: 1 }, playable)) === '[]', 'the first 8 teams are kept; a save with rubbish in it is an empty list, not an error');
}
// ---------- ready, or what it lacks
{
	// (ready / lacks take the set of Pets owned. Since 2026-12-13 a painter owns every Pet in the game (owner: "No cards in
	// rainbow pets should be locked behind the packs"), so the set here is a made-up smaller one, to keep the check itself honest.)
	const SIX = ['p1', 'p3', 'p4', 'p5', 'p6', 'p10'];
	const owned = new Set(SIX), name = (id) => R.petById(id).name;
	const full = { name: 'Six', pets: SIX.slice() }, short = { name: 'Two', pets: ['p1', 'p3'] }, other = { name: 'Odd', pets: ['p1', 'p3', 'p4', 'p5', 'p6', 'p26'] }, two = { name: 'Odder', pets: ['p26', 'p13', 'p1'] };
	A(T.ready(full, owned) && T.lacks(full, owned, name) === null, 'a team of 6 Pets that are all owned is ready');
	A(!T.ready(short, owned) && T.lacks(short, owned, name) === '4 more to pick', 'a team of 2 is not ready: "4 more to pick"', T.lacks(short, owned, name));
	A(!T.ready(other, owned) && T.lacks(other, owned, name) === 'Crinkle is not yours yet' && T.lacks(two, owned, name) === 'Crinkle, Cosmo are not yours yet', 'a team with a Pet not in the owned set is not ready, and says which', [T.lacks(other, owned, name), T.lacks(two, owned, name)]);
	A(T.ready(other, new Set([...owned, 'p26'])) && !T.ready(null, owned), 'once that Pet is owned the same team is ready');
	A(R.newMatch({ seed: 't', seats: [{ pets: full.pets }, { pets: full.pets, cpu: 'easy' }] }) !== null, 'a ready team starts a match');
	// what a painter really owns: every Pet, with no pack opened, so every team of 6 is ready (the two above too)
	const mine = new Set(C.ownedPets(C.empty()));
	const late = { name: 'Late', pets: ['p11', 'p12', 'p13', 'p18', 'p26', 'p41'] };
	A(mine.size === R.ROSTER.length && T.ready(other, mine) && T.ready(late, mine) && T.lacks(late, mine, name) === null && T.lacks(two, mine, name) === '3 more to pick', 'a painter who has opened no pack can ready any team of 6: no Pet is "not yours yet"', [T.lacks(late, mine, name), T.lacks(two, mine, name)]);
}
// ---------- adding, taking out, moving
{
	let t = { name: 'T', pets: [] };
	for (const id of ['p1', 'p3', 'p4']) t = T.add(t, id);
	A(J(t.pets) === J(['p1', 'p3', 'p4']) && T.add(t, 'p3') === t, 'Pets are added at the end; a Pet already in is not added again');
	const full = ['p5', 'p6', 'p10'].reduce((x, id) => T.add(x, id), t);
	A(full.pets.length === 6 && T.add(full, 'p11') === full, 'a 7th Pet is not added');
	A(J(T.remove(full, 'p3').pets) === J(['p1', 'p4', 'p5', 'p6', 'p10']) && J(T.remove(full, 'p99').pets) === J(full.pets) && full.pets.length === 6, 'a Pet taken out leaves the others in order (the team handed in is not changed)');
	const m1 = T.move(full, 'p4', -1), m2 = T.move(full, 'p4', 1);
	A(J(m1.pets) === J(['p1', 'p4', 'p3', 'p5', 'p6', 'p10']) && J(m2.pets) === J(['p1', 'p3', 'p5', 'p4', 'p6', 'p10']), 'a Pet moves one place toward the front (from Extra to the Palette) or toward the back');
	A(T.move(full, 'p1', -1) === full && T.move(full, 'p10', 1) === full && T.move(full, 'p99', 1) === full, 'the first cannot go further front, nor the last further back');
	let w = full; for (let i = 0; i < 40; i++) w = T.move(w, w.pets[(i * 7) % 6], i % 3 ? 1 : -1);
	A(J(w.pets.slice().sort()) === J(full.pets.slice().sort()), 'however they are moved, the same 6 Pets are in the team');
}
// ---------- the finish a Pet wears
{
	A(T.wearOf({ p10: 1 }, 'p10', [0, 1, 2]) === 1 && T.wearOf({ p10: 2 }, 'p10', [0, 1]) === 1 && T.wearOf({}, 'p10', [0, 2]) === 2 && T.wearOf(null, 'p10', []) === 0 && T.wearOf({ p10: 0 }, 'p10', [0, 2]) === 0, 'a Pet wears the finish chosen if it is owned; else the best one owned (a finish fused or sold away is not worn)');
	A(T.nextWear(0, [0, 2]) === 2 && T.nextWear(2, [0, 2]) === 0 && T.nextWear(1, [1]) === 1 && T.nextWear(0, []) === 0 && T.nextWear(1, [0, 2]) === 0, 'changing it goes round the finishes that are owned');
	A(J(T.cleanWear({ p10: 2, p3: 7, 'x<y': 1, p4: '1', p5: 0 }, 2)) === J({ p10: 2, p5: 0 }) && J(T.cleanWear('no', 2)) === '{}' && J(T.cleanWear({ p10: 2 })) === J({ p10: 3 }), 'what is saved of it is made safe when read (and a map from before the 4 finishes wears its Rainbow as Polychrome)');
}
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
