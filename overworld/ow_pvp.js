// ow_pvp.js — live PvP battles, async (mailbox) matches, card-trade offers, and multiplayer presence & world-visiting.
// Split out of main.js (Plans/MAIN_JS_SPLIT_PLAN.md, phase 3); cut and paste only.
import { megaStockAt } from './ow_mega.js';
import * as MP from '../battlecards/mpmode.js';
import * as Badges from './badges.js';
import * as Bag from './bag.js';
import * as BUI from './ow_menuskin.js';   // the menus' Balatro-style kit (battleui's API; the battle scene keeps battleui.js)
import { META, diveBob, getImage } from './engine.js';
import { battle, dialog, player, pvp, sctx, world } from './ow_core.js';
import { anyMenuOpen, menuChrome } from './ow_menus.js';
import { S } from './ow_state.js';
import { saveParty } from './party.js';
import { safeLoad, safeSave } from './safestore.js';
import * as TL from './ow_tradelog.js';
// main.js's own declarations (a safe cycle: only used inside functions)
import { battleLabel, frontier } from './ow_frontier.js';
import { getBox, setBox, shopMenu } from './ow_menukeys.js';
import { mailMenu, openDeckSelect } from './ow_screens.js';
import { POS_KEY, savePos } from './ow_input.js';
import { saveBeforeLeave } from './ow_leaveguard.js';
import { TRADE_CATS, TRADE_STEPS, deckSelect, emptyOffer, trade } from './ow_menustate.js';
import * as Stars from '../site/stars.js';
import { observe } from '../site/machine.js';
import { moveToMap } from './ow_transitions.js';
import { GATE_TEXT, blocksEntry } from './johkanto_gate.js';
import { loadMapRegions } from './region_sync.js';
import { shutToVisits } from './regions_extra.js';
import {
	MP_ON,
} from './main.js';

// ---------- live PvP battles ----------
// build a self-contained party snapshot the PvP engine can resolve without
// any of our client-only data (move power/type/category baked in)
export function pvpParty() {
	if (!S.party || !battle.data) return [];
	return S.party.filter(m => m.curHP > 0).slice(0, 6).map(m => ({
		speciesId: m.speciesId, name: m.name, level: m.level, types: m.types, sprite: m.sprite,
		weightkg: battle.data.species[m.speciesId]?.weightkg || 50, // Low Kick family
		stats: { ...m.stats }, maxHP: m.maxHP, curHP: m.curHP, status: m.status || null,
		moves: m.moves.map(mv => {
			const info = battle.data.moves[mv.id] || {};
			return { id: mv.id, name: mv.name, pp: mv.pp, maxPp: mv.maxPp,
				type: info.type || 'Normal', power: info.power || 0,
				category: info.category || 'Status', acc: info.acc ?? 100, priority: info.priority || 0 };
		}),
	}));
}
// my card deck + class for a live card duel (from the account's saved decks)
async function cardParty() {
	let st;
	try { st = await MP.freshState(); } catch (e) { st = MP.cachedState(); }
	if (!st || !st.decks) return null;
	const saved = localStorage.getItem('magepunk_class_v1') || '';
	const list = Array.isArray(st.decks) ? st.decks : [];
	const valid = list.filter(d => d && Array.isArray(d.cards) && d.cards.length >= 40);
	if (!valid.length) return null;
	const pick = valid.find(d => d.classId === saved) || valid[0];
	return { deck: pick.cards, classId: pick.classId };
}
// leaving for Battlecards: save where you stand first (savePos otherwise writes only
// on a map change, so the return trip put you back at the last door — the CARDS
// menu's CHALLENGE FRIEND went this way)
export const goCardDuel = id => { saveBeforeLeave(); location.href = '/battlecards/?cardpvp=' + encodeURIComponent(id) + '&mp=1'; };

// on boot, offer to rejoin a battle left in progress (e.g. after a refresh).
// Declining forfeits so the opponent isn't left waiting out the abandon timer.
export async function checkRejoin() {
	if (!MP_ON) return;
	let data;
	try { data = await MP.call('my-current-match'); } catch (e) { return; }
	if (!data || !data.match) return;
	const { id, type } = data.match;
	const what = type === 'card' ? 'card duel' : 'POKeMON battle';
	dialog.open(`You left a ${what} in progress.  Z=Rejoin  X=Forfeit`, (declined) => {
		if (declined === 'x') { MP.call('leave-match', { id, type }).catch(() => {}); return; }
		if (type === 'card') goCardDuel(id);
		else enterMatch(id, false);
	});
}

// THE PREMIUM COUNTER: the league Centers' clerk sells the high-end goods once
// the JOHTO crown opens the postgame — the money sink JohKanto's outsized
// payouts never had. STATIC stock by design: the dailies system was
// deliberately skipped (standing user call), so no restock timers here.
const PREMIUM_STOCK = ['rarecandy', 'maxpotion', 'maxrevive', 'abilitycapsule',
	'adamantmint', 'modestmint', 'jollymint', 'timidmint', 'carefulmint'];
const PREMIUM_MAPS = new Set(['MAP_INDIGO_PLATEAU_POKECENTER_1F', 'MAP_SILVER_CAVE_POKECENTER_1F']);
export function shopStockNow() {
	if (shopMenu.open && shopMenu.only) return shopMenu.only.filter((x) => Bag.ITEMS[x]);   // (a script's own list is all there is)
	const id = world.current?.map?.id;
	const stock = PREMIUM_MAPS.has(id) && Badges.isChampion('JOHTO')
		? [...Bag.SHOP_STOCK, ...PREMIUM_STOCK] : Bag.SHOP_STOCK;
	// the League counters sell MEGA STONES to that region's champion (ow_mega.js)
	const mega = megaStockAt(id);
	// (a clerk's own goods, from its decomp list: overworld/mart_extras.js, set when its script opened the counter)
	const own = shopMenu.open && Array.isArray(shopMenu.extra) ? shopMenu.extra.filter((x) => Bag.ITEMS[x]) : [];
	return mega.length || own.length ? [...stock, ...own, ...mega] : stock;
}

