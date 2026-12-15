// Pokespire, S3: CARDS CAN BE UPGRADED (Plans/POKESPIRE_SPIRE_PLAN.md; owner, 2026-12-15: "I also want to make cards
// upgradeable like in slay the spire").
//   - every move card has ONE upgraded form, made by rule (pokespire/js/upgrades.js): its name with a "+", one thing
//     better, never cheaper, the same card in every other way; an ability has none;
//   - in a fight the upgraded card does what its words say;
//   - rules 4: at a Pokemon Center you rest, OR upgrade one card of one Pokemon (once a card); rules 3 have no such choice;
//   - runs recorded under rules 3 before this change (pokespire_rules3_records.json) still play to the same end;
//   - the page: "Upgrade a card" at the Center shows each card as it WILL be, the changed words green; by mouse, by
//     finger and by keys alone.
//
//   node overworld/tests/pokespire_upgrades_test.mjs        (POKESPIRE_SHOTS=<dir> keeps screenshots)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';
import * as Rec from '../../pokespire/js/record.js';
import * as Run from '../../pokespire/js/run.js';
import { CARD, ABILITY, newCombat, act as fightAct, legal as fightLegal, view as fightView } from '../../pokespire/js/combat.js';
import { upgradeCard, upKey, isUpKey, baseKey, UPGRADE_BY_HAND } from '../../pokespire/js/upgrades.js';
import { textHTML, cardHTML } from '../../pokespire/js/cardart.js';
import { makeYou, makeFoe } from '../../pokespire/js/monsters.js';
import { MOVE_CARDS } from '../../pokespire/js/cards.js';
import { chooseRun } from '../../pokespire/js/autoplay.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.POKESPIRE_SHOTS || null;
const PORT = 8700;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(50); } return false; }
const lcg = (x) => () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 4294967296);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const digest = (R) => ({ phase: R.phase, act: R.act, floor: R.floor, money: R.money, badges: R.badges, stats: R.stats, team: R.team.map((m) => [m.species, m.level, m.hp, m.maxHp, m.deck.length]), relics: R.relics.map((r) => r.id), rng: R.rng });

