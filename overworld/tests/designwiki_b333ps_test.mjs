// designwiki_b333ps_test.mjs — the b333ps simulator on the design wiki (designwiki/games/b333ps.js, #/b333ps) and on Learn
// Magepunk (learnmagepunk/index.html, #b333ps).
//   1. The pages (gamewiki_lib.mjs walks them all) are built from the game's own modules, so they are held against them:
//      regions, ranks, vehicles, goods, strains, what mixing does, people, songs, the operation, and the numbers.
//   2. The list of landmarks, shopkeepers and friends is written down (b333ps_places.js) because planning three towns takes
//      seconds: it must be what the game plans today. And every landmark has its words.
//   3. The Learn section is hand-written HTML: its numbers are held against the game, and its links reach the game
//      and the wiki page.
//   4. No restaurant's name is written in either page's source: the wiki reads them from the game's one file.
//   node overworld/tests/designwiki_b333ps_test.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { gameWiki } from './gamewiki_lib.mjs';
import { source } from '../../tools/b333ps_wiki_places.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
const file = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
const imp = (f) => import(pathToFileURL(path.join(ROOT, f)).href), js = (f) => imp('b333ps/js/' + f + '.js');
const GA = await js('garage'), DY = await js('day'), RG = await js('regions'), BR = await js('brands'), CO = await js('coop'), IT = await js('items'), MX = await js('mix'), DE = await js('deals'), SH = await js('shops'), OP = await js('ops'), PE = await js('people'), SO = await js('songs');
const { ORDER } = await js('orders'), { LAW, fineFor, mph } = await js('law'), { SKY } = await js('sky'), { GROW } = await js('grow'), { BOOTH } = await js('booth'), { INV } = await js('inventory');
const { DAY } = DY, { DEAL } = DE, { OPS } = OP;
const PL = await imp('designwiki/games/b333ps_places.js'), LO = await imp('designwiki/games/b333ps_lore.js');
const cat = SO.catalogue(JSON.parse(file('b333ps/data/songs.json'))), songs = Object.values(cat).filter(Array.isArray).flat().filter((s) => s && s.id), titles = new Map(songs.map((s) => [s.id, s]));
const n = (v) => v.toLocaleString('en-US'), usd = (v) => '$' + (Number.isInteger(v) ? n(v) : v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })), pct = (v) => Math.round(v * 100) + '%';
const xpTo = (step) => { let x = 0; for (let i = 0; i < step; i++) x += DY.stepNeeds(i); return x; };
const things = [...GA.VEHICLES, ...GA.GEAR], eats = [...BR.CHAINS, ...Object.values(BR.LOCAL).flat()], goods = Object.values(SH.STOCK).flat(), folk = PE.roster();

