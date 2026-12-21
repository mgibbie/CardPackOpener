// rainbowpets_finishes_test.mjs — Rainbow Pets' finishes: Plain, Foil, Holo, Polychrome (the owner, 2026-12-21: "Do Foil, Holo,
// & Polychrome based on the Micatro game"; "The finish also needs to show in game for all players not just owners screen").
// Node.
//   * a seat's finishes worn travel in the match's setup, onto its Pets, into EVERY painter's view (and a watcher's), and
//     back through fromView; a match without them is the very state it always was; a bad finish is not worn
//   * a replay keeps them (packed, unpacked); an old replay has none
//   * the finishes worn of an old kit or save: a Rainbow worn is a Polychrome (teams.js cleanWear, server cleanKit)
//   * the server decides what each painter wears from THEIR account (rpcol.mjs wornOf): the one chosen if owned, else the
//     best owned; never one they do not own (account-based ownership)
//   * the shaders are Micatro's: editions.js draws foil and holo over the plain card, polychrome alone (edition_shaders.js)
//   node overworld/tests/rainbowpets_finishes_test.mjs
import { pathToFileURL } from 'url';
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
const imp = (p) => import(pathToFileURL(path.join(ROOT, p)).href);
const R = await imp('rainbowpets/js/rules.js'), SV = await imp('rainbowpets/js/save.js'), T = await imp('rainbowpets/js/teams.js'), C = await imp('rainbowpets/js/collection.js');
const COL = await imp('server/rpcol.mjs'), SH = await imp('micatro/js/ui/edition_shaders.js');
let pass = 0, fail = 0;
const A = (c, m, x) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (x !== undefined ? '  ' + JSON.stringify(x).slice(0, 300) : '')); } };
const J = JSON.stringify;
const id = (n) => R.PETS.find((p) => p.name === n).id;
const team = (names) => names.map(id);

