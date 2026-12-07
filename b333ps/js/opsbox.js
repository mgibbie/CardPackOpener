// b333ps/js/opsbox.js — the operation's screen. (Owner, 2026-12-07: "an idle game post game phase where you keep
// working to upgrade your idle earnings from the growing/dealing".) The rules are ops.js; this is only their screen,
// worked like the phone and Messages.
//
//   const box = makeOpsBox({ el, ops() -> the live operation, step() -> his rank's step, deals() -> the live deals,
//       wallet() -> dollars he has, spend(n) -> did it, took(n) (money out of the safe), now() -> ms, sfx, changed() });
//   box.open() / close() / isOpen()      box.action(action, info) -> handled      box.frame()   once a drawn frame
import { OPS, rates, advance, upgrades, buy, collect, unlocked, salesOf, townOf, townsOf, moveIn, buzzLeft } from './ops.js';
import { QUALITY } from './items.js';

export function makeOpsBox({ el, ops, step, deals, wallet, spend, took, now = () => Date.now(), sfx, changed = () => {} }) {
	const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
	el.textContent = ''; el.hidden = true;
	const panel = mk('div', 'bal-panel b3-panel b3-pack b3-ops'), title = mk('h2', 'bal-h2', 'The operation'), body = mk('div', 'b3-msgs-body b3-ops-body'), note = mk('p', 'b3-note'), shut = mk('button', 'bal-btn bal-back b3-pack-close', 'Put it away');
	panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); panel.setAttribute('aria-label', 'The operation');
	panel.append(title, body, note, shut); el.append(panel);
	let focus = 0, sig = '';
	const buttons = () => [...panel.querySelectorAll('button')];
	const setFocus = (i) => { const b = buttons(); if (!b.length) return; focus = Math.max(0, Math.min(b.length - 1, i)); b.forEach((x, k) => x.classList.toggle('b3-focus', k === focus)); if (b[focus].scrollIntoView) b[focus].scrollIntoView({ block: 'nearest' }); };
	const $ = (n) => '$' + (Math.round(n * 100) / 100).toFixed(2), rate = (n) => (Math.round(n * 100) / 100) + ' a minute', big = (n) => '$' + Math.round(n).toLocaleString('en-US');
	function build() {
		const P = ops(); body.textContent = '';
		if (!unlocked(deals())) { body.append(mk('p', 'b3-ph-none', 'Nobody works for you yet. Make ' + OPS.UNLOCK + ' sales by hand first: ' + salesOf(deals()) + ' so far.')); setFocus(0); return; }
		const R = rates(P, step(), now()), L = P.lv;
		const say = mk('div', 'b3-pack-what b3-ops-say');
		say.append(
			mk('b', 'b3-ops-rate', L.growers && L.dealers ? 'Earning ' + $(R.perMin) + ' a minute' : !L.growers && !L.dealers ? 'Hire a grower and a dealer to start' : !L.growers ? 'No growers: nothing to sell' : 'No dealers: nobody to sell it'),
			mk('span', 'b3-ops-grow', L.growers + (L.growers === 1 ? ' grower' : ' growers') + ' · ' + rate(R.grown) + ' of ' + R.strain.name + ' (' + QUALITY[R.quality] + ')'),
			mk('span', 'b3-ops-deal', L.dealers + (L.dealers === 1 ? ' dealer' : ' dealers') + ' · can sell ' + rate(R.sold) + ' at ' + $(R.price) + ', keeping ' + Math.round(R.cut * 100) + '%'),
			mk('span', 'b3-ops-short', L.growers && L.dealers ? (R.short === 'growers' ? 'Your dealers could sell more than is grown.' : R.short === 'dealers' ? 'More is grown than your dealers can sell.' : 'Growers and dealers are matched.') : ''),
			mk('span', 'b3-ops-buzz', ''),
			mk('span', 'b3-ops-towns', P.towns ? 'Working ' + (P.towns + 1) + ' towns, the newest ' + townsOf(P)[P.towns] : 'Working one town: ' + OPS.HOME),
			mk('span', 'b3-ops-stash', ''), mk('span', 'b3-ops-safe', ''));
		const top = mk('div', 'b3-pack-row b3-ops-top'), acts = mk('div', 'b3-pack-acts'), take = mk('button', 'bal-btn bal-green b3-ops-collect', 'Collect');
		take.addEventListener('click', () => { advance(P, step(), now()); const n = collect(P, Math.max(0, 999999999 - wallet())); if (!(n > 0)) { note.textContent = P.safe > 0 ? 'You cannot carry any more money.' : 'The safe is empty.'; sfx.play('cancel'); return; } took(n); note.textContent = 'Collected ' + $(n) + '.'; sfx.win ? sfx.win() : sfx.play('button'); sig = ''; box.frame(); changed(); });
		acts.append(take); top.append(say, acts); body.append(top);
		for (const u of upgrades(P)) {
			const row = mk('div', 'b3-pack-row b3-ops-up'), text = mk('div', 'b3-pack-what'), a = mk('div', 'b3-pack-acts'), b = mk('button', 'bal-btn ' + (u.cost == null ? 'bal-back' : 'bal-orange'), u.cost == null ? 'Done' : big(u.cost));
			row.dataset.id = u.id; b.dataset.id = u.id; b.disabled = u.cost == null;
			text.append(mk('b', '', u.name + ' · ' + u.level + ' of ' + u.max), mk('span', '', u.says));
			b.addEventListener('click', () => {
				advance(P, step(), now());   // (what was earned so far was earned at the old rates)
				const got = buy(P, u.id, wallet());
				if (!got.ok) { note.textContent = got.why + (got.cost ? ': it is ' + big(got.cost) + ', you have ' + $(wallet()) : ''); sfx.play('cancel'); return; }
				if (!spend(got.cost)) { P.lv[u.id]--; note.textContent = 'Not enough money'; sfx.play('cancel'); return; }
				note.textContent = u.name + ': done.'; sfx.play('button'); sig = ''; box.frame(); changed();
			});
			a.append(b); row.append(text, a); body.append(row);
		}
		{
			// the next town: the part with no top (until the state runs out)
			const t = townOf(P), row = mk('div', 'b3-pack-row b3-ops-town'), text = mk('div', 'b3-pack-what'), a = mk('div', 'b3-pack-acts'), b = mk('button', 'bal-btn ' + (t ? 'bal-purple' : 'bal-back'), t ? big(t.cost) : 'Done');
			b.dataset.id = 'town'; b.disabled = !t;
			text.append(mk('b', '', t ? 'Move into ' + t.name + ' · town ' + t.n + ' of ' + t.of : 'Every town in Rhode Island is yours'), mk('span', '', t ? 'A quarter more of everything: grown, sold, stashed and kept in the safe.' : 'There is nowhere left to move into.'));
			b.addEventListener('click', () => {
				advance(P, step(), now());
				const got = moveIn(P, wallet());
				if (!got.ok) { note.textContent = got.why + (got.cost ? ': it is ' + big(got.cost) + ', you have ' + $(wallet()) : ''); sfx.play('cancel'); return; }
				if (!spend(got.cost)) { P.towns--; note.textContent = 'Not enough money'; sfx.play('cancel'); return; }
				note.textContent = 'You are in ' + got.name + ' now.'; sfx.win ? sfx.win() : sfx.play('button'); sig = ''; box.frame(); changed();
			});
			a.append(b); row.append(text, a); body.append(row);
		}
		setFocus(Math.min(focus, buttons().length - 1));
	}
	const box = {
		isOpen: () => !el.hidden,
		open() { el.hidden = false; sig = ''; focus = 0; note.textContent = ''; box.frame(); sfx.play('button'); },
		close() { el.hidden = true; },
		action(action, info) {
			if (el.hidden) return false;
			if (info && info.repeat && !['up', 'down', 'left', 'right'].includes(action)) return true;
			if (action === 'up' || action === 'left') { setFocus(focus - 1); sfx.play('button', 1.2, 0.5); }
			else if (action === 'down' || action === 'right') { setFocus(focus + 1); sfx.play('button', 1.2, 0.5); }
			else if (action === 'confirm') { const b = buttons()[focus]; if (b && !b.disabled) b.click(); else sfx.play('cancel'); }
			else if (action === 'cancel' || action === 'menu' || action === 'next') { box.close(); sfx.play('cancel'); }
			return true;
		},
		frame() {
			if (el.hidden) return;
			const P = ops(), s = JSON.stringify([P.lv, P.towns, buzzLeft(P, now()) > 0, unlocked(deals()), salesOf(deals()), step()]);
			if (s !== sig) { sig = s; build(); }
			const st = body.querySelector('.b3-ops-stash'), sf = body.querySelector('.b3-ops-safe');
			const bz = body.querySelector('.b3-ops-buzz');
		if (bz) { const m = Math.ceil(buzzLeft(P, now()) / 60000), t = m > 0 ? 'Buzz: everyone works at double speed for ' + m + (m === 1 ? ' more minute' : ' more minutes') : 'No buzz. Deliver an order or sell by hand, and they all work at double speed for a while.'; if (bz.textContent !== t) bz.textContent = t; bz.classList.toggle('b3-ops-buzzing', m > 0); }
		if (st && sf) { const R = rates(P, step()), a = 'Stash: ' + Math.floor(P.stash) + ' of ' + R.stashCap + ' bags' + (P.stash >= R.stashCap ? ' (full: the growers have stopped)' : ''), b = 'Safe: ' + $(P.safe) + ' of ' + $(R.safeCap) + (P.safe >= R.safeCap ? ' (full: the dealers have stopped)' : ''); if (st.textContent !== a) st.textContent = a; if (sf.textContent !== b) sf.textContent = b; }
		},
	};
	shut.addEventListener('click', () => { box.close(); sfx.play('cancel'); });
	return box;
}