await gameWiki({
	gl: true,
	id: 'b333ps',
	min: { rules: 22, regions: Object.keys(RG.REGIONS).length, landmarks: PL.LANDMARKS.length, restaurants: eats.length, vehicles: things.length, goods: goods.length, strains: IT.STRAINS.length, effects: IT.EFFECTS.length, people: folk.length + PL.SHOPS.length + PL.FRIENDS.length + 2, songs: titles.size, operation: Object.keys(OPS.UP).length },
	more: async ({ page, A, J, M: W, go }) => {
		const read = (hash) => go('#/b333ps/' + hash).then(() => page.evaluate(() => ({ h1: (document.querySelector('.gw-page h1') || {}).textContent, text: document.querySelector('#content > .gw').textContent })));
		const flat = await page.evaluate(async () => (await import('/designwiki/games/b333ps_art.js')).FLAT);
		A(!flat.length, 'every model could be drawn: no picture is the plain card with a name', flat.length + ' ' + J([...new Set(flat)].slice(0, 8)));
		const T = {};
		// (this second walk only reads: the smaller pictures were all drawn on the first)
		await page.evaluate(() => { const P = IntersectionObserver.prototype; window.__observe = P.observe; P.observe = () => {}; });
		for (const [s, ids] of Object.entries(W.pages)) for (const id of ids) T[s + '/' + id] = await read(`${s}/${id}`);
		await page.evaluate(() => { IntersectionObserver.prototype.observe = window.__observe; });
		const has = (id, ...said) => said.filter((x) => !T[id] || !T[id].text.includes(x)).map((x) => [id, x]);   // what a page does not say
		const all = (l) => l.flat(1).filter((x) => x.length);
		const holds = (what, l) => { const bad = all(l); A(!bad.length && l.length > 0, what + ` (${l.length})`, J(bad.slice(0, 6))); };

		// ---------- the places that are written down
		A(source() === file('designwiki/games/b333ps_places.js'), 'the landmarks, shopkeepers and friends are the ones the game plans today (if not: node tools/b333ps_wiki_places.mjs)');
		const words = { ...LO.LORE, ...LO.SQUARES }, ids = PL.LANDMARKS.map((q) => q.id), key = (q) => (words[q.id] ? q.id : words[q.name] ? q.name : q.model);
		const mute = PL.LANDMARKS.filter((q) => !words[key(q)]).map((q) => q.id), used = new Set(PL.LANDMARKS.map(key)), stale = Object.keys(words).filter((k) => !used.has(k));
		A(!mute.length && !stale.length && ids.length > 200, `every landmark is described, and nothing is described that is gone (${ids.length})`, J([mute.slice(0, 5), stale.slice(0, 5)]));

		// ---------- the towns, the career
		holds('every region: when it opens, its cars, people, potholes and cameras, its roads out', Object.entries(RG.REGIONS).map(([id, r]) => has('regions/' + id, 'Opens at' + (r.step ? GA.rankName(r.step) : 'The start'), 'Other cars' + r.traffic, 'People on foot' + r.peds, 'Potholes' + r.potholes, 'Speed cameras' + r.cameras, ...r.links.map((l) => l.says + ' to ' + RG.REGIONS[l.to].name), ...PL.SHOPS.filter((q) => q.region === id).map((q) => q.who))));
		holds('every step of the ranks, and the experience that reaches it', Array.from({ length: DY.RANKS.length * 3 }, (_, i) => has('rules/ranks', GA.rankName(i) + n(xpTo(i)))));
		const when = (step) => (step ? GA.rankName(step) : 'he start');
		holds('every vehicle and piece of gear: its price, its rank, what is said of it', things.map((v) => has('vehicles/' + v.id, v.says, v.price ? 'Price' + usd(v.price) : 'Yours', ...(v.price ? [when(v.step)] : []), ...(v.tune ? [v.name + mph(v.tune.top || 38) + ' mph'] : []))));
		const eatIds = W.pages.restaurants, eatAt = (name) => eatIds.find((k) => T['restaurants/' + k].h1 === name);
		holds('every restaurant, and where it is', [...BR.CHAINS.map((q) => [q, 'Every region']), ...Object.entries(BR.LOCAL).flatMap(([id, l]) => l.map((q) => [q, RG.REGIONS[id].name]))].map(([q, where]) => (eatAt(q.name) ? has('restaurants/' + eatAt(q.name), 'Where' + where) : [['restaurants', q.name]])));

		// ---------- the side business
		holds('every strain: its price at each quality, its seed, its rank, and what it does', IT.STRAINS.map((s) => has('strains/' + s.id, ...[0, 1, 2, 3].map((q) => IT.QUALITY[q] + usd(DE.priceOf(s, q))), 'A seed costs' + usd(SH.seedPrice(s)), when(s.step), 'It leaves people' + IT.effectOf(MX.baseOf(s.id)).name)));
		holds('every mixer in every strain: what comes out, and how much more it pays', MX.MIXERS.flatMap((m) => IT.STRAINS.map((s) => { const out = MX.mixOne(`bag:${s.id}:2`, m.id); return has('goods/' + m.id, s.name + IT.effectOf(MX.baseOf(s.id)).name + MX.effectsOf(out).map((e) => IT.effectOf(e).name).join('') + '+' + Math.round(MX.worthOf(out) * 100) + '%'); })));
		holds('every effect, and what it adds', IT.EFFECTS.map((e) => T['effects/' + (W.pages.effects.find((k) => T['effects/' + k].h1 === e.name))] ? has('rules/mixing', e.name + '+' + pct(e.worth)) : [['effects', e.name]]));
		holds('everything the shops sell, and its price', goods.map((g) => has('goods/' + g, 'Price' + usd(SH.SHOP.PRICE[g]))));
		holds('everything the operation can buy, and each level\'s price', Object.entries(OPS.UP).map(([id, u]) => { const ops = OP.freshOps(), cost = []; for (let i = 0; i < Math.min(u.max, 4); i++) { cost.push(usd(OP.costOf(ops, id))); ops.lv[id]++; } return has('operation/' + id, u.says, 'The first costs' + cost[0], ...cost.map((c, i) => `No. ${i + 1}${c}`)); }));
		const towns = OP.freshOps(), next = []; for (let i = 0; i < OP.TOWNS.length; i++) { const t = OP.townOf(towns); next.push(t.name + usd(t.cost)); towns.towns++; }
		holds('the towns it can take, in order, and what each costs', next.map((t, i) => has('rules/operation', `${i + 2}. ${t}`)));

		// ---------- the people and the songs
		const buyers = folk.filter((p) => DE.tasteOf(p).prospect), pageOf = (p) => W.pages.people.find((k) => T['people/' + k].h1 === p.name);
		holds('every regular: where they live, whether they would buy, and what they like', folk.map((p) => { const t = DE.tasteOf(p); return !pageOf(p) ? [['people', p.name]] : has('people/' + pageOf(p), 'Lives in' + RG.REGIONS[p.region].name, ...(t.prospect ? ['Buys from BeepsYes', 'Expects at least' + IT.QUALITY[t.standard], 'Can spend' + pct(t.budget), ...t.likes.map((s) => IT.strainOf(s).name), ...t.fx.map((e) => IT.effectOf(e).name)] : [])); }));
		A(buyers.length > 20 && T['rules/selling'].text.includes(`${buyers.length} of the ${folk.length} people`), `how many might buy (${buyers.length} of ${folk.length})`);
		holds('every song, by its title', [...titles.values()].map((s) => (T['songs/' + s.id] && T['songs/' + s.id].h1 === s.title ? [] : [['songs', s.id]])));
		await go('#/b333ps/songs/' + cat.starters[0].id);
		const twice = await page.evaluate(() => { const l = [...document.querySelectorAll('.gw-page .gw-tile[href], .gw .gw-tile[href]')].map((a) => a.getAttribute('href')); return [l.length, new Set(l).size]; });
		A(twice[0] > 4 && twice[0] === twice[1], 'the page of a song shows no tape twice', J(twice));
		const hidden = SO.SOLO_ONLY.filter((a) => Object.values(T).some((t) => t.text.includes(a)));
		A(!hidden.length, 'the artists the owner counts as solo songs are not named', J(hidden));

		// ---------- the numbers
		const S = [500, 1000, 2000].map((m) => usd(Math.round((ORDER.BASE + ORDER.PER_100M * m / 100) * 4) / 4));
		holds('the numbers of the rules are the game\'s', [
			has('rules/orders', `$${ORDER.BASE} and $${ORDER.PER_100M.toFixed(2)} for each 100 m`, `${ORDER.MULT.Speedy} times${'★'.repeat(ORDER.STARS.Speedy)}${DAY.XP.Speedy}`, `up to ${ORDER.CANCEL} times that`, ...S),
			has('rules/maggie', pct(DAY.BONUS) + ' of the day', `past it${pct(DAY.BONUS * DAY.MOOD.Annoyed)}`, `Furiouspast ${ORDER.MAGGIE.Furious} times itnothing`),
			has('rules/tickets', `More than ${mph(LAW.OVER)} mph`, `The most a camera takes$${LAW.FINE_MAX}`, `Bad parking$${LAW.PARKING}`, `for ${LAW.GRACE} s while you walk`, `45 mph${usd(fineFor(45 / 2.237))}`),
			has('rules/weather', ...Object.values(SKY.WEATHER).flatMap((w) => [w.see[1] + ' m', w.pay + ' times', w.starts])),
			has('rules/events', `Orders pay ${SKY.EVENTS.rush.pay} times`),
			has('rules/stars', `For every $${DAY.STAR_DOLLARS} of the day`),
			has('rules/style', `The most an order's tip can grow$${ORDER.TIP_MAX}`),
			has('rules/growing', `Pots to start with${GROW.START}`, `A night's sleep${pct(GROW.NIGHT)}`),
			has('rules/mixing', `At most ${MX.MIX.MOST}`, `Counts ${MX.MIX.LIKED} times`),
			has('rules/selling', `Experience${DAY.XP_DEAL} a sale`, `Orders waitingAt most ${DEAL.OPEN}`),
			has('rules/studio', `A song${BOOTH.BARS} bars`),
			has('rules/carrying', `Backpack${INV.SLOTS} places`, `The boot${INV.BOOT} places`, `The box at home${INV.BOX} places`),
			has('rules/regulars', `People${folk.length}`, `They start at${PE.PEOPLE.START} of ${PE.PEOPLE.MAX}`),
			has('rules/together', `Players2 to ${CO.COOP.SEATS}`),
			has('rules/a-day', BR.APP.name, 'first guess'),
		]);

		// ---------- Learn Magepunk
		await page.goto(new URL('/learnmagepunk/#b333ps', page.url()).href, { waitUntil: 'domcontentloaded' });
		const L = await page.evaluate(() => { const s = document.getElementById('b333ps'); const d = (k) => (s.querySelector('[data-b3="' + k + '"]') || {}).textContent; return { h2: s && s.querySelector('h2').textContent, toc: !!document.querySelector('nav a[href="#b333ps"]'), links: [...s.querySelectorAll('a')].map((a) => a.getAttribute('href')), n: Object.fromEntries(['regions', 'vehicles', 'ranks', 'star', 'speedy', 'speedystars', 'tipmax', 'over', 'parking', 'grace', 'seats'].map((k) => [k, d(k)])), heads: [...s.querySelectorAll('h3')].map((h) => h.textContent) }; });
		A(L.h2 === 'b333ps simulator' && L.toc && L.links.includes('/b333ps/') && L.links.includes('/designwiki/#/b333ps'), 'learn: the section is in the contents, with links to the game and the wiki', J(L.links));
		const want = { regions: String(Object.keys(RG.REGIONS).length), vehicles: String(GA.VEHICLES.length), ranks: String(DY.RANKS.length), star: '$' + DAY.STAR_DOLLARS, speedy: String(ORDER.MULT.Speedy), speedystars: String(ORDER.STARS.Speedy), tipmax: String(ORDER.TIP_MAX), over: String(mph(LAW.OVER)), parking: String(LAW.PARKING), grace: String(LAW.GRACE), seats: String(CO.COOP.SEATS) };
		A(J(L.n) === J(want), 'learn: every number it gives is the game\'s own: ' + Object.entries(want).map(([k, v]) => k + ' ' + v).join(', '), J(L.n));
		A(J(L.heads) === J(['A day', 'Driving', 'Trouble', 'The career', 'Playing together']), 'learn: it covers a day, driving, trouble, the career and playing together', J(L.heads));

		// ---------- the names
		const names = [BR.APP.name, ...eats.map((q) => q.name)].filter((x) => x.length > 5);
		const wiki = fs.readdirSync(path.join(ROOT, 'designwiki/games')).filter((f) => /^b333ps.*\.js$/.test(f)).map((f) => file('designwiki/games/' + f)).join('\n');
		const learn = file('learnmagepunk/index.html'), from = learn.indexOf('<section id="b333ps">'), sec = learn.slice(from, learn.indexOf('</section>', from));
		const inWiki = names.filter((x) => wiki.includes(x)), inLearn = names.filter((x) => sec.includes(x));
		A(wiki.length > 20000 && sec.length > 1000 && !inWiki.length && !inLearn.length, 'no restaurant\'s name is written in the wiki\'s code or the Learn section: the wiki reads them from the game\'s one file', J([inWiki, inLearn]));
	},
});
