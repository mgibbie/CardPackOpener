// designwiki_poketactica_test.mjs — the wiki's Poketactica pages: every figurine, move, ability, item, board, floor, hero,
// block, trap, status and goal of the game, each with a page and a picture (gamewiki_lib.mjs walks them all). What a page
// says WORKS is the sweeps' tables (poketactica/data/*_sweep.json, each held to a fresh measurement by its own suite), so
// here the pages are held to those tables.
//   node overworld/tests/designwiki_poketactica_test.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HELD, EVO, TD_IDLE } from '../../poketactica/js/goods.js';
import { MAPS } from '../../poketactica/js/campaign.js';
import { ARENAS } from '../../poketactica/js/arenas.js';
import { TD_MAPS, MAZE_MAPS, MAZE_MAPS_SMALL } from '../../poketactica/js/td/maps.js';
import { HEROES, PASSIVES } from '../../poketactica/js/td/heroes.js';
import { DUNGEONS } from '../../poketactica/js/mm/dungeons.js';
import { TRAPS } from '../../poketactica/js/mm/traps.js';
import { MILESTONES } from '../../poketactica/js/goals.js';
import { gameWiki } from './gamewiki_lib.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
const read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const MOVES = read('poketactica/data/move_sweep.json'), MV_CHECKED = read('poketactica/data/move_sweep_checked.json'), ITEMS = read('poketactica/data/item_sweep.json');
const ABIL = read('poketactica/data/ability_sweep.json'), AB_CHECKED = read('poketactica/data/ability_sweep_checked.json');
const abWorks = (id) => ABIL[id].some((s) => s !== 'pp') || AB_CHECKED.includes(id);
const mvState = (id) => { const r = MOVES[id], own = MV_CHECKED.includes(id), t = (r.turn.did || []).length || own, m = (r.maze.did || []).length || own, d = r.td && r.td !== 'none'; return t && m && d ? 'works' : !t && !m && !d ? 'nothing' : 'partial'; };

await gameWiki({
	id: 'poketactica', min: { rules: 20, figurines: 1700, moves: 850, abilities: 300, items: 120, maps: 20, dungeon: 14, arenas: 10, ground: 60, td: 18, builder: 80, mystery: 40, goals: 40 },
	more: async ({ page, A, J, M, go }) => {
		const text = () => page.evaluate(() => document.querySelector('#content').innerText.replace(/\s+/g, ' '));
		const P = M.pages, lost = (s, ids) => ids.filter((x) => !P[s].includes(x));

		// ---------- everything the game has is here
		for (const [s, what, ids] of [
			['moves', 'move', Object.keys(MOVES)], ['abilities', 'ability', Object.keys(ABIL)], ['items', 'held item', Object.keys(HELD)], ['items', 'evolution item', Object.keys(EVO)],
			['maps', 'Story map', MAPS.map((m) => m.id)], ['td', 'road', TD_MAPS.map((m) => m.id)], ['mystery', 'dungeon', DUNGEONS.map((d) => d.id)], ['mystery', 'trap', Object.keys(TRAPS).map((t) => 'trap-' + t)],
			['builder', 'hero', HEROES.map((x) => x.id)],
		]) A(ids.length > 0 && !lost(s, ids).length, `every ${what} of the game has a page (${ids.length})`, J(lost(s, ids).slice(0, 8)));
		const names = await page.evaluate(async () => (await window.__m.search()).map((x) => [x.href.split('/')[2], x.name]));
		const named = (s) => new Set(names.filter((x) => x[0] === s).map((x) => x[1]));
		for (const [s, what, list] of [['arenas', 'arena', ARENAS], ['builder', 'Maze Builder field', [...MAZE_MAPS, ...MAZE_MAPS_SMALL]], ['builder', 'passive', Object.values(PASSIVES)], ['goals', 'milestone', MILESTONES]]) {
			const have = named(s), gone = list.map((x) => x.name || x.say).filter((n) => ![...have].some((y) => y === n || y.startsWith(n)));
			A(list.length > 0 && !gone.length, `every ${what} of the game has a page (${list.length})`, J(gone.slice(0, 6)));
		}
		A(!(await page.evaluate(() => window.__m.undrawn())).length, 'nothing is without a picture');
		const ids = names.filter(([, n]) => /^[a-z]/.test(n));
		A(!ids.length, 'every name is a name, not an id ("snowwarning")', J(ids.slice(0, 8)));

		// ---------- the pictures inside the drawings (<image href>) exist
		const drawn = await page.evaluate(async (P) => { const out = new Set(); for (const s of ['rules', 'maps', 'dungeon', 'arenas', 'ground', 'td', 'builder', 'mystery']) for (const x of P[s]) { await window.__go('#/poketactica/' + s + '/' + encodeURIComponent(x)); for (const i of document.querySelectorAll('#content svg image')) out.add(i.getAttribute('href')); } return [...out]; }, P);
		const gone = drawn.filter((s) => !/^data:/.test(s) && !fs.existsSync(path.join(ROOT, decodeURIComponent(new URL(s, 'http://x/designwiki/').pathname))));
		A(drawn.length > 40 && !gone.length, `every Pokémon standing in a drawing has its picture (${drawn.length})`, J(gone.slice(0, 6)));

		// ---------- what works where: the pages say what the sweeps measured
		const W = await page.evaluate(() => window.__m.WORK);
		const offMv = Object.keys(MOVES).filter((id) => W.moves[id] !== mvState(id)), offAb = Object.keys(ABIL).filter((id) => !!W.abilities[id] !== abWorks(id));
		A(!offMv.length, 'each move works where the sweep measured it', J(offMv.slice(0, 5)));
		A(!offAb.length, 'each ability works, or does nothing yet, as the sweep measured it', J(offAb.slice(0, 5)));
		const idle = Object.keys(HELD).filter((id) => !W.items[id][2]).sort();
		A(J(idle) === J([...TD_IDLE].sort()) && Object.keys(HELD).every((id) => W.items[id][0] && W.items[id][1] && !!W.items[id][2] === !!ITEMS[id].td.length), `the ${idle.length} held items that do nothing on a tower are the ones the game names`, J(idle));
		const offIt = [];
		for (const id of Object.keys(HELD)) { await go('#/poketactica/items/' + id); const t = await text(); if (!t.includes(HELD[id].name) || !t.includes(HELD[id].text.replace(/\s+/g, ' '))) offIt.push(id); }
		A(!offIt.length, "each held item's page has the game's own name and text", J(offIt.slice(0, 5)));
		for (const [s, id, re] of [['abilities', 'intimidate', /on landing/i], ['abilities', 'sturdy', /when it is struck/i], ['abilities', 'swiftswim', /own test/], ['abilities', 'prankster', /Does nothing yet/i], ['moves', 'encore', /own test/], ['moves', 'substitute', /costs HP/], ['moves', 'perishsong', /Does nothing yet/i]]) {
			await go(`#/poketactica/${s}/${id}`); const t = await text();
			A(re.test(t), `${id}'s page says so: ${re.source}`, t.slice(0, 500));
		}
		// ---------- the lists' choices
		await go('#/poketactica/figurines?type=Dragon');
		const drag = await page.evaluate(() => [...document.querySelectorAll('#content [data-id]')].length);
		A(drag > 40 && drag < P.figurines.length / 4, `figurines can be narrowed to a type (${drag} Dragons)`);
	},
});
