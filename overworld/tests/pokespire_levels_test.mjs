// pokespire_levels_test.mjs — S7 of Plans/POKESPIRE_SPIRE_PLAN.md: THE 20 HARDER LEVELS (rules 16).
//   - there are 20; each adds exactly the one thing it says and keeps every earlier one (each is measured against the
//     level below it, in the same fight, Mart, rest or treasure);
//   - a run's level rides in its record ("zz0gzy05": rules 16, level 5), so a replay, a save and the server play it the same;
//   - a run of rules 15 has no level, and six runs recorded under rules 15 play to the very same end;
//   - the page: the menu shows the levels the account has opened, a minus and a plus choose one (mouse, keyboard, touch),
//     what the level adds is written under it, a run shows its level in the top bar, and a guest's run is the plain game.
// (That the SERVER opens a level only for a won run it has played again is starpay_server_test's.)
//
//   node overworld/tests/pokespire_levels_test.mjs        (POKESPIRE_SHOTS=<dir> keeps screenshots)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';
import * as Rec from '../../pokespire/js/record.js';
import * as Run from '../../pokespire/js/run.js';
import { CARD } from '../../pokespire/js/combat.js';
import { chooseRun } from '../../pokespire/js/autoplay.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.POKESPIRE_SHOTS || null;
const PORT = 8702;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(50); } return false; }
const lcg = (x) => () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 4294967296);
const clone = (x) => JSON.parse(JSON.stringify(x));
const digest = (R) => ({ phase: R.phase, act: R.act, floor: R.floor, money: R.money, badges: R.badges, stats: R.stats, team: R.team.map((m) => [m.species, m.level, m.hp, m.maxHp, m.deck.length]), relics: R.relics.map((r) => r.id), rng: R.rng });

