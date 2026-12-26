// ow_factory.js — the standalone BATTLE FACTORY (/overworld/?factory=1): everything it shows outside a battle.
// The game is battles and nothing else, so it never draws the overworld: boot goes straight into the first battle
// (main.js), and between battles, at the end of a run and while anything loads, this module paints the whole canvas.
// The Factory inside the overworld's own Battle Frontier keeps its lobby and dialogs (ow_frontier.js), and borrows one
// screen from here: the rental swap after a win.
import * as BC from '../site/ui/canvas.js';
import { buildMon, statsFor } from './battle.js';
import * as BUI from './battleui.js';
import * as Frontier from './frontier.js';
import { drawBrain, wantBrain } from './ow_brains.js';
import { battle, dialog, evolution, factorySpec, pvp, sctx, screen } from './ow_core.js';
import { S } from './ow_state.js';
// (safe cycles: only used inside functions)
import { endFacility, frontier, frontierNext, startFacility } from './ow_frontier.js';
import { syncSceneTall } from './ow_loop.js';
import { bpShopMenu, canvasMenuOpen, openBpShop } from './ow_menukeys.js';
import { iconOf } from './ow_menus.js';

const C = BC.C;
/** mode 'between' (a battle was won: go on or rest), 'swap' (trading a rental for one of the beaten team's) or 'end' (the
 *  run is over). The rest is what that screen shows. In a swap: step 0 = which of yours to give, 1 = which of theirs to
 *  take; `card` = the Pokemon it is reading out; `done` = where the overworld's own Factory goes on to afterwards. */
export const factoryScreen = { open: false, mode: 'end', idx: 0, streak: 0, best: 0, newBest: false, bp: 0, foes: [], foeName: '', symbol: null, lost: false, step: 0, card: 0, give: 0, swapped: '', done: null };
let bestBefore = 0, bpBefore = 0, foes = [], foeName = '';

// ---------- what ow_frontier.js tells it ----------
export function noteFactoryRun() { wantBrain('factory'); factoryScreen.open = false; bestBefore = Frontier.bestStreak(); bpBefore = Frontier.getBP(); foes = []; foeName = ''; }
export function noteFactoryFoe(team, name) { factoryScreen.open = false; foes = team.map(asRental); foeName = name; }
/** The rental a beaten Pokemon would be: the same one, whole again, at the rentals' own level (the Factory Head's are 8
 *  higher). Made before the battle, which can change its form, its moves and its item. */
function asRental(mon) {
	const lv = frontier.cfg?.level === 50 ? 50 : mon.level, sp = battle.data.species[mon.speciesId], r = buildMon(mon.speciesId, lv, battle.data);
	Object.assign(r, { nature: mon.nature, ivs: { ...mon.ivs }, evs: { ...mon.evs }, gender: mon.gender, ability: mon.ability, shiny: mon.shiny });
	r.stats = statsFor(sp, r.ivs, lv, r); r.maxHP = r.curHP = r.stats.hp;
	return r;
}
/** A battle was won. `gained` = its BP, `symbol` = 'silver' / 'gold' when it was the Factory Head's. */
export function openFactoryBetween(gained, symbol) {
	Object.assign(factoryScreen, { open: true, mode: 'between', idx: 0, streak: frontier.streak, best: Frontier.bestStreak(), newBest: frontier.streak > bestBefore, bp: gained, foes, foeName, symbol: symbol || null, lost: false, swapped: '', done: null });
}
/** The overworld's own Factory (and its Battle Tent) has no between-battles screen, only this: a swap or none, then `done`. */
export function openFactorySwap(done) { factoryScreen.done = done; startSwap(); }
export function openFactoryEnd(streak, lost) {
	Object.assign(factoryScreen, { open: true, mode: 'end', idx: 0, streak, best: Frontier.bestStreak(), newBest: streak > bestBefore, bp: Math.max(0, Frontier.getBP() - bpBefore), foes, foeName, symbol: null, lost: !!lost });
}

