// inventory.js — the site's one Inventory: everything a player owns in every game, and the window they trade it in.
//
// What is shown (and where it is kept):
//   stars                         the star wallet (site/stars.js; on the account when signed in)
//   Battlecards                   cards, packs, dust, gold        (the account)
//   Pocket Enhanced               cards, packs, packs of a booster, pack points   (the account's collection)
//   MicaSurvivor                  coins, gacha tickets, Pokémon   (its save, on the account)
//   the overworld                 money, coins, the bag, the party and the box    (this device: the game keeps them)
//
// The trade window follows RuneScape's: my offer on one side of a line, the other player's on the other; each of us
// has a Lock in button; when both are locked in a four-second countdown runs (either can still back out) and then the
// trade is carried out, with a short link-cable scene. It is the site's one trading system (server/trade.mjs): this
// page only shows it. What can be put up here is what the server keeps: stars, dust, gold, Battlecards cards and
// packs, Pocket Enhanced cards and packs, MicaSurvivor coins and tickets, Poketactica figurines. The overworld's Pokémon, items, money and
// Game Corner coins are the game's to hand over: overworld/ow_handover.js does it here with the game's own code, when
// no game is running and this device's save is up to date; otherwise that tab says why not.
// The spectator bets' "Bet something else" (site/bets.js) picks from the same holdings: pickables(), offerOf(), and
// goodsText() to name what a stake holds (owner, 2026-11-19: anything tradeable is bettable, at its star value).
import * as MP from '../battlecards/mpmode.js';
import * as Stars from '/site/stars.js';
import { observe } from '/site/machine.js';
import { ITEMS, getBag, getMoney, getCoins, nameOf } from '../overworld/bag.js';
import { loadItemIcons, itemIconFile, drawCategoryIcon } from '../overworld/itemicon.js';
import { HELD as PT_HELD, EVO as PT_EVO, CANDY as PT_CANDY, KIT as PT_KIT } from '../poketactica/js/goods.js';
import { parseGem as ptParseGem, gemName as ptGemName, gemSay as ptGemSay, cleanGear as ptCleanGear, GEM_STATS as PT_GEM_STATS } from '../poketactica/js/gear.js';
import { ITEMS as PT_MM } from '../poketactica/js/mm/items.js';
import { goodIconImg } from '../poketactica/js/goodicons.js';
import { initSell } from './sell.js';   // the sell ribbon (owner, 2026-11-25)
import * as HO from '../overworld/ow_handover.js';
import { starValue, offerWorth, starText, itemTradeable, ptValue, b3Value } from '/site/values.js';
import { itemOf as b3ItemOf } from '/b333ps/js/items.js';   // b333ps simulator's things: what each is called
import { itemPic as b3Pic } from '/b333ps/js/itemart.js';   // and its picture, the game's own
// every tradeable thing's worth in stars (owner, 2026-11-19)

const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const num = n => (Math.floor(+n) || 0).toLocaleString();
const call = async (a, b) => { try { return await MP.call(a, b || {}); } catch (e) { return null; } };
const readLS = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };

// ------------------------------------------------------------------ what I own
const INV = { signedIn: false, name: '', stars: 0, bc: { cards: {}, packs: 0, dust: 0, gold: 0 }, pk: null, ms: null, fg: null, b3: [], b3held: 0, b3dev: [], ow: { money: 0, coins: 0, bag: {}, party: [], box: [] } };
let PKC = null, PKD = null, BCNAMES = null, BCRAR = {};   // Pocket's modules and the Battlecards card names: loaded when first needed
async function pocketMods() { if (!PKC) [PKC, PKD] = await Promise.all([import('../pocketenhanced/js/collection.js'), import('../pocketenhanced/js/data/cards.js')]); return PKC; }
async function bcNames() { if (!BCNAMES) { BCNAMES = {}; try { const j = await (await fetch('/battlecards/cards.json')).json(); for (const c of (j.cards || j)) { BCNAMES[c.id] = c.name; BCRAR[c.id] = c.rarity; } } catch (e) { /* ids are shown instead */ } } return BCNAMES; }
/** A b333ps thing's picture as HTML (the game's own drawing), drawn once for each thing. */
const B3ICO = {};
const b3Ico = id => { if (B3ICO[id] == null) B3ICO[id] = b3ItemOf(id) ? `<img class="b3-ico" src="${b3Pic(id).toDataURL()}" alt="" data-b3ico="${esc(id)}">` : '◇'; return B3ICO[id]; };
const printName = id => { const p = PKC && PKC.printInfo(id), c = p && PKD.card(p.card); return c ? `${c.name} ${PKC.RARITY[p.rarity] || ''}`.trim() : id; };
// a Poketactica figurine (poketactica/js/figcol.js): one of a kind, named by its species and level
const spName = sp => String(sp || 'figurine').split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
// A figurine is drawn as its Pokémon (owner, 2026-11-25: "I don't like how it doesn't show the pokemon in my figurines
// section"): the overworld's own sprite for the species, from the species table, fetched once when there is a figurine
// to draw. Until it has come (or if it never does) the tile shows the pawn it always did.
let FIGSPR = null, FIGSPR_P = null;
const figSprites = () => FIGSPR_P || (FIGSPR_P = fetch('../overworld/data/species_battle.json').then(r => r.json()).then(j => { const m = {}; for (const [k, s] of Object.entries(j)) if (s && s.sprite) m[k] = s.sprite; return (FIGSPR = m); }).catch(() => (FIGSPR = {})));
const figIco = sp => (FIGSPR && FIGSPR[sp] ? `<img class="fig-ico" src="../overworld/data/pokemon/${esc(FIGSPR[sp])}" alt="" loading="lazy">` : '♟');
/** Every figurine tile on the page gets its picture once the table is in. */
function paintFigs() { const done = () => { for (const el of document.querySelectorAll('[data-fig-sp]')) el.innerHTML = figIco(el.dataset.figSp); }; if (FIGSPR) done(); else figSprites().then(done); }
const figName = f => `${spName(f.species)} Lv ${f.level || '?'}${f.shiny ? ' ✦' : ''}`;
const figSum = f => ({ id: f.id, species: f.species, level: f.level, ...(f.shiny ? { shiny: true } : {}) });
const myFigs = () => (INV.fg ? Object.values(INV.fg.figs).sort((a, b) => b.level - a.level || a.species.localeCompare(b.species)) : []);
// (a guest's figurines and items are on the device: shown, never traded)
const ptCol = () => INV.fg || INV.fgDev || null;
/**
 * Everything Poketactica keeps besides figurines (owner, 2026-11-24: "a Poketactica section of the inventory that isn't just
 * figurines"): its goods (poketactica/js/goods.js: held items in the bag AND on figurines, evolution items, polish, kits), its plush gemstones (loose and in items) and the
 * Mystery Maze storage. -> [{ label, rows: [{ id, name, n, on (how many are on a figurine) }] }], empty groups left out.
 */
export function ptThings(col) {
	if (!col) return [];
	const bag = {}, on = {}, store = {};
	for (const id of Object.values(col.items || {})) bag[id] = (bag[id] || 0) + 1;
	for (const f of Object.values(col.figs || {})) if (f && f.held && PT_HELD[f.held]) on[f.held] = (on[f.held] || 0) + 1;
	for (const id of Object.values((col.mm && col.mm.store) || {})) store[id] = (store[id] || 0) + 1;
	const rows = (defs, counts, worn = {}) => Object.keys(defs).filter(id => counts[id] || worn[id]).map(id => ({ id, name: defs[id].name, n: (counts[id] || 0) + (worn[id] || 0), on: worn[id] || 0 })).sort((a, b) => a.name.localeCompare(b.name));
	// (the Item World, owner 2026-11-24: a held item has a level and plush gemstones in its slots; poketactica/js/gear.js)
	const best = {}, gems = {}, set = {};
	const gearOf = (id, g) => { const c = ptCleanGear(g); if (!c) return; best[id] = Math.max(best[id] || 1, c.lv); for (const s of c.gems) set[s] = (set[s] || 0) + 1; };
	for (const [uid, g] of Object.entries(col.gear || {})) if (PT_HELD[(col.items || {})[uid]]) gearOf(col.items[uid], g);
	for (const f of Object.values(col.figs || {})) if (f && f.held && PT_HELD[f.held]) gearOf(f.held, f.gear);
	for (const s of Object.values(col.gems || {})) if (ptParseGem(s)) gems[s] = (gems[s] || 0) + 1;
	// (what each row is WORTH: the ones that can be traded or sold, which is the loose ones. A held item's level and gemstones count.)
	const worthOf = {};
	for (const [uid, id] of Object.entries(col.items || {})) worthOf[id] = (worthOf[id] || 0) + (ptValue({ k: 'item', id, ...(ptCleanGear((col.gear || {})[uid]) || {}) }) || 0);
	const valued = (list) => list.map(r => ({ ...r, v: worthOf[r.id] || null, sk: 'i:' + r.id }));   // (sk: which things in the bag this row stands for, for the sell ribbon)
	const heldRows = valued(rows(PT_HELD, bag, on)).map(r => (best[r.id] > 1 ? { ...r, note: 'best Lv ' + best[r.id] } : r));
	const gemRows = [...new Set([...Object.keys(gems), ...Object.keys(set)])].map(s => ({ s, p: ptParseGem(s) })).sort((a, b) => PT_GEM_STATS.indexOf(a.p.s) - PT_GEM_STATS.indexOf(b.p.s) || b.p.lv - a.p.lv)
		.map(({ s, p }) => ({ id: 'gem-' + p.s, name: ptGemName(s), n: (gems[s] || 0) + (set[s] || 0), on: 0, sk: 'g:' + s, v: gems[s] ? gems[s] * (ptValue({ k: 'gem', gem: s }) || 0) : null, note: [ptGemSay(s), set[s] ? set[s] + ' in ' + (set[s] === 1 ? 'an item' : 'items') : ''].filter(Boolean).join(' · ') }));
	return [{ label: 'Held items', rows: heldRows }, { label: 'Plush gemstones', rows: gemRows }, { label: 'Evolution items', rows: valued(rows(PT_EVO, bag)) }, { label: 'Polish and kits', rows: valued([...rows(PT_CANDY, bag), ...rows(PT_KIT, bag)]) }, { label: 'Mystery Maze storage', rows: rows(PT_MM, store).map(r => ({ ...r, sk: 's:' + r.id, v: r.n * (ptValue({ k: 'store', id: r.id }) || 0) || null })) }].filter(g => g.rows.length);
}
const boosterName = id => { const b = PKC && PKC.BOOSTERS.find(x => x.id === id); return b ? b.name : id; };

