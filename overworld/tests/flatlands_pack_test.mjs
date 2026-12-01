// flatlands_pack_test.mjs — Flatlands stage 2: the pack, chests, what is worn, doors, walls and furniture
// (flatlands/js/pack.js and engine.js; Plans/FLATLANDS_PLAN.md sections 4 and 8). Node only.
//   words      an action word carries what to do and two numbers, and is told apart from buttons
//   moving     a stack to an empty slot, onto its own kind (as many as fit), a swap; half a stack; the bin
//   worn       armour goes only in its own slot; defence is each piece's and a whole set's bonus
//   chests     Use opens the chest under the cursor (Alt too); stacks go in and out; walking away shuts it; only an
//              empty chest is taken up, by the hammer; a world's chest is not filled a second time
//   tidying    quick stack puts the pack's things (not the hotbar's) into nearby chests that hold their kind; sort
//   doors      a door stands two tall on a floor, swings on Use, never shuts on the body, comes up whole
//   walls      a wall goes up behind, against a block or a wall; the hammer takes it down and gives it back
//   furniture  a hammer takes it up in one blow; a pick does not open what it mines
//   saves      chests, what is worn and the open chest are in the snapshot; a save from before stage 2 still loads;
//              action words go through the tape: exact resume
//   node overworld/tests/flatlands_pack_test.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { E, IT, TL, K, J, Run, hashJSON, game, run, tap, pick, word, feet, kindAt, checker } from './flatlands_lib.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PK = await import(pathToFileURL(path.resolve(HERE, '../../flatlands/js/pack.js')).href);
const A = checker(), { OPS, SLOT } = E;
const have = (s, k) => IT.count(s.inv, k), act = (s, op, a, b) => E.step(s, E.act(op, a, b));
const room = () => { const s = game(['............', '............', '............', '.E..........', '############']); run(s, '', 2); return s; };
const put = (s, k, tx, ty) => { pick(s, k); run(s, '', E.R.PLACE_EVERY); run(s, 'use', 2, { tx, ty }); };

// ---------- words
{
	const w = E.act(OPS.CRAFT, 70, 999), r = PK.readAct(w), plain = E.IN.pack({ held: { left: true, use: true }, slot: 10, ax: 508, ay: 508 });
	A(PK.isAct(w) && !PK.isAct(plain) && r.op === OPS.CRAFT && r.a === 70 && r.b === 999 && Number.isSafeInteger(w) && J(PK.readAct(E.act(OPS.MOVE, 139, 62))) === J({ op: OPS.MOVE, a: 139, b: 62 }), 'an action word carries what to do and two numbers; the largest buttons word is not taken for one');
	const s = room(); run(s, 'right', 10); const vx = s.p.vx; act(s, OPS.SORT, 0, 0); const after = s.p.vx; run(s, 'right jump', 1);
	A(vx > 0 && after < vx && s.p.vy < 0, 'on an action\'s tick no button is held (the body eases off), and the next press is a fresh one');
}

// ---------- moving
{
	const s = room();
	IT.give(s.inv, 'dirt', 30); const d = s.inv.findIndex((x) => x && x.k === 'dirt');
	act(s, OPS.MOVE, d, 20);
	A(!s.inv[d] && s.inv[20].k === 'dirt' && s.inv[20].n === 30, 'a stack moves to an empty slot');
	act(s, OPS.HALF, 20, 21); act(s, OPS.HALF, 20, 22);
	A(s.inv[20].n === 7 && s.inv[21].n === 15 && s.inv[22].n === 8, 'half of a stack, rounded up', J([s.inv[20], s.inv[21], s.inv[22]]));
	act(s, OPS.MOVE, 21, 22);
	A(!s.inv[21] && s.inv[22].n === 23, 'onto its own kind the stacks join');
	s.inv[30] = { k: 'dirt', n: 990 }; act(s, OPS.MOVE, 22, 30);
	A(s.inv[30].n === 999 && s.inv[22].n === 14, 'only as many as fit; the rest stay where they were');
	act(s, OPS.MOVE, 0, 20);
	A(s.inv[0].k === 'dirt' && s.inv[20].k === 'pick_worn', 'onto another kind, the two swap');
	act(s, OPS.MOVE, 20, 0); act(s, OPS.MOVE, 40, 41); act(s, OPS.MOVE, 20, 20); act(s, OPS.MOVE, 20, 99); act(s, OPS.MOVE, 20, 100);
	A(s.inv[0].k === 'pick_worn' && s.inv[20].k === 'dirt' && have(s, 'dirt') === 999 + 14 + 7, 'an empty slot, the same slot, a slot that is not there, a chest that is not open: nothing happens');
	act(s, OPS.TRASH, 30);
	A(!s.inv[30] && have(s, 'dirt') === 21, 'the bin throws a stack away');
}