// ================================================================= the upgraded forms
// (the game's own moves; the Spire set's upgrades are checked in pokespire_spire_test)
const bases = [...CARD.values()].filter((c) => !c.up && c.set !== 'spire'), ups = [...CARD.values()].filter((c) => c.up && c.set !== 'spire');
A(bases.length === MOVE_CARDS.length + 1 && ups.length === bases.filter((c) => c.kind !== 'power').length && ups.length >= 880, `every move card (and Guard) has an upgraded form: ${ups.length} of them`, [bases.length, ups.length]);
A(bases.every((c) => c.kind === 'power' || (CARD.get(upKey(c.id)) && CARD.get(upKey(c.id)).base === c.id)) && [...CARD.keys()].every((k) => isUpKey(k) === !!CARD.get(k).up) && baseKey('tackle+') === 'tackle' && baseKey('tackle') === 'tackle', 'it stands in the card table under the card\'s id with a "+"');
A(ups.every((u) => upgradeCard(u) === null) && upgradeCard(null) === null && [...ABILITY.values()].every((a) => !CARD.has(upKey(a.id)) || CARD.get(a.id)) && upgradeCard({ id: 'x', kind: 'power', name: 'X' }) === null, 'a card is upgraded once only; an ability has no upgraded form');
const cheaper = ups.filter((u) => u.cost !== CARD.get(u.base).cost);
A(cheaper.length === 0, 'an upgrade NEVER changes a card\'s cost (a buff never lowers a cost)', cheaper.slice(0, 5).map((u) => u.key));
const drift = ups.filter((u) => { const b = CARD.get(u.base); return u.id !== b.id || u.type !== b.type || u.kind !== b.kind || u.target !== b.target || u.cat !== b.cat || u.name !== b.name + '+'; });
A(drift.length === 0, 'it is the same card in every other way: its id (so its picture and effects), type, kind, target; its name with a "+"', drift.slice(0, 5).map((u) => u.key));
const unchanged = ups.filter((u) => { const b = CARD.get(u.base); return u.text === b.text || (same(u.fx, b.fx) && !!u.exhaust === !!b.exhaust); });
A(unchanged.length === 0, 'every one of them changes the card\'s words AND what it does', unchanged.slice(0, 8).map((u) => u.key));
const badMark = ups.filter((u) => u.mark && !(Number.isInteger(u.markAt) && u.text.slice(u.markAt, u.markAt + u.mark.length) === u.mark));
A(badMark.length === 0 && ups.filter((u) => u.mark).length > 800, 'the changed words are marked where they stand in the new text', badMark.slice(0, 5).map((u) => [u.key, u.text, u.mark, u.markAt]));
const how = {}; for (const u of ups) how[u.how] = (how[u.how] || 0) + 1;
A(how.damage > 500 && how.condition > 80 && how.block >= 4 && how.heal >= 10 && how.turns >= 10 && how.exhaust >= 10 && how.draw > 50 && how.draw < 140 && Object.keys(UPGRADE_BY_HAND).every((id) => CARD.has(id)), 'the rule: most deal more damage; the rest give more Block, a stronger condition, a larger heal, more turns, lose Exhaust, or draw a card', how);
const U = (id) => CARD.get(upKey(id)), fxOf = (id, op) => U(id).fx.find((f) => f.op === op);
A(U('tackle').text === 'Deal 8 damage.' && fxOf('tackle', 'dmg').n === 8 && U('thunderbolt').text === 'Deal 20 damage.' && fxOf('thunderbolt', 'dmg').n === 20 && fxOf('hyperbeam', 'dmg').n === 43 && /^Deal 43 damage\. Next turn, draw 2 fewer cards\.$/.test(U('hyperbeam').text), 'about 30% more damage, at least 2: Tackle 6 > 8, Thunderbolt 15 > 20, Hyper Beam 33 > 43 (its drawback stays)', [U('tackle').text, U('thunderbolt').text, U('hyperbeam').text]);
A(U('furyattack').text === 'Deal 4 damage 3 times.' && fxOf('furyattack', 'dmg').n === 4 && fxOf('furyattack', 'dmg').hits === 3 && U('earthquake').text === 'Deal 17 damage to ALL enemies.' && U('nightshade').text === 'Deal exactly 12 damage.', 'a move that hits several times gains at least 1 a hit; one that hits all, or deals an exact amount, grows the same way', [U('furyattack').text, U('earthquake').text, U('nightshade').text]);
A(U('guard').text === 'Gain 8 Block.' && fxOf('guard', 'block').n === 8 && U('growl').text === 'Apply 2 Weak.' && U('swordsdance').text === 'Gain 3 Strength.' && U('calmmind').text === 'Gain 2 Strength. Gain 1 Dexterity.' && U('toxic').text === 'Apply 4 Badly Poisoned.', 'Block: Guard 5 > 8; a condition: 1 more of the first (Growl, Swords Dance, Calm Mind, Toxic)', [U('guard').text, U('growl').text, U('calmmind').text]);
A(U('recover').text === 'Heal 35% of your max HP. Exhaust.' && fxOf('recover', 'heal').pct === 0.35 && U('recover').exhaust === true && U('raindance').text === 'Weather: Rain for 7 turns.' && fxOf('raindance', 'weather').turns === 7 && U('agility').text === 'Next turn, draw 3 more cards.' && fxOf('agility', 'drawNext').n === 3, 'a heal 10 points more, weather 2 turns more, a card that draws 1 more', [U('recover').text, U('raindance').text, U('agility').text]);
A(CARD.get('teleport').exhaust === true && !U('teleport').exhaust && !/Exhaust/.test(U('teleport').text) && U('torment').text === 'Apply Torment. Draw 1 card.' && U('torment').fx.some((f) => f.op === 'draw' && f.n === 1) && !CARD.get('torment').fx.some((f) => f.op === 'draw'), 'a card with nothing to grow loses Exhaust, or else draws a card', [U('teleport').text, U('torment').text]);
A(textHTML(U('tackle')) === '<span>Deal <b class="pc-up">8</b> damage.</span>' && textHTML(CARD.get('tackle')) === 'Deal 6 damage.' && / up /.test(cardHTML(U('tackle'))) && !/ up /.test(cardHTML(CARD.get('tackle'))) && /data-card="tackle"/.test(cardHTML(U('tackle'))) && />Tackle\+</.test(cardHTML(U('tackle'))), 'drawn, an upgraded card is marked, its name has the "+", and the changed words are set apart');
A(JSON.stringify(CARD.get('tackle')) === JSON.stringify(MOVE_CARDS.find((c) => c.id === 'tackle')), 'the card it was made from is untouched');

