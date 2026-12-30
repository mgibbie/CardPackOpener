// choke_points_ingame_test.mjs — the ways past a guard that no map shows (blockers.js; the owner, 2026-12-29: "a choke point ...
// after each gym that is unable to be moved past until beating the gym"). Found by trying to break them, played in the game:
//   1. SURF from beside the guard: PALLET TOWN's patrol (JOHKANTO) stands on the shore, and SURF took you sideways onto his tile
//   2. a reload while a story person speaks: the place was saved ON his tile, so you got up beyond him (VALOR LAKEFRONT, JUBILIFE)
//   3. a visit to a friend: your place was saved in HIS world, so a reload, or EXIT, left you there, with the town to FLY to
// Needs a Chrome.  node overworld/tests/choke_points_ingame_test.mjs
import { LEAD } from './region_play_lib.mjs';
import { sleep, startGame } from './sinnoh_walk_lib.mjs';

let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra !== undefined ? '  ' + JSON.stringify(extra) : '')); } };
const party = [{ ...LEAD, moves: [{ id: 'tackle', name: 'Tackle', pp: 35, maxPp: 35 }, { id: 'surf', name: 'Surf', pp: 15, maxPp: 15 }] }];
const flags = Object.fromEntries(['intro_started', 'intro_greeted', 'intro_done', 'story_seeded', 'newgame_flags_seeded', 'rival_tier0_done', 'sinnoh_seeded', 'sinnoh_starter_given'].map(f => [f, true]));
const g = await startGame({ port: 18751, party, story: { flags, vars: { VAR_SINNOH_STORY: 12 } }, at: { map: 'SinnohJubilifeCity', x: 50, y: 8 } }), p = g.page;
const late = setTimeout(() => { console.log('FAIL: it took too long'); g.close().finally(() => process.exit(1)); }, 540000);

const where = () => p.evaluate(() => {
	const O = window.__ow, P = O.player;
	return { map: O.world.current.name, x: P.tx, y: P.ty, surf: !!P.surfing, busy: !!(O.dialog.blocking || O.cutscene.blocking),
		text: O.dialog.blocking ? (O.dialog.pages || []).flat().join(' ') : '', saved: JSON.parse(localStorage.getItem('magepunk_pos_v1') || 'null') };
});
const settle = () => p.evaluate(() => window.__feet.settle({}));
const step = (d, n = 1) => p.evaluate(async (d, n) => {
	const code = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' }[d], P = window.__ow.player, O = window.__ow;
	const key = t => window.dispatchEvent(new KeyboardEvent(t, { code, key: code, bubbles: true }));
	for (let k = 0; k < n && !O.dialog.blocking && !O.cutscene.blocking; k++) {
		const x = P.tx, y = P.ty;
		key('keydown'); for (let i = 0; i < 40 && P.tx === x && P.ty === y; i++) await window.__feet.frame(1);
		key('keyup'); for (let i = 0; i < 60 && P.moving; i++) await window.__feet.frame(1);
		await window.__feet.frame(4);
	}
}, d, n);
const go = async (map, x, y) => { await p.evaluate((m, x, y) => window.__ow.moveToMap(m, x, y), map, x, y); await settle(); };
// every badge of the three older regions, and so many of these two
const badges = (johkanto, sinnoh) => p.evaluate(async (jk, sn) => {
	const B = await import('/overworld/badges.js');
	localStorage.removeItem('magepunk_badges_v1'); B._reset();
	for (const [r, l] of Object.entries(B.BADGES)) for (const b of r === 'JOHKANTO' ? l.slice(0, jk) : r === 'SINNOH' ? l.slice(0, sn) : l) B.earn(r, b.id);
}, johkanto, sinnoh);