// ---- mail battles (correspondence Pokémon) ----
export async function refreshMail() {
	if (!MP_ON) return null;
	try {
		const d = await MP.call('async-list');
		const rows = (d.matches || []).filter(m => m.game === 'pokemon');
		S.mailWaiting = rows.filter(m => m.yourTurn || m.yourInvite).length;
		mailMenu.rows = rows;
		return rows;
	} catch (e) { return null; }
}
export async function openMailbox() {
	mailMenu.open = true; mailMenu.idx = 0; mailMenu.loading = true;
	await refreshMail();
	mailMenu.loading = false;
}
export async function sendMailChallenge(f) {
	const snap = pvpParty();
	if (!snap.length) { dialog.open('Your POKeMON need to be healthy to battle!'); return; }
	const r = await MP.call('async-create', { to: f.username, game: 'pokemon', party: snap })
		.catch(e => ({ error: e.message || 'could not send' }));
	if (r.error) { dialog.open(r.error); return; }
	await refreshMail();
	dialog.open(`Mail battle sent to ${f.username}!\n\nThey can answer whenever — check MAIL for their reply.`);
}
export async function mailAccept(row) {
	const snap = pvpParty();
	if (!snap.length) { dialog.open('Your POKeMON need to be healthy to battle!'); return; }
	const r = await MP.call('async-accept', { id: row.id, party: snap })
		.catch(e => ({ error: e.message || 'could not accept' }));
	if (r.error) { dialog.open(r.error); return; }
	await refreshMail();
	enterAsyncMatch(row.id);
}
// open a correspondence match in the normal PvP view (async mode)
export async function enterAsyncMatch(id) {
	const d = await MP.call('async-get', { id }).catch(() => null);
	if (!d || d.error || !d.match?.pk) { dialog.open('That mail battle is not ready yet.'); return; }
	mailMenu.open = false;
	await pvp.start(id, d.match.pk, d.you, false, () => { refreshMail(); }, { async: true });
}
export function mailKey(k) {
	const rows = mailMenu.rows;
	const n = rows.length + 1; // + CLOSE
	if (k === 'ArrowUp') mailMenu.idx = (mailMenu.idx + n - 1) % n;
	if (k === 'ArrowDown') mailMenu.idx = (mailMenu.idx + 1) % n;
	if (k === 'x' || k === 'Escape') { mailMenu.open = false; return; }
	if (k === 'z' || k === 'Enter') {
		if (mailMenu.idx >= rows.length) { mailMenu.open = false; return; }
		const row = rows[mailMenu.idx];
		if (!row) return;
		if (row.yourInvite) { mailAccept(row); return; }
		if (row.status === 'invited') { dialog.open(`Waiting for ${row.players.find(p => p !== S.mpAccount?.username)} to accept.`); return; }
		enterAsyncMatch(row.id);
	}
}
export function drawMailMenu(W, H) {
	const u = H / 480;
	menuChrome(W, H, u, 'MAIL BATTLES', mailMenu.loading ? 'Checking the mailbox…'
		: S.mailWaiting ? `${S.mailWaiting} waiting on you.` : 'Battle a turn at a time — no need to both be online.');
	const me = S.mpAccount?.username;
	const rows = mailMenu.rows.map((m, i) => {
		const opp = m.players.find(p => p !== me) || '?';
		const sub = m.status === 'over'
			? (m.winner == null ? 'cancelled' : m.winner === me ? 'you won!' : `${opp} won`)
			: m.yourInvite ? 'they challenged you — tap to accept'
			: m.status === 'invited' ? 'waiting for them to accept'
			: m.yourTurn ? `YOUR MOVE — turn ${m.turnNumber}`
			: `waiting on ${opp} — turn ${m.turnNumber}`;
		return { id: 'mail:' + i, label: `vs ${opp}`, sub };
	});
	rows.push({ id: 'mail:' + mailMenu.rows.length, label: 'CLOSE', sub: '' });
	if (!mailMenu.rows.length && !mailMenu.loading) {
		sctx.fillStyle = BUI.C.dim;
		sctx.font = `${Math.round(13 * u)}px m6x11plus, monospace`;
		sctx.fillText('No mail battles — challenge a friend with MAIL BATTLE.', 24 * u, 300 * u);
	}
	rows.forEach((r, i) => {
		const b = { id: r.id, x: 24 * u, y: (78 + i * 52) * u, w: W - 48 * u, h: 46 * u,
			label: r.label, sub: r.sub, kbSel: mailMenu.idx === i };
		S.menuUi.push(b);
		BUI.button(sctx, b, S.menuHover === r.id || mailMenu.idx === i, u);
	});
}

