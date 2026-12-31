// scene_note_play_test.mjs — the page is really closed in the middle of a gift, and really opened again.
//
// scene_note_test.mjs plays every script of every region that way in Node, with the screens and the specials stood in for. This
// one does one scene per region in the game itself: talk to somebody, press on until the thing is in the bag (or the party, or
// the battle is won) and the script waits, reload the page there, press on to the end, and talk again. Everything is given once,
// everything that comes after it comes, and the note is gone. Twice over: the reload is reloaded too.
//
//   node overworld/tests/scene_note_play_test.mjs [part of a scene's name]
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { LEAD, MATE } from './region_play_lib.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
const only = (process.argv[2] || '').toLowerCase();
const sleep = ms => new Promise(r => setTimeout(r, ms));
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };

// at: where you stand and which way you look. closed: when the page goes (what is saved by then). ends: what is saved at last.
const SCENES = [
	{ name: 'KANTO: HM01 from the captain of the S.S. ANNE', region: 'KANTO', map: 'SSAnne_CaptainsOffice', at: [5, 5, 'up'],
		closed: s => s.bag.hm01 >= 1 || s.bag.hmcut >= 1, ends: s => (s.bag.hm01 || 0) + (s.bag.hmcut || 0) === 1 && s.flags.FLAG_GOT_HM01 && +s.vars.VAR_MAP_SCENE_VERMILION_CITY === 1 },
	{ name: 'SINNOH: BEBE\'s EEVEE', region: 'SINNOH', map: 'SinnohHearthomeCity_House1', at: [4, 5, 'up'],
		closed: s => s.mons.includes('eevee'), ends: s => s.mons.filter(m => m === 'eevee').length === 1 && s.flags.FLAG_SN_RECEIVED_EEVEE },
	{ name: 'JOHTO: BUGSY beaten, his badge not yet handed over', region: 'JOHTO', map: 'AzaleaGym', at: [5, 8, 'up'],
		closed: s => s.flags.EVENT_BEAT_BUGSY, ends: s => s.flags.EVENT_BEAT_BUGSY && s.flags.ENGINE_HIVEBADGE && s.flags.EVENT_GOT_TM49_FURY_CUTTER },
	{ name: 'HOENN: a TM for the METEORITE, from PROF. COZMO', region: 'HOENN', map: 'FallarborTown_CozmosHouse', at: [6, 5, 'up'], bag: { meteorite: 2 },
		closed: s => s.bag.tmreturn >= 1, ends: s => s.bag.tmreturn === 1 && s.bag.meteorite === 1 && s.flags.FLAG_RECEIVED_TM_RETURN },
	{ name: 'JOHKANTO: the doll for the COPYCAT\'s PASS', region: 'JOHTO', map: 'JohKantoCopycatsHouse2F', at: [4, 4, 'up'], bag: { lostitem: 2 }, flags: ['EVENT_RETURNED_MACHINE_PART', 'EVENT_COPYCAT_2', 'EVENT_COPYCATS_HOUSE_2F_DOLL'],
		closed: s => s.bag.lostitem === 1, ends: s => s.bag.lostitem === 1 && s.bag.pass === 1 && s.flags.EVENT_GOT_PASS_FROM_COPYCAT && !s.flags.EVENT_COPYCATS_HOUSE_2F_DOLL },
	{ name: 'UNOVA: what CLARISSA has for whoever beats her again', region: 'UNOVA', map: 'UnovaRoute1', at: [29, 8, 'up'], flags: ['ENGINE_UNOVA_CLARISSA_READY_FOR_REMATCH'],
		closed: s => s.flags.EVENT_UNOVA_BEAT_MAID_R1 && !s.flags.ENGINE_UNOVA_CLARISSA_READY_FOR_REMATCH,
		ends: s => Object.entries(s.bag).reduce((n, [id, k]) => n + (/^(pokeball|potion)$/.test(id) ? 0 : k), 0) === 1 },
	// ---- what a note alone does not know (`to`: the scene takes you there; `stir`: see stirred) ----
	{ name: 'on the CABLE CAR', region: 'HOENN', map: 'Route112_CableCarStation', to: 'MtChimney_CableCarStation', at: [6, 7, 'up'],
		closed: s => +s.vars.VAR_CABLE_CAR_STATION_STATE === 1, ends: s => s.at === 'MtChimney_CableCarStation' && +s.vars.VAR_CABLE_CAR_STATION_STATE === 0 },
	// (somebody comes on as the map is set up, and the picture is slow to load: a key pressed meanwhile must not begin another scene. You look down as a page opens)
	{ name: 'keys pressed while the map is still being set up', region: 'HOENN', map: 'FallarborTown_CozmosHouse', at: [6, 3, 'down'], bag: { meteorite: 2 }, stir: true,
		closed: s => s.bag.tmreturn >= 1, ends: s => s.bag.tmreturn === 1 && s.bag.meteorite === 1 && s.flags.FLAG_RECEIVED_TM_RETURN },
];
let stir = null;   // the map that is stirred up (scene.stir)
/** Its setup brings somebody on every time. */
function stirred(u, d) {
	if (!stir || !u.endsWith('.json') || !u.includes('/' + stir)) return d;
	const o = JSON.parse(d), flag = 'FLAG_STIRRED';
	if (o.object_events) o.object_events.push({ ...o.object_events[0], graphics_id: 'OBJ_EVENT_GFX_TRICK_HOUSE_STATUE', local_id: 'LOCALID_STIRRED', x: 1, y: 1, script: '0x0', flag });
	else if (u.includes('/scripts/')) Object.assign(o, { __map__: { onTransition: 'Stirred' }, Stirred: [{ op: 'branch', kind: 'goto', cond: { flag, state: true }, label: 'Stirred_On' }, { op: 'setflag', flag }, { op: 'end' }], Stirred_On: [{ op: 'clearflag', flag }, { op: 'end' }] });
	return JSON.stringify(o);
}

