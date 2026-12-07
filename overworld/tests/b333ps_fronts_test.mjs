// b333ps_fronts_test.mjs — b333ps simulator: what each restaurant's building looks like (b333ps/js/fronts.js has the
// forms; brands.js says which place has which). Owner, 2026-12-07: "make the restaurants actually look like the places
// they are supposed to be". Node only: the forms are drawn into a kit that counts what it is handed.
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const imp = (f) => import(pathToFileURL(path.resolve(HERE, '../..', f)).href);
const FR = await imp('b333ps/js/fronts.js'), BR = await imp('b333ps/js/brands.js');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify, HEX = /^#[0-9a-f]{6}$/;
const all = [...BR.CHAINS, ...Object.values(BR.LOCAL).flat()];

// a kit that keeps what is drawn: every corner, and the colour it was drawn in
function kitOf() {
	const pts = [], cols = new Set(); let now = '';
	const col = { set(c) { now = c; cols.add(c); } }, put = (...ps) => { for (const p of ps) pts.push([...p, now]); };
	const box = (cx, cy, cz, yaw, sx, sy, sz) => { for (const dx of [-1, 1]) for (const dy of [-1, 1]) for (const dz of [-1, 1]) { const x = dx * sx / 2, z = dz * sz / 2; put([cx + x * Math.cos(yaw) + z * Math.sin(yaw), cy + dy * sy / 2, cz - x * Math.sin(yaw) + z * Math.cos(yaw)]); } };
	return { kit: { col, box, quad: (a, b, c, d) => put(a, b, c, d), tri: (a, b, c) => put(a, b, c), ref() {} }, pts, cols };
}
const B = { x: 40, z: -25, yaw: 0.7, hx: 6, hy: 5, hz: 5, tone: 3, kind: 'shop' };

{
	const bad = all.filter((q) => !q.look || !FR.FORMS.includes(q.look.form) || !HEX.test(q.look.sign || '') || Object.entries(q.look).some(([k, v]) => !['form', 'cupola', 'mark', 'font', 'caps'].includes(k) && v !== '' && ![].concat(v).every((c) => HEX.test(c))));
	A(all.length >= 30 && bad.length === 0, 'every one of the ' + all.length + ' restaurants has a look: a form there is, a name board, and colours that are colours', J(bad.map((q) => q.name)));
	const forms = new Set(all.map((q) => q.look.form)), looks = new Set(all.map((q) => J(q.look)));
	A(FR.FORMS.every((f) => forms.has(f)) && looks.size === all.length, 'all eight forms are used, and no two places look the same', J([[...forms], looks.size]));
}
{
	A(FR.alone({ form: 'mansard' }) && FR.alone({ form: 'diner' }) && !FR.alone({ form: 'front' }) && !FR.alone({ form: 'mill' }) && !FR.alone(null) && FR.heightOf({ form: 'box' }, B) < 5 && FR.heightOf({ form: 'front' }, B) === 10 && FR.heightOf(null, B) === 10, 'a place that stands alone is one storey, whatever the building was; a shopfront in a row keeps the building it is in');
	const plain = FR.signAt(null, B), ok = FR.FORMS.every((f) => { const at = FR.signAt({ form: f }, B), h = FR.heightOf({ form: f }, B); return at.up > 2.6 && at.up < h + 1.5 && Math.abs(at.out) < 0.6; });
	A(plain.up === 3.9 && plain.out === 0.36 && ok, 'the name goes on the front of each, over the window and no higher than its roof line');
	A(J(FR.stripes({ awning: ['#111111', '#222222'] })) === J(['#111111', '#222222']) && J(FR.stripes({ awning: '#333333' })) === J(['#333333']) && FR.stripes({ awning: '' }).length === 0 && FR.stripes(null).length === 0, 'an awning is one colour, stripes of several, or not there');
}
{
	// each form, drawn: it adds something, all of it on the building's own plot, in its own colours
	let ok = true, shown = '';
	for (const f of FR.FORMS) {
		const look = { form: f, wall: '#aa0001', trim: '#aa0002', roof: '#aa0003', stripe: '#aa0004', blade: '#aa0005', body: '#aa0006', shutters: '#aa0007', cupola: true }, h = FR.heightOf(look, B), { kit, pts, cols } = kitOf();
		FR.dress(kit, B, look, h);
		const c = Math.cos(B.yaw), s = Math.sin(B.yaw), far = pts.filter(([x, y, z]) => { const dx = x - B.x, dz = z - B.z, lx = dx * c - dz * s, lz = dx * s + dz * c; return !(Math.abs(lx) <= B.hx + 1 && Math.abs(lz) <= B.hz + 1 && y >= -0.01 && y <= h + 7) || ![x, y, z].every(Number.isFinite); });
		if (pts.length < 24 || far.length || !cols.has('#aa0002') && f !== 'mission' || cols.size < 3) { ok = false; shown += J([f, pts.length, far.slice(0, 2), [...cols]]); }
	}
	A(ok, 'each form draws its roof, front and trimmings on its own plot (no further than a metre past its walls), in the place\'s colours', shown);
	const a = kitOf(), b = kitOf(); FR.dress(a.kit, B, { form: 'gable', wall: '#aa0001' }, 4); FR.dress(b.kit, B, { form: 'gable', wall: '#aa0001', cupola: true }, 4);
	const t = kitOf(), u = kitOf(); FR.dress(t.kit, B, { form: 'box', trim: '#aa0002' }, 4.1); FR.dress(u.kit, B, { form: 'tower', trim: '#aa0002', blade: '#aa0005' }, 4.1);
	A(b.pts.length > a.pts.length && Math.max(...b.pts.map((p) => p[1])) > Math.max(...a.pts.map((p) => p[1])) && u.cols.has('#aa0005') && !t.cols.has('#aa0005') && Math.max(...u.pts.map((p) => p[1])) > Math.max(...t.pts.map((p) => p[1])) + 1, 'a cupola stands on the ridge, and a tower\'s blade stands over its roof');
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
