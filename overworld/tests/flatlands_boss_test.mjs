// flatlands_boss_test.mjs — Flatlands' first boss, the Bramble Hart (flatlands/js/boss.js; Plans/FLATLANDS_PLAN.md
// section 3). Node only.
import { E, IT, world, word, run, pick, checker, hashJSON, J, TS } from './flatlands_lib.mjs';

const A = checker(), { HART, MOBS, M } = E;
const have = (s, k) => IT.count(s.inv, k), says = (s, text) => s.fx.some((e) => e.text.includes(text));
// a field: 100 tiles of flat ground under an open sky, a wall at each end; you start in the middle
function field(opts = {}) {
	const rows = [];
	const half = opts.half || 49;
	for (let y = 0; y < 24; y++) rows.push(y < 20 ? '#' + (y === 19 ? '.'.repeat(half) + 'E' + '.'.repeat(half - 1) : '.'.repeat(2 * half)) + '#' : '#'.repeat(2 * half + 2));
	const s = E.newGame(1, { world: world(rows), calm: 1 });
	if (opts.charm !== 0) { IT.give(s.inv, 'antler_charm', 2); pick(s, 'antler_charm'); }
	return s;
}
const call = (s) => { E.step(s, word(s, '')); E.step(s, word(s, 'use')); E.step(s, word(s, '')); return E.hartOf(s); };
const gap = (s, m) => Math.abs((m.x + HART.W * 128) - (s.p.x + M.W / 2)) / TS;