export let pendingChallengeTo = null; // username we challenged, polling for accept
export async function sendChallenge(f) {
	const snap = pvpParty();
	if (!snap.length) { dialog.open('Your POKeMON need to be healthy to battle!'); return; }
	await MP.call('challenge', { to: f.username, battleType: 'pokemon', party: snap });
	pendingChallengeTo = f.username;
	dialog.open(`Challenge sent to ${f.username}!\n\nWaiting for them to accept…`);
}
export async function sendCardChallenge(f) {
	// deck-selection phase: pick which deck to bring, then send the challenge
	openDeckSelect('Pick a deck to battle with', async (picked) => {
		await MP.call('challenge', { to: f.username, battleType: 'card',
			party: { deck: picked.deck, classId: picked.classId, commander: picked.commander || null, companion: picked.companion || null } });
		pendingChallengeTo = f.username;
		dialog.open(`Card battle challenge sent to ${f.username}!\n\nWaiting for them to accept…`);
	});
}
// ---- trade: request → the other player accepts → both offer/lock/confirm ----
export async function startTrade(f) {
	try { await MP.call('challenge', { to: f.username, battleType: 'trade' }); }
	catch (e) { dialog.open('Could not send a trade request.'); return; }
	dialog.open(`Trade request sent to ${f.username}!\n\nWaiting for them to accept…`);
	const t0 = Date.now();
	const wait = setInterval(async () => {
		if (Date.now() - t0 > 60000 || trade.open) { clearInterval(wait); return; }
		try {
			const r = await MP.call('trade-mine');
			if (r && r.tradeId) { clearInterval(wait); openTradeWindow(r.tradeId, 'a', f.username); }
		} catch (e) {}
	}, 1200);
}
function openTradeWindow(id, role, them) {
	Object.assign(trade, {
		open: true, id, role, them: them || 'PLAYER', mine: emptyOffer(), theirs: emptyOffer(),
		myAccept: false, theirAccept: false, done: false, applied: false, cat: 0, idx: 0,
		status: 'Put up what you offer, then LOCK IN.', phase: 'talk', pk: null, handing: false,
		step: 0, goAt: 0, scene: 0, stars: Stars.stars(), ms: null, final: null, worthMine: null, worthTheirs: null,
	});
	// what things are worth in stars (site/values.js), and which items may be traded: key and story items may not
	if (!trade.val) import('../site/values.js').then(m => { trade.val = m; rebuildTradeRows(); }).catch(() => {});
	// what I hold on the account besides cards: the star wallet, and MicaSurvivor's coins and tickets
	Stars.sync((a, b) => MP.call(a, b)).then(() => { if (trade.id === id) { trade.stars = Stars.stars(); rebuildTradeRows(); } }).catch(() => {});
	MP.call('micasurvivor-save-get', {}).then(r => { if (trade.id === id && r && r.save) { trade.ms = { coins: r.save.coins || 0, t1: (r.save.tickets && r.save.tickets.t1) || 0, t10: (r.save.tickets && r.save.tickets.t10) || 0 }; rebuildTradeRows(); } }).catch(() => {});
	if (!trade.pkc) import('../pocketenhanced/js/collection.js').then(m => { trade.pkc = m; rebuildTradeRows(); }).catch(() => {});
	// my Pocket Enhanced cards and packs, as my account holds them (and their names, from that game's own card list)
	MP.call('pkcol-get', {}).then(r => { if (trade.id === id && r && r.col) { trade.pk = r.col; rebuildTradeRows(); } }).catch(() => {});
	if (!trade.pkName) import('../pocketenhanced/js/trade.js').then(m => { trade.pkName = m.printName; rebuildTradeRows(); }).catch(() => {});
	rebuildTradeRows();
	// ("Trade request sent… waiting" has done its job: it used to stay on screen under the window)
	if (dialog.pages && !dialog.onClose) dialog.pages = null;
	if (trade.poll) clearInterval(trade.poll);
	trade.poll = setInterval(tradePoll, 800);
}
function closeTrade() {
	if (trade.poll) clearInterval(trade.poll);
	trade.poll = null; trade.open = false; trade.id = null;
	// (a closed screen keeps nothing of the trade it showed: these used to stay as they were until the next one opened)
	Object.assign(trade, { phase: 'talk', myAccept: false, theirAccept: false, goAt: 0, scene: 0, done: false, applied: false, handing: false, final: null, worthMine: null, worthTheirs: null });
	TRADE.check();
}
// The trade screen as a state machine, declared (site/machine.js: it watches, it does not run the screen).
const TRADE = observe('overworld.trade', {
	where: 'overworld/ow_pvp.js',
	states: ['closed', 'offers', 'countdown', 'carrying-out', 'handing-over', 'done', 'cancelled'],
	read() {
		if (!trade.open) return trade.id ? 'illegal: a trade is held with the screen closed' : 'closed';
		if (!trade.id) return 'illegal: the screen is open with no trade';
		if (trade.phase === 'cancelled') return 'cancelled';
		if (trade.done) return trade.applied ? 'done' : 'illegal: done but its arrivals were never asked for';
		if (trade.scene) return trade.phase === 'talk' ? 'illegal: the cable scene with the trade still being talked over' : trade.handing ? 'handing-over' : 'carrying-out';
		return trade.goAt ? 'countdown' : 'offers';
	},
	moves: { closed: ['offers'], offers: ['countdown', 'carrying-out', 'handing-over', 'done', 'cancelled', 'closed'], countdown: ['offers', 'carrying-out', 'handing-over', 'done', 'cancelled', 'closed'],
		'carrying-out': ['handing-over', 'done', 'cancelled', 'closed'], 'handing-over': ['carrying-out', 'done', 'cancelled', 'closed'], done: ['closed'], cancelled: ['closed'] },
	detail: () => ({ id: trade.id, with: trade.open ? trade.them : null, phase: trade.open ? trade.phase : null }),
});
async function cancelTrade() {
	const id = trade.id;
	closeTrade();
	if (id) { try { await MP.call('trade-cancel', { id }); } catch (e) {} }
}
async function toggleAccept() {
	trade.myAccept = !trade.myAccept;
	// (count: both locked in starts the four-second countdown, as in the Inventory's window; either can still back out)
	try { const r = await MP.call('trade-lock', { id: trade.id, accepted: trade.myAccept, count: true }); if (r.error && !r.trade) trade.status = r.error; if (r.trade) ingestTrade(r.trade); }
	catch (e) {}
}
// build the browsable inventory rows for the current category, plus offer/accept/cancel rows
function rebuildTradeRows() {
	const cat = TRADE_CATS[trade.cat], rows = [];
	if (cat === 'MONEY') {
		const st = MP.cachedState() || {}, o = trade.mine, amt = (key, label, owned, off) => rows.push({ kind: 'amt', key, label, owned, off });
		amt('stars', 'Stars', trade.stars, o.stars); amt('dust', 'Dust', st.dust || 0, o.dust); amt('gold', 'Gold', st.gold || 0, o.gold);
		amt('money', 'Money', Bag.getMoney(), o.money); amt('coins', 'Game Corner coins', Bag.getCoins(), o.coins);
		if (trade.ms) { amt('mscoins', 'MicaSurvivor coins', trade.ms.coins, o.ms.coins); amt('mst1', 'MicaSurvivor tickets', trade.ms.t1, o.ms.t1); amt('mst10', 'MicaSurvivor 10-pull tickets', trade.ms.t10, o.ms.t10); }
	} else if (cat === 'CARDS') {
		const coll = (MP.cachedState() || {}).collection || {};
		for (const [id, n] of Object.entries(coll)) {
			const off = trade.mine.cards[id] || 0;
			if (n > 0 || off) rows.push({ kind: 'card', id, label: prettyId(id), owned: n, off });
		}
		rows.sort((a, b) => a.label.localeCompare(b.label));
	} else if (cat === 'PACKS') {
		const st = MP.cachedState() || {};
		rows.push({ kind: 'pack', id: 'pack', label: 'Card Pack', owned: st.packs || 0, off: trade.mine.packs });
	} else if (cat === 'PK CARDS') {
		const prints = (trade.pk && trade.pk.prints) || {};
		for (const [id, n] of Object.entries(prints)) { const off = trade.mine.pk.prints[id] || 0; if (n > 0 || off) rows.push({ kind: 'pkcard', id, label: (trade.pkName ? trade.pkName(id) : id) + '  ' + id, owned: n, off }); }
		rows.sort((a, b) => a.label.localeCompare(b.label));
		if (!trade.pk) rows.push({ kind: 'note', label: 'No Pocket Enhanced collection on your account yet.' });
	} else if (cat === 'PK PACKS') {
		rows.push({ kind: 'pkpack', id: 'pkpack', label: 'Pocket Pack', owned: (trade.pk && trade.pk.packs) || 0, off: trade.mine.pk.packs });
		// packs of one booster stay packs of that booster
		for (const id of Object.keys((trade.pk && trade.pk.own) || {})) { const n = trade.pk.own[id] || 0, off = trade.mine.pk.own[id] || 0; if (n > 0 || off) rows.push({ kind: 'pkown', id, label: boosterLabel(id), owned: n, off }); }
	} else if (cat === 'POKeMON') {
		// (each with its worth in stars: site/values.js monValue, the species' rarity plus its level)
		const worth = m => (trade.val ? `  ${trade.val.starText(trade.val.starValue({ kind: 'pokemon', mon: m }))}` : '');
		S.party.forEach((m, i) => rows.push({ kind: 'mon', src: 'party:' + i, label: `${m.name} Lv.${m.level}${worth(m)}`, mon: m,
			off: trade.mine.pokemon.some(o => o._src === 'party:' + i) ? 1 : 0 }));
		getBox().forEach((m, i) => rows.push({ kind: 'mon', src: 'box:' + i, label: `${m.name} Lv.${m.level} (box)${worth(m)}`, mon: m,
			off: trade.mine.pokemon.some(o => o._src === 'box:' + i) ? 1 : 0 }));
	} else if (cat === 'ITEMS') {
		// key and story items are not offered (owner, 2026-11-19; the server refuses them too). Until site/values.js has
		// loaded there is no telling which those are, so the pocket waits for it.
		const bag = Bag.getBag();
		if (!trade.val) rows.push({ kind: 'note', label: 'Looking through your bag…' });
		else for (const [id, n] of Object.entries(bag)) {
			const off = (trade.mine.items.find(it => it.id === id) || {}).count || 0;
			if ((n > 0 || off) && trade.val.itemTradeable(id)) rows.push({ kind: 'item', id, label: `${Bag.nameOf(id)}  ${trade.val.starText(trade.val.starValue({ kind: 'item', id }))} each`, owned: n, off });
		}
	}
	rows.push({ kind: 'accept', label: trade.myAccept ? '✓ LOCKED IN (Z to unlock)' : 'LOCK IN' });
	rows.push({ kind: 'cancel', label: 'CANCEL TRADE' });
	trade.rows = rows;
	if (trade.idx >= rows.length) trade.idx = Math.max(0, rows.length - 1);
}
export const boosterLabel = id => { const b = trade.pkc && trade.pkc.BOOSTERS && trade.pkc.BOOSTERS.find(x => x.id === id); return (b ? b.name : id) + ' Pack'; };
/** A currency row's amount in my offer: read, and set (never more than I have). */
const AMT = { stars: [o => o.stars, (o, v) => { o.stars = v; }], dust: [o => o.dust, (o, v) => { o.dust = v; }], gold: [o => o.gold, (o, v) => { o.gold = v; }], money: [o => o.money, (o, v) => { o.money = v; }], coins: [o => o.coins, (o, v) => { o.coins = v; }],
	mscoins: [o => o.ms.coins, (o, v) => { o.ms.coins = v; }], mst1: [o => o.ms.t1, (o, v) => { o.ms.t1 = v; }], mst10: [o => o.ms.t10, (o, v) => { o.ms.t10 = v; }] };
