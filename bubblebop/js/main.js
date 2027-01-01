// Bubblebop — the page: the run-game shell (site/solorun.js: the menu, the save, the stars, the live broadcast as
// 'publish-bubblebop' with its bet report, the watch page, the replay viewer) around MICATRO'S OWN TABLE (table.js: the
// HUD, the jokers, the shop, the packs, with the board of bubbles in the hand's place). The rules are engine.js (a
// Micatro run played on a board), through solo.js. Plans/BUBBLEBOP_PLAN.md.
import * as E from './solo.js';
import { startSolo, keyLabel } from '/site/solorun.js';
import * as Prefs from './prefs.js';
import './modsource.js';   // (Micatro's mods, handed to the engine: the server never loads this file)
import * as Table from './table.js';

const W = E.W, H = E.H;
let ctx = null;

/** The decks new runs may be played on now: Balatro's, and those of the mods that are on (and loaded). */
const decksNow = () => E.decksFor(Prefs.get().mods.filter((id) => E.modsLoaded().includes(id)));
/** The deck the next run is played on: the one picked, or the Red Deck if it cannot be played on now (its mod was turned off). */
const deckNow = () => { const list = decksNow(); return list.find((d) => d.key === Prefs.get().deck) || list[0]; };
/** The menu's Deck button says the deck the next run is played on (however its dialog was closed). */
function syncDeckBtn() { const b = document.querySelector('.b-deck'); if (b) b.textContent = 'Deck: ' + deckNow().name; }
/**
 * THE DECK PICKER (owner, 2026-12-11: "add a deck picker"; every deck is open from the start; the Red Deck is the
 * default). Balatro's fifteen decks, then the decks of the mods that are on, 4 to a page, each with its picture, its
 * words for the board and a Pick button. The pick is the player's (prefs.js: on the account); a run already begun
 * keeps its deck.
 */
function deckMenu(k, pageAt) {
	const list = decksNow(), cur = deckNow().key, pages = Math.max(1, Math.ceil(list.length / MODS_PER));
	const at = Math.max(0, Math.min(pageAt === undefined ? Math.floor(list.findIndex((d) => d.key === cur) / MODS_PER) : pageAt, pages - 1));
	const body = k.h('div', 'bb-mods bb-decks');
	body.appendChild(k.h('p', 'bal-muted', 'The deck your next runs are played on. A run already begun keeps its deck.' + (list.some((d) => d.mod) ? ' A mod\'s deck is played with its mod on, so that run is practice.' : '')));
	list.slice(at * MODS_PER, at * MODS_PER + MODS_PER).forEach((d) => {
		const on = d.key === cur, r = k.h('div', 'bb-modrow b-deck-row' + (on ? ' is-on' : ''), `<span class="bb-artslot" data-deck="${k.esc(d.key)}"></span><div class="bb-jtext"><b>${k.esc(d.name)}</b><small>${k.esc(d.text)}</small></div>`);
		const b = k.btn(on ? 'Picked' : 'Pick', (on ? 'bal-green' : 'bal-blue') + ' b-deck-pick', () => { Prefs.set({ deck: d.key }); k.closeModal(); deckMenu(k, at); });
		b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.setAttribute('aria-label', (on ? 'Picked: ' : 'Pick ') + d.name); b.dataset.deck = d.key;
		r.appendChild(b); body.appendChild(r);
	});
	const foot = k.h('div', 'bal-modal-acts');
	const prev = k.btn('◀', 'bal-grey b-decks-prev', () => { k.closeModal(); deckMenu(k, at - 1); }), next = k.btn('▶', 'bal-grey b-decks-next', () => { k.closeModal(); deckMenu(k, at + 1); }); prev.disabled = at <= 0; next.disabled = at >= pages - 1; prev.setAttribute('aria-label', 'Previous page'); next.setAttribute('aria-label', 'Next page');
	foot.append(prev, k.h('span', 'bb-pageno bb-deckspageno', `${at + 1} / ${pages}`), next);
	foot.appendChild(k.btn('Back', 'bal-orange bal-back', () => k.closeModal())); body.appendChild(foot);
	k.modal('Deck', body, { cls: 'bb-modsmodal bb-decksmodal', onClose: syncDeckBtn });
	(cardArtMod || (cardArtMod = import('./cardart.js'))).then((A) => { for (const s of body.querySelectorAll('.bb-artslot')) { if (s.firstChild) continue; const cv = A.deckArt(s.dataset.deck); if (cv) s.appendChild(cv); } }).catch(() => { /* no pictures: the list is whole without them */ });
}