try {
	// ===== 1. SURF from beside the guard =====
	const surf = async () => { await p.evaluate(async () => { (await import('/overworld/ow_fieldmoves.js')).useFieldMove('surf', window.__ow.party[0]); await window.__feet.frame(5); }); const said = (await where()).text; await settle(); return { said, ...await where() }; };
	await badges(5, 0);
	await go('JohKantoPalletTown', 3, 16); await step('down'); await step('right'); await settle();
	const shore = await where();
	A(shore.map === 'JohKantoPalletTown' && shore.x === 3 && shore.y === 17, '1. PALLET TOWN: with 5 badges the patrol stops a step to the side', shore);
	const no = await surf();
	A(/COAST GUARD/.test(no.said) && !no.surf && no.x === 3 && no.y === 17, '1. ...and SURF from there as well, in his own words', no);
	await badges(6, 0); await p.evaluate(() => window.__ow.blockers.loadForMap());
	const yes = await surf();
	A(/surfed out/.test(yes.said) && yes.surf && yes.x === 4, '1. ...with 6 badges you SURF out', yes);

	// ===== 3a. a visit that starts on the water ends there =====
	// (the friend is the server's answer: his presence, and the friends list that follows him)
	const friend = (map, x, y) => p.evaluate((map, x, y) => {
		const real = window.__realFetch ||= window.fetch, him = { username: 'pal', map, x, y, facing: 'down', online: true, region: 'SINNOH' };
		window.fetch = async (u, o) => {
			let b = {}; try { b = JSON.parse(o.body); } catch (e) { }
			const say = v => new Response(JSON.stringify({ ok: true, ...v }), { headers: { 'content-type': 'application/json' } });
			return !String(u).includes('/api/mp') ? real(u, o) : b.action === 'presence' ? say({ presence: him }) : b.action === 'friends' || b.withFriends ? say({ friends: [him] }) : real(u, o);
		};
	}, map, x, y);
	const visit = async () => { await p.evaluate(() => window.__ow.visitWorld({ username: 'pal' })); await sleep(300); await settle(); return where(); };
	const exit = async () => { await p.evaluate(() => window.__ow.leaveVisit()); await sleep(300); await settle(); return where(); };
	await friend('PalletTown', 10, 10);
	const out = await visit(), sea = await exit();
	A(out.map === 'PalletTown', '3. a visit takes you to your friend', out);
	A(sea.map === 'JohKantoPalletTown' && sea.x === 4 && sea.y === 17 && sea.surf, '3. ...and EXIT back to the very tile you left, on the water too', sea);

	// ===== 3b. a friend's world is no way past a guard =====
	await badges(8, 1);
	const kept = () => p.evaluate(async () => ({ fly: (await import('/overworld/ow_transitions.js')).hasFlyPoint('MAP_SINNOH_SNOWPOINT_CITY'), heal: localStorage.getItem('magepunk_healpoint_v1') }));
	await go('SinnohJubilifeCity', 50, 20);
	const before = await kept();
	await friend('SinnohSnowpointCity', 20, 40);
	const far = await visit();
	A(far.map === 'SinnohSnowpointCity' && far.saved.map === 'SinnohJubilifeCity', '3. SNOWPOINT CITY on a visit, with 1 badge: your own place stays JUBILIFE CITY', far);
	await step('left', 2); await step('right', 2);
	const walked = await where();
	A(walked.saved.map === 'SinnohJubilifeCity' && walked.saved.x === 50 && walked.saved.y === 20, '3. ...also after a walk about', walked);
	const home = await exit(), after = await kept();
	A(home.map === 'SinnohJubilifeCity' && home.x === 50 && home.y === 20, '3. ...EXIT takes you home', home);
	A(!before.fly && !after.fly && before.heal === after.heal, '3. ...with no FLY point there, and you wake up where you did before', { before, after });
	await visit(); await g.reload();
	const again = await where();
	A(again.map === 'SinnohJubilifeCity' && again.x === 50 && again.y === 20, '3. ...and so does a reload', again);

	// ===== 2. a reload while somebody turns you back =====
	for (const [who, sinnoh, map, x, y, way, steps, past] of [
		['the collector of VALOR LAKEFRONT', 4, 'SinnohValorLakefront', 49, 59, 'right', 3, s => s.x > 52],
		['the way north of JUBILIFE CITY', 0, 'SinnohJubilifeCity', 50, 7, 'up', 3, s => s.y < 4],
	]) {
		await badges(8, sinnoh); await go(map, x, y);
		await step(way);
		const plain = await where();
		A(plain.saved.x === plain.x && plain.saved.y === plain.y && (plain.x !== x || plain.y !== y), `2. ${who}: a step on the way there is saved as ever`, plain);
		await step(way, steps - 1);
		const on = await where();
		A(on.busy, `2. ${who}: you are stopped`, on);
		await g.reload(); await settle();
		const up = await where();
		await step(way, 6); await settle(); await step(way, 6); await settle();
		const end = await where();
		A(end.map === map && !past(end), `2. ${who}: a reload while he speaks does not take you past`, { on, up, end });
	}
	A(p.errors.length === 0, 'no page errors', p.errors.slice(0, 3));
} catch (e) { fail++; console.log('FAIL: ' + e.stack); }
clearTimeout(late);
await g.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
