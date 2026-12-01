// flatlands_gear_test.mjs — Flatlands stage 3: accessories and the grappling hook (flatlands/js/move.js, hook.js,
// pack.js; Plans/FLATLANDS_PLAN.md sections 4 and 7; stage 3: "movement stacking tested"). Node only.
//   worn       five accessory slots and one hook slot: an accessory only there, never two of the same; a hook only
//              in its own; what is worn is what the body gets
//   each one   swift boots: a quarter faster          spring anklet: a higher jump
//              cloud in a jar: one more jump in the air, fresh again on landing
//              floaty cape: Jump held while falling is a slow fall, and no fall hurts
//              dash boots: the same way tapped twice is a dash; then a wait; a wall ends it
//   stacking   worn together they add up: higher than either alone, and across a gap the bare body can not cross
//   the hook   thrown at the cursor, it bites rock in range and reels you to it; you hang there; Jump lets go with a
//              leap and a fresh air jump; out of range it comes back; the rock gone, it lets go; no fall harm from it
//   saves      a save from before this stage still loads; exact resume through a hook's flight and a dash
//   node overworld/tests/flatlands_gear_test.mjs
import { E, IT, MV, M, TS, J, Run, hashJSON, game, run, tap, word, feet, feetPx, checker } from './flatlands_lib.mjs';

const A = checker(), { OPS, SLOT } = E;
const SKY = (w, n = 14) => Array(n).fill('.'.repeat(w));
const flat = (w = 60, n = 14) => { const s = game([...SKY(w, n), '.E' + '.'.repeat(w - 2), '#'.repeat(w)]); run(s, '', 2); return s; };
/** Puts these things on: accessories in the accessory slots in order, a hook in the hook's. */
function wear(s, ...keys) {
	let acc = 3;
	for (const k of keys) { IT.give(s.inv, k, 1); E.step(s, E.act(OPS.MOVE, s.inv.findIndex((x) => x && x.k === k), SLOT.EQUIP + (IT.ITEMS[k].hook ? 8 : acc++))); }
	return s;
}
const rise = (s, press) => { const y0 = feetPx(s); let top = y0; run(s, 'jump'); for (let i = 0; i < 200; i++) { run(s, press(i, s) ? 'jump' : ''); top = Math.min(top, feetPx(s)); if (i > 5 && s.p.mode === 'ground') break; } return y0 - top; };

// ---------- worn
{
	const s = flat();
	for (const k of ['swift_boots', 'cloud_jar', 'hook_vine', 'copper_helm']) IT.give(s.inv, k, 1); IT.give(s.inv, 'swift_boots', 1);
	const at = (k, n = 0) => s.inv.map((x, i) => (x && x.k === k ? i : -1)).filter((i) => i >= 0)[n];
	E.step(s, E.act(OPS.MOVE, at('swift_boots'), SLOT.EQUIP)); E.step(s, E.act(OPS.MOVE, at('hook_vine'), SLOT.EQUIP + 3)); E.step(s, E.act(OPS.MOVE, at('copper_helm'), SLOT.EQUIP + 4)); E.step(s, E.act(OPS.MOVE, at('cloud_jar'), SLOT.EQUIP + 8));
	A(s.equip.every((x) => !x), 'boots do not go on the head, a hook is no accessory, a helm is none either, and a jar is no hook');
	E.step(s, E.act(OPS.MOVE, at('swift_boots'), SLOT.EQUIP + 3)); E.step(s, E.act(OPS.MOVE, at('swift_boots'), SLOT.EQUIP + 4)); E.step(s, E.act(OPS.MOVE, at('cloud_jar'), SLOT.EQUIP + 7)); E.step(s, E.act(OPS.MOVE, at('hook_vine'), SLOT.EQUIP + 8));
	A(s.equip[3].k === 'swift_boots' && !s.equip[4] && IT.count(s.inv, 'swift_boots') === 1 && s.equip[7].k === 'cloud_jar' && s.equip[8].k === 'hook_vine' && J(E.gearOf(s)) === J({ swift: 1, jump2: 1 }) && E.hookWorn(s).range === 10 && E.WORN_SLOTS.length === 9 && E.defence(s) === 0, 'five accessory slots and a hook slot; never two of the same accessory; what is worn is what the body gets');
}