// ================================================================= in a fight
{
	const fight = (deck) => newCombat({ seed: 11, kind: 'normal', you: [makeYou('bulbasaur', 10, { deck })], foe: [makeFoe('snorlax', 10, 'normal', 5, { maxHp: 200 })] });
	const play = (S, id) => { const v = fightView(S), me = v.units.find((u) => u.side === 'you'), h = me.hand.find((c) => c.id === id), a = fightLegal(S).find((x) => x.t === 'play' && x.h === h.h); return fightAct(S, a); };
	const hpOf = (S) => fightView(S).units.find((u) => u.side === 'foe').hp, blockOf = (S) => fightView(S).units.find((u) => u.side === 'you').block;
	const S0 = fight(Array(10).fill('tackle')), S1 = fight(Array(10).fill('tackle+'));
	const d0 = hpOf(S0) - hpOf(play(S0, 'tackle')), d1 = hpOf(S1) - hpOf(play(S1, 'tackle+'));
	A(d0 > 0 && d1 > d0 && Math.abs(d1 / d0 - 8 / 6) < 0.2, `in a fight Tackle+ hits harder than Tackle, by what its words say (${d0} > ${d1})`, [d0, d1]);
	const G0 = fight(Array(10).fill('guard')), G1 = fight(Array(10).fill('guard+'));
	const b0 = blockOf(play(G0, 'guard')) - blockOf(G0), b1 = blockOf(play(G1, 'guard+')) - blockOf(G1);
	A(b0 === 5 && b1 === 8, 'Guard+ gives 8 Block where Guard gives 5', [b0, b1]);
	const hv = fightView(S1).units.find((u) => u.side === 'you').hand[0];
	A(hv.id === 'tackle+' && CARD.get(hv.id).up && hv.cost === 1, 'the hand holds the upgraded card, at the cost it had');
}

