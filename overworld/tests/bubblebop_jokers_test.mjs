// bubblebop_jokers_test.mjs — BUBBLEBOP'S JOKERS (stage 2 of Plans/BUBBLEBOP_PLAN.md). They are Micatro's own jokers,
// sold by Micatro's own shop inside a Bubblebop run; this pins the glue:
//   - bubblebop/js/jokers.js is what the plan's table says (tools/bubblebop_jokers.mjs), all 150, in their batches
//   - only the jokers of a live batch are ever in the shop
//   - buying, selling, moving and rerolling are actions of the run's record, and replay
//   - a joker scores on a chain as it does on a hand in Balatro (the chain is the played hand, the ring the cards held)
//   - whole runs with jokers bought keep every card in one place, and replay to the same end
//   node overworld/tests/bubblebop_jokers_test.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as E from '../../bubblebop/js/solo.js';
import * as Eng from '../../bubblebop/js/engine.js';
import { JOKERS, LIVE_BATCH, live } from '../../bubblebop/js/jokers.js';
import { build } from '../../tools/bubblebop_jokers.mjs';
import { add_joker, E_MANAGER } from '../../micatro/js/engine/core.js';
import { step, shopBuy, nodeHook } from './bubblebop_lib.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + JSON.stringify(extra).slice(0, 700) : '')); } };
const give = (key) => { const c = add_joker(key); E_MANAGER.flush(); return c; };
const toShop = (seed) => { const S = E.create(seed), G = nodeHook(E, S); for (let i = 0; i < 40 && step(G, 'best') !== 'shop'; i++) { /* the Small Blind */ } return { S, G }; };

