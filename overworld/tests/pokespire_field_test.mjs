// Pokespire: WHAT LIES ON THE FIELD IS SAID AND SHOWN (a tester, 2026-12-28: "My only concern has been the Reflect card. It
// doesn't have an explanation for what adding "Reflect" means. It also seems like maybe it doesnt do anything?").
// Reflect did work, unseen: Physical attacks on its side dealt 25% less, and nothing said so or showed that it was up. Now
//   - the three screens' cards say what they do, and every card that lays weather, terrain or a hazard has a box saying what that does;
//   - a screen shows on each Pokemon it covers (Reflect 3) and counts down; the rooms have a plate; the "?" panel has them all;
//   - "?" also says if an enemy's next attack is Physical or Special.
// Two cards of the same kind really did nothing: Gravity's 25% more damage (and Ground on Flying) and Wonder Room. They do
// from rules 34; a run begun before plays as it did.
//
//   node overworld/tests/pokespire_field_test.mjs        (POKESPIRE_SHOTS=<dir> keeps screenshots)
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as Rec from '../../pokespire/js/record.js';
import * as Run from '../../pokespire/js/run.js';
import * as Words from '../../pokespire/js/words.js';
import { CARD, act, calcHit, view } from '../../pokespire/js/combat.js';
import { chooseRun } from '../../pokespire/js/autoplay.js';
import { guestServer, launch, openGame, DESKTOP, PORTRAIT } from './solo_game_lib.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SHOTS = process.env.POKESPIRE_SHOTS || null, PORT = 9983;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + JSON.stringify(extra) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const tips = (id) => Words.tipsOfCard(CARD.get(id)).map((w) => w.name);

/** A fight of a run of rules `rev`: your first Pokemon and an enemy, both plain Normal types with nothing on them, `id` in hand. */
function fightOf(rev, id) {
	let R = Rec.startRun('field', '', rev, 0), x = 5; const r = () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 4294967296);
	for (let n = 0; n < 300 && !(R.phase === 'combat' && R.combat.phase === 'player'); n++) R = Run.actRun(R, chooseRun(R, Run.legalRun, r));
	const S = R.combat, me = S.units.find((u) => u.side === 'you'), foe = S.units.find((u) => u.side === 'foe');
	for (const u of [me, foe]) { for (const k of Object.keys(u.c)) delete u.c[k]; u.types = ['Normal']; u.powers = []; u.ability = null; u.relics = []; u.item = null; }
	me.energy = 5; me.hand[0].id = id; delete me.hand[0].cc;
	return { S, me: me.uid, foe: foe.uid };
}
const U = (S, uid) => S.units.find((u) => u.uid === uid);
const cast = (f) => ({ ...f, S: act(f.S, { t: 'play', u: f.me, h: 0 }) });
const hit = (f, a, t, id, n = 20) => calcHit(f.S, U(f.S, a), U(f.S, t), CARD.get(id), n).dmg;
const PHYS = 'tackle', SPEC = 'swift';

