// designwiki_geekchess_test.mjs — Geek Chess on the design wiki (designwiki/games/geekchess.js, #/geekchess): the checks every
// game wiki has (gamewiki_lib.mjs), and its own: everything in the game is there, with its words and a picture of its own.
//   node overworld/tests/designwiki_geekchess_test.mjs
import { gameWiki } from './gamewiki_lib.mjs';
import '../../geekchess/js/engine.js';
const C = '../../geekchess/js/content/', from = (f) => import(C + f + '.js');
const { PIECES } = await from('pieces'), { GAMBITS } = await from('gambits'), { RELICS } = await from('relics'), { POTIONS } = await from('potions'), { BOOSTS } = await from('boosts');
const { UNITS } = await from('units'), { TERRAIN } = await from('terrain'), { ITEMS } = await from('items'), { COINS } = await from('coins'), { LADDERS } = await from('ladders');
const { UGAMBITS, RULER_UPGRADES } = await from('usurp'), { RULESETS } = await from('rulesets');
const { EVENTS } = await import('../../geekchess/js/rrun.js');
const keys = Object.keys, GAME = { gambits: keys(GAMBITS), relics: keys(RELICS), potions: keys(POTIONS), boosts: keys(BOOSTS), units: keys(UNITS), squares: keys(TERRAIN), dealings: keys(UGAMBITS), upgrades: keys(RULER_UPGRADES), events: keys(EVENTS), ladders: keys(LADDERS) };

await gameWiki({
	id: 'geekchess',
	min: { rulesets: 4, pieces: 20, badges: 18, foes: 60, ...Object.fromEntries(keys(GAME).map((k) => [k, GAME[k].length])) },
	more: async ({ page, A, J, M, go }) => {
		const lost = keys(GAME).flatMap((s) => GAME[s].filter((x) => !M.pages[s].includes(x)).map((x) => s + '/' + x));
		A(!lost.length, 'every gambit, relic, consumable, boost, unit, square, upgrade, event and ladder in the game is in the wiki', J(lost.slice(0, 8)));
		const badges = [...keys(ITEMS), ...keys(COINS)].filter((x) => !Object.keys(M.pages).some((s) => M.pages[s].includes(x)));
		A(!badges.length, 'and every badge, coin and boss rule', J(badges.slice(0, 8)));
		const none = await page.evaluate(async () => (await import('/designwiki/games/geekchess.js')).undrawn());
		A(!none.length, 'each has a picture of what it does, not a stand-in', J(none));
		const text = () => page.evaluate(() => document.querySelector('.gw-page').parentElement.textContent);
		for (const [s, id, words] of [['gambits', GAME.gambits[0], GAMBITS[GAME.gambits[0]].text], ['relics', GAME.relics[5], RELICS[GAME.relics[5]].text], ['boosts', GAME.boosts[0], BOOSTS[GAME.boosts[0]].text], ['ladders', 'passant', LADDERS.passant.levels[3].text]]) {
			await go(`#/geekchess/${s}/${id}`);
			const t = await text(); A(t.includes(words), `${s}/${id} has the game’s words`, t.slice(0, 300));
		}
		// a piece says how it moves in words as well as on its board
		const dumb = [];
		for (const id of M.pages.pieces) { await go('#/geekchess/pieces/' + id); if ((await page.evaluate(() => document.querySelector('.gw-page .gw-lead')?.textContent || '')).length < 20) dumb.push(id); }
		A(!dumb.length, 'every piece says how it moves', J(dumb));
		// a pawn’s boost shows what is new (its own first step of two hid it)
		const same = await page.evaluate(async () => {
			const { boostMap } = await import('/designwiki/games/geekchess_art.js'), { BOOSTS: B } = await import('/geekchess/js/content/boosts.js');
			return Object.keys(B).filter((k) => B[k].piece === 'P' && /\b(can|moves)\b/i.test(B[k].text) && !/pawn (takes|moves)/.test(B[k].text)).filter((k) => { const [a, b] = boostMap(k, B[k]); return [...a.moves].every((x) => b.moves.has(x)) && [...a.caps.keys()].every((x) => b.caps.has(x)); });
		});
		A(!same.length, 'a pawn’s boost shows the squares it adds', J(same));
		await go('#/geekchess/units?faction=realm');
		const n = await page.evaluate(() => [document.querySelector('[data-f=faction]').value, document.querySelector('.result-count').textContent]);
		A(n[0] === 'realm' && parseInt(n[1], 10) === keys(UNITS).filter((u) => UNITS[u].faction === 'realm').length, 'a filtered list can be sent as a link', J(n));
		A(keys(PIECES).length > 20 && keys(RULESETS).every((r) => r === 'standard' || M.pages.rulesets.includes(r)), 'a page for each ruleset', J(M.pages.rulesets));
	},
});
