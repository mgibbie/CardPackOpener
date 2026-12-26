// Pokespire, G8: THE LOOKS ARE PINNED (Plans/POKESPIRE_GRAPHICS_PLAN.md: "screenshot comparisons in the tests so a
// later change cannot quietly break a look"; owner, 2026-12-14: "Start building G8").
// Everything the graphics stages draw is made by rule from a seed, so a look can be pinned without a screenshot (which
// differs from one machine's fonts to the next): each look is drawn here, in node, and its fingerprint compared with
// the one kept in overworld/tests/pokespire_looks.json.
//   - the pictures of 30 cards (2 frames each), every land's battle scene (by day, at night, and a Gym's), every
//     land's map, every move figure's marks and heads, the 18 types' bits, the light of every hour and weather;
//   - every art file the tools made: the trainers' faces, frames and portraits, and the icons.
// A look that changed FAILS, by name. If the change was meant:  node overworld/tests/pokespire_looks_test.mjs --update
// and say in the PR which looks changed and why.
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const KEPT = path.join(HERE, 'pokespire_looks.json');
const UPDATE = process.argv.includes('--update');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const sha = (s) => crypto.createHash('sha1').update(s).digest('hex').slice(0, 16);

const X = await import('../../pokespire/js/cardpix.js');
const F = await import('../../pokespire/js/figures.js');
const P = await import('../../pokespire/js/particles.js');
const S = await import('../../pokespire/js/scenery.js');
const M = await import('../../pokespire/js/mapscene.js');
const Q = await import('../../pokespire/js/quality.js');
const { CARD } = await import('../../pokespire/js/combat.js');

/** A context that keeps what was painted, in order: the fingerprint of a picture is the fingerprint of how it is painted. */
const rec = () => { const ops = []; let col = '', al = 1; return { ops, fillRect(x, y, w, h) { ops.push(x + ',' + y + ',' + w + ',' + h + ',' + col + ',' + al); }, set fillStyle(v) { col = v; }, set globalAlpha(v) { al = Math.round(v * 100) / 100; } }; };

const looks = {};
// ---- cards: 30 of them, two frames each (the first cards by id of each type, so every motif is among them)
{
	const byType = new Map();
	for (const c of [...CARD.values()].filter((c) => !c.up && c.set !== 'spire').sort((a, b) => (a.id < b.id ? -1 : 1))) { if (!byType.has(c.type)) byType.set(c.type, []); if (byType.get(c.type).length < 2) byType.get(c.type).push(c); }
	const picked = [...byType.values()].flat().slice(0, 30);
	for (const c of picked) for (const f of [0, 2]) { const g = rec(); X.paintCard(g, c, f); looks['card:' + c.id + ':' + f] = sha(g.ops.join(';')); }
}
// ---- battle scenes: every land by day, at night, and (the two rooms) in a Gym's colour
for (const land of S.LANDS) {
	looks['scene:' + land + ':day'] = sha(JSON.stringify(S.sceneOf(land, 'look', 684, 181, {})));
	looks['scene:' + land + ':night'] = sha(JSON.stringify(S.sceneOf(land, 'look', 684, 181, { hour: 'night' })));
}
for (const land of ['arena', 'league']) looks['scene:' + land + ':fire'] = sha(JSON.stringify(S.sceneOf(land, 'look', 684, 181, { tint: '#ee8130' })));
// ---- maps: every land, over one fixed set of nodes
{
	const kinds = ['fight', 'rest', 'shop', 'elite', 'event', 'treasure', 'grass', 'story'], nodes = [];
	for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) nodes.push({ r, c, type: kinds[(r + c) % 8], x: 40 + c * 86, y: 284 - r * 34 });
	nodes.push({ r: 8, c: 0, type: 'gym', x: 170, y: 16 });
	const edges = []; for (let i = 0; i < 28; i++) edges.push([i, i + 4]); for (let i = 28; i < 32; i++) edges.push([i, 32]);
	// (stands: the same things again, one by one, for a map of several lands: nothing more is drawn)
	const drawn = ({ stands, ...m }) => { if (JSON.stringify(stands.flatMap((t) => t.rects)) !== JSON.stringify(m.things)) throw new Error("a map's stands are not its things"); return m; };
	for (const land of S.LANDS) looks['map:' + land] = sha(JSON.stringify(drawn(M.mapSceneOf(land, 'look', 340, 300, nodes, edges, { tint: '#6390f0' }))));
	looks['map:several lands'] = sha(JSON.stringify(M.bandsOf([{ land: 'forest', top: 0 }, { land: 'cave', top: 90 }, { land: 'meadow', top: 200 }], 'look', 340, 300, nodes, edges).map((b) => [b.line, b.end, drawn(b.scene)])));
	looks['road:plain'] = sha(JSON.stringify(M.roadRects({ x: 20, y: 200 }, { x: 120, y: 120 }, false, 1)));
	looks['road:walked'] = sha(JSON.stringify(M.roadRects({ x: 20, y: 200 }, { x: 120, y: 120 }, true, 1)));
}
// ---- the move figures: each mark half way through its life, each head in flight
{
	const cols = ['#111111', '#888888', '#eeeeee'];
	for (const k of Object.keys(F.MARK_LIFE)) { const g = rec(); F.drawMark(g, { kind: k, x: 100, y: 100, age: Math.floor(F.MARK_LIFE[k] / 2), life: F.MARK_LIFE[k], big: 1, dir: 1 }, cols); looks['mark:' + k] = sha(g.ops.join(';')); }
	for (const k of F.HEADS) { const g = rec(); F.drawHead(g, { kind: k, x0: 40, y0: 100, dir: 1, age: 3, big: 1 }, 76, 100, cols); looks['head:' + k] = sha(g.ops.join(';')); }
	looks['signatures'] = sha(JSON.stringify(F.SIGNATURES));
}
// ---- the types' bits, and the light
for (const t of Object.keys(P.KITS)) looks['bits:' + t] = sha(JSON.stringify([P.KITS[t], P.burstOf(t, 2, 'look', 1)]));
looks['light'] = sha(JSON.stringify(['day', 'dusk', 'night', 'dawn'].flatMap((h) => [null, 'rain', 'hail', 'snow', 'sand', 'sun'].map((w) => S.lightOf('forest', h, w)))));
looks['hours'] = sha(JSON.stringify([0, 1, 2, 3, 4, 5, 6, 7].map(S.hourOf)));
looks['quality'] = sha(JSON.stringify(Q.BUDGET));
// ---- every art file the tools made
const folders = { faces: 'pokespire/faces', frames: 'pokespire/frames', portraits: 'pokespire/portraits', icons: 'pokespire/icons' };
for (const [k, dir] of Object.entries(folders)) for (const n of fs.readdirSync(path.join(ROOT, dir)).filter((x) => x.endsWith('.png')).sort()) looks['file:' + k + '/' + n] = sha(fs.readFileSync(path.join(ROOT, dir, n)));

