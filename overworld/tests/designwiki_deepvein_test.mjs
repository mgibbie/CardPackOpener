// designwiki_deepvein_test.mjs — Deepvein on the design wiki (designwiki/games/deepvein.js, #/deepvein): the checks every game wiki has
// (gamewiki_lib.mjs), and its own: everything in the game is there in the game's words, and what is drawn is what the game does.
//   node overworld/tests/designwiki_deepvein_test.mjs
import { gameWiki } from './gamewiki_lib.mjs';
import * as E from '../../deepvein/js/engine.js';

const ID = 'deepvein', LV = Array.from({ length: E.LEVELS }, (_, i) => String(i + 1));
const GAME = { levels: LV, charms: Object.keys(E.CHARMS), goods: Object.keys(E.GOODS) };
const WORDS = [...Object.values(E.CHARMS).map((c) => ['charms', c]), ...Object.values(E.GOODS).map((c) => ['goods', c])];

await gameWiki({
	id: ID,
	min: { rules: 11, tiles: Object.keys(E.ORES).length + 2, levels: E.LEVELS, charms: 11, goods: 3 },
	more: async ({ page, A, J, M, go }) => {
		const lost = Object.keys(GAME).flatMap((s) => GAME[s].filter((x) => !M.pages[s].includes(x)).map((x) => s + '/' + x)), extra = Object.keys(GAME).flatMap((s) => M.pages[s].filter((x) => !GAME[s].includes(x)).map((x) => s + '/' + x));
		A(!lost.length && !extra.length, 'everything in the game is in the wiki, and nothing else', J([lost, extra]));
		const mute = [];
		for (const [s, x] of WORDS) { await go(`#/${ID}/${s}/${x.id || x.k}`); const t = await page.evaluate(() => document.querySelector('.gw-page').textContent); if (!x.text || !t.includes(x.name) || !t.includes(x.text)) mute.push([s, x.id, t.slice(0, 160)]); }
		A(WORDS.length > 8 && !mute.length, 'each page has the game’s words', J(mute.slice(0, 4)));
		const m = await page.evaluate(async () => { const w = await import('/designwiki/games/deepvein.js'); return { none: await w.undrawn(), ex: w.examples(), wall: w.exampleWall }; });
		A(!m.none.length, 'each has a picture of its own', J(m.none));
		A(m.wall.length === E.TILES && [...m.wall].every((c) => c === '*' || c === '.' || c in E.ORES), 'the wall drawn is a wall of the game', m.wall);
		// a charm's example: the same digs with it and without, played by the game's own rules
		const same = m.ex.filter((e) => !(e.with.gained > e.without.gained) && !(e.with.pay > e.without.pay) && !(e.lamps[1] > e.lamps[0]));
		A(m.ex.length >= 8 && !same.length, `each charm’s example shows it doing something (${m.ex.length})`, J(same));
	},
});
