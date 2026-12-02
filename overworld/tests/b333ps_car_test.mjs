// b333ps_car_test.mjs — b333ps simulator, stage 0: the car (b333ps/js/car.js on Rapier, b333ps/js/lotmap.js).
// Node only: the same physics the page runs, driven headless. These hold what the driving IS (it goes, turns, stops,
// drifts, boosts, jumps and stays upright), not how it feels: that is the owner's to say, on the test lot.
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const imp = (f) => import(pathToFileURL(path.resolve(HERE, '../..', f)).href);
const R = (await imp('b333ps/vendor/rapier.mjs')).default;
await R.init();
const C = await imp('b333ps/js/car.js'), L = await imp('b333ps/js/lotmap.js');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const f = (n) => Number(n.toFixed(2)), mph = (v) => Math.round(v * 2.237);
const fresh = (tune) => { const world = C.makeWorld(R, tune || C.TUNE); C.makeGround(R, world, 500, false); const car = C.makeCar(R, world, { y: 0.9 }, tune || C.TUNE); return { world, car }; };
const run = (o, n, input, each) => { for (let i = 0; i < n; i++) { o.car.step(typeof input === 'function' ? input(i) : input); o.world.step(); if (each) each(i); } };
const upright = (o) => { const q = o.car.body.rotation(); return 1 - 2 * (q.x * q.x + q.z * q.z); };
const upTo = (o, v) => { let n = 0; while (o.car.speed < v && n < 1200) { run(o, 1, { gas: 1 }); n++; } return n; };
/** How far it has turned (radians, right is +), summed tick by tick. */
const turning = (o) => { let was = o.car.heading(), tot = 0; return () => { let d = o.car.heading() - was; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; tot -= d; was = o.car.heading(); return tot; }; };

