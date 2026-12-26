// designwiki_rainbowpets_test.mjs — the design wiki's Rainbow Pets pages (designwiki/games/rainbowpets.js, #/rainbow-pets)
// and the Learn Magepunk section (learnmagepunk/index.html, #rainbow-pets).
//   1. The scenes under the rules and the powers are PLAYED on the game's own engine (designwiki/games/rainbowpets_play.js):
//      here every power of every Pet must really go off in its scene, and every rule's scene must end as the rule says.
//   2. The pages (gamewiki_lib.mjs walks them all): every Pet, power, color, blend, finish, rule and Painter's Path stage has
//      one with a picture, and says what the game's own modules say: a Pet's number, name, artist and blend, a power's type,
//      banner and text, the 64 mixes, the pack odds and sell prices, the stages' stars.
//   3. The owner's asks (2026-12-21): the Printing filter over the Pets, and any Pet shown in all 4 finishes, either side.
//   4. The Learn section is hand-written HTML: its numbers are held against the engine, and its links reach the game and the wiki.
//   node overworld/tests/designwiki_rainbowpets_test.mjs
import { gameWiki } from './gamewiki_lib.mjs';
import * as R from '../../rainbowpets/js/rules.js';
import * as S from '../../rainbowpets/js/solo.js';
import * as C from '../../rainbowpets/js/collection.js';
import * as Y from '../../designwiki/games/rainbowpets_play.js';

let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify;
const TYPE = { quick: 'Quick', constant: 'Constant', ifthen: 'If/Then' };
const low = (s) => s.toLowerCase(), cap = (s) => s[0].toUpperCase() + s.slice(1);
const forms = (p) => [p, ...(p.alt ? [p.alt] : [])];
const powers = R.ROSTER.flatMap((p) => forms(p).flatMap((f, side) => (f.powers || []).map((q) => ({ p, f, side, q }))));
const deckTotal = Object.values(R.DECK).reduce((a, b) => a + b, 0);
/** a blend's name on the wiki, worked out here from the engine */
const mixName = (k) => { const m = R.mix(k[0], k[1]); return m.wipe ? 'Wiped out' : m.c ? cap(R.COLOR_NAME[m.c]) : m.name; };
const banner = (k) => (k ? `${R.BLEND[k]} (${k[0] === k[1] ? '2 x ' + low(R.COLOR_NAME[k[0]]) : low(R.COLOR_NAME[k[0]]) + ' + ' + low(R.COLOR_NAME[k[1]])})` : 'none (always on)');

// ---------- 1. the scenes, on the engine
{
	const quiet = [];
	for (const { p, f, side, q } of powers) { let r = null; try { r = Y.playPower(p.id, side, q); } catch (e) { quiet.push(q.key + ': ' + e.message.slice(0, 80)); continue; } if (!r.fired || r.frames.length < 2 || r.frames.slice(1).some((x) => !Y.caption(x) || /undefined|NaN/.test(Y.caption(x)))) quiet.push(q.key + ' [' + f.name + ']'); }
	A(powers.length > 100 && !quiet.length, `each of the ${powers.length} powers really goes off in the scene its page plays`, J(quiet));
	// (the last words of each rule's scene)
	const WANT = {
		goal: /You move .* spot\. You win\.$/, turn: /You draw 1 card\.$/, paint: /^You paint \S+ blue\.$/, throw: /throws yellow at your Rival's White Out/, move: /^You move .* to the green spot\.$/, cover: /to the green spot, over White Out\.$/,
		leave: /Mush-Kit goes back to your Palette/, wipe: /Mush-Kit is wiped out/, paper: /You stop it with a Newspaper/, extra: /comes in from your Extra Pets\.$/, whiteClear: /to the blue spot\.$/, whiteHeal: /is healed: an Extra Pet again\.$/, deckOut: /Your Rival wins\.$/, tempWipe: /Your wiped-out Pets are healed/,
	};
	const off = Object.keys(Y.RULE).filter((k) => { const r = Y.playRule(k), t = Y.caption(r.frames[r.frames.length - 1]); return !WANT[k] || !WANT[k].test(t) || !!r.over !== ['goal', 'deckOut'].includes(k); });
	A(!off.length && Object.keys(WANT).every((k) => Y.RULE[k]), `each of the ${Object.keys(WANT).length} rule scenes ends as its rule says`, J(off));
}