// ================================================================= the levels themselves
A(Run.RUN_REV >= 16 && Run.LEVELS.length === 20 && Run.MAX_LEVEL === 20 && new Set(Run.LEVELS).size === 20 && Run.LEVELS.every((t) => typeof t === 'string' && t.length > 15 && /\.$/.test(t)), 'there are 20 harder levels, each with its own line of words');
{
	/** A run at `level`, its first Pokemon chosen (the same one at every level). */
	const start = (level, rev = Run.RUN_REV) => { let R = Run.newRun({ seed: 31, rev, ...(level ? { level } : {}) }); R = Run.actRun(R, { t: 'pick', i: 0 }); return R; };
	const at = (R, type, o = {}) => { const Q = clone(R); if (o.act != null) Q.act = o.act; Q.rng = o.rng || 4242; const n = Q.map.rows.flat().find((x) => x.type === type) || { ...Q.map.rows[1][0], type }; return Run.arriveForTest(Q, { ...n, type }); };
	const foes = (Q) => Q.combat.units.filter((u) => u.side === 'foe').map((u) => ({ hp: u.maxHp, str: u.c.strength || 0, rank: u.rank, up: [...u.draw, ...u.hand, ...u.discard].filter((x) => /\+$/.test(x.id)).length, cards: u.draw.length + u.hand.length + u.discard.length }));
	const L = [...Array(21)].map((_, n) => start(n));
	const ratio = (n, type, rank) => { const a = foes(at(L[n - 1], type)).find((x) => x.rank === rank), b = foes(at(L[n], type)).find((x) => x.rank === rank); return a && b ? b.hp / a.hp : null; };
	const near = (x, want) => x != null && Math.abs(x - want) < 0.03;
	A(L[0].level === undefined && L[7].level === 7 && Run.viewRun(L[7]).level === 7 && Run.viewRun(L[0]).level === 0 && L.every((R) => R.team[0].species === L[0].team[0].species), 'a run knows its level, and its view says it');
	A(near(ratio(1, 'fight', 'normal'), 1.1) && near(ratio(1, 'elite', 'elite'), 1) && near(ratio(1, 'gym', 'boss'), 1), 'level 1: wild and trainer Pokémon have 10% more HP, and nothing else has', [ratio(1, 'fight', 'normal'), ratio(1, 'elite', 'elite'), ratio(1, 'gym', 'boss')]);
	A(near(ratio(2, 'elite', 'elite'), 1.15) && near(ratio(2, 'fight', 'normal'), 1), 'level 2: elites have 15% more HP');
	A(near(ratio(3, 'gym', 'boss'), 1.15) && near(ratio(3, 'elite', 'elite'), 1), 'level 3: bosses have 15% more HP');
	const healed = (n) => { const Q = clone(L[n]); Q.team[0].hp = 1; const R2 = Run.actRun(at(Q, 'rest'), { t: 'heal' }); return (R2.team[0].hp - 1) / R2.team[0].maxHp; };
	A(near(healed(3), 0.3) && near(healed(4), 0.25) && near(healed(18), 0.25) && near(healed(19), 0.2), 'level 4: a rest heals 25%, not 30%; level 19: 20%', [healed(3), healed(4), healed(19)]);
	const curses = (R) => R.team[0].deck.filter((id) => CARD.get(id).kind === 'curse').length;
	A(curses(L[4]) === 0 && curses(L[5]) === 1 && curses(L[20]) === 1 && L[5].team[0].deck.length === L[4].team[0].deck.length + 1, 'level 5: the first Pokémon starts with a curse');
	const str = (n, type, rank) => foes(at(L[n], type)).find((x) => x.rank === rank).str;
	A(str(5, 'fight', 'normal') === 0 && str(6, 'fight', 'normal') === 1 && str(6, 'elite', 'elite') === 0, 'level 6: wild and trainer Pokémon start with 1 Strength');
	A(str(7, 'elite', 'elite') === 1 && str(7, 'gym', 'boss') === 0, 'level 7: elites do');
	A(str(8, 'gym', 'boss') === 1, 'level 8: bosses do');
	A(str(18, 'fight', 'normal') === 2 && str(18, 'elite', 'elite') === 2 && str(18, 'gym', 'boss') === 2 && str(17, 'fight', 'normal') === 1, 'level 18: every enemy starts with 1 more');
	const prices = (n) => at(L[n], 'shop').pending.shop.stock.map((x) => x.price);
	A(prices(8).length === prices(9).length && prices(9).every((p, i) => Math.abs(p - prices(8)[i] * 1.15) <= 1) && prices(9).some((p, i) => p > prices(8)[i]), 'level 9: everything at a Mart costs 15% more', [prices(8).slice(0, 4), prices(9).slice(0, 4)]);
	// (a fight won: what it pays, and how many cards it offers)
	const win = (n) => { let Q = at(L[n], 'fight'); const r = lcg(8); let k = 0; while (Q.phase !== 'reward' && Q.phase !== 'lost' && k++ < 600) { for (const u of Q.combat.units) { if (u.side === 'foe' && !u.fainted) { u.hp = 1; u.block = 0; } else if (!u.fainted) u.hp = u.maxHp; } Q = Run.actRun(Q, chooseRun(Q, Run.legalRun, r)); } return Q.pending.reward; };
	const w9 = win(9), w10 = win(10), w13 = win(13), w14 = win(14);
	A(w9.money > 0 && Math.abs(w10.money - w9.money * 0.75) <= 1, `level 10: fights pay 25% fewer Poké Dollars (${w9.money} > ${w10.money})`);
	A(w13.cards.length === 3 && w14.cards.length === 2, 'level 14: card rewards offer 1 fewer card');
	const up = (n, type, rank) => { const x = foes(at(L[n], type)).find((y) => y.rank === rank); return x.up / x.cards; };
	A(up(10, 'fight', 'normal') === 0 && up(11, 'fight', 'normal') > 0.5 && up(11, 'elite', 'elite') === 0, 'level 11: wild and trainer Pokémon play upgraded cards', up(11, 'fight', 'normal'));
	A(up(12, 'elite', 'elite') > 0.5 && up(12, 'gym', 'boss') === 0, 'level 12: elites do');
	A(up(13, 'gym', 'boss') > 0.5, 'level 13: bosses do');
	const keys = (n) => { let k = 0; for (let i = 0; i < 200; i++) if (at(L[n], 'treasure', { rng: 1000 + i * 7919 }).pending.reward.key) k++; return k; };
	const k14 = keys(14), k15 = keys(15);
	A(k14 === 200 && k15 > 70 && k15 < 130, `level 15: a treasure holds a key item only half the time (${k15} of 200)`);
	A(L[15].money === Run.MONEY.start && L[16].money === Math.floor(Run.MONEY.start / 2), 'level 16: you begin with half the Poké Dollars');
	A(near(ratio(17, 'fight', 'normal'), 1.15), 'level 17: wild and trainer Pokémon have 15% more HP again');
	const champ = (n) => { const Q = clone(L[n]); Q.act = Run.actsOf(Q).length - 1; return foes(at(Q, 'champion')); };
	const c19 = champ(19), c20 = champ(20);
	A(c19.length === c20.length && c19.some((x, i) => x.rank !== 'boss' && c20[i].hp > x.hp * 1.2) && c19.every((x, i) => (x.rank === 'boss' ? c20[i].hp === x.hp : true)), 'level 20: every Pokémon of the Champion\'s has a boss\'s HP', [c19.map((x) => x.hp), c20.map((x) => x.hp)]);
	// (and every earlier thing is still there at 20)
	A(near(ratio(1, 'fight', 'normal') * 1, 1.1) && foes(at(L[20], 'fight'))[0].hp > foes(at(L[0], 'fight'))[0].hp * 1.24 && curses(L[20]) === 1 && near(healed(20), 0.2) && L[20].money === Math.floor(Run.MONEY.start / 2), 'level 20 keeps all the earlier ones');
	// (rules 15 know no level)
	const r15 = start(5, 15);
	A(r15.level === undefined && curses(r15) === 0 && Run.viewRun(r15).level === 0, 'a run of rules 15 has no level, whatever is asked');
	// (whole runs at the top level end without a throw)
	const whole = [1, 2, 3].map((s) => { let Q = Run.newRun({ seed: s * 101, level: 20 }); const r = lcg(s); let n = 0, err = null; try { while (Q.phase !== 'won' && Q.phase !== 'lost' && n++ < 9000) Q = Run.actRun(Q, chooseRun(Q, Run.legalRun, r)); } catch (e) { err = e.message; } return { phase: Q.phase, err }; });
	A(whole.every((x) => !x.err && (x.phase === 'won' || x.phase === 'lost')), '3 whole runs at level 20 by the plain player: none throws, each ends', whole);
}

