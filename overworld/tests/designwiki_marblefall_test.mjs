// designwiki_marblefall_test.mjs — Marblefall on the design wiki (designwiki/games/marblefall.js, #/marblefall): the checks every game wiki has
// (gamewiki_lib.mjs), and its own: everything in the game is there in the game's words, and what is drawn is what the game does.
//   node overworld/tests/designwiki_marblefall_test.mjs
import { gameWiki } from './gamewiki_lib.mjs';
import * as E from '../../marblefall/js/engine.js';

const ID = 'marblefall', LV = Array.from({ length: E.LEVELS }, (_, i) => String(i + 1));
const GAME = { bins: [...new Set(E.BINS.map((b) => b.k))], levels: LV, charms: Object.keys(E.CHARMS) };
const WORDS = Object.values(E.CHARMS).map((c) => ['charms', c]);

await gameWiki({
	id: ID,
	min: { rules: 9, pegs: Object.keys(E.KINDS).length, bins: 3, levels: E.LEVELS, charms: 12 },
	more: async ({ page, A, J, M, go }) => {
		const lost = Object.keys(GAME).flatMap((s) => GAME[s].filter((x) => !M.pages[s].includes(x)).map((x) => s + '/' + x)), extra = Object.keys(GAME).flatMap((s) => M.pages[s].filter((x) => !GAME[s].includes(x)).map((x) => s + '/' + x));
		A(!lost.length && !extra.length, 'everything in the game is in the wiki, and nothing else', J([lost, extra]));
		const mute = [];
		for (const [s, x] of WORDS) { await go(`#/${ID}/${s}/${x.id || x.k}`); const t = await page.evaluate(() => document.querySelector('.gw-page').textContent); if (!x.text || !t.includes(x.name) || !t.includes(x.text)) mute.push([s, x.id, t.slice(0, 160)]); }
		A(WORDS.length > 8 && !mute.length, 'each page has the game’s words', J(mute.slice(0, 4)));
		A(M.pages.pegs.length === Object.keys(E.KINDS).length, 'every kind of peg has a page', J([M.pages.pegs, Object.keys(E.KINDS)]));
		const m = await page.evaluate(async () => { const w = await import('/designwiki/games/marblefall.js'); return { none: await w.undrawn(), ex: w.examples() }; });
		A(!m.none.length, 'each has a picture of its own', J(m.none));
		// a drop with the charm, or with the peg on the board, beside the same drop without
		const gain = (a, b) => b.score > a.score || (b.coins || 0) > (a.coins || 0), flat = m.ex.pegs.filter((p) => p.k !== '.' && p.k !== 'p' && !gain(p.plain, p.with)).map((p) => p.k);
		A(m.ex.pegs.length === M.pages.pegs.length && !flat.length, 'each special peg’s drop shows it paying', J(flat));
		const same = m.ex.charms.filter((e) => !gain(e.without, e.with)).map((e) => e.id);
		A(m.ex.charms.length >= 8 && !same.length && m.ex.rubber[1] > m.ex.rubber[0], `each charm’s drop shows it helping (${m.ex.charms.length})`, J([same, m.ex.rubber]));
	},
});
