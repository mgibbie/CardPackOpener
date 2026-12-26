// pokespire_realmap_test.mjs — THE CAMPAIGNS AS THEIR REGIONS REALLY ARE (Plans/POKESPIRE_REAL_REGIONS.md; owner,
// 2026-12-26: "I also want the region maps to be more specific to the region. Look at what pokemon are actually attainable
// before vs after the gyms of the regions. We want to make it realistic"; the answers: "Real tables, natives favored",
// "Real teams", and a random region stays as it was). Rules 32.
//   - node: the places and teams; the run meets what lives in the place of its floor, the region's own twice as often, and
//     real teams; the League has a road before it; a random region and a run of older rules are untouched;
//   - page: a map is painted in the lands it crosses, each place's name stands clear of every stop, and a stop's card says
//     where it is and who lives there (desktop and phone).
//   node overworld/tests/pokespire_realmap_test.mjs        (POKESPIRE_SHOTS=<dir> keeps screenshots)
import fs from 'fs';
import path from 'path';
import { ROOT, sleep, counter, launch, guestServer, openGame, DESKTOP, PORTRAIT } from './solo_game_lib.mjs';

const { A, end } = (() => {
	let pass = 0, fail = 0;
	return { A: (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + JSON.stringify(extra).slice(0, 700) : '')); } }, end: () => { console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0); } };
})();
void counter;
const SHOTS = process.env.POKESPIRE_SHOTS || null, PORT = 8794;
const Run = await import('../../pokespire/js/run.js');
const Rec = await import('../../pokespire/js/record.js');
const RM = await import('../../pokespire/js/realmap.js');
const { PLACES } = await import('../../pokespire/js/wildplaces.js');
const { CAMPAIGNS, CAMPAIGN_IDS } = await import('../../pokespire/js/campaigns.js');
const { SPECIES } = await import('../../pokespire/js/species.js');
const { LANDS } = await import('../../pokespire/js/scenery.js');
const { mapSceneOf, bandsOf } = await import('../../pokespire/js/mapscene.js');
const { newRun, actRun, legalRun, viewRun, fromRegion, isLegendary, stageOf } = Run;

/** This campaign as it stands at the start of a map, with that map's roads. */
const atMap = (campaign, act, seed = 5, rev) => {
	const R = actRun(newRun({ seed, campaign, ...(rev ? { rev } : {}) }), { t: 'pick', i: 1 });
	return act === 0 ? R : actRun({ ...structuredClone(R), act: act - 1, phase: 'reward', node: { type: 'gym' }, pending: { reward: { cards: [], catch: [], took: true, item: null, key: null } } }, { t: 'done' });
};
/** The same run as it steps onto a stop of this kind on this floor. */
const stepOn = (R0, r, type, dice) => {
	const Q = structuredClone(R0);
	if (dice) Q.rng = dice;
	Q.map.rows[r].forEach((n) => { n.type = type; });
	Q.pos = r ? { r: r - 1, c: Q.map.rows[r - 1][0].c } : null;
	return actRun(Q, r ? legalRun(Q).find((a) => a.t === 'go') : { t: 'go', c: Q.map.rows[0][0].c });
};
const line = (id) => { const l = new Set([id]); for (const x of l) for (const [t] of SPECIES[x].e || []) if (SPECIES[t]) l.add(t); return l; };

