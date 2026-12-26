// designwiki_pokespire_test.mjs — Pokespire on the design wiki (designwiki/games/pokespire.js, #/pokespire): the checks every
// game wiki has (gamewiki_lib.mjs), and its own: the numbers and words are the game's.
//   node overworld/tests/designwiki_pokespire_test.mjs
import { gameWiki } from './gamewiki_lib.mjs';
const P = '../../pokespire/js/';
const { CARD, ABILITY } = await import(P + 'combat.js');
const { SPECIES } = await import(P + 'species.js');
const { KEY } = await import(P + 'relics.js');
const { ITEMS } = await import(P + 'items.js');
const { placesOf } = await import(P + 'realmap.js');
const base = [...CARD.values()].filter((c) => !c.up);

await gameWiki({
	id: 'pokespire',
	min: { pokemon: Object.keys(SPECIES).length, cards: base.length, abilities: 300, relics: KEY.size + 18, items: ITEMS.length, regions: 9, events: 12 },
	more: async ({ page, A, J, M, go }) => {
		const has = (l, ids) => ids.filter((x) => !l.includes(x));
		const lost = [has(M.pages.pokemon, Object.keys(SPECIES)), has(M.pages.cards, base.map((c) => c.id)), has(M.pages.relics, [...KEY.keys()]), has(M.pages.items, ITEMS.map((i) => i.id))].flat();
		A(!lost.length, 'every Pokémon, card, key item and held item in the game is in the wiki', J(lost.slice(0, 6)));
		await go('#/pokespire/cards/flamethrower');
		const f = await page.evaluate(() => document.querySelector('.gw-page').textContent), c = CARD.get('flamethrower');
		A(f.includes(c.text) && f.includes(CARD.get('flamethrower+').text) && f.includes('90 power'), 'a card’s page has its words, its upgrade and the move itself', f.slice(0, 300));
		await go('#/pokespire/abilities/intimidate');
		const i = await page.evaluate(() => document.querySelector('.gw-page').textContent);
		A(i.includes(ABILITY.get('intimidate').text) && !/CURATING/.test(i), 'an ability’s page has its words, and not our notes', i.slice(0, 300));
		// a region's page is its real road: each place in order, with everything that lives there and its share; and a Pokémon's page says where it lives
		await go('#/pokespire/regions/kanto');
		const road = await page.evaluate(() => [...document.querySelectorAll('.gw-leg')].map((l) => [...l.querySelectorAll('.gw-stop')].map((s) => [s.querySelector('.gw-stoptxt > b').textContent, s.querySelectorAll('.gw-team a').length, [...s.querySelectorAll('.gw-team a .muted')].every((x) => /%$/.test(x.textContent))])));
		A(road.length === 9 && road.slice(0, 8).every((l, act) => J(l) === J(placesOf('kanto', act).map((x) => [x.name, x.wild.length, true]))) && road[8].length === 1 && road[8][0][0] === 'Victory Road', 'a region’s page has the real places of its 9 maps, with who lives in each and how often', J(road).slice(0, 400));
		await go('#/pokespire/pokemon/pikachu');
		const lives = await page.evaluate(() => document.querySelector('.gw').textContent);
		A(/Where it lives/.test(lives) && lives.includes('Viridian Forest') && lives.includes('Kanto · map 1'), 'a Pokémon’s page says where it lives', lives.slice(0, 1500));
		// an event is painted at the game's own size: at a tile's size its clouds hid it
		await go('#/pokespire/events');
		const ev = await page.evaluate(() => [...document.querySelectorAll('.gw-scene canvas')].map((c) => c.width));
		A(ev.length === M.pages.events.length && ev.every((w) => w >= 300), 'each event is one picture, painted as large as the game shows it', J(ev));
		// the top of the overview scrolls away (it was a <header>, which this wiki pins to the top of the window)
		await go('#/pokespire'); await page.evaluate(() => window.scrollTo(0, 1200)); await new Promise((r) => setTimeout(r, 200));
		const top = await page.evaluate(() => document.querySelector('.gw-hero').getBoundingClientRect().bottom);
		A(top < 0, 'the overview’s picture scrolls away with the page', top);
		// no card has more words than its box holds
		for (const s of ['cards', 'abilities']) {
			await go('#/pokespire/' + s);
			const over = await page.evaluate(async () => { const b = document.querySelector('.mm-all'); if (b) b.click(); for (let i = 0, last = -1; i < 60; i++) { const n = document.querySelectorAll('.gw .pc-text').length; if (n === last) break; last = n; await new Promise((r) => setTimeout(r, 200)); } return [...document.querySelectorAll('.gw .pc-text')].filter((e) => e.scrollHeight > e.clientHeight + 2).map((e) => e.closest('[data-id]').dataset.id); });
			A(!over.length, `${s}: the words fit on every card`, over.length + ' ' + J(over.slice(0, 8)));
		}
		await go('#/pokespire/cards?type=Fire&kind=power');
		const n = await page.evaluate(() => [document.querySelector('[data-f=type]').value, document.querySelector('.result-count').textContent]);
		const want = base.filter((x) => x.type === 'Fire' && x.kind === 'power' && !x.id.startsWith('tr-')).length;
		A(n[0] === 'Fire' && parseInt(n[1], 10) === want, 'a filtered list can be sent as a link', J([n, want]));
	},
});
