// b333ps/js/phone.js — Beeps's phone: the orders on offer, the one in hand, his rating. (Plans/B333PS_SIMULATOR_PLAN.md
// section 2: "Your phone offers orders. You accept one...") The rules are orders.js; this is only their screen.
//
// The world does not stop while the phone is out (there is no pause on a delivery): the car coasts, the order's clock
// runs. Keyboard, controller and touch all work it: Up / Down move, Left / Right go between Accept and Refuse, confirm
// presses, cancel puts it away.
//
// The screen: the app's bar (name, day, rating, the day's money), his rank and how far into it he is, the order in
// hand with its clock as a bar, the offers (they scroll), and under them, always in reach, the apps as a grid of tiles
// (Messages, Backpack, Music, Shop, Inventory, Map, Operation, Regulars: a tile with something waiting has a dot), then Call it a day
// and Put it away. Left / Right go button to button; Up / Down go row to row (card to card, tile row to tile row).
//
//   const phone = makePhone({ el, button, app { name, colour }, orders, you() -> { x, z }, sfx, said(text),
//     map() (opens the whole map), rank() -> { name, tier, into, need, top, today (XP earned today, banked on sleeping) } });
//   "Call it a day" is at the foot of it (pressed twice: it cannot be undone); the day's end is orders.js
//   "Regulars" (below it) turns the screen to the people of this map: each one's name, address, how happy they are
//   with him and what that is worth in tips, and the places they like. Up / Down go through them; cancel goes back.
//   phone.open() / close() / isOpen()     phone.regulars(on?) -> is that screen up     phone.action(action, info) -> handled     phone.frame()   once a drawn frame
const money = (n) => (n < 0 ? '-$' + (-n).toFixed(2) : '$' + n.toFixed(2));

// Who is ordering (people.js): their name and address on the offer, a heart if it is from a place they like, and how
// happy they are with him, as a bar and a word. The happier, the bigger their tip.
import { moodOf, tipOf, PEOPLE } from './people.js';
import { ORDER } from './orders.js';

