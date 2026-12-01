// flatlands_wyrm_test.mjs — Flatlands stage 6, part 6: the Ashen Wyrm, boss 3 (flatlands/js/boss.js;
// Plans/FLATLANDS_PLAN.md section 3), and the emberite tier of gear. Node only.
import { E, TL, IT, world, word, run, pick, checker, hashJSON, J, TS } from './flatlands_lib.mjs';

const A = checker(), K = TL.K, { WYRM, MOBS, M, ITEMS, RECIPES } = E;
const have = (s, k) => IT.count(s.inv, k), says = (s, text) => s.fx.some((e) => e.text.includes(text));
// a hall in rock: 70 wide, open 12 high, with 14 rows of stone under its floor; you start in the middle
function hall() {
	const rows = []; for (let y = 0; y < 30; y++) rows.push(y === 0 || y > 13 ? '#'.repeat(72) : '#' + (y === 13 ? '.'.repeat(35) + 'E' + '.'.repeat(34) : '.'.repeat(70)) + '#');
	rows[13] = '#' + '.'.repeat(35) + 'E' + '.'.repeat(34) + '#'; rows[14] = '#'.repeat(72);
	return E.newGame(1, { world: world(rows), calm: 1 });
}
const call = (s) => E.callWyrm(s, E.spawnMob, 30, 24);
const coils = (s) => s.mobs.filter((m) => m.k === 'wyrmbody');