function amtStep(r, dir) {
	const [get, set] = AMT[r.key], cur = get(trade.mine) || 0, cap = r.key === 'mst1' || r.key === 'mst10' ? 9999 : 10_000_000;
	// (a step past what I have stops at what I have: the last few hundred do not need a smaller step)
	const next = Math.max(0, Math.min(r.owned, cap, cur + dir * TRADE_STEPS[trade.step]));
	if (next === cur) return false; set(trade.mine, next); return true;
}
function offerAdd(r) {
	if (r.kind === 'amt') { if (amtStep(r, 1)) afterOfferChange(); return; }
	if (r.kind === 'pkown') { if ((trade.mine.pk.own[r.id] || 0) < r.owned) { trade.mine.pk.own[r.id] = (trade.mine.pk.own[r.id] || 0) + 1; afterOfferChange(); } return; }
	if (r.kind === 'card') { if ((trade.mine.cards[r.id] || 0) < r.owned) trade.mine.cards[r.id] = (trade.mine.cards[r.id] || 0) + 1; }
	else if (r.kind === 'pack') { if (trade.mine.packs < r.owned) trade.mine.packs++; }
	else if (r.kind === 'pkcard') { if ((trade.mine.pk.prints[r.id] || 0) < r.owned) trade.mine.pk.prints[r.id] = (trade.mine.pk.prints[r.id] || 0) + 1; }
	else if (r.kind === 'pkpack') { if (trade.mine.pk.packs < r.owned) trade.mine.pk.packs++; }
	else if (r.kind === 'mon') {
		if (r.off) trade.mine.pokemon = trade.mine.pokemon.filter(o => o._src !== r.src);
		else { const snap = JSON.parse(JSON.stringify(r.mon)); snap._src = r.src; trade.mine.pokemon.push(snap); }
	} else if (r.kind === 'item') {
		const it = trade.mine.items.find(i => i.id === r.id);
		if ((it?.count || 0) < r.owned) { if (it) it.count++; else trade.mine.items.push({ id: r.id, count: 1 }); }
	} else return;
	afterOfferChange();
}
function offerRemove(r) {
	if (r.kind === 'amt') { if (amtStep(r, -1)) afterOfferChange(); return; }
	if (r.kind === 'pkown') { if (trade.mine.pk.own[r.id]) { if (--trade.mine.pk.own[r.id] <= 0) delete trade.mine.pk.own[r.id]; afterOfferChange(); } return; }
	if (r.kind === 'card' && trade.mine.cards[r.id]) { if (--trade.mine.cards[r.id] <= 0) delete trade.mine.cards[r.id]; }
	else if (r.kind === 'pack' && trade.mine.packs > 0) trade.mine.packs--;
	else if (r.kind === 'pkcard' && trade.mine.pk.prints[r.id]) { if (--trade.mine.pk.prints[r.id] <= 0) delete trade.mine.pk.prints[r.id]; }
	else if (r.kind === 'pkpack' && trade.mine.pk.packs > 0) trade.mine.pk.packs--;
	else if (r.kind === 'mon' && r.off) trade.mine.pokemon = trade.mine.pokemon.filter(o => o._src !== r.src);
	else if (r.kind === 'item') { const it = trade.mine.items.find(i => i.id === r.id); if (it && --it.count <= 0) trade.mine.items = trade.mine.items.filter(i => i.id !== r.id); }
	else return;
	afterOfferChange();
}
function afterOfferChange() {
	trade.myAccept = false; trade.theirAccept = false; trade.goAt = 0; // any change unlocks both, and stops a countdown
	rebuildTradeRows();
	MP.call('trade-update', { id: trade.id, offer: trade.mine }).then(r => r.trade && ingestTrade(r.trade)).catch(() => {});
}
async function tradePoll() {
	if (!trade.open || !trade.id) return;
	try {
		const r = await MP.call('trade-poll', { id: trade.id });
		if (r.gone) { trade.status = 'Trade ended.'; setTimeout(closeTrade, 900); return; }
		if (r.trade) ingestTrade(r.trade);
	} catch (e) {}
}
function ingestTrade(t) {
	if (!t) return;
	if (!trade.open) return;   // (an answer that arrives after the screen has closed is not this screen's news)
	queueMicrotask(() => TRADE.check());
	const mineIn = trade.role === 'a' ? t.depoA : t.depoB;
	trade.theirs = trade.role === 'a' ? t.offerB : t.offerA;
	// each side's worth in stars, as the server reckons it (server/trade.mjs: it knows every Battlecards card's rarity)
	trade.worthMine = (trade.role === 'a' ? t.worthA : t.worthB) || null; trade.worthTheirs = (trade.role === 'a' ? t.worthB : t.worthA) || null;
	trade.myAccept = trade.role === 'a' ? t.acceptA : t.acceptB;
	trade.theirAccept = trade.role === 'a' ? t.acceptB : t.acceptA;
	trade.phase = t.phase || 'talk';
	trade.final = t;
	trade.goAt = t.goIn != null ? performance.now() + t.goIn : 0;
	// the trade is being carried out: the link-cable scene (ow_screens.js drawTrade), from the moment it leaves the talking
	if (trade.phase !== 'talk' && !t.cancelled && !trade.scene) trade.scene = performance.now();
	if (t.cancelled) {
		if (!trade.applied) { trade.applied = true; trade.status = t.why ? 'Trade cancelled: ' + t.why + '.' : 'The trade was cancelled.'; if (trade.poll) { clearInterval(trade.poll); trade.poll = null; } settleTrades().finally(() => setTimeout(closeTrade, 1600)); }
		return;
	}
	if (t.done && !trade.applied) { trade.applied = true; trade.done = true; trade.status = 'Trade complete!'; if (trade.poll) { clearInterval(trade.poll); trade.poll = null; } settleTrades(); MP.freshState().catch(() => {}); }
	else if (t.phase === 'wait') {
		// both accepted and the cards are held: my POKeMON and items are handed over by this game itself
		const mine = trade.role === 'a' ? t.offerA : t.offerB;
		const owes = mine.pokemon.length || mine.items.length || mine.money || mine.coins;
		if (!mineIn && owes) handOver(t.id, mine);
		trade.status = mineIn || !owes ? `Waiting for ${trade.them} to hand over…` : 'Handing over…';
	}
	else if (!t.done) trade.status = trade.goAt ? 'Both locked in: either of you can still back out.' : trade.theirAccept ? `${trade.them} has locked in. Check their side, then LOCK IN.` : (trade.myAccept ? `Waiting for ${trade.them} to lock in…` : 'Put up what you offer, then LOCK IN.');
	rebuildTradeRows();
}
// ---- POKeMON and items: this game takes them out of the save and puts them in, never the server (ow_tradelog.js) ----
const journal = () => TL.readJournal(JSON.stringify(safeLoad(TL.JOURNAL_KEY, {})));
const writeSave = (party, box, bag, purse) => { if (party) { S.party.length = 0; S.party.push(...party); saveParty(S.party); } if (box) setBox(box); if (bag) safeSave('magepunk_bag_v1', bag); if (purse) Bag.setPurse(purse); };
async function handOver(id, mine) {
	if (trade.handing) return; trade.handing = true;
	try {
		const party = S.party.slice(), box = getBox(), bag = Bag.getBag(), purse = Bag.getPurse(), after = TL.takeOut(mine, party, box, bag, purse);
		if (!after) { trade.status = TL.whyNotTake(mine, party, box, bag, purse) + '.'; await MP.call('trade-cancel', { id }).catch(() => {}); return; }
		// the note first, the removal second, the note again third: a page that dies in between can tell which it was
		safeSave(TL.JOURNAL_KEY, TL.noteTaking(journal(), id, mine, bag, trade.role === 'a' ? 'A' : 'B', purse));
		writeSave(after.party, after.box, after.bag, after);
		safeSave(TL.JOURNAL_KEY, TL.noteOut(journal(), id));
		let r = null; try { r = await MP.call('trade-deposit', { id }); } catch (e) { r = null; }
		if (r && r.trade) { if (r.deposited || r.trade.phase === 'done') ingestTrade(r.trade); else await settleTrades(); }
	} finally { trade.handing = false; }
}
/** Bring the save and the server into step: take what is in my delivery box, and settle every trade I handed things to. */
let settling = false;
export async function settleTrades() {
	if (settling) return; settling = true;
	try {
		// 0. spectator bets this save handed things to (the bet journal: ow_tradelog.js resolveBet): finished first, so a bet
		// that did not land has its things back in the delivery box below
		// (and sales of this save's things for stars, from the Inventory: the sale journal, answered the same way)
		for (const J of TL.DEPOSIT_JOURNALS) for (const [bid, entry] of Object.entries(TL.readJournal(JSON.stringify(safeLoad(J.key, {}))))) {
			const taken = TL.wasTaken(entry, S.party, getBox(), Bag.getBag(), Bag.getPurse());
			let r = null; try { r = await MP.call(J.action, J.ask(bid, !taken)); } catch (e) { continue; }   // (offline: ask again later)
			const what = TL.resolveBet(taken, r);
			if (what === 'restore') { const b = TL.putIn(entry.offer, getBox(), Bag.getBag(), Bag.getPurse()); writeSave(null, b.box, b.bag, b); if (!trade.open) dialog.open(`Your ${J.what} was not ${J.what === 'bet' ? 'placed' : 'made'}. What you put up is back with you (POKeMON are in your PC box).`); }
			if (what !== 'keep') safeSave(J.key, TL.drop(TL.readJournal(JSON.stringify(safeLoad(J.key, {}))), bid));
		}
		// 1. deliveries: add what is not in the save yet, note it in the save in the same breath, then say so
		let d = null; try { d = await MP.call('trade-box', {}); } catch (e) { d = null; }
		if (d && Array.isArray(d.deliveries) && d.deliveries.length) {
			const r = TL.applyDeliveries(d.deliveries, TL.readApplied(JSON.stringify(safeLoad(TL.APPLIED_KEY, []))), getBox(), Bag.getBag(), Bag.getPurse());
			if (r.fresh.length) { writeSave(null, r.box, r.bag, r); safeSave(TL.APPLIED_KEY, r.applied); }
			try { await MP.call('trade-box-ack', { ids: r.ack }); } catch (e) { /* asked again next time: the note stops a second copy */ }
			const got = r.fresh.flatMap(e => [...(e.pokemon || []).map(m => m.name), ...(e.items || []).map(it => `${Bag.nameOf(it.id)} x${it.count}`), ...(e.money ? [`$${e.money}`] : []), ...(e.coins ? [`${e.coins} coins`] : [])]);
			if (got.length && !trade.open) dialog.open((r.fresh.every(e => e.back && e.bet) ? 'Your bet was not placed (the betting had closed). Back with you:' : r.fresh.every(e => e.back) ? 'Your trade did not go through. Back with you:' : 'From your trade:') + '\n\n' + got.slice(0, 8).join(', ') + '\n\n(POKeMON are in your PC box.)');
		}
		// 2. what I handed over: is each trade done, cancelled, or still waiting for me?
		for (const [id, entry] of Object.entries(journal())) {
			let p = null; try { p = await MP.call('trade-poll', { id }); } catch (e) { continue; }   // (offline: ask again later)
			const t = p && p.trade ? p.trade : null, mineSide = entry.side === 'B' ? 'B' : 'A';
			const taken = TL.wasTaken(entry, S.party, getBox(), Bag.getBag(), Bag.getPurse()), what = TL.resolve(entry, p && p.gone ? null : t, mineSide, taken);
			if (what === 'restore') { const r = TL.putIn(entry.offer, getBox(), Bag.getBag(), Bag.getPurse()); writeSave(null, r.box, r.bag, r); safeSave(TL.JOURNAL_KEY, TL.drop(journal(), id)); if (!trade.open) dialog.open('Your trade did not go through. What you offered is back with you (POKeMON are in your PC box).'); }
			else if (what === 'deposit') { safeSave(TL.JOURNAL_KEY, TL.noteOut(journal(), id)); try { await MP.call('trade-deposit', { id }); } catch (e) { /* next time */ } }
			else if (what === 'drop') safeSave(TL.JOURNAL_KEY, TL.drop(journal(), id));
		}
		if (d && d.deliveries && d.deliveries.length) { try { const again = await MP.call('trade-box', {}); if (again.deliveries && again.deliveries.length) { settling = false; return settleTrades(); } } catch (e) { /* later */ } }
	} finally { settling = false; }
}
export function tradeKey(k) {
	if (trade.done) { if (k === 'z' || k === 'x' || k === 'Enter' || k === 'Escape') closeTrade(); return; }
	if (trade.scene) return;   // (being carried out: nothing to press until it ends)
	const rows = trade.rows; if (!rows.length) return;
	if (k === 'c') { trade.step = (trade.step + 1) % TRADE_STEPS.length; return; }   // (how much one press adds to a currency)
	if (k === 'ArrowUp') trade.idx = (trade.idx + rows.length - 1) % rows.length;
	else if (k === 'ArrowDown') trade.idx = (trade.idx + 1) % rows.length;
	else if (k === 'ArrowLeft') { trade.cat = (trade.cat + TRADE_CATS.length - 1) % TRADE_CATS.length; trade.idx = 0; rebuildTradeRows(); }
	else if (k === 'ArrowRight') { trade.cat = (trade.cat + 1) % TRADE_CATS.length; trade.idx = 0; rebuildTradeRows(); }
	else if (k === 'z' || k === 'Enter') {
		const r = rows[trade.idx]; if (!r) return;
		if (r.kind === 'accept') toggleAccept();
		else if (r.kind === 'cancel') cancelTrade();
		else offerAdd(r);
	} else if (k === 'x' || k === 'Escape') {
		const r = rows[trade.idx];
		if (r && ['card', 'pack', 'pkcard', 'pkpack', 'pkown', 'amt', 'mon', 'item'].includes(r.kind)) offerRemove(r);
		else cancelTrade();
	}
}
export const prettyId = id => String(id).replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
let settleTick = 0;
export async function pollChallenges() {
	if (!MP_ON || pvp.blocking) return;
	// (at boot, and every so often: a trade that finished or failed while this game was closed is settled now)
	if (!trade.open && !battle.blocking && settleTick++ % 20 === 0) { try { await MP.call('trade-mine', {}); } catch (e) { /* later */ } settleTrades(); }
	// did a friend accept our challenge?
	if (pendingChallengeTo) {
		try {
			const mm = await MP.call('my-match');
			if (mm.matchId) {
				pendingChallengeTo = null;
				if (mm.type === 'card') { goCardDuel(mm.matchId); return; }
				enterMatch(mm.matchId, false); return;
			}
		} catch (e) {}
	}
	if (anyMenuOpen() || battle.blocking) return;
	// fetch the freshest incoming challenge every tick
	let ch = null;
	try { const data = await MP.call('challenges'); ch = (data.challenges || [])[0] || null; pollHealth.fails = 0; }
	catch (e) { pollHealth.fails++; return; }
	if (incomingChallenge) {
		// a challenge dialog is already up — refresh it if the pending challenge
		// changed type or sender (e.g. they switched a POKeMON challenge to a
		// card one), so we can never accept the wrong kind of battle
		if (ch && (ch.from !== incomingChallenge.from || ch.type !== incomingChallenge.type)
			&& !deckSelect.open && !trade.open) { incomingChallenge = ch; showIncoming(ch); }
		return;
	}
	if (ch && !dialog.blocking && !deckSelect.open && !trade.open) { incomingChallenge = ch; showIncoming(ch); }
}
let incomingChallenge = null;
function showIncoming(ch) {
	const label = ch.type === 'trade' ? `${ch.from} wants to TRADE!`
		: ch.type === 'card' ? `${ch.from} challenges you to a CARD battle!`
		: `${ch.from} challenges you to a POKeMON battle!`;
	dialog.open(`${label}  Z=Accept  X=Decline`, async (declined) => {
		const c = incomingChallenge; incomingChallenge = null;
		if (!c) return;
		if (declined === 'x') { await MP.call('decline-challenge', { from: c.from }); return; }
		await acceptChallengeFrom(c.from);
	});
}
// Accept whatever <from> is actually offering RIGHT NOW. We re-read the stored
// challenge type instead of trusting the (possibly stale) dialog, so a challenge
// that changed type between display and accept still launches the correct battle.
export async function acceptChallengeFrom(from) {
	let type;
	try {
		const data = await MP.call('challenges');
		const cur = (data.challenges || []).find(c => c.from === from);
		if (!cur) { dialog.open('That challenge is no longer available.'); return; }
		type = cur.type;
	} catch (e) { dialog.open('Could not reach the server.'); return; }
	if (type === 'trade') {
		try { const r = await MP.call('trade-open', { from }); if (r && r.tradeId) openTradeWindow(r.tradeId, 'b', from); else dialog.open((r && r.error) || 'Trade could not start.'); }
		catch (e) { dialog.open('Trade could not start.'); }
		return;
	}
	if (type === 'card') {
		// deck-selection phase before accepting the duel
		openDeckSelect('Pick a deck to battle with', async (picked) => {
			const data = await MP.call('accept-challenge', { from, battleType: 'card',
				party: { deck: picked.deck, classId: picked.classId, commander: picked.commander || null, companion: picked.companion || null } });
			if (data.error) { dialog.open(data.error); return; }
			goCardDuel(data.matchId);
		});
		return;
	}
	// pokemon
	const snap = pvpParty();
	if (!snap.length) { dialog.open('Your POKeMON need to be healthy to battle!'); return; }
	const data = await MP.call('accept-challenge', { from, party: snap });
	if (data.error) { dialog.open(data.error); return; }
	if (data.cardmatch) { goCardDuel(data.matchId); return; } // backend says it's a card duel
	enterMatch(data.matchId, false, data.match, sideOfMe(data.match));
}
function sideOfMe(match) {
	return match.sides.findIndex(sd => sd.name === (S.mpAccount?.username));
}
export async function enterMatch(matchId, spectator, matchObj, side) {
	let match = matchObj;
	if (!match) {
		const data = await MP.call('match', { id: matchId });
		if (data.error) { dialog.open(data.error); return; }
		match = data.match; side = data.side;
	}
	if (side == null) side = sideOfMe(match);
	// live PvP is non-persistent (link-battle style): the battle runs on a party
	// snapshot, so damage/fainting never carries back to your overworld team.
	await pvp.start(matchId, match, side, spectator, () => { heartbeat(); });
	// tell friends I'm battling (so they can spectate)
	if (MP_ON) MP.call('heartbeat', { map: world.current.name, x: player.tx, y: player.ty, facing: player.facing, status: 'battling:' + matchId, region: world.current.map.name || '' });
}