// B333PS SIMULATOR'S THINGS (owner, 2026-12-07: "all of the items synced with the overall inventory of the game and made
// to be tradeable and bettable"). What is ON THE ACCOUNT (the locker, server/b3locker.mjs: sent from the phone in the
// game, with a day slept on) is traded, bet and sold from here; key b3:<item id>. What is still IN THE GAME on this
// device (the save, or the day in hand over it) is listed too, to be seen: the game sends it. Only what he grew is
// worth stars (owner: "Only what he grew"); the rest is traded.
const b3Name = id => (b3ItemOf(id) || {}).name || id, b3Grown = id => b3Value(id, 1) != null;
/** What is in the game on this device: the backpack, the boot, the box and the parcel, added up. */
function b3Device() {
	const save = readLS('b333ps_save_v1'), stay = readLS('b333ps_day_v1'), bag = stay && stay.carried && stay.carried.bag && typeof stay.carried.bag === 'object' ? stay.carried.bag : save, map = new Map();
	if (!bag || typeof bag !== 'object') return [];
	for (const hold of [bag.inv, bag.boot, bag.box, bag.send, bag.posted && bag.posted.hold]) for (const s of Array.isArray(hold) ? hold : []) if (s && b3ItemOf(s.id) && s.n > 0) map.set(s.id, (map.get(s.id) || 0) + Math.floor(s.n));
	return [...map].map(([id, n]) => ({ id, n })).sort((a, b) => b3Name(a.id).localeCompare(b3Name(b.id)));
}
export async function loadInventory() {
	INV.signedIn = MP.hasToken(); INV.b3dev = b3Device(); INV.b3 = []; INV.b3held = 0;
	INV.ow = { money: getMoney() || 0, coins: (typeof getCoins === 'function' && getCoins()) || 0, bag: getBag() || {}, party: readLS('magepunk_party_v1') || [], box: readLS('magepunk_box_v1') || [] };
	if (!INV.signedIn) { const d = readLS('magepunk_poketactica_figs_v1'); INV.fgDev = d && d.figs ? d : null; INV.stars = Stars.stars(); return INV; }
	let s = null; try { s = await MP.freshState(); } catch (e) { s = MP.cachedState(); }
	if (s) { INV.name = s.username || ''; INV.bc = { cards: s.collection || {}, packs: s.packs || 0, dust: s.dust || 0, gold: s.gold || 0 }; }
	const [, pk, ms, fg, b3] = await Promise.all([Stars.sync((a, b) => MP.call(a, b)), call('pkcol-get'), call('micasurvivor-save-get'), call('ptfig-get'), call('b333ps-save-get'), pocketMods()]);
	if (b3 && b3.locker) { INV.b3 = (b3.locker.hold || []).filter(x => x && b3ItemOf(x.id) && x.n > 0).sort((a, c) => (b3Value(c.id, c.n) || 0) - (b3Value(a.id, a.n) || 0) || b3Name(a.id).localeCompare(b3Name(c.id))); INV.b3held = b3.locker.held || 0; }
	INV.fg = fg && fg.figs && fg.figs.figs ? fg.figs : null;   // (the account's figurines: what a trade or a bet can move)
	INV.stars = Stars.stars();
	INV.pk = pk && pk.col ? PKC.cleanCollection(pk.col) : null;
	INV.ms = ms && ms.save ? { coins: ms.save.coins || 0, t1: (ms.save.tickets && ms.save.tickets.t1) || 0, t10: (ms.save.tickets && ms.save.tickets.t10) || 0, owned: Object.keys(ms.save.owned || {}).length } : null;
	// THE OVERWORLD ON THE ACCOUNT (stage 3; owner, 2026-11-25: "everything needs to live on the account"). The game keeps
	// its save on the device and copies it to the account. When the account's copy is NEWER than this device's (the game
	// was played somewhere else since, or never here), the page shows the account's: a phone and a computer show the
	// same Pokémon. Acting on them still needs the game's own code on a device that is up to date (ow_handover.js).
	INV.owBehind = false;
	try {
		const r = await call('ow-load'), remote = r && r.ow && r.ow.ow, rev = b => Math.max(0, parseInt(b && b.magepunk_ow_rev, 10) || 0);
		const J = (k, d) => { try { const v = JSON.parse(remote[k]); return v == null ? d : v; } catch (e) { return d; } };
		if (remote && rev(remote) > Math.max(0, parseInt(localStorage.getItem('magepunk_ow_rev'), 10) || 0)) {
			const arr = v => (Array.isArray(v) ? v : []), bag = J('magepunk_bag_v1', {});
			INV.ow = { money: Math.max(0, parseInt(remote.magepunk_money, 10) || 0), coins: Math.max(0, parseInt(remote.magepunk_coins_v1, 10) || 0), bag: bag && typeof bag === 'object' && !Array.isArray(bag) ? bag : {}, party: arr(J('magepunk_party_v1', [])), box: arr(J('magepunk_box_v1', [])) };
			INV.owBehind = true;
		}
	} catch (e) { /* the account could not be read: what is on this device is shown */ }
	return INV;
}
const OW_BEHIND = 'Your overworld game has been played somewhere else since it was last open here. Open the overworld on this device first to trade or sell these.';

// ------------------------------------------------------------------ the page
const POCKETS = [
	{ label: 'Balls', test: it => it?.kind === 'ball' }, { label: 'Medicine', test: it => ['heal', 'revive', 'cure', 'ether'].includes(it?.kind) }, { label: 'Berries', test: (it, id) => /berry$/.test(id) },
	{ label: 'Held items', test: (it, id) => it?.kind === 'held' && !/berry$/.test(id) }, { label: 'TMs & HMs', test: (it, id) => it?.kind === 'tm' || it?.kind === 'hm' || /^tm|^hm/.test(id) },
	{ label: 'Key items', test: it => ['key', 'charm', 'seeker', 'rod', 'form'].includes(it?.kind) }, { label: 'Other', test: () => true },
];
function iconEl(id, item) {
	const file = itemIconFile(id);
	if (file) { const img = document.createElement('img'); img.src = '../overworld/item_icons/' + file; img.alt = ''; img.loading = 'lazy'; return img; }
	const cv = document.createElement('canvas'); cv.width = 32; cv.height = 32; drawCategoryIcon(cv.getContext('2d'), item?.kind || 'misc', id, 0, 0, 32); return cv;
}
const SELL_CHIPS = ['dust', 'gold', 'bcpacks', 'pkpacks', 'mscoins', 'mst1', 'mst10', 'money', 'coins'];   // (currencies that sell for stars; stars do not, pack points have no worth)
const chip = (k, ico, n, label, where, v) => `<div class="chip" data-k="${k}" title="${esc(where)}"${INV.signedIn && SELL_CHIPS.includes(k) && n > 0 ? ` data-sell="cur:${k}" tabindex="0" role="button"` : ''}><span class="ci">${ico}</span><b>${num(n)}</b><span class="cl">${esc(label)}</span>${v != null && k !== 'stars' ? `<span class="cv" data-v="${v}">${starText(v)}</span>` : ''}</div>`;
// ------------------------------------------------------------------ what it is all worth (site/values.js)
/** Every holding's worth in stars, and the total. Battlecards cards need their rarities (/battlecards/cards.json): until
 *  those are in, their worth is null and the total says it is still counting. */
function worth() {
	const W = { total: 0, counting: false }, put = (k, v) => { W[k] = v; if (v != null) W.total += v; return v; };
	put('stars', starValue({ kind: 'stars', n: INV.stars }));
	if (INV.signedIn) {
		put('dust', starValue({ kind: 'dust', n: INV.bc.dust })); put('gold', starValue({ kind: 'gold', n: INV.bc.gold })); put('bcpacks', starValue({ kind: 'bc-pack', n: INV.bc.packs }));
		const ids = Object.keys(INV.bc.cards);
		if (ids.length && !BCNAMES) { W.counting = true; W.bccards = null; }
		else put('bccards', ids.reduce((a, id) => a + starValue({ kind: 'bc-card', id, rarity: BCRAR[id], n: INV.bc.cards[id] }), 0));
	}
	if (INV.pk) {
		W.pkbase = starValue({ kind: 'pk-pack', n: INV.pk.packs });
		W.pkown = {}; for (const [id, n] of Object.entries(INV.pk.own || {})) W.pkown[id] = starValue({ kind: 'pk-booster', id, n });
		put('pkpacks', W.pkbase + Object.values(W.pkown).reduce((a, v) => a + v, 0));
		put('pkcards', Object.entries(INV.pk.prints || {}).reduce((a, [id, n]) => a + (starValue({ kind: 'pk-card', id, n }) || 0), 0));
	}
	W.figs = {}; for (const f of myFigs()) { const v = starValue({ kind: 'figurine', fig: f }); W.figs[f.id] = v; W.total += v || 0; }
	W.pt = 0; if (INV.fg) for (const g of ptThings(INV.fg)) for (const r of g.rows) W.pt += r.v || 0;   // (Poketactica's goods: what is loose in the bag)
	W.total += W.pt;
	W.b3 = {}; for (const x of INV.b3) { const v = b3Value(x.id, x.n); W.b3[x.id] = v; W.total += v || 0; }   // (b333ps: what is on the account; what he grew has a worth)
	if (INV.ms) { put('mscoins', starValue({ kind: 'ms-coins', n: INV.ms.coins })); put('mst1', starValue({ kind: 'ms-t1', n: INV.ms.t1 })); put('mst10', starValue({ kind: 'ms-t10', n: INV.ms.t10 })); }
	put('money', starValue({ kind: 'money', n: INV.ow.money })); put('coins', starValue({ kind: 'coins', n: INV.ow.coins }));
	W.party = INV.ow.party.map(m => starValue({ kind: 'pokemon', mon: m })); W.box = INV.ow.box.map(m => starValue({ kind: 'pokemon', mon: m }));
	for (const v of [...W.party, ...W.box]) W.total += v || 0;
	W.items = {}; for (const [id, n] of Object.entries(INV.ow.bag)) { if (n > 0) { const v = starValue({ kind: 'item', id, n }); W.items[id] = v; W.total += v || 0; } }
	return W;
}
const section = (k, title, where, link, body) => { const s = h('section', 'sec'); s.dataset.k = k; s.innerHTML = `<div class="section-label"><span>${esc(title)}</span><small>${esc(where)}</small>${link ? `<a href="${link[0]}">${esc(link[1])} →</a>` : ''}</div>`; s.appendChild(body); return s; };
const total = o => Object.values(o || {}).reduce((a, b) => a + (b || 0), 0), kinds = o => Object.values(o || {}).filter(n => n > 0).length;

