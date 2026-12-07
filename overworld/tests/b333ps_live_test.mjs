// b333ps_live_test.mjs — b333ps simulator, stage 9: watched live, stars, and the career on the account (b333ps/js/live.js,
// b333ps/js/day.js readSave / furtherSave / starsFor, and the site's watch links). Node only.
//   the trail    the player's page keeps the last second and a half of where it was, each place numbered
//   playback     a watcher fed a view every 1.2 s follows smoothly, a little behind, never backwards; views that
//                overlap play no place twice; a late view is waited for where the last place was; a watcher who has
//                fallen far behind jumps; another drive altogether starts again
//   a view       only what a watcher knows how to draw is taken from the wire
//   the save     the account reads a save as the device does; further on is more experience, then a later day
//   stars        $10 of a day is one star; a day of nothing but tickets is none
//   the links    a friend's status "b333ps:..." is live, named, and leads to the watching page
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../..');
const imp = (f) => import(pathToFileURL(path.join(ROOT, f)).href);
const LV = await imp('b333ps/js/live.js'), DY = await imp('b333ps/js/day.js'), RG = await imp('b333ps/js/regions.js'), LW = await imp('site/livewatch.js');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify, { LIVE } = LV, REGIONS = Object.keys(RG.REGIONS);

// ---------------------------------------------------------------- the trail
{
	const T = LV.makeTrail();
	A(J(T.view()) === J({ n: 0, t: [] }), 'before the first tick there is nothing to say');
	for (let i = 0; i < 600; i++) T.tick(i * 0.333333, -i * 0.5, 0.123456);
	const v = T.view();
	A(v.t.length === LIVE.KEEP && v.n === Math.ceil(600 / LIVE.STEP) && J(v).length < 400, 'ten seconds of driving: the last ' + LIVE.KEEP + ' places (' + (LIVE.KEEP * LIVE.STEP / 60).toFixed(1) + ' s), numbered, in under 400 characters', J([v.n, v.t.length, J(v).length]));
	A(v.t.every((p) => p.every((q) => Math.abs(q * 100 - Math.round(q * 100)) < 1e-6)) && v.t[v.t.length - 1][0] === Math.round(594 * 0.333333 * 100) / 100, 'to the centimetre, no finer');
	v.t[0][0] = 999; A(T.view().t[0][0] !== 999, 'what it hands over is a copy');
}
// ---------------------------------------------------------------- playback
{
	// the player drives a circle of radius 40 m at 20 m/s; a view goes out every 72 ticks (1.2 s); the watcher runs at 60 a second
	const at = (i) => { const a = i * 20 / 60 / 40; return { x: Math.sin(a) * 40, z: -Math.cos(a) * 40, yaw: a + Math.PI / 2 }; };
	const T = LV.makeTrail(), P = LV.makePlayback(); let seen = [], lastAng = null, back = 0, jump = 0, far = 0, none = 0;
	for (let i = 0; i < 60 * 40; i++) {
		const p = at(i); T.tick(p.x, p.z, p.yaw);
		if (i % 72 === 71) P.take(JSON.parse(J(T.view())));
		const w = P.advance(1 / 60);
		if (!w) { none++; continue; }
		const ang = Math.atan2(w.x, -w.z), want = Math.atan2(p.x, -p.z);
		if (lastAng != null) { let d = ang - lastAng; while (d < -Math.PI) d += 2 * Math.PI; while (d > Math.PI) d -= 2 * Math.PI; if (d < -1e-6) back++; if (d * 40 > 1.2) jump++; }
		lastAng = ang; let behind = want - ang; while (behind < 0) behind += 2 * Math.PI; far = Math.max(far, i > 300 ? behind * 40 : 0);
		seen.push(Math.hypot(w.x, w.z));
	}
	A(none <= 72 && back === 0 && jump === 0, 'fed a view every 1.2 s, the watcher\'s car goes round with the player\'s: never backwards, never a jump', J([none, back, jump]));
	A(far > 5 && far < 75 && Math.min(...seen) > 39 && Math.max(...seen) < 40.5, 'a little behind (at most ' + far.toFixed(0) + ' m at 45 mph: under four seconds), and on the same road (within half a metre of the circle)', J([far, Math.min(...seen), Math.max(...seen)]));
	A(P.ahead >= 1 && P.ahead <= LIVE.LEAD + 9, 'it keeps a few places in hand (' + P.ahead + ')');
	// the same view twice, and a view that overlaps the last: no place is played twice
	const P2 = LV.makePlayback(), v1 = { n: 12, t: Array.from({ length: 12 }, (_, i) => [i, 0, 0]) }, v2 = { n: 18, t: Array.from({ length: 12 }, (_, i) => [i + 6, 0, 0]) };
	A(P2.take(v1) === 12 && P2.take(v1) === 0 && P2.take(v2) === 6, 'a view heard twice adds nothing; one that overlaps the last adds only what is new', '');
	let xs = []; for (let i = 0; i < 400; i++) { const w = P2.advance(1 / 60); xs.push(w.x); }
	A(xs.every((x, i) => i === 0 || x >= xs[i - 1] - 1e-9) && Math.abs(xs[xs.length - 1] - 17) < 1e-9, 'and it plays straight through them, to the last place heard, and waits there', String(xs[xs.length - 1]));
	const held = P2.advance(1 / 60);
	A(held.x === 17 && held.v === 0, 'waiting, it is still (a late view does not send the car off the road)');
	P2.take({ n: 20, t: [[18, 0, 0], [19, 0, 0]] }); let moved = 0; for (let i = 0; i < 60; i++) moved = P2.advance(1 / 60).x;
	A(moved > 18.5 && moved <= 19, 'when more comes it goes on from there');
	// far behind: jump
	const P3 = LV.makePlayback(); P3.take({ n: 2, t: [[0, 0, 0], [1, 0, 0]] }); P3.advance(1 / 60);
	for (let k = 0; k < 6; k++) P3.take({ n: 2 + (k + 1) * 12, t: Array.from({ length: 12 }, (_, i) => [3 + k * 12 + i, 0, 0]) });
	A(P3.ahead < 30 && P3.advance(1 / 60).x > 45, 'a watcher that has fallen a long way behind (a tab that slept) jumps to now');
	// another drive
	const P4 = LV.makePlayback(); P4.take({ n: 5000, t: [[500, 500, 0], [501, 500, 0]] }); P4.advance(1 / 60);
	P4.take({ n: 3, t: [[1, 1, 0], [2, 1, 0], [3, 1, 0]] });
	A(Math.abs(P4.advance(1 / 60).x - 1) < 0.2, 'numbers that start again are another drive: it starts again with them');
	A(LV.makePlayback().advance(1) === null && LV.makePlayback().take(null) === 0 && LV.makePlayback().take({ n: 'x', t: [] }) === 0 && LV.makePlayback().take({ n: 3, t: [[1, 2], 'x', [NaN, 0, 0]] }) === 0, 'nothing heard, or nonsense, is nothing to draw');
}
// ---------------------------------------------------------------- a view, off the wire
{
	const good = { v: 1, r: 'providence', n: 40, t: [[1, 2, 0.5], [2, 3, 0.6]], ride: 'bike', k: 'bike', c: '#c0392b', f: [4, 5, 1], task: 'Take a pizza to the door', cash: 12.5, day: 4, clock: 900, m: [7, 8] };
	const c = LV.cleanView(JSON.parse(J(good)), REGIONS);
	A(c && c.r === 'providence' && c.t.length === 2 && c.kind === 'bike' && c.ride === 'bike' && c.colour === '#c0392b' && c.foot.x === 4 && c.task === good.task && c.cash === 12.5 && c.day === 4 && c.clock === 900 && c.mark.x === 7, 'a good view is taken whole', J(c));
	const bad = [null, 'x', {}, { ...good, v: 2 }, { ...good, r: 'boston' }, { ...good, n: 1.5 }, { ...good, t: 'x' }];
	A(bad.every((b) => LV.cleanView(b, REGIONS) === null), 'no view, another version, a region there is not, or no trail: nothing');
	A(c.eve === false && LV.cleanView({ ...good, e: 1 }, REGIONS).eve === true && LV.cleanView({ ...good, e: 'yes' }, REGIONS).eve === false, 'a view says whether the day has been called (the watcher sees the evening fall): only a plain 1 means it has');
	const odd = LV.cleanView({ ...good, t: [[1, 2, 3], [1e9, 0, 0], ['a', 0, 0], [1, 2]].concat(Array.from({ length: 30 }, () => [0, 0, 0])), ride: 5, k: 'tank', c: 'red', f: 'x', task: 'y'.repeat(999), cash: -5, day: 0, clock: -1, m: [1] }, REGIONS);
	A(odd && odd.t.length <= LIVE.KEEP && odd.t.every((p) => Math.abs(p[0]) < 1e5) && odd.kind === 'car' && odd.ride === 'hatch' && odd.colour === '#c6cbd1' && odd.foot === null && odd.task.length === LIVE.TASK_MAX && odd.cash === 0 && odd.day === 1 && odd.clock === 0 && odd.mark === null, 'each thing in it is checked: a place off the map is dropped, a vehicle that is not one is a car, the line is cut, the money is not negative', J({ ...odd, task: odd.task.length }));
}
// ---------------------------------------------------------------- the save, on the account
{
	const s = { v: 1, day: 6, cash: 120.25, xp: 300, delivered: 22, stars: [5, 4, 5], owned: ['hatch', 'bike'], ride: 'bike', gear: ['bag'], people: { 3: 72, 41: 15 }, inv: [{ id: 'seed:ogkush', n: 3 }], boot: [], box: [{ id: 'soil', n: 2 }], send: [{ id: 'honey', n: 1 }], posted: { id: 'parcel0001', hold: [{ id: 'bag:ogkush:2', n: 2 }] }, took: ['taken00001'], grow: { pots: 3, beds: [{ strain: 'gdp', g: 500, wet: 40, dry: 0 }, null, null] }, deal: { cust: { 4: 2 }, open: [{ id: 3, who: 4, strain: '', n: 2, min: 1, pay: 44.5, left: 900, on: true, countered: false }], wait: 100, n: 3 }, ops: { lv: { growers: 2, pots: 1, skill: 0, dealers: 1, reach: 0, terms: 0, safe: 1 }, towns: 0, buzz: 0, stash: 12.5, safe: 80.25, at: 1700000000000, total: 300 }, cut: 4, songs: ['GcexMQtZWpg'] };
	A(J(DY.readSave(JSON.parse(J(s)))) === J(s) && J(DY.loadSave(J(s))) === J(s), 'a save is read the same from the account as from the device', J(DY.readSave(s)));
	const bad = [null, 5, 'x', [], {}, { ...s, v: 2 }, { ...s, day: 0 }, { ...s, day: 1.5 }, { ...s, cash: -1 }, { ...s, cash: 'x' }, { ...s, xp: -3 }, { ...s, xp: 1e12 }, { ...s, stars: 'x' }, { ...s, day: 1e9 }];
	A(bad.every((b) => DY.readSave(b) === null) && J(DY.loadSave('nonsense')) === J(DY.freshSave()) && J(DY.loadSave(J({ ...s, v: 2 }))) === J(DY.freshSave()), 'what is not a save is not read (the device then starts fresh, as before)');
	const kept = DY.readSave({ ...s, owned: ['hatch', 5, 'x'.repeat(99), 'bike', 'bike'], ride: 'sedan', gear: 'x', stars: [5, 9, 'a', 1], extra: 'no' });
	A(J(kept.owned) === J(['hatch', 'bike']) && kept.ride === 'hatch' && J(kept.gear) === '[]' && J(kept.stars) === '[5,1]' && !('extra' in kept), 'and only a save\'s own fields are kept, each cleaned');
	const F = DY.furtherSave;
	A(F({ ...s, xp: 301 }, s) && !F(s, { ...s, xp: 301 }) && F({ ...s, day: 7 }, s) && !F({ ...s, day: 5, xp: 300 }, s) && F({ ...s, delivered: 23 }, s) && !F(s, s) && F(s, null) && !F(null, s) && !F({ ...s, cash: 9999 }, s) && F({ ...s, xp: 301, day: 2 }, s), 'further on is more experience; then a later day; then more delivered. More money alone is not (it is spent)');
	A(DY.starsFor(0) === 0 && DY.starsFor(9.75) === 0 && DY.starsFor(10) === 1 && DY.starsFor(47.5) === 4 && DY.starsFor(-40) === 0 && DY.starsFor(NaN) === 0 && DY.DAY.STAR_DOLLARS === 10, '$10 of a day is one star: $47.50 is 4, $9.75 is none, a day of nothing but tickets is none');
}
// ---------------------------------------------------------------- the watch links
{
	const act = LW.activityFromStatus ? LW.activityFromStatus('b333ps:Providence · 3 delivered') : null;
	A(act && act.live === true && act.kind === 'b333ps' && act.label === 'Driving in b333ps simulator — Providence · 3 delivered', 'a friend whose status is "b333ps:Providence · 3 delivered" is live: "' + (act && act.label) + '"', J(act));
	A(LW.b333psActivityLabel('') === 'Driving in b333ps simulator', 'with no label it is still named');
	const href = LW.watchHref({ kind: 'b333ps', username: 'alice' }), byStatus = LW.watchHref({ status: 'b333ps:Pawtucket', username: 'bob' });
	A(href === '/b333ps/city.html?spectate=alice' && byStatus === '/b333ps/city.html?spectate=bob', 'and Watch leads to the watching page', J([href, byStatus]));
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
