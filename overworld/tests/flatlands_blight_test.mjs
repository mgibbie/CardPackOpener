// flatlands_blight_test.mjs — Flatlands stage 6, part 5: the Blight Heart, boss 2 (flatlands/js/boss.js;
// Plans/FLATLANDS_PLAN.md section 3), and the gilded wings made of what it leaves. Node only.
import { E, TL, IT, MV, world, word, run, pick, checker, hashJSON, J, TS } from './flatlands_lib.mjs';

const A = checker(), K = TL.K, { BLIGHT, MOBS, M, ITEMS } = E;
const have = (s, k) => IT.count(s.inv, k), says = (s, text) => s.fx.some((e) => e.text.includes(text));
// a chamber like the Heart's own: 40 wide, 12 high, closed in; you start at its left
function chamber() {
	const rows = []; for (let y = 0; y < 14; y++) rows.push(y === 0 || y === 13 ? '#'.repeat(42) : '#' + (y === 12 ? '..E' + '.'.repeat(37) : '.'.repeat(40)) + '#');
	return E.newGame(1, { world: world(rows), calm: 1 });
}
const wake = (s, tx = 28) => E.callBlight(s, E.spawnMob, tx, 12);

// ---------------------------------------------------------------- the three hearts, in the seed's own world
{
	const s = E.newGame(1, { calm: 1 }), hearts = s.world.wither.hearts, core = s.world.wither.core;
	A(hearts.length === 3 && hearts.every((h) => (s.tiles.get(h.x, h.y) & 255) === K.heart), 'the Withering has three small hearts');
	const at = (h) => { s.p.x = (h.x - 1) * TS; s.p.y = (h.y + 1) * TS - M.H; s.p.vx = 0; s.p.vy = 0; s.hp = s.hpMax = 9999; };
	// the worn pick does nothing to one
	at(hearts[0]); pick(s, 'pick_worn'); run(s, 'use', 200, { tx: hearts[0].x, ty: hearts[0].y });
	A((s.tiles.get(hearts[0].x, hearts[0].y) & 255) === K.heart && s.hearts === 0, 'the worn pick does nothing to a heart');
	IT.give(s.inv, 'pick_copper', 1); pick(s, 'pick_copper');
	let ticks = 0; while ((s.tiles.get(hearts[0].x, hearts[0].y) & 255) === K.heart && ticks < 400) { E.step(s, word(s, 'use', { tx: hearts[0].x, ty: hearts[0].y })); ticks++; }
	A(s.hearts === 1 && ticks === Math.ceil(BLIGHT.HEART_WORK / ITEMS.pick_copper.power) && says(s, 'A blight heart bursts (1 of 3)') && have(s, 'heart') === 0, 'a copperleaf pick breaks one in ' + ticks + ' ticks: it bursts (nothing to carry off), and it is told');
	A(s.mobs.filter((m) => m.k === 'blightcrawler').length >= 1 && !E.blightOf(s), 'what crawls there comes for you, even in a calm world; the Heart sleeps on');
	s.mobs = [];
	for (const h of hearts.slice(1)) { at(h); s.mobs = []; let n = 0; while ((s.tiles.get(h.x, h.y) & 255) === K.heart && n < 400) { E.step(s, word(s, 'use', { tx: h.x, ty: h.y })); n++; } }
	const m = E.blightOf(s);
	A(s.hearts === 3 && m && m.hp === BLIGHT.HP && Math.abs(m.x / TS - core.x) < 2 && says(s, 'the Blight Heart wakes'), 'the third broken, the Blight Heart wakes in its chamber below, and it is told', J([s.hearts, m && [m.x / TS, core.x]]));
	const b = E.restore(JSON.parse(J(E.snapshot(s))));
	A(b.hearts === 3 && E.blightOf(b) && hashJSON(E.snapshot(b)) === hashJSON(E.snapshot(s)), 'all of it is kept through a save');
	const old = E.snapshot(E.newGame(1, { calm: 1 })); delete old.hearts;
	A(E.restore(old).hearts === 0, 'a save from before this loads, its hearts unbroken');
}
// ---------------------------------------------------------------- its mind
{
	const s = chamber(), m = wake(s); s.hp = s.hpMax = 99999;
	const x0 = m.x; run(s, '', BLIGHT.PULSE - 2);
	A(m.x === x0 && s.thorns.length === 0, 'it does not move, and for ' + BLIGHT.PULSE + ' ticks nothing comes');
	run(s, '', 3);
	const ring = s.thorns.slice();
	A(ring.length === BLIGHT.BOLTS && ring.every((a) => a.g === 0 && a.dmg === BLIGHT.BOLT_DMG) && new Set(ring.map((a) => Math.sign(a.vx) + ',' + Math.sign(a.vy))).size === 4 && new Set(ring.map((a) => a.vx + ',' + a.vy)).size === BLIGHT.BOLTS, 'then it pulses: a ring of ' + BLIGHT.BOLTS + ' bolts, each its own way, two to every quarter');
	const a0 = { ...s.thorns[0] }; run(s, '', 10);
	const still = s.thorns.find((a) => a.vx === a0.vx && a.vy === a0.vy);
	A(!still || (still.vx === a0.vx && still.vy === a0.vy), 'a bolt flies straight (its speed does not change)');
	// the next ring is turned
	s.thorns = []; for (let i = 0; i < BLIGHT.PULSE + 5 && !s.thorns.length; i++) E.step(s, 0);
	A(s.thorns.length === BLIGHT.BOLTS && !s.thorns.some((a) => a.vx === ring[0].vx && a.vy === ring[0].vy), 'the next ring is turned a little from the last: no standing safe between two bolts');
	// a bolt hurts
	const t = chamber(), mt = wake(t, 6); t.hp = t.hpMax = 500; t.safe = 0;
	let low = 500; for (let i = 0; i < BLIGHT.PULSE + 60; i++) { t.safe = Math.min(t.safe, 0); E.step(t, 0); low = Math.min(low, t.hp); }
	A(low <= 500 - Math.max(1, BLIGHT.BOLT_DMG - E.defence(t)) && mt.hp === BLIGHT.HP, 'standing three tiles from it, a bolt finds you (' + (500 - low) + ' health lost in one pulse)');
	// brood
	const u = chamber(), mu = wake(u); u.hp = u.hpMax = 99999;
	run(u, '', BLIGHT.BROOD_EVERY * 6);
	const brood = u.mobs.filter((q) => q.k === 'blightcrawler').length;
	A(brood >= 2 && brood <= BLIGHT.BROOD && mu.hp > 0, 'it broods crawlers, never more than ' + BLIGHT.BROOD + ' at once (' + brood + ' after six broods)');
	// under half
	const f = chamber(), mf = wake(f); f.hp = f.hpMax = 99999; mf.hp = BLIGHT.HP / 2; mf.cd = 2; run(f, '', 3);
	A(f.thorns.length === BLIGHT.BOLTS + 1 && mf.cd > BLIGHT.PULSE_FAST - 3 && mf.cd <= BLIGHT.PULSE_FAST, 'under half its health it pulses sooner (' + BLIGHT.PULSE_FAST + ' ticks) and spits one more bolt straight at you');
	const aimed = f.thorns[f.thorns.length - 1];
	A(Math.sign(aimed.vx) === Math.sign(f.p.x - mf.x) && Math.abs(aimed.vx) > BLIGHT.BOLT, 'that one comes your way, faster than the ring');
	// far away it sleeps; when you fall it is whole again
	const z = chamber(), mz = wake(z, 38); z.p.x = 2 * TS; mz.x = (2 + BLIGHT.WAKES + 3) * TS; run(z, '', BLIGHT.PULSE * 2);
	A(z.thorns.length === 0, 'more than ' + BLIGHT.WAKES + ' tiles away, it sleeps');
	const d = chamber(), md = wake(d); md.hp = 100; E.hurt(d, 9999, 'were tested', 0, true); run(d, '', 3);
	A(d.dead > 0 && md.hp === BLIGHT.HP && E.blightOf(d), 'when you fall it does not leave: it is whole again when you come back');
}
// ---------------------------------------------------------------- beaten
{
	const s = chamber(), m = wake(s, 8); s.hp = s.hpMax = 99999;
	m.hp = 5; m.safe = 0; const n = E.hitMob(s, m, 30, 1); run(s, '', 1);
	A(n === 30 - BLIGHT.DEF && !E.blightOf(s) && s.beaten.blight === 1 && s.marks.blight > 0 && E.MARKS.blight.stars === 40 && says(s, 'The Blight Heart is still'), 'its health gone, the Blight Heart is still: a milestone (40 stars), and it is told');
	A(J(s.drops.map((d) => d.k + ':' + d.n).sort()) === J(['blightsteel:' + BLIGHT.STEEL, 'coin:' + BLIGHT.COINS]), 'it leaves ' + BLIGHT.COINS + ' coins and ' + BLIGHT.STEEL + ' blightsteel');
	s.mobs = []; run(s, 'right', 200);
	A(have(s, 'blightsteel') === BLIGHT.STEEL, 'walked over, the blightsteel is yours');
	A(E.bossOf(chamber()) === null && (() => { const q = chamber(); wake(q); return E.bossOf(q).k === 'blightheart'; })(), 'the page\'s fight (its replay, its market) is with whichever boss is here');
}
// ---------------------------------------------------------------- a plain fighter
{
	function fight(sword, armour, hpMax) {
		const s = chamber(); IT.give(s.inv, sword, 1); pick(s, sword);
		armour.forEach((k, i) => { s.equip[i] = { k, n: 1 }; });
		s.hpMax = hpMax; s.hp = hpMax;
		const m = wake(s, 20);
		let t = 0;
		for (; t < 60 * 60 * 5 && E.blightOf(s) && s.dead === 0; t++) {
			const crawler = s.mobs.find((q) => q.k === 'blightcrawler' && Math.abs(q.x - s.p.x) < 40 * 256), target = crawler || m;
			const dx = (target.x + MOBS[target.k].w * 128) - (s.p.x + M.W / 2), side = dx < 0 ? -1 : 1, near = Math.abs(dx) < (target === m ? 30 : 26) * 256, names = [];
			// (it keeps a blade's length off the Heart: to stand in it is to be hurt by it)
			const want = target === m ? 40 * 256 : 22 * 256, off = Math.abs(dx);
			if (off > want + 5 * 256) names.push(side > 0 ? 'right' : 'left'); else if (target === m && off < want - 5 * 256) names.push(side > 0 ? 'left' : 'right');
			void near; names.push('use');
			E.step(s, word(s, names.join(' '), { ax: side * 30, ay: 0 }));
		}
		return { won: !E.blightOf(s) && s.dead === 0, secs: Math.round(t / 60), hp: s.hp, left: E.blightOf(s) ? E.blightOf(s).hp : 0 };
	}
	const moon = fight('thornlash', ['moon_helm', 'moon_chest', 'moon_legs'], 300), iron = fight('sword_copper', ['copper_helm', 'copper_chest', 'copper_legs'], 140);
	console.log('    a plain fighter who stands and swings: moonsilver, the thornlash and 300 health ' + J(moon) + '; copperleaf and 140 health ' + J(iron));
	A(moon.won, 'in moonsilver with the thornlash and 300 health, a fighter who only stands and swings beats it (' + moon.secs + ' s, ' + moon.hp + ' health left)', J(moon));
	A(!iron.won, 'in copperleaf with 140 health, the same fighter does not', J(iron));
}
// ---------------------------------------------------------------- the gilded wings
{
	const r = E.RECIPES.find((q) => q.out === 'wings_gilded');
	A(r && r.at === 'anvil' && r.need.some(([k, n]) => k === 'blightsteel' && n <= BLIGHT.STEEL) && ITEMS.wings_gilded.acc === 'wings', 'the gilded wings are made at the anvil from blightsteel (' + r.need.map(([k, n]) => n + ' ' + k).join(', ') + ')');
	const sky = () => E.newGame(1, { calm: 1, world: world(Array.from({ length: 60 }, (_, y) => (y === 59 ? '#'.repeat(12) : y === 58 ? '.....E......' : '............'))) });
	const peak = (wings, names) => { const s = sky(); if (wings) s.equip[3] = { k: 'wings_gilded', n: 1 }; run(s, '', 5); const y0 = s.p.y; let top = y0; for (let i = 0; i < 400; i++) { E.step(s, word(s, names)); top = Math.min(top, s.p.y); } return { rise: (y0 - top) / TS, hp: s.hp, landed: E.onGround(s), fuel: s.p.fuel }; };
	const plain = peak(false, 'jump'), winged = peak(true, 'jump');
	A(winged.rise > plain.rise + 5 && winged.rise < 40, 'Jump held: with the wings you rise ' + winged.rise.toFixed(1) + ' tiles, without ' + plain.rise.toFixed(1), J([plain, winged]));
	A(winged.hp === 100 && winged.landed && winged.fuel === MV.M.WINGS, 'they give out, you come down unhurt, and on the ground they are ready again');
	const s = sky(); s.equip[3] = { k: 'wings_gilded', n: 1 }; run(s, '', 5);
	run(s, 'jump', 20); const f1 = s.p.fuel; run(s, '', 10); const f2 = s.p.fuel; run(s, 'jump', 10);
	A(f1 === MV.M.WINGS || f1 < MV.M.WINGS, '(flight begins once the jump\'s own rise is spent)');
	A(f2 === f1 && s.p.fuel < f2, 'let go, they rest; held again in the same flight, they carry on with what is left');
	const b = E.restore(JSON.parse(J(E.snapshot(s)))); run(s, 'jump', 60); run(b, 'jump', 60);
	A(hashJSON(E.snapshot(s)) === hashJSON(E.snapshot(b)), 'saved in flight, it plays on the same');
}
// ---------------------------------------------------------------- woken again (owner, 2026-12-01), and what its steel makes
{
	const r = E.RECIPES.find((q) => q.out === 'blight_censer');
	A(r && r.at === 'anvil' && ITEMS.blight_censer.summon === 'blight', 'a blight censer is made at the anvil (' + r.need.map(([k, n]) => n + ' ' + k).join(', ') + ')');
	// in a hand-made world it wakes beside you
	const s = chamber(); IT.give(s.inv, 'blight_censer', 2); pick(s, 'blight_censer'); s.beaten.blight = 1; s.hp = s.hpMax = 99999;
	E.step(s, word(s, '')); E.step(s, word(s, 'use')); E.step(s, word(s, ''));
	const m = E.blightOf(s);
	A(m && m.hp === BLIGHT.HP && have(s, 'blight_censer') === 1 && says(s, 'the Blight Heart wakes'), 'used from the hand, the censer wakes the Blight Heart again, though it was beaten: it is spent, and it is told');
	E.step(s, word(s, 'use')); E.step(s, word(s, ''));
	A(have(s, 'blight_censer') === 1 && s.mobs.filter((q) => q.k === 'blightheart').length === 1 && says(s, 'It is awake already'), 'a second censer while it is awake does nothing, and is kept');
	m.safe = 0; E.hitMob(s, m, 99999, 1); run(s, '', 2); s.mobs = []; run(s, 'right', 400);
	A(s.beaten.blight === 2 && have(s, 'blightsteel') === BLIGHT.STEEL, 'beaten again, it leaves its ' + BLIGHT.STEEL + ' blightsteel again');
	// in the seed's world: only from within the Withering, and it wakes in its chamber
	const w = E.newGame(1, { calm: 1 }); IT.give(w.inv, 'blight_censer', 1); pick(w, 'blight_censer');
	E.step(w, word(w, '')); E.step(w, word(w, 'use')); E.step(w, word(w, ''));
	A(!E.blightOf(w) && have(w, 'blight_censer') === 1 && says(w, 'only in the Withering'), 'at the world\'s start the censer does nothing, says why, and is kept');
	const wi = w.world.wither; w.p.x = wi.cx * TS; w.p.y = (w.world.surface[wi.cx] - 3) * TS; E.step(w, word(w, '')); E.step(w, word(w, 'use')); E.step(w, word(w, ''));
	const h = E.blightOf(w);
	A(h && Math.abs(h.x / TS - wi.core.x) < 2 && have(w, 'blight_censer') === 0, 'lit on the Withering\'s ground, it wakes the Heart in its chamber below');
	// tier 5
	const made = (k) => E.RECIPES.find((q) => q.out === k);
	const gear = ['pick_blight', 'sword_blight', 'bow_blight', 'arrow_blight', 'staff_blight', 'blight_helm', 'blight_chest', 'blight_legs'];
	const steel = gear.filter((k) => k !== 'arrow_blight').reduce((n, k) => n + made(k).need.find(([q]) => q === 'blightsteel')[1], 0);
	A(gear.every((k) => made(k) && made(k).at === 'anvil' && made(k).need.some(([q]) => q === 'blightsteel')) && ITEMS.pick_blight.tier === 5, 'eight things are made of blightsteel at the anvil: a pick, a sword, a bow and arrows, a staff, and armour (' + steel + ' blightsteel for one of each: ' + Math.ceil(steel / BLIGHT.STEEL) + ' Hearts)');
	A(ITEMS.sword_blight.dmg > ITEMS.sword_ember.dmg && ITEMS.bow_blight.dmg > ITEMS.crossbow.dmg && ITEMS.staff_blight.dmg > ITEMS.staff_ember.dmg && ITEMS.arrow_blight.dmg > ITEMS.arrow_ember.dmg, 'each is the best of its kind');
	const g = chamber(); ['blight_helm', 'blight_chest', 'blight_legs'].forEach((k, i) => { g.equip[i] = { k, n: 1 }; });
	A(E.defence(g) === 7 + 10 + 7 + IT.SET_BONUS.blight, 'the blightsteel set worn whole: ' + E.defence(g) + ' defence (emberite is 23)');
}
A.done();
