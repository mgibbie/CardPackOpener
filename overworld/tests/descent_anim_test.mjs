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
	// THE SWING: the blade hand sweeps from up behind the head, over and down to the front, the body leaning into it
	const at = (left) => P({ swing: left });
	const start = at(13), mid = at(7), end = at(1);
	A(start.hands[1][1] > end.hands[1][1] && start.hands[1][0] < end.hands[1][0] && start.swingAng > mid.swingAng && mid.swingAng > end.swingAng, 'the swing: the blade hand goes from high and behind to low and in front, its angle falling all the way', [start.hands[1], mid.hands[1], end.hands[1]]);
	A(mid.lean > 0.9 && P({}).swingAng === undefined, 'mid-swing the body leans into it; at rest there is no swing');
}
{
	// every pose draws, both ways, every character
	let calls = 0, ok = true;
	const ctx = new Proxy({}, { get: (t, k) => (k in t ? t[k] : typeof k === 'string' && /^[a-z]/.test(k) && !['fillStyle', 'strokeStyle', 'lineWidth', 'lineCap', 'lineJoin', 'globalAlpha'].includes(k) ? (...a) => { calls++; if (a.some((v) => typeof v === 'number' && !Number.isFinite(v))) ok = false; } : undefined), set: (t, k, v) => { t[k] = v; return true; } });
	for (const o of [...Object.values(POSES), { mode: 'crawl', vx: 100 }, { mode: 'stun' }, { swing: 9 }, { hp: 0 }]) for (const face of [1, -1]) for (const who of [0, 1, 2, 3]) {
		try { D.drawPlayerForTest(ctx, { ...base(), ...o, face }, 3, 0, 0, 1000, who); } catch (e) { ok = false; console.log(e.message); }
	}
	A(ok && calls > 500, `every pose draws, facing either way, for each of the 4 adventurers (${calls} draw calls, every number finite)`);
}
{
	// THE CREATURES: each draws in every state (asleep, about, moving, rising, falling, stunned, dead), the canvas left as it was found
	const { KINDS } = await import('../../descent/js/things.js');
	let calls = 0, ok = true, depth = 0, bad = [];
	const ctx = new Proxy({}, { get: (t, k) => (k in t ? t[k] : k === 'save' ? () => depth++ : k === 'restore' ? () => depth-- : typeof k === 'string' && /^[a-z]/.test(k) && !['fillStyle', 'strokeStyle', 'lineWidth', 'lineCap', 'lineJoin', 'globalAlpha'].includes(k) ? (...a) => { calls++; if (a.some((v) => typeof v === 'number' && !Number.isFinite(v))) ok = false; } : undefined), set: (t, k, v) => { t[k] = v; return true; } });
	const kinds = ['rat', 'wing', 'spider', 'maw', 'eel', 'ember', 'armour', 'grasp', 'wisp'].filter((k) => KINDS[k]);
	for (const k of kinds) for (const st of [{ st: 0 }, { st: 1 }, { st: 1, vx: 300, x: 9000 }, { st: 1, vy: -300 }, { st: 1, vy: 300 }, { st: 1, stun: 30 }, { st: 1, dead: 1 }]) for (const face of [1, -1]) {
		depth = 0;
		try { D.drawThingForTest(ctx, { k, id: 3, x: 4000, y: 4000, vx: 0, vy: 0, face, stun: 0, dead: 0, cool: 0, fire: 0, ay: 2, ax: 0, ...st }, 3, 0, 0, 1000); } catch (e) { ok = false; bad.push(k + ': ' + e.message); }
		if (depth !== 0) bad.push(k + ' ' + J(st) + ' left the canvas ' + depth + ' save(s) deep');
	}
	A(ok && !bad.length && calls > 300 && kinds.length >= 8, `every creature (${kinds.join(', ')}) draws in every state, facing either way, and leaves the canvas as it found it`, bad.slice(0, 3));
	// the rat's legs scurry with the distance it runs; the maw is taller leaping than landing
	const legs = (x) => { const lines = []; const c2 = new Proxy({}, { get: (t, k) => (k in t ? t[k] : k === 'lineTo' ? (a, b) => lines.push(Math.round(a * 10) + ',' + Math.round(b * 10)) : typeof k === 'string' && /^[a-z]/.test(k) ? () => {} : undefined), set: (t, k, v) => { t[k] = v; return true; } }); D.drawThingForTest(c2, { k: 'rat', id: 1, x, y: 0, vx: 300, vy: 0, face: 1, stun: 0, dead: 0, cool: 0, fire: 0 }, 3, x / 256 * 3, 0, 1000); return lines.slice(0, 4).join(' '); };
	A(legs(2560) !== legs(2560 + 400), "a running rat's legs move as it goes");
}
{
	// THE THROW (part 3): read from the thing just thrown, never from anything the game keeps on the adventurer
	const p = base(), near = (age, why = 'that you threw', dx = 6) => ({ things: [{ k: 'rock', x: p.x + dx * 256, y: p.y, age, why }] });
	A(D.thrownBy(near(0), p) === 0 && D.thrownBy(near(9), p) === 9 && D.thrownBy(near(10), p) === -1 && D.thrownBy(near(2, 'thrown by a blast'), p) === -1 && D.thrownBy(near(2, 'that you threw', 80), p) === -1 && D.thrownBy({ things: [] }, p) === -1,
		'a throw is seen in a thing that left these hands under 10 ticks ago, still near them (not one a blast threw, nor one far off)');
	const t0 = P({}, 1000), t1 = D.poseOf({ ...p }, 1000, 0), t9 = D.poseOf({ ...p }, 1000, 9);
	A(J(D.poseOf({ ...p }, 1000, -1)) === J(t0) && t1.throwing && t1.hands[1][0] > 6 && t1.hands[1][1] > t9.hands[1][1] && t1.lean > t9.lean, 'throwing: the near arm flung out ahead and up, coming down as the thing flies; no throw, no change');
	A(!D.poseOf({ ...p, hold: 4 }, 1000, 0).throwing && !D.poseOf({ ...p, mode: 'climb' }, 1000, 0).throwing && !D.poseOf({ ...p, swing: 7 }, 1000, 0).throwing, 'not while carrying, climbing or swinging');
	// the eel ripples along its body; the armour's legs march with the ground it covers
	const lines = (th, t) => { const L = []; const c = new Proxy({}, { get: (o, k) => (k in o ? o[k] : k === 'lineTo' || k === 'moveTo' ? (x, y) => L.push(Math.round(x) + ',' + Math.round(y)) : k === 'fill' ? () => L.push('|') : typeof k === 'string' && /^[a-z]/.test(k) ? () => {} : undefined), set: (o, k, v) => { o[k] = v; return true; } }); D.drawThingForTest(c, { id: 1, y: 0, vx: 0, vy: 0, face: 1, stun: 0, dead: 0, cool: 0, fire: 0, st: 1, ax: 0, ...th }, 3, 0, 0, t); return L.join(' '); };
	A(lines({ k: 'eel', x: 0 }, 1000) !== lines({ k: 'eel', x: 0 }, 1080) && lines({ k: 'eel', x: 0, dead: 1 }, 1000) === lines({ k: 'eel', x: 0, dead: 1 }, 1080), 'the eel ripples as time goes; dead, it lies still');
	const legs = (x) => lines({ k: 'armour', x, vx: 100 }, 1000).split(' ').slice(6, 14).map((q) => q.split(',').map(Number)).map(([a]) => a - Math.round(x / 256 * 3)).join();
	A(legs(2000) !== legs(2000 + 600), "the armour's legs march as it walks", [legs(2000), legs(2600)]);
}
A.done();