export function render() {
	const root = $('content'); root.innerHTML = '';
	// (the Inventory needs sign-in: owner, 2026-11-25. Nothing is shown as "on this device" any more.)
	if (!INV.signedIn) { $('content').innerHTML = `<div class="signin bal-panel" id="inv-signin"><h2>Sign in to see your Inventory</h2><p>Everything you own is kept on your account: sign in to see it, trade it and sell it.</p><a class="bal-btn bal-gold" href="/login/?next=${encodeURIComponent('/inventory/')}">Sign in</a></div>`; return; }
	const ACC = 'on your account', DEV = INV.owBehind ? 'on your account' : 'in your overworld game', W = worth();
	// ---- what it is all worth, in stars: one number for everything that can be traded
	const tw = h('div', 'worth'); tw.id = 'worth'; tw.dataset.total = String(W.total); tw.dataset.counting = W.counting ? '1' : '';
	tw.innerHTML = `Everything here that can be traded is worth <b>${W.counting ? 'at least ' : ''}${starText(W.total)}</b><small>1 ★ = 100 overworld money · 1 dust = 20 ★ · a card is worth the dust it breaks down for, x20</small>`;
	root.appendChild(tw);
	// ---- the wallet: every currency, in one row
	const w = h('div', 'wallet');
	w.innerHTML = chip('stars', '★', INV.stars, 'Stars', INV.signedIn ? ACC : DEV) +
		(INV.signedIn ? chip('dust', '✦', INV.bc.dust, 'Dust', ACC, W.dust) + chip('gold', '●', INV.bc.gold, 'Gold', ACC, W.gold) + chip('bcpacks', '▮', INV.bc.packs, 'Battlecards packs', ACC, W.bcpacks) : '') +
		(INV.pk ? chip('pkpacks', '▮', INV.pk.packs + PKC.ownPacks(INV.pk), 'Pocket packs', ACC, W.pkpacks) + chip('pkpoints', '◈', INV.pk.points, 'Pack points', ACC) : '') +
		(INV.ms ? chip('mscoins', '◉', INV.ms.coins, 'MicaSurvivor coins', ACC, W.mscoins) + chip('mst1', '🎟', INV.ms.t1, 'Tickets', ACC, W.mst1) + chip('mst10', '🎟', INV.ms.t10, '10-pull tickets', ACC, W.mst10) : '') +
		chip('money', '$', INV.ow.money, 'Overworld money', DEV, W.money) + chip('coins', '◎', INV.ow.coins, 'Game Corner coins', DEV, W.coins);
	root.appendChild(w);
	const bar = h('div', 'actions');
	const tb = h('button', 'btn trade', INV.signedIn ? 'Trade with a friend' : 'Sign in to trade'); tb.type = 'button'; tb.id = 'open-trade';
	tb.addEventListener('click', () => { if (INV.signedIn) openTradeLobby(); else location.href = '/login/?next=' + encodeURIComponent('/inventory/'); });
	bar.appendChild(tb); root.appendChild(bar);
	if (!INV.signedIn) root.appendChild(h('p', 'note', 'You are not signed in: this shows what is on this device. Sign in to see your cards, packs and currencies, and to trade.'));
	// ---- Battlecards
	if (INV.signedIn) {
		const g = h('div', 'grid');
		g.innerHTML = tile('▦', `${num(kinds(INV.bc.cards))} different cards`, `${num(total(INV.bc.cards))} copies`, W.bccards, 'bccards') + tile('▮', `${num(INV.bc.packs)} packs`, 'unopened', W.bcpacks) + tile('✦', `${num(INV.bc.dust)} dust`, 'for crafting', W.dust) + tile('●', `${num(INV.bc.gold)} gold`, 'buys packs', W.gold);
		root.appendChild(section('battlecards', 'Battlecards', ACC, ['/collection/', 'Your cards'], g));
	}
	// ---- Pocket Enhanced
	if (INV.pk) {
		const g = h('div', 'grid'), own = Object.entries(INV.pk.own || {}).filter(([, n]) => n > 0);
		g.innerHTML = tile('▦', `${num(PKC.uniqueOwned(INV.pk))} different cards`, `${num(total(INV.pk.prints))} copies`, W.pkcards, 'pkcards') + tile('▮', `${num(INV.pk.packs)} packs`, 'of any booster', W.pkbase) + tile('◈', `${num(INV.pk.points)} pack points`, 'exchange for a card') +
			own.sort((a, b) => boosterName(a[0]).localeCompare(boosterName(b[0]))).map(([id, n]) => tile('▮', `${esc(boosterName(id))} pack`, `×${num(n)}`, W.pkown[id])).join('');
		root.appendChild(section('pocket', 'Pocket Enhanced', ACC, ['/pocketenhanced/', 'Play'], g));
	} else if (INV.signedIn) root.appendChild(section('pocket', 'Pocket Enhanced', ACC, ['/pocketenhanced/', 'Play'], h('p', 'note', 'No cards yet: open the game to get your starter decks and packs.')));
	// ---- MicaSurvivor
	if (INV.ms) {
		const g = h('div', 'grid');
		g.innerHTML = tile('◉', `${num(INV.ms.coins)} coins`, '', W.mscoins) + tile('🎟', `${num(INV.ms.t1)} tickets`, 'one pull each', W.mst1) + tile('🎟', `${num(INV.ms.t10)} 10-pull tickets`, '', W.mst10) + tile('◓', `${num(INV.ms.owned)} Pokémon`, 'partners owned');
		root.appendChild(section('micasurvivor', 'MicaSurvivor', ACC, ['/micasurvivor/', 'Play'], g));
	}
	// ---- b333ps simulator: what is on the account (traded, bet, sold), then what is still in the game on this device
	if (INV.b3.length || INV.b3dev.length || INV.b3held) {
		const wrap = h('div', '');
		if (INV.signedIn) {
			wrap.appendChild(h('div', 'pocket-label', `On your account · ${INV.b3.length}`));
			const g = h('div', 'grid');
			for (const x of INV.b3) { const t = h('div', 'item'); t.dataset.b3 = x.id; t.dataset.sell = 'b3:' + x.id; t.tabIndex = 0; t.setAttribute('role', 'button'); t.innerHTML = `<div class="ico">${b3Ico(x.id)}</div><div><div class="nm">${esc(b3Name(x.id))}</div><div class="ct">×${num(x.n)}${W.b3[x.id] != null ? valTag(W.b3[x.id]) : ' · <span class="cv untr">trade only</span>'}</div></div>`; g.appendChild(t); }
			if (!INV.b3.length) g.appendChild(h('p', 'note', 'Nothing yet. In the game, open the phone\'s Inventory, send a thing, then sleep.'));
			if (INV.b3held) g.appendChild(h('p', 'note b3-held', `${num(INV.b3held)} more held for a trade, a bet or a sale.`));
			wrap.appendChild(g);
		}
		if (INV.b3dev.length) {
			wrap.appendChild(h('div', 'pocket-label', `Still in the game on this device · ${INV.b3dev.length}`));
			const g = h('div', 'grid');
			g.appendChild(h('p', 'note b3-how', INV.signedIn ? 'To trade these, send them from the phone\'s Inventory in the game, then sleep.' : 'Sign in, then send these from the phone\'s Inventory in the game, to trade them.'));
			for (const x of INV.b3dev.slice(0, 60)) { const t = h('div', 'item'); t.dataset.b3dev = x.id; t.innerHTML = `<div class="ico">${b3Ico(x.id)}</div><div><div class="nm">${esc(b3Name(x.id))}</div><div class="ct">×${num(x.n)} · <span class="cv untr">in the game</span></div></div>`; g.appendChild(t); }
			wrap.appendChild(g);
		}
		root.appendChild(section('b333ps', 'b333ps simulator', INV.signedIn ? ACC : 'in your game on this device', ['/b333ps/', 'Play'], wrap));
	}
	// ---- Poketactica: the figurines, then everything else it keeps (held items, evolution items, polish, the Mystery Maze
	// storage), each with its own picture (poketactica/js/goodicons.js: never the overworld's item icons)
	{
		const col = ptCol(), figs = col ? Object.values(col.figs || {}).sort((a, b) => b.level - a.level || a.species.localeCompare(b.species)) : [], groups = ptThings(col);
		if (figs.length || groups.length) {
			const wrap = h('div', '');
			if (figs.length) {
				wrap.appendChild(h('div', 'pocket-label', `Figurines · ${figs.length}`));
				const g = h('div', 'grid');
				for (const f of figs.slice(0, 60)) { const t = h('div', 'item'); t.dataset.fig = f.id; if (INV.fg) { t.dataset.sell = 'fig:' + f.id; t.tabIndex = 0; t.setAttribute('role', 'button'); } t.innerHTML = `<div class="ico" data-fig-sp="${esc(f.species)}">${figIco(f.species)}</div><div><div class="nm">${esc(figName(f))}</div><div class="ct">figurine${f.held && PT_HELD[f.held] ? ' · holds ' + esc(PT_HELD[f.held].name) : ''}${INV.fg ? valTag(W.figs[f.id]) : ''}</div></div>`; g.appendChild(t); }
				if (figs.length > 60) g.appendChild(h('p', 'note', `and ${figs.length - 60} more`));
				wrap.appendChild(g);
			}
			for (const grp of groups) {
				wrap.appendChild(h('div', 'pocket-label', `${grp.label} · ${grp.rows.length}`));
				const g = h('div', 'grid');
				for (const r of grp.rows) { const t = h('div', 'item'); t.dataset.good = r.id; if (INV.fg && r.sk) { t.dataset.sell = 'ptrow:' + r.sk; t.tabIndex = 0; t.setAttribute('role', 'button'); } t.innerHTML = `<div class="ico">${goodIconImg(r.id)}</div><div><div class="nm">${esc(r.name)}</div><div class="ct">×${num(r.n)}${r.on ? ` · ${r.on} on ${r.on === 1 ? 'a figurine' : 'figurines'}` : ''}${r.note ? ' · ' + esc(r.note) : ''}${INV.fg && r.v ? valTag(r.v) : INV.fg && r.on ? ' · <span class="cv untr">take it off to trade</span>' : ''}</div></div>`; g.appendChild(t); }
				wrap.appendChild(g);
			}
			root.appendChild(section('poketactica', 'Poketactica', INV.fg ? ACC : DEV, ['/poketactica/', 'Play'], wrap));
			if (figs.length) paintFigs();
		}
	}
	// ---- the overworld: the party and box, then the bag by pocket
	const mons = [...INV.ow.party.map(m => [m, 'party']), ...INV.ow.box.map(m => [m, 'box'])];
	if (mons.length) {
		const g = h('div', 'grid');
		const monV = [...W.party, ...W.box];
		for (const [i, [m, at]] of mons.slice(0, 60).entries()) { const t = h('div', 'item'); t.dataset.mon = String(i); if (INV.signedIn) { t.dataset.sell = 'ow:mon:' + (at === 'party' ? 'party:' + i : 'box:' + (i - INV.ow.party.length)); t.tabIndex = 0; t.setAttribute('role', 'button'); } t.innerHTML = `<div class="ico">${m.sprite ? `<img src="../overworld/data/pokemon/${esc(m.sprite)}" alt="" loading="lazy">` : '◓'}</div><div><div class="nm">${esc(m.name || m.speciesId || 'Pokémon')}</div><div class="ct">Lv ${num(m.level)} · ${at}${valTag(monV[i])}</div></div>`; g.appendChild(t); }
		if (mons.length > 60) g.appendChild(h('p', 'note', `and ${mons.length - 60} more in the box`));
		if (INV.owBehind) g.insertBefore(h('p', 'note ow-behind', OW_BEHIND), g.firstChild);
		root.appendChild(section('pokemon', `Overworld Pokémon (${mons.length})`, DEV, ['/overworld/', 'Play'], g));
	}
	const owned = Object.entries(INV.ow.bag).filter(([, n]) => n > 0), used = new Set();
	if (owned.length) {
		const wrap = h('div', '');
		for (const p of POCKETS) {
			const rows = owned.filter(([id]) => !used.has(id) && p.test(ITEMS[id], id)); if (!rows.length) continue;
			rows.forEach(([id]) => used.add(id));
			wrap.appendChild(h('div', 'pocket-label', `${p.label} · ${rows.length}`));
			const g = h('div', 'grid');
			for (const [id, n] of rows.sort((a, b) => nameOf(a[0]).localeCompare(nameOf(b[0])))) { const t = h('div', 'item'), ico = h('div', 'ico'); ico.appendChild(iconEl(id, ITEMS[id])); t.appendChild(ico); t.appendChild(h('div', '', `<div class="nm">${esc(nameOf(id))}</div><div class="ct">×${num(n)}${W.items[id] != null ? valTag(W.items[id]) : ' · <span class="cv untr">not tradeable</span>'}</div>`)); t.dataset.item = id; if (INV.signedIn && W.items[id] != null) { t.dataset.sell = 'ow:item:' + id; t.tabIndex = 0; t.setAttribute('role', 'button'); } g.appendChild(t); }
			wrap.appendChild(g);
		}
		root.appendChild(section('bag', `Overworld bag (${owned.length})`, DEV, ['/overworld/', 'Play'], wrap));
	} else root.appendChild(section('bag', 'Overworld bag', DEV, ['/overworld/', 'Play'], h('p', 'note', 'Your bag is empty. Explore the overworld to pick things up.')));
	if (SELL) SELL.redrawn();
}
// ------------------------------------------------------------------ for the bets' goods picker (site/bets.js)
/** Everything I hold that can be put up, one row a kind of thing: { key, tab, name, sub, have, v1 (one of it, in stars),
 *  amount (a currency: typed, not pressed one at a time) }. The keys are the trade window's. Stars are not here (the bet
 *  takes those as they are); key and story items are not (they cannot be traded or bet). */
