// b333ps/js/boothbox.js — the studio game's screen. (Plans/B333PS_HUSTLE_PLAN.md section 7.) The rules are booth.js;
// this draws them on a small canvas and takes the presses: keyboard and controller through the page's actions
// (Left / Right move, Down hurries it, Up drops it, confirm turns it, cancel twice walks out), and five buttons for a thumb.
//
//   const box = makeBoothBox({ el, sfx, done(won) });
//   box.open(seed) / close() / isOpen()      box.action(action, info) -> handled      box.tick()  once a 60th      box.frame()  once a drawn frame
//   box.game -> the session in hand (booth.js)
import { BOOTH, makeBooth } from './booth.js';

export function makeBoothBox({ el, sfx, done = () => {} }) {
	const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
	el.textContent = ''; el.hidden = true;
	const panel = mk('div', 'bal-panel b3-panel b3-booth'), title = mk('h2', 'bal-h2', 'The Booth'), bars = mk('p', 'b3-booth-bars'), stage = mk('div', 'b3-booth-stage'), cv = mk('canvas', 'b3-booth-cv'), side = mk('div', 'b3-booth-side'), nextCv = mk('canvas', 'b3-booth-next'), nextName = mk('span', 'b3-booth-name'), note = mk('p', 'b3-note'), pads = mk('div', 'b3-booth-pads'), quit = mk('button', 'bal-btn bal-back b3-booth-quit', 'Walk out');
	panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); panel.setAttribute('aria-label', 'The Booth: recording a song');
	cv.setAttribute('role', 'img'); side.append(mk('span', 'b3-booth-label', 'Next'), nextCv, nextName, quit); stage.append(cv, side);
	panel.append(title, bars, stage, pads, note); el.append(panel);
	let G = null, sure = false, ended = 0, hold = null, shown = '';
	const press = (what) => { if (!G || G.won || G.over) return; const ok = G.press(what); if (ok && (what === 'turn' || what === 'drop')) sfx.play(what === 'drop' ? 'card1' : 'button', what === 'drop' ? 0.8 : 1.4, 0.5); };
	// the thumb's buttons: held, the sideways and hurry ones repeat
	for (const [what, label, cls] of [['left', '◀', 'bal-blue'], ['turn', 'Turn', 'bal-orange'], ['right', '▶', 'bal-blue'], ['down', '▼', 'bal-grey'], ['drop', 'Drop', 'bal-green']]) {
		const b = mk('button', 'bal-btn ' + cls + ' b3-booth-pad', label); b.dataset.do = what; b.setAttribute('data-sfx', 'none'); b.setAttribute('aria-label', what === 'left' ? 'Left' : what === 'right' ? 'Right' : what === 'down' ? 'Down' : label);
		const stop = () => { if (hold && hold.b === b) hold = null; };
		b.addEventListener('pointerdown', (e) => { e.preventDefault(); press(what); hold = what === 'turn' || what === 'drop' ? null : { b, what, n: 0 }; });
		b.addEventListener('pointerup', stop); b.addEventListener('pointerleave', stop); b.addEventListener('pointercancel', stop); b.addEventListener('contextmenu', (e) => e.preventDefault());
		pads.append(b);
	}
	quit.addEventListener('click', () => { if (G && !G.won && !G.over && !sure) { sure = true; quit.textContent = 'Sure? The take is lost'; sfx.play('button'); return; } box.finish(); });
	function size() {
		// (as big as the screen lets it be: the board is twice as tall as it is wide)
		const room = Math.min(innerHeight - (innerWidth > innerHeight ? 150 : 330), (innerWidth - (innerWidth > innerHeight ? 420 : 150)) * 2), cell = Math.max(9, Math.min(26, Math.floor(room / BOOTH.H))), dpr = Math.min(2, devicePixelRatio || 1);
		if (cv.dataset.cell !== String(cell)) { cv.dataset.cell = String(cell); cv.width = BOOTH.W * cell * dpr; cv.height = BOOTH.H * cell * dpr; cv.style.width = BOOTH.W * cell + 'px'; cv.style.height = BOOTH.H * cell + 'px'; nextCv.width = nextCv.height = 4 * 14 * dpr; nextCv.style.width = nextCv.style.height = 4 * 14 + 'px'; }
		return cell * dpr;
	}
	const block = (g, x, y, c, colour, ghost) => { if (ghost) { g.strokeStyle = colour; g.lineWidth = Math.max(1, c * 0.08); g.strokeRect(x * c + 2, y * c + 2, c - 4, c - 4); return; } g.fillStyle = colour; g.fillRect(x * c + 1, y * c + 1, c - 2, c - 2); g.fillStyle = 'rgba(255,255,255,0.28)'; g.fillRect(x * c + 1, y * c + 1, c - 2, Math.max(2, c * 0.16)); g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(x * c + 1, y * c + c - 1 - Math.max(2, c * 0.14), c - 2, Math.max(2, c * 0.14)); };
	function draw() {
		const c = size(), g = cv.getContext('2d');
		g.fillStyle = '#0d1117'; g.fillRect(0, 0, cv.width, cv.height);
		g.fillStyle = 'rgba(255,255,255,0.04)'; for (let x = 1; x < BOOTH.W; x += 2) g.fillRect(x * c, 0, c, cv.height);   // the tape's tracks
		G.board.forEach((row, y) => row.forEach((v, x) => { if (v) block(g, x, y, c, BOOTH.PIECES[v - 1].colour); }));
		if (G.piece) { const colour = BOOTH.PIECES[G.piece.k].colour, sy = G.shadow(); for (const [x, y] of G.cells({ ...G.piece, y: sy })) block(g, x, y, c, colour, true); for (const [x, y] of G.cells()) block(g, x, y, c, colour); }
		const n = nextCv.getContext('2d'), nc = nextCv.width / 4, P = BOOTH.PIECES[G.next]; n.clearRect(0, 0, nextCv.width, nextCv.height);
		for (const [x, y] of P.cells) block(n, x, y + 1, nc, P.colour);
		const said = 'Bar ' + Math.min(BOOTH.BARS, G.bars) + ' of ' + BOOTH.BARS;
		if (said !== shown) { shown = said; bars.textContent = said; cv.setAttribute('aria-label', said + '. Next: ' + P.name); }
		if (nextName.textContent !== P.name) nextName.textContent = P.name;
	}
	const box = {
		get game() { return G; },
		isOpen: () => !el.hidden,
		open(seed, kept = null) { G = makeBooth(seed, kept); sure = false; ended = 0; hold = null; shown = ''; quit.textContent = 'Walk out'; note.textContent = 'Clear ' + BOOTH.BARS + ' bars before the tape fills up.'; el.hidden = false; draw(); sfx.play('button'); },
		/** The session in hand, to go on with after a reload (null when there is none, or it has ended). */
		keep: () => (G && !el.hidden ? G.keep() : null),
		close() { el.hidden = true; G = null; hold = null; },
		/** The session is over (or walked out of): tell whoever opened it, and shut. */
		finish() { const won = !!(G && G.won); box.close(); done(won); },
		action(action, info) {
			if (el.hidden) return false;
			const rep = !!(info && info.repeat);
			if (G && (G.won || G.over)) { if (!rep && ['confirm', 'cancel', 'menu'].includes(action)) box.finish(); return true; }
			if (action === 'left' || action === 'right' || action === 'down') press(action);
			else if (action === 'up') { if (!rep) press('drop'); }
			else if (action === 'confirm') { if (!rep) press('turn'); }
			else if (action === 'cancel' || action === 'menu') { if (!rep) quit.click(); }
			return true;
		},
		tick() {
			if (el.hidden || !G) return;
			if (hold && ++hold.n > 12 && hold.n % 3 === 0) press(hold.what);
			for (const e of G.tick()) {
				if (e.k === 'bars') { sfx.play('chips1', 1 + 0.03 * e.bars, 0.7); note.textContent = e.n > 1 ? e.n + ' bars at once!' : ''; }
				else if (e.k === 'won') { sfx.win(); note.textContent = 'That\'s a wrap. The song is recorded.'; quit.textContent = 'Leave the booth'; ended = 1; }
				else if (e.k === 'over') { sfx.play('cancel'); note.textContent = 'The tape is full. The take is scrapped.'; quit.textContent = 'Leave the booth'; ended = 1; }
			}
		},
		frame() { if (!el.hidden && G) draw(); },
	};
	return box;
}
