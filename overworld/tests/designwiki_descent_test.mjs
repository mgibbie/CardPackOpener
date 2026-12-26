// designwiki_descent_test.mjs — Descent on the design wiki (designwiki/games/descent.js, #/descent) and on Learn
// Magepunk (learnmagepunk/index.html, #descent).
//   1. "Who lives here" is a table of counts (designwiki/games/descent_lives.js): here the game's generator makes levels of
//      every area and they are counted again. And the Gearmaw's Codex entry says what hurts it: tried on the engine.
//   2. The pages (gamewiki_lib.mjs walks them all) are built from the game's own modules, so they are held against them: the
//      way down, the stars, the four adventurers, the digger's costs, the numbers (speeds, the jump, the Hollowing), gold and
//      the guild's prices, and every Codex entry with the game's own words EXCEPT the secret route, which no page, no search
//      result and no address may tell (the owner's call: its two entries stay shut, as ???).
//   3. The Learn section is hand-written HTML: its numbers are held against the engine, and its links reach the game
//      and the wiki.
//   node overworld/tests/designwiki_descent_test.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { gameWiki } from './gamewiki_lib.mjs';
import { LIVES, LOOSE, PRICE_UP, TRAP_IN, kindOf, homes } from '../../designwiki/games/descent_lives.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify;
const imp = (f) => import(pathToFileURL(path.join(ROOT, 'descent/js', f)).href);
const [E, CX, MV, HM, TR, CW, CP, G2, FR, MI, WO, MF, CF] = await Promise.all(['engine', 'codex', 'move', 'harm', 'trade', 'crew', 'camp', 'gen2', 'frost', 'mines', 'works', 'minesfauna', 'clockfauna'].map((f) => imp(f + '.js')));
const M = MV.M, H = HM.H, TD = TR.TD, n = (v) => Number(v).toLocaleString('en-US');
let jump = 0; for (let v = M.JUMP; v > 0; v -= M.GRAV_UP) jump += v; jump = Math.round(jump / 256);
const open_ = CX.ENTRIES.filter((e) => e.group !== 'secrets'), secrets = CX.ENTRIES.filter((e) => e.group === 'secrets');
const areaIds = Object.keys(LIVES);
const SHUT = ['archive', 'wisp'];   // in the open groups, but of the secret route

// ---------- 1. what lives where, counted on the game's own levels
{
	const SEEDS = 24, off = [], strange = [], gold = [], dear = [];
	for (const area of areaIds) {
		const seen = {}; let levels = 0, loose = 0;
		for (let i = 1; i <= E.AREAS[area].levels; i++) for (let seed = 1; seed <= SEEDS; seed++) {
			const salt = { frost: 0x5f3d1, crystal: 0xc4a7b, clockwork: 0x2b9e7 }[area] || 0;
			const lv = G2.makeLevel2((seed * 7919 ^ salt) >>> 0, i, area === 'hollows' ? 'hollows4' : area, { areaLevel: i, areaLevels: E.AREAS[area].levels, rev: 13 });
			if (area === 'hollows') lv.area = 'hollows';
			if (area === 'frost') FR.frostify(lv, seed, i, E.RULES_REV);
			if (area === 'crystal') { MI.minify(lv, seed, i); MI.railify(lv, seed, i); MF.placeMinesFauna(lv, seed, i); }
			if (area === 'clockwork') { WO.worksify(lv, seed, i); CF.placeClockFauna(lv, seed, i); }
			levels++;
			for (const t of lv.things) { seen[t.k] = (seen[t.k] || 0) + 1; if (t.k === 'gold') loose += t.more.val; if (t.k === 'item' && t.more.price !== TD.ITEMS[t.more.it].price + (i - 1) * PRICE_UP) dear.push([area, i, t.more]); }
		}
		gold.push([area, Math.round(loose / levels)]);
		for (const [k, want] of Object.entries(LIVES[area])) { const got = (seen[k] || 0) / levels; if (Math.abs(got - want) > Math.max(0.4, want * 0.35)) off.push([area, k, want, +got.toFixed(2)]); }
		for (const k of Object.keys(seen)) if (!LIVES[area][k] && seen[k] / levels > 0.05 && !['item', 'gold', 'key'].includes(k)) strange.push([area, k, +(seen[k] / levels).toFixed(2)]);   // (item: a crate in a guild stall)
	}
	A(!off.length, `what lives where, and how many, is what the generator makes (${areaIds.length} areas, ${SEEDS} seeds of every level)`, J(off));
	A(!strange.length, 'and nothing else lives there', J(strange));
	const goldOff = gold.filter(([a, v]) => Math.abs(v - LOOSE[a]) > LOOSE[a] * 0.35);
	A(!dear.length, `a stall asks ${PRICE_UP} gold more for each level down`, J(dear.slice(0, 3)));
	A(!goldOff.length, 'the loose gold of a level, too', J(gold));
	A(J(areaIds) === J(Object.keys(E.AREAS).filter((a) => a in LIVES)) && Object.keys(LOOSE).length === areaIds.length && Object.keys(TRAP_IN).every((t) => CX.BY_ID[t] && CX.BY_ID[t].group === 'traps') && open_.filter((e) => e.group === 'traps').every((e) => TRAP_IN[e.id]), 'every area is counted, and every trap of the Codex has its areas', J(Object.keys(E.AREAS)));
	// the Gearmaw, tried on the engine: shut, only a bomb hurts it (for 1); hanging open, everything does
	const hit = (st, k) => { const s = { t: 0, fx: [], layer: 0 }, th = { k: 'gearmaw', st, hp: E.GEARMAW_HP || 12, x: 0, y: 0, layer: 0 }, was = th.hp; HM.hurtCreature(s, th, k, 0, 0); return was - th.hp; };
	const said = CX.BY_ID.gearmaw.text;
	A(hit(0, 1) === 0 && hit(0, 3) === 1 && hit(3, 1) === 1 && hit(3, 3) === 3 && /everything but a bomb/.test(said) && /hangs open: then everything hurts it/.test(said) && !/[Nn]othing but a bomb/.test(said), "the Gearmaw's entry says what hurts it: a bomb always, everything while it hangs open", J([hit(0, 1), hit(0, 3), hit(3, 1), hit(3, 3), said]));
}

