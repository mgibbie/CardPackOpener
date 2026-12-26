// b333ps/js/storebox.js — the phone's Shop, as a screen. (Owner, 2026-12-07: "the phone needs to be able to access all
// buying of things".) The rules are store.js; this is only their screen, worked like the phone: Up / Down move through
// the things, Left / Right jump a shelf at a time, confirm buys one, cancel puts it away. The world does not stop.
//
//   const shop = makeStoreBox({ el, shelves() -> store.js shelves, wallet() -> dollars, box() -> the box's hold,
//                                buy(row) -> { ok, said } (city.js pays and puts it in the box), atHome (is this the home map), sfx });
//   shop.open() / close() / isOpen()      shop.action(action, info) -> handled      shop.frame()   once a drawn frame
import { countIn } from './store.js';
import { itemOf } from './items.js';
import { itemPic } from './itemart.js';

const money = (n) => '$' + (Number.isInteger(n) ? n.toLocaleString('en-US') : n.toFixed(2));

export function makeStoreBox({ el, shelves, wallet, box, buy, atHome = true, sfx }) {
	const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
	el.textContent = ''; el.hidden = true;
	const panel = mk('div', 'bal-panel b3-panel b3-store'), title = mk('h2', 'bal-h2', 'Shop'), head = mk('div', 'b3-store-head'), cash = mk('span', 'b3-store-cash'), boxed = mk('span', 'b3-store-box'), tabs = mk('div', 'b3-store-tabs'), body = mk('div', 'b3-store-body'), note = mk('p', 'b3-note'), shut = mk('button', 'bal-btn bal-back b3-pack-close', 'Put it away');
	panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); panel.setAttribute('aria-label', 'Shop');
	head.append(cash, boxed); panel.append(title, head, tabs, body, note, shut); el.append(panel);
	let focus = 0, sig = '', at = '';   // (at: the id of the thing the focus is on, kept as prices and states change under it)
	const buttons = () => [...panel.querySelectorAll('button.b3-store-buy, button.b3-pack-close')];
	const setFocus = (i) => { const b = buttons(); if (!b.length) return; focus = Math.max(0, Math.min(b.length - 1, i)); b.forEach((x, k) => x.classList.toggle('b3-focus', k === focus)); at = b[focus].dataset.id || ''; if (b[focus].scrollIntoView) b[focus].scrollIntoView({ block: 'nearest' }); const sec = b[focus].closest('.b3-store-shelf'); [...tabs.children].forEach((t) => t.classList.toggle('b3-store-on', !!sec && t.dataset.shelf === sec.dataset.shelf)); };
	function build() {
		body.textContent = ''; tabs.textContent = '';
		for (const shelf of shelves()) {
			if (!shelf.rows.length) continue;
			const tab = mk('button', 'b3-store-tab', shelf.title); tab.dataset.shelf = shelf.id; tab.tabIndex = -1;
			tab.addEventListener('click', () => { const first = body.querySelector('.b3-store-shelf[data-shelf="' + shelf.id + '"] button'); if (first) { setFocus(buttons().indexOf(first)); sfx.play('button', 1.2, 0.5); } });
			tabs.append(tab);
			const sec = mk('div', 'b3-store-shelf'); sec.dataset.shelf = shelf.id; sec.append(mk('h3', 'b3-pack-h', shelf.title));
			for (const r of shelf.rows) {
				const row = mk('div', 'b3-pack-row b3-store-row'), text = mk('div', 'b3-pack-what'), acts = mk('div', 'b3-pack-acts');
				const b = mk('button', 'bal-btn b3-store-buy ' + (r.state === 'buy' ? 'bal-green' : 'bal-back'), r.state === 'owned' ? 'Yours' : r.state === 'locked' ? r.needs : money(r.price));
				row.dataset.id = r.id; row.dataset.state = r.state; b.dataset.id = r.id; b.disabled = r.state === 'owned' || r.state === 'locked';
				text.append(mk('b', '', r.name), mk('span', '', r.state === 'locked' ? 'Opens at ' + r.needs + ' · ' + money(r.price) : r.says));
				b.addEventListener('click', () => { const got = buy(r); note.textContent = got.said; if (got.ok) sfx.coin ? sfx.coin() : sfx.play('button'); else sfx.play('cancel'); sig = ''; shop.frame(); });
				acts.append(b); row.append(itemPic(r.id), text, acts); sec.append(row);
			}
			body.append(sec);
		}
		const b = buttons(), keep = at ? b.findIndex((x) => x.dataset.id === at) : -1;
		setFocus(keep >= 0 ? keep : Math.min(focus, b.length - 1));
	}
	/** Left / Right: to the first thing of the shelf before or after this one. */
	function shelfStep(dir) {
		const secs = [...body.querySelectorAll('.b3-store-shelf')], b = buttons(), now = b[focus] ? secs.indexOf(b[focus].closest('.b3-store-shelf')) : -1;
		const to = secs[Math.max(0, Math.min(secs.length - 1, (now < 0 ? secs.length : now) + dir))], first = to && to.querySelector('button');
		if (first) setFocus(b.indexOf(first));
	}
	const shop = {
		isOpen: () => !el.hidden,
		open() { el.hidden = false; sig = ''; focus = 0; at = ''; note.textContent = ''; shop.frame(); body.scrollTop = 0; sfx.play('button'); },
		close() { el.hidden = true; },
		action(action, info) {
			if (el.hidden) return false;
			if (info && info.repeat && !['up', 'down'].includes(action)) return true;
			if (action === 'up' || action === 'down') { setFocus(focus + (action === 'up' ? -1 : 1)); sfx.play('button', 1.2, 0.5); }
			else if (action === 'left' || action === 'right') { shelfStep(action === 'left' ? -1 : 1); sfx.play('button', 1.2, 0.5); }
			else if (action === 'confirm') { const b = buttons()[focus]; if (b && !b.disabled) b.click(); else sfx.play('cancel'); }
			else if (action === 'cancel' || action === 'menu') { shop.close(); sfx.play('cancel'); }
			return true;
		},
		frame() {
			if (el.hidden) return;
			const w = wallet(), hold = box(), n = countIn(hold);
			const c = 'You have ' + money(Math.floor(w)); if (cash.textContent !== c) cash.textContent = c;
			const t = n ? 'In the box ' + (atHome ? 'at your door' : 'at home') + ': ' + n + (n === 1 ? ' thing' : ' things') + ' (' + hold.slice(0, 3).map((s) => itemOf(s.id).name).join(', ') + (hold.length > 3 ? '…' : '') + ')' : 'What you buy is left in a box at your door.'; if (boxed.textContent !== t) boxed.textContent = t;
			const s = JSON.stringify(shelves().map((q) => q.rows.map((r) => r.id + r.state)));
			if (s !== sig) { sig = s; build(); }
		},
	};
	shut.addEventListener('click', () => { shop.close(); sfx.play('cancel'); });
	return shop;
}
