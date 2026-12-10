// tools/rainbowpets_splats.mjs — draws the paint-splat shapes of Rainbow Pets' own look (rainbowpets/art/ui/splat<N>.svg).
// Each is one black shape on nothing: the page uses it as a CSS mask and gives it a color (css/studio.css).
// The same seeds draw the same splats, so running it again changes nothing:  node tools/rainbowpets_splats.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'rainbowpets', 'art', 'ui');
const rng = (seed) => { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
const f = (n) => (Math.round(n * 10) / 10).toString();

/** A splat in a 400 x 400 box: a wobbly body with long and short arms, and drops flung past the arms' ends. */
export function splat(seed, { arms = 11, body = 92 } = {}) {
	const r = rng(seed), pts = [], drops = [];
	for (let i = 0; i < arms * 2; i++) {
		const a = (i / (arms * 2)) * Math.PI * 2 + (r() - 0.5) * 0.12;
		const long = i % 2 === 0, reach = long ? body * (1.15 + r() * 0.62) : body * (0.72 + r() * 0.16);
		pts.push([200 + Math.cos(a) * reach, 200 + Math.sin(a) * reach]);
		if (long && r() < 0.62) { const d = reach + 14 + r() * 26, rad = 5 + r() * 9; if (d + rad < 196) drops.push([200 + Math.cos(a) * d, 200 + Math.sin(a) * d, rad]); }
	}
	const n = pts.length, mid = (i) => [(pts[i][0] + pts[(i + 1) % n][0]) / 2, (pts[i][1] + pts[(i + 1) % n][1]) / 2];
	const m0 = mid(n - 1);
	let d = `M${f(m0[0])} ${f(m0[1])}`;
	for (let i = 0; i < n; i++) { const m = mid(i); d += `Q${f(pts[i][0])} ${f(pts[i][1])} ${f(m[0])} ${f(m[1])}`; }
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><path d="${d}Z"/>${drops.map(([x, y, q]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(q)}"/>`).join('')}</svg>\n`;
}
/** A brush stroke in a 400 x 120 box: a long blot with ragged ends (behind a heading, a banner). */
export function stroke(seed) {
	const r = rng(seed), top = [], bot = [];
	for (let i = 0; i <= 10; i++) { const x = 14 + i * 37.2; top.push([x, 24 + r() * 14 + (i === 0 || i === 10 ? 18 : 0)]); bot.push([x, 96 - r() * 14 - (i === 0 || i === 10 ? 18 : 0)]); }
	const ring = [...top, ...bot.reverse()], n = ring.length, mid = (i) => [(ring[i][0] + ring[(i + 1) % n][0]) / 2, (ring[i][1] + ring[(i + 1) % n][1]) / 2];
	const m0 = mid(n - 1);
	let d = `M${f(m0[0])} ${f(m0[1])}`;
	for (let i = 0; i < n; i++) { const m = mid(i); d += `Q${f(ring[i][0])} ${f(ring[i][1])} ${f(m[0])} ${f(m[1])}`; }
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 120" preserveAspectRatio="none"><path d="${d}Z"/></svg>\n`;
}
export const FILES = { 'splat1.svg': () => splat(11), 'splat2.svg': () => splat(2026, { arms: 9, body: 98 }), 'splat3.svg': () => splat(77, { arms: 13, body: 86 }), 'stroke1.svg': () => stroke(5), 'stroke2.svg': () => stroke(31) };

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	fs.mkdirSync(OUT, { recursive: true });
	for (const [name, make] of Object.entries(FILES)) { fs.writeFileSync(path.join(OUT, name), make()); console.log('wrote', name); }
}
