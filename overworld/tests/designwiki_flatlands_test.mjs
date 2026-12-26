// designwiki_flatlands_test.mjs — Flatlands on the design wiki (designwiki/games/flatlands.js, #/flatlands) and on Learn
// Magepunk (learnmagepunk/index.html, #flatlands).
//   1. The pages (gamewiki_lib.mjs walks them all) are built from the game's own modules, so they are held against them: the
//      stars, ore and picks, the bosses, every creature, weapon, modifier, set of armour, accessory, person and recipe, and
//      the numbers. And every item says what it is and where it comes from.
//   2. The game's own drawings, which the wiki shows: no item is the plain grey block (six were, until 2026-12-26), and no two
//      back walls look alike (stone brick, glass and sandstone brick all looked like stone).
//   3. The Learn section is hand-written HTML: its numbers are held against the engine, and its links reach the game
//      and the wiki.
//   node overworld/tests/designwiki_flatlands_test.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { gameWiki } from './gamewiki_lib.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
const imp = (f) => import(pathToFileURL(path.join(ROOT, 'flatlands/js', f)).href);
const E = await imp('engine.js'), IT = await imp('items.js'), PT = await imp('pets.js');
const ITEMS = E.ITEMS, keys = Object.keys(ITEMS), n = (v) => Number(v).toLocaleString('en-US'), span = ([a, b]) => (a === b ? String(a) : `${a} to ${b}`);
const mobs = Object.entries(E.MOBS).filter(([, d]) => !d.part), stars = Object.values(E.MARKS).reduce((a, m) => a + m.stars, 0);
const ORES = ['copperleaf', 'ironbark', 'moonsilver', 'emberite', 'blightsteel'];

