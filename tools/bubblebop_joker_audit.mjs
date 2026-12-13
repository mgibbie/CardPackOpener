// bubblebop_joker_audit.mjs — DOES EVERY JOKER STILL DO EVERYTHING IN BUBBLEBOP? (owner, 2026-12-12: "make sure all the jokers work
// correctly in Bubblebop. The OG 150 and all the ones from mods. We need to verify that no part of their effects are failing.")
//
// Bubblebop does not re-implement a joker: a chain is Micatro's own play (the chain the played hand, its ring the cards held), a
// Bomb Micatro's own discard. So a joker can only lose a part of what it does where the board changes what Micatro sees (the
// draw pile, drawing, the hand at the end of a round, hand size, ...). This finds those parts by COVERAGE:
//   every call of a joker's calculate (Card.calculate_joker) and dollar bonus is recorded by its situation (the context's flags
//   and the card area it names) and whether the joker DID something there: an effect returned, its own numbers changed, money,
//   cards or hand levels changed, or an event queued. Each joker is held through runs of Micatro (its fuzz bot) and runs of
//   Bubblebop (its bot) on the same seeds; a situation where it acts in Micatro but never in Bubblebop is reported.
// A report is a lead, not a verdict: a situation may be one the board rules out on purpose (the plan's glossary), or one the
// Bubblebop runs did not happen to reach. Each is read and settled by hand (Plans/BUBBLEBOP_JOKER_AUDIT.md).
//   node tools/bubblebop_joker_audit.mjs --set=vanilla|family|others [--part=1/4] [--runs=2] [--rounds=6] [--only=j_a,j_b] [--out=file.json]
//   (--out: each joker's result is added to <out>.jsonl as soon as it is done, and a joker already there is skipped: a run that is
//   stopped carries on where it was when started again; the summary is written to <out> at the end)
import * as E from '../bubblebop/js/solo.js';
import * as Eng from '../bubblebop/js/engine.js';
import '../bubblebop/js/modsource.js';
import { G as MG, P_CENTERS, Card, E_MANAGER, add_joker } from '../micatro/js/engine/core.js';
import { newRun, act, STATES, get_poker_hand_info } from '../micatro/js/engine/run.js';
import { ENGINE_CONTENT_REV } from '../micatro/js/mods/pins.js';
import { step, nodeHook } from '../overworld/tests/bubblebop_lib.mjs';
import fs from 'node:fs';

const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const SET = arg('set', 'vanilla'), RUNS = +arg('runs', 2), ROUNDS = +arg('rounds', 6), ONLY = arg('only', ''), OUT = arg('out', '');
const [PART, PARTS] = arg('part', '1/1').split('/').map(Number);
const FAMILY = ['pokermon', 'nacho', 'pokermonplus'];
const OTHERS = ['riskofjesters', 'sylviesilly', 'milatro', 'mikas', 'olympus', 'inscrybed', 'tagteam', 'smirkeo', 'altavista', 'autumnmood'];
const MODS = SET === 'family' ? FAMILY : SET === 'others' ? OTHERS : [];
if (MODS.length) await E.loadMods(MODS);
const ALL_MODS = MODS.length ? [...new Set(MODS.flatMap((id) => [...(E.modList().find((m) => m.id === id) || { requires: [] }).requires, id]))] : [];

// ---------------------------------------------------------------- the jokers
let keys = SET === 'vanilla' ? Object.keys(P_CENTERS).filter((k) => P_CENTERS[k].set === 'Joker' && !P_CENTERS[k].mod) : MODS.flatMap((id) => Eng.modCards(id)).filter((k) => P_CENTERS[k].set === 'Joker');
if (ONLY) keys = ONLY.split(',').filter((k) => { if (P_CENTERS[k]) return true; console.error('no such joker: ' + k); return false; });
keys = keys.filter((k, i) => i % PARTS === PART - 1);

