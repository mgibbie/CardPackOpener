// dialog.js — GBA-style text box for signs, NPC chatter, and trainer quotes.
import { VIEW_W, VIEW_H } from './engine.js';
import * as Settings from './settings.js';
import { drawBrailleLine, hasBraille } from './braille.js';
import * as BC from '../site/ui/canvas.js';   // the site's Balatro-style kit (the text box is its tooltip / dialog box)

const WRAP = 36;
// the tall portrait view (VIEW_H is live — see engine.setViewSize) has room
// for a deeper text box: 4 lines per page instead of the GBA 2
const linesPerPage = () => (VIEW_H > VIEW_W ? 4 : 2);

// characters shown so far on a page, given its total length
function pageLen(page) { return page.reduce((s, l) => s + l.length, 0); }

function paginate(text) {
	// paragraphs (blank-line separated) become pages; long lines wrap
	const pages = [];
	const lpp = linesPerPage();
	for (const para of text.split(/\n\s*\n/)) {
		const lines = [];
		for (const raw of para.split('\n')) {
			let line = '';
			for (const w of raw.split(' ')) {
				if ((line + w).length > WRAP && line) { lines.push(line.trimEnd()); line = ''; }
				line += w + ' ';
			}
			lines.push(line.trimEnd());
		}
		for (let i = 0; i < lines.length; i += lpp) pages.push(lines.slice(i, i + lpp));
	}
	return pages.length ? pages : [['...']];
}

/** The words a text box says for the keys: ow_gamepad.js puts the buttons in your hands in their place. */
export const buttonWords = { of: text => text };

export class Dialog {
	constructor() {
		this.pages = null;
		this.idx = 0;
		this.onClose = null;
	}

	/** `pic`: something to draw over the box while this text is up, (ctx, W, H, u, the box's top edge). */
	open(text, onClose, pic) {
		this.pic = pic || null;
		this.pages = paginate(buttonWords.of(text));
		this.idx = 0;
		this.onClose = onClose || null;
		this.revealed = 0; // chars shown on the current page (typewriter)
	}

	get blocking() { return this.pages != null; }

	// advance the typewriter reveal
	update(dt) {
		if (!this.pages) return;
		const cps = Settings.charsPerSec();
		if (cps === Infinity) { this.revealed = pageLen(this.pages[this.idx]); return; }
		this.revealed = Math.min(pageLen(this.pages[this.idx]), (this.revealed || 0) + cps * dt);
	}

	key(k) {
		if (!this.pages) return;
		if (k === 'z' || k === 'Enter' || k === 'x') {
			// first press reveals the rest of the page instead of advancing
			const full = pageLen(this.pages[this.idx]);
			if (k !== 'x' && (this.revealed || 0) < full) { this.revealed = full; return; }
			this.idx++;
			this.revealed = 0;
			if (this.idx >= this.pages.length) {
				const cb = this.onClose;
				this.pages = null;
				cb?.(k); // pass the closing key so prompts can tell Z (yes) from X (no)
			}
		}
	}

	// slice a page's lines to the currently-revealed character budget
	revealedLines(page) {
		let budget = Math.floor(this.revealed ?? pageLen(page));
		return page.map(l => { const s = l.slice(0, budget); budget = Math.max(0, budget - l.length); return s; });
	}
	get pageComplete() { return !this.pages || (this.revealed ?? 0) >= pageLen(this.pages[this.idx]); }

	draw(ctx) {
		if (!this.pages) return;
		ctx.fillStyle = '#f8f8e0';
		ctx.fillRect(4, VIEW_H - 42, VIEW_W - 8, 38);
		ctx.strokeStyle = '#28283a';
		ctx.lineWidth = 2;
		ctx.strokeRect(5, VIEW_H - 41, VIEW_W - 10, 36);
		ctx.lineWidth = 1;
		ctx.fillStyle = '#28283a';
		ctx.font = '8px monospace';
		const page = this.revealedLines(this.pages[this.idx]);
		page.forEach((l, i) => ctx.fillText(l, 12, VIEW_H - 28 + i * 12));
		if (this.pageComplete && this.idx < this.pages.length - 1) ctx.fillText('▼', VIEW_W - 18, VIEW_H - 10);
	}

	// full-resolution text box: same GBA cream styling, crisp pixel font
	drawHi(ctx, W, H) {
		if (!this.pages) return;
		const y = drawDialogBoxHi(ctx, W, H, this.revealedLines(this.pages[this.idx]), this.pageComplete && this.idx < this.pages.length - 1, this.pages[this.idx].length);
		this.pic?.(ctx, W, H, Math.min(H / 480, W / 512), y);
	}
}

/** The full-resolution text box on its own: `lines` (the page so far), `more` (the next-page arrow), `rows` (the page's
 *  line count, which sets the box's depth). The dialog draws its page with it, and so do the overworld's live follow and
 *  journey replays (ow_scenes.js 'dialog'). */
export function drawDialogBoxHi(ctx, W, H, lines, more, rows = lines.length) {
	// height-derived u overflows the box on the tall portrait canvas (the
	// font grows with H while the 36-char wrap width tracks W) — cap by
	// width; on the 3:2 landscape frame min() picks H/480 exactly as before
	const u = Math.min(H / 480, W / 512);
	// the box deepens to fit the page (portrait pages hold up to 4 lines)
	const bh = (48 + 30 * Math.max(2, rows)) * u, y = H - bh - 10 * u;
	// Balatro's dialog box: the grey-blue panel with the light outline on its dark lip, the words dark on a white card
	// inside it (as Micatro's tooltips and card text). Same box, same text positions as the GBA cream box it replaces.
	BC.panel(ctx, 12 * u, y, W - 24 * u, bh, u, { outline: 'light', lip: 6, r: 12 });
	ctx.save();
	ctx.fillStyle = '#ffffff';
	BC.roundRect(ctx, 20 * u, y + 8 * u, W - 40 * u, bh - 16 * u, 8 * u); ctx.fill();
	ctx.fillStyle = BC.C.textDark;
	ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
	ctx.font = BC.font(21 * u);
	lines.forEach((l, i) => (hasBraille(l) ? drawBrailleLine(ctx, l, 34 * u, y + 42 * u + i * 30 * u, u) : ctx.fillText(l, 34 * u, y + 42 * u + i * 30 * u)));
	if (more) { ctx.fillStyle = BC.C.red; ctx.fillText('▼', W - 52 * u, y + bh - 16 * u); }
	ctx.restore();
	return y;
}
