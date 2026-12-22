// descent_back_look_test.mjs — back-layer walls you can read (descent/js/draw.js depthOf / depthShade; Plans/DESCENT_2_PLAN.md
// stage B, "back-layer walls you can read"). Behind the level, solid rock fades into the dark the further it is from open
// space, so the rooms and passages carved in it stand out:
//   * an open tile is 0; rock touching open space is 1 (drawn as it is); then 2, 3, 4 deeper; never more than 4
//   * the shade is drawn only behind the level, never in front
//   node overworld/tests/descent_back_look_test.mjs
import { checker, J, world, E } from './descent_lib.mjs';
globalThis.document = globalThis.document || { createElement: () => ({ getContext: () => null }) };
const D = await import('../../descent/js/draw.js');
const A = checker();
const s = world([
	'##############',
	'#E...........#',
	'##############',
	'##############',
	'##############',
	'##############',
	'##############',
	'##############',
	'##############',
]);
const g = s.grids[0];
A(D.depthOf(g, 3, 1) === 0 && D.depthOf(g, 3, 2) === 1 && D.depthOf(g, 3, 3) === 2 && D.depthOf(g, 3, 4) === 3 && D.depthOf(g, 3, 5) === 4 && D.depthOf(g, 3, 7) === 4, 'open is 0; rock by open space 1; then 2, 3, 4 deeper; never more than 4', [1, 2, 3, 4, 5, 7].map((y) => D.depthOf(g, 3, y)));
A(D.depthOf(g, 0, 1) === 1 && D.depthOf(g, 2, 3) === 2, 'diagonally too (a corner of a room is near it)');
// the shade: the deep rock darker, the rock by the room as drawn; drawing changes nothing in the game
{
	const shades = [];
	const ctx = new Proxy({}, { get: (t, k) => (k in t ? t[k] : k === 'fillRect' ? (x, y) => shades.push([Math.round(x / 48), Math.round(y / 48), t.fillStyle]) : typeof k === 'string' && /^[a-z]/.test(k) ? () => {} : undefined), set: (t, k, v) => { t[k] = v; return true; } });
	const before = J(E.snapshot(s));
	D.depthShadeForTest(ctx, g, 48, 0, 0, 1200, 675);
	const at = (x, y) => (shades.find(([a, b]) => a === x && b === y) || [])[2] || 'none';
	A(at(3, 2) === 'none' && at(3, 1) === 'none' && /0\.52\)$/.test(at(3, 3)) && /0\.82\)$/.test(at(3, 6)), 'the rock by the room is as drawn; deeper rock darker and darker', [at(3, 1), at(3, 2), at(3, 3), at(3, 6)]);
	A(J(E.snapshot(s)) === before, 'drawing it changes nothing in the game');
}
// (only behind the level: the renderer calls it for layer 1 alone)
{
	const src = (await import('fs')).readFileSync(new URL('../../descent/js/draw.js', import.meta.url), 'utf8');
	A(/if \(s\.layer === 1\) depthShade\(/.test(src) && (src.match(/[;)] depthShade\(ctx, g, t,/g) || []).length === 1, 'the shade is drawn behind the level only');
}
A.done();
