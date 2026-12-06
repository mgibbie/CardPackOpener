// b333ps_grow_test.mjs — b333ps simulator, stage 13: growing at home (b333ps/js/grow.js), and that a save keeps the
// pots (day.js). Node only.
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const imp = (f) => import(pathToFileURL(path.resolve(HERE, '../..', f)).href);
const G = await imp('b333ps/js/grow.js'), IV = await imp('b333ps/js/inventory.js'), DY = await imp('b333ps/js/day.js');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify, K = G.GROW, S = IV.INV.SLOTS;
const kitOf = (...list) => list.reduce((h, [id, n]) => IV.add(h, S, id, n).hold, []);

{
	// from an empty pot to a harvest, watered when it asks
	const g = G.freshGrow(); let hold = kitOf(['soil', 1], ['seed:ogkush', 1], ['can', 1]);
	A(g.pots === 2 && g.beds.length === 2 && g.beds.every((b) => b === null) && G.look(g.beds[0]).stage === 'empty', 'a new grow room has two empty pots');
	const early = G.act(g, hold, S, 'plant', 0, 'ogkush'), noPot = G.act(g, hold, S, 'fill', 5);
	A(!early.ok && early.why === 'It wants soil first' && !noPot.ok && g.beds[0] === null, 'a seed wants soil first, and there is no pot 6');
	let r = G.act(g, hold, S, 'fill', 0); hold = r.hold; const filled = r.ok && G.look(g.beds[0]).stage === 'soil' && IV.count(hold, 'soil') === 0;
	r = G.act(g, hold, S, 'plant', 0, 'ogkush'); hold = r.hold; const planted = r.ok && r.said === 'Planted: OG Kush' && IV.count(hold, 'seed:ogkush') === 0 && G.look(g.beds[0]).stage === 'growing';
	A(filled && planted && !G.act(g, hold, S, 'fill', 0).ok && !G.act(g, hold, S, 'plant', 0, 'ogkush').ok, 'soil in the pot, a seed in the soil: each is used up, and neither goes in twice');
	G.tick(g, 600);
	A(g.beds[0].g === 0 && g.beds[0].dry === 600 && G.look(g.beds[0]).thirsty, 'unwatered, it does not grow, and it is dry');
	r = G.act(g, hold, S, 'water', 0); const wet = r.ok && g.beds[0].wet === K.WATER && IV.count(r.hold, 'can') === 1 && !G.act(g, hold, S, 'water', 0).ok;
	G.tick(g, 1000);
	A(wet && g.beds[0].g === 1000 && g.beds[0].wet === K.WATER - 1000 && g.beds[0].dry === 600 && !G.look(g.beds[0]).thirsty, 'watered (the can is kept), it grows a tick for a tick and drinks as it goes');
	let waters = 1; for (let t = 0; t < K.RIPE * 2 && G.look(g.beds[0]).stage !== 'ripe'; t += 60) { G.tick(g, 60); if (G.look(g.beds[0]).thirsty) { G.act(g, hold, S, 'water', 0); waters++; } }
	const v = G.look(g.beds[0]);
	A(v.stage === 'ripe' && v.pct === 100 && waters === 3 && v.quality === K.BEST && g.beds[0].dry < K.DRY, 'watered each time it asks, it is ripe after ' + waters + ' waterings and comes to "Good"', J([v, waters]));
	G.tick(g, 99999);
	A(G.look(g.beds[0]).quality === K.BEST && !G.look(g.beds[0]).thirsty, 'a ripe plant waits to be cut: it asks for nothing and loses nothing');
	const notYet = G.act(G.readGrow({ pots: 1, beds: [{ strain: 'ogkush', g: 5, wet: 9, dry: 0 }] }), hold, S, 'harvest', 0);
	r = G.act(g, hold, S, 'harvest', 0);
	A(!notYet.ok && r.ok && r.said === 'Harvested: 4 of OG Kush (Good)' && IV.count(r.hold, 'bud:ogkush:2') === K.YIELD && g.beds[0] === null, 'cut when ripe (not before): four bags\' worth of buds, and the pot is empty again', r.said);
	hold = r.hold;
	// packing
	const none = G.pack(hold, S, 'bud:ogkush:2', 'baggie'); hold = IV.add(hold, S, 'baggie', 10).hold;
	const one = G.pack(hold, S, 'bud:ogkush:2', 'baggie'), jarShort = G.pack(IV.add(hold, S, 'jar', 1).hold, S, 'bud:ogkush:2', 'jar');
	A(!none.ok && none.why === 'You have no baggies' && one.ok && IV.count(one.hold, 'bag:ogkush:2') === 1 && IV.count(one.hold, 'bud:ogkush:2') === 3 && IV.count(one.hold, 'baggie') === 9 && !jarShort.ok && jarShort.why === 'A jar takes 5', 'a baggie takes one bud\'s worth and is used up; a jar wants five');
	const five = IV.add(IV.add([], S, 'bud:gdp:3', 5).hold, S, 'jar', 2).hold, jar = G.pack(five, S, 'bud:gdp:3', 'jar');
	A(jar.ok && J(jar.hold) === J([{ id: 'jar', n: 1 }, { id: 'jar:gdp:3', n: 1 }]) && jar.said === 'Packed: Granddaddy Purple, a jar (Top)' && !G.pack(five, S, 'soil', 'jar').ok && !G.pack(five, S, 'bud:gdp:3', 'crate').ok, 'five into a jar: one jar of it, at its quality');
	const tight = IV.add(Array.from({ length: 7 }, () => ({ id: 'can', n: 1 })), S, 'bud:gdp:3', 2).hold, noRoom = G.pack(IV.add(tight, S, 'baggie', 1).hold, S, 'bud:gdp:3', 'baggie');
	A(tight.length === 8 && !noRoom.ok, 'with no room for the bag (and no baggies to hand), nothing is packed', J(noRoom.why));
}
{
	// left dry, it loses quality, not its life
	const g = G.readGrow({ pots: 1, beds: [{ strain: 'quahog', g: 100, wet: 0, dry: 0 }] });
	G.tick(g, K.DRY - 1); const q0 = G.look(g.beds[0]).quality; G.tick(g, 1); const q1 = G.look(g.beds[0]).quality; G.tick(g, K.DRY * 10);
	A(q0 === 2 && q1 === 1 && G.look(g.beds[0]).quality === 0 && g.beds[0].g === 100 && G.look(g.beds[0]).stage === 'growing', 'each two minutes dry costs a step of quality, down to "Poor"; it never dies');
	// the night: a watered plant grows on, a dry one does not
	const n = G.readGrow({ pots: 3, beds: [{ strain: 'ogkush', g: 0, wet: K.WATER, dry: 0 }, { strain: 'ogkush', g: 0, wet: 0, dry: 0 }, { strain: 'ogkush', g: K.RIPE - 10, wet: K.WATER, dry: 0 }] });
	G.night(n);
	A(n.beds[0].g === Math.round(K.RIPE * K.NIGHT) && n.beds[0].wet === K.WATER - n.beds[0].g && n.beds[1].g === 0 && n.beds[1].dry === 0 && n.beds[2].g === K.RIPE, 'overnight a watered plant grows three tenths of the way (and drinks for it); a dry one waits; none grows past ripe');
	// pots: bought, set up, eight at most; thrown out
	const g2 = G.freshGrow(); let hold = kitOf(['pot', 4]); let ups = 0; for (let i = 0; i < 9; i++) { const r = G.act(g2, hold, S, 'setup'); if (r.ok) { hold = r.hold; ups++; } }
	const g3 = G.readGrow({ pots: 8, beds: [] });
	A(ups === 4 && g2.pots === 6 && g2.beds.length === 6 && IV.count(hold, 'pot') === 0 && !G.act(g3, kitOf(['pot', 1]), S, 'setup').ok, 'a pot from the backpack is one more pot at home, up to eight');
	const g4 = G.readGrow({ pots: 1, beds: [{ strain: 'gdp', g: 50, wet: 5, dry: 0 }] }), out = G.act(g4, [], S, 'pull', 0);
	A(out.ok && g4.beds[0] === null && !G.act(g4, [], S, 'pull', 0).ok && !G.act(g4, [], S, 'dance', 0).ok, 'a plant can be thrown out');
}
{
	// what is read back is cleaned
	const g = G.readGrow({ pots: 99, beds: [{ strain: 'nope', g: 5 }, { strain: 'ogkush', g: 1e12, wet: -4, dry: 'x' }, 'x', null, { strain: 'gdp', g: 10.7, wet: 1e12, dry: 1e12 }] });
	A(g.pots === 8 && g.beds.length === 8 && J(g.beds[0]) === J({ strain: '', g: 0, wet: 0, dry: 0 }) && g.beds[1].g === K.RIPE && g.beds[1].wet === 0 && g.beds[1].dry === 0 && g.beds[2] === null && g.beds[3] === null && J(g.beds[4]) === J({ strain: 'gdp', g: 10, wet: K.WATER, dry: K.DRY * 4 }) && J(G.readGrow('x')) === J(G.freshGrow()) && J(G.readGrow([])) === J(G.freshGrow()), 'a grow read back is cleaned: eight pots at most, real strains, numbers in their range', J(g));
	// the save
	const old = { v: 1, day: 3, cash: 12.5, xp: 40, delivered: 6, stars: [5], owned: ['hatch'], ride: 'hatch', gear: [] }, read = DY.readSave(old);
	A(read && J(read.grow) === J(G.freshGrow()) && J(DY.freshSave().grow) === J(G.freshGrow()), 'a save from before the grow room has two empty pots');
	const live = { pots: 3, beds: [{ strain: 'ogkush', g: 700, wet: 20, dry: 3 }, null, null] }, sum = { total: 0, xp: 0, orders: 0 };
	const kept = DY.sleep(read, sum, [], {}, { inv: [], boot: [], grow: live }), same = DY.sleep({ ...read, grow: live }, sum, [], {});
	A(J(kept.grow) === J(live) && J(same.grow) === J(live) && J(DY.loadSave(J(kept)).grow) === J(live) && J(read.grow) === J(G.freshGrow()), 'sleeping saves the pots as they are, and a save keeps them', J(kept.grow));
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
