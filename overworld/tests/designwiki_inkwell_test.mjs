// designwiki_inkwell_test.mjs — Inkwell on the design wiki (designwiki/games/inkwell.js, #/inkwell): the checks every game wiki has
// (gamewiki_lib.mjs), and its own: everything in the game is there in the game's words, and what is drawn is what the game does.
//   node overworld/tests/designwiki_inkwell_test.mjs
import { gameWiki } from './gamewiki_lib.mjs';
import fs from 'node:fs';
import * as E from '../../inkwell/js/engine.js';

const ID = 'inkwell', LV = Array.from({ length: E.LEVELS }, (_, i) => String(i + 1));
const GAME = { lengths: Array.from({ length: E.MAX_WORD - E.MIN_WORD + 1 }, (_, i) => String(i + E.MIN_WORD)), letters: Object.keys(E.CHIPS).map((l) => l.toLowerCase()).sort(), levels: LV, charms: Object.keys(E.CHARMS) };
const WORDS = Object.values(E.CHARMS).map((c) => ['charms', c]);
const DICT = new Set(fs.readFileSync(new URL(`../../inkwell/data/words_v${E.DICT_VERSION}.txt`, import.meta.url), 'utf8').split(/\s+/));
const count = (s) => [...s].reduce((a, c) => ({ ...a, [c]: (a[c] || 0) + 1 }), {}), BAG = count(E.START_BAG);

await gameWiki({
	id: ID,
	min: { rules: 10, lengths: 7, letters: 26, tiles: Object.keys(E.TILE_KINDS).length + 1, levels: E.LEVELS, charms: 13 },
	more: async ({ page, A, J, M, go }) => {
		const lost = Object.keys(GAME).flatMap((s) => GAME[s].filter((x) => !M.pages[s].includes(x)).map((x) => s + '/' + x)), extra = Object.keys(GAME).flatMap((s) => M.pages[s].filter((x) => !GAME[s].includes(x)).map((x) => s + '/' + x));
		A(!lost.length && !extra.length, 'everything in the game is in the wiki, and nothing else', J([lost, extra]));
		const mute = [];
		for (const [s, x] of WORDS) { await go(`#/${ID}/${s}/${x.id || x.k}`); const t = await page.evaluate(() => document.querySelector('.gw-page').textContent); if (!x.text || !t.includes(x.name) || !t.includes(x.text)) mute.push([s, x.id, t.slice(0, 160)]); }
		A(WORDS.length > 8 && !mute.length, 'each page has the game’s words', J(mute.slice(0, 4)));
		const m = await page.evaluate(async () => { const w = await import('/designwiki/games/inkwell.js'); return { none: await w.undrawn(), ex: w.examples() }; });
		A(!m.none.length, 'each has a picture of its own', J(m.none));
		const not = m.ex.words.filter((w) => !DICT.has(w.toLowerCase())), short = m.ex.words.filter((w) => w.length > E.MAX_WORD || Object.entries(count(w)).some(([l, n]) => n > (BAG[l] || 0)));
		A(m.ex.words.length > 60 && !not.length && !short.length, `every word drawn is in the game’s dictionary and can be spelt from its bag (${m.ex.words.length})`, J([not, short]));
		const same = m.ex.charms.flatMap((c) => c.each.filter(([, a, b]) => !(b > a)).map((x) => [c.id, ...x]));
		A(m.ex.charms.length >= 8 && !same.length, 'each charm raises every word shown with it', J(same));
	},
});
