// starpay_server_test.mjs — STARS ARE EARNED ON THE ACCOUNT, on the REAL server handler (server/mp.mjs over sqlite;
// server/starpay.mjs). Owner, 2026-12-10: "star earnings for all games need to be on the account not the device!"
// Rainbow Pets is the first game moved (verify or cap: its matches have a record, so they are VERIFIED):
//   * a guest earns nothing; a game not moved over yet is not paid here;
//   * a match against the computer that was really won is REFEREED from its record and paid what it earned, ONCE
//     (sent again: nothing more), into the account's wallet under the server's own counter;
//   * what is not paid: a match that was lost; a record that does not replay; a computer painter made to play badly;
//     a team with a Pet the account does not own; a match begun too long ago, or in the future;
//   * the Painter's Path: a stage pays its own stars the first time and the repeat amount after, by the ACCOUNT's
//     record of what is cleared; a stage that is not open, or not set as the Path sets it, is refused;
//   * a device cannot write the server's counter into its wallet (stars-sync does not read it);
//   * a request that stopped between the two rows is finished by the next (the wallet is brought up, once);
//   * an online win is paid by the server that refereed it, once, to the winner only;
//   * THE SOLO RUNS (Marblefall, Inkwell, Loaded, Deepvein, Shadow Circuit): a run that pays is begun with the SERVER's
//     seed (signed for that account and game); its record is replayed and paid what it cleared, once. A seed that was
//     typed in, made up, another account's or another game's is practice and pays nothing; nor does a record that
//     does not replay.
//   * THE CENSUS: for every account, stars paid = stars earned here.
//   node overworld/tests/starpay_server_test.mjs
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { DatabaseSync } from 'node:sqlite';
import { buildSync } from 'esbuild';
import * as R from '../../rainbowpets/js/rules.js';
import { choose } from '../../rainbowpets/js/ai.js';
import * as SOLO from '../../rainbowpets/js/solo.js';
import * as C from '../../rainbowpets/js/collection.js';
import * as W from '../../site/stars.js';
import { createHmac } from 'crypto';
import { seedFor, RPETS_UNSIGNED_UNTIL, STAR_DEVICE, runKey, RUN_DAYS, DESCENT, descentAllowed, PAY_MAX, TACTICA, B333PS, PEARS_MAX, award, POCKET, POCKET_DAY, SOLO_DAY, UNVERIFIED_DAY } from '../../server/starpay.mjs';
import * as LD from '../../loaded/js/engine.js';
import * as PEAR from '../../pairofpears/js/pear.js';
import * as PSREC from '../../pokespire/js/record.js';
import * as PSRUN from '../../pokespire/js/run.js';
import { chooseRun as psChoose } from '../../pokespire/js/autoplay.js';
import * as TG from '../../poketactica/js/goals.js';
import * as PKE from '../../pocketenhanced/js/engine/engine.js';
import { THEME_DECKS as PK_DECKS } from '../../pocketenhanced/js/data/theme_decks.js';
import { nextAction as pkNext } from '../../pocketenhanced/js/ai.js';
import { chooseAction as pkChoose, LOOK as PK_LOOK } from '../../pocketenhanced/js/ai_search.js';
import * as TR from '../../poketactica/js/replay.js';
import * as TB from '../../poketactica/js/engine/battle.js';
import { campaignSetup as tCampaignSetup, mapById as tMapById, hardMap as tHardMap } from '../../poketactica/js/campaign.js';
import { genFloor as tGenFloor } from '../../poketactica/js/dungeon.js';
import { makeFigurine as tMakeFigurine } from '../../poketactica/js/figurine.js';
import { STARTERS as T_STARTERS } from '../../poketactica/js/figcol.js';
import { makeRng as tMakeRng } from '../rules/rng.js';
import * as MF from '../../marblefall/js/engine.js';
import * as INK from '../../inkwell/js/engine.js';
import * as SC from '../../shadowcircuit/js/engine.js';
import { RPVP_PROTOCOL } from '../../server/rpets_pvp.mjs';
// (a Rainbow Pets team of 6 for these matches. It was collection.js STARTERS until 2026-12-13, when the owner ruled that no
// Pet is locked behind packs: STARTERS is now every Pet in the game, which is more than a team.)
const RP_SIX = Object.freeze(['p1', 'p3', 'p4', 'p5', 'p6', 'p10']);

process.env.MP_GC_RATE = '0';
process.env.MP_SECRET = 'starpay-test-secret';   // (the server signs its seeds with this: the test makes the same seeds the server would, to try many)
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../../');
// (what the server reads from the site itself: here, the files of this checkout. `down`: they cannot be read)
let FRESH_N = 0;
const STATIC = Object.assign(async (p) => { if (STATIC.down) throw new Error('down'); return fs.readFileSync(path.join(ROOT, p), 'utf8'); }, { down: false });
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + JSON.stringify(extra).slice(0, 700) : '')); } };
const J = JSON.stringify;

/** A whole match against the computer, played here: the painter (seat a) plays as a sharp computer would. -> { recipe, won }. */
function playOut(setup) {
	const S = R.newMatch(setup), actions = [];
	for (let i = 0; i < 3000 && !S.over; i++) { const seat = R.toAct(S), P = R.playerOf(S, seat), a = choose(S, seat, P.cpu || 'normal') || R.idleAction(S); if (R.act(S, seat, a)) break; actions.push([seat, a]); }
	return { recipe: { setup, actions }, won: !!S.over && R.wonBy(S.over, 'a'), S };
}
let seedN = 0;
const T0 = Date.now() - 3_600_000;
// A MATCH THAT PAYS IS BEGUN WITH THE SERVER'S SEED: the moment, signed for the account. The test's painters try many seeds to
// find a match the simple bot wins, so it makes them as the server does (same secret, above) instead of asking 400 times.
const devSign = (payload) => createHmac('sha256', process.env.MP_SECRET).update(payload).digest('hex');
let SEED_USER = 'payann';   // (whose seeds the helpers below make)
const serverSeed = (user = SEED_USER) => seedFor(devSign, user, 'rpets', T0 + (seedN++) * 1000);
const quickSeed = () => 'q' + serverSeed();
const as = (user, fn) => { const was = SEED_USER; SEED_USER = user; try { return fn(); } finally { SEED_USER = was; } };
/** A Quick Match the painter wins (seeds are tried until one is). */
function wonQuick(foes = [{ name: 'Pip', pets: ['p12', 'p11', 'p13'], cpu: 'easy' }], mine = RP_SIX.slice(), more = {}) {
	for (let i = 0; i < 400; i++) { const g = playOut({ seed: quickSeed(), rev: R.RP_RULES_REV, opts: {}, seats: [{ name: 'me', pets: mine }, ...foes], ...more }); if (g.won) return g; }
	throw new Error('no won match found');
}
function lostQuick() { for (let i = 0; i < 400; i++) { const g = playOut({ seed: quickSeed(), rev: R.RP_RULES_REV, opts: {}, seats: [{ name: 'me', pets: RP_SIX.slice(0, 3) }, { name: 'Wren', pets: ['p12', 'p11', 'p13', 'p18', 'p26', 'p41'], cpu: 'normal' }] }); if (g.S.over && !g.won) return g; } throw new Error('no lost match found'); }
function wonStage(id) { const st = SOLO.stageById(id); for (let i = 0; i < 600; i++) { const g = playOut({ seed: 'path-' + id + '-' + serverSeed('paycyd'), rev: R.RP_RULES_REV, opts: { ...st.opts }, seats: [{ name: 'me', pets: RP_SIX.slice() }, ...st.foes.map((f) => ({ name: f.name, pets: f.pets.slice(), cpu: f.cpu }))] }); if (g.won) return g; } throw new Error('no won stage ' + id); }

