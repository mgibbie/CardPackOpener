// Pokespire, rules 31: XP, LEVEL-UP REWARDS, AND A KEY ITEM FOR EVOLVING (owner, 2026-12-17: "there needs to be XP & leveling up
// can give new cards for the deck or relics. evolving should also give a relic").
// The owner's picks: XP by the fight's kind (each Pokemon that fought gets it in full; a level needs more the higher it is); a card
// at every 2nd level (1 of 3 of its own moves, or none) and a key item at every 10th; the card after a won fight stays; evolving
// gives a NEW key item of its own type (18 crests); and, the key items being about twice as many, enemies have more HP from the
// second map on ("Keep it, make enemies stronger").
// A run of older rules levels as it did: one level a won fight, and its record plays to the same end.
//
//   node overworld/tests/pokespire_xp_test.mjs        (POKESPIRE_SHOTS=<dir> keeps screenshots)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';
import * as Rec from '../../pokespire/js/record.js';
import * as Run from '../../pokespire/js/run.js';
import { CARD } from '../../pokespire/js/combat.js';
import { KEY, CRESTS, crestOf } from '../../pokespire/js/relics.js';
import { SPECIES } from '../../pokespire/js/species.js';
import { ITEM_ICON } from '../../pokespire/js/itemicons.js';
import { chooseRun } from '../../pokespire/js/autoplay.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.POKESPIRE_SHOTS || null;
const PORT = 8742;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(40); } return false; }

const { XP, xpNeed, xpFor, XP_FOE_HP } = Run;
const TYPES18 = ['Normal', 'Fire', 'Water', 'Grass', 'Electric', 'Ice', 'Fighting', 'Poison', 'Ground', 'Flying', 'Psychic', 'Bug', 'Rock', 'Ghost', 'Dragon', 'Dark', 'Steel', 'Fairy'];
/** A run of rules `rev`, played by the auto-player to its first fight (its turn). */
function toFight(rev, seed = 'xp') {
	let R = Rec.startRun(seed, '', rev, 0), x = 5; const r = () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 4294967296);
	for (let n = 0; n < 300 && !(R.phase === 'combat' && R.combat.phase === 'player'); n++) R = Run.actRun(R, chooseRun(R, Run.legalRun, r));
	return R;
}
/** The fight is won at once: every enemy at 1 HP with nothing to save it, and what can be played is played. */
function win(R) {
	for (let g = 0; g < 200 && R.phase === 'combat'; g++) {
		for (const u of R.combat.units) { if (u.side === 'foe' && !u.fainted) { u.hp = 1; u.block = 0; u.c = { identified: 1 }; } else if (u.side === 'you') { u.hp = u.maxHp; u.energy = 5; } }
		const L = Run.legalRun(R);
		R = Run.actRun(R, L.find((a) => a.t === 'fight' && a.a.t === 'play' && a.a.tgt) || L.find((a) => a.t === 'fight' && a.a.t === 'pick') || L.find((a) => a.t === 'fight' && a.a.t === 'done') || L.find((a) => a.t === 'fight' && a.a.t === 'end'));
	}
	return R;
}

// ================================================================= the numbers
A(Run.RUN_REV >= 31 && xpNeed(5) === 20 && xpNeed(30) === 70 && xpNeed(6) > xpNeed(5), 'a level needs more XP the higher it is (20 at level 5, 70 at level 30)');
A(xpFor('fight', 5) === xpNeed(5) && xpFor('elite', 5) === Math.round(1.5 * xpNeed(5)) && xpFor('gym', 5) === 2 * xpNeed(5) && xpFor('e4', 50) === 2 * xpNeed(50) && XP.kind.fight < XP.kind.elite && XP.kind.elite < XP.kind.gym, 'XP by the fight\'s kind: a wild fight at its level is one level\'s worth, an Ace Trainer 1.5, a Gym Leader or the League 2');
A(XP.cardEvery === 2 && XP.keyEvery === 10 && XP.offers === 3, 'a card at every 2nd level (1 of 3), a key item at every 10th');

