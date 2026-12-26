// b333ps/js/backpack.js — the Backpack screen: what Beeps has on him and what is in the car's boot. (Plans/
// B333PS_HUSTLE_PLAN.md section 3.) The rules are inventory.js; this is only their screen, worked like the phone:
// Up / Down (or Left / Right) move, confirm presses, cancel puts it away. The world does not stop while it is up.
//
//   const pack = makeBackpack({ el, bag { inv, boot }, atBoot() -> can the boot be reached, sfx, said(text), changed() });
//   pack.open() / close() / isOpen()      pack.action(action, info) -> handled      pack.frame()   once a drawn frame
import { INV, move, drop } from './inventory.js';
import { itemOf } from './items.js';
import { itemPic } from './itemart.js';

export function makeBackpack({ el, bag, atBoot, sfx, said, changed = () => {} }) {
	const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
	el.textContent = ''; el.hidden = true;
	const box = mk('div', 'bal-panel b3-panel b3-pack'), title = mk('h2', 'bal-h2', 'Backpack'), body = mk('div', 'b3-pack-body'), note = mk('p', 'b3-note'), shut = mk('button', 'bal-btn bal-back b3-pack-close', 'Put it away');
	box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Backpack');
	box.append(title, body, note, shut); el.append(box);
	let focus = 0, sig = '', sure = '';
	const buttons = () => [...box.querySelectorAll('button')];
	const setFocus = (i) => { const b = buttons(); if (!b.length) return; focus = Math.max(0, Math.min(b.length - 1, i)); b.forEach((x, k) => x.classList.toggle('b3-focus', k === focus)); if (b[focus].scrollIntoView) b[focus].scrollIntoView({ block: 'nearest' }); };
	const did = (text) => { note.textContent = text; sig = ''; pack.frame(); changed(); };
	function rows(hold, where, reach) {
		const sec = mk('div', 'b3-pack-sec'), max = where === 'inv' ? INV.SLOTS : INV.BOOT;
		sec.dataset.where = where;
		sec.append(mk('h3', 'b3-pack-h', (where === 'inv' ? 'On you' : 'In the boot') + ' · ' + hold.length + ' of ' + max));
		if (where === 'boot' && !reach) { sec.append(mk('p', 'b3-ph-none', 'Go to the car to reach the boot.')); return sec; }
		if (!hold.length) sec.append(mk('p', 'b3-ph-none', where === 'inv' ? 'Nothing on you.' : 'The boot is empty.'));
		hold.forEach((s, i) => {
			const item = itemOf(s.id), row = mk('div', 'b3-pack-row'), text = mk('div', 'b3-pack-what'), acts = mk('div', 'b3-pack-acts');
			row.dataset.id = s.id; row.dataset.n = String(s.n);
			text.append(mk('b', '', item.name + (s.n > 1 ? ' ×' + s.n : '')), mk('span', '', item.says));
			if (reach || where === 'inv') {
				const over = mk('button', 'bal-btn bal-blue', where === 'inv' ? 'To the boot' : 'Carry'); over.dataset.do = 'move'; over.disabled = !atBoot();
				over.addEventListener('click', () => {
					const got = where === 'inv' ? move(bag.inv, bag.boot, INV.BOOT, i) : move(bag.boot, bag.inv, INV.SLOTS, i);
					if (!got.moved) { sfx.play('cancel'); note.textContent = where === 'inv' ? 'The boot is full.' : 'Your hands are full.'; return; }
					if (where === 'inv') { bag.inv = got.from; bag.boot = got.to; } else { bag.boot = got.from; bag.inv = got.to; }
					sfx.play('button'); did(got.moved < s.n ? 'Only ' + got.moved + ' would fit.' : '');
				});
				const away = mk('button', 'bal-btn bal-red', sure === where + i ? 'Sure?' : 'Drop'); away.dataset.do = 'drop';
				away.addEventListener('click', () => {
					if (sure !== where + i) { sure = where + i; sig = ''; sfx.play('button'); pack.frame(); return; }   // (pressed twice: what is dropped is gone)
					const got = drop(where === 'inv' ? bag.inv : bag.boot, i); if (where === 'inv') bag.inv = got.hold; else bag.boot = got.hold;
					sure = ''; sfx.play('cancel'); did('Dropped: ' + item.name + (s.n > 1 ? ' ×' + s.n : ''));
				});
				acts.append(over, away);
			}
			row.append(itemPic(s.id), text, acts); sec.append(row);
		});
		return sec;
	}
	const pack = {
		isOpen: () => !el.hidden,
		open() { el.hidden = false; sig = ''; sure = ''; focus = 0; note.textContent = ''; pack.frame(); sfx.play('button'); },
		close() { if (el.hidden) return; el.hidden = true; sure = ''; },
		action(action, info) {
			if (el.hidden) return false;
			if (info && info.repeat && !['up', 'down', 'left', 'right'].includes(action)) return true;
			if (action === 'up' || action === 'left') { setFocus(focus - 1); sfx.play('button', 1.2, 0.5); }
			else if (action === 'down' || action === 'right') { setFocus(focus + 1); sfx.play('button', 1.2, 0.5); }
			else if (action === 'confirm') { const b = buttons()[focus]; if (b && !b.disabled) b.click(); else sfx.play('cancel'); }
			else if (action === 'cancel' || action === 'menu' || action === 'next') pack.close();
			return true;
		},
		frame() {
			if (el.hidden) return;
			const reach = !!atBoot(), s = JSON.stringify([bag.inv, bag.boot, reach, sure]);
			if (s === sig) return; sig = s;
			body.textContent = ''; body.append(rows(bag.inv, 'inv', true), rows(bag.boot, 'boot', reach));
			setFocus(Math.min(focus, buttons().length - 1));
		},
	};
	shut.addEventListener('click', () => { pack.close(); sfx.play('cancel'); });
	return pack;
}
