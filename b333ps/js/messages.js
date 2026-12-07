// b333ps/js/messages.js — Messages: the texts customers send. (Plans/B333PS_HUSTLE_PLAN.md section 6: "Orders: by text,
// in a new Messages screen on the phone: what, how many, how much, by when. Accept, counter or refuse.") The rules are
// deals.js; this is only their screen, worked like the phone.
//
//   const msgs = makeMessages({ el, deals() -> the live deals, people (the sixty), hold() -> what he carries, r, sfx, said(text), changed(), refused(order) });
//   msgs.open() / close() / isOpen()      msgs.action(action, info) -> handled      msgs.frame()   once a drawn frame
import { sayFx } from './mix.js';
import { answer, fits, sayOrder, tasteOf } from './deals.js';

export function makeMessages({ el, deals, people, hold, r, sfx, said = () => {}, changed = () => {}, refused = () => {}, whereIs = () => '' }) {
	const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
	el.textContent = ''; el.hidden = true;
	const panel = mk('div', 'bal-panel b3-panel b3-pack b3-msgs'), title = mk('h2', 'bal-h2', 'Messages'), body = mk('div', 'b3-msgs-body'), note = mk('p', 'b3-note'), shut = mk('button', 'bal-btn bal-back b3-pack-close', 'Put it away');
	panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); panel.setAttribute('aria-label', 'Messages');
	panel.append(title, body, note, shut); el.append(panel);
	let focus = 0, sig = '';
	const buttons = () => [...panel.querySelectorAll('button')];
	const setFocus = (i) => { const b = buttons(); if (!b.length) return; focus = Math.max(0, Math.min(b.length - 1, i)); b.forEach((x, k) => x.classList.toggle('b3-focus', k === focus)); if (b[focus].scrollIntoView) b[focus].scrollIntoView({ block: 'nearest' }); };
	const clock = (ticks) => { const s = Math.max(0, Math.ceil(ticks / 60)); return s >= 60 ? Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') : s + ' s'; };
	const reply = (o, what, label, cls) => {
		const b = mk('button', 'bal-btn ' + cls, label); b.dataset.do = what;
		b.addEventListener('click', () => { const got = answer(deals(), o.id, what, r); if (!got.ok) { note.textContent = got.said; sfx.play('cancel'); return; } note.textContent = got.said; if (what === 'no') { refused(o); sfx.play('cancel'); } else sfx.play('button'); sig = ''; msgs.frame(); changed(); });
		return b;
	};
	function build() {
		const D = deals(); body.textContent = '';
		const n = Object.keys(D.cust).length;
		body.append(mk('p', 'b3-ph-none', n ? n + ' customer' + (n === 1 ? '' : 's') + '. They text when they want something.' : 'No customers yet. Knock on a door and offer a bag as a free sample.'));
		for (const o of D.open) {
			const p = people.find((q) => q.id === o.who), row = mk('div', 'b3-pack-row b3-msg'), text = mk('div', 'b3-pack-what'), acts = mk('div', 'b3-pack-acts');
			row.dataset.id = String(o.id); row.dataset.on = o.on ? '1' : '0';
			text.append(mk('b', '', (p ? p.name : 'Someone') + (p && p.address ? ' · ' + p.address : p && whereIs(p) ? ' · in ' + whereIs(p) : '')), mk('span', '', sayOrder(o) + ' · $' + o.pay.toFixed(2)), mk('span', 'b3-msg-time', ''));
			if (p) text.append(mk('span', 'b3-msg-likes', 'Likes it ' + sayFx(tasteOf(p).fx).replace(', ', ' or ')));   // (what to mix in for them: mix.js)
			if (o.on) text.append(mk('span', fits(o, hold()) ? 'b3-msg-have' : 'b3-grow-dry', fits(o, hold()) ? 'You have it on you.' : 'You do not have it on you.'));
			else { acts.append(reply(o, 'yes', 'Yes', 'bal-green')); if (!o.countered) acts.append(reply(o, 'counter', 'Ask for more', 'bal-orange')); acts.append(reply(o, 'no', 'No', 'bal-red')); }
			row.append(text, acts); body.append(row);
		}
		setFocus(Math.min(focus, buttons().length - 1));
	}
	const msgs = {
		isOpen: () => !el.hidden,
		open() { el.hidden = false; sig = ''; focus = 0; note.textContent = ''; msgs.frame(); sfx.play('button'); },
		close() { el.hidden = true; },
		action(action, info) {
			if (el.hidden) return false;
			if (info && info.repeat && !['up', 'down', 'left', 'right'].includes(action)) return true;
			if (action === 'up' || action === 'left') { setFocus(focus - 1); sfx.play('button', 1.2, 0.5); }
			else if (action === 'down' || action === 'right') { setFocus(focus + 1); sfx.play('button', 1.2, 0.5); }
			else if (action === 'confirm') { const b = buttons()[focus]; if (b && !b.disabled) b.click(); else sfx.play('cancel'); }
			else if (action === 'cancel' || action === 'menu' || action === 'next') { msgs.close(); sfx.play('cancel'); }
			return true;
		},
		frame() {
			if (el.hidden) return;
			const D = deals(), s = JSON.stringify([D.open.map((o) => [o.id, o.on, o.countered, o.pay, o.on ? !!fits(o, hold()) : 0]), Object.keys(D.cust).length]);
			if (s !== sig) { sig = s; build(); }
			for (const row of body.querySelectorAll('.b3-msg')) { const o = D.open.find((q) => String(q.id) === row.dataset.id); if (o) row.querySelector('.b3-msg-time').textContent = o.on ? 'Deliver within ' + clock(o.left) : 'Answer within ' + clock(o.left); }
		},
	};
	shut.addEventListener('click', () => { msgs.close(); sfx.play('cancel'); });
	return msgs;
}
