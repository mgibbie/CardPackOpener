// bubblebop_bell_test.mjs — CERULEAN BELL ON THE BOARD (owner, 2026-12-25: "Chain must include it"; rules revision 19): one
// random bubble rings and every chain has to pass through it, anywhere along its path; after each chain another rings; a
// Bomb and a Magnet work anywhere. Before, the blind had no rule at all. First the rules (node), then the table on a desktop
// (mouse, keys, controller) and a phone (touch).
//   node overworld/tests/bubblebop_bell_test.mjs
import path from 'path';
import * as E from '../../bubblebop/js/solo.js';
import * as Eng from '../../bubblebop/js/engine.js';
import { counter, sleep, waitFor, guestServer, launch, openGame, PORTRAIT } from './solo_game_lib.mjs';
import { step, nodeHook } from './bubblebop_lib.mjs';
import { G, idle, mouseDrag, touchDrag, press, table, walk } from './bubblebop_ui_lib.mjs';

const T = counter(), A = T.A, BELL = 'bl_final_bell', has = (p, c) => p.some((q) => q[0] === c[0] && q[1] === c[1]);
/** A run at its first boss, which the test makes this one. */
function toBoss(seed, key = BELL, rev = undefined, how = 'best') {
	const S = E.create(seed, rev, { pages: false }), H = nodeHook(E, S);
	Eng._G().GAME.round_resets.blind_choices.Boss = key;
	for (let i = 0; i < 200 && !(S.phase === 'blind' && S.level === 3); i++) { if (S.phase === 'shop') E.act(S, { t: 'next' }); else step(H, how); if (S.phase === 'lost') return null; }
	E.act(S, { t: 'blind' });
	Eng._G().GAME.blind.chips = 1e12; Eng._G().GAME.current_round.hands_left = 12; Eng._G().GAME.current_round.discards_left = 12;   // (long enough to look at)
	return S;
}
const idAt = (v, c) => v.board[c[0]][c[1]].id, ringing = (v) => v.board.flat().filter((c) => c && c.bell);
/** A neighbour of c, off `not`. */
const beside = (c, not = []) => { for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const q = [c[0] + dx, c[1] + dy]; if (q[0] >= 0 && q[0] < 7 && q[1] >= 0 && q[1] < 7 && !has(not, q)) return q; } return null; };
const far = (c) => [c[0] > 3 ? 0 : 6, c[1] > 3 ? 0 : 6];

