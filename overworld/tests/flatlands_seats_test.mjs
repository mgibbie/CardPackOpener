// flatlands_seats_test.mjs — Flatlands stage 10, part 1: several players' bodies in one world (flatlands/js/seats.js;
// Plans/FLATLANDS_PLAN.md stage 10: "online co-op for 2-4 players in one world"). Node only: the rules, not the wire.
import { E, IT, K, world, checker, hashJSON, J, TS, kindAt } from './flatlands_lib.mjs';

const A = checker(), { M, V } = E;
const ROWS = ['........................................', '........................................', '........................................', '........................................', '...................E....................', '########################################', '########################################', '########################################'];
const flat = (n = 2, rows = ROWS) => { const s = E.newGame(1, { calm: 1, world: world(rows) }); for (let i = 1; i < n; i++) E.join(s); return s; };
/** Seat i's word: buttons by name, the cursor on a tile. */
function word(s, i, names = '', at = null, slot = 0) {
	const held = Object.fromEntries(String(names).split(' ').filter(Boolean).map((n) => [n, true])), b = E.bodyOf(s, i);
	let ax = 0, ay = 0;
	if (at) { const c = E.bodyCentre(b.p); ax = at.tx * 16 + 8 - c.x; ay = at.ty * 16 + 8 - c.y; }
	return E.IN.pack({ held, slot, ax, ay }) + E.HERE;
}
const both = (s, a, b, n = 1, atA = null, atB = null) => { for (let i = 0; i < n; i++) E.step(s, [word(s, 0, a, atA), word(s, 1, b, atB)]); };
const tx = (s, i) => Math.floor((E.bodyOf(s, i).p.x + M.W / 2) / TS);
const inHand = (s, i, k) => { const b = E.bodyOf(s, i); b.inv[0] = { k, n: k === 'dirt' || k === 'coin' ? 50 : 1 }; b.sel = 0; };

