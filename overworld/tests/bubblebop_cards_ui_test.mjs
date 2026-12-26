// bubblebop_cards_ui_test.mjs — BUBBLEBOP'S CARDS ON MICATRO'S TABLE: planets and booster packs from Micatro's shop scene;
// the card slots (a tap: Use or Sell); tarots used on bubbles picked on the board (the board asks for them where the hand
// would be, Use and Cancel in its row); an Arcana pack's row of 7 bubbles under Micatro's pack screen; spectrals. With
// the mouse, by touch, and with the keyboard (Micatro's reticle on the card slots: confirm picks a card, confirm again
// uses it; the board's cursor then picks its bubbles).
//   node overworld/tests/bubblebop_cards_ui_test.mjs
import { counter, sleep, waitFor, guestServer, launch, openGame, PORTRAIT } from './solo_game_lib.mjs';
import * as E from '../../bubblebop/js/solo.js';
import { step } from './bubblebop_lib.mjs';
import { G, idle, tapCell, press, tapCard, area, walk, reticleTo } from './bubblebop_ui_lib.mjs';

const PORT = 9872;
const T = counter(), A = T.A;
const openBB = (b, p, id, q, o = {}) => openGame(b, p, id, q, { ...o, storage: { magepunk_bubblebop_mods_v1: JSON.stringify({ pages: false, mods: [], off: {} }), micatro_sfx: '0', ...(o.storage || {}) } });
const server = await guestServer(PORT);
const browser = await launch();
const btn = (t, sel) => (t.vp.hasTouch ? press(t, sel) : t.click(sel));