// ---------- the buttons ----------
const swapping = () => factoryScreen.open && factoryScreen.mode === 'swap';
/** The team a swap step picks from: yours, then theirs. */
const swapTeam = () => (factoryScreen.step ? factoryScreen.foes : frontier.runParty) || [];
function startSwap() { Object.assign(factoryScreen, { open: true, mode: 'swap', step: 0, idx: 0, card: 0, give: 0, foes, foeName }); }
function endSwap(name) {
	const go = factoryScreen.done;
	Object.assign(factoryScreen, { mode: 'between', idx: 0, swapped: name || '', done: null });
	if (go) { factoryScreen.open = false; go(); }
}
function pickCard() {
	const f = factoryScreen;
	if (!swapTeam()[f.card]) return;
	if (!f.step) { Object.assign(f, { give: f.card, step: 1, idx: 0, card: 0 }); return; }
	const got = f.foes[f.card];
	frontier.runParty[f.give] = JSON.parse(JSON.stringify(got));
	endSwap(got.name);
}
function swapBack() {
	const f = factoryScreen;
	if (f.step) Object.assign(f, { step: 0, idx: f.give, card: f.give }); else endSwap();
}
// the three cards are 0-2 and the button under them is 3; the wide button is the card's own Z / A, for a finger or a mouse
function swapKey(k) {
	const f = factoryScreen, last = f.idx === 3;
	if (k === 'ArrowLeft') f.idx = (f.idx + 3) % 4;
	else if (k === 'ArrowRight') f.idx = (f.idx + 1) % 4;
	else if (k === 'ArrowDown' || k === 'ArrowUp') f.idx = last ? f.card : 3;
	else if (k === 'x' || k === 'Escape') { if (f.step || last) swapBack(); else f.idx = 3; }
	else if (k === 'z' || k === 'Enter') { if (last) swapBack(); else pickCard(); return; }
	if (f.idx < 3) f.card = f.idx;
}
/** A tap on one of this screen's things. True when it is to be pressed as well: a card is only looked at. */
export function factoryTap(a) {
	const f = factoryScreen;
	if (a === 'pick') { f.idx = f.card; return true; }
	f.idx = +a;
	if (swapping() && f.idx < 3) { f.card = f.idx; return false; }
	return true;
}
const toShop = () => { factoryScreen.open = false; openBpShop(() => { factoryScreen.open = true; }); };
function buttons() {
	if (factoryScreen.mode === 'between') return [
		{ label: nextIsBrain(factoryScreen.streak) ? `FACE ${Frontier.BRAINS.factory.name}` : 'NEXT BATTLE', color: 'blue', wide: true, go: () => { factoryScreen.open = false; frontierNext(); } },
		...(factoryScreen.swapped ? [] : [{ label: 'SWAP', sub: 'one rental', color: 'green', go: startSwap }]),
		{ label: 'REST', sub: 'ends the run', color: 'orange', go: () => { factoryScreen.open = false; endFacility(); } },
	];
	return [
		{ label: 'PLAY AGAIN', color: 'blue', wide: true, go: () => { factoryScreen.open = false; startFacility('factory'); } },
		{ label: 'BP SHOP', color: 'green', go: toShop },
		{ label: 'LEAVE', color: 'orange', go: () => { location.href = '../'; } },
	];
}
export function factoryScreenKey(k) {
	if (swapping()) { swapKey(k); return; }
	const bs = buttons(), n = bs.length;
	if (k === 'ArrowLeft' || k === 'ArrowUp') factoryScreen.idx = (factoryScreen.idx + n - 1) % n;
	else if (k === 'ArrowRight' || k === 'ArrowDown') factoryScreen.idx = (factoryScreen.idx + 1) % n;
	// back goes to the way out first and takes it on the second press: a stray X must not end a streak
	else if (k === 'x' || k === 'Escape') { if (factoryScreen.idx !== n - 1) factoryScreen.idx = n - 1; else bs[n - 1].go(); }
	else if (k === 'z' || k === 'Enter') bs[factoryScreen.idx].go();
}

