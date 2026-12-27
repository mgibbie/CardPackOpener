// designwiki_deepvein_test.mjs — Deepvein on the design wiki (designwiki/games/deepvein.js, #/deepvein): the checks every game wiki has
// (gamewiki_lib.mjs), and its own: everything in the game is there in the game's words, and what is drawn is what the game does.
//   node overworld/tests/designwiki_deepvein_test.mjs
import { gameWiki } from './gamewiki_lib.mjs';
import * as E from '../../deepvein/js/engine.js';

const ID = 'deepvein', LV = Array.from({ length: E.LEVELS }, (_, i) => String(i + 1));
const GAME = { layers: E.LAYERS.map((l) => l.id), bosses: Object.keys(E.BOSSES), shapes: Object.keys(E.LAYOUTS), levels: LV, charms: Object.keys(E.CHARMS), goods: Object.keys(E.GOODS) };
const WORDS = [...Object.entries(E.BOSSES).map(([id, x]) => ['bosses', { id, ...x }]), ...E.LAYERS.map((l) => ['layers', l]), ...Object.entries(E.LAYOUTS).map(([id, x]) => ['shapes', { id, name: x.name, text: E.shapeText({ layout: id, flip: false }) }]), ...Object.values(E.CHARMS).map((c) => ['charms', c]), ...Object.values(E.GOODS).map((c) => ['goods', c])];

await gameWiki({
	id: ID,
	min: { rules: 14, layers: 4, bosses: 11, shapes: 12, tiles: Object.keys(E.ORES).length + 8, levels: E.LEVELS, charms: 11, goods: 3 },
	more: async ({ page, A, J, M, go }) => {
		const lost = Object.keys(GAME).flatMap((s) => GAME[s].filter((x) => !M.pages[s].includes(x)).map((x) => s + '/' + x)), extra = Object.keys(GAME).flatMap((s) => M.pages[s].filter((x) => !GAME[s].includes(x)).map((x) => s + '/' + x));
		A(!lost.length && !extra.length, 'everything in the game is in the wiki, and nothing else', J([lost, extra]));
		const mute = [];
		for (const [s, x] of WORDS) { await go(`#/${ID}/${s}/${x.id || x.k}`); const t = await page.evaluate(() => document.querySelector('.gw-page').textContent); if (!x.text || !t.includes(x.name) || !t.includes(x.text)) mute.push([s, x.id, t.slice(0, 160)]); }
		A(WORDS.length > 8 && !mute.length, 'each page has the game’s words', J(mute.slice(0, 4)));
		const m = await page.evaluate(async () => { const w = await import('/designwiki/games/deepvein.js'); return { none: await w.undrawn(), ex: w.examples(), wall: w.exampleWall }; });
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
		// a charm's example: the same digs with it and without, played by the game's own rules
		const same = m.ex.filter((e) => !(e.with.gained > e.without.gained) && !(e.with.pay > e.without.pay) && !(e.lamps[1] > e.lamps[0]));
		A(m.ex.length >= 8 && !same.length, `each charm’s example shows it doing something (${m.ex.length})`, J(same));
	},
});
