// Pokespire, STAGE 9 (owner, 2026-12-14: asked which of four to build next, "All"):
//   1. a STATUS is worn by the Pokemon that has it (flames, bubbles, Zs, ice...), and one move is not like another: an
//      effect's size goes by its power and bits of its type fly off where it lands;
//   2. a campaign's TRAINERS show their faces (the game's OWN sprites of them, never a new drawing) on their map nodes,
//      beside the map and in a fight's banner;
//   3. a campaign tells its STORY, a chapter a map, beside the map and when it is won;
//   4. the HAZARDS laid on a side are drawn at its feet, and the sound has a VOLUME.
// All of it is view only: the page part draws VIEWS (as a spectator's screen does); the run itself is never edited.
//
//   node overworld/tests/pokespire_stage9_test.mjs        (POKESPIRE_SHOTS=<dir> keeps screenshots)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.POKESPIRE_SHOTS || null;
const PORT = 8676;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 500) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(80); } return false; }

// ---------------------------------------------------------------- node
const Fx = await import('../../pokespire/js/movefx.js');
const St = await import('../../pokespire/js/story.js');
const { CAMPAIGNS, CAMPAIGN_IDS, STORY } = await import('../../pokespire/js/campaigns.js');
const { trainersOf } = await import('../../pokespire/js/realmap.js');
const { MOVE_CARDS } = await import('../../pokespire/js/cards.js');
const { CARD } = await import('../../pokespire/js/combat.js');
const clean = (h) => !/NaN|undefined|Infinity/.test(h) && (h.match(/<svg/g) || []).length === (h.match(/<\/svg>/g) || []).length && (h.match(/<g[ >]/g) || []).length === (h.match(/<\/g>/g) || []).length;
const vineWhip = [...CARD.values()].find((c) => c.name === 'Vine Whip');
const powerOf = (c) => { const d = (c.fx || []).find((f) => f.op === 'dmg'); return d ? d.n * (d.hits || 1) : 0; };
{
	// ---- the statuses
	const keys = Object.keys(Fx.STATUS);
	const each = keys.map((k) => Fx.statusHTML({ [k]: 2 }));
	A(keys.length === 9 && ['burn', 'poison', 'toxic', 'sleep', 'paralysis', 'freeze', 'confusion'].every((k) => keys.includes(k)) && each.every((h, i) => h.includes('class="ps-st st-' + keys[i] + '"') && clean(h)) && new Set(each.map((h) => h.replace(/st-[a-z]+/g, ''))).size === keys.length, 'each of the 9 statuses (burn, poison, bad poison, sleep, paralysis, freeze, confusion, Leech Seed, infatuation) has a drawing of its own', keys);
	A(Fx.statusHTML({}) === '' && Fx.statusHTML(null) === '' && Fx.statusHTML({ weak: 2, vulnerable: 1 }) === '' && Fx.statusHTML({ burn: 0 }) === '', 'a Pokémon with no status (or only a weakening, which its plate says) wears nothing');
	A(Fx.statusOf({ poison: 3, toxic: 1 }).join() === 'toxic' && Fx.statusOf({ burn: 1, sleep: 2, paralysis: 1, confusion: 1 }).length === 4 && (Fx.statusHTML({ burn: 1, sleep: 2, paralysis: 1, confusion: 1 }).match(/class="ps-st /g) || []).length === 3 && Fx.statusOf({ burn: 1, freeze: 1 })[0] === 'freeze', 'bad poison is drawn in poison\'s place, 3 are worn at most, and ice is drawn first');
	// (the engine's own names for them: a status it can put on is one this draws)
	const src = fs.readFileSync(path.join(ROOT, 'pokespire/js/combat.js'), 'utf8');
	A(keys.every((k) => new RegExp("'" + k + "'|c\\." + k + '\\b').test(src)), 'each is a condition the fight engine really has', keys.filter((k) => !new RegExp("'" + k + "'|c\\." + k + '\\b').test(src)));
	// ---- one move is not like another
	const types = Object.keys(Fx.BITS);
	A(types.length === 18 && types.every((t) => Fx.TYPE_PITCH[t]) && new Set(Object.values(Fx.BITS)).size === 18, 'each of the 18 types throws off bits of its own shape', types);
	const b = Fx.bitsHTML('Fire', '#ff7a3c', 'ember');
	A((b.match(/class="ps-mbit b-Fire"/g) || []).length === 6 && clean(b) && b === Fx.bitsHTML('Fire', '#ff7a3c', 'ember') && b !== Fx.bitsHTML('Fire', '#ff7a3c', 'flamethrower') && Fx.bitsHTML('Nope', '#fff') === '', '6 bits, the same each time a frame is drawn, differently thrown for a different move; none for a type the game has not got');
	const atk = MOVE_CARDS.filter((c) => c.kind === 'attack' && powerOf(c) > 0), sizes = [1, 2, 3].map((z) => atk.filter((c) => Fx.sizeOf(powerOf(c)) === z).length);
	A(sizes.every((n) => n >= 50) && Fx.sizeOf(4) === 1 && Fx.sizeOf(8) === 2 && Fx.sizeOf(16) === 3, 'an effect is drawn in 3 sizes by the damage on its card, and each size has at least 50 attacks', sizes);
	const plain = Fx.fxHTML('beam', '#ff0000', 'left', 1), rich = Fx.fxHTML('beam', '#ff0000', 'left', 1, { type: 'Fire', power: 20, seed: 'x' });
	A(!/sz-|ps-mbit/.test(plain) && /sz-3/.test(rich) && (rich.match(/ps-mbit/g) || []).length === 6 && (rich.match(/class="ps-mfx /g) || []).length === 1 && clean(rich), 'fxHTML draws as before with no options; with a type and a power it is sized and throws its type\'s bits');
	const pairs = new Set(atk.map((c) => Fx.moveFx(c).fig + ':' + c.type + ':' + Fx.sizeOf(powerOf(c))));
	A(pairs.size >= 150, 'the attacks now show ' + pairs.size + ' different looks (a figure, a type\'s bits, a size), where 34 figures were shared before', pairs.size);
	// ---- the hazards
	const hz = Fx.hazardsHTML({ spikes: 2, stealthrock: 1 }, 'a');
	A(hz.includes('class="ps-hazards"') && /Spikes ×2 · Stealth Rock/.test(hz) && (/<g class="hz-spikes" data-n="2">(.*?)<\/g>/.exec(hz)[1].match(/<path/g) || []).length === 8 && clean(hz) && hz === Fx.hazardsHTML({ spikes: 2, stealthrock: 1 }, 'a'), 'Spikes are drawn 4 to a layer, with Stealth Rock over them and a plate that names both; the same each time');
	A(Fx.hazardsHTML({}) === '' && Fx.hazardsHTML(null) === '' && Fx.hazardsHTML({ lava: 2 }) === '' && /Spikes ×3/.test(Fx.hazardsHTML({ spikes: 9 })) && Object.keys(Fx.HAZARD).every((k) => clean(Fx.hazardsHTML({ [k]: 1 })) && src.includes(k)), 'no hazard draws nothing; layers stop at the game\'s own most; all 4 the engine has (Spikes, Toxic Spikes, Stealth Rock, Sticky Web) are drawn');
	A(!!Fx.soundOf('status', 'Fire') && !!Fx.soundOf('hazard') && Fx.soundOf('status', 'Ice').pitch > Fx.soundOf('status', 'Fire').pitch, 'a status settling and a hazard being laid each have a sound (a freeze is higher than a burn)');

	// ---- the map's icons: pixel art of our own, one for every kind of node (owner, 2026-12-14: "more pixel art")
	{
		const mainSrc = fs.readFileSync(path.join(ROOT, 'pokespire/js/main.js'), 'utf8'), kinds = ['fight', 'elite', 'rest', 'shop', 'event', 'treasure', 'grass', 'gym', 'e4', 'champion', 'story'];
		const files = fs.readdirSync(path.join(ROOT, 'pokespire/icons')).filter((n) => n.endsWith('.png')).sort();
		const badIcon = kinds.filter((k) => { const p = path.join(ROOT, 'pokespire/icons', 'node_' + k + '.png'); if (!fs.existsSync(p)) return true; const b = fs.readFileSync(p); return b.readUInt32BE(16) !== 16 || b.readUInt32BE(20) !== 16 || !(b[25] === 6 || b.includes('tRNS')) || b.length > 600; });
		A(badIcon.length === 0 && files.filter((n) => /^node_/.test(n)).join() === kinds.map((k) => 'node_' + k + '.png').sort().join() && kinds.every((k) => new RegExp('\\b' + k + ": '").test(mainSrc)), 'each of the 11 kinds of node has a 16 x 16 pixel icon with a clear background, and there is no icon for a kind that is not', { badIcon, files });
		A(!/[\u{1F300}-\u{1FAFF}\u2694\u2795\u2753\u26A1]/u.test((/const NODE = \{[^;]*;/.exec(mainSrc) || [''])[0]), 'the node table holds no emoji any more');
		// (the page's other icons: a fight's plates, the shop, rewards, the weather and terrain plates)
		const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2B54}\u{2B56}-\u{2BFF}]/u, fxSrc = fs.readFileSync(path.join(ROOT, 'pokespire/js/movefx.js'), 'utf8');
		const ui = files.filter((n) => /^ui_/.test(n)).map((n) => n.slice(3, -4)), used = [...new Set([...mainSrc.matchAll(/uiIcon\('([a-z]+)'/g)].map((m) => m[1]).concat([...mainSrc.matchAll(/uiIcon\(([^)]*\?[^)]*)\)/g)].flatMap((m) => [...m[1].matchAll(/'([a-z]+)'(?= *:| *\)|$)|\? '([a-z]+)'/g)].map((x) => x[1] || x[2]))).concat([...fxSrc.matchAll(/icon: 'ui_([a-z]+)'/g)].map((m) => m[1])).concat([...mainSrc.matchAll(/fallback = '([a-z]+)'|itemIcon\([^()]*, '([a-z]+)'\)/g)].map((m) => m[1] || m[2])))];
		const badUi = ui.filter((k) => { const b = fs.readFileSync(path.join(ROOT, 'pokespire/icons', 'ui_' + k + '.png')); return b.readUInt32BE(16) !== 16 || b.readUInt32BE(20) !== 16 || !(b[25] === 6 || b.includes('tRNS')) || b.length > 600; });
		A(ui.length === 16 && badUi.length === 0 && files.filter((n) => !/^(item|type)_/.test(n)).length === 28 && used.every((k) => ui.includes(k)) && ui.every((k) => used.includes(k)), 'the page has 16 more pixel icons (16 x 16, clear behind), each is used, and none is asked for that is not there', { badUi, missing: used.filter((k) => !ui.includes(k)), unused: ui.filter((k) => !used.includes(k)) });
		A(!EMOJI.test(mainSrc.replace(/\/\/[^\n]*/g, '').replace(/★/g, '')) && [...fxSrc.matchAll(/icon: '([^']*)'/g)].every((m) => fs.existsSync(path.join(ROOT, 'pokespire/icons', m[1] + '.png'))) && [...fxSrc.matchAll(/icon: '([^']*)'/g)].length === 9, 'no emoji is left in the page\'s code, and each of the 5 weathers and 4 terrains names an icon that exists');
		A(/class="ps-nicon ps-ui"[^>]*ui_rain\.png/.test(Fx.weatherHTML ? Fx.weatherHTML('rain', 3) : fxSrc) || /plateIcon\(W\.icon\)/.test(fxSrc), 'a weather\'s plate draws its icon as pixel art');
	}
	// ---- every type has a sign for its chip
	{
		const TYPES18 = ['Normal', 'Fire', 'Water', 'Grass', 'Electric', 'Ice', 'Fighting', 'Poison', 'Ground', 'Flying', 'Psychic', 'Bug', 'Rock', 'Ghost', 'Dragon', 'Dark', 'Steel', 'Fairy'];
		const mainSrc = fs.readFileSync(path.join(ROOT, 'pokespire/js/main.js'), 'utf8'), col = (/const TYPE_COL = \{([^}]*)\}/.exec(mainSrc) || ['', ''])[1];
		const made = fs.readdirSync(path.join(ROOT, 'pokespire/icons')).filter((n) => /^type_/.test(n)).map((n) => n.slice(5, -4)).sort();
		const seen = new Set(), badType = TYPES18.filter((t) => { const p = path.join(ROOT, 'pokespire/icons', 'type_' + t.toLowerCase() + '.png'); if (!fs.existsSync(p) || !new RegExp('\\b' + t + ':').test(col)) return true; const b = fs.readFileSync(p), k = b.toString('base64'); if (seen.has(k)) return true; seen.add(k); return b.readUInt32BE(16) !== 16 || b.readUInt32BE(20) !== 16 || !(b[25] === 6 || b.includes('tRNS')) || b.length > 400; });
		A(badType.length === 0 && made.join() === TYPES18.map((t) => t.toLowerCase()).sort().join(), 'each of the 18 types has a 16 x 16 sign of its own with a clear background (no two the same), and there is none for a type that is not', { badType, made });
	}
	// ---- every item has its own icon (owner, 2026-12-14: "more pixel art"): they all showed one bag, or one key
	{
		const { ITEM } = await import('../../pokespire/js/items.js'), { KEY } = await import('../../pokespire/js/relics.js'), { ITEM_ICON } = await import('../../pokespire/js/itemicons.js');
		const ids = [...ITEM.keys(), ...KEY.keys()], badItem = [], made = fs.readdirSync(path.join(ROOT, 'pokespire/icons')).filter((n) => /^item_/.test(n)).map((n) => n.slice(5, -4)).sort();
		for (const id of ids) {
			const u = ITEM_ICON[id], file = u && path.join(ROOT, u);
			if (!u || !/^\/(overworld\/item_icons|pokespire\/icons)\/[a-z0-9_]+\.png$/.test(u) || !fs.existsSync(file)) { badItem.push(id + ' has none'); continue; }
			const b = fs.readFileSync(file);
			if (b.readUInt32BE(16) !== 24 || b.readUInt32BE(20) !== 24) badItem.push(id + ' is not 24 x 24');
			if (!(b[25] === 6 || b[25] === 4 || b.includes('tRNS'))) badItem.push(id + ' has no clear background');
		}
		const urls = ids.map((id) => ITEM_ICON[id]);
		// (S6: 33 Spire relics joined the 12 key items; 20 of them, which the game has no icon of, are drawn for Pokespire)
		A(ids.length === 438 && badItem.length === 0 && Object.keys(ITEM_ICON).length === ids.length && new Set(urls).size === urls.length, 'each of the 48 held items and 390 key items has a 24 x 24 icon of its own with a clear background, and no two share one', badItem);
		A(made.length === 265 && made.every((id) => ITEM_ICON[id] === '/pokespire/icons/item_' + id + '.png') && ['liechiberry', 'ganlonberry', 'salacberry', 'covertcloak', 'safetygoggles', 'airballoon', 'fairyfeather', 'pokeradar', 'berrypouch', 'runningshoes', 'choicespecs', 'expertbelt', 'muscleband', 'focussash'].every((id) => made.includes(id)), '265 are made for Pokespire (247 drawn for items the game has no icon of, 18 of the game\'s with a boxed background made clear), and each is used', made);
	}
	// ---- the trainers: the game's OWN sprites, and only those
	const bad = [], notIn = [];
	for (const [reg, F] of Object.entries(St.FACES)) for (const [nm, f] of Object.entries(F)) {
		const C = CAMPAIGNS[reg], names = [...C.gyms.map((g) => g.name), ...C.e4.map((e) => e.name), C.champion.name, C.rival.name, C.villain.name, C.villain.boss.name];
		if (!names.includes(nm)) notIn.push(reg + ':' + nm);
		const file = path.join(ROOT, f);
		if (!/^\/(overworld\/data\/people|pokespire\/faces)\/[a-z_]+\.png$/.test(f) || !fs.existsSync(file)) { bad.push(f); continue; }
		const buf = fs.readFileSync(file);
		if (buf.readUInt32BE(20) !== 32 || buf.readUInt32BE(16) % 16 !== 0) bad.push(f + ' ' + buf.readUInt32BE(16) + 'x' + buf.readUInt32BE(20));
		// (clear behind the person: a sheet whose background is a palette colour shows on a page as a box. Hoenn's did.)
		if (!(buf[25] === 6 || buf[25] === 4 || buf.includes('tRNS'))) bad.push(f + ' has no clear background');
	}
	A(bad.length === 0 && notIn.length === 0, 'every face is a sprite sheet the game already has (the people of its overworld: 16 x 32 frames), of someone in that campaign', { bad, notIn });
	const whole = (id) => { const C = CAMPAIGNS[id]; return [...C.gyms.map((g) => g.name), ...C.e4.map((e) => e.name), C.champion.name].every((n) => St.faceOf(id, n)); };
	A(CAMPAIGN_IDS.length === 9 && CAMPAIGN_IDS.every(whole), 'all 9 campaigns have every Gym Leader, Elite Four member and Champion');
	{
		const side = (id) => { const C = CAMPAIGNS[id]; return [C.rival.name, C.villain.name, C.villain.boss.name].filter((n) => !St.faceOf(id, n)); };
		A(CAMPAIGN_IDS.every((id) => side(id).length === 0), 'and their rival, villain team and its boss', CAMPAIGN_IDS.map(side));
		const gen = fs.readdirSync(path.join(ROOT, 'pokespire/faces')).filter((n) => n.endsWith('.png')), used = new Set(Object.values(St.FACES).flatMap((F) => Object.values(F)).filter((p) => p.startsWith('/pokespire/faces/')).map((p) => p.split('/').pop()));
		A(gen.length === 107 && gen.filter((n) => /^(unova|kalos|alola|galar|paldea)_|^johto_archer/.test(n)).length === 77 && gen.every((n) => used.has(n)) && used.size === gen.length && gen.every((n) => { const b = fs.readFileSync(path.join(ROOT, 'pokespire/faces', n)); return b.readUInt32BE(16) === 16 && b.readUInt32BE(20) === 32 && b.length < 1200; }), 'the 107 faces made for Pokespire (30 cut by tools/pokespire_gen_faces.py, 77 drawn by tools/pokespire_gen_trainers.py) are each one 16 x 32 frame, and each is used', gen.filter((n) => !used.has(n)));
	}
	A(St.faceOf('kalos', 'Nobody') === '' && St.faceHTML('zzz', 'Elesa') === '' && St.faceHTML('unova', 'Nobody') === '' && St.faceHTML(null, 'Elesa') === '' && St.faceOf('', 'Brock') === '' && St.faceOf(null, 'Brock') === '' && St.faceOf('kanto', 'constructor') === '' && St.faceOf('johto', 'Brock') === '' && St.faceOf('johto', 'Elesa') === '', 'a trainer the game has no sprite of has no sprite here either (nothing is drawn in their place), and a random region\'s people have none');
	// ---- everyone is a PERSON of their own (owner, 2026-12-14: "The trainers all need their own sprite not the Pokemon
	//      leading their team"; then "do the rest of the regions" for figures drawn here). No stand-in is left in use.
	{
		const { SPECIES } = await import('../../pokespire/js/species.js');
		const none = [], wrong = [];
		for (const id of CAMPAIGN_IDS) {
			const C = CAMPAIGNS[id];
			const names = [...new Set([...C.gyms, ...C.e4, C.champion, C.villain.boss, C.rival].map((p) => p.name).concat([C.villain.name]))];
			const files = names.map((nm) => St.faceOf(id, nm));
			if (new Set(files).size !== files.length) wrong.push(id + ': two share one sprite');
			for (const nm of names) {
				const h = St.faceHTML(id, nm), own = St.faceOf(id, nm);
				if (!h || !own) { none.push(id + ':' + nm); continue; }
				if (/ps-ace|ps-standin|data-ace|\/pokemon\//.test(h) || !h.includes("url('" + own + "')") || !h.includes('aria-label="' + nm.replace(/&/g, '&amp;') + '"')) wrong.push(id + ':' + nm);
			}
		}
		A(none.length === 0 && wrong.length === 0, 'everyone in all 9 campaigns is shown by a sprite of their OWN, under their own name: nobody by a Pokémon, nobody by a borrowed trainer class, no two in a campaign by the same one', { none, wrong });
		A(Object.values(St.STANDINS).every((S) => Object.keys(S).length === 0) && /unova_elesa\.png/.test(St.faceHTML('unova', 'Elesa')) && /kalos_viola\.png/.test(St.faceHTML('kalos', 'Viola')) && /paldea_star\.png/.test(St.faceHTML('paldea', 'Team Star')) && /galar_rose\.png/.test(St.faceHTML('galar', 'Chairman Rose')) && /johto_archer\.png/.test(St.faceHTML('johto', 'Archer')) && St.standInOf('kalos', 'Viola') === '' && St.standInOf(null, 'Viola') === '' && St.standInOf('kalos', 'constructor') === '', 'no stand-in is left in use: Elesa, Viola, Team Star, Chairman Rose and Archer each find their own figure');
		// (the fallbacks still work for a trainer added later with no sprite: a stand-in, then the ace: owner, 2026-12-14)
		const keep = St.FACES.kalos.Clemont, lead = trainersOf('kalos').find((g) => g.name === 'Clemont').team[0];   // (rules 32: his real team's)
		let hs = '', ha = '';
		delete St.FACES.kalos.Clemont;
		St.STANDINS.kalos = { Clemont: '/overworld/data/people/super_nerd.png' };
		try { hs = St.faceHTML('kalos', 'Clemont'); delete St.STANDINS.kalos; ha = St.faceHTML('kalos', 'Clemont'); } finally { delete St.STANDINS.kalos; St.FACES.kalos.Clemont = keep; }
		A(/ps-standin/.test(hs) && /super_nerd\.png/.test(hs) && /aria-label="Clemont"/.test(hs) && !/ps-ace/.test(hs), 'a trainer with no sprite of their own would wear a stand-in the overworld has, under their own name');
		A(/ps-ace/.test(ha) && ha.includes('aria-label="Clemont: ' + SPECIES[lead].n + '"') && ha.includes('data-ace="' + lead + '"') && ha.includes('/overworld/data/pokemon/' + SPECIES[lead].p) && fs.existsSync(path.join(ROOT, 'overworld/data/pokemon', SPECIES[lead].p)) && St.aceOf('unova', 'Elesa') === 'zebstrika' && St.aceOf('galar', 'Leon') === 'charizard' && St.aceOf('paldea', 'Team Star') === 'shroodle' && St.aceOf('johto', 'Archer') === 'houndoom' && St.aceOf('unova', 'Nobody') === '' && St.aceOf(null, 'Elesa') === '' && /kalos_clemont\.png/.test(St.faceHTML('kalos', 'Clemont')), 'and with no stand-in either, would be shown by the Pokémon that leads their team, named beside theirs (Clemont has his own figure again after)');
	}
	A(/background-image:url\('\/overworld\/data\/people\/brock\.png'\)/.test(St.faceHTML('kanto', 'Brock')) && /aria-label="Brock"/.test(St.faceHTML('kanto', 'Brock')) && /lt_surge\.png/.test(St.faceHTML('kanto', 'Lt. Surge')) && /sinnoh_wake\.png/.test(St.faceHTML('sinnoh', 'Crasher Wake')), 'a face is that sheet, named for a screen reader (Lt. Surge and Crasher Wake find theirs)');
	const whos = [['Gym Leader Brock (Rock)', 'Brock'], ['Lance of the Elite Four (Dragon)', 'Lance'], ['Champion Blue', 'Blue'], ['Blue, your rival', 'Blue'], ['Team Rocket grunts', 'Team Rocket'], ['Giovanni of Team Rocket', 'Giovanni'], ['', ''], ['A wild Pidgey', '']];
	A(whos.every(([w, n]) => St.nameInWho(w) === n), 'a fight\'s banner is read for who it names (a leader, one of the Four, the Champion, the rival, the villains)', whos.map(([w]) => St.nameInWho(w)));
	// (the banners the run really writes are read)
	const runSrc = fs.readFileSync(path.join(ROOT, 'pokespire/js/run.js'), 'utf8');
	A(['who: `Gym Leader ${g.leader} (${g.type})`', 'who: `${e.name} of the Elite Four (${e.type})`', 'who: `Champion ${R.region.champion}`', 'who: `${C.rival.name}, your rival`', 'who: `${C.villain.name} grunts`', 'who: `${b.name} of ${C.villain.name}`'].every((w) => runSrc.includes(w)), 'those are the banners the run writes');
	const league = [[{ r: 0, c: 3, type: 'shop' }], [{ r: 1, c: 3, type: 'e4' }], [{ r: 2, c: 3, type: 'rest' }], [{ r: 3, c: 3, type: 'e4' }], [{ r: 4, c: 3, type: 'e4' }], [{ r: 5, c: 3, type: 'e4' }], [{ r: 6, c: 3, type: 'champion' }]];
	const lv = { campaign: 'kanto', act: 8, map: league };
	A([1, 3, 4, 5].map((r) => St.nodeTrainer(lv, league[r][0])).join() === 'Lorelei,Bruno,Agatha,Lance' && St.nodeTrainer(lv, league[6][0]) === 'Blue' && St.nodeTrainer(lv, league[0][0]) === '' && St.nodeTrainer({ campaign: 'kanto', act: 0, map: [] }, { type: 'gym' }) === 'Brock' && STORY.map((w, i) => St.nodeTrainer({ campaign: 'kanto', act: i, map: [] }, { type: 'story' })).join() === ',Blue,Team Rocket,Blue,Team Rocket,Giovanni,Blue,' && St.nodeTrainer({ campaign: null, act: 0 }, { type: 'gym' }) === '', 'who stands on a node: the Gym\'s leader, the Four in their order, the Champion; on a story node the rival, the villains or their boss');

	// ---- the story
	const all = [];
	for (const id of CAMPAIGN_IDS) {
		const C = CAMPAIGNS[id];
		for (let act = 0; act <= 8; act++) all.push([id, act, St.storyOf({ campaign: id, act, phase: 'map' })]);
		all.push([id, 'won', St.storyOf({ campaign: id, act: 8, phase: 'won' })]);
		all.push([id, 'start', St.storyOf({ campaign: id, act: 0, phase: 'starter' })]);
		void C;
	}
	const text = (st) => st.title + ' ' + st.lines.join(' ');
	A(CAMPAIGN_IDS.length === 9 && all.length === 99 && all.every(([, , st]) => st && st.title && st.lines.length >= 1 && st.lines.length <= 3 && st.lines.every((l) => l.length > 20 && l.length < 170) && !/undefined|null|NaN|\$\{/.test(text(st))), 'each of the 9 campaigns tells a story: a chapter for each of its 9 maps, its opening and its ending, 1 to 3 short lines each', all.filter(([, , st]) => !st || st.lines.some((l) => l.length >= 170 || l.length <= 20)).map(([a, b2]) => a + ':' + b2));
	const miss = [];
	for (const id of CAMPAIGN_IDS) { const C = CAMPAIGNS[id]; C.gyms.forEach((g, i) => { const t = text(St.storyOf({ campaign: id, act: i, phase: 'map' })); if (!t.includes(g.name) || !t.includes(g.town) || !t.includes(g.type)) miss.push(id + ':' + i); const w = STORY[i]; if ((w === 'rival' && !t.includes(C.rival.name)) || (w === 'villain' && !t.includes(C.villain.name)) || (w === 'boss' && !t.includes(C.villain.boss.name))) miss.push(id + ':' + i + ':' + w); }); const t = text(St.storyOf({ campaign: id, act: 8, phase: 'map' })); if (!C.e4.every((e) => t.includes(e.name)) || !t.includes(C.champion.name)) miss.push(id + ':league'); }
	A(miss.length === 0, 'a chapter names its town, its Gym Leader and their type, and whoever is in the way there (the rival, the villain team, its boss); the last names the Four and the Champion', miss);
	A(new Set(all.map(([, , st]) => text(st))).size === all.length && Object.keys(St.TALE).join() === CAMPAIGN_IDS.join() && new Set(Object.values(St.TALE).flatMap((t) => [t.open, t.plot, t.end])).size === 27, 'no two chapters read the same, and each region has its own opening, villains\' plot and ending');
	A(all.every(([, , st]) => !/\b(he|she|him|her|his|hers|himself|herself)\b/i.test(text(st))), 'the story calls nobody he or she', all.filter(([, , st]) => /\b(he|she|him|her|his|hers|himself|herself)\b/i.test(text(st))).map(([a, b2]) => a + ':' + b2));
	A(St.storyOf({ campaign: null, act: 0, phase: 'map' }) === null && St.storyOf(null) === null && St.storyHTML({ campaign: '', act: 0 }) === '' && /class="ps-story"/.test(St.storyHTML({ campaign: 'johto', act: 3, phase: 'map' })) && !/<script|onerror/i.test(St.storyHTML({ campaign: 'johto', act: 3, phase: 'map' })), 'a random region tells no story');

	// ---- the volume is the site's sound kit's
	const kitSrc = fs.readFileSync(path.join(ROOT, 'site/ui/sfx.js'), 'utf8');
	A(/export function volume\(\)/.test(kitSrc) && /export function setVolume\(v\)/.test(kitSrc) && /master\.gain\.value = MASTER \* volume\(\)/.test(kitSrc) && /if \(master\) master\.gain\.value = MASTER \* v;/.test(kitSrc) && /enabled, setEnabled, volume, setVolume,/.test(kitSrc), 'the sound kit has a volume: it sets the kit\'s master level, at once and when the sound first starts');
}

// ---------------------------------------------------------------- the page
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ttf': 'font/ttf', '.ogg': 'audio/ogg', '.svg': 'image/svg+xml' };
const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') { for await (const _ of req); res.writeHead(200, { 'content-type': 'application/json' }); res.end('{}'); return; }
	const f = u.endsWith('/') ? u + 'index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise((r) => server.listen(PORT, r));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 180000, args: ['--no-sandbox', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
try {
	for (const [name, vp] of [['desktop', { width: 1600, height: 900, deviceScaleFactor: 1 }], ['portrait', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }]]) {
		const page = await (await browser.createBrowserContext()).newPage();
		await page.evaluateOnNewDocument(() => { try { if (localStorage.getItem('pokespire_mapfold') == null) localStorage.setItem('pokespire_mapfold', '0'); } catch { /* none */ } });   // (map plan, stage 6: an upright phone begins with the plates folded; this suite reads them open)
		await page.setViewport(vp);
		const errors = [];
		page.on('pageerror', (e) => errors.push(e.message));
		page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|Failed to load resource/i.test(m.text())) errors.push('console: ' + m.text()); });
		const shot = async (n) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `s9_${name}_${n}.png`) }); };
		await page.goto(`http://localhost:${PORT}/pokespire/?seed=s9`, { waitUntil: 'domcontentloaded' });
		A(await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000), `[${name}] the page is ready`);

		// ---- the volume, on the menu: a button that steps, so a key, a pad and a finger all work it (polish 3, stage 5: in the
		//      Options pop-up the title's Options plate opens)
		await waitFor(() => page.evaluate(() => !!document.querySelector('.b-options')), 8000); await page.evaluate(() => document.querySelector('.b-options').click());
		A(await waitFor(() => page.evaluate(() => !!document.querySelector('.b-vol')), 8000) && await page.evaluate(() => document.querySelector('.b-vol').textContent === 'Volume: 100%' && !!document.querySelector('.b-sfx') && document.querySelector('.b-vol').tagName === 'BUTTON'), `[${name}] the menu has a Volume button beside Sound, at 100%`);
		const steps = [];
		for (let i = 0; i < 4; i++) { await page.evaluate(() => document.querySelector('.b-vol').click()); steps.push(await page.evaluate(async () => [document.querySelector('.b-vol').textContent, localStorage.getItem('site_sfx_volume'), (await import('/site/ui/sfx.js')).sfx.volume()])); }
		A(steps.map((s) => s[0]).join() === 'Volume: 75%,Volume: 50%,Volume: 25%,Volume: 100%' && steps.map((s) => s[1]).join() === '0.75,0.5,0.25,1' && steps.every((s) => String(s[2]) === s[1]), `[${name}] each press steps it down (75, 50, 25, then 100 again); the sound kit takes it and the device keeps it`, steps);
		A(await page.evaluate(async () => { const { sfx } = await import('/site/ui/sfx.js'); localStorage.setItem('site_sfx_volume', 'loud'); const a = sfx.volume(); localStorage.setItem('site_sfx_volume', '7'); const b = sfx.volume(); localStorage.removeItem('site_sfx_volume'); return a === 1 && b === 1 && sfx.volume() === 1 && sfx.setVolume(-3) === 0 && sfx.setVolume(0.5) === 0.5 && sfx.setVolume(1) === 1; }), `[${name}] nonsense stored is full volume, and a volume stays between 0 and 1`);
		await page.evaluate(() => { try { localStorage.setItem('micatro_sfx', '0'); } catch { /* ignore */ } });

		// ---- a random region: no story, no faces
		await page.evaluate(() => window.__pokespire.newRun(''));
		await waitFor(() => page.evaluate(() => !!window.__pokespire.view()), 8000);
		await page.evaluate(() => { const P = window.__pokespire; P.act({ t: 'pick', i: 0 }); });
		A(await waitFor(() => page.evaluate(() => window.__pokespire.view().phase === 'map' && !!document.querySelector('.ps-node')), 8000) && await page.evaluate(() => !document.querySelector('.ps-story') && !document.querySelector('.ps-face')), `[${name}] a random region's map has no story and no faces`);

		// ---- a campaign's map: its chapter beside it, its Gym Leader on the Gym's node
		await page.evaluate(() => { const P = window.__pokespire; P.newRun('kanto'); });
		await waitFor(() => page.evaluate(() => { const v = window.__pokespire.view(); return !!v && v.campaign === 'kanto' && v.phase === 'starter'; }), 8000);
		await page.evaluate(() => { const P = window.__pokespire; P.act({ t: 'pick', i: 0 }); });
		A(await waitFor(() => page.evaluate(() => window.__pokespire.view().phase === 'map' && !!document.querySelector('.ps-story')), 8000), `[${name}] Kanto's map shows its story`);
		const mp = await page.evaluate(async () => {
			const st = document.querySelector('.ps-story'), side = document.querySelector('.ps-mapside'), gym = document.querySelector('.ps-node.t-gym'), f = gym && gym.querySelector('.ps-face.on-node'), bf = document.querySelector('.ps-boss .ps-face');
			const url = (e) => (/url\("?([^")]+)"?\)/.exec(getComputedStyle(e).backgroundImage) || [])[1];
			const ok = (u) => new Promise((res) => { const i = new Image(); i.onload = () => res([i.naturalWidth, i.naturalHeight]); i.onerror = () => res(null); i.src = u; });
			const sr = st.getBoundingClientRect(), sd = side.getBoundingClientRect(), fr = f && f.getBoundingClientRect(), gr = gym.getBoundingClientRect();
			return { title: st.querySelector('.ps-storytitle').textContent, text: st.textContent, lines: st.querySelectorAll('p').length, inSide: sr.left >= sd.left - 1 && sr.right <= sd.right + 1 && sr.bottom <= sd.bottom + 1, onScreen: sd.bottom <= innerHeight + 1 && document.documentElement.scrollWidth <= innerWidth + 1, face: f ? { img: await ok(url(f)), file: url(f), w: f.offsetWidth, h: f.offsetHeight, above: (() => { const m = document.querySelector('.ps-map').getBoundingClientRect(); return fr.top >= m.top && fr.bottom <= m.bottom && fr.left >= m.left && fr.right <= m.right; })(), mid: fr.left < gr.right && fr.right > gr.left && fr.bottom <= gr.bottom && fr.top >= gr.top - 2, pe: getComputedStyle(f).pointerEvents, px: getComputedStyle(f).imageRendering, size: getComputedStyle(f).backgroundSize, label: f.getAttribute('aria-label') } : null, badge: !!gym.querySelector('.ps-badge-art'), bossFace: bf ? url(bf) : null, faces: document.querySelectorAll('.ps-face').length, nodeFits: [...document.querySelectorAll('.ps-node')].every((b) => b.offsetWidth >= 40 && b.offsetHeight >= 40) };
		});
		A(mp.title === 'Chapter 1: Pewter City' && /Pallet Town/.test(mp.text) && /Brock, who trains Rock types/.test(mp.text) && mp.lines === 2 && mp.inSide && mp.onScreen, `[${name}] beside the map: "Chapter 1: Pewter City", how Kanto opens, and Brock waiting at the end; it fits its panel and the screen`, mp);
		A(!!mp.face && /\/overworld\/data\/people\/brock\.png$/.test(mp.face.file) && !!mp.face.img && mp.face.img[1] === 32 && mp.face.h === 2 * mp.face.w && mp.face.above && mp.face.mid && mp.face.pe === 'none' && mp.face.px === 'pixelated' && /auto 100%/.test(mp.face.size) && mp.face.label === 'Brock' && mp.badge, `[${name}] Brock stands on the Gym's node: the game's own sprite of him (it loads; one 16 x 32 frame, sharp), beside the badge, whole inside the map (the Gym is on its top row) and never in a tap's way`, mp.face);
		A(/brock\.png$/.test(mp.bossFace || '') && mp.faces === 2 && mp.nodeFits, `[${name}] and beside the map with his badge; nobody else on this map has a face`, { boss: mp.bossFace, n: mp.faces });
		await shot('1_map');
		// chapter 2's map (a view of it): the rival stands on the story's node
		const ch2 = await page.evaluate(() => { const P = window.__pokespire, v = JSON.parse(JSON.stringify(P.view())); v.act = 1; const mid = v.map[2] && v.map[2][0]; if (mid) mid.type = 'story'; P.draw(v); const n = document.querySelector('.ps-node.t-story .ps-face'); const out = { title: document.querySelector('.ps-storytitle').textContent, text: document.querySelector('.ps-story').textContent, rival: n ? n.getAttribute('aria-label') : null, gym: (document.querySelector('.ps-node.t-gym .ps-face') || { getAttribute: () => null }).getAttribute('aria-label') }; P.redraw(); return out; });
		A(ch2.title === 'Chapter 2: Cerulean City' && /Boulder Badge/.test(ch2.text) && /Blue is on this road too/.test(ch2.text) && ch2.rival === 'Blue' && ch2.gym === 'Misty', `[${name}] chapter 2: the Boulder Badge is won, Blue is on the road (and on the story's node), Misty waits`, ch2);

		// (a view of an Unova map: the games here have no sprite of Elesa, so a trainer class stands in for her, on the Gym's node and beside the map)
		const un = await page.evaluate(async () => { const P = window.__pokespire, v = JSON.parse(JSON.stringify(P.view())); v.campaign = 'unova'; v.act = 3; v.region.gyms[3] = Object.assign({}, v.region.gyms[3], { leader: 'Elesa', type: 'Electric' }); P.draw(v); const n = document.querySelector('.ps-node.t-gym .ps-face.on-node'), b = document.querySelector('.ps-boss .ps-face'), m = document.querySelector('.ps-map').getBoundingClientRect(), r = n && n.getBoundingClientRect(); const u = n && (/url\("?([^")]+)"?\)/.exec(getComputedStyle(n).backgroundImage) || [])[1]; const ok = !!u && await new Promise((res) => { const i = new Image(); i.onload = () => res(i.naturalHeight === 32); i.onerror = () => res(false); i.src = u; }); const out = { file: u, ok, label: n && n.getAttribute('aria-label'), cls: n && n.className, boss: b && b.style.backgroundImage, bossCls: b && b.className, mons: document.querySelectorAll('.ps-face.ps-ace').length, inMap: !!r && r.top >= m.top && r.bottom <= m.bottom && r.left >= m.left && r.right <= m.right, tall: !!n && n.offsetHeight === 2 * n.offsetWidth, pe: n && getComputedStyle(n).pointerEvents, title: document.querySelector('.ps-storytitle').textContent }; return out; });
		A(/\/pokespire\/(faces|frames)\/unova_elesa\.png$/.test(un.file || '') && un.ok && un.label === 'Elesa' && !/ps-standin|ps-ace/.test(un.cls) && /unova_elesa\.png/.test(un.boss || '') && !/ps-standin/.test(un.bossCls) && un.mons === 0 && un.inMap && un.tall && un.pe === 'none' && un.title === 'Chapter 4: Nimbasa City', `[${name}] on an Unova map Elesa's own figure (drawn for Pokespire, under her name) is on the Gym's node and beside the map (no Pokémon; whole inside the map, never in a tap's way)`, un);
		await shot('1_map_unova');
		await page.evaluate(() => window.__pokespire.redraw());
		// ---- the map's icons are pixel art, on every node and in the legend
		const ic = await page.evaluate(async () => { const nodes = [...document.querySelectorAll('.ps-node')], out = { n: nodes.length, bare: 0, emoji: 0, sizes: new Set(), px: new Set(), loaded: 0, kinds: new Set(), pe: new Set() }; for (const b of nodes) { const i = b.querySelector('.ps-nicon'), art = b.querySelector('.ps-badge-art, svg, canvas, img'); if (!i && !art) out.bare++; if (/[\u{1F300}-\u{1FAFF}\u2694\u2795\u2753\u26A1]/u.test(b.textContent)) out.emoji++; if (i) { out.kinds.add(i.dataset.icon); out.sizes.add(i.offsetWidth + 'x' + i.offsetHeight); out.px.add(getComputedStyle(i).imageRendering); out.pe.add(getComputedStyle(i).pointerEvents); } } for (const k of out.kinds) { const ok = await new Promise((res) => { const im = new Image(); im.onload = () => res(im.naturalWidth === 16 && im.naturalHeight === 16); im.onerror = () => res(false); im.src = '/pokespire/icons/node_' + k + '.png'; }); if (ok) out.loaded++; } const lg = document.querySelector('.ps-legend'); return { n: out.n, bare: out.bare, emoji: out.emoji, sizes: [...out.sizes], px: [...out.px], pe: [...out.pe], kinds: out.kinds.size, loaded: out.loaded, legend: lg.querySelectorAll('.ps-nicon').length, legendEmoji: /[\u{1F300}-\u{1FAFF}\u2694\u2795\u2753\u26A1]/u.test(lg.textContent), legendFits: lg.scrollWidth <= lg.clientWidth + 1, text: lg.textContent }; });
		A(ic.n > 10 && ic.bare === 0 && ic.emoji === 0 && ic.kinds >= 3 && ic.loaded === ic.kinds && ic.sizes.every((z) => z === '32x32' || z === '48x48') && ic.px.join() === 'pixelated' && ic.pe.join() === 'none', `[${name}] every node on the map shows a pixel icon (or its Gym's badge), no emoji: each loads as 16 x 16, is shown at a whole multiple with square pixels, and is never in a tap's way`, ic);
		A(ic.legend >= 3 && ic.legend >= ic.kinds, `[${name}] the legend under the map names each kind beside its icon`, ic);
		A(!ic.legendEmoji && ic.legendFits && /Wild Pokémon/.test(ic.text), `[${name}] and holds no emoji, and fits`, ic);
		// ---- the screens off the map: a pixel icon in each heading and plate, no emoji
		const EM = '[\\u{1F300}-\\u{1FAFF}\\u{2600}-\\u{27BF}\\u{2B00}-\\u{2B54}\\u{2B56}-\\u{2BFF}]';
		// ---- a type's chip carries its sign
		await page.evaluate(() => window.__pokespire.redraw());
		// ---- an item shows its own icon beside its name
		const it = await page.evaluate(async () => { const P = window.__pokespire, v = JSON.parse(JSON.stringify(P.view())); v.team[0].item = 'leftovers'; P.draw(v); const e = document.querySelector('.ps-titem .ps-nicon.ps-item'); const u = e && (/url\("?([^")]+)"?\)/.exec(getComputedStyle(e).backgroundImage) || [])[1]; const img = u && await new Promise((res) => { const i = new Image(); i.onload = () => res([i.naturalWidth, i.naturalHeight]); i.onerror = () => res(null); i.src = u; }); const out = { id: e && e.dataset.item, u, img, w: e && e.offsetWidth, h: e && e.offsetHeight, px: e && getComputedStyle(e).imageRendering, text: document.querySelector('.ps-titem').textContent.trim(), bag: !!document.querySelector('.ps-titem .ps-ui') }; P.redraw(); return out; });
		A(it.id === 'leftovers' && /\/overworld\/item_icons\/leftovers\.png$/.test(it.u || '') && !!it.img && it.img[0] === 24 && it.img[1] === 24 && it.w === 24 && it.h === 24 && it.px === 'pixelated' && it.text === 'Leftovers' && !it.bag, `[${name}] a Pokémon holding Leftovers shows the Leftovers' own icon beside its name (it loads, 24 x 24, square pixels), not the bag`, it);
		// ---- into a fight
		await page.evaluate(() => { const P = window.__pokespire; P.act(P.legal().find((a) => a.t === 'go')); });
		A(await waitFor(() => page.evaluate(() => window.__pokespire.view().phase === 'combat'), 8000), `[${name}] a fight begins`);
		A(await page.evaluate(() => !document.querySelector('.ps-st') && !document.querySelector('.ps-hazards') && !document.querySelector('.ps-mbit') && !document.querySelector('.ps-unit.has-st') && !document.querySelector('.ps-who .ps-face')), `[${name}] a wild fight with no status and no hazard shows none, and no face in its banner`);
		const draw = (edit, arg) => page.evaluate((src, a) => { const P = window.__pokespire; const v = JSON.parse(JSON.stringify(P.view())); new Function('v', 'a', src)(v, a); P.draw(v); return true; }, edit, arg);
		const FOE = `const foe = v.combat.units.find((u) => u.side === 'foe'), me = v.combat.units.find((u) => u.side === 'you');`;

		// a status: worn by the one that has it
		await draw('');
		let n0 = await page.evaluate(() => window.__pokespire.heard().length);
		await draw(FOE + `foe.conds = { burn: 3 };`);
		let st = await page.evaluate(() => { const u = document.querySelector('.ps-unit.side-foe'), mon = u.querySelector('.ps-mon'), s = mon.querySelector('.ps-st'), spr = mon.querySelector('.ps-uspr'); if (!s) return null; const sr = s.getBoundingClientRect(), pr = spr.getBoundingClientRect(), fl = s.querySelector('.st-flame'); return { cls: s.getAttribute('class'), unit: u.className, ds: u.dataset.st, over: sr.left < pr.right && sr.right > pr.left && sr.top < pr.bottom && sr.bottom > pr.top && Math.abs((sr.left + sr.right) / 2 - (pr.left + pr.right) / 2) < 12, flames: s.querySelectorAll('.st-flame').length, moving: fl && getComputedStyle(fl).animationName, pe: getComputedStyle(s).pointerEvents, cast: getComputedStyle(spr).filter, mine: !!document.querySelector('.ps-unit.side-you .ps-st'), plate: u.querySelector('.ps-conds').textContent }; });
		let heard = await page.evaluate((n) => window.__pokespire.heard().slice(n), n0);
		A(!!st && /st-burn/.test(st.cls) && /has-st/.test(st.unit) && /st-burn/.test(st.unit) && st.ds === 'burn' && st.over && st.flames === 3 && st.moving === 'st-flick' && st.pe === 'none' && !/sepia|hue-rotate/.test(st.cast) && !st.mine && /Burn 3/.test(st.plate), `[${name}] a burned Pokémon wears flames at its feet (they flicker) and keeps its own colours; its plate still says "Burn 3"; yours wears nothing`, st);
		A(/fx-status/.test(st.unit) && heard.length === 1 && heard[0][0] === 'status' && Math.abs(heard[0][2] - 0.8 * 0.92) < 0.01, `[${name}] it settles on with a pop and is heard once, at Fire's pitch`, heard);
		await shot('2_burn');
		n0 = await page.evaluate(() => window.__pokespire.heard().length);
		await draw(FOE + `foe.conds = { burn: 2 };`);
		st = await page.evaluate(() => ({ unit: document.querySelector('.ps-unit.side-foe').className, worn: !!document.querySelector('.ps-unit.side-foe .ps-st.st-burn') }));
		heard = await page.evaluate((n) => window.__pokespire.heard().slice(n), n0);
		A(st.worn && !/fx-status/.test(st.unit) && heard.length === 0, `[${name}] the next frame it is still worn, with no second pop or sound`, { st, heard });
		// each status in turn
		const seen = {};
		for (const k of Object.keys(Fx.STATUS)) {
			await draw(FOE + `foe.conds = {}; me.conds = {};`);
			await draw(FOE + `me.conds = { [a]: 2 };`, k);
			seen[k] = await page.evaluate((key) => { const u = document.querySelector('.ps-unit.side-you'), s = u.querySelector('.ps-mon .ps-st.st-' + key); if (!s) return null; const r = s.getBoundingClientRect(), any = [...s.querySelectorAll('*')].concat([s]).some((e) => getComputedStyle(e).animationName !== 'none'); return { w: Math.round(r.width), h: Math.round(r.height), marks: s.querySelectorAll('path, circle').length, any, n: u.querySelectorAll('.ps-st').length, foe: !!document.querySelector('.ps-unit.side-foe .ps-st'), inArena: (() => { const a = document.querySelector('.ps-arena').getBoundingClientRect(); return r.right > a.left && r.left < a.right && r.bottom > a.top && r.top < a.bottom; })() }; }, k);
			if (k === 'freeze' || k === 'sleep' || k === 'confusion') await shot('3_' + k);
		}
		A(Object.values(seen).every((s) => s && s.w >= 60 && s.h >= 20 && s.marks >= 3 && s.any && s.n === 1 && !s.foe && s.inArena), `[${name}] each of the 9 statuses is worn by your Pokémon when it has it: drawn over it, moving, one at a time here`, seen);
		await draw(FOE + `me.conds = {}; foe.conds = { freeze: 1 };`);
		await sleep(700);   // (its entry pop is over)
		await draw(FOE + `me.conds = {}; foe.conds = { freeze: 1 };`);   // (the frame after it settled)
		A(await page.evaluate(() => { const u = document.querySelector('.ps-unit.side-foe'), spr = u.querySelector('.ps-uspr'); return /hue-rotate/.test(getComputedStyle(spr).filter) && getComputedStyle(spr).animationPlayState === 'paused' && !!u.querySelector('.st-freeze'); }), `[${name}] a frozen Pokémon is cast blue inside its ice and stands still`);
		await draw(FOE + `me.conds = { poison: 2, toxic: 1, sleep: 1, paralysis: 1, confusion: 1, weak: 2 };`);
		A(await page.evaluate(() => { const u = document.querySelector('.ps-unit.side-you'); return [...u.querySelectorAll('.ps-st')].map((e) => e.dataset.st).join() === 'sleep,toxic,paralysis' && /st-sleep/.test(u.className) && /Weak 2/.test(u.querySelector('.ps-conds').textContent); }), `[${name}] with many at once 3 are worn (bad poison in poison's place); a weakening stays a word on the plate`);
		await draw(FOE + `me.conds = {}; foe.conds = { burn: 2 }; foe.hp = 0; foe.fainted = true; for (const u of v.combat.units) if (u.intent) u.intent.asleep = true;`);
		A(await page.evaluate(() => !document.querySelector('.ps-unit.side-foe .ps-st') && !/has-st/.test(document.querySelector('.ps-unit.side-foe').className)), `[${name}] a fainted Pokémon wears nothing`);

		// one move is not like another
		await draw('');
		await draw(FOE + `foe.hp -= 6; me.energy -= 1; v.combat.log.push(me.name + ' plays Vine Whip.');`);
		const vw = await page.evaluate(() => { const u = document.querySelector('.ps-unit.side-foe'), bits = [...u.querySelectorAll('.ps-mbit')], fx = u.querySelector('.ps-mfx'); const sp = u.querySelector('.ps-mon').getBoundingClientRect(); return { n: bits.length, cls: bits.map((b) => b.getAttribute('class')).join(' '), anim: bits[0] && getComputedStyle(bits[0]).animationName, pe: bits[0] && getComputedStyle(bits[0]).pointerEvents, ways: new Set(bits.map((b) => b.style.getPropertyValue('--dx') + ',' + b.style.getPropertyValue('--dy'))).size, from: bits[0] && (() => { const r = bits[0].getBoundingClientRect(); return r.left + r.width / 2 > sp.left && r.left + r.width / 2 < sp.right; })(), fx: fx.getAttribute('class'), scale: getComputedStyle(fx).scale, mine: document.querySelectorAll('.ps-unit.side-you .ps-mbit').length }; });
		const wantSz = Fx.sizeOf(powerOf(vineWhip));
		A(vw.n === 6 && /b-Grass/.test(vw.cls) && !/b-Fire/.test(vw.cls) && vw.anim === 'mf-bit' && vw.pe === 'none' && vw.ways === 6 && vw.from && vw.mine === 0, `[${name}] Vine Whip throws 6 leaves off the enemy it hits, each its own way, never in a tap's way`, vw);
		A(new RegExp('sz-' + wantSz + '\\b').test(vw.fx) && vw.scale === ({ 1: 'none', 2: '1.15', 3: '1.35' })[wantSz], `[${name}] and is drawn at its power's size (size ${wantSz} of 3)`, { fx: vw.fx, scale: vw.scale });
		await shot('4_vinewhip');

		// the hazards on a side's floor
		await draw('');
		n0 = await page.evaluate(() => window.__pokespire.heard().length);
		await draw(`v.combat.field.hazards = { you: {}, foe: { spikes: 2, stealthrock: 1 } };`);
		const hz = await page.evaluate(() => { const f = document.querySelector('.ps-side.foes'), y = document.querySelector('.ps-side.yours'), box = f.querySelector('.ps-hazards'); if (!box) return null; const br = box.getBoundingClientRect(), fr = f.getBoundingClientRect(), ar = document.querySelector('.ps-arena').getBoundingClientRect(), nm = box.querySelector('.ps-hzname'), nr = nm.getBoundingClientRect(); return { spikes: box.querySelectorAll('.hz-spikes path').length, rocks: box.querySelectorAll('.hz-stealthrock path').length, name: nm.textContent, foot: Math.abs(br.bottom - fr.bottom) <= 6 && br.width >= fr.width - 4, pe: getComputedStyle(box).pointerEvents, bob: getComputedStyle(box.querySelector('.hz-rock')).animationName, mine: !!y.querySelector('.ps-hazards'), units: f.querySelectorAll('.ps-unit').length, last: f.lastElementChild === box, nameIn: nr.left >= ar.left - 1 && nr.right <= ar.right + 1 && nr.bottom <= ar.bottom + 1 && nr.width > 20 }; });
		heard = await page.evaluate((n) => window.__pokespire.heard().slice(n).map((x) => x[0]), n0);
		A(!!hz && hz.spikes === 8 && hz.rocks === 5 && hz.name === 'Spikes ×2 · Stealth Rock' && hz.foot && hz.pe === 'none' && hz.bob === 'hz-bob' && !hz.mine && hz.last && hz.nameIn, `[${name}] 2 layers of Spikes and Stealth Rock on the enemy's side: 8 spikes at its feet, stones hanging over them, a plate that names them; your side's floor is clear`, hz);
		A(heard.join() === 'hazard', `[${name}] a hazard being laid is heard once`, heard);
		await shot('5_hazards');
		n0 = await page.evaluate(() => window.__pokespire.heard().length);
		await draw(`v.combat.field.hazards = { you: { toxicspikes: 1, stickyweb: 1 }, foe: { spikes: 2, stealthrock: 1 } };`);
		const hz2 = await page.evaluate(() => { const y = document.querySelector('.ps-side.yours .ps-hazards'); return y && { name: y.querySelector('.ps-hzname').textContent, both: document.querySelectorAll('.ps-hazards').length, tap: (() => { const b = document.querySelector('.b-end'); const r = b.getBoundingClientRect(); const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return e === b || b.contains(e); })() }; });
		A(!!hz2 && hz2.name === 'Toxic Spikes ×1 · Sticky Web' && hz2.both === 2 && hz2.tap, `[${name}] Toxic Spikes and a Sticky Web on your side are drawn at your feet too, and End turn can still be pressed`, hz2);
		await shot('5_hazards_both');
		await draw(`v.combat.field.hazards = { you: {}, foe: {} };`);
		heard = await page.evaluate((n) => window.__pokespire.heard().slice(n).map((x) => x[0]), n0);
		A(await page.evaluate(() => !document.querySelector('.ps-hazards')) && heard.filter((k) => k === 'hazard').length === 1, `[${name}] cleared away, the floor is bare again (and clearing makes no hazard sound)`, heard);

		// a type's chip in a fight carries the type's sign, and the plate still holds its chips
		const tc = await page.evaluate(async () => { const chips = [...document.querySelectorAll('.ps-unit .ps-utypes .ps-type')], out = { n: chips.length, bare: 0, bad: 0, wide: 0, loaded: 0, types: new Set() }; for (const c of chips) { const i = c.querySelector('.ps-ticon'); if (!i) { out.bare++; continue; } out.types.add(i.dataset.type); if (i.offsetWidth !== 16 || i.offsetHeight !== 16 || getComputedStyle(i).imageRendering !== 'pixelated' || c.textContent !== i.dataset.type) out.bad++; const pl = c.closest('.ps-plate').getBoundingClientRect(), r = c.getBoundingClientRect(); if (r.left < pl.left - 1 || r.right > pl.right + 1) out.wide++; } for (const t of out.types) { if (await new Promise((res) => { const im = new Image(); im.onload = () => res(im.naturalWidth === 16 && im.naturalHeight === 16); im.onerror = () => res(false); im.src = '/pokespire/icons/type_' + t.toLowerCase() + '.png'; })) out.loaded++; } return { n: out.n, bare: out.bare, bad: out.bad, wide: out.wide, loaded: out.loaded, types: [...out.types] }; });
		A(tc.n >= 2 && tc.bare === 0 && tc.bad === 0 && tc.wide === 0 && tc.loaded === tc.types.length && tc.types.length >= 1, `[${name}] in a fight every type chip carries its type's sign (it loads, 16 x 16, square pixels) beside the type's name, inside its plate`, tc);
		// a trainer's fight: their face in the banner
		await draw(`v.fight.who = 'Gym Leader Brock (Rock)';`);
		const who = await page.evaluate(() => { const w = document.querySelector('.ps-arena .ps-who'), f = w.querySelector('.ps-face'), ar = document.querySelector('.ps-arena').getBoundingClientRect(), wr = w.getBoundingClientRect(); return { text: w.textContent, face: f && f.getAttribute('aria-label'), file: f && f.style.backgroundImage, fits: wr.left >= ar.left && wr.right <= ar.right, h: f && f.offsetHeight }; });
		A(who.text === 'Gym Leader Brock (Rock)' && who.face === 'Brock' && /brock\.png/.test(who.file) && who.fits && who.h >= 24, `[${name}] in Brock's Gym the banner shows his face beside his name, and still fits`, who);
		await shot('6_gym');
		// the newer regions: each trainer's own figure, drawn for Pokespire
		await draw(`v.campaign = 'kalos'; v.fight.who = 'Gym Leader Viola (Bug)';`);
		const own = await page.evaluate(async () => { const w = document.querySelector('.ps-arena .ps-who'), f = w.querySelector('.ps-face'); if (!f) return null; const u = (/url\("?([^")]+)"?\)/.exec(getComputedStyle(f).backgroundImage) || [])[1]; const img = await new Promise((res) => { const i = new Image(); i.onload = () => res([i.naturalWidth, i.naturalHeight]); i.onerror = () => res(null); i.src = u; }); const ar = document.querySelector('.ps-arena').getBoundingClientRect(), wr = w.getBoundingClientRect(); return { label: f.getAttribute('aria-label'), cls: f.className, file: u, img, tall: f.offsetHeight === 2 * f.offsetWidth && f.offsetHeight >= 24, fits: wr.left >= ar.left && wr.right <= ar.right, text: w.textContent }; });
		A(!!own && own.label === 'Viola' && !/ps-standin|ps-ace/.test(own.cls) && /\/pokespire\/(faces|frames)\/kalos_viola\.png$/.test(own.file) && !!own.img && (own.img[0] === 16 || own.img[0] === 48) && own.img[1] === 32 && own.tall && own.fits && own.text === 'Gym Leader Viola (Bug)', `[${name}] in Kalos, Viola's banner shows her own figure (it loads: 16 x 32 frames) and still fits`, own);
		await draw(`v.campaign = 'unova'; v.fight.who = 'Gym Leader Elesa (Electric)';`);
		A(await page.evaluate(() => { const f = document.querySelector('.ps-arena .ps-who .ps-face'); return !!f && f.getAttribute('aria-label') === 'Elesa' && /unova_elesa\.png/.test(f.style.backgroundImage) && !/ps-standin|ps-ace/.test(f.className); }), `[${name}] in Unova, Elesa's banner shows her own figure`);
		await shot('6_standin');
		await draw(`v.fight.who = 'Gym Leader Zed (Rock)';`);
		A(await page.evaluate(() => !document.querySelector('.ps-who .ps-face') && document.querySelector('.ps-arena .ps-who').textContent === 'Gym Leader Zed (Rock)'), `[${name}] a leader the game has no sprite of has a banner with no face`);

		// "reduce motion": a status is worn still, no bits fly
		await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
		await draw('');
		await draw(FOE + `foe.conds = { burn: 2 }; foe.hp -= 6; me.energy -= 1; v.combat.log.push(me.name + ' plays Vine Whip.'); v.combat.field.hazards = { you: {}, foe: { stealthrock: 1 } };`);
		A(await page.evaluate(() => { const s = document.querySelector('.ps-unit.side-foe .ps-st'), b = document.querySelector('.ps-mbit'), rk = document.querySelector('.hz-rock'); return !!s && [s, ...s.querySelectorAll('*')].every((e) => getComputedStyle(e).animationName === 'none') && (!b || getComputedStyle(b).display === 'none') && getComputedStyle(rk).animationName === 'none' && s.querySelectorAll('.st-flame').length === 3; }), `[${name}] with "reduce motion" the flames are still worn but nothing flickers, flies or bobs`);
		await page.emulateMediaFeatures([]);

		// the campaign won: its last words
		await draw(`v.phase = 'won'; v.combat = null; v.fight = null; v.act = 8; v.badges = 9;`);
		const end = await page.evaluate(() => { const s = document.querySelector('.ps-story'); return s && { title: s.querySelector('.ps-storytitle').textContent, text: s.textContent, fits: s.getBoundingClientRect().right <= innerWidth && s.getBoundingClientRect().left >= 0 && document.documentElement.scrollWidth <= innerWidth + 1 }; });
		A(!!end && end.title === 'Champion of Kanto' && end.text.includes(St.TALE.kanto.end) && end.fits, `[${name}] a campaign won ends with its last words`, end);
		await shot('7_won');
		await page.evaluate(() => window.__pokespire.redraw());
		A(errors.length === 0, `[${name}] no page errors`, errors.slice(0, 3));
		await page.close();
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
await browser.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