// ---------- each one
{
	const speed = (s) => { run(s, 'right', 60); const x0 = s.p.x; run(s, 'right', 60); return (s.p.x - x0) / TS; };
	const bare = speed(flat()), swift = speed(wear(flat(), 'swift_boots'));
	A(Math.abs(swift / bare - 1.25) < 0.01, `swift boots: ${swift.toFixed(1)} tiles a second, not ${bare.toFixed(1)}`);
	const j0 = rise(flat(), () => true), j1 = rise(wear(flat(), 'spring_anklet'), () => true);
	A(j0 > 76 && j0 < 80 && j1 > j0 * 1.25 && j1 < j0 * 1.4, `spring anklet: a jump of ${Math.round(j1)} px, not ${Math.round(j0)}`);
	// the jar
	const c = wear(flat(), 'cloud_jar'); let second = 0, third = 0;
	const jr = rise(c, (i, s) => { if (i === 40) { run(s, ''); return true; } return i < 34 || i > 40; });
	const d = wear(flat(), 'cloud_jar'); run(d, 'jump', 20); run(d, ''); run(d, 'jump'); second = d.p.jumps; const vy = d.p.vy; run(d, ''); run(d, 'jump'); third = d.p.vy > vy ? 1 : 0;
	run(d, '', 200); const fresh = d.p.jumps === 0 && d.p.mode === 'ground';
	const none = flat(); run(none, 'jump', 20); run(none, ''); const before = none.p.vy; run(none, 'jump');
	A(jr > j0 * 1.6 && second === 1 && third === 1 && fresh && none.p.vy > before, `cloud in a jar: one more jump in the air (${Math.round(jr)} px in all), only one, fresh again on landing; without it a press in the air does nothing`, J([jr, second, third, fresh]));
	// the cape
	const tall = (keys) => { const s = wear(game(['......', '.E....', '##....', ...Array(39).fill('#.....'), '######']), ...keys); run(s, '', 2); return s; };
	const drop = (s, hold) => { let fastest = 0; for (let i = 0; i < 1500 && !(feet(s).y > 39 && s.p.mode === 'ground' && feet(s).x > 1); i++) { run(s, (feet(s).x < 3 ? 'right ' : '') + (hold && feet(s).y > 3 ? 'jump' : '')); if (feet(s).y > 14) fastest = Math.max(fastest, s.p.vy); } run(s, '', 3); return { hp: s.hp, fastest }; };
	const caped = drop(tall(['floaty_cape']), true), let_go = drop(tall(['floaty_cape']), false), bareFall = drop(tall([]), true);
	A(caped.hp === 100 && caped.fastest === M.FLOAT && let_go.fastest === M.FALL_MAX && let_go.hp < 100 && bareFall.hp < 100, `floaty cape: Jump held, a 40-tile fall is slow (${caped.fastest} a tick, not ${M.FALL_MAX}) and costs nothing; not held, or not worn, it hurts`, J([caped, let_go.hp, bareFall.hp]));
	// the dash
	const b = wear(flat(), 'dash_boots'); run(b, '', 5);
	const x0 = b.p.x; tap(b, 'right'); const one = b.p.dashT; tap(b, 'right'); const on = b.p.dashT > 0; run(b, '', M.DASH_T + 2);
	const went = (b.p.x - x0) / TS; tap(b, 'right'); tap(b, 'right'); const wait = b.p.dashT === 0; run(b, '', M.DASH_CD); tap(b, 'left'); tap(b, 'left');
	A(one === 0 && on && went > 3 && went < 5 && wait && b.p.dashT > 0 && b.p.face === -1, `dash boots: one tap does nothing; the same way twice is a dash of ${went.toFixed(1)} tiles in a sixth of a second; then a wait before the next`, J([one, on, went, wait]));
	const nb = flat(); tap(nb, 'right'); tap(nb, 'right');
	const w = wear(game([...SKY(20, 5), '....#...............', '.E..#...............', '####################']), 'dash_boots'); run(w, '', 2); tap(w, 'right'); tap(w, 'right'); run(w, '', 12);
	A(nb.p.dashT === 0 && feet(w).x === 3 && w.p.dashT === 0 && !MV.boxHits(w.tiles, w.p.x, w.p.y, M.W, M.H), 'without the boots there is no dash; a wall ends one');
}