try {
	// ---- the data
	{
		const all = Object.entries(JOKERS), by = (b) => all.filter(([, j]) => j.batch === b).length;
		A(fs.readFileSync(path.join(ROOT, 'bubblebop/js/jokers.js'), 'utf8').replace(/\r\n/g, '\n') === build(), 'bubblebop/js/jokers.js is what the plan\'s joker table says (else: node tools/bubblebop_jokers.mjs)');
		A(all.length === 150 && by(1) === 96 && by(2) === 25 && by(3) === 14 && by(4) === 4 && by(5) === 6 && by(6) === 3 && by(7) === 2 && by(9) === 0, 'all 150 jokers, in their batches: 96 the same as Balatro\'s, 25 mapped by the glossary, 14 reworked for the grid, 4 that came with planets and packs, 6 with tarots, 3 with spectrals, 2 with tags and skipped blinds: none waits', [all.length, by(1), by(2), by(3), by(4), by(5), by(6), by(7), by(9)]);
		A(all.every(([, j]) => (j.kind === 'same') === !j.text) && all.filter(([k]) => live(k)).length === all.filter(([, j]) => j.batch <= LIVE_BATCH).length, 'a mapped or reworked joker has its own text; a joker is live when its batch is');
	}

	// ---- the shop sells only live jokers; buying, rerolling, moving, selling
	{
		const { S } = toShop('shop-1');
		let v = E.view(S);
		A(S.phase === 'shop' && v.shopJokers.length === 2 && v.shopJokers.every((j) => (j.set === 'Planet' || live(j.key)) && j.name && j.text.length > 8 && !/[{}]/.test(j.text) && j.cost > 0) && v.reroll === 5 && v.jokerSlots === 5 && v.jokers.length === 0, 'the shop after a blind has 2 cards (jokers, or a planet), each with its name, its text in plain words and its price; a reroll costs $5; there are 5 joker slots', v.shopJokers);
		const poor = E.view(S).dollars < v.shopJokers[0].cost ? E.act(S, { t: 'joker', i: 0 }) : { ok: false };
		Eng._G().GAME.dollars = 3;
		A(!E.act(S, { t: 'joker', i: 0 }).ok && !poor.ok && !E.act(S, { t: 'reroll' }).ok && !E.act(S, { t: 'joker', i: 5 }).ok && !E.act(S, { t: 'sell', i: 0 }).ok && !E.act(S, { t: 'move', i: 0, to: 1 }).ok, 'without the money a joker is not bought and the shop not rerolled; there is no joker to sell or move yet');
	}
	{
		// (a run whose record holds every joker action, replayed: the money comes from the run itself)
		let found = null;
		for (let k = 0; k < 120 && !found; k++) {
			const { S } = toShop('jrec-' + k), v = E.view(S);
			const cheap = v.shopJokers.map((j, i) => [j, i]).sort((a, b) => a[0].cost - b[0].cost);
			if (v.shopJokers.every((j) => j.set === 'Joker') && cheap[0][0].cost + cheap[1][0].cost <= v.dollars) found = { S, order: cheap.map((x) => x[1]) };
		}
		A(!!found, 'a run that can pay for both of its first shop\'s jokers');
		const { S, order } = found, v0 = E.view(S), a = v0.shopJokers[order[0]], b = v0.shopJokers[order[1]];
		const r1 = E.act(S, { t: 'joker', i: order[0] }), r2 = E.act(S, { t: 'joker', i: order[1] > order[0] ? order[1] - 1 : order[1] });
		let v = E.view(S);
		A(r1.ok && r2.ok && v.jokers.map((j) => j.key).join() === [a.key, b.key].join() && v.dollars === v0.dollars - a.cost - b.cost && v.shopJokers.length === 0, 'both are bought: the money is paid, they stand in the order bought, the shop\'s slots are empty', [v.jokers.map((j) => j.key), v.dollars]);
		const m = E.act(S, { t: 'move', i: 0, to: 1 });
		v = E.view(S);
		A(m.ok && v.jokers.map((j) => j.key).join() === [b.key, a.key].join(), 'a joker is moved: they now stand the other way round');
		const d = v.dollars, sellFor = v.jokers[0].sell, s = E.act(S, { t: 'sell', i: 0 });
		v = E.view(S);
		A(s.ok && v.jokers.length === 1 && v.jokers[0].key === a.key && v.dollars === d + sellFor && sellFor >= 1, 'a joker is sold for its sell price');
		E.act(S, { t: 'next' }); E.act(S, { t: 'blind' });
		const R = E.replay(S.seed, S.acts), rv = R && E.view(R);
		A(rv && rv.jokers.length === 1 && rv.jokers[0].key === a.key && rv.dollars === E.view(S).dollars && /j.*j.*o.*s/.test(S.acts), 'the record holds the buying, the moving and the selling, and replays to the same jokers and money', S.acts);
	}

	// ---- scoring: the chain is the played hand
	{
		const score = (seed, keys, path) => { const S = E.create(seed); E.act(S, { t: 'blind' }); for (const k of keys) give(k); const r = E.act(S, { t: 'pop', path }); return r.ok ? E.view(S).score : null; };
		const P = [[0, 0], [1, 0], [2, 0]];
		const base = score('score-1', [], P), joker = score('score-1', ['j_joker'], P), two = score('score-1', ['j_joker', 'j_joker'], P);
		// (High Card or a Pair at level 1: mult m; +4 Mult makes it m + 4, so the scores are in the ratio (m + 4) / m)
		const S0 = E.create('score-1'); E.act(S0, { t: 'blind' }); const pv = E.preview(S0, P), m = pv.base.mult;
		A(base > 0 && joker === base / m * (m + 4) && two === base / m * (m + 8), `Joker (+4 Mult): a ${pv.hand} worth ${base} scores ${joker} with one and ${two} with two`, [base, joker, two, m]);
		// Abstract Joker: +3 Mult for each joker
		const abs = score('score-1', ['j_abstract', 'j_joker'], P);
		A(abs === base / m * (m + 6 + 4), 'Abstract Joker counts the jokers held (+3 Mult each, two of them) before Joker adds its 4', [abs, base]);
		// order matters: a times-mult joker after a plus-mult one is worth more than before it (jokers act left to right)
		const S1 = E.create('score-1'); E.act(S1, { t: 'blind' }); give('j_cavendish'); give('j_joker');
		const S1b = E.serialize(S1);
		E.act(S1, { t: 'pop', path: P }); const xFirst = E.view(S1).score;
		const S2 = E.create('score-1'); E.act(S2, { t: 'blind' }); give('j_cavendish'); give('j_joker'); E.act(S2, { t: 'move', i: 0, to: 1 }); E.act(S2, { t: 'pop', path: P }); const xLast = E.view(S2).score;
		A(xFirst === base / m * (m * 3 + 4) && xLast === base / m * ((m + 4) * 3) && xLast > xFirst && !!S1b, 'Cavendish (X3 Mult) before Joker gives (m x 3) + 4; moved after it, (m + 4) x 3: the order of the jokers is the order they act in', [xFirst, xLast]);
	}
	{
		// the ring is "held in hand": a boss that debuffs, and a joker that reads the played cards' suits
		const S = E.create('score-2'); E.act(S, { t: 'blind' });
		const v = E.view(S); let at = null;
		for (let x = 0; x < 7 && !at; x++) for (let y = 0; y < 7 && !at; y++) if (v.board[x][y].suit === 'Diamonds') at = [x, y];
		const one = (keys) => { const T = E.create('score-2'); E.act(T, { t: 'blind' }); for (const k of keys) give(k); E.act(T, { t: 'pop', path: [at] }); return E.view(T).score; };
		const plain = one([]), greedy = one(['j_greedy_joker']), lusty = one(['j_lusty_joker']);
		A(greedy === plain * 4 && lusty === plain, 'Greedy Joker gives +3 Mult for a Diamond bubble in the chain (a High Card of mult 1 becomes mult 4); Lusty Joker (Hearts) gives nothing for it', [plain, greedy, lusty]);
	}

	// ---- the engine is ready for the next batch (the jokers that raise the chain length, and Green Joker): not sold yet
	{
		const S = E.create('long-1'); E.act(S, { t: 'blind' });
		const P = [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [6, 1]];
		A(E.view(S).chainMax === 5 && !E.act(S, { t: 'pop', path: P.slice(0, 6) }).ok, 'a chain is at most 5 bubbles');
		give('j_juggler'); give('j_troubadour');
		const v = E.view(S), pv = E.preview(S, P), cards = P.map(([x, y]) => v.board[x][y]);
		A(v.chainMax === 8 && pv.ok && pv.n === 8 && pv.spare.length === 3 && pv.hand === 'Pair', 'with Juggler (+1) and Troubadour (+2) a chain may be 8 long; of the 8 the best 5 are the hand (here a Pair of Aces), the other 3 are spare', [v.chainMax, pv.hand, pv.spare, cards.map((c) => c.rank)]);
		const r = E.act(S, { t: 'pop', path: P }), v2 = E.view(S);
		A(r.ok && v2.last.hand === 'Pair' && v2.last.n === 8 && v2.score === (10 + 11 + 11) * 2 && v2.discard === 8 && v2.board.flat().filter(Boolean).length + v2.deck + v2.discard === 52 && r.events[0].spare.length === 3, 'popped: all 8 bubbles are gone for the blind, the Pair scores (10 + 11 + 11) x 2 = 64, and the 3 spare bubbles score nothing', [v2.last, v2.score, v2.discard]);
	}
	{
		const S = E.create('green-1', 7); E.act(S, { t: 'blind' }); const g = give('j_green_joker');   // (revision 7: a Magnet was a tool used)
		E.act(S, { t: 'pop', path: [[0, 0]] }); E.act(S, { t: 'pop', path: [[1, 0]] });
		const m2 = g.ability.mult; E.act(S, { t: 'magnet', a: [3, 3], b: [4, 4] }); const m1 = g.ability.mult; E.act(S, { t: 'bomb', at: [5, 5] }); const m0 = g.ability.mult;
		E.act(S, { t: 'magnet', a: [0, 3], b: [0, 4] });
		A(m2 === 2 && m1 === 1 && m0 === 0 && g.ability.mult === 0, 'Green Joker: +1 Mult a hand played, -1 for a Magnet and -1 for a Bomb (a tool used), never under 0', [m2, m1, m0, g.ability.mult]);
	}

	// ---- EVERY LIVE JOKER IS PLAYED (the plan: "each is fired by a test, not assumed"). One by one, a run is given the
	// joker before its first blind and plays two blinds with it: chains, a Magnet, a Bomb, the cash-out, the shop. Nothing
	// may throw, every card must stay in one place, and the joker must still read as itself afterwards. What it changed
	// against the same run without it (what each chain scored, the money, the hands or tools, the hand levels, its own counter) is
	// noted: most change something in two blinds; the rest wait for a hand or a card this run did not have.
	{
		const play = (key) => {
			const S = E.create('each-1'), G = nodeHook(E, S); let j = null, bad = null, pops = '';
			if (key) j = give(key);
			const check = () => { const v = E.view(S); if (S.phase === 'play' && v.board.flat().filter(Boolean).length + v.deck + v.discard !== Eng._G().playing_cards.length) bad = bad || 'cards out of place on ' + v.blind.name; };
			for (let blind = 0; blind < 2 && S.phase !== 'lost' && S.phase !== 'won'; blind++) {
				E.act(S, { t: 'blind' }); check();
				E.act(S, { t: 'magnet', a: [0, 0], b: [1, 1] }); E.act(S, { t: 'bomb', at: [5, 5] }); check();
				for (let i = 0; i < 12 && S.phase === 'play'; i++) { step(G, 'best'); check(); const l = E.view(S).last; pops += (l ? l.hand + ':' + l.total : '-') + ','; }
				if (S.phase === 'eval') E.act(S, { t: 'cash' });
				if (S.phase === 'shop') E.act(S, { t: 'next' });
			}
			const v = E.view(S), mine = j ? v.jokers.find((x) => x.key === key) : null;
			return { bad, pops, phase: S.phase, level: S.level, score: v.score, dollars: v.dollars, hands: v.hands, tools: v.tools, lv: JSON.stringify(v.handLevels), text: mine ? mine.text : (j ? 'gone' : ''), n: v.jokers.length, first: j ? null : null };
		};
		const base = play(null), keys = Object.keys(JOKERS).filter(live), broke = [], same = [], threw = [];
		for (const key of keys) {
			let r = null; try { r = play(key); } catch (e) { threw.push(key + ': ' + String(e && e.message)); continue; }
			if (r.bad) broke.push(key + ': ' + r.bad);
			const t0 = (() => { const S = E.create('each-1'); const c = give(key); return E.view(S).jokers[0].text + '|' + c.sell_cost; })();
			const changed = r.pops !== base.pops || r.phase !== base.phase || r.level !== base.level || r.score !== base.score || r.dollars !== base.dollars || r.hands !== base.hands || r.tools !== base.tools || r.lv !== base.lv || r.n !== 1 || r.text !== t0.split('|')[0];
			if (!changed) same.push(JOKERS[key].name);
		}
		A(threw.length === 0, 'all ' + keys.length + ' live jokers play two blinds (chains, a Magnet, a Bomb, a cash-out) without an error', threw);
		A(broke.length === 0, 'with each of them held, every card of the deck stays in one place', broke);
		A(keys.length === Object.values(JOKERS).filter((j) => j.batch <= LIVE_BATCH).length && keys.length >= 96 && same.length <= keys.length / 2, (keys.length - same.length) + ' of the ' + keys.length + ' changed the run within two blinds (what a chain scored, money, hands, tools, levels or their own count); the other ' + same.length + ' wait for something this run did not have: ' + same.join(', '), same.length);
	}

	// ---- A RUN KEEPS THE RULES IT WAS BEGUN UNDER: a run begun when only the first batch was in the shop (revision 2: its
	// record has no head) still replays to the same shops after later batches came in; a new run's record says its revision.
	{
		const shops = (rev) => { const keys = new Set(); let acts = null; for (let k = 0; k < 6; k++) { Eng.newGame('rev-' + k, rev); const H = { S: { get phase() { return Eng.view().phase; } }, view: () => ({ ...Eng.view(), handLevels: Eng.view().levels }), act: (a) => Eng.act(a) }; for (let i = 0; i < 40 && step(H, 'best') !== 'shop'; i++) { /* the Small Blind */ } if (k === 0) acts = Eng.recipe().acts;   /* (before the test's own money buys rerolls the record could not pay for) */ for (let n = 0; n < 6 && Eng.view().phase === 'shop'; n++) { Eng.view().shopJokers.forEach((j) => keys.add(j.key)); Eng._G().GAME.dollars = 50; if (!Eng.act({ t: 'reroll' }).ok) break; } } return { keys: [...keys], acts }; };
		const old = shops(2), now = shops(E.RULES_REV);
		A(old.keys.length > 20 && old.keys.every((k) => JOKERS[k] && JOKERS[k].batch === 1) && !old.acts.startsWith('v'), 'a run of revision 2 (begun when only the first batch was in the shop) is offered only jokers of that batch, reroll after reroll; its record has no head', old.keys.filter((k) => JOKERS[k].batch !== 1));
		A(now.acts.startsWith('v' + 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[E.RULES_REV]) && now.keys.some((k) => JOKERS[k] && JOKERS[k].batch >= 3) && now.keys.some((k) => /^c_/.test(k)) && now.keys.every((k) => /^c_/.test(k) || live(k)), 'a run begun now says its revision at the head of its record, and its shops hold the later batches and planets too', now.keys.filter((k) => !/^c_/.test(k) && !live(k)));
		const R2 = E.replay('rev-0', old.acts), R3 = E.replay('rev-0', now.acts);
		A(R2 && R3 && E.view(R2).rev === 2 && E.view(R3).rev === E.RULES_REV && E.serialize(R2).rev === 2 && E.restore(E.serialize(R2)) && E.replay('rev-0', 'vZ' + old.acts) === null && E.replay('rev-0', 'vC' + old.acts) === null, 'both records replay, each under its own rules; a record that names rules not known here is refused');
	}

	// ---- whole runs with jokers bought
	{
		const wrong = [], differs = [], seen = new Set(), reach = [], packs = new Set(); let tarots = 0;
		for (let k = 0; k < 8; k++) {
			const S = E.create('jk-' + k), G = nodeHook(E, S);
			for (let guard = 0; guard < 4000 && S.phase !== 'lost' && S.phase !== 'won'; guard++) {
				if (S.phase === 'shop') {
					for (let n = 0; n < 3; n++) {
						for (let i = 0; i < 2; i++) { const x = E.view(S), c = x.shopJokers[i]; if (c && c.cost <= x.dollars && (c.set === 'Joker' ? x.jokers.length < x.jokerSlots : x.cards.length < x.cardSlots)) { if (c.set === 'Joker' ? !live(c.key) : !['Planet', 'Tarot', 'Spectral'].includes(c.set)) wrong.push('jk-' + k + ': the shop sold ' + c.key); E.act(S, { t: 'joker', i }); } }
						// (a planet bought is used; a pack the run can pay for is opened, its first card that can be taken is, the rest skipped)
						while (E.view(S).cards.length && E.act(S, { t: 'use', i: 0 }).ok) { /* levelled up */ }
						{ const x = E.view(S), pi = (x.packs || []).findIndex((p) => p.cost + 4 <= x.dollars); if (pi >= 0 && E.act(S, { t: 'pack', i: pi }).ok) { packs.add(x.packs[pi].key.replace(/_\d+$/, '')); for (let g = 0; g < 6 && S.phase === 'pack'; g++) { const pk = E.view(S).pack; let took = false; for (let j = 0; j < pk.cards.length && !took; j++) { const need = pk.cards[j].pick; took = E.act(S, { t: 'take', i: j, ...(need ? { cells: [[1, 1], [3, 4], [5, 2]].slice(0, Math.max(need.min, Math.min(need.max, 3))) } : {}) }).ok; if (took && need) tarots++; } if (!took) E.act(S, { t: 'skip' }); } } }
						const x = E.view(S); if (n < 2 && x.dollars >= x.reroll + 6 && x.jokers.length < x.jokerSlots) E.act(S, { t: 'reroll' });
					}
					if (E.view(S).jokers.length >= E.view(S).jokerSlots) for (let i = 0; i < 5; i++) shopBuy(G);
					E.view(S).jokers.forEach((j) => seen.add(j.key));
					E.act(S, { t: 'next' }); continue;
				}
				// (a tarot held that changes cards is used on the first bubbles of the board)
				if (S.phase === 'play') { const c = E.view(S).cards.findIndex((x) => x.pick); if (c >= 0) { const need = E.view(S).cards[c].pick, cells = E.view(S).board.flatMap((col, x) => col.map((b, y) => (b ? [x, y] : null))).filter(Boolean).slice(0, Math.max(need.min, Math.min(need.max, 3))); if (cells.length >= need.min && E.act(S, { t: 'use', i: c, cells }).ok) tarots++; } }
				if (S.phase === 'play') { const v = E.view(S), all = Eng._G().playing_cards.length, on = v.board.flat().filter(Boolean).length + v.deck + v.discard; if (on !== all) { wrong.push('jk-' + k + ': ' + on + ' of ' + all + ' cards, on ' + v.blind.name + ' with ' + v.jokers.map((j) => j.name).join(', ')); break; } }
				step(G, 'best');
			}
			reach.push(S.level);
			const R = E.replay(S.seed, S.acts);
			if (!R || R.phase !== S.phase || R.level !== S.level || E.starsFor(R) !== E.starsFor(S)) differs.push('jk-' + k);
		}
		A(wrong.length === 0, 'through 8 whole runs with jokers bought, every card of the deck is in one place after every action, and the shop sold only live jokers, planets and tarots (' + seen.size + ' different jokers held; packs opened: ' + [...packs].join(', ') + '; tarots used on bubbles: ' + tarots + ')', wrong);
		A(differs.length === 0 && seen.size >= 15, 'each of those runs replays from its record to the same end, level and stars (they ended on blinds ' + reach.join(', ') + ')', differs);
		A(Math.max(...reach) > 12, 'with jokers a run gets past ante 4 (without them the same bot rarely did)', reach);
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