const STATE = { username: 'kit', friendCode: 'KIT000', decks: [], collection: {}, packs: 0, packInbox: 0, stats: { runs: 0, wins: 0 } };
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.ttf': 'font/ttf', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg' };
const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') {
		let raw = ''; for await (const c of req) raw += c;
		let b = {}; try { b = JSON.parse(raw); } catch (e) { /* not ours */ }
		res.writeHead(200, { 'content-type': 'application/json' });
		return res.end(JSON.stringify(b.action === 'ow-load' ? { ow: null } : { ok: true, state: STATE, friends: [], challenges: [], match: null, presence: null, gifts: [], messages: [], rows: [] }));
	}
	if (stir && u.endsWith('.png')) await sleep(400);
	fs.readFile(path.join(ROOT, u), (e, d) => {
		if (e) { res.writeHead(404); res.end('nf'); return; }
		res.writeHead(200, { 'content-type': MIME[path.extname(u)] || 'application/octet-stream' }); res.end(stirred(u, d));
	});
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const CHROME = process.env.CHROME || ['/opt/chrome/chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(p => fs.existsSync(p));
const puppeteer = (await import('puppeteer-core')).default;
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 240000, args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });

/** What is on the disk, as the next visit will find it. */
const saved = page => page.evaluate(() => {
	const J = k => JSON.parse(localStorage.getItem(k) || 'null'), st = J('magepunk_story') || {}, bag = J('magepunk_bag_v1') || {};
	return { flags: st.flags || {}, vars: st.vars || {}, note: !!st.scene, bag, mons: (J('magepunk_party_v1') || []).map(m => m.speciesId), at: J('magepunk_pos_v1')?.map, badges: localStorage.getItem('magepunk_badges') };
});
/** Press on (and win what is fought) until `done(saved)`, or until nothing goes on. */
async function press(page, done = null) {
	let still = 0;
	for (let t = Date.now(); Date.now() - t < 90000;) {
		if (done && done(await saved(page))) return true;
		const busy = await page.evaluate(() => {
			const ow = window.__ow, b = ow.battle;
			if (b.active) { if (['choose', 'menu'].includes(b.active.phase)) b.finish('victory'); else dispatchEvent(new KeyboardEvent('keydown', { key: 'z' })); return true; }
			if (ow.offerNickname && document.activeElement?.tagName === 'INPUT') document.activeElement.blur();
			if (!(ow.cutscene.blocking || ow.dialog.open_ || ow.dialog.active || ow.dialog.visible)) return false;
			dispatchEvent(new KeyboardEvent('keydown', { key: 'z' })); dispatchEvent(new KeyboardEvent('keyup', { key: 'z' }));
			return true;
		});
		still = busy ? 0 : still + 1;
		if (still > 6) return !done;
		await sleep(90);
	}
	return false;
}

