// ow_roulette.js — the ROULETTE tables of MAUVILLE's Game Corner (`special PlayRoulette`).
//
// The game itself is minigames/roulette/roulette_engine.js, pokeemerald src/roulette.c frame for frame; this file is
// the tables' scripts, the GBA screen it is played on (the decomp's own graphics, tools/gen_roulette_gfx.py) and the
// keys. The coins are the COIN CASE's (bag.js).
import * as Bag from './bag.js';
import * as BUI from './ow_menuskin.js';   // the menus' Balatro-style kit
import * as Clock from './clock.js';
import { getImage } from './engine.js';
import * as Story from './events.js';
import { cutscene, sctx } from './ow_core.js';
import { menuChrome } from './ow_menus.js';
import { S } from './ow_state.js';
import { cry, sfx } from './sound.js';
import { COLOURS, POKEMON, RouletteEngine, SLOTS, cellOf, shadowScale, squaresOf } from './minigames/roulette/roulette_engine.js';

export const roulette = { open: false, engine: null, acc: 0, last: 0, coinSfx: 0, rng: null, manual: false };

// The tables' own scripts live beside the minigame in the decomp, not in a map, so the exported data never held them
// and reading a table said "...". (data/scripts/roulette.inc, without the news broadcast that doubles a table's odds of
// being "special": this port has no POKéNEWS.)
const table = n => [
	{ op: 'lock' },
	{ op: 'hasitem', item: 'ITEM_COIN_CASE', store: 'VAR_RESULT' },
	{ op: 'branch', kind: 'goto', cond: { var: 'VAR_RESULT', cmp: 'eq', value: 'FALSE' }, label: 'MauvilleCity_GameCorner_EventScript_NoCoinCase' },
	{ op: 'setvar', var: 'VAR_0x8004', value: n },
	{ op: 'special', name: 'PlayRoulette' },
	{ op: 'release' },
	{ op: 'end' },
];
export const ROULETTE_SCRIPTS = { Roulette_EventScript_Table1: table(0), Roulette_EventScript_Table2: table(1) };

const GBA_W = 240, GBA_H = 160;
const pics = {};
for (const n of ['wheel', 'wheel_lit', 'grid', 'sprites']) getImage(`minigames/roulette/${n}.png`).then(i => { pics[n] = i; }).catch(() => {});

// engine sound names -> the port's sfx
const SFX = { select: 'ui_move', bet: 'money', boo: 'ui_denied', roll: 'ball_drop', roll2: 'text_tick', bounce: 'bump', land: 'ui_select', fall: 'ledge',
	strength: 'hit_super', wing: 'flee', throw: 'ball_drop', coin: 'text_tick', win: 'fanfare_capture', jackpot: 'levelup', lose: 'ui_denied' };
function playSfx(name) {
	if (name === 'coin') {   // the payout counts up a coin every 4 frames: don't machine-gun
		const now = performance.now();
		if (now - roulette.coinSfx < 90) return;
		roulette.coinSfx = now;
	}
	if (SFX[name]) sfx(SFX[name]);
}

export function startRoulette() {
	const along = id => (S.party || []).some(m => m && !m.isEgg && !m.egg && m.speciesId === id);
	roulette.engine = new RouletteEngine({
		table: Number(Story.getVar('VAR_0x8004')) || 0,
		bank: {
			get: () => Bag.getCoins(),
			set: n => { const c = Bag.getCoins(); if (n > c) Bag.addCoins(n - c); else if (n < c) Bag.spendCoins(c - n); },
		},
		rng: () => (roulette.rng ? roulette.rng() : Math.floor(Math.random() * 65536)),
		hour: Clock.hour(),
		party: (along('shroomish') ? 1 : 0) | (along('taillow') ? 2 : 0),
		sfx: playSfx, cry,
	});
	roulette.open = true;
	roulette.acc = 0;
	roulette.last = performance.now();
	return 'wait';
}