// ================================================================= at a Pokemon Center
/** Play with the plain player until a Center (never choosing there). */
function toCenter(seed, rev, skip = 0) {
	let Q = Run.newRun({ seed, rev }); const r = lcg(seed * 131 + 7); let acts = rev > 2 ? Rec.head(rev) : '', n = 0, seen = 0;
	while (Q.phase !== 'won' && Q.phase !== 'lost' && n < 6000) {
		if (Q.phase === 'rest' && seen++ >= skip) return { Q, acts };
		const a = chooseRun(Q, Run.legalRun, r); acts += Rec.encode(Q, a); Q = Run.actRun(Q, a); n++;
	}
	return null;
}
{
	let at = null, seed = 0;
	for (seed = 1; seed <= 30 && !at; seed++) { const c = toCenter(seed, 4); if (c && c.Q.team.length >= 2) at = { ...c, seed }; }
	A(!!at, 'the plain player reaches a Pokemon Center with two Pokemon or more', seed);
	const { Q, acts } = at, L = Run.legalRun(Q), upsL = L.filter((a) => a.t === 'upgrade'), cards = Q.team.reduce((n, m) => n + m.deck.length, 0);
	A(Q.rev === 4 && L.some((a) => a.t === 'heal') && L.some((a) => a.t === 'leave') && upsL.length === cards && Q.team.every((m, i) => m.deck.every((_, k) => upsL.some((a) => a.m === i && a.k === k))), `rules 4: at a Center you may rest, leave, or upgrade any one of your ${cards} cards`, [upsL.length, cards]);
	const a = upsL.find((x) => x.m === 1) || upsL[0], id = Q.team[a.m].deck[a.k], hp0 = Q.team.map((m) => m.hp), decks0 = JSON.stringify(Q.team.map((m) => m.deck));
	const Q2 = Run.actRun(JSON.parse(JSON.stringify(Q)), a);
	const decksWant = JSON.parse(decks0); decksWant[a.m][a.k] = id + '+';
	A(Q2.team[a.m].deck[a.k] === id + '+' && same(Q2.team.map((m) => m.deck), decksWant) && Q2.phase === 'map' && same(Q2.team.map((m) => m.hp), hp0) && Q2.stats.upgrades === 1, 'upgrading changes that one card of that one Pokemon, and is INSTEAD of resting: nobody is healed, and you are back on the map', [id, Q2.phase]);
	A(Run.canUpgrade(id) && !Run.canUpgrade(id + '+') && !Run.canUpgrade('no-such-card') && (() => { try { Run.actRun(JSON.parse(JSON.stringify(Q)), { t: 'upgrade', m: 0, k: 999 }); return false; } catch { return true; } })(), 'a card is upgraded once; what is not a card of the deck is refused');
	// (the record: the upgrade is one more action, and the run plays again to the same place)
	const rec = acts + Rec.encode(Q, a), out = Rec.replay('unused', '', ''), again = (() => { let R = Run.newRun({ seed: at.seed, rev: 4 }); const body = Rec.bodyOf(rec); for (let k = 0; k + 2 <= body.length; k += 2) R = Run.actRun(R, Rec.decode(R, body.slice(k, k + 2))); return R; })();
	A(!!out && Rec.rulesOf(rec) === 4 && same(again.team.map((m) => m.deck), Q2.team.map((m) => m.deck)) && again.phase === 'map', 'the upgrade is recorded as one more action, and the record plays again to the same decks');
	// (on with the run: the card is still upgraded after the next fights, and comes to the hand upgraded)
	let R = Q2; const r = lcg(99); let n = 0, inHand = false, foeUp = false;
	while (R.phase !== 'won' && R.phase !== 'lost' && n < 400) {
		if (R.combat) { const v = fightView(R.combat); if (v.units.some((u) => u.side === 'you' && (u.hand || []).some((c) => c.id === id + '+'))) inHand = true; if (R.combat.units.some((u) => u.side === 'foe' && [...u.draw, ...u.hand, ...u.discard].some((c) => isUpKey(c.id)))) foeUp = true; }
		R = Run.actRun(R, chooseRun(R, Run.legalRun, r)); n++;
	}
	A(inHand && !foeUp, 'in the fights after, the card comes to the hand upgraded; no enemy holds an upgraded card', { inHand, foeUp });
	A(R.team.length < a.m + 1 || R.team[a.m].deck.includes(id + '+') || R.team[a.m].deck.length < Q2.team[a.m].deck.length, 'and the Pokemon keeps it');
	// (the next Center: that card is not offered again; the others are)
	const next = toCenter(at.seed, 4, 1);
	if (next) { const L2 = Run.legalRun(next.Q).filter((x) => x.t === 'upgrade'); A(L2.every((x) => !isUpKey(next.Q.team[x.m].deck[x.k])), 'no upgraded card is ever offered for upgrading again'); } else A(true, '(that run has no second Center)');
	// ---- rules 3 have no such choice
	const c3 = toCenter(at.seed, 3);
	A(!!c3 && c3.Q.rev === 3 && !Run.legalRun(c3.Q).some((x) => x.t === 'upgrade') && (() => { try { Run.actRun(JSON.parse(JSON.stringify(c3.Q)), { t: 'upgrade', m: 0, k: 0 }); return false; } catch { return true; } })(), 'a run of rules 3 has no upgrade at its Centers, and refuses one');
}

// ================================================================= runs recorded under rules 3 still play to the same end
const OLD = JSON.parse(fs.readFileSync(path.join(HERE, 'pokespire_rules3_records.json'), 'utf8'));
A(OLD.length === 6 && OLD.every((r) => Rec.rulesOf(r.acts) === 3) && OLD.some((r) => r.end.phase === 'won') && OLD.filter((r) => r.campaign).length === 3, 'six runs recorded under rules 3 are kept: one of them won, three of them campaigns');
for (const r of OLD) {
	const out = Rec.replay(r.seed, r.campaign, r.acts);
	A(!!out && out.done && out.n === Rec.count(r.acts) && out.R.rev === 3 && same(digest(out.R), r.end) && out.R.team.every((m) => m.deck.every((k) => !isUpKey(k))), `the run "${r.seed}" (${r.campaign || 'random region'}, ${Rec.count(r.acts)} actions) plays to the same end as when it was recorded`, out && { done: out.done, n: out.n, end: digest(out.R) });
}

// ================================================================= the page
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ttf': 'font/ttf', '.ogg': 'audio/ogg', '.svg': 'image/svg+xml' };
const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') { for await (const _ of req); res.writeHead(200, { 'content-type': 'application/json' }); res.end('{}'); return; }
	const f = u.endsWith('/') ? u + 'index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise((r) => server.listen(PORT, r));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 180000, args: ['--no-sandbox', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
