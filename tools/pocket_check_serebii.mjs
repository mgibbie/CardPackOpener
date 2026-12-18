// Pocket Enhanced: check a set's source file against Serebii's card pages, card by card. For a set so new that the open dataset
// has no stats for it yet (tools/pocket_fetch_alt.mjs --no-stats), this is the second source: nothing is taken from Serebii,
// it only has to AGREE. Read from each page: the name, HP, type(s), each attack's name, cost and damage, Weakness, Retreat Cost;
// a Trainer's name and rules text. A difference is reported and the run fails: nothing is guessed.
//   node tools/pocket_check_serebii.mjs <source.json> <serebii folder> [--from N] [--to N]
//   node tools/pocket_check_serebii.mjs pocketenhanced/data/source/alt_c2.json legendofthesilverocean
import fs from 'fs';
const [file, folder] = process.argv.slice(2);
if (!file || !folder) { console.error('usage: node tools/pocket_check_serebii.mjs <source.json> <serebii folder>'); process.exit(2); }
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? +process.argv[i + 1] : d; };
const src = JSON.parse(fs.readFileSync(file, 'utf8')), cards = src.cards.filter((c) => +c.localId >= arg('from', 1) && +c.localId <= arg('to', 9999));
const get = async (url) => { for (let i = 0; i < 4; i++) { try { const r = await fetch(url, { headers: { 'User-Agent': 'generic-client' } }); if (r.ok) return await r.text(); if (r.status === 404) return null; } catch (e) { /* retry */ } await new Promise((r) => setTimeout(r, 800 * (i + 1))); } throw new Error('could not fetch ' + url); };
const TYPES = { grass: 'Grass', fire: 'Fire', water: 'Water', electric: 'Lightning', lightning: 'Lightning', psychic: 'Psychic', fighting: 'Fighting', darkness: 'Darkness', dark: 'Darkness', metal: 'Metal', steel: 'Metal', dragon: 'Dragon', colorless: 'Colorless', normal: 'Colorless' };
const ent = (s) => String(s).replace(/&eacute;/g, 'é').replace(/&amp;/g, '&').replace(/&#0?39;|&apos;|&rsquo;|’/g, "'").replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ').replace(/&times;/g, '×');
const plain = (h) => ent(String(h).replace(/<img[^>]*(?:alt="(\w+)"|\/image\/(\w+)\.png)[^>]*>/g, (m, a, b) => { const t = TYPES[String(a || b).toLowerCase()]; return t ? ' {' + t + '} ' : ' '; }).replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
// (words only, for comparing rules text: case, punctuation, Energy symbols and the accent of "Pokémon" are not content)
// How the two write the same thing differently (transcription, never content): the card page writes an Energy symbol where
// Serebii writes the type's name; dashes and the minus sign come in four forms (Serebii's pages even hold the minus as the six
// letters "\u2212"); and Serebii's own slips of the keyboard, each seen on a C2 page and listed here so that nothing else hides.
const SYM = { G: 'grass', R: 'fire', W: 'water', L: 'lightning', P: 'psychic', F: 'fighting', D: 'darkness', M: 'metal', C: 'colorless', N: 'dragon' };
// ("an attack of your opponent's Pokémon", Giant Bomb C2-084: the card page says "an attack from your opponent's Pokémon", as every
//  earlier card of the kind does (Rocky Helmet, Poison Barb). The same thing said; the card page's words are the ones kept.)
const SLIPS = [[/\blighting energy\b/g, 'lightning energy'], [/\bcard ia attached\b/g, 'card is attached'], [/\batacks used\b/g, 'attacks used'], [/\ban attack of your opponent s pokemon\b/g, 'an attack from your opponent s pokemon']];
const words = (t) => { let w = ent(String(t || '')).split('\\u2212').join('-').replace(/[−–—]/g, '-').toLowerCase().replace(/\{([a-z]+)\}/gi, (m, x) => ' ' + (SYM[x.toUpperCase()] || x.toLowerCase()) + ' ').replace(/pokémon/g, 'pokemon').replace(/[^a-z0-9+×x ]+/g, ' ').replace(/\s+/g, ' ').trim(); for (const [re, to] of SLIPS) w = w.replace(re, to); return w; };
const dmgOf = (d) => String(d == null ? '' : d).replace(/x$/, '×').replace(/−$/, '-').trim();

const problems = []; let checked = 0, trainers = 0, pokes = 0;
for (const c of cards) {
	const n = +c.localId, html = await get(`https://www.serebii.net/tcgpocket/${folder}/${String(n).padStart(3, '0')}.shtml`);
	if (!html) { problems.push(`${c.id} ${c.name}: Serebii has no page for it`); continue; }
	const i = html.indexOf('<td class="cardinfo">');
	if (i < 0) { problems.push(`${c.id} ${c.name}: no card on Serebii's page`); continue; }
	const end = html.indexOf('Illustration', i), b = html.slice(i, end > i ? end : i + 9000), differs = [];
	const name = ent((/<font size="2">\s*([^<]*?)\s*<\/font>/.exec(b) || /<font size="2">\s*([^<]*)/.exec(b) || [])[1] || '').trim();
	// (Serebii's name field holds the Pokémon's own name: "Mega", a region and "ex" are shown beside it. A Trainer's page has its
	//  name in another place. So: a Pokémon's page name must be part of ours; a Trainer's page must begin with ours.)
	const pageWords = words(plain(b));
	if (c.category === 'Pokemon' ? !name || !words(c.name).includes(words(name)) : !pageWords.startsWith(words(c.name))) differs.push(`name "${name}"`);
	if (c.category === 'Pokemon') {
		pokes++;
		const head = b.slice(0, b.indexOf('<hr') > 0 ? b.indexOf('<hr') : 600);
		const hp = +((/(\d+)\s*HP/.exec(head) || [])[1] || 0), types = [...head.matchAll(/\/image\/(\w+)\.png/g)].map((m) => TYPES[m[1].toLowerCase()]).filter(Boolean);
		if (hp !== c.hp) differs.push(`HP ${hp} vs ${c.hp}`);
		if (types.join('/') !== (c.types || []).join('/')) differs.push(`type ${types.join('/')} vs ${(c.types || []).join('/')}`);
		// (each attack: its row has the cost's symbols, the name in bold, then the damage in a bold cell)
		const rows = [...b.matchAll(/<td align="center" width="15%">([\s\S]*?)<\/td>\s*<td>\s*<span class="main">(?:<a[^>]*>)?<b>([^<]*)<\/b>(?:<\/a>)?<\/span>([\s\S]*?)<\/td>\s*<td colspan="2" align="center" class="main"><b>([^<]*)<\/b>/g)]
			.map((m) => ({ cost: [...m[1].matchAll(/alt="(\w+)"/g)].map((x) => TYPES[x[1].toLowerCase()]).filter(Boolean), name: ent(m[2]).trim(), effect: plain(m[3]), damage: dmgOf(ent(m[4])) }));
		const mine = c.attacks || [];
		if (rows.length !== mine.length) differs.push(`${rows.length} attacks vs ${mine.length}`);
		else mine.forEach((a, k) => {
			const r = rows[k];
			if (words(r.name) !== words(a.name)) differs.push(`attack ${k + 1} "${r.name}" vs "${a.name}"`);
			if (r.damage !== dmgOf(a.damage)) differs.push(`${a.name}: damage ${r.damage || 'none'} vs ${dmgOf(a.damage) || 'none'}`);
			if (r.cost.slice().sort().join() !== (a.cost || []).slice().sort().join()) differs.push(`${a.name}: cost ${r.cost.join(' ') || 'none'} vs ${(a.cost || []).join(' ') || 'none'}`);
			if (words(r.effect) !== words(a.effect)) differs.push(`${a.name}: text "${r.effect}" vs "${a.effect || ''}"`);
		});
		// (an Ability: its name and its text are on the page)
		const page = words(plain(b));
		for (const ab of c.abilities || []) { if (!page.includes(words(ab.name))) differs.push(`Ability ${ab.name}: its name is not on the page`); if (!page.includes(words(ab.effect))) differs.push(`Ability ${ab.name}: text differs ("${ab.effect}")`); }
		const tail = b.slice(b.indexOf('<b>Weakness</b>'));
		const wk = /<b>Weakness<\/b><\/td>\s*<td>\s*(?:<img[^>]*\/image\/(\w+)\.png[^>]*>)?/.exec(tail), rt = /<b>Retreat Cost<\/b><\/td>\s*<td[^>]*>([\s\S]*?)(?:<\/tr>|<\/table>)/.exec(tail);
		const weak = wk && wk[1] ? TYPES[wk[1].toLowerCase()] : null, mineWeak = (c.weaknesses || [])[0] ? c.weaknesses[0].type : null;
		if (weak !== mineWeak) differs.push(`Weakness ${weak} vs ${mineWeak}`);
		const retreat = rt ? (rt[1].match(/<img/g) || []).length : 0;
		if (retreat !== (c.retreat || 0)) differs.push(`Retreat Cost ${retreat} vs ${c.retreat || 0}`);
	} else {
		trainers++;
		if (!pageWords.includes(words(c.effect))) differs.push(`rules text differs: page "${plain(b).slice(0, 260)}" vs "${c.effect}"`);
	}
	if (differs.length) problems.push(`${c.id} ${c.name}: ${differs.join('; ')}`); else checked++;
	await new Promise((r) => setTimeout(r, 120));   // (one page at a time, unhurried)
}
for (const p of problems) console.error('DIFFERS', p);
console.log(`${checked} of ${cards.length} cards agree with Serebii's pages (${pokes} Pokémon, ${trainers} Trainers)${problems.length ? '; ' + problems.length + ' differ' : ''}`);
process.exit(problems.length ? 1 : 0);