export function makePhone({ el, button, app, orders: O, you, sfx, said, bag = null, msgs = null, music = null, ops = null, map = null, rank = null, shop = null, inv = null }) {
	const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
	el.textContent = '';
	const head = mk('div', 'b3-ph-head'), title = mk('b', '', app.name), stars = mk('span', 'b3-ph-stars'), nowBox = mk('div', 'b3-ph-now'), list = mk('div', 'b3-ph-list'), foot = mk('div', 'b3-ph-foot'), closeBtn = mk('button', 'bal-btn bal-back b3-ph-close', 'Put it away'), dayBtn = mk('button', 'bal-btn bal-orange b3-ph-day', 'Call it a day'), whoBtn = mk('button', 'bal-btn bal-blue b3-ph-people', 'Regulars');
	head.style.background = app.colour; head.append(title, stars); const bagBtn = mk('button', 'bal-btn bal-purple b3-ph-bag', 'Backpack');   // (bag(): city.js opens the Backpack screen, backpack.js)
	const musicBtn = mk('button', 'bal-btn bal-orange b3-ph-music', 'Music');   // (music(): the songs he has, musiclist.js)
	if (music) musicBtn.addEventListener('click', () => { phone.close(); music(); });
	const mapBtn = mk('button', 'bal-btn bal-blue b3-ph-map', 'Map');   // (map(): the whole map, city.js)
	if (map) mapBtn.addEventListener('click', () => { phone.close(); map(); });
	if (bag) { foot.append(bagBtn); if (music) foot.append(musicBtn); bagBtn.addEventListener('click', () => { phone.close(); bag(); }); }
	const shopBtn = mk('button', 'bal-btn bal-red b3-ph-shop', 'Shop');   // (shop { open(), waiting() -> things in the box at his door }: buying, storebox.js)
	if (shop) { foot.append(shopBtn); shopBtn.addEventListener('click', () => { phone.close(); shop.open(); }); }
	const invBtn = mk('button', 'bal-btn bal-green b3-ph-inv', 'Inventory');   // (inv { open() }: his things on the account, and the parcel going there, lockerbox.js)
	if (inv) { foot.append(invBtn); invBtn.addEventListener('click', () => { phone.close(); inv.open(); }); }
	if (map) foot.append(mapBtn);
	const msgBtn = mk('button', 'bal-btn bal-green b3-ph-msgs', 'Messages');   // (msgs { open(), waiting() }: the customers' texts, messages.js)
	if (msgs) { foot.prepend(msgBtn); msgBtn.addEventListener('click', () => { phone.close(); msgs.open(); }); }
	const opsBtn = mk('button', 'bal-btn bal-purple b3-ph-ops', 'Operation');   // (ops { open(), on() }: the growers and dealers who work for him, ops.js; there once he can hire)
	opsBtn.hidden = true;
	if (ops) { foot.append(opsBtn); opsBtn.addEventListener('click', () => { phone.close(); ops.open(); }); }
	foot.append(whoBtn, dayBtn, closeBtn);
	for (const [b, icon] of [[msgBtn, 'msgs'], [bagBtn, 'bag'], [musicBtn, 'music'], [shopBtn, 'shop'], [invBtn, 'inv'], [mapBtn, 'map'], [opsBtn, 'ops'], [whoBtn, 'people']]) { b.classList.add('b3-ph-app'); b.dataset.icon = icon; }
	// his rank, and the order in hand: a line of words and its clock as a bar (green while Speedy, yellow Normal, red late)
	const rankBox = mk('div', 'b3-ph-rank'), rankName = mk('b'), rankBar = mk('span', 'b3-ph-bar'), rankFill = mk('i'), rankNums = mk('span');
	rankBar.append(rankFill); rankBox.append(rankName, rankBar, rankNums); rankBox.hidden = !rank;
	const nowText = mk('div', 'b3-ph-nowtext'), clock = mk('span', 'b3-ph-clock'), clockFill = mk('i'); clock.append(clockFill); clock.hidden = true;
	const put = (e, t) => { if (e.textContent !== t) e.textContent = t; }, wide = (e, k) => { const w = Math.round(100 * Math.max(0, Math.min(1, k))) + '%'; if (e.style.width !== w) e.style.width = w; };
	let sure = false, people = false, row = 0;   // (people: the Regulars screen is up. row: which of them is looked at)
	whoBtn.addEventListener('click', () => { phone.regulars(!people); sfx.play('button'); });
	const bar = (h) => { const b = mk('span', 'b3-ph-bar'), fill = mk('i'); fill.style.width = Math.round(100 * h / PEOPLE.MAX) + '%'; fill.style.background = h < 40 ? '#ff6b5d' : h < 60 ? '#f2c230' : '#57e389'; b.append(fill); b.setAttribute('role', 'img'); b.setAttribute('aria-label', 'Happiness ' + h + ' of ' + PEOPLE.MAX); return b; };
	/** The people of this map, the happiest first (then by name): what he has made of each of them. */
	const sorted = () => (O.people || []).slice().sort((a, b) => O.happyOf(b.id) - O.happyOf(a.id) || a.name.localeCompare(b.name));
	const setRow = (i) => { const rows = [...list.querySelectorAll('.b3-ph-person')]; if (!rows.length) return; row = Math.max(0, Math.min(rows.length - 1, i)); rows.forEach((r, k) => r.classList.toggle('b3-ph-at', k === row)); if (rows[row].scrollIntoView) rows[row].scrollIntoView({ block: 'nearest' }); };
	function buildPeople() {
		list.textContent = '';
		const all = sorted(), met = all.filter((p) => Number.isFinite(O.happy[p.id])).length;
		list.append(mk('p', 'b3-ph-none', all.length ? all.length + ' people order here · ' + met + ' you have delivered to' : 'Nobody orders here.'));
		for (const p of all) {
			const h = O.happyOf(p.id), known = Number.isFinite(O.happy[p.id]), card = mk('div', 'b3-ph-card b3-ph-person'), line = mk('div', 'b3-ph-who');
			card.dataset.id = String(p.id); card.dataset.happy = String(h); card.style.borderLeftColor = p.look.top;
			line.append(bar(h), mk('span', '', (known ? moodOf(h) : 'Not met yet') + ' · tips ' + Math.round(tipOf(100, h)) + '%'));
			card.append(mk('b', '', p.name), mk('div', 'b3-ph-what', p.address), line, mk('div', 'b3-ph-what b3-ph-favs', '♥ ' + p.favs.map((i) => O.placeName(i)).filter(Boolean).join(', ')));
			list.append(card);
		}
		setRow(row);
	}
	dayBtn.addEventListener('click', () => {
		if (!sure) { sure = true; dayBtn.textContent = 'Sure? Press again'; sfx.play('button'); return; }
		sure = false; if (O.callIt()) { said('Day called. Maggie will text'); phone.close(); }
	}); nowBox.append(nowText, clock); el.append(head, rankBox, nowBox, list, foot);
	closeBtn.addEventListener('click', () => phone.close());
	let focus = 0, sig = '', badge = -1, fresh = true;   // (fresh: just taken out, so the focus starts at the top)
	const buttons = () => [...el.querySelectorAll('button')].filter((b) => !(people && b === dayBtn) && !b.hidden);   // (the Regulars screen has no Call it a day)
	const setFocus = (i, show) => { const b = buttons(); if (!b.length) return; focus = Math.max(0, Math.min(b.length - 1, i)); b.forEach((x, k) => x.classList.toggle('b3-focus', k === focus)); if (show && b[focus].scrollIntoView) b[focus].scrollIntoView({ block: 'nearest' }); };
	// Up / Down: to the row above or below, and in it the button most nearly over or under this one. A row is a card's
	// Accept and Refuse, a row of tiles, or the two buttons at the foot (the cards scroll, so their rows are told by the
	// card they are in, not by where they are on the screen; the foot does not scroll, so its rows are told by height)
	const midX = (q) => { const r = q.getBoundingClientRect(); return r.left + r.width / 2; };
	function rowStep(dir) {
		const all = buttons(); if (!all[focus]) return setFocus(focus);
		const rows = []; let key = null;
		for (const q of all) { const k = list.contains(q) ? q.parentElement : 'y' + q.offsetTop; if (k !== key) { rows.push([]); key = k; } rows[rows.length - 1].push(q); }
		const to = rows[rows.findIndex((r) => r.includes(all[focus])) + dir]; if (!to) return setFocus(focus);
		const x = midX(all[focus]); let best = to[0]; for (const q of to) if (Math.abs(midX(q) - x) < Math.abs(midX(best) - x) - 1) best = q;
		setFocus(all.indexOf(best), true);
	}
	function build() {
		whoBtn.textContent = people ? 'Back to the orders' : 'Regulars'; el.classList.toggle('b3-ph-regulars', people);
		if (people) { buildPeople(); setFocus(buttons().indexOf(whoBtn)); return; }
		// (the focus stays on the button it was on: an offer that goes, or comes, must not move it to another)
		const was = fresh ? null : buttons()[focus] || null, card = was && was.closest('.b3-ph-card'), keep = card ? [card.dataset.id, was.dataset.do] : was;
		list.textContent = '';
		if (!O.offers.length) list.append(mk('p', 'b3-ph-none', O.called ? 'No more orders today.' : 'No orders just now. One will come.'));
		for (const o of O.offers) {
			const card = mk('div', 'b3-ph-card'), row = mk('div', 'b3-ph-row');
			card.dataset.id = String(o.id); card.style.borderLeftColor = o.from.colour;
			const who = o.to.who;
			card.append(mk('b', '', o.from.name), mk('div', 'b3-ph-what', o.what + ' to ' + (who ? who.name + ', ' + o.to.address : o.to.street || 'a door nearby')));
			if (who) {
				const h = O.happyOf(who.id), row2 = mk('div', 'b3-ph-who');
				row2.dataset.happy = String(h); row2.append(bar(h), mk('span', '', moodOf(h) + (who.favs.includes(O.placeIndex(o.from)) ? ' · ♥ a favourite' : '')));
				card.append(row2);
			}
			card.append(mk('div', 'b3-ph-nums'), mk('div', 'b3-ph-life'));
			const can = O.canAccept(), yes = mk('button', 'bal-btn bal-green', can ? (O.now ? 'Accept as next' : 'Accept') : 'Finish yours first'), no = mk('button', 'bal-btn bal-red', 'Refuse');
			yes.dataset.do = 'accept'; no.dataset.do = 'refuse'; yes.disabled = !can;
			yes.addEventListener('click', () => { const got = O.accept(o.id, you()); if (got) { sfx.play('button'); said(got.asked ? 'Asking for it…' : 'Accepted: ' + got.from.name); phone.close(); } else sfx.play('cancel'); });   // (played together, another browser may hold the offers: it is asked, and city.js says the answer)
			no.addEventListener('click', () => { if (O.refuse(o.id)) { sfx.play('cancel'); phone.frame(); } });   // (redrawn at once: the next press must not land on the card that just went)
			row.append(yes, no); card.append(row); list.append(card);
		}
		const now = buttons(), at = Array.isArray(keep) ? now.findIndex((x) => x.dataset.do === keep[1] && x.closest('.b3-ph-card') && x.closest('.b3-ph-card').dataset.id === keep[0]) : keep ? now.indexOf(keep) : -1;
		setFocus(at >= 0 ? at : focus); fresh = false;
	}
	function fill() {
		const n = O.now, ph = O.phase();
		stars.textContent = '★ ' + O.rating().toFixed(1) + ' · ' + money(O.earned) + ' today';
		if (ops) { const on = !!ops.on(), t = on && ops.full && ops.full() ? 'Operation (safe full)' : 'Operation'; if (opsBtn.hidden === on) opsBtn.hidden = !on; if (opsBtn.textContent !== t) opsBtn.textContent = t; opsBtn.classList.toggle('b3-ph-alert', t !== 'Operation'); }
		if (msgs) { const w = msgs.waiting(), t = w ? 'Messages (' + w + ')' : 'Messages'; if (msgBtn.textContent !== t) msgBtn.textContent = t; msgBtn.classList.toggle('b3-ph-alert', w > 0); }
		if (shop) shopBtn.classList.toggle('b3-ph-alert', shop.waiting() > 0);
		if (rank) { const r = rank(); put(rankName, r.name + ' ' + r.tier); wide(rankFill, r.top ? 1 : r.into / r.need); put(rankNums, (r.top ? 'Top rank' : r.into + ' / ' + r.need + ' XP') + (r.today > 0 ? ' · +' + r.today + ' today' : '')); }
		dayBtn.hidden = O.called || O.over; if (!sure && !dayBtn.hidden && dayBtn.textContent !== 'Call it a day') dayBtn.textContent = 'Call it a day';
		title.textContent = app.name + ' · day ' + O.dayNo;
		nowText.textContent = n && n.maggie ? 'For Maggie: ' + n.from.name + ' → home · she is ' + ph.name.toLowerCase() : n ? (n.got ? 'Carrying: ' : 'To pick up: ') + n.from.name + ' → ' + (n.to.who ? n.to.who.name + ', ' + n.to.address : n.to.street || 'a door nearby') + ' · ' + (ph.name === 'Slow' ? 'late, cancelled in ' : ph.name + ' for ') + Math.ceil(ph.left) + ' s' + (n.tip ? ' · tip ' + money(n.tip) : '') + (O.next ? ' · then ' + O.next.from.name : '') : O.called ? 'The day is called. Maggie is ordering.' : 'No order in hand.';
		// the clock: how much of this stretch is left (Speedy, then Normal, then late until it is cancelled)
		const timed = !!n && !n.maggie; if (clock.hidden === timed) clock.hidden = !timed;
		if (timed) { const w = O.gear.warm, all = ph.name === 'Speedy' ? n.par : ph.name === 'Normal' ? n.par * (ORDER.NORMAL * w - 1) : n.par * (ORDER.CANCEL - ORDER.NORMAL) * w; wide(clockFill, all > 0 ? ph.left / all : 0); if (clock.dataset.phase !== ph.name) clock.dataset.phase = ph.name; }
		const at = you();
		for (const card of people ? [] : list.querySelectorAll('.b3-ph-card')) {   // (the Regulars screen has people on its cards, not offers)
			const o = O.offers.find((q) => String(q.id) === card.dataset.id); if (!o) continue;
			card.querySelector('.b3-ph-nums').textContent = money(o.pay) + ' · ' + o.miles.toFixed(1) + ' mi · Speedy inside ' + Math.round(O.estimate(o, at)) + ' s';
			card.querySelector('.b3-ph-life').textContent = 'Goes in ' + Math.ceil(o.life / 60) + ' s';
		}
	}
	const phone = {
		isOpen: () => !el.hidden,
		open() { el.hidden = false; sig = ''; focus = 0; fresh = true; sure = false; people = false; row = 0; phone.frame(); sfx.play('button'); },
		regulars(on) { if (on !== undefined && !!on !== people) { people = !!on; row = 0; sig = ''; if (!people) { focus = 0; fresh = true; } if (!el.hidden) phone.frame(); list.scrollTop = 0; } return people; },
		close() { el.hidden = true; },
		action(action, info) {
			if (el.hidden) return false;
			if (info && info.repeat && !['up', 'down', 'left', 'right'].includes(action)) return true;   // (a held button presses once: held, it would open and shut the phone over and over)
			if (people && (action === 'up' || action === 'down')) { setRow(row + (action === 'up' ? -1 : 1)); sfx.play('button', 1.2, 0.5); }   // (through the people; Left and Right are the buttons under them)
			else if (people && action === 'cancel') { phone.regulars(false); sfx.play('cancel'); }
			else if (action === 'up' || action === 'down') { rowStep(action === 'up' ? -1 : 1); sfx.play('button', 1.2, 0.5); }
			else if (action === 'left' || action === 'right') { setFocus(focus + (action === 'left' ? -1 : 1), true); sfx.play('button', 1.2, 0.5); }
			else if (action === 'confirm') { phone.frame(); const b = buttons()[focus]; if (b && !b.disabled) b.click(); else sfx.play('cancel'); }
			else if (action === 'cancel' || action === 'next' || action === 'menu') phone.close();
			return true;
		},
		frame() {
			if (badge !== O.offers.length) { badge = O.offers.length; button.textContent = badge ? 'Phone (' + badge + ')' : 'Phone'; button.classList.toggle('b3-ph-ring', badge > 0 && !O.now); }
			if (el.hidden) return;
			const s = O.offers.map((o) => o.id).join(',') + '|' + (O.now ? 1 : 0) + (O.next ? 'n' : '') + (O.gear.stack ? 's' : '') + (O.called ? 'c' : '') + (people ? '|p' + (O.people || []).map((p) => O.happyOf(p.id)).join('.') : '');
			if (s !== sig) { sig = s; build(); }
			fill();
		},
	};
	button.addEventListener('click', () => { if (el.hidden) phone.open(); else phone.close(); });
	return phone;
}