// ================================================================= a won fight gives XP
{
	let R = toFight(31);
	const m0 = R.team[R.inCombat[0]], lv0 = m0.level;
	A(lv0 === 5 && (m0.xp || 0) === 0 && Run.viewRun(R).team[0].xpNeed === xpNeed(5) && Run.viewRun(R).team[0].xp === 0, 'a run starts at level 5 with no XP; the view shows the XP and what the level needs');
	R = win(R);
	const rw = R.pending.reward, m = R.team[0];
	A(R.phase === 'reward' && rw.xp && rw.xp.n === xpFor('fight', 5) && rw.xp.who.join() === '0' && rw.xp.from.join() === '5', 'the first wild fight, won: the reward says the XP it gave, to whom, and the levels they had', rw.xp);
	A(m.level === 6 && m.xp === 0 && (rw.levels || []).length === 1 && rw.levels[0].level === 6 && rw.levels[0].m === 0, 'that is one level: level 6, and (6 being even) a card is offered', [m.level, m.xp, rw.levels]);
	const o = rw.levels[0], moves = new Set(Object.keys(SPECIES[m.species].l ? {} : {}));
	void moves;
	A(o.cards.length === 3 && new Set(o.cards).size === 3 && o.cards.every((id) => CARD.has(id)) && !o.took, 'three different cards, each a card of the game', o.cards);
	const L = Run.legalRun(R), learn = L.filter((a) => a.t === 'learn');
	A(learn.length === 3 && learn.every((a) => a.i === 0) && L.some((a) => a.t === 'take') && L.some((a) => a.t === 'done'), 'it may learn one of the three; the card of the won fight is offered as before, and it may leave them all');
	const deck0 = m.deck.length, R2 = Run.actRun(structuredClone(R), learn[1]);
	A(R2.team[0].deck.length === deck0 + 1 && R2.team[0].deck[deck0] === o.cards[1] && R2.pending.reward.levels[0].took && !Run.legalRun(R2).some((a) => a.t === 'learn') && Run.legalRun(R2).some((a) => a.t === 'take'), 'the card it takes goes into its deck; the others are gone, and the fight\'s own card is still there to take');
	const R3 = Run.actRun(structuredClone(R), { t: 'done' });
	A(R3.phase === 'map' && R3.team[0].deck.length === deck0, 'leaving takes none');
}
// ---- more than one level at once; an odd level offers nothing; the map's cap holds
{
	let R = toFight(31);
	R.team[0].xp = xpNeed(5) + xpNeed(6) - 1;   // (with the fight's XP: 5 to 6, 6 to 7, and 19 over)
	R = win(R);
	const m = R.team[0], rw = R.pending.reward;
	A(m.level === 7 && m.xp === xpNeed(5) - 1 && rw.levels.length === 1 && rw.levels[0].level === 6, 'XP that pays for two levels gives two (5 to 7); the even one offers a card, the odd one nothing; what is over is kept', [m.level, m.xp, rw.levels.map((o) => o.level)]);
}
{
	let R = toFight(31);
	R.team[0].level = 16; R.team[0].xp = xpNeed(16) - 3;   // (the first map's cap)
	R = win(R);
	A(R.team[0].level === 16 && R.team[0].xp === xpNeed(16) && R.pending.reward.levels.length === 0, 'at the map\'s cap it gains no level: the XP bar stays full', [R.team[0].level, R.team[0].xp]);
}
// ---- every 10th level: a key item, and no card
{
	let R = toFight(31);
	R.team[0].level = 9; R.team[0].xp = xpNeed(9) - 1;
	const keys0 = R.relics.length;
	R = win(R);
	while (Run.choosing && Run.choosing(R)) R = Run.actRun(R, Run.legalRun(R)[0]);
	A(R.team[0].level === 10 && R.relics.length === keys0 + 1 && R.relics[R.relics.length - 1].kind === 'key' && KEY.get(R.relics[R.relics.length - 1].id).tier !== 'evolve' && (R.pending.reward.levels || []).length === 0, 'reaching level 10 gives a key item (one a treasure could hold), and no card', R.relics.map((r) => r.id));
}
// ---- evolving gives the crest of its type
A(CRESTS.length === 18 && TYPES18.every((t) => crestOf(t) && crestOf(t).tier === 'evolve' && crestOf(t).since === 31) && new Set(CRESTS.map((k) => k.name)).size === 18 && CRESTS.every((k) => KEY.get(k.id) === k && ITEM_ICON[k.id] && /Crest$/.test(k.name) && k.text.length > 20), '18 crests, one a type, each with a name, words and an icon of its own');
A(new Set(CRESTS.map((k) => fs.readFileSync(path.join(ROOT, ITEM_ICON[k.id])).toString('base64'))).size === 18, 'no two crests share a picture');
{
	const evo = Object.entries(SPECIES).map(([id, s]) => { const e = (s.e || []).find(([t, how, p]) => SPECIES[t] && how === 'level' && p >= 8 && p <= 16); return e ? { id, to: e[0], at: e[2] } : null; }).filter(Boolean);
	const one = evo.find((e) => SPECIES[e.to].t.length === 2) || evo[0];
	let R = toFight(31);
	const m = R.team[0]; m.species = one.id; m.name = SPECIES[one.id].n; m.types = SPECIES[one.id].t.slice(); m.level = one.at - 1; m.xp = xpNeed(one.at - 1) - 1;
	R = win(R);
	while (Run.choosing && Run.choosing(R)) R = Run.actRun(R, Run.legalRun(R)[0]);
	const T = SPECIES[one.to].t, got = R.relics.filter((r) => r.kind === 'key').map((r) => r.id);
	A(R.team[0].species === one.to && got.includes(crestOf(T[0]).id), `${SPECIES[one.id].n} evolves into ${SPECIES[one.to].n} (${T.join('/')}) and gives the ${crestOf(T[0]).name}`, got);
	// (a second one of the same type: the crest of its second type; with both, a key item as a treasure would hold)
	const again = (R0) => { let Q = structuredClone(R0); Q.phase = 'map'; Q.pending = null; const mm = Q.team[0]; mm.species = one.id; mm.types = SPECIES[one.id].t.slice(); mm.level = one.at - 1; Run.levelUpForTest(Q, 0); while (Run.choosing && Run.choosing(Q)) Q = Run.actRun(Q, Run.legalRun(Q)[0]); return Q; };
	const R2 = again(R), got2 = R2.relics.filter((r) => r.kind === 'key').map((r) => r.id);
	if (T.length === 2) A(got2.includes(crestOf(T[1]).id) && got2.length === got.length + 1, `a second ${SPECIES[one.to].n} gives the crest of its other type, the ${crestOf(T[1]).name}`, got2);
	const R3 = again(R2), got3 = R3.relics.filter((r) => r.kind === 'key').map((r) => r.id);
	A(got3.length === got2.length + 1 && KEY.get(got3[got3.length - 1]).tier !== 'evolve', 'with both its crests held, evolving gives a key item of the usual kind instead', got3.slice(-2));
}
// ---- what each crest does, at the start of a fight
{
	const want = { plaincrest: null, embercrest: ['foe', 'burn', 2], tidecrest: ['you', 'regen', 3], sproutcrest: ['foe', 'seeded', 2], sparkcrest: ['energy', 1, 'nextEnergy'], frostcrest: ['foe', 'frail', 2], fistcrest: ['you', 'strength', 1], venomcrest: ['foe', 'poison', 3], dunecrest: ['block', 6, 'nextBlock'], galecrest: ['you', 'dexterity', 1], mindcrest: ['foe', 'weak', 1], swarmcrest: ['you', 'vigor', 6], stonecrest: ['you', 'plated', 3], shadecrest: ['foe', 'hex', 4], drakecrest: ['you', 'focus', 1], nightcrest: ['foe', 'vulnerable', 1], ironcrest: ['you', 'plating', 2], charmcrest: ['you', 'ward', 1] };
	const base = (() => { let R = Rec.startRun('crest', '', 31, 0), x = 5; const r = () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 4294967296); for (let n = 0; n < 300 && R.phase !== 'map'; n++) R = Run.actRun(R, chooseRun(R, Run.legalRun, r)); return R; })();
	const fightWith = (id) => { let R = structuredClone(base), x = 9; const r = () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 4294967296); if (id) Run.gainKeyForTest(R, id); for (let n = 0; n < 300 && !(R.phase === 'combat' && R.combat.phase === 'player'); n++) R = Run.actRun(R, chooseRun(R, Run.legalRun, r)); return R; };
	const plain = fightWith(null), me0 = plain.combat.units.find((u) => u.side === 'you');
	const bad = [];
	for (const k of CRESTS) {
		const R = fightWith(k.id), me = R.combat.units.find((u) => u.side === 'you'), foes = R.combat.units.filter((u) => u.side === 'foe'), w = want[k.id];
		let ok;
		if (k.id === 'plaincrest') ok = R.team[0].maxHp === plain.team[0].maxHp + 6;
		else if (w[0] === 'foe') ok = foes.every((f) => (f.c[w[1]] || 0) === w[2] || (f.c[w[1]] || 0) === 0) && foes.some((f) => f.c[w[1]] === w[2]);   // (a type that can't have it has none)
		else if (w[0] === 'you') ok = (me.c[w[1]] || 0) === (me0.c[w[1]] || 0) + w[2];
		else if (w[0] === 'energy') ok = me.energy === me0.energy + w[1] || (me.c[w[2]] || 0) === w[1];   // (in hand already, or waiting for the first turn to start)
		else ok = me.block === me0.block + w[1] || (me.c[w[2]] || 0) === w[1];
		if (!ok) bad.push([k.id, me.c, me.energy, me.block, foes.map((f) => f.c)]);
	}
	A(bad.length === 0, 'each of the 18 does what it says at the start of a fight (Burn, Regen, Seeded, energy, Frail, Strength, Poison, Block, Dexterity, Weak, Vigor, Plating, Hex, Focus, Vulnerable, lasting Plating, Ward; max HP when got)', bad.slice(0, 2));
	A(!KEY_IN_POOL(), 'and none is found any other way: a treasure, a Mart or an Ace Trainer never holds one');
}
function KEY_IN_POOL() {
	let R = Rec.startRun('pool', '', 31, 0), x = 5; const r = () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 4294967296);
	for (let n = 0; n < 300 && R.phase !== 'map'; n++) R = Run.actRun(R, chooseRun(R, Run.legalRun, r));
	for (let i = 0; i < 400; i++) { const k = Run.newKeyForTest ? Run.newKeyForTest(R) : null; if (k && KEY.get(k).tier === 'evolve') return true; if (k) R.relics.push({ kind: 'key', id: k }); else break; }
	return false;
}
// ---- enemies have more HP from the second map on
{
	A(XP_FOE_HP[0] === 1 && XP_FOE_HP.length === 4 && XP_FOE_HP[1] > 1 && XP_FOE_HP[2] >= XP_FOE_HP[1] && XP_FOE_HP[3] >= XP_FOE_HP[2] && XP_FOE_HP[3] <= 2, `the first map's enemies are as they were; from the second map they have more HP (x${XP_FOE_HP.slice(1).join(', x')})`, XP_FOE_HP);
	// (the same fight made twice, once with no more HP: on the second map the enemies' HP is the larger by that much, on the first the same)
	const fightAt = (act, k) => { let R = toFight(31, 'hp'); R = win(R); R = Run.actRun(R, { t: 'done' }); R.act = act; globalThis.__XP_FOE_HP = k; try { const Q = Run.arriveForTest(structuredClone(R), { r: 3, c: 0, type: 'fight' }); return Q.phase === 'combat' ? Q.combat.units.filter((u) => u.side === 'foe').map((u) => u.maxHp) : null; } finally { delete globalThis.__XP_FOE_HP; } };
	const plain1 = fightAt(1, [1, 1, 1, 1]), more1 = fightAt(1, null), plain0 = fightAt(0, [1, 1, 1, 1]), more0 = fightAt(0, null);
	A(plain1 && more1 && plain1.length === more1.length && more1.every((hp, i) => hp === Math.max(1, Math.round(plain1[i] * XP_FOE_HP[1]))) && JSON.stringify(plain0) === JSON.stringify(more0), `a fight of the second map: its enemies have x${XP_FOE_HP[1]} the HP (${plain1} becomes ${more1}); of the first map, the same as ever`, [plain1, more1, plain0, more0]);
}