function close() {
	roulette.open = false;
	roulette.engine = null;
	sfx('ui_cancel');
	cutscene.resume();   // the table's script lets go of the player
}

// run n GBA frames now (tests; the draw loop runs them in real time otherwise)
export function stepRoulette(n = 1) {
	const g = roulette.engine;
	for (let i = 0; i < n && g && !g.done; i++) g.step();
	if (g && g.done && roulette.open) close();
}

const KEYS = { z: 'A', Enter: 'A', ' ': 'A', x: 'B', Escape: 'B', Backspace: 'B', ArrowUp: 'UP', ArrowDown: 'DOWN', ArrowLeft: 'LEFT', ArrowRight: 'RIGHT' };
export function rouletteKey(k) {
	if (!roulette.engine) { roulette.open = false; return; }
	if (KEYS[k]) roulette.engine.press(KEYS[k]);
}

// ---------- the GBA screen ----------
// sprites.png, by kind: [x, y, width, height] of cell n
const CELLS = {
	header: n => [n * 32, 0, 32, 32],              // each POKéMON's outline, then its picture
	colour: n => [n * 32, 32, 32, 32],
	shroomish: n => [96 + n * 32, 32, 32, 32],
	taillow: n => [n * 32, 64, 32, 32],
	cursor: () => [64, 64, 32, 32],
	credit: () => [96, 64, 64, 32],
	digit: n => [160 + n * 8, 64, 8, 16],
	shadow: () => [160, 80, 32, 16],
	ballShadow: () => [192, 80, 16, 16],
	left: n => [208 + n % 3 * 16, 80 + Math.floor(n / 3) * 8, 16, 8],
	ball: n => [64 + n * 16, 96, 16, 16],
	icon: n => [128 + n * 16, 96, 16, 16],
	mult: n => [64 + n * 32, 112, 32, 16],
	head: n => [64 + n * 16, 128, 16, 16],         // on the wheel: a POKéMON's three colours, then the next's
	headLit: n => [64 + n * 16, 144, 16, 16],
};
const MULTS = [0, 3, 4, 6, 12];
const BACK = ['rgb(198,33,82)', 'rgb(82,156,49)'];   // each table's cloth
const RAD = Math.PI / 180;
let gba = null;

function box(c, x, y, w, h) {
	c.fillStyle = '#f8f8f8';
	c.fillRect(x, y, w, h);
	c.strokeStyle = '#202020';
	c.lineWidth = 2;
	c.strokeRect(x + 2, y + 2, w - 4, h - 4);
}
function say(c, s, x, y) {
	c.fillStyle = '#202020';
	c.font = '11px m6x11plus, monospace';
	c.textBaseline = 'top';
	c.fillText(s, x, y);
}

function render(g) {
	if (!gba) { gba = document.createElement('canvas'); gba.width = GBA_W; gba.height = GBA_H; }
	const c = gba.getContext('2d');
	c.imageSmoothingEnabled = false;
	c.globalAlpha = 1;
	c.fillStyle = BACK[g.table];
	c.fillRect(0, 0, GBA_W, GBA_H);
	if (!pics.sprites || !pics.wheel || !pics.wheel_lit || !pics.grid) return gba;
	// a sprite by its centre, as the GBA places them
	const put = (kind, n, x, y) => { const [sx, sy, w, h] = CELLS[kind](n); c.drawImage(pics.sprites, sx, sy, w, h, x - w / 2, y - h / 2, w, h); };
	drawWheel(c, g, put);
	drawBalls(c, g, put);
	if (g.mon) drawHelper(c, g, put);
	drawBoard(c, g, put);
	// the credit, what the bet pays, the balls left
	put('credit', 0, 208, 16);
	String(g.coins).padStart(4).split('').forEach((d, i) => { if (d !== ' ') put('digit', +d, 196 + i * 8, 24); });
	put('mult', MULTS.indexOf(g.multShown), 120 + g.multX, 68);
	for (let i = 0; i < 3; i++) {   // (each light stands for two balls; the 1-coin table's go out in another colour)
		const used = Math.max(0, Math.min(2, 6 - g.left - (2 - i) * 2));
		put('left', used ? used + (g.table ? 0 : 2) : 0, 192 + i * 16, 36);
	}
	if (g.text) {
		box(c, 16, 112, 208, 48);
		g.text.split('\n').forEach((s, i) => say(c, s, 26, 121 + i * 16));
		if (g.ui?.kind === 'wait') say(c, '▼', 206, 142);
	}
	if (g.ui?.kind === 'yesno') {
		box(c, 176, 70, 48, 42);
		['YES', 'NO'].forEach((s, i) => say(c, (g.ui.cursor === i ? '▶' : ' ') + s, 183, 77 + i * 15));
	}
	return gba;
}