// ---------------------------------------------------------------- the idol
{
	const r = RECIPES.find((q) => q.out === 'ember_idol');
	A(r && r.at === 'anvil' && r.need.some(([k]) => k === 'ember_bar') && r.need.some(([k]) => k === 'blightsteel') && ITEMS.ember_idol.summon === 'wyrm', 'an ember idol is made at the anvil (' + r.need.map(([k, n]) => n + ' ' + k).join(', ') + '): it needs what the Blight Heart left');
	const s = hall(); IT.give(s.inv, 'ember_idol', 2); pick(s, 'ember_idol');
	E.step(s, word(s, '')); E.step(s, word(s, 'use')); E.step(s, word(s, ''));
	const head = E.wyrmOf(s);
	A(head && head.hp === WYRM.HP && coils(s).length === WYRM.COILS && have(s, 'ember_idol') === 1 && says(s, 'The Ashen Wyrm rises'), 'used from the hand, the idol calls the Ashen Wyrm, head and ' + WYRM.COILS + ' coils: it is spent, and it is told');
	A(head.y > s.p.y + 6 * TS && E.bossOf(s) === head, 'it rises from the rock under you');
	E.step(s, word(s, 'use')); E.step(s, word(s, ''));
	A(have(s, 'ember_idol') === 1 && s.mobs.filter((m) => m.k === 'wyrm').length === 1 && says(s, 'It is already here'), 'a second idol while it is here does nothing, and is kept');
	// in the seed's world: only in the Ashen Depths
	const w = E.newGame(1, { calm: 1 }); IT.give(w.inv, 'ember_idol', 1); pick(w, 'ember_idol');
	E.step(w, word(w, '')); E.step(w, word(w, 'use')); E.step(w, word(w, ''));
	A(!E.wyrmOf(w) && have(w, 'ember_idol') === 1 && says(w, 'only in the Ashen Depths'), 'on the surface the idol does nothing, says why, and is kept');
	w.p.y = (E.WORLD.ASH + 14) * TS; E.step(w, word(w, '')); E.step(w, word(w, 'use')); E.step(w, word(w, ''));
	A(!!E.wyrmOf(w) && have(w, 'ember_idol') === 0, 'in the Ashen Depths it calls the Wyrm');
}
// ---------------------------------------------------------------- its body
{
	const s = hall(), head = call(s); s.hp = s.hpMax = 999999;
	// it swims through rock: it starts inside it, and comes up through the floor
	let inRock = 0, inAir = 0, minGap = 1e9; const path = [];
	for (let i = 0; i < 900; i++) {
		E.step(s, 0);
		const tx = Math.floor((head.x + 14 * 256) / TS), ty = Math.floor((head.y + 14 * 256) / TS);
		if (TL.isSolid(s.tiles.get(tx, ty))) inRock++; else inAir++;
		path.push([head.x, head.y]);
		minGap = Math.min(minGap, Math.hypot(head.x - s.p.x, head.y - s.p.y) / TS);
	}
	A(inRock > 100 && inAir > 100 && E.wyrmOf(s), 'it swims through rock as through air (' + inRock + ' ticks in rock, ' + inAir + ' in the open, of 900)');
	A(minGap < 2, 'and it comes for you: its head passes within ' + minGap.toFixed(1) + ' tiles');
	const speeds = path.slice(1).map((q, i) => Math.round(Math.hypot(q[0] - path[i][0], q[1] - path[i][1])));
	A(speeds.every((v) => Math.abs(v - WYRM.SPEED) <= 3), 'at one steady speed (' + WYRM.SPEED + ' a tick): it turns, it does not stop');
	// the coils follow the head's own path
	const cs = coils(s).sort((a, b) => a.i - b.i), n = path.length;
	const onPath = cs.every((c) => { const q = path[n - 1 - (c.i + 1) * WYRM.GAP]; return Math.abs(c.x + WYRM.COIL * 128 - (q[0] + WYRM.W * 128)) < 700 && Math.abs(c.y + WYRM.COIL * 128 - (q[1] + WYRM.H * 128)) < 700; });
	A(onPath, 'each coil is where the head was, ' + WYRM.GAP + ' ticks apart: a line of them down its path');
	// a blow to a coil is a blow to the Wyrm, one at a time
	const hp0 = head.hp; head.safe = 0;
	const n1 = E.hitMob(s, cs[4], 40, 1), n2 = E.hitMob(s, cs[5], 40, 1), n3 = E.hitMob(s, head, 40, 1);
	A(n1 === 40 - WYRM.DEF && head.hp === hp0 - n1 && n2 === 0 && n3 === 0, 'a blow to a coil is a blow to the Wyrm (' + n1 + '); the same swing does not count again on the next coil or the head');
	// touch
	const t = hall(), th = call(t); t.hp = t.hpMax = 500; t.safe = 0;
	th.x = t.p.x; th.y = t.p.y; th.vx = 0; E.step(t, 0);
	A(t.hp <= 500 - (WYRM.DMG - E.defence(t)) && t.why !== undefined, 'its head hurts by touch (' + (500 - t.hp) + ')');
	// embers
	const e = hall(), eh = call(e); e.hp = e.hpMax = 999999; eh.x = 20 * TS; eh.y = 5 * TS; eh.spit = 1; eh.trail = [eh.x, eh.y]; E.step(e, 0);
	A(e.thorns.length === WYRM.EMBERS && e.thorns.every((a) => a.ember && a.dmg === WYRM.EMBER_DMG && a.vy < 0), 'in the open, now and then it spits ' + WYRM.EMBERS + ' embers up, to fall on you');
	// under half
	eh.hp = WYRM.HP / 2; const x0 = eh.x, y0 = eh.y; E.step(e, 0);
	A(Math.abs(Math.round(Math.hypot(eh.x - x0, eh.y - y0)) - WYRM.SPEED_FAST) <= 3, 'under half its health it is faster (' + WYRM.SPEED_FAST + ')');
}
// ---------------------------------------------------------------- it goes; it falls
{
	const s = hall(); call(s); E.hurt(s, 99999, 'were tested', 0, true); run(s, '', 2);
	A(s.dead > 0 && !E.wyrmOf(s) && coils(s).length === 0 && says(s, 'sinks back into the ash'), 'when you fall it sinks back into the ash, coils and all');
	const b = hall(), bh = call(b); b.hp = b.hpMax = 999999; run(b, '', 60);
	bh.hp = 5; bh.safe = 0; E.hitMob(b, bh, 60, 1); run(b, '', 2);
	A(!E.wyrmOf(b) && coils(b).length === 0 && b.beaten.wyrm === 1 && b.marks.wyrm > 0 && E.MARKS.wyrm.stars === 40 && says(b, 'The Ashen Wyrm is slain'), 'its health gone, the Wyrm is slain, coils and all: a milestone (40 stars), and it is told');
	run(b, '', 3);
	A(have(b, 'wyrm_scale') === WYRM.SCALES && have(b, 'coin') === WYRM.COINS && b.drops.length === 0, 'it leaves ' + WYRM.COINS + ' coins and ' + WYRM.SCALES + ' scales at your feet, not in the rock it fell in: they are yours at once');
	// saved in the middle of it
	const a = hall(); call(a); a.hp = a.hpMax = 999999; run(a, 'right', 150);
	const c = E.restore(JSON.parse(J(E.snapshot(a))));
	let same = true; for (let i = 0; i < 600; i++) { const wd = word(a, i % 80 < 30 ? 'left jump' : 'right'); E.step(a, wd); E.step(c, wd); if (i % 100 === 0 && hashJSON(E.snapshot(a)) !== hashJSON(E.snapshot(c))) same = false; }
	A(same && hashJSON(E.snapshot(a)) === hashJSON(E.snapshot(c)), 'saved and loaded mid-fight, 600 ticks on it is the same fight');
	const snap = E.snapshot(a); snap.mobs.find((m) => m.k === 'wyrm').trail.push(1, 2);
	A(E.wyrmOf(a).trail.length !== snap.mobs.find((m) => m.k === 'wyrm').trail.length, 'a save holds its own copy of the Wyrm\'s path');
}
// ---------------------------------------------------------------- the emberite tier
{
	const made = (k) => RECIPES.find((r) => r.out === k);
	A(['ember_bar', 'pick_ember', 'sword_ember', 'bow_ember', 'arrow_ember', 'staff_ember', 'ember_helm', 'ember_chest', 'ember_legs'].every((k) => made(k)) && made('ember_bar').at === 'furnace' && ITEMS.pick_ember.tier === 4, 'nine things are made of emberite: bars at the furnace, the rest at the anvil');
	A(ITEMS.sword_ember.dmg > ITEMS.thornlash.dmg && ITEMS.bow_ember.dmg > ITEMS.bow_moon.dmg && ITEMS.staff_ember.dmg > ITEMS.staff_moon.dmg && ITEMS.arrow_ember.dmg > ITEMS.arrow_moon.dmg, 'each is better than its moonsilver kind');
	const s = hall(); ['ember_helm', 'ember_chest', 'ember_legs'].forEach((k, i) => { s.equip[i] = { k, n: 1 }; });
	A(E.defence(s) === 5 + 8 + 5 + IT.SET_BONUS.ember, 'the emberite set worn whole: ' + E.defence(s) + ' defence (moonsilver is 18)');
	const mine = (tool, charm) => { const g = E.newGame(1, { calm: 1, world: world(['.....', 'E....', '#####']) }); E.setTile(g, 1, 1, K.emberite); IT.give(g.inv, tool, 1); pick(g, tool); if (charm) g.equip[3] = { k: 'magma_charm', n: 1 }; run(g, 'use', 200, { tx: 1, ty: 1 }); return { got: have(g, 'emberite'), told: g.fx.some((e) => /Too hot to mine/.test(e.text)) || g.stats.mined > 0 }; };
	const bare = mine('pick_moon', false);
	A(mine('pick_iron', true).got === 0 && mine('pick_moon', true).got === 1, 'an ironbark pick does not break emberite; a moonsilver pick does, with a magma charm worn');
	A(bare.got === 0, 'without the charm it is too hot to mine, whatever the pick (plan section 3)');
}
// ---------------------------------------------------------------- a plain fighter
{
	function fight(sword, armour, hpMax) {
		const s = hall(); IT.give(s.inv, sword, 1); pick(s, sword);
		armour.forEach((k, i) => { s.equip[i] = { k, n: 1 }; });
		s.hpMax = hpMax; s.hp = hpMax;
		call(s);
		let t = 0, dir = 1, left = 0;
		for (; t < 60 * 60 * 6 && E.wyrmOf(s) && s.dead === 0; t++) {
			// (it keeps moving: up and down the hall, a hop now and then, and swings at whichever part of the Wyrm is nearest)
			let best = null, far = 1e12; for (const m of s.mobs) { const dx = m.x + MOBS[m.k].w * 128 - (s.p.x + M.W / 2), dy = m.y + MOBS[m.k].h * 128 - (s.p.y + M.H / 2), dd = dx * dx + dy * dy; if (dd < far) { far = dd; best = { dx, dy }; } }
			const px = s.p.x / TS; if (px > 62) dir = -1; else if (px < 8) dir = 1;
			const side = best && best.dx < 0 ? -1 : 1, names = [dir > 0 ? 'right' : 'left'];
			if (t % 90 < 12) names.push('jump');
			if (best && far < (60 * 256) ** 2) names.push('use');
			left = E.wyrmOf(s).hp;
			E.step(s, word(s, names.join(' '), { ax: side * 30, ay: best ? Math.max(-20, Math.min(20, best.dy / 256)) : 0 }));
		}
		return { won: !E.wyrmOf(s) && s.dead === 0, secs: Math.round(t / 60), hp: s.hp, left: !E.wyrmOf(s) && s.dead === 0 ? 0 : left };
	}
	const ember = fight('sword_ember', ['ember_helm', 'ember_chest', 'ember_legs'], 300), iron = fight('sword_iron', ['iron_helm', 'iron_chest', 'iron_legs'], 200);
	console.log('    a plain fighter who keeps moving and swings: emberite and 300 health ' + J(ember) + '; ironbark and 200 health ' + J(iron));
	A(ember.won, 'in emberite with 300 health, a fighter who only keeps moving and swings slays it (' + ember.secs + ' s, ' + ember.hp + ' health left)', J(ember));
	A(!iron.won, 'in ironbark with 200 health, the same fighter does not', J(iron));
}
A.done();
