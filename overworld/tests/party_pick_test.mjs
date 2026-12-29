// party_pick_test.mjs — "WHICH POKeMON?": the picker for everyone in the three regions who asks you to choose one of
// your team (ow_partypick.js), and what each of them then does with the one you chose.
//
// Before 2026-12-28 only the Battle Frontier asked. `ChoosePartyMon` answered "nobody", or the first one, everywhere else:
// the move reminders took a HEART SCALE's worth of talk and taught nothing, the FUCHSIA deleter forgot nothing, the
// LAVENDER name rater rated nothing, DAISY and the GOLDENROD brothers groomed nobody, and a gift POKeMON's nickname was
// asked for and never typed. Each is PLAYED here, from its own map's script, by key.
//
//   node overworld/tests/party_pick_test.mjs        (SHOTS=<dir> keeps pictures, ONLY=<word> plays one part)
import fs from 'fs';
import path from 'path';
import http from 'http';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || [
	'C:/Program Files/Google/Chrome/Application/chrome.exe',
	'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
	'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
].find(p => fs.existsSync(p));
const PORT = 9279;
const STATE = { username: 'partypick', friendCode: 'PICKR1', decks: [], collection: {}, packs: 0, packInbox: 0, stats: { runs: 0, wins: 0 } };
const mon = (id, name, extra = {}) => ({
	speciesId: id, name, level: 40, gender: 'M', friend: 70, types: ['Normal'], personality: 12345,
	ivs: { hp: 15, atk: 15, def: 15, spa: 15, spd: 15, spe: 15 },
	stats: { hp: 120, atk: 60, def: 60, spa: 60, spd: 60, spe: 60 }, maxHP: 120, curHP: 120,
	exp: 64000, moves: [{ id: 'tackle', name: 'Tackle', pp: 35, maxPp: 35 }], num: 19, sprite: `s${(extra.num || 19) * 32}.png`, ...extra,
});
const mv = (id, name) => ({ id, name, pp: 20, maxPp: 20 });
const TEAM = () => [mon('rattata', 'RATTATA', { moves: [mv('tackle', 'Tackle')] }), mon('clefairy', 'CLEFAIRY', { num: 35, moves: [mv('pound', 'Pound'), mv('growl', 'Growl')] }), mon('spearow', 'SPEAROW', { num: 21, nickname: 'KENYA', otName: 'RANDY', otId: 1001 }), mon('togepi', 'EGG', { isEgg: true, num: 175 })];
const BASE_FLAGS = { intro_done: true, story_seeded: true, intro_started: true, intro_greeted: true };
const SHOTS = process.env.SHOTS || '';
const sleep = ms => new Promise(r => setTimeout(r, ms));
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };

const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') {
		let raw = ''; for await (const c of req) raw += c;
		res.writeHead(200, { 'content-type': 'application/json' });
		let b = {}; try { b = JSON.parse(raw || '{}'); } catch (e) {}
		if (b.action === 'ow-load') return res.end(JSON.stringify({ ow: null }));
		if (b.action === 'ow-save') return res.end(JSON.stringify({ ok: true }));
		return res.end(JSON.stringify({ ok: true, state: STATE, friends: [], challenges: [] }));
	}
	fs.readFile(path.join(ROOT, u), (e, d) => {
		if (e) { res.writeHead(404); res.end('nf'); return; }
		const t = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png' }[path.extname(u)] || 'application/octet-stream';
		res.writeHead(200, { 'content-type': t }); res.end(d);
	});
});
await new Promise(r => server.listen(PORT, r));

