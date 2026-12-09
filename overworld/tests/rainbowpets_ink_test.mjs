// rainbowpets_ink_test.mjs — the paint (rainbowpets/js/ink.js). Owner, 2026-12-08: a visual upgrade, particle effects
// and paint animations, once the game is complete. Here, without a page: the shapes are the same each time they are asked
// for, a throw's blob waits over the thrower and then arrives exactly at its target, and with no page to draw on every
// call is a no-op (the rules never wait on the paint). On a page: rainbowpets_ui_test.
// Pure: node only.   node overworld/tests/rainbowpets_ink_test.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
const I = await import(pathToFileURL(path.join(ROOT, 'rainbowpets/js/ink.js')).href);
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + JSON.stringify(extra).slice(0, 400) : '')); } };
const J = JSON.stringify;

{
	const a = I.blotShape(42), b = I.blotShape(42), c = I.blotShape(43);
	A(J(a) === J(b) && J(a) !== J(c) && a.length === 14 && I.blotShape(1, 9).length === 9, 'a blot\'s outline is the same for the same seed, and different for another');
	const reach = a.map(([x, y]) => Math.hypot(x, y));
	A(reach.every((r) => r > 0.55 && r < 1.6) && Math.max(...reach) - Math.min(...reach) > 0.2, 'it is a wobbly ring: arms and bays, none longer than 1.6 of its size', [Math.min(...reach), Math.max(...reach)]);
}
{
	const f = { from: { x: 100, y: 400 }, to: { x: 500, y: 200 } };
	const start = I.flightAt(f, 0), held = I.flightAt(f, I.INK_WIND), mid = I.flightAt(f, (1 + I.INK_WIND) / 2), end = I.flightAt(f, 1);
	A(!start.flying && !held.flying && Math.abs(start.x - 100) < 1 && Math.abs(held.x - 100) < 1 && start.y < 400 && held.k > start.k, 'thrown paint gathers over the thrower for most of the time (it grows there, it does not move off)');
	A(mid.flying && mid.x > 250 && mid.x < 350 && mid.y < Math.min(start.y, 200), 'then it flies in an arc: half way across, it is higher than both ends', mid);
	A(end.flying && Math.abs(end.x - 500) < 0.5 && Math.abs(end.y - 200) < 0.5, 'and it ends exactly on the Pet it was thrown at', end);
	A(I.INK_WIND > 0.5 && I.INK_WIND < 0.9, 'the flight itself is the last part of the wait');
}
{
	// no page: nothing to draw on, so every call does nothing and counts nothing
	const before = J([I.inkStats.bursts, I.inkStats.splats, I.inkStats.flights, I.inkStats.clashes, I.inkStats.rains]);
	I.inkBurst(1, 1, '#f00'); I.inkSplat(1, 1, '#f00'); I.inkClash(1, 1, '#f00', '#0f0'); I.inkRain(['#f00']); const stop = I.inkFly({ x: 0, y: 0 }, { x: 1, y: 1 }, '#f00', 100);
	A(typeof stop === 'function' && stop() === undefined && J([I.inkStats.bursts, I.inkStats.splats, I.inkStats.flights, I.inkStats.clashes, I.inkStats.rains]) === before && I.inkStats.live() === 0 && I.inkStats.on() === false, 'without a page the paint is off: nothing is drawn, nothing is counted, nothing throws');
	A(I.INK.MAX <= 1000 && I.INK.DPR_MAX <= 2, 'the paint is kept light: at most ' + I.INK.MAX + ' drops at once, drawn at no more than 2x');
}
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