// ---------- the setup carries them; every view shows them
{
	const mine = team(['Beeza', 'Furball', 'Mia', 'Poppy', 'Sunset', 'Palee']), theirs = team(['Cosmo', 'Crinkle', 'Narbubble', 'Seven Sisters', 'Banini', 'Lightning Ball']);
	const setup = { seed: 'fin', seats: [{ name: 'Ann', pets: mine, wear: { [mine[0]]: 3, [mine[1]]: 1, [mine[2]]: 9 } }, { name: 'Bo', pets: theirs, wear: { [theirs[0]]: 2 } }] };
	const S = R.newMatch(setup);
	const va = R.view(S, 'a'), vb = R.view(S, 'b'), vw = R.view(S, null);
	const w = (V, uid) => V.pets[uid].wear || 0;
	A(w(va, 'a0') === 3 && w(va, 'a1') === 1 && w(va, 'a2') === 0 && w(va, 'b0') === 2, "a seat's finishes worn are on its Pets in the view: Polychrome, Foil; a finish that is no finish (9) is not worn");
	A(w(vb, 'a0') === 3 && w(vb, 'b0') === 2 && w(vw, 'a0') === 3 && w(vw, 'b0') === 2, "every painter sees them, a Rival's too, and so does a watcher");
	const back = R.view(R.fromView(vb), 'b');
	A(w(back, 'a0') === 3 && w(back, 'b0') === 2, 'they come back through fromView (the computers and the watchers rebuild the table from a view)');
	const plain = R.newMatch({ seed: 'fin', seats: [{ name: 'Ann', pets: mine }, { name: 'Bo', pets: theirs }] });
	A(Object.values(plain.pets).every((p) => !('w' in p)) && J(Object.values(S.pets).map(({ w: _w, ...p }) => p)) === J(Object.values(plain.pets)), 'a match without them is the very state it always was (old replays replay the same)');
	// a replay keeps them
	const p = SV.packReplay({ setup: { ...setup, rev: S.rev }, actions: [] }), up = SV.unpackReplay(p);
	A(up && J(up.setup.seats[0].wear) === J(setup.seats[0].wear) && J(up.setup.seats[1].wear) === J(setup.seats[1].wear) && R.view(R.replay(up), null).pets.a0.wear === 3, 'a replay keeps the finishes worn (packed and unpacked): its table shows them again');
	const p0 = SV.packReplay({ setup: { seed: 'x', rev: S.rev, seats: [{ name: 'A', pets: mine }, { name: 'B', pets: theirs }] }, actions: [] }), u0 = SV.unpackReplay(p0);
	A(u0 && !u0.setup.seats[0].wear && !u0.setup.seats[1].wear, 'a replay without them unpacks without them');
}
// ---------- old kits and saves: a Rainbow worn is a Polychrome
{
	A(J(T.cleanWear({ p1: 2, p3: 1, p4: 0 }, undefined)) === J({ p1: 3, p3: 1, p4: 0 }) && J(T.cleanWear({ p1: 2, p3: 3 }, 2)) === J({ p1: 2, p3: 3 }) && J(T.cleanWear({ p1: 7 }, 2)) === '{}', 'cleanWear: an old map (no fv) reads its Rainbow (2) as Polychrome (3); a map of the 4 finishes keeps Holo (2); a bad one is dropped');
	const now = Date.now(), old = COL.cleanKit({ teams: [], wear: { p1: 2 }, at: now - 1000 }, now), fresh = COL.cleanKit({ teams: [], wear: { p1: 2 }, fv: 2, at: now - 1000 }, now);
	A(old.wear.p1 === 3 && fresh.wear.p1 === 2 && old.fv === 2 && fresh.fv === 2, 'the server reads an old kit in the 4 finishes (Rainbow worn: Polychrome), and marks every kit it keeps');
}
// ---------- the server decides what each painter wears, from their own account
{
	const rows = {
		'rpcol:ann': { fv: 2, g: { 'p1:3': 1, 'p3:1': 1, 'p4:2': 1 }, l: {}, packs: 1, paid: 0, free: true, sold: 0, kit: { teams: [], wear: { p3: 0, p4: 3 }, fv: 2, at: 1 } },
		'rpcol:old': { g: { 'p1:2': 1 }, l: {}, packs: 1, paid: 0, free: true, sold: 0, kit: { teams: [], wear: { p1: 2 }, at: 1 } },
	};
	const store = { get: async (k) => rows[k] || null };
	const ann = await COL.wornOf(store, 'ann', ['p1', 'p3', 'p4', 'p5']);
	A(J(ann) === J({ p1: 3, p4: 2 }), "an account's finishes worn: its best where none is chosen (Polychrome), Plain where it chose Plain, and never a finish it does not own (Polychrome chosen, Holo owned: Holo)", ann);
	A(J(await COL.wornOf(store, 'old', ['p1'])) === J({ p1: 3 }) && J(await COL.wornOf(store, 'nobody', ['p1', 'p3'])) === '{}', 'an old account wears its Rainbow as a Polychrome; an account with no book wears Plain');
}
// ---------- the shaders are Micatro's
{
	A(['plain', 'foil', 'holo', 'polychrome'].every((k) => typeof SH.FX[k] === 'string' && SH.FX[k].includes('void main')) && /dissolve_mask/.test(SH.PRE) && typeof SH.compile === 'function', "Micatro's edition shaders are one module, shared (micatro/js/ui/edition_shaders.js): plain, foil, holo, polychrome");
	const ED = await imp('rainbowpets/js/editions.js');
	A(J(ED.EDITION) === J([null, 'foil', 'holo', 'polychrome']) && C.FINISHES.length === ED.EDITION.length, 'each finish is an edition: Plain none, then Foil, Holo, Polychrome');
	const gl = (await import('fs')).readFileSync(path.join(ROOT, 'micatro/js/ui/gl.js'), 'utf8');
	A(/from '\.\/edition_shaders\.js'/.test(gl) && !/^const FX = /m.test(gl), "Micatro's own cards draw with the very same shaders (gl.js imports them)");
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