try {
	for (const sc of SCENES.filter(s => s.name.toLowerCase().includes(only))) {
		stir = sc.stir ? sc.map : null;
		const ctx = await browser.createBrowserContext(), page = await ctx.newPage(), errors = [];
		page.on('pageerror', e => errors.push(String(e.message)));
		await page.evaluateOnNewDocument((st, party, sc) => {
			if (location.protocol !== 'http:' || localStorage.getItem('magepunk_mp_token_v1')) return;
			const put = (k, v) => localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
			put('magepunk_mp_token_v1', 'kit-token'); put('magepunk_mp_state_v1', st); put('magepunk_region', sc.region);
			put('magepunk_settings', { textSpeed: 'instant', battleAnim: 'off' });
			put('magepunk_story', { flags: Object.fromEntries(['intro_done', 'story_seeded', 'intro_started', 'intro_greeted', ...(sc.flags || [])].map(f => [f, true])), vars: {} });
			put('magepunk_party_v1', party); put('magepunk_repel_v1', '99999'); put('magepunk_rival', 'BLUE'); put('magepunk_money', '9000');
			if (sc.bag) put('magepunk_bag_v1', sc.bag);
			put('magepunk_pos_v1', { map: sc.map, x: sc.at[0], y: sc.at[1] });
			if (sc.stir) put('magepunk_story', { flags: { ...JSON.parse(localStorage.getItem('magepunk_story')).flags, FLAG_STIRRED: true }, vars: {} });
		}, STATE, [LEAD, MATE], { ...sc, closed: null, ends: null });
		const boot = async () => {
			await page.goto(`http://localhost:${server.address().port}/overworld/index.html`, { waitUntil: 'domcontentloaded' });
			for (let t = Date.now(); Date.now() - t < 60000; await sleep(200)) if (await page.evaluate(ms => !!window.__ow?.battle?.data && ms.includes(window.__ow.world.current?.name) && !window.__ow.fade?.active, [sc.map, sc.to]).catch(() => false)) break;
			await sleep(700);
		};
		const talk = () => page.evaluate(([x, y, f]) => { const ow = window.__ow; ow.player.setTile(x, y); ow.player.facing = f; ow.interact(); }, sc.at);
		await boot();
		await talk();
		const got = await press(page, sc.closed);
		const at = await saved(page), where = await page.evaluate(() => [window.__ow.world.current?.name, window.__ow.cutscene.blocking]);
		A(got && where[1], `${sc.name}: the page is closed half way`, JSON.stringify({ got, note: at.note, bag: at.bag, mons: at.mons, where }));
		if (sc.stir) await page.evaluateOnNewDocument(() => {   // Z, as often as the page lets a key in
			const t = setInterval(() => {
				if (window.__ow?.cutscene?.blocking) { clearInterval(t); return; }
				for (const e of ['keydown', 'keyup']) dispatchEvent(new KeyboardEvent(e, { key: 'z' }));
			}, 30);
		});
		await boot(); if (!sc.stir) await boot();   // (closed there, and closed again before a key is pressed)
		await press(page);
		if (!sc.to) { await talk(); await press(page); }   // ...and spoken to once more
		const end = await saved(page);
		A(sc.ends(end) && !end.note, `${sc.name}: given once, and all that follows it`, JSON.stringify({ at: end.at, bag: end.bag, mons: end.mons, note: end.note, flags: Object.keys(end.flags).slice(-14), vars: end.vars }));
		A(!errors.length, `${sc.name}: no page errors`, errors.slice(0, 3).join(' | '));
		if (sc === SCENES[0]) A(await page.evaluate(async () => {
			const P = await import('./ow_progression.js'), { S } = await import('./ow_state.js');
			S.mapScripts['Breaks.Script'] = [{ op: 'give', item: 'ITEM_POTION' }, { get op() { throw new Error('(meant)'); } }];
			try { P.runPostBattleScript('Breaks', null, 'breaks'); } catch (e) { /* meant */ }
			return P.postBattleDue() === null;
		}), 'what follows a battle and breaks off at once is not taken for done when the next scene ends');
		await ctx.close();
	}
} catch (e) { A(false, 'the harness: ' + (e.stack || e)); } finally { await browser.close().catch(() => {}); server.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
