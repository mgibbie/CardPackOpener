// pokespire_art_test.mjs — POKESPIRE'S LOOK (owner, 2026-12-13: "The cards should look beautiful. The monsters too. I want
// each region to look meaningfully different in a flavorful & canonically correct way"; card art "code-drawn now,
// painted later"). Pure (node only): the drawings are strings.
//   - every card has a picture and a frame; the picture comes from what the move does and its type; the same card always
//     looks the same and two cards never share a picture; no one figure is on too many cards;
//   - a painted image listed in pokespire/art/index.json replaces a card's drawing;
//   - every canon region has its own colours, its 8 roads and its League as real places, its Gym towns on its own map,
//     and its canon badges (with the game's badge art where it has it); every land has a backdrop;
//   - a random region gets a theme from its name, the same each time.
//   node overworld/tests/pokespire_art_test.mjs
import fs from 'node:fs';
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + JSON.stringify(extra).slice(0, 600) : '')); } };
try {
	const { MOVE_CARDS, ABILITY_CARDS } = await import('../../pokespire/js/cards.js');
	const { CARD, BASIC_CARDS } = await import('../../pokespire/js/combat.js');
	const Art = await import('../../pokespire/js/cardart.js');
	const Th = await import('../../pokespire/js/themes.js');
	const { CAMPAIGNS, CAMPAIGN_IDS, BADGES } = await import('../../pokespire/js/campaigns.js');
	const Run = await import('../../pokespire/js/run.js');
	const all = [...MOVE_CARDS, ...BASIC_CARDS];

	// ---------------- the cards
	const svgs = new Map(all.map((c) => [c.id, Art.artSVG(c).replace(/pa[0-9a-z]+([svg])/g, 'ID$1')]));
	const wellFormed = (s) => s.startsWith('<svg') && s.endsWith('</svg>') && !/NaN|undefined|Infinity/.test(s) && (s.match(/<g/g) || []).length === (s.match(/<\/g>/g) || []).length;
	A([...svgs.values()].every(wellFormed), `every one of the ${all.length} cards has a picture (a well-formed drawing)`, [...svgs].filter(([, s]) => !wellFormed(s)).map(([id]) => id).slice(0, 8));
	A(new Set(svgs.values()).size === all.length, 'no two cards share a picture');
	A(Art.artSVG(CARD.get('ember')).replace(/pa[0-9a-z]+/g, '') === Art.artSVG(CARD.get('ember')).replace(/pa[0-9a-z]+/g, ''), 'a card always looks the same');
	const figs = {}; for (const c of MOVE_CARDS) figs[Art.figureOf(c)] = (figs[Art.figureOf(c)] || 0) + 1;
	const top = Object.entries(figs).sort((a, b) => b[1] - a[1])[0];
	A(Object.keys(figs).length >= 28 && top[1] / MOVE_CARDS.length < 0.15, `${Object.keys(figs).length} different figures, none on more than 15% of the cards (most: ${top[0]}, ${top[1]})`, figs);
	const fig = (id) => Art.figureOf(CARD.get(id));
	A(fig('bite') === 'fangs' && fig('machpunch') === 'fist' && fig('hypervoice') === 'sound' && fig('protect') === 'shield' && fig('recover') === 'heal' && fig('raindance') === 'rain' && fig('sunnyday') === 'sun' && fig('spikes') === 'spikes' && fig('swordsdance') === 'up' && fig('growl') === 'down' && fig('earthquake') === 'wave' && fig('guard') === 'shield',
		'the picture is what the move does: Bite has fangs, Mach Punch a fist, Hyper Voice sound, Protect a shield, Recover a heal, Rain Dance rain, Spikes spikes, Swords Dance goes up, Growl down', ['bite', 'machpunch', 'hypervoice', 'protect', 'recover', 'raindance', 'sunnyday', 'spikes', 'swordsdance', 'growl', 'earthquake', 'guard'].map(fig));
	A(Object.keys(Art.TYPE_ART).length === 18 && new Set(Object.values(Art.TYPE_ART).map((c) => c[1])).size === 18 && MOVE_CARDS.every((c) => Art.TYPE_ART[c.type]), 'each of the 18 types has its own colours, and every card\'s type has them');
	const html = Art.cardHTML(CARD.get('hyperbeam'));
	A(/class="pc-card k-attack foil/.test(html) && html.includes('pc-cost') && html.includes('Hyper Beam') && html.includes('<svg class="ps-art"') && html.includes(CARD.get('hyperbeam').text) && !Art.cardHTML(CARD.get('tackle')).includes(' foil'), 'a card\'s frame: its cost, name, picture, kind and words; a card that costs 3 is foil');
	A(Art.cardHTML(CARD.get('tackle'), { cost: 0 }).includes('pc-cost cheaper') && Art.cardHTML(CARD.get('tackle'), { cost: 2 }).includes('pc-cost dearer'), 'a cost that has changed is shown as cheaper or dearer');
	A(ABILITY_CARDS.every((c) => wellFormed(Art.artSVG({ ...c, type: 'Normal' }))), 'ability cards draw too');
	// painted art replaces the drawing
	const idx = JSON.parse(fs.readFileSync('pokespire/art/index.json', 'utf8'));
	A(idx && typeof idx.cards === 'object' && Object.entries(idx.cards).every(([id, f]) => CARD.has(id) && fs.existsSync('pokespire/art/' + f)), 'pokespire/art/index.json lists the painted cards (each a real card with its file there)', idx);
	{
		const realFetch = globalThis.fetch;
		globalThis.fetch = async () => ({ ok: true, json: async () => ({ cards: { ember: 'ember.webp', tackle: '../../etc/passwd', nosuch: 'x.png' } }) });
		const n = await Art.loadPainted('/pokespire/art/');
		A(n === 2 && Art.paintedSrc('ember') === '/pokespire/art/ember.webp' && Art.paintedSrc('tackle') === null && Art.artHTML(CARD.get('ember')).startsWith('<img class="ps-art ps-art-painted"') && Art.artHTML(CARD.get('tackle')).startsWith('<svg'), 'a painted image replaces that card\'s drawing in the same frame (and a file name that is not a plain image name is not taken)', [n, Art.paintedSrc('ember'), Art.paintedSrc('tackle')]);
		globalThis.fetch = async () => ({ ok: false });
		await Art.loadPainted();
		globalThis.fetch = realFetch;
	}

	// ---------------- the regions
	A(JSON.stringify(Object.keys(Th.REGIONS)) === JSON.stringify(CAMPAIGN_IDS), 'every canon region has its own look');
	const bad = [];
	for (const id of CAMPAIGN_IDS) {
		const r = Th.REGIONS[id];
		if (r.stops.length !== 9 || r.towns.length !== 9 || r.pal.length !== 4 || !r.motto || !r.shape.length) bad.push([id, 'shape']);
		if (r.towns.some(([x, y]) => !(x >= 0 && x <= 100 && y >= 0 && y <= 100))) bad.push([id, 'town off the map']);
		if (new Set(r.stops.map((s) => s.place)).size !== 9) bad.push([id, 'a place twice']);
		if ((BADGES[id] || []).length !== 8) bad.push([id, 'badges']);
		const svg = Th.regionMapSVG({ campaign: id, region: { name: CAMPAIGNS[id].name }, act: 2 });
		if (!wellFormed(svg) || (svg.match(/class="done"/g) || []).length !== 2 || (svg.match(/class="now"/g) || []).length !== 1) bad.push([id, 'map']);
	}
	A(bad.length === 0, 'each has 4 colours, a place for each of its 8 roads and its League, its 9 towns on its own map (the ones won, the one ahead), and 8 badges', bad);
	A(new Set(CAMPAIGN_IDS.map((id) => Th.REGIONS[id].pal[1])).size === 9 && new Set(CAMPAIGN_IDS.map((id) => Th.REGIONS[id].stops.map((s) => s.land).join())).size === 9, 'no two regions share their main colour or their run of lands');
	const lands = new Set([...CAMPAIGN_IDS.flatMap((id) => Th.REGIONS[id].stops.map((s) => s.land)), 'arena']);
	A([...lands].every((l) => wellFormed(Th.backdropSVG(l, 'x')) && Th.backdropSVG(l, 'x').includes('land-' + l)) && lands.size >= 15, `every land has a backdrop (${lands.size} lands)`, [...lands].filter((l) => !wellFormed(Th.backdropSVG(l, 'x'))));
	const place = (id, i) => Th.REGIONS[id].stops[i].place, land = (id, i) => Th.REGIONS[id].stops[i].land;
	A(place('kanto', 0) === 'Viridian Forest' && land('kanto', 0) === 'forest' && place('kanto', 1) === 'Mt. Moon' && land('kanto', 1) === 'cave' && land('kanto', 6) === 'volcano' && place('kanto', 8) === 'Indigo Plateau', 'Kanto: Viridian Forest before Brock, Mt. Moon before Misty, a volcano before Blaine, the Indigo Plateau');
	A(place('johto', 3) === 'The Burned Tower' && place('hoenn', 3) === 'Mt. Chimney' && land('hoenn', 3) === 'volcano' && place('sinnoh', 6) === 'Route 217' && land('sinnoh', 6) === 'snow' && place('alola', 8) === 'Mount Lanakila' && place('galar', 8) === 'Wyndon Stadium' && land('paldea', 3) === 'desert', 'and the others their own: the Burned Tower, Mt. Chimney, snowy Route 217, Mount Lanakila, Wyndon Stadium, the Asado Desert');
	A(BADGES.kanto.join() === 'Boulder Badge,Cascade Badge,Thunder Badge,Rainbow Badge,Soul Badge,Marsh Badge,Volcano Badge,Earth Badge' && BADGES.alola[0] === 'Normalium Z' && Th.isCrystal('alola') && !Th.isCrystal('kanto'), 'the canon badges in their Gyms\' order (Kanto: Boulder ... Earth; Alola\'s trials give Z-Crystals)');
	const noFile = []; for (const id of ['kanto', 'johto', 'hoenn', 'sinnoh']) for (let i = 0; i < 8; i++) { const f = Th.badgeArt(id, i); if (!f || !fs.existsSync('.' + f)) noFile.push([id, i, f]); }
	A(noFile.length === 0 && Th.badgeArt('unova', 0) === null && wellFormed(Th.badgeSVG('#f00', false)) && wellFormed(Th.badgeSVG('#f00', true)), 'the game\'s own badge art is used where it has it (Kanto, Johto, Hoenn, Sinnoh: all 32 files); the others are drawn in their type\'s colour', noFile);
	// the stop a view is at, and a Gym's arena
	const v = { campaign: 'kanto', region: { name: 'Kanto' }, act: 1 };
	A(Th.stopOf(v).place === 'Mt. Moon' && Th.stopOf({ ...v, fight: { type: 'gym' } }).land === 'arena' && Th.stopOf({ ...v, fight: { type: 'fight' } }).land === 'cave' && Th.backdropSVG('arena', 'x', '#123456').includes('#123456'), 'a wild fight is on the road\'s land; a Gym is fought in its arena, in its type\'s colour');
	// a random region
	const rv = { campaign: null, region: { name: 'Cynix', towns: ['A Town', 'B City', 'C City'] }, act: 0 };
	const t1 = Th.themeOf(rv), t2 = Th.themeOf(rv), t3 = Th.themeOf({ ...rv, region: { name: 'Voros', towns: rv.region.towns } });
	A(JSON.stringify(t1) === JSON.stringify(t2) && t1.stops.length === 4 && t1.towns.length === 4 && wellFormed(Th.regionMapSVG(rv)) && JSON.stringify(t1.stops) !== JSON.stringify(t3.stops), 'a random region gets a look from its name: the same each time, another for another region', [t1.stops.map((s) => s.land), t3.stops.map((s) => s.land)]);
	// the run names a canon Gym's badge
	{
		let R = Run.newRun({ seed: 4, campaign: 'kanto' });
		R = Run.actRun(R, { t: 'pick', i: 0 });
		R.pos = { r: 7, c: R.map.rows[7][0].c };
		R = Run.actRun(R, { t: 'go', c: 3 });
		for (const u of R.combat.units) if (u.side === 'foe') u.hp = 1;
		const { chooseRun } = await import('../../pokespire/js/autoplay.js');
		for (let i = 0; i < 300 && R.phase === 'combat'; i++) R = Run.actRun(R, chooseRun(R, Run.legalRun, () => 0.5));
		A(R.relics.some((r) => r.kind === 'badge' && r.name === 'Boulder Badge' && r.type === 'Rock'), 'beating Brock earns the Boulder Badge by name', R.relics);
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