// ---------- drawing ----------
const nextIsBrain = streak => !!Frontier.brainTier(streak + 1);
/** The Factory Head's next battle after `streak` wins: { at, tier }, or null past the last one. */
function brainAhead(streak) { for (let r = streak + 1; r <= streak + 21; r++) { const tier = Frontier.brainTier(r); if (tier) return { at: r, tier }; } return null; }

function backdrop(W, H) {
	const g = sctx.createRadialGradient(W / 2, H * 0.42, 0, W / 2, H * 0.42, Math.max(W, H) * 0.72);
	g.addColorStop(0, C.felt1); g.addColorStop(0.55, C.felt2); g.addColorStop(1, C.felt3);
	sctx.globalAlpha = 1; sctx.fillStyle = g; sctx.fillRect(0, 0, W, H);
}
// one design frame, centred: 720 x 434 on a wide canvas, 400 x 660 on a tall one
function frameOf(W, H) {
	const tall = H > W, dw = tall ? 400 : 720, dh = tall ? 660 : 434, u = Math.min(W / dw, H / dh);
	const ox = (W - dw * u) / 2, oy = (H - dh * u) / 2;
	return { tall, u, X: x => ox + x * u, Y: y => oy + y * u };
}
function ball(x, y, r) {
	sctx.save();
	sctx.beginPath(); sctx.arc(x, y, r, 0, Math.PI * 2); sctx.fillStyle = '#f4f6f6'; sctx.fill();
	sctx.beginPath(); sctx.arc(x, y, r, Math.PI, 0); sctx.fillStyle = C.red; sctx.fill();
	sctx.fillStyle = C.panelDD; sctx.fillRect(x - r, y - r * 0.12, r * 2, r * 0.24);
	sctx.beginPath(); sctx.arc(x, y, r * 0.32, 0, Math.PI * 2); sctx.fill();
	sctx.beginPath(); sctx.arc(x, y, r * 0.18, 0, Math.PI * 2); sctx.fillStyle = '#f4f6f6'; sctx.fill();
	sctx.restore();
}
function medal(x, y, r, tier) {
	const [face, rim] = tier === 'gold' ? [C.gold, C.goldD] : ['#cfd8dc', '#8d9ba1'];
	sctx.save();
	sctx.beginPath(); sctx.arc(x, y, r, 0, Math.PI * 2); sctx.fillStyle = rim; sctx.fill();
	sctx.beginPath(); sctx.arc(x, y, r * 0.8, 0, Math.PI * 2); sctx.fillStyle = face; sctx.fill();
	sctx.beginPath();
	for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = r * (i % 2 ? 0.24 : 0.56); sctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); }
	sctx.closePath(); sctx.fillStyle = rim; sctx.fill();
	sctx.restore();
}
/** The Factory's waiting picture: the game loading, and the moment a battle's sprites are fetched. */
export function drawFactoryWait(W, H) {
	backdrop(W, H);
	const { u, tall } = frameOf(W, H), cx = W / 2, cy = H / 2, t = performance.now() / 1000;
	const bout = frontier.active, brain = bout && nextIsBrain(frontier.streak) ? Frontier.BRAINS.factory : null;
	const w = (tall ? 340 : 420) * u, pic = brain ? 136 * u : 0, h = 190 * u + pic, top = cy - h / 2, y = top + pic;   // (the Factory Head stands over the name)
	BC.panel(sctx, cx - w / 2, top, w, h, u, { outline: 'light' });
	if (brain) drawBrain(sctx, 'factory', cx, y + 18 * u, 132 * u, 'rgba(0,0,0,0.28)');
	BC.text(sctx, bout ? `BATTLE ${frontier.streak + 1}` : 'BATTLE FACTORY', cx, y + 62 * u, u, { size: 36, align: 'center', color: C.gold, maxW: w - 30 * u });
	BC.text(sctx, brain ? `${brain.title} ${brain.name}` : bout ? 'FRONTIER TRAINER' : 'Loading your rental team', cx, y + 94 * u, u, { size: 20, align: 'center', color: C.textSoft, maxW: w - 30 * u });
	for (let i = 0; i < 3; i++) ball(cx + (i - 1) * 40 * u, y + 142 * u - Math.max(0, Math.sin(t * 5 - i * 0.7)) * 12 * u, 12 * u);
}
function monCard(mon, x, y, w, h, u, faded, ring) {
	BC.panel(sctx, x, y, w, h, u, { fill: ring ? C.panel : C.panelDD, lip: 0, r: 8, outline: ring || C.panelLine, outlineWidth: ring ? 4 : 2 });
	if (!mon) return;
	const img = iconOf(mon), box = Math.min(w - 12 * u, h - 32 * u);
	if (img && img.width) {
		const s = Math.min(box / img.width, box / img.height), iw = img.width * s, ih = img.height * s;
		sctx.save(); sctx.imageSmoothingEnabled = false; if (faded) sctx.globalAlpha = 0.5;
		sctx.drawImage(img, x + (w - iw) / 2, y + 6 * u + (box - ih), iw, ih); sctx.restore();
	}
	BC.text(sctx, mon.name, x + w / 2, y + h - 9 * u, u, { size: 16, align: 'center', maxW: w - 8 * u, color: faded ? C.textMuted : C.text });
}
function team(title, mons, x, y, w, h, u, faded) {
	BC.text(sctx, title, x, y + 14 * u, u, { size: 18, color: C.textSoft, maxW: w });
	const gap = 8 * u, cw = (w - 2 * gap) / 3;
	for (let i = 0; i < 3; i++) monCard(mons[i], x + i * (cw + gap), y + 22 * u, cw, h - 22 * u, u, faded);
}
function stat(label, value, x, y, w, h, u, color) {
	BC.panel(sctx, x, y, w, h, u, { fill: C.panelD, lip: 0, r: 8, outline: false });
	BC.text(sctx, label, x + w / 2, y + 18 * u, u, { size: 16, align: 'center', color: C.textMuted, shadow: false, maxW: w - 8 * u });
	BC.text(sctx, value, x + w / 2, y + 46 * u, u, { size: 30, align: 'center', color: color || C.text, maxW: w - 8 * u });
}
const STATS = [['HP', 'hp'], ['ATK', 'atk'], ['DEF', 'def'], ['SP. ATK', 'spa'], ['SP. DEF', 'spd'], ['SPEED', 'spe']];
/** One Pokemon read out: its types, ability, stats and moves. Against `than`, each stat is coloured by which is higher. */
function readout(mon, than, x, y, w, u, tall) {
	const chip = (t, cx, cy, cw, ch, size) => BUI.badge(sctx, cx, cy, cw, ch, BUI.TYPE_COLORS[t] || C.grey, String(t).toUpperCase(), `${Math.round(size * u)}px m6x11plus, monospace`);
	BC.text(sctx, mon.name, x, y + 17 * u, u, { size: 24, maxW: (tall ? 170 : 210) * u, color: C.gold });
	let tx = x + w;
	for (const t of [...mon.types].reverse()) { tx -= 72 * u; chip(t, tx, y, 68 * u, 20 * u, 14); }
	const says = [mon.ability && `Ability: ${battle.abilityName(mon.ability)}`, mon.nature && `${mon.nature[0].toUpperCase()}${mon.nature.slice(1)} nature`].filter(Boolean).join('  ·  ');
	BC.text(sctx, says, tall ? x : x + 222 * u, y + (tall ? 38 : 16) * u, u, { size: 16, color: C.textSoft, maxW: (tall ? w : w - 380 * u) });
	const sy = y + (tall ? 46 : 28) * u, cw = w / 6;
	STATS.forEach(([lab, k], i) => {
		const v = mon.stats[k], d = than ? v - than.stats[k] : 0, cx = x + cw * (i + 0.5);
		if (tall) {
			BC.text(sctx, lab, cx, sy + 12 * u, u, { size: 13, align: 'center', color: C.textMuted, shadow: false, maxW: cw - 4 * u });
			BC.text(sctx, String(v), cx, sy + 30 * u, u, { size: 20, align: 'center', color: d > 0 ? C.green : d < 0 ? C.red : C.text });
		} else {
			BC.text(sctx, lab, x + cw * i, sy + 16 * u, u, { size: 15, color: C.textMuted, shadow: false });
			BC.text(sctx, String(v), x + cw * i + 58 * u, sy + 17 * u, u, { size: 20, color: d > 0 ? C.green : d < 0 ? C.red : C.text });
		}
	});
	const my = sy + (tall ? 40 : 28) * u, cols = tall ? 2 : 4, gap = 8 * u, mw = (w - gap * (cols - 1)) / cols, mh = (tall ? 27 : 34) * u;
	(mon.moves || []).slice(0, 4).forEach((mv, i) => {
		const d = battle.data.moves[mv.id] || {}, mx = x + (i % cols) * (mw + gap), y0 = my + Math.floor(i / cols) * (mh + 5 * u);
		BC.panel(sctx, mx, y0, mw, mh, u, { fill: C.panelDD, lip: 0, r: 6, outline: false });
		sctx.fillStyle = BUI.TYPE_COLORS[d.type] || C.grey; sctx.fillRect(mx + 6 * u, y0 + 6 * u, 5 * u, mh - 12 * u);
		BC.text(sctx, mv.name, mx + 17 * u, y0 + mh / 2, u, { size: 16, baseline: 'middle', maxW: mw - 56 * u });
		BC.text(sctx, d.category === 'Status' || !d.power ? '—' : String(d.power), mx + mw - 8 * u, y0 + mh / 2, u, { size: 16, align: 'right', baseline: 'middle', color: C.textMuted });
	});
}
function drawSwap(W, H) {
	const { tall, u, X, Y } = frameOf(W, H), f = factoryScreen, mine = frontier.runParty || [];
	const px = 16, pw = tall ? 368 : 688, py = tall ? 20 : 16, ph = tall ? 510 : 330, in0 = px + 18, inW = pw - 36;
	BC.panel(sctx, X(px), Y(py), pw * u, ph * u, u, { outline: 'light', r: 14 });
	BC.text(sctx, 'SWAP A RENTAL', X(in0), Y(py + 40), u, { size: 34, color: C.gold, maxW: inW * u });
	BC.text(sctx, f.step ? `Take which one for ${mine[f.give]?.name}?` : 'Give up which of yours?', X(tall ? in0 : in0 + inW), Y(py + (tall ? 64 : 38)), u, { size: 20, align: tall ? 'left' : 'right', color: C.textSoft, maxW: (tall ? inW : 360) * u });
	const ty = py + (tall ? 78 : 56), th = tall ? 122 : 146, tw = tall ? inW : (inW - 20) / 2;
	for (const [side, title, mons, tx, y] of [[0, 'YOUR RENTALS', mine, in0, ty], [1, `${f.foeName}’S TEAM`, f.foes, tall ? in0 : in0 + tw + 20, tall ? ty + th + 8 : ty]]) {
		const live = side === f.step, gap = 8, cw = (tw - 2 * gap) / 3;
		BC.text(sctx, title, X(tx), Y(y + 14), u, { size: 18, color: live ? C.text : C.textMuted, maxW: tw * u });
		mons.slice(0, 3).forEach((m, i) => {
			const x = tx + i * (cw + gap), given = f.step && !side && i === f.give, on = live && i === f.card;
			monCard(m, X(x), Y(y + 22), cw * u, (th - 22) * u, u, !live && !given, on ? (f.idx < 3 ? '#ffffff' : C.outlineLight) : given ? C.attn : null);
			if (live) S.menuUi.push({ id: 'fact:' + i, x: X(x), y: Y(y + 22), w: cw * u, h: (th - 22) * u });
		});
	}
	const mon = swapTeam()[f.card];
	if (mon) readout(mon, f.step ? mine[f.give] : null, X(in0), Y(tall ? ty + 2 * th + 22 : ty + th + 14), inW * u, u, tall);
	const by = py + ph + (tall ? 18 : 20), back = f.step ? 'BACK' : f.done ? 'KEEP TEAM' : 'BACK', small = 150, gap = 14;
	const row = [{ id: 'fact:pick', label: mon ? `${f.step ? 'TAKE' : 'GIVE'} ${mon.name}` : '', color: 'blue', focused: f.idx < 3, w: pw - small - gap, x: px },
		{ id: 'fact:3', label: back, color: 'orange', focused: f.idx === 3, w: small, x: px + pw - small }];
	for (const b of row) {
		const box = { ...b, x: X(b.x), y: Y(by), w: b.w * u, h: 58 * u, size: 24, hovered: S.menuHover === b.id };
		S.menuUi.push(box); BC.button(sctx, box, u);
	}
}
export function drawFactoryScreen(W, H) {
	backdrop(W, H);
	if (factoryScreen.mode === 'swap') { drawSwap(W, H); return; }
	const { tall, u, X, Y } = frameOf(W, H), f = factoryScreen, between = f.mode === 'between';
	const px = 16, pw = tall ? 368 : 688, py = tall ? 20 : 16, ph = tall ? 462 : 326, in0 = px + 18, inW = pw - 36;
	BC.panel(sctx, X(px), Y(py), pw * u, ph * u, u, { outline: 'light', r: 14 });
	// what happened
	const head = between ? (f.symbol ? `YOU BEAT ${f.foeName}!` : 'BATTLE WON') : f.lost ? 'YOU LOST' : 'RUN OVER';
	const says = between && f.swapped ? `${f.swapped} joined your team` : f.symbol ? `You earned the ${f.symbol.toUpperCase()} SYMBOL` : between ? `Battle ${f.streak + 1} is next` : f.lost ? `${f.foeName} ended your run` : 'You stopped to rest';
	const head1 = f.foeName === Frontier.BRAINS.factory.name, left = head1 ? 52 : 0;   // (the Factory Head, beaten or not, with the symbol won)
	if (head1) drawBrain(sctx, 'factory', X(in0 + 20), Y(py + 66), 52 * u);
	if (f.symbol) medal(X(in0 + 37), Y(py + 57), 12 * u, f.symbol);
	BC.text(sctx, head, X(in0 + left), Y(py + 44), u, { size: 34, color: f.lost ? C.red : C.gold, maxW: ((tall ? inW : 330) - left) * u });
	BC.text(sctx, says, X(in0 + left), Y(py + 66), u, { size: 18, color: C.textSoft, maxW: ((tall ? inW : 330) - left) * u });
	// the numbers
	const sw = tall ? (inW - 16) / 3 : 98, sx = tall ? in0 : px + pw - 18 - (sw * 3 + 16), sy = py + (tall ? 80 : 16);
	stat('STREAK', String(f.streak), X(sx), Y(sy), sw * u, 58 * u, u);
	stat(f.newBest ? 'NEW BEST' : 'BEST', String(f.best), X(sx + sw + 8), Y(sy), sw * u, 58 * u, u, f.newBest ? C.gold : null);
	stat(`BP (+${f.bp})`, String(Frontier.getBP()), X(sx + 2 * (sw + 8)), Y(sy), sw * u, 58 * u, u, C.money);
	// the two teams
	const mine = frontier.runParty || [], ty = py + (tall ? 152 : 92), th = tall ? 122 : 160, tw = tall ? inW : (inW - 20) / 2;
	team('YOUR RENTALS', mine, X(in0), Y(ty), tw * u, th * u, u, false);
	team(f.lost ? 'LOST TO' : 'YOU BEAT', f.foes, X(tall ? in0 : in0 + tw + 20), Y(tall ? ty + th + 10 : ty), tw * u, th * u, u, !f.lost);
	// the road to the Factory Head
	const by = tall ? ty + 2 * th + 20 : ty + th + 14, brain = Frontier.BRAINS.factory, ahead = brainAhead(f.streak);
	if (ahead) {
		const from = ahead.at === 21 ? 7 : 0, togo = ahead.at - 1 - f.streak;
		const line = !between ? (togo ? `${togo} ${togo === 1 ? 'win' : 'wins'} short of ${brain.title} ${brain.name}` : `${brain.title} ${brain.name} keeps the ${ahead.tier.toUpperCase()} SYMBOL`)
			: togo ? `${brain.title} ${brain.name} in ${togo} more ${togo === 1 ? 'win' : 'wins'}` : `${brain.title} ${brain.name} is next: a team 8 levels higher`;
		BC.text(sctx, line, X(in0), Y(by + 14), u, { size: 18, maxW: (inW - 86) * u, color: between && !togo ? C.attn : C.text });
		BC.bar(sctx, X(in0), Y(by + 24), (inW - 86) * u, 14 * u, (f.streak - from) / (ahead.at - 1 - from), u, { color: C.gold });
		drawBrain(sctx, 'factory', X(in0 + inW - 58), Y(by + 40), 42 * u);
		medal(X(in0 + inW - 19), Y(by + 20), 19 * u, ahead.tier);
	} else BC.text(sctx, `Both of ${brain.name}’s symbols are won. How far can this team go?`, X(in0), Y(by + 24), u, { size: 18, maxW: inW * u });
	// the buttons
	const bs = buttons(), bh = 58, gap = 14, full = pw;
	let bx = px, yy = py + ph + 22;
	const small = tall ? (full - gap * (bs.length - 2)) / (bs.length - 1) : 150;
	bs.forEach((b, i) => {
		const w = b.wide ? (tall ? full : full - (small + gap) * (bs.length - 1)) : small;
		const box = { id: 'fact:' + i, x: X(bx), y: Y(yy), w: w * u, h: bh * u, label: b.label, sub: b.sub, color: b.color, focused: f.idx === i, size: 24 };
		box.hovered = S.menuHover === box.id;
		S.menuUi.push(box);
		BC.button(sctx, box, u);
		if (tall && b.wide) yy += bh + gap; else bx += w + gap;
	});
}