await gameWiki({
	id: 'flatlands',
	min: { rules: 31, places: 15, creatures: mobs.length + Object.keys(PT.PETS).length, items: keys.length, people: Object.keys(E.FOLK).length, stars: Object.keys(E.MARKS).length },
	more: async ({ page, A, J, M: W, go }) => {
		const sees = () => ({ h1: (document.querySelector('.gw-page h1') || {}).textContent, text: document.querySelector('#content > .gw').textContent });
		const read = (hash) => go('#/flatlands' + (hash ? '/' + hash : '')).then(() => page.evaluate(sees));
		const T = {};
		for (const [s, ids] of Object.entries(W.pages)) for (const id of ids) T[s + '/' + id] = await read(`${s}/${id}`);
		const has = (id, ...said) => said.filter((x) => !T[id] || !T[id].text.includes(x)).map((x) => [id, x]);   // what a page does not say
		const none = (l) => l.flat(1).filter((x) => x.length);

		// ---------- every item
		const lost = await page.evaluate(() => [window.__m.said.nowhere(), window.__m.said.bare()]);
		A(!lost[0].length && !lost[1].length && J(W.pages.items) === J(keys), `every item has its page, says what it is, and says where it comes from (${keys.length})`, J(lost));
		const recBad = E.RECIPES.filter((r) => { const t = T['items/' + r.out]; return !t || !/How it is made/.test(t.text) || (r.at && !t.text.toLowerCase().includes(ITEMS[r.at].name.toLowerCase())) || r.need.some(([k]) => !T['items/' + k].text.includes('What it goes into')); });
		A(!recBad.length && E.RECIPES.length > 80, `every recipe is on the page of what it makes, and of all it takes (${E.RECIPES.length})`, J(recBad.slice(0, 3)));
		const drawn = await page.evaluate(async (all) => {   // (a recipe's pictures: what goes in, how many, and what comes out)
			const bad = [];
			for (const r of all) {
				await window.__go('#/flatlands/items/' + r.out);
				const want = r.need.map(([k, c]) => '#/flatlands/items/' + k + ' ' + c).sort().join();
				const rows = [...document.querySelectorAll('.gw-fl-rec')].map((e) => [...e.querySelectorAll('.gw-fl-icons:not(.out) .gw-fl-ic')].map((a) => a.getAttribute('href') + ' ' + ((a.querySelector('b') || {}).textContent || 1)).sort().join());
				if (!rows.includes(want)) bad.push([r.out, want, rows]);
			}
			return bad;
		}, E.RECIPES);
		A(!drawn.length, 'and is drawn as the game has it: each thing it takes, and how many', J(drawn.slice(0, 2)));
		const arms = keys.filter((k) => ITEMS[k].weapon && ITEMS[k].dmg), armsBad = none(arms.map((k) => has('items/' + k, 'Damage' + ITEMS[k].dmg).concat(has('rules/fighting', ITEMS[k].name))));
		A(!armsBad.length && arms.length > 20, `every weapon, with its damage (${arms.length})`, J(armsBad));
		const accs = keys.filter((k) => ITEMS[k].acc), accBad = accs.filter((k) => !T['rules/wearing'].text.includes(ITEMS[k].name) || !T['items/' + k].text.includes('As an accessory'));
		A(!accBad.length && E.COMBOS.every((c) => T['items/' + c.out].text.includes(`for ${E.TINKER.COST} coins`) && T['people/tinkerer'].text.includes(ITEMS[c.out].name)), `every accessory, and what the Tinkerer makes (${accs.length}, ${E.COMBOS.length})`, J(accBad));
		const sets = [...new Set(keys.filter((k) => ITEMS[k].armour).map((k) => ITEMS[k].set))];
		const setBad = sets.filter((st) => { const l = keys.filter((k) => ITEMS[k].set === st), whole = l.reduce((a, k) => a + ITEMS[k].def, 0) + IT.SET_BONUS[st]; return !T['rules/armour'].text.includes(l.map((k) => ITEMS[k].def).join(' + ') + '+' + IT.SET_BONUS[st] + whole) || l.some((k) => !T['items/' + k].text.includes(whole + ' defence worn whole')); });
		A(!setBad.length && sets.length === Object.keys(IT.SET_BONUS).length, `every set of armour, its pieces, its bonus and what it comes to worn whole (${sets.length})`, J(setBad));

		// ---------- the metals
		const ore = T['rules/ore'].text, at = ORES.map((k) => ore.indexOf(ITEMS[k].name)), pick = (t) => keys.map((k) => ITEMS[k]).find((i) => i.tool === 'pick' && i.tier === t);
		A(at.every((x, i) => x > 0 && (!i || x > at[i - 1])) && [1, 2, 3, 4, 5].every((t) => ore.includes(`${pick(t).name}, power ${pick(t).power}`)) && ore.includes('only with a magma charm') && ore.includes(E.BLIGHT.STEEL + ' each time'), 'five metals in order, each with the pick it makes and its power; emberite needs the magma charm, blightsteel is the Blight Heart’s', J([at, ore.slice(0, 600)]));

		// ---------- who lives there
		const mobBad = none(mobs.map(([k, d]) => has('creatures/' + k, 'Health' + n(d.hp), 'Damage' + d.dmg, ...(d.boss ? [] : ['Coins' + span(d.coin)])))), petBad = none(Object.entries(PT.PETS).map(([k, p]) => has('creatures/' + k, 'Damage' + p.dmg)));
		A(!mobBad.length && !petBad.length, `every creature with its health, its touch and its coins (${mobs.length}), and both familiars`, J([mobBad, petBad]));
		const bossBad = none([has('creatures/hart', 'Health' + n(E.HART.HP), E.HART.NEEDS_HP + ' health'), has('creatures/blightheart', 'Health' + n(E.BLIGHT.HP), E.BLIGHT.BOLTS + ' bolts'), has('creatures/wyrm', 'Health' + n(E.WYRM.HP), E.WYRM.COILS + ' coils')]);
		A(!bossBad.length, "the three bosses, with the engine's health and numbers", J(bossBad));
		const folkBad = Object.entries(E.FOLK).filter(([k, f]) => T['people/' + k].h1 !== f.name || E.STOCK.some((q) => q.who === k && !T['people/' + k].text.includes(ITEMS[q.k].name + n(q.price) + ' coin')));
		A(!folkBad.length, `every person, and everything each sells with its price (${Object.keys(E.FOLK).length} people, ${E.STOCK.length} lines of stock)`, J(folkBad));

		// ---------- the numbers
		const modBad = Object.values(E.MODS).filter((m) => !T['rules/modifiers'].text.toLowerCase().includes((m.name + m.says).toLowerCase()));
		A(!modBad.length && T['rules/fighting'].text.includes(E.BASE_CRIT + '% of blows'), `every modifier (${Object.keys(E.MODS).length}), and how often a blow is critical`, J(modBad));
		const home = (await read('')).text, run = (E.M.RUN / 256 * 60 / 16).toFixed(1);
		const numBad = none([has('rules/moving', `Running${run} tiles a second`), has('rules/health', `Health${E.V.HP}, up to ${E.V.HP_CAP}`), has('rules/start', `${n(E.WORLD.W)} tiles wide and ${E.WORLD.H} deep`), has('rules/homes', `${E.ROOM.MIN} to ${E.ROOM.MAX} tiles`, ...Object.values(E.WHY)), has('rules/warband', `in ${E.RAID.WAVES.length} waves`, `${E.RAID.COINS} coins`), has('rules/falling', `${E.V.FALL_FREE} tiles`)]);
		A(!numBad.length && home.includes(`${n(E.WORLD.W)} tiles wide`), 'the numbers are read from the game', J(numBad));
		await read('rules/warband');
		const waves = await page.evaluate(() => [...document.querySelectorAll('.gw-fl-wave')].map((e) => e.querySelectorAll('canvas').length));
		A(J(waves) === J(E.RAID.WAVES.map((c, i, l) => c + (i === l.length - 1 ? 1 : 0))), "the warband's waves are drawn, a raider for each raider, and the captain", J(waves));
		const starList = (await read('stars')).text;
		A(starList.includes(stars + ' in all') && Object.entries(E.MARKS).every(([k, m]) => T['stars/' + k].h1 === m.name && T['stars/' + k].text.includes(`Pays${m.stars} stars`)), `the stars are the engine's milestones (${stars} in all)`);

		// ---------- the game's own drawings
		const D = await page.evaluate(async () => {
			const { drawIcon } = await import('/flatlands/js/draw.js'), { ITEMS } = await import('/flatlands/js/items.js'), { WALLS } = await import('/flatlands/js/tiles.js');
			const look = (k) => { const c = document.createElement('canvas'); c.width = c.height = 48; const x = c.getContext('2d'); drawIcon(x, k, 0, 0, 48); const d = x.getImageData(0, 0, 48, 48).data, seen = new Set(); let any = 0; for (let i = 0; i < d.length; i += 4) { if (d[i + 3] > 100) any++; if (d[i + 3] === 255) seen.add(d.slice(i, i + 3).join()); } return { any, seen, url: c.toDataURL() }; };
			const plain = [], walls = {};
			for (const [k, it] of Object.entries(ITEMS)) { const l = look(k); if (!l.any || (l.seen.size === 1 && l.seen.has('204,204,204'))) plain.push(k); if (it.wall) walls[it.wall] = [...(walls[it.wall] || []), [k, l.url]]; }
			const urls = Object.values(walls).map((l) => l[0]), same = urls.filter(([, u], i) => urls.findIndex((q) => q[1] === u) !== i).map((q) => q[0]);
			return { plain, same, walls: Object.keys(walls).length, kinds: WALLS.length };
		});
		A(!D.plain.length, 'every item has a drawing of its own: none is the plain grey block', J(D.plain));
		A(!D.same.length && D.walls >= 5, `no two back walls look alike (${D.walls} you can build)`, J(D));

		// ---------- Learn Magepunk
		await page.goto(new URL('/learnmagepunk/#flatlands', page.url()).href, { waitUntil: 'domcontentloaded' });
		const L = await page.evaluate(() => { const s = document.getElementById('flatlands'); const d = (k) => (s.querySelector('[data-fl="' + k + '"]') || {}).textContent; return { h2: s && s.querySelector('h2').textContent, health: d('health'), people: d('people'), bosses: d('bosses'), stars: d('stars'), text: s.textContent, nav: !!document.querySelector('nav a[href="#flatlands"]'), play: !!s.querySelector('a[href="/flatlands/"]'), wiki: !!s.querySelector('a[href="/designwiki/#/flatlands"]'), wide: document.documentElement.scrollWidth > innerWidth + 1 }; });
		const K = E.MARKS, tells = (...l) => l.filter((x) => !L.text.includes(x));
		A(L.h2 === 'Flatlands' && L.nav && L.play && L.wiki && !L.wide, 'learn: the section is in the contents, and links to the game and to the wiki', J([L.h2, L.nav, L.play, L.wiki, L.wide]));
		A(L.health === String(E.V.HP) && L.people === String(Object.keys(E.FOLK).length) && L.bosses === '3' && L.stars === String(stars) && L.text.includes('raise it to ' + E.V.HP_CAP), "learn: its four headline numbers are the engine's (health, people, bosses, stars)", J([L.health, L.people, L.bosses, L.stars]));
		const starsSaid = tells(K.home.stars + ' for a first home', K.ashen.stars + ' for reaching the Ashen Depths', K.hart.stars + ' for each boss', K.warband.stars + ' for breaking the Raider Warband', K.turning.stars + ' for the Turning');
		A(!starsSaid.length && K.blight.stars === K.hart.stars && K.wyrm.stars === K.hart.stars, "learn: the stars it names are the milestones'", J(starsSaid));
		const advice = tells('once you have ' + E.HART.NEEDS_HP + ' health', 'past ' + E.V.FALL_FREE + ' tiles', E.ROOM.MIN + ' tiles', E.V.HP_STEP + ' more health each', 'three small hearts');
		A(!advice.length && E.BLIGHT.HEARTS === 3, "learn: the numbers in its advice are the engine's", J(advice));
		const names = tells(...Object.values(E.MODS).map((m) => m.name), 'Copperleaf', 'Ironbark', 'Moonsilver', 'Emberite', 'Blightsteel', 'magma charm');
		A(!names.length, 'learn: it names every modifier and the five metals, and that emberite needs the charm', J(names));
	},
});