try {
	const sqlite = new DatabaseSync(':memory:');
	sqlite.exec('CREATE TABLE mp_store (key TEXT PRIMARY KEY, value TEXT, updated_at INTEGER)');
	const MP_DB = { prepare(sql) { const st = sqlite.prepare(sql); const b = []; const api = { bind(...a) { b.length = 0; b.push(...a); return api; }, async first() { return st.get(...b) ?? null; }, async run() { const r = st.run(...b); return { meta: { changes: r.changes } }; }, async all() { return { results: st.all(...b) }; } }; return api; } };
	const bundle = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'mp-starpay-')), 'mp.bundle.mjs');
	buildSync({ entryPoints: [path.join(ROOT, 'server/mp.mjs')], bundle: true, platform: 'node', format: 'esm', outfile: bundle, banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" }, logLevel: 'silent' });
	const { default: handler } = await import(pathToFileURL(bundle).href);
	let ipN = 0;
	const api = async (action, body = {}, token) => {
		const res = await handler(new Request('http://localhost/api/mp', { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.4.' + (1 + (ipN >> 8 & 0xff)) + '.' + (1 + (ipN++ & 0xff)), ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: JSON.stringify({ action, ...body }) }), { MP_DB, MP_STATIC: STATIC });
		return { status: res.status, ...(await res.json()) };
	};
	const row = (k) => { const r = sqlite.prepare('SELECT value FROM mp_store WHERE key = ?').get(k); return r ? JSON.parse(r.value) : null; };
	const put = (k, v) => sqlite.prepare('INSERT INTO mp_store (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').run(k, JSON.stringify(v), Date.now());
	const tok = {}; for (const n of ['payann', 'paybob', 'paycyd', 'paydee', 'payeve', 'payfay', 'paygus', 'payhal', 'payivy', 'payjon', 'paykim', 'paylee', 'paylvl']) tok[n] = (await api('register', { username: n, password: 'pay-pass-' + n })).token;
	const paidOut = (u) => (W.cleanWallet(row('stars:' + u)).e[STAR_DEVICE] || 0), bal = (u) => W.balance(row('stars:' + u));
	const earn = (u, body) => api('stars-earn', { game: 'rpets', ...body }, tok[u]);

	// ---------- who is paid here
	const g1 = wonQuick();
	A((await api('stars-earn', { game: 'rpets', recipe: g1.recipe, mode: 'quick' })).status === 401 && (await api('stars-earned', {})).status === 401 && !row('starpay:undefined'), 'a guest earns nothing: sign in to earn stars (401, nothing written)');
	const other = await api('stars-earn', { game: 'chess', recipe: g1.recipe }, tok.payann);
	A(other.status === 400 && /not paid here/.test(other.error), 'a game that has not been moved to the account yet is not paid here', other);

	// ---------- a match that was really won
	const e1 = await earn('payann', { recipe: g1.recipe, mode: 'quick' });
	A(e1.status === 200 && e1.paid === SOLO.QUICK_WIN.easy && e1.stars === SOLO.QUICK_WIN.easy && !e1.already && paidOut('payann') === SOLO.QUICK_WIN.easy && bal('payann') === SOLO.QUICK_WIN.easy && row('starpay:payann').total === SOLO.QUICK_WIN.easy && row('starpay:payann').by.rpets === SOLO.QUICK_WIN.easy, `a Quick Match really won against an easy computer painter: the server referees its ${g1.recipe.actions.length} moves and pays ${SOLO.QUICK_WIN.easy} stars to the ACCOUNT`, e1);
	const e2 = await earn('payann', { recipe: g1.recipe, mode: 'quick' }), e3 = await earn('payann', { recipe: JSON.parse(J(g1.recipe)), mode: 'path', stage: 'p1' });
	A(e2.status === 200 && e2.paid === 0 && e2.already === true && e2.stars === SOLO.QUICK_WIN.easy && paidOut('payann') === SOLO.QUICK_WIN.easy && e3.status === 400, 'the same match sent again is paid nothing more (and it is not a Path stage because the page says so)', [e2.paid, e3.status]);
	const gB = as('paybob', () => wonQuick()), many = await Promise.all(Array.from({ length: 6 }, () => earn('paybob', { recipe: gB.recipe, mode: 'quick' })));
	A(many.filter((r) => r.paid === SOLO.QUICK_WIN.easy).length === 1 && paidOut('paybob') === SOLO.QUICK_WIN.easy && row('starpay:paybob').total === SOLO.QUICK_WIN.easy, 'sent 6 times at the same moment: paid once', many.map((r) => [r.status, r.paid]));
	// THE SEED IS THE SERVER'S, AND THE ACCOUNT'S OWN: ann's winning match sent by bob, and a won match on a seed a page signed itself
	const borrowed = await earn('paybob', { recipe: g1.recipe, mode: 'quick' }), bobWas = paidOut('paybob');
	const forged = (() => { for (let i = 0; i < 400; i++) { const g = playOut({ seed: 'q' + (T0 + (seedN++) * 1000).toString(36) + '-0123456789ab', rev: R.RP_RULES_REV, opts: {}, seats: [{ name: 'me', pets: RP_SIX.slice() }, { name: 'Pip', pets: ['p12', 'p11', 'p13'], cpu: 'easy' }] }); if (g.won) return g; } throw new Error('no won match'); })();
	const f1 = await earn('paybob', { recipe: forged.recipe, mode: 'quick' });
	A(borrowed.status === 403 && f1.status === 403 && /practice/.test(f1.error) && paidOut('paybob') === bobWas, 'a match on another painter\'s seed, and a won match on a seed the page signed itself: practice, not paid (a painter cannot try seeds until an easy one turns up)', [borrowed.status, f1.status, f1.error]);
	// the same server seed is one match: used for a Quick Match it cannot also pay as a Path stage
	{ const inner = g1.recipe.setup.seed.slice(1), st = SOLO.stageById('p1'); let gp = null; try { gp = playOut({ seed: 'path-p1-' + inner, rev: R.RP_RULES_REV, opts: { ...st.opts }, seats: [{ name: 'me', pets: RP_SIX.slice() }, ...st.foes.map((f) => ({ name: f.name, pets: f.pets.slice(), cpu: f.cpu }))] }); } catch (e) { gp = null; }
		const again = gp && gp.won ? await earn('payann', { recipe: gp.recipe, mode: 'path', stage: 'p1' }) : { paid: 0, already: true, skipped: true };
		A(again.paid === 0 && (again.already || again.skipped), 'a server seed pays once, whatever is put before it (a Quick Match\'s seed used again for a Path stage pays nothing more)', [again.status, again.paid, again.skipped]); }
	A(RPETS_UNSIGNED_UNTIL === Date.UTC(2026, 11, 13), 'matches begun before this shipped (the old kind of seed, the time alone) are taken for one day more, until 2026-12-13, and never after');
	const g2 = wonQuick([{ name: 'Pip', pets: ['p12', 'p11', 'p13'], cpu: 'easy' }, { name: 'Wren', pets: ['p18', 'p26', 'p41'], cpu: 'normal' }]);
	const e4 = await earn('payann', { recipe: g2.recipe, mode: 'quick' });
	A(e4.paid === SOLO.QUICK_WIN.easy + SOLO.QUICK_WIN.normal && paidOut('payann') === SOLO.QUICK_WIN.easy * 2 + SOLO.QUICK_WIN.normal, '2 Rivals beaten (easy + normal): paid for both, as the game says a Quick Match win is worth', e4.paid);

	// ---------- what is not paid
	const lost = lostQuick(), before = paidOut('payann');
	const r1 = await earn('payann', { recipe: lost.recipe, mode: 'quick' });
	A(r1.status === 409 && /not won/.test(r1.error), 'a match that was lost pays nothing', r1);
	const cut = { setup: g2.recipe.setup, actions: g2.recipe.actions.slice(0, -1) }, r2 = await earn('payann', { recipe: { ...cut, setup: { ...cut.setup, seed: quickSeed() } }, mode: 'quick' });
	A(r2.status >= 400 && r2.paid === undefined, 'a record that does not end in a win (or belongs to another deal) pays nothing', r2);
	// the computer painter made to pass every turn, the painter then walking to a win
	const fresh = { seed: quickSeed(), rev: R.RP_RULES_REV, opts: {}, seats: [{ name: 'me', pets: RP_SIX.slice() }, { name: 'Pip', pets: ['p12', 'p11', 'p13'], cpu: 'normal' }] };
	{ const S = R.newMatch(fresh), acts = []; for (let i = 0; i < 600 && !S.over; i++) { const seat = R.toAct(S), P = R.playerOf(S, seat), a = P.cpu ? R.idleAction(S) : (choose(S, seat, 'normal') || R.idleAction(S)); if (R.act(S, seat, a)) break; acts.push([seat, a]); }
		const r3 = await earn('payann', { recipe: { setup: fresh, actions: acts }, mode: 'quick' });
		A(S.over && R.wonBy(S.over, 'a') && r3.status === 400 && /computer painter did not make that move/.test(r3.error), 'a match "won" against a computer painter that was made to pass every turn pays nothing: its moves are checked against the computer painter\'s own', r3); }
	const g3 = wonQuick(undefined, ['p1', 'p3', 'p4', 'p5', 'p6', 'p26']);
	const r4 = await earn('payann', { recipe: g3.recipe, mode: 'quick' });
	// (owner, 2026-12-13: "No cards in rainbow pets should be locked behind the packs we should start with all cards". payann has
	// never opened a pack; before that ruling this win, with Crinkle in the team, was refused with a 403 "not yours")
	A(r4.status === 200 && r4.paid === SOLO.QUICK_WIN.easy && !/not yours/.test(r4.error || ''), 'a match won with Crinkle in the team, by an account that has opened no pack, is paid like any other: no Pet is locked behind packs', r4);
	const old = playOut({ ...g1.recipe.setup, seed: 'q' + seedFor(devSign, 'payann', 'rpets', Date.now() - (RUN_DAYS + 2) * 86_400_000) }), fut = playOut({ ...g1.recipe.setup, seed: 'q' + seedFor(devSign, 'payann', 'rpets', Date.now() + 86_400_000) });
	const r5 = await earn('payann', { recipe: old.recipe, mode: 'quick' }), r6 = await earn('payann', { recipe: fut.recipe, mode: 'quick' }), r7 = await earn('payann', { recipe: playOut({ ...g1.recipe.setup, seed: 'my-own-seed' }).recipe, mode: 'quick' });
	A(r5.status === 400 && /within 30 days/.test(r5.error) && r6.status >= 400 && r7.status >= 400 && !r6.paid && !r7.paid, 'a match begun more than 30 days ago, one begun tomorrow, and one with a start the server cannot read: none is paid', [r5.error, r6.error, r7.error]);
	const junk = [await earn('payann', {}), await earn('payann', { recipe: 'x' }), await earn('payann', { recipe: { setup: { seed: quickSeed(), rev: R.RP_RULES_REV, seats: [{ pets: RP_SIX }, { pets: RP_SIX }] }, actions: [] } }), await earn('payann', { recipe: { setup: { ...g1.recipe.setup, seed: quickSeed(), rev: 99 }, actions: [] } }), await earn('payann', { recipe: { setup: g1.recipe.setup, actions: Array.from({ length: 7000 }, () => ['a', { t: 'pass' }]) } })];
	A(junk.every((r) => r.status >= 400 && r.status < 500) && paidOut('payann') === before + (r4.paid || 0) && row('starpay:payann').total === before + (r4.paid || 0), 'nothing, rubbish, 2 human painters, rules the server does not referee, a record too long: refused, and nothing was paid by any of it', junk.map((r) => r.status));

	// ---------- the Painter's Path: by the account's own record
	const s1 = wonStage('p1'), st1 = SOLO.stageById('p1');
	const p2early = await earn('paycyd', { recipe: wonStage('p2').recipe, mode: 'path', stage: 'p2' });
	A(p2early.status === 403 && /not open/.test(p2early.error), 'the Path\'s second stage is not paid before the ACCOUNT has cleared the first (whatever a device says it has cleared)', p2early);
	const p1a = await earn('paycyd', { recipe: s1.recipe, mode: 'path', stage: 'p1' });
	A(p1a.paid === st1.stars && J(p1a.cleared) === J(['p1']) && J(row('starpay:paycyd').rp.cleared) === J(['p1']), `the first stage, won: its own ${st1.stars} stars, and the account has it cleared`, p1a);
	const p1b = await earn('paycyd', { recipe: wonStage('p1').recipe, mode: 'path', stage: 'p1' });
	A(p1b.paid === SOLO.PATH_REPEAT && paidOut('paycyd') === st1.stars + SOLO.PATH_REPEAT, `won again (another match): the repeat amount, ${SOLO.PATH_REPEAT}`, p1b.paid);
	const asQuick = wonStage('p1'), wrongFoes = { setup: { ...asQuick.recipe.setup, seats: [asQuick.recipe.setup.seats[0], { name: 'Pip', pets: ['p3', 'p5', 'p12'], cpu: 'easy' }, { name: 'X', pets: ['p1', 'p4', 'p6'], cpu: 'easy' }] }, actions: asQuick.recipe.actions };
	const p1c = await earn('paycyd', { recipe: wrongFoes, mode: 'path', stage: 'p1' }), p1d = await earn('paycyd', { recipe: asQuick.recipe, mode: 'path', stage: 'p3' });
	A(p1c.status === 400 && /not how that stage is set/.test(p1c.error) && p1d.status === 400, 'a "stage" with other Rivals than the Path\'s, or a stage\'s match sent as another stage: refused', [p1c.error, p1d.error]);
	const p2 = await earn('paycyd', { recipe: wonStage('p2').recipe, mode: 'path', stage: 'p2' });
	A(p2.paid === SOLO.stageById('p2').stars && J(p2.cleared) === J(['p1', 'p2']), 'with the first cleared, the second is paid its own stars', p2.paid);

	// ---------- a device cannot write the server's counter
	const wasPaid = paidOut('paycyd'), wasBal = bal('paycyd');
	const sync = await api('stars-sync', { wallet: { e: { [STAR_DEVICE]: 999999, rpacks0: 5000 }, s: {} } }, tok.paycyd);
	A(paidOut('paycyd') === wasPaid && bal('paycyd') === wasBal && sync.stars === wasBal && (sync.wallet.e[STAR_DEVICE] || 0) === wasPaid && !sync.wallet.e.rpacks0, 'a device that syncs a wallet claiming a million stars "paid by the server" is not believed: the account\'s own count stands, and is what it is handed back', sync.stars);
	const dev = await api('stars-sync', { wallet: { e: { phonecyd01: 7 }, s: {} } }, tok.paycyd);
	A(dev.stars === wasBal && dev.wallet.e.phonecyd01 === undefined && bal('paycyd') === wasBal, 'THE WALLET IS LOCKED: a device that says it earned 7 stars is not believed either. No game counts on the device any more, and the server takes no earnings from one', dev.stars);
	// what a device may still report is what it SPENT, less whatever it paid for with stars the account never had
	const sp1 = await api('stars-sync', { wallet: { e: { phonecyd01: 300 }, s: { phonecyd01: 200 } } }, tok.paycyd);
	const sp2 = await api('stars-sync', { wallet: { e: { phonecyd01: 300 }, s: { phonecyd01: 310 } } }, tok.paycyd);
	A(sp1.stars === wasBal && sp2.stars === Math.max(0, wasBal - 10) && sp2.wallet.s.phonecyd01 === 10, 'a device that "earned" 300 the account never paid and spent 200 of them takes nothing from the account; spending 310 takes the 10 that were the account\'s', [wasBal, sp1.stars, sp2.stars]);

	// ---------- stopped between the two rows
	const sp = row('starpay:paycyd'); put('starpay:paycyd', { ...sp, rev: sp.rev + 1, total: sp.total + 15, by: { ...sp.by, rpets: sp.by.rpets + 15 }, runs: { ...sp.runs, [runKey('rpets:solo:lostwrite')]: Math.floor(Date.now() / 86_400_000) } });
	const h1 = await api('stars-earned', {}, tok.paycyd), h2 = await api('stars-earned', {}, tok.paycyd);
	A(paidOut('paycyd') === wasPaid + 15 && h1.total === sp.total + 15 && h1.stars === h2.stars && J(h1.cleared) === J(['p1', 'p2']), 'a win that was recorded and whose payment did not happen: the next request pays it, once', [h1.stars, h2.stars]);

	// ---------- online: the server that refereed the match pays it
	const pv = (a, b, u) => api(a, { pv: RPVP_PROTOCOL, ...b }, tok[u]);
	const lob = (await pv('rpvp-create', { size: 2, cpus: 0, team: RP_SIX.slice(0, 3) }, 'payann')).lobby;
	await pv('rpvp-join', { code: lob.code, team: RP_SIX.slice(3) }, 'paybob'); await pv('rpvp-update', { id: lob.id, ready: true }, 'paybob'); await pv('rpvp-start', { id: lob.id }, 'payann');
	const a0 = paidOut('payann'), b0 = paidOut('paybob');
	await pv('rpvp-leave', { id: lob.id }, 'paybob');
	const w1 = await pv('rpvp-sync', { id: lob.id }, 'payann'), w2 = await pv('rpvp-sync', { id: lob.id }, 'payann'), l1 = await pv('rpvp-sync', { id: lob.id }, 'paybob');
	A(w1.match && w1.match.over && w1.match.paid === SOLO.ONLINE_WIN && w2.match.paid === 0 && paidOut('payann') === a0 + SOLO.ONLINE_WIN && paidOut('paybob') === b0, `an online match (bob leaves, ann wins): the server pays ann ${SOLO.ONLINE_WIN} stars once, however often she asks, and bob nothing`, [w1.match && w1.match.paid, w2.match && w2.match.paid, l1.status]);

	// ---------- the solo runs: begun with the server's seed, replayed, paid what they cleared
	{
		/** A Marblefall run played here on `seed`: the best slot every drop for `levels` levels, then the worst until it is lost. */
		const playMarbles = (seed, levels) => { const S = MF.create(seed); for (let g = 0; g < 400 && (S.phase === 'play' || S.phase === 'shop'); g++) { if (S.phase === 'shop') { MF.act(S, { t: 'next' }); continue; } const best = S.level <= levels; let pick = 0, val = best ? -1 : Infinity; for (let s = 0; s < MF.SLOTS; s++) { const d = MF.simulate(S.board, S.charms, s, MF.hash(S.seed + ':' + S.level + ':' + S.drops), { first: S.drops === 0, last: S.left === 1 }); if (best ? d.score > val : d.score < val) { val = d.score; pick = s; } } MF.act(S, { t: 'drop', slot: pick }); } return S; };
		// (a seed is the millisecond it was asked for: 2 asked in the same one would be the same seed, so the test waits a moment)
		const seedOf = async (u, game) => { await new Promise((res) => setTimeout(res, 4)); return (await api('stars-seed', { game }, tok[u])).seed; };
		A((await api('stars-seed', { game: 'marblefall' })).status === 401 && /^[0-9a-z]{7,10}-[0-9a-f]{12}$/.test((await api('stars-seed', { game: 'rpets' }, tok.payann)).seed || '') && (await api('stars-seed', { game: 'nope' }, tok.payann)).status === 400, 'a seed is given to a signed-in player, for a game that is begun with one (Rainbow Pets among them now)');
		const sd = await seedOf('payann', 'marblefall'), sd2 = await seedOf('payann', 'marblefall');
		A(/^[0-9a-z]{7,10}-[0-9a-f]{12}$/.test(sd) && MF.cleanSeed(sd) === sd && INK.cleanSeed(sd) === sd && SC.cleanSeed(sd) === sd, 'the server\'s seed is a seed the games take (24 letters at most): the moment it was asked for, and the server\'s signature', sd);
		const run = playMarbles(sd, 1), cleared = run.phase === 'won' ? MF.LEVELS : run.level - 1, worth = MF.starsFor(run);
		A(cleared >= 1 && worth === cleared * MF.STARS.PER_LEVEL + (run.phase === 'won' ? MF.STARS.WIN : 0), 'a Marblefall run was played on it here (' + cleared + ' level' + (cleared > 1 ? 's' : '') + ' cleared, worth ' + worth + ')');
		const a0 = paidOut('payann');
		const m1 = await api('stars-earn', { game: 'marblefall', seed: sd, acts: run.acts }, tok.payann), m2 = await api('stars-earn', { game: 'marblefall', seed: sd, acts: run.acts }, tok.payann);
		A(m1.status === 200 && m1.paid === worth && m2.paid === 0 && m2.already && paidOut('payann') === a0 + worth && row('starpay:payann').by.marblefall === worth, 'its record is replayed by the server and paid what it cleared (' + worth + ' stars), once', [m1.paid, m2.paid]);
		// practice: a seed that is not the server's for this account and this game
		const typed = playMarbles('lucky-seed', 1), bobs = await seedOf('paybob', 'marblefall'), inks = await seedOf('payann', 'inkwell');
		const forged = (Date.now()).toString(36) + '-0123456789ab';
		const pr = [await api('stars-earn', { game: 'marblefall', seed: 'lucky-seed', acts: typed.acts }, tok.payann), await api('stars-earn', { game: 'marblefall', seed: forged, acts: playMarbles(forged, 1).acts }, tok.payann), await api('stars-earn', { game: 'marblefall', seed: bobs, acts: playMarbles(bobs, 1).acts }, tok.payann), await api('stars-earn', { game: 'marblefall', seed: inks, acts: playMarbles(inks, 1).acts }, tok.payann)];
		A(MF.starsFor(typed) > 0 && pr.every((r) => r.status === 403 && /practice/.test(r.error)) && paidOut('payann') === a0 + worth, 'a seed that was typed in, one made up to look signed, another account\'s and another game\'s: all practice, none paid (each run did clear a level)', pr.map((r) => r.status));
		// a record that does not replay, on a good seed; and that seed is still good for the real run afterwards
		const bad = await api('stars-earn', { game: 'marblefall', seed: sd2, acts: 'zzzz' }, tok.payann), bad2 = await api('stars-earn', { game: 'marblefall', seed: sd2, acts: run.acts + 'd!!' }, tok.payann), long = await api('stars-earn', { game: 'marblefall', seed: sd2, acts: 'n'.repeat(7000) }, tok.payann);
		const run2 = playMarbles(sd2, 2), m3 = await api('stars-earn', { game: 'marblefall', seed: sd2, acts: run2.acts }, tok.payann);
		A(bad.status === 400 && bad2.status === 400 && long.status === 400 && m3.status === 200 && m3.paid === MF.starsFor(run2), 'a record that does not replay pays nothing (and does not use the seed up: the real run on it is paid, ' + MF.starsFor(run2) + ')', [bad.status, bad2.status, long.status, m3.paid]);
		// a run given up before anything is cleared: paid nothing, and that is its one payment
		const sd3 = await seedOf('paycyd', 'marblefall'), none = await api('stars-earn', { game: 'marblefall', seed: sd3, acts: '' }, tok.paycyd), late = await api('stars-earn', { game: 'marblefall', seed: sd3, acts: playMarbles(sd3, 1).acts }, tok.paycyd);
		A(none.status === 200 && none.paid === 0 && !none.already && late.paid === 0 && late.already, 'a run given up at its start is paid 0, and that was the run: the same seed is not paid again for playing on', [none.paid, late.paid, late.already]);
		// Loaded and Deepvein take the same road (a bad record is refused, a typed seed is practice, an empty run replays and pays its 0)
		const others = []; for (const g of ['loaded', 'deepvein']) { const s0 = await seedOf('paybob', g); others.push([g, (await api('stars-earn', { game: g, seed: s0, acts: '!!' }, tok.paybob)).status, (await api('stars-earn', { game: g, seed: 'typed', acts: '' }, tok.paybob)).status, (await api('stars-earn', { game: g, seed: s0, acts: '' }, tok.paybob)).status]); }
		A(others.every((x) => x[1] >= 400 && x[2] === 403 && x[3] === 200), 'Loaded and Deepvein are paid the same way: the server\'s seed and a record that replays; a bad record or a typed seed is not', others);
		// BUBBLEBOP (owner, 2026-12-11): its run is a Micatro run on a board; the server plays the record again on Micatro's engine.
		{
			const BB = await import('../../bubblebop/js/solo.js'), { step, nodeHook } = await import('./bubblebop_lib.mjs');
			const sb = await seedOf('paybob', 'bubblebop'), R = BB.create(sb), H = nodeHook(BB, R);
			for (let i = 0; i < 30 && step(H, 'best') !== 'shop'; i++) { /* the Small Blind, beaten */ }
			BB.act(R, { t: 'next' }); for (let i = 0; i < 30 && step(H, 'worst') !== 'lost'; i++) { /* the Big Blind, lost */ }
			const worth = BB.starsFor(R);
			const forged = await api('stars-earn', { game: 'bubblebop', seed: sb, acts: R.acts + 'cncncncn' }, tok.paybob), typed = await api('stars-earn', { game: 'bubblebop', seed: 'typed', acts: R.acts }, tok.paybob);
			const paid = await api('stars-earn', { game: 'bubblebop', seed: sb, acts: R.acts }, tok.paybob), again = await api('stars-earn', { game: 'bubblebop', seed: sb, acts: R.acts }, tok.paybob);
			A(R.phase === 'lost' && worth === BB.STARS.PER_LEVEL && forged.status === 400 && typed.status === 403 && paid.status === 200 && paid.paid === worth && again.paid === 0 && again.already, 'Bubblebop: a run that beat one blind is paid its ' + worth + ' stars once, from its record replayed on the server; a record with blinds added that were never beaten is refused; a typed seed is practice', [R.phase, worth, forged.status, typed.status, paid.paid, again.paid]);
			// A RUN WITH PAGES ON is paid the same way: Pages are a rule of the engine the server has, and the run's record says they are on
			const sp = await seedOf('paybob', 'bubblebop'), P = BB.create(sp, undefined, { pages: true }), PH = nodeHook(BB, P);
			for (let i = 0; i < 40 && step(PH, 'best') !== 'shop'; i++) { /* the Small Blind (a Page picked if it offers them) */ }
			BB.act(P, { t: 'next' }); for (let i = 0; i < 40 && step(PH, 'worst') !== 'lost'; i++) { /* the Big Blind, lost */ }
			const pp = await api('stars-earn', { game: 'bubblebop', seed: sp, acts: P.acts }, tok.paybob);
			A(BB.view(P).opts.pages === true && P.phase === 'lost' && pp.status === 200 && pp.paid === BB.starsFor(P) && pp.paid === BB.STARS.PER_LEVEL, 'Bubblebop with Pages on: the record says so, the server replays it with them and pays its ' + BB.starsFor(P) + ' stars', [P.phase, pp.status, pp.paid]);
			// A RUN ON ONE OF BALATRO'S DECKS IS PAID (owner, 2026-12-11: "Balatro decks earn stars"): the record's head names the deck,
			// and the server replays the run on it
			{
				const sd = await seedOf('paybob', 'bubblebop'), D = BB.create(sd, undefined, { deck: 'b_blue' }), DH = nodeHook(BB, D);
				for (let i = 0; i < 40 && step(DH, 'best') !== 'shop'; i++) { /* the Small Blind */ }
				BB.act(D, { t: 'next' }); for (let i = 0; i < 40 && step(DH, 'worst') !== 'lost'; i++) { /* the Big Blind, lost */ }
				const pd = await api('stars-earn', { game: 'bubblebop', seed: sd, acts: D.acts }, tok.paybob);
				A(BB.view(D).runDeck.key === 'b_blue' && new RegExp('^v' + 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[BB.RULES_REV] + 'EAB').test(D.acts) && D.phase === 'lost' && pd.status === 200 && pd.paid === BB.STARS.PER_LEVEL, 'Bubblebop on the Blue Deck: the record names the deck, the server replays it on that deck and pays its ' + BB.STARS.PER_LEVEL + ' stars', [D.acts.slice(0, 6), D.phase, pd.status, pd.paid]);
			}
			// A RUN WITH A MOD ON IS PRACTICE (owner, 2026-12-11): its record's head names its mods, and the server pays nothing for it
			// (it does not even try to replay it: the server carries no mod)
			const sm = await seedOf('paybob', 'bubblebop'), modded = await api('stars-earn', { game: 'bubblebop', seed: sm, acts: 'vODBAAAB' }, tok.paybob), plainAfter = await api('stars-earn', { game: 'bubblebop', seed: sm, acts: 'vOA' }, tok.paybob);
			A(modded.status === 403 && /practice/.test(modded.error) && plainAfter.status === 200 && plainAfter.paid === 0, 'Bubblebop with a mod on: the server calls the run practice and pays nothing (the seed is not used up by the refusal)', [modded.status, modded.error, plainAfter.status]);
		}
		// INKWELL AND SHADOW CIRCUIT ARE VERIFIED TOO (owner, 2026-12-10: "Yes, verify both"): the server reads the dictionary and the
		// Pokemon data from the site and plays the run again. (The test hands the server its files: STATIC below.)
		INK.setWords(fs.readFileSync(path.join(ROOT, 'inkwell/data/words_v' + INK.DICT_VERSION + '.txt'), 'utf8').split(/\r?\n/).filter(Boolean), INK.DICT_VERSION);
		/** Plays Inkwell on `seed`: the best word it can find each turn, until the run stops. */
		const playInk = (seed, levels) => { const S = INK.create(seed); for (let n = 0; n < 400 && S.phase !== 'lost' && S.phase !== 'won' && S.level <= levels; n++) { if (S.phase === 'shop') { INK.act(S, { t: 'next' }); continue; } const H = S.hand; let best = null, bv = -1; const go = (at) => { if (at.length >= 2) { const pv = INK.preview(S, at); if (pv && pv.valid && pv.score > bv) { bv = pv.score; best = at.slice(); } } if (at.length < 5) for (let k = 0; k < H.length; k++) if (!at.includes(k)) { at.push(k); go(at); at.pop(); } }; go([]); if (!best || !INK.act(S, { t: 'play', at: best }).ok) { if (!INK.act(S, { t: 'swap', at: [0, 1, 2] }).ok) break; } } return S; };
		// (a bot that plays the best word of up to 5 tiles clears level 1 on most seeds: the test takes seeds until it has)
		let ik = '', I1 = null; for (let i = 0; i < 6 && !(I1 && INK.starsFor(I1) >= 5); i++) { ik = await seedOf('paybob', 'inkwell'); I1 = playInk(ik, 2); }
		const iw = INK.starsFor(I1), b0 = paidOut('paybob');
		const i1 = await api('stars-earn', { game: 'inkwell', seed: ik, acts: I1.acts, cleared: 8, won: true }, tok.paybob), i2 = await api('stars-earn', { game: 'inkwell', seed: ik, acts: I1.acts }, tok.paybob);
		A(i1.status === 200 && iw >= 5 && i1.paid === iw && i2.paid === 0 && i2.already && paidOut('paybob') === b0 + iw, `Inkwell, verified: the server plays the run again with the dictionary and pays what it cleared (${iw}), once; "8 levels, won" said beside it is not believed`, [iw, i1.paid, i1.error, I1.level, I1.acts.length]);
		const ik2 = await seedOf('paybob', 'inkwell'), ibad = [await api('stars-earn', { game: 'inkwell', seed: ik2, acts: '!!' }, tok.paybob), await api('stars-earn', { game: 'inkwell', seed: ik2, cleared: 8, won: true }, tok.paybob), await api('stars-earn', { game: 'inkwell', seed: 'my-own-seed', acts: '' }, tok.paybob)];
		A(ibad[0].status >= 400 && ibad[1].status === 400 && ibad[2].status === 403 && paidOut('paybob') === b0 + iw, 'a record that is not one, a result with no record at all (the old capped claim), a typed seed: none is paid', ibad.map((r) => r.status));
		// Shadow Circuit: replayed with the Pokemon data; its day's limit stays (the teams it fights come from the page)
		const scs = await seedOf('paybob', 'shadowcircuit'), c3 = await api('stars-earn', { game: 'shadowcircuit', seed: scs, acts: '' }, tok.paybob), c4 = await api('stars-earn', { game: 'shadowcircuit', seed: await seedOf('paybob', 'shadowcircuit'), cleared: 24, won: true }, tok.paybob), c5 = await api('stars-earn', { game: 'shadowcircuit', seed: await seedOf('paybob', 'shadowcircuit'), acts: 'f!!' }, tok.paybob);
		A(c3.status === 200 && c3.paid === 0 && c4.status === 400 && c5.status >= 400 && SOLO_DAY.shadowcircuit === 600, 'Shadow Circuit, verified: the server reads the Pokemon data and replays the run (an empty run replays and pays its 0); "24 levels, won" with no record, and a record that is not one, are refused; a day pays 600 of it at most', [c3.status, c3.paid, c3.error, c4.status, c5.status]);
		// a real Shadow Circuit run: three monsters bought, one fight won. The server's replay comes to the same level and pays it
		{
			const rd = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
			SC.setData({ species: rd('overworld/data/species_battle.json'), abilities: rd('overworld/data/species_abilities.json'), extra: rd('overworld/data/species_extra.json'), moves: rd('overworld/data/moves_battle.json'), shapes: rd('poketactica/data/move_shapes.json'), abilityShapes: rd('poketactica/data/ability_shapes.json') }, rd('shadowcircuit/data/roster_v' + SC.ROSTER_VERSION + '.json'), SC.ROSTER_VERSION);
			// (three first monsters against one level-1 foe: won on nearly every seed. The test takes seeds until it is)
			let sd = '', S5 = null, f = null; const y0 = paidOut('paycyd');
			for (let k = 0; k < 6 && !(f && f.ok && f.battle.win); k++) { sd = await seedOf('paycyd', 'shadowcircuit'); S5 = SC.create(sd); for (let i = 0; i < S5.offers.length; i++) SC.act(S5, { t: 'buy', i }); f = SC.act(S5, { t: 'fight', foe: [{ r: 0, lv: 1 }], ft: [], fn: [] }); }
			const due = SC.starsFor(S5);
			const q1 = await api('stars-earn', { game: 'shadowcircuit', seed: sd, acts: S5.acts }, tok.paycyd), q2 = await api('stars-earn', { game: 'shadowcircuit', seed: sd, acts: S5.acts }, tok.paycyd);
			A(f.ok && f.battle.win && due === SC.STARS.PER_LEVEL && q1.status === 200 && q1.paid === due && q2.paid === 0 && q2.already && paidOut('paycyd') === y0 + due && row('starpay:paycyd').day.shadowcircuit.n === due, `Shadow Circuit: a run of one fight won is replayed by the server (the same fight, the same end) and paid its ${due} stars once, counted toward the day's limit`, [f.ok, due, q1.paid, q1.error]);
		}
		// the files cannot be read (a fresh copy of the server, which has read nothing yet, handed a reader that fails). A bare claim
		// waits, nothing used up; a claim that says what it cleared is paid as these two games were before, on the page's word within
		// a run's worth, and the row counts that it was not verified
		{
			const H2 = (await import(pathToFileURL(bundle).href + '?fresh=1')).default, down = async () => { throw new Error('down'); };
			const call2 = async (action, body, token, st) => (await H2(new Request('http://localhost/api/mp', { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.9.9.' + (1 + (FRESH_N++ & 0xff)), authorization: 'Bearer ' + token }, body: JSON.stringify({ action, ...body }) }), { MP_DB, MP_STATIC: st })).json();
			const sd = await seedOf('paycyd', 'inkwell'), y0 = paidOut('paycyd');
			const d1 = await call2('stars-earn', { game: 'inkwell', seed: sd, acts: '' }, tok.paycyd, down), d2 = await call2('stars-earn', { game: 'inkwell', seed: sd, acts: 'whatever', cleared: 3, won: false }, tok.paycyd, down);
			const d3 = await call2('stars-earn', { game: 'inkwell', seed: await seedOf('paycyd', 'inkwell'), acts: '', cleared: 99, won: true }, tok.paycyd, down), d4 = await call2('stars-earn', { game: 'inkwell', seed: await seedOf('paycyd', 'inkwell'), acts: '' }, tok.paycyd, STATIC);
			A(/could not read/.test(d1.error || '') && d2.paid === 3 * INK.STARS.PER_LEVEL && /could not read/.test(d3.error || '') && d4.paid === 0 && !d4.error && paidOut('paycyd') === y0 + 15 && row('starpay:paycyd').unv.inkwell === 1 && UNVERIFIED_DAY === 10, 'if the game\'s data cannot be read: a bare claim waits (nothing used up); a claim saying "3 levels" is paid its 15 on that word and counted as unverified; "99 levels" is not a result; once the data reads, runs are replayed again', [d1.error, d2.paid, d3.error, d4.paid, d4.error]); }

	}

	// ---------- the census
	for (const u of ['payann', 'paybob', 'paycyd']) {
		await api('stars-earned', {}, tok[u]);
		const sp2 = row('starpay:' + u), sum = Object.values(sp2.by).reduce((x, y) => x + y, 0);
		A(paidOut(u) === sp2.total && sum === sp2.total && Object.keys(sp2.runs).length >= 1, `the census, ${u}: the ${paidOut(u)} stars paid into the wallet are the ${sp2.total} the account earned here (${Object.keys(sp2.runs).length} runs)`, { paid: paidOut(u), total: sp2.total, by: sp2.by });
	}
	// ---------------- PAIR OF PEARS (verified: the server plays the run again)
	{
		const seedOf = async (u) => { await new Promise((res) => setTimeout(res, 4)); return (await api('stars-seed', { game: 'pears' }, tok[u])).seed; };
		/** Plays a run on `seed` knowing every card (a test's hand): pairs up level 1, then mismatches until the run is over. */
		const play = (seed, pairs) => {
			PEAR.startNewRun(seed);
			const byFruit = {}; for (const c of PEAR._cards()) (byFruit[c.fruit] = byFruit[c.fruit] || []).push(c.id);
			let n = 0;
			for (const ids of Object.values(byFruit)) for (let i = 0; i + 1 < ids.length && n < pairs; i += 2, n++) { PEAR.reveal(ids[i]); PEAR.reveal(ids[i + 1]); PEAR.update(5); }
			return { acts: PEAR.run().actions, stars: PEAR.run().stars, seed: PEAR.run().seed };
		};
		/** A whole run, every pair found and everything in the shop bought (Stars come from Golden pairs, which the shop sells). */
		const whole = (seed) => {
			PEAR.startNewRun(seed);
			for (let lvl = 0; lvl < 14 && PEAR.phase() !== 'over' && PEAR.phase() !== 'won'; lvl++) {
				for (let g = 0; g < 80 && PEAR.phase() === 'play'; g++) { const by = {}; for (const c of PEAR._cards()) if (!c.matched) (by[c.fruit] = by[c.fruit] || []).push(c.id); const pair = Object.values(by).find((a) => a.length >= 2); if (!pair) break; PEAR.reveal(pair[0]); PEAR.reveal(pair[1]); PEAR.update(5); }
				if (PEAR.phase() === 'clear') PEAR.continueClear();
				if (PEAR.phase() === 'shop') { for (let i = 0; i < 3; i++) PEAR.buy(i); PEAR.nextLevel(); }
			}
			return { acts: PEAR.run().actions, stars: PEAR.run().stars, seed: PEAR.run().seed };
		};
		// (about 7 whole runs in 10 earn Stars: the test takes server seeds until one does)
		const e0 = paidOut('payeve'); let s1 = '', r1 = null;
		for (let i = 0; i < 10 && !(r1 && r1.stars > 0); i++) { s1 = await seedOf('payeve'); r1 = whole(s1); }
		const due1 = r1.stars;   // (owner, 2026-12-10: a Pair of Pears run is paid in full)
		A(/^[0-9a-z]{7,10}-[0-9a-f]{12}$/.test(s1) && PEAR.SEED_RE.test(s1) && r1.seed === s1 && r1.stars >= 100, 'Pair of Pears: the server\'s seed is one its rules take; a whole run played on it earns Stars', [s1, r1.acts, r1.stars]);
		const p1 = await api('stars-earn', { game: 'pears', seed: s1, acts: r1.acts }, tok.payeve), p2 = await api('stars-earn', { game: 'pears', seed: s1, acts: r1.acts }, tok.payeve);
		A(p1.status === 200 && p1.paid === due1 && due1 >= 100 && p2.paid === 0 && p2.already && paidOut('payeve') === e0 + due1 && row('starpay:payeve').by.pears === due1, `the server plays the run again and pays the Stars it holds (${r1.stars}), once`, [p1.paid, p2.paid, p1.error]);
		const s2 = await seedOf('payeve'), r2 = play(s2, 2), typed = play('my-own-orchard', 2);
		const bad = [await api('stars-earn', { game: 'pears', seed: s2, acts: r2.acts + 'zzzzzzzz' }, tok.payeve), await api('stars-earn', { game: 'pears', seed: s2, acts: 'not a record!' }, tok.payeve), await api('stars-earn', { game: 'pears', seed: 'my-own-orchard', acts: typed.acts }, tok.payeve), await api('stars-earn', { game: 'pears', seed: s2, acts: r2.acts }, tok.paydee), await api('stars-earn', { game: 'marblefall', seed: s2, acts: '' }, tok.payeve)];
		A(bad[0].status === 400 && bad[1].status === 400 && bad[2].status === 403 && bad[3].status === 403 && bad[4].status === 403 && paidOut('payeve') === e0 + due1, 'a record with actions the rules refuse, and one that is not a record: not paid; a typed seed, another account\'s seed, another game\'s seed: practice', bad.map((r) => r.status));
		// the full run (owner, 2026-12-10): a Pair of Pears run is paid all it holds; any other game's run stops at the service's most
		{ const mem = new Map(), st = { get: async (k) => (mem.has(k) ? JSON.parse(mem.get(k)) : null), setIfRev: async (k, v, rev) => { const cur = mem.has(k) ? JSON.parse(mem.get(k)) : null; if (((cur && cur.rev) || 0) !== rev) return false; mem.set(k, JSON.stringify(v)); return true; }, set: async (k, v) => { mem.set(k, JSON.stringify(v)); } };
			const big = await award(st, 'memuser', 'pears', 'run:big', 2900, Date.now(), null, PEARS_MAX), usual = await award(st, 'memuser', 'other', 'run:big', 2900, Date.now());
			A(big && big.paid === 2900 && usual && usual.paid === PAY_MAX, `a Pair of Pears run holding 2,900 Stars is paid 2,900; the service's usual most for one run is ${PAY_MAX}`, [big && big.paid, usual && usual.paid]); }
		const p3 = await api('stars-earn', { game: 'pears', seed: s2, acts: r2.acts }, tok.payeve);
		A(p3.status === 200 && p3.paid === r2.stars, 'a bad record does not use the seed up: the real run on it is paid', [p3.paid, r2.stars]);
	}
	// ---------------- POKESPIRE (verified: the server plays the run again; owner, 2026-12-13: about 100 a full run)
	{
		const seedOf = async (u) => { await new Promise((res) => setTimeout(res, 4)); return (await api('stars-seed', { game: 'pokespire' }, tok[u])).seed; };
		const lcg = (x) => () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 4294967296);
		/** A whole run on `seed` by the game's plain player: its record and the run it ends as. */
		const play = (seed, campaign = '', stopAt = Infinity, rules = PSRUN.RUN_REV) => {
			let Q = PSREC.startRun(seed, campaign, rules), acts = rules > PSREC.RULES_UNMARKED ? PSREC.head(rules) : '', n = 0; const r = lcg(PSREC.seedNum(seed));   // (a record begins with the mark of its rules)
			while (Q.phase !== 'won' && Q.phase !== 'lost' && n < stopAt) { const a = psChoose(Q, PSRUN.legalRun, r); acts += PSREC.encode(Q, a); Q = PSRUN.actRun(Q, a); n++; }
			return { acts, R: Q };
		};
		const e0 = paidOut('payeve');
		// (a run that won at least one fight: the test takes server seeds until one does)
		let s1 = '', r1 = null;
		for (let i = 0; i < 8 && !(r1 && PSREC.starsFor(r1.R) > 0); i++) { s1 = await seedOf('payeve'); r1 = play(s1); }
		const due1 = PSREC.starsFor(r1.R);
		A(/^[0-9a-z]{7,10}-[0-9a-f]{12}$/.test(s1) && PSREC.SEED_RE.test(s1) && due1 > 0, 'Pokespire: the server\'s seed is one its record takes; a run played on it wins fights', [s1, due1]);
		const half = await api('stars-earn', { game: 'pokespire', seed: s1, campaign: '', acts: r1.acts.slice(0, 20) }, tok.payeve);
		A(half.status === 400 && /not over/.test(half.error) && paidOut('payeve') === e0, 'a run that is not over yet is not paid (and does not use its seed up)', half);
		const p1 = await api('stars-earn', { game: 'pokespire', seed: s1, campaign: '', acts: r1.acts }, tok.payeve), p2 = await api('stars-earn', { game: 'pokespire', seed: s1, campaign: '', acts: r1.acts }, tok.payeve);
		A(p1.status === 200 && p1.paid === due1 && p2.paid === 0 && p2.already && paidOut('payeve') === e0 + due1 && row('starpay:payeve').by.pokespire === due1, `the server plays the run again and pays what it earned (${due1}: 2 a fight won, 10 a Gym), once`, [p1.paid, p2.paid, p1.error]);
		const s2 = await seedOf('payeve'), typed = play('my-own-region'), other = await seedOf('paybob');
		const bad = [
			await api('stars-earn', { game: 'pokespire', seed: s2, campaign: '', acts: 'zz'.repeat(30) }, tok.payeve),        // letters that stand for no move
			await api('stars-earn', { game: 'pokespire', seed: s2, campaign: '', acts: 'not a record!' }, tok.payeve),
			await api('stars-earn', { game: 'pokespire', seed: s2, campaign: 'orre', acts: '00' }, tok.payeve),                // no such region
			await api('stars-earn', { game: 'pokespire', seed: 'my-own-region', campaign: '', acts: typed.acts }, tok.payeve), // a typed seed
			await api('stars-earn', { game: 'pokespire', seed: other, campaign: '', acts: play(other).acts }, tok.payeve),      // another account's seed
			await api('stars-earn', { game: 'pokespire', seed: (await api('stars-seed', { game: 'pears' }, tok.payeve)).seed, campaign: '', acts: r1.acts }, tok.payeve),   // another game's seed
		];
		A(bad[0].status === 400 && bad[1].status === 400 && bad[2].status === 400 && bad[3].status === 403 && bad[4].status === 403 && bad[5].status === 403 && paidOut('payeve') === e0 + due1, 'a record the rules refuse, one that is not a record, an unknown region: not paid; a typed seed, another account\'s, another game\'s: practice', bad.map((r) => r.status));
		// a canon region's campaign, won: its stars and, the first time, 100 more (once an account)
		// S2 (rules 3: enemy groups match your team). A run begun BEFORE the new rules is played and paid by its own; one
		// begun since cannot claim the old, easier ones. (The day the rules changed is moved, so the test is the same on any day.)
		A(PSREC.RULES_SINCE[3] === Date.UTC(2026, 11, 16), 'rules 3 are in force for runs begun from 2026-12-16 (UTC)');
		{
			globalThis.__pokespireRulesSince = { 3: Date.now() - 60_000 };   // (the rules changed a minute ago: every seed asked for now is a new run)
			const sn = await seedOf('payeve'), oldWay = play(sn, '', Infinity, 2), eN = paidOut('payeve');
			const claim = await api('stars-earn', { game: 'pokespire', seed: sn, campaign: '', acts: oldWay.acts }, tok.payeve);
			A(PSREC.rulesOf(oldWay.acts) === 2 && claim.status === 400 && /rules changed/.test(claim.error) && paidOut('payeve') === eN, 'a run begun since the rules changed cannot be paid as a record of the old rules', claim);
			const newWay = play(sn), paidNew = await api('stars-earn', { game: 'pokespire', seed: sn, campaign: '', acts: newWay.acts }, tok.payeve);
			A(PSREC.rulesOf(newWay.acts) === PSRUN.RUN_REV && paidNew.status === 200 && paidNew.paid === PSREC.starsFor(newWay.R), 'the same seed played by the new rules is paid what it earned', [paidNew.paid, PSREC.starsFor(newWay.R), paidNew.error]);
			A((await api('stars-earn', { game: 'pokespire', seed: await seedOf('payeve'), campaign: '', acts: 'zz0z' + newWay.acts.slice(4) }, tok.payeve)).status === 400, 'a mark that names rules the game does not have is refused');
			globalThis.__pokespireRulesSince = { 3: Date.now() + 3600_000 };   // (the rules change in an hour: every seed asked for now is a run in progress on that day)
			let so = '', ro = null;
			for (let i = 0; i < 8 && !(ro && PSREC.starsFor(ro.R) > 0); i++) { so = await seedOf('payeve'); ro = play(so, '', Infinity, 2); }
			const eO = paidOut('payeve'), paidOld = await api('stars-earn', { game: 'pokespire', seed: so, campaign: '', acts: ro.acts }, tok.payeve);
			A(PSREC.starsFor(ro.R) > 0 && paidOld.status === 200 && paidOld.paid === PSREC.starsFor(ro.R) && paidOut('payeve') === eO + paidOld.paid, 'a run begun before the rules changed is played and paid by the rules it began with', [paidOld.paid, PSREC.starsFor(ro.R), paidOld.error]);
		}
		// (the campaign below is such a run too: the plain player wins about 1 Kanto campaign in 4 by rules 2, few by rules 3)
		let sc = '', rc = null;
		for (let i = 0; i < 24 && !(rc && rc.R.phase === 'won'); i++) { sc = await seedOf('payeve'); rc = play(sc, 'kanto', Infinity, 2); }
		if (rc.R.phase === 'won') {
			const worth = PSREC.starsFor(rc.R), pc = await api('stars-earn', { game: 'pokespire', seed: sc, campaign: 'kanto', acts: rc.acts }, tok.payeve);
			A(worth >= 100 && pc.status === 200 && pc.paid === worth + PSREC.STARS.firstChampion && row('starpay:payeve').once.includes('pokespire:champ:kanto'), `a Kanto campaign won pays its ${worth} stars and 100 more the first time (once an account)`, [pc.paid, worth, pc.error]);
			const asRandom = await api('stars-earn', { game: 'pokespire', seed: sc, campaign: '', acts: rc.acts }, tok.payeve);
			A(asRandom.paid === 0 || asRandom.status === 400, 'the same seed sent again as another mode is not paid again', asRandom);
		} else A(false, 'no Kanto campaign was won in 24 tries by the plain player (about 1 in 4 is)', rc.R.act);
		delete globalThis.__pokespireRulesSince;
		// S7 (rules 16): THE 20 HARDER LEVELS. A level is the account's to have opened: the server opens the next one for a
		// run WON at the one below, which it has played again itself. (Enemies are made frail for this block, on the
		// server's side and the test's alike, so that the plain player wins: globalThis.__pokespireTune, a test lever.)
		// (An account of its own: the runs above are played on random seeds, and the plain player wins about 1 in 25 of
		// them, which opened level 1 before this block began.)
		{
			globalThis.__pokespireTune = { hp: { normal: 0.04, elite: 0.04, boss: 0.04 }, hpGrow: 0, str: [0, 0], restHeal: 0.3 };
			const playL = (seed, level) => { let Q = PSREC.startRun(seed, '', PSRUN.RUN_REV, level), acts = PSREC.head(PSRUN.RUN_REV, level), n = 0; const r = lcg(PSREC.seedNum(seed)); while (Q.phase !== 'won' && Q.phase !== 'lost' && n++ < 6000) { const a = psChoose(Q, PSRUN.legalRun, r); acts += PSREC.encode(Q, a); Q = PSRUN.actRun(Q, a); } return { acts, R: Q }; };
			const wonAt = async (level) => { let s = '', r = null; for (let i = 0; i < 10 && !(r && r.R.phase === 'won'); i++) { s = await seedOf('paylvl'); r = playL(s, level); } return { s, r }; };
			const open = async () => (await api('stars-earned', {}, tok.paylvl)).levels;
			// (30 'stars-earn' a minute for an account, by the clock's minute: this account sends about that many in the whole suite, so one
			//  told "slow down" waits for the next minute and asks again. The gate failed here when the suite fit inside one minute.)
			const send = async (s, acts) => { const ask = () => api('stars-earn', { game: 'pokespire', seed: s, campaign: '', acts }, tok.paylvl); let r = await ask(); if (r && r.status === 429) { console.log('   (told to slow down: waiting for the next minute)'); await new Promise((ok) => setTimeout(ok, 60_000 - (Date.now() % 60_000) + 250)); r = await ask(); } return r; };
			const lv0 = await open();
			A(lv0 && lv0.pokespire === 0 && !((row('starpay:paylvl') || {}).once || []).some((x) => /^pokespire:level:/.test(x)), 'Pokespire levels: an account begins with none opened (stars-earned says so)', lv0);
			const early = await wonAt(1), eE = paidOut('paylvl'), refused = await send(early.s, early.r.acts);
			A(early.r.R.phase === 'won' && early.r.R.level === 1 && refused.status === 403 && /not open/.test(refused.error) && paidOut('paylvl') === eE && (await open()).pokespire === 0, 'a run at level 1, even won, is not paid and opens nothing while level 1 is not opened', refused);
			const w0 = await wonAt(0), e0b = paidOut('paylvl'), p0 = await send(w0.s, w0.r.acts);
			A(w0.r.R.phase === 'won' && p0.status === 200 && p0.paid === PSREC.starsFor(w0.r.R) && paidOut('paylvl') === e0b + p0.paid && p0.levels && p0.levels.pokespire === 1 && row('starpay:paylvl').once.includes('pokespire:level:1') && (await open()).pokespire === 1, 'the plain game won opens level 1, and pays what the run earned and no more', [p0.paid, PSREC.starsFor(w0.r.R), p0.levels, p0.error]);
			const again = await send(w0.s, w0.r.acts);
			A(again.paid === 0 && (await open()).pokespire === 1, 'the same run sent again pays nothing and opens nothing more');
			const w1 = await wonAt(1), p1 = await send(w1.s, w1.r.acts);
			A(w1.r.R.level === 1 && p1.status === 200 && p1.paid === PSREC.starsFor(w1.r.R) && p1.levels.pokespire === 2, 'now a run at level 1 is paid (the same stars as any run), and won it opens level 2', [p1.paid, p1.levels, p1.error]);
			const skip = await wonAt(4), pSkip = await send(skip.s, skip.r.acts);
			A(pSkip.status === 403 && (await open()).pokespire === 2, 'no level is skipped: a run at level 4 is refused while 2 is the highest opened', pSkip);
			const w0b = await wonAt(0), p0b = await send(w0b.s, w0b.r.acts);
			A(p0b.status === 200 && p0b.levels.pokespire === 2, 'winning a lower level again opens nothing more');
			// (a lost run at an opened level is paid its fights and opens nothing; the enemies are whole again for this one)
			globalThis.__pokespireTune = { hp: { normal: 30, elite: 30, boss: 30 }, hpGrow: 0, str: [9, 9], restHeal: 0.3 };
			const sl = await seedOf('paylvl'), lost = playL(sl, 2), pl2 = await send(sl, lost.acts);
			A(lost.R.phase === 'lost' && pl2.status === 200 && pl2.levels.pokespire === 2, 'a run lost at level 2 opens nothing', [lost.R.phase, pl2.levels, pl2.error]);
			const sb = await seedOf('paylvl'), b = playL(sb, 2);
			const bad1 = await send(sb, 'zz0gzy0l' + PSREC.bodyOf(b.acts)), bad2 = await send(sb, 'zz0fzy02' + PSREC.bodyOf(b.acts));
			A(bad1.status === 400 && bad2.status === 400, 'a record that names level 21, or a level on rules that had none, is refused', [bad1.error, bad2.error]);
			delete globalThis.__pokespireTune;
		}
	}
	// ---------------- POKETACTICA (capped: runs by ticket; milestones and daily tasks by id, at the server's own value)
	{
		const tick = async (u) => { await new Promise((res) => setTimeout(res, 4)); return (await api('stars-seed', { game: 'tactica' }, tok[u])).seed; };
		const f0 = paidOut('payfay'), t1 = await tick('payfay');
		const r1 = await api('stars-earn', { game: 'tactica', kind: 'run', seed: t1, stars: 310 }, tok.payfay), r2 = await api('stars-earn', { game: 'tactica', kind: 'run', seed: t1, stars: 310 }, tok.payfay);
		A(r1.paid === 310 && r2.paid === 0 && r2.already && paidOut('payfay') === f0 + 310 && row('starpay:payfay').by.tactica === 310, 'Poketactica: a run reported with the server\'s ticket is paid its 310 stars, once', [r1.paid, r2.paid, r1.error]);
		const bad = [await api('stars-earn', { game: 'tactica', kind: 'run', seed: await tick('payfay'), stars: TACTICA.RUN_MAX + 1 }, tok.payfay), await api('stars-earn', { game: 'tactica', kind: 'run', seed: 'no-ticket', stars: 50 }, tok.payfay), await api('stars-earn', { game: 'tactica', kind: 'run', seed: await tick('paygus'), stars: 50 }, tok.payfay), await api('stars-earn', { game: 'tactica', kind: 'what', stars: 50 }, tok.payfay)];
		A(bad[0].status === 400 && bad[1].status === 403 && bad[2].status === 403 && bad[3].status === 400 && paidOut('payfay') === f0 + 310, 'more than one run can be worth, no ticket, another account\'s ticket, an unknown kind: not paid', bad.map((r) => r.status));
		let got = 310; for (let i = 0; i < 3; i++) got += (await api('stars-earn', { game: 'tactica', kind: 'run', seed: await tick('payfay'), stars: 600 }, tok.payfay)).paid;
		A(got === TACTICA.DAY_MAX && row('starpay:payfay').day.tactica.n === TACTICA.DAY_MAX, `three more runs of 600 in the day: the day's limit holds at ${TACTICA.DAY_MAX}`, got);
		// a milestone: the server's own value, once an account, for ever
		const m = TG.MILESTONES[0], g0 = paidOut('paygus');
		const m1 = await api('stars-earn', { game: 'tactica', kind: 'goal', id: m.id, stars: 9999 }, tok.paygus), m2 = await api('stars-earn', { game: 'tactica', kind: 'goal', id: m.id }, tok.paygus);
		A(m1.paid === m.stars && m2.paid === 0 && paidOut('paygus') === g0 + m.stars && row('starpay:paygus').once.includes('tactica:goal:' + m.id), `a milestone is paid the server's value for it (${m.stars}, whatever the page says), once`, [m1.paid, m2.paid]);
		// (its run key is forgotten after ${RUN_DAYS} days: the test takes the keys away, as time would. The account's "once" list still holds it)
		{ const rw = row('starpay:paygus'); sqlite.prepare('UPDATE mp_store SET value = ? WHERE key = ?').run(JSON.stringify({ ...rw, runs: {} }), 'starpay:paygus'); }
		const m3 = await api('stars-earn', { game: 'tactica', kind: 'goal', id: m.id }, tok.paygus), m4 = await api('stars-earn', { game: 'tactica', kind: 'goal', id: 'not-a-goal' }, tok.paygus);
		A(m3.paid === 0 && m4.status === 400 && paidOut('paygus') === g0 + m.stars, 'long after, when the run\'s key is gone, the milestone is still not paid again; an unknown one is refused', [m3.paid, m4.status]);
		// a daily task: one of today's three, the server's value, once that day
		const day = TG.dayOf(), ts = TG.dailyOf(day), not = TG.DAILY.find((d) => !ts.some((t) => t.id === d.id));
		const d1 = await api('stars-earn', { game: 'tactica', kind: 'daily', id: ts[0].id, day }, tok.paygus), d2 = await api('stars-earn', { game: 'tactica', kind: 'daily', id: ts[0].id, day }, tok.paygus);
		const d3 = await api('stars-earn', { game: 'tactica', kind: 'daily', id: not.id, day }, tok.paygus), d4 = await api('stars-earn', { game: 'tactica', kind: 'daily', id: ts[1].id, day: 20200101 }, tok.paygus);
		A(d1.paid === ts[0].stars && d2.paid === 0 && d3.status === 400 && d4.status === 400 && paidOut('paygus') === g0 + m.stars + ts[0].stars, 'a daily task: one of today\'s three is paid its value once; a task that is not today\'s, and a day long past, are refused', [d1.paid, d2.paid, d3.status, d4.status]);
	}
	// ---------------- b333ps (capped, by ticket and time, as Descent)
	{
		const tick = async (u) => { await new Promise((res) => setTimeout(res, 4)); return (await api('stars-seed', { game: 'b333ps' }, tok[u])).seed; };
		const g0 = paidOut('paygus'), t1 = await tick('paygus');
		const b1 = await api('stars-earn', { game: 'b333ps', seed: t1, stars: 4 }, tok.paygus), b2 = await api('stars-earn', { game: 'b333ps', seed: t1, stars: 4 }, tok.paygus), b3 = await api('stars-earn', { game: 'b333ps', seed: await tick('paygus'), stars: 60 }, tok.paygus);
		const bad = [await api('stars-earn', { game: 'b333ps', seed: await tick('paygus'), stars: B333PS.RUN_MAX + 1 }, tok.paygus), await api('stars-earn', { game: 'b333ps', seed: 'day-7', stars: 4 }, tok.paygus), await api('stars-earn', { game: 'b333ps', seed: await tick('payfay'), stars: 4 }, tok.paygus)];
		A(b1.paid === 4 && b2.paid === 0 && b2.already && b3.paid === B333PS.FLOOR && bad[0].status === 400 && bad[1].status === 403 && bad[2].status === 403 && paidOut('paygus') === g0 + 4 + B333PS.FLOOR && row('starpay:paygus').by.b333ps === 4 + B333PS.FLOOR, `b333ps: a day begun with the server's ticket is paid its 4 stars once; 60 said seconds after a ticket pays ${B333PS.FLOOR}; over a day's most, no ticket, another account's ticket: not paid`, [b1.paid, b2.paid, b3.paid, bad.map((r) => r.status)]);
	}
	// ---------------- POCKET ENHANCED (capped: claims by kind and key; the timed inbox is paid by the server itself)
	{
		const claim = (u, kind, key, stars) => api('stars-earn', { game: 'pocket', kind, key, stars }, tok[u]);
		const h0 = paidOut('payhal');
		const c1 = await claim('payhal', 'match', 'n:seed-1:42', 200), c2 = await claim('payhal', 'match', 'n:seed-1:42', 200), c3 = await claim('payhal', 'match', 'n:seed-2:40', 100);
		A(c1.paid === 200 && c2.paid === 0 && c2.already && c3.paid === 100 && paidOut('payhal') === h0 + 300 && row('starpay:payhal').by.pocket === 300, 'Pocket Enhanced: a won match is paid its 200 stars once under its own key (sent again: nothing more); another match pays its 100', [c1.paid, c2.paid, c3.paid, c1.error]);
		const bad = [await claim('payhal', 'match', 'n:seed-3:40', 201), await claim('payhal', 'jackpot', 'key-123456', 100), await claim('payhal', 'daily', 'x', 100), await claim('payhal', 'daily', 'bad key!!', 100), await claim('payhal', 'event', 'ev:w1:0', 200), await api('stars-earn', { game: 'pocket', kind: 'match', key: 'n:seed-9:40', stars: 100 })];
		A(bad.slice(0, 5).every((r) => r.status === 400) && bad[5].status === 401 && paidOut('payhal') === h0 + 300, 'more than a match can pay, an unknown kind, a key too short, a key with other characters, an event battle said to pay 200: refused; a guest: not signed in', bad.map((r) => r.status));
		const d1 = await claim('payhal', 'daily', 'kday00001', 200), d2 = await claim('payhal', 'daily', 'kday00002', 300);
		A(d1.paid === 200 && d2.paid === 100 && row('starpay:payhal').day.pkdaily.n === POCKET.daily[1], `the day's limit for a kind: daily tasks pay ${POCKET.daily[1]} a day, so 200 then 300 claimed pays 200 then 100`, [d1.paid, d2.paid]);
		// the day's limit over every kind (the test writes the day's count close to it, as a long day would)
		{ const rw = row('starpay:payivy') || { rev: 0, total: 0, by: {}, runs: {} }, today = Math.floor(Date.now() / 86_400_000);
			sqlite.prepare('INSERT INTO mp_store (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').run('starpay:payivy', JSON.stringify({ ...rw, rev: (rw.rev || 0) + 1, day: { pocket: { d: today, n: POCKET_DAY - 150 } } }), Date.now()); }
		const e1 = await claim('payivy', 'solo', 'ksolo0001', 400), e2 = await claim('payivy', 'set', 'kset00001', 400);
		A(e1.paid === 150 && e2.paid === 0 && row('starpay:payivy').day.pocket.n === POCKET_DAY, `the day's limit over everything (${POCKET_DAY}): with 150 left, a 400-star claim pays 150 and the next pays 0`, [e1.paid, e2.paid]);
		// the timed inbox: the SERVER pays the claim itself, once per claim id, and hands back the wallet
		const now = Date.now(), i0 = paidOut('payivy');
		sqlite.prepare('INSERT INTO mp_store (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').run('pkinbox:payivy', JSON.stringify({ rev: 1, base: now, inbox: 2, last: null, at: now }), now);
		const k1 = await api('pkinbox-claim', { id: 'claimaaaa1' }, tok.payivy), k2 = await api('pkinbox-claim', { id: 'claimaaaa1' }, tok.payivy), k3 = await api('pkinbox-claim', { id: 'claimbbbb2' }, tok.payivy);
		A(k1.claimed === 2 && k1.paid === 200 && k1.wallet && k2.again && k2.paid === 0 && k3.claimed === 0 && paidOut('payivy') === i0 + 200, 'the timed inbox: collecting 2 packs\' worth is paid by the server (200 stars) with the wallet in the answer; the same claim asked again, and a new claim of an empty inbox, pay nothing', [k1.claimed, k1.paid, k2.paid, k3.claimed]);
	}
	// ---------------- POKETACTICA BATTLES ARE REFEREED (owner, 2026-12-10: "Replay to confirm"): the server builds the place's battle
	// again, checks the claim is that battle, plays it again, and works out the stars itself
	{
		const rd = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
		const data = { species: rd('overworld/data/species_battle.json'), abilities: rd('overworld/data/species_abilities.json'), extra: rd('overworld/data/species_extra.json'), moves: rd('overworld/data/moves_battle.json'), shapes: rd('poketactica/data/move_shapes.json'), abilityShapes: rd('poketactica/data/ability_shapes.json') };
		/** Plays a battle with simple legal choices (as poketactica_replay_test does): deploy, step toward a foe, attack, Execute, end. */
		const play = (setup, seed, maxTurns = 40) => {
			const S = TB.newBattle(seed, setup, data), actions = [], tryAct = (a) => { const r = TB.act(S, a, data); if (r.ok) actions.push(a); return r.ok; };
			while (!S.over && S.turn <= maxTurns) {
				for (const u of S.units.filter((x) => x.side === 'p' && x.hp > 0 && x.x == null)) if (!TB.unitAt(S, S.map.base.x, S.map.base.y)) tryAct({ t: 'deploy', uid: u.uid });
				for (const u of TB.onMap(S, 'p')) {
					if (S.over) break;
					const foes = TB.onMap(S, 'e'); if (!foes.length) break;
					const near = (x, y) => Math.min(...foes.map((f) => Math.abs(f.x - x) + Math.abs(f.y - y)));
					if (!u.moved) { const tiles = [...TB.moveTiles(S, u).values()].sort((a, b) => near(a.x, a.y) - near(b.x, b.y)); if (tiles[0] && (tiles[0].x !== u.x || tiles[0].y !== u.y)) tryAct({ t: 'move', uid: u.uid, x: tiles[0].x, y: tiles[0].y }); }
					if (!u.acted) { let done = false; for (const mid of u.fig.equipped) { for (const f of foes) if (tryAct({ t: 'attack', uid: u.uid, move: mid, x: f.x, y: f.y })) { done = true; break; } if (done) break; } }
				}
				if (S.queue.length) tryAct({ t: 'execute' });
				if (!S.over) tryAct({ t: 'end' });
			}
			return { S, actions };
		};
		const team = (lv) => T_STARTERS.slice(0, 3).map((sp, i) => tMakeFigurine(sp, lv, tMakeRng('sp' + i), data, { id: sp + '-sp' + i }));
		/** A battle at a place, played, as the page would claim it. */
		const fought = async (m, seed, lv) => { const setup = { ...tCampaignSetup(m, team(lv), data, seed), rev: TB.RULES_REV, perma: true }, g = play(setup, seed); return { won: g.S.over === 'won', gauge: (TB.results(g.S).bonus || []).filter((b) => b.kind === 'stars').reduce((n, b) => n + b.n, 0), code: await TR.packRecipe(TR.recipeOf(seed, setup, g.actions)), S: g.S }; };
		const tick = async (u) => { await new Promise((res) => setTimeout(res, 4)); return (await api('stars-seed', { game: 'tactica' }, tok[u])).seed; };
		const claim = async (u, code, what, stars = 1) => api('stars-earn', { game: 'tactica', kind: 'battle', seed: await tick(u), code, what, stars }, tok[u]);
		const m1 = tMapById('c1-1'), b1 = await fought(m1, 'camp-c1-1-test1', 60), j0 = paidOut('payjon');
		const p1 = await claim('payjon', b1.code, { t: 'map', id: 'c1-1' }, 5);
		A(b1.won && p1.status === 200 && p1.paid === m1.reward.stars + b1.gauge && paidOut('payjon') === j0 + p1.paid && row('starpay:payjon').once.includes('tactica:map:c1-1'), `a Story map won: the server builds the map's battle again, replays it, and pays the first clear (${m1.reward.stars}) and the Bonus Gauge it filled (${b1.gauge}), whatever the page said (5)`, [b1.won, p1.paid, p1.error, b1.gauge]);
		const b2 = await fought(m1, 'camp-c1-1-test2', 60), p2 = await claim('payjon', b2.code, { t: 'map', id: 'c1-1' }, 999);
		A(b2.won && p2.paid === b2.gauge && p2.paid < m1.reward.stars + b2.gauge + 1, 'the same map won again: its first clear was paid once; only the Bonus Gauge of this battle is paid (the page said 999)', [p2.paid, b2.gauge, p2.status, p2.error, b2.won]);
		// the claim is not that place's battle
		const m2 = tMapById('c1-2'), lies = [await claim('payjon', b1.code, { t: 'map', id: 'c1-2' }), await claim('payjon', b1.code, { t: 'map', id: 'c1-1', hard: true }), await claim('payjon', b1.code, { t: 'dungeon', seed: 'twabc', floor: 90 }), await claim('payjon', b1.code, { t: 'nowhere' }), await claim('payjon', 'not-a-recipe', { t: 'map', id: 'c1-1' })];
		A(lies[0].status === 403 && lies[1].status === 403 && lies[2].status === 403 && lies[3].status === 400 && lies[4].status === 400 && !!m2, 'the same battle claimed as another map, as the hard set, as Dungeon floor 90: not the battle that place gives; an unknown place and a record that is not one: refused', lies.map((r) => r.status));
		// weaker foes written into the record: not that place's battle either
		{ const setup = { ...tCampaignSetup(m2, team(60), data, 'camp-c1-2-soft'), rev: TB.RULES_REV, perma: true }; setup.enemy = setup.enemy.map((e) => ({ ...e, fig: { ...e.fig, level: 1 } })); const g = play(setup, 'camp-c1-2-soft');
			const soft = await claim('payjon', await TR.packRecipe(TR.recipeOf('camp-c1-2-soft', setup, g.actions)), { t: 'map', id: 'c1-2' });
			A(soft.status === 403 && !row('starpay:payjon').once.includes('tactica:map:c1-2'), 'a record of the map with its foes written down to level 1 is not that map\'s battle: refused, and its first clear is still unpaid', soft.status); }
		// a battle that was lost pays nothing; a Dungeon floor pays its stars every time
		const lost = await fought(tMapById('c6-4') || tMapById('c5-4') || m2, 'camp-hard-lost', 2), p3 = lost.won ? null : await claim('payjon', lost.code, { t: 'map', id: (tMapById('c6-4') || tMapById('c5-4') || m2).id });
		A(lost.won || (p3.status === 200 && p3.paid === 0), 'a battle that was lost (level 2 figurines on a late map) is replayed to the same loss and pays nothing', [lost.won, p3 && p3.paid, p3 && p3.error]);
		const fl = tGenFloor('twtest', 3, data), b4 = await fought(fl, 'dgn-twtest-f3-x', 80), p4 = await claim('payjon', b4.code, { t: 'dungeon', seed: 'twtest', floor: 3 });
		const tr = b4.S.units.find((u) => u.treasure), want4 = fl.reward.stars + b4.gauge + (tr && !tr.fled ? fl.reward.stars : 0);
		A(b4.won && p4.status === 200 && p4.paid === want4 && p4.paid >= fl.reward.stars, `a Dungeon floor won (floor 3 of a run): replayed, and paid the floor's ${fl.reward.stars} stars and its gauge`, [b4.won, p4.paid, want4, p4.error]);
		// A GUEST'S FIRST CLEAR, CLAIMED AFTER SIGNING IN (owner, 2026-12-10: "Pay on sign-in"): the battle a guest won is sent late.
		// The server referees it as any battle and pays the once-only part alone: the first clear, not the gauge
		{ const mk = tMapById('c1-2'), bk = await fought(mk, 'camp-c1-2-guest', 60), k0 = paidOut('paykim');
			const late = await claim('paykim', bk.code, { t: 'map', id: 'c1-2', late: true }, mk.reward.stars), late2 = await claim('paykim', bk.code, { t: 'map', id: 'c1-2', late: true }, mk.reward.stars);
			const fl2 = tGenFloor('twtest', 2, data), bf = await fought(fl2, 'dgn-twtest-f2-g', 80), lateFloor = await claim('paykim', bf.code, { t: 'dungeon', seed: 'twtest', floor: 2, late: true }, 50);
			A(bk.won && late.status === 200 && late.paid === mk.reward.stars && late2.paid === 0 && bf.won && lateFloor.paid === 0 && paidOut('paykim') === k0 + mk.reward.stars && row('starpay:paykim').once.includes('tactica:map:c1-2'), `a battle a guest won, claimed after signing in: the first clear (${mk.reward.stars}) is paid, once, and not the Bonus Gauge (${bk.gauge}); a Dungeon floor claimed late pays nothing (nothing in it is once-only)`, [late.paid, late.error, late2.paid, lateFloor.paid, bk.gauge]); }
		A(row('starpay:payjon').day.tactica.n === paidOut('payjon') - j0 && !row('starpay:payjon').unv, 'every one of them counts toward the day\'s limit, and none was paid unverified');
	}
	// ---------------- A POCKET ENHANCED MATCH AGAINST THE COMPUTER IS REFEREED (owner, 2026-12-11: "Fixed thinking steps, full check")
	{
		const actor = (S) => (S.pending ? S.pending.seat : S.phase === 'setup' ? (S.players.find((q) => !q.setup && !q.eliminated) || {}).seat : S.current);
		/** A whole match: seat 0 plays by rules of thumb (the "player"), seat 1 is the computer (looking ahead, or easy). */
		const playMatch = (seed, easy = false) => {
			const a = PK_DECKS[3], b = PK_DECKS[17];
			const config = { seed, players: [{ name: 'Lee', ai: false, deck: a.cards.slice(), energy: a.energy.slice() }, { name: 'Bot', ai: true, deck: b.cards.slice(), energy: b.energy.slice() }], rules: PKE.RULES, ...(easy ? { bots: 'easy' } : {}) };
			let S = PKE.createGame(config); const actions = [];
			for (let n = 0; n < 3000 && !S.over; n++) {
				const st = actor(S), banned = new Set();
				for (let t = 0; t < 60; t++) {
					const act = (st === 0 || easy ? pkNext(PKE.view(S, st), banned) : pkChoose(S, st, banned)) || { t: 'execute', seat: st, commands: [null, null] };
					try { PKE.apply(S, act); actions.push(act); break; } catch (e) { if (!e || !e.refused) throw e; banned.add(JSON.stringify(act)); S = PKE.replay(config, actions); }
				}
			}
			return { recipe: { v: PKE.ENGINE_VERSION, config, actions }, S, won: !!S.over && S.over.winner === 0 };
		};
		const claim = (recipe, stars = 100, key = 'n:' + recipe.config.seed + ':' + recipe.actions.length) => api('stars-earn', { game: 'pocket', kind: 'match', key, stars, recipe }, tok.paylee);
		A(PK_LOOK.ms === undefined, 'the computer player has no clock: it thinks a fixed amount, so it plays the same everywhere (and here)');
		const m1 = playMatch('referee-1'), l0 = paidOut('paylee'), want1 = m1.won ? 200 : 100;
		const p1 = await claim(m1.recipe, 5), p2 = await claim(m1.recipe, 200, 'another-key-1');
		A(m1.S.over && m1.S.turn >= 3 && p1.status === 200 && p1.paid === want1 && p2.paid === 0 && p2.already && paidOut('paylee') === l0 + want1, `a whole match against the computer (${m1.recipe.actions.length} actions): the server plays it again, every computer move too, and pays ${want1} (${m1.won ? 'won' : 'played'}), whatever the page said (5); the same match under another key pays nothing more`, [p1.paid, p1.error, p2.paid]);
		// the computer made to play badly: one of its plays swapped for a pass; and a move of its own that it would not make
		const m2 = playMatch('referee-2'), at = m2.recipe.actions.findIndex((a, i) => i > 6 && a.seat === 1 && a.t === 'execute' && (a.commands || []).some(Boolean));
		const soft = { ...m2.recipe, actions: m2.recipe.actions.map((a, i) => (i === at ? { t: 'execute', seat: 1, commands: [null, null] } : a)) };
		const p3 = await claim(soft), cut = await claim({ ...m2.recipe, actions: m2.recipe.actions.slice(0, 12) }), junk = await claim({ v: 99, config: {}, actions: [] }), two = await claim({ ...m2.recipe, config: { ...m2.recipe.config, players: m2.recipe.config.players.map((q) => ({ ...q, ai: false })) } });
		A(at > 0 && (p3.status === 403 || p3.status === 400) && /computer|replay/.test(p3.error || '') && cut.status === 400 && junk.status === 400 && two.status === 400 && paidOut('paylee') === l0 + want1, 'a record in which the computer was made to pass a turn it would have attacked in is not a match the computer played: refused; so are a match cut short, a record that is not one, and one with no computer player', [at, p3.status, p3.error, cut.error, two.error]);
		const p4 = await claim(m2.recipe);
		A(p4.status === 200 && p4.paid === (m2.won ? 200 : 100), 'the true record of that match is paid (a refused record uses nothing up)', [p4.paid, p4.error]);
		const m3 = playMatch('referee-3', true), p5 = await claim(m3.recipe);
		A(m3.S.over && p5.status === 200 && p5.paid === (m3.won ? 200 : 100) && row('starpay:paylee').day.pkmatch.n === paidOut('paylee') - l0, 'a match against the EASY computer (rules of thumb) is checked the same way; all of it counts toward the day\'s limit for matches', [p5.paid, p5.error]);
	}
	// ---------------- DESCENT (capped: a ticket, the run's worth reported, paid by how long the run ran)
	{
		const tick = async (u) => { await new Promise((res) => setTimeout(res, 4)); return (await api('stars-seed', { game: 'descent' }, tok[u])).seed; };
		const d0 = paidOut('paydee'), t1 = await tick('paydee');
		const a1 = await api('stars-earn', { game: 'descent', seed: t1, stars: 3 }, tok.paydee), a2 = await api('stars-earn', { game: 'descent', seed: t1, stars: 3 }, tok.paydee);
		A(a1.paid === 3 && a2.paid === 0 && a2.already && paidOut('paydee') === d0 + 3 && row('starpay:paydee').by.descent === 3, 'Descent: a run begun with the server\'s ticket reports 3 stars and is paid them, once', [a1.paid, a2.paid]);
		const a3 = await api('stars-earn', { game: 'descent', seed: await tick('paydee'), stars: 60 }, tok.paydee);
		A(a3.paid === DESCENT.FLOOR && paidOut('paydee') === d0 + 3 + DESCENT.FLOOR, `60 stars said for a run whose ticket is seconds old: paid ${DESCENT.FLOOR}, what a run that short can have earned`, a3.paid);
		A(descentAllowed(0) === 5 && descentAllowed(59_999) === 5 && descentAllowed(10 * 60_000) === 65 && descentAllowed(20 * 60_000) === 125 && descentAllowed(3 * 3600_000) === DESCENT.RUN_MAX, 'the allowance grows 6 stars a minute from 5 (10 minutes: 65; 20: 125), and never passes a run\'s most, 150');
		const bad = [await api('stars-earn', { game: 'descent', seed: await tick('paydee'), stars: 151 }, tok.paydee), await api('stars-earn', { game: 'descent', seed: await tick('paydee'), stars: -2 }, tok.paydee), await api('stars-earn', { game: 'descent', seed: await tick('paydee'), stars: 2.5 }, tok.paydee), await api('stars-earn', { game: 'descent', seed: (Date.now() - 3600_000).toString(36) + '-0123456789ab', stars: 60 }, tok.paydee), await api('stars-earn', { game: 'descent', seed: await tick('paybob'), stars: 3 }, tok.paydee), await api('stars-seed', { game: 'descent' })];
		A(bad.slice(0, 3).every((r) => r.status === 400) && bad[3].status === 403 && bad[4].status === 403 && bad[5].status === 401 && paidOut('paydee') === d0 + 3 + DESCENT.FLOOR, '151, a minus, a fraction: not results; a ticket made up to look an hour old and another account\'s ticket: practice; a guest gets no ticket. None is paid', bad.map((r) => r.status));
	}
	// ---------------- GEEK CHESS (verified, the owner 2026-12-23: the record replayed, the opponent spot-checked, a time cap)
	{
		const GR = await import(pathToFileURL(path.join(ROOT, 'geekchess/js/run.js')).href), GE = await import(pathToFileURL(path.join(ROOT, 'geekchess/js/engine.js')).href), GAI = await import(pathToFileURL(path.join(ROOT, 'geekchess/js/ai.js')).href);
		/** A run played here: you (the AI, strong) win `wins` matches, then resign. foe(run): the opponent's move (honest: its own AI). */
		const playGeek = (seed, wins, foe = (run) => GAI.choose(run.match, { level: run.level, seed: GR.aiSeed(run) })) => {
			let r = GR.newRun({ seed, level: 0 });
			for (let n = 0; n < 4000 && r.phase !== 'lost' && r.phase !== 'won'; n++) {
				if (r.phase === 'match') {
					if (r.won >= wins && r.match.side === 0) { r = GR.runAct(r, { k: 'resign' }); continue; }
					r = GR.runAct(r, { k: 'move', a: r.match.side === 0 ? GAI.choose(r.match, { level: 2, seed: n + 1 }) : foe(r) });
				} else { const acts = GR.runActions(r); r = GR.runAct(r, acts.find((x) => x.k === 'pick' && x.kind === 'standard') || acts.find((x) => x.k === 'pick') || acts.find((x) => x.k === 'next') || acts.find((x) => x.k === 'pack')); }
			}
			return { run: r, acts: GR.encode(r) };
		};
		const earn = (seed, acts) => api('stars-earn', { game: 'geekchess', seed, acts }, tok.paydee);
		const fresh = async () => { await new Promise((res) => setTimeout(res, 4)); return (await api('stars-seed', { game: 'geekchess' }, tok.paydee)).seed; };
		const old = (min) => seedFor(devSign, 'paydee', 'geekchess', Date.now() - min * 60_000);
		const g0 = paidOut('paydee'), s1 = old(30), one = playGeek(s1, 1);
		const e1 = await earn(s1, one.acts), e2 = await earn(s1, one.acts);
		A(/^[0-9a-z]{7,10}-[0-9a-f]{12}$/.test(await fresh()) && one.run.phase === 'lost' && GR.starsFor(one.run) === 2 && e1.status === 200 && e1.paid === 2 && e2.paid === 0 && e2.already && paidOut('paydee') === g0 + 2, 'Geek Chess: a run begun with the server\'s seed, one match won then lost: its record replayed and paid 2 stars, once', [e1, e2]);
		const s3 = await fresh(), three = playGeek(s3, 3), e3 = await earn(s3, three.acts);
		A(GR.starsFor(three.run) === 3 * 2 + 5 && e3.paid === 5, `three matches won, the third stage 1's boss (11 stars), on a seed seconds old: paid ${e3.paid}, what so short a run can have earned (5 + 6 a minute)`, e3);
		// a forged opponent: its every move swapped for its last legal one
		const s4 = old(40), forged = playGeek(s4, 1, (run) => { const legal = GE.actions(run.match); return legal[legal.length - 1]; });
		const e4 = await earn(s4, forged.acts);
		A(e4.status === 403 && /opponent/.test(e4.error || '') && paidOut('paydee') === g0 + 2 + 5, 'a record whose opponent was made to play otherwise than it would (spot-checked by the server thinking again): paid nothing', e4);
		const s5 = old(20), part = playGeek(s5, 1), unended = part.acts.split('.').slice(0, -1).join('.');
		const bad = [await earn(s5, unended), await earn(s5, 'zz'), await earn(s5, part.acts + '.m9z'), await earn('typed-seed', part.acts), await earn(old(60 * 24 * (RUN_DAYS + 2)), part.acts)];
		// a Gambonanza-like run ("1g|..."): the same check, the same pay (the formation's placements are run actions in the record)
		const s6 = old(30);
		let gr = GR.newRun({ seed: s6, level: 0, mode: 'gambit' });
		for (let n = 0; n < 4000 && gr.phase !== 'lost' && gr.phase !== 'won'; n++) {
			if (gr.phase === 'match') { if (gr.won >= 2 && gr.match.side === 0) { gr = GR.runAct(gr, { k: 'resign' }); continue; } gr = GR.runAct(gr, { k: 'move', a: gr.match.side === 0 ? GAI.choose(gr.match, { level: 2, seed: n + 1 }) : GAI.choose(gr.match, { level: gr.level, seed: GR.aiSeed(gr) }) }); }
			else { const acts = GR.runActions(gr); gr = GR.runAct(gr, acts.find((x) => x.k === 'go') || acts.find((x) => x.k === 'next') || acts[0]); }
		}
		const gacts = GR.encode(gr), ge = await earn(s6, gacts), gforged = gacts.replace(/^0g\|/, '0|');
		A(/^0g\|/.test(gacts) && GR.starsFor(gr) === gr.won * 2 && ge.status === 200 && ge.paid === gr.won * 2 && (await earn(s6, gforged)).status >= 400, `a Gambonanza-like run (${gr.won} games won): its record replayed and paid ${ge.paid}; the same record read as a Passant-like one is refused`, ge);
		// a Rookery-like run ("1r|..."): the same check, the same pay
		const s7 = old(30);
		let rr = GR.newRun({ seed: s7, level: 0, mode: 'rook' });
		for (let n = 0; n < 6000 && rr.phase !== 'lost' && rr.phase !== 'won'; n++) {
			if (rr.phase === 'fight') { if (rr.won >= 2 && rr.match.side === 0) { rr = GR.runAct(rr, { k: 'resign' }); continue; } rr = GR.runAct(rr, { k: 'move', a: rr.match.side === 0 ? GAI.choose(rr.match, { level: 2, seed: n + 1 }) : GAI.choose(rr.match, { level: rr.level, seed: GR.aiSeed(rr) }) }); }
			else { const acts = GR.runActions(rr); rr = GR.runAct(rr, acts.find((x) => x.k === 'next') || acts[0]); }
		}
		const racts = GR.encode(rr), re = await earn(s7, racts);
		A(/^0r\|/.test(racts) && re.status === 200 && re.paid === GR.starsFor(rr) && re.paid >= 4, `a Rookery-like run (${rr.won} fights won): its record replayed and paid ${re.paid}`, re);
		// a Usurper-like run ("1u|..."): the same check, the same pay
		const s8 = old(30);
		let ur = GR.newRun({ seed: s8, level: 0, mode: 'usurp' });
		for (let n = 0; n < 6000 && ur.phase !== 'lost' && ur.phase !== 'won'; n++) {
			if (ur.phase === 'match') { if (ur.won >= 2 && ur.match.side === 0) { ur = GR.runAct(ur, { k: 'resign' }); continue; } ur = GR.runAct(ur, { k: 'move', a: ur.match.side === 0 ? GAI.choose(ur.match, { level: 3, seed: n + 1 }) : GAI.choose(ur.match, { level: ur.level, seed: GR.aiSeed(ur) }) }); }
			else ur = GR.runAct(ur, GR.runActions(ur)[0]);
		}
		const uacts = GR.encode(ur), ue = await earn(s8, uacts);
		A(/^0u\|/.test(uacts) && ue.status === 200 && ue.paid === GR.starsFor(ur), `a Usurper-like run (${ur.won} rounds won): its record replayed and paid ${ue.paid}`, ue);
		A(bad[0].status === 400 && /ended/.test(bad[0].error) && bad[1].status === 400 && bad[2].status === 400 && bad[3].status === 403 && bad[4].status === 400 && paidOut('paydee') === g0 + 7 + ge.paid + re.paid + ue.paid, 'a run that has not ended, a junk record, a move that is not legal, a seed made up, a run begun too long ago: none pays', bad.map((b) => b.status));
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
