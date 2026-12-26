// designwiki_bubblebop_test.mjs — Bubblebop on the design wiki (designwiki/games/bubblebop.js, #/bubblebop): the checks every
// game wiki has (gamewiki_lib.mjs), and its own: every card of the game is there with the game's words and its own picture,
// and every board drawn is one the game would allow, making the hand it is said to make.
//   node overworld/tests/designwiki_bubblebop_test.mjs
import { gameWiki } from './gamewiki_lib.mjs';
import * as E from '../../bubblebop/js/engine.js';
import '../../bubblebop/js/modsource.js';
import { JOKERS } from '../../bubblebop/js/jokers.js';
import { pathError } from '../../bubblebop/js/board.js';
import { P_CENTERS, P_TAGS, P_BLINDS } from '../../micatro/js/engine/core.js';

const keys = Object.keys;
const setOf = (s) => keys(P_CENTERS).filter((k) => P_CENTERS[k].set === s && !P_CENTERS[k].mod);
const NOT_BLINDS = ['bl_house', 'bl_serpent', 'bl_mp_nemesis'];   // (left out of Bubblebop: engine.js)
const GAME = {
	jokers: keys(JOKERS), tarots: setOf('Tarot'), planets: setOf('Planet'), spectrals: setOf('Spectral'), vouchers: setOf('Voucher'),
	tags: keys(P_TAGS).filter((k) => !P_TAGS[k].mod), blinds: keys(P_BLINDS).filter((k) => !P_BLINDS[k].mod && !NOT_BLINDS.includes(k)), decks: E.DECKS, mods: E.modList().map((m) => m.id),
};
const RANKS = '23456789TJQKA';
/** The poker hand of some bubbles ("5S", "KD:wild", "*"), worked out here and not by the game or the wiki. */
function handOf(tokens, o) {
	const C = tokens.map((t) => { const [c, looks = ''] = t.split('/')[0].split(':'); return { r: RANKS.indexOf(c[0]) + 2, s: c[1], stone: c === '*', wild: looks.includes('wild') }; });
	const need = o.four ? 4 : 5, red = (s) => 'HD'.includes(s), plain = C.filter((c) => !c.stone);
	const suited = (c, s) => c.wild || c.s === s || (o.smear && red(c.s) === red(s));
	const flush = [...'SHCD'].some((s) => plain.filter((c) => suited(c, s)).length >= need);
	const have = new Set(plain.flatMap((c) => (c.r === 14 ? [14, 1] : [c.r])));
	const run = (r, n, left) => n >= need || (have.has(r + 1) && run(r + 1, n + 1, left)) || (o.gap && have.has(r + 2) && run(r + 2, n + 1, left));
	const straight = [...have].some((r) => run(r, 1));
	const n = Object.values(plain.reduce((a, c) => ({ ...a, [c.r]: (a[c.r] || 0) + 1 }), {})).sort((a, b) => b - a), full = n[0] === 3 && n[1] === 2;
	if (flush && n[0] === 5) return 'Flush Five'; if (flush && full) return 'Flush House'; if (n[0] === 5) return 'Five of a Kind';
	if (flush && straight) return 'Straight Flush'; if (n[0] === 4) return 'Four of a Kind'; if (full) return 'Full House';
	if (flush) return 'Flush'; if (straight) return 'Straight'; if (n[0] === 3) return 'Three of a Kind';
	return n[0] === 2 ? (n[1] === 2 ? 'Two Pair' : 'Pair') : 'High Card';
}