// ---------------------------------------------------------------- the recorder
let target = null, eng = '', rec = null;
const areaName = (a) => { const G = Eng._G(); if (!a) return ''; for (const n of ['play', 'hand', 'jokers', 'deck', 'discard', 'consumeables']) if (a === G[n]) return n; if (G.scry_view && a === G.scry_view) return 'scry'; return a.config && a.config.type ? String(a.config.type) : 'other'; };
const sigOf = (ctx) => { const f = Object.keys(ctx).filter((k) => ctx[k] === true && k !== 'blueprint' && k !== 'retrigger_joker_check').sort(); return f.join('+') + (ctx.cardarea ? '@' + areaName(ctx.cardarea) : '') || '(none)'; };
const safe = (o) => { try { return JSON.stringify(o, (k, v) => (v && typeof v === 'object' && (v.area || v.config && v.ability) ? '[card]' : v)); } catch (e) { return ''; } };
const world = () => { const G = Eng._G(); return [G.GAME.dollars, G.consumeables.cards.length, G.jokers.cards.length, G.playing_cards.length, G.hand.config.card_limit, Object.values(G.GAME.hands).reduce((t, h) => t + (h.level || 0), 0), G.GAME.round_resets.hands, G.GAME.round_resets.discards, G.playing_cards.map((c) => (c.ability && c.ability.name) + (c.edition ? 'e' : '') + (c.seal || '')).join()].join('|'); };
function note(sig, acted) { const m = rec[eng]; const e = m[sig] || (m[sig] = [0, 0]); e[0]++; if (acted) e[1]++; }
function wrap(name) {
	const f = Card.prototype[name]; if (!f) return;
	Card.prototype[name] = function (...args) {
		if (this !== target || !rec) return f.apply(this, args);
		const ctx = args[0] || {}, a0 = safe(this.ability), w0 = world(), q0 = E_MANAGER.queue.length;
		const r = f.apply(this, args);
		const ret = r && (typeof r !== 'object' || Object.keys(r).length > 0) && !(typeof r === 'number' && r === 0);
		const acted = !!ret || safe(this.ability) !== a0 || world() !== w0 || E_MANAGER.queue.length > q0;
		note(name === 'calculate_joker' ? sigOf(ctx) : name, acted);
		return r;
	};
}
wrap('calculate_joker'); wrap('calculate_dollar_bonus');

