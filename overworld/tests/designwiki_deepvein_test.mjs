// designwiki_deepvein_test.mjs — Deepvein on the design wiki (designwiki/games/deepvein.js, #/deepvein): the checks every game wiki has
// (gamewiki_lib.mjs), and its own: everything in the game is there in the game's words, and what is drawn is what the game does.
//   node overworld/tests/designwiki_deepvein_test.mjs
import { gameWiki } from './gamewiki_lib.mjs';
import * as E from '../../deepvein/js/engine.js';

const ID = 'deepvein', LV = Array.from({ length: E.LEVELS }, (_, i) => String(i + 1));
const GAME = { layers: E.LAYERS.map((l) => l.id), bosses: Object.keys(E.BOSSES), shapes: Object.keys(E.LAYOUTS), levels: LV, charms: Object.keys(E.CHARMS), tools: Object.keys(E.TOOLS), papers: Object.keys(E.PAPERS), goods: ['oil', 'bigpack'] };
const WORDS = [...Object.entries(E.BOSSES).map(([id, x]) => ['bosses', { id, ...x }]), ...E.LAYERS.map((l) => ['layers', l]), ...Object.entries(E.LAYOUTS).map(([id, x]) => ['shapes', { id, name: x.name, text: E.shapeText({ layout: id, flip: false }) }]), ...Object.values(E.CHARMS).map((c) => ['charms', c]), ...Object.values(E.GOODS).map((c) => [E.TOOLS[c.id] ? 'tools' : E.PAPERS[c.id] ? 'papers' : 'goods', c])];

