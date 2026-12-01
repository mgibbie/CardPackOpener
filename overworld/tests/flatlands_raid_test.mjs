// flatlands_raid_test.mjs — Flatlands stage 7, part 3: the Raider Warband and the Mercenary (flatlands/js/raid.js;
// Plans/FLATLANDS_PLAN.md section 6, and stage 7's test: "each event triggers and ends"). Node only.
import { E, IT, world, word, run, pick, checker, hashJSON, J, TS } from './flatlands_lib.mjs';

const A = checker(), { RAID, MOBS, M } = E;
const have = (s, k) => IT.count(s.inv, k), says = (s, text) => s.fx.some((e) => e.text.includes(text));
const raiders = (s) => s.mobs.filter((m) => MOBS[m.k].raid && m.hp > 0);
// a long flat field under an open sky; you start in the middle
function field() {
	const rows = []; for (let y = 0; y < 16; y++) rows.push(y < 12 ? (y === 11 ? '.'.repeat(60) + 'E' + '.'.repeat(59) : '.'.repeat(120)) : '#'.repeat(120));
	return E.newGame(1, { world: world(rows), calm: 1 });
}
const kill = (s) => { for (const m of raiders(s)) { m.safe = 0; E.hitMob(s, m, 9999, 1); } };

// ---------------------------------------------------------------- how it begins, in the seed's world
{
	const people = (s, n) => { for (let i = 0; i < n; i++) s.folk.push({ k: ['wayfarer', 'trader', 'herbalist'][i], hx: 5 + i, hy: 5, x: 99 * TS, y: 0, vy: 0, face: 1, hp: 100, safe: 0, away: 1, rest: 0 }); };
	const at9 = (s) => { s.skip += Math.floor(E.DAY * (RAID.HOUR - E.V.START_HOUR) / 24) + 2; };
	const mk = (n, opts) => { const s = E.newGame(1, opts); people(s, n); at9(s); s.hp = s.hpMax = 9999; run(s, '', 62); return s; };
	const three = mk(3), two = mk(2), calm = mk(3, { calm: 1 });
	A(three.raid.st === 1 && raiders(three).length >= 1 && says(three, 'A horn sounds to the') && E.hour(three) === RAID.HOUR, 'three people housed, at ' + RAID.HOUR + ':00 a horn sounds and the first wave comes', J(three.raid));
	A(two.raid.st === 0 && raiders(two).length === 0, 'with two people housed it does not come');
	A(calm.raid.st === 0, 'nor in a calm world');
	const deep = E.newGame(1); people(deep, 3); at9(deep); deep.p.y = (E.WORLD.ASH + 10) * TS; run(deep, '', 62);
	A(deep.raid.st === 0, 'nor while you are underground');
}
// ---------------------------------------------------------------- the waves
{
	const s = field(); s.hp = s.hpMax = 99999;
	A(E.startRaid(s, 1) && s.raid.st === 1 && s.raid.side === 1 && says(s, 'A horn sounds to the east'), 'a horn sounds to the east');
	const w1 = raiders(s);
	A(w1.length === RAID.WAVES[0] && w1.every((m) => m.k === 'raider' && m.x > s.p.x + (RAID.FROM - 1) * TS), 'the first wave: ' + RAID.WAVES[0] + ' raiders, ' + RAID.FROM + ' tiles off to the east');
	const x0 = Math.min(...w1.map((m) => m.x)); run(s, '', 120);
	A(Math.min(...raiders(s).map((m) => m.x)) < x0 - 10 * TS, 'they run at you from that far off');
	A(!E.startRaid(s, -1), 'a raid under way is not begun again');
	// they are not forgotten for being far
	const lone = raiders(s)[0]; s.mobs = [lone]; lone.x = s.p.x + 80 * TS > (s.w - 2) * TS ? (s.w - 3) * TS : s.p.x + 55 * TS; run(s, '', 3);
	A(raiders(s).length === 1, 'a raider is not forgotten for being out of sight, as other creatures are');
	kill(s); run(s, '', 2);
	A(raiders(s).length === 0 && s.raid.wave === 0 && s.raid.st === 1, 'a wave down: a breath before the next');
	run(s, '', RAID.GAP + 2);
	A(s.raid.wave === 1 && raiders(s).length === RAID.WAVES[1] && says(s, 'wave 2 of 3'), 'then the second wave: ' + RAID.WAVES[1] + ' of them');
	kill(s); run(s, '', RAID.GAP + 4);
	const last = raiders(s);
	A(s.raid.wave === 2 && last.length === RAID.WAVES[2] + 1 && last.filter((m) => m.k === 'raidcaptain').length === 1 && says(s, 'their captain'), 'the last wave: ' + RAID.WAVES[2] + ' and their captain');
	A(MOBS.raidcaptain.hp > MOBS.raider.hp * 3 && MOBS.raidcaptain.dmg > MOBS.raider.dmg, 'the captain is three times as hard to bring down, and hits harder');
	// saved in the middle of it
	const b = E.restore(JSON.parse(J(E.snapshot(s))));
	run(s, 'left', 120); run(b, 'left', 120);
	A(b.raid.wave === 2 && hashJSON(E.snapshot(s)) === hashJSON(E.snapshot(b)), 'saved mid-raid, it plays on the same');
	// broken
	const coins0 = have(s, 'coin'); kill(s); run(s, '', 4);
	A(s.raid.st === 2 && s.marks.warband > 0 && E.MARKS.warband.stars === 30 && says(s, 'The warband is broken'), 'all down: the warband is broken, a milestone worth 30 stars, and it is told');
	A(have(s, 'coin') >= coins0 + RAID.COINS && have(s, 'arrow_iron') === 40 && have(s, 'draught') === 3, 'its loot is at your feet: ' + RAID.COINS + ' coins, 40 ironbark arrows, 3 draughts (and what each raider carried)');
	run(s, '', 600);
	A(!E.startRaid(s, 1) && s.raid.st === 2 && raiders(s).length === 0, 'broken once, it does not come again');
	// the Mercenary
	A(E.FOLK.mercenary.when(s) && !E.FOLK.mercenary.when(field()), 'the Mercenary will come looking for a home once it is broken, not before');
	const stock = E.STOCK.filter((q) => q.who === 'mercenary');
	A(J(stock.map((q) => q.k)) === J(['crossbow', 'arrow_barbed', 'arrow_iron']) && stock.every((q) => q.price > E.WORTH[q.k]) && E.ITEMS.crossbow.dmg > E.ITEMS.bow_ember.dmg && E.ITEMS.arrow_barbed.dmg > E.ITEMS.arrow_moon.dmg, 'the Mercenary sells a crossbow (the best bow) and barbed arrows, each for more than it sells back for');
}
// ---------------------------------------------------------------- driven off: they come another day
{
	const s = field(); E.startRaid(s, -1);
	A(says(s, 'A horn sounds to the west') && raiders(s).every((m) => m.x < s.p.x), 'from the west, they come from the west');
	E.hurt(s, 99999, 'were tested', 0, true); run(s, '', 2);
	A(s.dead > 0 && s.raid.st === 0 && raiders(s).length === 0 && says(s, 'The raiders go'), 'when you fall they go, and the raid is not broken');
	const far = field(); far.hp = far.hpMax = 99999; E.startRaid(far, 1);
	for (const m of raiders(far)) m.x = far.p.x + 50 * TS; far.p.x = 2 * TS; for (const m of raiders(far)) m.x = Math.min((far.w - 2) * TS, far.p.x + (RAID.FAR + 5) * TS); run(far, '', 1);
	A(far.raid.st === 0 && raiders(far).length === 0, 'and when every one of them is ' + RAID.FAR + ' tiles behind you');
	A(E.startRaid(far, 1), 'either way it can come again');
	const old = E.snapshot(field()); delete old.raid;
	A(E.restore(old).raid.st === 0, 'a save from before this loads, with no raid');
}
// ---------------------------------------------------------------- a plain fighter
{
	function fight(sword, armour, hpMax) {
		const s = field(); IT.give(s.inv, sword, 1); pick(s, sword);
		armour.forEach((k, i) => { s.equip[i] = { k, n: 1 }; });
		s.hpMax = hpMax; s.hp = hpMax; E.startRaid(s, 1);
		let t = 0;
		for (; t < 60 * 60 * 6 && s.raid.st === 1 && s.dead === 0; t++) {
			let best = null, far = 1e12; for (const m of raiders(s)) { const dx = m.x + MOBS[m.k].w * 128 - (s.p.x + M.W / 2); if (Math.abs(dx) < far) { far = Math.abs(dx); best = dx; } }
			const side = best !== null && best < 0 ? -1 : 1;
			E.step(s, word(s, best !== null && far < 60 * 256 ? 'use' : '', { ax: side * 30, ay: 0 }));
		}
		return { won: s.raid.st === 2 && s.dead === 0, secs: Math.round(t / 60), hp: s.hp, wave: s.raid.wave + 1 };
	}
	const iron = fight('sword_iron', ['iron_helm', 'iron_chest', 'iron_legs'], 200), wood = fight('sword_wood', ['wood_helm', 'wood_chest', 'wood_legs'], 100);
	console.log('    a plain fighter who stands and swings: ironbark and 200 health ' + J(iron) + '; wood and 100 health ' + J(wood));
	A(iron.won, 'in ironbark with 200 health, a fighter who only stands and swings breaks the warband (' + iron.secs + ' s, ' + iron.hp + ' health left)', J(iron));
	A(!wood.won, 'in wood with 100 health, the same fighter does not', J(wood));
}
A.done();