// ---------------------------------------------------------------- Micatro's bot (micatro/tests/fuzz_runs_test.mjs, no Pages)
function botRng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function bestHand() {
	const G = MG, cards = G.hand.cards; let best = null, bestScore = -1;
	for (let mask = 1; mask < (1 << cards.length); mask++) {
		let bits = 0; for (let m = mask; m; m &= m - 1) bits++; if (bits > 5) continue;
		const sel = cards.filter((_, i) => mask & (1 << i)), info = get_poker_hand_info(sel); if (info.text === 'NULL') continue;
		const h = G.GAME.hands[info.text], sc = (h.chips + info.scoring_hand.reduce((a, c) => a + c.get_chip_bonus(), 0)) * h.mult - bits * 0.01;
		if (sc > bestScore) { bestScore = sc; best = sel; }
	}
	return (best || cards.slice(0, 1)).map((c) => c.sort_id);
}
function micAction(r) {
	const G = MG, S = G.STATE;
	if (S === STATES.BLIND_SELECT) return G.GAME.blind_on_deck !== 'Boss' && r() < 0.15 ? { type: 'skip_blind' } : { type: 'select_blind' };
	if (S === STATES.PAGES) return { type: 'pick_page', index: 0 };
	if (S === STATES.SELECTING_HAND) {
		if (G.consumeables.cards.length && r() < 0.3) {
			const c = G.consumeables.cards[Math.floor(r() * G.consumeables.cards.length)], n = (c.ability.consumeable && c.ability.consumeable.max_highlighted) || 0;
			const targets = G.hand.cards.slice().sort(() => r() - 0.5).slice(0, n).map((x) => x.sort_id);
			const jt = MODS.length && G.jokers.cards.length && r() < 0.5 ? [G.jokers.cards[Math.floor(r() * G.jokers.cards.length)].sort_id] : [];
			return c.can_use_consumeable() ? { type: 'use', id: c.sort_id, targets, ...(MODS.length ? { joker_targets: jt } : {}) } : { type: 'sell', id: c.sort_id };
		}
		const ids = r() < 0.8 ? bestHand() : G.hand.cards.slice().sort(() => r() - 0.5).slice(0, 1 + Math.floor(r() * 5)).map((c) => c.sort_id);
		if (G.GAME.current_round.discards_left > 0 && r() < 0.35) { const keep = new Set(ids), toss = G.hand.cards.filter((c) => !keep.has(c.sort_id)).slice(0, 5).map((c) => c.sort_id); if (toss.length) return [{ type: 'highlight', ids: toss }, { type: 'discard' }]; }
		return [{ type: 'highlight', ids }, { type: 'play' }];
	}
	if (S === STATES.ROUND_EVAL) return { type: 'cash_out' };
	if (S === STATES.SHOP) {
		const forSale = [...G.shop_jokers.cards, ...G.shop_vouchers.cards, ...G.shop_booster.cards].filter((c) => c.cost <= G.GAME.dollars - G.GAME.bankrupt_at && !(c.ability.set === 'Joker' && G.jokers.cards.length >= G.jokers.config.card_limit - 1));
		if (forSale.length && r() < 0.6) return { type: 'buy', id: forSale[Math.floor(r() * forSale.length)].sort_id };
		if (G.jokers.cards.length > 1 && r() < 0.08) { const o = G.jokers.cards.find((j) => j !== target); if (o) return { type: 'sell', id: o.sort_id }; }
		if (r() < 0.15) return { type: 'reroll_shop' };
		return { type: 'next_round' };
	}
	if ([STATES.TAROT_PACK, STATES.PLANET_PACK, STATES.SPECTRAL_PACK, STATES.STANDARD_PACK, STATES.BUFFOON_PACK, STATES.MOD_PACK, STATES.MOD_PACK_HAND].includes(S)) {
		if (r() < 0.1 || !G.pack_cards.cards.length) return { type: 'skip_booster' };
		const c = G.pack_cards.cards[Math.floor(r() * G.pack_cards.cards.length)], n = (c.ability.consumeable && c.ability.consumeable.max_highlighted) || 0;
		return { type: 'use', id: c.sort_id, targets: G.hand.cards.slice().sort(() => r() - 0.5).slice(0, n).map((x) => x.sort_id) };
	}
	return null;
}
function micRun(key, k) {
	const r = botRng(k * 7919 + key.length * 31 + 13);
	newRun({ seed: 'AUD' + k + key.slice(-6), back: 'b_red', stake: 1, mods: ALL_MODS, engineRev: ENGINE_CONTENT_REV });
	MG.GAME.pages_on = false;
	target = add_joker(key); E_MANAGER.flush();
	for (let s = 0; s < 900 && !MG.GAME.over && MG.GAME.round <= ROUNDS; s++) {
		// (assisted, as the fuzz bot's odd runs: the last hand of a blind is not lost, and the shop is funded)
		if (MG.STATE === STATES.SELECTING_HAND && MG.GAME.current_round.hands_left === 1 && MG.GAME.chips < MG.GAME.blind.chips) MG.GAME.chips = MG.GAME.blind.chips - 1;
		if (MG.STATE === STATES.SHOP && MG.GAME.dollars < 15) MG.GAME.dollars += 15;
		const a = micAction(r); if (!a) break;
		let any = false; for (const x of Array.isArray(a) ? a : [a]) { const res = act(x); if (res && res.ok !== false) any = true; else break; }
		if (!any && MG.STATE === STATES.SHOP) act({ type: 'next_round' });
	}
}
// ---------------------------------------------------------------- Bubblebop's bot (the suites' bot, with the shop, packs and cards used)
function bbRun(key, k) {
	const r = botRng(k * 7919 + key.length * 31 + 13);
	const S = E.create('AUD' + k + key.slice(-6).replace(/[^A-Za-z0-9]/g, ''), undefined, { pages: false, mods: ALL_MODS }), H = nodeHook(E, S), G = () => Eng._G();
	target = add_joker(key); E_MANAGER.flush();
	for (let s = 0; s < 1500 && S.phase !== 'lost' && S.phase !== 'won' && G().GAME.round <= ROUNDS; s++) {
		const v = E.view(S);
		if (S.phase === 'blind') { E.act(S, G().GAME.blind_on_deck !== 'Boss' && r() < 0.15 ? { t: 'pass' } : { t: 'blind' }); continue; }
		if (S.phase === 'pages') { E.act(S, { t: 'page', i: 0 }); continue; }
		if (S.phase === 'play') {
			if (G().GAME.current_round.hands_left === 1 && G().GAME.chips < G().GAME.blind.chips) G().GAME.chips = G().GAME.blind.chips - 1;
			if (v.cards.length && r() < 0.3) { const i = Math.floor(r() * v.cards.length), c = v.cards[i]; if (!E.act(S, { t: 'use', i, ...(c.pick ? { cells: [[1, 1], [2, 2], [3, 3]].slice(0, Math.max(c.pick.min, 1)) } : {}), ...(MODS.length && v.jokers.length && r() < 0.5 ? { joker: Math.floor(r() * v.jokers.length) } : {}) }).ok) E.act(S, { t: 'sellc', i }); continue; }
			if (r() < 0.12 && (v.items || []).some((x) => x.id === 'magnet' && x.left > 0)) { E.act(S, { t: 'magnet', a: [Math.floor(r() * 6), Math.floor(r() * 6)], b: [Math.floor(r() * 6) + 1, Math.floor(r() * 6) + 1] }); }
			if (G().GAME.current_round.discards_left > 0 && r() < 0.3) { E.act(S, { t: 'bomb', at: [1 + Math.floor(r() * 5), 1 + Math.floor(r() * 5)] }); continue; }
			// (chains of every length, as Micatro's bot plays hands of every size: the best path, cut short at times)
			let path = null; step({ S, view: H.view, act: (a) => { path = a.path; } }, 'best');
			if (path && r() < 0.4) path = path.slice(0, 1 + Math.floor(r() * path.length));
			if (!path || !E.act(S, { t: 'pop', path }).ok) step(H, 'best');
			continue;
		}
		if (S.phase === 'eval') { E.act(S, { t: 'cash' }); continue; }
		if (S.phase === 'pack') { const pc = (v.pack && v.pack.cards) || []; let took = false; if (r() > 0.1) for (let j = 0; j < pc.length && !took; j++) took = E.act(S, { t: 'take', i: j, ...(pc[j].pick ? { cells: [[1, 0], [3, 0], [5, 0]].slice(0, Math.max(pc[j].pick.min, 1)) } : {}) }).ok; if (!took) E.act(S, { t: 'skip' }); continue; }
		if (S.phase === 'shop') {
			if (G().GAME.dollars < 15) G().GAME.dollars += 15;
			const opts = [];
			(v.shopJokers || []).forEach((c, i) => { if (c.cost <= v.dollars && v.jokers.length < v.jokerSlots - 1) opts.push({ t: 'joker', i }); });
			(v.vouchers || []).forEach((c, i) => { if (c.cost <= v.dollars) opts.push({ t: 'voucher', i }); });
			(v.packs || []).forEach((c, i) => { if (c.cost <= v.dollars) opts.push({ t: 'pack', i }); });
			if (opts.length && r() < 0.6) { E.act(S, opts[Math.floor(r() * opts.length)]); continue; }
			if (v.jokers.length > 1 && r() < 0.08) { const i = G().jokers.cards.findIndex((j) => j !== target); if (i >= 0) { E.act(S, { t: 'sell', i }); continue; } }
			if (r() < 0.15 && E.act(S, { t: 'reroll' }).ok) continue;
			E.act(S, { t: 'next' }); continue;
		}
		break;
	}
}