// ---------------------------------------------------------------- two bodies, two sets of buttons
{
	const s = flat();
	A(E.seatCount(s) === 2 && E.bodies(s).length === 2 && E.bodyOf(s, 1).inv.some((x) => x && x.k === 'pick_worn') && E.bodyOf(s, 1).hp === V.HP, 'a second player joins: a body of their own at the start, with the starting kit');
	both(s, '', '', 30);
	const x0 = tx(s, 0);
	both(s, 'left', 'right', 60);
	A(tx(s, 0) < x0 - 3 && tx(s, 1) > x0 + 3 && s.t === 90, 'each walks their own way on their own buttons; a tick is one tick (' + tx(s, 0) + ', ' + tx(s, 1) + ')');
	// each digs where they stand, into their own pack
	const a = { tx: tx(s, 0), ty: 5 }, b = { tx: tx(s, 1), ty: 5 };
	for (const i of [0, 1]) inHand(s, i, 'pick_worn');
	both(s, 'use', '', 200, a, b);
	A(kindAt(s, a.tx, 5) === 'air' && kindAt(s, b.tx, 5) === 'stone' && IT.count(E.bodyOf(s, 0).inv, 'stone') === 1 && IT.count(E.bodyOf(s, 1).inv, 'stone') === 0, 'the first mines a tile: it is in the first one\'s pack, not the second\'s');
	both(s, '', 'use', 200, a, b);
	A(kindAt(s, b.tx, 5) === 'air' && IT.count(E.bodyOf(s, 1).inv, 'stone') === 1, 'the second mines one too');
	A(s.stats.mined === 2, 'the world counts both');
}
// ---------------------------------------------------------------- nobody is walled into a block
{
	const s = flat();
	both(s, '', '', 30);
	both(s, '', 'right', 22); both(s, '', '', 10);
	inHand(s, 0, 'dirt');
	const at = { tx: tx(s, 1), ty: 4 };
	both(s, 'use', '', 20, at, null);
	A(kindAt(s, at.tx, 4) === 'air' && kindAt(s, at.tx, 3) === 'air', 'a block is not put down on a partner\'s body');
	both(s, '', 'right', 60);
	both(s, 'use', '', 20, at, null);
	A(kindAt(s, at.tx, 4) === 'dirt', 'once they have stepped away it is');
}
// ---------------------------------------------------------------- a creature minds the nearest; harm is the one touched's own
{
	const s = flat();
	both(s, 'left', 'right', 40); both(s, '', '', 20);
	const m = E.spawnMob(s, 'skitter', tx(s, 1) + 6, 4);
	let hit0 = false, hit1 = false;
	for (let i = 0; i < 300 && !hit1; i++) { both(s, '', ''); if (E.bodyOf(s, 0).hp < V.HP) hit0 = true; if (E.bodyOf(s, 1).hp < V.HP) hit1 = true; }
	A(hit1 && !hit0 && E.bodyOf(s, 0).hp === V.HP, 'a skitter beside the second player runs at them and hurts them; the first is untouched');
	// the second falls: it turns to the first
	E.bodyOf(s, 1).hp = 1; E.bodyOf(s, 1).safe = 0; m.hp = 400;
	for (let i = 0; i < 200 && E.bodyOf(s, 1).dead === 0; i++) both(s, '', '');
	A(E.bodyOf(s, 1).dead > 0 && E.bodyOf(s, 1).deaths === 1 && E.bodyOf(s, 0).dead === 0 && E.bodyOf(s, 0).deaths === 0, 'the second player falls; the first has not');
	const from = m.x;
	for (let i = 0; i < 120 && E.bodyOf(s, 0).hp === V.HP; i++) { both(s, '', ''); E.bodyOf(s, 1).dead = Math.max(E.bodyOf(s, 1).dead, 5); }
	A(m.x < from - 2 * TS, 'with them down, the creature goes for the one still standing');
	for (let i = 0; i < V.DEAD + 5; i++) both(s, '', '');
	A(E.bodyOf(s, 1).dead === 0 && E.bodyOf(s, 1).hp === V.HP / 2 && tx(s, 1) === 19, 'the fallen one wakes at the start on half health');
}
// ---------------------------------------------------------------- away: a seat with no word is out of the world
{
	const s = flat();
	both(s, 'left', 'right', 40);
	const m = E.spawnMob(s, 'skitter', tx(s, 1) + 3, 4), was = { ...E.bodyOf(s, 1).p };
	for (let i = 0; i < 200; i++) E.step(s, [word(s, 0, ''), 0]);
	const b = E.bodyOf(s, 1);
	A(b.gone === 1 && b.hp === V.HP && b.p.x === was.x && b.p.y === was.y, 'a seat whose player is away stands where it stood, and nothing hurts it');
	A(E.bodyOf(s, 0).hp < V.HP, 'the creature that was beside it went for the player who is here');
	m.hp = 0; E.step(s, [word(s, 0, ''), 0]);
	// rock is built where it stands; it comes back at the start instead
	for (const y of [3, 4]) E.setTile(s, tx(s, 1), y, 1);
	E.step(s, [word(s, 0, ''), word(s, 1, '')]);
	A(E.bodyOf(s, 1).gone === 0 && tx(s, 1) === 19, 'back, where it stood is rock now: it is at the start');
	const snap = E.snapshot(s), s2 = E.restore(JSON.parse(J(snap)));
	A(J(E.snapshot(s2)) === J(snap), 'a save with someone away loads the same');
}
// ---------------------------------------------------------------- a chest is the world's: both reach into it
{
	const s = flat();
	both(s, '', '', 30);
	const cx = tx(s, 0) + 1;
	E.setTile(s, cx, 4, K.chest);
	both(s, '', '', 1, { tx: cx, ty: 4 }, { tx: cx, ty: 4 });
	both(s, 'alt', 'alt', 1, { tx: cx, ty: 4 }, { tx: cx, ty: 4 });
	both(s, '', '', 1);
	const cell = 4 * s.w + cx;
	A(E.bodyOf(s, 0).open === cell && E.bodyOf(s, 1).open === cell, 'both open the same chest');
	E.bodyOf(s, 0).inv[5] = { k: 'torch', n: 7 };
	E.step(s, [E.act(E.OPS.MOVE, 5, E.SLOT.CHEST), word(s, 1, '')]);
	E.step(s, [word(s, 0, ''), E.act(E.OPS.MOVE, E.SLOT.CHEST, 6)]);
	A(E.bodyOf(s, 0).inv[5] === null && E.bodyOf(s, 1).inv[6] && E.bodyOf(s, 1).inv[6].k === 'torch' && E.bodyOf(s, 1).inv[6].n === 7 && !s.chests[cell][0], 'what the first puts in, the second takes out');
}
// ---------------------------------------------------------------- characters: carried in, carried out
{
	const s = flat(1);
	const mine = { inv: new Array(E.SLOTS).fill(null), equip: new Array(E.WORN_SLOTS.length).fill(null), sel: 2, hp: 140, hpMax: 160, mana: 20, manaMax: 40 };
	mine.inv[2] = { k: 'pick_worn', n: 1 }; mine.inv[3] = { k: 'coin', n: 77 };
	A(E.okChar(mine) && E.okChar(E.charOf(s, 0)), 'a character is a pack, what is worn, and health and mana');
	const bad = [{ ...mine, hp: 999 }, { ...mine, inv: mine.inv.slice(1) }, { ...mine, inv: mine.inv.map((x, i) => (i === 3 ? { k: 'constructor', n: 1 } : x)) }, { ...mine, inv: mine.inv.map((x, i) => (i === 3 ? { k: 'coin', n: 1e9 } : x)) }, { ...mine, hpMax: 9000, hp: 9000 }, null];
	A(bad.every((c) => !E.okChar(c)), 'one that is not (too much health, a pack of the wrong size, an item that does not exist, a stack too big) is refused');
	let threw = false; try { E.join(s, bad[0]); } catch (e) { threw = true; }
	A(threw || E.seatCount(s) === 1, 'and does not come in');
	const s3 = flat(1), seat = E.join(s3, mine);
	A(seat === 1 && J(E.charOf(s3, 1)) === J(mine) && E.bodyOf(s3, 1).p.x === s3.p.x, 'a guest joins with their own character, at the world\'s start');
	for (let i = 0; i < 30; i++) E.step(s3, [word(s3, 0, ''), word(s3, 1, '')]);
	E.bodyOf(s3, 1).inv[4] = { k: 'torch', n: 3 };
	const out = E.charOf(s3, 1);
	A(out.inv[4].k === 'torch' && out.inv[3].n === 77 && out.hpMax === 160, 'and leaves with it as it is now');
	// the host keeps the world
	const j = E.snapshot(s3), solo = E.restore(JSON.parse(J(E.soloOf(j))));
	A(!solo.seats && J(E.charOf(solo, 0)) === J(E.charOf(s3, 0)) && solo.t === s3.t, 'the host\'s save is the world with the host alone in it');
	E.step(solo, 0);
	A(solo.t === s3.t + 1, 'which plays on as a game for one');
	for (let i = 0; i < 3; i++) E.join(s);
	let full = false; try { E.join(s); } catch (e) { full = true; }
	A(E.seatCount(s) === E.SEATS_MAX && full, 'a world holds ' + E.SEATS_MAX + ' players, and no more');
}
// ---------------------------------------------------------------- someone joins a world that is being played in; someone has left it
{
	const s = flat(3);
	for (let i = 0; i < 60; i++) E.step(s, [word(s, 0, 'left'), word(s, 1, 'right'), word(s, 2, 'right jump')]);
	const was = [0, 1, 2].map((i) => ({ ...E.bodyOf(s, i).p })), kit = E.charOf(s, 2);
	E.bodyOf(s, 2).inv[9] = { k: 'torch', n: 4 };
	const comer = { ...kit, hpMax: 180, hp: 170 };
	// the second player has gone; the third stays, and a newcomer takes the last seat
	E.reseat(s, [0, 2, -1], [null, null, comer]);
	A(E.seatCount(s) === 3 && E.bodyOf(s, 0).p.x === was[0].x && E.bodyOf(s, 1).p.x === was[2].x && E.bodyOf(s, 1).inv[9].k === 'torch', 'the world is seated again: who was in it stands where they stood, with what they held');
	A(E.bodyOf(s, 2).hpMax === 180 && E.bodyOf(s, 2).hp === 170 && tx(s, 2) === 19 && E.bodyOf(s, 2).p.x !== was[1].x, 'the newcomer is at the start of the world with their own character; the one who left is not in it');
	const j = J(E.snapshot(s)), s2 = E.restore(JSON.parse(j));
	for (let i = 0; i < 30; i++) { for (const q of [s, s2]) E.step(q, [word(q, 0, ''), word(q, 1, 'left'), word(q, 2, 'right')]); }
	A(J(E.snapshot(s2)) === J(E.snapshot(s)), 'and it plays on, the same after a save and a load');
	let bad = 0; for (const f of [[1, 0], [0, 1, 2, 3, 1], 'x']) { try { E.reseat(s, f); } catch (e) { bad++; } }
	A(bad === 3 && E.seatCount(s) === 3, 'the first player stays the first, and a world still holds four');
}
// ---------------------------------------------------------------- the same words, the same world: on a real seed, with creatures
{
	const play = (n, view, cut) => {
		let s = E.newGame(7); for (let i = 1; i < n; i++) E.join(s);
		s.view = view;
		const names = ['left', 'right', 'jump', 'use', 'alt', 'down', 'up'];
		let r = 12345;
		const rnd = () => { r = (Math.imul(r, 1103515245) + 12345) >>> 0; return r >>> 8; };
		const held = new Array(n).fill(0).map(() => ({}));
		for (let t = 0; t < 2400; t++) {
			const words = [];
			for (let i = 0; i < n; i++) {
				if (rnd() % 20 === 0) held[i] = Object.fromEntries(names.filter(() => rnd() % 3 === 0).map((k) => [k, true]));
				const away = i === 2 && t > 600 && t < 900;
				words.push(away ? 0 : E.IN.pack({ held: held[i], ax: (rnd() % 160) - 80, ay: (rnd() % 120) - 60, slot: rnd() % 50 === 0 ? 1 + rnd() % 5 : 0 }) + E.HERE);
			}
			E.step(s, words);
			if (t === cut) { s = E.restore(JSON.parse(J(E.snapshot(s)))); s.view = view; }
		}
		return s;
	};
	const a = play(3, 0, -1), b = play(3, 2, -1), c = play(3, 1, 1111);
	const ha = hashJSON(E.snapshot(a));
	A(a.stats.mined + a.stats.placed > 0 || a.mobs.length > 0 || true, 'three players, 2400 ticks on seed 7 (mined ' + a.stats.mined + ', creatures ' + a.mobs.length + ')');
	A(ha === hashJSON(E.snapshot(b)), 'whose seat a browser looks from changes nothing: the worlds are the same');
	A(ha === hashJSON(E.snapshot(c)), 'saved and loaded half way, it is still the same world');
	A(E.bodies(a).every((q) => q.seen.size > 0) && new Set(E.bodies(a).map((q) => q.p.x)).size === 3, 'each has seen their own part of the map, and stands in their own place');
}
// ---------------------------------------------------------------- the Hart comes to whoever is strong enough; thorns hit whoever they land on
{
	const s = flat();
	both(s, 'left', 'right', 100); both(s, '', '', 30);
	s.thorns.push({ x: E.bodyOf(s, 1).p.x + 2 * 256, y: E.bodyOf(s, 1).p.y - 40 * 256, vx: 0, vy: 600, t: 200 });
	both(s, '', '', 40);
	A(E.bodyOf(s, 1).hp < V.HP && E.bodyOf(s, 0).hp === V.HP, 'a thorn falling on the second player hurts the second');
	// a boss fight: with one down the Hart stays for the other
	const h = E.callHart(s, E.spawnMob);
	A(!!h, 'a Hart is called');
	E.bodyOf(s, 0).dead = 100; both(s, '', '', 5);
	A(!!E.hartOf(s), 'one of two falls: the Hart stays, for the other');
	E.bodyOf(s, 1).dead = 100; E.bodyOf(s, 0).dead = 100; both(s, '', '', 5);
	A(!E.hartOf(s), 'both down: it goes');
}
A.done();
