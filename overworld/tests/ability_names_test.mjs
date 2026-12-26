// ability_names_test.mjs — an ability is called by its name everywhere, never by its id. The game's own table held 46 of
// 315 as the id ("snowwarning") and three not at all; the overworld's summary and the Ability Capsule showed the id of
// EVERY ability ("SPEEDBOOST"), and so did a wild Pokémon looked at in Mystery Maze (owner, 2026-12-26).
// overworld/ability_names.js holds the names; whoever loads the table passes it through nameAbilities().
// Needs headless Chrome/Edge + overworld/data.   node overworld/tests/ability_names_test.mjs
import fs from 'fs';
import path from 'path';
import http from 'http';
import { ROOT, counter, launch, openGame, waitFor, sleep } from './solo_game_lib.mjs';

const { A, done } = counter(), PORT = 8996;
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8'), json = (p) => JSON.parse(read(p));
const isId = (n) => !n || n === n.toLowerCase();

// ---------------------------------------------------------------- the table, and the wiki's copy of it
const names = await import('../ability_names.js').then((m) => m.nameAbilities(json('overworld/data/species_abilities.json'))._names);
const used = [...new Set(Object.entries(json('overworld/data/species_abilities.json')).filter(([k]) => k !== '_names').flatMap(([, l]) => (Array.isArray(l) ? l : [])))];
A(used.length > 300 && !used.some((id) => isId(names[id])), `each of the ${used.length} abilities a Pokémon can have has a name`, used.filter((id) => isId(names[id])));
A(!Object.entries(names).some(([id, n]) => n.toLowerCase().replace(/[^a-z0-9]/g, '') !== id), 'and a name is its id, written properly');
const wiki = json('designwiki/data/abilities.json'), mons = json('designwiki/data/pokemon.json');
A(!Object.values(wiki).some((a) => a.name !== names[a.id]), 'the wiki\'s ability pages have those names (regen: node tools/gen_designwiki.mjs)', Object.values(wiki).filter((a) => a.name !== names[a.id]).map((a) => a.name).slice(0, 6));
const known = new Set(Object.values(names)), odd = Object.values(mons).flatMap((p) => p.abilities).filter((n) => !known.has(n));
A(!odd.length, 'and so do its Pokémon pages', odd.slice(0, 6));
// every page that reads the table names it, and none reads a list that is not there
for (const f of ['overworld/battle.js', 'poketactica/js/main.js', 'shadowcircuit/js/main.js', 'fakemon/app.js', 'designwiki/games/poketactica.js', 'designwiki/games/shadowcircuit.js']) A(/nameAbilities\(\w+\)/.test(read(f)), f + ' names the table it loads');
A(!/abilities\.names\b/.test(read('poketactica/js/mmmode.js')), 'Mystery Maze looks a wild Pokémon\'s ability up in the table\'s own list');

