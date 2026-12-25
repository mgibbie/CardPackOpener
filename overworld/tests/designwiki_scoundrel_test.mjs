// designwiki_scoundrel_test.mjs — the wiki's Scoundrel pages: every rule, card, room and dungeon with a page and a picture,
// and the tables, costs and playthroughs on them being what the game's engine says.
import * as E from '../../scoundrel/js/engine.js';
import * as B from '../../designwiki/games/scoundrel_bot.js';
import { gameWiki } from './gamewiki_lib.mjs';

await gameWiki({
	id: 'scoundrel', min: { rules: 12, cards: 44, rooms: 10, dungeons: 20 },
	more: async ({ page, A, J, M, go }) => {
		const text = () => page.evaluate(() => document.querySelector('#content').innerText.replace(/\s+/g, ' '));
		const deck = E.buildDeck();
		A(J([...M.pages.cards].sort()) === J(deck.map(B.codeOf).sort()), 'every card of the deck has a page');
		A(M.pages.dungeons.length === E.START_HP, 'every dungeon has a page');

		// a fight costs what the engine takes: the table on the overview, cell by cell
		await go('#/scoundrel');
		const rows = await page.evaluate(() => [...document.querySelectorAll('.gw-sd-matrix tbody tr')].map((r) => [...r.querySelectorAll('td')].map((c) => +c.textContent)));
		const spades = deck.filter((c) => c.suit === 'Spades').sort((a, b) => a.value - b.value), arms = [null, ...deck.filter(E.isWeapon).sort((a, b) => a.value - b.value)];
		const cost = (w, m) => { const s = E.newRun('t'); s.room = [m]; s.weapon = w; E.apply(s, '0'); if (s.state === E.STATE.FIGHT_CHOICE) E.apply(s, 'w'); return E.START_HP - s.hp; };
		A(J(rows) === J(arms.map((w) => spades.map((m) => cost(w, m)))), 'the table of fights is what the engine takes', J(rows[1]));

		// a killing blow is written in full, not as the health that was left
		await go('#/scoundrel/rules/death');
		const tags = await page.evaluate(() => [...document.querySelector('.gw-page-art').querySelectorAll('.gw-sd-room .gw-sd-say')].map((x) => x.textContent));
		A(tags[0] === '−11 HP', 'a Jack that would end the run is worth 11, whatever health is left', J(tags));

		// every table on a rule's page is one the game could deal: no card twice, four in a room at most
		const odd = [];
		for (const id of M.pages.rules) {
			await go('#/scoundrel/rules/' + id);
			odd.push(...await page.evaluate((id) => [...document.querySelectorAll('.gw-sd-table')].flatMap((t, i) => {
				const n = [...t.querySelectorAll('.gw-sd-face')].map((c) => c.getAttribute('aria-label')).filter((x) => x !== 'The deck');
				return new Set(n).size !== n.length || t.querySelectorAll('.gw-sd-room .gw-sd-c').length > 4 ? [`${id} ${i}: ${n}`] : [];
			}), id));
		}
		A(!odd.length, 'every table shown is one the game could deal', J(odd));

		// the rooms: the best and the worst way are ways the engine allows, and nothing beats the best
		const off = [], seen = await page.evaluate(() => { const m = window.__m; return m.ROOMS.map((x) => { const w = m.ways(x); return { id: x.id, o: x.o, best: w.best.s.hp, worst: w.worst.s.hp, n: w.list.length, dead: w.dead }; }); });
		for (const x of seen) {
			const s = B.at(x.o), all = B.orders(s), stay = all.filter((o) => !o.ran), hp = (stay.length ? stay : all).map((o) => o.s.hp);
			await go('#/scoundrel/rooms/' + x.id); const t = await text();
			if (Math.max(...hp) !== x.best || Math.min(...hp) !== x.worst || hp.length !== x.n || (x.best > 0 && !t.includes(`It leaves you ${x.best} HP.`))) off.push(x.id);
		}
		A(!off.length, 'each room says what its best and worst ways leave you', J(off));
		A(seen.filter((x) => x.dead === x.n).map((x) => x.id).join() === 'no-way', 'only the room about running has no way through', J(seen.map((x) => [x.id, x.dead, x.n])));
		A(seen.every((x) => x.id === 'no-way' || x.best > x.worst), 'in every other room the order matters');

		// a monster's page, and the playthrough of a dungeon
		await go('#/scoundrel/cards/SK');
		const king = await page.evaluate(() => [...document.querySelector('.gw-sd-row').querySelectorAll('.gw-sd-say')].map((x) => x.textContent));
		A(J(king) === J([2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => `−${13 - n} HP`)), 'the King’s page has what he costs with each weapon', J(king));
		await go('#/scoundrel/dungeons/1');
		const log = await page.evaluate(() => [...document.querySelectorAll('.gw-sd-log > li')].map((li) => [...li.querySelectorAll('.gw-sd-step > small')].map((x) => parseInt(x.textContent, 10))));
		let g = null; for (let i = 0; !g; i++) { const x = B.play('try' + i, 1); if (x.won) g = x; }
		A(J(log) === J(g.rooms.map((r) => r.steps.map((p) => p.s.hp))), 'the dungeon shown is the one that was played', J(log));

		// how hard each dungeon is was counted once and written down: count some of it again
		for (const n of [1, 6, 10, 20]) { const c = B.count(n); A(c === B.CLEARED[n - 1], `dungeon ${n} is cleared ${B.CLEARED[n - 1]} times in ${B.TRIES}`, String(c)); }
		A(B.CLEARED.length === B.DUNGEONS, 'every dungeon has been counted');
	},
});