await gameWiki({
	id: ID,
	min: { rules: 15, layers: 4, bosses: 11, shapes: 12, tiles: Object.keys(E.ORES).length + 8, levels: E.LEVELS, charms: 40, tools: 7, papers: 4, goods: 2 },
	more: async ({ page, A, J, M, go }) => {
		const lost = Object.keys(GAME).flatMap((s) => GAME[s].filter((x) => !M.pages[s].includes(x)).map((x) => s + '/' + x)), extra = Object.keys(GAME).flatMap((s) => M.pages[s].filter((x) => !GAME[s].includes(x)).map((x) => s + '/' + x));
		A(!lost.length && !extra.length, 'everything in the game is in the wiki, and nothing else', J([lost, extra]));
		const mute = [];
		for (const [s, x] of WORDS) { await go(`#/${ID}/${s}/${x.id || x.k}`); const t = await page.evaluate(() => document.querySelector('.gw-page').textContent); if (!x.text || !t.includes(x.name) || !t.includes(x.text)) mute.push([s, x.id, t.slice(0, 160)]); }
		A(WORDS.length > 8 && !mute.length, 'each page has the game’s words', J(mute.slice(0, 4)));
		const m = await page.evaluate(async () => { const w = await import('/designwiki/games/deepvein.js'); return { none: await w.undrawn(), ex: w.examples(), wall: w.exampleWall, tools: w.toolExamples() }; });
		A(!m.none.length, 'each has a picture of its own', J(m.none));
		A(m.wall.length === E.TILES && [...m.wall].every((c) => c === '*' || c === '.' || c in E.ORES), 'the wall drawn is a wall of the game', m.wall);
		// a wall on the wiki shows what the game shows: the single number, the pillars, the hard rock
		const drew = {};
		for (const l of E.LAYERS) { await go(`#/${ID}/layers/${l.id}`); drew[l.n] = await page.evaluate(() => { const a = document.querySelector('.gw-page-art') || document.querySelector('.gw-page'), n = (s) => a.querySelectorAll(s).length; return [n('.n-gas') + n('.n-ore'), n('.n-sum'), n('.is-pillar'), n('.is-hard')]; }); }
		A(drew[1][0] && !drew[1][1] && !drew[1][2] && drew[2][1] && drew[2][2] >= 7 && !drew[2][3] && drew[3][3] >= 4 && !drew[3][1] && !drew[4][2] && !drew[4][3] && drew[4][0], 'each layer is drawn with its own rule', J(drew));
		const digs = []; for (const l of LV) { await go(`#/${ID}/levels/${l}`); digs.push(await page.evaluate(() => document.querySelector('#content > .gw').textContent)); }
		A(digs.every((t, i) => t.includes(`From each of ${E.DIGS[i]} digs`) && (i % 2 ? Object.keys(E.BOSSES).filter((b) => (i === 7 ? E.BOSSES[b].from === 8 : E.BOSSES[b].from <= i + 1)).every((b) => t.includes(E.BOSSES[b].name) && t.includes('Target ' + E.fmt(E.targetOf(i + 1, b)))) : t.includes(E.fmt(E.TARGETS[i])))), 'each level has its own digs and target, a boss wall every boss it can have with the target it gives');
		// a boss is drawn doing what it does
		const did = {};
		for (const b of Object.keys(E.BOSSES)) { await go(`#/${ID}/bosses/${b}`); did[b] = await page.evaluate(() => { const a = document.querySelector('#content > .gw .gw-rg-figs') || document.querySelector('.gw-page'), n = (s) => a.querySelectorAll(s).length; return { far: n('.is-far'), next: n('.is-next'), lost: n('.is-lost'), ask: n('.n-ask'), fault: n('.is-fault'), steps: n('.n-far'), some: [...a.querySelectorAll('.n-ore')].filter((e) => e.textContent === '+').length }; }); }
		A(did.seam.far && did.flood.next && did.flood.lost >= 18 && did.cavein.lost && did.sleeper.lost >= 3 && did.blackout.ask && did.fault.fault && did.heart.steps && did.longdark.some && !did.store.lost && !did.store.ask, 'each boss is drawn with its own rule', J(did));
		// a tool is drawn doing what it does
		const T = m.tools, seen = {};
		for (const t of Object.keys(E.TOOLS)) { await go(`#/${ID}/tools/${t}`); seen[t] = await page.evaluate(() => { const a = document.querySelector('#content > .gw .gw-rg-figs'), n = (s) => a.querySelectorAll(s).length; return { figs: n('.gw-rg-fig'), peek: n('.is-peek'), bags: n('.dv-bag'), sift: n('.dv-sift'), blast: n('.is-blast'), say: a.textContent }; }); }
		A(T.flare.view.peek.replace(/ /g, '') === '*c', 'the flares show gas and copper', J(T.flare.view.peek));
		A(T.drill.last.got.length === 2 && T.drill.last.stop >= 0 && T.sandbag.view.lamps === E.LAMPS && T.sandbag.last.hit && T.timber.last.mult === 2 && T.coffee.view.digs === E.DIGS[0] + E.COFFEE && T.dynamite.last.gained > 0, 'each tool’s example does what the tool says', J([T.drill.last, T.sandbag.last, T.timber.last]));
		const row = T.sifter.view.rows.filter((n) => n != null), col = T.sifter.view.cols.filter((n) => n != null);
		A(row.length === 1 && col.length === 1 && seen.sifter.say.includes(`${row[0]} ores are hidden in its row, and ${col[0]} in its column`), 'the sifter’s words are the counts drawn', J([row, col, seen.sifter.say]));
		A(Object.values(seen).every((x) => x.figs >= 2) && seen.flare.peek >= 3 && seen.drill.peek >= 2 && seen.drill.blast === E.DRILL && seen.sandbag.bags >= 9 && seen.sifter.sift >= 6, 'and the pictures show it', J(seen));
		const worth = []; for (const p of Object.values(E.PAPERS)) { await go(`#/${ID}/papers/${p.id}`); worth.push(await page.evaluate(() => [...document.querySelectorAll('#content > .gw .gw-rg-figs .gw-rg-sum .chips')].map((e) => +e.textContent))); }
		A(Object.values(E.PAPERS).every((p, i) => J(worth[i]) === J([0, 1, 2].map((n) => E.ORES[p.ore].chips + n * p.chips))), 'papers are drawn with what they add', J(worth));
		// what each charm's page draws: its picture, and at least two walls (the Mule, the Piggy Bank and the Old Boot: a table)
		const TABLE = ['pack', 'piggy', 'boot'];
		const bare = [];
		for (const c of Object.keys(E.CHARMS)) { await go(`#/${ID}/charms/${c}`); const r = await page.evaluate(() => { const g = document.querySelector('#content > .gw'); return [g.querySelectorAll('.gw-dv .dv-wall').length, g.querySelectorAll('table').length, g.textContent.includes('undefined') || g.textContent.includes('NaN')]; }); if ((TABLE.includes(c) ? !r[1] : r[0] < 2) || r[2]) bare.push([c, r]); }
		A(!bare.length, 'each charm’s page shows it at work', J(bare));
		const slim = []; for (const c of Object.keys(E.CHARMS)) if (!TABLE.includes(c)) { await go(`#/${ID}/charms/${c}`); const w = await page.evaluate(() => { const e = document.querySelector('.gw-page-art .dv-wall'); return e ? Math.round(e.getBoundingClientRect().width) : 0; }); if (w < 260) slim.push([c, w]); }
		A(!slim.length, 'and its wall is drawn at a size to read, at the top of the page', J(slim));
		await go(`#/${ID}/charms/loupe`); const best = await page.evaluate(() => document.querySelectorAll('.gw-rg-figs .dv-best').length);
		await go(`#/${ID}/charms/rod`); const rod = await page.evaluate(() => document.querySelectorAll('.gw-rg-figs .n-rod').length);
		await go(`#/${ID}/charms/piggy`); const pig = await page.evaluate(() => [...document.querySelectorAll('#content > .gw table tr')].map((r) => r.lastElementChild.textContent));
		A(best >= 4 && rod >= 1 && pig.includes('2 coins') && pig.includes('26 coins'), 'the Loupe’s ore, the Dowsing Rod’s steps and the Piggy Bank’s price are there', J([best, rod, pig]));
		// a charm's example: the same digs with it and without, played by the game's own rules
		const same = m.ex.filter((e) => !(e.score[1] > e.score[0]) && !(e.lamps[1] > e.lamps[0]) && !(e.knows[1] > e.knows[0]) && !(e.has[1] > e.has[0]));
		A(m.ex.length === Object.keys(E.CHARMS).length - TABLE.length && !same.length, `each charm’s example shows it doing something (${m.ex.length})`, J(same));
	},
});