let browser;
try {
	browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 240000, args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
	const page = await browser.newPage();
	await page.setViewport({ width: 960, height: 640 });
	const errors = []; page.on('pageerror', e => errors.push(String(e.message)));
	await page.evaluateOnNewDocument(() => {
		const at = sessionStorage.getItem('at');
		if (at) { const o = Date.prototype.getHours, [d, h] = JSON.parse(at); Date.prototype.getDay = () => d; Date.prototype.getHours = function () { return h ?? o.call(this); }; }
		const s = sessionStorage.getItem('stage');
		if (!s) return;
		sessionStorage.removeItem('stage');
		localStorage.clear();
		for (const [k, v] of Object.entries(JSON.parse(s))) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
	});
	const W = (f, ...a) => page.evaluate(f, ...a);
	const shoot = async name => { if (!SHOTS) return; fs.mkdirSync(SHOTS, { recursive: true }); await sleep(250); await page.screenshot({ path: path.join(SHOTS, name + '.png') }); };
	/** Stand in `map` with this story, bag and team. */
	const scene = async (map, { region = 'KANTO', flags = {}, vars = {}, bag = { pokeball: 5 }, party = TEAM(), money = 5000, day = 1, hour = 12, box = [] } = {}) => {
		const stage = {
			magepunk_mp_token_v1: 't', magepunk_mp_state_v1: STATE, magepunk_region: region, magepunk_name: 'KRIS',
			magepunk_party_v1: party, magepunk_bag_v1: bag, magepunk_money: String(money), magepunk_story: { flags: { ...BASE_FLAGS, ...flags }, vars },
			magepunk_settings: { textSpeed: 'instant', battleAnim: 'off' },
		};
		await page.goto(`http://localhost:${PORT}/overworld/tests/none.html`, { waitUntil: 'domcontentloaded' }).catch(() => {});
		await W((s, at) => { sessionStorage.setItem('stage', s); sessionStorage.setItem('at', at); }, JSON.stringify(stage), JSON.stringify([day, hour]));
		await page.goto(`http://localhost:${PORT}/overworld/index.html?map=${map}`, { waitUntil: 'domcontentloaded' });
		for (let i = 0; i < 300 && !(await W(m => !!(window.__ow?.battle?.data && window.__ow.world.current?.name === m), map).catch(() => false)); i++) await sleep(100);
		await sleep(900);
		if (box.length) await W(async box => { (await import('/overworld/ow_menukeys.js')).setBox(box); }, box);
	};
	const look = () => W(async () => {
		const O = window.__ow, c = (await import('/overworld/choice.js')).choiceMenu, P = O.partyPick, f = O.fade || {};
		return { by: O.gateReport().blockedBy || (f.alpha > 0.01 ? 'fade' : null), pick: P.open ? { list: P.list, title: P.title, notes: P.notes.slice(), idx: P.idx } : null,
			menu: c.open ? { list: c.list, options: c.options.slice() } : null, osk: document.querySelector('#osk input')?.value ?? null, says: O.dialog.blocking ? (O.dialog.pages || []).flat().join(' ') : '' };
	});
	const press = async k => { await page.keyboard.press(k); await sleep(110); };
	/** Run a script as pressing Z on its person would. `pick` (slot, or 'x') answers the picker, `menu` a list, `name` the keyboard; */
	const play = async (label, { pick = [], menu = [], name = [], shot = null } = {}) => {
		const seen = { picks: [], menus: [], names: [], says: [] }; let idle = 0;
		pick = [...pick]; menu = [...menu]; name = [...name];
		await W(l => { window.__ow.runScriptLabel(l, null); }, label);
		const pickFrom = async (at, want) => { if (want === 'x' || want == null) return press('x'); for (let k = at; k < want; k++) await press('ArrowDown'); await press('z'); };
		for (let i = 0; i < 140; i++) {
			const v = await look();
			if (v.osk != null) {
				seen.names.push(v.osk); if (shot) await shoot(shot + '_name');
				const n = name.shift();
				if (n == null) await page.keyboard.press('Escape');
				else { await W(() => document.querySelector('#osk input').select()); await page.keyboard.type(n); await page.keyboard.press('Enter'); }
				await sleep(200); continue;
			}
			if (v.pick) { seen.picks.push(v.pick); if (shot) await shoot(shot + seen.picks.length); await pickFrom(v.pick.idx, pick.shift()); continue; }
			if (v.menu) { seen.menus.push(v.menu); if (shot) await shoot(shot + '_menu' + seen.menus.length); await pickFrom(0, menu.shift()); continue; }
			if (!v.by) { if (++idle > 6) break; await sleep(80); continue; } idle = 0;
			if (v.says && seen.says.at(-1) !== v.says) seen.says.push(v.says);
			if (v.says) await press('z'); else await sleep(80);
		}
		return seen;
	};
	const party = () => W(() => JSON.parse(localStorage.getItem('magepunk_party_v1') || '[]'));
	const bag = () => W(() => JSON.parse(localStorage.getItem('magepunk_bag_v1') || '{}'));
	const money = () => W(async () => (await import('/overworld/bag.js')).getPurse().money);
	const flag = f => W(async f => !!(await import('/overworld/events.js')).getFlag(f), f);
	const getv = v => W(async v => (await import('/overworld/events.js')).getVar(v), v);
	const said = (r, re) => r.says.some(t => re.test(t));
	const tail = r => ({ says: r.says.slice(-3), picks: r.picks, menus: r.menus, names: r.names });
	const block = async (what, fn) => { if (process.env.ONLY && !what.includes(process.env.ONLY)) return; try { await fn(); } catch (e) { A(false, what + ': ran to its end', e.message); } };

	// ===== the picker itself =====
	await block('picker', async () => {
		await scene('FuchsiaCity_House3');
		await W(() => { window.__ow.runScriptLabel('FuchsiaCity_House3_EventScript_ChooseMonForMoveDeleter', null); });
		for (let i = 0; i < 60 && !(await look()).pick; i++) await press('z');
		await sleep(250);
		let v = await look();
		A(v.pick && v.pick.idx === 0, 'the picker opens over the paused script', v);
		await press('ArrowUp'); v = await look();
		A(v.pick?.idx === 3, 'Up from the top is the last one', v.pick);
		await press('ArrowDown'); await press('ArrowDown'); v = await look();
		A(v.pick?.idx === 1, 'Down goes round to the top and on', v.pick);
		await shoot('picker');
		// touch: a tap on a row chooses it
		const tapAt = id => W(async id => {
			const { S } = await import('/overworld/ow_state.js'), b = S.menuUi.find(x => x.id === id), c = [...document.querySelectorAll('canvas')].sort((a, z) => z.width * z.height - a.width * a.height)[0], r = c.getBoundingClientRect();
			return b ? [r.x + (b.x + b.w / 2) * r.width / c.width, r.y + (b.y + b.h / 2) * r.height / c.height] : null;
		}, id);
		const row = await tapAt('pp:1'), close = await tapAt('close');
		A(row && close, 'it has a row for each of the team and a CLOSE', { row, close });
		await page.mouse.click(...row); await sleep(250); v = await look();
		A(!v.pick && await getv('VAR_0x8004') === 1, 'a tap on a row chooses that one', v);
		await W(() => { window.__ow.runScriptLabel('FuchsiaCity_House3_EventScript_ChooseMonForMoveDeleter', null); }).catch(() => {});
	});

	// ===== KANTO + the SEVII ISLANDS =====
	await block('deleter', async () => {
		await scene('FuchsiaCity_House3');
		const S0 = 'FuchsiaCity_House3_EventScript_MoveDeleter';
		let r = await play(S0, { pick: [1], menu: [0], shot: 'deleter' });
		A(r.picks.length === 1 && r.menus[0]?.options.join() === 'Pound,Growl,CANCEL', 'FUCHSIA: the move deleter asks which one, then which move', tail(r));
		A((await party())[1].moves.map(m => m.id).join() === 'growl' && said(r, /CLEFAIRY.*Pound/i), 'FUCHSIA: ...and POUND is forgotten', [tail(r), (await party())[1].moves]);
		r = await play(S0, { pick: [1] });
		A((await party())[1].moves.length === 1 && !r.menus.length, 'FUCHSIA: the only move is not forgotten', tail(r));
		r = await play(S0, { pick: [3] });
		A(said(r, /EGG/), 'FUCHSIA: an EGG knows no moves', tail(r));
		r = await play(S0, { pick: ['x'] });
		A(r.picks.length === 1 && r.says.length >= 2, 'FUCHSIA: X backs out, and he says goodbye', tail(r));
	});
	await block('rater', async () => {
		await scene('LavenderTown_House2');
		const S0 = 'LavenderTown_House2_EventScript_NameRater';
		let r = await play(S0, { pick: [1], name: ['MOONY'], shot: 'rater' });
		A(r.names[0] === 'CLEFAIRY' && said(r, /MOONY/) && (await party())[1].name === 'MOONY', 'LAVENDER: the name rater hears the new name, and it is written down', [tail(r), (await party())[1].name]);
		r = await play(S0, { pick: [1], name: ['MOONY'] });
		A(r.names.length === 1 && said(r, /MOONY/), 'LAVENDER: the same name again is remarked on', tail(r));
		r = await play(S0, { pick: [2] });
		A(!r.names.length && said(r, /KENYA/), 'LAVENDER: another trainer\'s KENYA keeps her name', tail(r));
		r = await play(S0, { pick: [3] });
		A(!r.names.length && said(r, /EGG/), 'LAVENDER: an EGG has none', tail(r));
	});
	await block('daisy', async () => {
		await scene('PalletTown_RivalsHouse', { flags: { FLAG_SYS_GAME_CLEAR: true }, vars: { VAR_MASSAGE_COOLDOWN_STEP_COUNTER: 500, VAR_MAP_SCENE_PALLET_TOWN_RIVALS_HOUSE: 2 } });
		const S0 = 'PalletTown_RivalsHouse_EventScript_Daisy';
		const r = await play(S0, { pick: [1], shot: 'daisy' });
		A(r.picks.length === 1 && (await party())[1].friend === 73 && await getv('VAR_MASSAGE_COOLDOWN_STEP_COUNTER') === 0, 'PALLET: DAISY grooms the one you chose, and starts to count your steps', [tail(r), (await party())[1].friend]);
		A(!r.says.some(t => /[{}]/.test(t)), 'PALLET: her words have no codes in them', r.says);
		const r2 = await play(S0);
		A(!r2.picks.length, 'PALLET: not again until you have walked', tail(r2));
		await W(async () => { const { massageStep } = await import('/overworld/ow_partypick.js'); for (let i = 0; i < 505; i++) massageStep(); });
		A(await getv('VAR_MASSAGE_COOLDOWN_STEP_COUNTER') === 500, 'PALLET: 500 steps later she is ready', await getv('VAR_MASSAGE_COOLDOWN_STEP_COUNTER'));
	});
	await block('mushrooms', async () => {
		const S0 = 'TwoIsland_House_EventScript_MoveManiac';
		await scene('TwoIsland_House', { bag: { tinymushroom: 1 } });
		let r = await play(S0);
		A(!r.picks.length, 'TWO ISLAND: one TINYMUSHROOM is not the price', tail(r));
		await scene('TwoIsland_House', { bag: { tinymushroom: 2, bigmushroom: 1 } });
		r = await play(S0, { pick: [1], menu: [0, 1], shot: 'maniac' });
		const b = await bag(), p = (await party())[1];
		A(r.picks[0]?.notes[1] === 'ABLE' && r.picks[0].notes[3] === '' && p.moves.length === 3, 'TWO ISLAND: he teaches CLEFAIRY a move it had forgotten', [tail(r), p.moves]);
		A(r.menus.length === 2 && !b.bigmushroom && b.tinymushroom === 2, 'TWO ISLAND: ...for the BIG MUSHROOM you chose to give', [r.menus, b]);
	});
	await block('magikarp', async () => {
		const SZ = await (async () => { await scene('Route12_FishingHouse'); return W(async m => { const { monSize } = await import('/overworld/ow_partypick.js'); const l = []; for (let p = 1; p < 400; p++) l.push([monSize({ ...m, personality: p }), p]); return l.sort((a, b) => a[0] - b[0]); }, mon('magikarp', 'MAGIKARP')); })();
		const [small, big] = [SZ[0], SZ.at(-1)], fish = p => mon('magikarp', 'MAGIKARP', { num: 129, personality: p });
		A(small[0] < 354 && big[0] > 354 && SZ[0][0] >= 106 && SZ.at(-1)[0] <= 603, 'no two MAGIKARP are one size: between 0.3 and 1.7 of the usual', [small, big]);
		await scene('Route12_FishingHouse', { flags: { FLAG_GOT_SUPER_ROD: true, FLAG_GOT_RECORD_SETTING_MAGIKARP: true }, party: [mon('rattata', 'RATTATA'), fish(small[1]), fish(big[1])] });
		const S0 = 'Route12_FishingHouse_EventScript_FishingGuruBrother', inch = t => (t / 10).toFixed(1);
		let r = await play(S0, { pick: [0] });
		A(r.picks.length === 1 && !(await bag()).netball, 'ROUTE 12: a RATTATA is no MAGIKARP', tail(r));
		r = await play(S0, { pick: [1] });
		A(said(r, new RegExp(inch(small[0]).replace('.', '\\.'))) && !(await bag()).netball, 'ROUTE 12: a small one does not measure up', tail(r));
		r = await play(S0, { pick: [2] });
		A(said(r, new RegExp(inch(big[0]).replace('.', '\\.'))) && (await bag()).netball === 1, 'ROUTE 12: a record is worth a NET BALL', [tail(r), await bag()]);
		r = await play('Route12_FishingHouse_EventScript_MagikarpRecordSign');
		A(said(r, new RegExp(inch(big[0]).replace('.', '\\.'))), 'ROUTE 12: ...and is on the chart', tail(r));
		r = await play(S0, { pick: [2] });
		A((await bag()).netball === 1 && r.says.length >= 2, 'ROUTE 12: the same one again only ties it', tail(r));
	});
	await block('heracross', async () => {
		await scene('SixIsland_WaterPath_House1', { party: [mon('heracross', 'HERACROSS', { num: 214 }), mon('rattata', 'RATTATA')] });
		let r = await play('SixIsland_WaterPath_House1_EventScript_Beauty', { pick: [0] });
		A(r.picks.length === 1 && (await bag()).nestball === 1, 'SIX ISLAND: the first HERACROSS she measures earns a NEST BALL', [tail(r), await bag()]);
		await scene('SixIsland_WaterPath_House1');
		r = await play('SixIsland_WaterPath_House1_EventScript_Beauty');
		A(!r.picks.length, 'SIX ISLAND: without one she does not ask', tail(r));
	});
	await block('gift', async () => {
		await scene('SaffronCity_Dojo');
		let r = await play('SaffronCity_Dojo_EventScript_HitmonleeBall', { name: ['KICKS'] });
		let p = await party();
		A(r.names.length === 1 && p.at(-1).speciesId === 'hitmonlee' && p.at(-1).name === 'KICKS', 'SAFFRON: the HITMONLEE you are given takes the name you type', [tail(r), p.at(-1).name]);
		await scene('MossdeepCity_StevensHouse', { region: 'HOENN', party: [...TEAM(), mon('rattata', 'E'), mon('rattata', 'F')], box: [mon('rattata', 'OLD')] });
		r = await play('MossdeepCity_StevensHouse_EventScript_BeldumPokeball', { name: ['CLANK'] });
		const box = await W(async () => (await import('/overworld/ow_menukeys.js')).getBox());
		A(r.names.length === 1 && box.length === 2 && box[1].speciesId === 'beldum' && box[1].name === 'CLANK' && box[0].name === 'OLD', 'MOSSDEEP: with a full team, the BELDUM in the PC is the one named', [tail(r), box.map(m => m.name)]);
		p = await party();
		A(p.length === 6 && p[0].name === 'RATTATA', 'MOSSDEEP: ...and nobody in the team is', p.map(m => m.name));
	});

	// ===== HOENN =====
	await block('fallarbor', async () => {
		const S0 = 'FallarborTown_MoveRelearnersHouse_EventScript_MoveRelearner';
		const four = ['pound', 'growl', 'tackle', 'cut'].map(id => mv(id, id));
		await scene('FallarborTown_MoveRelearnersHouse', { region: 'HOENN', bag: { heartscale: 2 }, party: [mon('clefairy', 'CLEFAIRY', { num: 35, moves: four }), ...TEAM()] });
		let r = await play(S0, { pick: ['x'] });
		A(r.picks.length === 1 && (await bag()).heartscale === 2, 'FALLARBOR: X at the picker keeps the HEART SCALE', tail(r));
		r = await play(S0, { pick: [0, 'x'], menu: ['x'] });
		A(r.picks.length === 2 && (await bag()).heartscale === 2, 'FALLARBOR: X at the moves goes back to the picker', tail(r));
		r = await play(S0, { pick: [0], menu: [0, 3, 0], shot: 'fallarbor' });
		const p = (await party())[0];
		A(p.moves.length === 4 && p.moves.some(m => !['pound', 'growl', 'tackle', 'cut'].includes(m.id)) && (await bag()).heartscale === 1, 'FALLARBOR: a full moveset forgets one, learns one, and pays one HEART SCALE', [tail(r), p.moves.map(m => m.id), await bag()]);
	});
	await block('sootopolis', async () => {
		await scene('SootopolisCity_LotadAndSeedotHouse', { region: 'HOENN', party: [mon('rattata', 'R')] });
		const big = await W(async m => { const { monSize } = await import('/overworld/ow_partypick.js'); let b = [0, 0]; for (let p = 1; p < 300; p++) { const z = monSize({ ...m, personality: p }); if (z > b[0]) b = [z, p]; } return b; }, mon('lotad', 'LOTAD'));
		await scene('SootopolisCity_LotadAndSeedotHouse', { region: 'HOENN', party: [mon('rattata', 'R'), mon('lotad', 'LOTAD', { num: 270, personality: big[1] })] });
		const H = 'SootopolisCity_LotadAndSeedotHouse_EventScript_';
		let r = await play(H + 'SeedotBrother', { pick: [1] });
		A(r.picks.length === 1 && !(await bag()).elixir, 'SOOTOPOLIS: a LOTAD is no SEEDOT', tail(r));
		r = await play(H + 'LotadSizeRecord');
		A(said(r, /MARCO/) && !r.says.some(t => /[{}]/.test(t)), 'SOOTOPOLIS: the sign names who holds the record', tail(r));
		r = await play(H + 'LotadBrother', { pick: [1] });
		A((await bag()).elixir === 1 && said(r, new RegExp((big[0] / 10).toFixed(1).replace('.', '\\.'))), 'SOOTOPOLIS: the biggest LOTAD yet earns an ELIXIR', [tail(r), await bag()]);
		r = await play(H + 'LotadSizeRecord');
		A(said(r, /KRIS/), 'SOOTOPOLIS: ...and your name is on the sign', tail(r));
	});

	// ===== JOHTO =====
	await block('haircut', async () => {
		await scene('GoldenrodUnderground', { region: 'JOHTO', day: 2 });
		let r = await play('OlderHaircutBrotherScript', { pick: ['x'] });
		A(r.picks.length === 1 && await money() === 5000, 'GOLDENROD: no haircut chosen, no money taken', [tail(r), await money()]);
		r = await play('OlderHaircutBrotherScript', { pick: [1], shot: 'haircut' });
		A(await money() === 4500 && (await party())[1].friend > 70 && said(r, /CLEFAIRY looks/), 'GOLDENROD: the older brother cuts CLEFAIRY\'s hair for 500', [tail(r), await money(), (await party())[1].friend]);
		r = await play('OlderHaircutBrotherScript');
		A(!r.picks.length && await money() === 4500, 'GOLDENROD: one a day', tail(r));
		await scene('GoldenrodUnderground', { region: 'JOHTO', day: 3 });
		r = await play('YoungerHaircutBrotherScript', { pick: [2] });
		A(await money() === 4700 && (await party())[2].friend > 70 && said(r, /KENYA looks/), 'GOLDENROD: the younger one cuts KENYA\'s for 300', [tail(r), await money()]);
	});
	await block('blues', async () => {
		await scene('JohKantoBluesHouse', { region: 'JOHKANTO', hour: 15 });
		const r = await play('DaisyScript', { pick: [1] });
		A(r.picks.length === 1 && (await party())[1].friend === 73 && said(r, /CLEFAIRY looks/), 'PALLET, three years on: DAISY at three o\'clock grooms the one you chose', tail(r));
		const r2 = await play('DaisyScript');
		A(!r2.picks.length, 'PALLET, three years on: once a day', tail(r2));
	});
	await block('grandpa', async () => {
		await scene('JohKantoBillsHouse', { region: 'JOHKANTO', flags: { EVENT_MET_BILLS_GRANDPA: true }, party: [mon('rattata', 'RATTATA'), mon('lickitung', 'LICKY', { num: 108 })] });
		let r = await play('BillsGrandpa', { pick: [0] });
		A(r.picks.length === 1 && !(await bag()).everstone && !await flag('EVENT_SHOWED_LICKITUNG_TO_BILLS_GRANDPA'), 'CERULEAN CAPE: BILL\'s grandfather knows a RATTATA is not what he asked for', tail(r));
		r = await play('BillsGrandpa', { pick: [1] });
		A((await bag()).everstone === 1 && said(r, /LICKITUNG/), 'CERULEAN CAPE: shown a LICKITUNG, he gives an EVERSTONE', [tail(r), await bag()]);
	});
	await block('lake', async () => {
		await scene('LakeOfRageMagikarpHouse', { region: 'JOHTO' });
		const big = await W(async m => { const { monSize } = await import('/overworld/ow_partypick.js'); let b = [0, 0], s = [9999, 0]; for (let p = 1; p < 400; p++) { const z = monSize({ ...m, personality: p }); if (z > b[0]) b = [z, p]; if (z < s[0]) s = [z, p]; } return { b, s }; }, mon('magikarp', 'MAGIKARP'));
		await scene('LakeOfRageMagikarpHouse', { region: 'JOHTO', flags: { EVENT_LAKE_OF_RAGE_ASKED_FOR_MAGIKARP: true }, party: [mon('rattata', 'R'), mon('magikarp', 'TINY', { num: 129, personality: big.s[1] }), mon('magikarp', 'HUGE', { num: 129, personality: big.b[1] })] });
		let r = await play('MagikarpLengthRaterScript', { pick: [1] });
		A(said(r, /TINY|MAGIKARP is \d feet \d+ inches/) && !(await bag()).elixir, 'LAKE OF RAGE: a small one is measured in feet and inches, and not rewarded', tail(r));
		r = await play('MagikarpLengthRaterScript', { pick: [2] });
		A((await bag()).elixir === 1 || (await bag()).elixer === 1, 'LAKE OF RAGE: the longest yet earns the ELIXER', [tail(r), await bag()]);
	});
	await block('seer', async () => {
		await scene('PokeSeersHouse', { region: 'JOHTO' });
		let r = await play('SeerScript', { pick: [2], shot: 'seer' });
		A(said(r, /KENYA/) && said(r, /RANDY/) && said(r, /level 40/), 'CIANWOOD: the seer tells whose KENYA was', tail(r));
		r = await play('SeerScript', { pick: ['x'] });
		A(said(r, /rather not know/), 'CIANWOOD: ...and what it is not to ask', tail(r));
		await scene('CianwoodPhotoStudio', { region: 'JOHTO' });
		r = await play('CianwoodPhotoStudioFishingGuruScript', { pick: [1] });
		A(r.picks.length === 1 && said(r, /CLEFAIRY.*CLICK/s), 'CIANWOOD: the photographer takes the picture of the one you chose', tail(r));
	});
	await block('happiness', async () => {
		for (const [friend, re] of [[10, /keeps its distance/], [100, /getting used to you/], [240, /./]]) {
			await scene('OlivinePokecenter1F', { region: 'JOHTO', party: [mon('rattata', 'R', { friend })] });
			const r = await play('OlivinePokecenter1FFishingGuruScript');
			A(r.says.length === 1 && re.test(r.says[0]) && (friend < 150 || !/distance|getting used/.test(r.says[0])), `a CENTER's happiness checker at ${friend}`, tail(r));
		}
	});
	A(!errors.length, 'no page errors', errors.slice(0, 3).join(' | '));
} catch (e) {
	A(false, 'harness crashed: ' + (e.stack || e).toString().split('\n').slice(0, 2).join(' '));
} finally {
	if (browser) await browser.close().catch(() => {});
	server.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
