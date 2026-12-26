// designwiki_loaded_test.mjs — Loaded on the design wiki (designwiki/games/loaded.js, #/loaded): the checks every game wiki has
// (gamewiki_lib.mjs), and its own: everything in the game is there in the game's words, and what is drawn is what the game does.
//   node overworld/tests/designwiki_loaded_test.mjs
import { gameWiki } from './gamewiki_lib.mjs';
import * as E from '../../loaded/js/engine.js';

const ID = 'loaded', LV = Array.from({ length: E.LEVELS }, (_, i) => String(i + 1));
const GAME = { combos: [...E.COMBO_ORDER], dice: Object.keys(E.DICE_KINDS), levels: LV, charms: Object.keys(E.CHARMS) };
const WORDS = Object.values(E.CHARMS).map((c) => ['charms', c]);

await gameWiki({
	gl: true,
	id: ID,
	min: { rules: 10, combos: 9, dice: 9, levels: E.LEVELS, charms: 12 },
	more: async ({ page, A, J, M, go }) => {
		const lost = Object.keys(GAME).flatMap((s) => GAME[s].filter((x) => !M.pages[s].includes(x)).map((x) => s + '/' + x)), extra = Object.keys(GAME).flatMap((s) => M.pages[s].filter((x) => !GAME[s].includes(x)).map((x) => s + '/' + x));
		A(!lost.length && !extra.length, 'everything in the game is in the wiki, and nothing else', J([lost, extra]));
		const mute = [];
		for (const [s, x] of WORDS) { await go(`#/${ID}/${s}/${x.id || x.k}`); const t = await page.evaluate(() => document.querySelector('.gw-page').textContent); if (!x.text || !t.includes(x.name) || !t.includes(x.text)) mute.push([s, x.id, t.slice(0, 160)]); }
		A(WORDS.length > 8 && !mute.length, 'each page has the game’s words', J(mute.slice(0, 4)));
		const m = await page.evaluate(async (order) => { const w = await import('/designwiki/games/loaded.js'); return { none: await w.undrawn(), ex: w.examples(), chance: order.map((c) => w.chance(c)) }; }, GAME.combos);
		A(!m.none.length, 'each has a picture of its own', J(m.none));
		const odd = Object.entries(m.ex.show).filter(([c, v]) => E.findCombo(v).id !== c);
		A(Object.keys(m.ex.show).length === 9 && !odd.length, 'the dice drawn for a combo make that combo', J(odd));
		// how often one roll makes each: counted here over all 7,776 rolls
		const n = {}; for (let i = 0; i < 7776; i++) { const c = E.findCombo([0, 1, 2, 3, 4].map((k) => Math.floor(i / 6 ** k) % 6 + 1)).id; n[c] = (n[c] || 0) + 1; }
		A(GAME.combos.every((c, i) => Math.abs(m.chance[i] - (n[c] || 0) / 7776) < 1e-9), 'the odds said are the real ones', J([m.chance, n]));
		const same = m.ex.charms.filter((e) => !(e.with.score > e.without.score));
		A(m.ex.charms.length >= 9 && !same.length, `each charm’s example shows it raising the score (${m.ex.charms.length})`, J(same));
	},
});
