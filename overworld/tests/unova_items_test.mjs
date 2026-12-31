// unova_items_test.mjs — UNOVA's items (overworld/bag.js) and the CREDITS page (overworld/ow_credits.js).
//   * every item UNOVA hands over or sells is in the bag's table, in the right pocket, at a price a counter can ask
//   * the disc items teach moves that exist; an HM is never used up
//   * the two evolution items evolve what they should, and leave the evolutions already there alone
//   * its held items do something in a real battle, each with the item off, then on
//   * its two fossils can be revived
//   * the credits name everyone Plans/ART_CREDITS.md names, fit their page, and turn by key
// No browser: the battle engine runs in node, its data read from overworld/data.
//   node overworld/tests/unova_items_test.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const D = path.join(ROOT, 'overworld/data');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '\n      ' + String(typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 800) : '')); } };
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
// the engine fetches 'data/...'; here that is a file (a missing one answers 404, as the server would)
globalThis.fetch = async url => { const f = path.join(D, String(url).replace(/^data\//, '')); return fs.existsSync(f) ? new Response(fs.readFileSync(f)) : new Response('', { status: 404 }); };

const Bag = await import('../bag.js');
const { Battle, buildMon } = await import('../battle.js');
const { pickEvo } = await import('../regional_forms.js');
const I = Bag.ITEMS;

// ===== 1. the table =====
const POCKET = {
	key: ['boardingpass', 'memberscard', 'datadisk', 'coverfossil', 'plumefossil'],
	cure: ['casteliacone'], stone: ['shellstone', 'magicribbon'], xitem: ['xspdef'],
	held: ['damprock', 'heatrock', 'smoothrock', 'icyrock', 'airballoon', 'zoomlens', 'metalpowder', 'miracleberry', 'bigroot'],
	hm: ['hmcut', 'hmfly', 'hmsurf', 'hmstrength', 'hmwaterfall'],
	tm: ['tmreflect', 'tmlightscreen', 'tmbulldoze', 'tmblizzard', 'tmthunder', 'tmfireblast', 'tmhyperbeam', 'tmvenoshock', 'tmdoubleteam', 'tmlowsweep', 'tmshadowclaw', 'tmdragontail'],
};
const wrong = Object.entries(POCKET).flatMap(([kind, ids]) => ids.filter(id => I[id]?.kind !== kind || !I[id].name));
A(!wrong.length, `${Object.values(POCKET).flat().length} items are in the table, each in its pocket`, wrong);
const free = ['key', 'hm'], priced = Object.entries(POCKET).flatMap(([kind, ids]) => ids.filter(id => free.includes(kind) ? I[id].price !== 0 : !(I[id].price > 0)));
A(!priced.length, 'what a shop sells has a price; key items and HMs cannot be bought or sold', priced);
const names = Object.values(I).map(i => i.name), twice = [...new Set(names.filter((n, i) => names.indexOf(n) !== i))];
A(!Object.values(POCKET).flat().some(id => twice.includes(I[id].name)), 'no new item shares a name with another', twice);

// ===== 2. a battle to put them in =====
const B = new Battle();
await B.init();
const moves = B.data.moves, species = B.data.species;
const discs = [...POCKET.tm, ...POCKET.hm].filter(id => !moves[id.slice(2)]);
A(!discs.length, 'every disc teaches a move that exists', discs);

const mk = (id, item) => { const m = buildMon(id, 50, B.data); m.nature = 'hardy'; m.ability = null; m.shiny = false; m.heldItem = item || null; m.stats = { hp: 200, atk: 100, def: 100, spa: 100, spd: 100, spe: 100 }; m.maxHP = m.curHP = 200; m.moves = [{ id: 'tackle', name: 'TACKLE', pp: 35, maxPp: 35 }]; return m; };
let said = [];
// the fight itself, without its pictures: two mons on the field, and every queued line run
async function field(me, foe) {
	B.active = null;
	globalThis.Image = class { set src(_) { setTimeout(() => this.onerror && this.onerror(new Error('no pictures here')), 0); } };
	B._loadSprite = null;
	const party = [me];
	await B.startTrainer(party, [foe], { displayName: 'TEST', name: 'TEST', reward: 0 }, () => {});
	run();
	said = [];
	return B.active;
}
function run() { const q = B.active.queue; let n = 0; while (q.length && n++ < 500) { const e = q.shift(); if (e.anim) { e.anim.done?.(); continue; } if (e.ifAlive && e.ifAlive.curHP <= 0) continue; if (e.when && !e.when()) continue; if (e.text) said.push(e.text); e.fn?.(); } }
const use = (id, user = B.active.me, target = B.active.foe) => { const a = B.active, mine = user === a.me; B.useMove(user, mine ? a.meBoosts : a.foeBoosts, target, mine ? a.foeBoosts : a.meBoosts, { id, name: moves[id].name, pp: 10, maxPp: 10 }, !mine); run(); };
const rnd = Math.random, fixed = v => { Math.random = () => v; };

fixed(0.5);
for (const [item, move, kind] of [['damprock', 'raindance', 'rain'], ['heatrock', 'sunnyday', 'sun'], ['smoothrock', 'sandstorm', 'sand'], ['icyrock', 'hail', 'hail']]) {
	const turns = [];
	for (const it of [null, item, item === 'damprock' ? 'heatrock' : 'damprock']) { const a = await field(mk('rattata', it), mk('rattata')); use(move); turns.push(a.weather?.kind === kind ? a.weather.turns : 'none'); }
	A(turns.join() === '5,8,5', `${I[item].name}: ${kind} lasts 8 turns, and only its own weather`, turns);
}
{
	let a = await field(mk('rattata'), mk('rattata', 'airballoon'));
	use('earthquake');
	A(a.foe.curHP === 200 && a.foe.heldItem === 'airballoon', 'AIR BALLOON: a GROUND move does nothing', [a.foe.curHP, a.foe.heldItem]);
	a.foeHazards.spikes = 3; B.applyHazards(a.foe, 'foe'); run();
	A(a.foe.curHP === 200, 'AIR BALLOON: nor do SPIKES', a.foe.curHP);
	use('tackle');
	A(a.foe.curHP < 200 && !a.foe.heldItem, 'AIR BALLOON: any other hit pops it', [a.foe.curHP, a.foe.heldItem]);
	const hp = a.foe.curHP; use('earthquake');
	A(a.foe.curHP < hp, 'AIR BALLOON: and then GROUND moves land', [hp, a.foe.curHP]);
}
{
	// THUNDER hits 70 in 100: at a roll of 0.75 the lens (x1.2, 84) lands it, on a target that has already moved
	const hit = async (item, moved) => { fixed(0.75); const a = await field(mk('rattata', item), mk('rattata')); a.foe.movedThisTurn = moved; use('thunder'); return a.foe.curHP < 200; };
	const r = [await hit(null, true), await hit('zoomlens', true), await hit('zoomlens', false)];
	A(r.join() === 'false,true,false', 'ZOOM LENS: surer, but only when its holder moves second', r);
	fixed(0.5);
}
{
	const heal = async item => { const a = await field(mk('rattata', item), mk('rattata')); a.me.curHP = 50; use('gigadrain'); return [a.me.curHP - 50, 200 - a.foe.curHP]; };
	const [h0, d0] = await heal(null), [h1, d1] = await heal('bigroot');
	A(d0 === d1 && h0 > 0 && h1 === Math.floor(d0 * 0.5 * 1.3), 'BIG ROOT: a draining move heals 1.3 times as much', [h0, h1, d0, d1]);
	const seed = async item => { const a = await field(mk('rattata', item), mk('rattata')); a.me.curHP = 50; a.foe.seeded = true; B.endOfTurn(); run(); return a.me.curHP - 50; };
	const s = [await seed(null), await seed('bigroot')];
	A(s[0] === 25 && s[1] === 32, 'BIG ROOT: so does LEECH SEED', s);
}
{
	const a = await field(mk('ditto', 'metalpowder'), mk('rattata', 'metalpowder'));
	const d = [B.statOf(a.me, a.meBoosts, 'def'), B.statOf(a.me, a.meBoosts, 'spd'), B.statOf(a.foe, a.foeBoosts, 'def')];
	A(d.join() === '150,100,100', 'METAL POWDER: DITTO defends better, nobody else', d);
}
{
	const a = await field(mk('rattata', 'miracleberry'), mk('rattata'));
	a.me.status = 'par'; B.checkBerry(a.me, 'me'); run();
	A(!a.me.status && !a.me.heldItem, 'MIRACLEBERRY: cures its holder and is eaten', [a.me.status, a.me.heldItem]);
}
Math.random = rnd;
B.active = null;

// ===== 3. evolutions and fossils =====
const routes = [['shellstone', 'karrablast', 'escavalier'], ['shellstone', 'shelmet', 'accelgor'], ['magicribbon', 'eevee', 'sylveon']];
const evo = (mon, id) => (B.data.extra[mon]?.evos || []).filter(e => e.type === 'item' && e.param === id).map(e => e.target);
A(routes.every(([it, from, to]) => species[from] && species[to] && evo(from, it).join() === to), 'SHELL STONE and MAGIC RIBBON evolve KARRABLAST, SHELMET and EEVEE', routes.map(([it, from]) => evo(from, it)));
{
	const raw = JSON.parse(fs.readFileSync(path.join(D, 'species_extra.json'), 'utf8'));
	const copy = { species, extra: structuredClone(raw) }; Bag.addItemEvos(copy); Bag.addItemEvos(copy);
	const bad = Object.keys(copy.extra).filter(id => { const was = raw[id]?.evos || [], now = copy.extra[id].evos || []; return JSON.stringify(now.slice(0, was.length)) !== JSON.stringify(was) || now.length - was.length !== routes.filter(r => r[1] === id && !was.some(e => e.param === r[0])).length; });
	A(!bad.length, 'the evolutions already there stay as they were; adding twice adds once', bad);
}
A(pickEvo(mk('eevee'), B.data.extra.eevee.evos, B.data, e => e.type === 'item' && e.param === 'magicribbon', null, { isNight: false })?.target === 'sylveon', 'the bag picks SYLVEON for the ribbon');
const fossils = read('overworld/ow_places.js').match(/export const FOSSIL_MONS = \{([^}]*)\}/)?.[1] || '';
A([['coverfossil', 'tirtouga'], ['plumefossil', 'archen']].every(([f, m]) => species[m] && new RegExp(`${f}: '${m}'`).test(fossils)), 'COVER FOSSIL and PLUME FOSSIL are among the fossils that can be woken', fossils);

// ===== 4. the credits =====
const C = await import('../ow_credits.js');
const flat = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const shown = flat(JSON.stringify(C.CREDITS));
const doc = read('Plans/ART_CREDITS.md').split('\n## ').slice(1);
const promised = doc.flatMap(sec => [...sec.matchAll(/\*\*([^*]+)\*\*/g)].map(m => m[1].replace(/\s+/g, ' ')).concat([...sec.matchAll(/^- [^:\n]+: (.+)$/gm)].flatMap(m => m[1].replace(/ \([^)]*\)/g, '').split(', '))));
const absent = [...new Set(promised)].filter(n => !shown.includes(flat(n).replace(/^the pret/, 'pret')));
A(promised.length > 25 && !absent.length, `every maker Plans/ART_CREDITS.md names is on the page (${new Set(promised).size})`, absent);
for (const per of [0.45, 0.6]) {   // the font's own widths fall between (m6x11plus: about half its size)
	const measure = (s, size) => s.length * size * per, pages = C.creditPages(720, measure);
	const wide = pages.flatMap(p => p.rows).filter(r => !r.role && measure(r.text, 23) > 720 - 56), low = pages.flatMap(p => p.rows).filter(r => r.y > 418);
	A(pages.length >= C.CREDITS.length && !wide.length && !low.length && pages.every(p => p.rows.length), `${pages.length} pages: no line too wide, none under the buttons (letters ${per} wide)`, { wide, low });
	const said2 = pages.flatMap(p => p.rows.map(r => r.text)).join(' ');
	A(C.CREDITS.every(s => s.lines.every(([role, who]) => said2.includes(role) && who.every(n => n.split(' ').every(w => said2.includes(w))))), 'nothing is lost between the pages');
}
A(C.wrapNames(['a'.repeat(6) + ' ' + 'b'.repeat(6), 'c'], 8, s => s.length).join('|') === 'aaaaaa|bbbbbb,|c', 'a name wider than the page breaks between its words', C.wrapNames(['aaaaaa bbbbbb', 'c'], 8, s => s.length));

// keys: from the OPTIONS menu, and from a script (the end of the region's story)
const om = { open: true, mode: 'main', idx: 11 };
C.openCredits(om);
const n = C.creditPages().length;
A(om.mode === 'credits' && om.idx === 0, 'CREDITS opens on its first page');
C.creditsKey(om, 'ArrowLeft'); A(om.idx === 0, 'nothing before the first page');
for (let i = 0; i < n + 3; i++) C.creditsKey(om, 'ArrowRight');
A(om.idx === n - 1 && om.mode === 'credits', 'the arrows stop at the last page');
C.creditsKey(om, 'z', 12); A(om.open && om.mode === 'main' && om.idx === 12, 'Z on the last page goes back to OPTIONS, on its button');
C.openCredits(om); C.creditsKey(om, 'x', 12); A(om.open && om.mode === 'main', 'X goes back from any page');
let done = 0; const shut = { open: false, mode: 'main', idx: 0 };
C.openCredits(shut, () => done++);
for (let i = 0; i < n; i++) C.creditsKey(shut, 'z');
A(!shut.open && shut.mode === 'main' && done === 1, 'opened by a script: Z reads it through, then the game goes on, once', [shut, done]);

// drawn: the tap targets, and a finger's way through (a canvas that only counts)
{
	const ctx = new Proxy({}, { get: (t, k) => k in t ? t[k] : k === 'measureText' ? s => ({ width: s.length * 5 }) : /Gradient/.test(k) ? () => ({ addColorStop() {} }) : () => {}, set: (t, k, v) => { t[k] = v; return true; } });
	const o = { open: true, mode: 'main', idx: 0 }; C.openCredits(o);
	let ui; const bad = [];
	const draw = (W, H) => { ui = []; C.drawCredits(ctx, W, H, o, { chrome: () => { ui = [{ id: 'close' }]; }, ui: () => ui, hover: null }); };
	for (const [W, H] of [[360, 240], [390, 260], [1280, 853]]) for (o.idx = 0; o.idx < n; o.idx++) { draw(W, H); if (ui.slice(1).some(b => b.x < 0 || b.x + b.w > W || b.y + b.h > H)) bad.push([W, o.idx]); }
	A(!bad.length, 'the page buttons are on the screen at phone and desktop widths', bad);
	o.idx = 0; draw(390, 260); const first = ui.map(b => b.id).join();
	o.idx = 1; draw(390, 260); const second = ui.map(b => b.id).join();
	A(first === 'close,crd:next' && second === 'close,crd:prev,crd:next', 'taps: NEXT on the first page, PREVIOUS too on the others', [first, second]);
}
const wired = { 'ow_menustate.js': /id: 'credits'/, 'ow_saves.js': /id === 'credits'/, 'ow_music.js': /creditsKey\(om, k/, 'ow_menus.js': /kind === 'crd'/ };
const loose = Object.entries(wired).filter(([f, re]) => !re.test(read('overworld/' + f))).map(([f]) => f);
A(!loose.length, 'OPTIONS has the CREDITS button: opened, drawn, keyed and tapped', loose);

console.log(`\n${fail ? 'FAIL' : 'PASS'}  ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