// ---------------------------------------------------------------- the places
{
	const bad = [];
	for (const c of CAMPAIGN_IDS) {
		if (!PLACES[c] || PLACES[c].length !== 9) { bad.push([c, 'maps']); continue; }
		PLACES[c].forEach((list, act) => {
			if (!list.length || list.length > 8) bad.push([c, act, 'places', list.length]);
			for (const p of list) {
				if (!p.name || !LANDS.includes(p.land) || !p.wild.length) bad.push([c, act, p.name, p.land]);
				for (const [id, w] of p.wild) if (!SPECIES[id] || !(w > 0) || isLegendary(id)) bad.push([c, act, p.name, id, w]);
				if (new Set(p.wild.map(([id]) => id)).size !== p.wild.length) bad.push([c, act, p.name, 'twice']);
			}
		});
	}
	A(CAMPAIGN_IDS.length === 9 && Object.keys(PLACES).join() === CAMPAIGN_IDS.join() && bad.length === 0, 'each of the 9 campaigns has real places on each of its 9 maps, each with a land the game can draw and the Pokémon that live there; no legendary Pokémon is wild', bad.slice(0, 6));
	const names = (c, act) => PLACES[c][act].map((p) => p.name), on = (c, act) => new Set(PLACES[c][act].flatMap((p) => p.wild.map(([id]) => id)));
	A(names('kanto', 0).join() === 'Route 1,Route 22,Route 2,Viridian Forest' && names('kanto', 1).includes('Mt. Moon') && names('kanto', 8).join() === 'Route 23,Victory Road' && names('johto', 2)[0] === 'Ilex Forest' && names('hoenn', 1).includes('Granite Cave') && names('sinnoh', 0).includes('The Oreburgh Mine') && names('paldea', 7).includes('Glaseado Mountain'), 'the roads are the games\' own, in order: Kanto\'s first is Route 1, Route 22, Route 2 and Viridian Forest, its last Route 23 and Victory Road');
	const first = (c, id) => PLACES[c].findIndex((list) => list.some((p) => p.wild.some(([x]) => x === id)));
	A(on('kanto', 0).has('pidgey') && on('kanto', 0).has('pikachu') && !on('kanto', 0).has('geodude') && first('kanto', 'zubat') === 1 && first('kanto', 'clefairy') === 1 && first('kanto', 'diglett') === 2 && first('kanto', 'gastly') === 3 && first('kanto', 'tentacool') >= 5 && first('johto', 'gastly') === 0 && first('hoenn', 'sableye') === 1 && first('sinnoh', 'cranidos') === -1, 'what can be had before a Gym in the games is what is there: no Geodude before Brock; Zubat and Clefairy from Mt. Moon; Diglett before Lt. Surge; Gastly in Pokémon Tower; Tentacool only once you can Surf', ['zubat', 'clefairy', 'diglett', 'gastly', 'tentacool'].map((x) => [x, first('kanto', x)]));
	A(PLACES.johto[0].some((p) => p.wild.some(([id]) => id === 'pidgey')) && PLACES.johto[0].some((p) => p.wild.some(([id]) => id === 'hoothoot')), 'Pokémon of other regions live where the games put them (Pidgey in Johto, beside Hoothoot)');
	const row = (c, act) => Array.from({ length: 8 }, (_, r) => RM.placeAt(c, act, r).name), kanto1 = row('kanto', 0);
	A(kanto1.join() === 'Route 1,Route 1,Route 22,Route 22,Route 2,Route 2,Viridian Forest,Viridian Forest' && CAMPAIGN_IDS.every((c) => PLACES[c].every((list, act) => act === 8 || (new Set(row(c, act)).size === list.length && row(c, act)[0] === list[0].name && row(c, act)[7] === list[list.length - 1].name))), 'a map\'s 8 floors are shared out among its places, in order, with none left out', kanto1);
	A(RM.placeAt('kanto', 8, 0).name === 'Victory Road' && RM.placeAt('kanto', 8, 3) === null && RM.placeAt('orre', 0, 0) === null, 'on the League\'s map the one floor of road is its last place (Victory Road), and past the doors there is none');
}
// ---------------------------------------------------------------- the teams
{
	const bad = [];
	for (const c of CAMPAIGN_IDS) {
		const T = RM.trainersOf(c);
		if (T.filter((t) => t.what === 'gym').length !== 8 || T.filter((t) => t.what === 'e4').length !== 4) bad.push([c, 'shape']);
		for (const t of T) { if (!t.team || !t.team.length) bad.push([c, t.name]); for (const x of t.team || []) if (x[0] === '$' ? !['$starter', '$other'].includes(x) : !SPECIES[x]) bad.push([c, t.name, x]); }
		for (const t of T.filter((y) => y.what === 'gym')) if (!(c === 'paldea' ? t.team : t.team.slice(0, 1)).some((x) => SPECIES[x].t.includes(CAMPAIGNS[c].gyms[t.act].type))) bad.push([c, t.name, 'ace', t.team[0]]);
	}
	A(bad.length === 0, 'each campaign has a real team for its 8 Gym Leaders (the ace of their own type; in Paldea, where the ace Terastallizes into it, one of the team), Elite Four, Champion, rival, villains and their boss, all of Pokémon the game has', bad.slice(0, 8));
	const team = (c, act) => atMap(c, 0).region.gyms[act].team.join();
	A(team('johto', 0) === 'pidgeotto,pidgey' && team('johto', 2).startsWith('miltank,clefairy') && team('kanto', 0) === 'onix,geodude' && atMap('kanto', 0).region.championTeam[0] === '$starter' && atMap('johto', 0).region.championTeam[0] === 'dragonite', 'Falkner has his Pidgeotto and Whitney her Miltank and Clefairy; Lance has his Dragonite', team('johto', 0));
	const old = atMap('johto', 0, 5, 31);
	A(old.region.gyms[0].team[0] === 'noctowl' && !viewRun(old).place && !viewRun(old).places && viewRun(atMap('johto', 0)).place.name === 'Route 29', 'a run begun under rules 31 keeps the teams and the map it began with');
}
// ---------------------------------------------------------------- the run
{
	const off = [], floors = { kanto: 0 };
	let own = 0, all = 0, wantOwn = 0;
	for (const c of CAMPAIGN_IDS) for (const act of [0, 2, 4, 6, 7]) {
		const R = atMap(c, act);
		for (const r of [0, 2, 5, 7]) {
			const place = RM.placeAt(c, act, r), homes = new Set(place.wild.flatMap(([x]) => [...line(x)]));
			for (const type of ['fight', 'elite']) for (let k = 1; k <= 4; k++) {
				const Q = stepOn(R, r, type, 1000 + k * 7919);
				if (Q.phase !== 'combat') { off.push([c, act, r, type, Q.phase]); continue; }
				for (const f of Q.fight.foes) if (!homes.has(f.species)) off.push([c, act, r, type, place.name, f.species]);
			}
		}
		void floors;
	}
	A(off.length === 0, 'a wild Pokémon, alone or an Ace Trainer\'s, is one that lives in the place of its floor, or grew from one that does (all 9 campaigns, 5 maps, 4 floors)', off.slice(0, 6));
	// the odds: Johto's Route 30, whose table has both its own and Kanto's
	const R = atMap('johto', 1), place = RM.placeAt('johto', 1, 0), W = (p) => p.wild.map(([id, w]) => [id, w * (fromRegion(id, 'johto') ? 2 : 1)]);
	const sum = W(place).reduce((n, [, w]) => n + w, 0); wantOwn = W(place).filter(([id]) => fromRegion(id, 'johto')).reduce((n, [, w]) => n + w, 0) / sum;
	for (let k = 1; k <= 400; k++) { const Q = stepOn(R, 0, 'fight', (k * 2654435761) >>> 0); all++; if ([...line(Q.fight.foes[0].species)].length && fromRegion(Q.fight.foes[0].species, 'johto')) own++; }
	A(RM.NATIVE === 2 && wantOwn > 0.1 && wantOwn < 0.9 && Math.abs(own / all - wantOwn) < 0.09, `the region's own turn up twice as often as its table says (${place.name}: ${own} of ${all} fights, ${Math.round(wantOwn * 100)}% expected)`, [own / all, wantOwn]);
	// no fully grown Pokemon before the first Gym; grown ones late
	const early = [], late = [];
	for (let k = 1; k <= 60; k++) { early.push(stepOn(atMap('kanto', 0), k % 8, 'fight', k * 7919).fight.foes[0].species); late.push(stepOn(atMap('kanto', 7), k % 8, 'fight', k * 7919).fight.foes[0].species); }
	A(!early.includes('butterfree') && !early.includes('beedrill') && !early.includes('pidgeotto') && late.filter((x) => stageOf(x) >= 2).length > 20, 'a wild Pokémon is met evolved only well past the level it evolves at: no Butterfree before Brock, many grown ones before Giovanni', { early: [...new Set(early)], late: [...new Set(late)] });
	// tall grass offers what lives there
	const g = stepOn(atMap('kanto', 1), 3, 'grass'), here = new Set(PLACES.kanto[1].flatMap((p) => p.wild.flatMap(([x]) => [...line(x)])));
	A(g.phase === 'grass' && g.pending.grass.length >= 2 && new Set(g.pending.grass.map((x) => x.species)).size === g.pending.grass.length && g.pending.grass.every((x) => here.has(x.species)), 'tall grass offers different Pokémon of that place', g.pending.grass);
	// the rival leads with the starter they took, and brings their own
	const riv = stepOn(atMap('kanto', 1), Run.STORY_ROW, 'story');
	A(riv.fight.who.includes('Blue') && riv.fight.foes[0].species === 'squirtle' && RM.REAL.kanto.rival[1].includes(riv.fight.foes[1].species), 'Blue leads with the starter he took, beside one of his own', riv.fight.foes.map((f) => f.species));
	// the League: a floor of road, then the doors
	const L = atMap('kanto', 8), types = L.map.rows.map((r) => [...new Set(r.map((n) => n.type))].sort().join('/'));
	A(/^(fight|grass|fight\/grass)$/.test(types[0]) && types.filter((t) => t === 'e4').length === 4 && types[types.length - 1] === 'champion' && atMap('kanto', 8, 5, 31).map.rows.length === L.map.rows.length - 1, 'the way to the League is a floor of Victory Road, then the Elite Four and the Champion (a run of rules 31 has the map it had)', types);
	A(viewRun(L).places[0].name === 'Victory Road' && viewRun(L).places.slice(1).every((p) => !p), 'and the map says so');
	// a random region is as it was
	const rnd = (rev) => { let Q = newRun({ seed: 77, rev }); Q = actRun(Q, { t: 'pick', i: 0 }); return JSON.stringify({ map: Q.map, region: Q.region, rng: Q.rng }); };
	A(rnd(31) === rnd(32) && !viewRun(actRun(newRun({ seed: 77 }), { t: 'pick', i: 0 })).places, 'a random region is not touched: the same seed makes the same region and map under both rules');
}
// ---------------------------------------------------------------- the first Gyms of Kanto, Johto, Hoenn and Sinnoh (rules 33)
{
	// (owner, 2026-12-26, told that Johto's and Sinnoh's got much harder with their real teams: "You can lower it a little"; then "Sure" to Kanto's and Hoenn's)
	const EASED = ['kanto', 'johto', 'hoenn', 'sinnoh'];
	const gym = (c, act, rev) => { const R = atMap(c, act, 5, rev), Q = stepOn(R, R.map.rows.length - 1, 'gym', 99); return Q.combat.units.filter((u) => u.side === 'foe').map((u, i) => [u.species, Q.fight.foes[i].level, u.maxHp, u.hp]); };
	const cut = (c) => { const a = gym(c, 0, 32), b = gym(c, 0, 33); return a.length > 0 && a.length === b.length && b.every(([id, lv, max, hp], i) => id === a[i][0] && lv > 0 && lv === a[i][1] && hp === max && Math.abs(max / a[i][2] - 0.8) < 0.02); };
	A(EASED.every(cut), "Brock's, Falkner's, Roxanne's and Roark's Pokémon have 20% less HP; the teams and levels are as they were", EASED.map((c) => [gym(c, 0, 32), gym(c, 0, 33)]));
	const moved = CAMPAIGN_IDS.flatMap((c) => [0, 1, 2].map((act) => [c, act])).filter(([c, act]) => !(act === 0 && EASED.includes(c)) && JSON.stringify(gym(c, act, 32)) !== JSON.stringify(gym(c, act, 33)));
	A(moved.length === 0, 'and no other Gym changed', moved);
}
// ---------------------------------------------------------------- the runs begun before it
{
	const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
	const digest = (R) => ({ phase: R.phase, act: R.act, floor: R.floor, money: R.money, badges: R.badges, stats: R.stats, team: R.team.map((m) => [m.species, m.level, m.hp, m.maxHp, m.deck.length]), relics: R.relics.map((r) => r.id), rng: R.rng });
	for (const rev of [31, 32]) {
	const OLD = JSON.parse(fs.readFileSync(path.join(ROOT, `overworld/tests/pokespire_rules${rev}_records.json`), 'utf8'));
	const bad = OLD.filter((r) => { const o = Rec.replay(r.seed, r.campaign, r.acts); return !(o && o.done && o.n === Rec.count(r.acts) && o.R.rev === rev && same(digest(o.R), r.end)); });
	A(Run.RUN_REV > rev && OLD.length === 8 && OLD.filter((r) => r.campaign).length >= 3 && OLD.every((r) => Rec.rulesOf(r.acts) === rev) && bad.length === 0, `the eight runs recorded under rules ${rev} play to the very same end`, bad.map((r) => r.seed));
	}
}
// ---------------------------------------------------------------- the map's lands
{
	const W = 340, H = 300, bands = [{ land: 'forest', top: 0 }, { land: 'cave', top: 90 }, { land: 'meadow', top: 200 }], B = bandsOf(bands, 'k', W, H);
	const holes = B.some((b, i) => b.line.length !== b.end.length || b.line.some((y, k) => b.end[k] <= y || (i && y !== B[i - 1].end[k])));
	A(B.length === 3 && !holes && B[0].line.every((y) => y === 0) && B[2].end.every((y) => y === H) && new Set(B[1].line).size > 1 && B[1].line.every((y) => Math.abs(y - 90) <= 5), 'lands meet along a ragged line they share: no pixel left bare or painted twice');
	A(JSON.stringify(bandsOf(bands, 'k', W, H)) === JSON.stringify(B) && B.every((b, i) => b.scene.land === bands[i].land) && mapSceneOf('forest', 'a', W, H).land === 'forest', 'and come from the seed');
}
// ---------------------------------------------------------------- the page
{
	const srv = await guestServer(PORT), browser = await launch();
	try {
		for (const [name, vp] of [['desktop', DESKTOP], ['phone', PORTRAIT]]) {
			const t = await openGame(browser, PORT, 'pokespire', '?seed=x', { vp }), page = t.page;
			await t.ready();
			await page.evaluate(() => window.__pokespire.newRun('kanto'));
			const over = [], lands = [], missing = [];
			let signs = 0;
			for (const c of CAMPAIGN_IDS) for (let act = 0; act < 9; act++) {
				const v = JSON.parse(JSON.stringify(viewRun(atMap(c, act))));
				await page.evaluate((x) => window.__pokespire.draw(x), v);
				await sleep(60);
				const got = await page.evaluate(() => {
					const box = (e) => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; }, hit = (a, b) => a[0] < b[2] - 1 && b[0] < a[2] - 1 && a[1] < b[3] - 1 && b[1] < a[3] - 1;
					const map = document.querySelector('.ps-mapscroll') || document.querySelector('.ps-map'), M = box(map);
					const s = [...document.querySelectorAll('.ps-placesign')].map((e) => [e.textContent, box(e)]), n = [...document.querySelectorAll('.ps-mapscroll .ps-node')].map((e) => ['row ' + e.dataset.r, box(e)]);
					return { s: s.map(([x]) => x), over: s.flatMap(([x, a]) => [...n.filter(([, b]) => hit(a, b)).map(([y]) => [x, y]), ...s.filter(([y, b]) => y !== x && hit(a, b)).map(([y]) => [x, y])]), out: s.filter(([, a]) => a[0] < M[0] - 1 || a[2] > M[2] + 1).map(([x]) => x) };
				});
				signs += got.s.length;
				const want = [...new Set(v.places.filter(Boolean).map((p) => p.name))];
				if (got.s.slice().sort().join() !== want.slice().sort().join()) missing.push([c, act, got.s, want]);
				if (got.over.length || got.out.length) over.push([c, act, got.over, got.out]);
				lands.push(new Set(v.places.filter(Boolean).map((p) => p.land)).size);
			}
			A(signs > 200 && missing.length === 0, `[${name}] every map of every campaign shows the name of each place it crosses (${signs} signs on 81 maps)`, missing.slice(0, 3));
			A(over.length === 0, `[${name}] and none of them covers a stop or another name, or runs off the map`, over.slice(0, 6));
			A(lands.filter((n) => n > 1).length > 50, `[${name}] most maps cross more than one land`, lands);
			// Kanto's second map: Route 3, Mt. Moon, Route 4, the coast
			const v = JSON.parse(JSON.stringify(viewRun(atMap('kanto', 1))));
			await page.evaluate((x) => window.__pokespire.draw(x), v);
			await page.waitForFunction(() => !window.__pokespire.revealing(), { timeout: 60000, polling: 200 }).catch(() => {});
			await sleep(300);
			const want = v.places.filter(Boolean).map((p) => p.land).filter((l, i, a) => !i || l !== a[i - 1]).reverse();
			const painted = await page.evaluate(() => { const c = document.querySelector('.ps-mapscroll canvas'), g = c.getContext('2d'), row = (f) => { const d = g.getImageData(0, Math.floor(c.height * f), c.width, 1).data, m = {}; for (let i = 0; i < d.length; i += 4) { const k = d.slice(i, i + 4).join(); m[k] = (m[k] || 0) + 1; } return Object.entries(m).sort((a, b) => b[1] - a[1])[0][0]; }; const cols = []; for (let f = 0.03; f < 0.99; f += 0.03) cols.push(row(f)); return { cols: new Set(cols).size, clear: cols.filter((x) => x.endsWith(',0')).length }; });
			A(want.length >= 3 && want.includes('cave') && painted.cols >= 3 && painted.clear === 0, `[${name}] Kanto's second map is painted in its lands, top to bottom (${want.join(', ')}), with nothing left bare`, painted);
			// a stop's card: where it is and who lives there
			const card = await page.evaluate(() => { const b = [...document.querySelectorAll('.ps-mapscroll .ps-node.t-fight')].sort((x, y) => x.dataset.r - y.dataset.r).find((x) => x.dataset.r >= 2); b.click(); return +b.dataset.r; });
			await sleep(250);
			const said = await page.evaluate(() => { const p = document.querySelector('.ps-stopplace'), w = [...document.querySelectorAll('.ps-stopwild [data-id]')]; return { place: p && p.textContent, ids: w.map((e) => e.dataset.id), pics: w.filter((e) => e.querySelector('img') && /pokemon/.test(e.querySelector('img').src)).length }; });
			if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: path.join(SHOTS, name + '_map.png') }); }
			A(said.place === v.places[card].name && said.ids.join() === v.places[card].wild.join() && said.ids.length > 2 && said.pics === said.ids.length, `[${name}] a wild fight's card names its place (${said.place}) and shows who lives there, a picture each`, { said, card, want: v.places[card] });
			// an older run's map has none of it
			await page.evaluate((x) => window.__pokespire.draw(x), JSON.parse(JSON.stringify(viewRun(atMap('kanto', 1, 5, 31)))));
			await sleep(200);
			A(await page.evaluate(() => document.querySelectorAll('.ps-placesign, .ps-stopplace, .ps-stopwild').length === 0 && document.querySelectorAll('.ps-mapscroll .ps-node').length > 10), `[${name}] the map of a run begun under rules 31 is as it was`);
			A(t.errors.length === 0, `[${name}] no page errors`, t.errors.slice(0, 3));
			await t.close();
		}
	} finally { await browser.close(); srv.close(); }
}
end();
