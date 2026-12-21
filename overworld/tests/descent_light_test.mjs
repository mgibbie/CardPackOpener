// descent_light_test.mjs — Descent's coloured light and its air (descent/js/draw.js glows() and motes(); stage B). Node, with
// a canvas that records what is drawn.
//   * every light source has its colour (the lantern warm, magma hot, doors cold, spirits violet), drawn as a soft glow
//     over the shade; at most 48 a frame
//   * the air: dust under the shade, each area's own glowing over it (embers, spores, motes) or falling under it (drips);
//     no state of its own (the run's state is untouched), the same clock draws the same, the clock moves it, and it is cheap
//   node overworld/tests/descent_light_test.mjs
import { checker, J } from './descent_lib.mjs';
globalThis.document = globalThis.document || { createElement: () => ({ getContext: () => null }) };
const D = await import('../../descent/js/draw.js');
const A = checker();

function recorder() {
	const ops = [];
	const ctx = { fillStyle: '', globalCompositeOperation: 'source-over', save() { this._c = this.globalCompositeOperation; }, restore() { this.globalCompositeOperation = this._c || 'source-over'; },
		createRadialGradient() { const stops = []; return { stops, addColorStop(at, c) { stops.push(c); } }; },
		fillRect(x, y, w, h) { ops.push({ fill: typeof this.fillStyle === 'string' ? this.fillStyle : this.fillStyle.stops.join('|'), op: this.globalCompositeOperation, x, y }); } };
	return { ctx, ops };
}
const s = { lvl: { area: 'forge' }, level: 6, cam: { x: 100, y: 80 } };
{
	const src = [{ x: 10, y: 8, level: 255, c: D.GLOW.lantern }, { x: 14, y: 9, level: 190, c: D.GLOW.magma }, { x: 18, y: 7, level: 140, c: D.GLOW.door }, { x: 12, y: 10, level: 150, c: D.GLOW.spirit }, { x: 999, y: 999, level: 255, c: D.GLOW.fire }, { x: 11, y: 8, level: 100 }];
	const r = recorder(); D.glows(r.ctx, src, s, 3, 1000, 1200, 675);
	A(r.ops.length === 4 && r.ops.every((o) => o.op === 'lighter') && [D.GLOW.lantern, D.GLOW.magma, D.GLOW.door, D.GLOW.spirit].every((c) => r.ops.some((o) => o.fill.includes(c))), 'coloured light: each source in view a soft glow of its colour, added over the shade (one off screen and one with no colour are not drawn)', J(r.ops.length));
	const many = Array.from({ length: 200 }, (_, i) => ({ x: 8 + (i % 20), y: 6 + (i % 10), level: 190, c: D.GLOW.magma }));
	const m = recorder(); D.glows(m.ctx, many, s, 3, 1000, 1200, 675);
	A(m.ops.length === 48, 'at most 48 glows a frame (a pool of magma has many sources)', String(m.ops.length));
}
{
	let steady = true, moves = true, cheap = true, untouched = true, own = true;
	for (const area of ['roots', 'cisterns', 'forge', 'vaults', 'archive']) {
		const st = { lvl: { area }, level: 6, cam: { x: 100, y: 80 } }, before = J(st);
		const a = recorder(), b = recorder(), c = recorder(), g = recorder();
		D.motes(a.ctx, st, 3, 5000, false); D.motes(b.ctx, st, 3, 5000, false); D.motes(c.ctx, st, 3, 9000, false); D.motes(g.ctx, st, 3, 5000, true);
		if (J(a.ops) !== J(b.ops)) steady = false;
		if (J(a.ops) === J(c.ops)) moves = false;
		if (a.ops.length + g.ops.length > 120) cheap = false;
		if (J(st) !== before) untouched = false;
		if (area === 'cisterns' ? !a.ops.some((o) => /150,210,235/.test(o.fill)) : !g.ops.some((o) => o.op === 'lighter')) own = false;
	}
	A(steady && moves, 'the air: the same clock draws the same; the clock moves it');
	A(untouched && cheap, 'it keeps no state (the run is untouched) and is cheap (under 120 specks a frame)');
	A(own, "each area's own air: drips in the Cisterns; embers, spores and motes glowing elsewhere");
}
A.done();