// ================================================================= a fight that is over as it begins
{
	// BUG FIXED (rules 16): with every enemy knocked out at the start of a combat, the run was left in a fight with no move
	const stuck = (rev) => { globalThis.__pokespireTune = { hp: { normal: 0.01, elite: 0.01, boss: 0.01 }, hpGrow: 0, str: [0, 0], restHeal: 0.3 }; try { let R = Run.newRun({ seed: 31, rev }); R = Run.actRun(R, { t: 'pick', i: 0 }); R.relics.push({ kind: 'key', id: 'meteorite' }); const n = R.map.rows.flat().find((x) => x.type === 'fight'); const Q = Run.arriveForTest(clone(R), { ...n }); return { phase: Q.phase, moves: Run.legalRun(Q).length, wins: Q.stats.wins }; } finally { delete globalThis.__pokespireTune; } };
	const now = stuck(Run.RUN_REV);
	A(now.phase === 'reward' && now.moves > 0 && now.wins === 1, 'enemies of 1 HP against a key item that hurts them as the combat begins: the fight is won at once, and the run goes on to its reward', now);
}

// ================================================================= the record
{
	A(Rec.head(16) === 'zz0g' && Rec.head(16, 5) === 'zz0gzy05' && Rec.head(16, 20) === 'zz0gzy0k' && Rec.ACTS_RE.test(Rec.head(16, 20)), 'a record of a harder level says so after its rules: "zz0gzy05" is rules 16, level 5');
	A(Rec.levelOf('zz0gzy05aa') === 5 && Rec.levelOf('zz0gaa') === 0 && Rec.levelOf('aa') === 0 && Rec.bodyOf('zz0gzy05aabb') === 'aabb' && Rec.bodyOf('zz0gaabb') === 'aabb' && Rec.count('zz0gzy05aabb') === 2, 'the level is read back, and the actions begin after it');
	A(Rec.levelOf('zz0gzy00') === null && Rec.levelOf('zz0gzy0l') === null && Rec.levelOf('zz0fzy05') === null && Rec.replay('s1', '', 'zz0gzy0l00') === null && Rec.replay('s1', '', 'zz0fzy0500') === null, 'level 0 written out, level 21, and a level on a record of rules 15 are refused');
	const play = (seed, level) => { let Q = Rec.startRun(seed, '', Run.RUN_REV, level), acts = Rec.head(Run.RUN_REV, level), n = 0; const r = lcg(Rec.seedNum(seed)); while (Q.phase !== 'won' && Q.phase !== 'lost' && n++ < 4000) { const a = chooseRun(Q, Run.legalRun, r); acts += Rec.encode(Q, a); Q = Run.actRun(Q, a); } return { acts, R: Q }; };
	const p7 = play('lv-a', 7), out = Rec.replay('lv-a', '', p7.acts), asPlain = Rec.replay('lv-a', '', Rec.head() + Rec.bodyOf(p7.acts));
	A(out && out.done && out.R.level === 7 && same(digest(out.R), digest(p7.R)) && out.n === Rec.count(p7.acts), 'a run at level 7 plays again from its record to the very same end');
	A(!asPlain || !asPlain.done || !same(digest(asPlain.R), digest(p7.R)), 'and the same actions without the level are another run (or no run at all)');
	const won = { phase: 'won', rev: 16, level: 4 }, top = { phase: 'won', rev: 16, level: 20 };
	A(Rec.opensLevel(won) === 5 && Rec.opensLevel({ phase: 'won', rev: 16 }) === 1 && Rec.opensLevel(top) === null && Rec.opensLevel({ phase: 'lost', rev: 16, level: 4 }) === null && Rec.opensLevel({ phase: 'won', rev: 15 }) === null && Rec.LEVEL_KEY(5) === 'pokespire:level:5', 'a run won opens the level above its own; a run lost, a run of rules 15 and a run at level 20 open none');
	const OLD = JSON.parse(fs.readFileSync(path.join(HERE, 'pokespire_rules15_records.json'), 'utf8'));
	const bad = OLD.filter((r) => { const o = Rec.replay(r.seed, r.campaign, r.acts); return !(o && o.done && o.n === Rec.count(r.acts) && o.R.rev === 15 && o.R.level === undefined && same(digest(o.R), r.end)); });
	A(OLD.length === 6 && OLD.every((r) => Rec.rulesOf(r.acts) === 15 && Rec.levelOf(r.acts) === 0) && bad.length === 0, 'the six runs recorded under rules 15 play to the very same end', bad.map((r) => r.seed));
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
	for (const [name, vp] of [['desktop', { width: 1600, height: 900, deviceScaleFactor: 1 }], ['portrait', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }]]) {
		const page = await (await browser.createBrowserContext()).newPage();
		await page.setViewport(vp);
		const errors = [];
		page.on('pageerror', (e) => errors.push(e.message));
		page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|Failed to load resource/i.test(m.text())) errors.push('console: ' + m.text()); });
		const shot = async (n) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `levels_${name}_${n}.png`) }); };
		await page.goto(`http://localhost:${PORT}/pokespire/`, { waitUntil: 'domcontentloaded' });
		A(await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000), `[${name}] the page is ready`);
		await page.evaluate(() => { try { localStorage.setItem('micatro_sfx', '0'); } catch { /* ignore */ } });
		const menu = () => page.evaluate(() => { const q = (s) => document.querySelector(s), box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; }; const st = q('#stage').getBoundingClientRect(); return { row: !!q('.ps-levelrow'), name: q('.ps-levelname') ? q('.ps-levelname').textContent : null, text: q('.ps-leveltext') ? q('.ps-leveltext').textContent : null, down: q('.b-level-down') ? { off: q('.b-level-down').disabled, ...box(q('.b-level-down')) } : null, up: q('.b-level-up') ? { off: q('.b-level-up').disabled, ...box(q('.b-level-up')) } : null, rowBox: box(q('.ps-levelrow')), stage: { l: st.left, r: st.right, t: st.top, b: st.bottom }, lv: window.__pokespire.level() }; });
		const m0 = await menu();
		A(!m0.row && m0.lv.open === 0 && m0.lv.chosen === 0, `[${name}] a guest (no level opened) sees no level row: the menu is as it was`);
		// (the account has opened 6: the server said so)
		await page.evaluate(() => window.__pokespire.levelsOpen(6));
		const m1 = await menu();
		A(m1.row && /plain game/i.test(m1.name) && /6 harder levels open/.test(m1.name) && m1.down.off && !m1.up.off && !m1.text, `[${name}] with 6 opened: a row with a minus and a plus, on "the plain game"`, m1.name);
		A(m1.rowBox.l >= m1.stage.l - 1 && m1.rowBox.r <= m1.stage.r + 1 && m1.up.w >= 24 && m1.up.h >= 24 && m1.down.r <= m1.up.l, `[${name}] the row is inside the screen, the buttons big enough to press`, [m1.rowBox, m1.up]);
		if (name === 'desktop') { await page.click('.b-level-up'); await page.click('.b-level-up'); }
		else { for (let i = 0; i < 2; i++) { const b = (await menu()).up; await page.touchscreen.tap(b.l + b.w / 2, b.t + b.h / 2); await sleep(120); } }
		const m2 = await menu();
		A(m2.lv.chosen === 2 && /Level 2 of 6 open/.test(m2.name) && m2.text.includes(Run.LEVELS[1]) && /level 1/.test(m2.text), `[${name}] the plus (${name === 'desktop' ? 'a click' : 'a tap'}) goes up: level 2, what it adds, and that level 1 is kept`, [m2.name, m2.text]);
		await shot('menu');
		if (name === 'desktop') {
			// (keyboard only: the arrows move the ring onto the button, Z presses it)
			const press = async (code) => { await page.keyboard.press(code); await sleep(70); };
			const onIt = (sel) => page.evaluate((s) => { const f = window.__pokespire.focus(); return !!(f && f.matches(s)); }, sel);
			const pick = async (sel) => {
				if (!(await page.evaluate(() => !!window.__pokespire.focus()))) { await press('KeyZ'); await waitFor(() => page.evaluate(() => !!window.__pokespire.focus()), 1000); }
				for (let i = 0; i < 40 && !(await onIt(sel)); i++) {
					const dir = await page.evaluate((s) => { const f = window.__pokespire.focus(), t = document.querySelector(s); if (!f || !t) return null; const a = f.getBoundingClientRect(), b = t.getBoundingClientRect(); const dx = (b.left + b.width / 2) - (a.left + a.width / 2), dy = (b.top + b.height / 2) - (a.top + a.height / 2); return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'ArrowRight' : 'ArrowLeft') : (dy > 0 ? 'ArrowDown' : 'ArrowUp'); }, sel);
					if (!dir) return false;
					const before = await page.evaluate(() => { const r = window.__pokespire.focus().getBoundingClientRect(); return r.left + ',' + r.top; });
					await press(dir);
					const after = await page.evaluate(() => { const f = window.__pokespire.focus(); if (!f) return ''; const r = f.getBoundingClientRect(); return r.left + ',' + r.top; });
					if (after === before) await press(dir === 'ArrowLeft' || dir === 'ArrowRight' ? 'ArrowDown' : 'ArrowRight');
				}
				if (!(await onIt(sel))) return false;
				await press('KeyZ');
				return true;
			};
			const up = await pick('.b-level-up'), k1 = (await menu()).lv.chosen, down = await pick('.b-level-down');
			A(up && down && k1 === 3 && (await menu()).lv.chosen === 2, '[desktop] with the keyboard alone: the arrows reach the plus and the minus, and Z presses them', [up, k1, down, (await menu()).lv.chosen]);
		}
		await page.evaluate(() => window.__pokespire.setLevel(6));
		const m3 = await menu();
		A(m3.lv.chosen === 6 && m3.up.off && !m3.down.off && (await page.evaluate(() => window.__pokespire.setLevel(9))) === 6, `[${name}] it stops at the highest opened level`);
		// (a guest's run, or a practice run, is the plain game whatever is chosen)
		await page.evaluate(() => window.__pokespire.newRun(''));
		A(await waitFor(() => page.evaluate(() => { const v = window.__pokespire.view(); return !!v && v.phase === 'starter'; }), 10000), `[${name}] a run begins`);
		const run = await page.evaluate(() => ({ lv: window.__pokespire.level(), view: window.__pokespire.view().level, chip: !!document.querySelector('.ps-hudlevel') }));
		A(run.lv.run === 0 && run.view === 0 && !run.chip, `[${name}] not signed in, the run is the plain game (no stars, no level), and the top bar shows no level`);
		// (a run at a level, as a spectator or a replay shows it: its level is in the top bar)
		await page.evaluate(() => { const v = window.__pokespire.view(); window.__pokespire.draw({ ...v, level: 5 }); });
		const chip = await page.evaluate(() => { const e = document.querySelector('.ps-hudlevel'); if (!e) return null; const r = e.getBoundingClientRect(), s = document.getElementById('stage').getBoundingClientRect(); return { text: e.textContent, title: e.title, in: r.left >= s.left - 1 && r.right <= s.right + 1 && r.width > 0 }; });
		A(chip && chip.text === 'Level 5' && chip.title === Run.LEVELS[4] && chip.in, `[${name}] a run at level 5 shows "Level 5" in the top bar, with what it adds`, chip);
		await shot('run');
		A(errors.length === 0, `[${name}] no page errors`, errors.slice(0, 3));
		await page.close();
	}
} finally { await browser.close(); server.close(); }

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
