// pokechess_rules_test.mjs — PokéChess, what a FAILED capture does to the rules of chess (it is the one thing the game
// has that chess has not: the attacker is gone and the turn passes, so its own King can be left open):
//   - the other side may take that King, and the game ends there (it used to play on with no King on the board);
//   - the AI does take it, at every depth, and values the game as won;
//   - an en passant right ends with the turn it was for, even when that turn was a failed capture;
//   - the engine's own perft counts still hold (overworld/pokechess/perft.test.mjs);
//   - on the page: the player's failed capture while in check loses the game to "King taken", not to a checkmate.
//   node overworld/tests/pokechess_rules_test.mjs        (screenshots: SHOTS=<dir>)
// Covers overworld/pokechess/board.js, overworld/pokechess/ai.js, overworld/pokechess/game.js.
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import { makeAsserter, startServer, launch, waitFor } from './ow_controls_lib.mjs';
import { ChessBoard, WHITE, BLACK, PAWN, KNIGHT, ROOK, QUEEN, KING } from '../pokechess/board.js';
import { getBestMove } from '../pokechess/ai.js';

const R = makeAsserter(), A = R.A;
const HERE = path.dirname(fileURLToPath(import.meta.url));
const put = (list, turn = WHITE) => { const b = new ChessBoard(); for (const [r, c, p, s] of list) b.setPiece(r, c, p, s, p === KING ? null : { curHP: 10, maxHP: 10 }, p === KING); b.turn = turn; return b; };
const find = (b, fr, fc, tr, tc) => b.getLegalMoves().find((m) => m.fromRow === fr && m.fromCol === fc && m.toRow === tr && m.toCol === tc);

// ---------------------------------------------------------------- the King left open
{
	// White is in check from the rook on e5, the queen on a5 tries to take it, and loses its battle
	const start = [[1, 5, KING, WHITE], [8, 1, KING, BLACK], [5, 5, ROOK, BLACK], [5, 1, QUEEN, WHITE]];
	const b = put(start);
	A(b.isInCheck(WHITE), 'setup: White is in check');
	const lost = b.captureFailed(find(b, 5, 1, 5, 5));
	A(lost && lost.piece === QUEEN && b.isEmpty(5, 1) && b.capturedPieces[BLACK].includes(lost), 'a failed capture: the attacker is off the board and counts as taken by the other side');
	A(b.turn === BLACK && !b.gameOver, 'a failed capture: the turn passes and the game goes on');
	for (const d of [1, 2, 3]) { const m = getBestMove(b, d); A(m && m.toRow === 1 && m.toCol === 5, `the AI takes an open King (depth ${d})`, JSON.stringify(m)); }
	const taken = b.makeMove(getBestMove(b, 3));
	A(taken && taken.piece === KING && b.gameOver && b.kingTaken && b.result === 'black', 'taking the King ends the game for the side that took it', JSON.stringify([b.gameOver, b.kingTaken, b.result]));
}
{
	// a mate next turn is worth no more than the King now: Black could also mate (next turn), and takes the King
	const b = put([[1, 1, KING, WHITE], [2, 1, PAWN, WHITE], [2, 2, PAWN, WHITE], [8, 8, KING, BLACK], [2, 8, ROOK, BLACK], [8, 3, QUEEN, BLACK], [5, 1, ROOK, BLACK], [1, 6, ROOK, BLACK]], BLACK);
	const m = getBestMove(b, 3);
	A(m && m.toRow === 1 && m.toCol === 1, 'the AI takes the King before it looks for a mate', JSON.stringify(m));
}
{
	// a shield that attacks and loses opens its own King: Black's rook on e4 shields the King on e8 from the rook on e1
	const b = put([[1, 1, KING, WHITE], [1, 5, ROOK, WHITE], [8, 5, KING, BLACK], [4, 5, ROOK, BLACK], [4, 1, PAWN, WHITE]], BLACK);
	const m = find(b, 4, 5, 4, 1);
	A(!m, 'setup: the shielding rook may not leave the file (it is pinned)');
	const up = find(b, 4, 5, 1, 5);
	A(!!up, 'setup: but it may take the rook that pins it');
	b.captureFailed(up);
	const k = find(b, 1, 5, 8, 5);
	A(!!k, 'the player may take the open King');
	b.makeMove(k);
	A(b.gameOver && b.kingTaken && b.result === 'white', 'and wins', b.result);
}
{
	// taking the King is legal even when it leaves the taker's own King attacked: the game is over
	const b = put([[1, 5, KING, WHITE], [2, 5, ROOK, WHITE], [8, 5, ROOK, BLACK], [2, 1, KING, BLACK]]);
	A(!!find(b, 2, 5, 2, 1), 'a pinned piece may still take the King');
}
{
	// an ordinary mate is still a mate, not a King taken
	const b = put([[1, 1, KING, WHITE], [7, 1, ROOK, WHITE], [6, 2, ROOK, WHITE], [8, 8, KING, BLACK]]);
	b.makeMove(find(b, 6, 2, 8, 2));
	A(b.gameOver && b.result === 'white' && !b.kingTaken, 'a checkmate is not a King taken');
}

