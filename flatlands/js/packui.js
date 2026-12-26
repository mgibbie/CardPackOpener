// flatlands/js/packui.js — the pack's screen: the pack, what is worn, an open chest, and what can be made here.
// (Plans/FLATLANDS_PLAN.md section 8. The rules are pack.js; this only shows the state and sends action words.)
//
// One way of working for the mouse, the keys, a controller and a finger:
//   pick a slot, then pick where it goes        (the same slot again lets go)
//   ½                                           the next move takes half the stack
//   quick move (V / Y / right click)            to the chest, or out of it; armour, accessories and a hook straight on, or off
//   a recipe                                    makes it once; C / X / right click makes all that can be made
//   talking to someone (Use on them)            their side of the screen: what they say and sell. A line buys one;
//                                               C / X / right click buys ten. Quick move on a thing of yours sells it.
//   Sort, Quick stack, Bin, Close; Home? tells whether the room you stand in could be lived in, and why not
// With the keys or a controller the arrows walk the slots and buttons; Z / A presses, X / B backs out.
import { ITEMS, SLOTS, HOTBAR, CHEST_SLOTS, WORN_SLOTS } from './items.js';
import { RECIPES } from './craft.js';
import { OPS, SLOT, act, canCraft, nearStation, defence } from './pack.js';
import { drawIcon } from './draw.js';
import { housing, FOLK, tip } from './npc.js';
import { STOCK, WORTH, canBuy, trades, talkingTo, reforgeCost } from './shop.js';
import { MODS, dmgOf, critOf, modName } from './mods.js';
import { F as FISH, questFish, questOpen } from './fish.js';
import { TINKER, COMBOS, combosIn } from './tinker.js';
import { WHY } from './room.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const STATION_NAME = { workbench: 'a workbench', furnace: 'a furnace', anvil: 'an anvil', pot: 'a brewing pot' };
const GREET = { tinkerer: 'Two things you wear, made one: it does what both did, and a slot is free. ' + TINKER.COST + ' coins a time.', mercenary: 'I fought for them once. Now I sell what they carried: a crossbow, and arrows with barbs on.', smith: 'Arrows by the quiver, and iron by the link. Bring me moonsilver bars and your anvil will do the rest.', trader: 'Coins for goods, goods for coins. Quick move (V, Y or a right click) on a thing of yours sells it.', herbalist: 'Herbs, draughts, and a pot to brew your own in. I buy what you gather, too.' };
const WORN_NAME = { helm: 'Head', chest: 'Body', legs: 'Legs', acc: 'Accessory', hook: 'Hook' };
const ACC_SAYS = { swift: 'you run a quarter faster', spring: 'you jump higher', jump2: 'a second jump in the air', dash: 'tap a direction twice to dash', magma: 'magma burns a quarter as much, and emberite can be mined', wings: 'hold Jump in the air to fly a short way; it comes back when you land', float: 'hold Jump as you fall: a slow fall that does no harm', pack: 'one more familiar can be out with you', light: 'light about you' };