// ---------- multiplayer presence & visiting ----------
let friendSprite = null; // green_normal.png, loaded lazily for friend ghosts
getImage('data/sprites/green_normal.png').then(img => { friendSprite = img; }).catch(() => {});
let friendDive = null;   // ...and under water (tools/gen_diver.py)
getImage('fx/green_dive.png').then(img => { friendDive = img; }).catch(() => {});
// every friend currently standing on my map, rendered as a live ghost
export const ghosts = new Map(); // username -> { tx, ty, facing, px, py }

// broadcast my position; fast when co-located so neighbours see me move
// TIER 2 — presence used to be written twice a second whether or not anything
// had changed, which made it the single largest source of D1 row writes: ~2,000
// an hour roaming, ~8,000 co-located. Most of a session is standing still, in a
// menu, or reading a dialog. Skip the write when the payload is identical.
//
// The floor matters: `friends` decides online-ness from lastSeen against
// ONLINE_MS (90s server-side), so going quiet indefinitely would make an idle
// player look offline. Re-send at least every 40s regardless.
let _lastBeat = '', _lastBeatAt = 0, _lastBeatMap = '';
const BEAT_FLOOR_MS = 40_000;

// MY TRAIL: the tiles I stepped on, in order, numbered. While a friend shares the map the
// heartbeat carries the last TRAIL_MAX of them, so their ghost of me walks the real path
// even though they only hear from the server every ~1.5 s (a run covers ~20 tiles in that
// time; walking straight at the newest tile would cut corners through walls). Sampled
// every frame from the draw loop (ow_loop.js): a step takes >= 60 ms, so none is missed.
const TRAIL_MAX = 48;
let myTrail = [], myStep = 0, trailMap = '', lastMoveAt = -Infinity;
export function trackMyTrail() {
	if (!MP_ON || !world.current) return;
	if (world.current.name !== trailMap) { trailMap = world.current.name; myTrail = []; }
	const last = myTrail[myTrail.length - 1];
	if (last && last[0] === player.tx && last[1] === player.ty) return;
	myTrail.push([player.tx, player.ty]); myStep++;
	if (myTrail.length > TRAIL_MAX) myTrail.shift();
	const t = performance.now();
	if (t - lastMoveAt > CO_ACTIVE_MS) coKick = true;   // (setting off after standing still: my friend hears of it on this tick, not the next)
	lastMoveAt = t;
}
/** True when the last heartbeat was sent from another map (arriving somewhere beats at once). */
export const mapChangedSinceBeat = () => !!world.current && world.current.name !== _lastBeatMap;