await gameWiki({
	id: 'bubblebop',
	min: { rules: 12, hands: 12, bubbles: 18, inventory: 3, packs: 15, ...Object.fromEntries(keys(GAME).map((k) => [k, GAME[k].length])) },
	more: async ({ page, A, J, M, go }) => {
		const lost = keys(GAME).flatMap((s) => GAME[s].filter((x) => !M.pages[s].includes(x)).map((x) => s + '/' + x)), extra = keys(GAME).flatMap((s) => M.pages[s].filter((x) => !GAME[s].includes(x)));
		A(!lost.length && !extra.length, 'every joker, tarot, planet, spectral, voucher, tag, blind, deck and mod in the game is in the wiki', J([lost.slice(0, 8), extra.slice(0, 8)]));
		const m = await page.evaluate(async () => { const w = await import('/designwiki/games/bubblebop.js'), { MOD_FACES } = await import('/designwiki/games/bubblebop_mods.js'); return { stale: w.staleFixes(), none: await w.undrawn(), boards: w.boards(), linked: w.linkedKeys(), faces: MOD_FACES }; });
		A(!m.none.length, 'each has a picture of its own', J(m.none));
		A(!m.stale.length, 'the wiki’s small repairs to the cards’ words still fit them', J(m.stale));
		const all = new Set(Object.values(M.pages).flat()), dead = [...new Set(m.linked)].filter((k) => !all.has(k));
		A(!dead.length, 'every card shown beside another has a page', J(dead));
		const sheets = keys(m.faces).flatMap((id) => m.faces[id].flatMap(([name, ...L]) => L.map((l) => [id, name, l[0]]))), odd = sheets.filter(([, , s]) => !/^[a-z0-9_]+\/assets\/.+\.png$/i.test(decodeURIComponent(s)));
		A(sheets.length >= GAME.mods.length && !odd.length, 'every mod’s pictures come from its own sheets', J(odd.slice(0, 5)));

		// ---------- the boards: a chain the game allows (or refuses, where the wiki says so), and the hand it says
		const wrong = [], hands = [];
		for (const b of m.boards) {
			const H = b.rows.length, B = Array.from({ length: 7 }, () => Array(7).fill(null)), path = [], toks = [];
			b.rows.forEach((r, y) => r.forEach((t, x) => { if (t.split('/')[0] !== '..') B[x][H - 1 - y] = t; const n = ((t.split('/')[1] || '').match(/[0-9]/) || [])[0]; if (n) { path[n - 1] = { x, y: H - 1 - y }; toks[n - 1] = t; } }));
			if (!path.length) continue;
			// (Cerulean Bell: a ringing bubble, marked g, has to be in the chain)
			const rings = B.flat().some((t) => t && (t.split('/')[1] || '').includes('g')) && !toks.some((t) => (t.split('/')[1] || '').includes('g'));
			const err = pathError(B, path, Math.max(5, b.bad ? 5 : path.length), b.jump) || (rings ? 'it misses the ringing bubble' : '');
			if (!!err !== b.bad) wrong.push([b.id, toks.join(' '), err || 'it is allowed']);
			if (b.hand) { const h = handOf(toks.filter((t) => !(t.split('/')[1] || '').includes('s')), b); if (h !== b.hand) hands.push([b.id, toks.join(' '), b.hand, h]); }
		}
		A(m.boards.length > 100 && !wrong.length, `every chain drawn is one the game allows (${m.boards.length} boards)`, J(wrong.slice(0, 6)));
		A(!hands.length, 'and makes the hand it is said to', J(hands.slice(0, 6)));

		// ---------- the words are the game's
		const lead = () => page.evaluate(() => document.querySelector('.gw-page').textContent);
		const mute = [];
		for (const [s, id] of [['jokers', 'j_square'], ['jokers', 'j_joker'], ['tarots', 'c_death'], ['spectrals', 'c_aura'], ['vouchers', 'v_grabber'], ['tags', 'tag_investment'], ['blinds', 'bl_hook'], ['decks', 'b_red']]) {
			await go(`#/bubblebop/${s}/${id}`); const t = await lead(), d = E.describeCard(id);
			if (!d.text || !t.includes(d.name) || !t.includes(d.text)) mute.push([id, d.text, t.slice(0, 200)]);
		}
		A(!mute.length, 'a card’s page has the game’s words', J(mute));

		// ---------- the cards are drawn, not the grey stand-in with the card's key on it (Balatro's packs were: their data
		// names the sheet they are on, which cardart.js took for a mod's)
		const grey = [];
		for (const s of ['jokers', 'tarots', 'planets', 'spectrals', 'vouchers', 'packs', 'tags', 'blinds', 'decks']) {
			await go('#/bubblebop/' + s); await new Promise((r) => setTimeout(r, 1200));
			grey.push(...await page.evaluate(() => [...document.querySelectorAll('#content [data-id]')].filter((t) => {
				const c = t.querySelector('canvas'); if (!c) return true;
				const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0, blank = 0;
				for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 10) blank++; else if (Math.abs(d[i] - 0xbf) < 4 && Math.abs(d[i + 1] - 0xc7) < 4 && Math.abs(d[i + 2] - 0xd5) < 4) n++; }
				return n > d.length / 4 * 0.3 || blank > d.length / 4 * 0.9;
			}).map((t) => t.dataset.id)));
		}
		A(!grey.length, 'every card is drawn with its own face', grey.length + ' ' + J(grey.slice(0, 8)));

		await go('#/bubblebop/jokers');
		const f = await page.evaluate(() => { const s = document.querySelector('[data-f=rarity]'); return s ? [...s.options].map((o) => o.value) : null; });
		const legendary = (f || []).find((v) => /legend|^4$/i.test(v));
		await go('#/bubblebop/jokers?rarity=' + legendary);
		const n = await page.evaluate(() => [document.querySelector('[data-f=rarity]').value, document.querySelector('.result-count').textContent]);
		A(legendary && n[0] === legendary && parseInt(n[1], 10) === GAME.jokers.filter((k) => P_CENTERS[k].rarity === 4).length, 'a filtered list can be sent as a link', J([f, n]));
		// (the game's stylesheet had a stray byte-order mark before this rule, so an empty place on the board was drawn as nothing)
		const hole = await page.evaluate(() => { const b = document.createElement('div'); b.className = 'bb-board'; b.innerHTML = '<div class="bb-cell is-empty"></div>'; document.body.append(b); const c = getComputedStyle(b.firstChild, '::before').content; b.remove(); return c; });
		A(hole === '""', 'an empty place on the board shows its hollow', hole);
	},
});