export function pickables() {
	const out = [], row = (key, tab, name, sub, v1, amount) => { const n = have(key); if (n > 0 && v1 != null) out.push({ key, tab, name, sub, have: n, v1, ...(amount ? { amount: true } : {}) }); };
	if (INV.signedIn) {
		row('dust', 'money', 'Dust', 'Battlecards', starValue({ kind: 'dust', n: 1 }), true); row('gold', 'money', 'Gold', 'Battlecards', starValue({ kind: 'gold', n: 3 }) / 3, true);
		row('bcpacks', 'packs', 'Battlecards pack', 'Battlecards', starValue({ kind: 'bc-pack' }));
		for (const id of Object.keys(INV.bc.cards)) row('bc:' + id, 'bc', (BCNAMES && BCNAMES[id]) || id, 'Battlecards', starValue({ kind: 'bc-card', id, rarity: BCRAR[id] }));
	}
	if (INV.pk) {
		row('pkpacks', 'packs', 'Pocket pack (any booster)', 'Pocket Enhanced', starValue({ kind: 'pk-pack' }));
		for (const id of Object.keys(INV.pk.own || {})) row('own:' + id, 'packs', boosterName(id) + ' pack', 'Pocket Enhanced', starValue({ kind: 'pk-booster', id }));
		for (const id of Object.keys(INV.pk.prints || {})) row('pk:' + id, 'pk', printName(id), 'Pocket Enhanced', starValue({ kind: 'pk-card', id }));
	}
	for (const f of myFigs()) row('fig:' + f.id, 'fig', figName(f), 'Poketactica', starValue({ kind: 'figurine', fig: f }));
	for (const x of INV.b3) if (b3Grown(x.id)) row('b3:' + x.id, 'b3', b3Name(x.id), 'b333ps simulator', b3Value(x.id, 100) / 100);   // (only what he grew is worth stars, so only that is bet)
	if (INV.ms) for (const m of MS) row(m[0], 'money', m[4] + (m[1] === 'coins' ? '' : 's'), 'MicaSurvivor', starValue({ kind: 'ms-' + m[1], n: m[1] === 'coins' ? 2 : 1 }) / (m[1] === 'coins' ? 2 : 1), m[1] === 'coins');
	row('owmoney', 'ow', 'Overworld money', 'in your overworld game', starValue({ kind: 'money', n: 100 }) / 100, true);
	row('owcoins', 'ow', 'Game Corner coins', 'in your overworld game', starValue({ kind: 'coins', n: 5 }) / 5, true);
	INV.ow.party.forEach((m, i) => row('mon:party:' + i, 'ow', monName(m), 'in your party', starValue({ kind: 'pokemon', mon: m })));
	INV.ow.box.forEach((m, i) => row('mon:box:' + i, 'ow', monName(m), 'in your PC box', starValue({ kind: 'pokemon', mon: m })));
	for (const id of Object.keys(INV.ow.bag)) if (itemTradeable(id)) row('item:' + id, 'ow', nameOf(id), 'item', starValue({ kind: 'item', id }));
	return out;
}
/** An offer (the trade window's shape, server/trade.mjs) from picks { key: how many }, each kept to what I hold. */
export function offerOf(picks) {
	const o = emptyOffer();
	for (const [key, raw] of Object.entries(picks || {})) {
		const [k, id] = key.split(/:(.*)/s), n = Math.max(0, Math.min(have(key), Math.floor(+raw) || 0)); if (!n) continue;
		if (k === 'owmoney') o.money = n; else if (k === 'owcoins') o.coins = n; else if (k === 'item') o.items.push({ id, count: n });
		else if (k === 'mon') { const [z, i] = id.split(':'), mon = (z === 'party' ? INV.ow.party : INV.ow.box)[+i]; if (mon) o.pokemon.push({ ...JSON.parse(JSON.stringify(mon)), _src: id }); }
		else if (k === 'fig') { if (INV.fg && INV.fg.figs[id] && o.fg.length < 6) o.fg.push(figSum(INV.fg.figs[id])); }
		else if (k === 'b3') { if (o.b3.length < 20) o.b3.push({ id, n }); }
		else if (msOf(k)) o.ms[msOf(k)[1]] = n; else if (k === 'dust') o.dust = n; else if (k === 'gold') o.gold = n; else if (k === 'bcpacks') o.packs = n;
		else if (k === 'bc') o.cards[id] = n; else if (k === 'pkpacks') o.pk.packs = n; else if (k === 'own') o.pk.own[id] = n; else if (k === 'pk') o.pk.prints[id] = n;
	}
	return o;
}
/** What an offer is worth in stars, as the server prices it (site/values.js; a Battlecards card by its rarity). */
export const offerValue = o => offerWorth(o, id => BCRAR[id]).total;
/** The names pickables() and goodsText() need (Pocket's printings, the Battlecards card list): loaded once. */
export async function loadNames() { await Promise.all([pocketMods(), bcNames()]); }
/** What a stake holds, as the server lists it ({ k, id?, n, v, name?, lv?, shiny? }, server/bets.mjs): one line each,
 *  e.g. "Charizard ex ◆◆◆◆ (8,000 ★)". */
export function goodsText(list) {
	const MSN = { 'ms-coins': 'MicaSurvivor coins', 'ms-t1': 'MicaSurvivor ticket', 'ms-t10': 'MicaSurvivor 10-pull ticket' };
	return (Array.isArray(list) ? list : []).map(g => {
		const name = g.k === 'bc-card' ? (BCNAMES && BCNAMES[g.id]) || g.id : g.k === 'pk-card' ? (PKC ? printName(g.id) : g.id) : g.k === 'pk-booster' ? (PKC ? boosterName(g.id) : g.id) + ' pack'
			: g.k === 'item' ? nameOf(g.id) : g.k === 'figurine' ? `${spName(g.sp)} figurine Lv ${g.lv || '?'}${g.shiny ? ' ✦' : ''}` : g.k === 'pokemon' ? `${g.name || 'Pokémon'} Lv ${g.lv || '?'}${g.shiny ? ' ✦' : ''}` : g.k === 'bc-pack' ? 'Battlecards pack' : g.k === 'pk-pack' ? 'Pocket pack'
			: g.k === 'b3' ? b3Name(g.id) : g.k === 'dust' ? 'Dust' : g.k === 'gold' ? 'Gold' : g.k === 'money' ? 'Overworld money' : g.k === 'coins' ? 'Game Corner coins' : MSN[g.k] || g.k;
		return `${name}${g.n > 1 ? ' ×' + num(g.n) : ''} (${starText(g.v || 0)})`;
	});
}

// (a holding's worth in stars, after its count; a Battlecards card total still waiting for the cards' rarities says so)
const valTag = v => (v == null ? '' : ` · <span class="cv" data-v="${v}">${starText(v)}</span>`);
const tile = (ico, name, sub, v, k) => `<div class="item"${k ? ` data-k="${k}"` : ''}><div class="ico">${ico}</div><div><div class="nm">${name}</div><div class="ct">${sub}${v === null && k === 'bccards' ? ' · <span class="cv">counting…</span>' : valTag(v)}</div></div></div>`;

