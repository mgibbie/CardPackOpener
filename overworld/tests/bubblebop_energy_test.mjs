// bubblebop_energy_test.mjs — POKERMON'S UNLIMITED ENERGY IN BUBBLEBOP (owner, 2026-12-12: "the energy limit voucher needs to not
// show up if energy is set to infinite", and for Bubblebop, which had no such setting: "Add the setting").
//   - a run with Pokermon may be begun with Unlimited Energy (rules revision 17): its record's switches say so, and it replays so
//   - with it on: no joker's Energy has a limit, and Energy Search and Energy Research are never offered (the shop, a tag)
//   - with it off (the default), and in a record of revision 16, both are as before; without Pokermon it is nothing
//   - the setting is kept on the account (server/bbprefs.mjs) and on the device (prefs.js), and a new run begins with it
//   - the Mods menu: an "∞ Energy" switch on Pokermon's row
//   node overworld/tests/bubblebop_energy_test.mjs
import * as E from '../../bubblebop/js/solo.js';
import * as Eng from '../../bubblebop/js/engine.js';
import '../../bubblebop/js/modsource.js';
import { add_joker, E_MANAGER, get_current_pool, get_next_voucher_key } from '../../micatro/js/engine/core.js';
import * as P from '../../micatro/mods/pokermon/api.js';
import { handleBbprefs } from '../../server/bbprefs.mjs';
import { counter, guestServer, launch, openGame, waitFor } from './solo_game_lib.mjs';

const T = counter(), A = T.A;
const G = () => Eng._G();
const ENERGY_V = ['v_poke_energysearch', 'v_poke_energyresearch'];
const inPool = (k) => get_current_pool('Voucher')[0].includes(k);
/** Every voucher key the run's own roll gives, 300 times (Micatro's get_next_voucher_key: the shop's and a Voucher Tag's). */
const rolls = () => { const s = new Set(); for (let i = 0; i < 300; i++) s.add(get_next_voucher_key()); return s; };

try {
	await E.loadMods(['pokermon']);
	A(E.RULES_REV >= 17, 'the rules are at revision 17 or later (Unlimited Energy)', E.RULES_REV);
	// ---- on
	{
		const S = E.create('ue-1', undefined, { pages: false, mods: ['pokermon'], unlimitedEnergy: true });
		const v = E.view(S);
		A(new RegExp('^v' + 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[E.RULES_REV] + '[KL]').test(S.acts) && Eng.decode(S.acts).opts.unlimitedEnergy === true && v.opts.unlimitedEnergy === true, 'a run begun with Unlimited Energy: its record\'s switches say so (bit 8), and its view', [S.acts, v.opts]);
		A(ENERGY_V.every((k) => !inPool(k)) && ENERGY_V.every((k) => !rolls().has(k)), 'with it on, Energy Search and Energy Research are in no voucher pool and never rolled (the shop\'s voucher, a Voucher Tag)');
		E.act(S, { t: 'blind' });
		const c = add_joker('j_poke_caterpie'); E_MANAGER.flush();
		for (let i = 0; i < 6; i++) P.energy_increase(c, 'Grass');
		A(P.get_total_energy(c) === 6, 'with it on, a joker takes Energy past the limit (6 on Caterpie)', P.get_total_energy(c));
		const R = E.replay('ue-1', S.acts);
		A(!!R && E.view(R).opts.unlimitedEnergy === true && ENERGY_V.every((k) => !inPool(k)), 'its record replays with Unlimited Energy on');
	}
	// ---- off, older records, no Pokermon
	{
		const S = E.create('ue-1', undefined, { pages: false, mods: ['pokermon'] });
		A(!Eng.decode(S.acts).opts.unlimitedEnergy && !E.view(S).opts.unlimitedEnergy && inPool('v_poke_energysearch'), 'with it off (the default), the record says nothing of it and Energy Search may be offered', S.acts);
		E.act(S, { t: 'blind' });
		const c = add_joker('j_poke_caterpie'); E_MANAGER.flush();
		for (let i = 0; i < 6; i++) P.energy_increase(c, 'Grass');
		A(P.get_total_energy(c) < 6, 'with it off, the Energy limit holds', P.get_total_energy(c));
		const old = E.create('ue-1', 16, { pages: false, mods: ['pokermon'], unlimitedEnergy: true });
		A(!E.view(old).opts.unlimitedEnergy && inPool('v_poke_energysearch') && /^vQ/.test(old.acts), 'a run of revision 16 has no such setting (as it was)', old.acts);
		const none = E.create('ue-1', undefined, { pages: false, mods: [], unlimitedEnergy: true });
		A(!E.view(none).opts.unlimitedEnergy, 'without Pokermon the setting is nothing');
		A(Eng.decode('vRIB') === null, 'a record saying Unlimited Energy without Pokermon among its mods is no record');
	}
	// ---- kept on the account
	{
		const rows = new Map(), store = { get: async (k) => rows.get(k) || null, setJSON: async (k, v) => { rows.set(k, v); } };
		const json = (o, s = 200) => ({ ...o, status: s }), call = (username, body) => handleBbprefs({ action: 'bubblebop-prefs', body, store, username, json, now: 1 });
		const a = await call('ash', { set: { mods: ['pokermon'], unlimitedEnergy: true } }), b = await call('ash', {});
		const c = await call('misty', { set: { mods: ['pokermon'], unlimitedEnergy: 'yes' } });
		A(a.prefs.unlimitedEnergy === true && b.prefs.unlimitedEnergy === true && c.prefs.unlimitedEnergy === false, 'the account keeps Unlimited Energy (on only when plainly on)', [a.prefs, b.prefs, c.prefs]);
	}
	// ---- the page: the Mods menu's switch, and a new run begun with it
	const PORT = 9867, server = await guestServer(PORT), browser = await launch();
	try {
		const t = await openGame(browser, PORT, 'bubblebop', '', { storage: { magepunk_bubblebop_mods_v1: JSON.stringify({ pages: false, mods: ['pokermon'], off: {} }), micatro_sfx: '0' } });
		await t.ready();
		await t.click('.b-mods');
		A(await waitFor(() => t.ev(() => { const b = document.querySelector('.b-mod-energy'); return !!b && b.getAttribute('aria-checked') === 'false' && /Energy/.test(b.textContent) && /Unlimited Energy: off/.test(b.closest('.bb-modrow').textContent); }), 5000), 'the Mods menu: an "∞ Energy" switch on Pokermon\'s row, off');
		await t.click('.b-mod-energy');
		A(await waitFor(() => t.ev(() => { const b = document.querySelector('.b-mod-energy'); return !!b && b.getAttribute('aria-checked') === 'true' && JSON.parse(localStorage.getItem('magepunk_bubblebop_mods_v1')).unlimitedEnergy === true; }), 5000), 'turned on: the switch says so, and it is kept');
		await t.click('.bal-back');
		await t.click('.b-new');
		A(await waitFor(() => t.ev(() => { const v = window.__bubblebop.view(); return !!v && v.opts && v.opts.unlimitedEnergy === true; }), 30000), 'a new run begins with Unlimited Energy on');
		A(t.errors.length === 0, 'no page errors', t.errors.slice(0, 3));
		await t.close();
	} finally { await browser.close(); server.close(); }
} catch (e) { A(false, 'the suite threw', e && e.stack); }
T.done();