// ---- the words
{
	const say = { reflect: /^Physical attacks deal your team 25% less damage for 3 turns\./, lightscreen: /^Special attacks deal your team 25% less damage for 3 turns\./, auroraveil: /^Every attack deals your team 40% less damage for 3 turns\./ };
	A(Object.entries(say).every(([id, re]) => re.test(CARD.get(id).text)), 'Reflect, Light Screen and Aurora Veil say what they do', Object.keys(say).map((id) => CARD.get(id).text));
	A(/for 5 turns/.test(CARD.get('reflect+').text) && CARD.get('reflect+').fx[0].turns === 5, 'and their better forms last 2 turns more', CARD.get('reflect+').text);
	const lays = [...CARD.values()].filter((c) => !c.up && (c.fx || []).some((f) => ['screen', 'weather', 'terrain', 'hazard'].includes(f.op)));
	const bare = lays.filter((c) => !c.fx.filter((f) => ['screen', 'weather', 'terrain', 'hazard'].includes(f.op)).every((f) => tips(c.id).includes((Words.fieldWord ? Words.fieldWord({ screen: 'screen-' + f.s, weather: f.w, terrain: f.t, hazard: f.h }[f.op]) : {}).name)));
	A(lays.length >= 18 && bare.length === 0, `each of the ${lays.length} cards that lay a screen, weather, a terrain or a hazard has a box that says what it does`, bare.map((c) => c.id));
	A(tips('toxicspikes').includes('Toxic Spikes') && !tips('toxicspikes').includes('Spikes') && tips('spikes').includes('Spikes'), 'Toxic Spikes is not also Spikes', tips('toxicspikes'));
	const rooms = [...CARD.values()].flatMap((c) => (c.fx || []).filter((f) => f.op === 'field').map((f) => f.f));
	A(!!Words.fieldWord && rooms.length >= 8 && rooms.every((k) => Words.fieldWord(k).text), 'and every room has its words for the panel', rooms);
}
// ---- Reflect works, and it is told to the page
{
	const f0 = fightOf(Run.RUN_REV, 'reflect'), f = cast(f0);
	A(hit(f0, f0.foe, f0.me, PHYS) === 20 && hit(f, f.foe, f.me, PHYS) === 15 && hit(f, f.foe, f.me, SPEC) === 20, 'Reflect: a Physical hit of 20 on your side is 15; a Special one still 20', [hit(f, f.foe, f.me, PHYS), hit(f, f.foe, f.me, SPEC)]);
	A(hit(f, f.me, f.foe, PHYS) === 20, 'and your own hit on the enemy is not cut');
	A(view(f.S).field.screens.you.reflect === 3, 'the page is told it is up, for 3 turns', view(f.S).field);
}
// ---- Gravity and Wonder Room: from rules 34 they do what they say; before, as they did
for (const [rev, on] of [[34, true], [33, false]]) {
	const g = cast(fightOf(rev, 'gravity'));
	A(hit(g, g.me, g.foe, PHYS) === (on ? 25 : 20) && hit(g, g.foe, g.me, SPEC) === (on ? 25 : 20), `rules ${rev}: under Gravity a hit of 20 is ${on ? 25 : 20}, for both sides`, [hit(g, g.me, g.foe, PHYS), hit(g, g.foe, g.me, SPEC)]);
	U(g.S, g.foe).types = ['Flying'];
	A((hit(g, g.me, g.foe, 'earthquake') > 0) === on, `rules ${rev}: and a Ground attack ${on ? 'hits' : 'still misses'} a Flying type`);
	const w = cast(fightOf(rev, 'wonderroom')), me = U(w.S, w.me), foe = U(w.S, w.foe);
	foe.c.vulnerable = 2; const vul = hit(w, w.me, w.foe, PHYS); delete foe.c.vulnerable; foe.c.frail = 2; const fra = hit(w, w.me, w.foe, PHYS);
	A(vul === (on ? 20 : 30) && fra === (on ? 30 : 20), `rules ${rev}: in Wonder Room ${on ? 'Frail, not Vulnerable,' : 'Vulnerable'} makes a hit of 20 a 30`, [vul, fra]);
	const block = (k) => { const s = cast({ ...w, S: (() => { const q = JSON.parse(JSON.stringify(w.S)), m = U(q, w.me); m.c = { [k]: 2 }; m.block = 0; m.energy = 5; m.hand[0].id = 'guard'; delete m.hand[0].cc; return q; })() }); return U(s.S, w.me).block; };
	const plain = block('nothing'), bv = block('vulnerable'), bf = block('frail');
	A(!!me && plain > 0 && (on ? bv < plain && bf === plain : bf < plain && bv === plain), `rules ${rev}: and ${on ? 'Vulnerable' : 'Frail'} is what cuts Block`, [plain, bv, bf]);
}
{
	const f = cast(fightOf(34, 'gravity')); U(f.S, f.foe).types = ['Flying'];
	const eff = (type) => calcHit(f.S, U(f.S, f.me), U(f.S, f.foe), { ...CARD.get('earthquake'), type }, 20).eff;
	U(f.S, f.foe).types = ['Ghost']; A(eff('Normal') === 0, 'Gravity lifts no other immunity (Normal on Ghost)');
}
// ---- the runs begun before it
{
	const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
	const digest = (R) => ({ phase: R.phase, act: R.act, floor: R.floor, money: R.money, badges: R.badges, stats: R.stats, team: R.team.map((m) => [m.species, m.level, m.hp, m.maxHp, m.deck.length]), relics: R.relics.map((r) => r.id), rng: R.rng });
	const OLD = JSON.parse(fs.readFileSync(path.join(HERE, 'pokespire_rules33_records.json'), 'utf8'));
	const bad = OLD.filter((r) => { const o = Rec.replay(r.seed, r.campaign, r.acts); return !(o && o.done && o.n === Rec.count(r.acts) && o.R.rev === 33 && same(digest(o.R), r.end)); });
	A(Run.RUN_REV > 33 && !!Rec.RULES_SINCE[34] && OLD.length === 8 && OLD.every((r) => Rec.rulesOf(r.acts) === 33) && bad.length === 0, 'the eight runs recorded under rules 33 play to the very same end', bad.map((r) => r.seed));
}
// ---- the page
{
	const srv = await guestServer(PORT), browser = await launch();
	try {
		for (const [name, vp] of [['desktop', DESKTOP], ['phone', PORTRAIT]]) {
			const t = await openGame(browser, PORT, 'pokespire', '?seed=field', { vp }), page = t.page;
			await t.ready();
			const shot = async (n) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `field_${name}_${n}.png`) }); };
			const until = async (fn, ms = 10000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await page.evaluate(fn)) return true; } catch { /* again */ } await sleep(60); } return false; };
			await page.evaluate(() => window.__pokespire.newRun(''));
			await until(() => window.__pokespire.view().phase === 'starter');
			await page.evaluate(() => window.__pokespire.act({ t: 'pick', i: 0 }));
			await until(() => window.__pokespire.view().phase === 'map');
			await page.evaluate(() => {
				const X = window.__pokespire; X.run().team[0].deck = ['reflect', 'gravity', 'spikes', 'raindance', 'electricterrain']; X.refresh();
				X.act(X.legal().find((a) => a.t === 'go'));
			});
			A(await until(() => window.__pokespire.view().phase === 'combat' && document.querySelectorAll('.ps-hand .ps-cardbtn').length === 5), `[${name}] a fight with Reflect, Gravity, Spikes, Rain Dance and Electric Terrain in hand`);
			const chips = () => page.evaluate(() => [...document.querySelectorAll('.ps-unit')].map((u) => ({ side: u.classList.contains('side-you') ? 'you' : 'foe', c: [...u.querySelectorAll('.ps-cond')].map((x) => x.textContent.trim()) })));
			A((await chips()).every((u) => !u.c.some((x) => /Reflect/.test(x))), `[${name}] no Reflect before it is played`);
			await page.evaluate(() => { const X = window.__pokespire, u = X.run().combat.units.find((q) => q.side === 'you'); u.energy = 20; X.refresh(); });
			const play = async (id) => { await page.evaluate((i) => { const X = window.__pokespire, u = X.run().combat.units.find((q) => q.side === 'you'), h = u.hand.findIndex((c) => c.id === i); X.act(X.legal().find((a) => a.t === 'fight' && a.a.t === 'play' && a.a.u === u.uid && a.a.h === h)); }, id); await sleep(300); };
			await play('reflect');
			const c1 = await chips();
			A(c1.filter((u) => u.side === 'you').every((u) => u.c.includes('Reflect 3')) && c1.filter((u) => u.side === 'foe').every((u) => !u.c.some((x) => /Reflect/.test(x))), `[${name}] played, "Reflect 3" is on your Pokémon and not on the enemy`, c1);
			await play('gravity'); await play('spikes'); await play('raindance'); await play('electricterrain');
			await sleep(1200); await shot('1');
			const pl = await page.evaluate(() => { const r = (s) => { const e = document.querySelector('.ps-arena ' + s); if (!e) return null; const b = e.getBoundingClientRect(); return { t: b.top, b: b.bottom, l: b.left, r: b.right, text: e.textContent.trim() }; }; return { w: r('.ps-wplate'), t: r('.ps-tplate'), r: r('.ps-rplate'), W: innerWidth, say: [...document.querySelectorAll('.ps-arena .ps-intent')].map((e) => { const b = e.getBoundingClientRect(); return { t: b.top, b: b.bottom, l: b.left, r: b.right }; }) }; });
			const over = (a, b) => a.l < b.r - 1 && b.l < a.r - 1 && a.t < b.b - 1 && b.t < a.b - 1;
			A(!!pl.r && /Gravity\s*5/.test(pl.r.text) && !!pl.w && !!pl.t && pl.w.b <= pl.t.t + 1 && !over(pl.r, pl.w) && !over(pl.r, pl.t) && !pl.say.some((s) => over(pl.r, s)) && pl.r.l >= 0 && pl.r.r <= pl.W, `[${name}] Gravity has a plate beside the weather's and the terrain's: none over another, or over what the enemy is about to do`, pl);
			const panel = await page.evaluate(() => { const X = window.__pokespire; X.explain(); const l = document.querySelector('.ps-words .ps-wlist'); return l ? { heads: [...l.querySelectorAll('.ps-whead')].map((e) => e.textContent.trim()), rows: [...l.querySelectorAll('.ps-wrow')].map((e) => e.textContent.trim()) } : null; });
			const has = (re) => !!panel && panel.rows.some((r) => re.test(r));
			A(!!panel && panel.heads.includes('On the field') && has(/^Rain 5.*Water attacks/) && has(/^Electric Terrain 5/) && has(/^Gravity 5.*25% more/) && has(/^Spikes \(enemy side\).*loses 2 HP/) && has(/^Reflect 3.*Physical attacks deal this side 25% less/), `[${name}] the "?" panel says what each of them does`, panel);
			await shot('2');
			t.errors && A(t.errors.length === 0, `[${name}] no errors on the page`, t.errors);
			await page.close();
		}
		// the word on what is coming, and the count going down
		const t = await openGame(browser, PORT, 'pokespire', '?seed=field', { vp: DESKTOP }), page = t.page; await t.ready();
		const w = await page.evaluate(async () => {
			const X = window.__pokespire, wait = (ms) => new Promise((r) => setTimeout(r, ms));
			X.newRun(''); await wait(500); X.act({ t: 'pick', i: 0 }); await wait(500);
			X.run().team[0].deck = ['reflect', 'protect', 'protect', 'protect', 'protect']; X.refresh(); X.act(X.legal().find((a) => a.t === 'go')); await wait(900);
			const S = X.run().combat, me = S.units.find((u) => u.side === 'you'), foe = S.units.find((u) => u.side === 'foe');
			me.hp = me.maxHp = 90;
			X.act(X.legal().find((a) => a.t === 'fight' && a.a.t === 'play' && a.a.h === me.hand.findIndex((c) => c.id === 'reflect'))); await wait(300);
			X.act(X.legal().find((a) => a.t === 'fight' && a.a.t === 'end')); 
			for (let i = 0; i < 100 && !(X.view().combat && X.view().combat.round === 2 && X.legal().some((a) => a.t === 'fight')); i++) await wait(100);
			await wait(600);
			return { foe: !!foe, chips: [...document.querySelectorAll('.ps-unit.side-you .ps-cond')].map((x) => x.textContent.trim()) };
		});
		A(w.chips.includes('Reflect 2'), 'a turn later it says "Reflect 2"', w);
		const next = await page.evaluate(async () => {
			const { CARD } = await import('/pokespire/js/combat.js'), X = window.__pokespire, S = X.run().combat, foe = S.units.find((u) => u.side === 'foe' && !u.fainted);
			const read = () => { X.explain(); const r = [...document.querySelectorAll('.ps-words .ps-wrow')].map((e) => e.textContent.trim()).filter((x) => /^Next:/.test(x)); document.querySelector('.ps-words .b-back').click(); return r; };
			const out = {}; const it = X.view().combat.units.find((u) => u.uid === foe.uid).intent, c = it && CARD.get(it.id);
			out.kind = c && c.kind; out.cat = c && c.cat; out.rows = read(); return out;
		});
		A(next.kind !== 'attack' ? next.rows.length === 0 : next.rows.length >= 1 && next.rows[0].includes(`A ${next.cat} attack`), 'and "?" says if the enemy\'s next attack is Physical or Special', next);
	} finally { await browser.close(); srv.close && srv.close(); }
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
