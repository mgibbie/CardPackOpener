// b333ps/js/musiclist.js — Music, on the phone: the songs he has, playing them, and how the rest are got. (Plans/
// B333PS_HUSTLE_PLAN.md section 8.) The rules are songs.js and radio.js; this is only their screen, worked like the
// phone: Up / Down move, confirm presses, cancel puts it away.
//
//   const music = makeMusicList({ el, cat, got() -> Set of ids, crew() -> names, radio, sfx });
//   music.open() / close() / isOpen()      music.action(action, info) -> handled      music.frame()
import { leftWith } from './songs.js';

export function makeMusicList({ el, cat, got, crew, radio, sfx }) {
	const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
	el.textContent = ''; el.hidden = true;
	const panel = mk('div', 'bal-panel b3-panel b3-pack b3-music'), title = mk('h2', 'bal-h2', 'Music'), bar = mk('div', 'b3-music-bar'), nowEl = mk('p', 'b3-music-now'), body = mk('div', 'b3-music-body'), shut = mk('button', 'bal-btn bal-back b3-pack-close', 'Put it away');
	const onBtn = mk('button', 'bal-btn bal-green b3-music-on', ''), prevBtn = mk('button', 'bal-btn bal-blue', 'Back'), nextBtn = mk('button', 'bal-btn bal-blue', 'Next');
	onBtn.dataset.do = 'on'; prevBtn.dataset.do = 'prev'; nextBtn.dataset.do = 'next';
	panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); panel.setAttribute('aria-label', 'Music');
	bar.append(onBtn, prevBtn, nextBtn); panel.append(title, bar, nowEl, body, shut); el.append(panel);
	let sig = '', focus = 0;
	const time = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
	const buttons = () => [...panel.querySelectorAll('button')];
	const setFocus = (i) => { const b = buttons(); if (!b.length) return; focus = Math.max(0, Math.min(b.length - 1, i)); b.forEach((x, k) => x.classList.toggle('b3-focus', k === focus)); if (b[focus].scrollIntoView) b[focus].scrollIntoView({ block: 'nearest' }); };
	onBtn.addEventListener('click', () => { radio.setOn(!radio.on); if (radio.on) radio.play(); sig = ''; music.frame(); });
	prevBtn.addEventListener('click', () => { radio.prev(); }); nextBtn.addEventListener('click', () => { radio.next(); });
	function build() {
		const G = got(), mine = cat.all.filter((s) => G.has(s.id)), solo = cat.solo.filter((s) => !G.has(s.id)).length, feats = cat.feats.filter((s) => !G.has(s.id)).length;
		body.textContent = '';
		body.append(mk('p', 'b3-ph-none', mine.length + ' of ' + cat.all.length + ' songs. ' + (solo + feats ? 'Record the rest at The Booth: ' + solo + ' of his own' + (feats ? ', and ' + feats + ' with friends he has to bring along.' : '.') : 'Every one of them.')));
		const along = crew(); if (along.length) body.append(mk('p', 'b3-music-crew', 'Riding with you: ' + along.join(', ')));
		for (const s of mine) {
			const row = mk('button', 'bal-btn bal-grey b3-song'); row.dataset.id = s.id; row.setAttribute('data-sfx', 'none');
			row.append(mk('b', '', s.title + (s.feat.length ? ' (feat. ' + s.feat.join(', ') + ')' : '')), mk('span', '', (s.album && s.album !== s.title ? s.album + ' · ' : '') + time(s.secs)));
			row.addEventListener('click', () => { radio.play(s.id); });
			body.append(row);
		}
		const friends = cat.artists.map((n) => [n, leftWith(cat, G, n)]).filter((q) => q[1] > 0);
		if (friends.length) { body.append(mk('h3', 'b3-pack-h', 'Friends to bring to the studio')); for (const [n, k] of friends) { const row = mk('div', 'b3-pack-row b3-friend'), text = mk('div', 'b3-pack-what'); row.dataset.name = n; text.append(mk('b', '', n + (along.includes(n) ? ' · in the car' : '')), mk('span', '', k + (k === 1 ? ' song' : ' songs') + ' to record')); row.append(text); body.append(row); } }
		setFocus(Math.min(focus, buttons().length - 1));
	}
	const music = {
		isOpen: () => !el.hidden,
		open() { el.hidden = false; sig = ''; focus = 0; music.frame(); panel.scrollTop = 0; sfx.play('button'); },
		close() { el.hidden = true; },
		action(action, info) {
			if (el.hidden) return false;
			if (info && info.repeat && !['up', 'down', 'left', 'right'].includes(action)) return true;
			if (action === 'up' || action === 'left') setFocus(focus - 1);
			else if (action === 'down' || action === 'right') setFocus(focus + 1);
			else if (action === 'confirm') { const b = buttons()[focus]; if (b) b.click(); }
			else if (action === 'cancel' || action === 'menu' || action === 'next') { music.close(); sfx.play('cancel'); }
			return true;
		},
		frame() {
			if (el.hidden) return;
			const st = radio.state(), s = [...got()].length + '|' + crew().join(',');
			if (s !== sig) { sig = s; build(); }
			const label = st.on ? 'Music: on' : 'Music: off'; if (onBtn.textContent !== label) { onBtn.textContent = label; onBtn.classList.toggle('bal-green', st.on); onBtn.classList.toggle('bal-grey', !st.on); }
			const says = !st.on ? 'The music is off.' : st.gaveUp ? 'The songs will not load just now.' : st.now ? (st.playing ? 'Playing: ' : 'Up next in the car: ') + st.title : 'It plays in the car.';
			if (nowEl.textContent !== says) nowEl.textContent = says;
			for (const row of body.querySelectorAll('.b3-song')) row.classList.toggle('b3-song-on', st.on && row.dataset.id === st.now);
		},
	};
	shut.addEventListener('click', () => { music.close(); sfx.play('cancel'); });
	return music;
}
