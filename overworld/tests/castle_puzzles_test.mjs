// castle_puzzles_test.mjs — the battlefields of RANSEI's castles (castle_puzzles.js), walked every way there is over the real
// layouts: each can be won, none can be won by only walking up to the door, and none leaves you where you can neither win nor leave.
import { PUZZLES, puzzleFor, stands, SPECTRA, NIXTORM, FONTAINE, DRAGNOR, dragnorLights } from '../castle_puzzles.js';
import { field, explore, won, shortest, traps } from './lib/castle_solver.mjs';

let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
const names = Object.keys(PUZZLES).map(k => k.slice(6, -12));
ok(names.length === 16, `sixteen castles have a puzzle (${names.length})`);
for (const m of [undefined, null, '', 'PewterCity_Gym', 'RanseiAuroraCastle_Field', 'constructor', '__proto__']) ok(puzzleFor(m) === null, `no puzzle on ${m}`);

// (the fewest moves that win: a change here means the puzzle became another one)
const LEAST = { Ignis: 60, Greenleaf: 40, Fontaine: 25, Violight: 60, Chrysalia: 30, Pugilis: 30, Terrera: 60, Illusio: 30, Cragspur: 60, Yaksha: 20, Viperia: 50, Avia: 35, Valora: 40, Spectra: 40, Nixtorm: 10, Dragnor: 25 };
for (const k of names) {
	const p = PUZZLES[`Ransei${k}Castle_Field`], f = field(k), win = won(p, f), opts = {};
	if (k === 'Yaksha') opts.key = s => [s.what, s.open];   // (the lanterns only light the hall)
	if (k === 'Spectra') {                                   // (four statues anywhere: too many states to see them all)
		const near = n => {
			const left = SPECTRA.flames.filter((_, i) => !((n.s.got >> i) & 1)), far = ([x, y]) => Math.abs(x - n.x) + Math.abs(y - n.y);
			return left.length * 24 + (left.length ? Math.min(...left.map(far)) : far(f.goal));
		};
		Object.assign(opts, { until: win, limit: 50000, rank: n => n.deep + 2 * near(n) });
	}
	const r = explore(p, f, opts), way = shortest(r, win);
	ok(way, `${k}: the lord's door can be reached`);
	ok(way?.length >= LEAST[k], `${k}: and not at once (${way?.length} moves)`);
	ok(!r.faults.length, `${k}: you are never set down where you cannot stand: ${r.faults[0]}`);
	if (k !== 'Spectra') { ok(!r.full, `${k}: every state was seen`); const t = traps(r, f, win); ok(!t.length, `${k}: no trap (${t.length}, such as ${t[0]?.x},${t[0]?.y} ${JSON.stringify(t[0]?.s)})`); }
	if (k !== 'Nixtorm') ok(!shortest(explore(p, f, { still: true }), win), `${k}: nobody just walks up to the door`);
	const s = p.start();
	ok(JSON.stringify(JSON.parse(JSON.stringify(s))) === JSON.stringify(s) && p.start() !== s, `${k}: the state can be saved`);
	ok(!f.ways.some(([x, y]) => stands(p, s, x, y)) && !p.done(s) || !p.gate, `${k}: the way in is clear`);
	for (const n of [r.nodes[0], r.nodes[r.nodes.length >> 1], r.nodes.at(-1)]) ok(p.pieces(n.s).every(q => q.p && Number.isInteger(q.x) && Number.isInteger(q.y)), `${k}: its pieces have places`);
}

// SPECTRA: shut in by statues you can still walk into one, and that takes you out
{
	const p = PUZZLES.RanseiSpectraCastle_Field, s = p.start(); s.got = 3;
	ok(p.bump(s).some(e => e.to) && !s.got && s.at[0][0] === SPECTRA.statues[0][0], 'a statue you walk into takes you to the gate, and the flames are lost');
}
// NIXTORM: no way round the ice
{
	const p = PUZZLES.RanseiNixtormCastle_Field, f = field('Nixtorm'), dry = { ...f, open: (x, y) => f.open(x, y) && !f.ice(x, y) };
	ok(!shortest(explore(p, dry), won(p, f)) && NIXTORM.shut.length === 4, 'NIXTORM: the snow at the lake\'s sides does not lead round it');
}
// FONTAINE: a bare bed lets you in, and not out on the far side
{
	const p = PUZZLES.RanseiFontaineCastle_Field;
	ok(p.refuse({ open: 3 }, [FONTAINE.gap, 11], [FONTAINE.gap, 10]) && !p.refuse({ open: 1 }, [FONTAINE.gap, 11], [FONTAINE.gap, 10]), 'the far bank is too high when the river is gone');
	ok(!p.refuse({ open: 3 }, [8, 14], [8, 15]), 'the near bank is not');
}
// DRAGNOR: a POKéMON that shrugs off a colour makes it safe; white never hurts
{
	const p = PUZZLES.RanseiDragnorCastle_Field, free = () => true;
	let hurt = 0, safe = 0, white = 0;
	for (const [y0] of DRAGNOR.bands) for (let y = y0; y < y0 + 4; y++) for (let x = 1; x < 19; x++) for (let t = 0; t < 4; t++) {
		const c = { x, y, dir: 'up', free, resists: () => false };
		if (p.step({ t }, c).length) hurt++;
		if (p.step({ t }, { ...c, resists: () => true }).length) safe++;
		const l = dragnorLights((t + 1) % 4, x, y);
		if (l.length && l.every(k => k === 'white') && p.step({ t }, c).length) white++;
	}
	ok(hurt > 0 && !safe && !white, `the lights strike (${hurt}), but not whoever resists them (${safe}), and white never (${white})`);
}
console.log(`castle puzzles: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
