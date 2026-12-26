// designwiki_pokechess_test.mjs — the wiki's PokéChess pages: every rule, piece, opening, position and habit of the rival with
// a page and a picture, and the boards, answers and numbers on them being what the game's own board and rival give.
import * as X from '../../designwiki/games/pokechess_boards.js';
import { evaluate, getPSTValue, PIECE_VALUES } from '../pokechess/ai.js';
import { gameWiki } from './gamewiki_lib.mjs';

const { WHITE, BLACK, QUEEN, KNIGHT } = X.rules;
await gameWiki({
	id: 'pokechess', min: { rules: 15, pieces: 6, openings: 20, positions: 10, rival: 7 },
	more: async ({ page, A, J, M, go }) => {
		const text = () => page.evaluate(() => document.querySelector('#content').innerText.replace(/\s+/g, ' '));
		const at = (id) => X.setOf(X.POSITIONS.find((x) => x.id === id));

		// the openings: the 20 first moves there are, and the lines the rival plays today
		A(J(X.OPENINGS.map((x) => x.id).sort()) === J([...new Set(X.start().getLegalMoves(WHITE).map(X.uci))].sort()), 'every first move has a page');
		const late = X.OPENINGS.filter((x) => X.best(X.play(X.start(), x.id)) !== x.line.split(' ')[1]).map((x) => x.name);
		A(!late.length, 'the answer to each first move is the one the rival gives', J(late));
		const quick = X.OPENINGS.filter((x) => x.line.split(' ').length < 10), off = quick.filter((x) => X.run(x.id).join(' ') !== x.line).map((x) => x.name);
		A(quick.length > 4 && !off.length, 'the lines up to the first battle are what it plays', J(off));
		const bad = X.OPENINGS.filter((x) => {
			let b = X.start(), took = 0; const seen = [], key = () => J(b.board.map((r) => r.map((p) => p && [p.side, p.piece]))), l = x.line.split(' ');
			for (const u of l) { took += X.about(b, u).battle ? 1 : 0; b = X.play(b, u); seen.push(key()); }
			return took ? took !== 1 || !X.about(X.line(X.start(), l.slice(0, -1).join(' ')), l.at(-1)).battle : seen.indexOf(seen.at(-1)) === seen.length - 1;
		}).map((x) => x.name);
		A(!bad.length, 'a line ends at its first battle, or where it starts to repeat', J(bad));

		// the positions: what their words say
		const end = (b, u, held) => X.ended(X.play(b, u, held));
		for (const id of ['scholars-mate', 'fools-mate', 'back-rank', 'ladder', 'smothered', 'mate-or-draw']) A(end(at(id), X.POSITIONS.find((x) => x.id === id).move) === 'mate', id + ' is mate');
		A(end(at('mate-or-draw'), 'g5g6') === 'draw', 'the other queen move is a stalemate');
		for (const [id, u] of [['pinned', 'e2e8'], ['take-the-checker', 'a1e1']]) { const c = X.play(at(id), u, true); A(!c.gameOver && end(c, X.best(c)) === 'king', id + ': lose the battle and the rival takes the King'); }
		const fork = X.play(at('fork'), 'd5c7');
		A(X.inCheck(fork) && fork.getLegalMoves(WHITE).concat(fork.pseudoLegalMoves(...X.sq('c7'))).some((m) => X.uci(m) === 'c7a8'), 'the fork checks the King and attacks the rook');
		A(X.best(at('worn')) === 'c5e4', 'of two rooks the rival takes the healthy one');
		A(X.best(X.board('Kh1 Ra4 Re4:20 Ph2 Pg2 | Kg8 Nc5 Pg7 Ph7', { turn: BLACK })) === 'c5a4', 'and it goes by the wounds, not by the square');

		// the boards drawn: one for every page of a position, with every piece where it stands
		const drawn = () => page.evaluate(() => { const b = document.querySelector('.gw-page-art .gw-pc-bd'); return { say: b.getAttribute('aria-label'), men: b.querySelectorAll('.gw-pc-p').length, kings: b.querySelectorAll('.is-king').length, hp: b.querySelectorAll('.gw-pc-hp').length, sq: [...b.querySelectorAll('.gw-pc-p')].map((p) => { const r = p.getBoundingClientRect(), o = b.getBoundingClientRect(); return 'abcdefgh'[Math.round((r.left - o.left) / r.width)] + (8 - Math.round((r.top - o.top) / r.height)); }).sort() }; });
		const wrong = [];
		for (const x of X.POSITIONS) {
			await go('#/pokechess/positions/' + x.id);
			const b = X.setOf(x), d = await drawn(), want = [];
			for (let r = 1; r <= 8; r++) for (let c = 1; c <= 8; c++) if (b.getPiece(r, c)) want.push(X.nameOf(r, c));
			if (J(want.sort()) !== J(d.sq) || d.kings !== 2) wrong.push(x.id);
		}
		A(!wrong.length, 'every piece of a position is drawn on its square', J(wrong));
		A((await drawn()).hp === 1, 'a wounded piece shows its HP');
		const heat = async (n) => page.evaluate((n) => [...document.querySelectorAll('.gw-rg-fig .gw-pc-bd')][n].innerText.match(/−?\d+/g).map((t) => +t.replace('−', '-')), n);
		await go('#/pokechess/pieces/knight');
		const squares = Array.from({ length: 64 }, (_, i) => [8 - (i >> 3), i % 8 + 1]);
		A(J(await heat(0)) === J(squares.map(([r, c]) => X.reach('N', X.nameOf(r, c)).length)), 'how far a knight reaches is counted by the game');
		A(J(await heat(1)) === J(squares.map(([r, c]) => getPSTValue(KNIGHT, r, c, WHITE))), 'where it belongs is what the rival adds');

		// what a wound costs, as the rival counts it
		await go('#/pokechess/pieces/queen');
		const bars = await page.evaluate(() => [...document.querySelectorAll('.gw-rg-bar')].filter((b) => /HP/.test(b.textContent)).map((b) => b.textContent.match(/(\d+)% HP(\d+)/).slice(1).map(Number)));
		const own = getPSTValue(QUEEN, 4, 4, WHITE);
		A(bars.length === 5 && bars.every(([hp, n]) => evaluate(X.board('Qd4:' + hp)) - own === n) && bars[0][1] === PIECE_VALUES[QUEEN], 'the worth of a wounded queen is the rival’s own', J(bars));

		// a position's page tells both ends of a battle
		await go('#/pokechess/positions/take-the-checker');
		const t = await text();
		A(/White’s rook takes the rook on e1/.test(t) && /Black’s rook takes the King on g1/.test(t) && /Black wins/.test(t), 'a lost battle ends with the King taken', t.slice(0, 400));
		await go('#/pokechess/rules/army');
		A(await page.evaluate(() => [...document.querySelectorAll('.gw-sect > .gw-pc-army a')].map((a) => a.getAttribute('href')).join()) === ['gardevoir', 'steelix', 'alakazam', 'rapidash', 'pikachu'].map((x) => '#/pokemon/' + x).join(), 'the example army links to its Pokémon');
	},
});
