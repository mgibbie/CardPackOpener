// b333ps/js/lockerbox.js — the phone's Inventory, as a screen: what is on the account, and the parcel going there. (Owner,
// 2026-12-07: "all of the items synced with the overall inventory of the game".) The rules are locker.js; this is only
// their screen, worked like the phone: Up / Down move, confirm presses, cancel puts it away. The world does not stop.
//
//   const inv = makeLockerBox({ el, bag { inv, box, send, posted }, sfx, changed(),
//       net { on() -> signed in?, get() -> Promise<view | null>, take(items) -> Promise<{ ok, said }> } });
//   inv.open() / close() / isOpen()      inv.action(action, info) -> handled      inv.frame()      inv.view() -> the account's list as last read
// Four lists: on the account (each can be brought to the box at his door), leaving when he sleeps (each can be taken
// back), on its way (left with a day slept on, waiting for the account to say so), and on him (each can be sent).
import { INV, move } from './inventory.js';
import { itemOf } from './items.js';
import { itemPic } from './itemart.js';
import { grown, fitsBox } from './locker.js';

export function makeLockerBox({ el, bag, net, sfx, changed = () => {} }) {
	const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
	el.textContent = ''; el.hidden = true;
	const panel = mk('div', 'bal-panel b3-panel b3-locker'), title = mk('h2', 'bal-h2', 'Inventory'), body = mk('div', 'b3-store-body b3-locker-body'), note = mk('p', 'b3-note'), shut = mk('button', 'bal-btn bal-back b3-pack-close', 'Put it away');
	panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); panel.setAttribute('aria-label', 'Inventory');
	panel.append(title, body, note, shut); el.append(panel);
	let focus = 0, sig = '', view = null, state = 'idle', busy = false;   // (state: idle | loading | ready | offline)
	const buttons = () => [...panel.querySelectorAll('button')];
	const setFocus = (i) => { const b = buttons(); if (!b.length) return; focus = Math.max(0, Math.min(b.length - 1, i)); b.forEach((x, k) => x.classList.toggle('b3-focus', k === focus)); if (b[focus].scrollIntoView) b[focus].scrollIntoView({ block: 'nearest' }); };
	const named = (s) => itemOf(s.id).name + (s.n > 1 ? ' ×' + s.n : ''), worth = (id) => (grown(id) ? 'Can be traded, staked or sold for stars.' : 'Can be traded.');
	const row = (s, says, label, cls, key, run) => {
		const r = mk('div', 'b3-pack-row b3-locker-row'), text = mk('div', 'b3-pack-what'), acts = mk('div', 'b3-pack-acts');
		r.dataset.id = s.id; r.dataset.n = String(s.n); text.append(mk('b', '', named(s)), mk('span', '', says));
		if (label) { const b = mk('button', 'bal-btn ' + cls, label); b.dataset.do = key; b.disabled = busy; b.addEventListener('click', run); acts.append(b); }
		r.append(itemPic(s.id), text, acts); return r;
	};
	const redraw = (text) => { if (text != null) note.textContent = text; sig = ''; inv.frame(); };
	function load() {
		if (!net.on()) { state = 'idle'; return; }
		state = view ? 'ready' : 'loading';
		net.get().then((v) => { if (v) { view = v; state = 'ready'; } else if (!view) state = 'offline'; redraw(); }).catch(() => { if (!view) state = 'offline'; redraw(); });
	}
	function build() {
		body.textContent = '';
		const sec = (where, head) => { const s = mk('div', 'b3-pack-sec'); s.dataset.where = where; s.append(mk('h3', 'b3-pack-h', head)); body.append(s); return s; };
		// on the account
		const acct = sec('account', 'On your account' + (view ? ' · ' + view.hold.reduce((n, x) => n + x.n, 0) : ''));
		if (!net.on()) acct.append(mk('p', 'b3-ph-none', 'Sign in on the home page to keep things on your account, where they can be traded.'));
		else if (state === 'loading') acct.append(mk('p', 'b3-ph-none', 'Looking…'));
		else if (state === 'offline') acct.append(mk('p', 'b3-ph-none', 'The account cannot be reached just now.'));
		else if (view && !view.hold.length) acct.append(mk('p', 'b3-ph-none', 'Nothing there yet. Send something from below, then sleep on it.'));
		for (const s of (view && net.on() ? view.hold : []).filter((q) => itemOf(q.id))) {
			acct.append(row(s, worth(s.id), 'Bring to my door', 'bal-green', 'take', () => {
				if (busy) return;
				const n = Math.min(s.n, itemOf(s.id).stack * 4);   // (a few stacks at a time: the box is only so big)
				if (!fitsBox(bag.box, [{ id: s.id, n }])) { sfx.play('cancel'); redraw('The box at your door is full. Empty it first.'); return; }
				busy = true; redraw('Asking…');
				net.take([{ id: s.id, n }]).then((got) => { busy = false; if (got.ok) { sfx.play('button'); load(); } else sfx.play('cancel'); redraw(got.said); }).catch(() => { busy = false; sfx.play('cancel'); redraw('The account cannot be reached just now.'); });
			}));
		}
		if (view && view.held > 0) acct.append(mk('p', 'b3-ph-none', view.held + ' more held for a trade, a stake or a sale.'));
		// the parcel
		if (bag.send.length) { const out = sec('send', 'Leaving when you sleep'); bag.send.forEach((s, i) => out.append(row(s, worth(s.id), 'Take back', 'bal-blue', 'back', () => { const got = move(bag.send, bag.inv, INV.SLOTS, i); if (!got.moved) { sfx.play('cancel'); redraw('Your hands are full.'); return; } bag.send = got.from; bag.inv = got.to; sfx.play('button'); changed(); redraw(got.moved < s.n ? 'Only ' + got.moved + ' would fit.' : ''); }))); }
		if (bag.posted.id) { const on = sec('posted', 'On its way'); for (const s of bag.posted.hold) on.append(row(s, 'Left with the day you slept on. It will be on your account in a moment.', '', '', '', null)); }
		// on him
		const mine = sec('inv', 'On you · ' + bag.inv.length + ' of ' + INV.SLOTS);
		if (!bag.inv.length) mine.append(mk('p', 'b3-ph-none', 'Nothing on you.'));
		bag.inv.forEach((s, i) => mine.append(row(s, worth(s.id), 'Send', 'bal-purple', 'send', () => { const got = move(bag.inv, bag.send, INV.SEND, i); if (!got.moved) { sfx.play('cancel'); redraw('The parcel is full.'); return; } bag.inv = got.from; bag.send = got.to; sfx.play('button'); changed(); redraw('In the parcel. It leaves when you sleep.'); })));
		body.append(mk('p', 'b3-ph-none b3-locker-how', 'What is on your account can be traded with other players on the Inventory page. What you grew can also be staked or sold there for stars.'));
		setFocus(Math.min(focus, buttons().length - 1));
	}
	const inv = {
		isOpen: () => !el.hidden,
		open() { el.hidden = false; sig = ''; focus = 0; note.textContent = ''; load(); inv.frame(); body.scrollTop = 0; sfx.play('button'); },
		close() { el.hidden = true; },
		view: () => view,
		action(action, info) {
			if (el.hidden) return false;
			if (info && info.repeat && !['up', 'down', 'left', 'right'].includes(action)) return true;
			if (action === 'up' || action === 'left') { setFocus(focus - 1); sfx.play('button', 1.2, 0.5); }
			else if (action === 'down' || action === 'right') { setFocus(focus + 1); sfx.play('button', 1.2, 0.5); }
			else if (action === 'confirm') { const b = buttons()[focus]; if (b && !b.disabled) b.click(); else sfx.play('cancel'); }
			else if (action === 'cancel' || action === 'menu') { inv.close(); sfx.play('cancel'); }
			return true;
		},
		frame() {
			if (el.hidden) return;
			const s = JSON.stringify([bag.inv, bag.send, bag.posted, view, state, busy, net.on()]);
			if (s === sig) return; sig = s; build();
		},
	};
	shut.addEventListener('click', () => { inv.close(); sfx.play('cancel'); });
	return inv;
}
