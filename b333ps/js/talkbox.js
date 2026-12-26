// b333ps/js/talkbox.js — the box a talk is had in: who is speaking, what they say, and what can be said back.
// (Plans/B333PS_HUSTLE_PLAN.md section 6.) The talk itself is talk.js; this is only its screen, worked like the phone:
// Up / Down move, confirm says it, cancel walks away. The world does not stop while it is up.
//
//   const box = makeTalkBox({ el, sfx, changed() });
//   box.open(tree, ctx) / close() / isOpen()      box.action(action, info) -> handled      box.talk -> the talk in hand
import { makeTalk } from './talk.js';
import { itemPic } from './itemart.js';

export function makeTalkBox({ el, sfx, changed = () => {} }) {
	const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
	el.textContent = ''; el.hidden = true;
	const panel = mk('div', 'bal-panel b3-panel b3-talk'), who = mk('h2', 'bal-h2 b3-talk-who'), line = mk('p', 'b3-talk-says'), told = mk('p', 'b3-note b3-talk-told'), list = mk('div', 'b3-talk-list');
	panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); panel.append(who, line, told, list); el.append(panel);
	let talk = null, focus = 0;
	const buttons = () => [...list.querySelectorAll('button')];
	const setFocus = (i) => { const b = buttons(); if (!b.length) return; focus = Math.max(0, Math.min(b.length - 1, i)); b.forEach((x, k) => x.classList.toggle('b3-focus', k === focus)); if (b[focus].scrollIntoView) b[focus].scrollIntoView({ block: 'nearest' }); };
	function build(keep) {
		who.textContent = talk.who; line.textContent = talk.says(); list.textContent = '';
		const cs = talk.choices();
		cs.forEach((c, i) => {
			const b = mk('button', 'bal-btn ' + (c.ok ? 'bal-blue' : 'bal-grey') + ' b3-talk-pick', c.text + (c.ok ? '' : ' (' + c.why + ')'));
			b.dataset.i = String(i); if (c.thing) { b.classList.add('b3-pic-btn'); b.prepend(itemPic(c.thing, 'b3-pic-in')); } if (!c.ok) b.setAttribute('aria-disabled', 'true');
			b.addEventListener('click', () => {
				const got = talk.pick(i);
				if (!got.ok) { told.textContent = got.told; sfx.play('cancel'); return; }
				told.textContent = got.told; if (got.told) { sfx.coin(); changed(); } else sfx.play('button');
				if (got.done) { box.close(); return; }
				build(!!got.told);   // (bought something: stay on the same line of the list, to buy another)
			});
			list.append(b);
		});
		if (!cs.length) { const b = mk('button', 'bal-btn bal-back b3-talk-pick', 'Walk away'); b.addEventListener('click', () => { box.close(); sfx.play('cancel'); }); list.append(b); }
		setFocus(keep ? Math.min(focus, buttons().length - 1) : 0);
	}
	const box = {
		get talk() { return talk; },
		isOpen: () => !el.hidden,
		open(tree, ctx) { if (!tree) return false; talk = makeTalk(tree, ctx); told.textContent = ''; panel.setAttribute('aria-label', 'Talking to ' + talk.who); el.hidden = false; build(false); sfx.play('button'); return true; },
		close() { el.hidden = true; talk = null; },
		action(action, info) {
			if (el.hidden) return false;
			if (info && info.repeat && !['up', 'down', 'left', 'right'].includes(action)) return true;
			if (action === 'up' || action === 'left') { setFocus(focus - 1); sfx.play('button', 1.2, 0.5); }
			else if (action === 'down' || action === 'right') { setFocus(focus + 1); sfx.play('button', 1.2, 0.5); }
			else if (action === 'confirm') { const b = buttons()[focus]; if (b) b.click(); }
			else if (action === 'cancel' || action === 'menu') { box.close(); sfx.play('cancel'); }
			return true;
		},
	};
	return box;
}