/**
 * THE MODS MENU (Plans/BUBBLEBOP_MODS_PLAN.md). Its frame: the list of what can be switched for the runs to come. For now
 * that is Pages; the mods themselves join this list. The choices are the player's (prefs.js: on the account).
 */
function modsMenu(k, pageAt) {
	const body = k.h('div', 'bb-mods'), p = Prefs.get(), rows = [];
	const again = () => { k.closeModal(); modsMenu(k, at); };
	body.appendChild(k.h('p', 'bal-muted', 'What your next runs are played with. A run already begun keeps what it began with. A run with a mod on is practice: it earns no stars.'));
	const sw = (on, cls, label, fn) => { const b = k.btn(on ? 'On' : 'Off', (on ? 'bal-green' : 'bal-grey') + ' ' + cls, fn); b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', on ? 'true' : 'false'); b.setAttribute('aria-label', label); return b; };
	const row = k.h('div', 'bb-modrow', `<div class="bb-jtext"><b>Pages</b><small>After you take a blind, pick 1 of 3 Pages: a kind of card gets an effect for that round, the blind's target shifts, and there may be a prize.</small></div>`);
	row.appendChild(sw(p.pages, 'b-mod-pages', 'Pages', () => { Prefs.set({ pages: !Prefs.get().pages }); again(); }));
	rows.push(row);
	// THE MODS (owner, 2026-12-11: "turn on a mod but then also go into it and turn off a specific joker or consumable"): the
	// ones adapted for the board. A mod that needs another turns it on with it; turning one off turns off those that need it.
	for (const m of E.modList().filter((x) => ADAPTED.includes(x.id))) {
		const on = p.mods.includes(m.id), offN = (p.off[m.id] || []).length;
		const r = k.h('div', 'bb-modrow' + (on ? ' is-on' : ''), `<div class="bb-jtext"><b>${k.esc(m.name)}</b><small>${k.esc(m.description)}</small><small class="bal-muted">${k.esc(m.by)}${m.size ? ' · ' + k.esc(m.size) : ''}${m.requires.length ? ' · needs ' + m.requires.map((x) => k.esc((E.modList().find((y) => y.id === x) || { name: x }).name)).join(', ') : ''}${on && offN ? ' · ' + offN + ' switched off' : ''}</small></div>`);
		const acts = k.h('div', 'bb-jacts');
		if (on && E.modCards(m.id).length) { const c = k.btn('Cards', 'bal-blue b-mod-cards', () => { k.closeModal(); modCards(k, m, 0, 0, at); }); c.dataset.mod = m.id; acts.appendChild(c); }
		const t = sw(on, 'b-mod', m.name, async () => {
			const cur = Prefs.get().mods.slice();
			if (on) { const drop = new Set([m.id]); let grew = true; while (grew) { grew = false; for (const x of E.modList()) if (cur.includes(x.id) && !drop.has(x.id) && x.requires.some((q) => drop.has(q))) { drop.add(x.id); grew = true; } } Prefs.set({ mods: cur.filter((x) => !drop.has(x)) }); again(); return; }
			t.textContent = 'Loading…'; t.disabled = true;
			try { const got = await E.loadMods([m.id]); Prefs.set({ mods: [...new Set([...cur, ...got])] }); } catch (e) { k.toast('That mod could not be loaded: try again'); }
			again();
		});
		t.dataset.mod = m.id; acts.appendChild(t);
		// POKERMON'S UNLIMITED ENERGY (owner, 2026-12-12: "Add the setting"): Micatro's own option of the mod. With it on no joker's
		// Energy has a limit, and Energy Search and Energy Research (the vouchers that raise it) never show up.
		if (on && m.id === 'pokermon') {
			const ue = !!p.unlimitedEnergy, e = sw(ue, 'b-mod-energy', 'Unlimited Energy', () => { Prefs.set({ unlimitedEnergy: !Prefs.get().unlimitedEnergy }); again(); });
			e.textContent = '∞ Energy'; e.title = 'Unlimited Energy: ' + (ue ? 'on' : 'off'); acts.insertBefore(e, t);
			r.querySelector('.bb-jtext').appendChild(k.h('small', 'bb-energy-note', ue ? 'Unlimited Energy: on (no Energy limit, no Energy vouchers)' : 'Unlimited Energy: off'));
		}
		r.appendChild(acts); rows.push(r);
	}
	// (the list turns its pages: Pages and the Pokermon family on the first, then the other mods, 4 rows a page)
	const pages = Math.max(1, Math.ceil(rows.length / MODS_PER)), at = Math.max(0, Math.min(pageAt | 0, pages - 1));
	rows.slice(at * MODS_PER, at * MODS_PER + MODS_PER).forEach((r) => body.appendChild(r));
	const foot = k.h('div', 'bal-modal-acts');
	if (pages > 1) { const prev = k.btn('◀', 'bal-grey b-mods-prev', () => { k.closeModal(); modsMenu(k, at - 1); }), next = k.btn('▶', 'bal-grey b-mods-next', () => { k.closeModal(); modsMenu(k, at + 1); }); prev.disabled = at <= 0; next.disabled = at >= pages - 1; prev.setAttribute('aria-label', 'Previous page'); next.setAttribute('aria-label', 'Next page'); foot.append(prev, k.h('span', 'bb-pageno bb-modspageno', `${at + 1} / ${pages}`), next); }
	foot.appendChild(k.btn('Back', 'bal-orange bal-back', () => k.closeModal())); body.appendChild(foot);
	k.modal('Mods', body, { cls: 'bb-modsmodal', onClose: syncDeckBtn });   // (a mod turned off may take the deck picked with it)
}
/**
 * The mods adapted for the board so far, in the menu's order (Plans/BUBBLEBOP_MODS_PLAN.md: the Pokermon family first;
 * Plans/BUBBLEBOP_MODS_OTHERS.md, owner 2026-12-11: then the ten mods that needed no ruling).
 */
const ADAPTED = ['pokermon', 'nacho', 'pokermonplus', 'riskofjesters', 'sylviesilly', 'milatro', 'mikas', 'olympus', 'inscrybed', 'tagteam', 'smirkeo', 'altavista', 'autumnmood', 'omertadeck'];   // (Omerta Deck is a deck only: it joined with the deck picker)
const MODS_PER = 4;
const PER = 8, catalogs = {};
/**
 * INSIDE A MOD: its jokers and its consumables, a kind at a time, a page at a time, each with its words for the board and
 * a switch. A card switched off is not sold, dealt from a pack or made by another card in your runs to come.
 */
function modCards(k, m, kindAt, pageAt, menuAt) {
	const cat = catalogs[m.id] || (catalogs[m.id] = E.modCatalog(m.id));
	const kinds = [...new Set(cat.map((c) => c.set))], kind = kinds[Math.max(0, Math.min(kindAt, kinds.length - 1))];
	const list = cat.filter((c) => c.set === kind), pages = Math.max(1, Math.ceil(list.length / PER)), at = Math.max(0, Math.min(pageAt, pages - 1));
	const off = new Set(Prefs.get().off[m.id] || []);
	const save = () => Prefs.set({ off: { ...Prefs.get().off, [m.id]: [...off] } });
	const go = (ki, pi) => { k.closeModal(); modCards(k, m, ki, pi, menuAt); };
	const body = k.h('div', 'bb-mods bb-modcards');
	const tabs = k.h('div', 'bb-tabs'); kinds.forEach((x, i) => { const n = cat.filter((c) => c.set === x), b = k.btn(`${k.esc(x)} <span class="bal-muted">${n.filter((c) => !off.has(c.key)).length}/${n.length}</span>`, (x === kind ? 'bal-blue' : 'bal-grey') + ' b-kind', () => go(i, 0)); b.dataset.kind = x; tabs.appendChild(b); }); body.appendChild(tabs);
	list.slice(at * PER, at * PER + PER).forEach((c) => {
		const on = !off.has(c.key), r = k.h('div', 'bb-modrow b-card-row' + (on ? '' : ' is-off'), `<span class="bb-artslot" data-key="${k.esc(c.key)}"></span><div class="bb-jtext"><b>${k.esc(c.name)}</b><small>${k.esc(c.text)}</small></div>`);
		const b = k.btn(on ? 'On' : 'Off', (on ? 'bal-green' : 'bal-grey') + ' b-card-sw', () => { if (on) off.add(c.key); else off.delete(c.key); save(); go(kindAt, at); });
		b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', on ? 'true' : 'false'); b.setAttribute('aria-label', c.name); b.dataset.key = c.key;
		r.appendChild(b); body.appendChild(r);
	});
	const nav = k.h('div', 'bal-modal-acts');
	const prev = k.btn('◀', 'bal-grey b-cards-prev', () => go(kindAt, at - 1)), next = k.btn('▶', 'bal-grey b-cards-next', () => go(kindAt, at + 1)); prev.disabled = at <= 0; next.disabled = at >= pages - 1; prev.setAttribute('aria-label', 'Previous page'); next.setAttribute('aria-label', 'Next page');
	nav.append(prev, k.h('span', 'bb-pageno', `${at + 1} / ${pages}`), next);
	nav.appendChild(k.btn('All on', 'bal-green b-all-on', () => { list.forEach((c) => off.delete(c.key)); save(); go(kindAt, at); }));
	nav.appendChild(k.btn('All off', 'bal-red b-all-off', () => { list.forEach((c) => off.add(c.key)); save(); go(kindAt, at); }));
	nav.appendChild(k.btn('Back', 'bal-orange bal-back', () => { k.closeModal(); modsMenu(k, menuAt); }));
	body.appendChild(nav);
	k.modal(m.name, body, { cls: 'bb-modsmodal bb-cardsmodal' });
	// (each card's picture, drawn by Micatro's own painter: cardart.js, loaded when a Cards screen is first opened)
	(cardArtMod || (cardArtMod = import('./cardart.js'))).then((A) => { for (const s of body.querySelectorAll('.bb-artslot')) { if (s.firstChild) continue; const cv = A.cardArt(s.dataset.key); if (cv) s.appendChild(cv); } }).catch(() => { /* no pictures: the list is whole without them */ });
}
let cardArtMod = null;
await Prefs.load();
// (the mods a run needs are loaded before anything is begun or replayed: the player's own, those of a replay link, and
// those of a run kept on this device)
{
	const want = new Set(Prefs.get().mods.filter((id) => ADAPTED.includes(id)));
	try { const rp = new URLSearchParams(location.search).get('replay'); if (rp && rp.includes('.')) E.modsOf(rp.slice(rp.indexOf('.') + 1)).forEach((id) => want.add(id)); } catch (e) { /* no link */ }
	try { const kept = localStorage.getItem('magepunk_bubblebop_v1'), m = kept && kept.match(/"acts":"([A-Za-z0-9_-]*)"/); if (m) E.modsOf(m[1]).forEach((id) => want.add(id)); } catch (e) { /* no kept run */ }
	if (want.size) { try { await E.loadMods([...want]); } catch (e) { /* offline: the player's runs begin without the mods that did not load */ } }
}

ctx = await startSolo({
	id: 'bubblebop', name: 'Bubblebop', titleArt: { dir: '/bubblebop/title/', ground: [128, 128], wide: [300, 118], tall: [120, 112] },
	tagline: 'Draw a path of bubbles. Pop a poker hand.',
	publish: 'publish-bubblebop', state: 'bubblebop-state',
	// (a new run begins with what the player's Mods menu says)
	E: { ...E, create: (seed, rev, opts) => E.create(seed, rev, opts || Prefs.runOpts(E.modsLoaded())) },
	// (the menu's own buttons: the deck new runs are played on, and the Mods)
	menuExtra: (k) => [k.btn('Deck: ' + k.esc(deckNow().name), 'bal-grey b-deck', () => deckMenu(k)), k.btn('Mods', 'bal-grey b-mods', () => modsMenu(k))],
	howTo: () => `
		<li>The board is ${W} by ${H} bubbles, each a card from one 52-card deck. Three cards wait in the draw pile.</li>
		<li>Draw a path of 1 to 5 bubbles that touch, side by side or diagonally. The path is a poker hand, scored <span class="bal-t-blue">Chips</span> x <span class="bal-t-red">Mult</span> as in Balatro.</li>
		<li>Popped bubbles are gone for the blind. The ones above fall, and the draw pile's cards drop in from the top while they last. After that the board has gaps.</li>
		<li>Each blind has a target and a few hands. Reach the target to beat it; run out of hands (or of bubbles) first and the run is over.</li>
		<li>Some boss blinds turn bubbles <b>face-down</b>. A face-down bubble can go in a path, and shows what it is when it pops.</li>
		<li>A run is played on a <b>deck</b>, picked on the menu: the Red Deck (one more Bomb every round) unless you pick another. A run already begun keeps its deck.</li>
		<li><b>Tarots</b> come from the shop and from <b>Arcana Packs</b>. One that changes cards is used on bubbles you pick on the board (any bubbles: they need not touch), during a blind or on the row of 7 bubbles an Arcana Pack deals. A <b>Standard Pack</b> adds a card to your deck.</li>
		<li><b>Spectral</b> cards come in <b>Spectral Packs</b>. Some take a bubble you pick; some act on a random 3 by 3 of the board; some act on your jokers.</li>
		<li><b>Planets</b> level a poker hand up. The shop sells them one at a time (you hold up to 2: tap one in your card slots to Use or Sell it), and in <b>Celestial Packs</b>: choose one and it is used at once. A <b>Buffoon Pack</b> lets you choose a joker.</li>
		<li><b>Jokers</b> are sold in the shop after each blind (up to 5). They change how chains score, from left to right. Drag one to move it; tap it to Sell it.</li>
		<li>With <b>Shortcut</b>, once in a path you may jump over one bubble in a straight line: tap (or move the cursor to) the bubble 2 away.</li>
		<li>Some jokers make chains longer than 5. The best 5 bubbles of a long chain are the hand; the others pop with it, unscored (with Splash, they score too).</li>
		<li><b>Pages</b> (on unless you turn them off under Mods): after you take a blind you may be shown 3 Pages and must pick one. A Page gives a kind of card an effect for that round, shifts the blind's target, and may carry a prize.</li>
		<li>A Small or Big Blind may be <b>skipped</b> for its <b>tag</b> (a free pack, a free joker, money). A skipped blind earns no stars.</li>
		<li>A <b>voucher</b> in the shop lasts the whole run (more hands, more Bombs, a longer chain, a bigger shop).</li>
		<li>Your <b>inventory</b> is in the row under the board. Pick an item and the cursor becomes it: a <b>Magnet</b> swaps two bubbles that touch; a <b>Bomb</b> clears a bubble and the 8 around it, scoring nothing. What you own of each item comes back every blind (1 Bomb and 2 Magnets to start). The shop sells an item for the next blind only, or one to keep.</li>
		<li>A run is 8 antes of a Small Blind, a Big Blind and a Boss Blind with a rule of its own. Beating a blind pays money for the shop: level up a poker hand, or buy a hand or a tool charge for the next blind.</li>
		<li>Touch or mouse: drag across bubbles, then Pop (or tap the last bubble). Keys: arrows move, ${keyLabel('confirm')} takes a bubble, ${keyLabel('cancel')} undoes, ${keyLabel('secondary')} pops, ${keyLabel('context')} picks an item, ${keyLabel('prev')} moves the keys to your jokers and cards (and back), ${keyLabel('menu')} pauses. A controller works the same way.</li>`,
	fullTable: true, load: Table.load,
	build: Table.build, render: Table.render, shown: Table.shown, action: Table.action, busy: Table.busy, skip: Table.skip, toast: Table.toast,
	navOn: () => false,
	lost: (V) => `${V.blind.name || 'The blind'} on ante ${V.ante} needed ${E.fmt(V.blind.chips)}; you reached ${E.fmt(V.score)}.`,
	lostTitle: 'Run over',
	overStats: (V) => [['Blinds beaten', V.beaten + ' of ' + E.LEVELS], ['Ante', V.ante + ' of ' + V.antes]],
	replayStepMs: 600,
});
window.__bubblebop.table = Table.testHook;