/** What an item is, in a line. */
export function describe(key, m = '') {
	const it = ITEMS[key];
	if (!it) return '';
	const bits = [];
	if (it.tool === 'pick') bits.push('pick power ' + it.power, it.tier ? 'breaks tier ' + (it.tier + 1) + ' ore' : 'breaks copperleaf');
	if (it.tool === 'hammer') bits.push('cuts blocks, takes up furniture and walls');
	if (it.weapon) bits.push(dmgOf(it, m) + ' damage', critOf(m) + '% crit', ...(MODS[m] ? [MODS[m].says] : []), it.weapon === 'bow' ? 'shoots ' + (it.ammo === 'pebble' ? 'pebbles' : 'arrows') : it.weapon === 'staff' ? 'staff, ' + it.mana + ' mana a bolt' : 'blade');
	if (it.ammo && !it.weapon) bits.push('+' + it.dmg + ' damage');
	if (it.armour) bits.push(it.def + ' defence', WORN_NAME[it.armour].toLowerCase());
	if (it.acc) bits.push(...it.acc.split('+').map((a) => ACC_SAYS[a]), 'accessory');
	if (it.token) bits.push('carry it, and the Tinkerer comes looking for a home');
	if (it.hook) bits.push('grappling hook, reaches ' + it.range + ' tiles');
	if (it.fish) bits.push('Use on water to cast (it takes bait); Use again when it bites');
	if (it.food) bits.push('eaten from the hand: ' + it.food + ' health');
	if (it.crate) bits.push('opened from the hand');
	if (it.purify) bits.push('thrown at the cursor, it turns withered ground back');
	if (it.calls) bits.push('used from the hand, it calls a ' + it.calls + ' to fight beside you', it.mana + ' mana');
	if (it.summon === 'blight') bits.push('used from the hand in the Withering, it wakes the Blight Heart again');
	else if (it.summon) bits.push(it.summon === 'wyrm' ? 'used from the hand in the Ashen Depths, it calls the Ashen Wyrm' : 'used from the hand, it calls the Bramble Hart');
	if (it.wall) bits.push('goes up behind');
	else if (it.place) bits.push('can be set down');
	return modName(m, it.name) + (bits.length ? ': ' + bits.join(', ') : '');
}
const needsText = (r) => r.need.map(([k, n]) => n + ' ' + ITEMS[k].name.toLowerCase()).join(', ') + (r.at ? ', at ' + STATION_NAME[r.at] : '');