await gameWiki({
	id: 'descent',
	min: { rules: 15, places: 14, creatures: 47, items: 15, traps: 22, people: 7 },
	more: async ({ page, A, M: W, go }) => {
		A(!fail, `the counts the pages show hold on the game's own engine (${pass} checks above)`, fail + ' failed');
		const sees = () => ({ h1: (document.querySelector('.gw-page h1') || {}).textContent, text: document.querySelector('#content > .gw').textContent });
		const read = (hash) => go('#/descent' + (hash ? '/' + hash : '')).then(() => page.evaluate(sees));

		// ---------- the Codex, in the game's own words, but for the secret route
		const secTold = [...secrets.map((e) => e.name), ...secrets.map((e) => e.text), ...SHUT.map((x) => CX.BY_ID[x].text), 'Hidden Archive', 'Wisp', 'idol', 'sealed door'];
		const all = [], told = [], wrong = [];
		for (const [s, ids] of Object.entries(W.pages)) for (const id of ids) all.push([s, id]);
		const texts = {};
		for (const [s, id] of all) { const r = texts[s + '/' + id] = await read(`${s}/${id}`); for (const t of secTold) if (r.text.includes(t)) told.push([s, id, t.slice(0, 30)]); }
		for (const e of open_) {
			if (SHUT.includes(e.id)) { if (all.some((x) => x[1] === e.id)) wrong.push([e.id, 'has a page']); continue; }
			const r = Object.entries(texts).find(([k]) => k === e.group + '/' + e.id);
			const crew = CW.CREW.find((c) => c.id === e.id);   // (an adventurer's page has their own line, from crew.js, and says where they are found beside it)
			if (!r || r[1].h1 !== e.name || !r[1].text.includes(crew ? crew.text : e.text)) wrong.push([e.group, e.id, r && r[1].h1]);
		}
		A(!wrong.length, `every Codex entry outside the secrets has its page, with the game's own name and words (${open_.length - SHUT.length})`, J(wrong));
		const lists = {}; for (const s of ['', ...Object.keys(W.pages)]) { lists[s] = await read(s); for (const t of secTold) if (lists[s].text.includes(t)) told.push([s, t.slice(0, 30)]); }
		const shutTiles = (lists.places.text.match(/\?\?\?/g) || []).length + (lists.creatures.text.match(/\?\?\?/g) || []).length;
		const inFind = W.found.filter((f) => secTold.some((t) => (f[0] + ' ' + f[4]).includes(t)) || SHUT.some((x) => f[2].includes(x)));
		A(!told.length && !inFind.length && !all.some(([, id]) => SHUT.includes(id) || secrets.some((e) => e.id === id)), 'the secret route is not told: not on a page, not in a list, not by the search, not by an address', J([told.slice(0, 6), inFind.slice(0, 3)]));
		A(shutTiles === 2 && texts['rules/codex'].text.includes(secrets.length + ' are secrets'), `its two entries stay shut (???), and the Codex page says ${secrets.length} are secrets`, J([shutTiles, texts['rules/codex'].text.slice(0, 400)]));

		// ---------- the way down
		const areaBad = areaIds.filter((a) => { const t = texts['places/' + a]; return t.h1 !== E.AREAS[a].name || !t.text.includes('Levels' + E.AREAS[a].levels) || !lists.places.text.includes(E.AREAS[a].name); });
		A(!areaBad.length && /[Dd]eeper/.test(texts['places/boss'].text + texts['places/hollows'].text) && texts['places/grotto'].text.includes(E.MOTHER_NAME) && lists[''].text.includes(E.LEVELS + ' levels') && texts['rules/run'].text.includes('Rules' + E.RULES_REV), `the ${areaIds.length} areas are the engine's (names, levels), with the Gearmaw, the way deeper and ${E.MOTHER_NAME}`, J(areaBad));
		const homeBad = W.pages.creatures.filter((id) => homes(id).some(([a]) => !texts['creatures/' + id].text.includes(E.AREAS[a].name) && !/Every area|Everywhere/.test(texts['creatures/' + id].text)));
		const quiet = await page.evaluate(async (ids) => { const C = await import('./games/descent_creatures.js'); return ids.filter((x) => !C.does(x).length); }, W.pages.creatures);
		A(!homeBad.length && !quiet.length && W.pages.creatures.every((id) => kindOf(id)), 'every creature says what it does and where it lives', J([homeBad, quiet]));

		// ---------- the numbers
		const st = texts['rules/stars'].text, rows = [['Each level cleared', E.STARS.LEVEL], [`Each ${n(E.STARS.GOLD_PER)} gold`, 1], ['Beating the Gearmaw', E.STARS.BOSS], ['A secret', E.STARS.ARCHIVE], ['Coming through act 2', E.STARS.DEEP], ['Beating ' + E.MOTHER_NAME, E.STARS.MOTHER], ['Bringing an adventurer out of a crypt', CW.CW.STARS]];
		const at = rows.map(([k]) => st.indexOf(k)), starBad = rows.filter(([k, v]) => !new RegExp(k + '[^★]*★ ' + v + '(?!\\d)').test(st));
		A(!starBad.length && at.every((x, i) => x >= 0 && (!i || x > at[i - 1])), "the stars are the engine's", J([starBad, at]));
		const digger = texts['people/digger'].text;
		A(CW.CREW.length === 4 && CW.CREW.every((c) => texts['people/' + c.id] && texts['people/' + c.id].h1 === c.name) && CP.DIG.COST.every((c) => digger.includes(n(c))) && digger.includes(`${E.SHORT.BOMBS} bombs and ${E.SHORT.ROPES} ropes`), "the four adventurers, the digger's costs and the tunnel kit", J(digger.slice(0, 500)));
		const mv = texts['rules/moving'].text, ck = texts['rules/clock'].text;
		const run = Math.round(M.RUN / 256 * 60);
		A(mv.includes(run + ' px') && mv.includes(jump + ' px') && texts['rules/hearts'].text.includes('Hearts' + H.HEARTS) && H.HOLLOW === 10800 && /The Hollowing3:00/.test(ck) && /The warning2:30/.test(ck), `the numbers are read from the game (run ${run} px a second, a jump of ${jump} px, ${H.HEARTS} hearts, the Hollowing at 3:00)`, J([mv.slice(0, 700), ck.slice(0, 200)]));
		const gold = texts['rules/gold'].text, stall = texts['places/stall'].text;
		A([TD.NUGGET, TD.GEM, TD.VEIN, TD.CHEST, TD.LOCKBOX].every((v) => gold.includes(n(v))) && Object.entries(TD.ITEMS).every(([id, it]) => [gold, stall].every((t) => t.includes(CX.BY_ID[id].name + n(it.price)) && t.includes(`up by ${PRICE_UP} for each level down`))), "gold, and the guild's prices", J(gold.slice(0, 600)));

		// ---------- Learn Magepunk
		await page.goto(new URL('/learnmagepunk/#descent', page.url()).href, { waitUntil: 'domcontentloaded' });
		const Lr = await page.evaluate(() => { const s = document.getElementById('descent'); const d = (k) => (s.querySelector('[data-ds="' + k + '"]') || {}).textContent; return { h2: s && s.querySelector('h2').textContent, hearts: d('hearts'), levels: d('levels'), hollow: d('hollow'), boss: d('boss'), text: s.textContent, nav: !!document.querySelector('nav a[href="#descent"]'), play: !!s.querySelector('a[href="/descent/"]'), wiki: !!s.querySelector('a[href="/designwiki/#/descent"]'), rows: s.querySelectorAll('table tr').length }; });
		A(Lr.h2 === 'Descent' && Lr.nav && Lr.play && Lr.wiki, 'learn: the section is in the contents, and links to the game and to the wiki', J([Lr.h2, Lr.nav, Lr.play, Lr.wiki]));
		A(Lr.hearts === String(H.HEARTS) && Lr.levels === String(E.LEVELS) && Lr.hollow === '3:00' && Lr.boss === String(E.STARS.BOSS) && Lr.text.includes('1 for every ' + n(E.STARS.GOLD_PER) + ' gold') && Lr.text.includes(E.AREAS.roots.name) && Lr.text.includes(E.AREAS.vaults.name), "learn: its numbers are the engine's (hearts, levels, the Hollowing, the stars)", J([Lr.hearts, Lr.levels, Lr.hollow, Lr.boss]));
		const lt = secTold.filter((t) => Lr.text.includes(t));
		A(!lt.length && Lr.rows >= 15, 'learn: it does not tell the secret route', J([lt, Lr.rows]));
	},
});