// ---------- worn
{
	const s = room();
	for (const k of ['copper_helm', 'copper_chest', 'copper_legs', 'iron_helm', 'dirt']) IT.give(s.inv, k, 1);
	const at = (k) => s.inv.findIndex((x) => x && x.k === k);
	act(s, OPS.MOVE, at('copper_chest'), SLOT.EQUIP); act(s, OPS.MOVE, at('dirt'), SLOT.EQUIP + 1);
	A(!s.equip[0] && !s.equip[1] && have(s, 'copper_chest') === 1, 'a breastplate does not go on the head, nor dirt on the chest');
	act(s, OPS.MOVE, at('copper_helm'), SLOT.EQUIP); act(s, OPS.MOVE, at('copper_chest'), SLOT.EQUIP + 1);
	const two = E.defence(s);
	act(s, OPS.MOVE, at('copper_legs'), SLOT.EQUIP + 2);
	const set = E.defence(s);
	act(s, OPS.MOVE, at('iron_helm'), SLOT.EQUIP);
	A(two === 5 && set === 7 + IT.SET_BONUS.copper && s.equip[0].k === 'iron_helm' && have(s, 'copper_helm') === 1 && E.defence(s) === 8, `worn: each piece's defence, +${IT.SET_BONUS.copper} for the whole copperleaf set; a better helm swaps in and the set's bonus is gone`, J([two, set, E.defence(s)]));
	act(s, OPS.MOVE, SLOT.EQUIP, 40);
	A(!s.equip[0] && s.inv[40].k === 'iron_helm' && E.defence(s) === 5, 'taken off, it is back in the pack');
}

