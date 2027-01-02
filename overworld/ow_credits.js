// ow_credits.js — OPTIONS > CREDITS: who made the maps, art and music the game took from other makers' work.
// The same names as Plans/ART_CREDITS.md (unova_items_test holds the two together): change both at once.
// Lives inside the OPTIONS menu (optionsMenu.mode === 'credits', optionsMenu.idx = the page), so keys, a
// controller and taps all come through optionsKey / menuTap. The end of UNOVA's story opens it too: openCredits().
import * as BUI from './ow_menuskin.js';

export const CREDITS = [
	{ title: 'UNOVA', from: 'BLACK & WHITE 3: GENESIS by AzureKeys', lines: [
		['Where it is', ['github.com/AzureKeys/BW3G']],
		['Map tiles', ['Rangi', 'PiaCarrot', 'Bloodless', 'Bees', 'JaceDeane', 'Morlock', 'Luna', 'Azure_Keys']],
		['Trainer sprites', ['Solo993', 'JaceDeane', 'Azure_Keys']],
		['POKeMON sprites', ['the COMBOY collection', 'JaceDeane']],
		['Music', ['Mmmmmmmmmmm', 'FroggestSpirit', 'TriteHexagon', 'Regen', 'Azure_Keys']],
		['Tools and help', ['Rangi (Polished Map, Tilemap Studio)', 'FIQ', 'Luna', 'Bloodless']],
		['Built on', ['pokecrystal, by the pret community']],
	] },
	{ title: 'PEOPLE OF JOHTO, UNOVA, KALOS, ALOLA, GALAR, HISUI AND PALDEA', from: 'POKeMON FIRE ASH by Reinhartmax', lines: [
		['Pictures of people', ['Reinhartmax and the FIRE ASH team']],
	] },
	{ title: 'POKeMON ON THE MAP', from: 'PMD SpriteCollab', lines: [
		['Where it is', ['sprites.pmdcollab.org']],
		['Pictures of POKeMON', ['the artists of PMD SpriteCollab']],
		['Licence', ['CC BY-NC 4.0']],
	] },
];

// sizes in design px (the menu is 480 high): big enough to read on a phone held upright
const NAME = 23, ROLE = 17, NAME_H = 27, ROLE_H = 25, GAP = 8, TOP = 78, BOTTOM = 418, SIDE = 28;
const roughWidth = (s, size) => s.length * size * 0.5;   // until a canvas can measure

/** Names joined by commas, broken between names (between words when one name is wider than the page). */
export function wrapNames(names, maxW, width) {
	const out = [];
	let line = '';
	const put = (word, sep) => {
		const next = line ? line + sep + word : word;
		if (line && width(next + ',') > maxW) { out.push(line + sep.trimEnd()); line = word; } else line = next;
	};
	for (const n of names) {
		if (width(n) <= maxW) put(n, ', ');
		else n.split(' ').forEach((w, i) => put(w, i ? ' ' : ', '));
	}
	if (line) out.push(line);
	return out;
}

/** The pages: a section starts a page, and runs on to another when it is full. measure(s, size) in design px;
 *  each page { title, from, rows: [{ text, role, y }] }. */
export function creditPages(W = 720, measure = roughWidth) {
	const pages = [];
	const maxW = W - SIDE * 2;
	for (const s of CREDITS) {
		let page = null, y = 0;
		const open = () => { pages.push(page = { title: s.title, from: s.from, rows: [] }); y = TOP; };
		open();
		for (const [role, names] of s.lines) {
			const lines = wrapNames(names, maxW, t => measure(t, NAME));
			if (y + ROLE_H + lines.length * NAME_H > BOTTOM && page.rows.length) open();
			page.rows.push({ text: role, role: true, y: y += ROLE_H });
			for (const t of lines) page.rows.push({ text: t, y: y += NAME_H });
			y += GAP;
		}
	}
	return pages;
}

let count = creditPages().length;   // as last drawn
let after = null;                   // what to run when a page a script opened is closed

/** Turn the OPTIONS menu to the credits. From a script (menu closed) it opens on its own, closes back to the game,
 *  then runs onClose. */
export function openCredits(om, onClose = null) {
	const own = !om.open;
	om.open = true; om.mode = 'credits'; om.idx = 0; om.flash = null; om.busy = false;
	om.creditsOwn = own;
	after = onClose;
}
export function closeCredits(om, backTo = 0) {
	const f = after;
	after = null;
	om.mode = 'main'; om.idx = backTo; om.flash = null;
	if (om.creditsOwn) { om.open = false; om.creditsOwn = false; }
	if (f) f();
}
/** Arrows turn the page; Z reads on and leaves after the last; X leaves. backTo = the CREDITS button's row. */
export function creditsKey(om, k, backTo = 0) {
	if (k === 'x' || k === 'Escape') { closeCredits(om, backTo); return; }
	if (k === 'ArrowLeft' || k === 'ArrowUp') { om.idx = Math.max(0, om.idx - 1); return; }
	const go = k === 'z' || k === 'Enter';
	if (!go && k !== 'ArrowRight' && k !== 'ArrowDown') return;
	if (om.idx < count - 1) om.idx++;
	else if (go) closeCredits(om, backTo);
}

/** Draw the page. chrome(title, sub) = the menu's frame (it also empties the tap targets); ui = the tap targets. */
export function drawCredits(ctx, W, H, om, { chrome, ui, hover }) {
	const u = H / 480;
	const pages = creditPages(W / u, (s, size) => { ctx.font = BUI.FONT(size * u); return ctx.measureText(s).width / u; });
	count = pages.length;
	om.idx = Math.max(0, Math.min(om.idx, count - 1));
	const p = pages[om.idx];
	chrome('CREDITS: ' + p.title, 'From ' + p.from);
	for (const r of p.rows) BUI.text(ctx, r.text, SIDE * u, r.y * u, u, { size: r.role ? ROLE : NAME, color: r.role ? BUI.C.accent : BUI.C.text, maxW: W - SIDE * 2 * u });
	const targets = ui();
	const put = (id, x, label, disabled) => {
		const b = { id, x, y: H - 58 * u, w: 150 * u, h: 42 * u, label, center: true, disabled };
		if (!disabled) targets.push(b);
		BUI.button(ctx, b, hover === id, u);
	};
	put('crd:prev', 24 * u, 'PREVIOUS', om.idx === 0);
	const last = om.idx === count - 1;
	put('crd:next', W - 174 * u, last ? 'DONE' : 'NEXT', false);
	BUI.text(ctx, `${om.idx + 1} / ${count}`, W / 2, H - 38 * u, u, { size: 18, align: 'center', baseline: 'middle' });
}