/** The housing screen's words: the room you stand in (why it is no home, or who lives there), and who is yet to come. */
export function homeText(s) {
	const h = housing(s), r = h.room;
	const room = r.ok ? (h.who ? h.who + ' lives here.' : 'A good home: it is free for someone to move in.') : 'Not a home yet. ' + r.why.map((k) => WHY[k]).join(' ');
	const next = h.waiting[0];
	return room + (next ? ' ' + next.name + (next.met ? ' is looking for a home.' : ' waits for ' + next.needs + '.') : ' Everyone has come.');
}
export function makePackUI({ root, state, send, sfx, onClose }) {
	const slots = new Map();   // slot number -> { btn, canvas, n, sig }
	let open = false, sel = -1, half = false, focus = null, binArmed = false, recSig = '', tickN = 0, mode = '', talkSig = '';
	const panel = el('div', 'bal-panel fl-pack-panel');
	panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); panel.setAttribute('aria-label', 'Pack');
	const left = el('div', 'fl-pack-col'), right = el('div', 'fl-pack-col fl-pack-side');
	const makeSlot = (id, label) => {
		const btn = el('button', 'fl-slot fl-nav'); btn.dataset.id = String(id); btn.setAttribute('aria-label', label);
		const canvas = el('canvas'); canvas.width = 48; canvas.height = 48;
		const n = el('span', 'fl-n');
		btn.append(canvas, n); slots.set(id, { btn, canvas, n, sig: null });
		return btn;
	};
	// ---- the pack: the hotbar's row, then the rest
	const title = el('h2', 'bal-h2 fl-pack-title', 'Pack');
	const grid = el('div', 'fl-grid');
	for (let i = 0; i < SLOTS; i++) { const b = makeSlot(i, i < HOTBAR ? 'Hotbar slot ' + (i + 1) : 'Pack slot ' + (i - HOTBAR + 1)); if (i < HOTBAR) b.classList.add('fl-hot'); grid.append(b); }
	const worn = el('div', 'fl-worn'), worn2 = el('div', 'fl-worn');   // armour and its defence; then the accessories and the hook
	WORN_SLOTS.forEach((name, i) => { const w = el('div', 'fl-worn-slot fl-worn-' + name); const b = makeSlot(SLOT.EQUIP + i, WORN_NAME[name] + (name === 'acc' ? ' ' + (i - 2) : '')); w.append(b); if (i < 3 || i === 8) w.append(el('span', 'fl-worn-name', WORN_NAME[name])); (i < 3 ? worn : worn2).append(w); });
	const def = el('span', 'fl-def'); worn.append(def);
	const bar = el('div', 'fl-pack-bar');
	const mk = (id, text, cls) => { const b = el('button', 'bal-btn fl-pbtn fl-nav ' + cls, text); b.id = id; bar.append(b); return b; };
	const bHalf = mk('fl-half', '½', 'bal-blue'), bSort = mk('fl-sort', 'Sort', 'bal-blue'), bStack = mk('fl-stack', 'Quick stack', 'bal-blue'), bBin = mk('fl-bin', 'Bin', 'bal-red'), bHome = mk('fl-home', 'Home?', 'bal-green'), bClose = mk('fl-pack-close', 'Close', 'bal-back');
	const info = el('p', 'fl-info');
	left.append(title, grid, worn, worn2, bar, info);
	// ---- the side: an open chest, or what can be made
	const sideTitle = el('h2', 'bal-h2 fl-pack-title', 'Make');
	const chestGrid = el('div', 'fl-grid fl-chest');
	for (let i = 0; i < CHEST_SLOTS; i++) chestGrid.append(makeSlot(SLOT.CHEST + i, 'Chest slot ' + (i + 1)));
	const recs = el('div', 'fl-recs'), talk = el('div', 'fl-recs fl-talk');
	right.append(sideTitle, chestGrid, recs, talk);
	panel.append(left, right); root.append(panel);

	const stackAt = (s, id) => (id < SLOTS ? s.inv[id] : id >= SLOT.CHEST ? (s.open >= 0 && s.chests[s.open] ? s.chests[s.open][id - SLOT.CHEST] : null) : s.equip[id - SLOT.EQUIP]);
	const say = (text) => { info.textContent = text || ''; };
	function setFocus(e) { if (focus) focus.classList.remove('fl-focus'); focus = e; if (e) { e.classList.add('fl-focus'); if (e.scrollIntoView) e.scrollIntoView({ block: 'nearest' }); hint(e); } }
	function hint(e) {
		const s = state();
		if (e.dataset.id != null) { const st = stackAt(s, Number(e.dataset.id)), sells = st && Number(e.dataset.id) < SLOTS && trades(talkingTo(s)); say(st ? describe(st.k, st.m) + (sells ? (WORTH[st.k] ? ' — sells for ' + WORTH[st.k] + (st.n > 1 ? ' each' : '') : ' — nobody buys this') : '') : e.getAttribute('aria-label')); }
		else if (e.dataset.c != null) say('The Tinkerer makes one accessory of the two: it does what both did, and takes one slot.');
		else if (e.dataset.q != null) say('The Wayfarer wants one kind of fish a day. Catch it with a fishing rod and bait.');
		else if (e.dataset.f != null) say('The Smith rolls this weapon\'s modifier again. It will not be the one it has.');
		else if (e.dataset.b != null) { const q = STOCK[Number(e.dataset.b)]; say(describe(q.k) + ' — ' + q.price + ' coins. You can buy ' + canBuy(s, Number(e.dataset.b)) + '.'); }
		else if (e.dataset.r != null) { const r = RECIPES[Number(e.dataset.r)]; say(ITEMS[r.out].name + (r.n > 1 ? ' x' + r.n : '') + ' — needs ' + needsText(r)); }
		else if (e === bHalf) say('The next move takes half the stack.');
		else if (e === bStack) say('Puts what the pack holds into nearby chests that hold its kind.');
		else if (e === bBin) say('Pick a slot, then Bin, twice: the stack is thrown away.');
		else if (e === bSort) say('Tidies the pack. The hotbar is left alone.');
		else if (e === bHome) say('Could someone live in the room you are standing in?');
		else say('');
	}
	/** Where a quick move sends a stack: -1 if nowhere. */
	function quickTarget(s, id) {
		const st = stackAt(s, id); if (!st) return -1;
		const into = (arr, base, from, to) => { for (let i = from; i < to; i++) if (arr[i] && arr[i].k === st.k && arr[i].n < ITEMS[st.k].max) return base + i; for (let i = from; i < to; i++) if (!arr[i]) return base + i; return -1; };
		const chest = s.open >= 0 ? s.chests[s.open] : null;
		if (id >= SLOT.CHEST) return into(s.inv, 0, 0, SLOTS);
		if (id >= SLOT.EQUIP) return into(s.inv, 0, HOTBAR, SLOTS);
		if (chest) return into(chest, SLOT.CHEST, 0, CHEST_SLOTS);
		const it = ITEMS[st.k];
		if (it.armour) return SLOT.EQUIP + WORN_SLOTS.indexOf(it.armour);
		if (it.hook) return SLOT.EQUIP + 8;
		if (it.acc) { if (s.equip.some((o, i) => o && i >= 3 && i < 8 && o.k === st.k)) return -1; for (let i = 3; i < 8; i++) if (!s.equip[i]) return SLOT.EQUIP + i; return -1; }
		return id < HOTBAR ? into(s.inv, 0, HOTBAR, SLOTS) : into(s.inv, 0, 0, HOTBAR);
	}
	function pressSlot(id, quick) {
		const s = state(), st = stackAt(s, id);
		binArmed = false; bBin.textContent = 'Bin';
		if (quick && st && id < SLOTS && trades(talkingTo(s))) { if (WORTH[st.k]) { send(act(OPS.SELL, id, st.n)); sfx.play('chips1', 1.2, 0.5); } else { say('Nobody buys this.'); sfx.play('cancel', 1, 0.5); } sel = -1; return; }
		if (quick) { const to = quickTarget(s, id); if (to >= 0) { send(act(OPS.MOVE, id, to)); sfx.play('cardSlide1', 1.1, 0.5); } sel = -1; return; }
		if (sel < 0) { if (st) { sel = id; sfx.play('card1', 1.2, 0.4); } return; }
		if (sel !== id) { send(act(half ? OPS.HALF : OPS.MOVE, sel, id)); sfx.play('cardSlide1', 1, 0.5); half = false; }
		sel = -1;
	}
	function pressRecipe(i, all) {
		const s = state(), n = canCraft(s, i);
		if (n < 1) { sfx.play('cancel', 1, 0.5); return; }
		send(act(OPS.CRAFT, i, all ? n : 1)); sfx.play('chips1', 1.1, 0.5);
	}
	function pressBuy(i, many) {
		const n = canBuy(state(), i);
		if (n < 1) { sfx.play('cancel', 1, 0.5); return; }
		send(act(OPS.BUY, i, many ? Math.min(10, n) : 1)); sfx.play('chips1', 1.1, 0.5);
	}
	panel.addEventListener('click', (e) => {
		const b = e.target.closest('button'); if (!b) return;
		setFocus(b);
		if (b.dataset.id != null) pressSlot(Number(b.dataset.id), false);
		else if (b.dataset.r != null) pressRecipe(Number(b.dataset.r), false);
		else if (b.dataset.b != null) pressBuy(Number(b.dataset.b), false);
		else if (b.dataset.c != null) { const [sa, sb] = b.dataset.c.split(',').map(Number); if (state().inv.reduce((n, q) => n + (q && q.k === 'coin' ? q.n : 0), 0) >= TINKER.COST) { send(act(OPS.COMBINE, sa, sb)); sfx.play('chips1', 1.3, 0.6); sel = -1; } else sfx.play('cancel', 1, 0.5); return; }
		else if (b.dataset.q != null) { send(act(OPS.QUEST)); sfx.play('chips1', 1.1, 0.5); return; }
		else if (b.dataset.f != null) { const s = state(), st = stackAt(s, Number(b.dataset.f)); if (st && s.inv.reduce((n, q) => n + (q && q.k === 'coin' ? q.n : 0), 0) >= reforgeCost(st.k)) { send(act(OPS.REFORGE, Number(b.dataset.f))); sfx.play('chips1', 0.9, 0.6); } else sfx.play('cancel', 1, 0.5); return; }
		else if (b === bHalf) half = !half;
		else if (b === bSort) { send(act(OPS.SORT)); sel = -1; }
		else if (b === bStack) { send(act(OPS.STACK)); sel = -1; }
		else if (b === bBin) { if (sel < 0) say('Pick a slot first.'); else if (!binArmed) { binArmed = true; bBin.textContent = 'Sure?'; } else { send(act(OPS.TRASH, sel)); sel = -1; binArmed = false; bBin.textContent = 'Bin'; } }
		else if (b === bHome) say(homeText(state()));
		else if (b === bClose) api.close();
	});
	panel.addEventListener('contextmenu', (e) => {
		const b = e.target.closest('button'); e.preventDefault(); if (!b) return;
		if (b.dataset.id != null) pressSlot(Number(b.dataset.id), true); else if (b.dataset.r != null) pressRecipe(Number(b.dataset.r), true); else if (b.dataset.b != null) pressBuy(Number(b.dataset.b), true);
	});
	panel.addEventListener('pointerover', (e) => { const b = e.target.closest('button'); if (b && e.pointerType === 'mouse') hint(b); });

	function paintSlot(s, id) {
		const v = slots.get(id), st = stackAt(s, id), sig = (st ? st.k + ':' + st.n + (st.m ? ':' + st.m : '') : '') + (id === sel ? '*' : '') + (id === s.sel ? '#' : '');
		if (sig === v.sig) return;
		v.sig = sig;
		const c = v.canvas.getContext('2d'); c.clearRect(0, 0, 48, 48);
		if (st) drawIcon(c, st.k, 0, 0, 48);
		v.n.textContent = st && st.n > 1 ? String(st.n) : '';
		v.btn.classList.toggle('fl-sel', id === sel); v.btn.classList.toggle('fl-held', id === s.sel);
	}
	function paintRecipes(s) {
		const rows = [], held = new Set(s.inv.filter((x) => x).map((x) => x.k));
		RECIPES.forEach((r, i) => { const n = canCraft(s, i); if (n > 0) rows.push([i, n]); });
		RECIPES.forEach((r, i) => { if (canCraft(s, i) === 0 && nearStation(s, r.at) && r.need.some(([k]) => held.has(k))) rows.push([i, 0]); });
		const sig = rows.map((r) => r.join(':')).join(',');
		if (sig === recSig) return;
		const keep = focus && focus.dataset.r != null ? focus.dataset.r : null;
		recSig = sig; recs.textContent = '';
		if (!rows.length) recs.append(el('p', 'fl-note', 'Nothing to make yet. Wood is the start: mine a tree\'s trunk.'));
		for (const [i, n] of rows) {
			const r = RECIPES[i], b = el('button', 'fl-rec fl-nav' + (n ? '' : ' fl-dim')); b.dataset.r = String(i);
			const c = el('canvas'); c.width = 48; c.height = 48; drawIcon(c.getContext('2d'), r.out, 0, 0, 48);
			const text = el('span', 'fl-rec-text'); text.append(el('span', 'fl-rec-name', ITEMS[r.out].name + (r.n > 1 ? ' x' + r.n : '')), el('span', 'fl-rec-need', needsText(r)));
			b.append(c, text); if (n > 1) b.append(el('span', 'fl-rec-n', 'x' + n));
			recs.append(b);
			if (keep === String(i)) setFocus(b);
		}
		if (focus && !focus.isConnected) setFocus(grid.firstChild);
	}
	/** Someone you are talking to: what they say, what they sell; the Wayfarer tells what the thing you picked makes. */
	function paintTalk(s, who) {
		const coins = s.inv.reduce((n, st) => n + (st && st.k === 'coin' ? st.n : 0), 0), pst = sel >= 0 ? stackAt(s, sel) : null, picked = pst ? pst.k + (pst.m ? ':' + pst.m : '') : '';
		const lines = STOCK.map((q, i) => (q.who === who ? i : -1)).filter((i) => i >= 0);
		const sig = who + '|' + (who === 'tinkerer' ? combosIn(s).map((q) => q.i + ':' + q.slotA + ':' + q.slotB).join() : '') + '|' + (who === 'wayfarer' ? questFish(s) + questOpen(s) + s.inv.some((st) => st && st.k === questFish(s)) : '') + '|' + coins + '|' + picked + '|' + lines.map((i) => canBuy(s, i) > 0 ? 1 : 0).join('') + '|' + (who === 'wayfarer' ? tip(s) : '');
		if (sig === talkSig) return;
		const keep = focus && focus.dataset.b != null ? focus.dataset.b : null;
		talkSig = sig; talk.textContent = '';
		talk.append(el('p', 'fl-note fl-say', who === 'wayfarer' ? tip(s) : GREET[who] || ''));
		if (lines.length) talk.append(el('p', 'fl-note fl-coins', 'You have ' + coins + ' coin' + (coins === 1 ? '' : 's') + '.'));
		for (const i of lines) {
			const q = STOCK[i], b = el('button', 'fl-rec fl-nav' + (canBuy(s, i) > 0 ? '' : ' fl-dim')); b.dataset.b = String(i);
			const c = el('canvas'); c.width = 48; c.height = 48; drawIcon(c.getContext('2d'), q.k, 0, 0, 48);
			const text = el('span', 'fl-rec-text'); text.append(el('span', 'fl-rec-name', ITEMS[q.k].name), el('span', 'fl-rec-need', q.price + ' coin' + (q.price === 1 ? '' : 's')));
			b.append(c, text); talk.append(b);
			if (keep === String(i)) setFocus(b);
		}
		if (who === 'tinkerer') {   // combining: what can be made of what the pack holds, then what there is to make
			const can = combosIn(s);
			for (const q of can) { const c = COMBOS[q.i], b = el('button', 'fl-rec fl-nav' + (coins >= TINKER.COST ? '' : ' fl-dim')); b.dataset.c = q.slotA + ',' + q.slotB; const cv = el('canvas'); cv.width = 48; cv.height = 48; drawIcon(cv.getContext('2d'), c.out, 0, 0, 48); const text = el('span', 'fl-rec-text'); text.append(el('span', 'fl-rec-name', ITEMS[c.out].name), el('span', 'fl-rec-need', ITEMS[c.a].name + ' and ' + ITEMS[c.b].name.toLowerCase() + ', ' + TINKER.COST + ' coins')); b.append(cv, text); talk.append(b); if (focus && focus.dataset.c != null) setFocus(b); }
			talk.append(el('p', 'fl-note fl-uses', can.length ? 'They must be in your pack, not worn.' : 'Bring me two of these in your pack (not worn): ' + COMBOS.map((c) => ITEMS[c.a].name.toLowerCase() + ' and ' + ITEMS[c.b].name.toLowerCase() + ' make ' + ITEMS[c.out].name.toLowerCase()).join('; ') + '.'));
		}
		if (who === 'smith') {   // reforging: the weapon picked in the pack, its modifier rolled again
			const ok = pst && sel < SLOTS && ITEMS[pst.k].weapon, cost = ok ? reforgeCost(pst.k) : 0;
			talk.append(el('p', 'fl-note fl-uses', ok ? 'I can work ' + modName(pst.m, ITEMS[pst.k].name).toLowerCase() + ' over: what comes out is the forge\'s to say.' : 'Pick a weapon in your pack, and I will work it over: a new modifier, for coins.'));
			if (ok) { const b = el('button', 'fl-rec fl-nav' + (coins >= cost ? '' : ' fl-dim')); b.dataset.f = String(sel); const c = el('canvas'); c.width = 48; c.height = 48; drawIcon(c.getContext('2d'), pst.k, 0, 0, 48); const text = el('span', 'fl-rec-text'); text.append(el('span', 'fl-rec-name', 'Reforge'), el('span', 'fl-rec-need', cost + ' coin' + (cost === 1 ? '' : 's'))); b.append(c, text); talk.append(b); if (focus && focus.dataset.f != null) setFocus(b); }
		}
		if (who === 'wayfarer') {   // today's fish
			const want = questFish(s), open = questOpen(s), has = s.inv.some((st) => st && st.k === want);
			talk.append(el('p', 'fl-note fl-quest', open ? 'Today I would like a ' + ITEMS[want].name.toLowerCase() + ': ' + FISH.QUEST_COINS + ' coins for one.' : 'Thank you for the fish. Ask me again tomorrow.'));
			if (open) { const b = el('button', 'fl-rec fl-nav' + (has ? '' : ' fl-dim')); b.dataset.q = '1'; const c = el('canvas'); c.width = 48; c.height = 48; drawIcon(c.getContext('2d'), want, 0, 0, 48); const text = el('span', 'fl-rec-text'); text.append(el('span', 'fl-rec-name', 'Give a ' + ITEMS[want].name.toLowerCase()), el('span', 'fl-rec-need', has ? FISH.QUEST_COINS + ' coins' : 'you have none')); b.append(c, text); talk.append(b); if (focus && focus.dataset.q != null) setFocus(b); }
		}
		if (who === 'wayfarer') {
			const uses = pst ? RECIPES.filter((r) => r.need.some(([k]) => k === pst.k)) : [];
			talk.append(el('p', 'fl-note fl-uses', !pst ? 'Pick a thing in your pack, and I will tell you what is made with it.' : uses.length ? ITEMS[pst.k].name + ' goes into:' : 'Nothing I know of is made with ' + ITEMS[pst.k].name.toLowerCase() + '.'));
			for (const r of uses) { const row = el('div', 'fl-rec fl-use'); const c = el('canvas'); c.width = 48; c.height = 48; drawIcon(c.getContext('2d'), r.out, 0, 0, 48); const text = el('span', 'fl-rec-text'); text.append(el('span', 'fl-rec-name', ITEMS[r.out].name + (r.n > 1 ? ' x' + r.n : '')), el('span', 'fl-rec-need', needsText(r))); row.append(c, text); talk.append(row); }
		}
		if (focus && !focus.isConnected) setFocus(grid.firstChild);
	}
	function paint() {
		const s = state(), chest = s.open >= 0 && !!s.chests[s.open], who = talkingTo(s);
		for (const id of slots.keys()) if (id < SLOT.CHEST || chest) paintSlot(s, id);
		const m = who ? 'talk:' + who : chest ? 'chest' : 'make';
		if (m !== mode) { mode = m; talkSig = ''; chestGrid.hidden = m !== 'chest'; recs.hidden = m !== 'make'; talk.hidden = !who; sideTitle.textContent = who ? FOLK[who].name : chest ? 'Chest' : 'Make'; if (focus && !focus.offsetParent) setFocus(grid.firstChild); }
		if (who) paintTalk(s, who);
		def.textContent = 'Defence ' + defence(s);
		bHalf.classList.toggle('fl-on', half);
		if (m === 'make' && tickN++ % 10 === 0) paintRecipes(s);
	}
	/** The nearest thing to walk to in a direction. */
	function walk(dir) {
		const all = [...panel.querySelectorAll('.fl-nav')].filter((e) => e.offsetParent), from = (focus && focus.offsetParent ? focus : all[0]).getBoundingClientRect();
		const fx = from.left + from.width / 2, fy = from.top + from.height / 2;
		let best = null, score = Infinity;
		for (const e of all) {
			if (e === focus) continue;
			const r = e.getBoundingClientRect(), dx = r.left + r.width / 2 - fx, dy = r.top + r.height / 2 - fy;
			const along = dir === 'left' ? -dx : dir === 'right' ? dx : dir === 'up' ? -dy : dy, across = dir === 'left' || dir === 'right' ? Math.abs(dy) : Math.abs(dx);
			if (along < 4) continue;
			const sc = along + across * 3;
			if (sc < score) { score = sc; best = e; }
		}
		if (best) { setFocus(best); sfx.play('button', 1.3, 0.3); }
	}
	const api = {
		isOpen: () => open,
		selected: () => sel,
		open() { if (open) return; open = true; sel = -1; half = false; binArmed = false; recSig = ''; tickN = 0; for (const v of slots.values()) v.sig = null; mode = ''; root.hidden = false; paint(); setFocus(grid.firstChild); },
		close() { if (!open) return; open = false; root.hidden = true; if (onClose) onClose(); },
		frame() { if (open) paint(); },
		/** A key's or a controller's action while the pack is open. -> true (it is always the pack's) */
		action(a) {
			if (a === 'up' || a === 'down' || a === 'left' || a === 'right') walk(a);
			else if (a === 'confirm') { if (focus) focus.click(); }
			else if (a === 'cancel') { if (sel >= 0) { sel = -1; sfx.play('cancel', 1, 0.5); } else api.close(); }
			else if (a === 'context') { if (focus && focus.dataset.id != null) pressSlot(Number(focus.dataset.id), true); else api.close(); }
			else if (a === 'secondary') { if (focus && focus.dataset.r != null) pressRecipe(Number(focus.dataset.r), true); else if (focus && focus.dataset.b != null) pressBuy(Number(focus.dataset.b), true); else half = !half; }
			else if (a === 'menu' || a === 'select') api.close();
			return true;
		},
	};
	return api;
}