// ------------------------------------------------------------------ trading
const T = { id: null, role: 'a', other: '', trade: null, mine: null, timer: 0, sendT: 0, sending: false, lobbyT: 0, tab: 'money', q: '', scene: false, goAt: 0, tickT: 0, owWhy: null, handing: false, handed: false, stamp: '', screen: 'closed' };   // (screen: which of the window's four faces is drawn, said outright)
const monName = m => `${m.name || m.speciesId || 'Pokémon'} Lv ${m.level || '?'}`;
const owes = o => !!o && ((o.pokemon || []).length > 0 || (o.items || []).length > 0 || o.money > 0 || o.coins > 0);
const emptyOffer = () => ({ cards: {}, packs: 0, dust: 0, gold: 0, stars: 0, pk: { prints: {}, packs: 0, own: {} }, ms: { coins: 0, t1: 0, t10: 0 }, fg: [], pt: [], b3: [], pokemon: [], items: [], money: 0, coins: 0 });
// POKETACTICA GOODS IN A TRADE (owner, 2026-11-25: "the only thing that shouldn't be tradeable is the overworld key
// items"). Each is one of a kind, as a figurine is: a held item (with its level and gemstones), an evolution item,
// polish, a kit, a loose gemstone, a Mystery Maze storage item. Its key in the window is pt:<kind>:<uid>. One a
// figurine is wearing is not in the bag, so it is not here: it comes off first.
/** What one is, as an offer shows it (the server reads it again from my own row: server/trade.mjs ptSummary). */
function ptSum(k, uid) {
	const c = INV.fg; if (!c) return null;
	if (k === 'item') { const id = (c.items || {})[uid]; if (!id) return null; const g = ptCleanGear((c.gear || {})[uid]); return { k, uid, id, ...(g ? { lv: g.lv, gems: g.gems } : {}) }; }
	if (k === 'gem') { const s = (c.gems || {})[uid]; return s && ptParseGem(s) ? { k, uid, gem: s } : null; }
	if (k === 'store') { const id = ((c.mm && c.mm.store) || {})[uid]; return id && PT_MM[id] ? { k, uid, id } : null; }
	return null;
}
const ptDefs = id => PT_HELD[id] || PT_EVO[id] || PT_CANDY[id] || PT_KIT[id] || null;
const ptName = x => (x.k === 'gem' ? ptGemName(x.gem) : x.k === 'store' ? (PT_MM[x.id] || {}).name || x.id : ((ptDefs(x.id) || {}).name || x.id) + (x.lv > 1 ? ' Lv ' + x.lv : ''));
const ptSub = x => (x.k === 'gem' ? 'plush gemstone' : x.k === 'store' ? 'Mystery Maze storage' : PT_HELD[x.id] ? 'held item' + (x.gems && x.gems.length ? ' · ' + x.gems.length + (x.gems.length === 1 ? ' gemstone' : ' gemstones') : '') : PT_EVO[x.id] ? 'evolution item' : 'Poketactica');
const ptIcon = x => goodIconImg(x.k === 'gem' ? 'gem-' + (ptParseGem(x.gem) || {}).s : x.id);
/** Every one of mine that can be put up, the most valuable first. */
function myPt() {
	const c = INV.fg; if (!c) return [];
	const out = [];
	for (const uid of Object.keys(c.items || {})) { const x = ptSum('item', uid); if (x && ptDefs(x.id)) out.push(x); }
	for (const uid of Object.keys(c.gems || {})) { const x = ptSum('gem', uid); if (x) out.push(x); }
	for (const uid of Object.keys((c.mm && c.mm.store) || {})) { const x = ptSum('store', uid); if (x) out.push(x); }
	return out.sort((a, b) => (ptValue(b) || 0) - (ptValue(a) || 0) || ptName(a).localeCompare(ptName(b)));
}
// MicaSurvivor's three: [key in the window, field of the offer's `ms`, field of what I own, icon, name]
const MS = [['mscoins', 'coins', 'coins', '◉', 'MicaSurvivor coins'], ['mst1', 't1', 't1', '🎟', 'MicaSurvivor ticket'], ['mst10', 't10', 't10', '🎟', 'MicaSurvivor 10-pull ticket']];
const msOf = k => MS.find(m => m[0] === k);
const layer = () => $('trade');
function closeTrade() { clearTimeout(T.timer); clearTimeout(T.lobbyT); clearInterval(T.tickT); T.id = null; T.trade = null; T.scene = false; T.goAt = 0; T.stamp = ''; T.screen = 'closed'; layer().hidden = true; layer().innerHTML = ''; document.body.classList.remove('trading'); TRADE.check(); }
// The trade window as a state machine, declared (site/machine.js: it watches, it does not run the window).
const TRADE = observe('inventory.trade', {
	where: 'inventory/inventory.js',
	states: ['closed', 'lobby', 'offers', 'countdown', 'carrying-out', 'handing-over', 'done', 'cancelled'],
	read() {
		const t = T.trade;
		if (T.screen === 'closed') return T.id ? 'illegal: a trade is held with the window closed' : 'closed';
		if (T.screen === 'lobby') return 'lobby';
		if (!T.id) return 'illegal: the ' + T.screen + ' is drawn with no trade';
		if (T.screen === 'window') return T.scene ? 'illegal: the offers are drawn while the trade is being carried out' : T.goAt ? 'countdown' : 'offers';
		if (T.screen === 'scene') return T.handing ? 'handing-over' : 'carrying-out';
		if (T.screen === 'end') return t && t.done ? 'done' : 'cancelled';
		return 'illegal: no such screen: ' + T.screen;
	},
	moves: { closed: ['lobby', 'offers'], lobby: ['closed', 'offers'], offers: ['countdown', 'carrying-out', 'handing-over', 'cancelled', 'closed'], countdown: ['offers', 'carrying-out', 'handing-over', 'cancelled', 'closed'],
		'carrying-out': ['handing-over', 'done', 'cancelled', 'closed'], 'handing-over': ['carrying-out', 'done', 'cancelled', 'closed'], done: ['closed'], cancelled: ['closed'] },
	detail: () => ({ id: T.id, with: T.other || null, phase: T.trade ? T.trade.phase : null, handed: T.handed }),
});

/** Who to trade with: friends to ask, and friends who have asked. */
async function openTradeLobby() {
	const L = layer(); L.hidden = false; document.body.classList.add('trading');
	T.screen = 'lobby'; TRADE.check();
	const box = h('div', 'tw lobby'); box.innerHTML = '<h2>Trade with a friend</h2><p class="note">Ask a friend, or accept a friend who has asked. The window opens for both of you; nothing moves until you have both locked in.</p><div class="list" id="tl"></div><div class="row"><button type="button" class="btn ghost" id="tclose">Close</button></div>';
	L.innerHTML = ''; L.appendChild(box); $('tclose').addEventListener('click', closeTrade);
	let friends = null, asks = [], alive = true;
	const draw = () => {
		const l = $('tl'); if (!l) return; l.innerHTML = '';
		for (const a of asks) { const b = h('button', 'btn go', `<b>${esc(a.from)}</b> wants to trade — accept`); b.type = 'button'; b.dataset.k = 'accept:' + a.from; b.addEventListener('click', async () => { const r = await call('trade-open', { from: a.from }); if (r && r.tradeId) { alive = false; openWindow(r.tradeId, 'b', a.from, r.trade); } else toast((r && r.error) || 'That request has expired.'); }); l.appendChild(b); }
		if (!friends) l.appendChild(h('p', 'note', 'Asking who your friends are…'));
		else if (!friends.length) l.appendChild(h('p', 'note', 'You have no friends added yet. Add one from the top bar, then come back.'));
		else for (const f of friends) { const b = h('button', 'btn ' + (f.online ? '' : 'ghost'), `Ask <b>${esc(f.username)}</b> <small>${f.online ? 'online' : 'not here now'}</small>`); b.type = 'button'; b.dataset.k = 'ask:' + f.username; b.addEventListener('click', async () => { const r = await call('challenge', { to: f.username, battleType: 'trade' }); toast(r && r.ok ? `Asked ${f.username}. The window opens when they accept (they have a minute).` : (r && r.error) || 'Could not ask.'); }); l.appendChild(b); }
	};
	const poll = async () => {
		if (!alive || !box.isConnected) return;
		const [fr, ch, mine] = await Promise.all([friends ? null : call('friends'), call('challenges'), call('trade-mine')]);
		if (!alive || !box.isConnected) return;
		if (mine && mine.tradeId) { alive = false; openWindow(mine.tradeId, mine.role || 'a', mine.trade ? (mine.role === 'b' ? mine.trade.a : mine.trade.b) : '', mine.trade); return; }   // (the window the other player opened, or one I was in before a reload)
		if (fr && Array.isArray(fr.friends)) friends = fr.friends.slice().sort((x, y) => (y.online ? 1 : 0) - (x.online ? 1 : 0) || x.username.localeCompare(y.username));
		asks = ch && Array.isArray(ch.challenges) ? ch.challenges.filter(c => c.type === 'trade') : asks;
		draw(); T.lobbyT = setTimeout(poll, 1500);
	};
	draw(); poll();
}