// ---------- stacking
{
	const both = rise(wear(flat(), 'spring_anklet', 'cloud_jar'), (i, s) => { if (i === 44) { run(s, ''); return true; } return i < 38 || i > 44; });
	const spring = rise(wear(flat(), 'spring_anklet'), () => true), jar = rise(wear(flat(), 'cloud_jar'), (i, s) => { if (i === 40) { run(s, ''); return true; } return i < 34 || i > 40; });
	A(both > spring * 1.5 && both > jar * 1.2, `stacking: the anklet and the jar together lift the feet ${Math.round(both)} px (the anklet ${Math.round(spring)}, the jar ${Math.round(jar)})`);
	// a gap of 22 tiles: the bare body falls in; boots + jar + dash + cape cross it
	const gap = (keys) => { const s = wear(game([...SKY(50, 16), '.E' + '.'.repeat(48), '#'.repeat(12) + '.'.repeat(22) + '#'.repeat(16), ...Array(3).fill('#'.repeat(12) + '.'.repeat(22) + '#'.repeat(16)), '#'.repeat(50)]), ...keys); run(s, '', 2); return s; };
	const cross = (s, tricks) => {
		run(s, 'right', 30); while (feet(s).x < 11) run(s, 'right');
		run(s, 'right jump');
		for (let i = 0; i < 400 && s.p.mode !== 'ground'; i++) {
			if (tricks && i === 36) { run(s, 'right'); run(s, 'right jump'); continue; }                       // the second jump, at the top
			if (tricks && i === 70) { run(s, ''); run(s, 'right'); run(s, ''); run(s, 'right'); continue; }     // the dash
			run(s, 'right jump');                                                                            // (Jump held: the cape)
		}
		run(s, 'right', 5);
		return feet(s);
	};
	const bare = cross(gap([]), false), stacked = cross(gap(['swift_boots', 'cloud_jar', 'dash_boots', 'floaty_cape']), true);
	A(bare.y > 16 && bare.x < 34 && stacked.y === 16 && stacked.x >= 34, 'a gap of 22 tiles: the bare body falls in; swift boots, the jar, a dash and the cape together carry it across', J([bare, stacked]));
}

