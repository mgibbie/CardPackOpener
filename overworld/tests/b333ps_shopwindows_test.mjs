// b333ps_shopwindows_test.mjs — b333ps simulator: the shop windows have things in them and the grass is grass. Every
// shopfront was one dark pane and the ground a khaki speckle (art review, 2026-12-31). Checks: every trade on the three
// maps has a window; the pictures are light, all different, and their frames stay dark when the lamps come on; in the city
// the windows face the street, leave the door free, glow more after dark, and a real shop's window shows its own trade.
//   node overworld/tests/b333ps_shopwindows_test.mjs
import fs from 'fs';
import path from 'path';
import { ROOT, counter, sleep, waitFor, guestServer, launch, openGame } from './solo_game_lib.mjs';
import * as W from '../../b333ps/js/shopwindows.js';

const T = counter(), A = T.A, trades = new Set();
for (const r of ['pawtucket', 'eastprov', 'providence']) for (const s of JSON.parse(fs.readFileSync(path.join(ROOT, 'b333ps/data', r + '.json'), 'utf8')).shops) trades.add(s[3]);
const plain = W.tradeWindow('no such trade', 0);
A([...trades].every((t) => [0, 1, 2].every((n) => W.KINDS.includes(W.tradeWindow(t, n)))) && [...trades].filter((t) => t !== 'shop').every((t) => W.tradeWindow(t, 0) !== plain), 'every trade on the three maps has a window of its own', [...trades]);
const cells = W.KINDS.flatMap((k) => [0, 1].map((v) => W.cellOf(k, v)));
A(new Set(cells.map(String)).size === W.KINDS.length * 2 && cells.every(([a, b, c, d]) => a >= 0 && b >= 0 && c <= 1 && d <= 1 && a < c && b < d), 'every kind has two pictures, each at its own place on the sheet');
A([1, 2.5, 7, 13].every((w) => { const c = W.cellsAcross(-w / 2, w / 2); return Math.abs(c[0][0] + w / 2) < 1e-9 && Math.abs(c[c.length - 1][1] - w / 2) < 1e-9 && c.every(([a, b], i) => b - a < W.PANE * 1.51 && (!i || Math.abs(a - c[i - 1][1]) < 1e-9)); }), 'a stretch of glass is cut into panes that fill it');
const B = { x: 40, z: -25, tone: 3 };
A(W.kindOf(B) === W.kindOf({ ...B }) && ['tables', 'counter'].includes(W.kindOf(B, true)) && !['tables', 'counter'].includes(W.kindOf(B)), 'a building always has the same window; only a restaurant has tables or a counter');

