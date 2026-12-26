// b333ps/js/growroom.js — the grow room at home, as a screen. (Plans/B333PS_HUSTLE_PLAN.md section 4; owner, 2026-12-06:
// "a screen first".) The rules are grow.js; this is only their screen, worked like the phone: Up / Down move, confirm
// presses, cancel leaves. The world does not stop while it is up, and the plants grow as he looks at them.
// Under the pots and the packing: the mixing (mix.js). Each kind of bag on him is a row; each thing he has to mix in
// is a button on it that says what the bag would become, and mixes as many as he has of both.
//
//   const room = makeGrowRoom({ el, grow() -> the live grow, bag { inv }, sfx, changed() });
//   room.open() / close() / isOpen()      room.action(action, info) -> handled      room.frame()   once a drawn frame
import { GROW, look, act, pack } from './grow.js';
import { INV, count } from './inventory.js';
import { itemOf, strainOf, QUALITY } from './items.js';
import { itemPic, plantPic } from './itemart.js';
import { MIXERS, mixOne, mixIn, effectsOf, worthOf, sayFx } from './mix.js';

export function makeGrowRoom({ el, grow, bag, sfx, changed = () => {} }) {
	const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
	el.textContent = ''; el.hidden = true;
	const panel = mk('div', 'bal-panel b3-panel b3-grow'), title = mk('h2', 'bal-h2', 'The grow room'), body = mk('div', 'b3-grow-body'), note = mk('p', 'b3-note'), shut = mk('button', 'bal-btn bal-back b3-pack-close', 'Leave');
	panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); panel.setAttribute('aria-label', 'The grow room');
	panel.append(title, body, note, shut); el.append(panel);
	let focus = 0, sig = '', sure = -1, fresh = true;
	const buttons = () => [...panel.querySelectorAll('button')];
	const setFocus = (i) => { const b = buttons(); if (!b.length) return; focus = Math.max(0, Math.min(b.length - 1, i)); b.forEach((x, k) => x.classList.toggle('b3-focus', k === focus)); if (b[focus].scrollIntoView) b[focus].scrollIntoView({ block: 'nearest' }); };
	/** A button that does one thing at the pots (grow.js act), or packs (pack): the backpack is what it leaves. */
	const doing = (label, cls, run, key, thing) => {   // (thing: what it uses, drawn on the button)
		const b = mk('button', 'bal-btn ' + cls, label); b.dataset.do = key; if (thing) { b.classList.add('b3-pic-btn'); b.prepend(itemPic(thing, 'b3-pic-in')); }
		b.addEventListener('click', () => { const got = run(); if (!got.ok) { note.textContent = got.why; sfx.play('cancel'); return; } bag.inv = got.hold; note.textContent = got.said; sure = -1; sfx.play('button'); sig = ''; room.frame(); changed(); });
		return b;
	};
	const G = () => grow();
	function build() {
		const g = G(); body.textContent = '';
		const head = mk('div', 'b3-grow-head'); head.append(mk('span', '', 'Pots: ' + g.pots + ' of ' + GROW.POTS));
		if (count(bag.inv, 'pot') && g.pots < GROW.POTS) head.append(doing('Set up a pot', 'bal-green', () => act(g, bag.inv, INV.SLOTS, 'setup'), 'setup'));
		if (g.beds.some((b) => b && b.wet < GROW.WATER * 0.5) && count(bag.inv, 'can')) head.append(doing('Water them all', 'bal-blue', () => { let hold = bag.inv, n = 0; g.beds.forEach((b, i) => { if (b && b.wet < GROW.WATER) { const r = act(g, hold, INV.SLOTS, 'water', i); if (r.ok) n++; } }); return { ok: n > 0, why: 'Nothing wants water', hold, said: 'Watered ' + n }; }, 'waterall'));
		body.append(head);
		if (!g.pots) body.append(mk('p', 'b3-ph-none', 'No pots yet. Gus at Bucket Hardware sells them.'));
		g.beds.forEach((bed, i) => {
			const v = look(bed), row = mk('div', 'b3-pack-row b3-grow-pot'), text = mk('div', 'b3-pack-what'), acts = mk('div', 'b3-pack-acts');
			row.dataset.stage = v.stage; row.dataset.i = String(i);
			const name = v.strain ? strainOf(v.strain).name : '';
			const says = v.stage === 'empty' ? 'An empty pot.' : v.stage === 'soil' ? 'Soil, waiting for a seed.' : v.stage === 'ripe' ? 'Ripe: ' + QUALITY[v.quality] + '. Cut it.' : v.pct + '% grown' + (v.thirsty ? ' · dry! It wants water' : '') + ' · ' + QUALITY[v.quality];
			text.append(mk('b', '', 'Pot ' + (i + 1) + (name ? ' · ' + name : '')), mk('span', v.thirsty ? 'b3-grow-dry' : '', says));
			if (v.stage === 'growing') { const bar = mk('span', 'b3-ph-bar b3-grow-bar'), fill = mk('i'); fill.style.width = v.pct + '%'; fill.style.background = v.thirsty ? '#f2c230' : '#57e389'; bar.append(fill); text.append(bar); }
			if (v.stage === 'empty') acts.append(doing('Fill with soil', 'bal-blue', () => act(g, bag.inv, INV.SLOTS, 'fill', i), 'fill'));
			if (v.stage === 'soil') {
				const seeds = [...new Set(bag.inv.map((s) => itemOf(s.id)).filter((it) => it && it.kind === 'seed').map((it) => it.strain))];
				if (!seeds.length) acts.append(mk('span', 'b3-grow-need', 'No seeds on you'));
				for (const s of seeds.slice(0, 6)) acts.append(doing('Plant ' + strainOf(s).name, 'bal-green', () => act(g, bag.inv, INV.SLOTS, 'plant', i, s), 'plant', 'seed:' + s));
			}
			if (v.stage === 'growing' && bed.wet < GROW.WATER * 0.5) acts.append(   /* (offered once the soil is half dry: not the moment after it is watered) */ doing('Water', 'bal-blue', () => act(g, bag.inv, INV.SLOTS, 'water', i), 'water'));
			if (v.stage === 'ripe') acts.append(doing('Harvest', 'bal-green', () => act(g, bag.inv, INV.SLOTS, 'harvest', i), 'harvest'));
			if (v.stage === 'growing' || v.stage === 'soil') {
				const out = mk('button', 'bal-btn bal-red', sure === i ? 'Sure?' : 'Throw out'); out.dataset.do = 'pull';
				out.addEventListener('click', () => { if (sure !== i) { sure = i; sig = ''; sfx.play('button'); room.frame(); return; } const got = act(g, bag.inv, INV.SLOTS, 'pull', i); sure = -1; note.textContent = got.said || got.why; sfx.play('cancel'); sig = ''; room.frame(); changed(); });
				acts.append(out);
			}
			row.append(plantPic(v.stage === 'growing' ? Math.max(0.08, v.pct / 100) : v.stage, v.strain, !!v.thirsty), text, acts); body.append(row);
		});
		// packing: what is loose in the backpack, into baggies (one each) or jars (five each)
		const buds = [...new Set(bag.inv.map((s) => s.id).filter((id) => (itemOf(id) || {}).kind === 'bud'))];
		if (buds.length) {
			body.append(mk('h3', 'b3-pack-h', 'Packing · ' + count(bag.inv, 'baggie') + ' baggies, ' + count(bag.inv, 'jar') + ' jars'));
			for (const id of buds) {
				const n = count(bag.inv, id), row = mk('div', 'b3-pack-row b3-grow-buds'), text = mk('div', 'b3-pack-what'), acts = mk('div', 'b3-pack-acts');
				row.dataset.id = id; text.append(mk('b', '', itemOf(id).name + ' ×' + n));
				acts.append(doing('Bag one', 'bal-purple', () => pack(bag.inv, INV.SLOTS, id, 'baggie'), 'bag'));
				acts.append(doing('Bag them all', 'bal-purple', () => { let hold = bag.inv, k = 0, last = null; for (let q = 0; q < 40; q++) { const r = pack(hold, INV.SLOTS, id, 'baggie'); if (!r.ok) { last = r; break; } hold = r.hold; k++; } return k ? { ok: true, why: '', hold, said: 'Packed ' + k + ' bag' + (k === 1 ? '' : 's') } : last; }, 'bagall'));
				if (n >= GROW.JAR) acts.append(doing('Jar five', 'bal-purple', () => pack(bag.inv, INV.SLOTS, id, 'jar'), 'jar'));
				row.append(itemPic(id), text, acts); body.append(row);
			}
		}
		// mixing: a bag, and something from the kitchen stirred into it (one thing at a time: the order matters)
		const bags = [...new Set(bag.inv.map((s) => s.id).filter((id) => id.startsWith('bag:') && itemOf(id)))], have = MIXERS.filter((m) => count(bag.inv, m.id));
		if (bags.length) {
			body.append(mk('h3', 'b3-pack-h', 'Mixing' + (have.length ? ' · ' + have.map((m) => count(bag.inv, m.id) + ' ' + itemOf(m.id).name.toLowerCase()).join(', ') : '')));
			if (!have.length) body.append(mk('p', 'b3-ph-none b3-grow-nomix', 'Nothing to mix in. Gus has a snack shelf.'));
			for (const id of bags) {
				const n = count(bag.inv, id), it = itemOf(id), row = mk('div', 'b3-pack-row b3-grow-mix'), text = mk('div', 'b3-pack-what'), acts = mk('div', 'b3-pack-acts');
				row.dataset.id = id; text.append(mk('b', '', strainOf(it.strain).name + ' (' + QUALITY[it.quality] + ') ×' + n), mk('span', '', it.fx ? sayFx(effectsOf(id)) + ' · sells for ' + Math.round(worthOf(id) * 100) + '% more' : 'Unmixed. In it: ' + sayFx(effectsOf(id))));
				for (const m of have) { const to = mixOne(id, m.id); if (!to) continue; const b = doing(itemOf(m.id).name + ' → ' + sayFx(effectsOf(to)), 'bal-orange', () => mixIn(bag.inv, INV.SLOTS, id, m.id), 'mix', m.id); b.dataset.mixer = m.id; acts.append(b); }
				row.append(itemPic(id), text, acts); body.append(row);
			}
		}
	}
	const room = {
		isOpen: () => !el.hidden,
		open() { el.hidden = false; sig = ''; sure = -1; focus = 0; fresh = true; note.textContent = ''; room.frame(); sfx.play('button'); },
		close() { el.hidden = true; sure = -1; },
		action(action, info) {
			if (el.hidden) return false;
			if (info && info.repeat && !['up', 'down', 'left', 'right'].includes(action)) return true;
			if (action === 'up' || action === 'left') { setFocus(focus - 1); sfx.play('button', 1.2, 0.5); }
			else if (action === 'down' || action === 'right') { setFocus(focus + 1); sfx.play('button', 1.2, 0.5); }
			else if (action === 'confirm') { const b = buttons()[focus]; if (b && !b.disabled) b.click(); else sfx.play('cancel'); }
			else if (action === 'cancel' || action === 'menu') { room.close(); sfx.play('cancel'); }
			return true;
		},
		frame() {
			if (el.hidden) return;
			// (rebuilt when something changes that the screen shows: a stage, a percent, a thirst, what he carries)
			const g = G(), s = JSON.stringify([g.pots, g.beds.map((b) => { const v = look(b); return [v.stage, v.pct, v.thirsty, v.quality, b ? b.wet >= GROW.WATER : 0, b ? b.wet < GROW.WATER * 0.5 : 0]; }), bag.inv, sure]);
			if (s === sig) return; sig = s;
			const was = (buttons()[focus] || {}).dataset || {}, wasRow = buttons()[focus] ? (buttons()[focus].closest('.b3-pack-row') || {}).dataset : null;
			build();
			// (keep the place: the same button of the same row if it is still there, as a plant grows under his thumb)
			const b = buttons(); let at = b.findIndex((x) => x.dataset.do === was.do && (!wasRow || ((x.closest('.b3-pack-row') || {}).dataset || {}).i === wasRow.i) && (!wasRow || ((x.closest('.b3-pack-row') || {}).dataset || {}).id === wasRow.id));
			// (the button is gone, as "Fill with soil" is once it is filled: then the first thing to do at that pot)
			if (at < 0 && wasRow && wasRow.i != null) at = b.findIndex((x) => ((x.closest('.b3-grow-pot') || {}).dataset || {}).i === wasRow.i);
			setFocus(fresh ? 0 : at >= 0 ? at : Math.min(focus, b.length - 1)); fresh = false;
		},
	};
	shut.addEventListener('click', () => { room.close(); sfx.play('cancel'); });
	return room;
}