// ---------- chests
{
	const s = room();
	IT.give(s.inv, 'chest', 2); IT.give(s.inv, 'stone', 50); IT.give(s.inv, 'dirt', 40);
	put(s, 'chest', 3, 3);
	pick(s, 'pick_worn'); run(s, '', 2);
	run(s, 'use', 1, { tx: 3, ty: 3 });
	A(kindAt(s, 3, 3) === 'chest' && s.open === 3 * s.w + 3 && s.chests[s.open].length === IT.CHEST_SLOTS && s.stats.mined === 0, 'Use on a chest opens it, even with a pick in hand (and mines nothing)');
	run(s, 'use', 60, { tx: 3, ty: 3 });
	A(kindAt(s, 3, 3) === 'chest' && s.open === 3 * s.w + 3, 'held on, Use does no more: a pick does not break a chest');
	const st = s.inv.findIndex((x) => x && x.k === 'stone');
	act(s, OPS.MOVE, st, SLOT.CHEST); act(s, OPS.HALF, SLOT.CHEST, SLOT.CHEST + 5); act(s, OPS.MOVE, SLOT.CHEST + 5, 30);
	A(s.chests[s.open][0].n === 25 && !s.chests[s.open][5] && s.inv[30].n === 25, 'stacks go into the chest, about inside it, and out again');
	tap(s, 'alt', '', { tx: 3, ty: 3 }); const shut = s.open; tap(s, 'alt', '', { tx: 3, ty: 3 });
	A(shut === -1 && s.open >= 0, 'Alt works it too: shut, and open again');
	act(s, OPS.CLOSE); const closed = s.open; tap(s, 'use', '', { tx: 3, ty: 3 });
	run(s, 'right', 120);
	A(closed === -1 && s.open === -1 && feet(s).x > 3 + PK.P.CHEST, 'it shuts when asked, and by itself when you walk away');
	// only an empty chest is taken up
	while (feet(s).x > 4) run(s, 'left'); run(s, '', 20);
	pick(s, 'hammer_worn'); tap(s, 'use', '', { tx: 3, ty: 3 });
	const kept = kindAt(s, 3, 3) === 'chest' && have(s, 'chest') === 1;
	pick(s, 'pick_worn'); run(s, '', 2); tap(s, 'use', '', { tx: 3, ty: 3 }); act(s, OPS.MOVE, SLOT.CHEST, 31); act(s, OPS.CLOSE);
	pick(s, 'hammer_worn'); tap(s, 'use', '', { tx: 3, ty: 3 });
	A(kept && kindAt(s, 3, 3) === 'air' && have(s, 'chest') === 2 && !s.chests[3 * s.w + 3], 'the hammer takes up a chest only when it is empty; then it is back in the pack');
	// quick stack and sort
	put(s, 'chest', 3, 3); put(s, 'chest', 5, 3);
	pick(s, 'pick_worn'); run(s, '', 2);
	tap(s, 'use', '', { tx: 3, ty: 3 }); s.chests[s.open][0] = { k: 'stone', n: 1 }; act(s, OPS.CLOSE);
	tap(s, 'use', '', { tx: 5, ty: 3 }); s.chests[s.open][0] = { k: 'dirt', n: 990 }; act(s, OPS.CLOSE);
	IT.give(s.inv, 'torch', 5); s.inv[9] = { k: 'stone', n: 3 };
	act(s, OPS.MOVE, s.inv.findIndex((x) => x && x.k === 'dirt'), 35);
	const before = have(s, 'stone'), dirt = have(s, 'dirt');
	act(s, OPS.STACK);
	A(have(s, 'stone') === 3 && s.inv[9].n === 3 && s.chests[3 * s.w + 3].reduce((n, x) => n + (x && x.k === 'stone' ? x.n : 0), 0) === before - 3 + 1 && have(s, 'dirt') === 0 && dirt === 40 && have(s, 'torch') >= 5, 'quick stack: the pack\'s stone and dirt go to the chests that hold their kind (a full stack there starts a new one); the hotbar and what no chest holds stay', J([have(s, 'stone'), have(s, 'dirt'), dirt]));
	s.inv[55] = { k: 'wood', n: 5 }; s.inv[33] = { k: 'wood', n: 7 }; s.inv[44] = { k: 'copper_bar', n: 2 }; s.inv[12] = { k: 'pebble', n: 4 };
	const hot = J(s.inv.slice(0, 10)), total = (k) => have(s, k), w0 = total('wood');
	act(s, OPS.SORT);
	const packed = s.inv.slice(10).filter((x) => x).map((x) => x.k), keys = Object.keys(IT.ITEMS);
	A(J(s.inv.slice(0, 10)) === hot && total('wood') === w0 && packed.every((k, i) => i === 0 || keys.indexOf(packed[i - 1]) <= keys.indexOf(k)) && s.inv.slice(10, 10 + packed.length).every((x) => x) && s.inv.filter((x) => x && x.k === 'wood' && s.inv.indexOf(x) >= 10).length === 1, 'sort: the pack (not the hotbar) is tidied: stacks joined, in the items\' order, no gaps', J(packed));
}
{
	// a chest of the world is not filled twice
	const s = E.newGame(4242), ch = s.world.chests.find((q) => q.table === 'cave'), cell = ch.y * s.w + ch.x;
	const first = E.chestAt(s, cell).filter((x) => x).length;
	s.chests[cell] = s.chests[cell].map(() => null);
	s.p.x = ch.x * 4096 - 5000; s.p.y = (ch.y + 1) * 4096 - E.M.H; s.p.vx = 0; s.p.vy = 0; s.p.top = s.p.y + E.M.H;   // (set down, not dropped)
	pick(s, 'hammer_worn'); tap(s, 'use', '', { tx: ch.x, ty: ch.y });
	const gone = kindAt(s, ch.x, ch.y) === 'air' && s.emptied[cell] === 1;
	put(s, 'chest', ch.x, ch.y); pick(s, 'pick_worn'); run(s, '', 2); tap(s, 'use', '', { tx: ch.x, ty: ch.y });
	A(first > 0 && gone && kindAt(s, ch.x, ch.y) === 'chest' && s.open === cell && s.chests[cell].every((x) => !x), 'a world\'s chest, emptied, taken up and set down again in its place, is empty: its loot is rolled once', J([first, gone, kindAt(s, ch.x, ch.y), s.open === cell]));
}

// ---------- doors
{
	const s = room();
	IT.give(s.inv, 'door', 2);
	put(s, 'door', 5, 2);
	A(kindAt(s, 5, 2) === 'air' && have(s, 'door') === 2, 'a door is not hung in mid-air');
	put(s, 'door', 5, 3);
	A(kindAt(s, 5, 3) === 'door' && kindAt(s, 5, 2) === 'door' && have(s, 'door') === 1, 'it stands two tiles tall on the floor');
	run(s, 'right', 60); const stopped = feet(s).x;
	tap(s, 'use', '', { tx: 5, ty: 2 });
	const open = kindAt(s, 5, 3) === 'door_open' && kindAt(s, 5, 2) === 'door_open';
	while (E.bodyCentre(s.p).x < 5 * 16 + 4) run(s, 'right'); run(s, '', 20);
	tap(s, 'use', '', { tx: 5, ty: 3 });
	const blocked = kindAt(s, 5, 3) === 'door_open';
	run(s, 'right', 40); run(s, '', 20); tap(s, 'use', '', { tx: 5, ty: 3 });
	A(stopped === 4 && open && blocked && kindAt(s, 5, 3) === 'door' && feet(s).x > 5, 'a shut door stops you; Use swings it open, both tiles; it will not shut on you; from the far side it shuts', J([stopped, open, blocked, kindAt(s, 5, 3), feet(s)]));
	pick(s, 'hammer_worn'); tap(s, 'use', '', { tx: 5, ty: 2 });
	A(kindAt(s, 5, 3) === 'air' && kindAt(s, 5, 2) === 'air' && have(s, 'door') === 2, 'the hammer takes it up whole: one door, not two');
}