// Sends a heartbeat when it changed (or `force`); returns the server's answer, or null when nothing was sent.
// `withFriends` asks the server to answer with the friends list too, so a co-located tick is ONE request.
export async function heartbeat(force, withFriends) {
	if (!MP_ON || S.loading) return null;
	try {
		const payload = {
			map: world.current.name, x: player.tx, y: player.ty,
			facing: player.facing,
			// (a MAIL battle is not live: its match is read by its two players only, so it is not offered to watch)
			status: pvp.blocking && !pvp.active?.async ? 'battling:' + (pvp.active?.matchId || '')
				: frontier.active ? 'factory:' + (frontier.cfg?.name || 'BATTLE FRONTIER')
					: battle.active && !pvp.blocking ? 'factory:' + battleLabel()
					: S.visiting ? 'visiting:' + S.visiting.username : 'roaming',
			region: frontier.active ? (frontier.cfg?.name || '') : battle.active && !pvp.blocking ? battleLabel() : (world.current.map.name || ''),
		};
		// TIER 4 — presence is only worth writing when someone can SEE it. Alone on
		// a map, x/y/facing are read by nobody, so they are left out of the change
		// check entirely: walking solo writes nothing. map/status/region stay in it
		// because the friends list shows those even when nobody shares your map.
		//
		// This has no meet-up latency, which is why it beats a blanket slow cadence:
		// arriving somewhere CHANGES map, so it still beats immediately, and the
		// moment a ghost appears `watched` flips, the signature widens to include
		// position, and the next beat sends the exact tile.
		const watched = coLocated();
		// ...and only someone who can see me needs my trail (see trackMyTrail)
		if (watched && trailMap === payload.map && myTrail.length) { payload.trail = myTrail.slice(); payload.step = myStep; }
		const sig = JSON.stringify(watched ? payload
			: { map: payload.map, status: payload.status, region: payload.region });
		const now = performance.now();
		if (!force && sig === _lastBeat && now - _lastBeatAt < BEAT_FLOOR_MS) return null;
		const d = await MP.call('heartbeat', withFriends ? { ...payload, withFriends: true } : payload);
		_lastBeat = sig; _lastBeatAt = now; _lastBeatMap = payload.map;
		return d || {};
	} catch (e) { return null; }
}