/** The page's smooth scroll has stopped: -> the element's top. */
// (first wait for it to start moving, up to 2 s: two equal reads before a smooth scroll begins once passed as "settled" at
// the old place, a flake seen 1 run in 3)
const settledTop = async (page, id) => { const top = () => page.evaluate((i) => Math.round(document.getElementById(i).getBoundingClientRect().top), id); const t0 = await top(); for (let i = 0; i < 14 && (await top()) === t0; i++) await new Promise(r => setTimeout(r, 150)); let last = null; for (let i = 0; i < 40; i++) { const t = await page.evaluate((i) => Math.round(document.getElementById(i).getBoundingClientRect().top), id); if (t === last) return t; last = t; await new Promise(r => setTimeout(r, 150)); } return last; };

await gameWiki({
	id: 'rainbow-pets',
	min: { rules: 21, pets: R.ROSTER.length, powers: powers.length, colors: 37, finishes: 4, path: S.PATH.length },
	more: async ({ page, A, M, go }) => {
		A(!fail, `the scenes the pages show hold on the game's own engine (${pass} checks above)`, fail + ' failed');
		const read = (hash, f, arg) => go('#/rainbow-pets/' + hash).then(() => page.evaluate(f, arg));
		const facts = () => ({ h1: document.querySelector('.gw-page h1').textContent, text: document.querySelector('#content > .gw').textContent, art: document.querySelector('.gw-page-art').querySelectorAll('.gw-rb-card').length });
		A(R.ROSTER.every((p) => M.pages.pets.includes(p.id)) && J([...M.pages.powers].sort()) === J([...new Set(powers.map((x) => x.q.key))].sort()) && J(M.pages.path) === J(S.PATH.map((s) => s.id)), 'the pages are the game\'s own Pets, powers and stages');
		const notes = await page.evaluate(() => Object.keys(window.__m.EXACT));
		A(notes.every((k) => powers.some((x) => x.q.key === k)), 'every "Exactly" note belongs to a power of the game', J(notes.filter((k) => !powers.some((x) => x.q.key === k))));

		// ---------- the Pets
		const bad = [], badP = [];
		for (const p of R.ROSTER) {
			const r = await read('pets/' + p.id, () => ({ h1: document.querySelector('.gw-page h1').textContent, chips: document.querySelector('.gw-page').textContent, art: document.querySelectorAll('.gw-page-art .gw-rb-card').length,
				four: document.querySelectorAll('.gw-rb-four .gw-rb-card').length, rows: [...document.querySelectorAll('[data-power]')].map((e) => ({ key: e.dataset.power, h: e.querySelector('h3').textContent, say: e.querySelector('.gw-rb-say').textContent, all: e.textContent, board: !!e.querySelector('.gw-rb-board') })) }));
			const blends = forms(p).map((f) => mixName([...f.c].join('')));
			if (r.h1 !== p.name || !r.chips.includes('#' + p.n) || !r.chips.includes(p.by) || r.art !== forms(p).length || r.four !== 4 * forms(p).length || !blends.every((b) => r.chips.includes(b))) bad.push([p.id, r.h1, blends, r.art, r.four]);
			const mine = powers.filter((x) => x.p === p);
			if (r.rows.length !== mine.length || !mine.every((x, i) => { const w = r.rows[i]; return w.key === x.q.key && w.h.includes(x.q.name) && w.h.endsWith(TYPE[x.q.type]) && w.say === x.q.text && w.board && (!x.q.banner || w.all.includes('Banner: ' + banner(x.q.banner))); })) badP.push([p.id, r.rows.slice(0, 2)]);
		}
		A(!bad.length, `each of the ${R.ROSTER.length} Pets: number, name, artist, true color, its card (both sides of a 2-sided one) and its 4 printings`, J(bad.slice(0, 2)));
		A(!badP.length, `...and all ${powers.length} powers on their Pets' pages, each with its type, banner, text and the moment it goes off`, J(badP.slice(0, 2)));
		const badW = [];
		for (const { q, f } of powers) { const r = await read('powers/' + q.key, facts); if (!(r.h1 === q.name || r.h1 === `${q.name} (${f.name})`) || !r.text.includes(q.text) || !r.text.includes(f.name) || !r.text.includes(TYPE[q.type]) || !r.text.includes(banner(q.banner)) || !!q.transform !== /Transforms/.test(r.text)) badW.push([q.key, r.h1]); }
		A(!badW.length, 'every power\'s own page: type, banner, text, Pet, and whether it transforms', J(badW.slice(0, 4)));

		// ---------- the Printing filter ("a filter that can shift the printing of the 40 cards displayed just like the size filters
		// on the Battlecards part of the wiki")
		const nCards = R.ROSTER.reduce((n, p) => n + forms(p).length, 0), ORDER = [0, 3, 1, 2, 0], prn = [];
		await go('#/rainbow-pets/pets');
		for (const f of ORDER) prn.push(await page.evaluate(async ([f, made]) => {
			const sel = document.querySelector('select.adv-select.gw-rb-printing'); if (!sel) return null;
			const before = sel.value; sel.value = String(f); sel.dispatchEvent(new Event('change', { bubbles: true }));
			await new Promise((r) => setTimeout(r, 500));
			const faces = [...document.querySelectorAll('.gw-tile[data-id] .rp-face')].filter((e) => made.includes(e.closest('.gw-tile').dataset.id)), look = (e) => (e.dataset.ed ? 'shader:' + e.dataset.ed : 'css:' + getComputedStyle(e, '::after').animationName);
			return { before, label: sel.closest('label').querySelector('span').textContent, options: [...sel.options].map((o) => o.textContent), n: faces.length, all: faces.every((e) => e.dataset.fin === String(f) && e.classList.contains('rp-fin-' + f) && e.getAttribute('aria-label').endsWith(', ' + sel.options[f].textContent)), looks: [...new Set(faces.slice(0, 6).map(look))] };
		}, [f, R.ROSTER.map((p) => p.id)]));
		const LOOK = ['css:none', 'shader:foil|css:rp-sheen', 'shader:holo|css:rp-holo', 'shader:polychrome|css:rp-poly'];
		A(prn[0] && prn[0].before === '0' && prn[0].label === 'Printing' && prn[0].options.join() === C.FINISHES.join(), 'the Pets have a Printing filter like Battlecards\' Card size (Plain, Foil, Holo, Polychrome), Plain at first', J(prn[0]));
		A(prn.every((x, i) => x && x.n === nCards && x.all && x.looks.length === 1 && LOOK[ORDER[i]].split('|').includes(x.looks[0])), `choosing a printing redraws all ${nCards} cards (both sides of a 2-sided Pet) with the game's effect`, J(prn.map((x) => x && [x.n, x.all, x.looks])));

		// ---------- the colors
		const mixes = await read('colors', () => Object.fromEntries([...document.querySelectorAll('td[data-mix]')].map((t) => [t.dataset.mix, (t.classList.contains('is-wipe') ? 'wipe:' : t.classList.contains('is-canvas') ? 'canvas:' : 'none:') + t.textContent])));
		const off = R.COLORS.flatMap((a) => R.COLORS.map((b) => a + b)).filter((k) => { const m = R.mix(k[0], k[1]); return mixes[k] !== (m.wipe ? 'wipe:' : m.c ? 'canvas:' : 'none:') + mixName(k); });
		A(Object.keys(mixes).length === 64 && !off.length, 'the 64 mixes of the 8 colors are the engine\'s (Canvas color, no spot, wipe-out)', J(off.slice(0, 5).map((k) => [k, mixes[k]])));
		const deck = await read('rules/setup', () => ({ deck: [...document.querySelectorAll('.gw-rb-dk')].map((a) => a.textContent), text: document.querySelector('.gw-page').textContent, mats: [...document.querySelectorAll('.gw-rb-mat')].map((i) => i.getAttribute('src')) }));
		const mats = await page.evaluate((l) => Promise.all(l.map((s) => new Promise((r) => { const i = new Image(); i.onload = () => r(i.naturalWidth); i.onerror = () => r(0); i.src = s; }))), [...new Set(deck.mats)]);
		A(deck.text.includes(`a deck of ${deckTotal} Color Cards`) && J(deck.deck) === J(Object.entries(R.DECK).map(([c, n]) => `${c === 'N' ? 'Newspaper' : cap(R.COLOR_NAME[c])}: ${n}`)), 'the deck is the game\'s, card by card', J(deck.deck));
		A(mats.length === 2 && mats.every((w) => w > 300), 'the Canvas mat and a Palette mat are pictured', J(mats));

		// ---------- the optional rules and the Painter's Path
		const opts = await read('rules', () => document.querySelector('#content > .gw').textContent);
		A(R.OPTION_KEYS.every((k) => opts.includes(R.OPTIONS[k].name) && opts.includes(R.OPTIONS[k].say)), 'every optional rule, in the game\'s words');
		const badS = [];
		for (const s of S.PATH) { const r = await read('path/' + s.id, () => ({ h1: document.querySelector('.gw-page h1').textContent, text: document.querySelector('#content > .gw').textContent, pets: [...document.querySelectorAll('#content .gw-tile[data-id]')].map((t) => t.dataset.id) })); if (r.h1 !== s.name || !r.text.includes(`First win${s.stars} stars`) || !r.text.includes(`Later wins${S.PATH_REPEAT} stars`) || J(r.pets) !== J(s.foes.flatMap((f) => f.pets)) || !s.foes.every((f) => r.text.includes(f.name)) || !Object.keys(s.opts).every((o) => r.text.includes(R.OPTIONS[o].say))) badS.push([s.id, r.h1, r.pets]); }
		A(!badS.length, `the ${S.PATH.length} Painter's Path stages: their stars, painters, Pets and special rules`, J(badS.slice(0, 2)));

		// ---------- the finishes ("see the cards at all the different rarities with the foil/holo effects")
		const badF = [];
		for (const f of C.FIN_IDS) { const r = await read('finishes/' + low(C.FINISHES[f]), () => ({ text: document.querySelector('.gw-page').textContent, fins: [...document.querySelectorAll('#content .gw-tile .rp-face')].map((e) => e.dataset.fin) })); if (!r.text.includes(C.ODDS[f] + ' in 100 cards') || !r.text.includes(C.SELL[f] + ' stars') || r.fins.length !== nCards || r.fins.some((x) => x !== String(f))) badF.push([f, r.fins.length, r.text.slice(0, 200)]); }
		A(!badF.length, `each finish: its pack odds, its sell price, and every Pet shown in it (${nCards} cards)`, J(badF));
		await go('#/rainbow-pets/finishes');
		await page.waitForFunction(() => document.querySelectorAll('.gw-rb-stage [data-ed]').length >= 3, { timeout: 8000 }).catch(() => {});   // (no WebGL: the CSS look)
		const two = R.ROSTER.find((p) => p.alt), single = R.ROSTER.find((p) => !p.alt);
		const F = await page.evaluate(async ([id, one]) => {
			const faces = () => [...document.querySelectorAll('.gw-rb-stage .rp-face')], look = (e) => (e.dataset.ed ? 'shader:' + e.dataset.ed : 'css:' + getComputedStyle(e, '::after').animationName), out = {};
			out.first = faces().map((e) => ({ fin: e.dataset.fin, label: e.getAttribute('aria-label'), look: look(e) }));
			out.worn = [...document.querySelectorAll('.gw-rb-stage .rp-pet')].map((e) => [e.dataset.wear, getComputedStyle(e).boxShadow]);
			const sel = document.querySelector('.gw-rb-pick'), side = document.querySelector('.gw-rb-side'), pick = (v) => { sel.value = v; sel.dispatchEvent(new Event('change', { bubbles: true })); };
			pick(id); out.before = faces()[0].getAttribute('aria-label'); out.can = !side.hidden && side.offsetHeight > 0; side.click(); out.after = faces().map((e) => e.getAttribute('aria-label'));
			pick(one); out.no = side.offsetHeight === 0; out.one = faces().map((e) => e.getAttribute('aria-label'));
			return out;
		}, [two.id, single.id]);
		A(F.first.length === 4 && F.first.every((x, f) => x.fin === String(f) && x.label.endsWith(', ' + C.FINISHES[f]) && LOOK[f].split('|').includes(x.look)), 'a Pet\'s card in all 4 finishes side by side, with the game\'s own effects', J(F.first));
		A(F.worn.length === 4 && F.worn.every((x, f) => x[0] === String(f) && (!f || /rgb/.test(x[1]))), '...and each as it is worn on the table, glowing', J(F.worn));
		A(F.can && F.before === two.name + ', Plain' && F.after.length === 4 && F.after.every((x, f) => x === `${two.alt.name}, ${C.FINISHES[f]}`), `pick a Pet (${two.name}): its other side (${two.alt.name}) in every finish too`, J([F.before, F.after]));
		A(F.no && F.one.every((x) => x.startsWith(single.name + ',')), `a Pet with one side (${single.name}) offers no other`, J([F.no, F.one]));

		// ---------- the Learn section
		const errors = []; page.on('pageerror', (e) => errors.push(e.message));
		const url = new URL('/learnmagepunk/', page.url()).href; await page.goto(url, { waitUntil: 'domcontentloaded' });
		const L = await page.evaluate(() => {
			const s = document.getElementById('rainbow-pets');
			const n = k => { const e = s && s.querySelector(`[data-rp="${k}"]`); return e ? e.textContent : null; };
			return { has: !!s, toc: !!document.querySelector('nav.toc a[href="#rainbow-pets"]'), players: n('players'), palette: n('palette'), deck: n('deck'), win: n('win'),
				play: !!(s && s.querySelector('a[href="/rainbowpets/"]')), wiki: !!(s && s.querySelector('a[href="/designwiki/#/rainbow-pets"]')), text: s ? s.innerText : '' };
		});
		A(L.has && L.toc, 'learn: a Rainbow Pets section, in the contents');
		A(L.players === '2–4' && L.palette === String(R.PALETTE) && L.deck === String(deckTotal) && L.win === '3', 'learn: its numbers are the engine\'s (2–4 players, the Palette, the deck, 3 on the Canvas)', J(L));
		A(L.play && L.wiki, 'learn: it links to the game and to its wiki page');
		A(/Opposite colors wipe a Pet out/.test(L.text) && /Daniel Espinoza/.test(L.text), 'learn: it teaches mixing and the wipe-out, and credits the game\'s maker');
		await page.click('nav.toc a[href="#rainbow-pets"]');
		const lj = [await page.evaluate(() => location.hash), await settledTop(page, 'rainbow-pets')]; A(lj[0] === '#rainbow-pets' && Math.abs(lj[1]) < 120, 'learn: the contents link jumps to it', J(lj));
		A(errors.length === 0, 'learn: no page errors', errors.slice(0, 3).join(' | '));
	},
});
