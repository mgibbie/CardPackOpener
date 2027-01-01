// The drawn title screen of a run game: its own pixel-art name and scene over its menu, on its own ground.
// The pictures are built by tools/title_screens.py into <game>/title/; site/titleart.css lays them out at whole multiples
// for a computer, a phone upright and a phone on its side. A game without one keeps the plain menu of site/solorun.js.
//
//   titleScreen(menu, { dir: '/loaded/title/', alt: 'Loaded', ground: [64, 64], top: [48, 16], wide: [300, 118], tall: [120, 112] })
//     menu: the menu's element; its plain text logo is taken out, since the picture holds the name.
//     sizes are in art pixels, as the tool prints them; top (a strip along the top edge) may be left out.
const KEYS = ['ground', 'top', 'wide', 'tall'];

export function titleScreen(menu, art) {
	const s = document.body.style;
	for (const k of KEYS) {
		const [w, h] = art[k] || [1, 1];
		s.setProperty('--ta-' + k, art[k] ? `url("${art.dir}${k}.png?v=${art.v || 1}")` : 'none');
		s.setProperty(`--ta-${k}-w`, w); s.setProperty(`--ta-${k}-h`, h);
	}
	const logo = menu.querySelector('.bal-logo'); if (logo) logo.remove();
	menu.classList.add('ta-menu');
	// the small buttons: two in a row on a phone (an odd one out goes right across), three in a row on a computer (the last row may be halves)
	const small = [...menu.querySelectorAll(':scope > .bal-btn:not(.bal-lg)')], n = small.length;
	if (n % 2) small[n - 1].classList.add('ta-across');
	for (const b of small.slice(n - [0, 4, 2][n % 3])) b.classList.add('ta-half');
	const wrap = document.createElement('div'), pic = document.createElement('div');
	wrap.className = 'ta-screen'; pic.className = 'ta-art';
	pic.setAttribute('role', 'img'); pic.setAttribute('aria-label', art.alt);
	wrap.append(pic, menu);
	return wrap;
}

/** The ground is under the title screen only, never under the table. */
export const titleGround = (on) => document.body.classList.toggle('ta-on', !!on);