// ================= the rules =================
{
	const S = toBoss('tune-0'), v = E.view(S), b = v.bell;
	A(v.blind.name === 'Cerulean Bell' && Array.isArray(b) && ringing(v).length === 1 && v.board[b[0]][b[1]].bell, 'Cerulean Bell: one bubble of the first board rings', [v.blind.name, b]);
	const f = far(b), miss = [f, beside(f)], pv = E.preview(S, miss), r = E.act(S, { t: 'pop', path: miss }), v2 = E.view(S);
	A(pv && !pv.ok && /ringing/.test(pv.error) && !r.ok && /ringing/.test(r.error), 'a chain that misses it is refused, and its preview says why', [pv, r]);
	A(v2.hands === v.hands && v2.score === v.score && JSON.stringify(v2.board) === JSON.stringify(v.board), 'it costs no hand and moves nothing');
	A(E.preview(S, [b]).ok, 'the ringing bubble alone is a chain, so there is always one to play');
	const n1 = beside(b), n2 = beside(b, [n1]);
	A([[b, n1], [n1, b], [n1, b, n2]].every((p) => E.preview(S, p).ok), 'it may be the first, the last or the middle of the path');
	// after each chain another rings: over many chains the bell is always on the board, in the chain, and moves about
	const spots = new Set(); let bad = null, popped = 0;
	for (let i = 0; i < 10 && S.phase === 'play'; i++) {
		const w = E.view(S), c = w.bell; if (!c || ringing(w).length !== 1) { bad = [i, c]; break; }
		spots.add(c.join()); const q = E.act(S, { t: 'pop', path: [beside(c), c] }); if (!q.ok) { bad = [i, q]; break; } popped++;
	}
	A(!bad && popped === 10 && spots.size >= 5, `after each chain another bubble rings (${popped} chains, ${spots.size} places)`, bad);
	const again = toBoss('tune-0'), first = E.view(again).bell;
	A(JSON.stringify(first) === JSON.stringify(b), 'the same run rings the same bubble');
}
{
	const S = toBoss('tune-1'); let v = E.view(S), b = v.bell; const id = idAt(v, b), n = beside(b);
	A(E.act(S, { t: 'magnet', a: b, b: n }).ok && JSON.stringify(E.view(S).bell) === JSON.stringify(n) && idAt(E.view(S), n) === id, 'a Magnet moves the ringing bubble: it still rings, in its new place', [b, n, E.view(S).bell]);
	const c = far(n), id2 = id, bomb = E.act(S, { t: 'bomb', at: c }); v = E.view(S);
	A(bomb.ok && v.bell && idAt(v, v.bell) === id2, 'a Bomb works away from it, and it goes on ringing', [bomb, v.bell]);
	const on = E.act(S, { t: 'bomb', at: v.bell }); v = E.view(S);
	A(on.ok && v.bell && ringing(v).length === 1 && idAt(v, v.bell) !== id2, 'a Bomb on it clears it, and another rings', [on, v.bell]);
	Eng._G().GAME.blind.disable();
	v = E.view(S);
	const f = far(b), p = [f, beside(f)];
	A(!v.bell && !ringing(v).length && E.preview(S, p).ok && E.act(S, { t: 'pop', path: p }).ok, 'the blind switched off (Chicot, Luchador): nothing rings and any chain goes');
}
{
	const S = toBoss('tune-0', BELL, 18), v = E.view(S);
	A(v.blind.name === 'Cerulean Bell' && !v.bell && E.act(S, { t: 'pop', path: [[0, 0]] }).ok && E.act(S, { t: 'pop', path: [[6, 6]] }).ok, 'a run begun under revision 18 keeps the rules it had: no bell');
	const o = E.view(toBoss('tune-0', 'bl_final_vessel'));
	A(!o.bell && !ringing(o).length, 'no other blind rings');
	A(/ring/.test(Eng.describeCard(BELL).text), 'the blind says its rule', Eng.describeCard(BELL).text);
	// (the table once said every Boss Blind in Micatro's words: "Forces 1 card to always be selected", "-1 Hand Size")
	const told = (key, rev) => { const w = E.view(toBoss('tune-0', key, rev)).table; return [w.choices.Boss, w.blind].map((b) => b.desc.lines.join(' ')); };
	const man = told('bl_manacle'), old = told(BELL, 18);
	A(man.every((s) => s === '-1 chain length') && old.every((s) => /Forces 1 card/.test(s)), "the table says a Boss Blind's rule in the board's words; a run from before the Bell's rule does not claim it", [man, old]);
}