/** The standalone game's frame, instead of the world: its own screen, or the felt behind the shop, a message or a
 *  battle whose sprites are still coming. */
export function drawFactoryFrame(W, H) {
	if (battle.active || pvp.blocking || factorySpec.blocking) return;          // (each paints the whole canvas itself)
	if (!battle.blocking && factoryScreen.open) return;                          // (so does drawFactoryScreen)
	if (bpShopMenu.open || dialog.blocking || evolution.blocking) { backdrop(W, H); return; }
	drawFactoryWait(W, H);
}
// Nothing is up and nothing is coming (a battle that failed to start): never leave the player on the waiting picture.
let idleSince = 0, booted = false;
export function factoryIdleCheck(now) {
	if (!booted || battle.blocking || dialog.blocking || pvp.blocking || factorySpec.blocking || evolution.blocking || canvasMenuOpen()) { idleSince = 0; return; }
	if (!idleSince) { idleSince = now; return; }
	if (now - idleSince < 2500) return;
	idleSince = 0;
	if (frontier.active) endFacility(); else openFactoryEnd(0, false);
}

// ---------- boot ----------
/** The page becomes the Battle Factory: its title, no walking buttons or hints (index.html body.factory-game), and the
 *  waiting picture on the canvas from the first moment. Returns the function that stops it (the frame loop takes over). */
export function beginFactory() {
	document.title = 'Battle Factory — Magepunk';
	document.body.classList.add('factory-game');
	const hints = document.getElementById('keyhints'); if (hints) hints.textContent = '';
	BC.loadFont();
	let on = true;
	const paint = () => { if (!on) return; syncSceneTall(); drawFactoryWait(screen.width, screen.height); requestAnimationFrame(paint); };
	paint();
	return () => { on = false; booted = true; };
}
