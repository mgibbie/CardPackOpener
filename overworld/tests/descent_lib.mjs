// descent_lib.mjs — what Descent's node suites share: a level drawn in text, button presses, standing somewhere exactly.
// (Not a suite: no checks of its own.)
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const imp = (f) => import(pathToFileURL(path.resolve(HERE, '../..', f)).href);
export const E = await imp('descent/js/engine.js'), MV = await imp('descent/js/move.js'), TL = await imp('descent/js/tiles.js'), TH = await imp('descent/js/things.js');
export const HM = await imp('descent/js/harm.js'), G = await imp('descent/js/gen.js'), CR = await imp('descent/js/creatures.js'), TP = await imp('descent/js/traps.js');
export const TR = await imp('descent/js/trade.js'), BO = await imp('descent/js/bonds.js'), LQ = await imp('descent/js/liquid.js');
export const { Grid } = await imp('site/plat/grid.js'), { Run } = await imp('site/plat/tape.js'), { Rng } = await imp('site/plat/rng.js');
export const { M } = MV, { P } = TH, { H } = HM, SUB = 256, TS = 16 * SUB, B = E.B;
export const J = JSON.stringify;

export const k = (names) => B.pack(Object.fromEntries(String(names || '').split(' ').filter(Boolean).map((n) => [n, true])));
export const run = (s, names, n = 1) => { for (let i = 0; i < n; i++) E.step(s, k(names)); };
/** One press: released, pressed, released (`hold` stays down throughout). */
export const tap = (s, names, hold = '') => { run(s, hold); run(s, (hold + ' ' + names).trim()); run(s, hold); };

const CH = { '#': TL.ROCK, 'B': TL.BORDER, 'H': TL.LADDER, 'v': TL.VINE, '=': TL.PLATFORM, 'o': TL.ROPE, '^': TL.SPIKES, '<': TL.ARROW_L, '>': TL.ARROW_R, '~': TL.CRUMBLE, '$': TL.GOLD };
const KIND = { r: 'rock', p: 'pot', s: 'skull', R: 'rat', M: 'maw', c: 'chest', k: 'key', L: 'box', K: 'keeper', C: 'pal', T: 'strider' };
/**
 * A run on a level drawn in text:
 *   # rock   B border   H ladder   v vine   = boards   o rope   ^ spikes   < > arrow traps (the way they shoot)   ~ crumbling
 *   E the adventurer   X the exit
 *   r rock   p pot   s skull   q a pot hung from the vine or rope above
 *   R cave rat   M maw toad   W gloomwing (roosting: put it under rock)   S threadling (on a thread: rock 2 tiles above it)
 *   $ a gold vein   g a nugget   c chest   k key   L lockbox   A the shrine's altar   C a lost companion   T the cave strider
 *   w a tile full of water   m a tile full of magma
 *   K a tollkeeper   i a crate of the stall's goods (bombs, 1,500). opts.stall = { x0, x1, y0, y1 }: the stall's tiles.
 */
export function world(rows, opts = {}) {
	const w = rows[0].length, h = rows.length, front = new Grid(w, h, { outside: TL.BORDER }), back = new Grid(w, h, { fill: TL.ROCK, outside: TL.BORDER });
	const lv = { w, h, front, back, entrance: { x: 1, y: 1 }, exit: { x: -9, y: -9 }, doors: [], things: [], traps: [], liquids: [] };
	rows.forEach((r, y) => [...r].forEach((c, x) => {
		front.set(x, y, CH[c] || TL.EMPTY);
		if (c === 'E') lv.entrance = { x, y }; else if (c === 'X') lv.exit = { x, y };
		else if (KIND[c]) lv.things.push({ k: KIND[c], x, y, hang: 0 });
		else if (c === 'q') lv.things.push({ k: 'pot', x, y, hang: 1 });
		else if (c === 'W') lv.things.push({ k: 'wing', x, y, hang: 0, roof: 1 });
		else if (c === 'S') lv.things.push({ k: 'spider', x, y, hang: 0, roof: 2 });
		else if (c === '<' || c === '>') lv.traps.push({ x, y, l: 0, dir: c === '>' ? 1 : -1, armed: 1 });
		else if (c === 'g') lv.things.push({ k: 'gold', x, y, hang: 0, more: { val: 200 } });
		else if (c === 'i') lv.things.push({ k: 'item', x, y, hang: 0, more: { it: 'bombs', price: 1500, shop: 1 } });
		else if (c === 'A') lv.shrine = { x, y };
		else if (c === 'w' || c === 'm') lv.liquids.push({ x, y, k: c === 'm' ? 1 : 0 });
	}));
	if (opts.stall) lv.shop = { ...opts.stall, layer: 0 };
	return E.runOn(lv, 5, opts.players);
}
export const of = (s, kind) => s.things.filter((t) => t.k === kind && !t.gone);
export const tileX = (t) => Math.floor((t.x + TH.KINDS[t.k].w * SUB / 2) / TS), tileY = (t) => Math.floor((t.y + TH.KINDS[t.k].h * SUB - 1) / TS);
export const pcol = (s) => Math.floor((s.p.x + M.W / 2) / TS), prow = (s) => Math.floor((s.p.y + MV.height(s.p) - 1) / TS);
export const whole = (v) => (typeof v === 'number' ? Number.isSafeInteger(v) : v === null || typeof v !== 'object' ? true : Object.values(v).every(whole));
export const wide = (n) => '.'.repeat(n), floor = (n) => '#'.repeat(n);
export const centre = (s) => (s.p.x + M.W / 2) / SUB, mid = (t) => (t.x + TH.KINDS[t.k].w * SUB / 2) / SUB;   // pixels

/** Walks (the precise speed) until the adventurer's middle is at px, and stops; then faces a way if asked. */
export function stand(s, px, face) {
	const was = s.p.run; s.p.run = 0;
	let n = 0; while (Math.abs(centre(s) - px) > 1.2 && n++ < 3000 && s.phase === 'play') run(s, centre(s) < px ? 'right' : 'left');
	run(s, '', 14);
	if (face) { run(s, face > 0 ? 'right' : 'left'); run(s, '', 12); }
	s.p.run = was;
}
/** Walks onto a thing and picks it up (Down + Swing). */
export function grab(s, th) { stand(s, mid(th)); tap(s, 'swing', 'down'); run(s, '', 3); return s.p.hold === th.id; }

export function checker() {
	let pass = 0, fail = 0;
	const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
	A.done = () => { console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0); };
	return A;
}