// load a friend's current map at their position and follow them live. While S.visiting is set nothing of where you are is
// kept (savePos, markFlyPoint, noteHealPoint, noteOutdoor): your own place stays the saved one, and leaveVisit goes there.
export async function visitWorld(f) {
	const data = await MP.call('presence', { username: f.username });
	const p = data.presence;
	if (!p || !p.map) { dialog.open(`${f.username} isn't roaming right now.`); return; }
	const file = world.fileFor(p.map) || p.map;
	// JohKanto opens only to the GRAND CHAMPION (johkanto_gate.js) — a visit is no way in
	await loadMapRegions();
	if (blocksEntry(world.current?.name, file)) { dialog.open(`${f.username} is in the KANTO of old.

${GATE_TEXT}`); return; }
	const shut = shutToVisits(file);
	if (shut) { dialog.open(`${f.username} is in ${shut}.\n\nOnly a CHAMPION of ${shut} can be\ntaken there by a friend.`); return; }
	// A visit leaves nothing behind: your place stays the one you leave now (savePos, the FLY points and where you wake up all
	// wait until you are home), so a friend's world is no way past a guard. EXIT, or a reload, puts you back there.
	savePos();
	S.visiting = { username: f.username };
	await moveToMap(file, p.x, p.y);
	if (world.current?.name !== file) { S.visiting = null; return; }   // (it did not load: you never left)
	heartbeat();
	dialog.open(`You warped into ${f.username}'s world!\n\nPress START and pick EXIT to return home.`);
}
export async function leaveVisit() {
	S.visiting = null;
	ghosts.clear();
	const home = safeLoad(POS_KEY, null);
	world.lastWarpSource = home?.back || null; S.dynamicWarp = home?.dyn || null;   // your own doors back, not the friend's
	await moveToMap(home?.map ? (world.fileFor(home.map) || home.map) : 'PalletTown', home?.x, home?.y);
	if (home && world.current?.name === home.map && world.isSurfable(home.x, home.y)) { player.setTile(home.x, home.y); player.surfing = true; savePos(); }   // you left from the water
}

// one poll of every friend's presence: update ghosts for those on my map,
// follow a visited friend across maps, drop friends who left
// Consecutive failed polls, so the loops in main.js can back off. When the
// Cloudflare function quota runs out every call fails; hammering it helps nobody.
export const pollHealth = { fails: 0 };

export async function pollPresence() {
	if (!MP_ON || pvp.blocking) return;
	try {
		const data = await MP.call('friends');
		await applyFriends(data);
		pollHealth.fails = 0;
	} catch (e) { pollHealth.fails++; }
}

// CO-LOCATED CADENCE (a friend shares my map). This used to be a friends poll every 0.4 s
// plus a heartbeat every 0.45 s while moving: ~125 paid requests a minute EACH, standing
// side by side. Now one request per tick, and ticks are slower:
//   * every CO_ACTIVE_MS while either of us moved in the last CO_IDLE_AFTER ms, else every
//     CO_IDLE_MS; and at once on my first step after standing still (coKick). The owner, 2026-11-19: a 4 s idle
//     tick was "way too much" delay walking with a friend; at 1 s / 0.7 s a friend is seen setting off within ~1 s,
//     for ~60-85 requests a minute each while together (it was ~125);
//   * a tick is a heartbeat that also brings back the friends list when I have moved
//     (heartbeat withFriends), else a plain friends poll;
//   * the ghosts stay smooth because each beat carries my trail (trackMyTrail) and the
//     ghost walks it at the pace that lands it on the newest tile as the next beat arrives;
//   * arriving on a map is never delayed: a changed map is due at once.
export const CO_ACTIVE_MS = 700, CO_IDLE_MS = 1000, CO_IDLE_AFTER = 5000;
let coLastAt = -Infinity, ghostMoveAt = -Infinity, coKick = false;
/** One co-located presence tick: called every ~250 ms by main.js; sends at most one request, only when due. */
export async function coPresenceTick() {
	if (!MP_ON || pvp.blocking) return;
	const now = performance.now();
	const active = now - Math.max(lastMoveAt, ghostMoveAt) < CO_IDLE_AFTER;
	if (!mapChangedSinceBeat() && !(coKick && now - coLastAt >= 200) && now - coLastAt < (active ? CO_ACTIVE_MS : CO_IDLE_MS)) return;
	coLastAt = now; coKick = false;
	try {
		const d = await heartbeat(false, true);
		if (d && d.friends) { await applyFriends(d); pollHealth.fails = 0; }
		else await pollPresence();   // nothing of mine changed (or the beat failed): just read theirs
	} catch (e) { pollHealth.fails++; }
}