/** An offer as rows to show: [{ key, icon, name, n, v }] (v: what all of it is worth, in stars: site/values.js). */
function offerRows(o) {
	const out = []; if (!o) return out;
	const W = offerWorth(o, id => BCRAR[id]);
	if (o.stars) out.push({ key: 'stars', icon: '★', name: 'Stars', n: o.stars, v: W.stars });
	if (o.dust) out.push({ key: 'dust', icon: '✦', name: 'Dust', n: o.dust, v: W.dust });
	if (o.gold) out.push({ key: 'gold', icon: '●', name: 'Gold', n: o.gold, v: W.gold });
	for (const m of MS) if (o.ms && o.ms[m[1]]) out.push({ key: m[0], icon: m[3], name: m[4], n: o.ms[m[1]], v: W.ms[m[1]] });
	if (o.packs) out.push({ key: 'bcpacks', icon: '▮', name: 'Battlecards pack', n: o.packs, v: W.packs });
	for (const [id, n] of Object.entries(o.cards || {})) out.push({ key: 'bc:' + id, icon: '▦', name: (BCNAMES && BCNAMES[id]) || id, n, sub: 'Battlecards', v: W.cards[id] });
	if (o.pk && o.pk.packs) out.push({ key: 'pkpacks', icon: '▮', name: 'Pocket pack', n: o.pk.packs, v: W.pk.packs });
	for (const [id, n] of Object.entries((o.pk && o.pk.own) || {})) out.push({ key: 'own:' + id, icon: '▮', name: boosterName(id) + ' pack', n, sub: 'Pocket Enhanced', v: W.pk.own[id] });
	for (const [id, n] of Object.entries((o.pk && o.pk.prints) || {})) out.push({ key: 'pk:' + id, icon: '▦', name: printName(id), n, sub: 'Pocket Enhanced', v: W.pk.prints[id] });
	if (o.money) out.push({ key: 'owmoney', icon: '$', name: 'Overworld money', n: o.money, v: W.money });
	if (o.coins) out.push({ key: 'owcoins', icon: '◎', name: 'Game Corner coins', n: o.coins, v: W.coins });
	(o.fg || []).forEach((f, i) => out.push({ key: 'fig:' + f.id, icon: figIco(f.species), name: figName(f), n: 1, sub: 'Poketactica', v: W.fg[i] }));
	(o.pt || []).forEach((x, i) => out.push({ key: 'pt:' + x.k + ':' + x.uid, icon: ptIcon(x), name: ptName(x), n: 1, sub: ptSub(x), v: (W.pt || [])[i] }));
	(o.b3 || []).forEach((x, i) => out.push({ key: 'b3:' + x.id, icon: b3Ico(x.id), name: b3Name(x.id), n: x.n, sub: 'b333ps simulator', v: (W.b3 || [])[i] || null }));
	(o.pokemon || []).forEach((m, i) => out.push({ key: 'mon:' + (m._src || ''), icon: '◓', name: monName(m), n: 1, sub: 'Overworld', fixed: !m._src, v: W.pokemon[i] }));
	for (const it of o.items || []) out.push({ key: 'item:' + it.id, icon: '◇', name: nameOf(it.id), n: it.count, sub: 'Overworld', v: W.items[it.id] });
	out.total = W.total;
	return out;
}
/** What I own of a thing, and what I have put up of it; and setting how many are put up. */
function have(key) {
	const [k, id] = key.split(/:(.*)/s);
	if (msOf(k)) return INV.ms ? INV.ms[msOf(k)[2]] || 0 : 0;
	if (k === 'owmoney') return INV.ow.money; if (k === 'owcoins') return INV.ow.coins; if (k === 'item') return INV.ow.bag[id] || 0;
	if (k === 'mon') { const [z, i] = id.split(':'); return (z === 'party' ? INV.ow.party : INV.ow.box)[+i] ? 1 : 0; }
	if (k === 'fig') return INV.fg && INV.fg.figs[id] ? 1 : 0;
	if (k === 'b3') return (INV.b3.find(x => x.id === id) || {}).n || 0;
	if (k === 'pt') { const [pk, uid] = id.split(/:(.*)/s); return ptSum(pk, uid) ? 1 : 0; }
	return k === 'stars' ? INV.stars : k === 'dust' ? INV.bc.dust : k === 'gold' ? INV.bc.gold : k === 'bcpacks' ? INV.bc.packs : k === 'bc' ? INV.bc.cards[id] || 0 : !INV.pk ? 0 : k === 'pkpacks' ? INV.pk.packs : k === 'own' ? PKC.packsOf(INV.pk, id) : k === 'pk' ? INV.pk.prints[id] || 0 : 0;
}
function put(key) { const [k, id] = key.split(/:(.*)/s), o = T.mine; if (k === 'b3') return ((o.b3 || []).find(x => x.id === id) || {}).n || 0; if (k === 'pt') return (o.pt || []).some(x => x.k + ':' + x.uid === id) ? 1 : 0; if (msOf(k)) return o.ms[msOf(k)[1]] || 0; if (k === 'owmoney') return o.money; if (k === 'owcoins') return o.coins; if (k === 'item') return (o.items.find(it => it.id === id) || {}).count || 0; if (k === 'mon') return o.pokemon.some(m => m._src === id) ? 1 : 0; if (k === 'fig') return (o.fg || []).some(f => f.id === id) ? 1 : 0; return k === 'stars' ? o.stars : k === 'dust' ? o.dust : k === 'gold' ? o.gold : k === 'bcpacks' ? o.packs : k === 'bc' ? o.cards[id] || 0 : k === 'pkpacks' ? o.pk.packs : k === 'own' ? o.pk.own[id] || 0 : k === 'pk' ? o.pk.prints[id] || 0 : 0; }
function setPut(key, n) {
	const [k, id] = key.split(/:(.*)/s), o = T.mine, cap = k === 'stars' || k === 'dust' || k === 'gold' || k === 'mscoins' || k === 'owmoney' ? 10_000_000 : msOf(k) || k === 'owcoins' || k === 'b3' ? 9999 : k === 'item' ? 999 : 99; n = Math.max(0, Math.min(have(key), cap, Math.floor(+n) || 0));
	const m = (map, i) => { if (n) map[i] = n; else delete map[i]; };
	if (k === 'owmoney') o.money = n; else if (k === 'owcoins') o.coins = n;
	else if (k === 'item') { o.items = o.items.filter(it => it.id !== id); if (n && (o.items.length < 20)) o.items.push({ id, count: n }); else if (n) toast('That is as many kinds of item as one trade holds.'); }
	else if (k === 'mon') { o.pokemon = o.pokemon.filter(m => m._src !== id); const [z, i] = id.split(':'), mon = (z === 'party' ? INV.ow.party : INV.ow.box)[+i]; if (n && mon) { if (o.pokemon.length >= 6) toast('A trade holds six Pokémon at most.'); else if (z === 'party' && o.pokemon.filter(m => String(m._src).startsWith('party:')).length >= INV.ow.party.length - 1) toast('You cannot trade away your whole party.'); else o.pokemon.push({ ...JSON.parse(JSON.stringify(mon)), _src: id }); } }
	else if (k === 'pt') { o.pt = (o.pt || []).filter(x => x.k + ':' + x.uid !== id); const [pk, uid] = id.split(/:(.*)/s), x = ptSum(pk, uid); if (n && x) { if (o.pt.length >= 20) toast('A trade holds twenty Poketactica items at most.'); else o.pt.push(x); } }
	else if (k === 'b3') { const had = (o.b3 || []).some(x => x.id === id); o.b3 = (o.b3 || []).filter(x => x.id !== id); if (n) { if (!had && o.b3.length >= 20) toast('A trade holds twenty kinds of b333ps thing at most.'); else o.b3.push({ id, n }); } }
	else if (k === 'fig') { o.fg = (o.fg || []).filter(f => f.id !== id); if (n && INV.fg && INV.fg.figs[id]) { if (o.fg.length >= 6) toast('A trade holds six figurines at most.'); else o.fg.push(figSum(INV.fg.figs[id])); } }
	else if (msOf(k)) o.ms[msOf(k)[1]] = n; else if (k === 'stars') o.stars = n; else if (k === 'dust') o.dust = n; else if (k === 'gold') o.gold = n; else if (k === 'bcpacks') o.packs = n; else if (k === 'bc') m(o.cards, id); else if (k === 'pkpacks') o.pk.packs = n; else if (k === 'own') m(o.pk.own, id); else if (k === 'pk') m(o.pk.prints, id);
	clearTimeout(T.sendT); T.sendT = setTimeout(sendOffer, 250); drawWindow();
}
async function sendOffer() { if (!T.id) return; T.sending = true; const r = await call('trade-update', { id: T.id, offer: T.mine }); T.sending = false; if (r && r.trade) take(r.trade); }

async function openWindow(id, role, other, trade) {
	clearTimeout(T.lobbyT);
	Object.assign(T, { id, role, other, trade: null, mine: emptyOffer(), scene: false, tab: 'money', q: '', owWhy: 'Checking your overworld save…', handing: false, handed: false, stamp: '' });
	HO.whyNot().then(w => { T.owWhy = w; if (T.id === id && T.tab === 'ow' && !T.scene) drawWindow(); });
	layer().hidden = false; document.body.classList.add('trading');
	await Promise.all([pocketMods(), bcNames()]);
	if (trade) { const o = role === 'a' ? trade.offerA : trade.offerB; T.mine = { ...emptyOffer(), ...o, pk: { ...emptyOffer().pk, ...(o.pk || {}) }, ms: { ...emptyOffer().ms, ...(o.ms || {}) }, fg: (o.fg || []).slice(), pt: (o.pt || []).slice(), b3: (o.b3 || []).map(x => ({ ...x })), pokemon: (o.pokemon || []).slice(), items: (o.items || []).map(it => ({ ...it })) }; take(trade); } else drawWindow();
	const poll = async () => { if (!T.id) return; const r = await call('trade-poll', { id: T.id }); if (!T.id) return; if (r && r.gone) { toast('That trade is over.'); closeTrade(); return; } if (r && r.trade) take(r.trade); T.timer = setTimeout(poll, 1000); };
	clearTimeout(T.timer); T.timer = setTimeout(poll, 600);
	clearInterval(T.tickT); T.tickT = setInterval(() => { const c = $('tcount'); if (c && T.goAt) { const left = Math.max(0, T.goAt - Date.now()); c.textContent = String(Math.max(1, Math.ceil(left / 1000))); } }, 100);
}
/** The trade as the server has it. */
function take(t) {
	const was = T.trade; T.trade = t;
	queueMicrotask(() => TRADE.check());   // (after this news has been drawn)
	T.goAt = t.goIn != null ? Date.now() + t.goIn : 0;
	// both locked in and everything the server keeps is held: what I put up from the overworld is handed over by the game's own code
	{ const [me] = sideOf(), mine = t['offer' + me];
		if (t.phase === 'wait' && owes(mine) && !t['depo' + me] && !T.handing && !T.handed) { T.handing = true; const id = t.id;
			HO.handOver(id, mine, me).then(async r => { T.handing = false; if (r.ok) { T.handed = true; if (r.trade && T.id === id) take(r.trade); } else { toast(r.why); const c = await call('trade-cancel', { id }); if (c && c.trade && T.id === id) take(c.trade); } }); } }
	if (t.phase !== 'talk' && !T.scene && !t.cancelled) { T.scene = true; playScene(); return; }
	if (t.cancelled && !(was && was.cancelled)) { clearTimeout(T.timer); drawEnd(false); return; }
	// (the window is asked about once a second: it is only drawn again when something in it has changed, so a field
	// being typed in and the keyboard's or controller's place are left alone)
	const stamp = JSON.stringify([t.offerA, t.offerB, t.acceptA, t.acceptB, t.goIn != null, t.phase]);
	if (!T.scene && (stamp !== T.stamp || !layer().querySelector('.tw.win'))) { T.stamp = stamp; drawWindow(); }
}
/** Where the player is in the window (the field with the typing in it, the ring of a keyboard or controller), by a
 *  name that survives the window being drawn again. */