try {
	// ================= Buy & Use (owner, 2026-12-26: "It only bought it"): the planet is used at once, with each control,
	// with room for it and with both card slots full (rules 20). A run begun under rules 19 buys it, then uses it.
	const { act: _a, ...Old } = await import('../../bubblebop/js/engine.js');
	Old.newGame('pl-0', 19); { const H = { S: { get phase() { return Old.view().phase; } }, view: () => ({ ...Old.view(), handLevels: Old.view().levels }), act: (x) => _a(x) }; for (let i = 0; i < 40 && step(H, 'best') !== 'shop'; i++) { /* the Small Blind */ } }
	const kept19 = JSON.stringify({ v: 1, ts: 1, run: { v: 1, rev: 19, seed: 'pl-0', acts: Old._R().acts } });
	for (const [how, kind] of [['mouse', ''], ['touch', ''], ['key', ''], ['pad', ''], ['mouse', 'full'], ['touch', 'full'], ['key', 'full'], ['pad', 'full'], ['mouse', 'rules 19']]) {
		const tag = { mouse: 'mouse', touch: 'touch (a phone)', key: 'keyboard', pad: 'controller' }[how] + ': Buy & Use' + (kind === 'full' ? ' with the card slots full' : kind ? ' in a run of ' + kind : ''), was = kind === 'full' ? 2 : 0;
		const t = await openBB(browser, PORT, 'bubblebop', '?seed=pl-0', { pad: how === 'pad', vp: how === 'touch' ? PORTRAIT : undefined, storage: kind === 'rules 19' ? { magepunk_bubblebop_v1: kept19 } : {} });
		await t.ready(); await t.click(kind === 'rules 19' ? '.b-continue' : '.b-new');
		for (let i = 0; i < 30 && (await G(t, step, 'best')) !== 'shop'; i++) { /* the Small Blind */ }
		if (was) await t.ev(async () => { const Eng = await import('/bubblebop/js/engine.js'), g = window.__bubblebop; for (let n = 0; n < 60 && g.view().cards.length < 2; n++) { Eng._G().GAME.dollars = 99; const i = g.view().shopJokers.findIndex((j) => j.set === 'Planet'); g.act(i >= 0 ? { t: 'joker', i } : { t: 'reroll' }); } });
		await t.ev(async () => { const Eng = await import('/bubblebop/js/engine.js'), g = window.__bubblebop; for (let n = 0; n < 30 && !g.view().shopJokers.some((j) => j.set === 'Planet'); n++) { Eng._G().GAME.dollars = 99; g.act({ t: 'reroll' }); } Eng._G().GAME.dollars = 99; g.refresh(); });
		await idle(t);
		const v0 = await G(t, (g) => g.view()), i = v0.shopJokers.findIndex((j) => j.set === 'Planet'), planet = v0.shopJokers[i], id = (await area(t, 'shop_jokers'))[i];
		const hand = Object.keys(v0.handLevels).find((h) => planet.text.includes('Level up ' + h + ' '));
		if (how === 'key' || how === 'pad') { await reticleTo(t, how, new Function('f', `return f.card === ${id};`)); await t.press('secondary', how); } else { await tapCard(t, id); await btn(t, '.card-btns .buyuse'); }
		await idle(t);
		const v = await G(t, (g) => g.view()), left = (await area(t, 'consumeables')).length;
		A(v.rev === (kind === 'rules 19' ? 19 : E.RULES_REV) && v0.cards.length === was && v.dollars < v0.dollars && v.cards.length === was && left === was && v.handLevels[hand].level === v0.handLevels[hand].level + 1, `${tag}: ${planet.name} is bought and used: ${hand} goes up a level, and ${was ? 'the 2 cards in your slots stay' : 'no card is left in your slots'}`, { dollars: [v0.dollars, v.dollars], cards: v.cards.map((c) => c.key), left, level: v.handLevels[hand].level });
		if (how === 'mouse' && !kind) {
			// (a card used on bubbles is not bought by it: the table says why)
			await t.ev(async () => { const Eng = await import('/bubblebop/js/engine.js'), g = window.__bubblebop; for (let n = 0; n < 40 && !g.view().shopJokers.some((j) => j.pick); n++) { Eng._G().GAME.dollars = 99; g.act({ t: 'reroll' }); } Eng._G().GAME.dollars = 99; g.refresh(); });
			await idle(t);
			const w0 = await G(t, (g) => g.view()), k = w0.shopJokers.findIndex((j) => j.pick);
			await tapCard(t, (await area(t, 'shop_jokers'))[k]); await btn(t, '.card-btns .buyuse');
			const said = await waitFor(() => t.ev(() => /used on bubbles: buy it/.test(document.body.textContent)), 1500); await idle(t);
			const w = await G(t, (g) => g.view());
			A(k >= 0 && said && w.dollars === w0.dollars && w.cards.length === 0 && w.shopJokers.length === w0.shopJokers.length, `${tag}: ${w0.shopJokers[k] && w0.shopJokers[k].name} is used on bubbles: it is not bought, and the table says so`, [k, said, w0.dollars, w.dollars]);
		}
		A(t.errors.length === 0, `${tag}: no errors on the page`, t.errors);
		await t.close();
	}

	// ================= planets and booster packs (mouse, touch) =================
	for (const how of ['mouse', 'touch']) {
		const tag = { mouse: 'mouse', touch: 'touch (a phone)' }[how] + ': planets and packs';
		const t = await openBB(browser, PORT, 'bubblebop', '?seed=pl-0', { vp: how === 'touch' ? PORTRAIT : undefined });
		await t.ready(); await t.click('.b-new');
		for (let i = 0; i < 30 && (await G(t, step, 'best')) !== 'shop'; i++) { /* the Small Blind */ }
		await t.ev(async () => { const Eng = await import('/bubblebop/js/engine.js'), g = window.__bubblebop; for (let n = 0; n < 30 && !g.view().shopJokers.some((j) => j.set === 'Planet'); n++) { Eng._G().GAME.dollars = 99; g.act({ t: 'reroll' }); } Eng._G().GAME.dollars = 99; g.refresh(); });
		await idle(t);
		let v = await G(t, (g) => g.view());
		const pi = v.shopJokers.findIndex((j) => j.set === 'Planet'), planet = v.shopJokers[pi], pid = (await area(t, 'shop_jokers'))[pi];
		A(pi >= 0 && (await area(t, 'shop_booster')).length === 2, `${tag}: Micatro's shop shelf holds a planet (${planet && planet.name}) and 2 booster packs`);
		await tapCard(t, pid);
		A(await waitFor(() => t.ev(() => !!document.querySelector('.card-btns .buy') && !!document.querySelector('.card-btns .buyuse')), 1500), `${tag}: a tap on the planet shows Buy, and Buy & Use`);
		await btn(t, '.card-btns .buy'); await idle(t);
		v = await G(t, (g) => g.view());
		A(v.cards.length === 1 && v.cards[0].key === planet.key && (await area(t, 'consumeables')).length === 1, `${tag}: Buy: the planet flies to your card slots`);
		const hand = Object.keys(v.handLevels).find((h) => planet.text.includes('Level up ' + h + ' ')), l0 = v.handLevels[hand].level;
		await tapCard(t, (await area(t, 'consumeables'))[0]);
		A(await t.ev(() => !!document.querySelector('.card-btns .use') && !!document.querySelector('.card-btns .sell')), `${tag}: a tap on it in the slots shows Use and Sell`);
		await btn(t, '.card-btns .use'); await idle(t);
		v = await G(t, (g) => g.view());
		A(v.cards.length === 0 && v.handLevels[hand].level === l0 + 1, `${tag}: Use levels ${hand} up`, v.handLevels[hand]);
		// a pack: opened from the shelf, a card taken
		const packs = await area(t, 'shop_booster');
		await tapCard(t, packs[0]);
		await btn(t, '.card-btns .buy'); await idle(t);
		v = await G(t, (g) => g.view());
		A(v.phase === 'pack' && await waitFor(() => t.ev(() => !!document.querySelector('.pack-head .b-skip-pack') && /Choose/.test(document.querySelector('.pack-head').textContent)), 3000) && (await area(t, 'pack_cards')).length === v.pack.cards.length, `${tag}: Open: Micatro's pack screen, its ${v.pack.cards.length} cards dealt, "Choose" and Skip`);
		const lv0 = JSON.stringify(v.handLevels), j0 = v.jokers.length, set0 = v.pack.cards[0].set;
		await tapCard(t, (await area(t, 'pack_cards'))[0]);
		await btn(t, '.card-btns .buy'); await idle(t);
		v = await G(t, (g) => g.view());
		A(set0 === 'Joker' ? v.jokers.length === j0 + 1 : JSON.stringify(v.handLevels) !== lv0 || v.cards.length > 0 || v.phase !== 'pack', `${tag}: the card picked is taken (${set0})`);
		if (v.phase === 'pack') { await btn(t, '.b-skip-pack'); await idle(t); v = await G(t, (g) => g.view()); }
		A(v.phase === 'shop' && (await area(t, 'shop_booster')).length === 1 && await waitFor(() => t.has('.shop-panel .b-next'), 3000), `${tag}: back in the shop, one pack left on its shelf`);
		await tapCard(t, (await area(t, 'shop_booster'))[0]); await btn(t, '.card-btns .buy'); await idle(t);
		await waitFor(() => t.has('.b-skip-pack'), 3000); await btn(t, '.b-skip-pack'); await idle(t);
		v = await G(t, (g) => g.view());
		A(v.phase === 'shop' && v.packs.length === 0, `${tag}: the second pack is opened and skipped`);
		A(t.errors.length === 0, `${tag}: no page errors`, t.errors.slice(0, 3));
		await t.close();
	}

	// ================= tarots: bubbles picked for a card (mouse, touch, keys) =================
	let arc = null;
	for (let k = 0; k < 60 && !arc; k++) {
		const S = E.create('ta-' + k), H = { E, S, view: () => E.view(S), act: (a) => E.act(S, a) };
		for (let i = 0; i < 40 && step(H, 'best') !== 'shop'; i++) { /* the Small Blind */ }
		const pi = E.view(S).packs.findIndex((x) => /Arcana/.test(x.name)); if (pi < 0) continue;
		const Eng = await import('../../bubblebop/js/engine.js'); Eng._G().GAME.dollars = 99;
		if (!E.act(S, { t: 'pack', i: pi }).ok) continue;
		const ti = E.view(S).pack.cards.findIndex((c) => c.pick && c.pick.max >= 2 && c.key !== 'c_death' && c.key !== 'c_hanged_man' && c.key !== 'c_strength');
		if (ti >= 0) arc = { seed: 'ta-' + k, pi, ti, card: E.view(S).pack.cards[ti] };
	}
	A(!!arc, 'a seed whose first shop sells an Arcana pack with a tarot that changes cards', arc);
	for (const how of ['mouse', 'touch', 'key']) {
		const tag = { mouse: 'mouse', touch: 'touch (a phone)', key: 'keyboard only' }[how] + ': tarots';
		const t = await openBB(browser, PORT, 'bubblebop', '?seed=' + arc.seed, { vp: how === 'touch' ? PORTRAIT : undefined });
		await t.ready(); await t.click('.b-new');
		await G(t, (g) => { g.act({ t: 'blind' }); }); await idle(t);
		await t.ev(async () => { const C = await import('/micatro/js/engine/core.js'), Eng = await import('/bubblebop/js/engine.js'), g = Eng._G(); for (const k of ['c_magician', 'c_death']) { const c = C.create_card('Tarot', g.consumeables, null, null, null, null, k); c.add_to_deck(); g.consumeables.emplace(c); } C.E_MANAGER.flush(); window.__bubblebop.refresh(); });
		await idle(t);
		const take = async (c) => { if (how === 'key') { await walk(t, how, c); await t.press('confirm', how); } else await tapCell(t, c); };
		const pk = () => G(t, (g) => ({ picks: g.table.picks, card: g.table.cardPick, tool: g.table.tool }));
		const slots = await area(t, 'consumeables');
		/** Use card `id` of the slots: a tap and Use; or the keys: PREV to the reticle, to the card, confirm, confirm. */
		const use = async (id) => {
			if (how === 'key') { if (!(await G(t, (g) => g.table.padMode))) await t.press('prev', how); await reticleTo(t, how, new Function('f', `return f.card === ${id};`)); await t.press('confirm', how); await sleep(150); await t.press('confirm', how); }
			else { await tapCard(t, id); await btn(t, '.card-btns .use'); }
			await sleep(200);
		};
		A(await t.ev((id) => { const s = window.__bubblebop.table.board.data.get(id); return !!s && /picked bubbles? to Lucky/.test(s.desc.lines.join(' ')); }, slots[0]), `${tag}: The Magician says what it does in the board's words (picked bubbles become Lucky)`);
		await use(slots[0]);
		let p = await pk();
		A(p.tool === 'card' && p.card.name === 'The Magician' && p.card.max === 2 && await t.ev(() => /The Magician: pick 1 to 2 bubbles/.test(document.querySelector('.bb-say').textContent) && document.querySelector('.b-usepick').disabled && !!document.querySelector('.b-cancelpick') && !document.querySelector('.b-pop') && !document.querySelector('.card-btns')), `${tag}: Use: the board asks for 1 to 2 bubbles; its row is Use (waiting) and Cancel`, p);
		await take([1, 1]); await take([5, 4]);
		p = await pk();
		A(JSON.stringify(p.picks) === '[[1,1],[5,4]]' && await t.ev(() => { const a = document.querySelector('.bb-cell[data-x="1"][data-y="1"]'), b = document.querySelector('.bb-cell[data-x="5"][data-y="4"]'); return a.classList.contains('is-pick') && a.dataset.pick === '1' && b.dataset.pick === '2' && !document.querySelector('.b-usepick').disabled && /2 picked/.test(document.querySelector('.bb-picked').textContent); }), `${tag}: two bubbles that do not touch are picked, numbered in the order picked; Use is ready`, p.picks);
		await take([3, 6]);
		A((await pk()).picks.length === 2, `${tag}: a third is not taken (The Magician takes 2 at the most)`);
		await take([5, 4]); await take([6, 0]);
		A(JSON.stringify((await pk()).picks) === '[[1,1],[6,0]]', `${tag}: picking a picked bubble again lets it go; another takes its place`);
		if (how === 'key') await t.press('secondary', how); else await btn(t, '.b-usepick');
		await idle(t);
		let v = await G(t, (g) => g.view());
		A(v.board[1][1].enh === 'Lucky Card' && v.board[6][0].enh === 'Lucky Card' && !v.board[5][4].enh && v.cards.length === 1 && (await pk()).tool === '' && await t.ev(() => document.querySelector('.bb-cell[data-x="1"][data-y="1"]').dataset.enh === 'Lucky Card' && !!document.querySelector('.b-pop') && !document.querySelector('.b-usepick')), `${tag}: Use makes those two bubbles Lucky (drawn so), the card is spent, and the board is back to chains`);
		await use((await area(t, 'consumeables'))[0]);
		await take([2, 2]);
		A((await pk()).card.name === 'Death' && await t.ev(() => document.querySelector('.b-usepick').disabled && /pick 2 bubbles/.test(document.querySelector('.bb-say').textContent)), `${tag}: Death asks for 2 bubbles; with 1 picked, Use still waits`);
		if (how === 'key') await t.press('cancel', how); else await btn(t, '.b-cancelpick');
		v = await G(t, (g) => g.view());
		A((await pk()).tool === '' && v.cards.length === 1 && v.cards[0].key === 'c_death' && await t.has('.b-pop'), `${tag}: Cancel puts the card back unused`);
		// an Arcana pack: its row of 7 bubbles, and a tarot of it used on picked bubbles
		for (let i = 0; i < 30 && (await G(t, step, 'best')) !== 'shop'; i++) { /* the Small Blind */ }
		await t.ev(async () => { const Eng = await import('/bubblebop/js/engine.js'); Eng._G().GAME.dollars = 99; window.__bubblebop.refresh(); }); await idle(t);
		await G(t, (g, i) => g.act({ t: 'pack', i }), arc.pi); await idle(t);
		v = await G(t, (g) => g.view());
		A(v.phase === 'pack' && await waitFor(() => t.ev(() => document.querySelectorAll('.bb-board .b-bubble').length === 7 && document.querySelector('.bb-board').classList.contains('is-row') && !document.querySelector('.bb-board').hidden && !document.querySelector('.b-pop')), 3000) && await t.has('.pack-head'), `${tag}: an Arcana pack opens on Micatro's pack screen, with one row of 7 bubbles under it to pick from (no Pop, no items)`);
		const tid = (await area(t, 'pack_cards'))[arc.ti];
		if (how === 'key') { await reticleTo(t, how, new Function('f', `return f.card === ${tid};`)); await t.press('confirm', how); await sleep(150); await t.press('confirm', how); }
		else { await tapCard(t, tid); await btn(t, '.card-btns .buy'); }
		await sleep(200);
		p = await pk();
		A(p.tool === 'card' && p.card.src === 'pack' && p.card.name === arc.card.name && await t.has('.b-usepick'), `${tag}: choosing it turns to the row: pick bubbles for ${arc.card.name}`, p);
		const before = [v.board[2][0], v.board[4][0]];
		await take([2, 0]); await take([4, 0]);
		if (how === 'key') await t.press('secondary', how); else await btn(t, '.b-usepick');
		await idle(t);
		v = await G(t, (g) => g.view());
		const after = await t.ev(async (ids) => { const Eng = await import('/bubblebop/js/engine.js'); return Eng._G().playing_cards.filter((c) => ids.includes(c.sort_id)).map((c) => ({ enh: c.ability.name, suit: c.base.suit })); }, before.map((c) => c.id));
		A((v.phase === 'shop' || v.phase === 'pack') && after.length === 2 && after.every((c, i) => c.enh !== 'Default Base' || c.suit !== before[i].suit), `${tag}: Use changes the two bubbles picked (${arc.card.name}); the pack moves on`, [v.phase, after]);
		if (v.phase === 'pack') { await G(t, (g) => g.act({ t: 'skip' })); await idle(t); v = await G(t, (g) => g.view()); }
		A(v.phase === 'shop' && await t.ev(() => document.querySelector('.bb-board').hidden) && await waitFor(() => t.has('.shop-panel .b-next'), 3000), `${tag}: with the pack closed the row is gone and the shop is back`);
		A(t.errors.length === 0, `${tag}: no page errors`, t.errors.slice(0, 3));
		await t.close();
	}

	// ================= spectrals: one bubble picked; a random 3 x 3 of the board =================
	for (const how of ['mouse', 'touch']) {
		const tag = { mouse: 'mouse', touch: 'touch (a phone)' }[how] + ': spectrals';
		const t = await openBB(browser, PORT, 'bubblebop', '?seed=sp-1', { vp: how === 'touch' ? PORTRAIT : undefined });
		await t.ready(); await t.click('.b-new');
		await G(t, (g) => { g.act({ t: 'blind' }); }); await idle(t);
		await t.ev(async () => { const C = await import('/micatro/js/engine/core.js'), Eng = await import('/bubblebop/js/engine.js'), g = Eng._G(); for (const k of ['c_deja_vu', 'c_sigil']) { const c = C.create_card('Spectral', g.consumeables, null, null, null, null, k); c.add_to_deck(); g.consumeables.emplace(c); } C.E_MANAGER.flush(); window.__bubblebop.refresh(); });
		await idle(t);
		const [dv, sg] = await area(t, 'consumeables');
		A(await t.ev((ids) => { const d = window.__bubblebop.table.board.data; return /Red Seal to 1 picked bubble/.test(d.get(ids[0]).desc.lines.join(' ')) && /random 3 x 3 of the board/.test(d.get(ids[1]).desc.lines.join(' ')); }, [dv, sg]), `${tag}: Deja Vu and Sigil say what they do in the board's words (a picked bubble; a random 3 x 3)`);
		await tapCard(t, sg); await btn(t, '.card-btns .use'); await idle(t);
		let v = await G(t, (g) => g.view());
		const suits = {}; v.board.flat().forEach((c) => { suits[c.suit] = (suits[c.suit] || 0) + 1; });
		A(v.cards.length === 1 && v.cards[0].key === 'c_deja_vu' && Math.max(...Object.values(suits)) >= 15 && (await G(t, (g) => g.table.tool)) === '', `${tag}: Sigil is used at once: a 3 x 3 of the board is one suit now`, suits);
		await tapCard(t, dv); await btn(t, '.card-btns .use');
		await tapCell(t, [4, 2]); await btn(t, '.b-usepick'); await idle(t);
		v = await G(t, (g) => g.view());
		A(v.board[4][2].seal === 'Red' && v.cards.length === 0 && await t.ev(() => document.querySelector('.bb-cell[data-x="4"][data-y="2"]').dataset.seal === 'Red'), `${tag}: Deja Vu puts a Red Seal on the bubble picked, and the bubble is drawn with it`);
		A(t.errors.length === 0, `${tag}: no page errors`, t.errors.slice(0, 3));
		await t.close();
	}
} catch (e) { A(false, 'the suite threw', e && e.stack); }
finally { await browser.close(); server.close(); }
T.done();
