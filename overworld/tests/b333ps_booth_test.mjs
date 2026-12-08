// b333ps_booth_test.mjs — b333ps simulator, stage 16: the studio's game (b333ps/js/booth.js): a falling-block puzzle
// of our own, where 24 cleared lines is a song. Node only: whole sessions are played here by a simple player.
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const imp = (f) => import(pathToFileURL(path.resolve(HERE, '../..', f)).href);
const BT = await imp('b333ps/js/booth.js'), DY = await imp('b333ps/js/day.js'), SH = await imp('b333ps/js/shops.js'), T = await imp('b333ps/js/talk.js');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify, B = BT.BOOTH;

{
	const P = B.PIECES, ids = new Set(P.map((p) => p.id)), cols = new Set(P.map((p) => p.colour)), sizes = P.map((p) => p.cells.length);
	A(B.W === 10 && B.H === 20 && B.BARS === 24 && P.length === 9 && ids.size === 9 && cols.size === 9 && sizes.includes(3) && sizes.includes(4) && sizes.every((n) => n === 3 || n === 4) && P.every((p) => p.name), 'a 10 by 20 board, 24 bars to a song, and nine pieces of our own: threes and fours, each a part of the beat with its own colour');
	A(BT.fallEvery(0) === B.FALL && BT.fallEvery(3) === B.FALL && BT.fallEvery(4) === B.FALL - B.FASTER && BT.fallEvery(23) < BT.fallEvery(8) && BT.fallEvery(999) === B.FASTEST, 'it falls faster every four bars, and never faster than its fastest');
}
{
	// kept part-way and gone on with (a reload): the same board, the same piece, and the same pieces to come
	const a = BT.makeBooth(4242); const moves = ['left', 'drop', 'turn', 'right', 'right', 'drop', 'left', 'left', 'left', 'drop', 'turn', 'drop', 'right', 'drop'];
	for (const m of moves) { a.press(m); for (let i = 0; i < 20; i++) a.tick(); }
	const kept = JSON.parse(J(a.keep())), b = BT.makeBooth(4242, kept), same = () => J([a.board, a.piece, a.next, a.bars, a.t, a.since]) === J([b.board, b.piece, b.next, b.bars, b.t, b.since]);
	const first = same(); let all = true, locks = 0;
	for (let i = 0; i < 4000 && !a.over && !a.won; i++) { const m = ['left', 'right', 'turn', 'drop', 'down'][(i * 7) % 5]; if (i % 9 === 0) { a.press(m); b.press(m); } const ea = a.tick(), eb = b.tick(); locks += ea.filter((e) => e.k === 'lock').length; if (J(ea) !== J(eb) || !same()) { all = false; break; } }
	A(kept && kept.seed === 4242 && kept.board.length === B.H && first && all && locks > 3, 'a session kept part-way goes on as it would have: the same board and piece, and the same pieces after (' + locks + ' more locked, alike)');
	const fresh = J(BT.makeBooth(4242).keep()), bad = [{ ...kept, seed: 1 }, { ...kept, board: kept.board.slice(1) }, { ...kept, board: kept.board.map(() => '1'.repeat(B.W)) }, { ...kept, piece: { ...kept.piece, k: 99 } }, { ...kept, bars: 24 }, { ...kept, drawn: -1 }, 'x', { seed: 4242 }];
	A(bad.every((k) => J(BT.makeBooth(4242, k).keep()) === fresh) && (() => { const w = BT.makeBooth(5); w.over = true; return w.keep() === null; })(), 'a kept session that does not add up starts a fresh one; one that has ended is not kept');
}
{
	// a session begins with a piece at the top and one to come; left alone the piece falls and locks, and the next comes
	const g = BT.makeBooth(7), k0 = g.piece.k, n0 = g.next, y0 = Math.min(...g.cells().map((c) => c[1]));
	A(g.piece && y0 === 0 && g.cells().length === B.PIECES[k0].cells.length && g.bars === 0 && !g.won && !g.over && g.board.every((r) => r.every((c) => c === 0)), 'a session starts with an empty tape, a piece at the top and another to come');
	let ticks = 0, locked = 0; while (!locked && ticks < 5000) { ticks++; for (const e of g.tick()) if (e.k === 'lock') locked++; }
	const filled = g.board.flat().filter(Boolean).length;
	A(locked === 1 && ticks > B.FALL * 15 && ticks <= B.FALL * 20 && filled === B.PIECES[k0].cells.length && g.board[B.H - 1].some(Boolean) && g.piece && g.piece.k === n0, 'left alone, it falls a row every ' + B.FALL + ' ticks, lands on the floor, and the next piece comes', J([ticks, filled]));
	// moving: to the walls and no further; a drop lands it where its shadow was
	const h = BT.makeBooth(7); let l = 0, r = 0; while (h.press('left')) l++; const atLeft = Math.min(...h.cells().map((c) => c[0])); while (h.press('right')) r++; const atRight = Math.max(...h.cells().map((c) => c[0]));
	const sy = h.shadow(), cellsThere = h.cells({ ...h.piece, y: sy }), wasK = h.piece.k; h.press('drop'); const ev = h.tick();
	A(atLeft === 0 && atRight === B.W - 1 && l > 0 && r > l && !h.press('nope') && cellsThere.every(([x, y]) => h.board[y][x] === 1 + wasK) && ev.some((e) => e.k === 'lock') && Math.max(...cellsThere.map((c) => c[1])) === B.H - 1, 'left and right go to the walls and stop; a drop puts it where its shadow was, on the floor');
	// turning: four turns come back to where it began, and a turn against a wall slides off it
	const t = BT.makeBooth(3); while (B.PIECES[t.piece.k].id !== 'bass') { t.press('drop'); t.tick(); }
	const shape0 = J(t.cells().map(([x, y]) => [x - t.piece.x, y - t.piece.y])); t.press('turn'); const up = t.cells(); t.press('turn'); t.press('turn'); t.press('turn');
	A(new Set(up.map((c) => c[0])).size === 1 && up.length === 4 && J(t.cells().map(([x, y]) => [x - t.piece.x, y - t.piece.y])) === shape0, 'the bass (four in a row) stands up when turned, and four turns bring it back');
	t.press('turn'); while (t.press('right')); const turned = t.press('turn');
	A(turned && t.cells().every(([x]) => x >= 0 && x < B.W) && Math.max(...t.cells().map((c) => c[0])) === B.W - 1, 'turned against the wall, it slides off the wall instead of refusing');
}
{
	// a full line is a bar: it goes, what is above comes down
	const g = BT.makeBooth(11); g.board[B.H - 1] = new Array(B.W).fill(1); g.board[B.H - 2][0] = 2;
	const need = g.cells({ ...g.piece, y: g.shadow() }); for (let x = 0; x < B.W; x++) g.board[B.H - 1][x] = 1; for (const [x, y] of need) if (y === g.shadow() + Math.max(...g.cells().map((c) => c[1] - g.piece.y))) { /* set below */ }
	const h = BT.makeBooth(11), land = h.cells({ ...h.piece, y: h.shadow() }), low = Math.max(...land.map((c) => c[1])), holes = land.filter((c) => c[1] === low).map((c) => c[0]);
	h.board[B.H - 1] = Array.from({ length: B.W }, (q, x) => (holes.includes(x) ? 0 : 1)); h.board[B.H - 2][9] = holes.includes(9) ? 0 : 3;
	h.press('drop'); const ev = h.tick(), bar = ev.find((e) => e.k === 'bars');
	A(bar && bar.n === 1 && bar.bars === 1 && h.bars === 1 && h.board.length === B.H && h.board[0].every((c) => c === 0) && h.board.every((r) => r.some((c) => !c)), 'a line filled across is a bar on tape: it goes, and the rows above come down', J(ev));
	// the 24th bar wins; a tape full to the top loses
	const w = BT.makeBooth(11), land2 = w.cells({ ...w.piece, y: w.shadow() }), low2 = Math.max(...land2.map((c) => c[1])), holes2 = land2.filter((c) => c[1] === low2).map((c) => c[0]);
	w.bars = 23; w.board[B.H - 1] = Array.from({ length: B.W }, (q, x) => (holes2.includes(x) ? 0 : 1)); w.press('drop'); const we = w.tick();
	A(w.won && !w.over && we.some((e) => e.k === 'won') && w.bars === 24 && !w.press('left') && w.tick().length === 0, 'the 24th bar is a song: the session is won, and takes no more presses');
	const o = BT.makeBooth(11); let over = false, n = 0; while (!over && n < 400) { o.press('drop'); n++; for (const e of o.tick()) if (e.k === 'over') over = true; }
	A(over && o.over && !o.won && n < 60 && o.bars === 0 && !o.press('drop'), 'dropped straight down every time, the tape fills to the top in ' + n + ' pieces: the take is scrapped');
}
{
	// whole sessions, by a simple player (it tries every place and turn for the piece, and takes the flattest): it wins
	const turnsOf = (cells) => { const out = []; let c = cells.map((q) => [q[0], q[1]]); for (let r = 0; r < 4; r++) { const mx = Math.min(...c.map((q) => q[0])), my = Math.min(...c.map((q) => q[1])); out.push(c.map((q) => [q[0] - mx, q[1] - my])); c = c.map(([x, y]) => [-y, x]); } return out; };
	const TURNS = B.PIECES.map((p) => turnsOf(p.cells));
	const scoreOf = (board) => { let holes = 0, high = 0, bump = 0, lines = 0; const tops = []; for (let x = 0; x < B.W; x++) { let top = B.H; for (let y = 0; y < B.H; y++) if (board[y][x]) { top = y; break; } tops.push(B.H - top); for (let y = top + 1; y < B.H; y++) if (!board[y][x]) holes++; } for (const row of board) if (row.every(Boolean)) lines++; high = Math.max(...tops); for (let x = 1; x < B.W; x++) bump += Math.abs(tops[x] - tops[x - 1]); return lines * 8 - holes * 6 - high * 0.6 - bump * 0.5 - tops.reduce((a, b) => a + b, 0) * 0.15; };
	const play = (seed) => {
		const g = BT.makeBooth(seed); let pieces = 0, ticks = 0, bags = [];
		while (!g.won && !g.over && pieces < 600) {
			const k = g.piece.k; bags.push(k); let best = null;
			for (let r = 0; r < 4; r++) { const shape = TURNS[k][r], w = Math.max(...shape.map((c) => c[0])) + 1; for (let x = 0; x <= B.W - w; x++) { let y = 0; const fits = (yy) => shape.every(([cx, cy]) => cy + yy < B.H && !g.board[cy + yy][cx + x]); if (!fits(0)) continue; while (fits(y + 1)) y++; const board = g.board.map((row) => row.slice()); for (const [cx, cy] of shape) board[cy + y][cx + x] = 1; const s = scoreOf(board); if (!best || s > best.s) best = { s, r, x }; } }
			if (!best) { g.press('drop'); } else { for (let i = 0; i < best.r; i++) g.press('turn'); for (let i = 0; i < 12 && g.piece.x > best.x; i++) g.press('left'); for (let i = 0; i < 12 && g.piece.x < best.x; i++) g.press('right'); g.press('drop'); }
			pieces++; g.tick(); ticks++;
		}
		return { won: g.won, over: g.over, bars: g.bars, pieces, bags };
	};
	const runs = [1, 2, 3, 4, 5, 6, 7, 8].map(play), wins = runs.filter((q) => q.won).length;
	A(wins >= 7 && runs.filter((q) => q.won).every((q) => q.bars >= 24 && q.pieces > 55 && q.pieces < 140), 'a simple player records a song in ' + wins + ' of 8 sessions (about ' + Math.round(runs.reduce((n, q) => n + q.pieces, 0) / 8) + ' pieces each): it can be done', J(runs.map((q) => [q.won, q.bars, q.pieces])));
	const first9 = runs[0].bags.slice(0, 9), again = play(1);
	A(new Set(first9).size === 9 && J(again.bags) === J(runs[0].bags) && J(play(2).bags) !== J(runs[0].bags), 'every piece comes once before any comes twice; the same seed is the same session, another seed another');
}
{
	// Sokin, and the save
	const st = { cash: 100, spent: 0, cut: 2, rec: 0 }, ctx = { wallet: () => st.cash - st.spent, spend(n) { if (st.cash - st.spent < n) return false; st.spent += n; return true; }, step: 0, room: () => 9, give: () => 1, cut: () => st.cut, record: () => { st.rec++; } };
	const tree = SH.treeFor({ id: 'studio' }), t = T.makeTalk(tree, ctx);
	A(T.checkTree(tree, ctx).length === 0 && T.checkTree(tree, { ...ctx, wallet: () => 0, cut: () => 0 }).length === 0 && /\$40 the session/.test(t.says()) && /cut 2 in here/.test(t.says()) && t.choices()[0].text === 'Book a session · $40', 'Sokin at The Booth: $40 a session, and she knows how many he has cut', t.says());
	const booked = t.pick(0);
	A(booked.ok && booked.done && st.spent === 40 && st.rec === 1, 'booking pays the forty and the session begins');
	const broke = T.makeTalk(tree, { ...ctx, wallet: () => 10 });
	A(!broke.choices()[0].ok && broke.choices()[0].why === 'Not enough money' && !broke.pick(0).ok && st.rec === 1, 'without the forty there is no session');
	const old = { v: 1, day: 3, cash: 100, xp: 40, delivered: 6, stars: [5], owned: ['hatch'], ride: 'hatch', gear: [] }, read = DY.readSave(old), sum = { total: 0, xp: 0, orders: 0 };
	A(read.cut === 0 && DY.freshSave().cut === 0 && DY.sleep(read, sum, [], {}, { inv: [], boot: [], cut: 3 }).cut === 3 && DY.sleep({ ...read, cut: 5 }, sum, [], {}, { inv: [], boot: [], cut: 2 }).cut === 5 && DY.sleep({ ...read, cut: 5 }, sum, [], {}).cut === 5 && DY.readSave({ ...old, cut: -4 }).cut === 0 && DY.readSave({ ...old, cut: 1e9 }).cut === 9999, 'a save keeps how many songs are recorded: none before the studio, never fewer after a night, and no nonsense');
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
