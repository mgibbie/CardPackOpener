// b333ps/js/musiclist.js — Music, on the phone: the songs he has, and how the rest are got. (Plans/B333PS_HUSTLE_PLAN.md
// section 8.) The rules are songs.js; this is only their screen. (Playing them is the next step: the files are not up yet.)
//
//   const music = makeMusicList({ el, cat, got() -> Set of ids, crew() -> names, sfx });
//   music.open() / close() / isOpen()      music.action(action, info) -> handled      music.frame()
import { leftWith } from './songs.js';

export function makeMusicList({ el, cat, got, crew, sfx }) {
	const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
	el.textContent = ''; el.hidden = true;
	const panel = mk('div', 'bal-panel b3-panel b3-pack b3-music'), title = mk('h2', 'bal-h2', 'Music'), body = mk('div', 'b3-music-body'), shut = mk('button', 'bal-btn bal-back b3-pack-close b3-focus', 'Put it away');
	panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); panel.setAttribute('aria-label', 'Music');
	panel.append(title, body, shut); el.append(panel);
	let sig = '';
	const time = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
	function build() {
		const G = got(), mine = cat.all.filter((s) => G.has(s.id)), solo = cat.solo.filter((s) => !G.has(s.id)).length, feats = cat.feats.filter((s) => !G.has(s.id)).length;
		body.textContent = '';
		body.append(mk('p', 'b3-ph-none', mine.length + ' of ' + cat.all.length + ' songs. ' + (solo + feats ? 'Record the rest at The Booth: ' + solo + ' of his own' + (feats ? ', and ' + feats + ' with friends he has to bring along.' : '.') : 'Every one of them.')));
		const along = crew(); if (along.length) body.append(mk('p', 'b3-music-crew', 'Riding with you: ' + along.join(', ')));
		for (const s of mine) { const row = mk('div', 'b3-pack-row b3-song'), text = mk('div', 'b3-pack-what'); row.dataset.id = s.id; text.append(mk('b', '', s.title + (s.feat.length ? ' (feat. ' + s.feat.join(', ') + ')' : '')), mk('span', '', (s.album && s.album !== s.title ? s.album + ' · ' : '') + time(s.secs))); row.append(text); body.append(row); }
		const friends = cat.artists.map((n) => [n, leftWith(cat, G, n)]).filter((q) => q[1] > 0);
		if (friends.length) { body.append(mk('h3', 'b3-pack-h', 'Friends to bring to the studio')); for (const [n, k] of friends) { const row = mk('div', 'b3-pack-row b3-friend'), text = mk('div', 'b3-pack-what'); row.dataset.name = n; text.append(mk('b', '', n + (along.includes(n) ? ' · in the car' : '')), mk('span', '', k + (k === 1 ? ' song' : ' songs') + ' to record')); row.append(text); body.append(row); } }
	}
	const music = {
		isOpen: () => !el.hidden,
		open() { el.hidden = false; sig = ''; music.frame(); body.scrollTop = 0; sfx.play('button'); },
		close() { el.hidden = true; },
		action(action, info) {
			if (el.hidden) return false;
			if (action === 'up' || action === 'down') { panel.scrollBy ? panel.scrollBy(0, action === 'up' ? -90 : 90) : (panel.scrollTop += action === 'up' ? -90 : 90); return true; }
			if (info && info.repeat) return true;
			if (['confirm', 'cancel', 'menu', 'next'].includes(action)) { music.close(); sfx.play('cancel'); }
			return true;
		},
		frame() { if (el.hidden) return; const s = [...got()].length + '|' + crew().join(','); if (s !== sig) { sig = s; build(); } },
	};
	shut.addEventListener('click', () => { music.close(); sfx.play('cancel'); });
	return music;
}