// ---------------------------------------------------------------- it sits, goes and stops
{
	const o = fresh(); run(o, 90, {});
	const p = o.car.pose();
	A(o.car.st.grounded === 4 && Math.abs(o.car.speed) < 0.05 && Math.abs(p.x) < 0.05 && Math.abs(p.z) < 0.05 && upright(o) > 0.999, 'set down, the car sits on four wheels and stays where it is', J(p));
	let t20 = -1; run(o, 600, { gas: 1 }, (i) => { if (t20 < 0 && o.car.speed >= 20) t20 = (i + 1) / 60; });
	const top = o.car.speed;
	A(t20 > 1 && t20 < 3.5 && top > C.TUNE.top * 0.94 && top <= C.TUNE.top * 1.02 && Math.abs(o.car.pose().x) < 0.5, `gas: 45 mph in ${f(t20)} s, and ${mph(top)} mph flat out, in a straight line`, J([t20, top, o.car.pose().x]));
	const z0 = o.car.pose().z; let n = 0; while (o.car.speed > 0.5 && n < 600) { run(o, 1, { brake: 1 }); n++; }
	A(n / 60 > 0.8 && n / 60 < 3 && upright(o) > 0.99, `brake: from flat out to a stop in ${f(n / 60)} s and ${Math.round(o.car.pose().z - z0)} m`);
	run(o, 150, { brake: 1 });
	A(o.car.speed < -8 && o.car.speed >= -C.TUNE.reverseTop * 1.05, `the brake held on is reverse, at once (${mph(-o.car.speed)} mph backwards)`);
	run(o, 60, { gas: 1 });
	A(o.car.speed > 0, 'and the gas takes it straight back to going forwards');
	const c = fresh(); upTo(c, 25); let m = 0; while (c.car.speed > 0.5 && m < 900) { run(c, 1, {}); m++; }
	A(m / 60 > 2 && m < 900, `with no pedal down it coasts to a stop by itself (${f(m / 60)} s from 56 mph)`);
}
// ---------------------------------------------------------------- it turns: sharply at a crawl, gently flat out, and never rolls
{
	const rate = {};
	for (const v of [8, 20, 36]) {
		const o = fresh(); run(o, 30, {}); upTo(o, v);
		const t = turning(o); let tot = 0, low = 1;
		run(o, 90, { gas: v > 30 ? 1 : 0.4, steer: 1 }, () => { tot = t(); low = Math.min(low, upright(o)); });
		rate[v] = { turn: tot / 1.5, low, x: o.car.pose().x };
	}
	A(rate[8].turn > 0.9 && rate[8].x < 0 && rate[36].turn > 0.25, `right on the stick turns it right: ${f(rate[8].turn)} rad/s at 18 mph, ${f(rate[20].turn)} at 45, ${f(rate[36].turn)} at 80`, J(rate));
	A(rate[36].turn < rate[8].turn && rate[36].turn < 1.3, 'it turns less the faster it goes (a twitch at 80 mph is not a spin)');
	A(Object.values(rate).every((r) => r.low > 0.97), 'full lock at any speed never rolls it', J(Object.values(rate).map((r) => f(r.low))));
	const o = fresh(); run(o, 30, {}); upTo(o, 20); const t = turning(o); let tot = 0; run(o, 60, { gas: 0.5, steer: -1 }, () => { tot = t(); });
	A(tot < -0.5 && o.car.pose().x > 0, 'and left turns it left');
}
// ---------------------------------------------------------------- the drift, and the boost it stores
{
	const o = fresh(); run(o, 30, {}); upTo(o, 26);
	const grip = fresh(); run(grip, 30, {}); upTo(grip, 26);
	const tg = turning(grip); let plain = 0; run(grip, 72, { gas: 1, steer: 1 }, () => { plain = tg(); });
	const t = turning(o); let tot = 0, slid = 0, began = 0; const v0 = Math.hypot(o.car.body.linvel().x, o.car.body.linvel().z);
	run(o, 72, { gas: 1, steer: 1, drift: true }, () => { tot = t(); slid = Math.max(slid, Math.abs(o.car.st.slip)); began += o.car.events.filter((e) => e.k === 'drift').length; });
	const v1 = Math.hypot(o.car.body.linvel().x, o.car.body.linvel().z);
	A(began === 1 && o.car.st.drift && slid > 5 && tot > plain * 1.15, `Drift held in a turn: the back steps out (${f(slid)} m/s sideways) and it turns tighter (${f(tot)} rad in 1.2 s against ${f(plain)} with grip)`, J([began, slid, tot, plain]));
	A(v1 > v0 * 0.6 && upright(o) > 0.97 && o.car.st.charge > 1, `the slide is held, not a spin: it keeps ${Math.round(100 * v1 / v0)}% of its speed, stays flat, and stores a boost`, J([v0, v1, o.car.st.charge]));
	const ev = []; run(o, 1, { gas: 1 }); ev.push(...o.car.events); run(o, 50, { gas: 1 }, () => ev.push(...o.car.events));
	const v2 = o.car.speed;
	A(ev.some((e) => e.k === 'boost' && e.why === 'drift') && ev.some((e) => e.k === 'driftEnd') && v2 > v1 + 6 && Math.abs(o.car.st.slip) < 3, `let go with the gas down: it snaps straight and boosts (${mph(v1)} to ${mph(v2)} mph in under a second)`, J([v1, v2, o.car.st.slip]));
	run(o, 240, { gas: 1 });
	A(o.car.st.boost === 0 && o.car.speed <= C.TUNE.top * 1.03, 'the boost ends, and the car is back to its own top speed');
	// a tap of Drift stores nothing
	const q = fresh(); run(q, 30, {}); upTo(q, 26); const e2 = []; run(q, 8, { gas: 1, steer: 1, drift: true }); run(q, 30, { gas: 1 }, () => e2.push(...q.car.events));
	A(!e2.some((e) => e.k === 'boost'), 'a tap of Drift is not a boost');
	// Drift with no gas is the handbrake
	const h = fresh(); run(h, 30, {}); upTo(h, 30); const hz = h.car.pose().z; let n = 0; while (Math.hypot(h.car.body.linvel().x, h.car.body.linvel().z) > 0.5 && n < 600) { run(h, 1, { drift: true, steer: 1 }); n++; }
	const b = fresh(); run(b, 30, {}); upTo(b, 30); let nb = 0; while (b.car.speed > 0.5 && nb < 600) { run(b, 1, { brake: 1 }); nb++; }
	A(n < 600 && n <= nb * 1.4 && upright(h) > 0.97, `Drift with no gas is the handbrake: a sliding stop in ${f(n / 60)} s (the brake alone: ${f(nb / 60)} s)`, J([n, nb, h.car.pose().z - hz]));
}
// ---------------------------------------------------------------- the launch
{
	const o = fresh(); run(o, 30, {}); run(o, 40, { gas: 1, brake: 1 });
	A(Math.abs(o.car.speed) < 0.3 && o.car.st.rev >= C.TUNE.revMin, 'Brake and Gas together at a standstill: it revs and does not move');
	const ev = []; run(o, 60, { gas: 1 }, () => ev.push(...o.car.events));
	const p = fresh(); run(p, 30, {}); run(p, 60, { gas: 1 });
	A(ev.some((e) => e.k === 'boost' && e.why === 'launch') && o.car.speed > p.car.speed * 1.4, `let the brake go: a launch (${mph(o.car.speed)} mph after a second, against ${mph(p.car.speed)} from a plain start)`);
	const s = fresh(); run(s, 30, {}); run(s, 10, { gas: 1, brake: 1 }); const e3 = []; run(s, 30, { gas: 1 }, () => e3.push(...s.car.events));
	A(!e3.some((e) => e.k === 'boost'), 'too short a rev is a plain start');
}
// ---------------------------------------------------------------- ramps, walls, and ending up on its roof
{
	const o = fresh(); C.makeRamp(R, o.world, 0, 70, 0, 12, 8, 14); run(o, 30, {});
	let top = 0, air = 0, landed = 0; run(o, 420, { gas: 1 }, () => { top = Math.max(top, o.car.pose().y); if (o.car.st.grounded === 0) air++; for (const e of o.car.events) if (e.k === 'land') landed = e.s; });
	A(top > 2.5 && air / 60 > 0.4 && landed > 0.4 && upright(o) > 0.97 && o.car.speed > 20 && Math.abs(o.car.pose().x) < 3, `a ramp at speed: ${f(air / 60)} s in the air, ${f(top)} m up, and it lands on its wheels still going`, J([top, air, landed, upright(o)]));
	// a ramp is solid to the ground: coming at it from behind is a wall, not a gap to be jammed in
	// (the owner, 2026-12-01: "there was no reverse so I got stuck under the ramp": the car was wedged under a slab)
	{
		const b = fresh(); C.makeRamp(R, b.world, 0, 70, 0, 12, 8, 14); b.car.place(0, 0.9, 100, Math.PI); run(b, 30, {});
		run(b, 240, { gas: 1 });
		const hit = b.car.pose();
		run(b, 180, { brake: 1 });
		const out = b.car.pose();
		A(hit.z > 80 && hit.y > 0.6 && out.z > hit.z + 8 && b.car.speed < -5, `driven flat out into the back of a ramp, it stops against it (not under it) and reverses away: ${f(out.z - hit.z)} m in 3 s`, J([hit.z, hit.y, out.z, b.car.speed]));
	}
	// a wall, head on, flat out: it stops, is not hurt, and drives away
	const w = fresh(); w.world.createCollider(R.ColliderDesc.cuboid(30, 4, 1).setTranslation(0, 4, 200)); run(w, 30, {}); run(w, 500, { gas: 1 });
	const stuck = w.car.pose();
	run(w, 120, { brake: 1 });
	A(stuck.z < 200 && upright(w) > 0.9 && w.car.pose().z < stuck.z - 5, 'a wall at 80 mph stops it; it backs off and drives away (no damage)', J([stuck.z, w.car.pose().z]));
	// on its roof: it is set back on its wheels
	const r = fresh(); run(r, 30, {});
	r.car.body.setRotation({ x: 0, y: 0, z: 1, w: 0 }, true); r.car.body.setTranslation({ x: 0, y: 1.5, z: 0 }, true);
	let righted = false; run(r, 240, {}, () => { if (r.car.events.some((e) => e.k === 'righted')) righted = true; });
	A(righted && upright(r) > 0.97 && r.car.st.grounded === 4, 'left on its roof, it is set back on its wheels after a moment');
}
// ---------------------------------------------------------------- the numbers can be changed while it drives
{
	const o = fresh(); run(o, 30, {});
	o.car.retune({ top: 20 }); run(o, 480, { gas: 1 });
	A(o.car.speed > 18 && o.car.speed < 20.6 && o.car.tune.top === 20, 'a new top speed is taken at once (the page\'s panel)');
	A(Object.values(C.TUNE).every((v) => typeof v === 'number' && Number.isFinite(v)) && Object.isFrozen(C.TUNE), 'every number that decides the feel is in one frozen table');
}
// ---------------------------------------------------------------- the lot, and its one game
{
	const world = C.makeWorld(R), lot = L.makeLot(R, world), car = C.makeCar(R, world, { x: lot.start.x, z: lot.start.z, y: 0.9 }), game = L.makeRun(lot.marks, lot.start);
	const o = { world, car };
	A(lot.solids.filter((s) => s.kind === 'ramp').length === 4 && lot.solids.filter((s) => s.kind === 'block').length === 4 && lot.loose.length === 21 && lot.marks.length === 8, 'the lot: 4 ramps, 4 blocks with streets between, cones and crates to hit, 8 marks to stop on');
	const half = lot.half; run(o, 30, {});
	A(lot.marks.every((m) => Math.abs(m.x) < half - 10 && Math.abs(m.z) < half - 10) && car.st.grounded === 4, 'every mark is on the lot, and the car starts on its wheels');
	// drive to the first mark (straight ahead) and stop on it
	let got = null, n = 0;
	while (!got && n < 1500) { const p = car.body.translation(), m = game.mark(), far = m.z - p.z; run(o, 1, far > 14 ? { gas: 1 } : car.speed > 1 ? { brake: 1 } : far > 2 ? { gas: 0.3 } : {}); got = game.tick(car); n++; }
	A(got && got.k === 'delivered' && got.rating === 'Speedy' && got.pay === 12 && game.at === 1 && game.done === 1, `driven to the first mark and stopped on it in ${got && f(got.secs)} s: Speedy (par ${got && f(got.par)} s), and the next mark is the one to stop on`, J(got));
	run(o, 200, { gas: 1 });
	A(game.tick(car) === null, 'driving over a mark without stopping is not a delivery');
	// the cones go flying and the car does not care
	const cone = lot.loose.find((x) => x.kind === 'cone'), c0 = { ...cone.body.translation() };
	car.place(c0.x, 0.9, c0.z - 30, 0); const before = []; run(o, 150, { gas: 1 }, () => before.push(car.speed));
	const c1 = cone.body.translation();
	A(Math.hypot(c1.x - c0.x, c1.z - c0.z) > 2 && car.speed > 20, 'a cone in the way is knocked flying, and the car keeps its speed');
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
function J(v) { return JSON.stringify(v); }