const placeOf = e => (!e || !e.dataset ? null : e.id ? '#' + e.id : e.dataset.amt ? `[data-amt="${e.dataset.amt}"]` : e.dataset.add ? `[data-add="${CSS.escape(e.dataset.add)}"]` : e.dataset.tab ? `[data-tab="${e.dataset.tab}"]` : e.dataset.k ? `[data-k="${CSS.escape(e.dataset.k)}"]` : null);
function keepingPlace(draw) {
	const L = layer(), a = document.activeElement, nav = window.__focusnav, typed = a && L.contains(a) && /^(INPUT|TEXTAREA)$/.test(a.tagName) ? { at: placeOf(a), v: a.value, s: a.selectionStart, e: a.selectionEnd } : null;
	const ring = nav && nav.ringOn && nav.focused && L.contains(nav.focused) ? placeOf(nav.focused) : null;
	draw();
	if (ring) { const e = L.querySelector(ring); if (e && !e.disabled) { try { nav.focusTo(e); nav.showRing(); } catch (x) { /* the navigator finds the nearest stop itself */ } } }
	if (typed && typed.at) { const e = L.querySelector(typed.at); if (e) { try { e.focus(); e.value = ''; e.value = typed.v;   /* (set after the focus: the caret is then at the end, where an amount is typed) */ if (e.type !== 'number') e.setSelectionRange(typed.s, typed.e); } catch (x) { e.value = typed.v; } } }
}
const sideOf = () => (T.role === 'a' ? ['A', 'B'] : ['B', 'A']);
function drawWindow() { keepingPlace(drawWindowNow); }
function drawWindowNow() {
	T.screen = 'window'; TRADE.check();
	const L = layer(), t = T.trade, [me, them] = sideOf(), iLock = !!(t && t['accept' + me]), theyLock = !!(t && t['accept' + them]), counting = !!(t && t.goIn != null);
	const theirs = offerRows(t ? t['offer' + them] : null), mine = offerRows(T.mine);
	const slot = (r, mineSide) => `<button type="button" class="slot${r.fixed ? ' fixed' : ''}" data-k="${mineSide ? 'mine:' : 'theirs:'}${esc(r.key)}" ${mineSide && !r.fixed ? '' : 'disabled'} title="${mineSide ? 'Take one back' : ''}"><span class="si">${r.icon}</span><span class="sn">${esc(r.name)}${r.sub ? `<small>${esc(r.sub)}</small>` : ''}</span><b class="sc">×${num(r.n)}</b><span class="sv" data-v="${r.v || 0}">${starText(r.v || 0)}</span></button>`;
	// (each side's total worth in stars, under its name: what the two offers come to, side by side)
	const half = (who, rows, locked, mineSide) => `<div class="half ${mineSide ? 'mine' : 'theirs'}${locked ? ' locked' : ''}" data-side="${mineSide ? 'mine' : 'theirs'}"><div class="who">${esc(who)}${locked ? '<span class="lk">LOCKED IN</span>' : ''}<span class="tot" data-total="${rows.total || 0}">${starText(rows.total || 0)}</span></div><div class="slots">${rows.map(r => slot(r, mineSide)).join('') || '<p class="none">Nothing offered yet</p>'}</div></div>`;
	const status = counting ? `Trading in <b id="tcount">4</b>… <small>either of you can still back out</small>` : iLock && !theyLock ? `Waiting for ${esc(T.other)} to lock in` : theyLock && !iLock ? `<b>${esc(T.other)}</b> has locked in. Check their side, then lock in.` : 'Put up what you offer, then lock in. Changing an offer unlocks both of you.';
	const box = h('div', 'tw win' + (counting ? ' counting' : ''));
	box.innerHTML = `<h2>Trading with ${esc(T.other)}</h2>
		<div class="table">${half(INV.name || 'You', mine, iLock, true)}<div class="divider" aria-hidden="true"><i></i></div>${half(T.other, theirs, theyLock, false)}</div>
		<div class="status" id="tstatus" role="status">${status}</div>
		<div class="row"><button type="button" class="btn ${iLock ? 'ghost' : 'go'}" id="tlock" data-k="lock">${iLock ? 'Unlock' : 'Lock in'}</button><button type="button" class="btn danger" id="tcancel" data-k="cancel">Cancel trade</button></div>
		<div class="picker" id="tpick"></div>`;
	L.innerHTML = ''; L.appendChild(box);
	$('tlock').addEventListener('click', async () => { clearTimeout(T.sendT); if (T.sending) await new Promise(r => setTimeout(r, 300)); const r = await call('trade-lock', { id: T.id, accepted: !iLock, count: true }); if (r && r.error) toast(r.error); if (r && r.trade) take(r.trade); });
	$('tcancel').addEventListener('click', async () => { const r = await call('trade-cancel', { id: T.id }); if (r && r.trade) take(r.trade); else closeTrade(); });
	for (const b of box.querySelectorAll('.half.mine .slot:not(.fixed)')) b.addEventListener('click', () => { const key = b.dataset.k.slice(5); setPut(key, /^(stars|dust|gold|mscoins|mst1|mst10|owmoney|owcoins)$/.test(key) ? 0 : put(key) - 1); });
	drawPicker(iLock || counting);
}
/** My things, to put up: currencies by amount, cards and packs one press at a time. */
function drawPicker(lockedIn) {
	const p = $('tpick'); if (!p) return;
	const tabs = [['money', 'Currencies'], ['packs', 'Packs'], ['bc', 'Battlecards cards'], ['pk', 'Pocket cards'], ['fig', 'Poketactica'], ['b3', 'b333ps'], ['ow', 'Overworld']];
	const amount = x => { const [k, ico, l] = x.split(':'); return `<label class="amt"><span class="si">${ico}</span><span>${l} <small>you have ${num(have(k))}</small></span><input type="number" inputmode="numeric" min="0" max="${have(k)}" value="${put(k) || ''}" placeholder="0" data-amt="${k}" aria-label="${l} to offer"></label>`; };
	let html = `<div class="tabs">${tabs.map(([k, l]) => `<button type="button" class="tab${T.tab === k ? ' on' : ''}" data-tab="${k}">${l}</button>`).join('')}</div>`;
	if (lockedIn) html += '<p class="note">You are locked in. Unlock to change your offer.</p>';
	else if (T.tab === 'money') html += ['stars:★:Stars', 'dust:✦:Dust', 'gold:●:Gold', ...(INV.ms ? MS.map(m => `${m[0]}:${m[3]}:${m[4]}s`) : [])].map(x => { const [k, ico, l] = x.split(':'); return `<label class="amt"><span class="si">${ico}</span><span>${l} <small>you have ${num(have(k))}</small></span><input type="number" inputmode="numeric" min="0" max="${have(k)}" value="${put(k) || ''}" placeholder="0" data-amt="${k}" aria-label="${l} to offer"></label>`; }).join('');
	else if (T.tab === 'ow' && T.owWhy) html += `<p class="note" id="owwhy">${esc(T.owWhy)}</p>`;
	else {
		let rows = [];
		if (T.tab === 'ow') {
			html += '<p class="note">These are in your overworld game on this device. They leave it when the trade is carried out; what you receive is put in it (Pokémon in your PC box).</p>' + ['owmoney:$:Overworld money', 'owcoins:◎:Game Corner coins'].map(amount).join('');
			INV.ow.party.forEach((m, i) => rows.push(['mon:party:' + i, monName(m), 'in your party']));
			INV.ow.box.forEach((m, i) => rows.push(['mon:box:' + i, monName(m), 'in your PC box']));
			for (const id of Object.keys(INV.ow.bag)) if (itemTradeable(id)) rows.push(['item:' + id, nameOf(id), 'item']);   // (key and story items stay: the server refuses them too)
		}
		else if (T.tab === 'packs') { rows.push(['bcpacks', 'Battlecards pack', 'Battlecards']); if (INV.pk) { rows.push(['pkpacks', 'Pocket pack (any booster)', 'Pocket Enhanced']); for (const id of Object.keys(INV.pk.own || {})) rows.push(['own:' + id, boosterName(id) + ' pack', 'Pocket Enhanced']); } }
		else if (T.tab === 'fig') rows = [...myFigs().map(f => ['fig:' + f.id, figName(f), 'figurine']), ...myPt().map(x => ['pt:' + x.k + ':' + x.uid, ptName(x), ptSub(x)])];   // (figurines, then every good in the bag: one a figurine wears comes off first)
		else if (T.tab === 'b3') { html += '<p class="note">What is on your account. To add more, send it from the phone\'s Inventory in the game, then sleep.</p>'; rows = INV.b3.map(x => ['b3:' + x.id, b3Name(x.id), b3Grown(x.id) ? '' : 'trade only']); }
		else if (T.tab === 'bc') rows = Object.keys(INV.bc.cards).map(id => ['bc:' + id, (BCNAMES && BCNAMES[id]) || id, '']);
		else if (INV.pk) rows = Object.keys(INV.pk.prints).map(id => ['pk:' + id, printName(id), id]);
		const q = T.q.trim().toLowerCase();
		rows = rows.filter(r => have(r[0]) > 0 && (!q || r[1].toLowerCase().includes(q))); if (T.tab !== 'ow' && T.tab !== 'fig') rows.sort((a, b) => a[1].localeCompare(b[1]));
		if (T.tab === 'bc' || T.tab === 'pk') html += `<input type="search" class="find" id="tfind" placeholder="Search your cards" value="${esc(T.q)}" aria-label="Search your cards">`;
		html += `<div class="have">${rows.slice(0, 80).map(r => `<button type="button" class="hv" data-add="${esc(r[0])}" ${put(r[0]) >= have(r[0]) && !/^(mon|fig|pt):/.test(r[0]) ? 'disabled' : ''}><span class="sn">${esc(r[1])}${r[2] ? `<small>${esc(r[2])}</small>` : ''}</span><b class="sc">${put(r[0]) ? put(r[0]) + ' / ' : ''}${num(have(r[0]))}</b></button>`).join('') || '<p class="none">Nothing here to offer</p>'}${rows.length > 80 ? `<p class="note">${rows.length - 80} more: search to narrow them down.</p>` : ''}</div>`;
	}
	p.innerHTML = html;
	for (const b of p.querySelectorAll('[data-tab]')) b.addEventListener('click', () => { T.tab = b.dataset.tab; T.q = ''; drawPicker(lockedIn); });
	for (const i of p.querySelectorAll('[data-amt]')) i.addEventListener('change', () => setPut(i.dataset.amt, i.value));
	for (const b of p.querySelectorAll('[data-add]')) b.addEventListener('click', () => { const k = b.dataset.add; setPut(k, /^(mon|fig|pt):/.test(k) && put(k) ? 0 : put(k) + 1); });   // (a Pokémon or a figurine put up: press again to take it back)
	const f = $('tfind'); if (f) f.addEventListener('input', () => { T.q = f.value; const at = f.selectionStart; drawPicker(lockedIn); const g = $('tfind'); if (g) { g.focus(); try { g.setSelectionRange(at, at); } catch (e) { /* not a text field */ } } });
}

/** The trade is being carried out: a link-cable scene. My bundle travels down the cable one way, theirs the other;
 *  they pass in the middle. The scene ends when it has run AND the server says the trade is done. */