// ---------------------------------------------------------------- the audit
const report = {}, t0 = Date.now();
const LOG = OUT ? OUT + 'l' : '';
if (LOG && fs.existsSync(LOG)) for (const line of fs.readFileSync(LOG, 'utf8').split('\n')) { try { const o = JSON.parse(line); if (o && o.key) report[o.key] = o.r; } catch (e) { /* a line cut short */ } }
let n = 0;
for (const key of keys) {
	if (report[key]) { n++; continue; }
	rec = { mic: {}, bb: {} };
	for (let k = 0; k < RUNS; k++) {
		try { eng = 'mic'; micRun(key, k); } catch (e) { rec.mic['(threw)'] = [1, 0]; rec.micErr = String(e && e.message).slice(0, 160); }
		try { eng = 'bb'; bbRun(key, k); } catch (e) { rec.bb['(threw)'] = [1, 0]; rec.bbErr = String(e && e.message).slice(0, 160); }
	}
	target = null;
	const lost = Object.entries(rec.mic).filter(([s, [, acted]]) => acted > 0 && !(rec.bb[s] && rec.bb[s][1] > 0)).map(([s, [c, a]]) => ({ sig: s, mic: a + '/' + c, bb: rec.bb[s] ? rec.bb[s][1] + '/' + rec.bb[s][0] : '0/0' }));
	report[key] = { name: P_CENTERS[key].name, lost, mic: rec.mic, bb: rec.bb, ...(rec.micErr ? { micErr: rec.micErr } : {}), ...(rec.bbErr ? { bbErr: rec.bbErr } : {}) };
	if (LOG) fs.appendFileSync(LOG, JSON.stringify({ key, r: report[key] }) + '\n');
	rec = null;
	if (++n % 25 === 0) console.error(`${n}/${keys.length} (${((Date.now() - t0) / 1000) | 0}s)`);
}
const flagged = Object.entries(report).filter(([k]) => keys.includes(k)).filter(([, r]) => r.lost.length || r.bbErr);
console.log(`${keys.length} jokers (${SET}${PARTS > 1 ? ', part ' + PART + '/' + PARTS : ''}), ${RUNS} runs of ${ROUNDS} rounds each in Micatro and in Bubblebop: ${flagged.length} with a situation that acts in Micatro and never in Bubblebop`);
for (const [k, r] of flagged) console.log(`  ${k} (${r.name}): ${r.lost.map((x) => `${x.sig} [mic ${x.mic}, bb ${x.bb}]`).join('; ')}${r.bbErr ? ' THREW in Bubblebop: ' + r.bbErr : ''}`);
if (OUT) fs.writeFileSync(OUT, JSON.stringify(report, null, 1));