// ================================================================= a run of older rules levels as it did
{
	let R = toFight(30);
	R = win(R);
	const L = Run.legalRun(R);
	A(R.team[0].level === 6 && R.team[0].xp == null && R.pending.reward.levels == null && R.pending.reward.xp == null && !L.some((a) => a.t === 'learn') && Run.viewRun(R).team[0].xpNeed == null, 'a run of rules 30: one level a won fight, no XP, no level-up card');
	const digest = (Q) => ({ phase: Q.phase, act: Q.act, floor: Q.floor, money: Q.money, badges: Q.badges, stats: Q.stats, team: Q.team.map((m) => [m.species, m.level, m.hp, m.maxHp, m.deck.length]) });
	const OLD = JSON.parse(fs.readFileSync(path.join(HERE, 'pokespire_rules30_records.json'), 'utf8'));
	const bad = OLD.filter((r) => { const o = Rec.replay(r.seed, r.campaign, r.acts); const w = { phase: r.end.phase, act: r.end.act, floor: r.end.floor, money: r.end.money, badges: r.end.badges, stats: r.end.stats, team: r.end.team }; return !(o && o.done && JSON.stringify(digest(o.R)) === JSON.stringify(w)); }).map((r) => r.seed);
	A(OLD.length === 8 && OLD.every((r) => Rec.rulesOf(r.acts) === 30) && bad.length === 0, 'the eight runs recorded under rules 30 play to the same end', bad);
}
// ---- the auto-player plays whole runs under the new rules
{
	let ended = 0, learned = 0;
	for (const seed of ['xa', 'xb', 'xc']) {
		let R = Rec.startRun(seed, '', 31, 0), x = 11, n = 0; const r = () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 4294967296);
		let acts = Rec.head(31, 0);
		while (R.phase !== 'won' && R.phase !== 'lost' && n++ < 4000) { const a = chooseRun(R, Run.legalRun, r); if (a.t === 'learn') learned++; acts += Rec.encode(R, a); R = Run.actRun(R, a); }
		const again = Rec.replay(seed, '', acts);
		if ((R.phase === 'won' || R.phase === 'lost') && again && again.done && JSON.stringify(again.R.team.map((m) => [m.level, m.xp])) === JSON.stringify(R.team.map((m) => [m.level, m.xp]))) ended++;
	}
	A(ended === 3, 'three whole runs are played to their end under rules 31, and each record plays again to the same levels and XP', [ended, learned]);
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
	for (const [name, how, vp] of [['mouse', 'mouse', { width: 1600, height: 900, deviceScaleFactor: 1 }], ['finger', 'touch', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }]]) {
		const page = await (await browser.createBrowserContext()).newPage();
		await page.setViewport(vp);
		const errors = [];
		page.on('pageerror', (e) => errors.push(e.message + ' @ ' + String(e.stack || '').split('\n').slice(1, 3).join(' | ')));
		page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|Failed to load resource/i.test(m.text())) errors.push('console: ' + m.text()); });
		await page.goto(`http://localhost:${PORT}/pokespire/?seed=xppage`, { waitUntil: 'domcontentloaded' });
		A(await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000), `[${name}] the page is ready`);
		await page.evaluate(() => { try { localStorage.setItem('micatro_sfx', '0'); localStorage.setItem('pokespire_words', '["Stitch","Hex","Temper","Shade","Sly"]'); } catch { /* ignore */ } });
		await page.evaluate(() => { window.__pokespire.setQuality('still'); window.__pokespire.newRun(''); });
		await sleep(400);
		const met = await page.evaluate(async () => {
			const X = window.__pokespire, { chooseRun } = await import('/pokespire/js/autoplay.js'), { legalRun } = await import('/pokespire/js/run.js');
			let x = 5; const r = () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 4294967296);
			for (let n = 0; n < 300; n++) { const R = X.run(); if (!R) return 'none'; if (R.phase === 'combat' && R.combat.phase === 'player') return 'ok'; X.act(chooseRun(R, legalRun, r)); }
			return 'none';
		});
		A(met === 'ok', `[${name}] a run stands in a fight`, met);
		await sleep(500);
		const bar0 = await page.evaluate(() => { const b = document.querySelector('.ps-team .ps-tm .ps-xp'); return b ? { xp: b.dataset.xp, need: b.dataset.need, w: b.querySelector('i').style.width, title: b.title } : null; });
		A(bar0 && bar0.xp === '0' && bar0.need === String(xpNeed(5)) && bar0.w === '0%' && /0 of 20 XP to level 6/.test(bar0.title), `[${name}] each Pokemon has an XP bar under its HP (0 of 20 at level 5)`, bar0);
		// (the fight is won on the page: the reward says the XP, and offers the level-up's cards)
		await page.evaluate(async () => {
			const P = window.__pokespire, wait = (ms) => new Promise((r) => setTimeout(r, ms));
			for (let g = 0; g < 120 && P.run().phase === 'combat'; g++) {
				for (const u of P.run().combat.units) { if (u.side === 'foe' && !u.fainted) { u.hp = 1; u.block = 0; u.c = { identified: 1 }; } else if (u.side === 'you') { u.hp = u.maxHp; u.energy = 5; } }
				const L = P.legal(); P.press(L.find((x) => x.t === 'fight' && x.a.t === 'play' && x.a.tgt) || L.find((x) => x.t === 'fight' && x.a.t === 'pick') || L.find((x) => x.t === 'fight' && x.a.t === 'done') || L.find((x) => x.t === 'fight' && x.a.t === 'end'));
				if (P.run().phase === 'combat') await wait(20);
			}
		});
		A(await waitFor(() => page.evaluate(() => document.getElementById('stage').dataset.phase === 'reward' && !!document.querySelector('.b-levelup')), 8000), `[${name}] the fight is won: the reward screen comes`);
		await sleep(300);
		const rw = await page.evaluate(() => { const st = document.getElementById('stage').getBoundingClientRect(), b = document.querySelector('.b-levelup'), r = b.getBoundingClientRect(), head = document.querySelector('.ps-head').getBoundingClientRect(), hud = document.querySelector('.ps-hud').getBoundingClientRect(); return { gain: (document.querySelector('.ps-head .ps-xpgain') || {}).textContent || '', head: document.querySelector('.ps-head').textContent, btn: b.textContent, n: document.querySelectorAll('.b-levelup').length, take: document.querySelectorAll('.b-take').length, inside: r.left >= st.left - 1 && r.right <= st.right + 1, under: head.top >= hud.bottom - 2, bar: (() => { const x = document.querySelector('.ps-team .ps-tm .ps-xp'); return x ? [x.dataset.xp, x.dataset.need] : null; })(), deck: window.__pokespire.run().team[0].deck.length, name: window.__pokespire.run().team[0].name }; });
		A(rw.gain === '+20 XP' && /You won!/.test(rw.head) && rw.under, `[${name}] the heading says what the fight gave ("${rw.head.trim()}"), and is still under the bar`, rw);
		A(rw.n === 1 && rw.btn.includes(rw.name) && /Lv 6/.test(rw.btn) && /learn a move/.test(rw.btn) && rw.take >= 1 && rw.inside && rw.bar && rw.bar[0] === '0' && rw.bar[1] === String(xpNeed(6)), `[${name}] a button says who reached level 6, beside the fight's own cards; the bar now counts toward level 7`, rw);
		const tap = async (sel, nth = 0) => { const at = await page.evaluate((sel, nth) => { const e = document.querySelectorAll(sel)[nth]; if (!e) return null; e.scrollIntoView({ block: 'center' }); const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }, sel, nth); if (!at) return false; if (how === 'mouse') await page.mouse.click(at.x, at.y); else await page.touchscreen.tap(at.x, at.y); await sleep(350); return true; };
		A(await tap('.b-levelup'), `[${name}] the button is pressed`);
		const pick = await page.evaluate(() => { const m = document.querySelector('.ps-modal.ps-levelpick'); if (!m) return null; const b = m.querySelector('.modal-box').getBoundingClientRect(); return { title: m.querySelector('.ps-mtitle').textContent, cards: m.querySelectorAll('.b-learn').length, back: !!m.querySelector('.b-back'), inside: b.left >= -1 && b.right <= innerWidth + 1 && b.top >= -1 && b.bottom <= innerHeight + 1 }; });
		A(pick && pick.cards === 3 && pick.title.includes(rw.name) && /level 6/.test(pick.title) && pick.back && pick.inside, `[${name}] it opens the three cards, with a way back, and fits the screen`, pick);
		if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `xp_${name}.png`) });
		A(await tap('.ps-modal.ps-levelpick .b-learn', 1), `[${name}] a card is pressed`);
		const after = await page.evaluate(() => ({ deck: window.__pokespire.run().team[0].deck.length, left: document.querySelectorAll('.b-levelup').length, modal: document.querySelectorAll('.ps-modal').length, take: document.querySelectorAll('.b-take').length, phase: window.__pokespire.run().phase }));
		A(after.deck === rw.deck + 1 && after.left === 0 && after.modal === 0 && after.take >= 1 && after.phase === 'reward', `[${name}] it is in the deck, the button is gone, and the fight's own card is still there`, after);
		A(errors.length === 0, `[${name}] no page errors`, errors.slice(0, 3));
		await page.close();
	}
} finally { await browser.close(); server.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
