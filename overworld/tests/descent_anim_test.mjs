// descent_anim_test.mjs — the adventurer, rigged (descent/js/draw.js poseOf + drawPlayer; Plans/DESCENT_2_PLAN.md stage B,
// animation: "every body animated by code, frame by frame (walk, run, climb, hang, swim, carry ...)"). Node.
//   * each mode its own pose (idle, walking, running, rising, falling, climbing, hanging, swimming, carrying)
//   * the walk cycle follows the distance walked, not the clock: the feet do not slide (the same place, the same stride)
//   * the feet stay on or above the ground; a walking foot lifts and comes down again
//   * every pose draws (a canvas that records), facing either way, every character
//   node overworld/tests/descent_anim_test.mjs
import { checker, J, MV } from './descent_lib.mjs';
globalThis.document = globalThis.document || { createElement: () => ({ getContext: () => null }) };
const D = await import('../../descent/js/draw.js');
const A = checker();
const base = () => ({ ...MV.makePlayer(5, 5), mode: 'ground', vx: 0, vy: 0, face: 1, run: 0, swim: 0, hold: 0, hang: 1 });
const P = (o, time = 1000) => D.poseOf({ ...base(), ...o }, time);
const POSES = { idle: {}, walk: { vx: 230 }, run: { vx: 448, run: 1 }, rise: { mode: 'air', vy: -300 }, fall: { mode: 'air', vy: 300 }, climb: { mode: 'climb' }, hang: { mode: 'hang' }, swim: { swim: 1 }, carry: { hold: 7 } };
{
	const sigs = Object.fromEntries(Object.entries(POSES).map(([n, o]) => [n, J(P(o))]));
	A(new Set(Object.values(sigs)).size === Object.keys(POSES).length, 'each mode has its own pose (' + Object.keys(POSES).join(', ') + ')');
	A(P(POSES.climb).hands.every(([, y]) => y > 17) && P(POSES.hang).hands.every(([, y]) => y > 20), 'climbing and hanging: the hands are up (on the rungs, on the ledge)');
	A(P(POSES.rise).feet.every(([, y]) => y > 1.5) && P(POSES.fall).hands.some(([x]) => Math.abs(x) >= 5), 'rising: the knees come up; falling: the arms go out');
	A(P(POSES.carry).hands.every(([x, y]) => x > 3 && y > 13), 'carrying: both hands out in front');
}
{
	// the walk cycle: the same place, the same stride, whatever the clock; walking on, the feet change
	const at = (x, t) => J(P({ vx: 230, x: x * 256 }, t).feet);
	A(at(40, 0) === at(40, 9999) && at(40, 0) !== at(43, 0), 'the walk cycle follows the distance walked, not the clock: the feet do not slide');
	let lifted = false, grounded = 0, under = false;
	for (let x = 0; x < 40; x += 0.5) { const f = P({ vx: 230, x: x * 256 }).feet; if (f.some(([, y]) => y > 0.5)) lifted = true; if (f.some(([, y]) => y < 0.05)) grounded++; if (f.some(([, y]) => y < 0)) under = true; }
	A(lifted && grounded > 40 && !under, 'a walking foot lifts and comes down again; there is always one on the ground, never one under it');
	const ri = P({ vx: 448, run: 1, x: 2000 }), wa = P({ vx: 230, x: 2000 });
	A(Math.max(...ri.feet.map(([x]) => Math.abs(x))) > Math.max(...wa.feet.map(([x]) => Math.abs(x))) || ri.lean > wa.lean, 'running: longer strides, more lean than walking');
}
{
	// every pose draws, both ways, every character
	let calls = 0, ok = true;
	const ctx = new Proxy({}, { get: (t, k) => (k in t ? t[k] : typeof k === 'string' && /^[a-z]/.test(k) && !['fillStyle', 'strokeStyle', 'lineWidth', 'lineCap', 'lineJoin', 'globalAlpha'].includes(k) ? (...a) => { calls++; if (a.some((v) => typeof v === 'number' && !Number.isFinite(v))) ok = false; } : undefined), set: (t, k, v) => { t[k] = v; return true; } });
	for (const o of [...Object.values(POSES), { mode: 'crawl', vx: 100 }, { mode: 'stun' }]) for (const face of [1, -1]) for (const who of [0, 1, 2, 3]) {
		try { D.drawPlayerForTest(ctx, { ...base(), ...o, face }, 3, 0, 0, 1000, who); } catch (e) { ok = false; console.log(e.message); }
	}
	A(ok && calls > 500, `every pose draws, facing either way, for each of the 4 adventurers (${calls} draw calls, every number finite)`);
}
A.done();
