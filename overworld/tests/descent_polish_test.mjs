// descent_polish_test.mjs — stage B polish (descent/js/draw.js; Plans/DESCENT_2_PLAN.md: "hit flashes, squash and stretch,
// screen shake by weight ...; a camera with lookahead"). All drawing only: the renderer's own memory, never the game's.
//   * the camera looks ahead where the adventurer faces and runs, eased, at most 40 px, inside the level; none when calm,
//     climbing or not playing; it starts again on a new level
//   * a heavy thing landing hard shakes the view by its weight, for a few frames; a light thing does not
//   * a creature or the adventurer just hit shows a bright star for a few frames
//   node overworld/tests/descent_polish_test.mjs
import { checker, J, world, E, MV } from './descent_lib.mjs';
globalThis.document = globalThis.document || { createElement: () => ({ getContext: () => null }) };
const D = await import('../../descent/js/draw.js'), { H } = await import('../../descent/js/harm.js');
const A = checker();
const s = world(['#'.repeat(80), '#' + '.'.repeat(78) + '#', '#E' + '.'.repeat(77) + '#', '#'.repeat(80)]);
s.phase = 'play'; s.cam.x = 200; s.cam.y = 0;
{
	const feel = { la: 0, lvl: -1, shake: 0, amp: 0, vy: new Map() };
	s.p.face = 1; s.p.vx = 448; s.p.mode = 'ground';
	const xs = []; for (let i = 0; i < 200; i++) xs.push(D.lookAhead(s, {}, feel));
	A(xs[0] - 200 < 4 && xs[199] - 200 >= 36 && xs[199] - 200 <= 40 && xs.every((x, i) => !i || x >= xs[i - 1]), 'running right, the view eases ahead to the right (to at most 40 px)', [xs[0], xs[50], xs[199]]);
	s.p.face = -1; s.p.vx = -448; const back = []; for (let i = 0; i < 200; i++) back.push(D.lookAhead(s, {}, feel));
	A(back[199] - 200 <= -36 && back[199] - 200 >= -40, 'turned round, it eases ahead the other way', back[199]);
	A(D.lookAhead(s, { calm: true }, feel) === 200 && feel.la === 0, 'calm (a still): no lookahead');
	s.p.mode = 'climb'; for (let i = 0; i < 300; i++) D.lookAhead(s, {}, feel);
	A(Math.abs(feel.la) < 1, 'climbing: it settles back to the middle'); s.p.mode = 'ground';
	s.cam.x = 0; s.p.face = -1; s.p.vx = -448; for (let i = 0; i < 200; i++) D.lookAhead(s, {}, feel);
	A(D.lookAhead(s, {}, feel) === 0, 'kept inside the level (at its left edge it goes no further)');
	s.cam.x = 200; feel.la = 30; s.level += 1; D.lookAhead(s, {}, feel);
	A(Math.abs(feel.la) < 3, 'a new level starts it again');
	A(J(Object.keys(s.cam).sort()) === J(['x', 'y']) && s.cam.x === 200, "the game's camera is not changed by it");
}
{
	const feel = { la: 0, lvl: -1, shake: 0, amp: 0, vy: new Map() };
	const rock = { id: 901, k: 'rock', layer: 0, vy: 1200, x: 0, y: 0 }, pot = { id: 902, k: 'pot', layer: 0, vy: 1200, x: 0, y: 0 };
	s.things.push(rock, pot);
	D.landShake(s, feel); rock.vy = 0; pot.vy = 0;
	const sh = []; for (let i = 0; i < 12; i++) sh.push(D.landShake(s, feel));
	A(sh[0] > 0.8 && sh.every((v, i) => !i || v <= sh[i - 1]) && sh[11] === 0, 'a rock landing hard shakes the view, less and less, then still', sh.map((v) => v.toFixed(2)));
	const f2 = { la: 0, lvl: -1, shake: 0, amp: 0, vy: new Map() }; s.things = s.things.filter((t) => t !== rock);
	pot.vy = 1200; D.landShake(s, f2); pot.vy = 0;
	A(D.landShake(s, f2) === 0, 'a pot (light) does not');
	const f3 = { la: 0, lvl: -1, shake: 0, amp: 0, vy: new Map() }, arm = { id: 903, k: 'armour', layer: 0, vy: 1200 }; s.things.push(arm);
	D.landShake(s, f3); arm.vy = 0;
	const r2 = { id: 904, k: 'rock', layer: 0, vy: 1200 }, f4 = { la: 0, lvl: -1, shake: 0, amp: 0, vy: new Map() }; s.things = [r2]; D.landShake(s, f4); r2.vy = 0;
	s.things = [arm]; arm.vy = 1200; f3.vy.set(903, 1200); arm.vy = 0;
	A(D.landShake(s, f3) > D.landShake(s, f4), 'the heavier, the more (an armour shakes it more than a rock)');
}
{
	// hit stars
	const strokes = []; const ctx = new Proxy({}, { get: (t, k) => (k in t ? t[k] : k === 'stroke' ? () => strokes.push(t.strokeStyle) : typeof k === 'string' && /^[a-z]/.test(k) ? () => {} : undefined), set: (t, k, v) => { t[k] = v; return true; } });
	const rat = (stun) => ({ k: 'rat', id: 1, x: 4000, y: 4000, vx: 0, vy: 0, face: 1, stun, dead: 0, cool: 0, fire: 0, st: 1 });
	strokes.length = 0; D.drawThingForTest(ctx, rat(H.STUN), 3, 0, 0, 0); const hit = strokes.filter((c) => c === '#fff6d8').length;
	strokes.length = 0; D.drawThingForTest(ctx, rat(H.STUN - 20), 3, 0, 0, 0); const later = strokes.filter((c) => c === '#fff6d8').length;
	A(hit === 1 && later === 0, 'a rat just hit shows a bright star; a moment later, not');
	const pl = { ...MV.makePlayer(5, 5), mode: 'ground', vx: 0, vy: 0, face: 1, hp: 3 };
	strokes.length = 0; D.drawPlayerForTest(ctx, { ...pl, inv: H.BLINK }, 3, 0, 0, 0, 0); const ph = strokes.filter((c) => c === '#ff8a80').length;
	strokes.length = 0; D.drawPlayerForTest(ctx, { ...pl, inv: 0 }, 3, 0, 0, 0, 0); const pn = strokes.filter((c) => c === '#ff8a80').length;
	A(ph === 1 && pn === 0, 'the adventurer just hit shows a red star; not otherwise');
}
A.done();
