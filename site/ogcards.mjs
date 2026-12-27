// site/ogcards.mjs — THE LINK PREVIEW CARDS (owner, 2026-12-09: "every link from the site uses [the same thumbnail].
// Every game should have its own. The homepage should have one. Replays for each game type should have one").
//
// One table says, for the home page and every game: its card (site/og/<id>.jpg, and site/og/<id>-replay.jpg for a
// game with replays), the pages that show it, and how a link to one of its replays is told apart (a page's HTML is the
// same with or without ?replay=, so the server swaps the tags for a replay link: functions/_middleware.js).
//   tools/og_cards.mjs   draws the cards (a screenshot of the game on a card) and writes the tags into the pages
//   og_cards_test.mjs    holds every page, every switcher game and every replay link to it
// Pure: no DOM, no fetch. The middleware, the tool and the test all import it.
export const SITE = 'https://www.michaelgibalerio.com';
export const OG_V = 1;   // bump when the cards are redrawn: message apps keep a link's picture for a long time (one card redrawn: its own number in REDRAWN)
const REDRAWN = { deepvein: 2 };
export const CARDS = [
	{ id: 'home', name: 'Magepunk', tagline: 'A homebrew universe of games, cards and worlds.', color: '#8867a5',
		pages: ['index.html', 'learnmagepunk/index.html', 'magepunknews/index.html', 'designwiki/index.html', 'og/index.html', 'watch/index.html'] },
	{ id: 'battlecards', name: 'Battlecards', tagline: 'A card battler with 7,400+ cards, run modes and friends to play.', color: '#c0453d', boot: 'battlecards',
		pages: ['battlecards/index.html', 'battlecards/start.html', 'battlecards/deck.html', 'battlecards/packs.html', 'battlecards/boards.html', 'battlecards/viewer.html', 'battlecards/replays.html', 'collection/index.html'],
		replay: { paths: ['/battlecards/'], params: ['rshare', 'amreplay'] } },
	{ id: 'overworld', name: 'Overworld', tagline: 'A monster-catching RPG across four regions.', color: '#33906b', boot: 'overworld',
		pages: ['overworld/index.html'], replay: { paths: ['/overworld/'], params: ['owreplay', 'journey'] } },
	{ id: 'pokechess', name: 'PokéChess', tagline: 'Chess, where every capture is a battle.', color: '#5f7377', boot: 'pokechess',
		pages: ['overworld/pokechess.html'], replay: { paths: ['/overworld/pokechess.html', '/overworld/pokechess'], params: ['replay'] } },   // (the site redirects the .html to the bare path)
	{ id: 'micatro', name: 'Micatro', tagline: 'Poker hands, jokers and very big numbers.', color: '#fe5f55', boot: 'micatro',
		pages: ['micatro/index.html'], replay: { paths: ['/micatro/'], params: ['replay'] } },
	{ id: 'micasurvivor', name: 'MicaSurvivor', tagline: 'One monster against the horde.', color: '#fda200', boot: 'micasurvivor',
		pages: ['micasurvivor/index.html', 'micasurvivor/m3d/index.html'], replay: { paths: ['/micasurvivor/'], params: ['replay'] } },
	{ id: 'pairofpears', name: 'Pair of Pears', tagline: 'A memory card game with a shop of charms.', color: '#3d5a2a', boot: 'pairofpears',
		pages: ['pairofpears/index.html'], replay: { paths: ['/pairofpears/'], params: ['replay'] } },
	{ id: 'pokespire', name: 'Pokespire', tagline: 'A Pokémon deckbuilder: a card for every move.', color: '#d63a3a', boot: 'pokespire',
		pages: ['pokespire/index.html'], replay: { paths: ['/pokespire/'], params: ['replay'] } },
	{ id: 'scoundrel', name: 'Scoundrel', tagline: 'A dungeon crawl in a deck of cards.', color: '#6b4585', boot: 'scoundrel',
		pages: ['scoundrel/index.html'], replay: { paths: ['/scoundrel/'], params: ['replay'] } },
	{ id: 'pocketenhanced', name: 'Pocket Enhanced', tagline: 'Quick card battles for 2 to 4 players.', color: '#0076c2', boot: 'pocketenhanced',
		pages: ['pocketenhanced/index.html'], replay: { paths: ['/pocketenhanced/'], params: ['replay'] } },
	{ id: 'poketactica', name: 'Poketactica', tagline: 'Tactics on a board of figurines.', color: '#4bc292', boot: 'poketactica',
		pages: ['poketactica/index.html'], replay: { paths: ['/poketactica/'], params: ['replay'] } },
	{ id: 'rainbowpets', name: 'Rainbow Pets', tagline: 'Paint your Pets. Splat your Rivals. By Daniel Espinoza.', color: '#8867a5', boot: 'rainbowpets',
		pages: ['rainbowpets/index.html'], replay: { paths: ['/rainbowpets/'], params: ['replay'] } },
	{ id: 'shadowcircuit', name: 'Shadow Circuit', tagline: "Build a team. Fight other players' shadows.", color: '#5269ac', boot: 'shadowcircuit',
		pages: ['shadowcircuit/index.html'], replay: { paths: ['/shadowcircuit/'], params: ['replay'] } },
	{ id: 'deepvein', name: 'Deepvein', tagline: 'Read the numbers. Dig the ore. Dodge the gas.', color: '#8a6a4f', boot: 'deepvein',
		pages: ['deepvein/index.html'], replay: { paths: ['/deepvein/'], params: ['replay'] } },
	{ id: 'bubblebop', name: 'Bubblebop', tagline: 'Draw a path of bubbles. Pop a poker hand.', color: '#2f7fa8', boot: 'bubblebop',
		pages: ['bubblebop/index.html'], replay: { paths: ['/bubblebop/'], params: ['replay'] } },
	{ id: 'loaded', name: 'Loaded', tagline: 'Roll. Keep. Score. Load your dice.', color: '#c0453d', boot: 'loaded',
		pages: ['loaded/index.html'], replay: { paths: ['/loaded/'], params: ['replay'] } },
	{ id: 'inkwell', name: 'Inkwell', tagline: 'Spell words. Build your bag. Beat 8 targets.', color: '#0076c2', boot: 'inkwell',
		pages: ['inkwell/index.html'], replay: { paths: ['/inkwell/'], params: ['replay'] } },
	{ id: 'marblefall', name: 'Marblefall', tagline: 'Drop marbles. Build your board. Beat 8 targets.', color: '#009dff', boot: 'marblefall',
		pages: ['marblefall/index.html'], replay: { paths: ['/marblefall/'], params: ['replay'] } },
	{ id: 'geekchess', name: 'Geek Chess', tagline: 'A chess roguelike: badges, coins, bosses and a shop.', color: '#ab5701', boot: 'geekchess',
		pages: ['geekchess/index.html'], replay: { paths: ['/geekchess/'], params: ['replay'] } },
	{ id: 'descent', name: 'Descent', tagline: 'Dig down through a cave that is new every time.', color: '#5f3fa8', boot: 'descent',
		pages: ['descent/index.html'], replay: { paths: ['/descent/'], params: ['replay'] } },
	{ id: 'flatlands', name: 'Flatlands', tagline: 'A run-and-jump across wide open country.', color: '#33906b', boot: 'flatlands',
		pages: ['flatlands/index.html'] },
	{ id: 'b333ps', name: 'b333ps simulator', tagline: 'Deliver dinner across Rhode Island.', color: '#fda200', boot: 'b333ps',
		pages: ['b333ps/index.html', 'b333ps/city.html'] },
];
export const cardById = (id) => CARDS.find((c) => c.id === id) || null;
export const cardImage = (id, replay) => SITE + '/site/og/' + id + (replay ? '-replay' : '') + '.jpg?v=' + (REDRAWN[id] || OG_V);
/** The card of the page at this repo path ('micatro/index.html'), or null. */
export const cardForPage = (file) => CARDS.find((c) => c.pages.includes(file)) || null;
/**
 * Is this a link to a replay? pathname: '/micatro/'; params: a URLSearchParams (or anything with .get).
 * -> the game's card, or null. (The most exact path wins: /overworld/pokechess.html before /overworld/.)
 */