// a friends list (from `friends`, or a heartbeat withFriends): update ghosts for those on
// my map, follow a visited friend across maps, drop friends who left
export async function applyFriends(data) {
	{
		if (data && data.friends) S.friends = data.friends;
		const here = new Set();
		for (const f of S.friends) {
			if (S.visiting && f.username === S.visiting.username) {
				if (!f.online) { dialog.open(`${S.visiting.username} went offline. Returning home…`); await leaveVisit(); return; }
				const theirFile = world.fileFor(f.map) || f.map;
				if (f.map && theirFile !== world.current.name && !S.loading) {
					// they went on into a JohKanto this player may not enter yet: go home
					if (blocksEntry(world.current?.name, theirFile)) { dialog.open(`${S.visiting.username} went on to the KANTO of old.

${GATE_TEXT}`); await leaveVisit(); return; }
					const shut = shutToVisits(theirFile);
					if (shut) { dialog.open(`${S.visiting.username} went on to ${shut}.\n\nOnly a CHAMPION of ${shut} can be\ntaken there by a friend.`); await leaveVisit(); return; }
					await moveToMap(theirFile, f.x, f.y);
				}
			}
			if (f.online && f.map === world.current.name) {
				here.add(f.username);
				let g = ghosts.get(f.username);
				if (!g) g = { px: f.x * META, py: f.y * META, path: [], facing: f.facing || 'down', missed: 0 };
				g.missed = 0;
				g.facingReported = f.facing || 'down';
				// waypoint queue: append each newly-reported tile; the draw loop walks
				// the ghost along the queue instead of snapping
				const before = g.path.length;
				const last = () => g.path.length ? g.path[g.path.length - 1] : { x: Math.round(g.px / META), y: Math.round(g.py / META) };
				const push = (x, y) => { const l = last(); if (x !== l.x || y !== l.y) g.path.push({ x, y }); };
				const trail = Array.isArray(f.trail) && Number.isInteger(f.step) ? f.trail : null;
				if (trail && g.step != null && f.step > g.step) {
					// every tile they stepped on since the last one I have (trail[i] is step first+i)
					const first = f.step - trail.length + 1;
					for (let n = Math.max(g.step + 1, first); n <= f.step; n++) { const t = trail[n - first]; if (Array.isArray(t)) push(+t[0], +t[1]); }
				}
				if (!trail || g.step == null || f.step < g.step) push(f.x, f.y);   // a first sighting, an older client, or they reloaded
				if (trail) g.step = f.step;
				if (g.path.length > GHOST_PATH_MAX) g.path.splice(0, g.path.length - GHOST_PATH_MAX); // too far behind: skip ahead
				if (g.path.length > before) ghostMoveAt = performance.now();
				ghosts.set(f.username, g);
			}
		}
		// grace period: one missed poll can be a warp/heartbeat gap — deleting
		// instantly made ghosts flicker ("glimpsed him every few frames")
		for (const [u, g] of ghosts) {
			if (!here.has(u) && ++g.missed >= 3) ghosts.delete(u);
		}
	}
}

// true when someone is (or could be) sharing my screen — drives fast polling
export function coLocated() {
	return ghosts.size > 0 || !!S.visiting
		|| S.friends.some(f => f.online && (f.map === world.current.name || (f.status || '').startsWith('visiting:')));
}

// draw every friend ghost on my map, walking it along its waypoint queue at a
// constant speed (like a real player) instead of ease-snapping to the last tile
let ghostClock = 0;
// A ghost walks its backlog at the pace that finishes it in about GHOST_LAG_S (about one
// co-located beat), so a friend walking steadily is drawn walking steadily (a beat's tiles
// are used up just as the next beat's arrive), a running one runs, and nobody teleports.
// Never slower than a walk; a waypoint further than GHOST_SNAP_TILES away (a warp, a
// fly) is jumped to rather than walked through the walls.
const GHOST_PATH_MAX = 64, GHOST_LAG_S = 1.4, GHOST_SNAP_TILES = 4;
export function drawFriendGhosts(ctx, camX, camY) {
	if (!friendSprite || !ghosts.size) return;
	const now = performance.now();
	const dt = ghostClock ? Math.min((now - ghostClock) / 1000, 0.1) : 0.016;
	ghostClock = now;
	for (const [name, g] of ghosts) {
		// catch-up speed scales with backlog (see GHOST_LAG_S)
		let backlog = 0, at = { x: g.px, y: g.py };
		for (const wp of g.path) { backlog += Math.hypot(wp.x * META - at.x, wp.y * META - at.y); at = { x: wp.x * META, y: wp.y * META }; }
		const speed = Math.min(120 * 2.6, Math.max(120, backlog / GHOST_LAG_S));
		let budget = speed * dt;
		if (g.path.length && Math.hypot(g.path[0].x * META - g.px, g.path[0].y * META - g.py) > GHOST_SNAP_TILES * META) { g.px = g.path[0].x * META; g.py = g.path[0].y * META; g.path.shift(); }
		let moving = false;
		while (budget > 0 && g.path.length) {
			const wp = g.path[0];
			const dx = wp.x * META - g.px, dy = wp.y * META - g.py;
			const dist = Math.hypot(dx, dy);
			if (dist <= budget) { g.px = wp.x * META; g.py = wp.y * META; g.path.shift(); budget -= dist; }
			else {
				g.px += (dx / dist) * budget; g.py += (dy / dist) * budget; budget = 0;
			}
			// face the way we're travelling; fall back to the reported facing at rest
			g.facing = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
			moving = true;
		}
		if (!moving) g.facing = g.facingReported || g.facing || 'down';
		const bob = moving && Math.floor(now / 150) % 2 ? -1 : 0; // subtle step bob
		const mirror = g.facing === 'right';
		const frameX = { down: 0, up: 1, left: 2, right: 2 }[g.facing] * 16;
		ctx.save();
		const dive = world.underwater && friendDive, side = dive ? 8 : 0;
		const x = Math.round(g.px - camX), y = Math.round(g.py - 16 - camY + (dive ? diveBob() : bob));
		if (mirror) { ctx.translate(x + 16 + side, y); ctx.scale(-1, 1); }
		else ctx.translate(x - side, y);
		ctx.globalAlpha = 0.92;
		if (dive) ctx.drawImage(friendDive, frameX * 2, 0, 32, 32, 0, 0, 32, 32);
		else ctx.drawImage(friendSprite, frameX, 0, 16, 32, 0, 0, 16, 32);
		ctx.restore();
		ctx.fillStyle = '#fff';
		ctx.font = '6px monospace';
		ctx.textAlign = 'center';
		ctx.fillText(name.slice(0, 8), Math.round(g.px - camX) + 8, Math.round(g.py - 18 - camY));
		ctx.textAlign = 'left';
	}
}

