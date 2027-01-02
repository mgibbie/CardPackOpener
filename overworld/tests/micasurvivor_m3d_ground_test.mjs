// micasurvivor_m3d_ground_test.mjs — MicaSurvivor 3D's ground is DRAWN (m3d/ground.js), not two flat checker shades (the art
// review of 2026-12-31). In node: the sheets; then a real browser: the floor of an Expedition and of a Dive is drawn with them.
//   node overworld/tests/micasurvivor_m3d_ground_test.mjs      (SHOTS=<dir> for screenshots)
import fs from 'fs';
import path from 'path';
import puppeteer from 'puppeteer-core';
import { guestServer, counter, waitFor, sleep } from './solo_game_lib.mjs';
import { AT, BIG, TILE, GAIN, LIP_Y, LIP_H, shadeSheet, overSheet, earthPoints } from '../../micasurvivor/m3d/ground.js';
import { makeRoom, setCell, idx } from '../../micasurvivor/m3d/sim.js';

const c = counter(), A = c.A, PORT = 9967;
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));

// ---------- the sheets
const s = shadeSheet(), px = (x, y) => { const q = (y * s.w + x) * 4; return [s.data[q], s.data[q + 1], s.data[q + 2]]; };
A(s.data.length === s.w * s.h * 4 && s.data.every((v, i) => i % 4 !== 3 || v === 255), 'the shade sheet is solid');
for (const [k, [ox, oy]] of Object.entries(AT)) {
	let sum = 0, lone = 0; const seen = new Set();
	for (let y = 0; y < BIG; y++) for (let x = 0; x < BIG; x++) { const v = px(ox + x, oy + y), id = v.join(); seen.add(id); sum += v[1] / 255 * GAIN; if (![[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]].some(([i, j]) => px(ox + (x + i + BIG) % BIG, oy + (y + j + BIG) % BIG).join() === id)) lone++; }
	const mean = sum / BIG / BIG;
	A(seen.size >= 2 && seen.size <= 10, `${k}: a few shades (${seen.size}), neither flat nor noise`);
	A(mean > 0.94 && mean < 1.03, `${k}: on average it leaves the colour it lies on alone, so a route's palette still holds`, mean);
	A(lone / BIG / BIG < 0.05, `${k}: marks are clusters, not single pixels`, lone / BIG / BIG);
}
{ let same = true; for (const k of ['side', 'crag']) for (let y = 0; y < BIG; y++) for (let x = 0; x < BIG; x++) if (px(AT[k][0] + x, AT[k][1] + y).join() !== px(AT[k][0] + x, AT[k][1] + BIG + y).join()) same = false; A(same, 'a cliff\'s drawing repeats under itself, so a face may start anywhere in it'); }

const o = overSheet(), solid = (x, y) => o.data[(y * o.w + x) * 4 + 3] === 255;
{	// two patch tiles side by side agree along the edge they share
	let bad = 0;
	for (let v = 0; v < 2; v++) for (let m = 1; m < 16; m++) for (let n = 1; n < 16; n++) {
		if (((m >> 1) & 1) === (n & 1) && ((m >> 3) & 1) === ((n >> 2) & 1)) for (let y = 0; y < TILE; y++) if (solid(m * TILE + TILE - 1, v * TILE + y) !== solid(n * TILE, v * TILE + y)) bad++;
	}
	A(bad <= 15 * 15 * 2, 'patch tiles meet: along a shared edge their outlines differ by a pixel at most', bad);
	A(Array.from({ length: TILE }, (_, y) => solid(15 * TILE + y, 5)).every(Boolean) && !solid(5, 5), 'the middle of a patch is solid; where there is no patch it is clear');
	A(Array.from({ length: BIG }, (_, x) => solid(x, LIP_Y) && solid(x, LIP_Y + 1)).every(Boolean) && Array.from({ length: BIG }, (_, x) => solid(x, LIP_Y + LIP_H - 1)).some((v) => !v), 'the grass over a cliff\'s edge hangs unevenly from a closed top');
}
{	// bare earth keeps off everything that plays differently
	const r = makeRoom(60, 60, 0); r.mats.set(idx(r, 20, 20), 'mud'); r.water.set(idx(r, 30, 30), 0.5); for (let z = 40; z < 50; z++) for (let x = 40; x < 50; x++) setCell(r, x, z, 2);
	const e = earthPoints(r), W = r.w + 1; let n = 0, bad = 0;
	for (let z = 0; z <= r.h; z++) for (let x = 0; x <= r.w; x++) if (e[z * W + x]) { n++; if (x === 0 || z === 0 || x === r.w || z === r.h) { bad++; continue; } const four = [idx(r, x - 1, z - 1), idx(r, x, z - 1), idx(r, x - 1, z), idx(r, x, z)]; if (four.some((i) => r.mats.has(i) || r.water.has(i) || r.cells[i] !== r.cells[four[0]])) bad++; }
	A(n > 200 && n < 61 * 61 * 0.6, `some of an open field is bare earth, most of it grass (${n} of ${61 * 61} points)`);
	A(bad === 0, 'never on mud, in a pool, over a step or at the map\'s edge', bad);
}

// ---------- the page
const server = await guestServer(PORT);
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 240000, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
try {
	for (const [name, q] of [['expedition', 'exp=7&map=viridian'], ['crater', 'dive=7&route=crater&floor=1']]) {
		const page = await browser.newPage(), errors = []; await page.setViewport({ width: 900, height: 560 });
		page.on('pageerror', (e) => errors.push(e.message));
		page.on('console', (m) => { if (/THREE|WebGL.*(error|invalid)/i.test(m.text()) && m.type() === 'error') errors.push(m.text().slice(0, 200)); });
		await page.goto(`http://localhost:${PORT}/micasurvivor/m3d/?${q}&dex=6&moves=ember:3&weather=0&ability=0`, { waitUntil: 'domcontentloaded' });
		A(await waitFor(() => page.evaluate(() => !!(window.__m3d && window.__m3d.ready)), 40000), `${name}: boots`);
		await sleep(1500);
		const g = await page.evaluate(() => window.__m3d.ground && window.__m3d.ground());
		A(g && g.textured && g.sheet[0] === s.w && g.tris > 1000, `${name}: the floor and its cliffs are drawn with the sheet`, g);
		A(g && (name === 'crater' ? g.over === 0 : g.over > 100), name === 'crater' ? 'crater: no grass and no earth patches on basalt' : 'expedition: patches of earth, and grass over the edges', g);
		A(errors.length === 0, `${name}: no errors`, errors);
		if (process.env.SHOTS) await page.screenshot({ path: path.join(process.env.SHOTS, `ground_${name}.png`) });
		await page.close();
	}
} finally { await browser.close(); server.close(); }
c.done();