// ================= the table =================
const PORT = 9917, server = await guestServer(PORT), browser = await launch();
const cell = (t, c) => t.ev((c) => { const e = document.querySelector('.bb-cell.is-bell'); return e && { n: document.querySelectorAll('.bb-cell.is-bell').length, at: /column (\d), row (\d)/.exec(e.getAttribute('aria-label')).slice(1).map((n) => n - 1), said: e.getAttribute('aria-label'), bell: (() => { const r = e.querySelector('.bb-bell').getBoundingClientRect(); return Math.min(r.width, r.height); })() }; }, c);
const says = (t) => t.ev(() => document.body.innerText), refusedPop = (t) => t.ev(() => document.querySelector('.b-pop').disabled);
const snap = async (t, n) => { if (process.env.SHOTS) await t.page.screenshot({ path: path.join(process.env.SHOTS, n + '.png') }); };
try {
	for (const [vp, tag] of [[undefined, 'desktop'], [PORTRAIT, 'phone']]) {
		const t = await openGame(browser, PORT, 'bubblebop', '?seed=tune-0', { vp, pad: !vp, storage: { magepunk_bubblebop_mods_v1: JSON.stringify({ pages: false, mods: [], off: {} }), micatro_sfx: '0' } });
		await t.ready(); await t.click('.b-new'); await idle(t);
		await t.ev(async (k) => { const Eng = await import('/bubblebop/js/engine.js'); Eng._G().GAME.round_resets.blind_choices.Boss = k; }, BELL);
		for (let i = 0; i < 60; i++) { const s = await G(t, (g) => [g.S.phase, g.S.level]); if (s[0] === 'blind' && s[1] === 3) break; if (s[0] === 'shop') await G(t, (g) => { g.act({ t: 'next' }); }); else await G(t, step, 'best'); }
		await idle(t); await sleep(400);
		const rule = 'Every chain must pass through the ringing bubble. Another rings after each chain', flat = (s) => String(s || '').replace(/\s+/g, ' ').trim();
		A(flat(await t.ev(() => document.querySelector('.blind-desc').innerText)) === rule, `${tag}: the blind on offer says the board's rule, not Micatro's`, await t.ev(() => document.querySelector('.blind-desc').innerText));
		await snap(t, `bell_${tag}_select`);
		await G(t, (g) => { g.act({ t: 'blind' }); }); await idle(t); await sleep(500);
		const bellOf = () => G(t, (g) => g.view().bell), hands = () => G(t, (g) => g.view().hands), b = await bellOf(), c = await cell(t);
		A(c && c.n === 1 && c.at.join() === b.join() && /^ringing /.test(c.said) && c.bell >= 12, `${tag}: the ringing bubble has a bell on it, and says so`, c);
		A(flat(await t.ev(() => document.querySelector('.hb-desc').innerText)) === rule, `${tag}: and so does the blind in play`);
		A(/through the ringing one/.test(await says(t)), `${tag}: the line under the board says the chain goes through it`);
		await snap(t, `bell_${tag}`);
		const f = far(b), miss = [f, beside(f)], n0 = await hands(), draw = (p) => (vp ? touchDrag(t, p) : mouseDrag(t, p));
		await draw(miss);
		A((await table(t)).path.length === 2 && await refusedPop(t) && /must include the ringing bubble/.test(await says(t)), `${tag}: a path that misses it can be drawn but not popped, and the line says why`);
		await snap(t, `bell_${tag}_miss`);
		if (!vp) {
			await t.press('secondary', 'key'); await sleep(150);
			A(await hands() === n0 && (await table(t)).path.length === 2, `${tag}: the Pop key is refused too: no hand is spent`);
			await t.press('cancel', 'key'); await t.press('cancel', 'key');
			for (const how of ['key', 'pad']) {
				const at = await bellOf(), h0 = await hands();
				A(await walk(t, how, at), `${how}: the cursor reaches the ringing bubble`);
				await t.press('confirm', how); await t.press('secondary', how); await idle(t); await sleep(300);
				const now = await bellOf(), d = await cell(t);
				A(await hands() === h0 - 1 && now && d && d.n === 1 && d.at.join() === now.join(), `${how}: it is popped, and another rings`, [at, now, d]);
			}
		} else {
			await press(t, '.b-undo'); await press(t, '.b-undo');
			const at = await bellOf(), h0 = await hands();
			await draw([beside(at), at]); await snap(t, `bell_${tag}_through`);
			A(!(await refusedPop(t)), `${tag}: a path through it can be popped`);
			await press(t, '.b-pop'); await idle(t); await sleep(300);
			const now = await bellOf(), d = await cell(t);
			A(await hands() === h0 - 1 && now && d && d.n === 1 && d.at.join() === now.join(), `${tag}: popped by touch, and another rings`, [at, now, d]);
		}
		A(t.errors.length === 0, `${tag}: no page errors`, t.errors.slice(0, 3));
		await t.close();
	}
} catch (e) { A(false, 'the suite threw', e && e.stack); }
finally { await browser.close(); server.close(); }
T.done();
