// Descent: the game's buttons, from the keyboard, a controller and the touch controls (index.html #ds-touch). The solo
// page (main.js) and the co-op page (coopmode.js) both use this, so the three ways to play are the same in both.
//
//   const controls = makeControls(E, { menu(action, info), paused(), fit(), source(v) });
//     menu      the page's menus are offered each action first: true / false if they took it, undefined to let the game have it
//     paused    while true, the touch controls press nothing
//     fit       called when the touch controls appear (the view is laid out again)
//     source    told 'keys' | 'pad' | 'touch' whenever that changes (the prompts name its buttons)
//   controls.mask()    the buttons held this tick (engine.js B); a tap shorter than a tick still counts once
//   controls.clear()   lets go of everything (a pause, the run's end)
//   controls.inp       site/input.js's handle
import { startInput } from '/site/input.js';

export const ACTION_BUTTON = { up: 'up', down: 'down', left: 'left', right: 'right', confirm: 'jump', cancel: 'swing', secondary: 'bomb', context: 'rope', prev: 'run', next: 'door' };

export function makeControls(E, opts) {
	const touch = new Set();   // buttons held on the touch controls
	const latch = new Set();   // buttons pressed since the last tick: a tap shorter than a tick (1/60 s) still counts once
	const setSource = (v) => { if (opts.source) opts.source(v); };
	const inp = startInput({
		pad: true,
		onAction(action, info) {
			setSource(info && info.source === 'pad' ? 'pad' : 'keys');
			const took = opts.menu ? opts.menu(action, info) : undefined;
			if (took !== undefined) return took;
			if (!(action in ACTION_BUTTON)) return false;
			if (!(info && info.repeat)) latch.add(ACTION_BUTTON[action]);
			return true;
		},
	});
	function mask() {
		const held = {};
		for (const a of Object.keys(ACTION_BUTTON)) if (inp.held(a)) held[ACTION_BUTTON[a]] = true;
		for (const b of touch) held[b] = true;
		for (const b of latch) held[b] = true;
		latch.clear();
		return E.B.pack(held);
	}
	// ---- touch controls
	function touchOn() { document.body.classList.add('ds-touch-on'); if (opts.fit) opts.fit(); }
	if (matchMedia('(pointer: coarse)').matches) touchOn();
	addEventListener('touchstart', () => { setSource('touch'); touchOn(); }, { passive: true });
	for (const b of document.querySelectorAll('.ds-tb[data-b]')) {
		const name = b.dataset.b;
		const down = (e) => { e.preventDefault(); setSource('touch'); if (!opts.paused()) { touch.add(name); latch.add(name); } b.classList.add('ds-down'); };
		const up = (e) => { e.preventDefault(); touch.delete(name); b.classList.remove('ds-down'); };
		b.addEventListener('pointerdown', down); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('pointerleave', up);
	}
	{
		// the thumb pad: where the thumb is from the middle picks up to two directions; a double tap toggles Run
		const stick = document.getElementById('ds-stick'), nub = document.getElementById('ds-nub');
		let id = null, lastTap = 0, lastDir = '';
		const set = (e) => {
			const r = stick.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), dead = r.width * 0.16;
			for (const d of ['left', 'right', 'up', 'down']) touch.delete(d);
			if (opts.paused()) return '';
			// sideways is easy to hold; up and down want a clearer push, so running does not look or crawl by accident
			if (dx < -dead) touch.add('left'); else if (dx > dead) touch.add('right');
			if (dy < -dead * 1.9) touch.add('up'); else if (dy > dead * 1.9) touch.add('down');
			const m = Math.hypot(dx, dy) || 1, lim = r.width * 0.3, k = Math.min(1, lim / m);
			nub.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
			return Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
		};
		stick.addEventListener('pointerdown', (e) => {
			e.preventDefault(); setSource('touch'); id = e.pointerId; try { stick.setPointerCapture(id); } catch (err) { /* older browsers */ }
			const dir = set(e), now = performance.now();
			if (dir && dir === lastDir && now - lastTap < 300 && (dir === 'left' || dir === 'right')) { touch.add('run'); setTimeout(() => touch.delete('run'), 60); }
			lastTap = now; lastDir = dir;
		});
		stick.addEventListener('pointermove', (e) => { if (e.pointerId === id) set(e); });
		const end = (e) => { if (e.pointerId !== id) return; id = null; for (const d of ['left', 'right', 'up', 'down']) touch.delete(d); nub.style.transform = ''; };
		stick.addEventListener('pointerup', end); stick.addEventListener('pointercancel', end);
	}
	return { inp, mask, clear: () => { touch.clear(); latch.clear(); } };
}