// ---------------------------------------------------------------- the charm
{
	const r = E.RECIPES.find((q) => q.out === 'antler_charm');
	A(r && r.at === 'workbench' && IT.ITEMS.antler_charm.summon === 'hart', 'an antler charm is made at a workbench (' + r.need.map(([k, n]) => n + ' ' + k).join(', ') + ')');
	const s = field(), m = call(s);
	A(m && m.k === 'hart' && m.hp === HART.HP && have(s, 'antler_charm') === 1 && says(s, 'The Bramble Hart has come'), 'used from the hand, the charm calls the Bramble Hart: it is spent, and it is told');
	A(gap(s, m) >= 15 && gap(s, m) <= 32 && (m.y + HART.H * 256) / TS === 20, 'it appears a way off (' + gap(s, m).toFixed(0) + ' tiles), standing on the ground');
	call(s);
	A(s.mobs.length === 1 && have(s, 'antler_charm') === 1 && says(s, 'It is already here'), 'a second charm while it is here does nothing, and is kept');
	const box = E.newGame(1, { world: world(['#######', '#.....#', '#..E..#', '#######']), calm: 1 }); IT.give(box.inv, 'antler_charm', 1); pick(box, 'antler_charm');
	A(call(box) === null && have(box, 'antler_charm') === 1 && says(box, 'no room'), 'where there is no room for it, it does not come, and the charm is kept');
}
// ---------------------------------------------------------------- its mind
{
	const s = field(), m = call(s), g0 = gap(s, m);
	run(s, '', 60);
	A(m.st === 'walk' && gap(s, m) < g0 - 2, 'it walks at you (' + g0.toFixed(0) + ' tiles off, then ' + gap(s, m).toFixed(0) + ')');
	// a charge: it lowers its head, then runs; a wall stops it, stunned
	m.x = s.p.x + 12 * TS; m.vx = 0; m.st = 'wind'; m.cd = HART.WIND;
	run(s, '', HART.WIND - 1);
	A(m.st === 'wind' && m.vx === 0 && m.face === -1, 'winding up, it stands and faces you for ' + HART.WIND + ' ticks');
	s.p.x = 3 * TS; s.p.y -= 200 * 256; s.p.vy = 0;   // (you, out of its way: far to the left and high up)
	run(s, '', 3);
	A(m.st === 'charge' && m.vx === -HART.CHARGE, 'then it charges the way it faced');
	const x0 = m.x; run(s, '', 20);
	A(x0 - m.x > 15 * 256 * 20 * 0.2 && m.st === 'charge', 'fast: ' + ((x0 - m.x) / TS).toFixed(1) + ' tiles in 20 ticks');
	run(s, '', HART.RUN);
	A(m.st === 'walk', 'a charge that meets nothing ends, and it walks again');
	m.x = 4 * TS; m.vx = 0; m.face = -1; m.st = 'charge'; m.cd = HART.RUN;
	run(s, '', 20);
	A(m.st === 'stun' && m.vx === 0 && says(s, 'Stunned!'), 'a charge into a wall leaves it stunned, and it is told');
	run(s, '', HART.STUN + 2);
	A(m.st === 'walk', 'for ' + HART.STUN + ' ticks');
}
{
	// thorns
	const s = field(), m = call(s);
	m.x = s.p.x + 10 * TS; m.st = 'volley'; m.cd = HART.REAR;
	run(s, '', (HART.REAR >> 1) + 2);
	A(s.thorns.length === HART.THORNS && s.thorns.every((a) => a.vy < 0), 'rearing, it throws ' + HART.THORNS + ' thorns up');
	let low = s.hp; for (let i = 0; i < 200 && s.thorns.length; i++) { m.st = 'stun'; m.cd = 9; E.step(s, 0); low = Math.min(low, s.hp); }
	A(s.thorns.length === 0 && low === 100 - HART.THORN_DMG, 'they come down where you stand: one pricks for ' + HART.THORN_DMG + ' (then you are safe a moment), and the rest are spent on the ground', J([low]));
	// under half its health: more, and faster
	m.hp = HART.HP / 2; m.st = 'volley'; m.cd = HART.REAR; s.thorns = [];
	run(s, '', (HART.REAR >> 1) + 2);
	A(s.thorns.length === HART.THORNS_FAST, 'under half its health it throws ' + HART.THORNS_FAST);
	m.st = 'wind'; m.cd = 1; s.p.y -= 200 * 256; run(s, '', 3);
	A(Math.abs(m.vx) === HART.CHARGE_FAST, 'and charges faster');
}
// ---------------------------------------------------------------- blows
{
	const s = field(), m = call(s);
	m.x = s.p.x + 40 * 256; m.st = 'stun'; m.cd = 999; run(s, '', 2);
	const n = E.hitMob(s, m, 15, 1);
	A(n === 15 - HART.DEF && m.hp === HART.HP - n && m.vx === 0 && m.vy >= 0, 'a blow does its harm less the Hart\'s hide (' + n + '), and does not knock it about');
	m.x = s.p.x; m.safe = 0; const hp = s.hp; run(s, '', 2);
	A(s.hp === hp - HART.DMG, 'its touch hurts: ' + HART.DMG);
	// beaten
	s.hp = 100; s.safe = 0; m.x = s.p.x + 3 * TS; m.hp = 5; m.safe = 0; m.cd = 999;
	const slain = s.stats.slain; E.hitMob(s, m, 20, 1); run(s, '', 1);
	A(E.hartOf(s) === null && s.mobs.length === 0 && s.beaten.hart === 1 && s.stats.slain === slain + 1 && says(s, 'The Bramble Hart is beaten!'), 'its health gone, it is beaten, and it is told');
	A(s.marks.hart > 0 && E.MARKS.hart.stars === 40, 'and it is a milestone');
	A(J(s.drops.map((d) => d.k + ':' + d.n).sort()) === J(['coin:' + HART.COINS, 'hart_antler:' + HART.ANTLERS]), 'it leaves ' + HART.COINS + ' coins and ' + HART.ANTLERS + ' antlers');
	run(s, 'right', 150);
	A(have(s, 'coin') === HART.COINS && have(s, 'hart_antler') === HART.ANTLERS, 'walked over, they are yours', J([s.drops, s.p.x / TS, s.dead, s.inv.filter((x) => x).map((x) => x.k + ':' + x.n)]));
	const again = call(s);
	A(again && s.beaten.hart === 1, 'the charm still calls it, beaten or not');
}
// ---------------------------------------------------------------- it goes
{
	const s = field(), m = call(s);
	s.hp = 1; s.safe = 0; m.x = s.p.x; run(s, '', 3);
	A(s.dead > 0 && E.hartOf(s) === null && says(s, 'goes back among the trees'), 'when you fall it goes back among the trees');
	const far = field({ half: 120 }); call(far);
	const h = E.hartOf(far); h.x = far.p.x + (HART.FAR - 3) * TS; h.st = 'stun'; h.cd = 99; run(far, '', 2);
	const stays = !!E.hartOf(far); h.x = far.p.x + (HART.FAR + 2) * TS; run(far, '', 2);
	A(stays && E.hartOf(far) === null, 'and when you are ' + HART.FAR + ' tiles away');
}
// ---------------------------------------------------------------- by itself, at night, when you are strong enough
{
	const night = (hpMax, beaten) => { const s = E.newGame(1); s.hpMax = hpMax; s.hp = hpMax; if (beaten) s.beaten.hart = 1; s.skip += Math.floor(E.DAY * (HART.FROM_HOUR - E.V.START_HOUR) / 24) + 5; run(s, '', 62); return s; };
	const weak = night(180), strong = night(HART.NEEDS_HP), done = night(300, true);
	A(E.hour(strong) === HART.FROM_HOUR && E.hartOf(strong) && E.hartOf(strong).own === 1 && says(strong, 'The Bramble Hart has come'), 'at ' + HART.FROM_HOUR + ':00, with ' + HART.NEEDS_HP + ' health, it comes by itself');
	A(!E.hartOf(weak), 'with 180 health it does not');
	A(!E.hartOf(done), 'beaten once, it does not come by itself again');
	const calm = E.newGame(1, { calm: 1 }); calm.hpMax = 300; calm.skip = strong.skip; run(calm, '', 62);
	A(!E.hartOf(calm), 'nor in a calm world');
	// once a night; gone at dawn
	const h = E.hartOf(strong); strong.hp = 9999; strong.hpMax = 9999;
	strong.mobs = strong.mobs.filter((m) => m !== h); run(strong, '', 200);
	A(!E.hartOf(strong), 'driven off, it does not come back the same night');
	const dawn = night(HART.NEEDS_HP); dawn.hp = 99999; dawn.hpMax = 99999;
	const m = E.hartOf(dawn); dawn.skip += Math.floor(E.DAY * 8 / 24) - 200;
	let left = -1; for (let i = 0; i < 400 && left < 0; i++) { m.st = 'stun'; m.cd = 9; E.step(dawn, 0); if (!E.hartOf(dawn)) left = E.hour(dawn); }
	A(left === E.V.NIGHT_TO, 'what came by itself leaves at dawn (' + left + ':00)');
}
// ---------------------------------------------------------------- the third milestone of the first slice: the Ashen Depths
{
	const s = E.newGame(1, { calm: 1 });
	run(s, '', 60);
	A(!s.marks.ashen && Object.keys(s.marks).length === 0, 'a new world has reached nothing');
	s.p.y = (E.WORLD.ASH + 12) * TS; run(s, '', 31);
	const at = s.marks.ashen; s.p.y = 100 * TS; run(s, '', 31); s.p.y = (E.WORLD.ASH + 12) * TS; run(s, '', 31);
	A(at > 0 && s.marks.ashen === at && E.restore(JSON.parse(J(E.snapshot(s)))).marks.ashen === at, 'down in the Ashen Depths: a milestone, noted once, and kept through a save');
}
// ---------------------------------------------------------------- saved in the middle of the fight
{
	const a = field(); call(a); run(a, 'right', 200);
	const b = E.restore(JSON.parse(J(E.snapshot(a))));
	let same = true;
	for (let i = 0; i < 900; i++) { const w = word(a, i % 90 < 40 ? 'left jump' : 'right', { ax: 40, ay: 0 }); E.step(a, w); E.step(b, w); if (i % 100 === 0 && hashJSON(E.snapshot(a)) !== hashJSON(E.snapshot(b))) same = false; }
	A(same && hashJSON(E.snapshot(a)) === hashJSON(E.snapshot(b)), 'saved and loaded mid-fight, 900 ticks on it is the same fight');
	const old = E.snapshot(a); delete old.thorns; delete old.beaten; delete old.hartDay;
	const o = E.restore(old);
	A(o.thorns.length === 0 && !o.beaten.hart && o.hartDay === -1, 'a save from before the Hart loads');
}
// ---------------------------------------------------------------- can it be beaten? a plain fighter in ironbark
{
	// (not a player: it faces the Hart, swings when it is in reach, jumps a charge, and steps out from under thorns)
	function fight(sword, armour, hpMax) {
		const s = field({ charm: 0 });
		IT.give(s.inv, sword, 1); pick(s, sword);
		armour.forEach((k, i) => { s.equip[i] = { k, n: 1 }; });
		s.hpMax = hpMax; s.hp = hpMax;
		const m = E.callHart(s, E.spawnMob);
		let t = 0;
		for (; t < 60 * 60 * 6 && E.hartOf(s) && s.dead === 0; t++) {
			const dx = (m.x + HART.W * 128) - (s.p.x + M.W / 2), near = Math.abs(dx) < 46 * 256, side = dx < 0 ? -1 : 1;
			const names = [];
			if (m.st === 'charge' || (m.st === 'wind' && m.cd < 8)) { if (Math.abs(dx) < 9 * TS) names.push('jump'); }
			else if (m.st === 'stun' || m.st === 'volley' || m.st === 'wind') { if (!near) names.push(side > 0 ? 'right' : 'left'); }
			else if (near) names.push(side > 0 ? 'left' : 'right');   // (walking: back off, it is coming)
			if (near || Math.abs(dx) < 60 * 256) names.push('use');
			if (s.thorns.some((a) => Math.abs(a.x - s.p.x) < 2 * TS && a.vy > 0 && a.y < s.p.y) && !names.includes('left') && !names.includes('right')) names.push(side > 0 ? 'left' : 'right');
			E.step(s, word(s, names.join(' '), { ax: side * 30, ay: 0 }));
		}
		return { won: !E.hartOf(s) && s.dead === 0, hp: s.hp, secs: Math.round(t / 60), left: E.hartOf(s) ? E.hartOf(s).hp : 0 };
	}
	const iron = fight('sword_iron', ['iron_helm', 'iron_chest', 'iron_legs'], 200), wood = fight('sword_wood', [], 100);
	console.log('    a plain fighter: ironbark and 200 health ' + J(iron) + '; a wooden sword and 100 health ' + J(wood));
	A(iron.won, 'in ironbark, with 200 health, a plain fighter beats it (' + iron.secs + ' s, ' + iron.hp + ' health left)', J(iron));
	A(!wood.won, 'with a wooden sword and 100 health, the same fighter does not', J(wood));
}
A.done();