// ---------------------------------------------------------------- en passant
{
	const b = put([[1, 5, KING, WHITE], [8, 5, KING, BLACK], [2, 4, PAWN, WHITE], [4, 3, PAWN, BLACK], [4, 8, KNIGHT, BLACK], [3, 6, PAWN, WHITE], [7, 8, PAWN, BLACK]]);
	b.makeMove(find(b, 2, 4, 4, 4));
	A(b.getLegalMoves().some((m) => m.special === 'en_passant'), 'setup: Black may take en passant');
	b.captureFailed(b.getLegalMoves().find((m) => m.special === 'en_passant'));
	A(b.enPassantTarget === null && !!b.getPiece(4, 4) && b.isEmpty(4, 3), 'a failed en passant: the pawn that ran past stays, the right is gone');
}

// ---------------------------------------------------------------- perft
{
	let out = '', ok = true;
	try { out = execFileSync(process.execPath, [path.join(HERE, '../pokechess/perft.test.mjs')], { encoding: 'utf8' }); } catch (e) { ok = false; out = String(e.stdout || e.message); }
	A(ok, 'the move counts of the engine (perft) still hold', out.slice(-300));
}

// ---------------------------------------------------------------- the page
const { server, port } = await startServer();
const browser = await launch();
try {
	const page = await browser.newPage();
	await page.setViewport({ width: 1400, height: 1000 });
	const errors = [];
	page.on('pageerror', (e) => errors.push(String(e.message)));
	await page.evaluateOnNewDocument(() => {
		window.__drawn = new Set();
		const ft = CanvasRenderingContext2D.prototype.fillText;
		CanvasRenderingContext2D.prototype.fillText = function (t, ...a) { window.__drawn.add(String(t)); return ft.call(this, t, ...a); };
	});
	await page.goto(`http://localhost:${port}/overworld/pokechess.html`, { waitUntil: 'domcontentloaded' });
	A(await waitFor(() => page.evaluate(() => window.__pokechess && window.__pokechess.phase === 'player'), 60000), 'page: a game starts');
	await page.evaluate(() => {
		const g = window.__pokechess, b = g.board, mon = b.getPiece(1, 4).pokemon, foe = b.getPiece(8, 4).pokemon;
		for (let r = 1; r <= 8; r++) for (let c = 1; c <= 8; c++) b.board[r][c] = null;
		b.setPiece(1, 5, 6, 1, null, true); b.setPiece(8, 1, 6, 2, null, true);
		b.setPiece(5, 1, 5, 1, mon, false); b.setPiece(5, 5, 4, 2, foe, false);
		g.battle.startTrainer = (_a, _b, _c, done) => done('defeat');   // (the player's Pokémon loses the battle)
		g.doMove(b.getLegalMoves().find((m) => m.fromRow === 5 && m.fromCol === 1 && m.toRow === 5 && m.toCol === 5));
	});
	A(await waitFor(() => page.evaluate(() => window.__pokechess.phase === 'gameover'), 15000), 'page: the rival takes the open King and the game ends', await page.evaluate(() => window.__pokechess.phase));
	A(await waitFor(() => page.evaluate(() => [...window.__drawn].some((t) => /King taken.*you lose/.test(t))), 5000), 'page: the end says the King was taken', await page.evaluate(() => [...window.__drawn].slice(-12).join(' | ')));
	A(!(await page.evaluate(() => [...window.__drawn].some((t) => /Checkmate/.test(t)))), 'page: and does not call it a checkmate');
	if (process.env.SHOTS) await page.screenshot({ path: path.join(process.env.SHOTS, 'pokechess_king_taken.png') });
	// a battle on the board is between the two pieces and nothing else: no bag from the overworld save, and no EXP
	await page.goto(`http://localhost:${port}/overworld/pokechess.html`, { waitUntil: 'domcontentloaded' });
	A(await waitFor(() => page.evaluate(() => window.__pokechess && window.__pokechess.phase === 'player'), 60000), 'battle: a new game starts');
	await page.evaluate(() => {
		window.__drawn.clear();
		const g = window.__pokechess, b = g.board, mon = b.getPiece(1, 4).pokemon, foe = b.getPiece(8, 4).pokemon;
		for (let r = 1; r <= 8; r++) for (let c = 1; c <= 8; c++) b.board[r][c] = null;
		b.setPiece(1, 5, 6, 1, null, true); b.setPiece(8, 1, 6, 2, null, true);
		b.setPiece(5, 1, 5, 1, mon, false); b.setPiece(5, 5, 4, 2, foe, false);
		window.__me = mon; window.__foe = foe; window.__start = { level: mon.level, exp: mon.exp, evs: JSON.stringify(mon.evs || null) };
		g.doMove(b.getLegalMoves().find((m) => m.fromRow === 5 && m.fromCol === 1 && m.toRow === 5 && m.toCol === 5));
	});
	const ph = () => page.evaluate(() => window.__pokechess.battle.active?.phase || null);
	const press = async (k) => { await page.keyboard.press(k); await new Promise((r) => setTimeout(r, 60)); };
	const toMenu = async () => { for (let i = 0; i < 200 && (await ph()) !== 'menu'; i++) await press('z'); return ph(); };
	A((await toMenu()) === 'menu', 'battle: the real battle reaches its menu', await ph());
	if (process.env.SHOTS) await page.screenshot({ path: path.join(process.env.SHOTS, 'pokechess_nobag.png') });
	await page.evaluate(() => { window.__pokechess.battle.active.menuIdx = 1; });
	await press('z');
	const afterBag = await ph();
	A(afterBag !== 'bag', 'battle: BAG does not open', afterBag);
	A(await waitFor(() => page.evaluate(() => [...window.__drawn].some((t) => /no BAG/.test(t))), 4000), 'battle: and it says why', await page.evaluate(() => [...window.__drawn].slice(-15).join(' | ')));
	if (afterBag === 'bag') await press('x');
	A((await toMenu()) === 'menu', 'battle: back to the menu, with no turn spent', await ph());
	await page.evaluate(async () => {
		const { makeMove } = await import('/overworld/battle.js'), g = window.__pokechess;   // (a hit that always lands and always hurts)
		window.__me.moves = [makeMove('swift', g.battle.data)]; window.__me.ability = window.__foe.ability = null; window.__foe.types = ['Normal'];
		window.__foe.curHP = 1; window.__me.stats.spe = 999; window.__me.stats.atk = window.__me.stats.spa = 999; window.__pokechess.battle.active.menuIdx = 0; });
	for (let i = 0; i < 400 && (await page.evaluate(() => window.__pokechess.phase)) === 'battle'; i++) {
		await page.evaluate(() => { window.__me.curHP = window.__me.maxHP; });
		await press('z');
	}
	const end = await page.evaluate(() => ({ phase: window.__pokechess.phase, foe: window.__foe.curHP, now: { level: window.__me.level, exp: window.__me.exp, evs: JSON.stringify(window.__me.evs || null) }, was: window.__start, said: [...window.__drawn].filter((t) => /EXP|Exp|for winning/.test(t)) }));
	A(end.phase !== 'battle' && end.foe <= 0, 'battle: the player won it', JSON.stringify(end));
	A(JSON.stringify(end.now) === JSON.stringify(end.was), 'battle: the winner is as it was: no level, EXP or EVs gained', JSON.stringify(end));
	A(!end.said.some((t) => /gained|for winning/.test(t)), 'battle: no EXP or prize money is announced', JSON.stringify(end.said));
	A(errors.length === 0, 'page: no errors', errors.join(' | '));
} finally { await browser.close(); server.close(); }
console.log(`
${R.pass} passed, ${R.fail} failed`);
process.exit(R.fail ? 1 : 0);