function playScene() {
	T.screen = 'scene'; TRADE.check();
	clearInterval(T.tickT);
	const L = layer(), t = T.trade, [me, them] = sideOf(), mine = offerRows(t['offer' + me]), theirs = offerRows(t['offer' + them]);
	const ball = rows => (rows[0] ? rows[0].icon : '·');
	const box = h('div', 'tw scene');
	box.innerHTML = `<h2>Trading…</h2>
		<div class="cable" aria-hidden="true">
			<div class="unit left"><div class="screen">${esc((INV.name || 'You').slice(0, 10))}</div><div class="pad"><i></i><b></b><b></b></div></div>
			<div class="wire"><span class="pulse out">${ball(mine)}</span><span class="pulse in">${ball(theirs)}</span></div>
			<div class="unit right"><div class="screen">${esc(T.other.slice(0, 10))}</div><div class="pad"><i></i><b></b><b></b></div></div>
		</div>
		<div class="status" id="tstatus" role="status">${esc(INV.name || 'You')} and ${esc(T.other)} are trading. Do not close this page.</div>`;
	L.innerHTML = ''; L.appendChild(box);
	const started = Date.now(), calm = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })(), MIN = calm ? 400 : 4200;
	const wait = () => {
		if (!T.id) return; const cur = T.trade;
		if (cur.cancelled) { drawEnd(false); return; }
		if (cur.phase === 'wait') { const s = $('tstatus'), [me2] = sideOf(); if (s) s.textContent = owes(cur['offer' + me2]) && !cur['depo' + me2] ? 'Handing over what you put up from the overworld…' : `Waiting for ${T.other}'s overworld game to hand over what was offered there (${Math.ceil((cur.waitLeft || 0) / 1000)} s)…`; }
		if (cur.done && Date.now() - started >= MIN) { drawEnd(true); return; }
		setTimeout(wait, 200);
	};
	wait();
}
async function drawEnd(done) {
	T.screen = 'end'; TRADE.check();
	clearTimeout(T.timer); clearInterval(T.tickT);
	const L = layer(), t = T.trade, [me, them] = sideOf(), got = done ? offerRows(t['offer' + them]) : [], gave = done ? offerRows(t['offer' + me]) : [];
	const list = rows => (rows.length ? rows.map(r => `<li><span class="si">${r.icon}</span> ${esc(r.name)} <b>×${num(r.n)} · ${starText(r.v || 0)}</b></li>`).join('') : '<li class="none">nothing</li>');
	const box = h('div', 'tw end ' + (done ? 'ok' : 'off'));
	box.innerHTML = done ? `<h2>Trade complete!</h2><div class="table"><div class="half"><div class="who">You received</div><ul id="tgot">${list(got)}</ul></div><div class="divider" aria-hidden="true"><i></i></div><div class="half"><div class="who">${esc(T.other)} received</div><ul id="tgave">${list(gave)}</ul></div></div>${owes(t['offer' + them]) ? '<p class="note" id="towsay">What came from the overworld is put in your overworld game (Pokémon in your PC box).</p>' : ''}<div class="row"><button type="button" class="btn go" id="tdone" data-k="done">Done</button></div>`
		: `<h2>Trade cancelled</h2><p class="note" id="twhy">${esc((t && t.why) || 'The trade did not happen.')} Everything that was put up is back with its owner.</p><div class="row"><button type="button" class="btn" id="tdone" data-k="done">Close</button></div>`;
	L.innerHTML = ''; L.appendChild(box);
	$('tdone').addEventListener('click', async () => { closeTrade(); await loadInventory(); render(); });
	// what I own now. Things from the overworld that arrived, or came back, are taken into the save here when that is safe
	// (ow_handover.js); when it is not (the game is running, or this device is behind), the game takes them in itself.
	const moved = owes(t.offerA) || owes(t.offerB), s = moved ? await HO.settle() : null, say = $('towsay');
	if (moved && !s && say) say.textContent = 'What came from the overworld waits for you there: open the game on this device to collect it.';
	await loadInventory(); render();
}
// Back (Esc; X on a keyboard and the cancel button of a controller arrive as Esc, site/focusnav.js): closes the list of
// friends and the end screen. In the trade window itself it only leaves a field being typed in: a trade is cancelled
// with its own button, never by a stray press.
addEventListener('keydown', ev => {
	if (ev.key !== 'Escape' || !layer() || layer().hidden) return;   // (no trade layer: a page that only borrows the pickers, site/bets.js)
	const tw = layer().querySelector('.tw'); if (!tw) return;
	if (tw.classList.contains('lobby')) { ev.preventDefault(); closeTrade(); const b = $('open-trade'); if (b && window.__focusnav && window.__focusnav.ringOn) window.__focusnav.focusTo(b); }
	else if (tw.classList.contains('end')) { ev.preventDefault(); const d = $('tdone'); if (d) d.click(); }
});
let toastT = 0;
function toast(msg) { const e = $('toast'); e.textContent = msg; e.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { e.hidden = true; }, 3800); }

// ------------------------------------------------------------------ selling (inventory/sell.js draws; this says what a key IS)
/**
 * What a tile's data-sell key stands for, as the sell ribbon needs it, or null:
 *   { name, n (how many can be sold), amount? (a currency: ask how many), why? (why not now), lose: [what goes with it],
 *     offer(count) -> the offer the server is sent, value(count) -> its stars as the page works them out (the server's are the ones paid) }
 */
function sellableOf(key) {
	const [k, id] = String(key || '').split(/:(.*)/s);
	// (b333ps: what he grew sells; what a shop sold him is traded, and says so)
	if (k === 'b3') { const n = have(key); return { name: b3Name(id), n, why: !n ? 'It is not on your account.' : b3Grown(id) ? '' : 'It was bought in a shop: it can be traded, not sold for stars.', lose: [], offer: c => ({ b3: [{ id, n: c }] }), value: c => b3Value(id, c) || 0 }; }
	if (k === 'fig') {
		const f = INV.fg && INV.fg.figs[id]; if (!f) return null;
		const worn = f.held && PT_HELD[f.held] ? PT_HELD[f.held].name : '';
		return { name: figName(f), n: 1, why: worn ? `Take off its ${worn} first.` : '', lose: ['Its moves, and every level they have gained, go with it.'], offer: () => ({ fg: [id] }), value: () => starValue({ kind: 'figurine', fig: f }) || 0 };
	}
	if (k === 'ptrow') {
		const [g, rid] = id.split(/:(.*)/s);
		// (the loose ones this row stands for, the least valuable first: "sell 1" never takes the best one)
		const mine = myPt().filter(x => (g === 'i' ? x.k === 'item' && x.id === rid : g === 'g' ? x.k === 'gem' && x.gem === rid : x.k === 'store' && x.id === rid)).sort((a, b) => (ptValue(a) || 0) - (ptValue(b) || 0));
		if (!mine.length) return { name: g === 'g' ? ptGemName(rid) : (ptDefs(rid) || PT_MM[rid] || {}).name || rid, n: 0, why: g === 'g' ? 'Set in an item: take it out first.' : 'Take it off the figurine first.', lose: [], offer: () => ({}), value: () => 0 };
		const top = mine[mine.length - 1];
		return { name: ptName({ ...mine[0], lv: 1 }), n: mine.length, lose: [mine.length > 1 && top.lv > 1 ? `"Sell 1" sells the lowest one; "Sell all" includes the Lv ${top.lv}.` : top.lv > 1 ? `It is Lv ${top.lv}${top.gems && top.gems.length ? ', with ' + top.gems.length + (top.gems.length === 1 ? ' gemstone' : ' gemstones') + ' in it' : ''}: that goes with it.` : ''],
			offer: c => ({ pt: mine.slice(0, c).map(x => ({ k: x.k, uid: x.uid })) }), value: c => mine.slice(0, c).reduce((a, x) => a + (ptValue(x) || 0), 0) };
	}
	// THE OVERWORLD'S THINGS (stage 3): the game hands them over itself, on this device (overworld/ow_handover.js), so the
	// sale is asked for (inv-sell answers `handover`), taken out of the save by the game's own code, then paid.
	const owSell = (offerOf) => async (c) => {
		const why = await HO.whyNot(); if (why) return { error: why };
		const offer = offerOf(c), ask = await call('inv-sell', { offer });
		if (!ask || ask.error || !ask.handover) return ask || { error: 'the account could not be reached' };
		const r = await HO.sellHandOver(ask.id, offer);
		return r.ok ? { ok: true, stars: r.stars, sale: r.sale } : { error: r.why };
	};
	if (INV.owBehind && (k === 'ow' || (k === 'cur' && (id === 'money' || id === 'coins')))) return { name: 'This', n: 0, why: OW_BEHIND, lose: [], offer: () => ({}), value: () => 0 };
	if (k === 'ow') {
		const [kind, rest] = id.split(/:(.*)/s);
		if (kind === 'mon') {
			const [z, i] = rest.split(':'), list = z === 'party' ? INV.ow.party : INV.ow.box, m = list[+i]; if (!m) return null;
			const last = z === 'party' && INV.ow.party.length <= 1;
			const one = () => ({ pokemon: [{ ...JSON.parse(JSON.stringify(m)), _src: rest }] });
			return { name: monName(m), n: 1, why: last ? 'Your last Pokémon in the party stays with you.' : '', lose: ['It leaves your overworld game for good.'], offer: one, value: () => starValue({ kind: 'pokemon', mon: m }) || 0, sell: owSell(one) };
		}
		if (kind === 'item') {
			const n = INV.ow.bag[rest] || 0; if (!n || !itemTradeable(rest)) return null;
			const some = c => ({ items: [{ id: rest, count: c }] });
			return { name: nameOf(rest), n, lose: [], offer: some, value: c => starValue({ kind: 'item', id: rest, n: c }) || 0, sell: owSell(some) };
		}
		return null;
	}
	if (k === 'cur' && (id === 'money' || id === 'coins')) {
		const n = (id === 'money' ? INV.ow.money : INV.ow.coins) || 0, some = c => ({ [id]: c });
		return { name: id === 'money' ? 'Overworld money' : 'Game Corner coins', n, amount: true, why: n > 0 ? '' : 'You have none.', lose: [], offer: some, value: c => (c > 0 ? starValue({ kind: id, n: c }) || 0 : 0), sell: owSell(some) };
	}
	if (k === 'cur') {
		const C = { dust: ['Dust', () => INV.bc.dust, c => ({ dust: c }), c => starValue({ kind: 'dust', n: c })], gold: ['Gold', () => INV.bc.gold, c => ({ gold: c }), c => starValue({ kind: 'gold', n: c })],
			bcpacks: ['Battlecards packs', () => INV.bc.packs, c => ({ packs: c }), c => starValue({ kind: 'bc-pack', n: c })], pkpacks: ['Pocket packs', () => (INV.pk ? INV.pk.packs : 0), c => ({ pk: { packs: c } }), c => starValue({ kind: 'pk-pack', n: c })],
			mscoins: ['MicaSurvivor coins', () => (INV.ms ? INV.ms.coins : 0), c => ({ ms: { coins: c } }), c => starValue({ kind: 'ms-coins', n: c })], mst1: ['MicaSurvivor tickets', () => (INV.ms ? INV.ms.t1 : 0), c => ({ ms: { t1: c } }), c => starValue({ kind: 'ms-t1', n: c })],
			mst10: ['MicaSurvivor 10-pull tickets', () => (INV.ms ? INV.ms.t10 : 0), c => ({ ms: { t10: c } }), c => starValue({ kind: 'ms-t10', n: c })] }[id];
		if (!C || !INV.signedIn) return null;
		const n = C[1]() || 0;
		return { name: C[0], n, amount: true, why: n > 0 ? '' : 'You have none.', lose: [], offer: C[2], value: c => (c > 0 ? C[3](c) || 0 : 0) };
	}
	return null;
}
let SELL = null;

// ------------------------------------------------------------------ start
export async function start() {
	await loadItemIcons('../overworld/');
	await loadInventory(); render();
	if (INV.signedIn && Object.keys(INV.bc.cards).length) bcNames().then(() => { if (!T.id) render(); });   // (the Battlecards cards' worth needs their rarities)
	window.__inventory = { ready: true, inv: () => INV, trade: () => (T.id ? { id: T.id, role: T.role, other: T.other, trade: T.trade, mine: T.mine, scene: T.scene } : null), reload: async () => { await loadInventory(); render(); }, sell: () => (SELL ? SELL.state() : null), sellableOf };
	if (INV.signedIn) { SELL = initSell({ root: $('wrap'), call, toast, sellableOf, onChange: async () => { await loadInventory(); render(); }, onOwBack: async () => { const s = await HO.settle(); return !!(s && s.got.length); } }); SELL.refresh(); }
	if (INV.signedIn) { HO.settle().then(async s => { if (s && (s.got.length || s.restored)) { toast(s.got.length ? 'Something from a trade was put in your overworld game.' : 'A trade did not go through: what you put up is back in your overworld game.'); await loadInventory(); render(); } }); }   // (arrivals from a trade made elsewhere)
	if (INV.signedIn) { const mine = await call('trade-mine'); if (mine && mine.tradeId) openWindow(mine.tradeId, mine.role || 'a', mine.trade ? (mine.role === 'b' ? mine.trade.a : mine.trade.b) : '', mine.trade); }   // (a trade I was in before a reload)
}