// ---------------------------------------------------------------- the games
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ttf': 'font/ttf' };
const STATE = { username: 'names', friendCode: 'NAMESS', decks: [], collection: {}, packs: 0, packInbox: 0, stats: { runs: 0, wins: 0 } };
const server = http.createServer((req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u.startsWith('/api/')) { req.resume(); res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify({ ok: true, state: STATE, friends: [], challenges: [], match: null, presence: null })); return; }
	fs.readFile(path.join(ROOT, u.endsWith('/') ? u + 'index.html' : u), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(u)] || (u.endsWith('/') ? 'text/html' : 'application/octet-stream') }); res.end(d); });
});
await new Promise((r) => server.listen(PORT, r));
const browser = await launch();
try {
	// the overworld: a battle's messages, the summary and the Ability Capsule
	{
		const mon = (speciesId, name, ability) => ({ speciesId, name, level: 20, gender: 'M', ability, types: ['Grass'], ivs: { hp: 15, atk: 15, def: 15, spa: 15, spd: 15, spe: 15 }, stats: { hp: 60, atk: 40, def: 40, spa: 40, spd: 40, spe: 40 }, maxHP: 60, curHP: 60, exp: 8000, sprite: 's460.png', num: 460, moves: [{ id: 'tackle', name: 'Tackle', pp: 35, maxPp: 35 }] });
		const t = await openGame(browser, PORT, 'overworld', '?map=PalletTown', { account: { token: 'names', state: STATE }, storage: {
			magepunk_region: 'kanto', magepunk_party_v1: JSON.stringify([mon('abomasnow', 'ABOMASNOW', 'snowwarning'), mon('yanma', 'YANMA', 'speedboost')]),
			magepunk_story: JSON.stringify({ flags: { intro_done: true, intro_started: true, story_seeded: true, FLAG_ADVENTURE_STARTED: true, FLAG_GOT_FIRST_POKEMON: true, FLAG_SYS_POKEDEX_GET: true }, vars: {} }) } });
		A(await waitFor(() => t.ev(() => !!(window.__ow && window.__ow.partyMenu && window.__ow.party && window.__ow.party.length === 2 && window.__ow.battle.data)), 40000), 'the overworld is ready');
		A(await t.ev(() => window.__ow.battle.abilityName('snowwarning')) === 'Snow Warning', 'a battle says "Snow Warning"');
		const summary = (i) => t.ev((i) => new Promise((r) => {
			const P = CanvasRenderingContext2D.prototype, was = P.fillText, seen = [];
			P.fillText = function (s, ...a) { seen.push(String(s)); return was.call(this, s, ...a); };
			const pm = window.__ow.partyMenu; pm.open = true; pm.idx = i; pm.summary = true;
			setTimeout(() => { P.fillText = was; pm.summary = false; pm.open = false; r(seen.find((s) => s.startsWith('ABILITY')) || ''); }, 900);
		}), i);
		const one = await summary(0), two = await summary(1);
		A(one === 'ABILITY: SNOW WARNING' && two === 'ABILITY: SPEED BOOST', 'the summary names the ability', [one, two]);
		A(/became \$\{battle\.abilityName\(mon\.ability\)/.test(read('overworld/ow_menukeys.js')), 'and so does the Ability Capsule');
		A(!t.errors.length, 'no page errors', t.errors.slice(0, 2)); await t.close();
	}
	// Poketactica: a figurine's page
	{
		const fig = { v: 1, id: 'abomasnow-n', species: 'abomasnow', level: 10, exp: 0, ability: 'snowwarning', shiny: false, pool: [{ id: 'powdersnow', lv: 1, xp: 0 }], equipped: ['powdersnow'] };
		const t = await openGame(browser, PORT, 'poketactica', '', { storage: { magepunk_poketactica_figs_v1: JSON.stringify({ v: 1, starters: true, figs: { [fig.id]: fig } }), magepunk_poketactica_perma_v1: '1' } });
		A(await waitFor(() => t.ev(() => window.__poketactica.ready), 45000), 'Poketactica is ready');
		await t.ev(() => { const T = window.__poketactica; T.P.col.figs = T.P.col.figs || {}; T.hub.squad(); }); await sleep(500);
		const says = await t.ev(() => (document.getElementById('hub').innerText.match(/Ability: ([^\n]*)/) || [])[1]);
		A(says === 'Snow Warning', 'a figurine\'s page names its ability', says);
		A(!t.errors.length, 'no page errors', t.errors.slice(0, 2)); await t.close();
	}
	// Shadow Circuit: the panel of a monster reads the same table
	{
		const t = await openGame(browser, PORT, 'shadowcircuit');
		A(await t.ready(), 'Shadow Circuit is ready');
		const says = await t.ev(async () => (await import('/shadowcircuit/js/engine.js')).dataOf().abilities._names.snowwarning);
		A(says === 'Snow Warning', 'its monsters\' abilities have their names', says);
		A(!t.errors.length, 'no page errors', t.errors.slice(0, 2)); await t.close();
	}
} finally { await browser.close(); server.close(); }
done();