const names = Object.keys(looks).sort();
if (UPDATE) {
	fs.writeFileSync(KEPT, JSON.stringify(Object.fromEntries(names.map((k) => [k, looks[k]])), null, '\t') + '\n');
	console.log(`kept ${names.length} looks in overworld/tests/pokespire_looks.json`);
	process.exit(0);
}

A(fs.existsSync(KEPT), 'the looks are kept (overworld/tests/pokespire_looks.json)');
const kept = fs.existsSync(KEPT) ? JSON.parse(fs.readFileSync(KEPT, 'utf8')) : {};
const group = (k) => k.split(':')[0] + (k.startsWith('file:') ? ':' + k.slice(5).split('/')[0] : '');
const counts = {}; for (const k of names) counts[group(k)] = (counts[group(k)] || 0) + 1;
A(counts.card === 60 && counts.scene === 40 && counts.map === 20 && counts.mark === 27 && counts.head === 15 && counts.bits === 18 && counts['file:faces'] === 107 && counts['file:frames'] === 77 && counts['file:portraits'] === 77 && counts['file:icons'] === 311, 'what is pinned: 60 card pictures, 40 battle scenes, 20 maps, 42 move figures, 18 types\' bits, and 572 art files', counts);
const changed = names.filter((k) => kept[k] && kept[k] !== looks[k]), fresh = names.filter((k) => !kept[k]), gone = Object.keys(kept).filter((k) => !(k in looks));
const tell = (list) => { const by = {}; for (const k of list) (by[group(k)] = by[group(k)] || []).push(k.replace(/^[a-z]+:/, '')); return Object.entries(by).map(([g, v]) => `${g}: ${v.slice(0, 6).join(', ')}${v.length > 6 ? ` (+${v.length - 6} more)` : ''}`).join(' | '); };
const HOW = ' If this was meant, run: node overworld/tests/pokespire_looks_test.mjs --update (and say in the PR which looks changed and why).';
A(changed.length === 0, 'no look has changed' + (changed.length ? ': ' + changed.length + ' did.' + HOW : ''), changed.length ? tell(changed) : null);
A(fresh.length === 0, 'every look drawn is one that is kept' + (fresh.length ? ': ' + fresh.length + ' are new.' + HOW : ''), fresh.length ? tell(fresh) : null);
A(gone.length === 0, 'and every look kept is still drawn' + (gone.length ? ': ' + gone.length + ' are gone.' + HOW : ''), gone.length ? tell(gone) : null);
// (the pin itself works: one pixel of one picture moved is seen)
{
	const c = [...CARD.values()].filter((c) => !c.up && c.set !== 'spire').sort((a, b) => (a.id < b.id ? -1 : 1))[0], g1 = rec(), g2 = rec();
	X.paintCard(g1, c, 0); X.paintCard(g2, c, 0);
	const same = sha(g1.ops.join(';')) === sha(g2.ops.join(';'));
	g2.ops[5] = g2.ops[5].replace(/^(-?\d+)/, (m) => String(+m + 1));
	A(same && sha(g1.ops.join(';')) !== sha(g2.ops.join(';')) && sha(JSON.stringify(S.sceneOf('forest', 'look', 684, 181, {}))) !== sha(JSON.stringify(S.sceneOf('forest', 'look2', 684, 181, {}))), 'a picture drawn twice has one fingerprint, and one rectangle moved by one pixel has another');
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