function drawWheel(c, g, put) {
	c.save();
	c.translate(116 + g.offX, 80 + g.offY);
	c.rotate(g.wheel * RAD);
	c.drawImage(pics.wheel, -116, -84);
	// the slots your bet covers light up and fade, a step every other frame, nine steps each way
	const s = (g.flash.t >> 1) % 18, level = (s <= 9 ? s : 18 - s) / 9;
	for (const slot of g.flash.slots) {
		c.save();
		c.beginPath();
		c.moveTo(0, 0);
		c.arc(0, 0, 100, (slot * 30 - 90) * RAD, (slot * 30 - 60) * RAD);
		c.clip();
		c.globalAlpha = level;
		c.drawImage(pics.wheel_lit, 0, 0, 256, 256, -116, -84, 256, 256);
		c.restore();
	}
	if (g.flash.edge && Math.floor(g.flash.edgeT / 10) & 1) c.drawImage(pics.wheel_lit, 0, 256, 256, 256, -116, -84, 256, 256);
	const lit = Math.floor(g.flash.t / 30) & 1;
	SLOTS.forEach((_, i) => {
		if (g.gone.includes(i)) return;
		c.save();
		c.rotate((i * 30 + 15) * RAD);
		put(lit && g.flash.icons.includes(i) ? 'headLit' : 'head', i % 4 * 3 + i % 3, 0, -48);
		c.restore();
	});
	c.restore();
}

function drawBalls(c, g, put) {
	for (const b of g.balls) if (b.vis) put('ball', cellOf(b.a), 116 + g.offX + b.x, 80 + g.offY + b.y + b.hop);
}

function drawHelper(c, g, put) {
	const m = g.mon, s = m.shadow;
	c.save();
	if (m.kind === 'shroomish') {
		c.globalAlpha = (7 + Math.floor(Math.max(0, s.fade - 1) / 2)) / 16;
		if (m.ballShadow.vis) put('ballShadow', 0, m.ballShadow.x + g.offX, m.ballShadow.y + g.offY);
		if (s.vis) put('shadow', 0, s.x, s.y);
		c.globalAlpha = 1;
		if (m.vis) put('shroomish', cellOf(m.a), m.x, m.y + m.hop);
	} else {
		if (s.vis) {
			c.save();
			c.globalAlpha = 0.5;
			c.translate(s.x, s.y);
			c.scale(...shadowScale(s.shrink));
			put('shadow', 0, 0, 0);
			c.restore();
		}
		c.translate(m.x, m.y + m.hop);
		if (m.left) c.scale(-1, 1);
		put('taillow', cellOf(m.a), 0, 0);
	}
	c.restore();
}

