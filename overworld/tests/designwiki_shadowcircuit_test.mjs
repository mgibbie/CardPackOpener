// designwiki_shadowcircuit_test.mjs — the wiki's Shadow Circuit pages: the whole roster, every trainer, item, boss rule,
// arena and set, each with a page and a picture, and the examples on them being what the game's engine says.
import { readFileSync } from 'node:fs';
import * as E from '../../shadowcircuit/js/engine.js';
import { gameWiki } from './gamewiki_lib.mjs';

const roster = JSON.parse(readFileSync(new URL(`../../shadowcircuit/data/roster_v${E.ROSTER_VERSION}.json`, import.meta.url), 'utf8'));
await gameWiki({
	id: 'shadowcircuit', min: { rules: 12, monsters: 1100, trainers: 32, items: 15, bosses: 12, arenas: 3, sets: 8 },
	more: async ({ page, A, J, M, go }) => {
		const text = () => page.evaluate(() => document.querySelector('#content').innerText.replace(/\s+/g, ' '));
		A(M.pages.monsters.length === roster.length && new Set(M.pages.monsters).size === roster.length, 'every monster of the roster has a page', `${M.pages.monsters.length} of ${roster.length}`);
		for (const [s, list] of [['trainers', E.TRAINERS], ['items', E.ITEMS], ['bosses', E.BOSS_RULES]]) A(J(M.pages[s]) === J(list.map((x) => x.id)), `every one of the game's ${s} has a page`);
		A(J(M.pages.arenas) === J(E.ARENAS) && M.pages.sets.length === E.SETS, 'every arena and every set has a page');
		A(!(await page.evaluate(() => window.__m.undrawn())).length, 'nothing is without a picture');
		for (const [s, list] of [['trainers', E.TRAINERS], ['items', E.ITEMS], ['bosses', E.BOSS_RULES]]) {
			const off = [];
			for (const x of list) { await go(`#/shadowcircuit/${s}/${x.id}`); const t = await text(); if (!t.includes(x.name) || !t.includes(x.text.replace(/\s+/g, ' '))) off.push(x.id); }
			A(!off.length, `the pages of the ${s} say what the game says`, J(off));
		}
		// what is drawn under a trainer is the engine's sums, and there is something to see for each that changes a fight
		const ex = await page.evaluate(() => { const m = window.__m, E = m.engine; return E.TRAINERS.map((t) => { const c = m.trainerCase(t); if (!c) return { id: t.id, none: true }; return { id: t.id, up: E.lineBonus(c.team, c.tr, c.nums), rigs: E.lineRigs(c.team, c.tr, c.nums).map((r, i) => E.rigSay(r, c.team[i])), hex: E.lineRigs(m.FOES, [], [], c.team, c.tr, c.nums).filter((r, i) => E.rigSay(r, m.FOES[i]).length).length }; }); });
		const dull = ex.filter((x) => !x.none && !x.up.some(Boolean) && !x.rigs.some((r) => r.length) && !x.hex).map((x) => x.id);
		A(!dull.length, 'each trainer who changes a fight changes something in their example', J(dull));
		for (const id of ['misty', 'brock', 'koga']) {
			await go('#/shadowcircuit/trainers/' + id);
			const x = ex.find((y) => y.id === id), got = await page.evaluate(() => [...document.querySelector('.gw-sc-line.big').children].map((u) => [...u.querySelectorAll('.gw-sc-tag')].map((t) => t.textContent)));
			A(J(got) === J(x.up.map((n, i) => [...(n ? [`+${n} lv`] : []), ...x.rigs[i]])), `${id}'s line shows what the engine gives each monster`, J(got));
		}
		const flat = await page.evaluate(() => { const m = window.__m, E = m.engine; return E.BOSS_RULES.filter((b) => { const c = m.bossCase(b); return ![...c.R.a, ...c.R.b, ...c.R.lv].some(Boolean); }).map((b) => b.id); });
		A(!flat.length, 'each boss rule changes something in its example', J(flat));
		// the odds
		const odds = await page.evaluate(() => { const m = window.__m, E = m.engine, n = Array.from({ length: E.rosterSize() }, (_, r) => ({ tier: E.mon(r).tier })); return E.TIER_ODDS.map((_, i) => n.reduce((a, x) => a + m.oddsOf(x, i + 1), 0)); });
		A(odds.length === E.SETS && odds.every((n) => Math.abs(n - 100) < 1e-6), 'the chances of all monsters come to 100 in every set', J(odds));
		// a monster's page: its numbers and moves at each star are the game's
		await go('#/shadowcircuit/monsters/charizard');
		const mon = await page.evaluate(() => { const E = window.__m.engine, r = Array.from({ length: E.rosterSize() }, (_, i) => i).find((i) => E.mon(i).key === 'charizard'), D = E.dataOf();
			return { hp: [1, 2, 3].map((lv) => E.statsOf({ r, lv }).maxHP), moves: [...new Set([1, 2, 3].flatMap((lv) => E.figurine({ r, lv }).equipped))].map((id) => D.moves[id].name) }; });
		const t = await text();
		A(t.includes(mon.hp.join(' · ')), 'a monster shows its HP at each star', J(mon.hp));
		A(mon.moves.length >= 4 && mon.moves.every((x) => t.includes(x)), '... and every move it has at any of them', J(mon.moves));
		await go('#/shadowcircuit/monsters?type=Dragon&price=6');
		const drag = await page.evaluate(() => { const E = window.__m.engine; return { got: document.querySelectorAll('#content [data-id]').length, want: Array.from({ length: E.rosterSize() }, (_, r) => E.mon(r)).filter((m) => m.types.includes('Dragon') && m.price === 6).length }; });
		A(drag.want > 0 && drag.got === drag.want, 'monsters can be narrowed to a type and a price', J(drag));
	},
});
