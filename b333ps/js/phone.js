// b333ps/js/phone.js — Beeps's phone: the orders on offer, the one in hand, his rating. (Plans/B333PS_SIMULATOR_PLAN.md
// section 2: "Your phone offers orders. You accept one...") The rules are orders.js; this is only their screen.
//
// The world does not stop while the phone is out (there is no pause on a delivery): the car coasts, the order's clock
// runs. Keyboard, controller and touch all work it: Up / Down move, Left / Right go between Accept and Refuse, confirm
// presses, cancel puts it away.
//
//   const phone = makePhone({ el, button, app { name, colour }, orders, you() -> { x, z }, sfx, said(text) });
//   "Call it a day" is at the foot of it (pressed twice: it cannot be undone); the day's end is orders.js
//   phone.open() / close() / isOpen()     phone.action(action, info) -> handled     phone.frame()   once a drawn frame
const money = (n) => (n < 0 ? '-$' + (-n).toFixed(2) : '$' + n.toFixed(2));

// Who is ordering (people.js): their name and address on the offer, a heart if it is from a place they like, and how
// happy they are with him, as a bar and a word. The happier, the bigger their tip.
import { moodOf, PEOPLE } from './people.js';

export function makePhone({ el, button, app, orders: O, you, sfx, said }) {
	const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
	el.textContent = '';
	const head = mk('div', 'b3-ph-head'), title = mk('b', '', app.name), stars = mk('span', 'b3-ph-stars'), nowBox = mk('div', 'b3-ph-now'), list = mk('div', 'b3-ph-list'), foot = mk('div', 'b3-ph-foot'), closeBtn = mk('button', 'bal-btn bal-back b3-ph-close', 'Put it away'), dayBtn = mk('button', 'bal-btn bal-orange b3-ph-day', 'Call it a day');
	head.style.background = app.colour; head.append(title, stars); foot.append(dayBtn, closeBtn);
	let sure = false;
	dayBtn.addEventListener('click', () => {
		if (!sure) { sure = true; dayBtn.textContent = 'Sure? Press again'; sfx.play('button'); return; }
		sure = false; if (O.callIt()) { said('Day called. Maggie will text'); phone.close(); }
	}); el.append(head, nowBox, list, foot);
	closeBtn.addEventListener('click', () => phone.close());
	let focus = 0, sig = '', badge = -1;
	const buttons = () => [...el.querySelectorAll('button')];
	const setFocus = (i) => { const b = buttons(); if (!b.length) return; focus = Math.max(0, Math.min(b.length - 1, i)); b.forEach((x, k) => x.classList.toggle('b3-focus', k === focus)); };
	function build() {
		list.textContent = '';
		if (!O.offers.length) list.append(mk('p', 'b3-ph-none', O.called ? 'No more orders today.' : 'No orders just now. One will come.'));
		for (const o of O.offers) {
			const card = mk('div', 'b3-ph-card'), row = mk('div', 'b3-ph-row');
			card.dataset.id = String(o.id); card.style.borderLeftColor = o.from.colour;
			const who = o.to.who;
			card.append(mk('b', '', o.from.name), mk('div', 'b3-ph-what', o.what + ' to ' + (who ? who.name + ', ' + o.to.address : o.to.street || 'a door nearby')));
			if (who) {
				const h = O.happyOf(who.id), row2 = mk('div', 'b3-ph-who'), bar = mk('span', 'b3-ph-bar'), fill = mk('i');
				fill.style.width = Math.round(100 * h / PEOPLE.MAX) + '%'; fill.style.background = h < 40 ? '#ff6b5d' : h < 60 ? '#f2c230' : '#57e389'; bar.append(fill);
				bar.setAttribute('role', 'img'); bar.setAttribute('aria-label', 'Happiness ' + h + ' of ' + PEOPLE.MAX);
				row2.dataset.happy = String(h); row2.append(bar, mk('span', '', moodOf(h) + (who.favs.includes(O.placeIndex(o.from)) ? ' · ♥ a favourite' : '')));
				card.append(row2);
			}
			card.append(mk('div', 'b3-ph-nums'), mk('div', 'b3-ph-life'));
			const can = O.canAccept(), yes = mk('button', 'bal-btn bal-green', can ? (O.now ? 'Accept as next' : 'Accept') : 'Finish yours first'), no = mk('button', 'bal-btn bal-red', 'Refuse');
			yes.dataset.do = 'accept'; no.dataset.do = 'refuse'; yes.disabled = !can;
			yes.addEventListener('click', () => { const got = O.accept(o.id, you()); if (got) { sfx.play('button'); said(got.asked ? 'Asking for it…' : 'Accepted: ' + got.from.name); phone.close(); } else sfx.play('cancel'); });   // (played together, another browser may hold the offers: it is asked, and city.js says the answer)
			no.addEventListener('click', () => { if (O.refuse(o.id)) { sfx.play('cancel'); phone.frame(); } });   // (redrawn at once: the next press must not land on the card that just went)
			row.append(yes, no); card.append(row); list.append(card);
		}
		setFocus(focus);
	}
	function fill() {
		const n = O.now, ph = O.phase();
		stars.textContent = '★ ' + O.rating().toFixed(1) + ' · ' + money(O.earned) + ' today';
		dayBtn.hidden = O.called || O.over; if (!sure && !dayBtn.hidden && dayBtn.textContent !== 'Call it a day') dayBtn.textContent = 'Call it a day';
		title.textContent = app.name + ' · day ' + O.dayNo;
		nowBox.textContent = n && n.maggie ? 'For Maggie: ' + n.from.name + ' → home · she is ' + ph.name.toLowerCase() : n ? (n.got ? 'Carrying: ' : 'To pick up: ') + n.from.name + ' → ' + (n.to.who ? n.to.who.name + ', ' + n.to.address : n.to.street || 'a door nearby') + ' · ' + (ph.name === 'Slow' ? 'late, cancelled in ' : ph.name + ' for ') + Math.ceil(ph.left) + ' s' + (n.tip ? ' · tip ' + money(n.tip) : '') + (O.next ? ' · then ' + O.next.from.name : '') : O.called ? 'The day is called. Maggie is ordering.' : 'No order in hand.';
		const at = you();
		for (const card of list.querySelectorAll('.b3-ph-card')) {
			const o = O.offers.find((q) => String(q.id) === card.dataset.id); if (!o) continue;
			card.querySelector('.b3-ph-nums').textContent = money(o.pay) + ' · ' + o.miles.toFixed(1) + ' mi · Speedy inside ' + Math.round(O.estimate(o, at)) + ' s';
			card.querySelector('.b3-ph-life').textContent = 'Goes in ' + Math.ceil(o.life / 60) + ' s';
		}
	}
	const phone = {
		isOpen: () => !el.hidden,
		open() { el.hidden = false; sig = ''; focus = 0; sure = false; phone.frame(); sfx.play('button'); },
		close() { el.hidden = true; },
		action(action, info) {
			if (el.hidden) return false;
			if (info && info.repeat && !['up', 'down', 'left', 'right'].includes(action)) return true;   // (a held button presses once: held, it would open and shut the phone over and over)
			if (action === 'up' || action === 'left') { setFocus(focus - 1); sfx.play('button', 1.2, 0.5); }
			else if (action === 'down' || action === 'right') { setFocus(focus + 1); sfx.play('button', 1.2, 0.5); }
			else if (action === 'confirm') { phone.frame(); const b = buttons()[focus]; if (b && !b.disabled) b.click(); else sfx.play('cancel'); }
			else if (action === 'cancel' || action === 'next' || action === 'menu') phone.close();
			return true;
		},
		frame() {
			if (badge !== O.offers.length) { badge = O.offers.length; button.textContent = badge ? 'Phone (' + badge + ')' : 'Phone'; button.classList.toggle('b3-ph-ring', badge > 0 && !O.now); }
			if (el.hidden) return;
			const s = O.offers.map((o) => o.id).join(',') + '|' + (O.now ? 1 : 0) + (O.next ? 'n' : '') + (O.gear.stack ? 's' : '') + (O.called ? 'c' : '');
			if (s !== sig) { sig = s; build(); }
			fill();
		},
	};
	button.addEventListener('click', () => { if (el.hidden) phone.open(); else phone.close(); });
	return phone;
}