const PORT = 9972, server = await guestServer(PORT), browser = await launch();
try {
	const t = await openGame(browser, PORT, 'b333ps', 'city.html');
	const px = await t.ev(async () => {
		const W = await import('/b333ps/js/shopwindows.js'), S = await import('/b333ps/js/scenery.js'), read = (c) => c.getContext('2d').getImageData(0, 0, c.width, c.height);
		const day = read(W.windowsSheet(document)), lamp = read(W.lampSheet(document)), C = W.CELL, out = [], seen = new Set();
		for (let j = 0; j < day.height / C; j++) for (let i = 0; i < day.width / C; i++) { let sum = 0, key = 0; const tones = new Set(); for (let y = 10; y < C - 12; y += 2) for (let x = 8; x < C - 8; x += 2) { const o = ((j * C + y) * day.width + i * C + x) * 4; sum += (day.data[o] + day.data[o + 1] + day.data[o + 2]) / 3; key = (key * 31 + day.data[o] * 3 + day.data[o + 1]) % 1e9; tones.add((day.data[o] >> 5) + ',' + (day.data[o + 1] >> 5) + ',' + (day.data[o + 2] >> 5)); } const e = ((j * C + 1) * day.width + i * C + 30) * 4; out.push([Math.round(sum / (52 * 56)), tones.size, lamp.data[e] + lamp.data[e + 1] + lamp.data[e + 2]]); seen.add(key); }
		const g = S.grassSheet(document), G = read(g), N = g.width, at = (x, y) => G.data[((y % N) * N + (x % N)) * 4]; let seam = 0, mid = 0; for (let k = 0; k < N; k++) { seam += Math.abs(at(N - 1, k) - at(0, k)) + Math.abs(at(k, N - 1) - at(k, 0)); for (const c of [50, 100, 150, 200]) mid += (Math.abs(at(c, k) - at(c + 1, k)) + Math.abs(at(k, c) - at(k, c + 1))) / 4; }
		const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
		return { out, n: seen.size, seam, mid, green: [S.GRASS.TOWN, S.GRASS.COUNTRY].map(hex) };
	});
	A(px.n === W.KINDS.length * 2 && px.out.every(([l, tones]) => l > 90 && tones >= 12), 'every picture is light and full of things, and no two are alike', px.out);
	A(px.out.every((q) => q[2] === 0), 'after dark only the glass glows, not its frame');
	A(px.seam <= px.mid * 1.7 + 200 && px.green.every(([r, g, b]) => g > r + 30 && g > b + 30), 'the grass joins itself on every side, and is green', [px.seam, px.mid, px.green]);

	A(await waitFor(() => t.ev(() => !!(window.__b333psCity && window.__b333psCity.scenery && window.__b333psCity.businesses)), 90000), 'the city loads'); await sleep(500);
	const c = await t.ev(async () => {
		const C = window.__b333psCity, W = await import('/b333ps/js/shopwindows.js'), T = C.scenery().town, Bs = C.plan.buildings, shops = Bs.filter((b) => b.kind === 'shop' && !b.name && (b.style === 'block' || b.style === 'strip')), list = C.businesses().list, eats = new Set(C.places.restaurants.map((q) => q.b));
		const panes = []; for (const q of T.squares) if (q.front) { const g = q.front.geometry.attributes, p = g.position, n = g.normal; for (let i = 0; i < p.count; i += 6) { const a = [p.getX(i + 1) - p.getX(i), p.getY(i + 1) - p.getY(i), p.getZ(i + 1) - p.getZ(i)], b = [p.getX(i + 2) - p.getX(i), p.getY(i + 2) - p.getY(i), p.getZ(i + 2) - p.getZ(i)]; panes.push({ x: (p.getX(i) + p.getX(i + 2)) / 2, z: (p.getZ(i) + p.getZ(i + 2)) / 2, w: Math.hypot(a[0], a[2]), out: (a[1] * b[2] - a[2] * b[1]) * n.getX(i) + (a[0] * b[1] - a[1] * b[0]) * n.getZ(i) > 0, n: [n.getX(i), n.getZ(i)], u: [g.uv.getX(i), g.uv.getY(i)] }); } }
		const of = (b) => panes.filter((q) => { const dx = q.x - b.x, dz = q.z - b.z, c = Math.cos(b.yaw), s = Math.sin(b.yaw), lx = dx * c - dz * s, lz = dx * s + dz * c; q.lx = lx; return Math.abs(lx) < b.hx && Math.abs(lz + b.hz + 0.2) < 0.25; });
		let none = 0, door = 0, wrong = []; for (const b of shops) { const m = of(b); if (!m.length) none++; if (b.style === 'block' && m.some((q) => Math.abs(q.lx) - q.w / 2 < 0.5)) door++; }
		const spots = (k) => [0, 1].map((v) => W.cellOf(k, v).slice(0, 2).map((x) => x.toFixed(3)).join()); let real = 0;
		for (const q of list) { const b = Bs[q.b], all = list.filter((e) => e.b === q.b && e.row === 0); if (all.length !== 1 || q.row || eats.has(q.b)) continue; const ok = new Set(spots(W.tradeWindow(q.kind, b.tone + q.slot))), m = of(b); real++; if (!m.every((p) => ok.has(p.u.map((x) => x.toFixed(3)).join()))) wrong.push([q.name, q.kind]); }
		const day = T.frontMaterial.emissive.r; T.glow(1); const night = T.frontMaterial.emissive.r; T.glow(0);
		const bank = Bs.find((b) => b.model === 'safedeposit'); return { bank: bank ? of(bank).length : -1, windows: T.windows, shops: shops.length, none, door, real, wrong, back: panes.filter((q) => !q.out).length, day, night };
	});
	A(c.windows > 1000 && c.shops > 100 && c.none === 0, 'every shop in the town has windows with things in them', c);
	A(c.bank >= 4, 'and so has the old bank beside the starting point', c.bank);
	A(c.back === 0 && c.door === 0, 'they face the street, and leave the door free', c);
	A(c.real >= 10 && c.wrong.length === 0, 'a real shop\'s window shows its own trade', c);
	A(c.day > 0 && c.night > c.day * 2, 'they glow a little by day and brightly after dark', c);
	A(!t.errors.length, 'no error on the page', t.errors);
} finally { await browser.close(); server.close(); }
T.done();
