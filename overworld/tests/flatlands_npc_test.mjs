// flatlands_npc_test.mjs — Flatlands' people and the homes they move into (flatlands/js/npc.js;
// Plans/FLATLANDS_PLAN.md section 5). Node only.
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { E, TL, IT, world, run, checker, hashJSON, J, TS } from './flatlands_lib.mjs';

const NP = await import(pathToFileURL(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../flatlands/js/npc.js')).href);
const A = checker(), K = TL.K, { N } = NP;

// n houses side by side, each 10 x 6 inside. House i's inside is x 2 + 14 i .. 11 + 14 i, y 3 .. 8; you start in the first.
function town(n, furnish = n) {
	const rows = [];
	for (let y = 0; y < 10; y++) { let r = ''; for (let i = 0; i < n; i++) r += y < 2 ? '..............' : y === 2 || y === 9 ? '.############.' : '.#' + (y === 8 && i === 0 ? 'E' : '+') + '+++++++++#.'; rows.push(r); }
	const s = E.newGame(1, { world: world(rows), calm: 1 });
	E.setWall(s, 2, 8, TL.WL.stone);
	for (let i = 0; i < furnish; i++) furnishHouse(s, i);
	return s;
}
function furnishHouse(s, i) { const x = 14 * i; E.setTile(s, x + 1, 7, K.door); E.setTile(s, x + 1, 8, K.door); E.setTile(s, x + 5, 4, K.torch); E.setTile(s, x + 4, 8, K.table); E.setTile(s, x + 6, 8, K.chair); }
const houseOf = (f) => Math.floor(f.x / TS / 14), tx = (f) => (f.x + N.W / 2) / TS, feetY = (f) => (f.y + N.H) / TS;
const who = (s) => s.folk.map((f) => f.k).join(' ');
const says = (s, text) => s.fx.some((e) => e.text.includes(text));

// ---------------------------------------------------------------- the Wayfarer comes to the first home
{
	const s = town(1, 0);
	run(s, '', N.LOOK * 2);
	A(s.folk.length === 0, 'no home, nobody: a bare box brings no one');
	furnishHouse(s, 0);
	run(s, '', N.LOOK);
	const f = s.folk[0];
	A(who(s) === 'wayfarer' && says(s, 'The Wayfarer has moved in'), 'a home built, the Wayfarer moves in within ' + N.LOOK + ' ticks, and it is told');
	A(s.marks.home > 0 && s.marks.home <= s.t && E.MARKS.home.stars === 10, 'that is a milestone, noted once with its tick (the page pays its stars)');
	A(f && houseOf(f) === 0 && feetY(f) === 9 && f.hx >= 2 && f.hx <= 11 && f.hy === 8, 'they stand on its floor', f && J([tx(f), feetY(f), f.hx, f.hy]));
	run(s, '', N.LOOK * 3);
	A(who(s) === 'wayfarer', 'nobody else comes: the Trader and the Herbalist have conditions');
	const h = E.housing(s);
	A(h.room.ok && h.who === 'The Wayfarer' && h.waiting.length === 5 && h.waiting[0].k === 'trader' && !h.waiting[0].met, 'the housing screen: who lives in the room you stand in, and who is yet to come');
}
// ---------------------------------------------------------------- one home each; the Trader and the Herbalist
{
	const s = town(3, 1);
	run(s, '', N.LOOK);
	IT.give(s.inv, 'coin', N.COINS);
	run(s, '', N.LOOK * 2);
	A(who(s) === 'wayfarer' && s.met.trader === 1, 'with ' + N.COINS + ' coins the Trader would come, but the one home is taken');
	IT.spend(s.inv, 'coin', N.COINS);
	furnishHouse(s, 1);
	run(s, '', N.LOOK);
	A(who(s) === 'wayfarer trader' && houseOf(s.folk[1]) === 1, 'a second home: the Trader moves into it (the coins since spent: a condition once met stays met)');
	for (const k of ['a', 'b', 'c', 'd']) s.herbs[k] = 1;
	furnishHouse(s, 2); run(s, '', N.LOOK * 2);
	A(who(s) === 'wayfarer trader', '4 kinds of herb are not enough for the Herbalist');
	s.herbs.e = 1; run(s, '', N.LOOK);
	A(who(s) === 'wayfarer trader herbalist' && houseOf(s.folk[2]) === 2 && E.housing(s).waiting.map((q) => q.k).join() === 'mercenary,tinkerer,smith', 'the fifth kind: the Herbalist moves into the third home; the Mercenary, the Tinkerer and the Smith are yet to come');
	// ---- by day they wander at home; they do not leave by an open door
	E.setTile(s, 1, 7, K.door_open); E.setTile(s, 1, 8, K.door_open); E.setTile(s, 15, 7, K.door_open); E.setTile(s, 15, 8, K.door_open);
	const lo = [99, 99, 99], hi = [0, 0, 0]; let out = false, fell = false;
	for (let i = 0; i < 9000; i++) { E.step(s, 0); s.folk.forEach((f, n) => { lo[n] = Math.min(lo[n], f.x); hi[n] = Math.max(hi[n], f.x); if (houseOf(f) !== n || f.x < (14 * n + 2) * TS || f.x + N.W > (14 * n + 12) * TS) out = true; if (feetY(f) !== 9) fell = true; }); }
	A(!out && !fell, 'through 9,000 ticks of a day each keeps to their own home, on its floor, its door open or shut');
	A(lo.every((v, n) => hi[n] - v > 3 * TS), 'and each walks about in it (' + lo.map((v, n) => ((hi[n] - v) / TS).toFixed(1)).join(', ') + ' tiles)');
	// ---- at night they stay put
	s.skip += E.DAY / 2 + 600 - (s.t % 1);   // (on into the night)
	while (!E.isNight(s)) E.step(s, 0);
	run(s, '', 5);
	const at = s.folk.map((f) => f.x);
	run(s, '', 1200);
	A(E.isNight(s) && s.folk.every((f, n) => f.x === at[n]), 'at night nobody moves');
	// ---- saved and loaded
	const b = E.restore(JSON.parse(J(E.snapshot(s))));
	while (E.isNight(s)) { E.step(s, 0); E.step(b, 0); }
	run(s, '', 900); run(b, '', 900);
	A(hashJSON(E.snapshot(s)) === hashJSON(E.snapshot(b)) && who(b) === 'wayfarer trader herbalist', 'saved and loaded at night, the morning and their walks are the same, tick for tick');
	const old = E.snapshot(s); delete old.folk; delete old.met; delete old.herbs; delete old.dawn;
	const o = E.restore(old); run(o, '', N.LOOK);
	A(who(o) === 'wayfarer', 'a save from before there were people loads, and the Wayfarer finds a home in it');
}
// ---------------------------------------------------------------- a home lost and found again
{
	const s = town(2, 1);
	run(s, '', N.LOOK);
	E.setTile(s, 5, 4, 0);   // the torch
	run(s, '', N.LOOK);
	A(s.folk[0].hx === -1 && says(s, 'has no home now'), 'the light taken out: the Wayfarer has no home, and it is told');
	A(E.housing(s).room.why.join() === 'light', 'the housing screen names what the room lacks');
	const x = s.folk[0].x; run(s, '', 200);
	A(s.folk[0].x === x, 'with no home they stay where they are');
	furnishHouse(s, 1);
	run(s, '', N.LOOK);
	A(s.folk.length === 1 && houseOf(s.folk[0]) === 1 && s.folk[0].hx >= 16, 'another home ready: they move into that one');
}
// ---------------------------------------------------------------- harm, and the morning after
{
	const s = town(1);
	run(s, '', N.LOOK);
	const f = s.folk[0];
	E.spawnMob(s, 'gloamhound', f.hx, f.hy);
	const m = s.mobs[0];
	let first = -1;
	for (let i = 0; i < 4000 && !f.away; i++) { m.x = f.x; m.y = f.y + 8 * 256; m.vx = 0; m.vy = 0; m.hp = 40; E.step(s, 0); if (first < 0 && f.hp < N.HP) first = f.hp; }
	A(first === N.HP - E.MOBS.gloamhound.dmg, 'a creature on them hurts them: its damage (' + first + ' of ' + N.HP + ')');
	A(f.away === 1 && says(s, 'will be back in the morning'), 'struck down, they are gone, and it is told');
	A(E.folkAt(s, f.x / 256 + 6, f.y / 256 + 10) === -1, 'and are not there to be met');
	s.mobs = [];
	run(s, '', N.LOOK * 2);
	A(s.folk.length === 1 && f.away === 1 && f.hx >= 0, 'their home is kept for them');
	let n = 0; while (E.hour(s) !== E.V.NIGHT_TO && n < E.DAY) { E.step(s, 0); n++; }
	run(s, '', 2);
	A(f.away === 0 && f.hp === N.HP && houseOf(f) === 0 && feetY(f) === 9, 'in the morning they are back, whole, at home');
	A(E.folkAt(s, f.x / 256 + 6, f.y / 256 + 10) === 0, 'and there to be met');
	// ---- a night slept through has its morning too
	f.away = 1; s.skip += E.DAY;   // (a bed's leap, past the hour of dawn)
	run(s, '', 2);
	A(f.away === 0, 'a night skipped in a bed still brings them back');
	// ---- one who strayed is home by morning
	f.x = 12 * TS + 512; f.y = 0;
	run(s, '', 120);
	A(feetY(f) === 2, 'put on the roof, they stand there (with a home, but not in it)', J([f.x / TS, feetY(f)]));
	s.skip += E.DAY - 400;
	n = 0; while (!(E.hour(s) === E.V.NIGHT_TO) && n < E.DAY) { E.step(s, 0); n++; }
	run(s, '', 2);
	A(houseOf(f) === 0 && f.x >= 2 * TS && f.x < 12 * TS, 'one who ended up outside is home again by morning');
}
A.done();
