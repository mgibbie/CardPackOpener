// pokespire/js/cardpaint.js — G2, the page's half: every card on the page gets its pixel picture painted
// (pokespire/js/cardpix.js paintCard), and the cards in your hand are alive (4 frames, 4 times a second).
//   - cardHTML puts an empty <canvas class="ps-pix" data-pix="<id>"> over a card's old vector drawing;
//   - this watches the page for them, paints each once (a few dozen a frame, so the gallery's 1,197 never stall it),
//     and marks it painted, which is when it shows (until then, and if a canvas cannot paint, the old drawing shows);
//   - only cards that pass `alive` (the hand) are animated, a dozen at most; with none on the page no timer runs.
// It also leans a card toward the pointer (startCardTilt). View only.

import { paintCard, FRAMES, PIX_W, PIX_H } from './cardpix.js';

/** Frames a second for the cards that are alive. */
export const CARD_FPS = 4;
/** The most cards animated at once, and the most painted in one frame of the page. */
export const MAX_ALIVE = 12, PER_FRAME = 60;

/**
 * Starts painting. find: (id) => the card of that id, or null; alive: (canvas) => whether that card is animated (the
 * page says which: the ones in your hand); doc: the document. Returns { stats(), setStill(on), now() }.
 */
export function startCardPaint({ find, alive = () => false, doc = (typeof document !== 'undefined' ? document : null) } = {}) {
	const S = { painted: 0, missing: 0, frame: 0, ticks: 0, raf: 0, last: 0, still: false, queued: false };
	if (!doc || typeof find !== 'function') return { stats: () => ({ painted: 0, missing: 0, alive: 0, frame: 0, ticks: 0, running: false, still: false }), setStill() {}, now() {} };
	const paint = (cv, frame) => {
		const card = find(cv.dataset.pix);
		if (!card || cv.width !== PIX_W || cv.height !== PIX_H || !cv.getContext) return false;
		const g = cv.getContext('2d'); if (!g) return false;
		paintCard(g, card, frame);
		return true;
	};
	const living = () => (S.still ? [] : [...doc.querySelectorAll('canvas.ps-pix.on')].filter(alive).slice(0, MAX_ALIVE));
	// (paint what is new; if more is waiting than one frame takes, come back next frame)
	const sweep = () => {
		S.queued = false;
		const fresh = doc.querySelectorAll('canvas.ps-pix:not(.on):not(.off)');
		let n = 0;
		for (const cv of fresh) {
			if (n >= PER_FRAME) { queue(); break; }
			if (paint(cv, 0)) { cv.classList.add('on'); S.painted++; } else { cv.classList.add('off'); S.missing++; }
			n++;
		}
		wake();
	};
	const queue = () => { if (S.queued) return; S.queued = true; (typeof requestAnimationFrame === 'function' ? requestAnimationFrame : (fn) => setTimeout(fn, 16))(sweep); };
	const wake = () => {
		if (S.raf || S.still || typeof requestAnimationFrame !== 'function' || !living().length) return;
		const step = 1000 / CARD_FPS;
		const loop = (t) => {
			S.raf = 0;
			const set = living();
			if (!set.length) return;   // (no card alive on the page: asleep until one is)
			if (!S.last || t - S.last >= step) { S.last = t; S.frame = (S.frame + 1) % FRAMES; S.ticks++; for (const cv of set) { paint(cv, S.frame); cv.dataset.frame = S.frame; } }
			S.raf = requestAnimationFrame(loop);
		};
		S.raf = requestAnimationFrame(loop);
	};
	if (typeof MutationObserver === 'function' && doc.body) new MutationObserver(queue).observe(doc.body, { childList: true, subtree: true });
	queue();
	return {
		stats: () => ({ painted: S.painted, missing: S.missing, alive: living().length, frame: S.frame, ticks: S.ticks, running: !!S.raf, still: S.still, waiting: doc.querySelectorAll('canvas.ps-pix:not(.on):not(.off)').length }),
		/** Reduce motion: every card keeps its first frame. */
		setStill(on) { S.still = !!on; if (S.still) { for (const cv of doc.querySelectorAll('canvas.ps-pix.on')) if (cv.dataset.frame && cv.dataset.frame !== '0') { paint(cv, 0); cv.dataset.frame = 0; } } else wake(); },
		/** Paints what is waiting now, without waiting for the next frame (a test's hook). */
		now: sweep,
	};
}

/**
 * G2, part 2: a card under the pointer leans toward it, and a foil card's bands follow it. One listener for the page;
 * the lean is in steps of 2 degrees (held, like everything else here). Returns { stats() }.
 */
export function startCardTilt(doc = (typeof document !== 'undefined' ? document : null)) {
	const S = { moves: 0, on: null, still: false };
	if (!doc || !doc.addEventListener) return { stats: () => ({ moves: 0, on: null, still: false }), setStill() {} };
	const clear = () => { if (S.on) { S.on.classList.remove('tilt'); for (const k of ['--rx', '--ry', '--fx', '--fy']) S.on.style.removeProperty(k); S.on = null; } };
	doc.addEventListener('pointermove', (e) => {
		const card = !S.still && e.pointerType !== 'touch' && e.target && e.target.closest ? e.target.closest('.pc-card') : null;
		if (!card || card.closest('.ps-fly')) { clear(); return; }
		if (S.on !== card) { clear(); S.on = card; card.classList.add('tilt'); }
		const r = card.getBoundingClientRect(); if (!r.width || !r.height) return;
		const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5, step = (v) => Math.round(v / 2) * 2;
		card.style.setProperty('--ry', step(nx * 14) + 'deg'); card.style.setProperty('--rx', step(-ny * 12) + 'deg');
		card.style.setProperty('--fx', Math.round(nx * 8) * 0.25 + 'em'); card.style.setProperty('--fy', Math.round(ny * 8) * 0.25 + 'em');
		S.moves++;
	}, { passive: true });
	// (the pointer leaving the page altogether; within the page, moving off a card is seen by the move itself)
	if (doc.documentElement) doc.documentElement.addEventListener('pointerleave', clear);
	doc.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') clear(); }, { passive: true });
	return { stats: () => ({ moves: S.moves, on: S.on ? S.on.dataset.card : null, still: S.still }), setStill(on) { S.still = !!on; if (S.still) clear(); } };
}