const at = id => [112 + id % 5 * 24, 56 + Math.floor(id / 5) * 24];   // a square's corner on the board
function drawBoard(c, g, put) {
	if (g.gridX >= 128) return;
	c.save();
	c.translate(g.gridX, 0);
	c.drawImage(pics.grid, 0, 0, 128, 104, 112, 56, 128, 104);
	for (const id of g.lit ? [g.lit, ...squaresOf(g.lit)] : []) {
		const r = Math.floor(id / 5), n = !r ? 0 : id % 5 ? r : r + 3;
		c.drawImage(pics.grid, n * 24, 104, 24, 24, ...at(id), 24, 24);
	}
	for (let i = 0; i < 4; i++) put('header', i * 2 + (g.header === i + 1 ? 1 : 0), 148 + i * 24, 70);
	for (let i = 0; i < 3; i++) put('colour', i, 126, 92 + i * 24);
	if (g.icons) for (const sq of SLOTS) if (!g.isHit(sq) || g.showIcon === sq) { const [x, y] = at(sq); put('icon', sq % 5 - 1, x + 12, y + 12); }
	if (g.ballsShown) g.hitSquares.forEach((sq, i) => { if (sq && i !== g.hideBall) { const [x, y] = at(sq); put('ball', 3, x + 12, y + 11); } });
	if (g.rect && g.sel) {
		const [x, y] = at(g.sel);
		if (g.sel < 5) c.drawImage(pics.grid, 128, 0, 24, 104, x, 56, 24, 104);
		else if (g.sel % 5 === 0) c.drawImage(pics.grid, 0, 128, 128, 24, 112, y, 128, 24);
		else c.drawImage(pics.grid, 152, 0, 24, 24, x, y, 24, 24);
	}
	if (g.cursorOn) { const [x, y] = at(g.cursorOn); put('cursor', 0, x + 16, y + 16); }
	c.restore();
}

/** What the cursor is on, in words, for the hint line. */
export function betName(sel) {
	const mon = POKEMON[sel % 5 - 1], colour = COLOURS[Math.floor(sel / 5) - 1];
	return mon && colour ? `${colour} ${mon}` : mon ? `any ${mon}` : `any ${colour}`;
}

export function drawRoulette(W, H) {
	const g = roulette.engine;
	if (!g) return;
	// real-time GBA frames (60 Hz), unless a test is stepping by hand
	const now = performance.now();
	if (!roulette.manual) {
		roulette.acc = Math.min(roulette.acc + (now - roulette.last), 1000 / 60 * 6);
		while (roulette.acc >= 1000 / 60) { roulette.acc -= 1000 / 60; g.step(); }
		if (g.done) { close(); return; }
	}
	roulette.last = now;
	const u = H / 480;
	const hint = g.ui?.kind === 'bet' ? `${betName(g.sel)} pays ×${g.multShown}   Z: bet ${g.minBet}`
		: g.ui?.kind === 'yesno' ? 'Z: OK   X: leave' : g.ui ? 'Z: OK' : 'No more bets!';
	menuChrome(W, H, u, 'ROULETTE', hint, false);
	const screen = render(g);
	const scale = Math.max(1, Math.min((W - 32 * u) / GBA_W, (H - 140 * u) / GBA_H));
	const sw = GBA_W * scale, sh = GBA_H * scale, x = (W - sw) / 2, y = 72 * u;
	sctx.save();
	sctx.imageSmoothingEnabled = false;
	sctx.drawImage(screen, x, y, sw, sh);
	sctx.restore();
	const bw = 84 * u, bh = 40 * u, by = Math.min(H - bh - 8 * u, y + sh + 10 * u), gap = 10 * u;
	const btns = [['ArrowLeft', '◀'], ['ArrowUp', '▲'], ['ArrowDown', '▼'], ['ArrowRight', '▶'], ['x', 'B', 'orange'], ['z', 'A', 'green']];
	const total = btns.length * bw + (btns.length - 1) * gap;
	btns.forEach(([key, label, color], i) => {
		const b = { id: 'slkey:' + key, x: (W - total) / 2 + i * (bw + gap), y: by, w: bw, h: bh, label, center: true, color };
		S.menuUi.push(b);
		BUI.button(sctx, b, S.menuHover === b.id, u);
	});
}