// ---------- the hook
{
	const cave = () => { const s = wear(game(['####################', '#..................#', '#..................#', '#..................#', '#..................#', '#..................#', '#..................#', '#..................#', '#..................#', '#..................#', '#..................#', '#.E................#', '####################']), 'hook_vine'); run(s, '', 2); return s; };
	const s = cave(), y0 = feetPx(s);
	E.step(s, word(s, 'hook', { ax: 0, ay: -100 }));
	const thrown = s.hook.st === 1; let bit = -1; for (let i = 0; i < 20 && bit < 0; i++) { run(s, ''); if (s.hook.st === 2) bit = i; }
	run(s, '', 60);
	const hung = feetPx(s), still = (run(s, '', 60), feetPx(s));
	A(thrown && bit >= 0 && s.hook.ty === 0 && hung < 3 * 16 + 4 && still === hung && s.p.vy === 0 && s.hp === 100, 'the hook is thrown at the cursor, bites the roof 10 tiles up and reels you to it; there you hang', J([thrown, bit, hung, still, y0]));
	const hx = s.p.x; run(s, 'right', 20);
	tap(s, 'jump');
	const hangs = hx === s.p.x, leap = s.hook.st === 0 && s.p.jumps === 0; run(s, '', 4); const rising = s.p.vy < 0 || feetPx(s) < hung;
	run(s, '', 200);
	A(hangs && leap && rising && feetPx(s) === y0 && s.hp === 100 && s.p.mode === 'ground', 'hanging, the arrows do not move you; Jump lets go with a leap; the 10-tile fall back costs nothing', J([leap, rising, feetPx(s), s.hp]));
	// along, and out of range
	const t = wear(game(['############', ...Array(4).fill('#..........#'), '#.E........#', '############']), 'hook_vine'); run(t, '', 2); E.step(t, word(t, 'hook', { ax: 200, ay: 0 })); run(t, '', 90);
	const across = feet(t).x;
	const far = wear(game([...SKY(40, 14), '.E' + '.'.repeat(38), '#'.repeat(40)]), 'hook_vine'); run(far, '', 2);
	E.step(far, word(far, 'hook', { ax: 0, ay: -100 })); let flew = 0; for (let i = 0; i < 60 && far.hook.st === 1; i++) { run(far, ''); flew++; }
	A(across >= 9 && t.hook.st === 2 && far.hook.st === 0 && flew <= 12 && feet(far).x === 1, 'thrown sideways it pulls you along the floor to the wall; with nothing in range it comes back', J([across, far.hook.st, flew]));
	// the rock gone; no hook worn; a longer hook
	const g = cave(); E.step(g, word(g, 'hook', { ax: 0, ay: -100 })); run(g, '', 80); E.setTile(g, g.hook.tx, g.hook.ty, 0); run(g, '', 3);
	const fell = g.hook.st === 0 && g.p.vy > 0;
	const n = flat(); E.step(n, word(n, 'hook', { ax: 0, ay: -100 })); run(n, '', 5);
	const iron = wear(game(['#'.repeat(10), ...Array(13).fill('#........#'), '#.E......#', '#'.repeat(10)]), 'hook_iron'); run(iron, '', 2); E.step(iron, word(iron, 'hook', { ax: 0, ay: -100 })); run(iron, '', 80);
	const vine = wear(game(['#'.repeat(10), ...Array(13).fill('#........#'), '#.E......#', '#'.repeat(10)]), 'hook_vine'); run(vine, '', 2); E.step(vine, word(vine, 'hook', { ax: 0, ay: -100 })); run(vine, '', 80);
	A(fell && n.hook.st === 0 && iron.hook.st === 2 && feet(iron).y < 4 && vine.hook.st === 0 && feet(vine).y === 14, 'the rock mined away, the hook lets go; with no hook worn, nothing; the ironbark hook reaches a roof 13 tiles up that the vine hook does not', J([fell, n.hook.st, iron.hook.st, feet(iron), vine.hook.st]));
	// with the jar: the air jump is fresh after the hook
	const j = wear(cave(), 'cloud_jar'); run(j, 'jump', 10); run(j, ''); run(j, 'jump'); const used = j.p.jumps; E.step(j, word(j, 'hook', { ax: 0, ay: -100 })); run(j, '', 80); tap(j, 'jump'); run(j, '', 6); const vy = j.p.vy; tap(j, 'jump');
	A(used === 1 && j.p.jumps === 1 && j.p.vy < vy, 'stacking with the jar: after the hook the air jump is fresh again');
}

// ---------- saves
{
	const s = wear(flat(), 'dash_boots', 'cloud_jar', 'hook_vine');
	const old = JSON.parse(J(E.snapshot(s))); old.equip = [null, { k: 'copper_chest', n: 1 }, null]; delete old.hook; for (const k of ['jumps', 'dashT', 'dashCd', 'tapDir', 'tapT']) delete old.p[k];
	const from = E.restore(old);
	A(from.equip.length === 9 && from.equip[1].k === 'copper_chest' && from.hook.st === 0 && from.p.jumps === 0 && from.p.dashCd === 0 && (run(from, 'right jump', 30), from.p.x > s.p.x), 'a save from before this stage still loads: what was worn stays, the new slots are empty, and it plays');
	const g = wear(game(['#'.repeat(40), ...Array(12).fill('#' + '.'.repeat(38) + '#'), '#.E' + '.'.repeat(36) + '#', '#'.repeat(40)]), 'dash_boots', 'cloud_jar', 'hook_iron', 'floaty_cape'), r = new Run(E.ENGINE, g);
	for (let i = 0; i < 1500; i++) { const k = i % 97; r.tick(word(g, k === 3 || k === 6 ? 'right' : k === 20 ? 'hook' : k > 40 && k < 60 ? 'jump right' : k === 62 || k === 64 ? 'jump' : k > 70 ? 'left' : '', { ax: (i % 5 - 2) * 60, ay: -90 })); }
	const res = Run.resume(E.ENGINE, JSON.parse(J(r.save())));
	let whole = true; JSON.stringify(E.snapshot(g), (k, v) => { if (typeof v === 'number' && !Number.isSafeInteger(v)) whole = false; return v; });
	A(!res.drift && hashJSON(E.snapshot(res.run.state)) === hashJSON(E.snapshot(g)) && whole && !MV.boxHits(g.tiles, g.p.x, g.p.y, M.W, M.H), 'exact resume through hooks, dashes and air jumps; every number whole; the body never in rock');
}

A.done();