// ---------- walls, furniture
{
	const s = room();
	IT.give(s.inv, 'wall_plank', 6); IT.give(s.inv, 'table', 1); IT.give(s.inv, 'lantern', 1);
	put(s, 'wall_plank', 6, 0);
	A(s.walls.get(6, 0) === 0 && have(s, 'wall_plank') === 6, 'a wall is not put up in the open sky');
	put(s, 'wall_plank', 3, 3); run(s, 'use', 40, { tx: 3, ty: 2 }); run(s, 'use', 20, { tx: 3, ty: 4 });
	A(s.walls.get(3, 3) === TL.WL.plank && s.walls.get(3, 2) === TL.WL.plank && s.walls.get(3, 4) === TL.WL.plank && have(s, 'wall_plank') === 3 && kindAt(s, 3, 3) === 'air', 'it goes up behind the air over a floor, against another wall, and behind a block too');
	pick(s, 'hammer_worn'); tap(s, 'use', '', { tx: 3, ty: 2 });
	A(s.walls.get(3, 2) === 0 && have(s, 'wall_plank') === 4, 'the hammer takes a wall down from behind open air, and gives it back');
	put(s, 'table', 4, 3); put(s, 'lantern', 4, 2);
	const stood = kindAt(s, 4, 3) === 'table' && kindAt(s, 4, 2) === 'lantern';
	run(s, 'right', 30);
	pick(s, 'hammer_worn'); tap(s, 'use', '', { tx: 4, ty: 3 });
	A(stood && feet(s).x > 3 && kindAt(s, 4, 3) === 'air' && have(s, 'table') === 1 && s.mine.work === 0, 'furniture is set down, walked past (it is no wall), and a hammer takes it up in one blow');
}

// ---------- saves
{
	const s = room();
	IT.give(s.inv, 'chest', 1); IT.give(s.inv, 'copper_helm', 1); IT.give(s.inv, 'stone', 9);
	put(s, 'chest', 3, 3); pick(s, 'pick_worn'); run(s, '', 2); tap(s, 'use', '', { tx: 3, ty: 3 });
	act(s, OPS.MOVE, s.inv.findIndex((x) => x && x.k === 'stone'), SLOT.CHEST + 7); act(s, OPS.MOVE, s.inv.findIndex((x) => x && x.k === 'copper_helm'), SLOT.EQUIP);
	const snap = E.snapshot(s), back = E.restore(JSON.parse(J(snap)));
	A(J(E.snapshot(back)) === J(snap) && back.open === s.open && back.chests[back.open][7].n === 9 && back.equip[0].k === 'copper_helm' && E.defence(back) === 2, 'the chest and what is in it, what is worn and which chest is open are in the snapshot');
	const old = JSON.parse(J(snap)); delete old.chests; delete old.emptied; delete old.open; delete old.equip; delete old.used; old.stats = { mined: 3, placed: 1 };
	const from = E.restore(old);
	A(from.open === -1 && from.equip.length === 9 && from.equip.every((x) => !x) && J(from.chests) === '{}' && from.stats.crafted === 0 && from.stats.mined === 3, 'a save from before stage 2 still loads: no chests, nothing worn');
	// actions through the tape
	const g = room(), runA = new Run(E.ENGINE, g);
	const words = [E.act(OPS.CRAFT, 0, 1), word(g, 'right', null, 3), E.act(OPS.MOVE, 2, 30), word(g, 'right use', { ax: 20, ay: 30 }), E.act(OPS.HALF, 30, 31), E.act(OPS.SORT), word(g, 'jump')];
	IT.give(g.inv, 'wood', 12); runA.keyframe();
	for (let i = 0; i < 700; i++) runA.tick(words[(i * 7 + (i >> 3)) % words.length]);
	const res = Run.resume(E.ENGINE, JSON.parse(J(runA.save())));
	A(!res.drift && hashJSON(E.snapshot(res.run.state)) === hashJSON(E.snapshot(g)) && g.stats.crafted > 0, 'action words go through the tape like buttons: a save is fast-forwarded to exactly the same pack');
}

A.done();