try {
	for (const [name, how, vp] of [['mouse', 'mouse', { width: 1600, height: 900, deviceScaleFactor: 1 }], ['finger', 'touch', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }], ['keys', 'key', { width: 1600, height: 900, deviceScaleFactor: 1 }]]) {
		const page = await (await browser.createBrowserContext()).newPage();
		await page.setViewport(vp);
		const errors = [];
		page.on('pageerror', (e) => errors.push(e.message));
		page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|Failed to load resource/i.test(m.text())) errors.push('console: ' + m.text()); });
		const shot = async (n) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `s3_${name}_${n}.png`) }); };
		await page.goto(`http://localhost:${PORT}/pokespire/?seed=s3`, { waitUntil: 'domcontentloaded' });
		A(await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000), `[${name}] the page is ready`);
		await page.evaluate(() => { try { localStorage.setItem('micatro_sfx', '0'); } catch { /* ignore */ } });
		await page.evaluate(() => window.__pokespire.newRun(''));
		await sleep(400);
		// (the game's plain player plays real actions until the run stands in a Pokemon Center)
		const met = await page.evaluate(async () => {
			const X = window.__pokespire, { chooseRun } = await import('/pokespire/js/autoplay.js'), { legalRun } = await import('/pokespire/js/run.js');
			let x = 5; const r = () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 4294967296);
			for (let n = 0; n < 4000; n++) { const R = X.run(); if (!R || R.phase === 'won' || R.phase === 'lost') return 'ended'; if (R.phase === 'rest') return 'ok'; X.act(chooseRun(R, legalRun, r)); }
			return 'none';
		});
		A(met === 'ok' && (await page.evaluate(() => /^zz0[4-9a-z]/.test(window.__pokespire.record().acts))), `[${name}] a run of rules 4 or later comes to a Pokemon Center`, met);
		await sleep(900);
		const KEY = { confirm: 'KeyZ', up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' };
		/** Press the first live button matching sel, with this pass's ONE input: a real mouse click, a real tap, or arrows and Z. */
		const pick = async (sel) => {
			const at = () => page.evaluate((s) => { const e = [...document.querySelectorAll(s)].find((x) => !x.disabled && x.getBoundingClientRect().width > 4); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + Math.min(b.height / 2, 40) }; }, sel);
			if (how !== 'key') { const p = await at(); if (!p) return false; if (how === 'mouse') await page.mouse.click(p.x, p.y); else await page.touchscreen.tap(p.x, p.y); await sleep(80); return true; }
			const onIt = () => page.evaluate((s) => { const f = window.__pokespire.focus(); return !!(f && f.matches(s)); }, sel);
			await waitFor(() => page.evaluate(() => !!window.__pokespire.focus()), 400);
			if (!(await page.evaluate(() => !!window.__pokespire.focus()))) { await page.keyboard.press(KEY.down); await waitFor(() => page.evaluate(() => !!window.__pokespire.focus()), 1000); }
			for (let i = 0; i < 60 && !(await onIt()); i++) {
				const dir = await page.evaluate((s) => { const f = window.__pokespire.focus(), t = [...document.querySelectorAll(s)].find((x) => !x.disabled && x.getBoundingClientRect().width > 4); if (!f || !t) return null; const a = f.getBoundingClientRect(), b = t.getBoundingClientRect(); const dx = (b.left + b.width / 2) - (a.left + a.width / 2), dy = (b.top + b.height / 2) - (a.top + a.height / 2); return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); }, sel);
				if (!dir) return false;
				const before = await page.evaluate(() => { const r = window.__pokespire.focus().getBoundingClientRect(); return r.left + ',' + r.top; });
				await page.keyboard.press(KEY[dir]); await sleep(60);
				const after = await page.evaluate(() => { const r = window.__pokespire.focus().getBoundingClientRect(); return r.left + ',' + r.top; });
				if (after === before) { await page.keyboard.press(KEY[dir === 'left' || dir === 'right' ? 'down' : 'right']); await sleep(60); }
			}
			if (!(await onIt())) return false;
			await page.keyboard.press(KEY.confirm); await sleep(80);
			return true;
		};
		const center = await page.evaluate(() => { const b = (s) => { const e = document.querySelector(s); return e ? { text: e.textContent, off: e.disabled } : null; }; return { heal: b('.b-heal'), up: b('.b-upgrade-open'), forget: b('.b-forget-open'), leave: b('.b-leave'), order: [...document.querySelectorAll('.ps-acts .btn')].map((e) => (/b-[a-z-]+/.exec(e.className.replace('btn', '')) || [''])[0]) }; });
		A(center.heal && center.up && !center.up.off && /Upgrade a card/.test(center.up.text) && /instead of resting/.test(center.up.text) && center.leave && center.order.indexOf('b-upgrade-open') === 1, `[${name}] the Center offers Rest, then "Upgrade a card (instead of resting)"`, center);
		await shot('1_center');
		const before = await page.evaluate(() => { const R = window.__pokespire.run(); return { decks: R.team.map((m) => m.deck.slice()), hp: R.team.map((m) => m.hp), acts: window.__pokespire.record().acts.length }; });
		A(await pick('.b-upgrade-open'), `[${name}] "Upgrade a card" is pressed`);
		await sleep(400);
		// (with more than one Pokemon, first whose card)
		if (!(await page.evaluate(() => !!document.querySelector('.ps-deckgrid')))) { A(await pick('.ps-modal .b-target, .ps-modal .modal-box .btn'), `[${name}] a Pokemon is chosen`); await sleep(400); }
		const grid = await page.evaluate(() => [...document.querySelectorAll('.ps-deckgrid .b-upgrade')].map((b) => { const c = b.querySelector('.pc-card'), m = c.querySelector('.pc-up'), nm = c.querySelector('.pc-name'); return { id: c.dataset.card, up: c.classList.contains('up'), name: nm.textContent, mark: m ? m.textContent : null, green: m ? getComputedStyle(m).color : null, ink: getComputedStyle(c.querySelector('.pc-text')).color, nameCol: getComputedStyle(nm).color, text: c.querySelector('.pc-text').textContent, kids: c.querySelector('.pc-text').children.length, want: (window.__pokespire.cardText ? window.__pokespire.cardText(c.dataset.card + '+') : c.querySelector('.pc-text').textContent) }; }));
		A(grid.length >= 8 && grid.every((g) => g.up && /\+$/.test(g.name)), `[${name}] each card of the deck is shown as it WILL be: upgraded, its name with a "+"`, grid.slice(0, 3));
		A(grid.filter((g) => g.mark).length >= grid.length - 2 && grid.filter((g) => g.mark).every((g) => g.green !== g.ink && g.text.includes(g.mark) && g.kids === 1 && g.text === g.want), `[${name}] and the words the upgrade changes are set apart in green`, grid.slice(0, 3));
		await shot('2_choose');
		const first = grid[0];
		A(await pick('.ps-deckgrid .b-upgrade'), `[${name}] a card is chosen`);
		A(await waitFor(() => page.evaluate(() => window.__pokespire.view().phase === 'map'), 4000), `[${name}] and the run is back on the map`);
		const after = await page.evaluate(() => { const R = window.__pokespire.run(), t = document.getElementById('ps-toast'); return { decks: R.team.map((m) => m.deck.slice()), hp: R.team.map((m) => m.hp), acts: window.__pokespire.record().acts.length, done: window.__pokespire.upgraded(), toast: t && !t.hidden ? t.textContent : '', modal: !!document.querySelector('.ps-modal.open .ps-deckgrid') }; });
		const changed = []; after.decks.forEach((d, i) => d.forEach((k, j) => { if (k !== before.decks[i][j]) changed.push([before.decks[i][j], k]); }));
		A(changed.length === 1 && changed[0][1] === changed[0][0] + '+' && changed[0][0] === first.id && after.acts === before.acts + 2 && after.done.length === 1 && after.done[0].id === first.id, `[${name}] exactly that card became its upgraded form, as one recorded action`, { changed, first: first.id });
		A(JSON.stringify(after.hp) === JSON.stringify(before.hp) && /became/.test(after.toast) && after.toast.includes(first.name) && !after.modal, `[${name}] nobody was healed (it was instead of resting), and the page says what became what`, after.toast);
		// (the run is its record: played again from the record, the deck is the same)
		const again = await page.evaluate(async () => { const X = window.__pokespire, Rc = await import('/pokespire/js/record.js'), r = X.record(), out = Rc.replay(r.seed, r.campaign, r.acts); return out && out.done ? out.R.team.map((m) => m.deck.slice()) : null; });
		A(JSON.stringify(again) === JSON.stringify(after.decks), `[${name}] played again from its record, the run has the same upgraded card`);
		A(errors.length === 0, `[${name}] no page errors`, errors.slice(0, 3));
		await page.close();
	}
} finally { await browser.close(); server.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