export function replayCard(pathname, params) {
	const p = String(pathname || '');
	let best = null, len = -1;
	for (const c of CARDS) {
		if (!c.replay) continue;
		for (const path of c.replay.paths) {
			const hit = path.endsWith('/') ? (p === path || p === path + 'index.html' || (p.startsWith(path) && c.replay.paths.length && /\.html$|\/$/.test(p))) : p === path;
			if (hit && path.length > len && c.replay.params.some((k) => { const v = params && params.get(k); return v != null && v !== ''; })) { best = c; len = path.length; }
		}
	}
	// (a more exact game owns the path: PokéChess's page is under /overworld/ but is not the Overworld's)
	const owner = CARDS.filter((c) => c.replay && c.replay.paths.some((path) => (path.endsWith('/') ? p.startsWith(path) : p === path))).sort((a, b) => Math.max(...b.replay.paths.map((x) => x.length)) - Math.max(...a.replay.paths.map((x) => x.length)))[0];
	return best && owner && best.id === owner.id ? best : null;
}
const escAttr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** A page's HTML with its preview tags turned into its game's REPLAY card (the picture and the title; nothing else). */
export function withReplayTags(html, card) {
	const img = cardImage(card.id, true), title = card.name + ' replay — Magepunk', text = 'Watch this ' + card.name + ' replay.';
	const set = (h, attr, name, value) => h.replace(new RegExp('(<meta\\s+' + attr + '="' + name + '"\\s+content=")[^"]*(")', 'i'), (_, a, b) => a + escAttr(value) + b);
	let out = String(html);
	out = set(out, 'property', 'og:image', img); out = set(out, 'name', 'twitter:image', img);
	out = set(out, 'property', 'og:title', title); out = set(out, 'name', 'twitter:title', title);
	out = set(out, 'property', 'og:description', text); out = set(out, 'name', 'twitter:description', text);
	return out;
}
/** The paths the server must look at (Cloudflare Pages _routes.json `include`, beside /api/*): the pages a replay link opens. */
export function replayRoutes() {
	const out = [];
	for (const c of CARDS) if (c.replay) for (const p of c.replay.paths) { if (p.endsWith('/')) { out.push(p, p + 'index.html'); } else out.push(p); }
	out.push('/micasurvivor/m3d/', '/micasurvivor/m3d/index.html');
	return [...new Set(out)];
}
